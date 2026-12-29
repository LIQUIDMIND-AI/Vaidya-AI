import type { RxFlag } from "@/lib/adapters/ai";

// Prepared prescription-check results (PH-01), keyed by prescription id.
// Source label in the UI: "licensed drug database (placeholder)".
// Exactly 4 of the 10 prescriptions in data/pharmacy.ts carry flags. Alerts are kept few and useful.
export const rxFlags: Record<string, RxFlag[]> = {
  "rx-1": [
    {
      id: "rx-1-f1",
      type: "interaction",
      severity: "high",
      text: "Diclofenac with warfarin: higher risk of serious bleeding",
      detail: "The patient takes warfarin 3 mg once daily. An NSAID such as diclofenac on top of warfarin raises the risk of stomach and other bleeding. The formulary advises avoiding the combination and using paracetamol for pain.",
    },
  ],
  "rx-2": [
    {
      id: "rx-2-f1",
      type: "allergy",
      severity: "high",
      text: "Amoxicillin-clavulanate ordered for a patient with a recorded penicillin allergy",
      detail: "Moxiguard 625 is amoxicillin with clavulanic acid, a penicillin. The record shows a rash after amoxicillin. The formulary says not to dispense against an allergy clash until the prescriber has reviewed it.",
    },
  ],
  "rx-3": [
    {
      id: "rx-3-f1",
      type: "dose",
      severity: "high",
      text: "Paracetamol total would be 8.2 g in 24 hours (limit 4 g)",
      detail: "This order is 2 tablets of 650 mg every 6 hours (5.2 g a day). The patient already has paracetamol 1 g IV every 8 hours (3 g a day). Oral and IV doses count towards the same 4 g limit.",
    },
    {
      id: "rx-3-f2",
      type: "duplicate",
      severity: "medium",
      text: "Duplicate therapy: paracetamol is on two active orders",
      detail: "Paracetamol 1 g IV 8-hourly is still active on the medication chart. If the plan is to step down from IV to tablets, the IV order should be stopped first.",
    },
  ],
  "rx-4": [
    {
      id: "rx-4-f1",
      type: "lasa",
      severity: "medium",
      text: "Look-alike names: written as “Glimera 500”, but Glimera comes only as 1 mg and 2 mg",
      detail: "Glycimet (metformin) and Glimera (glimepiride) are a look-alike pair on the hospital list. The strength 500 mg and the patient's current metformin 500 mg suggest Glycimet 500 was meant. Read the name and strength aloud against the prescription before dispensing.",
    },
  ],
};
