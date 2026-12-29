// Core domain types for the Vaidya prototype (FRD: Data model and mock data).
// One shared set of types is used by every workspace: this is the "one source" idea in code.

/** The 8 core cohorts from the spec plus the 6 extended workspaces (BR-17). */
export type Cohort =
  | "doctor"
  | "surgeon"
  | "nurse"
  | "frontdesk"
  | "caseworker"
  | "insurance"
  | "pharmacy"
  | "leadership"
  | "icu"
  | "diagnostics"
  | "dietician"
  | "support"
  | "operations"
  | "stores";

export type Specialty =
  | "general"
  | "cardiology"
  | "pulmonology"
  | "nephrology"
  | "gastroenterology"
  | "ent"
  | "neurology"
  | "orthopaedics";

export type Level = 1 | 2 | 3 | 4 | 5;

export interface Persona {
  id: string;
  name: string;
  cohort: Cohort;
  /** Role line shown under the name, e.g. "Consultant, General Medicine". */
  role: string;
  department: string;
  /** League team this persona's XP counts towards (FR-16). */
  team: string;
  level: Level;
  xp: number;
  streak: number;
  badges: string[];
  /** One line for the role picker card. */
  blurb: string;
  /** Doctors only: the specialty view this persona owns (SPEC-01). */
  specialty?: Specialty;
  /** Shown on the role picker: "core" cohorts first, "extended" below. */
  tier: "core" | "extended" | "specialty";
  /** Seed counters so demo moments land on cue (e.g. 4 first-pass approvals). */
  seedCounters?: Record<string, number>;
}

export type Language = "en" | "hi" | "kn" | "ta";

export interface Patient {
  id: string;
  uhid: string;
  name: string;
  age: number;
  sex: "M" | "F";
  abhaMasked: string;
  language: Language;
  payer: { type: "insurer" | "tpa" | "scheme" | "self"; name: string; policyNo?: string };
  ward?: string;
  bed?: string;
  allergies: string[];
  activeMeds: string[];
  timeline: TimelineEvent[];
  /** Extras used across workspaces. */
  kind: "inpatient" | "opd";
  diagnosis?: string;
  doctor?: string;
  department?: string;
  admittedOn?: string;
  phone?: string;
}

export interface TimelineEvent {
  at: string;
  cohort: Cohort;
  actor: string;
  text: string;
  refId?: string;
}

export interface Citation {
  docId: string;
  title: string;
  section: string;
  page: number;
  quote: string;
}

export type DraftKind =
  | "note"
  | "discharge"
  | "opnote"
  | "handover"
  | "preauth"
  | "reply"
  | "coding"
  | "message"
  | "report"
  | "plan"
  | "summary"
  | "appeal";

export interface DraftFlag {
  type: "conflict" | "missing" | "risk";
  text: string;
}

export interface AIDraft {
  id: string;
  kind: DraftKind;
  patientId?: string;
  content: Record<string, string>;
  sources: Citation[];
  flags: DraftFlag[];
  status: "draft" | "approved" | "edited" | "rejected";
  reviewedBy?: string;
  reviewMs?: number;
}

export type DocType = "SOP" | "NABH" | "InsurerPolicy" | "Formulary" | "Circular" | "PackageList";

export interface KnowledgeDoc {
  id: string;
  title: string;
  type: DocType;
  source: "pdf" | "crawl" | "mcp";
  owner: string;
  version: string;
  updatedAt: string;
  usedBy: Cohort[];
  pages: { n: number; sections: { heading: string; text: string }[] }[];
}

export interface PreparedAnswer {
  id: string;
  /** Cohort whose suggested-question list shows this; every cohort can still ask it. */
  cohort: Cohort;
  specialty?: Specialty;
  question: string;
  /** Lower-case keywords used by the mock matcher. At least 2 must hit. */
  keywords: string[];
  answer: string;
  citations: Citation[];
  scope: DocType[];
}

export interface RuleCheck {
  id: string;
  rule: string;
  pass: boolean;
  /** Why it failed, in plain words. */
  why?: string;
  /** How to fix it, shown as the action label. */
  fix?: string;
  /** Points this rule is worth in the readiness score. */
  weight: number;
  source: Citation;
}

export type ClaimStage = "draft" | "sent" | "query" | "approved" | "finalBill" | "settled" | "deducted";

export interface Claim {
  id: string;
  patientId: string;
  payer: string;
  stage: ClaimStage;
  amount: number;
  daysWaiting: number;
  readiness: number;
  procedure: string;
  ruleChecks: RuleCheck[];
  deductedAmount?: number;
  deductionReason?: string;
}

export interface Task {
  id: string;
  fromCohort: Cohort;
  toCohort: Cohort;
  patientId?: string;
  text: string;
  status: "open" | "done";
  createdAt: string;
  fromName?: string;
}

export interface Mission {
  id: string;
  cohort: Cohort;
  period: "daily" | "weekly";
  title: string;
  target: number;
  /** Seed progress at "Reset demo". */
  progress: number;
  xp: number;
  team?: boolean;
  /** Game event that moves this mission (see track() in the game store). */
  event: string;
  /** Unit shown next to the progress, e.g. "notes", "%". */
  unit?: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  /** Human-readable rule shown on locked badges. */
  rule: string;
  /** lucide icon name. */
  icon: string;
  /** Counter that unlocks it, and the threshold. */
  counter?: string;
  threshold?: number;
}

export interface XPEvent {
  id: string;
  personaId: string;
  action: string;
  label: string;
  xp: number;
  at: string;
  refId?: string;
}

export type AuditAction = "suggested" | "edited" | "approved" | "rejected" | "flagged" | "acknowledged" | "overridden" | "sent";

export interface AuditEvent {
  id: string;
  at: string;
  actor: string;
  cohort: Cohort;
  action: AuditAction;
  targetId: string;
  /** What the record is, in words: "Discharge summary · Lakshmi Devi". */
  target?: string;
  model: string;
  sources: string[];
  note?: string;
  /** Hash of the previous event + this one: a tamper-evident chain (demo). */
  hash?: string;
}

export interface CrawlJob {
  id: string;
  name: string;
  url: string;
  status: "ok" | "running" | "failed";
  lastRun: string;
  changesFound: number;
  schedule: string;
  changes: { at: string; text: string }[];
}

export interface Challenge {
  id: string;
  cohort: Cohort;
  title: string;
  /** One line of context shown above the draft. */
  scenario: string;
  /** What the AI draft is, e.g. "Pre-auth form (AI draft)". */
  draftTitle: string;
  /** The draft, split into tappable parts. Exactly one is wrong. */
  segments: { id: string; label?: string; text: string }[];
  errorSegmentId: string;
  /** Why it is wrong. */
  explanation: string;
  /** What it should say. */
  correction: string;
  source: Citation;
}

export interface Notification {
  id: string;
  at: string;
  kind: "xp" | "mission" | "badge" | "level" | "task" | "info" | "hint";
  title: string;
  body?: string;
  xp?: number;
}

export interface LeagueTeam {
  team: string;
  /** Average XP per active staff member this week (seed). */
  avgXp: number;
  missionBonus: number;
  activeStaff: number;
  trend: "up" | "down" | "flat";
  lastWeekRank: number;
}

/** LiquidMind engines reused from trade (shown as small labels on AI features). */
export type Engine = "TradeGuard" | "TariffIQ" | "Patram" | "Dwarpal";
