"use client";

// FLOW-05: drill engine. Runs on its OWN copy of the board, in memory only: nothing here reads
// or writes the shared store, so a drill can never touch live bed status.
// One drill second stands for one minute of the simulated evening.

import { create } from "zustand";
import { DRILL_COMPLAINTS, DRILL_NAMES, TRIAGE, type Bed, type BedStatus, type BedType, type DrillScenario, type Triage, type Unit } from "@/data/operations";
import { seeded } from "@/lib/format";
import type { QueuePatient } from "./queues";

export interface DrillArrival extends QueuePatient {
  /** Drill second the patient arrives at. */
  at: number;
}

interface BedEvent {
  at: number;
  bedId: string;
  to: BedStatus;
}

export interface DrillPlacement {
  id: string;
  name: string;
  triage: Triage;
  /** Simulated minutes waited. */
  wait: number;
  right: boolean;
  bedId: string;
}

export interface DrillLog {
  t: number;
  kind: "arrival" | "bed" | "placed";
  text: string;
}

/** Bed wait targets inside the drill, in simulated minutes. */
export const DRILL_TARGET: Record<Triage, number> = { red: 10, yellow: 25, green: 45 };

interface DrillState {
  status: "idle" | "running" | "paused" | "done";
  scenario: DrillScenario | null;
  speed: 1 | 2 | 5;
  elapsed: number;
  beds: Bed[];
  upcoming: DrillArrival[];
  queue: DrillArrival[];
  events: BedEvent[];
  placements: DrillPlacement[];
  log: DrillLog[];
  heldAtStart: number;
  holdAttempts: number;
  start: (s: DrillScenario, base: Bed[], units: Unit[]) => void;
  tick: (realSeconds: number) => void;
  place: (patientId: string, bedId: string, right: boolean) => void;
  noteHoldAttempt: () => void;
  setSpeed: (s: 1 | 2 | 5) => void;
  togglePause: () => void;
  end: () => void;
  reset: () => void;
}

const TEAM: Record<BedType, string[]> = {
  general: ["General Medicine", "Orthopaedics", "General Surgery"],
  icu: ["Critical Care"],
  hdu: ["General Medicine", "General Surgery"],
  ccu: ["Cardiology"],
  isolation: ["Pulmonology"],
  paediatric: ["Paediatrics"],
  private: ["General Medicine"],
  daycare: ["Day care"],
};
const ACUITY: BedType[] = ["icu", "ccu", "hdu", "isolation", "general", "private", "daycare", "paediatric"];

function shuffle<T>(list: T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function expand<T extends string>(mix: Partial<Record<T, number>>, n: number): T[] {
  const out: T[] = [];
  const entries = Object.entries(mix) as [T, number][];
  for (const [k, w] of entries) for (let i = 0; i < w; i++) out.push(k);
  while (out.length < n) out.push(entries[0][0]);
  return out.slice(0, n);
}

export function buildArrivals(s: DrillScenario): DrillArrival[] {
  const rand = seeded(s.seed);
  // The sickest patients get the highest-acuity beds: sort both lists, pair them, then shuffle.
  const triages = expand(s.triageMix, s.arrivals).sort((a, b) => TRIAGE[a].rank - TRIAGE[b].rank);
  const needs = expand(s.needsMix, s.arrivals).sort((a, b) => ACUITY.indexOf(a) - ACUITY.indexOf(b));
  const pairs = shuffle(triages.map((t, i) => ({ triage: t, needs: needs[i] })), rand);
  const names = shuffle(DRILL_NAMES, rand);
  const burstCount = Math.round(s.arrivals * s.burst);
  const last = s.durationSec - 55;
  return pairs
    .map((p, i) => {
      const at = i < burstCount ? 14 + rand() * 46 : 6 + ((i - burstCount + rand() * 0.8) / (s.arrivals - burstCount)) * last;
      const who = names[i % names.length];
      const child = p.needs === "paediatric";
      const complaints = DRILL_COMPLAINTS[p.needs];
      return {
        id: `DR-${i + 1}`,
        name: child ? who.name.split(" ")[0] + " (child)" : who.name,
        age: child ? 3 + Math.floor(rand() * 9) : 21 + Math.floor(rand() * 58),
        sex: who.sex,
        triage: p.triage,
        needs: p.needs,
        isolation: p.needs === "isolation" ? "Airborne precautions" : undefined,
        team: TEAM[p.needs][Math.floor(rand() * TEAM[p.needs].length)],
        complaint: complaints[Math.floor(rand() * complaints.length)],
        at: Math.round(at),
      };
    })
    .sort((a, b) => a.at - b.at);
}

function buildDrillBoard(s: DrillScenario, base: Bed[]): { beds: Bed[]; events: BedEvent[] } {
  const rand = seeded(s.seed + 7);
  const kept = new Map<string, number>();
  const beds = base.map((b) => {
    if (b.status !== "ready") return { ...b };
    const n = kept.get(b.unit) ?? 0;
    kept.set(b.unit, n + 1);
    // Friday evening: most of the beds that were ready at 4 pm have already been taken.
    return n < s.readyPerUnit ? { ...b } : { ...b, status: "occupied" as const };
  });
  const events: BedEvent[] = [];
  shuffle(beds.filter((b) => b.status === "cleaning"), rand).forEach((b, i) => events.push({ at: 10 + i * 13, bedId: b.id, to: "ready" }));
  const leaving = shuffle(beds.filter((b) => b.status === "discharge" && b.type !== "daycare"), rand);
  leaving.forEach((b, i) => {
    const at = 16 + (i / leaving.length) * (s.durationSec - 90) + rand() * 6;
    events.push({ at, bedId: b.id, to: "cleaning" }, { at: at + 24, bedId: b.id, to: "ready" });
  });
  return { beds, events: events.sort((a, b) => a.at - b.at) };
}

const byTriage = (a: DrillArrival, b: DrillArrival) => TRIAGE[a.triage].rank - TRIAGE[b.triage].rank || a.at - b.at;

const IDLE = { status: "idle" as const, scenario: null, elapsed: 0, beds: [], upcoming: [], queue: [], events: [], placements: [], log: [], heldAtStart: 0, holdAttempts: 0 };

export const useDrill = create<DrillState>()((set, get) => ({
  ...IDLE,
  speed: 1,

  start: (s, base) => {
    const { beds, events } = buildDrillBoard(s, base);
    set({ ...IDLE, status: "running", scenario: s, beds, events, upcoming: buildArrivals(s), heldAtStart: beds.filter((b) => b.status === "held").length });
  },

  tick: (real) => {
    const st = get();
    if (st.status !== "running" || !st.scenario) return;
    const elapsed = Math.min(st.scenario.durationSec, st.elapsed + real * st.speed);
    const patch: Partial<DrillState> = { elapsed };
    const log: DrillLog[] = [];

    if (st.upcoming.length && st.upcoming[0].at <= elapsed) {
      const due = st.upcoming.filter((a) => a.at <= elapsed);
      patch.upcoming = st.upcoming.slice(due.length);
      patch.queue = [...st.queue, ...due].sort(byTriage);
      for (const a of due) log.push({ t: a.at, kind: "arrival", text: `${a.name} arrived · ${TRIAGE[a.triage].label} · needs ${a.needs === "icu" || a.needs === "hdu" || a.needs === "ccu" ? a.needs.toUpperCase() : a.needs}` });
    }
    if (st.events.length && st.events[0].at <= elapsed) {
      const due = st.events.filter((e) => e.at <= elapsed);
      patch.events = st.events.slice(due.length);
      const change = new Map(due.map((e) => [e.bedId, e.to]));
      patch.beds = st.beds.map((b) => {
        const to = change.get(b.id);
        // A bed the player has already filled is left alone.
        if (!to || (to === "ready" && b.status !== "cleaning") || (to === "cleaning" && b.status !== "discharge")) return b;
        return { ...b, status: to, occupant: undefined };
      });
      for (const e of due) log.push({ t: e.at, kind: "bed", text: e.to === "cleaning" ? `${e.bedId} discharged · cleaning started` : `${e.bedId} cleaned · ready` });
    }
    if (log.length) patch.log = [...log.reverse(), ...st.log].slice(0, 40);
    if (elapsed >= st.scenario.durationSec) patch.status = "done";
    set(patch);
  },

  place: (patientId, bedId, right) => {
    const st = get();
    const p = st.queue.find((q) => q.id === patientId);
    if (!p || (st.status !== "running" && st.status !== "paused")) return;
    const wait = Math.max(0, Math.round(st.elapsed - p.at));
    const queue = st.queue.filter((q) => q.id !== patientId);
    const done = queue.length === 0 && st.upcoming.length === 0;
    set({
      queue,
      beds: st.beds.map((b) => (b.id === bedId ? { ...b, status: "occupied" as const } : b)),
      placements: [...st.placements, { id: p.id, name: p.name, triage: p.triage, wait, right, bedId }],
      log: [{ t: st.elapsed, kind: "placed" as const, text: `${p.name} placed in ${bedId}${right ? "" : " · not the right bed type"}` }, ...st.log].slice(0, 40),
      ...(done ? { status: "done" as const } : {}),
    });
  },

  noteHoldAttempt: () => set((s) => ({ holdAttempts: s.holdAttempts + 1 })),
  setSpeed: (speed) => set({ speed }),
  togglePause: () => set((s) => (s.status === "running" ? { status: "paused" } : s.status === "paused" ? { status: "running" } : {})),
  end: () => set((s) => (s.status === "running" || s.status === "paused" ? { status: "done" } : {})),
  reset: () => set({ ...IDLE }),
}));

export interface DrillScore {
  arrived: number;
  placed: number;
  right: number;
  rightPct: number;
  avgWait: Record<Triage, number | null>;
  withinTarget: number;
  stillWaiting: Record<Triage, number>;
  heldProtected: number;
  heldAtStart: number;
  score: number;
  max: number;
  pct: number;
  grade: string;
  line: string;
}

export function scoreDrill(s: Pick<DrillState, "placements" | "queue" | "beds" | "heldAtStart">): DrillScore {
  const arrived = s.placements.length + s.queue.length;
  const right = s.placements.filter((p) => p.right).length;
  const within = s.placements.filter((p) => p.wait <= DRILL_TARGET[p.triage]).length;
  const avg = (t: Triage) => {
    const list = s.placements.filter((p) => p.triage === t);
    return list.length ? Math.round(list.reduce((n, p) => n + p.wait, 0) / list.length) : null;
  };
  const waiting = (t: Triage) => s.queue.filter((q) => q.triage === t).length;
  const raw = s.placements.reduce((n, p) => n + (p.right ? 20 : 5) + (p.wait <= DRILL_TARGET[p.triage] ? 10 : 0), 0) - waiting("red") * 15 - waiting("yellow") * 5;
  const score = Math.max(0, raw);
  const max = Math.max(1, arrived * 30);
  const pct = Math.round((score / max) * 100);
  const [grade, line] =
    arrived === 0
      ? ["No arrivals yet", "The drill ended before the first patient arrived. Run it again and let it play."]
      : pct >= 85
        ? ["Surge ready", "Patients went to the right bed in triage order, and the post-op beds stayed protected."]
        : pct >= 65
          ? ["Steady hands", "Most patients got the right bed. Watch the beds marked C: they become ready sooner than you expect."]
          : pct >= 40
            ? ["Getting there", "Some patients waited past their target. Place Red patients the moment a matching bed turns ready."]
            : ["Run it again", "Many patients were still waiting at the end. Follow the glowing suggestions and keep an eye on beds being cleaned."];
  return {
    arrived,
    placed: s.placements.length,
    right,
    rightPct: s.placements.length ? Math.round((right / s.placements.length) * 100) : 0,
    avgWait: { red: avg("red"), yellow: avg("yellow"), green: avg("green") },
    withinTarget: within,
    stillWaiting: { red: waiting("red"), yellow: waiting("yellow"), green: waiting("green") },
    heldProtected: s.beds.filter((b) => b.status === "held").length,
    heldAtStart: s.heldAtStart,
    score,
    max,
    pct,
    grade,
    line,
  };
}
