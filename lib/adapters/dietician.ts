// Dietician adapter (DIET-01, DIET-02). Mock now; in the pilot this reads admissions, the nursing
// assessment and lab results from the HIS through the Data service.
import { planBasis, screeningSeed, SCREENING_QUESTIONS, SCREENING_TARGET_HOURS, type FoodHabit, type PlanBasis, type PlanLab, type ScreeningSeed } from "@/data/dietician";
import { patientById } from "@/data/patients";

export interface ScreeningRow {
  id: string;
  patientId?: string;
  name: string;
  age: number;
  sex: "M" | "F";
  ward: string;
  bed: string;
  diagnosis: string;
  doctor: string;
  allergies: string[];
  admittedAt: string;
  /** When the 24-hour screening window closes. */
  dueAt: string;
  habit: FoodHabit;
  nurseNote: string;
  prefill: ScreeningSeed["prefill"];
  screened?: ScreeningSeed["screened"];
}

function toRow(s: ScreeningSeed): ScreeningRow | null {
  const p = patientById(s.patientId);
  const admittedAt = s.admittedAt ?? p?.admittedOn;
  if (!admittedAt) return null;
  const base = p
    ? { name: p.name, age: p.age, sex: p.sex, ward: p.ward ?? "", bed: p.bed ?? "", diagnosis: p.diagnosis ?? "", doctor: p.doctor ?? "", allergies: p.allergies }
    : s.extra
      ? { ...s.extra, allergies: [] as string[] }
      : null;
  if (!base) return null;
  return { id: s.id, patientId: s.patientId, ...base, admittedAt, dueAt: new Date(Date.parse(admittedAt) + SCREENING_TARGET_HOURS * 3_600_000).toISOString(), habit: s.habit, nurseNote: s.nurseNote, prefill: s.prefill, screened: s.screened };
}

export const dieticianApi = {
  screening: async (): Promise<ScreeningRow[]> => screeningSeed.map(toRow).filter((r): r is ScreeningRow => r !== null),
  plans: async (): Promise<PlanBasis[]> => planBasis,
  questions: async () => SCREENING_QUESTIONS,
};

export type { FoodHabit, PlanBasis, PlanLab };
