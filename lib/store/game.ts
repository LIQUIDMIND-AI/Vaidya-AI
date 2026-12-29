"use client";

// Game state per persona (FR-11 to FR-18), saved in localStorage.
// Screens use three calls: award() for XP, track() for mission/badge events, and notify().

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { BADGES, EVENT_COUNTERS, IMPACT_MINUTES, LEVELS, MISSION_COUNTERS, MISSIONS, XP_RULES, type XPAction } from "@/data/game-rules";
import { personaById, personas } from "@/data/personas";
import { advanceMission, earnedBadges, levelForXp, nextStreak, streakBonus } from "@/lib/game/engine";
import { minsAgo, todayKey, uid } from "@/lib/format";
import type { DraftKind, Notification, Persona, XPEvent } from "@/lib/types";
import { usePersonaStore } from "./persona";

export interface PersonaGame {
  xp: number;
  streak: number;
  lastActiveDay: string | null;
  badges: string[];
  counters: Record<string, number>;
  missions: Record<string, { progress: number; done: boolean }>;
  events: XPEvent[];
  arena: Record<string, { attempts: number; solved: boolean }>;
  impactMinutes: number;
  notifications: Notification[];
  unread: number;
  /** refIds that already earned a once-only award. */
  awarded: string[];
}

export interface Toast {
  id: string;
  kind: Notification["kind"];
  title: string;
  body?: string;
  xp?: number;
}

export type Celebration = { id: string; type: "badge"; badgeId: string } | { id: string; type: "level"; level: number } | { id: string; type: "mission"; missionId: string };

interface GameState {
  byPersona: Record<string, PersonaGame>;
  toasts: Toast[];
  celebrations: Celebration[];
  /** Give XP for an action. Returns the XP actually given. */
  award: (action: XPAction, label: string, opts?: { refId?: string; once?: boolean; xp?: number }) => number;
  /** Record a game event: moves matching missions and badge counters. */
  track: (event: string, by?: number) => void;
  /** Count an approved draft towards First Draft and the impact wallet (FR-18). */
  countApproval: (kind: DraftKind) => void;
  bumpCounter: (counter: string, by?: number) => void;
  recordChallenge: (challengeId: string, correct: boolean, cohortTotal: number) => { xp: number; firstAttempt: boolean };
  notify: (n: Omit<Notification, "id" | "at">, opts?: { toast?: boolean }) => void;
  markRead: () => void;
  dismissToast: (id: string) => void;
  shiftCelebration: () => void;
}

/** Seed state for a persona: the same every "Reset demo", so the script's moments land on cue. */
export function seedGame(p: Persona): PersonaGame {
  const missions: PersonaGame["missions"] = {};
  for (const mi of MISSIONS.filter((x) => x.cohort === p.cohort)) missions[mi.id] = { progress: mi.progress, done: mi.progress >= mi.target };
  const counters: Record<string, number> = { level: p.level, streak: p.streak, ...(p.seedCounters ?? {}) };
  const approve = counters.approve ?? 0;
  const seedEvents: XPEvent[] = [
    { id: `seed-${p.id}-1`, personaId: p.id, action: "approve", label: "Approved an AI draft after review", xp: 10, at: minsAgo(60 * 20) },
    { id: `seed-${p.id}-2`, personaId: p.id, action: "challengeFirst", label: "Solved a training challenge", xp: 30, at: minsAgo(60 * 22) },
    { id: `seed-${p.id}-3`, personaId: p.id, action: "editApprove", label: "Edited and approved an AI draft", xp: 15, at: minsAgo(60 * 26) },
    { id: `seed-${p.id}-4`, personaId: p.id, action: "dailyMission", label: "Daily mission complete", xp: 50, at: minsAgo(60 * 27) },
  ];
  return {
    xp: p.xp,
    streak: p.streak,
    // The seeded streak already counts today, so no surprise streak bonus fires mid-demo.
    lastActiveDay: todayKey(),
    badges: [...p.badges],
    counters,
    missions,
    events: p.cohort === "leadership" ? [] : seedEvents,
    arena: {},
    impactMinutes: approve * 7,
    notifications: [
      { id: `seed-n-${p.id}-1`, at: minsAgo(55), kind: "info", title: "Knowledge hub updated", body: "ClearPath TPA rule page changed: 1 update found by the crawler." },
      { id: `seed-n-${p.id}-2`, at: minsAgo(60 * 20), kind: "xp", title: "+10 XP · Approved an AI draft after review", xp: 10 },
    ],
    unread: 1,
    awarded: [],
  };
}

const seedAll = () => Object.fromEntries(personas.map((p) => [p.id, seedGame(p)]));

function current(): { id: string; persona: Persona } | null {
  const id = usePersonaStore.getState().personaId;
  const persona = personaById(id);
  // Leadership has no game progress (FRD persona table: n/a).
  if (!id || !persona || persona.cohort === "leadership") return null;
  return { id, persona };
}

const pushNote = (g: PersonaGame, n: Omit<Notification, "id" | "at">): PersonaGame => ({
  ...g,
  notifications: [{ ...n, id: uid("n"), at: new Date().toISOString() }, ...g.notifications].slice(0, 20),
  unread: g.unread + 1,
});

export const useGame = create<GameState>()(
  persist(
    (set, get) => {
      /** Apply XP to a persona, handling streak, level-up and badge unlocks. */
      const applyXp = (id: string, xp: number, action: XPAction, label: string, refId?: string) => {
        const toasts: Toast[] = [];
        const celebrations: Celebration[] = [];
        let g = get().byPersona[id];
        const before = levelForXp(g.xp);

        // Streak (FR-15): any XP action counts for the day.
        const st = nextStreak(g.streak, g.lastActiveDay, todayKey());
        let total = xp;
        if (st.isNewDay) {
          const bonus = streakBonus(st.streak);
          g = { ...g, streak: st.streak, lastActiveDay: todayKey(), counters: { ...g.counters, streak: st.streak } };
          if (bonus > 0) {
            total += bonus;
            const title = `+${bonus} XP · Day ${st.streak} streak`;
            toasts.push({ id: uid("t"), kind: "xp", title, xp: bonus });
            g = pushNote(g, { kind: "xp", title, xp: bonus });
            g = { ...g, events: [{ id: uid("xp"), personaId: id, action: "streak", label: `Day ${st.streak} streak`, xp: bonus, at: new Date().toISOString() }, ...g.events].slice(0, 60) };
          }
        }

        if (xp > 0) {
          const title = `+${xp} XP · ${label}`;
          toasts.push({ id: uid("t"), kind: action === "dailyMission" || action === "weeklyMission" ? "mission" : "xp", title, xp });
          g = pushNote(g, { kind: "xp", title, xp });
          g = { ...g, events: [{ id: uid("xp"), personaId: id, action, label, xp, at: new Date().toISOString(), refId }, ...g.events].slice(0, 60) };
        }

        g = { ...g, xp: g.xp + total };
        const after = levelForXp(g.xp);
        if (after > before) {
          g = { ...g, counters: { ...g.counters, level: after } };
          celebrations.push({ id: uid("c"), type: "level", level: after });
          g = pushNote(g, { kind: "level", title: `Level ${after}: ${LEVELS[after - 1].title}`, body: LEVELS[after - 1].meaning });
        }

        const fresh = earnedBadges(g.counters, g.badges);
        if (fresh.length) {
          g = { ...g, badges: [...g.badges, ...fresh] };
          for (const b of fresh) {
            const badge = BADGES.find((x) => x.id === b)!;
            celebrations.push({ id: uid("c"), type: "badge", badgeId: b });
            g = pushNote(g, { kind: "badge", title: `Badge unlocked: ${badge.name}`, body: badge.description });
          }
        }

        set((s) => ({ byPersona: { ...s.byPersona, [id]: g }, toasts: [...s.toasts, ...toasts].slice(-4), celebrations: [...s.celebrations, ...celebrations] }));
        return total;
      };

      const checkBadges = (id: string) => {
        const g = get().byPersona[id];
        const fresh = earnedBadges(g.counters, g.badges);
        if (!fresh.length) return;
        let next = { ...g, badges: [...g.badges, ...fresh] };
        const celebrations: Celebration[] = [];
        for (const b of fresh) {
          const badge = BADGES.find((x) => x.id === b)!;
          celebrations.push({ id: uid("c"), type: "badge", badgeId: b });
          next = pushNote(next, { kind: "badge", title: `Badge unlocked: ${badge.name}`, body: badge.description });
        }
        set((s) => ({ byPersona: { ...s.byPersona, [id]: next }, celebrations: [...s.celebrations, ...celebrations] }));
      };

      const bump = (id: string, counter: string, by = 1) => {
        set((s) => {
          const g = s.byPersona[id];
          return { byPersona: { ...s.byPersona, [id]: { ...g, counters: { ...g.counters, [counter]: (g.counters[counter] ?? 0) + by } } } };
        });
      };

      return {
        byPersona: seedAll(),
        toasts: [],
        celebrations: [],

        award: (action, label, opts = {}) => {
          const c = current();
          if (!c) return 0;
          const g = get().byPersona[c.id];
          if (opts.once && opts.refId) {
            const key = `${action}:${opts.refId}`;
            if (g.awarded.includes(key)) return 0;
            set((s) => ({ byPersona: { ...s.byPersona, [c.id]: { ...s.byPersona[c.id], awarded: [...s.byPersona[c.id].awarded, key] } } }));
          }
          const xp = opts.xp ?? XP_RULES[action].xp;
          if (action === "flagError") bump(c.id, "flag");
          return applyXp(c.id, xp, action, label, opts.refId);
        },

        track: (event, by = 1) => {
          const c = current();
          if (!c) return;
          const counter = EVENT_COUNTERS[event];
          if (counter) bump(c.id, counter, by);

          const mine = MISSIONS.filter((x) => x.cohort === c.persona.cohort && x.event === event);
          for (const mi of mine) {
            const g = get().byPersona[c.id];
            const cur = g.missions[mi.id] ?? { progress: mi.progress, done: false };
            if (cur.done) continue;
            const r = advanceMission(cur.progress, mi.target, by);
            set((s) => ({
              byPersona: { ...s.byPersona, [c.id]: { ...s.byPersona[c.id], missions: { ...s.byPersona[c.id].missions, [mi.id]: { progress: r.progress, done: r.justCompleted } } } },
            }));
            if (r.justCompleted) {
              const mc = MISSION_COUNTERS[mi.id];
              if (mc) bump(c.id, mc);
              set((s) => ({ celebrations: [...s.celebrations, { id: uid("c"), type: "mission", missionId: mi.id }] }));
              applyXp(c.id, mi.xp, mi.period === "daily" ? "dailyMission" : "weeklyMission", `${mi.period === "daily" ? "Daily" : "Weekly"} mission: ${mi.title}`, mi.id);
            }
          }
          checkBadges(c.id);
        },

        countApproval: (kind) => {
          const c = current();
          if (!c) return;
          set((s) => {
            const g = s.byPersona[c.id];
            return {
              byPersona: {
                ...s.byPersona,
                [c.id]: { ...g, counters: { ...g.counters, approve: (g.counters.approve ?? 0) + 1 }, impactMinutes: g.impactMinutes + (IMPACT_MINUTES[kind] ?? 5) },
              },
            };
          });
          checkBadges(c.id);
        },

        bumpCounter: (counter, by = 1) => {
          const c = current();
          if (!c) return;
          bump(c.id, counter, by);
          checkBadges(c.id);
        },

        recordChallenge: (challengeId, correct, cohortTotal) => {
          const c = current();
          if (!c) return { xp: 0, firstAttempt: true };
          const g = get().byPersona[c.id];
          const prev = g.arena[challengeId] ?? { attempts: 0, solved: false };
          const firstAttempt = prev.attempts === 0;
          const entry = { attempts: prev.attempts + 1, solved: prev.solved || correct };
          set((s) => ({ byPersona: { ...s.byPersona, [c.id]: { ...s.byPersona[c.id], arena: { ...s.byPersona[c.id].arena, [challengeId]: entry } } } }));
          let xp = 0;
          if (correct && !prev.solved) {
            xp = applyXp(c.id, firstAttempt ? XP_RULES.challengeFirst.xp : XP_RULES.challengeRepeat.xp, firstAttempt ? "challengeFirst" : "challengeRepeat", "Spotted the planted error in the arena", challengeId);
            const solved = Object.values(get().byPersona[c.id].arena).filter((a) => a.solved).length;
            if (cohortTotal > 0 && solved >= cohortTotal) {
              bump(c.id, "arenaAce");
              checkBadges(c.id);
            }
          }
          return { xp, firstAttempt };
        },

        notify: (n, opts = {}) => {
          const id = usePersonaStore.getState().personaId;
          if (opts.toast !== false) set((s) => ({ toasts: [...s.toasts, { id: uid("t"), kind: n.kind, title: n.title, body: n.body, xp: n.xp }].slice(-4) }));
          if (!id || !get().byPersona[id]) return;
          set((s) => ({ byPersona: { ...s.byPersona, [id]: pushNote(s.byPersona[id], n) } }));
        },

        markRead: () => {
          const id = usePersonaStore.getState().personaId;
          if (!id || !get().byPersona[id]) return;
          set((s) => ({ byPersona: { ...s.byPersona, [id]: { ...s.byPersona[id], unread: 0 } } }));
        },

        dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
        shiftCelebration: () => set((s) => ({ celebrations: s.celebrations.slice(1) })),
      };
    },
    {
      name: "vaidya:game",
      version: 1,
      partialize: (s) => ({ byPersona: s.byPersona }),
      // Personas added after a visitor's first load still get their seed.
      merge: (persisted, currentState) => {
        const p = (persisted as Partial<GameState>) ?? {};
        return { ...currentState, byPersona: { ...currentState.byPersona, ...(p.byPersona ?? {}) } };
      },
    },
  ),
);

/** Game state of the active persona (or null for Leadership / no persona). */
export function useMyGame(): PersonaGame | null {
  const id = usePersonaStore((s) => s.personaId);
  const g = useGame((s) => (id ? s.byPersona[id] : undefined));
  const persona = personaById(id);
  if (!g || !persona || persona.cohort === "leadership") return null;
  return g;
}
