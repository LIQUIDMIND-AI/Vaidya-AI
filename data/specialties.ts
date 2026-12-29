// Seed data for the specialty widgets inside the Doctors workspace (SPEC-02 to SPEC-08).
// All people, serial numbers, prices and results are invented. Device and partner output is
// stored as text and always shown with a "Device output" tag (BR-20).

import { cite } from "@/lib/adapters/knowledge";
import type { Citation } from "@/lib/types";

export interface TeamMember {
  id: string;
  role: string;
  name: string;
  /** Minute after door time when they acknowledged; null = paged, no reply yet. */
  ackMin: number | null;
}

export interface Milestone {
  id: string;
  label: string;
  /** Minute after door time; null = not yet done. */
  atMin: number | null;
  note?: string;
  device?: boolean;
}

/* ------------------------------------------------------------------------------------------ */
/* SPEC-02: Cardiology                                                                         */
/* ------------------------------------------------------------------------------------------ */

export interface ImplantUnit {
  serial: string;
  item: string;
  kind: "Stent" | "Valve" | "Pacemaker";
  patientId?: string;
  patientName?: string;
  usedOn: string;
  scanned: boolean;
  /** Suggested match for an unscanned unit, from the cath lab register. */
  suggestedCase?: string;
  payer?: string;
  billed?: number;
  cap?: number;
  capNote?: string;
  citation?: Citation;
}

export interface HfPatient {
  id: string;
  name: string;
  patientId?: string;
  age: number;
  language: string;
  dischargedDaysAgo: number;
  /** Morning weights (kg) for the last 7 days, sent by WhatsApp. null = no reply. */
  weights: (number | null)[];
  reply?: string;
  flag?: string;
}

export const cardiology = {
  stemi: {
    live: {
      name: "Shivakumar Hegde",
      meta: "54 M · ER bay 2 · walk-in with chest pain for 50 minutes",
      startedMinsAgo: 27,
      targetMin: 90,
      milestones: [
        { id: "door", label: "Door (ER registration)", atMin: 0 },
        { id: "ecg", label: "ECG recorded", atMin: 5, note: "ECG machine printout: “ST elevation, anterior leads”. Confirmed by the ER physician.", device: true },
        { id: "activate", label: "STEMI pathway started; cath lab team alerted", atMin: 8 },
        { id: "load", label: "Loading doses charted by the ER nurse", atMin: 12 },
        { id: "lab", label: "Patient in cath lab", atMin: null },
        { id: "balloon", label: "Balloon (wire crossing)", atMin: null },
      ] as Milestone[],
      team: [
        { id: "nurse", role: "Cath lab nurse", name: "Sister Deepa Varghese", ackMin: 9 },
        { id: "tech", role: "Cath lab technician", name: "Naveen Kumar", ackMin: 10 },
        { id: "anaes", role: "Anaesthetist", name: "Dr Sunil Rao", ackMin: null },
      ] as TeamMember[],
    },
    completed: {
      patientId: "P013",
      name: "Gopal Reddy",
      total: 68,
      segments: [
        { label: "Door to ECG", min: 6 },
        { label: "ECG to team alert", min: 7 },
        { label: "Alert to cath lab", min: 32 },
        { label: "Cath lab to balloon", min: 23 },
      ],
    },
    /** Door-to-balloon minutes of the last 8 cases, oldest first. */
    recent: [84, 96, 71, 88, 79, 102, 74, 68],
  },
  cathReport: { draftId: "report-cath-P013", patientId: "P013", name: "Gopal Reddy", meta: "Primary angioplasty to LAD · findings entered 02:14 am" },
  implants: [
    { serial: "DES-3028-K7741", item: "Drug-eluting stent 3.0 × 28 mm", kind: "Stent", patientId: "P013", patientName: "Gopal Reddy", usedOn: "Today, 01:52 am", scanned: true, payer: "Meridian General Insurance", billed: 38000, cap: 38000, citation: cite("pol-meridian", "7.") },
    { serial: "DES-2718-M2093", item: "Drug-eluting stent 2.75 × 18 mm", kind: "Stent", patientId: "P031", patientName: "Basavaraj Hiremath", usedOn: "3 weeks ago", scanned: true, payer: "Orbit Health Insurance", billed: 41500, cap: 38000, citation: cite("pol-orbit", "7.1") },
    { serial: "DES-3522-P4410", item: "Drug-eluting stent 3.5 × 22 mm", kind: "Stent", usedOn: "Yesterday, 4:10 pm", scanned: false, suggestedCase: "Hanif Qureshi · angioplasty to RCA, yesterday 4:10 pm (cath lab register)" },
    { serial: "TAV-23-B5560", item: "Tissue aortic valve 23 mm", kind: "Valve", patientName: "Susheela Prabhu", usedOn: "12 days ago", scanned: true, payer: "Orbit Health Insurance", billed: 285000, capNote: "No cap; prior approval on file", citation: cite("pol-orbit", "7.1") },
    { serial: "PPM-DC-88231", item: "Dual-chamber pacemaker", kind: "Pacemaker", patientId: "XC4", patientName: "Revathi Sundaram", usedOn: "5 weeks ago", scanned: true, payer: "Meridian General Insurance", billed: 142000, capNote: "Invoice price; sticker attached" },
  ] as ImplantUnit[],
  heartFailure: [
    { id: "hf1", name: "Leela Menon", patientId: "P032", age: 70, language: "English", dischargedDaysAgo: 18, weights: [62.1, 62.0, 62.3, 62.2, 62.9, 63.6, 64.3], reply: "“Breathless when I lie flat since last night.”", flag: "Weight up 2.1 kg in 3 days" },
    { id: "hf2", name: "Abdul Rasheed", age: 66, language: "Hindi", dischargedDaysAgo: 9, weights: [71.4, 71.2, 71.5, 71.3, 71.4, null, null], flag: "No reply for 2 days" },
    { id: "hf3", name: "Narasimha Murthy", age: 74, language: "Kannada", dischargedDaysAgo: 25, weights: [58.8, 58.6, 58.7, 58.5, 58.6, 58.4, 58.5] },
    { id: "hf4", name: "Vimala Shenoy", age: 61, language: "Kannada", dischargedDaysAgo: 12, weights: [66.0, 66.2, 66.1, 65.9, 66.0, 66.1, 65.8] },
    { id: "hf5", name: "Krishnappa", age: 69, language: "Kannada", dischargedDaysAgo: 30, weights: [74.2, 74.0, 74.1, 74.3, 74.1, 74.0, 74.2] },
  ] as HfPatient[],
};

/* ------------------------------------------------------------------------------------------ */
/* SPEC-03: Pulmonology                                                                        */
/* ------------------------------------------------------------------------------------------ */

export interface TbCase {
  id: string;
  name: string;
  patientId?: string;
  meta: string;
  diagnosedHoursAgo: number;
  basis: string;
  fields: { label: string; value: string; source: string; missing?: boolean }[];
}

export interface PftReport {
  draftId: string;
  name: string;
  patientId?: string;
  meta: string;
  /** Rows straight from the spirometer export. */
  device: { measure: string; pre: string; predicted: string; post: string }[];
}

export interface InhalerRow {
  id: string;
  name: string;
  patientId?: string;
  inhaler: string;
  /** % of doses confirmed in the last 30 days (WhatsApp reminders). */
  adherence: number;
  technique: string;
  language: string;
  videoSent: boolean;
  note?: string;
}

const tbCommon = (doctor = "Dr Kavya Reddy") => [
  { label: "Treating doctor", value: doctor, source: "Case sheet" },
  { label: "Health facility", value: "Sunrise Multispeciality Hospital, Bengaluru (private sector)", source: "Hospital profile" },
];

export const pulmonology = {
  tb: [
    {
      id: "tb-1", name: "Yusuf Pasha", patientId: "P033", meta: "58 M · OPD today", diagnosedHoursAgo: 5,
      basis: "Sputum rapid molecular test: “MTB detected; rifampicin resistance not detected” (lab report)",
      fields: [
        { label: "Name", value: "Yusuf Pasha", source: "Registration" },
        { label: "Age / sex", value: "58 years / Male", source: "Registration" },
        { label: "Address", value: "Shivajinagar, Bengaluru Urban, Karnataka", source: "Registration (Aadhaar scan)" },
        { label: "Mobile", value: "9XXXX XX417", source: "Registration" },
        { label: "Type of case", value: "New", source: "Case sheet (no earlier TB treatment)" },
        { label: "Site of disease", value: "Pulmonary", source: "Case sheet" },
        { label: "Basis of diagnosis", value: "Microbiologically confirmed", source: "Lab results" },
        { label: "Test and date", value: "Sputum rapid molecular test, today", source: "Lab results" },
        { label: "Diabetes status", value: "Not known: test ordered", source: "Case sheet" },
        ...tbCommon(),
      ],
    },
    {
      id: "tb-2", name: "Manjula Devi", meta: "36 F · Ward 4A, bed 06", diagnosedHoursAgo: 19,
      basis: "Pleural fluid rapid molecular test: “MTB detected” (lab report)",
      fields: [
        { label: "Name", value: "Manjula Devi", source: "Registration" },
        { label: "Age / sex", value: "36 years / Female", source: "Registration" },
        { label: "Address", value: "Yelahanka, Bengaluru Urban, Karnataka", source: "Registration" },
        { label: "Mobile", value: "9XXXX XX902", source: "Registration" },
        { label: "Type of case", value: "New", source: "Case sheet" },
        { label: "Site of disease", value: "Extra-pulmonary (pleural)", source: "Case sheet" },
        { label: "Basis of diagnosis", value: "Microbiologically confirmed", source: "Lab results" },
        { label: "Test and date", value: "Pleural fluid rapid molecular test, yesterday", source: "Lab results" },
        { label: "Bank details for nutrition support", value: "Not on record: front desk has asked the family", source: "Registration", missing: true },
        ...tbCommon(),
      ],
    },
    {
      id: "tb-3", name: "Somashekar", meta: "47 M · OPD yesterday", diagnosedHoursAgo: 27,
      basis: "Started on treatment by the doctor on chest X-ray and symptoms (case sheet); sputum result awaited",
      fields: [
        { label: "Name", value: "Somashekar", source: "Registration" },
        { label: "Age / sex", value: "47 years / Male", source: "Registration" },
        { label: "Address", value: "Kengeri, Bengaluru Urban, Karnataka", source: "Registration" },
        { label: "Mobile", value: "9XXXX XX155", source: "Registration" },
        { label: "Type of case", value: "Previously treated (2019)", source: "Scanned old treatment card" },
        { label: "Site of disease", value: "Pulmonary", source: "Case sheet" },
        { label: "Basis of diagnosis", value: "Clinically diagnosed", source: "Case sheet" },
        { label: "Test and date", value: "Chest X-ray, yesterday; sputum sent", source: "Radiology, Lab" },
        ...tbCommon(),
      ],
    },
  ] as TbCase[],
  pft: [
    {
      draftId: "report-pft-P034", name: "Deepika Rao", patientId: "P034", meta: "31 F · asthma review · spirometer SP-2, today 9:40 am",
      device: [
        { measure: "FVC (L)", pre: "3.42", predicted: "96%", post: "3.51" },
        { measure: "FEV1 (L)", pre: "2.31", predicted: "76%", post: "2.68" },
        { measure: "FEV1 / FVC", pre: "0.68", predicted: "–", post: "0.76" },
        { measure: "PEF (L/s)", pre: "5.1", predicted: "72%", post: "5.9" },
      ],
    },
    {
      draftId: "report-pft-XP1", name: "Siddappa Biradar", patientId: "XP1", meta: "69 M · COPD review · spirometer SP-2, today 10:05 am",
      device: [
        { measure: "FVC (L)", pre: "2.74", predicted: "82%", post: "2.79" },
        { measure: "FEV1 (L)", pre: "1.38", predicted: "54%", post: "1.45" },
        { measure: "FEV1 / FVC", pre: "0.50", predicted: "–", post: "0.52" },
        { measure: "PEF (L/s)", pre: "3.2", predicted: "48%", post: "3.4" },
      ],
    },
  ] as PftReport[],
  inhalers: [
    { id: "in-1", name: "Deepika Rao", patientId: "P034", inhaler: "Budesonide-formoterol, twice daily", adherence: 91, technique: "5 of 7 steps correct", language: "Kannada", videoSent: true },
    { id: "in-2", name: "Siddappa Biradar", patientId: "XP1", inhaler: "Tiotropium, once daily", adherence: 48, technique: "3 of 7 steps correct", language: "Kannada", videoSent: false, note: "Missed 16 of the last 30 doses. Says the capsule device is hard to use." },
    { id: "in-3", name: "Lalitha Bai", patientId: "XP4", inhaler: "Formoterol-budesonide, twice daily", adherence: 73, technique: "6 of 7 steps correct", language: "Kannada", videoSent: true },
    { id: "in-4", name: "Aarav Kulkarni", patientId: "P018", inhaler: "Salbutamol with spacer, if needed", adherence: 88, technique: "Spacer and mask: parent shown", language: "Kannada", videoSent: true },
    { id: "in-5", name: "Mohammed Rafiq", patientId: "P006", inhaler: "Salbutamol + ipratropium, 6-hourly", adherence: 62, technique: "4 of 7 steps correct", language: "Hindi", videoSent: false, note: "Stops the inhaler when he feels better." },
    { id: "in-6", name: "Roopa Shekar", inhaler: "Budesonide, twice daily", adherence: 95, technique: "7 of 7 steps correct", language: "English", videoSent: true },
  ] as InhalerRow[],
};

/* ------------------------------------------------------------------------------------------ */
/* SPEC-04: Nephrology                                                                         */
/* ------------------------------------------------------------------------------------------ */

export type ChairState = "done" | "on" | "booked" | "missed" | "free";

export interface ChairSlot {
  shift: number;
  chair: number;
  state: ChairState;
  name?: string;
  patientId?: string;
  payer?: string;
  access?: string;
  /** e.g. "Reminder read 6:10 am", "Started 11:12 am". */
  note?: string;
}

export const dialysisShifts = [
  { n: 1, label: "Shift 1", time: "6:30 – 10:30 am" },
  { n: 2, label: "Shift 2", time: "11:00 am – 3:00 pm" },
  { n: 3, label: "Shift 3", time: "3:30 – 7:30 pm" },
];

const chairNames: (string | null)[][] = [
  ["Gowramma", "Basappa", "Rukmini Bai", "Syed Imran", "Rangaswamy", "Lakshmamma", "Peter D'Souza", "Shivanna"],
  ["Hanumakka", "Javed Akhtar", "Nagaraj Gowda", "Sumitra Devi", "Ravindra Shetty", null, "Kempamma", "Anthony Raj"],
  ["Muniyappa", "Shabnam Bano", null, "Eshwarappa", "Chandrika", "Gurumurthy", null, "Yashoda"],
];
const chairPayers = ["PM-JAY", "PM-JAY", "Orbit Health Insurance", "PM-JAY", "PM-JAY", "Self-pay", "Meridian General Insurance", "PM-JAY"];
const chairAccess = ["AV fistula, left arm", "AV fistula, left arm", "Tunnelled catheter, right neck", "AV fistula, right arm"];

export const dialysisChairs: ChairSlot[] = chairNames.flatMap((row, si) =>
  row.map((name, ci): ChairSlot => {
    const shift = si + 1;
    const chair = ci + 1;
    if (!name) return { shift, chair, state: "free" };
    const base = { shift, chair, name, payer: chairPayers[(ci + si) % chairPayers.length], access: chairAccess[(ci + si * 3) % chairAccess.length] };
    if (shift === 1) return name === "Rangaswamy" ? { ...base, state: "missed", note: "Did not come. WhatsApp reply 6:05 am: “no transport today”." } : { ...base, state: "done", note: `Session complete · ${3 + ((ci * 7) % 3) * 0.25 + 0.5} h`, patientId: name === "Gowramma" ? "XN1" : undefined };
    if (shift === 2) return { ...base, state: "on", note: `On chair since 11:${String(5 + ci * 3).padStart(2, "0")} am`, patientId: name === "Nagaraj Gowda" ? "P016" : undefined };
    return { ...base, state: "booked", note: ci % 3 === 1 ? "Reminder sent; not read yet" : "Reminder read; confirmed" };
  }),
);

export interface MissedSession {
  id: string;
  name: string;
  when: string;
  lastSessionDaysAgo: number;
  reply: string;
  flag?: string;
  payer: string;
}

export interface LabTrend {
  id: string;
  name: string;
  patientId?: string;
  meta: string;
  metrics: { label: string; unit: string; values: number[]; /** Unit's own target range for dialysis patients. */ range: [number, number] }[];
}

export interface ClaimFix {
  id: string;
  name: string;
  session: string;
  issue: string;
  fix: string;
}

export const nephrology = {
  missed: [
    { id: "ms-1", name: "Rangaswamy", when: "Today, shift 1, chair 5", lastSessionDaysAgo: 3, reply: "WhatsApp, 6:05 am: “No transport today.”", payer: "PM-JAY" },
    { id: "ms-2", name: "Shabana Begum", when: "2 days ago, shift 3", lastSessionDaysAgo: 6, reply: "No reply to 2 reminders or 1 call.", flag: "6 days since last session", payer: "PM-JAY" },
    { id: "ms-3", name: "Thimmaiah", when: "Yesterday, shift 2", lastSessionDaysAgo: 4, reply: "Daughter replied: “Fever, went to the local clinic.”", payer: "Self-pay" },
  ] as MissedSession[],
  labs: [
    {
      id: "lt-1", name: "Nagaraj Gowda", patientId: "P016", meta: "54 M · 3 sessions a week · on dialysis 2 years",
      metrics: [
        { label: "Haemoglobin", unit: "g/dL", values: [9.1, 9.4, 9.8, 10.1, 10.4, 10.6], range: [10, 11.5] },
        { label: "Potassium (pre-dialysis)", unit: "mmol/L", values: [5.1, 5.4, 5.2, 5.6, 5.8, 6.1], range: [3.5, 5.5] },
        { label: "Phosphate", unit: "mg/dL", values: [5.9, 5.6, 5.8, 5.3, 5.1, 4.9], range: [3.5, 5.5] },
        { label: "Dialysis adequacy (Kt/V)", unit: "", values: [1.18, 1.22, 1.25, 1.3, 1.28, 1.34], range: [1.2, 2] },
      ],
    },
    {
      id: "lt-2", name: "Gowramma", patientId: "XN1", meta: "58 F · 3 sessions a week · on dialysis 8 months",
      metrics: [
        { label: "Haemoglobin", unit: "g/dL", values: [10.8, 10.6, 10.2, 9.9, 9.6, 9.2], range: [10, 11.5] },
        { label: "Potassium (pre-dialysis)", unit: "mmol/L", values: [4.8, 4.9, 4.7, 5.0, 4.8, 4.9], range: [3.5, 5.5] },
        { label: "Phosphate", unit: "mg/dL", values: [4.6, 4.9, 5.2, 5.4, 5.7, 6.0], range: [3.5, 5.5] },
        { label: "Dialysis adequacy (Kt/V)", unit: "", values: [1.36, 1.34, 1.31, 1.33, 1.29, 1.3], range: [1.2, 2] },
      ],
    },
    {
      id: "lt-3", name: "Javed Akhtar", meta: "49 M · 2 sessions a week · on dialysis 3 years",
      metrics: [
        { label: "Haemoglobin", unit: "g/dL", values: [10.9, 11.0, 10.8, 11.1, 11.0, 11.2], range: [10, 11.5] },
        { label: "Potassium (pre-dialysis)", unit: "mmol/L", values: [5.0, 5.2, 4.9, 5.1, 5.0, 4.8], range: [3.5, 5.5] },
        { label: "Phosphate", unit: "mg/dL", values: [4.9, 5.0, 4.8, 5.1, 4.7, 4.8], range: [3.5, 5.5] },
        { label: "Dialysis adequacy (Kt/V)", unit: "", values: [1.12, 1.1, 1.14, 1.09, 1.13, 1.11], range: [1.2, 2] },
      ],
    },
  ] as LabTrend[],
  claims: {
    payer: "PM-JAY",
    pack: "NE-006 Haemodialysis per session",
    rate: 1500,
    period: "This month so far",
    sessions: 46,
    citation: cite("pmjay-packages", "6. Dialysis"),
    fixes: [
      { id: "cf-1", name: "Basappa", session: "Session on the 22nd", issue: "Patient confirmation is not on the session record", fix: "Attach thumbprint page from the dialysis chart" },
      { id: "cf-2", name: "Hanumakka", session: "Session on the 24th", issue: "End time not recorded", fix: "Copy end time from the machine log (3:02 pm)" },
      { id: "cf-3", name: "Muniyappa", session: "Session on the 27th", issue: "Monthly pre-authorisation block ended on the 26th", fix: "Move session to next month's block" },
    ] as ClaimFix[],
  },
};

/* ------------------------------------------------------------------------------------------ */
/* SPEC-05: Gastroenterology                                                                   */
/* ------------------------------------------------------------------------------------------ */

export type PrepState = "complete" | "partial" | "no-reply" | "fasting" | "pending";

export interface EndoCase {
  id: string;
  day: "Today" | "Tomorrow";
  time: string;
  name: string;
  patientId?: string;
  procedure: string;
  language: string;
  prep: PrepState;
  checkin: string;
}

export interface ScopeLog {
  id: string;
  scope: string;
  serial: string;
  type: string;
  status: "complete" | "incomplete" | "reprocess";
  statusNote?: string;
  lastUse: string;
  steps: { label: string; value: string | null }[];
  trace: { name: string; uhid: string; procedure: string; when: string }[];
}

const steps = (a: (string | null)[]) => ["Bedside clean", "Leak test", "Manual clean", "High-level disinfection", "Test strip", "Technician"].map((label, i) => ({ label, value: a[i] }));

export const gastro = {
  list: [
    { id: "en-1", day: "Today", time: "8:30 am", name: "Mary Pinto", patientId: "XG5", procedure: "Colonoscopy (surveillance)", language: "English", prep: "complete", checkin: "Check-in last evening: all doses taken; stool clear and yellow (photo card matched by patient)." },
    { id: "en-2", day: "Today", time: "9:15 am", name: "Jayalakshmi", patientId: "XG1", procedure: "Upper GI endoscopy", language: "Kannada", prep: "fasting", checkin: "Fasting from 10 pm confirmed on WhatsApp at 6:40 am." },
    { id: "en-3", day: "Today", time: "10:00 am", name: "Ganesh Acharya", procedure: "Colonoscopy", language: "Kannada", prep: "partial", checkin: "Check-in this morning: second dose taken late; stool “still brown”." },
    { id: "en-4", day: "Today", time: "10:45 am", name: "Santosh Hegde", patientId: "XG4", procedure: "Upper GI endoscopy", language: "Kannada", prep: "fasting", checkin: "Fasting from 10 pm confirmed on WhatsApp at 7:05 am." },
    { id: "en-5", day: "Tomorrow", time: "8:30 am", name: "Vidya Prabhu", patientId: "P036", procedure: "Screening colonoscopy", language: "English", prep: "pending", checkin: "Instructions and timed reminders sent in English. Day-before check-in is due at 6 pm today." },
    { id: "en-6", day: "Tomorrow", time: "9:15 am", name: "Rizwan Khan", patientId: "XG2", procedure: "Colonoscopy", language: "Hindi", prep: "no-reply", checkin: "Instructions sent in Hindi yesterday. Not opened; no reply to the reminder." },
    { id: "en-7", day: "Tomorrow", time: "10:00 am", name: "Chandrashekar M", patientId: "P037", procedure: "Upper GI endoscopy", language: "Kannada", prep: "pending", checkin: "Fasting instructions sent in Kannada; read at 9:12 am." },
  ] as EndoCase[],
  report: { draftId: "report-endo-XG5", name: "Mary Pinto", patientId: "XG5", meta: "Colonoscopy, today 8:30 am · findings entered 9:02 am · 6 images selected" },
  scopes: [
    {
      id: "sc-1", scope: "COL-2", serial: "CF-7Q2-11834", type: "Colonoscope", status: "complete", lastUse: "Today 8:30 am · Mary Pinto",
      steps: steps(["9:04 am", "9:10 am", "9:21 am", "9:48 am", "Pass", "Ravi Kumar"]),
      trace: [
        { name: "Mary Pinto", uhid: "SMH-26-108530", procedure: "Colonoscopy", when: "Today, 8:30 am" },
        { name: "Abdul Hameed", uhid: "SMH-26-106112", procedure: "Colonoscopy", when: "Yesterday, 11:20 am" },
        { name: "Sharadamma", uhid: "SMH-26-105871", procedure: "Colonoscopy + polypectomy", when: "Yesterday, 9:00 am" },
      ],
    },
    {
      id: "sc-2", scope: "GAS-1", serial: "GIF-4H1-20956", type: "Gastroscope", status: "incomplete", statusNote: "Test strip result not entered", lastUse: "Today 9:15 am · Jayalakshmi",
      steps: steps(["9:36 am", "9:41 am", "9:50 am", "10:14 am", null, "Ravi Kumar"]),
      trace: [
        { name: "Jayalakshmi", uhid: "SMH-26-108366", procedure: "Upper GI endoscopy", when: "Today, 9:15 am" },
        { name: "Ibrahim Sait", uhid: "SMH-26-108858", procedure: "Upper GI endoscopy (bleed)", when: "2 days ago, 3:40 pm" },
      ],
    },
    {
      id: "sc-3", scope: "GAS-3", serial: "GIF-4H1-20977", type: "Gastroscope", status: "complete", lastUse: "Yesterday 4:10 pm · Lokesh B",
      steps: steps(["4:32 pm", "4:38 pm", "4:47 pm", "5:12 pm", "Pass", "Meena S"]),
      trace: [{ name: "Lokesh B", uhid: "SMH-26-106940", procedure: "Upper GI endoscopy", when: "Yesterday, 4:10 pm" }],
    },
    {
      id: "sc-4", scope: "COL-1", serial: "CF-7Q2-11802", type: "Colonoscope", status: "reprocess", statusNote: "Stored for 8 days: reprocess before use", lastUse: "8 days ago · Prakash Rao",
      steps: steps(["11:02 am", "11:09 am", "11:20 am", "11:47 am", "Pass", "Meena S"]),
      trace: [{ name: "Prakash Rao", uhid: "SMH-26-104977", procedure: "Colonoscopy", when: "8 days ago, 10:30 am" }],
    },
  ] as ScopeLog[],
  citation: cite("nabh-hic", "HIC 6"),
};

/* ------------------------------------------------------------------------------------------ */
/* SPEC-06: ENT                                                                                */
/* ------------------------------------------------------------------------------------------ */

export interface ChecklistDoc {
  id: string;
  label: string;
  state: "attached" | "missing" | "expiring";
  note: string;
  /** Who can supply a missing document. */
  ask?: "frontdesk" | "caseworker" | "diagnostics";
}

export const ent = {
  template: {
    patientId: "P038",
    name: "Aisha Siddiqui",
    sections: [
      { id: "ear", label: "Ear (right and left side by side)", fields: ["Canal", "Tympanic membrane", "Tuning fork: Rinne, Weber", "Discharge"], on: true },
      { id: "nose", label: "Nose", fields: ["Septum", "Turbinates", "Discharge / polyps"], on: true },
      { id: "throat", label: "Throat", fields: ["Tonsils", "Posterior wall", "Voice"], on: true },
      { id: "neck", label: "Neck", fields: ["Nodes", "Thyroid"], on: true },
      { id: "scope", label: "Endoscopy findings (nasal / laryngeal)", fields: ["Scope used", "Findings as dictated", "Images attached"], on: false },
      { id: "hearing", label: "Hearing test link", fields: ["Audiometer printout on record", "Tympanometry on record"], on: true },
    ],
  },
  audiogram: {
    draftId: "report-audio-P038",
    patientId: "P038",
    name: "Aisha Siddiqui",
    meta: "27 F · pure tone audiometry, 2 days ago · audiometer AD-1",
    freqs: ["250", "500", "1k", "2k", "4k", "8k"],
    right: [15, 15, 10, 15, 20, 20],
    left: [40, 40, 35, 35, 40, 45],
  },
  implantCase: {
    patientId: "XE1",
    name: "Tanvi Gowda",
    meta: "3 F · cochlear implant, right ear · PM-JAY with state scheme top-up",
    citation: cite("pol-orbit", "7.1"),
    docs: [
      { id: "d1", label: "Hearing assessment reports (BERA and ASSR)", state: "attached", note: "Audiology · 3 weeks ago" },
      { id: "d2", label: "Hearing aid trial report (3 months)", state: "attached", note: "Audiology · 2 weeks ago" },
      { id: "d3", label: "CT and MRI of the temporal bone, with reports", state: "attached", note: "Radiology · 10 days ago" },
      { id: "d4", label: "Paediatrician fitness note", state: "attached", note: "Dr Kavya Reddy · 6 days ago" },
      { id: "d5", label: "Vaccination record (pneumococcal and meningococcal)", state: "missing", note: "Family said the card is at the grandparents' home", ask: "frontdesk" },
      { id: "d6", label: "Implant quotation from the vendor", state: "expiring", note: "Valid for 6 more days" },
      { id: "d7", label: "Scheme card and income certificate", state: "attached", note: "Verified by Rahul Menon" },
      { id: "d8", label: "Parent counselling record and consent", state: "missing", note: "Counselling done; signed form not scanned", ask: "caseworker" },
      { id: "d9", label: "Speech therapy plan for 2 years after surgery", state: "attached", note: "Speech therapist · 4 days ago" },
      { id: "d10", label: "Aadhaar of the child and one parent", state: "attached", note: "Registration scan" },
    ] as ChecklistDoc[],
  },
};

/* ------------------------------------------------------------------------------------------ */
/* SPEC-07: Neurology                                                                          */
/* ------------------------------------------------------------------------------------------ */

export interface DiaryPatient {
  id: string;
  name: string;
  patientId?: string;
  meta: string;
  /** Seizures reported per week, oldest first. Empty = diary not started. */
  weeks: number[];
  checkins: string;
  draftId?: string;
}

export const neurology = {
  stroke: {
    live: {
      name: "Savitri Bai",
      meta: "66 F · ER bay 1 · sudden weakness of the right arm; last seen well 1 h 50 min ago (family)",
      startedMinsAgo: 14,
      ctTarget: 25,
      needleTarget: 60,
      milestones: [
        { id: "door", label: "Door (ER registration)", atMin: 0 },
        { id: "code", label: "Stroke code called by the ER physician", atMin: 2 },
        { id: "slot", label: "CT room 1 held for this patient", atMin: 3 },
        { id: "sugar", label: "Blood sugar and BP charted by the ER nurse", atMin: 6 },
      ] as Milestone[],
      team: [
        { id: "er", role: "ER physician", name: "Dr Neha Kulkarni", ackMin: 2 },
        { id: "radio", role: "CT radiographer", name: "Mahesh B", ackMin: 4 },
        { id: "nurse", role: "Stroke nurse", name: "Sister Anita D'Souza", ackMin: 5 },
        { id: "pharm", role: "Pharmacy (clot-busting kit)", name: "Farhan Ali", ackMin: null },
      ] as TeamMember[],
    },
    completed: { patientId: "P015", name: "Joseph D'Costa", ct: 19, needle: 47 },
    recentNeedle: [58, 66, 52, 61, 49, 55, 63, 47],
  },
  eeg: { draftId: "report-eeg-XU3", name: "Pooja Shetty", patientId: "XU3", meta: "22 F · routine EEG, yesterday · findings entered today 8:50 am" },
  diaries: [
    { id: "dy-1", name: "Raghavendra Acharya", patientId: "P039", meta: "36 M · epilepsy review today", weeks: [1, 1, 0, 1, 0, 1, 0, 1], checkins: "52 of 56 daily check-ins answered", draftId: "summary-diary-P039" },
    { id: "dy-2", name: "Pooja Shetty", patientId: "XU3", meta: "22 F · first seizure 9 days ago", weeks: [0, 0], checkins: "9 of 9 daily check-ins answered", draftId: "summary-diary-XU3" },
    { id: "dy-3", name: "Mohan Lal", meta: "51 M · next visit in 12 days", weeks: [], checkins: "Diary invitation sent 3 days ago; not started" },
  ] as DiaryPatient[],
};

/* ------------------------------------------------------------------------------------------ */
/* SPEC-08: Orthopaedics                                                                       */
/* ------------------------------------------------------------------------------------------ */

export interface ImplantNeed {
  part: string;
  size: string;
  onShelf: number;
  /** Backup size one step up or down, if the surgeon asked for one. */
  backup?: { size: string; onShelf: number };
}

export interface OrthoCase {
  patientId: string;
  name: string;
  time: string;
  theatre: string;
  procedure: string;
  vendor?: string;
  needs: ImplantNeed[];
}

export interface PackageMatch {
  patientId: string;
  name: string;
  payer: string;
  item: string;
  invoice: number;
  /** Cap or package amount it is matched against; undefined = invoice price payable. */
  cap?: number;
  matchedTo: string;
  status: "within" | "above" | "included" | "self";
  note: string;
  citation?: Citation;
}

export interface ExerciseRow {
  id: string;
  name: string;
  patientId?: string;
  procedure: string;
  /** Last 14 days: 1 = exercises confirmed on WhatsApp, 0 = not. */
  days: number[];
  pain: string;
  flag?: string;
}

export const ortho = {
  cases: [
    {
      patientId: "P007", name: "Venkatesh Murthy", time: "8:30 am", theatre: "OT 2", procedure: "Total knee replacement, right", vendor: "Consignment stock · vendor rep confirmed for 8:00 am",
      needs: [
        { part: "Femoral component", size: "Size 5, right", onShelf: 2, backup: { size: "Size 6, right", onShelf: 0 } },
        { part: "Tibial tray", size: "Size 4", onShelf: 1, backup: { size: "Size 5", onShelf: 1 } },
        { part: "Polyethylene insert", size: "10 mm", onShelf: 2, backup: { size: "12 mm", onShelf: 1 } },
        { part: "Patella button", size: "32 mm", onShelf: 1 },
      ],
    },
    {
      patientId: "P008", name: "Sunita Sharma", time: "11:30 am", theatre: "OT 2", procedure: "Hemiarthroplasty, left hip", vendor: "Hospital stock",
      needs: [
        { part: "Bipolar head", size: "45 mm", onShelf: 1, backup: { size: "47 mm", onShelf: 2 } },
        { part: "Femoral stem (cemented)", size: "Size 2", onShelf: 1 },
        { part: "Bone cement", size: "40 g, 2 packs", onShelf: 6 },
      ],
    },
    { patientId: "P009", name: "Thomas Mathew", time: "10:00 am", theatre: "OT 1", procedure: "Microdiscectomy L4–L5", needs: [] },
    {
      patientId: "P010", name: "Kavitha Rajan", time: "1:30 pm", theatre: "OT 1", procedure: "Open reduction and plating, left distal radius", vendor: "Hospital stock",
      needs: [
        { part: "Volar locking plate 2.4 mm", size: "Left, 3-hole", onShelf: 0, backup: { size: "Left, 4-hole", onShelf: 1 } },
        { part: "Locking screws 2.4 mm", size: "12–20 mm set", onShelf: 1 },
      ],
    },
    {
      patientId: "P011", name: "Abdul Kareem", time: "8:30 am", theatre: "OT 1", procedure: "Intramedullary nailing, right tibia", vendor: "Hospital stock",
      needs: [
        { part: "Tibial nail", size: "9 × 340 mm", onShelf: 1, backup: { size: "9 × 360 mm", onShelf: 1 } },
        { part: "Locking bolts", size: "4.9 mm set", onShelf: 2 },
      ],
    },
  ] as OrthoCase[],
  matches: [
    { patientId: "P007", name: "Venkatesh Murthy", payer: "Orbit Health Insurance", item: "Primary knee implant set (femoral, tibial, insert, patella)", invoice: 118500, cap: 110000, matchedTo: "Cap for a primary knee implant, per knee", status: "above", note: "₹8,500 above the cap: not payable by the insurer. Patient consent for the difference is not on file.", citation: cite("pol-orbit", "7.1") },
    { patientId: "P008", name: "Sunita Sharma", payer: "Meridian General Insurance", item: "Bipolar hip prosthesis with cemented stem", invoice: 64000, matchedTo: "Invoice price; invoice and sticker needed on the claim", status: "within", note: "No cap listed for this implant. Sticker to be scanned in the OT.", citation: cite("pol-meridian", "6.") },
    { patientId: "P010", name: "Kavitha Rajan", payer: "Orbit Health Insurance", item: "Volar locking plate 2.4 mm with screws", invoice: 28400, matchedTo: "Invoice price; batch number must match the operation note", status: "within", note: "No cap listed. Batch number will be read from the sticker.", citation: cite("pol-orbit", "4.4") },
    { patientId: "XO9", name: "Lingaraju", payer: "PM-JAY", item: "Total hip implant (used 3 days ago)", invoice: 58000, matchedTo: "Implant is included in the package amount", status: "included", note: "Not billed separately. Sticker and invoice attached to the claim.", citation: cite("pmjay-packages", "5.") },
    { patientId: "P011", name: "Abdul Kareem", payer: "Self-pay", item: "Tibial nail with locking bolts", invoice: 21500, matchedTo: "Estimate shared with the family", status: "self", note: "Estimate of ₹21,500 for the implant acknowledged by the family yesterday." },
  ] as PackageMatch[],
  exercises: [
    { id: "ex-1", name: "Mallika Shenoy", patientId: "P040", procedure: "Left knee replacement · week 6", days: [1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1], pain: "Pain 2/10 yesterday" },
    { id: "ex-2", name: "Parvathamma", procedure: "Right knee replacement · week 2", days: [1, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1], pain: "Pain 7/10 yesterday", flag: "3 days without exercises; pain rising" },
    { id: "ex-3", name: "George Kurian", procedure: "Right hip replacement · week 4", days: [1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0], pain: "Pain 3/10 yesterday" },
    { id: "ex-4", name: "Nasreen Taj", procedure: "Left knee replacement · week 3", days: [1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1], pain: "Pain 3/10 yesterday" },
    { id: "ex-5", name: "Ramachandra", procedure: "ACL reconstruction, left · week 5", days: [1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0], pain: "Pain 4/10 yesterday", flag: "Under half of the sessions done in 2 weeks" },
  ] as ExerciseRow[],
};
