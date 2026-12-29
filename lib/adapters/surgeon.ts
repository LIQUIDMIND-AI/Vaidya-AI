// Surgeon workspace adapter (SUR-01..04, POST-01/02).
// Mock now; in the pilot this reads the OT schedule, stores and the follow-up service.

import { OT_CHECKS, otCases, type OTCase } from "@/data/ot";
import { patients } from "@/data/patients";
import { dictations, homeCheckins, implantPlans, pathways, recoveryPatients, whoChecklist, type HomeCheckin, type ImplantPlan, type Milestone, type RecoveryPatient, type WhoStep } from "@/data/surgeon";
import type { Citation } from "@/lib/types";
import { cite } from "./knowledge";

export type MilestoneState = "done" | "missed" | "due" | "upcoming";

export interface RecoveryRow extends RecoveryPatient {
  pathwayName: string;
  days: number;
  milestones: (Milestone & { state: MilestoneState; why?: string })[];
  behind: boolean;
}

export type FollowBucket = "well" | "call" | "flag";

export interface FollowUpRow extends HomeCheckin {
  bucket: FollowBucket;
  /** The fixed rule that put the check-in in this column. */
  reason: string;
  patientId?: string;
}

export interface SurgeonCase {
  case: OTCase;
  who: WhoStep[];
  dictation: { speaker: string; text: string }[];
  plan: ImplantPlan;
  capCitation?: Citation;
}

/** Fixed sorting rules for home check-ins (not AI). */
function bucketFor(h: HomeCheckin): { bucket: FollowBucket; reason: string } {
  const pain = h.pain[h.pain.length - 1];
  if (h.symptoms.length) return { bucket: "flag", reason: `Patient reported: ${h.symptoms.join(", ").toLowerCase()}` };
  if (pain >= 7) return { bucket: "flag", reason: `Pain score ${pain} of 10` };
  if (h.missedCheckins >= 2) return { bucket: "call", reason: `No check-in for ${h.missedCheckins} days` };
  if (h.exercise.done < h.exercise.total / 2) return { bucket: "call", reason: `Exercises: ${h.exercise.done} of ${h.exercise.total} sets done` };
  return { bucket: "well", reason: "Pain steady or falling, exercises done" };
}

export const surgeonApi = {
  checks: OT_CHECKS,

  async cases(): Promise<OTCase[]> {
    return otCases;
  },

  async caseDetail(caseId: string): Promise<SurgeonCase | null> {
    const c = otCases.find((x) => x.id === caseId);
    const p = c && patients.find((x) => x.id === c.patientId);
    const plan = implantPlans.find((x) => x.caseId === caseId);
    if (!c || !p || !plan) return null;
    return {
      case: c,
      who: whoChecklist(c, p),
      dictation: dictations[caseId] ?? [],
      plan,
      capCitation: plan.capSource ? cite(plan.capSource[0], plan.capSource[1]) : undefined,
    };
  },

  async recovery(): Promise<RecoveryRow[]> {
    return recoveryPatients.map((r) => {
      const path = pathways[r.pathway];
      const milestones = path.milestones.map((m) => {
        const state: MilestoneState = r.done.includes(m.id) ? "done" : m.day < r.pod ? "missed" : m.day === r.pod ? "due" : "upcoming";
        return { ...m, state, why: r.missedWhy?.[m.id] };
      });
      return { ...r, pathwayName: path.name, days: path.days, milestones, behind: milestones.some((m) => m.state === "missed") };
    });
  },

  async followUps(): Promise<FollowUpRow[]> {
    return homeCheckins.map((h) => ({ ...h, ...bucketFor(h), patientId: h.sharedName ? patients.find((p) => p.name === h.sharedName)?.id : undefined }));
  },
};
