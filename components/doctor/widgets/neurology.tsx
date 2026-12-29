"use client";

// SPEC-07: Neurology widget. Stroke code clock (door-to-CT, door-to-needle) with team status,
// EEG report draft, seizure diary summaries from WhatsApp.

import { useState } from "react";
import { BellRing, Brain, MessageCircle } from "lucide-react";
import { Illustrative, StatusPill } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import type { DiaryPatient, Milestone } from "@/data/specialties";
import { doctorApi, isShared } from "@/lib/adapters/doctor";
import { useQuery } from "@/lib/adapters/hooks";
import { useDemo, useShared } from "@/lib/store/demo";
import { cn } from "@/lib/utils";
import { Loading } from "../shared";
import { Box, ClockFace, MilestoneList, RecentBars, SubHead, TeamAlerts, useElapsed, usePathwayStart, WidgetFrame } from "./kit";
import { ReportDraft } from "./report";

type Data = Awaited<ReturnType<typeof doctorApi.neurology>>;

const signedStatus = (s?: string) => s === "approved" || s === "edited";

export function NeurologyWidget() {
  const data = useQuery("doctor:neurology", () => doctorApi.neurology());
  const drafts = useDemo((s) => s.drafts);
  if (!data) return <Loading className="mb-6" />;
  const eegOpen = signedStatus(drafts[data.eeg.draftId]?.status) ? 0 : 1;
  const diaryOpen = data.diaries.filter((d) => d.draftId && !signedStatus(drafts[d.draftId]?.status)).length;
  return (
    <WidgetFrame
      id="neurology"
      title="Neurology desk"
      subtitle="Vaidya calls the stroke team, holds the CT room and keeps time. Reading scans and EEG tracings stays with the neurologist."
      icon="Brain"
      tabs={[
        { id: "stroke", label: "Stroke code", icon: "Siren", count: 1, tone: "danger" },
        { id: "eeg", label: "EEG report", icon: "Activity", count: eegOpen },
        { id: "diary", label: "Seizure diaries", icon: "MessageCircle", count: diaryOpen },
      ]}
    >
      {(tab) =>
        tab === "stroke" ? (
          <Stroke data={data} />
        ) : tab === "eeg" ? (
          <div>
            <SubHead title="EEG report draft" hint="Written from the findings the neurologist entered after reading the tracing. Vaidya adds no finding of its own and leaves the impression blank." />
            <ReportDraft draftId={data.eeg.draftId} title={`EEG report · ${data.eeg.name}`} subtitle={data.eeg.meta} patientId={data.eeg.patientId} timelineText="EEG report signed" recordSources={["EEG structured findings", "Technician's recording note", "ER note"]} />
          </div>
        ) : (
          <Diaries rows={data.diaries} />
        )
      }
    </WidgetFrame>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Stroke code clock                                                                           */
/* ------------------------------------------------------------------------------------------ */

function Stroke({ data }: { data: Data }) {
  const { live, completed, recentNeedle } = data.stroke;
  const start = usePathwayStart("stroke", live.startedMinsAgo);
  const [rec, setRec] = useShared<{ ct?: number; needle?: number }>("doctor:stroke:rec", {});
  const ctSeconds = useElapsed(start, rec.ct ? start + rec.ct * 1000 : null);
  const needleSeconds = useElapsed(start, rec.needle ? start + rec.needle * 1000 : null);
  const elapsedMin = Math.floor(needleSeconds / 60);
  const milestones: Milestone[] = [
    ...live.milestones,
    { id: "ct", label: "CT scan done", atMin: rec.ct ? Math.floor(rec.ct / 60) : null },
    { id: "needle", label: "Clot-busting medicine started (needle time)", atMin: rec.needle ? Math.floor(rec.needle / 60) : null },
  ];
  const record = (what: "ct" | "needle") => {
    const seconds = what === "ct" ? ctSeconds : needleSeconds;
    const min = Math.floor(seconds / 60);
    setRec((r) => ({ ...r, [what]: seconds }));
    const label = what === "ct" ? "Door-to-CT time" : "Door-to-needle time";
    useDemo.getState().addAudit({ action: "acknowledged", targetId: `stroke:${what}`, target: `Stroke code · ${live.name}`, note: `${label} recorded at +${min} min` });
    toast({ kind: "info", title: `${label} recorded`, body: `+${min} min from door. Saved to the stroke code record.` });
  };
  const done = !!rec.needle;
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <Box className="p-4" data-testid="stroke-clock">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
              {live.name}
              <StatusPill tone={done ? "success" : "danger"} icon={done ? undefined : null} className="gap-1.5">
                {!done && <span className="size-1.5 animate-pulse rounded-full bg-danger" />}
                {done ? "Stroke code complete" : "Stroke code live"}
              </StatusPill>
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">{live.meta}</p>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
            <Brain aria-hidden className="size-3.5" /> New ER arrival
          </span>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <ClockFace label="Door-to-CT" seconds={ctSeconds} targetMin={live.ctTarget} stopped={!!rec.ct} testid="stroke-ct-timer" />
          <ClockFace label="Door-to-needle" seconds={needleSeconds} targetMin={live.needleTarget} stopped={done} testid="stroke-needle-timer" />
        </div>
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div>
            <p className="mb-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Pathway steps</p>
            <MilestoneList items={milestones} start={start} />
          </div>
          <div className="space-y-4">
            <TeamAlerts storeKey="doctor:stroke:acks" team={live.team} elapsedMin={elapsedMin} patient={live.name} />
            <div className="flex flex-wrap gap-2">
              <Button size="lg" variant="outline" disabled={!!rec.ct} onClick={() => record("ct")} data-testid="stroke-ct">
                {rec.ct ? "CT time recorded" : "Record: CT done"}
              </Button>
              <Button size="lg" disabled={!rec.ct || done} title={!rec.ct ? "Record the CT time first" : undefined} onClick={() => record("needle")} data-testid="stroke-needle">
                {done ? "Needle time recorded" : "Record needle time"}
              </Button>
            </div>
            <p className="text-[11px] leading-relaxed text-muted-foreground">Whether to give the clot-busting medicine is the neurologist&apos;s decision after the CT. Vaidya only records the times.</p>
          </div>
        </div>
      </Box>
      <div className="space-y-4">
        <Box className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[13px] font-semibold">
              Completed yesterday: <PatientLink id={completed.patientId} name={completed.name} />
            </p>
            <StatusPill tone="success">Both within target</StatusPill>
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-3">
            {[
              { label: "Door-to-CT", value: completed.ct, target: live.ctTarget },
              { label: "Door-to-needle", value: completed.needle, target: live.needleTarget },
            ].map((x) => (
              <div key={x.label} className="rounded-lg border border-border/80 bg-card px-3 py-2">
                <dt className="text-[11px] text-muted-foreground">{x.label}</dt>
                <dd className="tabular text-lg leading-tight font-semibold">
                  {x.value} <span className="text-xs font-normal text-muted-foreground">min · target {x.target}</span>
                </dd>
              </div>
            ))}
          </dl>
        </Box>
        <Box className="p-4">
          <RecentBars values={recentNeedle} target={live.needleTarget} label="Door-to-needle, last 8 cases" />
        </Box>
        <p className="px-1 text-[11px] leading-relaxed text-muted-foreground">Coordination only: Vaidya pages the team and keeps time. No XP or points are given for speed.</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Seizure diary summaries from WhatsApp                                                       */
/* ------------------------------------------------------------------------------------------ */

function WeekBars({ weeks }: { weeks: number[] }) {
  const max = Math.max(1, ...weeks);
  return (
    <span role="img" aria-label={`Seizures reported per week, oldest first: ${weeks.join(", ")}`} className="inline-flex h-6 items-end gap-[3px]">
      {weeks.map((w, i) => (
        <span key={i} className={cn("w-2 rounded-t-[2px]", w ? "bg-warning/80" : "bg-muted")} style={{ height: w ? `${Math.max(35, (w / max) * 100)}%` : "3px" }} />
      ))}
    </span>
  );
}

function Diaries({ rows }: { rows: DiaryPatient[] }) {
  const drafts = useDemo((s) => s.drafts);
  const [reminded, setReminded] = useShared<Record<string, boolean>>("doctor:neuro:remind", {});
  const [sel, setSel] = useState(rows.find((r) => r.draftId)?.id ?? rows[0]?.id);
  const picked = rows.find((r) => r.id === sel && r.draftId);
  const remind = (r: DiaryPatient) => {
    setReminded((x) => ({ ...x, [r.id]: true }));
    useDemo.getState().addAudit({ action: "sent", targetId: r.id, target: `Seizure diary · ${r.name}`, note: "Diary invitation sent again on WhatsApp" });
    toast({ kind: "info", title: "Diary invitation sent again", body: `${r.name} · WhatsApp, with a one-tap daily check-in.` });
  };
  return (
    <div data-testid="seizure-diaries">
      <SubHead
        title={
          <>
            Seizure diaries from WhatsApp <Illustrative />
          </>
        }
        hint="Patients answer a daily check-in on WhatsApp. Before the visit, Vaidya sums up what they reported, in their words. It counts and quotes; it does not judge seizure control."
      />
      <div className="mb-3 grid gap-2 lg:grid-cols-3">
        {rows.map((r) => {
          const total = r.weeks.reduce((n, w) => n + w, 0);
          const active = r.id === sel && !!r.draftId;
          const signed = !!r.draftId && signedStatus(drafts[r.draftId]?.status);
          const inner = (
            <>
              <span className="flex items-center justify-between gap-2 text-[13px] font-medium">
                {r.name}
                {r.draftId ? (
                  <span className={cn("text-[11px] font-medium", signed ? "text-success" : "text-warning")}>{signed ? "Added to note" : "Summary ready"}</span>
                ) : (
                  <span className="text-[11px] font-medium text-muted-foreground">Not started</span>
                )}
              </span>
              <span className="mt-0.5 block text-[11.5px] text-muted-foreground">{r.meta}</span>
              <span className="mt-2 flex items-end justify-between gap-3">
                <span className="flex items-start gap-1.5 text-[11.5px] text-muted-foreground">
                  <MessageCircle aria-hidden className="mt-0.5 size-3 shrink-0" /> {r.checkins}
                </span>
                {r.weeks.length > 0 && (
                  <span className="flex shrink-0 items-end gap-2">
                    <WeekBars weeks={r.weeks} />
                    <span className="tabular text-[11px] text-muted-foreground">
                      {total} in {r.weeks.length} wk
                    </span>
                  </span>
                )}
              </span>
            </>
          );
          return r.draftId ? (
            <button key={r.id} type="button" aria-pressed={active} data-testid="diary-card" onClick={() => setSel(r.id)} className={cn("rounded-xl border px-3.5 py-2.5 text-left transition-colors", active ? "border-brand/40 bg-brand-soft/40" : "border-border/80 bg-background hover:bg-surface")}>
              {inner}
            </button>
          ) : (
            <div key={r.id} data-testid="diary-card" className="rounded-xl border border-dashed border-border bg-background px-3.5 py-2.5">
              {inner}
              <div className="mt-2">
                {reminded[r.id] ? (
                  <StatusPill tone="info">Invitation sent again</StatusPill>
                ) : (
                  <Button size="sm" variant="outline" onClick={() => remind(r)} data-testid="diary-remind">
                    <BellRing /> Send the invitation again
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {picked?.draftId && (
        <ReportDraft
          kind="summary"
          draftId={picked.draftId}
          title={`Seizure diary summary · ${picked.name}`}
          subtitle={picked.meta}
          patientId={picked.patientId && isShared(picked.patientId) ? picked.patientId : undefined}
          timelineText="Seizure diary summary added to the visit note"
          approveLabel="Add to visit note"
          recordSources={["WhatsApp diary check-ins", "Pharmacy dispensing record"]}
        />
      )}
    </div>
  );
}
