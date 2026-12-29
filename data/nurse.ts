// Seed data for the nurse workspace (Ward 3B, 12 patients = P001..P012).
// NUR-01 mock vitals and tasks, NUR-02 voice phrases, NUR-04 medicines due. All values are invented.

import { minsAgo, todayAt } from "@/lib/format";

export const WARD = "Ward 3B";
export const INCOMING_NURSE = "Sister Latha Kumari";

/** ISO time for a medication slot: the hour before now (-1), this hour (0), the next hour (1). */
export function slotIso(slot: number, minute = 0): string {
  return todayAt(new Date().getHours() + slot, minute);
}

/* ------------------------------------------------------------------------------------------ */
/* NUR-01: vitals (5 readings today, oldest first) and tasks                                   */
/* ------------------------------------------------------------------------------------------ */

export interface VitalsReading {
  at: string;
  sys: number;
  dia: number;
  pulse: number;
  temp: number;
  spo2: number;
  rr: number;
  /** On supplemental oxygen. */
  o2?: boolean;
}

const READING_MINS = [20 * 60, 14 * 60, 8 * 60, 4 * 60, 40];

function series(sys: number[], dia: number[], pulse: number[], temp: number[], spo2: number[], rr: number[], o2 = false): VitalsReading[] {
  return READING_MINS.map((m, i) => ({ at: minsAgo(m), sys: sys[i], dia: dia[i], pulse: pulse[i], temp: temp[i], spo2: spo2[i], rr: rr[i], o2 }));
}

export interface WardSeed {
  patientId: string;
  /** Short reason for admission, for the tile. */
  short: string;
  vitals: VitalsReading[];
  tasks: { id: string; text: string; due: string }[];
}

export const wardSeeds: WardSeed[] = [
  {
    patientId: "P001", short: "Diabetic foot infection",
    vitals: series([142, 138, 134, 138, 136], [88, 86, 82, 86, 84], [98, 96, 90, 94, 92], [38.3, 38.1, 37.8, 38.0, 37.9], [97, 98, 98, 97, 98], [18, 18, 16, 18, 18]),
    tasks: [
      { id: "t1", text: "Dressing change, right foot", due: "before the round" },
      { id: "t2", text: "Blood sugar check before lunch", due: "12:30 pm" },
    ],
  },
  {
    patientId: "P002", short: "Pneumonia, recovering",
    vitals: series([126, 124, 122, 124, 122], [80, 78, 78, 80, 78], [88, 84, 82, 80, 78], [37.2, 37.0, 36.9, 36.8, 36.8], [96, 96, 97, 97, 97], [18, 18, 16, 16, 16]),
    tasks: [{ id: "t1", text: "Discharge teaching: inhaler technique", due: "today" }],
  },
  {
    patientId: "P003", short: "Heart failure",
    vitals: series([112, 110, 108, 110, 108], [70, 68, 66, 68, 66], [84, 82, 78, 78, 76], [36.8, 36.7, 36.8, 36.6, 36.7], [95, 96, 96, 96, 96], [20, 18, 18, 18, 18]),
    tasks: [
      { id: "t1", text: "Daily weight and fluid balance", due: "now" },
      { id: "t2", text: "Fluid limit 1.5 L: check intake chart", due: "2:00 pm" },
    ],
  },
  {
    patientId: "P004", short: "Acute pancreatitis",
    vitals: series([128, 126, 124, 122, 124], [82, 80, 80, 78, 80], [102, 98, 96, 94, 94], [37.6, 37.4, 37.3, 37.2, 37.2], [97, 97, 98, 98, 98], [18, 18, 18, 16, 18]),
    tasks: [{ id: "t1", text: "Pain score and oral intake check", due: "now" }],
  },
  {
    patientId: "P005", short: "Dengue with warning signs",
    vitals: series([110, 108, 104, 100, 98], [70, 68, 66, 64, 62], [96, 100, 104, 110, 114], [38.0, 38.2, 38.6, 38.5, 38.4], [98, 98, 97, 97, 97], [18, 20, 20, 22, 22]),
    tasks: [
      { id: "t1", text: "Hourly vitals and urine output", due: "now" },
      { id: "t2", text: "Repeat platelet count sample", due: "1:00 pm" },
      { id: "t3", text: "Check for bleeding: gums, skin, stool", due: "each round" },
    ],
  },
  {
    patientId: "P006", short: "COPD exacerbation",
    vitals: series([134, 132, 130, 128, 130], [84, 82, 80, 80, 82], [92, 94, 96, 98, 98], [37.2, 37.3, 37.4, 37.4, 37.4], [95, 95, 94, 94, 94], [20, 20, 21, 21, 21], true),
    tasks: [
      { id: "t1", text: "Oxygen: keep SpO2 at 88–92% as ordered", due: "now" },
      { id: "t2", text: "Nebulisation and peak flow after", due: "this hour" },
    ],
  },
  {
    patientId: "P007", short: "Pre-op: knee replacement",
    vitals: series([138, 136, 134, 132, 134], [86, 84, 84, 82, 84], [78, 76, 76, 74, 76], [36.8, 36.7, 36.6, 36.7, 36.7], [98, 98, 98, 99, 98], [16, 16, 16, 16, 16]),
    tasks: [{ id: "t1", text: "Pre-op checklist and nil by mouth check", due: "done 7:30 am" }],
  },
  {
    patientId: "P008", short: "Pre-op: hip hemiarthroplasty",
    vitals: series([130, 128, 128, 126, 128], [80, 80, 78, 78, 80], [86, 84, 84, 82, 84], [37.0, 36.9, 36.9, 36.8, 36.9], [97, 97, 98, 98, 98], [16, 18, 16, 16, 16]),
    tasks: [
      { id: "t1", text: "Pre-op checklist: latex-free trolley", due: "before 10:15 am" },
      { id: "t2", text: "Pressure area care, 2-hourly turn", due: "now" },
    ],
  },
  {
    patientId: "P009", short: "Pre-op: microdiscectomy",
    vitals: series([124, 122, 122, 120, 122], [78, 78, 76, 76, 78], [74, 72, 72, 70, 72], [36.7, 36.6, 36.6, 36.7, 36.6], [98, 99, 99, 98, 99], [16, 16, 14, 16, 16]),
    tasks: [{ id: "t1", text: "Pre-op checklist", due: "before 12:00 pm" }],
  },
  {
    patientId: "P010", short: "Pre-op: wrist fracture plating",
    vitals: series([118, 116, 116, 118, 116], [76, 74, 74, 76, 74], [80, 78, 78, 76, 78], [36.8, 36.7, 36.7, 36.8, 36.7], [99, 99, 98, 99, 99], [16, 16, 16, 14, 16]),
    tasks: [{ id: "t1", text: "Limb elevation and finger circulation check", due: "now" }],
  },
  {
    patientId: "P011", short: "Pre-op: tibia nailing",
    vitals: series([128, 126, 126, 124, 126], [82, 80, 80, 78, 80], [84, 82, 80, 80, 82], [37.0, 36.9, 36.9, 37.0, 36.9], [98, 98, 98, 97, 98], [16, 18, 16, 16, 16]),
    tasks: [{ id: "t1", text: "Limb checks: pulse, colour, movement", due: "now" }],
  },
  {
    patientId: "P012", short: "UTI with delirium · high fall risk",
    vitals: series([132, 130, 128, 126, 128], [78, 78, 76, 74, 76], [90, 88, 86, 84, 84], [38.0, 37.8, 37.7, 37.6, 37.6], [96, 96, 97, 97, 97], [18, 18, 18, 18, 18]),
    tasks: [
      { id: "t1", text: "Fall-risk round: bed rails, call bell in reach", due: "now" },
      { id: "t2", text: "Orientation check and fluid intake", due: "1:00 pm" },
    ],
  },
];

/* ------------------------------------------------------------------------------------------ */
/* NUR-02: voice charting                                                                      */
/* ------------------------------------------------------------------------------------------ */

export interface VoiceEntry {
  id: string;
  kind: "vital" | "med";
  label: string;
  value: string;
  unit: string;
  /** Short name used in the timeline line, e.g. "BP", "pulse". */
  short: string;
}

/** The scripted phrase for the demo patient (bed 12). Other beds get a phrase built from their vitals. */
export const scriptedVoice: Record<string, { phrase: string; entries: VoiceEntry[] }> = {
  P001: {
    phrase: "Bed 12, BP 130 by 80, pulse 88, paracetamol 650 given",
    entries: [
      { id: "bp", kind: "vital", label: "Blood pressure", value: "130/80", unit: "mmHg", short: "BP" },
      { id: "pulse", kind: "vital", label: "Pulse", value: "88", unit: "/min", short: "pulse" },
      { id: "med", kind: "med", label: "Medicine given", value: "Paracetamol 650 mg", unit: "", short: "" },
    ],
  },
};

/* ------------------------------------------------------------------------------------------ */
/* NUR-04: medication round                                                                    */
/* ------------------------------------------------------------------------------------------ */

export interface MedSeed {
  id: string;
  patientId: string;
  /** -1 = the hour before now, 0 = this hour, 1 = next hour. */
  slot: -1 | 0 | 1;
  minute: number;
  drug: string;
  dose: string;
  route: "Oral" | "IV" | "SC" | "Nebulised";
  note?: string;
  /** Already given and charted before the demo starts. */
  seededGiven?: boolean;
  /** The first scan of this row fails the barcode check. */
  mismatch?: { kind: "dose" | "patient"; ordered: string; scanned: string; detail: string };
}

export const medSeeds: MedSeed[] = [
  { id: "m01", patientId: "P002", slot: -1, minute: 0, drug: "Amoxicillin-clavulanate", dose: "625 mg", route: "Oral", seededGiven: true },
  { id: "m02", patientId: "P003", slot: -1, minute: 0, drug: "Furosemide", dose: "40 mg", route: "Oral", seededGiven: true },
  { id: "m03", patientId: "P001", slot: -1, minute: 0, drug: "Amoxicillin-clavulanate", dose: "1.2 g", route: "IV", note: "Infuse over 30 minutes" },
  { id: "m04", patientId: "P001", slot: 0, minute: 0, drug: "Metformin", dose: "500 mg", route: "Oral", note: "With food" },
  {
    id: "m05", patientId: "P006", slot: 0, minute: 0, drug: "Warfarin", dose: "3 mg", route: "Oral", note: "INR 2.6 yesterday",
    mismatch: { kind: "dose", ordered: "Warfarin 3 mg tablet", scanned: "Warfarin 5 mg tablet", detail: "The strip scanned is 5 mg. The order is for 3 mg." },
  },
  { id: "m06", patientId: "P005", slot: 0, minute: 0, drug: "Paracetamol", dose: "650 mg", route: "Oral" },
  { id: "m07", patientId: "P012", slot: 0, minute: 15, drug: "Ceftriaxone", dose: "1 g", route: "IV" },
  { id: "m08", patientId: "P004", slot: 0, minute: 15, drug: "Pantoprazole", dose: "40 mg", route: "IV" },
  { id: "m09", patientId: "P008", slot: 0, minute: 30, drug: "Enoxaparin", dose: "40 mg", route: "SC", note: "Latex allergy: latex-free gloves" },
  { id: "m10", patientId: "P006", slot: 0, minute: 30, drug: "Salbutamol + ipratropium", dose: "1 respule", route: "Nebulised" },
  { id: "m11", patientId: "P003", slot: 1, minute: 0, drug: "Bisoprolol", dose: "2.5 mg", route: "Oral", note: "Check pulse first" },
  { id: "m12", patientId: "P011", slot: 1, minute: 0, drug: "Enoxaparin", dose: "40 mg", route: "SC" },
  { id: "m13", patientId: "P009", slot: 1, minute: 0, drug: "Paracetamol", dose: "650 mg", route: "Oral" },
  { id: "m14", patientId: "P002", slot: 1, minute: 30, drug: "Azithromycin", dose: "500 mg", route: "Oral" },
];

/** Patients with an SBAR handover draft in the prototype (drafts are in data/drafts/nurse.ts). */
export const handoverPatients = ["P005", "P006", "P001", "P012", "P003", "P002"];
