"use client";

// Joins the guided scenarios to the game layer (FR-11 to FR-18). A finished chapter gives its XP
// to the persona you are playing, moves that team's missions and counts towards badges, the
// league and the impact wallet. Each chapter and practice round counts once.

import { opsOf, type SimPersona, type SimScene } from "@/data/sim";
import { useGame } from "./game";
import { usePersonaStore } from "./persona";
import { opProgress, sceneKey, sceneXp, sum, type SceneRun } from "./sim";

/** Make the persona being played the active one, so XP and missions go to the right person. */
export function playAs(personaId: string) {
  if (usePersonaStore.getState().personaId !== personaId) usePersonaStore.getState().setPersona(personaId);
}

const alreadyAwarded = (personaId: string, key: string) => !!useGame.getState().byPersona[personaId]?.awarded.includes(key);

/** Call when a chapter is finished (before it is marked done). `runs` is the state before this chapter. */
export function completeChapter(persona: SimPersona, scene: SimScene, run: SceneRun, runs: Record<string, SceneRun>) {
  playAs(persona.id);
  const key = sceneKey(persona.id, scene.id);
  if (alreadyAwarded(persona.id, `scenario:${key}`)) return;
  const game = useGame.getState();
  const grade = run.choice === null ? "poor" : (scene.decision.options[run.choice]?.grade ?? "poor");

  game.award("scenario", scene.title, { refId: key, once: true, xp: sum(sceneXp(scene, run)) });
  // A checked draft counts towards the impact wallet; a blind sign-off does not.
  if (scene.track === "ops" && grade !== "poor") game.countApproval("summary");
  if (scene.step2.kind === "inspect" && run.found) {
    game.bumpCounter("flag");
    game.track("arena.solved");
  }
  if (scene.step2.kind === "ask" && run.opened.length > 0) game.track("source.opened");
  if (grade === "best") game.track("sim.best");
  game.track("sim.chapter");

  const after = { ...runs, [key]: { ...run, done: true } };
  const ops = opsOf(persona);
  const mine = ops.find((o) => o.scenes.some((s) => s.id === scene.id));
  if (mine && opProgress(persona, mine, after).complete) {
    game.track("sim.operation");
    if (ops.every((o) => opProgress(persona, o, after).complete)) game.track("sim.shift");
  }
}

/** A correct practice round in the arena: +10 XP, once per round. */
export function completePractice(cardId: string) {
  useGame.getState().award("practice", "Correct practice round", { refId: cardId, once: true });
}
