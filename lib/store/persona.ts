"use client";

// Who is using the demo right now (FR-01, FR-02). Saved in localStorage.

import { create } from "zustand";
import { persist } from "zustand/middleware";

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
