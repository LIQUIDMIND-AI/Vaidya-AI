"use client";

// POST-01: Pathway tracker (day-by-day milestones per procedure; behind-pathway patients highlighted).
// POST-02: Home follow-up (WhatsApp check-ins sorted into Red flag, Needs a call, Doing well).
// Wound photos are placeholders and are reviewed by a nurse: Vaidya never judges a wound photo.

import { Activity, Check, CircleAlert, Clock, Dumbbell, Flame, HeartPulse, ImageIcon, MessageCircle, Phone, Send, Stethoscope, UserRound } from "lucide-react";
import { Avatar, Panel, PageHeader, RuleTag, Sparkline, StatTile, StatusPill, type Tone } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { Button } from "@/components/ui/button";
import { useQuery } from "@/lib/adapters/hooks";
import { surgeonApi, type FollowBucket, type FollowUpRow, type MilestoneState, type RecoveryRow } from "@/lib/adapters/surgeon";
import { timeAgo } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { cn } from "@/lib/utils";

type Sent = Record<string, { at: string; to: string }>;

export function Recovery() {
  const rows = useQuery("surgeon:recovery", () => surgeonApi.recovery());
  const follow = useQuery("surgeon:followups", () => surgeonApi.followUps());
  const behind = rows?.filter((r) => r.behind).length ?? 0;
  const flags = follow?.filter((f) => f.bucket === "flag").length ?? 0;
  const calls = follow?.filter((f) => f.bucket === "call").length ?? 0;

  return (
    <div>
      <PageHeader
        title="Post-op recovery"
        description="Every post-op patient against the pathway for their procedure, and the daily check-ins from patients who have gone home."
        eyebrow={<span>Orthopaedics · Dr Vikram Shetty's patients</span>}
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Post-op patients in the ward" value={rows?.length ?? "–"} sub="Ward 4B" icon={Activity} tone="brand" />
        <StatTile label="Behind pathway" value={rows ? behind : "–"} sub={behind ? "a milestone was missed" : "everyone on track"} icon={CircleAlert} tone={behind ? "danger" : "success"} />
        <StatTile label="Home check-ins: red flags" value={follow ? flags : "–"} sub="need a nurse or doctor today" icon={HeartPulse} tone={flags ? "danger" : "success"} />
        <StatTile label="Home check-ins: need a call" value={follow ? calls : "–"} sub="missed check-in or exercises" icon={Phone} tone={calls ? "warning" : "success"} />
      </div>

      <PathwayTracker rows={rows} />
      <HomeFollowUp rows={follow} />
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* POST-01                                                                                     */
/* ------------------------------------------------------------------------------------------ */

const DAYS = [0, 1, 2, 3, 4, 5];

const stateMeta: Record<MilestoneState, { tone: Tone; word: string; icon: typeof Check; box: string }> = {
  done: { tone: "success", word: "Met", icon: Check, box: "border-success/25 bg-success-soft/50" },
  missed: { tone: "danger", word: "Missed", icon: CircleAlert, box: "border-danger/35 bg-danger-soft/60" },
  due: { tone: "warning", word: "Due today", icon: Clock, box: "border-warning/40 bg-warning-soft/50" },
  upcoming: { tone: "neutral", word: "Planned", icon: Clock, box: "border-dashed border-border bg-transparent" },
};

function PathwayTracker({ rows }: { rows: RecoveryRow[] | undefined }) {
  const [sent, setSent] = useShared<Sent>("surgeon:pathwayNudges", {});

  const nudge = (r: RecoveryRow) => {
    if (!r.nudge) return;
    useDemo.getState().addTask({ toCohort: r.nudge.toCohort, text: r.nudge.text, patientId: r.patientId });
    setSent((prev) => ({ ...prev, [r.id]: { at: new Date().toISOString(), to: r.nudge!.label } }));
  };

  return (
    <Panel
      title="Pathway tracker"
      description="Day-by-day milestones for each procedure. A milestone not met by its day puts the patient behind the pathway."
      action={<RuleTag>Fixed pathway rules, not AI</RuleTag>}
      flush
      className="mb-5"
      data-testid="pathway-tracker"
    >
      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-border/70 px-4 py-2.5 text-[11px] text-muted-foreground">
        {(Object.keys(stateMeta) as MilestoneState[]).map((s) => {
          const m = stateMeta[s];
          return (
            <span key={s} className="inline-flex items-center gap-1.5">
              <StatusPill tone={m.tone} icon={m.icon}>
                {m.word}
              </StatusPill>
            </span>
          );
        })}
        <span className="ml-auto hidden md:inline">Day 0 is the day of surgery</span>
      </div>

      {!rows ? (
        <div className="space-y-3 p-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl bg-muted/60" />
          ))}
        </div>
      ) : (
        <div className="scrollbar-thin overflow-x-auto">
          <div className="min-w-[740px]">
            <div className="grid grid-cols-[180px_repeat(6,minmax(0,1fr))] gap-2 border-b border-border/70 bg-surface px-4 py-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
              <span>Patient</span>
              {DAYS.map((d) => (
                <span key={d}>Day {d}</span>
              ))}
            </div>
            <ul className="divide-y divide-border/70">
              {[...rows].sort((a, b) => Number(b.behind) - Number(a.behind)).map((r) => {
                const missed = r.milestones.filter((m) => m.state === "missed");
                const s = sent[r.id];
                return (
                  <li key={r.id} data-testid="pathway-row" data-behind={r.behind} className={cn("px-4 py-3.5", r.behind && "bg-danger-soft/25")}>
                    <div className="grid grid-cols-[180px_repeat(6,minmax(0,1fr))] items-stretch gap-2">
                      <div className="flex min-w-0 items-start gap-2.5 pr-2">
                        <Avatar name={r.name} size="sm" className="mt-0.5" />
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-semibold">{r.patientId ? <PatientLink id={r.patientId} name={r.name} /> : r.name}</p>
                          <p className="truncate text-[11px] text-muted-foreground">
                            {r.age} {r.sex} · Bed {r.bed}
                          </p>
                          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{r.procedure}</p>
                          <div className="mt-1.5">{r.behind ? <StatusPill tone="danger">Behind pathway</StatusPill> : <StatusPill tone="success">On pathway</StatusPill>}</div>
                        </div>
                      </div>
                      {DAYS.map((d) => {
                        const ms = r.milestones.filter((m) => m.day === d);
                        const today = d === r.pod;
                        return (
                          <div key={d} className={cn("flex min-h-[68px] flex-col gap-1 rounded-lg p-1", today ? "bg-brand-soft/60 ring-1 ring-brand/30" : d > r.days ? "" : "bg-muted/40")}>
                            {today && <span className="px-1 text-[9.5px] font-semibold tracking-wide text-brand-strong uppercase">Today · day {d}</span>}
                            {ms.map((m) => {
                              const meta = stateMeta[m.state];
                              return (
                                <div key={m.id} className={cn("flex-1 rounded-md border bg-card px-1.5 py-1", meta.box)} title={m.why}>
                                  <p className={cn("flex items-center gap-1 text-[10px] font-semibold", { success: "text-success", danger: "text-danger", warning: "text-warning", neutral: "text-muted-foreground" }[meta.tone as "success" | "danger" | "warning" | "neutral"])}>
                                    <meta.icon aria-hidden className="size-3 shrink-0" /> {meta.word}
                                  </p>
                                  <p className="mt-0.5 text-[11px] leading-tight text-foreground">{m.label}</p>
                                </div>
                              );
                            })}
                            {ms.length === 0 && d <= r.days && !today && <span className="m-auto text-xs text-muted-foreground/50">·</span>}
                          </div>
                        );
                      })}
                    </div>
                    {r.behind && (
                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-danger/25 bg-card px-3 py-2.5">
                        <div className="min-w-0 flex-1">
                          {missed.map((m) => (
                            <p key={m.id} className="text-[13px] leading-relaxed">
                              <span className="font-semibold text-danger">
                                Missed: {m.label.toLowerCase()} (day {m.day}).
                              </span>{" "}
                              <span className="text-muted-foreground">{m.why}</span>
                            </p>
                          ))}
                        </div>
                        {r.nudge &&
                          (s ? (
                            <StatusPill tone="info" icon={Send} size="md">
                              Sent to {s.to} · {timeAgo(s.at)}
                            </StatusPill>
                          ) : (
                            <Button size="lg" variant="outline" onClick={() => nudge(r)} data-testid="pathway-nudge">
                              <Send /> Send to {r.nudge.label}
                            </Button>
                          ))}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </Panel>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* POST-02                                                                                     */
/* ------------------------------------------------------------------------------------------ */

const buckets: { id: FollowBucket; title: string; hint: string; tone: Tone }[] = [
  { id: "flag", title: "Red flag", hint: "Fever, wound discharge or pain 7 and above", tone: "danger" },
  { id: "call", title: "Needs a call", hint: "Missed check-ins or exercises not done", tone: "warning" },
  { id: "well", title: "Doing well", hint: "Pain steady or falling, exercises done", tone: "success" },
];

function HomeFollowUp({ rows }: { rows: FollowUpRow[] | undefined }) {
  const [acted, setActed] = useShared<Sent>("surgeon:followupActions", {});

  const createTask = (f: FollowUpRow, to: "nurse" | "doctor") => {
    const pain = f.pain[f.pain.length - 1];
    const what = `${f.name} (day ${f.day} after ${f.procedure.toLowerCase()}) ${f.reason.replace("Patient reported:", "reports")}, pain ${pain}/10.`;
    useDemo.getState().addTask({
      toCohort: to,
      patientId: f.patientId,
      text: to === "nurse" ? `Home follow-up red flag: ${what} Please review the wound photo and call the patient today.` : `Home follow-up red flag: ${what} Please advise whether the patient should come in for review.`,
    });
    if (f.patientId) useDemo.getState().addTimeline(f.patientId, `Home follow-up red flag sent to ${to === "nurse" ? "Ward nurses" : "Doctors"}`);
    setActed((prev) => ({ ...prev, [`${f.id}:${to}`]: { at: new Date().toISOString(), to: to === "nurse" ? "Ward nurses" : "Doctors" } }));
  };

  const logCall = (f: FollowUpRow) => {
    if (f.patientId) useDemo.getState().addTimeline(f.patientId, "Follow-up call logged by the care team");
    setActed((prev) => ({ ...prev, [`${f.id}:call`]: { at: new Date().toISOString(), to: "call" } }));
  };

  return (
    <Panel
      title="Home follow-up"
      description="Daily WhatsApp check-ins from discharged patients: pain score, wound photo and exercises."
      action={<RuleTag>Sorted by fixed rules, not AI</RuleTag>}
      data-testid="home-followup"
    >
      <div className="grid items-start gap-4 lg:grid-cols-3">
        {buckets.map((b) => {
          const list = rows?.filter((r) => r.bucket === b.id) ?? [];
          return (
            <section key={b.id} data-testid={`followup-${b.id}`} className="rounded-xl bg-surface p-2.5">
              <header className="flex items-center justify-between gap-2 px-1.5 pt-1 pb-2.5">
                <div className="min-w-0">
                  <StatusPill tone={b.tone} size="md">
                    {b.title}
                  </StatusPill>
                  <p className="mt-1.5 text-[11px] text-muted-foreground">{b.hint}</p>
                </div>
                <span className="tabular self-start text-sm font-semibold text-muted-foreground">{rows ? list.length : ""}</span>
              </header>
              <div className="space-y-2.5">
                {!rows && <div className="h-40 animate-pulse rounded-xl bg-muted/60" />}
                {list.map((f) => (
                  <CheckinCard key={f.id} f={f} acted={acted} onTask={createTask} onCall={logCall} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
      <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
        <UserRound aria-hidden className="mt-0.5 size-3.5 shrink-0" />
        Wound photos are reviewed by a nurse. Vaidya does not read or judge wound photos; it only sorts check-ins by the fixed rules above. Photos here are placeholders.
      </p>
    </Panel>
  );
}

function CheckinCard({ f, acted, onTask, onCall }: { f: FollowUpRow; acted: Sent; onTask: (f: FollowUpRow, to: "nurse" | "doctor") => void; onCall: (f: FollowUpRow) => void }) {
  const pain = f.pain[f.pain.length - 1];
  const painTone: Tone = pain >= 7 ? "danger" : pain >= 5 ? "warning" : "success";
  const nurse = acted[`${f.id}:nurse`];
  const doctor = acted[`${f.id}:doctor`];
  const call = acted[`${f.id}:call`];
  return (
    <article data-testid="checkin-card" className={cn("rounded-xl border bg-card p-3.5", f.bucket === "flag" ? "border-danger/35" : "border-border")}>
      <div className="flex items-start gap-2.5">
        <Avatar name={f.name} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold">{f.patientId ? <PatientLink id={f.patientId} name={f.name} /> : f.name}</p>
          <p className="truncate text-[11px] text-muted-foreground">
            {f.age} {f.sex} · {f.procedure}
          </p>
        </div>
        <span className="tabular shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">Day {f.day}</span>
      </div>

      <p className={cn("mt-2.5 text-xs font-medium", f.bucket === "flag" ? "text-danger" : f.bucket === "call" ? "text-warning" : "text-success")}>{f.reason}</p>

      <div className="mt-2.5 grid grid-cols-[1fr_auto] gap-3">
        <div className="min-w-0 space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-[70px] shrink-0">
              <p className="text-[10.5px] font-medium tracking-wide text-muted-foreground uppercase">Pain</p>
              <p className="tabular text-lg leading-tight font-semibold">
                {pain}
                <span className="text-xs font-normal text-muted-foreground">/10</span>
              </p>
            </div>
            <Sparkline data={f.pain} tone={painTone} height={26} className="max-w-28" />
          </div>
          <p className="flex items-center gap-1.5 text-xs">
            <Dumbbell aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
            <span>
              Exercises: <span className="tabular font-medium">{f.exercise.done}</span> of <span className="tabular">{f.exercise.total}</span> sets
            </span>
            {f.streak && (
              <span className="ml-1 inline-flex items-center gap-0.5 rounded-full bg-xp-soft px-1.5 py-px text-[10.5px] font-semibold text-xp" title="Opt-in recovery streak">
                <Flame aria-hidden className="size-3" /> {f.streak}-day streak
              </span>
            )}
          </p>
        </div>
        {/* Wound photo placeholder: no real images in the prototype */}
        <div className="w-[92px]">
          <div className={cn("grid h-[62px] place-items-center rounded-lg border border-dashed", f.woundPhoto.received ? "border-border bg-muted/50 text-muted-foreground" : "border-border/70 text-muted-foreground/50")} role="img" aria-label={f.woundPhoto.received ? "Wound photo placeholder" : "No wound photo received"}>
            <ImageIcon aria-hidden className="size-5" />
          </div>
          <p className="mt-1 text-center text-[10px] leading-tight text-muted-foreground">{f.woundPhoto.received ? "Wound photo" : "No photo"}</p>
        </div>
      </div>

      <p className="mt-2 text-[11px] leading-relaxed">
        {f.woundPhoto.review === "pending" && <span className="font-medium text-warning">Wound photo is waiting for a nurse to review.</span>}
        {f.woundPhoto.review === "reviewed" && (
          <span className="text-muted-foreground">
            Photo reviewed by {f.woundPhoto.reviewer}: {f.woundPhoto.note?.toLowerCase()}.
          </span>
        )}
        {f.woundPhoto.review === "none" && <span className="text-muted-foreground">No wound photo due today.</span>}
      </p>

      {f.message && (
        <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-surface px-2.5 py-2 text-xs leading-relaxed text-foreground">
          <MessageCircle aria-hidden className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
          <span>“{f.message}”</span>
        </p>
      )}

      <p className="mt-2 text-[11px] text-muted-foreground">
        {f.missedCheckins ? `Last check-in ${timeAgo(f.lastCheckin)}` : `Checked in ${timeAgo(f.lastCheckin)}`} · WhatsApp
      </p>

      {f.bucket === "flag" && (
        <div className="mt-3 grid gap-2 border-t border-border/70 pt-3 sm:grid-cols-2 lg:grid-cols-1 2xl:grid-cols-2">
          {nurse ? (
            <StatusPill tone="info" icon={Send} size="md">
              Sent to nurses · {timeAgo(nurse.at)}
            </StatusPill>
          ) : (
            <Button size="lg" onClick={() => onTask(f, "nurse")} data-testid="followup-task-nurse">
              <UserRound /> Create task for nurse
            </Button>
          )}
          {doctor ? (
            <StatusPill tone="info" icon={Send} size="md">
              Sent to doctors · {timeAgo(doctor.at)}
            </StatusPill>
          ) : (
            <Button size="lg" variant="outline" onClick={() => onTask(f, "doctor")} data-testid="followup-task-doctor">
              <Stethoscope /> Create task for doctor
            </Button>
          )}
        </div>
      )}
      {f.bucket === "call" && (
        <div className="mt-3 border-t border-border/70 pt-3">
          {call ? (
            <StatusPill tone="success" icon={Check} size="md">
              Call logged · {timeAgo(call.at)}
            </StatusPill>
          ) : (
            <Button size="lg" variant="outline" className="w-full" onClick={() => onCall(f)} data-testid="followup-call">
              <Phone /> Log a call
            </Button>
          )}
        </div>
      )}
    </article>
  );
}
