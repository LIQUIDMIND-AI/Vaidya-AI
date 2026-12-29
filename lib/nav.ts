// Navigation map: every cohort's screens (Build plan: Routes and pages).

import type { Cohort } from "@/lib/types";

export interface NavItem {
  href: string;
  label: string;
  /** lucide icon name */
  icon: string;
  /** FR ids shown in docs/tooltips */
  fr?: string;
}

export const cohortHome: Record<Cohort, string> = {
  doctor: "/doctor",
  surgeon: "/surgeon",
  nurse: "/nurse",
  frontdesk: "/frontdesk",
  caseworker: "/caseworker",
  insurance: "/insurance",
  pharmacy: "/pharmacy",
  leadership: "/leadership",
  icu: "/icu",
  diagnostics: "/diagnostics/lab",
  dietician: "/dietician",
  support: "/support",
  operations: "/operations",
  stores: "/stores",
};

export const cohortNav: Record<Cohort, NavItem[]> = {
  doctor: [
    { href: "/doctor", label: "Today", icon: "Stethoscope", fr: "DOC-01" },
    { href: "/doctor/discharge", label: "Discharge summaries", icon: "FileOutput", fr: "DOC-04" },
  ],
  surgeon: [
    { href: "/surgeon", label: "OT board", icon: "LayoutGrid", fr: "SUR-01" },
    { href: "/surgeon/recovery", label: "Post-op recovery", icon: "Activity", fr: "POST-01" },
  ],
  nurse: [
    { href: "/nurse", label: "Ward view", icon: "BedDouble", fr: "NUR-01" },
    { href: "/nurse/meds", label: "Medication round", icon: "Pill", fr: "NUR-04" },
    { href: "/nurse/handover", label: "SBAR handover", icon: "ClipboardList", fr: "NUR-03" },
  ],
  frontdesk: [
    { href: "/frontdesk", label: "Queue board", icon: "Users", fr: "FD-01" },
    { href: "/frontdesk/inbox", label: "Message inbox", icon: "MessagesSquare", fr: "FD-02" },
    { href: "/frontdesk/calendar", label: "Appointments", icon: "CalendarDays", fr: "FD-03" },
    { href: "/frontdesk/register", label: "Register by scan", icon: "ScanLine", fr: "FD-04" },
  ],
  caseworker: [
    { href: "/caseworker", label: "Discharge board", icon: "SquareKanban", fr: "CW-01" },
    { href: "/caseworker/schemes", label: "Scheme eligibility", icon: "BadgeIndianRupee", fr: "CW-02" },
    { href: "/caseworker/followups", label: "Follow-ups & family", icon: "MessageCircleHeart", fr: "CW-03" },
  ],
  insurance: [
    { href: "/insurance", label: "Claims board", icon: "SquareKanban", fr: "INS-01" },
    { href: "/insurance/preauth", label: "Pre-auth builder", icon: "ShieldCheck", fr: "INS-02" },
    { href: "/insurance/query", label: "Insurer queries", icon: "MailQuestionMark", fr: "INS-03" },
    { href: "/insurance/coding", label: "Coding assistant", icon: "Binary", fr: "INS-04" },
    { href: "/insurance/insights", label: "Deductions & denials", icon: "ChartColumn", fr: "INS-05" },
  ],
  pharmacy: [
    { href: "/pharmacy", label: "Prescription queue", icon: "ClipboardPlus", fr: "PH-01" },
    { href: "/pharmacy/stock", label: "Stock & expiry", icon: "PackageSearch", fr: "PH-02" },
    { href: "/pharmacy/procurement", label: "Procurement & imports", icon: "Ship", fr: "PH-03" },
    { href: "/pharmacy/recall", label: "Recall tracer", icon: "Radar", fr: "PH-04" },
  ],
  leadership: [
    { href: "/leadership", label: "Dashboard", icon: "LayoutDashboard", fr: "LEAD-01" },
    { href: "/leadership/audit", label: "Audit log", icon: "ScrollText", fr: "FR-07" },
  ],
  icu: [{ href: "/icu", label: "ICU / CCU beds", icon: "MonitorDot", fr: "ICU-01" }],
  diagnostics: [
    { href: "/diagnostics/lab", label: "Lab & samples", icon: "TestTubes", fr: "DX-01" },
    { href: "/diagnostics/ecg", label: "ECG worklist", icon: "AudioWaveform", fr: "DX-03" },
    { href: "/diagnostics/imaging", label: "Imaging", icon: "ScanSearch", fr: "DX-04" },
  ],
  dietician: [{ href: "/dietician", label: "Screening & plans", icon: "Salad", fr: "DIET-01" }],
  support: [{ href: "/support", label: "My tasks", icon: "ListChecks", fr: "SUP-01" }],
  operations: [{ href: "/operations", label: "Flow Master", icon: "Network", fr: "FLOW-01" }],
  stores: [
    { href: "/stores", label: "Stock Keeper", icon: "Boxes", fr: "STOCK-01" },
    { href: "/pharmacy/procurement", label: "Procurement & imports", icon: "Ship", fr: "STOCK-04" },
  ],
};

/** Shared pages every persona can open. */
export const sharedNav: NavItem[] = [
  { href: "/ask", label: "Ask Vaidya", icon: "Sparkles", fr: "FR-03" },
  { href: "/knowledge", label: "Knowledge hub", icon: "LibraryBig", fr: "FR-04" },
  { href: "/sources", label: "Connected sources", icon: "Cable", fr: "FR-05" },
];

export const gameNav: NavItem[] = [
  { href: "/arena", label: "Training arena", icon: "Swords", fr: "FR-17" },
  { href: "/league", label: "Department league", icon: "Trophy", fr: "FR-16" },
  { href: "/profile", label: "My progress", icon: "Award", fr: "FR-12" },
];

const SHARED_PREFIXES = ["/ask", "/knowledge", "/sources", "/arena", "/profile", "/league"];

/** Which cohort owns a route (first path segment). */
export function routeOwner(pathname: string): Cohort | "shared" | null {
  if (SHARED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return "shared";
  const seg = pathname.split("/")[1] as Cohort;
  return seg in cohortHome ? seg : null;
}

/** Extra routes a cohort may open besides its own (shared screens between workspaces). */
export const alsoAllowed: Partial<Record<Cohort, string[]>> = {
  stores: ["/pharmacy/procurement"],
};
