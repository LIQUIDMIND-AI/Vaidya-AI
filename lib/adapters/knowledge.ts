// Knowledge adapter: RAG over PDFs (FR-03, FR-04).
// Mock now; in the pilot this becomes the Knowledge service (retrieve and cite over a vector index).

import { answers } from "@/data/answers";
import { docs as seedDocs } from "@/data/docs";
import { uid } from "@/lib/format";
import { useDemo } from "@/lib/store/demo";
import type { Citation, Cohort, DocType, KnowledgeDoc, PreparedAnswer, Specialty } from "@/lib/types";
import { latency, sleep, streamText } from "./stream";

export interface KnowledgeAdapter {
  ask(question: string, opts: { cohort: Cohort; scope?: DocType[] }): AsyncIterable<{ token?: string; citations?: Citation[]; notFound?: boolean }>;
  listDocs(filter?: Partial<Pick<KnowledgeDoc, "type" | "source">>): Promise<KnowledgeDoc[]>;
  getDoc(id: string): Promise<KnowledgeDoc>;
  ingest(file: File): AsyncIterable<{ stage: "reading" | "splitting" | "indexing" | "ready"; docId?: string }>;
  /** Suggested questions for a cohort (4 per cohort, FR-03). */
  suggestions(cohort: Cohort, specialty?: Specialty): Promise<PreparedAnswer[]>;
}

export const NOT_FOUND_TEXT = "I couldn't find this in the hospital's sources.";

const allDocs = (): KnowledgeDoc[] => [...useDemo.getState().uploadedDocs, ...seedDocs];

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();

/** Keyword matcher: an exact prepared question, or at least 2 keyword hits. No match → notFound. */
export function matchAnswer(question: string, scope?: DocType[]): PreparedAnswer | null {
  const q = norm(question);
  if (!q) return null;
  let best: { a: PreparedAnswer; score: number } | null = null;
  for (const a of answers) {
    if (scope?.length && !a.scope.some((t) => scope.includes(t))) continue;
    if (norm(a.question) === q) return a;
    const score = a.keywords.reduce((n, k) => n + (q.includes(norm(k)) ? 1 : 0), 0);
    if (score >= 2 && (!best || score > best.score)) best = { a, score };
  }
  return best?.a ?? null;
}

export const knowledge: KnowledgeAdapter = {
  async *ask(question, opts) {
    await latency(350, 700);
    const hit = matchAnswer(question, opts.scope);
    if (!hit) {
      // Never make an answer up (FR-03).
      yield { notFound: true };
      return;
    }
    for await (const token of streamText(hit.answer, { totalMs: 1500 })) yield { token };
    yield { citations: hit.citations };
  },

  async listDocs(filter) {
    return allDocs().filter((d) => (!filter?.type || d.type === filter.type) && (!filter?.source || d.source === filter.source));
  },

  async getDoc(id) {
    const d = allDocs().find((x) => x.id === id);
    if (!d) throw new Error(`Document ${id} not found`);
    return d;
  },

  async *ingest(file) {
    // Fake ingestion: Reading → Splitting into sections → Indexing → Ready (about 4 s).
    yield { stage: "reading" };
    await sleep(1100);
    yield { stage: "splitting" };
    await sleep(1300);
    yield { stage: "indexing" };
    await sleep(1500);
    const title = file.name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ").trim() || "Uploaded document";
    const doc: KnowledgeDoc = {
      id: uid("doc"),
      title: title.charAt(0).toUpperCase() + title.slice(1),
      type: "SOP",
      source: "pdf",
      owner: "Uploaded in demo",
      version: "v1.0",
      updatedAt: new Date().toISOString(),
      usedBy: ["doctor", "nurse"],
      pages: [
        {
          n: 1,
          sections: [
            { heading: "1. Purpose", text: `This document was uploaded during the demo (${file.name}, ${Math.max(1, Math.round(file.size / 1024))} KB). In the pilot, Vaidya reads the PDF, splits it into sections and indexes each one, so staff can ask questions and get answers that cite the exact page.` },
            { heading: "2. Status", text: "Indexed and ready. Sections from this document can now be cited by Ask Vaidya for the cohorts it is shared with." },
          ],
        },
      ],
    };
    useDemo.getState().addDoc(doc);
    yield { stage: "ready", docId: doc.id };
  },

  async suggestions(cohort, specialty) {
    if (cohort === "doctor" && specialty && specialty !== "general") {
      const s = answers.filter((a) => a.cohort === "doctor" && a.specialty === specialty);
      const general = answers.filter((a) => a.cohort === "doctor" && !a.specialty);
      return [...s, ...general].slice(0, 4);
    }
    const mine = answers.filter((a) => a.cohort === cohort && !a.specialty);
    if (mine.length >= 4) return mine.slice(0, 4);
    // Extended workspaces have 2 of their own: top up with widely useful ones.
    const extra = answers.filter((a) => ["nurse", "doctor"].includes(a.cohort) && !a.specialty && !mine.includes(a));
    return [...mine, ...extra].slice(0, 4);
  },
};

/** Build a citation to a section of a hub document by heading prefix, e.g. cite("pol-orbit", "4.2"). */
export function cite(docId: string, headingPrefix: string, quote?: string): Citation {
  const doc = seedDocs.find((d) => d.id === docId);
  if (doc) {
    for (const page of doc.pages) {
      const sec = page.sections.find((s) => s.heading.toLowerCase().startsWith(headingPrefix.toLowerCase()));
      if (sec) {
        const firstSentence = sec.text.split(/(?<=[.:;])\s|\n/)[0];
        return { docId, title: doc.title, section: sec.heading, page: page.n, quote: quote && sec.text.includes(quote) ? quote : firstSentence };
      }
    }
    const first = doc.pages[0].sections[0];
    return { docId, title: doc.title, section: first.heading, page: 1, quote: first.text.split(/(?<=[.:;])\s|\n/)[0] };
  }
  return { docId, title: docId, section: headingPrefix, page: 1, quote: quote ?? "" };
}
