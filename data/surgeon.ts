// Seed data for the surgeon workspace: WHO checklist (SUR-02), dictation scripts (SUR-03),
// implant and consumables log (SUR-04), post-op pathways (POST-01) and home follow-up (POST-02).
// All people, serial numbers, batch numbers and prices are invented.

import { hoursAgo, minsAgo } from "@/lib/format";
import type { OTCase } from "@/data/ot";
import type { Patient } from "@/lib/types";

/* ------------------------------------------------------------------------------------------ */
/* SUR-02: WHO surgical safety checklist                                                       */
/* ------------------------------------------------------------------------------------------ */

export interface WhoItem {
  id: string;
  text: string;
  /** Value pre-filled from the patient record, if there is one. */
  value?: string;
}
export interface WhoStep {
  id: "signin" | "timeout" | "signout";
  title: string;
  when: string;
  led: string;
  items: WhoItem[];
}

/** Build the three steps for a case, pre-filled from the case and the patient record. */
export function whoChecklist(c: OTCase, p: Patient): WhoStep[] {
  const allergy = p.allergies.length ? `Yes: ${p.allergies.join(", ")}` : "No known allergies";
  const implant = c.checks.implant;
  const bigBlood = /knee|hip|tibia/i.test(c.procedure);
  return [
    {
      id: "signin",
      title: "Sign in",
      when: "Before induction of anaesthesia",
      led: "Anaesthetist and nurse, with the patient",
      items: [
        { id: "identity", text: "Patient has confirmed identity, procedure and consent", value: `${p.name}, ${p.uhid} · ${c.checks.consent.note ?? "Consent on file"}` },
        { id: "site", text: "Site is marked", value: c.checks.site.note },
        { id: "machine", text: "Anaesthesia machine and medication check complete", value: `${c.anaesthesia} · ${c.anaesthetist}` },
        { id: "oximeter", text: "Pulse oximeter is on the patient and working" },
        { id: "allergy", text: "Known allergy?", value: allergy },
        { id: "blood", text: "Risk of blood loss above 500 mL?", value: bigBlood ? "Yes: two IV lines in place, blood cross-matched" : "No" },
      ],
    },
    {
      id: "timeout",
      title: "Time out",
      when: "Before skin incision",
      led: "Surgeon, anaesthetist and nurse together",
      items: [
        { id: "team", text: "All team members have introduced themselves by name and role", value: `${c.surgeon} · ${c.anaesthetist} · Sister Reena D'Souza (scrub)` },
        { id: "confirm", text: "Patient, procedure and incision site confirmed aloud", value: `${p.name} · ${c.procedure}` },
        { id: "antibiotic", text: "Antibiotic prophylaxis given in the last 60 minutes", value: "Cefuroxime 1.5 g IV at induction" },
        { id: "events", text: "Anticipated critical events discussed (surgeon, anaesthetist, nursing)", value: `Planned duration ${c.durationMins} min` },
        { id: "imaging", text: "Essential imaging is displayed", value: "X-rays on the OT screen" },
        { id: "implant", text: "Implants and instruments: available and sterility confirmed", value: implant.ok ? implant.note : `Gap: ${implant.note}` },
      ],
    },
    {
      id: "signout",
      title: "Sign out",
      when: "Before the patient leaves the theatre",
      led: "Nurse, with surgeon and anaesthetist",
      items: [
        { id: "procedure", text: "Name of the procedure recorded", value: c.procedure },
        { id: "counts", text: "Instrument, sponge and needle counts are correct" },
        { id: "specimen", text: "Specimen labelled (read the label aloud, with the patient name)", value: /discectomy/i.test(c.procedure) ? "Disc fragment for histopathology" : "No specimen" },
        { id: "equipment", text: "Any equipment problems to be addressed?", value: "None reported" },
        { id: "recovery", text: "Key concerns for recovery and management reviewed", value: "Post-op orders drafted from the procedure" },
      ],
    },
  ];
}

/* ------------------------------------------------------------------------------------------ */
/* SUR-03: scripted dictation, one per case (the op note drafts are in data/drafts/surgeon.ts)  */
/* ------------------------------------------------------------------------------------------ */

const say = (...texts: string[]) => texts.map((text) => ({ speaker: "Surgeon", text }));

export const dictations: Record<string, { speaker: string; text: string }[]> = {
  OT1: say(
    "Operation note for Venkatesh Murthy. Procedure: total knee replacement, right knee, under spinal anaesthesia with an adductor canal block.",
    "Tourniquet at 300 for 62 minutes. Midline incision, medial parapatellar approach.",
    "Findings: grade 4 osteoarthritis, worst in the medial compartment, with osteophytes. Ten degrees of fixed flexion, corrected after releases.",
    "Implants: cemented femoral component size D, batch FC-24K118. Tibial baseplate size 4, batch TB-24K092. Polyethylene insert 10 millimetre. Patellar button 32 millimetre, batch PB-24M207.",
    "Two packs of bone cement. Patella tracking central. Stable through the full range, zero to 120 degrees.",
    "Blood loss about 250 mL. One suction drain. Closure in layers.",
    "Post-op: walk with a walker tomorrow, drain out on day 2, enoxaparin 40 from tonight, two more doses of cefuroxime, check X-ray today.",
  ),
  OT2: say(
    "Operation note for Sunita Sharma. Bipolar hemiarthroplasty, left hip, under spinal anaesthesia. Latex-free set used.",
    "Posterior approach. Findings: displaced fracture neck of femur, Garden type 4. Acetabular cartilage healthy.",
    "Implants: cemented femoral stem size 2, batch FS-25A044. Bipolar head 45 millimetre, batch BH-24L310. One pack of bone cement.",
    "Hip stable in flexion and internal rotation. Blood loss about 300 mL. Short external rotators repaired.",
    "Post-op: sit out of bed tomorrow, full weight bearing with a walker, enoxaparin to continue, hip precautions explained.",
  ),
  OT3: say(
    "Operation note for Thomas Mathew. Microdiscectomy L4–L5, left side, under general anaesthesia. Level confirmed on the C-arm.",
    "Findings: large sequestrated disc fragment pressing on the left L5 root. Root free and pulsating at the end.",
    "No implants. Absorbable haemostat used. No dural tear.",
    "Blood loss about 50 mL. Closure in layers, no drain.",
    "Post-op: walk this evening, no bending or lifting for 6 weeks, likely discharge tomorrow.",
  ),
  OT4: say(
    "Operation note for Kavitha Rajan. Open reduction and internal fixation, left distal radius, under a brachial plexus block.",
    "Volar approach through the flexor carpi radialis sheath. Findings: intra-articular fracture with dorsal tilt, reduced under the C-arm.",
    "Implants: 2.4 millimetre volar locking plate, left, batch VP-25B071, with seven locking screws, batch LS-25A209.",
    "Blood loss minimal. Tourniquet 48 minutes. Wrist stable through the full range.",
    "Post-op: arm elevated, finger movement from today, below-elbow slab for 2 weeks, review with X-ray at 2 weeks.",
  ),
  OT5: say(
    "Operation note for Abdul Kareem. Closed reduction and intramedullary nailing, right tibia, under spinal anaesthesia.",
    "Findings: closed transverse fracture of the mid-shaft. Reduced closed, no need to open the fracture site.",
    "Implants: tibial nail 9 by 330 millimetre, batch TN-24M152. Two proximal and two distal locking bolts, batch LB-25A018.",
    "Blood loss about 100 mL. Compartments soft at the end.",
    "Post-op: watch for compartment syndrome for 24 hours, toe-touch walking with a walker tomorrow, enoxaparin to continue.",
  ),
};

/* ------------------------------------------------------------------------------------------ */
/* SUR-04: implant and consumables log                                                         */
/* ------------------------------------------------------------------------------------------ */

export interface ImplantItem {
  id: string;
  kind: "implant" | "consumable";
  name: string;
  detail?: string;
  /** Unit serial on the sticker: this is what is scanned to the patient. */
  serial: string;
  batch: string;
  /** Where the unit sits in stores (the stock batch it is drawn from). */
  stockRef: string;
  expiry: string;
  price: number;
  /** False when the unit is not on the shelf (cannot be scanned). */
  inStock?: boolean;
}

export interface ImplantPlan {
  caseId: string;
  packageCode: string;
  packageName: string;
  /** How the payer treats implants for this case, in words. */
  coverNote: string;
  /** Implant price cap for the package, when the policy sets one. */
  cap?: number;
  /** Policy section the cap comes from: [docId, heading prefix]. */
  capSource?: [string, string];
  /** Cover cannot be confirmed yet (e.g. pre-auth pending). */
  coverPending?: string;
  items: ImplantItem[];
  /** A requested item that the package does not fully cover (SUR-04 alert). */
  uncovered?: {
    id: string;
    name: string;
    price: number;
    /** The item it would replace. */
    replacesId: string;
    reason: string;
  };
}

const VAULT = "Implant vault";

export const implantPlans: ImplantPlan[] = [
  {
    caseId: "OT1",
    packageCode: "ORB-ORTH-014",
    packageName: "Total knee replacement, unilateral",
    coverNote: "Implant payable at invoice price or the cap, whichever is lower",
    cap: 110000,
    capSource: ["pol-orbit", "7.1"],
    items: [
      { id: "fem", kind: "implant", name: "Femoral component, cemented", detail: "Size D, right · cobalt-chrome", serial: "JNT-TKR-2291-07", batch: "FC-24K118", stockRef: `${VAULT} · Shelf B2 · vendor consignment`, expiry: "Nov-2029", price: 46000 },
      { id: "tib", kind: "implant", name: "Tibial baseplate, cemented", detail: "Size 4", serial: "JNT-TKR-2291-08", batch: "TB-24K092", stockRef: `${VAULT} · Shelf B2 · vendor consignment`, expiry: "Nov-2029", price: 32000 },
      { id: "ins", kind: "implant", name: "Polyethylene insert", detail: "10 mm, size 4", serial: "JNT-TKR-2291-09", batch: "PI-25A031", stockRef: `${VAULT} · Shelf B3 · vendor consignment`, expiry: "Jan-2030", price: 14000 },
      { id: "pat", kind: "implant", name: "Patellar button", detail: "32 mm", serial: "JNT-TKR-2291-10", batch: "PB-24M207", stockRef: `${VAULT} · Shelf B3 · vendor consignment`, expiry: "Dec-2029", price: 9000 },
      { id: "cem", kind: "consumable", name: "Bone cement with antibiotic", detail: "40 g × 2", serial: "CEM-40G-7718", batch: "BC-25B114", stockRef: "OT store · Rack 4 · hospital stock", expiry: "Aug-2027", price: 7200 },
      { id: "lav", kind: "consumable", name: "Pulse lavage set", detail: "Single use", serial: "LAV-SU-3302", batch: "PL-25A066", stockRef: "OT store · Rack 2 · hospital stock", expiry: "Mar-2028", price: 3800 },
    ],
    uncovered: {
      id: "fem-ceramic",
      name: "Ceramic-coated femoral component, size D",
      price: 64500,
      replacesId: "fem",
      reason: "Requested on the implant preference card for this case.",
    },
  },
  {
    caseId: "OT2",
    packageCode: "MGI-ORTH-022",
    packageName: "Hemiarthroplasty, hip",
    coverNote: "Implants billed at invoice price with the sticker and invoice attached",
    coverPending: "Pre-auth is still pending with Meridian General Insurance, so cover is not confirmed yet.",
    items: [
      { id: "stem", kind: "implant", name: "Femoral stem, cemented", detail: "Size 2", serial: "JNT-HEM-1184-03", batch: "FS-25A044", stockRef: `${VAULT} · Shelf C1 · vendor consignment`, expiry: "Jan-2030", price: 38000 },
      { id: "head", kind: "implant", name: "Bipolar head", detail: "45 mm", serial: "JNT-HEM-1184-04", batch: "BH-24L310", stockRef: `${VAULT} · Shelf C1 · vendor consignment`, expiry: "Oct-2029", price: 27500 },
      { id: "cem", kind: "consumable", name: "Bone cement with antibiotic", detail: "40 g × 1", serial: "CEM-40G-7719", batch: "BC-25B114", stockRef: "OT store · Rack 4 · hospital stock", expiry: "Aug-2027", price: 3600 },
    ],
  },
  {
    caseId: "OT3",
    packageCode: "CP-SPN-008",
    packageName: "Lumbar microdiscectomy, single level",
    coverNote: "No implant in this package; consumables are inside the package rate",
    items: [
      { id: "hae", kind: "consumable", name: "Absorbable haemostat", detail: "5 × 7 cm", serial: "HAE-57-9021", batch: "AH-25A190", stockRef: "OT store · Rack 1 · hospital stock", expiry: "Jun-2028", price: 2400 },
      { id: "wax", kind: "consumable", name: "Bone wax", detail: "2.5 g", serial: "WAX-25-4410", batch: "BW-24K057", stockRef: "OT store · Rack 1 · hospital stock", expiry: "Sep-2028", price: 450 },
    ],
  },
  {
    caseId: "OT4",
    packageCode: "ORB-ORTH-031",
    packageName: "Open reduction and plating, forearm",
    coverNote: "Implant payable at invoice price with the sticker and invoice attached",
    items: [
      { id: "plate", kind: "implant", name: "Volar locking plate, 2.4 mm", detail: "Left, 4-hole", serial: "TRM-VLP-0652-L", batch: "VP-25B071", stockRef: `${VAULT} · Shelf A4 · awaiting stock`, expiry: "Feb-2030", price: 18500, inStock: false },
      { id: "screws", kind: "implant", name: "Locking screws, 2.4 mm", detail: "× 7", serial: "TRM-LS24-3317", batch: "LS-25A209", stockRef: `${VAULT} · Shelf A4 · hospital stock`, expiry: "Jan-2030", price: 9800 },
    ],
  },
  {
    caseId: "OT5",
    packageCode: "Self-pay",
    packageName: "Signed estimate: tibia nailing",
    coverNote: "Self-pay: implants are listed in the estimate signed by the family",
    items: [
      { id: "nail", kind: "implant", name: "Tibial interlocking nail", detail: "9 × 330 mm", serial: "TRM-TN-0931-R", batch: "TN-24M152", stockRef: `${VAULT} · Shelf A1 · hospital stock`, expiry: "Dec-2029", price: 21000 },
      { id: "bolts", kind: "implant", name: "Locking bolts", detail: "× 4", serial: "TRM-LB-2208", batch: "LB-25A018", stockRef: `${VAULT} · Shelf A1 · hospital stock`, expiry: "Jan-2030", price: 4800 },
    ],
  },
];

/* ------------------------------------------------------------------------------------------ */
/* POST-01: pathway tracker                                                                    */
/* ------------------------------------------------------------------------------------------ */

export interface Milestone {
  id: string;
  /** Post-op day the milestone is due (0 = day of surgery). */
  day: number;
  label: string;
}

export const pathways: Record<string, { name: string; days: number; milestones: Milestone[] }> = {
  tkr: {
    name: "Total knee replacement",
    days: 4,
    milestones: [
      { id: "pain", day: 0, label: "Pain controlled, ankle pumps" },
      { id: "walk", day: 1, label: "Walking with walker" },
      { id: "drain", day: 2, label: "Drain out" },
      { id: "stairs", day: 3, label: "Stairs with support" },
      { id: "home", day: 4, label: "Discharge teaching done" },
    ],
  },
  hip: {
    name: "Hip hemiarthroplasty",
    days: 5,
    milestones: [
      { id: "pain", day: 0, label: "Pain controlled" },
      { id: "sit", day: 1, label: "Sitting out of bed" },
      { id: "walk", day: 2, label: "Walking with walker" },
      { id: "drain", day: 3, label: "Drain out, dressing check" },
      { id: "stairs", day: 4, label: "Stairs with support" },
      { id: "home", day: 5, label: "Discharge teaching done" },
    ],
  },
  nail: {
    name: "Tibia nailing",
    days: 3,
    milestones: [
      { id: "pain", day: 0, label: "Pain controlled, limb checks" },
      { id: "walk", day: 1, label: "Toe-touch walking" },
      { id: "dressing", day: 2, label: "Dressing check" },
      { id: "home", day: 3, label: "Discharge teaching done" },
    ],
  },
  disc: {
    name: "Microdiscectomy",
    days: 2,
    milestones: [
      { id: "walk", day: 0, label: "Walking the same evening" },
      { id: "unaided", day: 1, label: "Walking unaided" },
      { id: "home", day: 2, label: "Discharge teaching done" },
    ],
  },
};

export interface RecoveryPatient {
  id: string;
  name: string;
  age: number;
  sex: "M" | "F";
  bed: string;
  procedure: string;
  pathway: keyof typeof pathways;
  /** Today's post-op day. */
  pod: number;
  /** Milestone ids already met. */
  done: string[];
  /** Why a milestone was missed (keyed by milestone id). */
  missedWhy?: Record<string, string>;
  /** Team the "behind pathway" task goes to. */
  nudge?: { toCohort: "nurse" | "doctor"; label: string; text: string };
  /** One of the 40 shared patients, if so. */
  patientId?: string;
}

// Post-op inpatients from the last few days (Ward 4B). These are extra people: the 40 shared
// patients have only today's OT list in orthopaedics.
export const recoveryPatients: RecoveryPatient[] = [
  {
    id: "R1", name: "Basavaraj Hiremath", age: 71, sex: "M", bed: "4B-03", procedure: "Total knee replacement, right", pathway: "tkr", pod: 3, done: ["pain", "walk"],
    missedWhy: { drain: "Drain output still 180 mL in the last 24 h; drain kept in" },
    nudge: { toCohort: "nurse", label: "Ward nurses", text: "Post-op day 3, Basavaraj Hiremath (4B-03): drain not out on day 2, output 180 mL in 24 h. Please recheck the output at the next round and inform the surgeon." },
  },
  { id: "R2", name: "Padma Srinivasan", age: 66, sex: "F", bed: "4B-05", procedure: "Total knee replacement, left", pathway: "tkr", pod: 2, done: ["pain", "walk", "drain"] },
  {
    id: "R3", name: "Girija Acharya", age: 74, sex: "F", bed: "4B-08", procedure: "Bipolar hemiarthroplasty, right hip", pathway: "hip", pod: 3, done: ["pain", "sit"],
    missedWhy: { walk: "Did not walk on day 2: pain score 7 at physiotherapy, session stopped" },
    nudge: { toCohort: "doctor", label: "Doctors", text: "Post-op day 3, Girija Acharya (4B-08): walking milestone missed on day 2, pain score 7 at physiotherapy. Please review pain relief before today's session." },
  },
  { id: "R4", name: "Imran Sheikh", age: 38, sex: "M", bed: "4B-10", procedure: "Intramedullary nailing, left tibia", pathway: "nail", pod: 2, done: ["pain", "walk"] },
  { id: "R5", name: "Saroja Bhat", age: 69, sex: "F", bed: "4B-11", procedure: "Total knee replacement, right", pathway: "tkr", pod: 1, done: ["pain", "walk"] },
  { id: "R6", name: "Naveen Poojary", age: 45, sex: "M", bed: "4B-14", procedure: "Microdiscectomy, L5–S1", pathway: "disc", pod: 1, done: ["walk", "unaided"] },
];

/* ------------------------------------------------------------------------------------------ */
/* POST-02: home follow-up (WhatsApp check-ins)                                                */
/* ------------------------------------------------------------------------------------------ */

export interface HomeCheckin {
  id: string;
  name: string;
  age: number;
  sex: "M" | "F";
  procedure: string;
  /** Days since surgery. */
  day: number;
  /** Last check-in (ISO), or null if none was received. */
  lastCheckin: string;
  /** Hours since a check-in was expected, when one was missed. */
  missedCheckins: number;
  /** Pain score 0–10 for the last days, oldest first. */
  pain: number[];
  woundPhoto: { received: boolean; review: "pending" | "reviewed" | "none"; reviewer?: string; note?: string };
  exercise: { done: number; total: number };
  /** What the patient typed, if anything. */
  message?: string;
  /** Symptoms the patient ticked in the check-in. */
  symptoms: string[];
  /** Opt-in recovery streak (days with exercises and check-in done). */
  streak?: number;
  /** Name of the shared patient, when this is one of the 40. */
  sharedName?: string;
}

export const homeCheckins: HomeCheckin[] = [
  {
    id: "H1", name: "Zubeda Khanum", age: 63, sex: "F", procedure: "Total knee replacement, left", day: 6, lastCheckin: minsAgo(38), missedCheckins: 0, pain: [5, 4, 4, 6, 8],
    woundPhoto: { received: true, review: "pending" }, exercise: { done: 1, total: 3 }, message: "Fever since last night. Dressing is wet at one corner.", symptoms: ["Fever", "Wound discharge"],
  },
  {
    id: "H2", name: "Sharadamma", age: 72, sex: "F", procedure: "Bipolar hemiarthroplasty, left hip", day: 14, lastCheckin: hoursAgo(52), missedCheckins: 2, pain: [4, 4, 3],
    woundPhoto: { received: false, review: "none" }, exercise: { done: 0, total: 3 }, symptoms: [],
  },
  {
    id: "H3", name: "Prakash Naik", age: 41, sex: "M", procedure: "Intramedullary nailing, right tibia", day: 12, lastCheckin: hoursAgo(3), missedCheckins: 0, pain: [4, 5, 5, 5, 5],
    woundPhoto: { received: true, review: "reviewed", reviewer: "Sister Reena D'Souza", note: "No concern noted" }, exercise: { done: 1, total: 3 }, message: "Exercises are painful, did only one set.", symptoms: [],
  },
  {
    id: "H4", name: "Mallika Shenoy", sharedName: "Mallika Shenoy", age: 66, sex: "F", procedure: "Total knee replacement, left", day: 41, lastCheckin: hoursAgo(2), missedCheckins: 0, pain: [3, 3, 2, 2, 2],
    woundPhoto: { received: false, review: "none" }, exercise: { done: 3, total: 3 }, message: "Climbed the stairs at home today.", symptoms: [], streak: 12,
  },
  {
    id: "H5", name: "Raghavendra Kini", age: 58, sex: "M", procedure: "Total knee replacement, right", day: 9, lastCheckin: hoursAgo(4), missedCheckins: 0, pain: [5, 4, 4, 3, 3],
    woundPhoto: { received: true, review: "reviewed", reviewer: "Sister Reena D'Souza", note: "No concern noted" }, exercise: { done: 3, total: 3 }, symptoms: [], streak: 7,
  },
  {
    id: "H6", name: "Dinesh Poojary", age: 47, sex: "M", procedure: "Microdiscectomy, L4–L5", day: 5, lastCheckin: hoursAgo(5), missedCheckins: 0, pain: [4, 3, 2, 2, 2],
    woundPhoto: { received: true, review: "reviewed", reviewer: "Sister Reena D'Souza", note: "No concern noted" }, exercise: { done: 2, total: 2 }, symptoms: [], streak: 4,
  },
];
