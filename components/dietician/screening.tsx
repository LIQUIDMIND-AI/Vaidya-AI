"use client";

// DIET-01: Screening list. New admissions with nutrition screening due within 24 hours of
// admission; anything past 24 hours is shown as overdue. The score is a fixed rule, not AI.

import { useEffect, useMemo, useState } from "react";
import { Check, ClipboardCheck, Clock, Salad, TriangleAlert, Utensils } from "lucide-react";
import { EmptyState, Panel, RuleTag, StatusPill, type Tone } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { dieticianApi, type ScreeningRow } from "@/lib/adapters/dietician";
import { useQuery } from "@/lib/adapters/hooks";
import { fmtDuration, fmtTime, timeAgo } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { cn } from "@/lib/utils";

export type ScreenedMap = Record<string, { at: string; score: number }>;
export type ScreenState = "overdue" | "due" | "done";

export interface LiveScreening extends ScreeningRow {
  state: ScreenState;
  result?: { at: string; score: number };
  /** Minutes to (positive) or past (negative) the 24-hour mark. */
  minsLeft: number;
}

export const AT_RISK = 2;

export function useScreening(): LiveScreening[] | undefined {
  const rows = useQuery("diet:screening", () => dieticianApi.screening());
  const [done] = useShared<ScreenedMap>("diet:screened", {});
  // Re-evaluate the 24-hour clock every minute.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(t);
  }, []);
  return useMemo(() => {
    if (!rows) return undefined;
    const order: Record<ScreenState, number> = { overdue: 0, due: 1, done: 2 };
    return rows
      .map((r): LiveScreening => {
        const result = done[r.id] ?? r.screened;
        const minsLeft = Math.round((Date.parse(r.dueAt) - now) / 60_000);
        return { ...r, result, minsLeft, state: result ? "done" : minsLeft <= 0 ? "overdue" : "due" };
      })
      .sort((a, b) => order[a.state] - order[b.state] || a.minsLeft - b.minsLeft);
  }, [rows, done, now]);
}

export function ScreeningList({ onDraftPlan, planFor }: { onDraftPlan: (patientId: string) => void; planFor: Set<string> }) {
  const rows = useScreening();
  const [, setDone] = useShared<ScreenedMap>("diet:screened", {});
  const [openId, setOpenId] = useState<string | null>(null);
  const [filter, setFilter] = useState<ScreenState | "all">("all");

  if (!rows) return <Skeleton className="h-80 w-full rounded-xl" />;
  const open = rows.find((r) => r.id === openId);
  const n = (s: ScreenState) => rows.filter((r) => r.state === s).length;
  const list = rows.filter((r) => filter === "all" || r.state === filter);

  const record = (r: LiveScreening, answers: boolean[]) => {
    const score = answers.filter(Boolean).length;
    setDone((d) => ({ ...d, [r.id]: { at: new Date().toISOString(), score } }));
    const risk = score >= AT_RISK;
    const d = useDemo.getState();
    d.addAudit({ action: "acknowledged", targetId: r.id, target: `Nutrition screening · ${r.name}`, sources: ["Nursing admission assessment", "Height and weight at admission"], note: `Score ${score} of 4: ${risk ? "at nutritional risk" : "not at risk"}` });
    if (r.patientId) d.addTimeline(r.patientId, `Nutrition screening done: score ${score} of 4, ${risk ? "at risk; diet plan to follow" : "not at risk; rescreen in 7 days"}`);
    useGame.getState().track("diet.screened");
    useGame.getState().award("careAction", "Completed a nutrition screening", { refId: r.id, once: true });
    toast({ kind: "info", title: `${r.name}: screening recorded`, body: risk ? "At nutritional risk. A diet plan is needed." : "Not at risk. Vaidya will list this patient again in 7 days." });
    setOpenId(null);
  };

  const chips: [ScreenState | "all", string, number][] = [
    ["all", "All", rows.length],
    ["overdue", "Overdue", n("overdue")],
    ["due", "Due", n("due")],
    ["done", "Screened", n("done")],
  ];

  return (
    <Panel
      title="Nutrition screening: new admissions"
      description="Every admission is screened within 24 hours. The clock starts at the admission time."
      action={
        <div className="flex items-center gap-1">
          {chips.map(([id, label, count]) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
              className={cn("tabular h-7 rounded-full border px-2.5 text-xs font-medium transition-colors", filter === id ? "border-brand/40 bg-brand-soft text-brand-strong" : "border-border bg-background hover:bg-muted")}
            >
              {label} {count}
            </button>
          ))}
        </div>
      }
      flush
      data-testid="screening-list"
    >
      {list.length === 0 ? (
        <EmptyState className="m-4" title="Nothing in this view" body="No admissions match this filter." />
      ) : (
        <ul className="divide-y divide-border/70">
          {list.map((r) => (
            <Row key={r.id} r={r} onScreen={() => setOpenId(r.id)} canDraft={!!r.patientId && planFor.has(r.patientId)} onDraftPlan={onDraftPlan} />
          ))}
        </ul>
      )}

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpenId(null)}>
        <DialogContent className="sm:max-w-lg" data-testid="screening-dialog">
          {open && <ScreeningForm key={open.id} r={open} onRecord={(a) => record(open, a)} onCancel={() => setOpenId(null)} />}
        </DialogContent>
      </Dialog>
    </Panel>
  );
}

function clockLabel(r: LiveScreening): { text: string; tone: Tone } {
  if (r.state === "done") return { text: `Screened ${timeAgo(r.result!.at)}`, tone: "success" };
  if (r.state === "overdue") return { text: -r.minsLeft < 60 ? "Overdue: 24 hours just passed" : `Overdue by ${fmtDuration(-r.minsLeft)}`, tone: "danger" };
  return { text: `Due in ${fmtDuration(r.minsLeft)} (by ${fmtTime(r.dueAt)})`, tone: r.minsLeft < 6 * 60 ? "warning" : "neutral" };
}

function Row({ r, onScreen, canDraft, onDraftPlan }: { r: LiveScreening; onScreen: () => void; canDraft: boolean; onDraftPlan: (id: string) => void }) {
  const c = clockLabel(r);
  const risk = r.result && r.result.score >= AT_RISK;
  return (
    <li className={cn("grid items-center gap-x-4 gap-y-2 px-4 py-3 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1.3fr)_13.5rem_9rem]", r.state === "overdue" && "bg-danger-soft/25")} data-testid="screening-row" data-state={r.state}>
      <div className="min-w-0">
        <p className="text-[13px] font-medium">{r.patientId ? <PatientLink id={r.patientId} name={r.name} /> : r.name}</p>
        <p className="tabular truncate text-xs text-muted-foreground">
          {r.age} {r.sex} · {r.ward} · bed {r.bed} · {r.doctor}
        </p>
      </div>
      <div className="min-w-0">
        <p className="truncate text-[13px]">{r.diagnosis}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1 rounded bg-muted px-1.5 py-px text-[11px] font-medium text-foreground/80">
            <Utensils aria-hidden className="size-3" /> {r.habit}
          </span>
          {r.allergies.map((a) => (
            <span key={a} className="inline-flex items-center gap-1 rounded bg-danger-soft px-1.5 py-px text-[11px] font-medium text-danger">
              <TriangleAlert aria-hidden className="size-3" /> Allergy: {a}
            </span>
          ))}
        </p>
      </div>
      <div className="space-y-1">
        <StatusPill tone={c.tone} icon={r.state === "done" ? Check : Clock}>
          {c.text}
        </StatusPill>
        {r.result && (
          <p className="text-[11px] text-muted-foreground">
            Score <span className="tabular font-medium text-foreground">{r.result.score} of 4</span> · {risk ? "at nutritional risk" : "not at risk"}
          </p>
        )}
      </div>
      <div className="flex lg:justify-end">
        {r.state !== "done" ? (
          <Button size="lg" variant={r.state === "overdue" ? "default" : "outline"} onClick={onScreen} data-testid="screen-now">
            <ClipboardCheck /> Screen now
          </Button>
        ) : risk && canDraft ? (
          <Button size="lg" variant="outline" onClick={() => onDraftPlan(r.patientId!)} data-testid="open-plan">
            <Salad /> Diet plan
          </Button>
        ) : (
          <span className="text-xs text-muted-foreground">{risk ? "Full assessment booked" : "Rescreen in 7 days"}</span>
        )}
      </div>
    </li>
  );
}

function ScreeningForm({ r, onRecord, onCancel }: { r: LiveScreening; onRecord: (answers: boolean[]) => void; onCancel: () => void }) {
  const questions = useQuery("diet:questions", () => dieticianApi.questions());
  const [answers, setAnswers] = useState<boolean[]>([...r.prefill]);
  const score = answers.filter(Boolean).length;
  const risk = score >= AT_RISK;
  return (
    <>
      <DialogHeader>
        <DialogTitle>Nutrition screening: {r.name}</DialogTitle>
        <DialogDescription>
          {r.age} {r.sex} · {r.ward}, bed {r.bed} · {r.diagnosis}
        </DialogDescription>
      </DialogHeader>
      <p className="rounded-lg bg-muted/60 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
        <span className="font-medium text-foreground">Admitting nurse's note: </span>
        {r.nurseNote}
      </p>
      <ul className="space-y-2">
        {(questions ?? []).map((q, i) => (
          <li key={q.id} className="flex items-center gap-3 rounded-lg border border-border px-3 py-2.5">
            <div className="min-w-0 flex-1">
              <p className="text-[13px]">{q.text}</p>
              <p className="text-[11px] text-muted-foreground">Pre-filled from: {q.source}</p>
            </div>
            <div className="flex shrink-0 overflow-hidden rounded-lg border border-border" role="group" aria-label={q.text}>
              {[true, false].map((v) => (
                <button
                  key={String(v)}
                  type="button"
                  aria-pressed={answers[i] === v}
                  onClick={() => setAnswers((a) => a.map((x, n) => (n === i ? v : x)))}
                  className={cn("h-8 w-12 text-xs font-medium transition-colors", answers[i] === v ? (v ? "bg-warning-soft text-warning" : "bg-brand-soft text-brand-strong") : "bg-background text-muted-foreground hover:bg-muted")}
                >
                  {v ? "Yes" : "No"}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-2">
        <StatusPill tone={risk ? "warning" : "success"} size="md">
          Score {score} of 4: {risk ? "at nutritional risk" : "not at risk"}
        </StatusPill>
        <RuleTag />
        <span className="text-[11px] text-muted-foreground">2 or more means a diet plan is needed.</span>
      </div>
      <DialogFooter>
        <Button variant="ghost" size="lg" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="lg" onClick={() => onRecord(answers)} data-testid="record-screening">
          <Check /> Record screening
        </Button>
      </DialogFooter>
    </>
  );
}
