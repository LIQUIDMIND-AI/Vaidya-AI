import { daysAgo, hoursAgo } from "@/lib/format";
import type { Cohort } from "@/lib/types";

// Leadership dashboard data (illustrative). In the pilot these come from the audit log and the HIS.

export const maturity = {
  level: 2,
  title: "Explorer",
  blurb: "Tries AI with guidance. Several AI uses are live in pilot with human sign-off; governance is forming.",
  nextLevel: 3,
  nextTitle: "Practitioner",
  toNext: "Name an owner for every live AI use and review the audit log weekly: governance and data are what hold the hospital at level 2.",
  // Scores out of 5 on the six-dimension assessment.
  dimensions: [
    { name: "Strategy", score: 3.1, target: 3.5, note: "AI goals agreed by the board; budget for one year." },
    { name: "Data", score: 2.2, target: 3, note: "HIS data is usable; lab and OT data still sit in separate systems." },
    { name: "Governance", score: 2.0, target: 3, note: "AI register started; 9 of 14 AI uses have a named owner." },
    { name: "Workforce", score: 2.8, target: 3, note: "61% of staff have done at least one training challenge." },
    { name: "Technology", score: 2.6, target: 3, note: "One source for knowledge is live; real-time bed status is partial." },
    { name: "Culture", score: 3.0, target: 3.2, note: "Staff edit or reject 3 in 10 AI drafts: they are checking." },
  ],
};

const wk = (start: number, end: number, wobble: number[]) => wobble.map((w, i) => Math.round((start + ((end - start) * i) / 11 + w) * 10) / 10);
const W = [0, 0.4, -0.3, 0.6, -0.2, 0.5, 0.1, -0.4, 0.7, 0.2, -0.1, 0];

export const valueTiles = [
  { id: "hours", label: "Hours returned to patient care", value: "1,284 h", sub: "this month, across 9 cohorts", tone: "brand" as const, series: wk(120, 321, W.map((x) => x * 14)), delta: "+18% on last month", how: "Each approved AI draft counts a fixed number of minutes saved (for example 20 minutes for a discharge summary, 6 for a consultation note). Sum for the month, in hours. Estimate." },
  { id: "deductions", label: "Claim deductions avoided", value: "₹14.6 L", sub: "this month", tone: "success" as const, series: wk(1.1, 3.9, W.map((x) => x * 0.3)), delta: "+₹2.1 L on last month", how: "Rule failures fixed before sending × the average deduction for that rule over the last 6 months of settlements. Estimate, in ₹ lakh per week." },
  { id: "preauth", label: "Average pre-auth turnaround", value: "3 h 10 min", sub: "from 7 h 40 min in July", tone: "success" as const, series: wk(7.6, 3.2, W.map((x) => x * 0.35)), delta: "−58%", how: "Time from the admission advice to the insurer's first approval, averaged over all cashless admissions in the week. Hours; lower is better." },
  { id: "noon", label: "Discharges before noon", value: "46%", sub: "target 60%", tone: "warning" as const, series: wk(22, 46, W.map((x) => x * 2.2)), delta: "+24 points since July", how: "Planned discharges where the patient left the bed before 12:00, divided by all planned discharges in the week." },
  { id: "rx", label: "Prescription errors caught", value: "212", sub: "this month, before dispensing", tone: "brand" as const, series: wk(21, 55, W.map((x) => x * 3)), delta: "37 high severity", how: "Interaction, dose, allergy, duplicate and look-alike flags that a pharmacist acknowledged and acted on. Weekly count." },
];

export interface AdoptionRow {
  cohort: Cohort;
  staff: number;
  wau: number;
  approved: number;
  edited: number;
  rejected: number;
}

export const adoption: AdoptionRow[] = [
  { cohort: "doctor", staff: 86, wau: 61, approved: 742, edited: 318, rejected: 41 },
  { cohort: "nurse", staff: 240, wau: 198, approved: 1310, edited: 402, rejected: 58 },
  { cohort: "surgeon", staff: 34, wau: 22, approved: 188, edited: 96, rejected: 12 },
  { cohort: "frontdesk", staff: 28, wau: 26, approved: 934, edited: 141, rejected: 22 },
  { cohort: "caseworker", staff: 12, wau: 12, approved: 276, edited: 88, rejected: 9 },
  { cohort: "insurance", staff: 9, wau: 9, approved: 204, edited: 117, rejected: 14 },
  { cohort: "pharmacy", staff: 22, wau: 19, approved: 618, edited: 73, rejected: 37 },
  { cohort: "icu", staff: 46, wau: 31, approved: 164, edited: 71, rejected: 19 },
  { cohort: "diagnostics", staff: 38, wau: 24, approved: 221, edited: 64, rejected: 8 },
];

export type RiskLevel = "Low" | "Medium" | "High";

export interface AIRegisterEntry {
  id: string;
  feature: string;
  purpose: string;
  sources: string;
  owner: string | null;
  risk: RiskLevel;
  engine?: string;
  status: "Live in pilot" | "Shadow mode" | "Not started";
  lastReview: string;
}

export const aiRegister: AIRegisterEntry[] = [
  { id: "AI-01", feature: "Ask Vaidya", purpose: "Answers staff questions from the hospital's own SOPs, policies and circulars, with citations.", sources: "Knowledge hub (12 documents)", owner: "Dr Meera Iyer, Medical Director", risk: "Low", status: "Live in pilot", lastReview: daysAgo(6) },
  { id: "AI-02", feature: "Consultation scribe", purpose: "Drafts the OPD note from the consultation. The doctor reviews and signs.", sources: "Consultation transcript, case sheet", owner: "Dr Ananya Rao, General Medicine", risk: "Medium", status: "Live in pilot", lastReview: daysAgo(4) },
  { id: "AI-03", feature: "Discharge summary draft", purpose: "Drafts the summary from the record, with the source of each line.", sources: "Case sheet, labs, medication chart", owner: "Dr Ananya Rao, General Medicine", risk: "Medium", status: "Live in pilot", lastReview: daysAgo(4) },
  { id: "AI-04", feature: "SBAR shift handover", purpose: "Drafts the nursing handover for each bed. The nurse edits and signs.", sources: "Nursing notes, vitals, medication chart", owner: "Sister Mary Thomas, Ward 3B", risk: "Low", status: "Live in pilot", lastReview: daysAgo(9) },
  { id: "AI-05", feature: "Pre-auth builder", purpose: "Checks each pre-authorisation against the insurer's rules before sending.", sources: "Insurer policy wordings, patient record", owner: "Suresh Kumar, TPA Desk", risk: "Low", engine: "TradeGuard", status: "Live in pilot", lastReview: daysAgo(3) },
  { id: "AI-06", feature: "Coding assistant", purpose: "Suggests ICD-10 and package codes with the evidence for each.", sources: "Approved discharge summary", owner: "Suresh Kumar, TPA Desk", risk: "Low", engine: "TradeGuard", status: "Live in pilot", lastReview: daysAgo(3) },
  { id: "AI-07", feature: "Prescription safety check", purpose: "Flags interactions, dose, allergy, duplicates and look-alike medicines before dispensing.", sources: "Hospital formulary, patient allergies", owner: "Farhan Ali, Chief Pharmacist", risk: "Medium", engine: "TradeGuard", status: "Live in pilot", lastReview: daysAgo(2) },
  { id: "AI-08", feature: "Stock and expiry forecast", purpose: "Forecasts stock-outs and near-expiry items; drafts purchase orders for approval.", sources: "Pharmacy and stores stock ledger", owner: "Farhan Ali, Chief Pharmacist", risk: "Low", engine: "Dwarpal", status: "Live in pilot", lastReview: daysAgo(11) },
  { id: "AI-09", feature: "Patient messages in local language", purpose: "Drafts discharge and follow-up messages in Kannada, Hindi and English.", sources: "Signed discharge summary", owner: "Rahul Menon, Care Coordination", risk: "Low", status: "Live in pilot", lastReview: daysAgo(8) },
  { id: "AI-10", feature: "ICU deterioration alert", purpose: "Raises an early warning from vitals trends. Advises a review; never orders treatment.", sources: "Bedside monitor feed, labs", owner: null, risk: "High", status: "Shadow mode", lastReview: daysAgo(15) },
  { id: "AI-11", feature: "Diagnostics worklist priority", purpose: "Orders the lab, ECG and imaging worklists so urgent studies are read first.", sources: "LIS, ECG cart, PACS (device output only)", owner: null, risk: "Medium", status: "Shadow mode", lastReview: daysAgo(21) },
  { id: "AI-12", feature: "Bed and OT flow forecast", purpose: "Forecasts discharges and bed demand for the next 24 hours.", sources: "Admissions, OT list, bed board", owner: "Arvind Prasad, Command Centre", risk: "Medium", status: "Live in pilot", lastReview: daysAgo(5) },
  { id: "AI-13", feature: "Diet plan draft", purpose: "Drafts a diet plan from the diagnosis and labs. The dietician approves.", sources: "Diagnosis, labs, diet orders", owner: null, risk: "Low", status: "Shadow mode", lastReview: daysAgo(18) },
  { id: "AI-14", feature: "Front desk document reader", purpose: "Reads ID and insurance cards into the registration form; staff confirm each field.", sources: "Scanned ID and e-card", owner: "Priya Nair, Front Office", risk: "Low", status: "Live in pilot", lastReview: daysAgo(7) },
];

export const riskNote = "Risk follows the book's framework: Low = drafts and admin a person signs off; Medium = affects the order or content of care, with a named reviewer; High = could change a clinical decision, so it runs in shadow mode until locally validated.";

export const flaggedErrors = [
  { id: "fl-1", at: hoursAgo(3), by: "Sister Mary Thomas", cohort: "nurse" as Cohort, feature: "SBAR shift handover", reason: "Wrong or missing fact", detail: "Draft said the last insulin dose was at 08:00; the chart shows 07:15.", status: "Fixed in prompt" },
  { id: "fl-2", at: hoursAgo(9), by: "Farhan Ali", cohort: "pharmacy" as Cohort, feature: "Prescription safety check", reason: "Missed an interaction", detail: "Did not flag clarithromycin with atorvastatin 80 mg.", status: "Rule added" },
  { id: "fl-3", at: hoursAgo(27), by: "Dr Ananya Rao", cohort: "doctor" as Cohort, feature: "Discharge summary draft", reason: "Wrong medicine or dose", detail: "Listed metformin 1 g twice daily; the chart says 500 mg twice daily.", status: "Under review" },
  { id: "fl-4", at: hoursAgo(50), by: "Suresh Kumar", cohort: "insurance" as Cohort, feature: "Coding assistant", reason: "Not supported by the source", detail: "Suggested a COPD code from “ex-smoker with wheeze”.", status: "Fixed in prompt" },
];
