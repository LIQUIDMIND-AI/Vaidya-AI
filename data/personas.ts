import type { Cohort, Persona, Specialty } from "@/lib/types";

// Demo personas (FRD: Data model and mock data). All fictional.
// Start XP sits just below a level threshold for most personas, so a level-up happens early in the demo.

export const personas: Persona[] = [
  // ---- 8 core cohorts (FR-01) ----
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
    id: "priya",
    name: "Priya Nair",
    cohort: "frontdesk",
    role: "Front Office Executive",
    department: "Front Office",
    team: "Front Office",
    level: 2,
    xp: 340,
    streak: 4,
    badges: ["first-draft"],
    blurb: "An AI agent on WhatsApp and calls, registration by document scan, a live queue.",
    tier: "core",
    seedCounters: { approve: 9 },
  },
  {
    id: "rahul",
    name: "Rahul Menon",
    cohort: "caseworker",
    role: "Care Coordinator",
    department: "Care Coordination",
    team: "Care Coordination",
    level: 2,
    xp: 520,
    streak: 3,
    badges: ["first-draft"],
    blurb: "Discharge readiness board, scheme eligibility and follow-ups in the patient's language.",
    tier: "core",
    seedCounters: { approve: 14, noonDischarges: 3 },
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
  {
    id: "meera",
    name: "Dr Meera Iyer",
    cohort: "leadership",
    role: "Medical Director",
    department: "Leadership",
    team: "Leadership",
    level: 5,
    xp: 0,
    streak: 0,
    badges: [],
    blurb: "Hospital AI level, value delivered, adoption by team and the full governance trail.",
    tier: "core",
  },

  // ---- Specialty views inside Doctors (SPEC-01) ----
  spec("arjun", "Dr Arjun Menon", "cardiology", "Interventional Cardiologist", "Cardiology", 3, 1340, 5),
  spec("kavya", "Dr Kavya Reddy", "pulmonology", "Consultant Pulmonologist", "Pulmonology", 2, 430, 4),
  spec("sanjay", "Dr Sanjay Gupta", "nephrology", "Consultant Nephrologist", "Nephrology", 3, 720, 7),
  spec("fatima", "Dr Fatima Sheikh", "gastroenterology", "Consultant Gastroenterologist", "Gastroenterology", 2, 380, 3),
  spec("rohan", "Dr Rohan Joshi", "ent", "ENT Surgeon", "ENT", 2, 290, 2),
  spec("lakshmi", "Dr Lakshmi Narayan", "neurology", "Consultant Neurologist", "Neurology", 3, 860, 6),
  // Emergency Medicine has guided scenarios but no specialty view of the old Doctors workspace.
  { id: "meenal", name: "Dr Meenal Kulkarni", cohort: "doctor", role: "Emergency Physician", department: "Emergency Medicine", team: "Emergency", level: 2, xp: 480, streak: 4, badges: ["first-draft"], blurb: "Triage summaries, handovers and referrals in the emergency room.", tier: "specialty", seedCounters: { approve: 18, cited: 4 } },
  // Dr Vikram Shetty also covers the Orthopaedics view of the Doctors workspace (OPD and follow-up).
  spec("vikram-opd", "Dr Vikram Shetty", "orthopaedics", "Orthopaedic Surgeon · OPD view", "Orthopaedics", 3, 1420, 9),

  // ---- Extended workspaces (BR-17) ----
  ext("anita", "Sister Anita D'Souza", "icu", "ICU / CCU Nurse In-charge", "ICU / CCU", "Critical Care", 3, 1100, 8, "Bed grid with vitals trends, round summaries and deterioration flags you can challenge."),
  ext("kiran", "Kiran Kumar", "diagnostics", "Senior Lab Technician", "Diagnostics", "Diagnostics", 2, 470, 5, "Sample tracking, critical-value call chains, ECG worklist and scan safety checks."),
  ext("shruti", "Shruti Patil", "dietician", "Clinical Dietician", "Dietetics", "Dietetics", 2, 410, 4, "Nutrition screening and diet plans drafted from labs, allergies and food habits."),
  ext("manjunath", "Manjunath", "support", "Ward Attender", "Support Services", "Support Services", 2, 260, 6, "A simple task app in Kannada and Hindi: transfers, samples, bed cleaning."),
  ext("arvind", "Arvind Prasad", "operations", "Operations Manager", "Command Centre", "Command Centre", 3, 1290, 7, "Flow Master: a live board of 200 beds, the ER queue, OT list and surge drills."),
  ext("ramesh", "Ramesh Gowda", "stores", "Stores Manager", "Central Stores", "Central Stores", 3, 940, 5, "Stock Keeper: shelf map, implant vault, item clean-up and procurement."),
];

function spec(id: string, name: string, specialty: Specialty, role: string, department: string, level: 2 | 3, xp: number, streak: number): Persona {
  return {
    id,
    name,
    cohort: "doctor",
    specialty,
    role,
    department,
    team: department,
    level,
    xp,
    streak,
    badges: ["first-draft"],
    blurb: `${department} view of the Doctors workspace.`,
    tier: "specialty",
    seedCounters: { approve: 12 + streak * 2, cited: 3 },
  };
}

function ext(id: string, name: string, cohort: Cohort, role: string, department: string, team: string, level: 2 | 3, xp: number, streak: number, blurb: string): Persona {
  return {
    id,
    name,
    cohort,
    role,
    department,
    team,
    level,
    xp,
    streak,
    badges: streak >= 7 ? ["first-draft", "streak-7"] : ["first-draft"],
    blurb,
    tier: "extended",
    seedCounters: { approve: 10 + streak * 2 },
  };
}

export const personaById = (id: string | null | undefined) => personas.find((p) => p.id === id);
export const personaForSpecialty = (s: Specialty) => personas.find((p) => p.cohort === "doctor" && p.specialty === s)!;
/** Default persona for a cohort (first match). */
export const personaForCohort = (c: Cohort) => personas.find((p) => p.cohort === c)!;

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
