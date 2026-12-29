import { daysAgo, hoursAgo, minsAgo } from "@/lib/format";
import type { Cohort } from "@/lib/types";

// Seed data for the Case workers workspace (CW-01 to CW-04). All people and replies are invented.

/* ----------------------------------------------------------------------------------------- */
/* CW-01: discharge readiness board                                                           */
/* ----------------------------------------------------------------------------------------- */

/** What the case worker sets. "process" = paperwork running; the board derives Blocked / Ready from the blockers. */
export type BaseStage = "planned" | "fit" | "process" | "discharged";
export type BoardColumn = "planned" | "fit" | "blocked" | "ready" | "discharged";
export type BlockerKind = "summary" | "approval" | "meds";

export interface BlockerSeed {
  kind: BlockerKind;
  /** When the case worker started waiting for it. */
  since: string;
  /** Already cleared in the seed (before the demo starts). */
  done?: boolean;
  /** Who cleared it and when, shown on the ticked row. */
  doneBy?: string;
  doneAt?: string;
}

export interface DischargeCase {
  id: string;
  /** One of the 40 shared patients; the two patients discharged earlier today are extras. */
  patientId?: string;
  extra?: { name: string; age: number; sex: "M" | "F"; ward: string; bed: string; payer: string; diagnosis: string };
  stage: BaseStage;
  /** Short line under the name: where things stand. */
  note: string;
  /** Planned cards: when the doctor expects to decide. */
  expected?: string;
  blockers: BlockerSeed[];
  dischargedAt?: string;
}

export const BLOCKER_META: Record<BlockerKind, { open: string; done: string; owner: Cohort; ownerLabel: string; nudge: (name: string, where: string) => string }> = {
  summary: {
    open: "Discharge summary not signed",
    done: "Summary signed",
    owner: "doctor",
    ownerLabel: "Doctor",
    nudge: (name, where) => `Discharge summary for ${name} (${where}) is waiting for your signature: the discharge is blocked on it`,
  },
  approval: {
    open: "Final insurer approval pending",
    done: "Final approval received",
    owner: "insurance",
    ownerLabel: "Insurance desk",
    nudge: (name, where) => `Final approval for ${name} (${where}) is still pending with the payer: please chase, discharge is blocked on it`,
  },
  meds: {
    open: "Discharge medicines not ready",
    done: "Discharge medicines ready",
    owner: "pharmacy",
    ownerLabel: "Pharmacy",
    nudge: (name, where) => `Discharge medicines for ${name} (${where}) are not ready yet: please pack and send to the ward`,
  },
};

export const dischargeCases: DischargeCase[] = [
  // Planned: the doctor has not decided yet.
  { id: "dc-P004", patientId: "P004", stage: "planned", note: "Oral diet started; doctor to review tomorrow", expected: "Likely tomorrow", blockers: [] },
  { id: "dc-P012", patientId: "P012", stage: "planned", note: "IV antibiotics day 3; family counselling on fall risk booked", expected: "Likely in 2 days", blockers: [] },
  // Medically fit: the doctor has decided; paperwork not started.
  { id: "dc-P005", patientId: "P005", stage: "fit", note: "Declared fit on this morning's round. Self-pay: no insurer approval needed", blockers: [] },
  // Demo story: one open blocker, owned by the doctor. Approving the summary in the Doctors workspace moves this card to Ready.
  {
    id: "dc-P002",
    patientId: "P002",
    stage: "process",
    note: "Declared fit on the ward round",
    blockers: [
      { kind: "summary", since: minsAgo(50) },
      { kind: "approval", since: minsAgo(50), done: true, doneBy: "Suresh Kumar", doneAt: minsAgo(22) },
      { kind: "meds", since: minsAgo(50), done: true, doneBy: "Farhan Ali", doneAt: minsAgo(31) },
    ],
  },
  {
    id: "dc-P003",
    patientId: "P003",
    stage: "process",
    note: "Declared fit on the ward round",
    blockers: [
      { kind: "summary", since: minsAgo(95), done: true, doneBy: "Dr Ananya Rao", doneAt: minsAgo(70) },
      { kind: "approval", since: minsAgo(70) },
      { kind: "meds", since: minsAgo(40) },
    ],
  },
  {
    id: "dc-P017",
    patientId: "P017",
    stage: "process",
    note: "Post-op day 1; surgeon cleared for discharge",
    blockers: [
      { kind: "summary", since: minsAgo(150), done: true, doneBy: "Dr Fatima Sheikh", doneAt: minsAgo(96) },
      { kind: "approval", since: minsAgo(150), done: true, doneBy: "Suresh Kumar", doneAt: minsAgo(38) },
      { kind: "meds", since: minsAgo(150), done: true, doneBy: "Farhan Ali", doneAt: minsAgo(64) },
    ],
  },
  // Discharged earlier today (no longer in a bed, so not among the 40 current patients).
  {
    id: "dc-x1",
    extra: { name: "Savitri Bai", age: 47, sex: "F", ward: "Ward 3B", bed: "14", payer: "Self-pay", diagnosis: "Dengue fever, recovered" },
    stage: "discharged",
    note: "Paperwork ready 1 h 10 min after the doctor's decision",
    blockers: [],
    dischargedAt: hoursAgo(3),
  },
  {
    id: "dc-x2",
    extra: { name: "Mahesh Kulkarni", age: 41, sex: "M", ward: "Ward 4A", bed: "05", payer: "Orbit Health Insurance", diagnosis: "Inguinal hernia repair, day 2" },
    stage: "discharged",
    note: "Paperwork ready 1 h 35 min after the doctor's decision",
    blockers: [],
    dischargedAt: hoursAgo(2),
  },
];

/* ----------------------------------------------------------------------------------------- */
/* CW-02: scheme eligibility checker                                                          */
/* ----------------------------------------------------------------------------------------- */

export type CriterionStatus = "met" | "notmet" | "needdoc";

export interface SchemeCriterion {
  text: string;
  status: CriterionStatus;
  detail: string;
  /** Heading prefix in the crawled "pmjay-packages" document. */
  ref: string;
}

export interface SchemeDocument {
  name: string;
  status: "onfile" | "needed";
  note?: string;
}

export interface SchemeAssessment {
  patientId: string;
  scheme: "PM-JAY" | "State scheme";
  schemeLong: string;
  verdict: "likely" | "possible" | "unlikely";
  headline: string;
  summary: string;
  criteria: SchemeCriterion[];
  documents: SchemeDocument[];
  pkg?: { code: string; name: string; rate: string; basis: string; estimate?: number; estimateNote?: string; ref: string };
  /** Family cover for the year, where a card is on file. */
  cover?: { limit: number; used: number };
  /** Heading prefixes cited for the whole assessment. */
  refs: string[];
}

/** Prepared assessments for the patients who already hold a scheme card. */
export const schemeAssessments: SchemeAssessment[] = [
  {
    patientId: "P003",
    scheme: "PM-JAY",
    schemeLong: "PM-JAY (national scheme)",
    verdict: "likely",
    headline: "Likely eligible under PM-JAY",
    summary: "The family card on file matches the beneficiary ID, and heart failure care is paid as a medical package per day in a general ward. One document is still needed before the claim is sent.",
    criteria: [
      { text: "Family is listed in the scheme's beneficiary database", status: "met", detail: "Beneficiary ID PMJAY-KA-88104427 was verified at the help desk on admission.", ref: "1." },
      { text: "Family cover of ₹5,00,000 for the year has balance left", status: "met", detail: "₹38,400 used this year by the family; the balance covers this stay.", ref: "1." },
      { text: "Condition has a package, and pre-existing illness is covered", status: "met", detail: "Covered from day one; no waiting period applies under the scheme.", ref: "1." },
      { text: "Photo identity confirmed at the scheme help desk", status: "met", detail: "Government photo ID copy is attached to the registration.", ref: "2." },
      { text: "Ration card or family ID links the patient to the listed family", status: "needdoc", detail: "Not on file yet. The son has been asked to bring it before discharge.", ref: "2." },
      { text: "Stay is within the approved number of days", status: "met", detail: "Approved for 5 days; today is day 4. A longer stay would need an extension request.", ref: "4." },
    ],
    documents: [
      { name: "PM-JAY family card / beneficiary ID", status: "onfile", note: "Scanned at registration" },
      { name: "Government photo identity card", status: "onfile", note: "Scanned at registration" },
      { name: "Ration card or family ID", status: "needed", note: "Family to bring; a photo on WhatsApp is accepted for scanning" },
      { name: "Signed discharge summary", status: "onfile", note: "Signed by Dr Ananya Rao" },
      { name: "Patient feedback form", status: "needed", note: "Taken at discharge" },
    ],
    pkg: { code: "MG-029", name: "Heart failure, acute decompensation (general ward)", rate: "₹2,100 per day", basis: "Medical packages are paid per day in a general ward for an approved number of days.", estimate: 10500, estimateNote: "5 approved days × ₹2,100", ref: "4." },
    cover: { limit: 500000, used: 38400 },
    refs: ["1.", "2.", "3.", "4.", "7.", "9."],
  },
  {
    patientId: "P016",
    scheme: "PM-JAY",
    schemeLong: "PM-JAY (national scheme)",
    verdict: "likely",
    headline: "Likely eligible under PM-JAY",
    summary: "The beneficiary ID is verified and maintenance haemodialysis has its own per-session package. The monthly block of sessions needs a fresh nephrologist's prescription.",
    criteria: [
      { text: "Family is listed in the scheme's beneficiary database", status: "met", detail: "Beneficiary ID PMJAY-KA-90218856 was verified at the help desk.", ref: "1." },
      { text: "Family cover of ₹5,00,000 for the year has balance left", status: "met", detail: "₹1,62,000 used this year, mostly dialysis sessions; balance ₹3,38,000.", ref: "1." },
      { text: "Dialysis is covered as a package per session", status: "met", detail: "NE-006 includes the dialyser, tubing and routine medicines used in the session.", ref: "6." },
      { text: "Pre-authorisation for this month's block of sessions", status: "needdoc", detail: "Last block ended 3 days ago. A new prescription stating sessions per week is needed.", ref: "6." },
      { text: "Photo identity and family link confirmed", status: "met", detail: "Photo ID and ration card copies are on file.", ref: "2." },
    ],
    documents: [
      { name: "PM-JAY family card / beneficiary ID", status: "onfile", note: "On file since first registration" },
      { name: "Government photo identity card", status: "onfile" },
      { name: "Ration card or family ID", status: "onfile" },
      { name: "Nephrologist's prescription with sessions per week", status: "needed", note: "Ask Dr Sanjay Gupta's team" },
      { name: "Session log with patient confirmation", status: "needed", note: "Recorded at each session; claimed as a monthly batch" },
    ],
    pkg: { code: "NE-006", name: "Haemodialysis, per session", rate: "₹1,500 per session", basis: "Pre-authorised once for a block of sessions, usually one month.", estimate: 18000, estimateNote: "12 sessions this month × ₹1,500", ref: "6." },
    cover: { limit: 500000, used: 162000 },
    refs: ["1.", "2.", "6.", "7.", "9."],
  },
  {
    patientId: "P012",
    scheme: "PM-JAY",
    schemeLong: "PM-JAY (national scheme)",
    verdict: "likely",
    headline: "Likely eligible under PM-JAY",
    summary: "The beneficiary ID is verified. The infection is treated under a medical package paid per day; the approved days end tomorrow, so an extension request may be needed.",
    criteria: [
      { text: "Family is listed in the scheme's beneficiary database", status: "met", detail: "Beneficiary ID PMJAY-KA-77120934 was verified at the help desk.", ref: "1." },
      { text: "Family cover of ₹5,00,000 for the year has balance left", status: "met", detail: "No claims by the family this year.", ref: "1." },
      { text: "No age limit applies", status: "met", detail: "The patient is 76; the scheme has no limit on age or family size.", ref: "1." },
      { text: "Photo identity and family link confirmed", status: "met", detail: "Photo ID and ration card copies are on file.", ref: "2." },
      { text: "Stay is within the approved number of days", status: "needdoc", detail: "Approved for 4 days; today is day 3. Clinical notes are needed if the stay goes beyond tomorrow.", ref: "4." },
    ],
    documents: [
      { name: "PM-JAY family card / beneficiary ID", status: "onfile" },
      { name: "Government photo identity card", status: "onfile" },
      { name: "Ration card or family ID", status: "onfile" },
      { name: "Extension request with clinical notes", status: "needed", note: "Only if the stay is longer than the approved 4 days" },
    ],
    pkg: { code: "MG-036", name: "Urinary tract infection, complicated (general ward)", rate: "₹2,100 per day", basis: "Medical packages are paid per day in a general ward for an approved number of days.", estimate: 8400, estimateNote: "4 approved days × ₹2,100", ref: "4." },
    cover: { limit: 500000, used: 0 },
    refs: ["1.", "2.", "4.", "7.", "9."],
  },
];

/* ----------------------------------------------------------------------------------------- */
/* CW-03: follow-up planner                                                                   */
/* ----------------------------------------------------------------------------------------- */

export type ReplyBucket = "well" | "call" | "redflag";

export interface FollowUp {
  id: string;
  /** Mallika Shenoy is one of the 40 shared patients; the others have gone home and are extras. */
  patientId?: string;
  name: string;
  age: number;
  sex: "M" | "F";
  language: "kn" | "hi" | "en";
  dischargedAt: string;
  reason: string;
  doctor: string;
  /** Follow-up step, e.g. "Day 3 check". */
  step: string;
  /** A reply has come in: sorted by the agent, to be reviewed by the case worker. */
  reply?: { at: string; text: string; english: string; bucket: ReplyBucket; why: string };
  /** No message sent yet: the prepared draft to approve. */
  draftId?: string;
}

export const followUps: FollowUp[] = [
  {
    id: "fu-mallika",
    patientId: "P040",
    name: "Mallika Shenoy",
    age: 66,
    sex: "F",
    language: "kn",
    dischargedAt: daysAgo(41),
    reason: "Left knee replacement",
    doctor: "Dr Vikram Shetty",
    step: "6-week check",
    reply: {
      at: minsAgo(18),
      text: "ನಿನ್ನೆಯಿಂದ ಆಪರೇಷನ್ ಆದ ಕಾಲಿನ ಮೀನಖಂಡದಲ್ಲಿ ತುಂಬಾ ನೋವು ಮತ್ತು ಊತ ಇದೆ. ಕಾಲು ಬಿಸಿಯಾಗಿದೆ.",
      english: "Since yesterday there is a lot of pain and swelling in the calf of the operated leg. The leg feels warm.",
      bucket: "redflag",
      why: "Mentions calf pain and swelling after joint surgery, which is on the hospital's red-flag list for follow-up replies.",
    },
  },
  {
    id: "fu-iqbal",
    name: "Iqbal Hussain",
    age: 69,
    sex: "M",
    language: "hi",
    dischargedAt: daysAgo(5),
    reason: "Heart failure",
    doctor: "Dr Arjun Menon",
    step: "Day 5 check",
    reply: {
      at: minsAgo(47),
      text: "रात को लेटने पर सांस फूल रही है और दो दिन से पैरों में सूजन बढ़ गई है।",
      english: "I get breathless when I lie down at night, and the swelling in my legs has increased over two days.",
      bucket: "redflag",
      why: "Mentions breathlessness and increasing leg swelling after a heart failure admission, which is on the red-flag list.",
    },
  },
  {
    id: "fu-narasimha",
    name: "Narasimha Murthy",
    age: 58,
    sex: "M",
    language: "kn",
    dischargedAt: daysAgo(3),
    reason: "Uncontrolled diabetes",
    doctor: "Dr Ananya Rao",
    step: "Day 3 check",
    reply: {
      at: hoursAgo(2),
      text: "ಹೊಸ ಮಾತ್ರೆಗಳನ್ನು ಊಟಕ್ಕೆ ಮೊದಲು ತೆಗೆದುಕೊಳ್ಳಬೇಕೋ ನಂತರವೋ ಗೊತ್ತಾಗುತ್ತಿಲ್ಲ. ದಯವಿಟ್ಟು ಯಾರಾದರೂ ಕರೆ ಮಾಡಿ ತಿಳಿಸಿ.",
      english: "I am not sure whether to take the new tablets before or after food. Please could someone call and explain.",
      bucket: "call",
      why: "Asks a question about how to take medicines. The agent does not answer medicine questions; a person should call.",
    },
  },
  {
    id: "fu-rukmini",
    name: "Rukmini Deshpande",
    age: 52,
    sex: "F",
    language: "hi",
    dischargedAt: daysAgo(7),
    reason: "Gallbladder surgery",
    doctor: "Dr Fatima Sheikh",
    step: "Day 7 check",
    reply: {
      at: hoursAgo(3),
      text: "टांके कब कटेंगे? अगली बार कब आना है, पर्ची में साफ़ नहीं लिखा है।",
      english: "When will the stitches be removed? The slip does not say clearly when I should come next.",
      bucket: "call",
      why: "Asks about the next visit and stitch removal. Needs a call to confirm the appointment.",
    },
  },
  {
    id: "fu-mahesh",
    name: "Mahesh Kulkarni",
    age: 41,
    sex: "M",
    language: "kn",
    dischargedAt: daysAgo(3),
    reason: "Hernia repair",
    doctor: "Dr Fatima Sheikh",
    step: "Day 3 check",
    reply: {
      at: hoursAgo(4),
      text: "ನಮಸ್ಕಾರ. ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ. ಜ್ವರ ಇಲ್ಲ, ಊಟ ಚೆನ್ನಾಗಿ ಆಗುತ್ತಿದೆ. ಮಾತ್ರೆಗಳನ್ನು ಸರಿಯಾಗಿ ತೆಗೆದುಕೊಳ್ಳುತ್ತಿದ್ದೇನೆ.",
      english: "Hello. I am doing well. No fever, and I am eating well. I am taking the tablets properly.",
      bucket: "well",
      why: "Says they are well, with no symptom or question.",
    },
  },
  {
    id: "fu-savitri",
    name: "Savitri Bai",
    age: 47,
    sex: "F",
    language: "hi",
    dischargedAt: daysAgo(7),
    reason: "Dengue fever",
    doctor: "Dr Ananya Rao",
    step: "Day 7 check",
    reply: {
      at: hoursAgo(5),
      text: "नमस्ते। अब मैं ठीक हूँ। बुखार नहीं है और कमज़ोरी भी कम हो गई है। धन्यवाद।",
      english: "Hello. I am fine now. There is no fever and the weakness is also less. Thank you.",
      bucket: "well",
      why: "Says they are well, with no symptom or question.",
    },
  },
  {
    id: "fu-gangamma",
    name: "Gangamma",
    age: 63,
    sex: "F",
    language: "kn",
    dischargedAt: daysAgo(3),
    reason: "Pneumonia",
    doctor: "Dr Ananya Rao",
    step: "Day 3 check",
    draftId: "cw-fu-gangamma",
  },
  {
    id: "fu-salim",
    name: "Salim Khan",
    age: 56,
    sex: "M",
    language: "hi",
    dischargedAt: daysAgo(7),
    reason: "Angioplasty with one stent",
    doctor: "Dr Arjun Menon",
    step: "Day 7 check",
    draftId: "cw-fu-salim",
  },
];

/* ----------------------------------------------------------------------------------------- */
/* CW-04: family updates                                                                      */
/* ----------------------------------------------------------------------------------------- */

export interface FamilyUpdate {
  patientId: string;
  draftId: string;
  contact: string;
  relation: string;
  language: "kn" | "hi" | "en";
  /** Lines of the record the draft was built from, shown next to it. */
  facts: { source: string; text: string }[];
  recordSources: string[];
}

export const familyUpdates: FamilyUpdate[] = [
  {
    patientId: "P001",
    draftId: "cw-family-P001",
    contact: "Manjula (daughter)",
    relation: "Daughter",
    language: "kn",
    facts: [
      { source: "Admission note", text: "Diabetic foot infection, right foot; IV antibiotics started" },
      { source: "Medication chart", text: "Insulin and metformin continuing" },
      { source: "Nursing chart", text: "Temperature 37.9 °C, BP 136/84 this morning" },
    ],
    recordSources: ["Admission note", "Medication chart", "Nursing chart"],
  },
  {
    patientId: "P003",
    draftId: "cw-family-P003",
    contact: "Imran (son)",
    relation: "Son",
    language: "hi",
    facts: [
      { source: "Ward round note", text: "Weight down 3.2 kg; no breathlessness at rest; likely discharge today" },
      { source: "Diet plan", text: "Low-salt cardiac diet; fluid limit 1.5 L a day" },
    ],
    recordSources: ["Ward round note", "Diet plan"],
  },
  {
    patientId: "P015",
    draftId: "cw-family-P015",
    contact: "Maria D'Costa (wife)",
    relation: "Wife",
    language: "en",
    facts: [
      { source: "Case sheet", text: "Acute ischaemic stroke, admitted yesterday; thrombolysed" },
      { source: "Bed record", text: "ICU, bed I7, under Dr Lakshmi Narayan" },
      { source: "Medication chart", text: "Aspirin and atorvastatin from day 2" },
    ],
    recordSources: ["Case sheet", "Bed record", "Medication chart"],
  },
];
