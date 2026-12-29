"use client";

// SUR-01: OT board. Today's cases, each with a readiness ring built from 6 checks.
// A missing check is shown in red with a "Send to" action that creates a task for the team that owns it.

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check, Clock, MapPin, Send, Syringe } from "lucide-react";
import { TaskInbox, WorkspaceHeader } from "@/components/game/home";
import { Panel, Ring, StatusPill, scoreTone } from "@/components/kit";
import { PatientLink, payerLabel } from "@/components/patient/patient-drawer";
import { Button } from "@/components/ui/button";
import { OT_CHECKS, type OTCase, type OTCheckKey } from "@/data/ot";
import { usePatients, useQuery } from "@/lib/adapters/hooks";
import { surgeonApi } from "@/lib/adapters/surgeon";
import { fmtDuration, fmtTime, timeAgo } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import type { Patient } from "@/lib/types";
import { cn } from "@/lib/utils";

export type RoutedGaps = Record<string, { at: string; to: string }>;
export const ROUTED_KEY = "surgeon:gapsRouted";
export const gapKey = (caseId: string, check: OTCheckKey) => `${caseId}:${check}`;

export function readiness(c: OTCase) {
  const ok = OT_CHECKS.filter((k) => c.checks[k.key].ok).length;
  return { ok, total: OT_CHECKS.length, pct: Math.round((ok / OT_CHECKS.length) * 100) };
}

export function OTBoard() {
  const cases = useQuery("surgeon:cases", () => surgeonApi.cases());
  const patients = usePatients();
  const [routed, setRouted] = useShared<RoutedGaps>(ROUTED_KEY, {});

  const gaps = (cases ?? []).flatMap((c) => OT_CHECKS.filter((k) => !c.checks[k.key].ok).map((k) => gapKey(c.id, k.key)));
  const openGaps = gaps.filter((g) => !routed[g]).length;
  const ready = (cases ?? []).filter((c) => readiness(c).pct === 100).length;

  const route = (c: OTCase, key: OTCheckKey, p: Patient) => {
    const meta = OT_CHECKS.find((k) => k.key === key)!;
    const check = c.checks[key];
    useDemo.getState().addTask({ toCohort: meta.owner, patientId: p.id, text: check.taskText ?? `OT today ${fmtTime(c.time)}: "${meta.label}" is missing for ${p.name} (${c.procedure}).` });
    useDemo.getState().addTimeline(p.id, `OT readiness gap sent to ${meta.ownerLabel}: ${meta.label.toLowerCase()} (${check.note ?? "missing"})`);
    setRouted((prev) => ({ ...prev, [gapKey(c.id, key)]: { at: new Date().toISOString(), to: meta.ownerLabel } }));
    useGame.getState().track("ot.gapRouted");
  };

  return (
    <div>
      <WorkspaceHeader
        waiting={openGaps}
        waitingLabel="Pre-op gaps to route"
        waitingHint={openGaps ? "on today's OT list" : "all sent to the right team"}
        subtitle="Today's OT list with every pre-op check in one place. Send a gap to the team that owns it, before it delays the case."
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Panel
          title="Today's OT list"
          description={cases ? `${cases.length} cases · ${ready} ready · ${gaps.length} with a gap` : "Loading the OT schedule"}
          action={
            <StatusPill tone={openGaps ? "danger" : "success"}>
              {openGaps ? `${openGaps} ${openGaps === 1 ? "gap" : "gaps"} not yet sent` : "No open gaps"}
            </StatusPill>
          }
          flush
          data-testid="ot-board"
        >
          {!cases ? (
            <div className="space-y-3 p-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-24 animate-pulse rounded-xl bg-muted/60" />
              ))}
            </div>
          ) : (
            <ol className="divide-y divide-border/70">
              {cases.map((c, i) => {
                const p = patients.find((x) => x.id === c.patientId);
                if (!p) return null;
                return <CaseRow key={c.id} c={c} p={p} index={i} routed={routed} onRoute={(k) => route(c, k, p)} />;
              })}
            </ol>
          )}
        </Panel>

        <div className="space-y-5">
          <TaskInbox />
          <Panel title="How readiness is worked out" description="Six checks, read from the record. Each is one sixth of the ring. A gap goes to the team shown.">
            <ul className="space-y-2">
              {OT_CHECKS.map((k) => (
                <li key={k.key} className="flex items-center justify-between gap-3 text-[13px]">
                  <span className="flex items-center gap-2">
                    <Check aria-hidden className="size-3.5 text-success" />
                    {k.label}
                  </span>
                  <span className="shrink-0 text-[11px] text-muted-foreground">{k.ownerLabel}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}

function CaseRow({ c, p, index, routed, onRoute }: { c: OTCase; p: Patient; index: number; routed: RoutedGaps; onRoute: (k: OTCheckKey) => void }) {
  const r = readiness(c);
  const missing = OT_CHECKS.filter((k) => !c.checks[k.key].ok);
  const href = `/surgeon/case/${c.id}`;
  return (
    <motion.li
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
      data-testid="ot-case"
      data-case={c.id}
      className="px-4 py-4 md:px-5"
    >
      <div className="flex items-start gap-4">
        {/* Time and theatre */}
        <div className="w-[72px] shrink-0 pt-0.5">
          <p className="tabular text-[15px] leading-tight font-semibold">{fmtTime(c.time)}</p>
          <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
            <MapPin aria-hidden className="size-3" /> {c.theatre}
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
            <Clock aria-hidden className="size-3" /> {fmtDuration(c.durationMins)}
          </p>
        </div>

        {/* Case */}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <Link href={href} className="text-[15px] leading-snug font-semibold text-foreground underline-offset-2 hover:text-brand hover:underline">
                {c.procedure}
              </Link>
              <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[13px] text-muted-foreground">
                <PatientLink id={p.id} name={p.name} className="text-[13px]" />
                <span>
                  · {p.age} {p.sex} · Bed {p.bed}
                </span>
                <span>· {payerLabel(p)}</span>
              </p>
              <p className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
                <Syringe aria-hidden className="size-3" /> {c.anaesthesia} · {c.anaesthetist}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-[11px] font-medium text-muted-foreground">Readiness</p>
                <p className={cn("text-xs font-semibold", r.pct === 100 ? "text-success" : "text-warning")}>{r.pct === 100 ? "Ready" : `${r.total - r.ok} gap`}</p>
              </div>
              <Ring value={r.pct} size={52} stroke={5} tone={scoreTone(r.pct)} label={`Readiness ${r.ok} of ${r.total} checks`}>
                <span className="text-xs">
                  {r.ok}/{r.total}
                </span>
              </Ring>
            </div>
          </div>

          {/* The six checks */}
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Readiness checks">
            {OT_CHECKS.map((k) => {
              const ok = c.checks[k.key].ok;
              return (
                <li key={k.key} title={c.checks[k.key].note}>
                  {ok ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-foreground/80">
                      <Check aria-hidden className="size-3 text-success" />
                      {k.label}
                    </span>
                  ) : (
                    <StatusPill tone="danger">{k.label}: missing</StatusPill>
                  )}
                </li>
              );
            })}
          </ul>

          {/* Gaps with "Send to" */}
          {missing.map((k) => {
            const sent = routed[gapKey(c.id, k.key)];
            return (
              <div
                key={k.key}
                data-testid="ot-gap"
                data-sent={!!sent}
                className={cn("mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border px-3 py-2.5", sent ? "border-border bg-surface" : "border-danger/25 bg-danger-soft/50")}
              >
                <div className="min-w-0 flex-1">
                  <p className={cn("text-[13px] font-semibold", sent ? "text-foreground" : "text-danger")}>{k.label}: not done</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{c.checks[k.key].note}</p>
                </div>
                {sent ? (
                  <StatusPill tone="info" icon={Send} size="md">
                    Sent to {sent.to} · {timeAgo(sent.at)}
                  </StatusPill>
                ) : (
                  <Button size="lg" onClick={() => onRoute(k.key)} data-testid="ot-send">
                    <Send /> Send to {k.ownerLabel}
                  </Button>
                )}
              </div>
            );
          })}
        </div>

        <Button asChild variant="ghost" size="icon-lg" className="hidden shrink-0 md:inline-flex" aria-label={`Open case: ${c.procedure}`}>
          <Link href={href}>
            <ArrowRight />
          </Link>
        </Button>
      </div>
    </motion.li>
  );
}
