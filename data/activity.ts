import { MODEL_LABEL } from "@/data/personas";
import { minsAgo, shortHash } from "@/lib/format";
import type { AuditAction, AuditEvent, Cohort, Task } from "@/lib/types";

// Seed tasks and audit events, so the demo opens on a hospital that is already in use.

export function seedTasks(): Task[] {
  const t = (id: string, fromCohort: Cohort, fromName: string, toCohort: Cohort, text: string, mins: number, patientId?: string, status: Task["status"] = "open"): Task => ({
    id, fromCohort, fromName, toCohort, text, patientId, status, createdAt: minsAgo(mins),
  });
  return [
    t("task-seed-1", "caseworker", "Rahul Menon", "doctor", "Discharge summary needed for Ramesh Babu (bed 04): family is waiting", 42, "P002"),
    t("task-seed-2", "insurance", "Suresh Kumar", "doctor", "HbA1c report needed for Lakshmi Devi's pre-auth (Orbit rule 4.2)", 95, "P001"),
    t("task-seed-3", "surgeon", "Dr Vikram Shetty", "insurance", "Pre-auth still pending for Sunita Sharma: OT slot at 11:30 am", 70, "P008"),
    t("task-seed-4", "caseworker", "Rahul Menon", "insurance", "Final approval needed for Ramesh Babu once the summary is signed", 40, "P002"),
    t("task-seed-5", "nurse", "Sister Mary Thomas", "pharmacy", "Discharge medicines for bed 07 (Fatima Begum) to be sent to the ward", 65, "P003"),
    t("task-seed-6", "surgeon", "Dr Vikram Shetty", "pharmacy", "2.4 mm volar locking plate (left) not in OT store for Kavitha Rajan", 120, "P010"),
    t("task-seed-7", "frontdesk", "Priya Nair", "doctor", "Patient message marked urgent: chest pain reported on WhatsApp, please call back", 18),
    t("task-seed-8", "pharmacy", "Farhan Ali", "doctor", "Please confirm: Diclofenac ordered for Mohammed Rafiq, who is on warfarin", 22, "P006"),
    t("task-seed-9", "doctor", "Dr Ananya Rao", "caseworker", "Fatima Begum fit for discharge today: please start PM-JAY closure", 90, "P003"),
    t("task-seed-10", "operations", "Arvind Prasad", "support", "Bed 3B-04 will need cleaning after discharge this afternoon", 30, "P002"),
    t("task-seed-11", "diagnostics", "Kiran Kumar", "nurse", "Recollect sample for bed 09: previous sample haemolysed", 50, "P005"),
    t("task-seed-12", "doctor", "Dr Ananya Rao", "dietician", "Diabetic diet plan for Lakshmi Devi (bed 12)", 200, "P001", "done"),
  ];
}

export function seedAudit(): AuditEvent[] {
  const rows: [number, string, Cohort, AuditAction, string, string, string[], string?][] = [
    [12, "Vaidya AI", "pharmacy", "suggested", "rx-1", "Prescription check · Mohammed Rafiq", ["Sunrise Hospital Formulary"], "Flagged warfarin + diclofenac interaction"],
    [25, "Sister Mary Thomas", "nurse", "approved", "chart-P012", "Voice chart entry · Shanthamma", [], undefined],
    [31, "Vaidya AI", "insurance", "suggested", "preauth-CLM-1001", "Pre-auth check · Lakshmi Devi", ["Orbit Health Insurance policy wording"], "Readiness 70: 2 rules failed"],
    [48, "Dr Ananya Rao", "doctor", "edited", "note-P021", "Consultation note · Padma Subramaniam", ["Scribe transcript"], "Changed amlodipine dose"],
    [49, "Dr Ananya Rao", "doctor", "approved", "note-P021", "Consultation note · Padma Subramaniam", ["Scribe transcript"], undefined],
    [66, "Farhan Ali", "pharmacy", "flagged", "rx-7", "Prescription read · handwritten", ["Photo of prescription"], "Wrong fact: brand misread"],
    [80, "Suresh Kumar", "insurance", "approved", "reply-CLM-1006", "Insurer query reply · Thomas Mathew", ["Case sheet", "ClearPath TPA guidelines"], undefined],
    [102, "Rahul Menon", "caseworker", "approved", "family-P003", "Family update · Fatima Begum", ["Nursing chart"], undefined],
    [130, "Dr Vikram Shetty", "surgeon", "approved", "who-OT-0", "WHO checklist · Mallika Shenoy", [], "All three steps confirmed"],
    [155, "Vaidya AI", "frontdesk", "suggested", "thread-4", "Patient message reply", ["Front office FAQ"], "Routine question answered by agent"],
    [170, "Priya Nair", "frontdesk", "edited", "reg-P025", "Registration extract · Nirmala Joshi", ["Aadhaar scan"], "Corrected date of birth"],
    [200, "Sister Anita D'Souza", "icu", "rejected", "flag-I4-2", "Deterioration flag · Meenakshi Iyer", ["Vitals feed"], "Dismissed: artefact during suction"],
    [240, "Dr Nandini Bhat", "diagnostics", "edited", "rad-3", "CT chest report · Meenakshi Iyer", ["Dictation"], undefined],
    [260, "Shruti Patil", "dietician", "approved", "diet-P003", "Diet plan · Fatima Begum", ["Lab results"], undefined],
    [300, "Suresh Kumar", "insurance", "flagged", "coding-CLM-1009", "Code suggestion · Rekha Nambiar", ["Discharge summary"], "Wrong code: package mismatch"],
    [360, "Dr Ananya Rao", "doctor", "rejected", "note-P026", "Consultation note · Prakash Naik", ["Scribe transcript"], "Transcript cut short; re-dictated"],
    [420, "Ramesh Gowda", "stores", "approved", "merge-7", "Item master merge · nitrile gloves M", ["Item master"], undefined],
    [480, "Arvind Prasad", "operations", "approved", "bed-suggest-12", "Bed suggestion · ER patient", ["Bed board"], undefined],
    [60 * 20, "Dr Arjun Menon", "doctor", "approved", "cath-P013", "Cath lab report · Gopal Reddy", ["Structured findings"], undefined],
    [60 * 21, "Farhan Ali", "pharmacy", "overridden", "rx-3", "Dose alert · paediatric", ["Sunrise Hospital Formulary"], "Override: weight-based dose confirmed with doctor"],
    [60 * 23, "Sister Mary Thomas", "nurse", "edited", "sbar-P004", "SBAR handover · Suresh Patil", ["Shift entries"], undefined],
    [60 * 26, "Suresh Kumar", "insurance", "approved", "preauth-CLM-1004", "Pre-auth · Venkatesh Murthy", ["Orbit Health Insurance policy wording"], "Sent at readiness 100"],
    [60 * 28, "Rahul Menon", "caseworker", "edited", "followup-12", "Follow-up message (Kannada)", ["Discharge summary"], undefined],
    [60 * 30, "Dr Kavya Reddy", "doctor", "approved", "tb-2", "TB notification form", ["Lab report"], undefined],
    [60 * 44, "Kiran Kumar", "diagnostics", "acknowledged", "crit-K-11", "Critical value · potassium 6.4", ["LIS result"], "Acknowledged by resident in 9 min"],
    [60 * 47, "Dr Ananya Rao", "doctor", "flagged", "dc-P031", "Discharge summary draft", ["Medication chart"], "Missing information: allergy not listed"],
    [60 * 50, "Priya Nair", "frontdesk", "approved", "reg-P033", "Registration extract", ["Insurance card scan"], undefined],
    [60 * 52, "Farhan Ali", "pharmacy", "approved", "import-PO-2291", "HS code suggestion · infusion pump", ["Customs tariff"], undefined],
    [60 * 70, "Dr Vikram Shetty", "surgeon", "edited", "opnote-OT-9", "Operation note", ["Dictation"], "Corrected implant batch number"],
    [60 * 72, "Sister Mary Thomas", "nurse", "flagged", "sbar-P009", "SBAR handover draft", ["Shift entries"], "Missing information: overdue antibiotic"],
  ];
  const events: AuditEvent[] = [];
  let prev = "genesis";
  // Build oldest → newest so each hash chains to the one before it, then return newest first.
  for (const [mins, actor, cohort, action, targetId, target, sources, note] of [...rows].reverse()) {
    const base = { id: `au-seed-${targetId}-${action}`, at: minsAgo(mins), actor, cohort, action, targetId, target, model: MODEL_LABEL, sources, note };
    const hash = shortHash(prev + JSON.stringify({ ...base, at: mins }));
    prev = hash;
    events.push({ ...base, hash });
  }
  return events.reverse();
}
