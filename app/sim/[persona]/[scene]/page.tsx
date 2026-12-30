"use client";

// SIM-01: one scene of one persona, e.g. /sim/ananya/2.

import { notFound, useParams } from "next/navigation";
import { ScenePlayer } from "@/components/sim/player";
import { simPersonaById } from "@/data/sim";

export default function ScenePage() {
  const { persona: personaId, scene } = useParams<{ persona: string; scene: string }>();
  const persona = simPersonaById(personaId);
  const index = Number(scene) - 1;
  if (!persona || !Number.isInteger(index) || !persona.scenes[index]) notFound();
  return <ScenePlayer persona={persona} sceneIndex={index} />;
}
