// Nurse workspace adapter (NUR-01..04).
// Mock now; in the pilot this reads the nursing chart and the medication administration record.

import { drafts as handoverDrafts } from "@/data/drafts/nurse";
import { handoverPatients, INCOMING_NURSE, medSeeds, scriptedVoice, slotIso, WARD, wardSeeds, type MedSeed, type VitalsReading, type VoiceEntry } from "@/data/nurse";
import { patients } from "@/data/patients";
import { minsAgo, todayAt } from "@/lib/format";
import type { AIDraft, Patient } from "@/lib/types";
import { withLiveTimeline } from "./data";

export type EwsBand = "low" | "medium" | "high";

export interface Ews {
  score: number;
  band: EwsBand;
  /** The values that added to the score, e.g. "Pulse 114 (+2)". */
  parts: string[];
}

/**
 * Early-warning score from one set of vitals. A fixed, published-style aggregate scoring rule
 * (respiratory rate, oxygen saturation, supplemental oxygen, systolic BP, pulse, temperature).
 * It is a rule, not AI (NUR-01).
 */
export function earlyWarning(v: VitalsReading): Ews {
  const parts: string[] = [];
  let score = 0;
  const add = (pts: number, text: string) => {
    if (pts > 0) {
      score += pts;
      parts.push(`${text} (+${pts})`);
    }
  };
  add(v.rr <= 8 ? 3 : v.rr <= 11 ? 1 : v.rr <= 20 ? 0 : v.rr <= 24 ? 2 : 3, `Resp rate ${v.rr}`);
  add(v.spo2 <= 91 ? 3 : v.spo2 <= 93 ? 2 : v.spo2 <= 95 ? 1 : 0, `SpO2 ${v.spo2}%`);
  add(v.o2 ? 2 : 0, "On oxygen");
  add(v.sys <= 90 ? 3 : v.sys <= 100 ? 2 : v.sys <= 110 ? 1 : v.sys <= 219 ? 0 : 3, `Systolic BP ${v.sys}`);
  add(v.pulse <= 40 ? 3 : v.pulse <= 50 ? 1 : v.pulse <= 90 ? 0 : v.pulse <= 110 ? 1 : v.pulse <= 130 ? 2 : 3, `Pulse ${v.pulse}`);
  add(v.temp <= 35 ? 3 : v.temp <= 36 ? 1 : v.temp <= 38 ? 0 : v.temp <= 39 ? 1 : 2, `Temp ${v.temp.toFixed(1)} °C`);
  return { score, band: score >= 7 ? "high" : score >= 5 ? "medium" : "low", parts };
}

export interface MedDue extends MedSeed {
  due: string;
  /** Time given, for doses charted before the demo starts. */
  seededGivenAt?: string;
}

export interface WardRow {
  patient: Patient;
  short: string;
  latest: VitalsReading;
  vitals: VitalsReading[];
  ews: Ews;
  tasks: { id: string; text: string; due: string }[];
  /** Medicines due up to the end of this hour (including overdue ones). */
  meds: MedDue[];
}

export interface ChartData extends WardRow {
  voice: { phrase: string; entries: VoiceEntry[] };
}

export interface ShiftInfo {
  name: string;
  from: string;
  to: string;
  ward: string;
  incomingNurse: string;
  nextShift: string;
}

const meds = (): MedDue[] => medSeeds.map((m) => ({ ...m, due: slotIso(m.slot, m.minute), seededGivenAt: m.seededGiven ? minsAgo(new Date().getMinutes() + 52) : undefined }));

function row(seed: (typeof wardSeeds)[number]): WardRow | null {
  const p = patients.find((x) => x.id === seed.patientId);
  if (!p) return null;
  const latest = seed.vitals[seed.vitals.length - 1];
  return {
    patient: withLiveTimeline(p),
    short: seed.short,
    latest,
    vitals: seed.vitals,
    ews: earlyWarning(latest),
    tasks: seed.tasks,
    meds: meds().filter((m) => m.patientId === p.id && m.slot <= 0),
  };
}

function voiceFor(r: WardRow): { phrase: string; entries: VoiceEntry[] } {
  const scripted = scriptedVoice[r.patient.id];
  if (scripted) return scripted;
  const v = r.latest;
  const temp = v.temp.toFixed(1);
  return {
    phrase: `Bed ${r.patient.bed}, BP ${v.sys} by ${v.dia}, pulse ${v.pulse}, temperature ${temp}, saturation ${v.spo2}`,
    entries: [
      { id: "bp", kind: "vital", label: "Blood pressure", value: `${v.sys}/${v.dia}`, unit: "mmHg", short: "BP" },
      { id: "pulse", kind: "vital", label: "Pulse", value: String(v.pulse), unit: "/min", short: "pulse" },
      { id: "temp", kind: "vital", label: "Temperature", value: temp, unit: "°C", short: "temp" },
      { id: "spo2", kind: "vital", label: "Oxygen saturation", value: String(v.spo2), unit: "%", short: "SpO2" },
    ],
  };
}

export const nurseApi = {
  async shift(): Promise<ShiftInfo> {
    const h = new Date().getHours();
    const s = h >= 7 && h < 14 ? { name: "Morning shift", from: todayAt(7), to: todayAt(14), nextShift: "Evening shift" } : h >= 14 && h < 21 ? { name: "Evening shift", from: todayAt(14), to: todayAt(21), nextShift: "Night shift" } : { name: "Night shift", from: todayAt(21), to: todayAt(7), nextShift: "Morning shift" };
    return { ...s, ward: WARD, incomingNurse: INCOMING_NURSE };
  },

  /** The 12 patients of the ward, by bed number. */
  async ward(): Promise<WardRow[]> {
    return wardSeeds
      .map(row)
      .filter((r): r is WardRow => r !== null)
      .sort((a, b) => Number(a.patient.bed) - Number(b.patient.bed));
  },

  async chart(patientId: string): Promise<ChartData | null> {
    const seed = wardSeeds.find((s) => s.patientId === patientId);
    const r = seed && row(seed);
    return r ? { ...r, voice: voiceFor(r) } : null;
  },

  async meds(): Promise<(MedDue & { patient: Patient })[]> {
    return meds()
      .map((m) => ({ ...m, patient: patients.find((p) => p.id === m.patientId)! }))
      .filter((m) => m.patient)
      .sort((a, b) => Date.parse(a.due) - Date.parse(b.due));
  },

  async handovers(): Promise<{ patient: Patient; draft: AIDraft; ews: Ews }[]> {
    return handoverPatients.flatMap((id) => {
      const patient = patients.find((p) => p.id === id);
      const draft = handoverDrafts.find((d) => d.patientId === id);
      const seed = wardSeeds.find((s) => s.patientId === id);
      return patient && draft && seed ? [{ patient, draft, ews: earlyWarning(seed.vitals[seed.vitals.length - 1]) }] : [];
    });
  },
};
