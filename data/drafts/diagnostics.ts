import { studies } from "@/data/diagnostics";
import type { AIDraft } from "@/lib/types";

// Prepared AI drafts for the diagnostics workspace. The mock AI adapter streams these (lib/adapters/ai.ts).
// DX-05: the dictated words are put into the report template. Nothing is added to the impression:
// it is the radiologist's own sentence (BR-20).

const sentence = (s: string) => s.replace(/(\d+) millimetres/g, "$1 mm");

export const drafts: AIDraft[] = studies.map((s) => {
  const [technique, ...rest] = s.dictation;
  const impression = rest[rest.length - 1].replace(/^Impression:\s*/i, "");
  const urgent = /urgent finding/i.test(impression);
  const clean = impression.replace(/\s*This is an urgent finding\.?/i, "");
  return {
    id: `rad-report-${s.id}`,
    kind: "report",
    patientId: s.patientId,
    content: {
      "Clinical question": s.question,
      Technique: sentence(technique),
      Comparison: s.priors.length ? s.priors.map((p) => p.study).join("; ") : "No previous imaging in the record.",
      Findings: rest.slice(0, -1).map(sentence).map((l) => `• ${l}`).join("\n"),
      Impression: clean.charAt(0).toUpperCase() + clean.slice(1),
    },
    sources: [],
    flags: urgent ? [{ type: "risk", text: "You dictated \"urgent finding\". Use the Urgent finding button so the referring doctor's acknowledgement is recorded." }] : [],
    status: "draft",
  };
});
