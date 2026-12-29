import { cite } from "@/lib/adapters/knowledge";
import type { Claim, RuleCheck } from "@/lib/types";

// 15 claims spread across all board stages (INS-01). Payers are fictional.
// CLM-1001 is the demo script's pre-auth: readiness 70, two failed rules with policy citations.

const pass = (id: string, rule: string, weight: number, docId: string, section: string): RuleCheck => ({ id, rule, pass: true, weight, source: cite(docId, section) });

const orbitBase = (): RuleCheck[] => [
  pass("identity", "Photo ID and policy e-card attached", 15, "pol-orbit", "3.2"),
  pass("form", "Pre-auth form complete, signed by the treating doctor", 15, "pol-orbit", "2."),
  pass("estimate", "Itemised cost estimate within room-rent limit", 20, "pol-orbit", "5.1"),
  pass("nonpayable", "No non-payable items in the estimate", 10, "pol-orbit", "5.2"),
  pass("investigations", "Admission investigations attached", 10, "pol-orbit", "4.1"),
];

export const claims: Claim[] = [
  {
    id: "CLM-1001", patientId: "P001", payer: "Orbit Health Insurance", stage: "draft", amount: 84500, daysWaiting: 0, readiness: 70,
    procedure: "Medical management: diabetic foot infection",
    ruleChecks: [
      ...orbitBase(),
      {
        id: "hba1c", rule: "HbA1c report (last 90 days) attached for a diabetes-related admission", pass: false, weight: 15,
        why: "No HbA1c report in the file. Orbit asks for one dated within the last 90 days for any diabetes-related claim.",
        fix: "Attach HbA1c report from lab (12-Dec-2026, 8.9%)",
        source: cite("pol-orbit", "4.2"),
      },
      {
        id: "diagnosis", rule: "Diagnosis on the form matches the treating doctor's case sheet", pass: false, weight: 15,
        why: "Form says “Cellulitis, right leg”. Case sheet says “Diabetic foot infection (cellulitis), right foot; Type 2 diabetes mellitus”.",
        fix: "Use the case-sheet diagnosis on the form",
        source: cite("pol-orbit", "3.1"),
      },
    ],
  },
  {
    id: "CLM-1002", patientId: "P010", payer: "Orbit Health Insurance", stage: "draft", amount: 96000, daysWaiting: 0, readiness: 85,
    procedure: "ORIF with plating: distal radius fracture, left",
    ruleChecks: [
      ...orbitBase(),
      pass("xray", "Pre-operative X-rays attached", 15, "pol-orbit", "4.1"),
      { id: "implant", rule: "Implant quotation within the price cap, with make and size", pass: false, weight: 15, why: "The estimate lists “plate and screws” as one line with no make, size or quotation.", fix: "Attach vendor quotation for 2.4 mm volar locking plate", source: cite("pol-orbit", "7.1") },
    ],
  },
  {
    id: "CLM-1003", patientId: "P017", payer: "Orbit Health Insurance", stage: "draft", amount: 68000, daysWaiting: 0, readiness: 100,
    procedure: "Laparoscopic cholecystectomy",
    ruleChecks: [...orbitBase(), pass("usg", "Ultrasound abdomen report attached", 15, "pol-orbit", "4.1"), pass("diagnosis", "Diagnosis on the form matches the case sheet", 15, "pol-orbit", "3.1")],
  },
  { id: "CLM-1005", patientId: "P008", payer: "Meridian General Insurance", stage: "sent", amount: 185000, daysWaiting: 0, readiness: 100, procedure: "Hemiarthroplasty: fracture neck of femur, left", ruleChecks: [] },
  { id: "CLM-1007", patientId: "P014", payer: "Orbit Health Insurance", stage: "sent", amount: 240000, daysWaiting: 1, readiness: 100, procedure: "ICU care: severe pneumonia with sepsis", ruleChecks: [] },
  { id: "CLM-1006", patientId: "P009", payer: "ClearPath TPA", stage: "query", amount: 112000, daysWaiting: 1, readiness: 90, procedure: "Microdiscectomy L4–L5", ruleChecks: [] },
  { id: "CLM-1008", patientId: "P004", payer: "Meridian General Insurance", stage: "query", amount: 58000, daysWaiting: 2, readiness: 85, procedure: "Medical management: acute pancreatitis", ruleChecks: [] },
  { id: "CLM-1004", patientId: "P007", payer: "Orbit Health Insurance", stage: "approved", amount: 210000, daysWaiting: 1, readiness: 100, procedure: "Total knee replacement, right", ruleChecks: [] },
  { id: "CLM-1010", patientId: "P002", payer: "ClearPath TPA", stage: "approved", amount: 62000, daysWaiting: 5, readiness: 100, procedure: "Medical management: community-acquired pneumonia", ruleChecks: [] },
  { id: "CLM-1011", patientId: "P013", payer: "Meridian General Insurance", stage: "approved", amount: 198000, daysWaiting: 0, readiness: 100, procedure: "Primary PTCA with one drug-eluting stent", ruleChecks: [] },
  { id: "CLM-1012", patientId: "P003", payer: "PM-JAY", stage: "finalBill", amount: 18900, daysWaiting: 0, readiness: 100, procedure: "Heart failure: medical package", ruleChecks: [] },
  { id: "CLM-1013", patientId: "P015", payer: "ClearPath TPA", stage: "finalBill", amount: 176000, daysWaiting: 1, readiness: 100, procedure: "Acute stroke: thrombolysis and ICU care", ruleChecks: [] },
  { id: "CLM-1014", patientId: "P040", payer: "Orbit Health Insurance", stage: "settled", amount: 205000, daysWaiting: 42, readiness: 100, procedure: "Total knee replacement, left", ruleChecks: [] },
  { id: "CLM-1015", patientId: "P031", payer: "Orbit Health Insurance", stage: "settled", amount: 152000, daysWaiting: 28, readiness: 100, procedure: "PTCA with one drug-eluting stent", ruleChecks: [] },
  { id: "CLM-1009", patientId: "P037", payer: "ClearPath TPA", stage: "deducted", amount: 74000, daysWaiting: 19, readiness: 100, procedure: "ERCP with stone extraction", ruleChecks: [], deductedAmount: 18400, deductionReason: "Unbundling: consumables billed separately from the package" },
  { id: "CLM-1016", patientId: "P033", payer: "Meridian General Insurance", stage: "deducted", amount: 46000, daysWaiting: 24, readiness: 100, procedure: "Bronchoscopy with lavage", ruleChecks: [], deductedAmount: 9200, deductionReason: "Room rent above eligibility: proportionate deduction" },
];

export const claimById = (id: string) => claims.find((c) => c.id === id);
