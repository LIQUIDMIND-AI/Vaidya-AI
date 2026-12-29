"use client";

// SPEC-04: Nephrology widget. Dialysis chair schedule (3 shifts × 8 chairs), missed-session
// follow-up list, monthly lab trend cards, session claim batch with a readiness check.

import { useState } from "react";
import { Armchair, CalendarPlus, Check, CircleCheck, CircleDashed, CircleX, Clock, Droplets, MessageCircle, PhoneCall, Send, type LucideIcon } from "lucide-react";
import { SourceChips } from "@/components/ai/citations";
import { Illustrative, Ring, RuleTag, Sparkline, StatusPill, type Tone } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import type { ChairSlot, ChairState, ClaimFix, LabTrend, MissedSession } from "@/data/specialties";
import { doctorApi, isShared } from "@/lib/adapters/doctor";
import { useQuery } from "@/lib/adapters/hooks";
import { inr } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { cn } from "@/lib/utils";
import { Loading } from "../shared";
import { Box, Row, RowList, SubHead, WidgetFrame } from "./kit";

type Data = Awaited<ReturnType<typeof doctorApi.nephrology>>;

export function NephrologyWidget() {
  const data = useQuery("doctor:nephrology", () => doctorApi.nephrology());
  const [followed] = useShared<Record<string, string>>("doctor:nephro:missed", {});
  const [fixed] = useShared<string[]>("doctor:nephro:fixed", []);
  if (!data) return <Loading className="mb-6" />;
  const missedOpen = data.missed.filter((m) => !followed[m.id]).length;
  const fixesOpen = data.claims.fixes.filter((f) => !fixed.includes(f.id)).length;
  const outOfRange = data.labs.filter((l) => l.metrics.some((m) => rangeState(m.values[m.values.length - 1], m.range) !== "in")).length;
  return (
    <WidgetFrame
      id="nephrology"
      title="Nephrology desk"
      subtitle="The dialysis unit at a glance: today's chairs, patients who missed a session, monthly lab trends and this month's session claims."
      icon="Bean"
      tabs={[
        { id: "chairs", label: "Dialysis chairs", icon: "Armchair" },
        { id: "missed", label: "Missed sessions", icon: "CalendarX", count: missedOpen, tone: "warning" },
        { id: "labs", label: "Monthly lab trends", icon: "TrendingUp", count: outOfRange },
        { id: "claims", label: "Session claims", icon: "ReceiptText", count: fixesOpen, tone: "warning" },
      ]}
    >
      {(tab) => (tab === "chairs" ? <Chairs data={data} /> : tab === "missed" ? <Missed rows={data.missed} chairs={data.chairs} /> : tab === "labs" ? <Labs rows={data.labs} /> : <Claims claims={data.claims} />)}
    </WidgetFrame>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Chair schedule                                                                              */
/* ------------------------------------------------------------------------------------------ */

const chairMeta: Record<ChairState, { label: string; icon: LucideIcon; cell: string; text: string; tone: Tone }> = {
  done: { label: "Done", icon: CircleCheck, cell: "border-success/25 bg-success-soft/50", text: "text-success", tone: "success" },
  on: { label: "On chair", icon: Droplets, cell: "border-brand/30 bg-brand-soft/60", text: "text-brand-strong", tone: "brand" },
  booked: { label: "Booked", icon: Clock, cell: "border-border bg-card", text: "text-muted-foreground", tone: "neutral" },
  missed: { label: "Missed", icon: CircleX, cell: "border-danger/30 bg-danger-soft/60", text: "text-danger", tone: "danger" },
  free: { label: "Free", icon: CircleDashed, cell: "border-dashed border-border bg-background", text: "text-muted-foreground", tone: "neutral" },
};

function Chairs({ data }: { data: Data }) {
  const [sel, setSel] = useState<string>("1-5");
  const count = (s: ChairState) => data.chairs.filter((c) => c.state === s).length;
  const picked = data.chairs.find((c) => `${c.shift}-${c.chair}` === sel);
  return (
    <div data-testid="dialysis-schedule">
      <SubHead title="Today's chair schedule" hint="3 shifts × 8 chairs. Reminders go out on WhatsApp the evening before; replies update the booking. Select a chair for details.">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["done", "on", "booked", "missed", "free"] as ChairState[]).map((s) => {
            const m = chairMeta[s];
            return (
              <StatusPill key={s} tone={m.tone} icon={m.icon}>
                {count(s)} {m.label.toLowerCase()}
              </StatusPill>
            );
          })}
        </div>
      </SubHead>
      <div className="space-y-3">
        {data.shifts.map((sh) => (
          <div key={sh.n} className="grid gap-2 lg:grid-cols-[7.5rem_minmax(0,1fr)] lg:items-center">
            <div className="leading-tight">
              <p className="text-[13px] font-semibold">{sh.label}</p>
              <p className="tabular text-[11px] text-muted-foreground">{sh.time}</p>
            </div>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 xl:grid-cols-8">
              {data.chairs
                .filter((c) => c.shift === sh.n)
                .map((c) => {
                  const m = chairMeta[c.state];
                  const id = `${c.shift}-${c.chair}`;
                  const active = id === sel;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={active}
                      data-testid="dialysis-chair"
                      data-state={c.state}
                      onClick={() => setSel(id)}
                      className={cn("min-w-0 rounded-lg border px-2 py-1.5 text-left transition-shadow outline-none hover:shadow-sm focus-visible:ring-3 focus-visible:ring-ring/30", m.cell, active && "ring-2 ring-brand/60")}
                    >
                      <span className="flex items-center justify-between gap-1 text-[10.5px] text-muted-foreground">
                        <span className="tabular">Chair {c.chair}</span>
                        <m.icon aria-hidden className={cn("size-3", m.text)} />
                      </span>
                      <span className="block truncate text-xs font-medium">{c.name ?? "No booking"}</span>
                      <span className={cn("block text-[10.5px] font-medium", m.text)}>{m.label}</span>
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </div>
      {picked && <ChairDetail slot={picked} shift={data.shifts.find((s) => s.n === picked.shift)!} />}
    </div>
  );
}

function ChairDetail({ slot, shift }: { slot: ChairSlot; shift: Data["shifts"][number] }) {
  const m = chairMeta[slot.state];
  return (
    <Box className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3" data-testid="chair-detail">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
        <Armchair aria-hidden className="size-[18px]" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 text-[13px] font-semibold">
          {slot.patientId && isShared(slot.patientId) ? <PatientLink id={slot.patientId} name={slot.name} className="text-[13px]" /> : (slot.name ?? "Free chair")}
          <span className="font-normal text-muted-foreground">
            {shift.label}, chair {slot.chair} · {shift.time}
          </span>
          <StatusPill tone={m.tone} icon={m.icon}>
            {m.label}
          </StatusPill>
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">{slot.state === "free" ? "Nobody is booked. This chair can be offered to a patient who missed a session (see Missed sessions)." : [slot.access, slot.payer, slot.note].filter(Boolean).join(" · ")}</p>
      </div>
    </Box>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Missed-session follow-up                                                                    */
/* ------------------------------------------------------------------------------------------ */

function Missed({ rows, chairs }: { rows: MissedSession[]; chairs: ChairSlot[] }) {
  const [state, setState] = useShared<Record<string, string>>("doctor:nephro:missed", {});
  const free = chairs.filter((c) => c.state === "free" && c.shift === 3);
  const offer = (m: MissedSession, i: number) => {
    const c = free[i % Math.max(1, free.length)];
    const where = c ? `shift ${c.shift}, chair ${c.chair} today` : "the next free chair";
    setState((s) => ({ ...s, [m.id]: `Catch-up slot offered: ${where}` }));
    useDemo.getState().addAudit({ action: "sent", targetId: m.id, target: `Missed dialysis session · ${m.name}`, note: `Catch-up slot offered on WhatsApp (${where})` });
    toast({ kind: "info", title: "Catch-up slot offered", body: `${m.name} · WhatsApp message sent for ${where}.` });
  };
  const call = (m: MissedSession) => {
    setState((s) => ({ ...s, [m.id]: "Case worker asked to call" }));
    useDemo.getState().addTask({ toCohort: "caseworker", text: `Dialysis: ${m.name} missed a session (${m.when}) and it is ${m.lastSessionDaysAgo} days since the last one. Please call the family today` });
    toast({ kind: "task", title: "Sent to the case workers", body: `Call-back requested for ${m.name}.` });
  };
  return (
    <div>
      <SubHead title="Patients who missed a session" hint="Listed when a booked chair stays empty. A fixed rule flags anyone with more than 5 days since the last session.">
        <RuleTag />
      </SubHead>
      <RowList>
        {rows.map((m, i) => {
          const done = state[m.id];
          return (
            <Row
              key={m.id}
              data-testid="missed-row"
              tone={!done ? (m.flag ? "danger" : "warning") : undefined}
              title={
                <>
                  {m.name}
                  {m.flag && <StatusPill tone="danger">{m.flag}</StatusPill>}
                </>
              }
              meta={
                <>
                  Missed: {m.when} · last session {m.lastSessionDaysAgo} days ago · {m.payer}
                  <span className="mt-1 flex items-start gap-1.5 text-foreground/85">
                    <MessageCircle aria-hidden className="mt-0.5 size-3 shrink-0 text-muted-foreground" /> {m.reply}
                  </span>
                </>
              }
              right={
                done ? (
                  <StatusPill tone="info">{done}</StatusPill>
                ) : (
                  <>
                    <Button size="sm" variant="outline" onClick={() => offer(m, i)} data-testid="missed-offer">
                      <CalendarPlus /> Offer catch-up slot
                    </Button>
                    <Button size="sm" variant={m.flag ? "default" : "ghost"} onClick={() => call(m)} data-testid="missed-call">
                      <PhoneCall /> Ask case worker to call
                    </Button>
                  </>
                )
              }
            />
          );
        })}
      </RowList>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Monthly lab trends                                                                          */
/* ------------------------------------------------------------------------------------------ */

function rangeState(v: number, [lo, hi]: [number, number]): "in" | "above" | "below" {
  return v > hi ? "above" : v < lo ? "below" : "in";
}

function Labs({ rows }: { rows: LabTrend[] }) {
  return (
    <div>
      <SubHead
        title={
          <>
            Monthly labs, last 6 months <Illustrative />
          </>
        }
        hint="Values come from the lab system. Each is compared with the unit's own target range by a fixed rule; what to do about it is the nephrologist's decision."
      >
        <RuleTag />
      </SubHead>
      <div className="grid gap-3 lg:grid-cols-3">
        {rows.map((p) => (
          <Box key={p.id} className="p-3.5" data-testid="lab-trend-card">
            <p className="text-[13px] font-semibold">{p.patientId && isShared(p.patientId) ? <PatientLink id={p.patientId} name={p.name} className="text-[13px]" /> : p.name}</p>
            <p className="text-[11.5px] text-muted-foreground">{p.meta}</p>
            <ul className="mt-3 space-y-3">
              {p.metrics.map((m) => {
                const last = m.values[m.values.length - 1];
                const st = rangeState(last, m.range);
                return (
                  <li key={m.label} className="grid grid-cols-[minmax(0,1fr)_4.5rem] items-center gap-x-3">
                    <div className="min-w-0">
                      <p className="truncate text-xs text-muted-foreground">{m.label}</p>
                      <p className="flex flex-wrap items-baseline gap-x-1.5">
                        <span className="tabular text-[15px] font-semibold">{last}</span>
                        {m.unit && <span className="text-[11px] text-muted-foreground">{m.unit}</span>}
                        {st === "in" ? <span className="text-[11px] font-medium text-success">In range</span> : <span className="text-[11px] font-medium text-warning">{st === "above" ? "Above range" : "Below range"}</span>}
                      </p>
                      <p className="tabular text-[10.5px] text-muted-foreground">
                        Unit range {m.range[0]}–{m.range[1]}
                      </p>
                    </div>
                    <Sparkline data={m.values} tone={st === "in" ? "brand" : "warning"} height={30} />
                  </li>
                );
              })}
            </ul>
          </Box>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Session claim batch                                                                         */
/* ------------------------------------------------------------------------------------------ */

function Claims({ claims }: { claims: Data["claims"] }) {
  const [fixed, setFixed] = useShared<string[]>("doctor:nephro:fixed", []);
  const [sent, setSent] = useShared<boolean>("doctor:nephro:batchSent", false);
  const open = claims.fixes.filter((f) => !fixed.includes(f.id));
  const ready = claims.sessions - open.length;
  const pct = Math.round((ready / claims.sessions) * 100);
  const fix = (f: ClaimFix) => {
    setFixed((x) => [...x, f.id]);
    useDemo.getState().addAudit({ action: "acknowledged", targetId: f.id, target: `Dialysis claim · ${f.name} · ${f.session}`, note: f.fix });
    useGame.getState().award("careAction", "Completed a dialysis session record", { refId: `nephro:${f.id}`, once: true });
  };
  const send = () => {
    setSent(true);
    useDemo.getState().addTask({ toCohort: "insurance", text: `Dialysis batch for ${claims.payer}: ${ready} sessions checked and ready (${inr(ready * claims.rate)}). Please submit` });
    useDemo.getState().addAudit({ action: "sent", targetId: "nephro:batch", target: `Dialysis session claim batch · ${claims.payer}`, sources: [claims.citation.title], note: `${ready} of ${claims.sessions} sessions sent to the insurance desk` });
    toast({ kind: "task", title: "Batch sent to the insurance desk", body: `${ready} sessions · ${inr(ready * claims.rate)}.` });
  };
  return (
    <div data-testid="claim-batch">
      <SubHead
        title={
          <>
            Session claim batch · {claims.payer} <Illustrative>Illustrative amounts</Illustrative>
          </>
        }
        hint={`${claims.pack} · ${inr(claims.rate)} a session · ${claims.period.toLowerCase()}. Each session record is checked against the package rules before the batch goes.`}
      >
        <SourceChips citations={[claims.citation]} label="Rule" />
      </SubHead>
      <div className="grid gap-4 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <Box className="flex flex-col items-center gap-3 p-4 text-center">
          <Ring value={pct} size={84} stroke={7} tone={open.length ? "warning" : "success"} label={`${ready} of ${claims.sessions} sessions ready`}>
            <span className="text-base">{pct}%</span>
          </Ring>
          <div>
            <p className="text-[13px] font-semibold">
              <span className="tabular">{ready}</span> of <span className="tabular">{claims.sessions}</span> sessions ready
            </p>
            <p className="tabular text-xs text-muted-foreground">
              {inr(ready * claims.rate)} of {inr(claims.sessions * claims.rate)}
            </p>
          </div>
          {sent ? (
            <StatusPill tone="success">Sent to the insurance desk</StatusPill>
          ) : (
            <Button size="lg" className="w-full" onClick={send} data-testid="batch-send">
              <Send /> {open.length ? `Send ${ready} ready sessions` : "Send the full batch"}
            </Button>
          )}
          {open.length > 0 && !sent && <p className="text-[11px] leading-snug text-muted-foreground">Sessions with a gap stay back until they are fixed.</p>}
        </Box>
        <div>
          <p className="mb-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Sessions that need a fix · {open.length}</p>
          <RowList>
            {claims.fixes.map((f) => {
              const ok = fixed.includes(f.id);
              return (
                <Row
                  key={f.id}
                  data-testid="claim-fix"
                  tone={ok ? undefined : "warning"}
                  title={
                    <>
                      {f.name} <span className="font-normal text-muted-foreground">{f.session}</span>
                    </>
                  }
                  meta={
                    <>
                      {f.issue}
                      <span className="mt-0.5 block text-foreground/80">Suggested fix: {f.fix}</span>
                    </>
                  }
                  right={
                    ok ? (
                      <StatusPill tone="success">Fixed</StatusPill>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => fix(f)} data-testid="claim-fix-apply">
                        <Check /> Apply fix
                      </Button>
                    )
                  }
                />
              );
            })}
          </RowList>
        </div>
      </div>
    </div>
  );
}
