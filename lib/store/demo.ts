"use client";

// The "one source" store. Every write from any workspace (a task, a timeline event, an audit
// entry, a shared fact) lands here, so every other workspace sees it at once.
// In the pilot this is the hospital database behind the Data service; here it is localStorage.

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MODEL_LABEL, personaById } from "@/data/personas";
import { seedAudit, seedTasks } from "@/data/activity";
import { shortHash, uid } from "@/lib/format";
import type { AuditAction, AuditEvent, Cohort, KnowledgeDoc, Task, TimelineEvent } from "@/lib/types";
import { usePersonaStore } from "./persona";

export interface DraftState {
  status: "draft" | "approved" | "edited" | "rejected";
  content?: Record<string, string>;
  reviewedBy?: string;
  reviewMs?: number;
  at?: string;
}

interface DemoState {
  tasks: Task[];
  /** Timeline events added during the demo, keyed by patient id (seed events live with the patient). */
  timeline: Record<string, TimelineEvent[]>;
  audit: AuditEvent[];
  /** Review state of every AI draft, keyed by draft id. */
  drafts: Record<string, DraftState>;
  /** Shared facts, e.g. "summarySigned:P002" → true. See lib/store/keys.ts. */
  kv: Record<string, unknown>;
  uploadedDocs: KnowledgeDoc[];
  /** Bumps on every write; adapter queries refetch when it changes. */
  version: number;

  addTask: (t: { toCohort: Cohort; text: string; patientId?: string; fromCohort?: Cohort; fromName?: string }) => Task;
  completeTask: (id: string) => void;
  addTimeline: (patientId: string, text: string, opts?: { cohort?: Cohort; actor?: string; refId?: string }) => void;
  addAudit: (e: { action: AuditAction; targetId: string; target?: string; sources?: string[]; note?: string; actor?: string; cohort?: Cohort }) => void;
  setDraft: (id: string, d: DraftState) => void;
  setKV: (key: string, value: unknown) => void;
  addDoc: (doc: KnowledgeDoc) => void;
}

function who(): { name: string; cohort: Cohort } {
  const p = personaById(usePersonaStore.getState().personaId);
  return { name: p?.name ?? "Demo user", cohort: p?.cohort ?? "leadership" };
}

export const useDemo = create<DemoState>()(
  persist(
    (set, get) => ({
      tasks: seedTasks(),
      timeline: {},
      audit: seedAudit(),
      drafts: {},
      kv: {},
      uploadedDocs: [],
      version: 0,

      addTask: (t) => {
        const me = who();
        const task: Task = {
          id: uid("task"),
          fromCohort: t.fromCohort ?? me.cohort,
          fromName: t.fromName ?? me.name,
          toCohort: t.toCohort,
          patientId: t.patientId,
          text: t.text,
          status: "open",
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ tasks: [task, ...s.tasks], version: s.version + 1 }));
        return task;
      },

      completeTask: (id) => set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, status: "done" as const } : t)), version: s.version + 1 })),

      addTimeline: (patientId, text, opts = {}) => {
        const me = who();
        const e: TimelineEvent = { at: new Date().toISOString(), cohort: opts.cohort ?? me.cohort, actor: opts.actor ?? me.name, text, refId: opts.refId };
        set((s) => ({ timeline: { ...s.timeline, [patientId]: [e, ...(s.timeline[patientId] ?? [])] }, version: s.version + 1 }));
      },

      addAudit: (e) => {
        const me = who();
        const prev = get().audit[0]?.hash ?? "genesis";
        const base = {
          id: uid("au"),
          at: new Date().toISOString(),
          actor: e.actor ?? (e.action === "suggested" ? "Vaidya AI" : me.name),
          cohort: e.cohort ?? me.cohort,
          action: e.action,
          targetId: e.targetId,
          target: e.target,
          model: MODEL_LABEL,
          sources: e.sources ?? [],
          note: e.note,
        };
        const event: AuditEvent = { ...base, hash: shortHash(prev + JSON.stringify(base)) };
        set((s) => ({ audit: [event, ...s.audit].slice(0, 400), version: s.version + 1 }));
      },

      setDraft: (id, d) => set((s) => ({ drafts: { ...s.drafts, [id]: { ...s.drafts[id], ...d } }, version: s.version + 1 })),
      setKV: (key, value) => set((s) => ({ kv: { ...s.kv, [key]: value }, version: s.version + 1 })),
      addDoc: (doc) => set((s) => ({ uploadedDocs: [doc, ...s.uploadedDocs], version: s.version + 1 })),
    }),
    { name: "vaidya:demo", version: 1 },
  ),
);

/**
 * A piece of state shared by every workspace and saved across refreshes.
 * Use it for anything another cohort should see (bed status, a signed summary, an implant scan).
 *   const [signed, setSigned] = useShared(`summarySigned:${patientId}`, false);
 */
export function useShared<T>(key: string, initial: T): [T, (next: T | ((prev: T) => T)) => void] {
  const stored = useDemo((s) => s.kv[key]) as T | undefined;
  const value = stored === undefined ? initial : stored;
  const set = (next: T | ((prev: T) => T)) => {
    const prev = (useDemo.getState().kv[key] as T | undefined) ?? initial;
    useDemo.getState().setKV(key, typeof next === "function" ? (next as (p: T) => T)(prev) : next);
  };
  return [value, set];
}

/** Read a shared fact outside React. */
export function getShared<T>(key: string, fallback: T): T {
  const v = useDemo.getState().kv[key] as T | undefined;
  return v === undefined ? fallback : v;
}

/** NFR-08: restore all seed data and game state in one click. */
export function resetDemo(redirect = "/demo") {
  if (typeof window === "undefined") return;
  for (const key of Object.keys(window.localStorage)) {
    if (key.startsWith("vaidya:") && key !== "vaidya:theme") window.localStorage.removeItem(key);
  }
  window.location.assign(redirect);
}
