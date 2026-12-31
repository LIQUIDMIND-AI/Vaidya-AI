"use client";

// Who is using the demo right now (FR-01, FR-02). Saved in localStorage.

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { personaById, personas } from "@/data/personas";
import type { Persona } from "@/lib/types";

interface PersonaState {
  personaId: string | null;
  /** Last persona used per cohort, so the role switcher returns you to the same specialty. */
  setPersona: (id: string | null) => void;
}

export const usePersonaStore = create<PersonaState>()(
  persist(
    (set) => ({
      personaId: null,
      setPersona: (personaId) => set({ personaId }),
    }),
    { name: "vaidya:persona" },
  ),
);

/** The persona being played, as the game engine knows it (falls back to the first one). */
export function usePersona(): Persona {
  const id = usePersonaStore((s) => s.personaId);
  return personaById(id) ?? personas[0];
}
