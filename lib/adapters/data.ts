// Data adapter: the hospital database (FR-05, FR-10).
// Mock now; in the pilot this is a read-only MCP server on the hospital HIS, read through the Data service.
// Writes (task, timeline event) go to the shared store so every workspace sees them: "one source".

import { claims as seedClaims } from "@/data/claims";
import { otCases as seedOt, type OTCase } from "@/data/ot";
import { patients as seedPatients } from "@/data/patients";
import { stockItems, type StockItem } from "@/data/stock";
import { minsAgo } from "@/lib/format";
import { getShared, useDemo } from "@/lib/store/demo";
import { K } from "@/lib/store/keys";
import type { Claim, ClaimStage, Cohort, Patient, Task, TimelineEvent } from "@/lib/types";

export interface DataAdapter {
  source: { kind: "mock" | "mcp"; label: string; tables: string[]; lastSync: string };
  patients(q?: string): Promise<Patient[]>;
  patient(id: string): Promise<Patient>;
  claims(): Promise<Claim[]>;
  stock(): Promise<StockItem[]>;
  otCases(date?: string): Promise<OTCase[]>;
  addTimelineEvent(patientId: string, e: TimelineEvent): Promise<void>;
  createTask(t: Omit<Task, "id" | "createdAt">): Promise<Task>;
  /** Open and done tasks sent to a cohort (cross-cohort tasks land on its home screen). */
  tasksFor(cohort: Cohort): Promise<Task[]>;
}

/** Patient with the events every cohort has added during the demo merged into the timeline. */
export function withLiveTimeline(p: Patient): Patient {
  const added = useDemo.getState().timeline[p.id] ?? [];
  if (!added.length) return p;
  return { ...p, timeline: [...added, ...p.timeline].sort((a, b) => Date.parse(b.at) - Date.parse(a.at)) };
}

export function searchPatients(q?: string): Patient[] {
  const term = q?.trim().toLowerCase();
  const list = term ? seedPatients.filter((p) => p.name.toLowerCase().includes(term) || p.uhid.toLowerCase().includes(term)) : seedPatients;
  return list.map(withLiveTimeline);
}

export function liveClaims(): Claim[] {
  return seedClaims.map((c) => {
    const stage = getShared<ClaimStage | null>(K.claimStage(c.id), null);
    return stage ? { ...c, stage } : c;
  });
}

export const data: DataAdapter = {
  // In the mock the kind is "mock", but the label is what the Connected sources page shows.
  source: {
    kind: "mock",
    label: "Hospital HIS via MCP (demo)",
    tables: ["patients", "admissions", "beds", "claims", "pharmacy_stock"],
    lastSync: minsAgo(4),
  },
  async patients(q) {
    return searchPatients(q);
  },
  async patient(id) {
    const p = seedPatients.find((x) => x.id === id);
    if (!p) throw new Error(`Patient ${id} not found`);
    return withLiveTimeline(p);
  },
  async claims() {
    return liveClaims();
  },
  async stock() {
    return stockItems;
  },
  async otCases() {
    return seedOt;
  },
  async addTimelineEvent(patientId, e) {
    useDemo.getState().addTimeline(patientId, e.text, { cohort: e.cohort, actor: e.actor, refId: e.refId });
  },
  async createTask(t) {
    return useDemo.getState().addTask({ toCohort: t.toCohort, fromCohort: t.fromCohort, fromName: t.fromName, text: t.text, patientId: t.patientId });
  },
  async tasksFor(cohort) {
    return useDemo.getState().tasks.filter((t) => t.toCohort === cohort);
  },
};
