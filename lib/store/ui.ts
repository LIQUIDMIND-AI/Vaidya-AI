"use client";

// Transient UI state shared across the shell: which drawer or viewer is open. Not persisted.

import { create } from "zustand";
import type { Citation } from "@/lib/types";

interface UIState {
  patientId: string | null;
  openPatient: (id: string) => void;
  closePatient: () => void;

  citation: Citation | null;
  openCitation: (c: Citation) => void;
  closeCitation: () => void;

  askOpen: boolean;
  askSeed: string | null;
  openAsk: (question?: string) => void;
  closeAsk: () => void;

  history: { targetId: string; title: string } | null;
  openHistory: (targetId: string, title: string) => void;
  closeHistory: () => void;
}

export const useUI = create<UIState>((set) => ({
  patientId: null,
  openPatient: (patientId) => set({ patientId }),
  closePatient: () => set({ patientId: null }),

  citation: null,
  openCitation: (citation) => set({ citation }),
  closeCitation: () => set({ citation: null }),

  askOpen: false,
  askSeed: null,
  openAsk: (question) => set({ askOpen: true, askSeed: question ?? null }),
  closeAsk: () => set({ askOpen: false, askSeed: null }),

  history: null,
  openHistory: (targetId, title) => set({ history: { targetId, title } }),
  closeHistory: () => set({ history: null }),
}));
