// ICU-01..03: seed data for the ICU / CCU workspace. 12 ICU + 6 CCU beds, 18 patients, 24-hour vitals.
// All values are illustrative and generated from a fixed seed so the demo is repeatable.

import { seeded } from "@/lib/format";

export type VitalShape = "flat" | "up" | "down" | "spike" | "settling";

export interface IcuLine {
  name: string;
  day: number;
  /** Days after which the care bundle asks for a daily "still needed?" review. */
  reviewAfter?: number;
}

export interface IcuBed {
  bed: string;
  unit: "ICU" | "CCU";
  /** Shared patient id (P001–P040) where one exists. */
  patientId?: string;
  name: string;
  age: number;
  sex: "M" | "F";
  diagnosis: string;
  doctor: string;
  icuDay: number;
  support: string;
  /** 24 hourly readings, oldest first. */
  hr: number[];
  sbp: number[];
  dbp: number[];
  spo2: number[];
  lines: IcuLine[];
  pending: string[];
  events: string[];
  familyLanguage: "en" | "kn" | "hi" | "ta";
}

export interface FlagValue {
  label: string;
  value: string;
  /** "was → now" text where the trend matters. */
  change?: string;
}

export interface IcuFlag {
  id: string;
  bed: string;
  title: string;
  reason: string;
  values: FlagValue[];
  rule: string;
  pattern: string;
  raisedMinsAgo: number;
}

function series(seed: number, base: number, noise: number, shape: VitalShape, mag: number, lo: number, hi: number): number[] {
  const r = seeded(seed);
  let drift = 0;
  const out = Array.from({ length: 24 }, (_, i) => {
    // Low-frequency drift so the trend reads like a monitor trace, not static.
    drift = drift * 0.65 + (r() - 0.5) * 2 * noise * 0.5;
    let v = base + drift + Math.sin((i + seed) / 3.2) * noise * 0.4;
    if (shape === "up" && i >= 18) v += (mag * (i - 17)) / 6;
    if (shape === "down" && i >= 18) v -= (mag * (i - 17)) / 6;
    if (shape === "spike" && (i === 21 || i === 22)) v += mag * (i === 21 ? 1 : 0.45);
    if (shape === "settling" && i < 10) v += (mag * (10 - i)) / 10;
    return Math.round(Math.max(lo, Math.min(hi, v)));
  });
  // The flagged trends end exactly on the value the flag quotes.
  if (shape === "up") out[23] = base + mag;
  if (shape === "down") out[23] = base - mag;
  return out;
}

type Seed = Omit<IcuBed, "hr" | "sbp" | "dbp" | "spo2"> & {
  v: { hr: [number, VitalShape?, number?]; sbp: [number, VitalShape?, number?]; spo2: [number, VitalShape?, number?] };
};

const KAVYA = "Dr Kavya Reddy";
const ARJUN = "Dr Arjun Menon";
const LAKSHMI = "Dr Lakshmi Narayan";
const SANJAY = "Dr Sanjay Gupta";
const HARI = "Dr Harish Rao";

const seedBeds: Seed[] = [
  { bed: "I1", unit: "ICU", name: "Ravindra Shetty", age: 61, sex: "M", diagnosis: "Perforated duodenal ulcer; laparotomy, post-op day 2", doctor: HARI, icuDay: 3, support: "Ventilator · pressure support", v: { hr: [92], sbp: [118], spo2: [97] }, lines: [{ name: "Ventilator", day: 2 }, { name: "Central line", day: 3, reviewAfter: 7 }, { name: "Urinary catheter", day: 3, reviewAfter: 5 }, { name: "Abdominal drain", day: 2 }], pending: ["ABG at 2:00 pm", "Chest X-ray (portable)"], events: ["Spontaneous breathing trial passed at 9:10 am", "Drain output 120 mL in 24 h"], familyLanguage: "kn" },
  { bed: "I2", unit: "ICU", name: "Saraswathi Bhat", age: 74, sex: "F", diagnosis: "Acute exacerbation of COPD; type 2 respiratory failure", doctor: KAVYA, icuDay: 4, support: "Ventilator · SIMV", v: { hr: [88, "spike", 53], sbp: [126], spo2: [94] }, lines: [{ name: "Ventilator", day: 4 }, { name: "Arterial line", day: 4 }, { name: "Urinary catheter", day: 4, reviewAfter: 5 }], pending: ["Sputum culture"], events: ["Endotracheal suction at 10:42 am", "Sedation hold tolerated for 40 min"], familyLanguage: "kn" },
  { bed: "I3", unit: "ICU", name: "Mahesh Kulkarni", age: 47, sex: "M", diagnosis: "Diabetic ketoacidosis, resolving", doctor: HARI, icuDay: 2, support: "Room air", v: { hr: [96, "settling", 22], sbp: [122], spo2: [98] }, lines: [{ name: "Peripheral IV ×2", day: 2 }, { name: "Urinary catheter", day: 2, reviewAfter: 5 }], pending: ["Blood ketones at 1:00 pm", "Potassium recheck"], events: ["Anion gap closed at 6:30 am", "Insulin infusion changed to subcutaneous plan: awaiting doctor's order"], familyLanguage: "kn" },
  { bed: "I4", unit: "ICU", patientId: "P014", name: "Meenakshi Iyer", age: 66, sex: "F", diagnosis: "Severe pneumonia with sepsis; on high-flow oxygen", doctor: KAVYA, icuDay: 3, support: "High-flow oxygen · 45 L/min, FiO2 0.5", v: { hr: [95, "up", 23], sbp: [106, "down", 20], spo2: [94] }, lines: [{ name: "Central line", day: 4, reviewAfter: 7 }, { name: "Arterial line", day: 3 }, { name: "Urinary catheter", day: 5, reviewAfter: 5 }], pending: ["Repeat lactate at 12:30 pm", "Blood culture (day 2 read)", "Procalcitonin"], events: ["Noradrenaline at 0.08 mcg/kg/min since 4:00 am", "Temperature 38.6 °C at 8:00 am", "Urine output 35 mL/h over the last 6 h"], familyLanguage: "ta" },
  { bed: "I5", unit: "ICU", name: "Iqbal Hussain", age: 58, sex: "M", diagnosis: "Acute pancreatitis, severe; on enteral feeds", doctor: HARI, icuDay: 6, support: "Nasal oxygen · 2 L/min", v: { hr: [102], sbp: [116], spo2: [96] }, lines: [{ name: "Central line", day: 6, reviewAfter: 7 }, { name: "Nasojejunal tube", day: 5 }, { name: "Urinary catheter", day: 6, reviewAfter: 5 }], pending: ["CT abdomen review with radiology"], events: ["Feeds at 40 mL/h tolerated", "Pain score 3/10 on current plan"], familyLanguage: "hi" },
  { bed: "I6", unit: "ICU", name: "Annapurna Desai", age: 69, sex: "F", diagnosis: "Urosepsis; acute kidney injury", doctor: SANJAY, icuDay: 2, support: "Nasal oxygen · 3 L/min", v: { hr: [98], sbp: [112], spo2: [96] }, lines: [{ name: "Central line", day: 2, reviewAfter: 7 }, { name: "Urinary catheter", day: 2, reviewAfter: 5 }], pending: ["Creatinine at 4:00 pm", "Urine culture sensitivity"], events: ["Vasopressor stopped at 7:15 am", "Urine output 0.8 mL/kg/h"], familyLanguage: "kn" },
  { bed: "I7", unit: "ICU", patientId: "P015", name: "Joseph D'Costa", age: 72, sex: "M", diagnosis: "Acute ischaemic stroke, left MCA territory; thrombolysed", doctor: LAKSHMI, icuDay: 2, support: "Room air", v: { hr: [78], sbp: [152], spo2: [97] }, lines: [{ name: "Peripheral IV ×2", day: 2 }, { name: "Nasogastric tube", day: 1 }, { name: "Urinary catheter", day: 2, reviewAfter: 5 }], pending: ["24-hour CT brain at 3:30 pm", "Swallow assessment"], events: ["Neuro checks hourly: power right arm 3/5, unchanged", "BP kept below 180/105 as per the post-thrombolysis order"], familyLanguage: "en" },
  { bed: "I8", unit: "ICU", name: "Prema Kumari", age: 52, sex: "F", diagnosis: "Dengue shock syndrome, recovering", doctor: HARI, icuDay: 3, support: "Room air", v: { hr: [90, "settling", 18], sbp: [110], spo2: [98] }, lines: [{ name: "Peripheral IV ×2", day: 3 }], pending: ["Platelet count at 2:00 pm"], events: ["Platelets 42,000 → 61,000", "Oral intake resumed"], familyLanguage: "kn" },
  { bed: "I9", unit: "ICU", name: "Shivakumar Patil", age: 64, sex: "M", diagnosis: "Aspiration pneumonia; post hip surgery day 4", doctor: KAVYA, icuDay: 2, support: "Face mask oxygen · 8 L/min", v: { hr: [94], sbp: [128], spo2: [95, "down", 5] }, lines: [{ name: "Peripheral IV", day: 2 }, { name: "Urinary catheter", day: 6, reviewAfter: 5 }], pending: ["ABG", "Chest physiotherapy review"], events: ["Oxygen need up from 5 to 8 L/min at 9:30 am", "Respiratory rate 28/min at 11:00 am"], familyLanguage: "kn" },
  { bed: "I10", unit: "ICU", name: "Nasreen Banu", age: 45, sex: "F", diagnosis: "Status epilepticus, controlled; on infusion", doctor: LAKSHMI, icuDay: 2, support: "Ventilator · SIMV", v: { hr: [82], sbp: [118], spo2: [99] }, lines: [{ name: "Ventilator", day: 2 }, { name: "Central line", day: 2, reviewAfter: 7 }, { name: "Urinary catheter", day: 2, reviewAfter: 5 }], pending: ["EEG at 1:30 pm", "Drug level"], events: ["No clinical seizures for 18 h", "Sedation weaning plan to be confirmed on rounds"], familyLanguage: "hi" },
  { bed: "I11", unit: "ICU", name: "Govindappa", age: 78, sex: "M", diagnosis: "Upper GI bleed; post endoscopic banding", doctor: "Dr Fatima Sheikh", icuDay: 1, support: "Nasal oxygen · 2 L/min", v: { hr: [100, "settling", 16], sbp: [106], spo2: [97] }, lines: [{ name: "Peripheral IV ×2", day: 1 }, { name: "Urinary catheter", day: 1, reviewAfter: 5 }], pending: ["Haemoglobin at 12:00 noon", "Cross-match: 2 units on hold"], events: ["2 units packed cells given overnight", "No fresh bleeding since 3:00 am"], familyLanguage: "kn" },
  { bed: "I12", unit: "ICU", name: "Latha Ramesh", age: 56, sex: "F", diagnosis: "Post craniotomy for meningioma, day 1", doctor: LAKSHMI, icuDay: 1, support: "Room air", v: { hr: [76], sbp: [124], spo2: [98] }, lines: [{ name: "Arterial line", day: 1 }, { name: "Urinary catheter", day: 1, reviewAfter: 5 }, { name: "Subgaleal drain", day: 1 }], pending: ["Post-op CT brain"], events: ["GCS 15, pupils equal and reactive", "Drain 40 mL since surgery"], familyLanguage: "kn" },
  { bed: "C1", unit: "CCU", name: "Narayanaswamy", age: 68, sex: "M", diagnosis: "NSTEMI; for coronary angiogram today", doctor: ARJUN, icuDay: 2, support: "Room air", v: { hr: [74], sbp: [132], spo2: [98] }, lines: [{ name: "Peripheral IV ×2", day: 2 }], pending: ["Coronary angiogram at 2:30 pm", "Troponin (third sample)"], events: ["No chest pain overnight", "Consent for angiogram taken"], familyLanguage: "kn" },
  { bed: "C2", unit: "CCU", patientId: "P013", name: "Gopal Reddy", age: 59, sex: "M", diagnosis: "Anterior wall STEMI; primary angioplasty with one drug-eluting stent to LAD", doctor: ARJUN, icuDay: 1, support: "Nasal oxygen · 2 L/min", v: { hr: [84, "settling", 14], sbp: [118], spo2: [97] }, lines: [{ name: "Radial sheath site", day: 1 }, { name: "Peripheral IV ×2", day: 1 }], pending: ["ECHO at 12:00 noon", "Lipid profile"], events: ["Primary angioplasty completed at 2:10 am: door-to-balloon 58 min", "No arrhythmia on the monitor for 8 h", "Radial site clean, no haematoma"], familyLanguage: "kn" },
  { bed: "C3", unit: "CCU", name: "Kamala Bai", age: 81, sex: "F", diagnosis: "Complete heart block; temporary pacing", doctor: ARJUN, icuDay: 2, support: "Room air", v: { hr: [60], sbp: [128], spo2: [97] }, lines: [{ name: "Temporary pacing wire", day: 2 }, { name: "Central line", day: 2, reviewAfter: 7 }], pending: ["Permanent pacemaker slot: tomorrow 9:00 am"], events: ["Paced rhythm at 60/min, capture checked", "Pre-auth for pacemaker sent to the insurance desk"], familyLanguage: "hi" },
  { bed: "C4", unit: "CCU", name: "Devaraj Urs", age: 70, sex: "M", diagnosis: "Acute decompensated heart failure; on diuretic infusion", doctor: ARJUN, icuDay: 3, support: "Non-invasive ventilation · night only", v: { hr: [88], sbp: [104, "down", 8], spo2: [95] }, lines: [{ name: "Central line", day: 8, reviewAfter: 7 }, { name: "Urinary catheter", day: 3, reviewAfter: 5 }], pending: ["Creatinine and potassium at 2:00 pm", "Daily weight"], events: ["Urine output fell to 0.3 mL/kg/h over the last 4 h", "Weight down 1.2 kg since admission"], familyLanguage: "kn" },
  { bed: "C5", unit: "CCU", name: "Rukmini Amma", age: 63, sex: "F", diagnosis: "Atrial fibrillation with fast ventricular rate, rate controlled", doctor: ARJUN, icuDay: 1, support: "Room air", v: { hr: [104, "settling", 30], sbp: [122], spo2: [98] }, lines: [{ name: "Peripheral IV", day: 1 }], pending: ["Thyroid profile", "ECHO"], events: ["Heart rate below 110/min since 5:00 am", "Anticoagulation plan to be confirmed on rounds"], familyLanguage: "kn" },
  { bed: "C6", unit: "CCU", name: "Siddharth Jain", age: 49, sex: "M", diagnosis: "Post CABG day 2", doctor: ARJUN, icuDay: 2, support: "Nasal oxygen · 2 L/min", v: { hr: [86], sbp: [120], spo2: [97] }, lines: [{ name: "Chest drains ×2", day: 2 }, { name: "Central line", day: 2, reviewAfter: 7 }, { name: "Pacing wires", day: 2 }, { name: "Urinary catheter", day: 2, reviewAfter: 5 }], pending: ["Chest X-ray", "Drain removal review"], events: ["Extubated at 6:00 pm yesterday", "Drain output 90 mL in 12 h", "Sat out of bed for 20 min"], familyLanguage: "hi" },
];

export const icuBeds: IcuBed[] = seedBeds.map(({ v, ...b }, i) => {
  const s = 101 + i * 17;
  const sbp = series(s + 1, v.sbp[0], 5, v.sbp[1] ?? "flat", v.sbp[2] ?? 0, 70, 200);
  const r = seeded(s + 5);
  return {
    ...b,
    hr: series(s, v.hr[0], 4, v.hr[1] ?? "flat", v.hr[2] ?? 0, 40, 170),
    sbp,
    dbp: sbp.map((x) => Math.round(x * 0.6 + (r() - 0.5) * 6)),
    spo2: series(s + 2, v.spo2[0], 1, v.spo2[1] ?? "flat", v.spo2[2] ?? 0, 82, 100),
  };
});

export const icuFlags: IcuFlag[] = [
  {
    id: "icu-flag-I4",
    bed: "I4",
    title: "Haemodynamic trend",
    reason: "Rising heart rate 96 → 118 over 3 h, MAP 62, lactate 3.1",
    values: [
      { label: "Heart rate", value: "118 /min", change: "96 → 118 over 3 h" },
      { label: "Mean arterial pressure", value: "62 mmHg", change: "71 → 62" },
      { label: "Lactate", value: "3.1 mmol/L", change: "2.2 at 6:00 am" },
      { label: "Urine output", value: "35 mL/h", change: "6-hour average" },
    ],
    rule: "Early-warning score 7 (threshold 5)",
    pattern: "Trend model: heart rate and pressure moving apart for 3 h",
    raisedMinsAgo: 14,
  },
  {
    id: "icu-flag-I9",
    bed: "I9",
    title: "Oxygen trend",
    reason: "SpO2 drifting 95 → 90 over 2 h on a higher oxygen flow, respiratory rate 28",
    values: [
      { label: "SpO2", value: "90%", change: "95 → 90 over 2 h" },
      { label: "Oxygen flow", value: "8 L/min", change: "5 → 8" },
      { label: "Respiratory rate", value: "28 /min", change: "20 → 28" },
    ],
    rule: "Early-warning score 6 (threshold 5)",
    pattern: "Trend model: falling SpO2 while oxygen is being increased",
    raisedMinsAgo: 26,
  },
  {
    id: "icu-flag-C4",
    bed: "C4",
    title: "Urine output and kidney function",
    reason: "Urine output 0.3 mL/kg/h for 4 h, creatinine 1.1 → 1.6, systolic BP down 104 → 96",
    values: [
      { label: "Urine output", value: "0.3 mL/kg/h", change: "4 h below 0.5" },
      { label: "Creatinine", value: "1.6 mg/dL", change: "1.1 yesterday" },
      { label: "Systolic BP", value: "96 mmHg", change: "104 → 96" },
    ],
    rule: "Urine output below 0.5 mL/kg/h for 4 h",
    pattern: "Trend model: creatinine rise with falling pressure on a diuretic infusion",
    raisedMinsAgo: 41,
  },
  {
    id: "icu-flag-I2",
    bed: "I2",
    title: "Sudden heart-rate change",
    reason: "Heart rate 88 → 141 for 4 min at 10:42 am, back to 92; SpO2 dipped to 89 for 1 min",
    values: [
      { label: "Heart rate", value: "141 /min peak", change: "88 → 141 → 92" },
      { label: "SpO2", value: "89% lowest", change: "for 1 min" },
      { label: "Nursing chart", value: "Suction at 10:42 am", change: "same minute" },
    ],
    rule: "Heart rate above 130 /min",
    pattern: "Trend model: short spike, low confidence (possible artefact)",
    raisedMinsAgo: 68,
  },
];

export const DISMISS_REASONS = ["Artefact during suction or repositioning", "Already being treated: plan in place", "Sensor or lead displaced", "Expected for this patient (documented baseline)", "Other"] as const;

/** This week's handled flags before today's demo actions: 19 accepted of 31 = 61%. */
export const acceptanceSeed = { accepted: 19, total: 31, byDay: [64, 58, 66, 60, 57, 63, 61] };
