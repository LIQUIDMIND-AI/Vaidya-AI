// AI adapter: drafts, extraction and checks for every cohort's AI features.
// Mock now (prepared content streamed like a model); in the pilot this is the AI service
// (Claude on AWS Bedrock). No network calls, keys or models are used in the prototype.

import { claims } from "@/data/claims";
import type { AIDraft, Claim, DraftKind } from "@/lib/types";
import { latency, sleep } from "./stream";

export interface CodeSuggestion {
  code: string;
  system: "ICD-10" | "Package";
  description: string;
  reason: string;
  /** The words in the discharge summary this code rests on. */
  quote: string;
  confidence: number;
}

export interface ExtractedField {
  name: string;
  value: string;
  confidence: "high" | "medium" | "low";
}

export interface RxFlag {
  id: string;
  type: "interaction" | "dose" | "allergy" | "duplicate" | "lasa";
  severity: "high" | "medium";
  text: string;
  detail: string;
}

export interface AIAdapter {
  draft(kind: DraftKind, input: { draftId?: string; patientId?: string; transcriptId?: string; claimId?: string }): AsyncIterable<Partial<AIDraft>>;
  extract(imageId: string): Promise<{ fields: ExtractedField[] }>;
  checkPreauth(claimId: string): Promise<Claim["ruleChecks"]>;
  checkPrescription(rxId: string): Promise<RxFlag[]>;
  suggestCodes(draftId: string): Promise<CodeSuggestion[]>;
}

// Each workspace keeps its prepared drafts in /data/drafts/<workspace>.ts.
const libraries = [
  () => import("@/data/drafts/doctor"),
  () => import("@/data/drafts/surgeon"),
  () => import("@/data/drafts/nurse"),
  () => import("@/data/drafts/frontdesk"),
  () => import("@/data/drafts/caseworker"),
  () => import("@/data/drafts/insurance"),
  () => import("@/data/drafts/pharmacy"),
  () => import("@/data/drafts/icu"),
  () => import("@/data/drafts/diagnostics"),
  () => import("@/data/drafts/dietician"),
  () => import("@/data/drafts/support"),
  () => import("@/data/drafts/operations"),
  () => import("@/data/drafts/stores"),
];

let cache: AIDraft[] | null = null;
async function allDrafts(): Promise<AIDraft[]> {
  if (!cache) cache = (await Promise.all(libraries.map((l) => l()))).flatMap((m) => m.drafts);
  return cache;
}

export async function findDraft(kind: DraftKind, input: { draftId?: string; patientId?: string; transcriptId?: string; claimId?: string }): Promise<AIDraft | undefined> {
  const all = await allDrafts();
  return (
    all.find((d) => input.draftId && d.id === input.draftId) ??
    all.find((d) => d.kind === kind && ((input.claimId && d.id.includes(input.claimId)) || (input.transcriptId && d.id.includes(input.transcriptId)))) ??
    all.find((d) => d.kind === kind && input.patientId && d.patientId === input.patientId)
  );
}

// Lazy lookups so workspaces can keep their prepared results next to their data.
const extractLib = () => import("@/data/extractions").then((m) => m.extractions);
const rxLib = () => import("@/data/rx-flags").then((m) => m.rxFlags);
const codeLib = () => import("@/data/codes").then((m) => m.codeSuggestions);

export const ai: AIAdapter = {
  async *draft(kind, input) {
    await latency();
    const d = await findDraft(kind, input);
    if (!d) return;
    yield { id: d.id, kind: d.kind, patientId: d.patientId, status: "draft" };
    // Reveal the draft section by section, like a model writing it.
    const content: Record<string, string> = {};
    for (const [key, value] of Object.entries(d.content)) {
      const words = value.split(/(\s+)/);
      const step = Math.max(3, Math.ceil(words.length / 6));
      for (let i = step; i < words.length + step; i += step) {
        content[key] = words.slice(0, i).join("");
        yield { content: { ...content } };
        await sleep(45);
      }
    }
    yield { content: { ...d.content }, sources: d.sources, flags: d.flags };
  },

  async extract(imageId) {
    await latency(700, 1300);
    const lib = await extractLib();
    return { fields: lib[imageId] ?? [] };
  },

  async checkPreauth(claimId) {
    await latency();
    return claims.find((c) => c.id === claimId)?.ruleChecks ?? [];
  },

  async checkPrescription(rxId) {
    await latency(250, 500);
    const lib = await rxLib();
    return lib[rxId] ?? [];
  },

  async suggestCodes(draftId) {
    await latency(500, 900);
    const lib = await codeLib();
    return lib[draftId] ?? [];
  },
};
