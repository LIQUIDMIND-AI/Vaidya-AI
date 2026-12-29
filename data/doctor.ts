// Seed data for the Doctors workspace (DOC-01 to DOC-05, SPEC-01). All people and values are invented.
// The 40 shared patients (data/patients.ts) are used wherever they fit; a few extra OPD and ward
// patients are added here so every specialty list has 6 to 8 rows.

import type { ScribeLine } from "@/components/ai/scribe";
import type { Language, Patient, Specialty } from "@/lib/types";

/* ------------------------------------------------------------------------------------------ */
/* Types                                                                                       */
/* ------------------------------------------------------------------------------------------ */

export type OpdStatus = "waiting" | "in-consult" | "done" | "note-to-sign";

export interface OpdSlot {
  patientId: string;
  /** [hour, minute] of the appointment today. */
  time: [number, number];
  reason: string;
  visit: "New" | "Follow-up" | "Review";
  status: OpdStatus;
}

export interface WardRow {
  patientId: string;
  likelyDischarge: boolean;
  /** One line from the last ward round. */
  round: string;
}

export interface SourceRef {
  /** Short label on the chip: "Lab result", "Scanned report". */
  label: string;
  /** Where exactly: "Lab system · 22-Jun-2026". */
  where: string;
  /** The words in the source this item rests on. */
  excerpt: string;
  kind: "record" | "lab" | "scan" | "frontdesk" | "pharmacy" | "nursing";
}

export interface BriefItem {
  text: string;
  detail?: string;
  tone?: "danger" | "warning";
  source: SourceRef;
}

export interface Brief {
  reason: BriefItem[];
  lastVisit: BriefItem[];
  problems: BriefItem[];
  medicines: BriefItem[];
  abnormal: BriefItem[];
  scanned: BriefItem[];
}

export interface PatientVersion {
  lang: "en" | "kn" | "hi";
  label: string;
  text: string;
}

/* ------------------------------------------------------------------------------------------ */
/* Doctors and note templates per specialty (SPEC-01)                                          */
/* ------------------------------------------------------------------------------------------ */

export const doctorOf: Record<Specialty, string> = {
  general: "Dr Ananya Rao",
  cardiology: "Dr Arjun Menon",
  pulmonology: "Dr Kavya Reddy",
  nephrology: "Dr Sanjay Gupta",
  gastroenterology: "Dr Fatima Sheikh",
  ent: "Dr Rohan Joshi",
  neurology: "Dr Lakshmi Narayan",
  orthopaedics: "Dr Vikram Shetty",
};

export const specialtyIcon: Record<Specialty, string> = {
  general: "Stethoscope",
  cardiology: "HeartPulse",
  pulmonology: "Wind",
  nephrology: "Bean",
  gastroenterology: "Microscope",
  ent: "Ear",
  neurology: "Brain",
  orthopaedics: "Bone",
};

export interface NoteTemplate {
  name: string;
  /** Heading of the examination section in this specialty's note. */
  examHeading: string;
  /** What the doctor says aloud while examining (scripted consult). */
  examSpoken: string;
  /** The same findings, written for the note. */
  examNote: string;
  /** Extra structured fields the template prompts for. */
  prompts: string[];
}

export const noteTemplates: Record<Specialty, NoteTemplate> = {
  general: {
    name: "General Medicine OPD",
    examHeading: "Examination",
    examSpoken: "Chest is clear, heart sounds normal, abdomen soft, no swelling in the feet.",
    examNote: "Chest clear. Heart sounds normal. Abdomen soft, non-tender. No pedal oedema.",
    prompts: ["Vitals", "General examination", "Systemic examination"],
  },
  cardiology: {
    name: "Cardiology OPD",
    examHeading: "Cardiovascular examination",
    examSpoken: "Pulse is regular. Heart sounds normal, no murmur. Neck veins not raised. No swelling in the ankles. Chest clear at the bases.",
    examNote: "Pulse regular. S1, S2 heard; no murmur. JVP not raised. No ankle oedema. Lung bases clear.",
    prompts: ["NYHA class", "Chest pain character", "ECG / ECHO on file", "Anticoagulant or antiplatelet check"],
  },
  pulmonology: {
    name: "Pulmonology OPD",
    examHeading: "Respiratory examination",
    examSpoken: "Breathing rate 18. Air entry equal both sides. A few scattered wheezes, no crackles. No clubbing.",
    examNote: "Respiratory rate 18/min. Air entry equal on both sides. Scattered expiratory wheeze; no crepitations. No clubbing.",
    prompts: ["Smoking / biomass exposure", "Inhaler technique checked", "Spirometry on file", "TB contact history"],
  },
  nephrology: {
    name: "Nephrology OPD",
    examHeading: "Examination and fluid status",
    examSpoken: "Mild swelling at both ankles. Chest clear. Fistula has a good thrill where applicable. Weight is one kilo above the last visit.",
    examNote: "Mild bilateral ankle oedema. Chest clear. Weight 1 kg above last visit. Access site (where present): thrill felt.",
    prompts: ["Weight and fluid status", "Urine output", "Access site", "Latest creatinine and potassium"],
  },
  gastroenterology: {
    name: "Gastroenterology OPD",
    examHeading: "Abdominal examination",
    examSpoken: "Abdomen is soft. Mild tenderness in the upper part. Liver and spleen not felt. No fluid. Bowel sounds normal. No yellowness of the eyes.",
    examNote: "Abdomen soft. Mild epigastric tenderness. No hepatosplenomegaly. No free fluid. Bowel sounds normal. No icterus.",
    prompts: ["Alarm symptoms asked", "Alcohol history", "Last endoscopy", "Stool pattern"],
  },
  ent: {
    name: "ENT OPD",
    examHeading: "Ear, nose and throat examination",
    examSpoken: "Right ear: canal clear, drum intact. Left ear: canal clear, drum dull. Nose: septum central. Throat: tonsils not enlarged. No neck nodes.",
    examNote: "Right ear: canal clear, tympanic membrane intact. Left ear: canal clear, tympanic membrane dull. Nose: septum central, turbinates normal. Throat: tonsils not enlarged. Neck: no nodes felt.",
    prompts: ["Right ear / left ear", "Tuning fork tests", "Anterior rhinoscopy", "Oropharynx", "Neck"],
  },
  neurology: {
    name: "Neurology OPD",
    examHeading: "Neurological examination",
    examSpoken: "Alert and oriented. Speech normal. Cranial nerves normal. Power five by five in all four limbs. Reflexes normal. Walking steady.",
    examNote: "Alert, oriented. Speech normal. Cranial nerves intact. Power 5/5 in all four limbs. Deep tendon reflexes normal. Gait steady.",
    prompts: ["Seizure or headache diary", "Missed doses", "Driving and work advice given", "Higher mental functions"],
  },
  orthopaedics: {
    name: "Orthopaedics OPD",
    examHeading: "Local examination",
    examSpoken: "Wound has healed well. No swelling or warmth. Movement is nearly full and pain-free. Walking with a normal pattern. Pulses and sensation fine.",
    examNote: "Scar healed. No swelling or warmth. Range of movement near full, pain-free. Gait normal. Distal pulses and sensation intact.",
    prompts: ["Side and site", "Range of movement", "X-ray on file", "Weight-bearing status"],
  },
};

/* ------------------------------------------------------------------------------------------ */
/* Extra synthetic patients (ids start with X so they never clash with P001–P040)              */
/* ------------------------------------------------------------------------------------------ */

type ExtraSeed = [id: string, name: string, age: number, sex: "M" | "F", language: Language, payerType: Patient["payer"]["type"], payer: string, reason: string, meds: string[], allergies?: string[]];

const dept: Record<Specialty, string> = {
  general: "General Medicine",
  cardiology: "Cardiology",
  pulmonology: "Pulmonology",
  nephrology: "Nephrology",
  gastroenterology: "Gastroenterology",
  ent: "ENT",
  neurology: "Neurology",
  orthopaedics: "Orthopaedics",
};

const extraOpdSeed: Partial<Record<Specialty, ExtraSeed[]>> = {
  cardiology: [
    ["XC1", "Sharada Kulkarni", 67, "F", "kn", "insurer", "Orbit Health Insurance", "Palpitations; Holter report review", ["Metoprolol 25 mg once daily"]],
    ["XC2", "Anwar Sheikh", 55, "M", "hi", "scheme", "PM-JAY", "Review 1 month after bypass surgery", ["Aspirin 75 mg once daily", "Atorvastatin 40 mg at night", "Metoprolol 50 mg once daily"]],
    ["XC3", "Girish Pai", 49, "M", "kn", "self", "Self-pay", "High blood pressure: newly detected", []],
    ["XC4", "Revathi Sundaram", 72, "F", "ta", "insurer", "Meridian General Insurance", "Pacemaker check", ["Apixaban 5 mg twice daily"]],
    ["XC5", "Nagesh Rao", 61, "M", "kn", "tpa", "ClearPath TPA", "Breathlessness on climbing stairs; ECHO review", ["Telmisartan 40 mg once daily"]],
  ],
  pulmonology: [
    ["XP1", "Siddappa Biradar", 69, "M", "kn", "scheme", "PM-JAY", "COPD review; spirometry today", ["Tiotropium inhaler once daily", "Salbutamol inhaler if needed"]],
    ["XP2", "Farzana Banu", 44, "F", "hi", "self", "Self-pay", "TB treatment: month 2 review", ["Anti-TB fixed-dose combination, 3 tablets once daily"]],
    ["XP3", "Vinod Shetty", 52, "M", "kn", "insurer", "Orbit Health Insurance", "Snoring and daytime sleepiness; sleep study report", []],
    ["XP4", "Lalitha Bai", 63, "F", "kn", "scheme", "PM-JAY", "Breathlessness; old TB scarring", ["Formoterol-budesonide inhaler twice daily"]],
    ["XP5", "Arun Fernandes", 37, "M", "en", "tpa", "ClearPath TPA", "Cough for 3 weeks after a viral fever", []],
  ],
  nephrology: [
    ["XN1", "Gowramma", 58, "F", "kn", "scheme", "PM-JAY", "Dialysis access (fistula) review", ["Erythropoietin 4,000 IU with dialysis", "Calcium acetate 667 mg three times daily"]],
    ["XN2", "Stephen Lobo", 47, "M", "en", "insurer", "Orbit Health Insurance", "Kidney transplant work-up visit", ["Amlodipine 10 mg once daily", "Sevelamer 800 mg three times daily"]],
    ["XN3", "Mahadevappa", 71, "M", "kn", "scheme", "PM-JAY", "CKD stage 3 with diabetes: review", ["Linagliptin 5 mg once daily", "Telmisartan 40 mg once daily"]],
    ["XN4", "Noor Jahan", 54, "F", "hi", "insurer", "Meridian General Insurance", "Protein in urine: follow-up", ["Ramipril 5 mg once daily"]],
    ["XN5", "Sudhakar Reddy", 60, "M", "kn", "tpa", "ClearPath TPA", "Kidney stone follow-up; creatinine check", []],
  ],
  gastroenterology: [
    ["XG1", "Jayalakshmi", 59, "F", "kn", "scheme", "PM-JAY", "Difficulty swallowing; endoscopy planned", ["Pantoprazole 40 mg once daily"]],
    ["XG2", "Rizwan Khan", 33, "M", "hi", "self", "Self-pay", "Loose stools on and off for 2 months", []],
    ["XG3", "Prema Kumari", 50, "F", "kn", "insurer", "Orbit Health Insurance", "Hepatitis B follow-up", ["Tenofovir 300 mg once daily"]],
    ["XG4", "Santosh Hegde", 46, "M", "kn", "insurer", "Meridian General Insurance", "Acid reflux not settling", ["Pantoprazole 40 mg once daily"]],
    ["XG5", "Mary Pinto", 64, "F", "en", "tpa", "ClearPath TPA", "Review after polyp removal", []],
  ],
  ent: [
    ["XE1", "Tanvi Gowda", 3, "F", "kn", "scheme", "PM-JAY", "Cochlear implant candidacy: document review with parents", []],
    ["XE2", "Lokesh Naidu", 41, "M", "kn", "self", "Self-pay", "Blocked nose; sinus CT review", ["Fluticasone nasal spray once daily"]],
    ["XE3", "Ayesha Banu", 9, "F", "hi", "insurer", "Orbit Health Insurance", "Recurrent tonsillitis: 5th episode this year", []],
    ["XE4", "Vasanth Kumar", 56, "M", "kn", "insurer", "Meridian General Insurance", "Hoarse voice for 3 weeks", []],
    ["XE5", "Bhagyamma", 68, "F", "kn", "scheme", "PM-JAY", "Ear discharge, right ear", ["Ciprofloxacin ear drops three times daily"]],
    ["XE6", "Nikhil Desai", 24, "M", "en", "self", "Self-pay", "Ringing in the ears after loud music", []],
  ],
  neurology: [
    ["XU1", "Saraswathi Amma", 73, "F", "kn", "insurer", "Orbit Health Insurance", "Memory complaints; family is concerned", ["Amlodipine 5 mg once daily"]],
    ["XU2", "Irfan Pasha", 45, "M", "hi", "self", "Self-pay", "Headache clinic: migraine diary review", ["Propranolol 40 mg twice daily"]],
    ["XU3", "Pooja Shetty", 22, "F", "kn", "insurer", "Meridian General Insurance", "First seizure: EEG report review", []],
    ["XU4", "Channabasappa", 66, "M", "kn", "scheme", "PM-JAY", "Stroke follow-up at 3 months; rehab progress", ["Aspirin 75 mg once daily", "Atorvastatin 40 mg at night"]],
    ["XU5", "Latha Narayan", 58, "F", "kn", "tpa", "ClearPath TPA", "Tingling in the feet; nerve conduction report", ["Metformin 500 mg twice daily"]],
  ],
  orthopaedics: [
    ["XO1", "Shankar Poojary", 34, "M", "kn", "self", "Self-pay", "Ankle sprain: 2-week review", []],
    ["XO2", "Kamala Bai", 70, "F", "kn", "scheme", "PM-JAY", "Right hip pain; X-ray review", ["Calcium + vitamin D once daily"]],
    ["XO3", "Arif Khan", 28, "M", "hi", "tpa", "ClearPath TPA", "Review after forearm plating; X-ray today", []],
    ["XO4", "Sumathi Rao", 62, "F", "kn", "insurer", "Orbit Health Insurance", "Knee pain on both sides; discuss knee replacement", ["Paracetamol 650 mg if needed"]],
    ["XO5", "Devaraj", 48, "M", "kn", "insurer", "Meridian General Insurance", "Low back pain for 2 months", []],
  ],
};

type WardSeed = [id: string, name: string, age: number, sex: "M" | "F", language: Language, payerType: Patient["payer"]["type"], payer: string, ward: string, bed: string, days: number, diagnosis: string, meds: string[]];

const extraWardSeed: Partial<Record<Specialty, WardSeed[]>> = {
  cardiology: [["XC9", "Narayana Bhat", 69, "M", "kn", "insurer", "Orbit Health Insurance", "CCU", "C4", 3, "Heart failure with fluid overload; improving on diuretics", ["Furosemide 40 mg IV twice daily", "Ramipril 2.5 mg once daily"]]],
  nephrology: [["XN9", "Gangamma", 62, "F", "kn", "scheme", "PM-JAY", "Ward 4A", "05", 2, "CKD stage 5: AV fistula creation, left forearm, post-op day 1", ["Paracetamol 650 mg 8-hourly", "Amlodipine 5 mg once daily"]]],
  gastroenterology: [["XG9", "Ibrahim Sait", 57, "M", "hi", "insurer", "Meridian General Insurance", "Ward 4A", "10", 2, "Upper GI bleed; endoscopy done, no further bleeding for 36 hours", ["Pantoprazole 40 mg IV twice daily"]]],
  ent: [
    ["XE9", "Praveen Kumar", 32, "M", "kn", "tpa", "ClearPath TPA", "Ward 4A", "11", 1, "Deviated nasal septum: septoplasty, post-op day 1", ["Paracetamol 650 mg 8-hourly", "Saline nasal spray four times daily"]],
    ["XE8", "Sowmya Bhat", 27, "F", "kn", "insurer", "Orbit Health Insurance", "Ward 4A", "12", 1, "Chronic tonsillitis: tonsillectomy, post-op day 1", ["Paracetamol 650 mg 8-hourly"]],
  ],
  orthopaedics: [["XO9", "Lingaraju", 58, "M", "kn", "scheme", "PM-JAY", "Ward 3B", "14", 4, "Osteoarthritis, right hip: total hip replacement, post-op day 3", ["Enoxaparin 40 mg once daily", "Paracetamol 650 mg 8-hourly"]]],
  neurology: [["XU9", "Venkatamma", 64, "F", "kn", "scheme", "PM-JAY", "Ward 4A", "02", 2, "Seizure cluster; under observation, seizure-free for 30 hours", ["Levetiracetam 750 mg twice daily"]]],
};

const iso = (minsAgo: number) => new Date(Date.now() - minsAgo * 60_000).toISOString();
const policy = (name: string, n: number) => `${name.split(" ").map((w) => w[0]).join("").toUpperCase()}/${String(5512300 + n * 3119)}`;

const extras: Patient[] = [];
let seq = 0;
for (const [spec, rows] of Object.entries(extraOpdSeed) as [Specialty, ExtraSeed[]][]) {
  for (const [id, name, age, sex, language, ptype, pname, reason, meds, allergies] of rows) {
    seq += 1;
    extras.push({
      id, name, age, sex, language, kind: "opd",
      uhid: `SMH-26-${String(107300 + seq * 41).padStart(6, "0")}`,
      abhaMasked: `XX-XXXX-XXXX-${String(1000 + ((seq * 3571) % 9000))}`,
      payer: { type: ptype, name: pname, policyNo: ptype === "self" ? undefined : policy(pname, seq) },
      allergies: allergies ?? [], activeMeds: meds, diagnosis: reason, doctor: doctorOf[spec], department: dept[spec],
      timeline: [{ at: iso(25 + seq * 4), cohort: "frontdesk", actor: "Priya Nair", text: `Checked in for OPD with ${doctorOf[spec]}` }],
    });
  }
}
for (const [spec, rows] of Object.entries(extraWardSeed) as [Specialty, WardSeed[]][]) {
  for (const [id, name, age, sex, language, ptype, pname, ward, bed, days, diagnosis, meds] of rows) {
    seq += 1;
    extras.push({
      id, name, age, sex, language, kind: "inpatient", ward, bed,
      uhid: `SMH-26-${String(107300 + seq * 41).padStart(6, "0")}`,
      abhaMasked: `XX-XXXX-XXXX-${String(1000 + ((seq * 3571) % 9000))}`,
      payer: { type: ptype, name: pname, policyNo: ptype === "self" ? undefined : policy(pname, seq) },
      allergies: [], activeMeds: meds, diagnosis, doctor: doctorOf[spec], department: dept[spec], admittedOn: iso(days * 24 * 60),
      timeline: [{ at: iso(120), cohort: "doctor", actor: doctorOf[spec], text: "Ward round done; plan updated in the case sheet" }],
    });
  }
}

export const extraPatients: Patient[] = extras;

/* ------------------------------------------------------------------------------------------ */
/* DOC-01: today's OPD list and inpatients per specialty                                       */
/* ------------------------------------------------------------------------------------------ */

const slot = (patientId: string, h: number, m: number, visit: OpdSlot["visit"], status: OpdStatus, reason: string): OpdSlot => ({ patientId, time: [h, m], visit, status, reason });

/** General Medicine: exactly 12 OPD patients (P019–P030). P019 is the scribe story patient. */
const generalOpd: OpdSlot[] = [
  slot("P020", 9, 0, "Review", "done", "Type 2 diabetes: 3-month review"),
  slot("P021", 9, 15, "Follow-up", "note-to-sign", "Hypertension follow-up; ankle swelling"),
  slot("P022", 9, 30, "New", "done", "Acidity and upper abdominal pain"),
  slot("P024", 9, 45, "New", "note-to-sign", "Pre-employment health check"),
  slot("P026", 10, 0, "New", "note-to-sign", "Viral fever with body ache"),
  slot("P019", 10, 15, "New", "in-consult", "Fever and cough for 4 days"),
  slot("P023", 10, 30, "Review", "waiting", "Hypothyroidism review; tiredness"),
  slot("P025", 10, 45, "Follow-up", "waiting", "Giddiness on standing; on 5 medicines"),
  slot("P027", 11, 0, "Review", "waiting", "Knee pain; diabetes review"),
  slot("P028", 11, 15, "Follow-up", "waiting", "Migraine follow-up"),
  slot("P029", 11, 30, "New", "waiting", "Anaemia work-up"),
  slot("P030", 11, 45, "New", "waiting", "Cataract pre-op physician fitness"),
];

const specialtyOpdIds: Record<Exclude<Specialty, "general">, [string, OpdSlot["visit"]][]> = {
  cardiology: [["XC4", "Review"], ["XC2", "Follow-up"], ["P031", "Follow-up"], ["P032", "Follow-up"], ["XC1", "Review"], ["XC3", "New"], ["XC5", "New"]],
  pulmonology: [["XP2", "Follow-up"], ["XP1", "Review"], ["P034", "Review"], ["P033", "New"], ["XP3", "Review"], ["XP4", "Follow-up"], ["XP5", "New"]],
  nephrology: [["XN1", "Review"], ["XN3", "Review"], ["P035", "Review"], ["XN2", "New"], ["XN4", "Follow-up"], ["XN5", "Follow-up"]],
  gastroenterology: [["XG5", "Review"], ["XG3", "Follow-up"], ["P036", "New"], ["P037", "Follow-up"], ["XG1", "New"], ["XG2", "New"], ["XG4", "Follow-up"]],
  ent: [["XE5", "Follow-up"], ["XE2", "Review"], ["P038", "New"], ["XE1", "Review"], ["XE3", "Follow-up"], ["XE4", "New"], ["XE6", "New"]],
  neurology: [["XU4", "Follow-up"], ["XU2", "Review"], ["P039", "Review"], ["XU3", "Review"], ["XU1", "New"], ["XU5", "Review"]],
  orthopaedics: [["XO3", "Review"], ["XO1", "Follow-up"], ["P040", "Review"], ["XO2", "Review"], ["XO4", "New"], ["XO5", "New"]],
};

const statusByIndex: OpdStatus[] = ["done", "note-to-sign", "in-consult"];

export function opdFor(s: Specialty, reasonOf: (id: string) => string): OpdSlot[] {
  if (s === "general") return generalOpd;
  return specialtyOpdIds[s].map(([id, visit], i) => {
    const mins = 9 * 60 + 30 + i * 20;
    return slot(id, Math.floor(mins / 60), mins % 60, visit, statusByIndex[i] ?? "waiting", reasonOf(id));
  });
}

export const wardRows: Record<Specialty, WardRow[]> = {
  general: [
    { patientId: "P001", likelyDischarge: false, round: "Day 2 of IV antibiotics; foot swelling less. HbA1c awaited for the pre-auth." },
    { patientId: "P002", likelyDischarge: true, round: "Afebrile 48 h, SpO2 97% on room air. Fit for discharge today." },
    { patientId: "P003", likelyDischarge: true, round: "Weight down 3.2 kg, no breathlessness at rest. Likely discharge today." },
    { patientId: "P004", likelyDischarge: false, round: "Pain 3/10, oral sips started. Repeat amylase tomorrow." },
    { patientId: "P005", likelyDischarge: false, round: "Platelets 62,000/µL. Continue fluids as per chart; repeat count at 6 pm." },
    { patientId: "P006", likelyDischarge: false, round: "Less wheeze. Pharmacy query on diclofenac with warfarin: to answer." },
  ],
  cardiology: [
    { patientId: "P013", likelyDischarge: false, round: "Post-PCI 9 h. Pain-free, groin site clean. ECHO this afternoon." },
    { patientId: "XC9", likelyDischarge: true, round: "Weight down 2.8 kg in 3 days; walking in the corridor. Fit for discharge today." },
  ],
  pulmonology: [
    { patientId: "P014", likelyDischarge: false, round: "High-flow oxygen at 40 L/min; noradrenaline being reduced." },
    { patientId: "P018", likelyDischarge: true, round: "No wheeze since last evening; nebulisation spaced to 6-hourly. Fit for discharge today." },
  ],
  nephrology: [
    { patientId: "P016", likelyDischarge: false, round: "2.4 L removed at yesterday's dialysis; next session today, shift 2." },
    { patientId: "XN9", likelyDischarge: true, round: "Fistula thrill good, wound dry. Fit for discharge today." },
  ],
  gastroenterology: [
    { patientId: "P017", likelyDischarge: true, round: "Post-op day 1: tolerating soft diet, pain controlled. Fit for discharge today." },
    { patientId: "XG9", likelyDischarge: false, round: "No further bleeding for 36 h; haemoglobin stable. Watch one more day." },
  ],
  ent: [
    { patientId: "XE9", likelyDischarge: true, round: "Nasal packs removed, no bleeding. Fit for discharge today." },
    { patientId: "XE8", likelyDischarge: false, round: "Swallowing liquids; pain 4/10. Review in the evening." },
  ],
  neurology: [
    { patientId: "P015", likelyDischarge: false, round: "24 h after thrombolysis: right arm power improving. Repeat CT done." },
    { patientId: "XU9", likelyDischarge: true, round: "Seizure-free for 30 h on the revised dose. Fit for discharge today." },
  ],
  orthopaedics: [
    { patientId: "P007", likelyDischarge: false, round: "For right total knee replacement today, OT 2." },
    { patientId: "P008", likelyDischarge: false, round: "For left hemiarthroplasty today; pre-auth decision awaited." },
    { patientId: "P009", likelyDischarge: false, round: "For L4–L5 microdiscectomy today." },
    { patientId: "P010", likelyDischarge: false, round: "For plating today; volar plate size to be confirmed with stores." },
    { patientId: "P011", likelyDischarge: false, round: "For right tibial nailing today, OT 1." },
    { patientId: "XO9", likelyDischarge: true, round: "Post-op day 3: walking with a frame, wound dry. Fit for discharge today." },
  ],
};

/* ------------------------------------------------------------------------------------------ */
/* DOC-02: pre-visit brief for the story patient (others are built from the record)            */
/* ------------------------------------------------------------------------------------------ */

export const briefs: Record<string, Brief> = {
  P019: {
    reason: [
      {
        text: "Fever and cough for 4 days",
        detail: "Phlegm, yellowish. Took paracetamol at home. Booked through the WhatsApp agent last evening.",
        source: { label: "Front desk", where: "WhatsApp intake form · yesterday, 7:42 pm", kind: "frontdesk", excerpt: "Reason for visit: fever 4 days, cough with phlegm. Any medicine taken: paracetamol." },
      },
    ],
    lastVisit: [
      {
        text: "OPD visit 190 days ago with Dr Ananya Rao",
        detail: "Came with an itchy rash on day 3 of amoxicillin, given elsewhere for a throat infection. Amoxicillin stopped; penicillin allergy recorded.",
        source: { label: "Case sheet", where: "OPD note · 190 days ago · Dr Ananya Rao", kind: "record", excerpt: "Itchy maculopapular rash over trunk on day 3 of amoxicillin. Drug stopped. Allergy recorded: Penicillin group." },
      },
    ],
    problems: [
      { text: "Hypertension, on treatment since 2022", source: { label: "Problem list", where: "Electronic record · problem list", kind: "record", excerpt: "Essential hypertension. On telmisartan 40 mg once daily since 2022." } },
      { text: "Penicillin allergy (rash)", tone: "danger", detail: "Recorded 190 days ago. Also on the pharmacy profile.", source: { label: "Allergy record", where: "Pharmacy profile · alert added 190 days ago by Farhan Ali", kind: "pharmacy", excerpt: "ALLERGY ALERT: Penicillin. Reaction: rash. Source: OPD note, Dr Ananya Rao." } },
    ],
    medicines: [
      { text: "Telmisartan 40 mg once daily", detail: "Last refill 24 days ago: 30 tablets.", source: { label: "Pharmacy", where: "Pharmacy dispensing record · 24 days ago", kind: "pharmacy", excerpt: "Telmisartan 40 mg tablets × 30. Dispensed to Geetha Krishnan." } },
    ],
    abnormal: [
      { text: "Temperature 38.4 °C at triage today", tone: "warning", detail: "Pulse 96/min, BP 138/86 mmHg, SpO2 97% on room air.", source: { label: "Nursing triage", where: "OPD triage · today, 10:02 am · Sister Mary Thomas", kind: "nursing", excerpt: "Temp 38.4 °C, pulse 96, BP 138/86, SpO2 97% RA, weight 61 kg." } },
      { text: "Haemoglobin 11.2 g/dL (below the lab's range)", tone: "warning", detail: "From the last blood count, 190 days ago. Not repeated since.", source: { label: "Lab result", where: "Lab system · complete blood count · 190 days ago", kind: "lab", excerpt: "Hb 11.2 g/dL (ref 12.0–15.0). Total count 7,800/µL. Platelets 2.6 lakh/µL." } },
    ],
    scanned: [
      { text: "Old prescription notes “rash with amoxycillin”", tone: "danger", detail: "Handwritten, from a clinic outside this hospital. Matches the allergy on record.", source: { label: "Scanned report", where: "Scanned prescription · outside clinic · page 1 of 1", kind: "scan", excerpt: "…c/o sore throat ×3d. Adv: T. Amoxycillin 500 TDS. [later entry] pt reports rash with amoxycillin: STOP…" } },
      { text: "Chest X-ray report from 2024: no abnormality reported", detail: "Done before a job health check. Useful as a baseline for today's X-ray.", source: { label: "Scanned report", where: "Scanned X-ray report · outside diagnostic centre · 2024", kind: "scan", excerpt: "CHEST PA VIEW: Lung fields clear. Cardiac size normal. Costophrenic angles clear. No abnormality seen." } },
    ],
  },
};

/* ------------------------------------------------------------------------------------------ */
/* DOC-03: scripted consults (English mixed with Hindi)                                        */
/* ------------------------------------------------------------------------------------------ */

export const CONSENT_TEXT =
  "Vaidya will listen to this consultation and write a draft note for the doctor to check. The recording is not kept after the note is signed. Please confirm that the patient has been told this and has agreed (Digital Personal Data Protection Act, 2023).";

export const scripts: Record<string, ScribeLine[]> = {
  // Story patient: says "no allergies" while the record shows a penicillin allergy.
  P019: [
    { speaker: "Doctor", text: "Good morning, Geetha ji. Tell me, what is troubling you?" },
    { speaker: "Patient", lang: "hi", text: "डॉक्टर, चार दिन से बुखार है और खांसी भी बहुत हो रही है।", gloss: "Doctor, I have had fever for four days and a lot of cough too." },
    { speaker: "Doctor", text: "Is the cough dry, or is there phlegm? Any breathlessness?" },
    { speaker: "Patient", lang: "hi", text: "बलगम आ रहा है, पीला सा। सांस ठीक है, but the chest feels heavy at night.", gloss: "There is phlegm, yellowish. Breathing is fine, but the chest feels heavy at night." },
    { speaker: "Doctor", lang: "hi", text: "बुखार कितना था? Did you check it at home?", gloss: "How high was the fever? Did you check it at home?" },
    { speaker: "Patient", lang: "hi", text: "कल रात 101 था। Paracetamol लिया तो थोड़ा कम हुआ।", gloss: "It was 101 last night. It came down a little after paracetamol." },
    { speaker: "Doctor", lang: "hi", text: "BP की दवा रोज़ ले रही हैं? Any sore throat or body ache?", gloss: "Are you taking the BP medicine daily? Any sore throat or body ache?" },
    { speaker: "Patient", lang: "hi", text: "हाँ, Telmisartan रोज़ सुबह लेती हूँ। गला थोड़ा दर्द है।", gloss: "Yes, I take telmisartan every morning. The throat hurts a little." },
    { speaker: "Doctor", text: "Any allergy to any medicine?" },
    { speaker: "Patient", lang: "hi", text: "नहीं डॉक्टर, कोई allergy नहीं है।", gloss: "No doctor, no allergies." },
    { speaker: "Doctor", text: "Okay, let me examine you. Temperature 38.4, pulse 96, BP 138 by 86, oxygen 97 on room air. Throat mildly congested. Chest: a few crackles at the right base, no wheeze." },
    { speaker: "Doctor", text: "This is a chest infection, lower respiratory tract. We will do a chest X-ray and a blood count today. I will start the usual antibiotic for five days, paracetamol for fever, steam inhalation and plenty of fluids." },
    { speaker: "Patient", lang: "hi", text: "ठीक है डॉक्टर। Office जा सकती हूँ?", gloss: "All right, doctor. Can I go to the office?" },
    { speaker: "Doctor", lang: "hi", text: "दो दिन आराम कीजिए। Come back in three days, or earlier if breathing gets difficult or the fever crosses 102.", gloss: "Rest for two days. Come back in three days, or earlier if breathing gets difficult or the fever crosses 102." },
  ],
  // ENT template story (SPEC-06): side-by-side ear findings.
  P038: [
    { speaker: "Doctor", text: "Hello Aisha. You have come with the audiometry report? Tell me about the hearing." },
    { speaker: "Patient", lang: "hi", text: "डॉक्टर, बाएँ कान से कम सुनाई दे रहा है, लगभग दो महीने से।", gloss: "Doctor, I hear less from the left ear, for about two months." },
    { speaker: "Doctor", lang: "hi", text: "कान में दर्द, पानी या आवाज़? Any ringing sound or giddiness?", gloss: "Any pain, discharge or noise in the ear? Any ringing or giddiness?" },
    { speaker: "Patient", lang: "hi", text: "दर्द नहीं है। कभी-कभी सीटी जैसी आवाज़ आती है। चक्कर नहीं।", gloss: "No pain. Sometimes a whistling sound. No giddiness." },
    { speaker: "Doctor", text: "Any cold or blocked nose before this started? Any ear drops or buds used?" },
    { speaker: "Patient", lang: "hi", text: "हाँ, उससे पहले ज़ुकाम हुआ था। Ear buds use करती हूँ।", gloss: "Yes, I had a cold before that. I do use ear buds." },
    { speaker: "Doctor", text: "Any allergy to medicines?" },
    { speaker: "Patient", lang: "hi", text: "नहीं, कोई allergy नहीं।", gloss: "No, no allergies." },
    { speaker: "Doctor", text: "Examining now. Right ear: canal clear, drum intact and shiny. Left ear: canal clear, drum dull and retracted, no perforation. Rinne negative on the left, Weber goes to the left." },
    { speaker: "Doctor", text: "Nose: septum central, mild congestion. Throat normal. No neck nodes. The audiometer printout is on the record." },
    { speaker: "Doctor", text: "This is fluid behind the left ear drum after the cold. Nasal spray and steam for two weeks, no ear buds, keep water out of the ear. Repeat the audiogram in three weeks." },
    { speaker: "Patient", lang: "hi", text: "ठीक है डॉक्टर, धन्यवाद।", gloss: "All right doctor, thank you." },
  ],
};

/* ------------------------------------------------------------------------------------------ */
/* DOC-04: per-section sources and patient versions                                            */
/* ------------------------------------------------------------------------------------------ */

export const dischargeSectionSources: Record<string, string> = {
  Diagnosis: "Case sheet",
  "Presenting complaint": "Case sheet (admission note)",
  "Course in hospital": "Case sheet, Nursing chart",
  Investigations: "Lab results",
  "Condition at discharge": "Case sheet (ward round), Nursing chart",
  "Medicines on discharge": "Medication chart",
  Allergies: "Allergy record",
  "Follow-up advice": "Case sheet (ward round)",
};

export const dischargeRecordSources = ["Case sheet", "Lab results", "Medication chart", "Nursing chart"];

export const patientVersions: Record<string, PatientVersion[]> = {
  P002: [
    {
      lang: "en",
      label: "English",
      text: [
        "Dear Mr Ramesh Babu,",
        "Why you were in hospital: You had an infection in the lower part of your right lung (pneumonia). You stayed with us for 5 days.",
        "What we did: You were given antibiotics, first through a drip and then as tablets, along with medicine to ease your breathing. You have had no fever for 2 days and your oxygen level is normal without support.",
        "Your medicines at home:\n• Amoxicillin-clavulanate 625 mg: 1 tablet three times a day after food, for 3 more days. Please finish the full course.\n• Pantoprazole 40 mg: 1 tablet in the morning before breakfast, for 5 days.\n• Salbutamol inhaler: 2 puffs only when you feel breathless.",
        "Important: You are allergic to sulfa medicines. Tell every doctor and chemist.",
        "Come to the hospital at once if: the fever returns, breathing becomes difficult, you have chest pain, or you see blood in your phlegm.",
        "Your next visit: after 7 days, in Dr Ananya Rao's OPD. A chest X-ray will be taken that day.",
        "Rest, drink plenty of water, eat home food and do not smoke. For any question, call the hospital helpdesk.",
      ].join("\n\n"),
    },
    {
      lang: "kn",
      label: "ಕನ್ನಡ",
      text: [
        "ಶ್ರೀ ರಮೇಶ್ ಬಾಬು ಅವರೇ,",
        "ನೀವು ಆಸ್ಪತ್ರೆಗೆ ದಾಖಲಾದ ಕಾರಣ: ನಿಮ್ಮ ಬಲ ಶ್ವಾಸಕೋಶದ ಕೆಳಭಾಗದಲ್ಲಿ ಸೋಂಕು (ನ್ಯುಮೋನಿಯಾ) ಆಗಿತ್ತು. ನೀವು 5 ದಿನ ನಮ್ಮ ಆಸ್ಪತ್ರೆಯಲ್ಲಿ ಇದ್ದಿರಿ.",
        "ನಾವು ನೀಡಿದ ಚಿಕಿತ್ಸೆ: ಮೊದಲು ಡ್ರಿಪ್ ಮೂಲಕ, ನಂತರ ಮಾತ್ರೆಗಳ ರೂಪದಲ್ಲಿ ಆಂಟಿಬಯಾಟಿಕ್ ಔಷಧಿ ಮತ್ತು ಉಸಿರಾಟ ಸುಲಭವಾಗಲು ಔಷಧಿ ನೀಡಲಾಯಿತು. ಕಳೆದ 2 ದಿನಗಳಿಂದ ನಿಮಗೆ ಜ್ವರ ಇಲ್ಲ ಮತ್ತು ಆಮ್ಲಜನಕದ ಮಟ್ಟ ಸಹಜವಾಗಿದೆ.",
        "ಮನೆಯಲ್ಲಿ ತೆಗೆದುಕೊಳ್ಳಬೇಕಾದ ಔಷಧಿಗಳು:\n• ಅಮಾಕ್ಸಿಸಿಲಿನ್-ಕ್ಲಾವುಲನೇಟ್ 625 ಮಿ.ಗ್ರಾಂ: ದಿನಕ್ಕೆ ಮೂರು ಬಾರಿ, ಊಟದ ನಂತರ 1 ಮಾತ್ರೆ, ಇನ್ನೂ 3 ದಿನ. ದಯವಿಟ್ಟು ಪೂರ್ತಿ ಕೋರ್ಸ್ ಮುಗಿಸಿ.\n• ಪ್ಯಾಂಟೊಪ್ರಜೋಲ್ 40 ಮಿ.ಗ್ರಾಂ: ಬೆಳಿಗ್ಗೆ ತಿಂಡಿಗೆ ಮೊದಲು 1 ಮಾತ್ರೆ, 5 ದಿನ.\n• ಸಾಲ್ಬುಟಮಾಲ್ ಇನ್ಹೇಲರ್: ಉಸಿರಾಟಕ್ಕೆ ತೊಂದರೆಯಾದಾಗ ಮಾತ್ರ 2 ಪಫ್.",
        "ಗಮನಿಸಿ: ನಿಮಗೆ ಸಲ್ಫಾ ಔಷಧಿಗಳಿಂದ ಅಲರ್ಜಿ ಇದೆ. ಇದನ್ನು ಪ್ರತಿ ವೈದ್ಯರಿಗೂ ಮತ್ತು ಔಷಧಿ ಅಂಗಡಿಯವರಿಗೂ ತಿಳಿಸಿ.",
        "ಈ ಲಕ್ಷಣಗಳು ಕಂಡರೆ ತಕ್ಷಣ ಆಸ್ಪತ್ರೆಗೆ ಬನ್ನಿ: ಮತ್ತೆ ಜ್ವರ ಬಂದರೆ, ಉಸಿರಾಟಕ್ಕೆ ತೊಂದರೆಯಾದರೆ, ಎದೆ ನೋವು ಬಂದರೆ ಅಥವಾ ಕಫದಲ್ಲಿ ರಕ್ತ ಕಂಡರೆ.",
        "ಮುಂದಿನ ಭೇಟಿ: 7 ದಿನಗಳ ನಂತರ, ಡಾ. ಅನನ್ಯಾ ರಾವ್ ಅವರ ಒಪಿಡಿಯಲ್ಲಿ. ಆ ದಿನ ಎದೆಯ ಎಕ್ಸ್-ರೇ ತೆಗೆಯಲಾಗುತ್ತದೆ.",
        "ವಿಶ್ರಾಂತಿ ತೆಗೆದುಕೊಳ್ಳಿ, ಸಾಕಷ್ಟು ನೀರು ಕುಡಿಯಿರಿ, ಮನೆಯ ಊಟ ಮಾಡಿ ಮತ್ತು ಧೂಮಪಾನ ಮಾಡಬೇಡಿ. ಯಾವುದೇ ಪ್ರಶ್ನೆ ಇದ್ದರೆ ಆಸ್ಪತ್ರೆಯ ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಿ.",
      ].join("\n\n"),
    },
    {
      lang: "hi",
      label: "हिन्दी",
      text: [
        "श्री रमेश बाबू जी,",
        "आप अस्पताल में क्यों भर्ती थे: आपके दाएँ फेफड़े के निचले हिस्से में संक्रमण (निमोनिया) था। आप 5 दिन हमारे अस्पताल में रहे।",
        "हमने क्या इलाज किया: आपको एंटीबायोटिक दवा दी गई, पहले ड्रिप से और फिर गोलियों के रूप में, साथ ही साँस आसान करने की दवा भी। पिछले 2 दिनों से आपको बुखार नहीं है और ऑक्सीजन का स्तर बिना किसी सहारे के सामान्य है।",
        "घर पर लेने की दवाएँ:\n• एमोक्सिसिलिन-क्लैवुलैनेट 625 मि.ग्रा.: दिन में तीन बार, खाने के बाद 1 गोली, 3 दिन और। कृपया पूरा कोर्स ख़त्म करें।\n• पैंटोप्राज़ोल 40 मि.ग्रा.: सुबह नाश्ते से पहले 1 गोली, 5 दिन।\n• सालब्यूटामोल इनहेलर: केवल साँस फूलने पर 2 पफ़।",
        "ध्यान दें: आपको सल्फ़ा दवाओं से एलर्जी है। यह बात हर डॉक्टर और दवा की दुकान वाले को बताएँ।",
        "तुरंत अस्पताल आएँ अगर: बुखार फिर आए, साँस लेने में तकलीफ़ हो, सीने में दर्द हो या बलगम में ख़ून दिखे।",
        "अगली मुलाक़ात: 7 दिन बाद, डॉ. अनन्या राव की ओपीडी में। उस दिन सीने का एक्स-रे लिया जाएगा।",
        "आराम करें, ख़ूब पानी पिएँ, घर का खाना खाएँ और धूम्रपान न करें। कोई भी सवाल हो तो अस्पताल की हेल्पडेस्क पर फ़ोन करें।",
      ].join("\n\n"),
    },
  ],
  P003: [
    {
      lang: "en",
      label: "English",
      text: [
        "Dear Mrs Fatima Begum,",
        "Why you were in hospital: Your heart was not pumping strongly enough, so water collected in your body and lungs. This made you breathless and your feet swollen. You stayed with us for 4 days.",
        "What we did: You were given medicines to remove the extra water and to support the heart. Your weight has come down by 3.2 kg and you are no longer breathless at rest.",
        "Your medicines at home:\n• Furosemide 40 mg: 1 tablet in the morning and 1 in the afternoon (water tablet).\n• Ramipril 2.5 mg: 1 tablet at night.\n• Spironolactone 25 mg: 1 tablet in the morning.\n• Bisoprolol 2.5 mg: 1 tablet in the morning.",
        "Every day at home: Weigh yourself each morning and send the weight on WhatsApp. Drink no more than 1.5 litres of fluid in a day. Use very little salt; avoid pickles and papad.",
        "Come to the hospital at once if: your weight goes up by 2 kg in 3 days, you are breathless while lying down, your feet swell again, or you feel faint.",
        "Your next visit: after 7 days in the heart failure clinic, with a blood test for kidney function and potassium.",
      ].join("\n\n"),
    },
    {
      lang: "kn",
      label: "ಕನ್ನಡ",
      text: [
        "ಶ್ರೀಮತಿ ಫಾತಿಮಾ ಬೇಗಂ ಅವರೇ,",
        "ನೀವು ಆಸ್ಪತ್ರೆಗೆ ದಾಖಲಾದ ಕಾರಣ: ನಿಮ್ಮ ಹೃದಯವು ಸಾಕಷ್ಟು ಬಲವಾಗಿ ರಕ್ತವನ್ನು ಪಂಪ್ ಮಾಡುತ್ತಿರಲಿಲ್ಲ. ಇದರಿಂದ ದೇಹದಲ್ಲಿ ಮತ್ತು ಶ್ವಾಸಕೋಶದಲ್ಲಿ ನೀರು ತುಂಬಿ, ಉಸಿರಾಟಕ್ಕೆ ತೊಂದರೆ ಮತ್ತು ಕಾಲು ಊತ ಉಂಟಾಗಿತ್ತು. ನೀವು 4 ದಿನ ನಮ್ಮ ಆಸ್ಪತ್ರೆಯಲ್ಲಿ ಇದ್ದಿರಿ.",
        "ನಾವು ನೀಡಿದ ಚಿಕಿತ್ಸೆ: ಹೆಚ್ಚುವರಿ ನೀರನ್ನು ಹೊರಹಾಕಲು ಮತ್ತು ಹೃದಯಕ್ಕೆ ಬೆಂಬಲ ನೀಡಲು ಔಷಧಿಗಳನ್ನು ನೀಡಲಾಯಿತು. ನಿಮ್ಮ ತೂಕ 3.2 ಕೆ.ಜಿ. ಕಡಿಮೆಯಾಗಿದೆ ಮತ್ತು ಈಗ ವಿಶ್ರಾಂತಿಯಲ್ಲಿರುವಾಗ ಉಸಿರಾಟದ ತೊಂದರೆ ಇಲ್ಲ.",
        "ಮನೆಯಲ್ಲಿ ತೆಗೆದುಕೊಳ್ಳಬೇಕಾದ ಔಷಧಿಗಳು:\n• ಫ್ಯೂರೋಸೆಮೈಡ್ 40 ಮಿ.ಗ್ರಾಂ: ಬೆಳಿಗ್ಗೆ 1 ಮತ್ತು ಮಧ್ಯಾಹ್ನ 1 ಮಾತ್ರೆ (ನೀರು ಹೊರಹಾಕುವ ಮಾತ್ರೆ).\n• ರಾಮಿಪ್ರಿಲ್ 2.5 ಮಿ.ಗ್ರಾಂ: ರಾತ್ರಿ 1 ಮಾತ್ರೆ.\n• ಸ್ಪೈರೊನೊಲ್ಯಾಕ್ಟೋನ್ 25 ಮಿ.ಗ್ರಾಂ: ಬೆಳಿಗ್ಗೆ 1 ಮಾತ್ರೆ.\n• ಬೈಸೊಪ್ರೊಲಾಲ್ 2.5 ಮಿ.ಗ್ರಾಂ: ಬೆಳಿಗ್ಗೆ 1 ಮಾತ್ರೆ.",
        "ಮನೆಯಲ್ಲಿ ಪ್ರತಿದಿನ: ಬೆಳಿಗ್ಗೆ ತೂಕ ನೋಡಿ ವಾಟ್ಸ್‌ಆ್ಯಪ್‌ನಲ್ಲಿ ಕಳುಹಿಸಿ. ದಿನಕ್ಕೆ 1.5 ಲೀಟರ್‌ಗಿಂತ ಹೆಚ್ಚು ದ್ರವ ಕುಡಿಯಬೇಡಿ. ಉಪ್ಪು ತುಂಬಾ ಕಡಿಮೆ ಬಳಸಿ; ಉಪ್ಪಿನಕಾಯಿ ಮತ್ತು ಹಪ್ಪಳ ಬೇಡ.",
        "ಈ ಲಕ್ಷಣಗಳು ಕಂಡರೆ ತಕ್ಷಣ ಆಸ್ಪತ್ರೆಗೆ ಬನ್ನಿ: 3 ದಿನದಲ್ಲಿ ತೂಕ 2 ಕೆ.ಜಿ. ಹೆಚ್ಚಾದರೆ, ಮಲಗಿದಾಗ ಉಸಿರಾಟಕ್ಕೆ ತೊಂದರೆಯಾದರೆ, ಕಾಲು ಮತ್ತೆ ಊದಿಕೊಂಡರೆ ಅಥವಾ ತಲೆ ಸುತ್ತು ಬಂದರೆ.",
        "ಮುಂದಿನ ಭೇಟಿ: 7 ದಿನಗಳ ನಂತರ ಹೃದಯ ವೈಫಲ್ಯ ಕ್ಲಿನಿಕ್‌ನಲ್ಲಿ. ಆ ದಿನ ಕಿಡ್ನಿ ಕಾರ್ಯ ಮತ್ತು ಪೊಟ್ಯಾಸಿಯಂ ರಕ್ತ ಪರೀಕ್ಷೆ ಮಾಡಲಾಗುತ್ತದೆ.",
      ].join("\n\n"),
    },
    {
      lang: "hi",
      label: "हिन्दी",
      text: [
        "श्रीमती फ़ातिमा बेगम जी,",
        "आप अस्पताल में क्यों भर्ती थीं: आपका दिल पूरी ताक़त से ख़ून पंप नहीं कर पा रहा था, इसलिए शरीर और फेफड़ों में पानी जमा हो गया था। इससे साँस फूल रही थी और पैरों में सूजन थी। आप 4 दिन हमारे अस्पताल में रहीं।",
        "हमने क्या इलाज किया: ज़्यादा पानी निकालने और दिल को सहारा देने की दवाएँ दी गईं। आपका वज़न 3.2 किलो कम हुआ है और अब आराम करते समय साँस नहीं फूलती।",
        "घर पर लेने की दवाएँ:\n• फ़्यूरोसेमाइड 40 मि.ग्रा.: सुबह 1 और दोपहर 1 गोली (पानी निकालने की गोली)।\n• रैमिप्रिल 2.5 मि.ग्रा.: रात को 1 गोली।\n• स्पाइरोनोलैक्टोन 25 मि.ग्रा.: सुबह 1 गोली।\n• बाइसोप्रोलोल 2.5 मि.ग्रा.: सुबह 1 गोली।",
        "घर पर रोज़: सुबह अपना वज़न देखें और व्हाट्सऐप पर भेजें। दिन भर में 1.5 लीटर से ज़्यादा तरल न पिएँ। नमक बहुत कम लें; अचार और पापड़ न खाएँ।",
        "तुरंत अस्पताल आएँ अगर: 3 दिन में वज़न 2 किलो बढ़ जाए, लेटने पर साँस फूले, पैरों में फिर सूजन आए या चक्कर आए।",
        "अगली मुलाक़ात: 7 दिन बाद हार्ट फ़ेल्योर क्लिनिक में। उस दिन किडनी और पोटैशियम की ख़ून की जाँच होगी।",
      ].join("\n\n"),
    },
  ],
};
