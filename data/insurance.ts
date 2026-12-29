import { cite } from "@/lib/adapters/knowledge";
import { hoursAgo } from "@/lib/format";
import type { Citation } from "@/lib/types";

// Insurance desk data: pre-auth forms, insurer queries, discharge summaries for coding,
// and 6 months of deductions (illustrative).

export interface PreauthForm {
  claimId: string;
  /** Diagnosis as first typed on the form (may not match the case sheet). */
  formDiagnosis: string;
  caseSheetDiagnosis: string;
  admissionDate: string;
  expectedStay: string;
  roomType: string;
  estimate: { item: string; amount: number }[];
  attachments: string[];
  /** Extra attachment / diagnosis applied when a failed rule is fixed. */
  fixes: Record<string, { attachment?: string; diagnosis?: string; done: string }>;
}

export const preauthForms: Record<string, PreauthForm> = {
  "CLM-1001": {
    claimId: "CLM-1001",
    formDiagnosis: "Cellulitis, right leg",
    caseSheetDiagnosis: "Diabetic foot infection (cellulitis), right foot; Type 2 diabetes mellitus",
    admissionDate: hoursAgo(26),
    expectedStay: "5 days",
    roomType: "General ward (twin sharing)",
    estimate: [
      { item: "Room and nursing (5 days)", amount: 22500 },
      { item: "Doctor visits and procedures (wound debridement)", amount: 18000 },
      { item: "Medicines and IV antibiotics", amount: 21500 },
      { item: "Investigations", amount: 12500 },
      { item: "Dressings and consumables (payable)", amount: 10000 },
    ],
    attachments: ["Pre-auth form (Part A and B)", "Photo ID (Aadhaar, masked)", "Orbit e-card", "Case sheet: admission note", "CBC, CRP, blood sugar reports", "Wound swab culture request"],
    fixes: {
      hba1c: { attachment: "HbA1c report, 12-Dec-2026 (8.9%)", done: "HbA1c report attached from the lab system" },
      diagnosis: { diagnosis: "Diabetic foot infection (cellulitis), right foot; Type 2 diabetes mellitus", done: "Form diagnosis replaced with the case-sheet diagnosis" },
    },
  },
  "CLM-1002": {
    claimId: "CLM-1002",
    formDiagnosis: "Distal radius fracture, left",
    caseSheetDiagnosis: "Distal radius fracture, left",
    admissionDate: hoursAgo(20),
    expectedStay: "2 days",
    roomType: "General ward (twin sharing)",
    estimate: [
      { item: "Room and nursing (2 days)", amount: 9000 },
      { item: "Surgeon, anaesthetist and OT charges", amount: 46000 },
      { item: "Plate and screws", amount: 28000 },
      { item: "Medicines and consumables (payable)", amount: 8000 },
      { item: "Investigations and X-rays", amount: 5000 },
    ],
    attachments: ["Pre-auth form (Part A and B)", "Photo ID (Aadhaar, masked)", "Orbit e-card", "Case sheet: admission note", "X-ray wrist AP and lateral"],
    fixes: { implant: { attachment: "Vendor quotation: 2.4 mm volar locking plate, left (₹26,500)", done: "Implant quotation attached with make and size" } },
  },
  "CLM-1003": {
    claimId: "CLM-1003",
    formDiagnosis: "Symptomatic gallstones (cholelithiasis)",
    caseSheetDiagnosis: "Symptomatic gallstones (cholelithiasis)",
    admissionDate: hoursAgo(30),
    expectedStay: "2 days",
    roomType: "General ward (twin sharing)",
    estimate: [
      { item: "Package: laparoscopic cholecystectomy", amount: 58000 },
      { item: "Pre-operative investigations", amount: 6000 },
      { item: "Medicines after discharge (5 days)", amount: 4000 },
    ],
    attachments: ["Pre-auth form (Part A and B)", "Photo ID (Aadhaar, masked)", "Orbit e-card", "Case sheet: admission note", "Ultrasound abdomen report", "Pre-anaesthetic check-up"],
    fixes: {},
  },
};

export interface InsurerQuery {
  claimId: string;
  from: string;
  subject: string;
  receivedAt: string;
  /** Reply clock from the policy wording. */
  replyDue: string;
  points: string[];
  source: Citation;
  draftId: string;
}

export const insurerQueries: Record<string, InsurerQuery> = {
  "CLM-1006": {
    claimId: "CLM-1006",
    from: "ClearPath TPA · Pre-auth cell",
    subject: "Query on pre-authorisation request CLM-1006 (Thomas Mathew)",
    receivedAt: hoursAgo(2),
    replyDue: "Reply within 6 hours of the query",
    points: [
      "Please share the MRI lumbar spine report supporting the diagnosis of L4–L5 disc prolapse.",
      "Duration of symptoms and details of conservative treatment tried before surgery are not mentioned.",
      "The estimate shows ‘OT consumables’ of ₹14,000 outside the package. Please justify or revise.",
    ],
    source: cite("pol-clearpath", "4."),
    draftId: "reply-CLM-1006",
  },
  "CLM-1008": {
    claimId: "CLM-1008",
    from: "Meridian General Insurance · Claims desk",
    subject: "Additional information required: CLM-1008 (Suresh Patil)",
    receivedAt: hoursAgo(5),
    replyDue: "Reply within 6 hours of the query",
    points: [
      "Please confirm whether the patient has a history of alcohol use, with the treating doctor's note.",
      "Serum amylase and lipase reports at admission are not attached.",
      "Policy inception date is 14 months ago: confirm this is not a pre-existing condition.",
    ],
    source: cite("pol-meridian", "2."),
    draftId: "reply-CLM-1008",
  },
};

export interface CodingCase {
  claimId: string;
  summaryTitle: string;
  /** Discharge summary paragraphs. Code suggestions quote these exactly. */
  summary: { heading: string; text: string }[];
  alternatives: Record<string, { code: string; description: string }[]>;
}

export const codingCases: Record<string, CodingCase> = {
  "CLM-1010": {
    claimId: "CLM-1010",
    summaryTitle: "Discharge summary · Ramesh Babu",
    summary: [
      { heading: "Diagnosis", text: "Admitted with community-acquired pneumonia of the right lower lobe; sputum culture showed no growth." },
      { heading: "History", text: "64-year-old ex-smoker; occasional wheeze treated with salbutamol nebulisation. Known allergy: sulfonamides (rash)." },
      { heading: "Course in hospital", text: "Treated with IV ceftriaxone and azithromycin, switched to oral on day 3. 5-day ward stay; oxygen by nasal prongs for 36 hours; no ICU admission. Afebrile for 48 hours before discharge." },
      { heading: "Condition at discharge", text: "Stable, SpO2 97% on room air. Review in the medicine OPD after 7 days with a chest X-ray." },
    ],
    alternatives: {
      "J18.1": [{ code: "J18.9", description: "Pneumonia, unspecified organism" }, { code: "J15.9", description: "Unspecified bacterial pneumonia" }],
      "J44.1": [{ code: "Z87.891", description: "Personal history of nicotine dependence" }, { code: "R06.2", description: "Wheezing" }],
      "Z88.2": [{ code: "Z88.8", description: "Allergy status to other drugs" }],
      "CP-MED-114": [{ code: "CP-MED-115", description: "Pneumonia with ICU stay" }],
    },
  },
  "CLM-1012": {
    claimId: "CLM-1012",
    summaryTitle: "Discharge summary · Fatima Begum",
    summary: [
      { heading: "Diagnosis", text: "Admitted with acute decompensated heart failure with ejection fraction 32% on echocardiography." },
      { heading: "History", text: "71-year-old woman, known hypertensive on ramipril. No diabetes." },
      { heading: "Course in hospital", text: "She was managed with IV diuretics; weight down 3.2 kg; no ICU stay. Fluid restricted to 1.5 L per day with a low-salt diet." },
      { heading: "Condition at discharge", text: "Comfortable at rest, no breathlessness lying flat. Review in the heart failure clinic in 7 days." },
    ],
    alternatives: {
      "I50.22": [{ code: "I50.23", description: "Acute on chronic systolic heart failure" }, { code: "I50.9", description: "Heart failure, unspecified" }],
      I10: [{ code: "I11.0", description: "Hypertensive heart disease with heart failure" }],
      "MG-029": [{ code: "MG-030", description: "Heart failure with ICU care" }],
    },
  },
};

// ---- INS-05: deductions and denials, last 6 months (illustrative) ----

export const deductionMonths = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const deductionsByReason = [
  { reason: "Non-payable items billed", amount: 412000, claims: 61, fixable: true },
  { reason: "Unbundling of package items", amount: 365000, claims: 34, fixable: true },
  { reason: "Missing documents", amount: 298000, claims: 47, fixable: true },
  { reason: "Room rent above eligibility", amount: 241000, claims: 29, fixable: false },
  { reason: "Coding mismatch", amount: 187000, claims: 22, fixable: true },
  { reason: "Implant above price cap", amount: 132000, claims: 9, fixable: false },
];

export const deductionsByInsurer = [
  { payer: "Orbit Health Insurance", months: [112000, 98000, 104000, 91000, 86000, 74000] },
  { payer: "ClearPath TPA", months: [136000, 141000, 128000, 119000, 97000, 88000] },
  { payer: "Meridian General Insurance", months: [84000, 79000, 81000, 70000, 62000, 55000] },
];

export const deductionsByDepartment = [
  { department: "Orthopaedics", amount: 438000 },
  { department: "Cardiology", amount: 352000 },
  { department: "General Surgery", amount: 296000 },
  { department: "General Medicine", amount: 247000 },
  { department: "Gastroenterology", amount: 171000 },
  { department: "Others", amount: 131000 },
];

export const fixableCauses = [
  { title: "Non-payable consumables left in the bill", detail: "Gloves, masks and admission kits were billed on 61 claims. The pre-submission check now removes them before the final bill goes out.", saving: 412000, source: cite("pol-orbit", "5.2") },
  { title: "Package items billed separately (unbundling)", detail: "OT consumables and routine investigations billed on top of the package on 34 claims. The coding assistant flags these at coding time.", saving: 365000, source: cite("pol-clearpath", "6.") },
  { title: "Claims sent without a required document", detail: "Most often the implant sticker, HbA1c report or final lab report. The pre-auth builder holds the readiness score below 100 until they are attached.", saving: 298000, source: cite("pol-clearpath", "7.") },
];
