"use client";

// React hooks over the adapters. Screens never read /data directly: they call an adapter
// through useQuery, which refetches whenever any workspace writes to the shared store.

import { useEffect, useMemo, useReducer, useRef } from "react";
import { patientById } from "@/data/patients";
import { useDemo } from "@/lib/store/demo";
import type { Cohort, Patient, Task } from "@/lib/types";
import { data, searchPatients, withLiveTimeline } from "./data";

const cache = new Map<string, unknown>();

/**
 * Fetch through an adapter. Returns undefined on the very first load, then cached data.
 *   const claims = useQuery("claims", () => data.claims());
 */
export function useQuery<T>(key: string, fn: () => Promise<T>): T | undefined {
  const version = useDemo((s) => s.version);
  const [, force] = useReducer((x: number) => x + 1, 0);
  const fnRef = useRef(fn);
  fnRef.current = fn;
  useEffect(() => {
    let live = true;
    fnRef.current().then((v) => {
      cache.set(key, v);
      if (live) force();
    });
    return () => {
      live = false;
    };
  }, [key, version]);
  return cache.get(key) as T | undefined;
}

/** All patients (with live timelines). Synchronous because the mock is local. */
export function usePatients(q?: string): Patient[] {
  const version = useDemo((s) => s.version);
  return useMemo(() => searchPatients(q), [q, version]); // eslint-disable-line react-hooks/exhaustive-deps
}

export function usePatient(id: string | null | undefined): Patient | undefined {
  const added = useDemo((s) => (id ? s.timeline[id] : undefined));
  return useMemo(() => {
    const p = patientById(id);
    return p ? withLiveTimeline(p) : undefined;
  }, [id, added]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Tasks other cohorts have sent to this one. */
export function useTasksFor(cohort: Cohort): Task[] {
  const tasks = useDemo((s) => s.tasks);
  return useMemo(() => tasks.filter((t) => t.toCohort === cohort), [tasks, cohort]);
}

export { data };
