import type { Cohort, Persona, Specialty } from "@/lib/types";

// The personas you can play, as the game engine knows them (team, starting XP, streak). All fictional.
// Their day, chapters and Ask Vaidya questions are in data/sim.ts and data/sim-more.ts.

export const personas: Persona[] = [
  {
    id: "ananya",
    name: "Dr Ananya Rao",
    cohort: "doctor",
    specialty: "general",
    role: "Consultant, General Medicine",
    department: "General Medicine",
    team: "General Medicine",
    level: 2,
    xp: 560,
    streak: 6,
    badges: ["first-draft", "protocol-pro"],
    blurb: "Ambient scribe, pre-visit briefs and discharge summaries that draft themselves.",
    tier: "core",
    seedCounters: { approve: 23, cited: 11, flag: 1 },
  },
  {
    id: "vikram",
    name: "Dr Vikram Shetty",
    cohort: "surgeon",
    role: "Orthopaedic Surgeon",
    department: "Orthopaedics",
    team: "Orthopaedics",
    level: 3,
    xp: 1420,
    streak: 9,
    badges: ["first-draft", "streak-7", "eagle-eye"],
    blurb: "OT readiness board, WHO checklist, dictated op notes and implant traceability.",
    tier: "core",
    seedCounters: { approve: 41, flag: 3, cited: 4 },
  },
  {
    id: "mary",
    name: "Sister Mary Thomas",
    cohort: "nurse",
    role: "Staff Nurse, Ward 3B · 12 patients",
    department: "Nursing, Ward 3B",
    team: "Nursing Ward 3B",
    level: 3,
    xp: 980,
    streak: 12,
    badges: ["first-draft", "streak-7", "handover-hero"],
    blurb: "Voice charting at the bedside, SBAR handovers and a safer medicine round.",
    tier: "core",
    seedCounters: { approve: 34, handoverDays: 12, flag: 1 },
  },
  {
    id: "suresh",
    name: "Suresh Kumar",
    cohort: "insurance",
    role: "TPA Desk Executive",
    department: "TPA Desk",
    team: "TPA Desk",
    level: 3,
    xp: 1180,
    streak: 8,
    badges: ["first-draft", "streak-7"],
    blurb: "Pre-auths checked against insurer rules before sending. Fewer queries, fewer deductions.",
    tier: "core",
    // 4 first-pass approvals: the 5th (in the demo script) unlocks Clean Claim.
    seedCounters: { approve: 38, firstPass: 4, flag: 2, cited: 6 },
  },
  {
    id: "farhan",
    name: "Farhan Ali",
    cohort: "pharmacy",
    role: "Chief Pharmacist",
    department: "Pharmacy",
    team: "Pharmacy",
    level: 4,
    xp: 2900,
    streak: 11,
    badges: ["first-draft", "streak-7", "eagle-eye", "protocol-pro"],
    blurb: "Prescription checks, stock and expiry alerts, imports desk and recall tracing.",
    tier: "core",
    seedCounters: { approve: 96, flag: 7, cited: 14, rxResolved: 8 },
  },
  { id: "arjun", name: "Dr Arjun Menon", cohort: "doctor", specialty: "cardiology", role: "Interventional Cardiologist", department: "Cardiology", team: "Cardiology", level: 3, xp: 1340, streak: 5, badges: ["first-draft"], blurb: "Cath lab briefs, pre-authorisations and post-stent checklists.", tier: "core", seedCounters: { approve: 22, cited: 3 } },
  { id: "meenal", name: "Dr Meenal Kulkarni", cohort: "doctor", role: "Emergency Physician", department: "Emergency Medicine", team: "Emergency", level: 2, xp: 480, streak: 4, badges: ["first-draft"], blurb: "Triage summaries, handovers and referrals in the emergency room.", tier: "core", seedCounters: { approve: 18, cited: 4 } },
  { id: "sameer", name: "Dr Sameer Qureshi", cohort: "icu", role: "Consultant Intensivist", department: "Critical Care (ICU)", team: "Critical Care", level: 3, xp: 1120, streak: 8, badges: ["first-draft", "streak-7"], blurb: "Round summaries, deterioration flags and family updates in the ICU.", tier: "core", seedCounters: { approve: 26, cited: 5, flag: 2 } },
  { id: "kavita", name: "Dr Kavita Deshpande", cohort: "diagnostics", role: "Consultant Pathologist", department: "Pathology and Laboratory", team: "Diagnostics", level: 2, xp: 540, streak: 5, badges: ["first-draft"], blurb: "Drafted lab and biopsy reports, critical values and outside reports.", tier: "core", seedCounters: { approve: 20, cited: 6, flag: 1 } },
  { id: "rohit", name: "Dr Rohit Bhandari", cohort: "diagnostics", role: "Consultant Radiologist", department: "Radiology and Imaging", team: "Diagnostics", level: 2, xp: 430, streak: 3, badges: ["first-draft"], blurb: "Drafted imaging reports, contrast safety and urgent findings.", tier: "core", seedCounters: { approve: 15, cited: 3 } },
];

export const personaById = (id: string | null | undefined) => personas.find((p) => p.id === id);

export const cohortLabels: Record<Cohort, string> = {
  doctor: "Doctors",
  surgeon: "Surgeons",
  nurse: "Nurses",
  frontdesk: "Front desk",
  caseworker: "Case workers",
  insurance: "Insurance desk",
  pharmacy: "Pharmacy store",
  leadership: "Leadership",
  icu: "ICU / CCU",
  diagnostics: "Diagnostics",
  dietician: "Dietician",
  support: "Support & attenders",
  operations: "Operations command centre",
  stores: "Stores & supply chain",
};

export const specialtyLabels: Record<Specialty, string> = {
  general: "General Medicine",
  cardiology: "Cardiology",
  pulmonology: "Pulmonology",
  nephrology: "Nephrology",
  gastroenterology: "Gastroenterology",
  ent: "ENT",
  neurology: "Neurology",
  orthopaedics: "Orthopaedics",
};

export const HOSPITAL = {
  name: "Sunrise Multispeciality Hospital",
  short: "Sunrise Hospital",
  city: "Bengaluru",
  beds: 200,
};

export const MODEL_LABEL = "vaidya-demo-0.1";
