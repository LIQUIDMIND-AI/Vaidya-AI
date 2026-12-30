"use client";

// SIM-01: progress for the simulation (/sim). Saved in localStorage under "vaidya:sim", so
// "Reset demo" clears it with everything else.

import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SIM_LEVELS, XP, opOfScene, simPersonas, type SimOp, type SimPersona, type SimScene } from "@/data/sim";

export interface SceneRun {
  /** Furthest step reached, 0 to 3. */
  step: number;
  revealed: number;
  reflection: string;
  asked: number[];
  opened: number[];
  /** Arena: wrong picks before the right one. */
  misses: number;
  found: boolean;
  choice: number | null;
  done: boolean;
}

export const emptyRun: SceneRun = { step: 0, revealed: 0, reflection: "", asked: [], opened: [], misses: 0, found: false, choice: null, done: false };

interface SimState {
  runs: Record<string, SceneRun>;
  practice: Record<string, boolean>;
  patch: (key: string, p: Partial<SceneRun>) => void;
  answerPractice: (id: string, correct: boolean) => void;
  resetPractice: () => void;
}

export const useSim = create<SimState>()(
  persist(
    (set) => ({
      runs: {},
      practice: {},
      patch: (key, p) => set((s) => ({ runs: { ...s.runs, [key]: { ...emptyRun, ...s.runs[key], ...p } } })),
      answerPractice: (id, correct) => set((s) => (id in s.practice ? s : { practice: { ...s.practice, [id]: correct } })),
      resetPractice: () => set({ practice: {} }),
    }),
    { name: "vaidya:sim" },
  ),
);

export const sceneKey = (personaId: string, sceneId: string) => `${personaId}/${sceneId}`;

/** False on the server and on the first client render, so saved progress never causes a hydration mismatch. */
export function useHydrated() {
  const [ok, setOk] = useState(false);
  useEffect(() => setOk(true), []);
  return ok;
}

export interface XpLine {
  label: string;
  xp: number;
}

/** XP earned in one scene. Checking earns; nothing is given for speed. */
export function sceneXp(scene: SimScene, run: SceneRun | undefined): XpLine[] {
  if (!run || run.choice === null) return [];
  const lines: XpLine[] = [];
  const grade = scene.decision.options[run.choice]?.grade ?? "poor";
  lines.push({ label: grade === "best" ? "Best decision" : grade === "ok" ? "Workable decision" : "Decision made", xp: XP[grade] });
  if (scene.step2.kind === "reflect" && run.reflection.trim().length >= 10) lines.push({ label: "Reflection written", xp: XP.reflection });
  if (scene.step2.kind === "ask" && run.opened.length > 0) lines.push({ label: "Opened the source", xp: XP.source });
  if (scene.step2.kind === "inspect" && run.found) lines.push(run.misses === 0 ? { label: "Found the error first try", xp: XP.spotFirst } : { label: "Found the error", xp: XP.spotLater });
  return lines;
}

export const sum = (lines: XpLine[]) => lines.reduce((n, l) => n + l.xp, 0);

type Runs = Record<string, SceneRun>;
const isDone = (p: SimPersona, i: number, runs: Runs) => !!runs[sceneKey(p.id, p.scenes[i].id)]?.done;

/** Operations can be done in any order; the chapters inside one unlock in order. */
export function sceneUnlocked(p: SimPersona, i: number, runs: Runs) {
  return i === opOfScene(p, i).start || isDone(p, i - 1, runs);
}

export function opProgress(p: SimPersona, op: SimOp, runs: Runs) {
  const idx = op.scenes.map((_, k) => op.start + k);
  const done = idx.filter((i) => isDone(p, i, runs)).length;
  const xp = idx.reduce((n, i) => n + sum(sceneXp(p.scenes[i], runs[sceneKey(p.id, p.scenes[i].id)])), 0);
  const started = idx.some((i) => runs[sceneKey(p.id, p.scenes[i].id)]);
  const nextIndex = idx.find((i) => !isDone(p, i, runs)) ?? op.start;
  return { done, total: op.count, xp, started, nextIndex, complete: done === op.count };
}

export function personaProgress(p: SimPersona, runs: Runs) {
  const done = p.scenes.filter((_, i) => isDone(p, i, runs)).length;
  const xp = p.scenes.reduce((n, s) => n + sum(sceneXp(s, runs[sceneKey(p.id, s.id)])), 0);
  const started = p.scenes.some((s) => runs[sceneKey(p.id, s.id)]);
  return { done, total: p.scenes.length, xp, started, complete: done === p.scenes.length };
}

export function totalXp(runs: Record<string, SceneRun>, practice: Record<string, boolean>) {
  const fromScenes = simPersonas.reduce((n, p) => n + personaProgress(p, runs).xp, 0);
  return fromScenes + Object.values(practice).filter(Boolean).length * XP.practice;
}

export function levelFor(xp: number) {
  const current = [...SIM_LEVELS].reverse().find((l) => xp >= l.at) ?? SIM_LEVELS[0];
  const next = SIM_LEVELS.find((l) => l.at > xp);
  const pct = next ? Math.round(((xp - current.at) / (next.at - current.at)) * 100) : 100;
  return { ...current, next, pct };
}
