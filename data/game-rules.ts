// Gamification rules (FR-11 to FR-18). Everything the game does is tuned from this one file,
// so rules can change without touching screens.
//
// Safety rules from the BRD that this file must never break:
//  1. No XP for patient volume, speed alone or number of patients seen.
//  2. No XP for approving an AI draft in under MIN_REVIEW_MS.
//  3. Leagues are by team, never by individual.
//  4. No game element on clinical decisions themselves.
//  5. Every AI output carries a source and a human sign-off, whether or not XP is earned.

import type { Badge, Cohort, DraftKind, LeagueTeam, Level, Mission } from "../lib/types.ts";

/** FR-06 / FR-11: approvals faster than this earn no XP. */
export const MIN_REVIEW_MS = 10_000;

export type XPAction =
  | "approve"
  | "editApprove"
  | "flagError"
  | "reportAnswer"
  | "challengeFirst"
  | "challengeRepeat"
  | "dailyMission"
  | "weeklyMission"
  | "streak"
  | "careAction"
  | "scenario"
  | "practice";

export const XP_RULES: Record<XPAction, { xp: number; label: string; condition: string }> = {
  approve: { xp: 10, label: "Approve an AI draft after review", condition: "Review time of 10 s or more; otherwise 0" },
  editApprove: { xp: 15, label: "Edit an AI draft, then approve", condition: "Any edit counts" },
  flagError: { xp: 25, label: "Flag an AI error", condition: "Must pick a reason from a list" },
  reportAnswer: { xp: 20, label: "Report a wrong Ask Vaidya answer", condition: "Must pick a reason" },
  challengeFirst: { xp: 30, label: "Finish a training challenge correctly", condition: "First attempt" },
  challengeRepeat: { xp: 10, label: "Finish a training challenge correctly", condition: "Later attempts" },
  dailyMission: { xp: 50, label: "Complete a daily mission", condition: "Once per mission per day" },
  weeklyMission: { xp: 150, label: "Complete a weekly mission", condition: "Once per mission per week" },
  streak: { xp: 5, label: "Keep a daily streak", condition: "+5 × streak day, capped at +50" },
  // Small, fixed XP for a verified non-draft action (a confirmed check, a reconciled implant).
  // Never tied to speed or volume: each record earns it once.
  careAction: { xp: 5, label: "Complete a verified check", condition: "Once per record" },
  // Guided scenarios: the XP for a chapter is the sum of its parts (decision, source check, error found).
  scenario: { xp: 30, label: "Finish a scenario chapter", condition: "Best decision +30, workable +15; once per chapter" },
  practice: { xp: 10, label: "Correct practice round", condition: "Once per round" },
};

/** How XP is earned in the guided scenarios, shown on My progress and in the arena. */
export const EARNING_RULES: { label: string; detail: string; xp: string }[] = [
  { label: "Make the best decision in a chapter", detail: "A workable decision earns +15", xp: "+30" },
  { label: "Find the planted error in an AI draft", detail: "First try +20, after a miss +10", xp: "+20" },
  { label: "Open the source before you decide", detail: "On any Ask Vaidya chapter", xp: "+10" },
  { label: "Write a reflection", detail: "A sentence on what you would check", xp: "+5" },
  { label: "Solve a team challenge in the arena", detail: "First attempt +30, later attempts +10", xp: "+30" },
  { label: "Correct practice round", detail: "Does the source support the claim?", xp: "+10" },
  { label: "Report a wrong Ask Vaidya answer", detail: "Must pick a reason", xp: "+20" },
  { label: "Complete a daily mission", detail: "Once per mission per day", xp: "+50" },
  { label: "Complete a weekly mission", detail: "Once per mission per week", xp: "+150" },
  { label: "Keep a daily streak", detail: "Capped at +50", xp: "+5 × day" },
];

export const STREAK_CAP = 50;

export const LEVELS: { level: Level; title: string; xp: number; meaning: string; hospital: string }[] = [
  { level: 1, title: "Newcomer", xp: 0, meaning: "Has not used AI tools yet", hospital: "Ad hoc: individuals experiment, nothing governed" },
  { level: 2, title: "Explorer", xp: 200, meaning: "Uses AI tools sometimes", hospital: "Pilots running in a few departments" },
  { level: 3, title: "Practitioner", xp: 600, meaning: "Uses AI tools daily, with checks", hospital: "AI in daily use with sign-off and audit logs" },
  { level: 4, title: "Champion", xp: 1500, meaning: "Catches AI errors and helps others", hospital: "5+ AI uses live, each with a named owner" },
  { level: 5, title: "Mentor", xp: 3000, meaning: "Trains colleagues; trusted reviewer", hospital: "AI monitored weekly and improved continuously" },
];

/** FR-12: reasons a reviewer can pick when flagging an AI error. */
export const FLAG_REASONS = ["Wrong fact", "Wrong code", "Wrong source cited", "Missing information", "Wrong patient or record", "Unsafe wording"];

/** FR-18 impact wallet: fixed illustrative minutes saved per approved draft. */
export const IMPACT_MINUTES: Record<DraftKind, number> = {
  note: 6,
  discharge: 20,
  opnote: 12,
  handover: 5,
  preauth: 25,
  reply: 15,
  coding: 10,
  message: 3,
  report: 10,
  plan: 8,
  summary: 8,
  appeal: 30,
};

// ---------------------------------------------------------------------------------------------
// Missions (FR-13). `event` is the game event that moves the bar: screens call track(event).
// ---------------------------------------------------------------------------------------------

const m = (
  id: string,
  cohort: Cohort,
  period: "daily" | "weekly",
  title: string,
  target: number,
  progress: number,
  event: string,
  extra: Partial<Mission> = {},
): Mission => ({ id, cohort, period, title, target, progress, event, xp: period === "daily" ? 50 : 150, ...extra });

/** The five teams with guided scenarios share one set of missions, worded for their own work. */
const scenarioMissions = (cohort: Cohort, team: string): Mission[] => [
  m(`${cohort}.d1`, cohort, "daily", "Finish 2 chapters of today's operations", 2, 0, "sim.chapter", { unit: "chapters" }),
  m(`${cohort}.d2`, cohort, "daily", "Use 2 cited answers from Ask Vaidya", 2, 1, "ask.cited", { unit: "answers" }),
  m(`${cohort}.d3`, cohort, "daily", "Catch a planted error in an AI draft", 1, 0, "arena.solved", { unit: "error" }),
  m(`${cohort}.w1`, cohort, "weekly", "Make the best decision in 5 chapters", 5, 3, "sim.best", { unit: "chapters" }),
  m(`${cohort}.w2`, cohort, "weekly", `${team}: finish every operation this week`, 3, 0, "sim.operation", { unit: "operations", team: true }),
];

export const MISSIONS: Mission[] = [
  ...scenarioMissions("doctor", "Doctors"),
  ...scenarioMissions("surgeon", "Surgery"),
  ...scenarioMissions("nurse", "Ward 3B"),
  ...scenarioMissions("insurance", "TPA desk"),
  ...scenarioMissions("pharmacy", "Pharmacy"),

  // Front desk
  m("frontdesk.d1", "frontdesk", "daily", "Register 3 patients by document scan", 3, 2, "reg.scanned", { unit: "patients" }),
  m("frontdesk.d2", "frontdesk", "daily", "Clear every 'Needs staff' message", 3, 1, "inbox.resolved", { unit: "threads" }),
  m("frontdesk.d3", "frontdesk", "daily", "Hand every urgent message to a clinician", 1, 0, "inbox.urgent", { unit: "handoffs" }),
  m("frontdesk.w1", "frontdesk", "weekly", "Answer 90% of messages within 10 minutes", 90, 84, "inbox.resolved", { unit: "%", team: true }),
  m("frontdesk.w2", "frontdesk", "weekly", "Catch duplicate records before they are created", 3, 2, "reg.duplicate", { unit: "duplicates" }),

  // Case workers
  m("caseworker.d1", "caseworker", "daily", "Clear blockers for 3 discharge-ready patients", 3, 1, "discharge.unblocked", { unit: "patients" }),
  m("caseworker.d2", "caseworker", "daily", "Send approved family updates", 2, 0, "family.sent", { unit: "updates" }),
  m("caseworker.d3", "caseworker", "daily", "Review today's follow-up replies", 3, 1, "followup.reviewed", { unit: "replies" }),
  m("caseworker.w1", "caseworker", "weekly", "All follow-up calls done for last week's discharges", 12, 9, "followup.reviewed", { unit: "follow-ups" }),
  m("caseworker.w2", "caseworker", "weekly", "Discharge paperwork ready before noon", 10, 7, "discharge.unblocked", { unit: "discharges", team: true }),

  // Extended workspaces (FRD: Missions for the extended workspaces)
  m("icu.d1", "icu", "daily", "Every flag acknowledged or explained", 3, 0, "icu.flagHandled", { unit: "flags" }),
  m("icu.d2", "icu", "daily", "Sign round summaries for your beds", 3, 1, "icu.summary", { unit: "summaries" }),
  m("icu.w1", "icu", "weekly", "Alert acceptance rate above 60%", 60, 58, "icu.acceptance", { unit: "%", team: true }),

  m("diagnostics.d1", "diagnostics", "daily", "Zero recollections today", 6, 4, "dx.collected", { unit: "clean draws" }),
  m("diagnostics.d2", "diagnostics", "daily", "ER chest-pain ECG within 10 minutes", 2, 0, "dx.ecgDone", { unit: "ECGs" }),
  m("diagnostics.w1", "diagnostics", "weekly", "Every urgent finding acknowledged within 30 minutes", 5, 3, "dx.critAck", { unit: "findings", team: true }),

  m("dietician.d1", "dietician", "daily", "Every admission screened within 24 hours", 4, 2, "diet.screened", { unit: "admissions" }),
  m("dietician.d2", "dietician", "daily", "Approve today's diet plans after checking the labs", 3, 1, "diet.planApproved", { unit: "plans" }),
  m("dietician.w1", "dietician", "weekly", "Zero wrong-tray incidents", 20, 17, "diet.planApproved", { unit: "correct trays", team: true }),

  m("support.d1", "support", "daily", "All transfers on time", 4, 2, "support.done", { unit: "tasks" }),
  m("support.d2", "support", "daily", "Complete the cleaning checklist on every bed", 2, 0, "support.bedClean", { unit: "beds" }),
  m("support.w1", "support", "weekly", "Bed turnaround within target all week", 25, 21, "support.bedClean", { unit: "beds", team: true }),

  m("operations.d1", "operations", "daily", "Every OT case has its post-op bed held", 3, 2, "flow.held", { unit: "beds held" }),
  m("operations.d2", "operations", "daily", "Place waiting ER patients in the right bed", 3, 0, "flow.rightBed", { unit: "patients" }),
  m("operations.w1", "operations", "weekly", "Right bed first time above target", 30, 26, "flow.rightBed", { unit: "placements", team: true }),

  m("stores.d1", "stores", "daily", "Clear all red tiles", 4, 1, "stock.redCleared", { unit: "tiles" }),
  m("stores.d2", "stores", "daily", "Scan every implant used in today's OT cases", 2, 0, "implant.reconciled", { unit: "implants" }),
  m("stores.w1", "stores", "weekly", "Full Trace: 100% implant reconciliation", 25, 22, "implant.reconciled", { unit: "implants", team: true }),
  m("stores.w2", "stores", "weekly", "Clean 20 duplicate items in the item master", 20, 16, "item.merged", { unit: "items" }),
];

// ---------------------------------------------------------------------------------------------
// Badges (FR-14). A badge unlocks when its counter reaches the threshold.
// ---------------------------------------------------------------------------------------------

export const BADGES: Badge[] = [
  { id: "first-draft", name: "First Draft", description: "Approved your first AI draft after checking it.", rule: "Approve your first AI draft", icon: "FileCheck", counter: "approve", threshold: 1 },
  { id: "eagle-eye", name: "Eagle Eye", description: "Caught AI mistakes before they reached a patient or an insurer.", rule: "Flag 3 AI errors", icon: "ScanEye", counter: "flag", threshold: 3 },
  { id: "clean-claim", name: "Clean Claim", description: "Pre-auths that went through first time, with no insurer query.", rule: "5 first-pass pre-auth approvals", icon: "BadgeCheck", counter: "firstPass", threshold: 5 },
  { id: "handover-hero", name: "Handover Hero", description: "A complete shift handover, seven days running.", rule: "7-day handover streak", icon: "HeartHandshake", counter: "handoverDays", threshold: 7 },
  { id: "protocol-pro", name: "Protocol Pro", description: "Looks it up instead of guessing.", rule: "Use 10 cited answers from Ask Vaidya", icon: "BookOpenCheck", counter: "cited", threshold: 10 },
  { id: "zero-query-week", name: "Zero Query Week", description: "A full week of new pre-auths with no insurer queries.", rule: "Complete the Zero-query week team mission", icon: "CalendarCheck", counter: "zeroQueryWeek", threshold: 1 },
  { id: "discharge-by-noon", name: "Discharge by Noon", description: "Paperwork ready before noon, after the doctor's decision.", rule: "5 discharges with paperwork ready before noon", icon: "Sunrise", counter: "noonDischarges", threshold: 5 },
  { id: "safe-dispense", name: "Safe Dispense", description: "Resolved prescription alerts with care.", rule: "Resolve 10 prescription alerts", icon: "ShieldPlus", counter: "rxResolved", threshold: 10 },
  { id: "arena-ace", name: "Arena Ace", description: "Solved every training challenge for your team.", rule: "Finish all challenges in your cohort", icon: "Swords", counter: "arenaAce", threshold: 1 },
  { id: "mentor", name: "Mentor", description: "Reached level 5: a trusted reviewer who trains colleagues.", rule: "Reach level 5", icon: "GraduationCap", counter: "level", threshold: 5 },
  { id: "streak-7", name: "Streak 7", description: "Used the tools seven days in a row.", rule: "Keep a 7-day streak", icon: "Flame", counter: "streak", threshold: 7 },
  { id: "knowledge-keeper", name: "Knowledge Keeper", description: "Added a document to the shared knowledge hub.", rule: "Upload a document to the hub", icon: "LibraryBig", counter: "docUploaded", threshold: 1 },
  { id: "full-trace", name: "Full Trace", description: "Every implant used = billed = reported to the vendor.", rule: "Reconcile 5 implants", icon: "FingerprintPattern", counter: "implantReconciled", threshold: 5 },
  { id: "zero-delay", name: "Zero Delay", description: "OT cases that started on time, paperwork complete.", rule: "Complete 5 WHO checklists", icon: "TimerReset", counter: "checklists", threshold: 5 },
  { id: "steady-hand", name: "Steady Hand", description: "Right tube, right label, first time.", rule: "10 clean sample draws", icon: "TestTubes", counter: "cleanDraws", threshold: 10 },
  { id: "sharp-judgement", name: "Sharp Judgement", description: "Chose the safest way to use an AI draft, again and again.", rule: "Make the best decision in 10 chapters", icon: "Scale", counter: "bestDecisions", threshold: 10 },
  { id: "source-checker", name: "Source Checker", description: "Opened the source before trusting the answer.", rule: "Open the source on 5 AI answers", icon: "BookOpenCheck", counter: "sourcesOpened", threshold: 5 },
  { id: "full-shift", name: "Full Shift", description: "Worked through every operation of a persona's day.", rule: "Finish all operations of one persona", icon: "CalendarCheck", counter: "shiftsDone", threshold: 1 },
  { id: "drill-ready", name: "Drill Ready", description: "Completed a surge drill in training mode.", rule: "Finish a drill in Flow Master or Stock Keeper", icon: "Siren", counter: "drills", threshold: 1 },
];

/** Game events that also move a badge counter. */
export const EVENT_COUNTERS: Record<string, string> = {
  "preauth.firstPass": "firstPass",
  "ask.cited": "cited",
  "handover.day": "handoverDays",
  "rx.resolved": "rxResolved",
  "discharge.unblocked": "noonDischarges",
  "doc.uploaded": "docUploaded",
  "implant.reconciled": "implantReconciled",
  "ot.checklist": "checklists",
  "dx.collected": "cleanDraws",
  "drill.completed": "drills",
  "sim.best": "bestDecisions",
  "source.opened": "sourcesOpened",
  "sim.shift": "shiftsDone",
};

/** Badges that can be earned in the guided scenarios. The rest belong to the retired workspace screens. */
export const ACTIVE_BADGES = ["first-draft", "sharp-judgement", "source-checker", "eagle-eye", "protocol-pro", "full-shift", "arena-ace", "streak-7", "knowledge-keeper", "mentor"];

/** Missions whose completion also moves a badge counter. */
export const MISSION_COUNTERS: Record<string, string> = {
  "insurance.w1": "zeroQueryWeek",
};

// ---------------------------------------------------------------------------------------------
// Department league (FR-16). Score = average XP per active staff member + team mission bonuses.
// Individuals are never ranked.
// ---------------------------------------------------------------------------------------------

export const LEAGUE: LeagueTeam[] = [
  { team: "Pharmacy", avgXp: 412, missionBonus: 150, activeStaff: 9, trend: "up", lastWeekRank: 2 },
  { team: "Nursing Ward 3B", avgXp: 398, missionBonus: 150, activeStaff: 22, trend: "flat", lastWeekRank: 1 },
  { team: "TPA Desk", avgXp: 371, missionBonus: 150, activeStaff: 6, trend: "up", lastWeekRank: 5 },
  { team: "Cardiology", avgXp: 365, missionBonus: 150, activeStaff: 11, trend: "up", lastWeekRank: 6 },
  { team: "Orthopaedics", avgXp: 352, missionBonus: 150, activeStaff: 8, trend: "down", lastWeekRank: 3 },
  { team: "General Medicine", avgXp: 318, missionBonus: 150, activeStaff: 14, trend: "flat", lastWeekRank: 4 },
  { team: "Emergency", avgXp: 342, missionBonus: 0, activeStaff: 13, trend: "up", lastWeekRank: 9 },
  { team: "Critical Care", avgXp: 331, missionBonus: 0, activeStaff: 18, trend: "up", lastWeekRank: 8 },
  { team: "Surgery", avgXp: 304, missionBonus: 0, activeStaff: 12, trend: "down", lastWeekRank: 7 },
  { team: "Central Stores", avgXp: 296, missionBonus: 0, activeStaff: 7, trend: "up", lastWeekRank: 11 },
  { team: "Command Centre", avgXp: 288, missionBonus: 0, activeStaff: 5, trend: "flat", lastWeekRank: 9 },
  { team: "Diagnostics", avgXp: 274, missionBonus: 0, activeStaff: 16, trend: "down", lastWeekRank: 10 },
  { team: "Front Office", avgXp: 262, missionBonus: 0, activeStaff: 10, trend: "up", lastWeekRank: 13 },
  { team: "Care Coordination", avgXp: 251, missionBonus: 0, activeStaff: 4, trend: "flat", lastWeekRank: 12 },
  { team: "Dietetics", avgXp: 233, missionBonus: 0, activeStaff: 3, trend: "flat", lastWeekRank: 14 },
  { team: "Support Services", avgXp: 214, missionBonus: 0, activeStaff: 26, trend: "up", lastWeekRank: 15 },
];

/** Things the game must never reward (shown on the profile and in the two operations games). */
export const NEVER_REWARDED = [
  "Number of patients seen, or speed alone",
  "Approving an AI draft without checking it",
  "Clinical decisions themselves (diagnosis, dose choice)",
  "Using fewer gloves, masks or other protective items, or cheaper substitutes",
  "Discharging a patient earlier, or changing ER triage order",
  "Alert volume or report volume",
];
