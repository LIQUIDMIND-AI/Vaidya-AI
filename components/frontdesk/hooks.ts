"use client";

// Shared state for the Front desk screens (FD-01 … FD-03): the queue, the inbox and the calendar
// all read the same persisted facts, so a slot booked from a chat shows up on the calendar.

import { useEffect, useMemo, useState } from "react";
import { apptKey, frontdeskApi, type Appointment, type ChatMessage, type QueueEntry, type QueueStatus, type Thread, type ThreadTag } from "@/lib/adapters/frontdesk";
import { useQuery } from "@/lib/adapters/hooks";
import { useShared } from "@/lib/store/demo";

/** Re-render on a timer so waiting times tick. */
export function useNow(everyMs = 1000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), everyMs);
    return () => clearInterval(t);
  }, [everyMs]);
  return now;
}

/** "12:05" from a number of elapsed milliseconds (minutes:seconds). */
export function waitClock(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** "09:30" → "9:30 am". */
export function slotLabel(time: string): string {
  const [h, m] = time.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

/* ---------------------------------- Queue (FD-01) ---------------------------------------- */

type QueueMoves = Record<string, { status: QueueStatus; since: string }>;

export function useQueue() {
  const seed = useQuery("frontdesk:queue", () => frontdeskApi.queue());
  const [moves, setMoves] = useShared<QueueMoves>("frontdesk:queue", {});
  const queue = useMemo<QueueEntry[] | undefined>(() => seed?.map((e) => ({ ...e, ...(moves[e.patientId] ?? {}) })), [seed, moves]);
  const move = (changes: { patientId: string; status: QueueStatus }[]) => {
    const since = new Date().toISOString();
    setMoves((prev) => ({ ...prev, ...Object.fromEntries(changes.map((c) => [c.patientId, { status: c.status, since }])) }));
  };
  return { queue, move };
}

/* -------------------------------- Calendar (FD-03) --------------------------------------- */

type ApptOverrides = Record<string, Appointment | null>;

export function useAppointments() {
  const cal = useQuery("frontdesk:calendar", () => frontdeskApi.calendar());
  const [overrides, setOverrides] = useShared<ApptOverrides>("frontdesk:appointments", {});
  const appointments = useMemo(() => {
    if (!cal) return undefined;
    const all: Record<string, Appointment> = { ...cal.appointments };
    for (const [k, v] of Object.entries(overrides)) {
      if (v === null) delete all[k];
      else all[k] = v;
    }
    return all;
  }, [cal, overrides]);
  const book = (a: Appointment) => setOverrides((prev) => ({ ...prev, [apptKey(a.doctorId, a.time)]: a }));
  const patch = (key: string, p: Partial<Appointment>) => {
    const cur = appointments?.[key];
    if (cur) setOverrides((prev) => ({ ...prev, [key]: { ...cur, ...p } }));
  };
  const patchMany = (keys: string[], p: Partial<Appointment>) =>
    setOverrides((prev) => ({ ...prev, ...Object.fromEntries(keys.filter((k) => appointments?.[k]).map((k) => [k, { ...appointments![k], ...p }])) }));
  const cancel = (key: string) => setOverrides((prev) => ({ ...prev, [key]: null }));
  return { doctors: cal?.doctors, slots: cal?.slots, appointments, book, patch, patchMany, cancel };
}

/* ---------------------------------- Inbox (FD-02) ---------------------------------------- */

export type LiveTag = ThreadTag | "resolved";

export interface ThreadState {
  extra?: ChatMessage[];
  tag?: LiveTag;
  called?: boolean;
  handed?: boolean;
}

export interface LiveThread extends Thread {
  liveTag: LiveTag;
  all: ChatMessage[];
  state: ThreadState;
}

export function useThreads() {
  const seed = useQuery("frontdesk:threads", () => frontdeskApi.threads());
  const [states, setStates] = useShared<Record<string, ThreadState>>("frontdesk:threads", {});
  const threads = useMemo<LiveThread[] | undefined>(
    () =>
      seed?.map((t) => {
        const state = states[t.id] ?? {};
        return { ...t, state, liveTag: state.tag ?? t.tag, all: [...t.messages, ...(state.extra ?? [])] };
      }),
    [seed, states],
  );
  const update = (id: string, fn: (s: ThreadState) => ThreadState) => setStates((prev) => ({ ...prev, [id]: fn(prev[id] ?? {}) }));
  const append = (id: string, messages: Omit<ChatMessage, "id" | "at">[], patch: Partial<ThreadState> = {}) =>
    update(id, (s) => ({
      ...s,
      ...patch,
      extra: [...(s.extra ?? []), ...messages.map((m, i) => ({ ...m, id: `x${Date.now()}-${i}`, at: new Date().toISOString() }))],
    }));
  return { threads, update, append };
}

/** Threads a person still has to act on. */
export const needsAction = (t: LiveThread) => t.liveTag === "needs-staff" || (t.liveTag === "urgent" && !t.state.handed);
