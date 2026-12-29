"use client";

// DOC-01: Doctor home (OPD list, inpatients, notes to sign, discharge summaries waiting).
// DOC-05: Ask Vaidya prompts. SPEC-01: specialty switcher.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BedDouble, FileOutput, FilePen, Mic, Sparkles, UserRound } from "lucide-react";
import { Avatar, EmptyState, Panel, StatusPill } from "@/components/kit";
import { Icon } from "@/components/kit/icon";
import { payerLabel } from "@/components/patient/patient-drawer";
import { usePersona } from "@/components/shell/app-shell";
import { Button } from "@/components/ui/button";
import { doctorOf, specialtyIcon, type NoteTemplate, type OpdStatus } from "@/data/doctor";
import { personaForSpecialty, specialtyLabels } from "@/data/personas";
import type { InpatientRow, OpdRow } from "@/lib/adapters/doctor";
import { useQuery } from "@/lib/adapters/hooks";
import { knowledge } from "@/lib/adapters/knowledge";
import { fmtTime, todayAt } from "@/lib/format";
import { useDemo } from "@/lib/store/demo";
import { usePersonaStore } from "@/lib/store/persona";
import { useUI } from "@/lib/store/ui";
import type { Specialty } from "@/lib/types";
import { cn } from "@/lib/utils";
import { OpdStatusPill, PatientName } from "./shared";

const order: Specialty[] = ["general", "cardiology", "pulmonology", "nephrology", "gastroenterology", "ent", "neurology", "orthopaedics"];

/** Change the specialty view: the persona (name, avatar, missions) follows it. */
export function selectSpecialty(s: Specialty) {
  const current = usePersonaStore.getState().personaId;
  const target = personaForSpecialty(s);
  // Leadership browses the views without becoming a doctor.
  if (current === "meera") useDemo.getState().setKV("doctor:viewSpecialty", s);
  else if (target && current !== target.id) usePersonaStore.getState().setPersona(target.id);
}

/* ------------------------------------------------------------------------------------------ */
/* SPEC-01: specialty switcher                                                                 */
/* ------------------------------------------------------------------------------------------ */

export function SpecialtySwitcher({ specialty }: { specialty: Specialty }) {
  const router = useRouter();
  const persona = usePersona();
  const doctor = doctorOf[specialty];
  const pick = (s: Specialty) => {
    if (s === specialty) return;
    selectSpecialty(s);
    router.replace(`/doctor?specialty=${s}`, { scroll: false });
  };
  return (
    <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border border-border bg-card px-3 py-2.5 shadow-[0_1px_2px_rgb(15_60_60/0.04)]" data-testid="specialty-switcher">
      <div className="flex items-center gap-2.5 pr-1 pl-1">
        <Avatar name={doctor} size="sm" />
        <div className="leading-tight">
          <p className="text-[13px] font-semibold">{doctor}</p>
          <p className="text-[11px] text-muted-foreground">{persona.cohort === "doctor" ? persona.role : `${specialtyLabels[specialty]} view`}</p>
        </div>
      </div>
      <div role="tablist" aria-label="Specialty view" className="flex min-w-0 flex-1 flex-wrap items-center gap-1 lg:justify-end">
        {order.map((s) => {
          const active = s === specialty;
          return (
            <button
              key={s}
              role="tab"
              type="button"
              aria-selected={active}
              data-testid={`specialty-${s}`}
              onClick={() => pick(s)}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/30",
                active ? "bg-brand text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon name={specialtyIcon[s]} className="size-3.5" />
              {specialtyLabels[s]}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Today's OPD list                                                                            */
/* ------------------------------------------------------------------------------------------ */

const action: Record<OpdStatus, { label: string; icon: typeof Mic; primary?: boolean }> = {
  "in-consult": { label: "Start consult", icon: Mic, primary: true },
  waiting: { label: "Open brief", icon: Sparkles },
  "note-to-sign": { label: "Sign note", icon: FilePen },
  done: { label: "View note", icon: ArrowRight },
};

export function OpdPanel({ rows, statuses, template }: { rows: OpdRow[]; statuses: Record<string, OpdStatus>; template: NoteTemplate }) {
  const router = useRouter();
  const counts = rows.reduce<Record<OpdStatus, number>>((n, r) => ({ ...n, [statuses[r.patientId]]: (n[statuses[r.patientId]] ?? 0) + 1 }), { waiting: 0, "in-consult": 0, "note-to-sign": 0, done: 0 });
  const now = rows.find((r) => statuses[r.patientId] === "in-consult");
  return (
    <Panel
      title={`Today's OPD · ${rows.length} patients`}
      description={`${counts.done} done · ${counts["note-to-sign"]} to sign · ${counts.waiting} waiting · notes use the ${template.name} template`}
      action={<StatusPill tone="brand">Briefs ready for all {rows.length}</StatusPill>}
      flush
      data-testid="opd-list"
    >
      {now && (
        <Link
          href={`/doctor/patient/${now.patientId}`}
          data-testid="opd-now"
          className="group m-3 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-brand/25 bg-gradient-to-r from-brand-soft/70 to-brand-soft/20 px-4 py-3 transition-shadow hover:shadow-md"
        >
          <span className="relative grid size-9 shrink-0 place-items-center rounded-full bg-card text-brand shadow-sm">
            <Mic aria-hidden className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold tracking-wide text-brand-strong uppercase">In your room now</p>
            <p className="truncate text-sm">
              <span className="font-semibold">{now.patient.name}</span>
              <span className="text-muted-foreground">
                {" "}
                · {now.patient.age} {now.patient.sex} · {now.reason}
              </span>
            </p>
          </div>
          <span className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors group-hover:bg-primary/85">
            Open brief and start consult <ArrowRight aria-hidden className="size-4" />
          </span>
        </Link>
      )}
      <ul className="divide-y divide-border/70 border-t border-border/70">
        {rows.map((r) => {
          const st = statuses[r.patientId];
          const a = action[st];
          const href = `/doctor/patient/${r.patientId}`;
          return (
            <li
              key={r.patientId}
              data-testid="opd-row"
              data-status={st}
              onClick={() => router.push(href)}
              className={cn("grid cursor-pointer grid-cols-[3.4rem_minmax(0,1fr)_auto] items-center gap-x-3 px-4 py-2.5 transition-colors hover:bg-surface md:grid-cols-[3.6rem_minmax(0,1.1fr)_minmax(0,1.4fr)_7.5rem_7.25rem]", st === "in-consult" && "bg-brand-soft/25")}
            >
              <span className={cn("tabular text-xs font-medium", st === "done" ? "text-muted-foreground" : "text-foreground")}>{fmtTime(todayAt(r.time[0], r.time[1]))}</span>
              <div className="min-w-0">
                <PatientName patient={r.patient} className="block max-w-full truncate text-[13px]" />
                <p className="truncate text-[11px] text-muted-foreground">
                  {r.patient.age} {r.patient.sex} · {payerLabel(r.patient)}
                  {r.patient.allergies.length > 0 && <span className="font-medium text-danger"> · Allergy: {r.patient.allergies.join(", ")}</span>}
                </p>
                <p className="mt-0.5 truncate text-xs text-foreground/80 md:hidden">{r.reason}</p>
              </div>
              <div className="hidden min-w-0 md:block">
                <p className="truncate text-[13px] text-foreground/90">{r.reason}</p>
                <p className="text-[11px] text-muted-foreground">{r.visit} visit</p>
              </div>
              <div className="hidden md:block">
                <OpdStatusPill status={st} />
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="md:hidden">
                  <OpdStatusPill status={st} />
                </span>
                <Button asChild size="sm" variant={a.primary ? "default" : "outline"} onClick={(e) => e.stopPropagation()}>
                  <Link href={href}>
                    <a.icon /> {a.label}
                  </Link>
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Inpatients                                                                                  */
/* ------------------------------------------------------------------------------------------ */

export function InpatientPanel({ rows, signed }: { rows: InpatientRow[]; signed: Record<string, boolean> }) {
  const router = useRouter();
  return (
    <Panel title={`Inpatients · ${rows.length}`} description="From this morning's ward round. Patients marked for discharge can have their summary drafted now." action={<Button asChild size="sm" variant="ghost"><Link href="/doctor/discharge">All summaries <ArrowRight /></Link></Button>} flush data-testid="inpatient-list">
      <ul className="divide-y divide-border/70">
        {rows.map((r) => {
          const href = `/doctor/discharge/${r.patientId}`;
          const isSigned = signed[r.patientId];
          return (
            <li key={r.patientId} data-testid="inpatient-row" onClick={() => router.push(href)} className="grid cursor-pointer grid-cols-[3.4rem_minmax(0,1fr)_auto] items-center gap-x-3 px-4 py-3 transition-colors hover:bg-surface">
              <div className="leading-tight">
                <p className="flex items-center gap-1 text-xs font-semibold">
                  <BedDouble aria-hidden className="size-3.5 text-muted-foreground" />
                  <span className="tabular">{r.patient.bed}</span>
                </p>
                <p className="mt-0.5 text-[10.5px] text-muted-foreground">Day {r.day}</p>
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <PatientName patient={r.patient} className="text-[13px]" />
                  <span className="text-[11px] text-muted-foreground">
                    {r.patient.age} {r.patient.sex} · {r.patient.ward} · {payerLabel(r.patient)}
                  </span>
                  {isSigned ? <StatusPill tone="success">Summary signed</StatusPill> : r.likelyDischarge ? <StatusPill tone="info" icon={FileOutput}>Likely discharge today</StatusPill> : null}
                </div>
                <p className="mt-0.5 truncate text-xs text-foreground/85">{r.patient.diagnosis}</p>
                <p className="truncate text-[11px] text-muted-foreground">{r.round}</p>
              </div>
              <Button asChild size="sm" variant={r.likelyDischarge && !isSigned ? "default" : "outline"} onClick={(e) => e.stopPropagation()}>
                <Link href={href}>{isSigned ? "View summary" : r.likelyDischarge ? "Draft summary" : "Open"}</Link>
              </Button>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Cards: notes to sign, discharge summaries waiting                                           */
/* ------------------------------------------------------------------------------------------ */

function QueueCard({ title, count, icon: I, empty, children, testid }: { title: string; count: number; icon: typeof Mic; empty: string; children: React.ReactNode; testid: string }) {
  return (
    <Panel
      title={
        <span className="flex items-center gap-2">
          <span className={cn("grid size-6 place-items-center rounded-md", count ? "bg-warning-soft text-warning" : "bg-success-soft text-success")}>
            <I aria-hidden className="size-3.5" />
          </span>
          {title}
        </span>
      }
      action={<span className="tabular text-lg leading-none font-semibold" data-testid={`${testid}-count`}>{count}</span>}
      flush
      data-testid={testid}
    >
      {count === 0 ? <p className="px-4 py-5 text-center text-[13px] text-muted-foreground">{empty}</p> : <ul className="divide-y divide-border/70">{children}</ul>}
    </Panel>
  );
}

export function NotesToSignCard({ rows }: { rows: OpdRow[] }) {
  return (
    <QueueCard title="Notes to sign" count={rows.length} icon={FilePen} empty="All consultation notes are signed." testid="notes-to-sign">
      {rows.map((r) => (
        <li key={r.patientId}>
          <Link href={`/doctor/patient/${r.patientId}`} className="group flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-surface">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium">{r.patient.name}</p>
              <p className="truncate text-[11px] text-muted-foreground">
                Consult at {fmtTime(todayAt(r.time[0], r.time[1]))} · {r.reason}
              </p>
            </div>
            <span className="text-xs font-medium text-brand opacity-80 group-hover:opacity-100">Review</span>
            <ArrowRight aria-hidden className="size-3.5 text-brand" />
          </Link>
        </li>
      ))}
    </QueueCard>
  );
}

export function SummariesWaitingCard({ rows }: { rows: InpatientRow[] }) {
  return (
    <QueueCard title="Discharge summaries waiting" count={rows.length} icon={FileOutput} empty="No discharge summaries are waiting." testid="summaries-waiting">
      {rows.map((r) => (
        <li key={r.patientId}>
          <Link href={`/doctor/discharge/${r.patientId}`} className="group flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-surface">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium">
                {r.patient.name} <span className="font-normal text-muted-foreground">· bed {r.patient.bed}</span>
              </p>
              <p className="truncate text-[11px] text-muted-foreground">Fit for discharge at the ward round · sign within 2 hours (SOP)</p>
            </div>
            <span className="text-xs font-medium text-brand opacity-80 group-hover:opacity-100">Draft</span>
            <ArrowRight aria-hidden className="size-3.5 text-brand" />
          </Link>
        </li>
      ))}
    </QueueCard>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* DOC-05: Ask Vaidya prompts                                                                  */
/* ------------------------------------------------------------------------------------------ */

export function AskPrompts({ specialty }: { specialty: Specialty }) {
  const suggestions = useQuery(`doctor:ask:${specialty}`, () => knowledge.suggestions("doctor", specialty));
  return (
    <Panel
      title={
        <span className="flex items-center gap-2">
          <span className="grid size-6 place-items-center rounded-md bg-brand-soft text-brand">
            <Sparkles aria-hidden className="size-3.5" />
          </span>
          Ask Vaidya
        </span>
      }
      description={`Suggested for ${specialtyLabels[specialty]}. Answers cite the hospital's own documents.`}
      bodyClassName="space-y-1.5 p-3"
      data-testid="ask-prompts"
    >
      {(suggestions ?? []).slice(0, 3).map((q) => (
        <button
          key={q.id}
          type="button"
          data-testid="ask-prompt"
          onClick={() => useUI.getState().openAsk(q.question)}
          className="group flex w-full items-start gap-2 rounded-lg border border-border/80 bg-background px-3 py-2 text-left text-[13px] leading-snug transition-colors hover:border-brand/40 hover:bg-brand-soft/40"
        >
          <span className="flex-1">{q.question}</span>
          <ArrowRight aria-hidden className="mt-0.5 size-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-brand" />
        </button>
      ))}
      {!suggestions && <div className="h-24 animate-pulse rounded-lg bg-muted" />}
      <Button variant="ghost" size="sm" className="w-full justify-start text-muted-foreground" onClick={() => useUI.getState().openAsk()}>
        <UserRound /> Ask your own question
      </Button>
    </Panel>
  );
}

export function NoPatients({ what }: { what: string }) {
  return <EmptyState title={`No ${what} today`} body="Nothing is scheduled in this view." />;
}
