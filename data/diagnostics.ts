// DX-01..05: seed data for the Diagnostics workspace (lab, ECG, scan prep, radiology reporting).
// All values are illustrative. Nothing here interprets an image or a tracing (BR-20).

import { minsAgo, seeded, todayAt } from "@/lib/format";

/* ------------------------------------------------------------------------------------------ */
/* DX-01: tubes, ward draw list, samples                                                       */
/* ------------------------------------------------------------------------------------------ */

export type TubeId = "lavender" | "red" | "blue" | "grey" | "green";

/** Tube cap colours are physical colours, so they are literal values, always shown with the colour's name. */
export const TUBES: Record<TubeId, { name: string; additive: string; color: string }> = {
  lavender: { name: "Lavender", additive: "EDTA", color: "oklch(0.72 0.11 305)" },
  red: { name: "Red", additive: "plain", color: "oklch(0.58 0.19 25)" },
  blue: { name: "Light blue", additive: "citrate", color: "oklch(0.78 0.09 235)" },
  grey: { name: "Grey", additive: "fluoride", color: "oklch(0.66 0.01 250)" },
  green: { name: "Green", additive: "heparin", color: "oklch(0.64 0.14 150)" },
};

export interface Draw {
  id: string;
  patientId: string;
  name: string;
  ward: string;
  bed: string;
  tests: { test: string; tube: TubeId }[];
  note?: string;
}

export const draws: Draw[] = [
  { id: "draw-1", patientId: "P001", name: "Lakshmi Devi", ward: "Ward 3B", bed: "12", tests: [{ test: "HbA1c", tube: "lavender" }, { test: "Fasting glucose", tube: "grey" }, { test: "Creatinine", tube: "red" }], note: "Fasting: draw before breakfast" },
  { id: "draw-2", patientId: "P006", name: "Mohammed Rafiq", ward: "Ward 3B", bed: "05", tests: [{ test: "PT / INR", tube: "blue" }, { test: "Complete blood count", tube: "lavender" }], note: "On anticoagulation: press for 5 min" },
  { id: "draw-3", patientId: "P004", name: "Suresh Patil", ward: "Ward 3B", bed: "02", tests: [{ test: "Amylase, lipase", tube: "red" }, { test: "Electrolytes", tube: "green" }] },
  { id: "draw-4", patientId: "P012", name: "Shanthamma", ward: "Ward 3B", bed: "11", tests: [{ test: "Complete blood count", tube: "lavender" }, { test: "Urea, creatinine", tube: "red" }], note: "High fall risk: draw in bed" },
  { id: "draw-5", patientId: "P016", name: "Nagaraj Gowda", ward: "Ward 4A", bed: "03", tests: [{ test: "Pre-dialysis electrolytes", tube: "green" }, { test: "Haemoglobin", tube: "lavender" }], note: "Avoid the fistula arm (left)" },
  { id: "draw-6", patientId: "P017", name: "Rekha Nambiar", ward: "Ward 4A", bed: "08", tests: [{ test: "Liver function tests", tube: "red" }] },
];

export type SampleStatus = "collected" | "received" | "processing" | "resulted";
export const SAMPLE_STEPS: SampleStatus[] = ["collected", "received", "processing", "resulted"];

export interface Sample {
  id: string;
  patientId?: string;
  name: string;
  ward: string;
  test: string;
  tube: TubeId;
  status: SampleStatus;
  collectedAt: string;
  /** Minutes from collection to result (or so far). */
  elapsedMin: number;
  targetMin: number;
  critical?: { id: string; analyte: string; value: string; range: string };
}

const people: [string | undefined, string, string][] = [
  ["P001", "Lakshmi Devi", "Ward 3B · 12"], ["P002", "Ramesh Babu", "Ward 3B · 04"], ["P003", "Fatima Begum", "Ward 3B · 07"], ["P004", "Suresh Patil", "Ward 3B · 02"],
  ["P005", "Anjali Hegde", "Ward 3B · 09"], ["P006", "Mohammed Rafiq", "Ward 3B · 05"], ["P007", "Venkatesh Murthy", "Ward 3B · 01"], ["P008", "Sunita Sharma", "Ward 3B · 03"],
  ["P009", "Thomas Mathew", "Ward 3B · 06"], ["P010", "Kavitha Rajan", "Ward 3B · 08"], ["P011", "Abdul Kareem", "Ward 3B · 10"], ["P012", "Shanthamma", "Ward 3B · 11"],
  ["P013", "Gopal Reddy", "CCU · C2"], ["P014", "Meenakshi Iyer", "ICU · I4"], ["P015", "Joseph D'Costa", "ICU · I7"], ["P016", "Nagaraj Gowda", "Ward 4A · 03"],
  ["P017", "Rekha Nambiar", "Ward 4A · 08"], ["P018", "Aarav Kulkarni", "Paediatric · P2"], ["P019", "Geetha Krishnan", "OPD"], ["P020", "Ravi Shankar", "OPD"],
];

const tests: [string, TubeId, number][] = [
  ["Complete blood count", "lavender", 60], ["Electrolytes", "green", 60], ["Creatinine", "red", 90], ["PT / INR", "blue", 90], ["Fasting glucose", "grey", 45],
  ["Liver function tests", "red", 120], ["Troponin I", "green", 45], ["HbA1c", "lavender", 180], ["C-reactive protein", "red", 120], ["Lactate", "grey", 30],
];

const plan: SampleStatus[] = [...Array(6).fill("collected"), ...Array(6).fill("received"), ...Array(7).fill("processing"), ...Array(11).fill("resulted")];

const criticals: Record<number, { person: number; test: [string, TubeId, number]; critical: NonNullable<Sample["critical"]>; elapsed: number }> = {
  19: { person: 2, test: ["Electrolytes", "green", 60], critical: { id: "crit-k-P003", analyte: "Potassium", value: "6.4 mmol/L", range: "3.5–5.1" }, elapsed: 38 },
  20: { person: 4, test: ["Complete blood count", "lavender", 60], critical: { id: "crit-plt-P005", analyte: "Platelets", value: "18,000 /µL", range: "1.5–4.5 lakh" }, elapsed: 44 },
  21: { person: 0, test: ["Fasting glucose", "grey", 45], critical: { id: "crit-glu-P001", analyte: "Glucose", value: "46 mg/dL", range: "70–100 fasting" }, elapsed: 29 },
};

const rnd = seeded(2912);
export const samples: Sample[] = plan.map((status, i) => {
  const c = criticals[i];
  const [patientId, name, ward] = people[c ? c.person : (i * 7 + 3) % people.length];
  const [test, tube, targetMin] = c ? c.test : tests[(i * 3 + 1) % tests.length];
  const stage = SAMPLE_STEPS.indexOf(status);
  // A few run over target so the turnaround column tells a story.
  const over = i === 14 || i === 25;
  const elapsedMin = c ? c.elapsed : Math.round(targetMin * (over ? 1.25 : 0.15 + stage * 0.2 + rnd() * 0.18));
  return {
    id: `S-2912-${String(i + 101)}`,
    patientId, name, ward, test, tube, status, targetMin, elapsedMin,
    collectedAt: minsAgo(elapsedMin + (status === "resulted" ? Math.round(rnd() * 90) : 0)),
    critical: c?.critical,
  };
});

export const RECOLLECT_REASONS = ["Haemolysed", "Clotted", "Wrong tube", "Label mismatch", "Not enough sample"] as const;

export interface Recollection {
  id: string;
  sampleId: string;
  name: string;
  test: string;
  reason: string;
  at: string;
  by: string;
}

export const recollections: Recollection[] = [
  { id: "rc-1", sampleId: "S-2812-077", name: "Abdul Kareem", test: "Electrolytes", reason: "Haemolysed", at: minsAgo(60 * 22), by: "Kiran Kumar" },
  { id: "rc-2", sampleId: "S-2712-131", name: "Shanthamma", test: "PT / INR", reason: "Clotted", at: minsAgo(60 * 47), by: "Kiran Kumar" },
  { id: "rc-3", sampleId: "S-2612-054", name: "Aarav Kulkarni", test: "Complete blood count", reason: "Wrong tube", at: minsAgo(60 * 70), by: "Night shift" },
];

/* ------------------------------------------------------------------------------------------ */
/* DX-02 and DX-05: acknowledgement chains                                                     */
/* ------------------------------------------------------------------------------------------ */

export interface ChainStep {
  role: string;
  name: string;
  channel: string;
}

export interface CriticalCase {
  id: string;
  sampleId: string;
  patientId: string;
  name: string;
  ward: string;
  analyte: string;
  value: string;
  range: string;
  previous?: string;
  chain: ChainStep[];
  /** Seeded as already closed (earlier today). */
  closed?: { by: string; role: string; minutes: number; at: string };
}

export const criticalCases: CriticalCase[] = [
  {
    id: "crit-k-P003", sampleId: "S-2912-120", patientId: "P003", name: "Fatima Begum", ward: "Ward 3B · bed 07", analyte: "Potassium", value: "6.4 mmol/L", range: "3.5–5.1 mmol/L", previous: "4.9 mmol/L yesterday",
    chain: [
      { role: "Ward nurse", name: "Sister Mary Thomas", channel: "App alert + ward phone" },
      { role: "Resident on duty", name: "Dr Nikhil Rao", channel: "App alert + call" },
      { role: "Consultant", name: "Dr Ananya Rao", channel: "Call" },
    ],
  },
  {
    id: "crit-plt-P005", sampleId: "S-2912-121", patientId: "P005", name: "Anjali Hegde", ward: "Ward 3B · bed 09", analyte: "Platelets", value: "18,000 /µL", range: "1.5–4.5 lakh /µL", previous: "42,000 yesterday",
    chain: [
      { role: "Ward nurse", name: "Sister Mary Thomas", channel: "App alert + ward phone" },
      { role: "Resident on duty", name: "Dr Nikhil Rao", channel: "App alert + call" },
      { role: "Consultant", name: "Dr Ananya Rao", channel: "Call" },
    ],
    closed: { by: "Dr Nikhil Rao", role: "Resident on duty", minutes: 6, at: minsAgo(95) },
  },
  {
    id: "crit-glu-P001", sampleId: "S-2912-122", patientId: "P001", name: "Lakshmi Devi", ward: "Ward 3B · bed 12", analyte: "Glucose", value: "46 mg/dL", range: "70–100 mg/dL fasting",
    chain: [
      { role: "Ward nurse", name: "Sister Mary Thomas", channel: "App alert + ward phone" },
      { role: "Resident on duty", name: "Dr Nikhil Rao", channel: "App alert + call" },
      { role: "Consultant", name: "Dr Ananya Rao", channel: "Call" },
    ],
    closed: { by: "Sister Mary Thomas", role: "Ward nurse", minutes: 3, at: minsAgo(170) },
  },
];

/* ------------------------------------------------------------------------------------------ */
/* DX-03: ECG worklist                                                                          */
/* ------------------------------------------------------------------------------------------ */

export interface EcgRequest {
  id: string;
  patientId?: string;
  name: string;
  age: number;
  sex: "M" | "F";
  location: string;
  reason: string;
  requestedBy: string;
  requestedAt: string;
  er: boolean;
  /** Text printed by the ECG machine. Shown only as device output; the cardiologist confirms. */
  deviceText: string;
  /** Changes the look of the decorative tracing only. */
  rate: number;
}

export const ecgRequests: EcgRequest[] = [
  { id: "ecg-er-1", name: "Mohan Rao", age: 57, sex: "M", location: "ER · bay 2", reason: "Chest pain for 40 min, sweating", requestedBy: "Dr Sneha Kulkarni (ER)", requestedAt: minsAgo(3.5), er: true, deviceText: "Sinus rhythm, rate 96/min. ST elevation V2–V4. *** Consider acute anterior infarct ***", rate: 96 },
  { id: "ecg-er-2", patientId: "P031", name: "Basavaraj Hiremath", age: 62, sex: "M", location: "ER · bay 4", reason: "Chest pain on exertion, post-angioplasty", requestedBy: "Dr Sneha Kulkarni (ER)", requestedAt: minsAgo(6.2), er: true, deviceText: "Sinus rhythm, rate 78/min. Nonspecific T-wave changes, lateral leads. Compare with previous ECG.", rate: 78 },
  { id: "ecg-3", patientId: "P003", name: "Fatima Begum", age: 71, sex: "F", location: "Ward 3B · bed 07", reason: "Heart failure: daily ECG", requestedBy: "Dr Ananya Rao", requestedAt: minsAgo(52), er: false, deviceText: "Sinus rhythm, rate 88/min. Left ventricular hypertrophy by voltage criteria.", rate: 88 },
  { id: "ecg-4", patientId: "P006", name: "Mohammed Rafiq", age: 67, sex: "M", location: "Ward 3B · bed 05", reason: "Atrial fibrillation: rate check", requestedBy: "Dr Ananya Rao", requestedAt: minsAgo(64), er: false, deviceText: "Atrial fibrillation, ventricular rate 92/min.", rate: 92 },
  { id: "ecg-5", patientId: "P007", name: "Venkatesh Murthy", age: 68, sex: "M", location: "Ward 3B · bed 01", reason: "Pre-operative ECG (knee replacement)", requestedBy: "Dr Vikram Shetty", requestedAt: minsAgo(75), er: false, deviceText: "Sinus rhythm, rate 72/min. Within normal limits.", rate: 72 },
  { id: "ecg-6", patientId: "P008", name: "Sunita Sharma", age: 55, sex: "F", location: "Ward 3B · bed 03", reason: "Pre-operative ECG (hemiarthroplasty)", requestedBy: "Dr Vikram Shetty", requestedAt: minsAgo(81), er: false, deviceText: "Sinus rhythm, rate 84/min. Within normal limits.", rate: 84 },
  { id: "ecg-7", patientId: "P013", name: "Gopal Reddy", age: 59, sex: "M", location: "CCU · C2", reason: "Post-angioplasty ECG, 12 h", requestedBy: "Dr Arjun Menon", requestedAt: minsAgo(34), er: false, deviceText: "Sinus rhythm, rate 82/min. Q waves V1–V3. ST segments settling compared with earlier tracing.", rate: 82 },
  { id: "ecg-8", patientId: "P030", name: "Krishnamurthy R", age: 74, sex: "M", location: "OPD · room 6", reason: "Cataract pre-op physician fitness", requestedBy: "Dr Ananya Rao", requestedAt: minsAgo(28), er: false, deviceText: "Sinus bradycardia, rate 56/min. First-degree AV block.", rate: 56 },
  { id: "ecg-9", patientId: "P025", name: "Nirmala Joshi", age: 68, sex: "F", location: "OPD · room 4", reason: "Giddiness on standing", requestedBy: "Dr Ananya Rao", requestedAt: minsAgo(19), er: false, deviceText: "Sinus rhythm, rate 66/min. Within normal limits.", rate: 66 },
  { id: "ecg-10", patientId: "P032", name: "Leela Menon", age: 70, sex: "F", location: "OPD · cardiology", reason: "Heart failure clinic follow-up", requestedBy: "Dr Arjun Menon", requestedAt: minsAgo(11), er: false, deviceText: "Sinus rhythm, rate 74/min. Left bundle branch block.", rate: 74 },
];

/* ------------------------------------------------------------------------------------------ */
/* DX-04: scan prep and safety                                                                  */
/* ------------------------------------------------------------------------------------------ */

export interface PrepItem {
  label: string;
  value: string;
  /** Where the pre-filled answer came from. */
  source: string;
  status: "ok" | "check" | "block";
}

export interface ScanBooking {
  id: string;
  patientId: string;
  name: string;
  age: number;
  sex: "M" | "F";
  from: string;
  study: string;
  modality: "MRI" | "Contrast CT";
  scanner: string;
  slot: string;
  items: PrepItem[];
  kidney?: { creatinine: string; egfr: string; date: string };
  prepMessage: { status: "read" | "sent" | "not-sent"; text: string; lang: string };
  block?: { kind: "creatinine" | "allergy"; reason: string; action: string; done: string };
}

const day = (d: number) => minsAgo(d * 24 * 60);

export const scanBookings: ScanBooking[] = [
  {
    id: "scan-1", patientId: "P015", name: "Joseph D'Costa", age: 72, sex: "M", from: "ICU · I7", study: "MRI brain with diffusion", modality: "MRI", scanner: "MRI 1.5 T", slot: todayAt(10, 20),
    items: [
      { label: "Pacemaker or implanted device", value: "None recorded", source: "Admission assessment", status: "ok" },
      { label: "Metal implants", value: "None in operation notes", source: "Operation notes (0 found)", status: "ok" },
      { label: "Infusion pumps and monitors", value: "MR-safe monitoring arranged with ICU", source: "ICU transfer checklist", status: "ok" },
    ],
    prepMessage: { status: "read", text: "ICU nurse informed: transfer with MR-safe monitor at 10:00 am", lang: "English" },
  },
  {
    id: "scan-2", patientId: "P004", name: "Suresh Patil", age: 52, sex: "M", from: "Ward 3B · bed 02", study: "CT abdomen with contrast", modality: "Contrast CT", scanner: "CT 128-slice", slot: todayAt(10, 40),
    items: [
      { label: "Contrast allergy", value: "No allergy on record", source: "Allergy list", status: "ok" },
      { label: "Metformin", value: "Not on metformin", source: "Medication chart", status: "ok" },
      { label: "Fasting", value: "Nil by mouth since 6:30 am", source: "Nursing chart", status: "ok" },
    ],
    kidney: { creatinine: "0.9 mg/dL", egfr: "92", date: day(1) },
    prepMessage: { status: "read", text: "Fasting instructions sent to the ward and the patient", lang: "Kannada" },
  },
  {
    id: "scan-3", patientId: "P020", name: "Ravi Shankar", age: 51, sex: "M", from: "OPD", study: "CT abdomen with contrast", modality: "Contrast CT", scanner: "CT 128-slice", slot: todayAt(11, 0),
    items: [
      { label: "Contrast allergy", value: "No allergy on record", source: "Allergy list", status: "ok" },
      { label: "Metformin", value: "On metformin 1 g twice daily: kidney function needed first", source: "Medication chart", status: "check" },
      { label: "Kidney function", value: "No creatinine result in the last 30 days", source: "Lab results (last: 112 days ago)", status: "block" },
    ],
    prepMessage: { status: "sent", text: "Fasting instructions sent by WhatsApp; not read yet", lang: "Kannada" },
    block: { kind: "creatinine", reason: "No recent creatinine before a contrast study, and the patient is on metformin.", action: "Request creatinine from lab", done: "Creatinine requested from the lab (urgent). Slot held until the result arrives." },
  },
  {
    id: "scan-4", patientId: "P040", name: "Mallika Shenoy", age: 66, sex: "F", from: "OPD", study: "MRI lumbar spine", modality: "MRI", scanner: "MRI 1.5 T", slot: todayAt(11, 40),
    items: [
      { label: "Metal implants", value: "Left total knee replacement (6 weeks ago): MR-conditional, check implant card", source: "Operation note, Dr Vikram Shetty", status: "check" },
      { label: "Pacemaker or implanted device", value: "None recorded", source: "Admission assessment", status: "ok" },
      { label: "Claustrophobia", value: "Not reported", source: "Pre-scan call", status: "ok" },
    ],
    prepMessage: { status: "read", text: "Asked to bring the implant card; remove jewellery", lang: "Kannada" },
  },
  {
    id: "scan-5", patientId: "P014", name: "Meenakshi Iyer", age: 66, sex: "F", from: "ICU · I4", study: "CT chest with contrast", modality: "Contrast CT", scanner: "CT 128-slice", slot: todayAt(12, 0),
    items: [
      { label: "Contrast allergy", value: "Iodinated contrast allergy on record", source: "Allergy list (recorded 2 years ago)", status: "block" },
      { label: "Metformin", value: "Not on metformin", source: "Medication chart", status: "ok" },
    ],
    kidney: { creatinine: "1.1 mg/dL", egfr: "54", date: day(0.3) },
    prepMessage: { status: "not-sent", text: "Held: preparation message waits for the radiologist's decision", lang: "Tamil" },
    block: { kind: "allergy", reason: "Iodinated contrast allergy on record. The radiologist decides on the study.", action: "Inform radiologist: allergy", done: "Dr Nandini Bhat informed. Slot held until she decides on the study." },
  },
  {
    id: "scan-6", patientId: "P032", name: "Leela Menon", age: 70, sex: "F", from: "OPD · cardiology", study: "Cardiac MRI", modality: "MRI", scanner: "MRI 1.5 T", slot: todayAt(12, 40),
    items: [
      { label: "Pacemaker or implanted device", value: "Pacemaker (2022): MR-conditional model, cardiology clearance on file", source: "Operation note + device card scan", status: "ok" },
      { label: "Device mode for scan", value: "Technician booked for 12:30 pm", source: "Cardiac diagnostics schedule", status: "ok" },
      { label: "Metal implants", value: "None in operation notes", source: "Operation notes (1 found: pacemaker)", status: "ok" },
    ],
    prepMessage: { status: "read", text: "Asked to bring the device card", lang: "English" },
  },
  {
    id: "scan-7", patientId: "P033", name: "Yusuf Pasha", age: 58, sex: "M", from: "OPD · pulmonology", study: "CT chest with contrast", modality: "Contrast CT", scanner: "CT 128-slice", slot: todayAt(14, 0),
    items: [
      { label: "Contrast allergy", value: "No allergy on record", source: "Allergy list", status: "ok" },
      { label: "Metformin", value: "Not on metformin", source: "Medication chart", status: "ok" },
      { label: "Fasting", value: "4 hours advised", source: "Preparation message", status: "ok" },
    ],
    kidney: { creatinine: "1.0 mg/dL", egfr: "84", date: day(2) },
    prepMessage: { status: "read", text: "Fasting instructions sent by WhatsApp", lang: "Hindi" },
  },
  {
    id: "scan-8", patientId: "P039", name: "Raghavendra Acharya", age: 36, sex: "M", from: "OPD · neurology", study: "MRI brain, epilepsy protocol", modality: "MRI", scanner: "MRI 1.5 T", slot: todayAt(15, 0),
    items: [
      { label: "Pacemaker or implanted device", value: "None recorded", source: "Pre-scan call", status: "ok" },
      { label: "Metal implants", value: "None in operation notes", source: "Operation notes (0 found)", status: "ok" },
      { label: "Morning medicines", value: "Take levetiracetam as usual", source: "Preparation message", status: "ok" },
    ],
    prepMessage: { status: "sent", text: "Reminder sent by WhatsApp", lang: "Kannada" },
  },
];

/* ------------------------------------------------------------------------------------------ */
/* DX-05: radiology worklist                                                                    */
/* ------------------------------------------------------------------------------------------ */

export interface Study {
  id: string;
  patientId?: string;
  name: string;
  age: number;
  sex: "M" | "F";
  study: string;
  er: boolean;
  from: string;
  referrer: string;
  question: string;
  waitingMin: number;
  priors: { date: string; study: string; impression: string }[];
  dictation: string[];
  chain: ChainStep[];
}

const refChain = (doctor: string, unit: string): ChainStep[] => [
  { role: "Referring doctor", name: doctor, channel: "App alert + call" },
  { role: "Unit consultant", name: unit, channel: "Call" },
  { role: "Duty medical officer", name: "Dr Pooja Hegde", channel: "Call" },
];

export const studies: Study[] = [
  {
    id: "rad-1", name: "Lokesh Gowda", age: 34, sex: "M", study: "CT brain, plain", er: true, from: "ER · bay 1", referrer: "Dr Sneha Kulkarni (ER)", question: "Road traffic accident, two episodes of vomiting. Any intracranial bleed or fracture?", waitingMin: 9,
    priors: [],
    dictation: [
      "CT brain, plain. Axial sections from skull base to vertex.",
      "Thin crescent of high density along the right frontoparietal convexity, maximum thickness 5 millimetres.",
      "Midline shift 2 millimetres to the left. No skull fracture. Ventricles normal.",
      "Impression: thin acute right subdural haematoma with minimal midline shift. This is an urgent finding.",
    ],
    chain: refChain("Dr Sneha Kulkarni", "Dr Lakshmi Narayan"),
  },
  {
    id: "rad-2", name: "Mohan Rao", age: 57, sex: "M", study: "Chest X-ray, portable AP", er: true, from: "ER · bay 2", referrer: "Dr Sneha Kulkarni (ER)", question: "Chest pain with sweating. Heart size, lung fields, any widening of the mediastinum?", waitingMin: 14,
    priors: [],
    dictation: [
      "Chest X-ray, portable AP view, patient semi-erect.",
      "Heart size at the upper limit of normal for an AP film. Mediastinum is not widened.",
      "Lung fields are clear. No pneumothorax. Costophrenic angles are clear.",
      "Impression: no acute cardiopulmonary abnormality on this film.",
    ],
    chain: refChain("Dr Sneha Kulkarni", "Dr Arjun Menon"),
  },
  {
    id: "rad-3", patientId: "P015", name: "Joseph D'Costa", age: 72, sex: "M", study: "CT brain, plain (24 h post thrombolysis)", er: false, from: "ICU · I7", referrer: "Dr Lakshmi Narayan", question: "24 hours after thrombolysis for left MCA stroke. Any haemorrhagic change before starting antiplatelets?", waitingMin: 48,
    priors: [{ date: day(1), study: "CT brain, plain (admission)", impression: "No haemorrhage. Early loss of grey-white differentiation in the left insular region. No midline shift." }],
    dictation: [
      "CT brain, plain. Comparison is made with the admission scan of yesterday.",
      "Evolving low density in the left MCA territory involving the insula and frontal operculum.",
      "No haemorrhagic transformation. No midline shift. Ventricles are unchanged.",
      "Impression: evolving left MCA territory infarct. No haemorrhage.",
    ],
    chain: refChain("Dr Lakshmi Narayan", "Dr Lakshmi Narayan"),
  },
  {
    id: "rad-4", patientId: "P002", name: "Ramesh Babu", age: 64, sex: "M", study: "Chest X-ray, PA", er: false, from: "Ward 3B · bed 04", referrer: "Dr Ananya Rao", question: "Pneumonia day 5, clinically better. Has the right lower zone cleared before discharge?", waitingMin: 95,
    priors: [{ date: day(5), study: "Chest X-ray, PA (admission)", impression: "Consolidation in the right lower zone. No effusion." }],
    dictation: [
      "Chest X-ray, PA view. Compared with the admission film five days ago.",
      "The right lower zone consolidation has reduced, with a small residual patchy opacity.",
      "No pleural effusion. Heart size is normal.",
      "Impression: resolving right lower zone consolidation.",
    ],
    chain: refChain("Dr Ananya Rao", "Dr Ananya Rao"),
  },
  {
    id: "rad-5", patientId: "P017", name: "Rekha Nambiar", age: 38, sex: "F", study: "Ultrasound abdomen", er: false, from: "Ward 4A · bed 08", referrer: "Dr Fatima Sheikh", question: "Day 1 after laparoscopic cholecystectomy, mild shoulder-tip pain. Any collection?", waitingMin: 120,
    priors: [{ date: day(6), study: "Ultrasound abdomen (pre-op)", impression: "Multiple gallstones, largest 11 mm. Common bile duct 4 mm. No wall thickening." }],
    dictation: [
      "Ultrasound of the abdomen, day one after laparoscopic cholecystectomy.",
      "Gallbladder fossa shows no collection. No free fluid in the abdomen or pelvis.",
      "Common bile duct measures 4 millimetres. Liver is normal in size and echotexture.",
      "Impression: no post-operative collection.",
    ],
    chain: refChain("Dr Fatima Sheikh", "Dr Fatima Sheikh"),
  },
  {
    id: "rad-6", patientId: "P040", name: "Mallika Shenoy", age: 66, sex: "F", study: "X-ray left knee, AP and lateral", er: false, from: "OPD · orthopaedics", referrer: "Dr Vikram Shetty", question: "6 weeks after left total knee replacement. Implant position and alignment?", waitingMin: 150,
    priors: [{ date: day(41), study: "X-ray left knee (post-op day 1)", impression: "Total knee prosthesis in satisfactory position. No periprosthetic fracture." }],
    dictation: [
      "X-ray of the left knee, AP and lateral views. Compared with the post-operative film.",
      "Total knee prosthesis in situ. Alignment is maintained. No lucency around the components.",
      "No periprosthetic fracture. Soft tissues are unremarkable.",
      "Impression: left total knee prosthesis in unchanged satisfactory position.",
    ],
    chain: refChain("Dr Vikram Shetty", "Dr Vikram Shetty"),
  },
];
