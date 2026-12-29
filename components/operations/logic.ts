// FLOW-01, FLOW-03: pure helpers for Flow Master. No React here, so the live board and the
// drill copy share exactly the same rules.

import { BED_STATUS_LABEL, TRIAGE, bedTypeLabel, type Bed, type BedStatus, type BedType, type Occupant, type Sex, type Triage, type Unit } from "@/data/operations";
import { K } from "@/lib/store/keys";

/** Anyone who needs a bed: an ER patient, a drill arrival or an OT case. */
export interface Candidate {
  id: string;
  name: string;
  age: number;
  sex: Sex;
  triage?: Triage;
  needs: BedType;
  isolation?: string;
  team: string;
}

export type ReasonKind = "type" | "gender" | "isolation" | "team";
export interface Reason {
  kind: ReasonKind;
  label: string;
}
export interface Suggestion {
  bed: Bed;
  unit: Unit;
  score: number;
  reasons: Reason[];
}

const STATUSES: BedStatus[] = ["occupied", "discharge", "cleaning", "ready", "held"];
export const isBedStatus = (v: unknown): v is BedStatus => typeof v === "string" && (STATUSES as string[]).includes(v);

export function genderLabel(u: Unit): string {
  if (u.gender === "F") return "Female ward";
  if (u.gender === "M") return "Male ward";
  if (u.gender === "Single") return u.type === "private" || u.type === "isolation" ? "Single room" : "Single cubicle";
  return "Mixed ward";
}

/** Why a bed is not the right bed for this patient. Empty list = right bed. */
export function placementIssues(bed: Bed, unit: Unit, c: Candidate): string[] {
  const issues: string[] = [];
  if (c.isolation && bed.type !== "isolation") issues.push(`${c.name} needs an isolation room (${c.isolation.toLowerCase()}). ${bed.id} is not an isolation room.`);
  else if (bed.type !== c.needs) issues.push(`${c.name} needs ${article(bedTypeLabel(c.needs))} bed. ${bed.id} is ${article(bedTypeLabel(bed.type))} bed.`);
  if ((unit.gender === "F" || unit.gender === "M") && unit.gender !== c.sex) issues.push(`${unit.name} is a ${unit.gender === "F" ? "female" : "male"} ward.`);
  return issues;
}

const article = (label: string) => (/^(I|H)[A-Z]/.test(label) || /^[AEIOU]/i.test(label) ? `an ${label}` : `a ${label}`);

/** FLOW-03: the best ready beds for a patient, with the reasons shown to the bed manager. */
export function suggestBeds(beds: Bed[], units: Map<string, Unit>, c: Candidate, n = 3): Suggestion[] {
  const out: Suggestion[] = [];
  for (const bed of beds) {
    if (bed.status !== "ready" || bed.type !== c.needs) continue;
    const unit = units.get(bed.unit)!;
    if ((unit.gender === "F" || unit.gender === "M") && unit.gender !== c.sex) continue;
    const reasons: Reason[] = [{ kind: "type", label: `${bedTypeLabel(bed.type)} bed` }];
    let score = 100;
    if (c.isolation) reasons.push({ kind: "isolation", label: `Isolation: ${c.isolation.toLowerCase()}` });
    reasons.push({ kind: "gender", label: genderLabel(unit) });
    score += unit.gender === c.sex ? 20 : unit.gender === "Single" ? 16 : 12;
    if (unit.teams.includes(c.team)) {
      reasons.push({ kind: "team", label: `Near ${c.team} team` });
      score += 25;
    }
    // Small, stable tie-breaks: beds that have been ready longest go first.
    score += Math.min(5, (Date.now() - new Date(bed.since || Date.now()).getTime()) / 60_000 / 36) - bed.n / 1000;
    out.push({ bed, unit, score, reasons });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, n);
}

/** Queue order: triage category first, then longest wait. The game never changes this. */
export function triageOrder<T extends { triage: Triage }>(list: T[], waited: (t: T) => number): T[] {
  return [...list].sort((a, b) => TRIAGE[a.triage].rank - TRIAGE[b.triage].rank || waited(b) - waited(a));
}

/** BR-19: a higher-priority patient who needs the same bed type and is still waiting. */
export function aheadInTriage<T extends Candidate>(queue: T[], c: Candidate): T | undefined {
  if (!c.triage) return undefined;
  const rank = TRIAGE[c.triage].rank;
  return queue.find((q) => q.id !== c.id && q.triage && TRIAGE[q.triage].rank < rank && q.needs === c.needs);
}

export interface PlacedPatient extends Occupant {
  erId: string;
  at: string;
}

/**
 * The board every workspace agrees on: the bed system's census plus today's shared overrides
 * (K.bedStatus), placements made here and post-op holds. Untouched beds keep their identity.
 */
export function applyLive(base: Bed[], kv: Record<string, unknown>, placed: Record<string, PlacedPatient>, holdLabels: Record<string, string>, since: Record<string, string>): Bed[] {
  return base.map((b) => {
    const o = kv[K.bedStatus(b.id)];
    const status = isBedStatus(o) ? o : b.status;
    const p = placed[b.id];
    if (status === b.status && !p && !since[b.id] && (status !== "held" || !holdLabels[b.id] || holdLabels[b.id] === b.heldFor)) return b;
    const hasPatient = status === "occupied" || status === "discharge";
    return {
      ...b,
      status,
      since: since[b.id] ?? (status === b.status ? b.since : ""),
      occupant: hasPatient ? (p ?? b.occupant) : undefined,
      heldFor: status === "held" ? (holdLabels[b.id] ?? b.heldFor ?? "Post-op patient (held by the bed manager)") : undefined,
      waitingOn: status === "discharge" ? (b.waitingOn ?? "Discharge paperwork") : undefined,
    };
  });
}

export interface TypeCount {
  total: number;
  occupied: number;
  ready: number;
  cleaning: number;
  held: number;
  discharge: number;
}

export function countByType(beds: Bed[]): Record<BedType, TypeCount> {
  const out = {} as Record<BedType, TypeCount>;
  for (const b of beds) {
    const c = (out[b.type] ??= { total: 0, occupied: 0, ready: 0, cleaning: 0, held: 0, discharge: 0 });
    c.total += 1;
    if (b.status === "occupied" || b.status === "discharge") c.occupied += 1;
    if (b.status === "discharge") c.discharge += 1;
    if (b.status === "ready") c.ready += 1;
    if (b.status === "cleaning") c.cleaning += 1;
    if (b.status === "held") c.held += 1;
  }
  return out;
}

export const statusLabel = (s: BedStatus) => BED_STATUS_LABEL[s];
