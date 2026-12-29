import { slotIso } from "@/data/nurse";
import { cite } from "@/lib/adapters/knowledge";
import { fmtTime } from "@/lib/format";
import type { AIDraft } from "@/lib/types";

// Prepared AI drafts for the nurse workspace. The mock AI adapter streams these (lib/adapters/ai.ts).
// NUR-03: one SBAR handover per patient, built from the shift's entries.

const sbar = (patientId: string, s: string, b: string, a: string, r: string, flags: AIDraft["flags"] = [], sources: AIDraft["sources"] = []): AIDraft => ({
  id: `handover-${patientId}`,
  kind: "handover",
  patientId,
  content: { Situation: s, Background: b, Assessment: a, Recommendation: r },
  flags,
  sources,
  status: "draft",
});

const overdue = fmtTime(slotIso(-1));

export const drafts: AIDraft[] = [
  sbar(
    "P005",
    "Anjali Hegde, 34 F, bed 09. Dengue fever with warning signs, day 3 of admission. Early-warning score is 7 (high) on the last set of vitals.",
    "Admitted 2 days ago with fever and vomiting. Platelet count 62,000/µL this morning (down from 88,000). On IV fluids as per chart and paracetamol 650 mg 6-hourly. No known allergies.",
    "BP 98/62 (falling over the shift), pulse 114, temperature 38.4 °C, respiratory rate 22, SpO2 97% on room air. Urine output 380 mL since 7:00 am. No bleeding seen. Taking oral fluids poorly.",
    "1. Hourly vitals and urine output; inform the duty doctor if systolic BP is below 90 or urine output falls.\n2. Repeat platelet count sample is due at 1:00 pm.\n3. Check gums, skin and stool for bleeding at each round.\n4. No intramuscular injections.",
    [{ type: "risk", text: "Early-warning score 7 (rule-based): BP falling and pulse rising across the last 3 readings. Doctor review has been requested but is not yet charted." }],
  ),
  sbar(
    "P006",
    "Mohammed Rafiq, 67 M, bed 05. COPD with acute exacerbation, on oxygen at 2 L/min. Early-warning score is 6 (medium).",
    "Day 4 of admission. Atrial fibrillation on warfarin (INR 2.6 yesterday). Penicillin allergy. On nebulisation 6-hourly, prednisolone and doxycycline.",
    "Respiratory rate 21, SpO2 94% on 2 L/min, pulse 98 irregular, BP 130/82, afebrile. Breathless on walking to the toilet. A new prescription for diclofenac is on hold at the pharmacy for an interaction check with warfarin.",
    "1. Keep SpO2 at 88–92% as ordered; do not raise oxygen without a doctor's order.\n2. Do not give diclofenac until the pharmacy and doctor confirm.\n3. Nebulisation is due this hour; peak flow after.\n4. Watch for bleeding (on warfarin).",
    [
      { type: "conflict", text: "Diclofenac was prescribed today while the patient is on warfarin. It is on hold at the pharmacy: do not give." },
      { type: "risk", text: "SpO2 is 94% on oxygen, above the ordered range of 88–92%. Check the flow rate." },
    ],
  ),
  sbar(
    "P001",
    "Lakshmi Devi, 58 F, bed 12. Diabetic foot infection (cellulitis), right foot. Stable; low-grade fever continues.",
    "Admitted yesterday. Type 2 diabetes on insulin glargine at night and metformin. On IV amoxicillin-clavulanate 1.2 g 8-hourly. No known allergies. Pre-auth with Orbit Health Insurance is in progress.",
    "BP 136/84, pulse 92, temperature 37.9 °C. Blood sugar before breakfast 168 mg/dL. Right foot: redness has not spread beyond the marked line; dressing dry. Pain score 3/10.",
    "1. Give the IV antibiotic dose that is overdue and chart it.\n2. Blood sugar check before lunch and dinner.\n3. Dressing change is due; note any spread beyond the marked line.\n4. Keep the foot raised on a pillow.",
    [{ type: "risk", text: `Antibiotic dose due at ${overdue} not yet charted (amoxicillin-clavulanate 1.2 g IV).` }],
  ),
  sbar(
    "P012",
    "Shanthamma, 76 F, bed 11. Urinary tract infection with delirium. High fall risk; confused at times this shift.",
    "Day 4 of admission. On IV ceftriaxone 1 g once daily and tamsulosin at night. Lives with her son; speaks Kannada. Yellow fall-risk band on.",
    "BP 128/76, pulse 84, temperature 37.6 °C (coming down). Oriented to person, not to time. Tried to get out of bed alone once at about 11:00 am; no fall. Drinking about 600 mL so far.",
    "1. Bed rails up, bed at the lowest height, call bell in reach; hourly fall-risk rounds.\n2. A family member to stay at the bedside overnight.\n3. Encourage fluids; chart intake and output.\n4. Reassess fall risk at the start of the shift.",
    [{ type: "risk", text: "Attempted to leave the bed alone at about 11:00 am. Fall-risk reassessment for this shift is not yet charted." }],
    [cite("sop-falls", "4. Precautions")],
  ),
  sbar(
    "P003",
    "Fatima Begum, 71 F, bed 07. Heart failure, improving. Likely discharge today after the doctor's round.",
    "Day 5 of admission for acute decompensation. On furosemide, ramipril, spironolactone and bisoprolol. PM-JAY package pre-authorised. Low-salt diet; fluid limit 1.5 L.",
    "BP 108/66, pulse 76, SpO2 96% on room air. Weight down 3.2 kg since admission. No breathlessness at rest. Fluid intake 700 mL so far today.",
    "1. Check the pulse before bisoprolol (hold and inform the doctor if below 55).\n2. Continue the fluid limit and daily weight.\n3. Discharge teaching in Hindi once the summary is signed.",
  ),
  sbar(
    "P002",
    "Ramesh Babu, 64 M, bed 04. Pneumonia, recovered. Planned for discharge today; waiting for the summary and final approval.",
    "Day 6 of admission. Switched from IV to oral antibiotics yesterday. Sulfonamide allergy. ClearPath TPA pre-auth approved.",
    "Afebrile for 48 hours. BP 122/78, pulse 78, SpO2 97% on room air. Eating and walking well. IV cannula still in place.",
    "1. Remove the IV cannula before discharge.\n2. Inhaler technique teaching is pending.\n3. Hand over discharge medicines once the pharmacy marks them ready.",
    [{ type: "missing", text: "Inhaler technique teaching is not charted yet. It is needed before discharge." }],
  ),
];
