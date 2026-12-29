// FLOW-01 to FLOW-05: seed data for the Operations command centre (Flow Master).
// Everything here is invented. Beds are generated deterministically so the board is the same
// on every load; times are relative to "now" so the demo always reads as today.

import { patients } from "@/data/patients";
import { hoursAgo, minsAgo, seeded, todayAt } from "@/lib/format";
import type { Cohort } from "@/lib/types";

export type BedType = "general" | "private" | "icu" | "ccu" | "hdu" | "isolation" | "paediatric" | "daycare";
export type BedStatus = "occupied" | "discharge" | "cleaning" | "ready" | "held";
export type Triage = "red" | "yellow" | "green";
export type Sex = "M" | "F";

export const BED_TYPES: { id: BedType; label: string; short: string }[] = [
  { id: "general", label: "General", short: "Gen" },
  { id: "private", label: "Private", short: "Pvt" },
  { id: "icu", label: "ICU", short: "ICU" },
  { id: "ccu", label: "CCU", short: "CCU" },
  { id: "hdu", label: "HDU", short: "HDU" },
  { id: "isolation", label: "Isolation", short: "Iso" },
  { id: "paediatric", label: "Paediatric", short: "Paed" },
  { id: "daycare", label: "Day care", short: "Day" },
];

export const bedTypeLabel = (t: BedType) => BED_TYPES.find((b) => b.id === t)?.label ?? t;

export const BED_STATUS_LABEL: Record<BedStatus, string> = {
  occupied: "Occupied",
  discharge: "Discharge expected today",
  cleaning: "Cleaning",
  ready: "Ready",
  held: "Held for post-op",
};

export const TRIAGE: Record<Triage, { label: string; meaning: string; rank: number; targetMins: number }> = {
  red: { label: "Red", meaning: "Immediate", rank: 0, targetMins: 30 },
  yellow: { label: "Yellow", meaning: "Urgent", rank: 1, targetMins: 60 },
  green: { label: "Green", meaning: "Stable", rank: 2, targetMins: 120 },
};

export interface Unit {
  code: string;
  name: string;
  type: BedType;
  floor: number;
  /** Gender rule of the ward. "Single" = single rooms or cubicles, any gender. */
  gender: "F" | "M" | "Mixed" | "Single";
  beds: number;
  /** Tiles per row on the floor plan (two rows per unit). */
  cols: number;
  /** Treating teams based on or next to this unit (used for "near the treating team"). */
  teams: string[];
  /** "dash" → 3B-04; "letter" → I4. */
  idStyle: "dash" | "letter";
  housekeeping: string;
}

export const UNITS: Unit[] = [
  { code: "5P", name: "Private wing", type: "private", floor: 5, gender: "Single", beds: 30, cols: 15, teams: ["Cardiology", "General Medicine", "General Surgery", "Orthopaedics", "Urology"], idStyle: "dash", housekeeping: "Team Kaveri" },
  { code: "ISO", name: "Isolation", type: "isolation", floor: 5, gender: "Single", beds: 8, cols: 4, teams: ["Pulmonology", "General Medicine"], idStyle: "dash", housekeeping: "Team Kaveri" },
  { code: "4A", name: "Ward 4A", type: "general", floor: 4, gender: "Mixed", beds: 24, cols: 12, teams: ["Nephrology", "Gastroenterology", "General Surgery"], idStyle: "dash", housekeeping: "Team Tunga" },
  { code: "4B", name: "Ward 4B", type: "general", floor: 4, gender: "M", beds: 24, cols: 12, teams: ["Orthopaedics", "General Surgery", "Urology"], idStyle: "dash", housekeeping: "Team Tunga" },
  { code: "3A", name: "Ward 3A", type: "general", floor: 3, gender: "F", beds: 24, cols: 12, teams: ["General Medicine", "Pulmonology"], idStyle: "dash", housekeeping: "Team Sharavati" },
  { code: "3B", name: "Ward 3B", type: "general", floor: 3, gender: "Mixed", beds: 24, cols: 12, teams: ["General Medicine", "Orthopaedics"], idStyle: "dash", housekeeping: "Team Sharavati" },
  { code: "I", name: "ICU", type: "icu", floor: 2, gender: "Single", beds: 12, cols: 6, teams: ["Critical Care", "Pulmonology", "Neurology", "Cardiothoracic Surgery"], idStyle: "letter", housekeeping: "Team Hemavati" },
  { code: "C", name: "CCU", type: "ccu", floor: 2, gender: "Single", beds: 6, cols: 3, teams: ["Cardiology"], idStyle: "letter", housekeeping: "Team Hemavati" },
  { code: "H", name: "HDU", type: "hdu", floor: 2, gender: "Single", beds: 10, cols: 5, teams: ["General Medicine", "Orthopaedics", "General Surgery"], idStyle: "letter", housekeeping: "Team Hemavati" },
  { code: "P", name: "Paediatric ward", type: "paediatric", floor: 1, gender: "Mixed", beds: 18, cols: 9, teams: ["Paediatrics"], idStyle: "letter", housekeeping: "Team Kabini" },
  { code: "DC", name: "Day care", type: "daycare", floor: 1, gender: "Mixed", beds: 20, cols: 10, teams: ["Day care", "Gastroenterology", "Nephrology"], idStyle: "dash", housekeeping: "Team Kabini" },
];

export const bedIdOf = (u: Unit, n: number) => (u.idStyle === "dash" ? `${u.code}-${String(n).padStart(2, "0")}` : `${u.code}${n}`);

export interface Occupant {
  /** Set for the 40 shared patients; opens the shared patient drawer. */
  patientId?: string;
  name?: string;
  initials: string;
  age: number;
  sex: Sex;
  team: string;
  triage?: Triage;
}

export interface Bed {
  id: string;
  unit: string;
  n: number;
  type: BedType;
  status: BedStatus;
  /** ISO time the bed entered this status. */
  since: string;
  occupant?: Occupant;
  /** Held beds: who the bed is kept for. */
  heldFor?: string;
  /** Discharge-expected beds: what the discharge is waiting on. */
  waitingOn?: string;
}

/* ----------------------------------------------------------------------------------------- */
/* Bed generation                                                                             */
/* ----------------------------------------------------------------------------------------- */

interface Plan {
  discharge: number;
  cleaning: number;
  ready: number;
  /** Bed number → fixed status (story beds). */
  fixed?: Record<number, BedStatus>;
}

const PLAN: Record<string, Plan> = {
  "5P": { discharge: 3, cleaning: 2, ready: 4 },
  ISO: { discharge: 0, cleaning: 1, ready: 2 },
  "4A": { discharge: 3, cleaning: 0, ready: 3, fixed: { 3: "occupied", 8: "occupied", 6: "cleaning" } },
  "4B": { discharge: 2, cleaning: 1, ready: 3 },
  "3A": { discharge: 3, cleaning: 1, ready: 3 },
  "3B": { discharge: 1, cleaning: 0, ready: 3, fixed: { 1: "occupied", 2: "occupied", 3: "occupied", 4: "discharge", 5: "occupied", 6: "occupied", 7: "occupied", 8: "occupied", 9: "occupied", 10: "occupied", 11: "occupied", 12: "occupied", 13: "occupied", 14: "cleaning" } },
  I: { discharge: 1, cleaning: 1, ready: 3, fixed: { 4: "occupied", 7: "occupied", 9: "held" } },
  C: { discharge: 0, cleaning: 1, ready: 2, fixed: { 2: "occupied" } },
  H: { discharge: 1, cleaning: 0, ready: 2, fixed: { 3: "held" } },
  P: { discharge: 2, cleaning: 1, ready: 4, fixed: { 2: "occupied" } },
  DC: { discharge: 4, cleaning: 1, ready: 3 },
};

/** Shared patients by Flow Master bed id ("Ward 3B" + "04" → "3B-04"; ICU "I4" stays "I4"). */
function sharedPatientBeds(): Map<string, (typeof patients)[number]> {
  const map = new Map<string, (typeof patients)[number]>();
  for (const p of patients) {
    if (p.kind !== "inpatient" || !p.bed) continue;
    const ward = /^Ward (\w+)$/.exec(p.ward ?? "");
    map.set(ward ? `${ward[1]}-${p.bed}` : p.bed, p);
  }
  return map;
}

const WAITING_ON = ["Discharge summary", "Pharmacy: discharge medicines", "Final bill", "Insurance final approval", "Family and transport"];
const LETTERS = "ABDGJKLMNPRSTV";

export const HELD_FOR: Record<string, string> = {
  I9: "CABG · Harish Kamath · OT 2, 2:30 pm",
  H3: "Total knee replacement · Venkatesh Murthy · OT 1, 9:00 am",
};

export function buildBeds(): Bed[] {
  const rand = seeded(20261229);
  const shared = sharedPatientBeds();
  const beds: Bed[] = [];
  for (const u of UNITS) {
    const plan = PLAN[u.code];
    const status = new Map<number, BedStatus>(Object.entries(plan.fixed ?? {}).map(([n, s]) => [Number(n), s]));
    // Shuffle the beds that are not story beds, then deal out the planned statuses.
    const pool = Array.from({ length: u.beds }, (_, i) => i + 1).filter((n) => !status.has(n));
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    let k = 0;
    for (const s of ["discharge", "cleaning", "ready"] as const) for (let c = 0; c < plan[s]; c++) status.set(pool[k++], s);
    for (; k < pool.length; k++) status.set(pool[k], "occupied");

    for (let n = 1; n <= u.beds; n++) {
      const id = bedIdOf(u, n);
      const st = status.get(n)!;
      const r1 = rand();
      const r2 = rand();
      const r3 = rand();
      const r4 = rand();
      const bed: Bed = { id, unit: u.code, n, type: u.type, status: st, since: "" };
      if (st === "occupied" || st === "discharge") {
        const p = shared.get(id);
        if (p) {
          bed.occupant = { patientId: p.id, name: p.name, initials: p.name.split(" ").map((w) => w[0]).join("").slice(0, 2), age: p.age, sex: p.sex, team: p.department ?? u.teams[0] };
          bed.since = p.admittedOn ?? hoursAgo(30);
        } else {
          const sex: Sex = u.gender === "F" ? "F" : u.gender === "M" ? "M" : r1 < 0.5 ? "F" : "M";
          const age = u.type === "paediatric" ? 1 + Math.floor(r2 * 13) : 22 + Math.floor(r2 * 62);
          bed.occupant = { initials: LETTERS[Math.floor(r3 * LETTERS.length)] + LETTERS[Math.floor(r4 * LETTERS.length)], age, sex, team: u.teams[Math.floor(r1 * 97) % u.teams.length] };
          bed.since = u.type === "daycare" ? minsAgo(40 + Math.floor(r3 * 260)) : hoursAgo(5 + Math.floor(r3 * 130));
        }
        if (st === "discharge") bed.waitingOn = WAITING_ON[Math.floor(r4 * WAITING_ON.length)];
      } else if (st === "cleaning") {
        bed.since = minsAgo(6 + Math.floor(r1 * 28));
      } else if (st === "ready") {
        bed.since = minsAgo(12 + Math.floor(r1 * 170));
      } else {
        bed.since = minsAgo(70 + Math.floor(r1 * 120));
        bed.heldFor = HELD_FOR[id] ?? "Post-op patient";
      }
      beds.push(bed);
    }
  }
  // Story beds.
  const b304 = beds.find((b) => b.id === "3B-04");
  if (b304) b304.waitingOn = "Discharge summary and final approval";
  return beds;
}

/* ----------------------------------------------------------------------------------------- */
/* FLOW-02: queues                                                                            */
/* ----------------------------------------------------------------------------------------- */

export interface ErPatient {
  id: string;
  name: string;
  age: number;
  sex: Sex;
  triage: Triage;
  complaint: string;
  needs: BedType;
  /** e.g. "Airborne precautions". */
  isolation?: string;
  team: string;
  doctor: string;
  arrivedAt: string;
}

export function buildErQueue(): ErPatient[] {
  const e = (id: string, name: string, age: number, sex: Sex, triage: Triage, complaint: string, needs: BedType, team: string, doctor: string, waitMins: number, isolation?: string): ErPatient => ({ id, name, age, sex, triage, complaint, needs, team, doctor, arrivedAt: minsAgo(waitMins), isolation });
  return [
    e("ER-01", "Shankar Rao", 62, "M", "red", "Severe breathlessness, suspected sepsis; on oxygen", "icu", "Pulmonology", "Dr Kavya Reddy", 18.4),
    e("ER-02", "Kamala Bai", 70, "F", "red", "Chest pain, ECG changes; cardiology has seen", "ccu", "Cardiology", "Dr Arjun Menon", 11.7),
    e("ER-03", "Deepak Joshi", 34, "M", "yellow", "Dengue fever with warning signs, falling platelets", "general", "General Medicine", "Dr Ananya Rao", 66.2),
    e("ER-04", "Imran Pasha", 45, "M", "yellow", "Cough with blood for 3 weeks, suspected pulmonary TB", "isolation", "Pulmonology", "Dr Kavya Reddy", 52.5, "Airborne precautions"),
    e("ER-05", "Savitri Naik", 59, "F", "yellow", "Diabetic ketoacidosis, stabilised in ER", "hdu", "General Medicine", "Dr Ananya Rao", 40.9),
    e("ER-06", "Latha Suresh", 28, "F", "green", "Acute gastroenteritis with dehydration", "general", "General Medicine", "Dr Ananya Rao", 94.6),
    e("ER-07", "Rohan Das", 7, "M", "green", "Febrile seizure, now alert; for observation", "paediatric", "Paediatrics", "Dr Kavya Reddy", 37.8),
  ];
}

export interface FlowOtCase {
  id: string;
  time: string;
  theatre: string;
  procedure: string;
  patientId?: string;
  patientName: string;
  age: number;
  sex: Sex;
  surgeon: string;
  team: string;
  /** The headline case for the demo (ICU bed for cardiac surgery). */
  cardiac?: boolean;
  postOp: {
    type: BedType;
    /** Patient returns to the ward bed they already have. */
    ownBed?: string;
    /** Bed held at the start of the demo. */
    heldBed?: string;
    note: string;
  };
}

export function buildOtList(): FlowOtCase[] {
  const V = "Dr Vikram Shetty";
  return [
    { id: "OT-P007", time: todayAt(9, 0), theatre: "OT 1", procedure: "Total knee replacement, right", patientId: "P007", patientName: "Venkatesh Murthy", age: 68, sex: "M", surgeon: V, team: "Orthopaedics", postOp: { type: "hdu", heldBed: "H3", note: "Overnight HDU: age 68, spinal anaesthesia" } },
    { id: "OT-P008", time: todayAt(11, 0), theatre: "OT 1", procedure: "Hemiarthroplasty, left hip", patientId: "P008", patientName: "Sunita Sharma", age: 55, sex: "F", surgeon: V, team: "Orthopaedics", postOp: { type: "hdu", note: "HDU for 24 h monitoring after surgery" } },
    { id: "OT-P009", time: todayAt(12, 30), theatre: "OT 3", procedure: "Microdiscectomy L4–L5", patientId: "P009", patientName: "Thomas Mathew", age: 60, sex: "M", surgeon: V, team: "Orthopaedics", postOp: { type: "general", ownBed: "3B-06", note: "Returns to own ward bed" } },
    { id: "OT-CABG", time: todayAt(14, 30), theatre: "OT 2", procedure: "CABG × 3 (coronary artery bypass)", patientName: "Harish Kamath", age: 61, sex: "M", surgeon: "Dr Rajeev Kulkarni", team: "Cardiothoracic Surgery", cardiac: true, postOp: { type: "icu", heldBed: "I9", note: "ICU bed held automatically for every cardiac surgery" } },
    { id: "OT-P010", time: todayAt(15, 0), theatre: "OT 3", procedure: "Open reduction and plating, left wrist", patientId: "P010", patientName: "Kavitha Rajan", age: 43, sex: "F", surgeon: V, team: "Orthopaedics", postOp: { type: "general", ownBed: "3B-08", note: "Returns to own ward bed" } },
    { id: "OT-P011", time: todayAt(16, 30), theatre: "OT 1", procedure: "Intramedullary nailing, right tibia", patientId: "P011", patientName: "Abdul Kareem", age: 49, sex: "M", surgeon: V, team: "Orthopaedics", postOp: { type: "general", ownBed: "3B-10", note: "Returns to own ward bed" } },
    { id: "OT-APP", time: todayAt(18, 0), theatre: "OT 4", procedure: "Laparoscopic appendicectomy (emergency add-on)", patientName: "Naveen Hegde", age: 24, sex: "M", surgeon: "Dr Sushma Pai", team: "General Surgery", postOp: { type: "general", note: "Admitted through ER; needs a general bed after surgery" } },
  ];
}

/** Holds in place when the demo starts: OT case id → bed id. */
export const SEED_HOLDS: Record<string, string> = { "OT-CABG": "I9", "OT-P007": "H3" };

/* ----------------------------------------------------------------------------------------- */
/* FLOW-04: forecast (illustrative)                                                           */
/* ----------------------------------------------------------------------------------------- */

export interface ForecastBlock {
  /** Hours from the start of the current 6-hour block. */
  offset: number;
  admissions: number;
  discharges: number;
}

// Per 6-hour block of the day (0–6, 6–12, 12–18, 18–24): share of a day's admissions / discharges.
const ADM_SHAPE = [0.12, 0.22, 0.26, 0.4];
const DIS_SHAPE = [0.02, 0.3, 0.5, 0.18];
const DAILY: Record<BedType, { adm: number; dis: number }> = {
  general: { adm: 27, dis: 21 },
  private: { adm: 7, dis: 7 },
  icu: { adm: 4, dis: 3 },
  ccu: { adm: 2, dis: 2 },
  hdu: { adm: 4, dis: 3 },
  isolation: { adm: 2, dis: 1 },
  paediatric: { adm: 5, dis: 5 },
  daycare: { adm: 16, dis: 16 },
};

/** Eight 6-hour blocks starting from the block that contains "now". */
export function buildForecast(now = new Date()): Record<BedType, ForecastBlock[]> {
  const rand = seeded(4848);
  const first = Math.floor(now.getHours() / 6);
  const out = {} as Record<BedType, ForecastBlock[]>;
  for (const t of BED_TYPES) {
    const d = DAILY[t.id];
    out[t.id] = Array.from({ length: 8 }, (_, i) => {
      const slot = (first + i) % 4;
      const day2 = first + i >= 4 ? 1.08 : 1;
      const wobble = () => 0.9 + rand() * 0.2;
      const dayCare = t.id === "daycare";
      const adm = dayCare ? [0, 0.62, 0.38, 0][slot] : ADM_SHAPE[slot];
      const dis = dayCare ? [0, 0.1, 0.55, 0.35][slot] : DIS_SHAPE[slot];
      return { offset: i * 6, admissions: Math.round(d.adm * adm * day2 * wobble()), discharges: Math.round(d.dis * dis * wobble()) };
    });
  }
  return out;
}

export interface FlowNudge {
  id: string;
  patientId: string;
  bed: string;
  bedType: BedType;
  waitingOn: "Paperwork" | "Pharmacy" | "Insurance";
  detail: string;
  fitSince: string;
  toCohort: Cohort;
  toLabel: string;
  taskText: string;
}

export function buildNudges(): FlowNudge[] {
  return [
    { id: "N1", patientId: "P002", bed: "3B-04", bedType: "general", waitingOn: "Paperwork", detail: "Discharge summary drafted, not yet signed", fitSince: minsAgo(50), toCohort: "doctor", toLabel: "Doctor", taskText: "Bed 3B-04: Ramesh Babu is fit for discharge. Please review and sign the discharge summary so the bed can be released." },
    { id: "N2", patientId: "P005", bed: "3B-09", bedType: "general", waitingOn: "Pharmacy", detail: "Discharge medicines not yet dispensed", fitSince: minsAgo(95), toCohort: "pharmacy", toLabel: "Pharmacy", taskText: "Bed 3B-09: Anjali Hegde is fit for discharge and waiting only for discharge medicines. Please prepare them." },
    { id: "N3", patientId: "P017", bed: "4A-08", bedType: "general", waitingOn: "Insurance", detail: "Final approval pending with the payer", fitSince: minsAgo(140), toCohort: "insurance", toLabel: "Insurance desk", taskText: "Bed 4A-08: Rekha Nambiar is fit for discharge. Final approval from the payer is the only thing pending." },
    { id: "N4", patientId: "P012", bed: "3B-11", bedType: "general", waitingOn: "Paperwork", detail: "Final bill and transport not arranged", fitSince: minsAgo(75), toCohort: "caseworker", toLabel: "Case worker", taskText: "Bed 3B-11: Shanthamma is fit for discharge. Please close the final bill and confirm transport with the family." },
  ];
}

/* ----------------------------------------------------------------------------------------- */
/* FLOW-05: scoring, league, drills                                                           */
/* ----------------------------------------------------------------------------------------- */

export const FLOW_POINTS = {
  rightBed: 20,
  held: 15,
  underTarget: 10,
  turnaround: 10,
  paperwork: 10,
} as const;

export const FLOW_POINT_RULES: { id: keyof typeof FLOW_POINTS; title: string; detail: string; who: string; icon: string }[] = [
  { id: "rightBed", title: "Right bed first time", detail: "The patient does not need a transfer within 24 hours of being placed.", who: "Bed manager, ward in-charges", icon: "BedDouble" },
  { id: "held", title: "Post-op bed held for its OT case", detail: "Every case on today's OT list that needs a post-op bed has one held before the patient leaves theatre.", who: "Bed manager, OT coordinator", icon: "Lock" },
  { id: "underTarget", title: "ER bed wait under target", detail: "Measured for the whole team against the target for each triage category. Triage order is never changed to earn it.", who: "ER team, bed manager", icon: "Timer" },
  { id: "turnaround", title: "Bed turnaround within target", detail: "Housekeeping returns the bed within the target time with the cleaning checklist complete.", who: "Housekeeping", icon: "Sparkles" },
  { id: "paperwork", title: "Discharge paperwork ready before noon", detail: "Counted only after the doctor has decided the patient can go home.", who: "Case workers, ward in-charges", icon: "FileCheck" },
];

export const FLOW_SAFETY_RULES: { title: string; detail: string }[] = [
  { title: "Clinical priority always comes first", detail: "ER triage order cannot be changed by the game. A lower-priority patient cannot be placed ahead of a higher-priority patient who needs the same type of bed." },
  { title: "No points for discharging earlier", detail: "Points are given only for having the paperwork ready after the doctor's decision. The decision to discharge is never scored." },
];

/** Seed numbers behind the live Flow score strip (illustrative). */
export const FLOW_BASELINE = {
  pointsToday: 185,
  placementsToday: 29,
  rightFirstTime: 26,
  medianErWaitMins: 41,
  erWaitTargetMins: 60,
  turnaroundMins: 38,
  turnaroundTargetMins: 45,
};

export interface LeagueRow {
  name: string;
  detail: string;
  score: number;
  metric: string;
  trend: "up" | "down" | "flat";
}

export const WARD_LEAGUE: LeagueRow[] = [
  { name: "Ward 3B", detail: "General · Medicine, Orthopaedics", score: 91, metric: "94% right bed first time", trend: "up" },
  { name: "ICU", detail: "Critical care", score: 88, metric: "All post-op beds held this week", trend: "flat" },
  { name: "Ward 4A", detail: "General · Nephrology, Gastro, Surgery", score: 84, metric: "Paperwork ready before noon: 81%", trend: "up" },
  { name: "Private wing", detail: "Private rooms", score: 79, metric: "88% right bed first time", trend: "down" },
  { name: "Ward 3A", detail: "General · Women's medicine", score: 76, metric: "Paperwork ready before noon: 64%", trend: "flat" },
  { name: "Ward 4B", detail: "General · Men's surgical", score: 71, metric: "2 transfers within 24 h", trend: "down" },
];

export const HOUSEKEEPING_LEAGUE: LeagueRow[] = [
  { name: "Team Sharavati", detail: "Floor 3", score: 93, metric: "34 min turnaround · checklist 100%", trend: "up" },
  { name: "Team Hemavati", detail: "Critical care floor", score: 90, metric: "41 min turnaround · checklist 100%", trend: "flat" },
  { name: "Team Tunga", detail: "Floor 4", score: 82, metric: "44 min turnaround · checklist 96%", trend: "up" },
  { name: "Team Kaveri", detail: "Private and isolation", score: 77, metric: "52 min turnaround · checklist 98%", trend: "down" },
  { name: "Team Kabini", detail: "Paediatric and day care", score: 74, metric: "49 min turnaround · checklist 93%", trend: "flat" },
];

export const WEEKLY_FLOW_SCORE = { score: 82, lastWeek: 78, history: [64, 67, 66, 71, 74, 73, 78, 82] };

export interface DrillScenario {
  id: string;
  name: string;
  blurb: string;
  /** Length of the drill in seconds at 1× speed. One drill second stands for one minute of the evening. */
  durationSec: number;
  arrivals: number;
  /** Clock time the simulated evening starts at (24 h). */
  startHour: number;
  difficulty: "Standard" | "Hard";
  seed: number;
  /** Relative weights. */
  triageMix: Record<Triage, number>;
  needsMix: Partial<Record<BedType, number>>;
  /** Share of arrivals that land in one burst (mass casualty). */
  burst: number;
  /** Ready beds kept per unit at the start of the drill. */
  readyPerUnit: number;
}

export const DRILL_SCENARIOS: DrillScenario[] = [
  {
    id: "surge",
    name: "Friday evening surge",
    blurb: "Discharges and admissions collide between 6 pm and 11 pm. 15 patients arrive in the ER while beds free up slowly.",
    durationSec: 300,
    arrivals: 15,
    startHour: 18,
    difficulty: "Standard",
    seed: 1805,
    triageMix: { red: 3, yellow: 6, green: 6 },
    needsMix: { general: 8, icu: 2, hdu: 2, ccu: 1, isolation: 1, paediatric: 1 },
    burst: 0,
    readyPerUnit: 1,
  },
  {
    id: "mass",
    name: "Mass casualty",
    blurb: "A bus accident on the highway. 20 patients arrive, most of them within the first hour, many needing critical care.",
    durationSec: 300,
    arrivals: 20,
    startHour: 21,
    difficulty: "Hard",
    seed: 9119,
    triageMix: { red: 7, yellow: 8, green: 5 },
    needsMix: { general: 8, icu: 5, hdu: 4, paediatric: 2, ccu: 1 },
    burst: 0.6,
    readyPerUnit: 1,
  },
];

export const DRILL_NAMES: { name: string; sex: Sex }[] = [
  { name: "Ravi Shankar", sex: "M" }, { name: "Padma Rao", sex: "F" }, { name: "Yusuf Khan", sex: "M" }, { name: "Geeta Bhat", sex: "F" },
  { name: "Manoj Kumar", sex: "M" }, { name: "Nirmala Devi", sex: "F" }, { name: "Stephen Lobo", sex: "M" }, { name: "Rukmini Amma", sex: "F" },
  { name: "Harsha Gowda", sex: "M" }, { name: "Zainab Fathima", sex: "F" }, { name: "Prakash Shenoy", sex: "M" }, { name: "Sarojini Nayak", sex: "F" },
  { name: "Dinesh Acharya", sex: "M" }, { name: "Mallika Rao", sex: "F" }, { name: "Basavaraj Patil", sex: "M" }, { name: "Jyothi Prasad", sex: "F" },
  { name: "Anwar Sait", sex: "M" }, { name: "Vasantha Kumari", sex: "F" }, { name: "Girish Kamath", sex: "M" }, { name: "Leela Fernandes", sex: "F" },
  { name: "Mahesh Bhandary", sex: "M" }, { name: "Sharada Hegde", sex: "F" },
];

export const DRILL_COMPLAINTS: Record<BedType, string[]> = {
  general: ["Fever with dehydration", "Cellulitis of the leg", "Acute pancreatitis, stable", "Fracture forearm, splinted", "Urinary infection with fever", "Scalp laceration, sutured; for observation"],
  icu: ["Polytrauma, intubated", "Septic shock on vasopressors", "Head injury, low GCS"],
  hdu: ["Blunt chest injury, on oxygen", "Upper GI bleed, stabilised", "Post-seizure, drowsy"],
  ccu: ["Acute coronary syndrome", "Unstable arrhythmia"],
  isolation: ["Suspected measles with pneumonia", "Suspected pulmonary TB"],
  paediatric: ["Child with bronchiolitis", "Child with fracture, splinted"],
  private: ["Renal colic"],
  daycare: ["Minor procedure"],
};
