// Front desk adapter (FD-01 … FD-04). Mock now; in the pilot these calls go to the HIS queue,
// the messaging rails (WhatsApp Business API) and the appointment calendar.

import { appointmentSeed, deskDoctors, duplicateReasons, existingRecord, inboxStats, otherRooms, queueSeed, registeredSeed, sampleSets, slotTimes, threads } from "@/data/frontdesk";
import { patientById } from "@/data/patients";
import type { Appointment, DeskDoctor, QueueSeed, SampleSet, Thread } from "@/data/frontdesk";
import { sleep } from "./stream";

export type { Appointment, ChatMessage, DeskDoctor, QueueSeed, QueueStatus, SampleDoc, SampleDocKind, SampleSet, Thread, ThreadTag } from "@/data/frontdesk";
export { EMERGENCY_LINE } from "@/data/frontdesk";

export interface QueueEntry extends QueueSeed {
  name: string;
  doctor: string;
  department: string;
  room: string;
  reason: string;
}

export type ExistingRecord = typeof existingRecord & { uhid: string };
export interface Registered {
  uhid: string;
  name: string;
  patientId?: string;
  at: string;
  docs: number;
}

export const apptKey = (doctorId: string, time: string) => `${doctorId}@${time}`;

export const frontdeskApi = {
  async queue(): Promise<QueueEntry[]> {
    await sleep(60);
    return queueSeed.map((q) => {
      const p = patientById(q.patientId)!;
      const doctor = p.doctor ?? "Duty doctor";
      return { ...q, name: p.name, doctor, department: p.department ?? "General Medicine", room: deskDoctors.find((d) => d.name === doctor)?.room ?? otherRooms[doctor] ?? "OPD", reason: p.diagnosis ?? "" };
    });
  },
  async inboxStats() {
    await sleep(40);
    return inboxStats;
  },
  async threads(): Promise<Thread[]> {
    await sleep(60);
    return threads;
  },
  async calendar(): Promise<{ doctors: DeskDoctor[]; slots: typeof slotTimes; appointments: Record<string, Appointment> }> {
    await sleep(60);
    const appointments: Record<string, Appointment> = {};
    for (const a of appointmentSeed) {
      const p = patientById(a.patientId);
      appointments[apptKey(a.doctorId, a.time)] = { ...a, name: p?.name ?? a.name, reason: a.reason ?? p?.diagnosis };
    }
    return { doctors: deskDoctors, slots: slotTimes, appointments };
  },
  async samples(): Promise<{ sets: SampleSet[]; existing: ExistingRecord; duplicateReasons: string[]; recent: Registered[] }> {
    await sleep(40);
    const p = patientById(existingRecord.patientId)!;
    return { sets: sampleSets, existing: { ...existingRecord, uhid: p.uhid }, duplicateReasons, recent: registeredSeed };
  },
};
