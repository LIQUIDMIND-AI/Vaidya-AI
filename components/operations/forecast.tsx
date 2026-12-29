"use client";

// FLOW-04: 48-hour forecast of expected admissions and discharges by bed type (illustrative),
// with plain-language call-outs and nudges for patients who are medically fit but waiting on
// paperwork, pharmacy or insurance. Nudges never ask for an earlier discharge decision.

import { useMemo, useState } from "react";
import { Bar, CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BellRing, CalendarClock, Check, CircleCheck, FileText, Pill, ShieldCheck, TrendingDown, type LucideIcon } from "lucide-react";
import { Illustrative, Panel, StatusPill, type Tone } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import { BED_TYPES, bedTypeLabel, type BedType, type FlowNudge } from "@/data/operations";
import { useQuery } from "@/lib/adapters/hooks";
import { opsApi } from "@/lib/adapters/operations";
import { timeAgo } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { cn } from "@/lib/utils";
import { countByType } from "./logic";
import { useLiveBeds } from "./use-live";

const RANGE = ["Midnight–6 am", "6 am–noon", "Noon–6 pm", "6 pm–midnight"];
const RANGE_SHORT = ["12–6 am", "6–12 pm", "12–6 pm", "6–12 am"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const OT_NOTE: Partial<Record<BedType, string>> = {
  general: "Tomorrow's OT list brings 6 planned admissions between 6 am and noon.",
  icu: "Tomorrow's OT list has 2 cardiac cases: 2 ICU beds will be held from 8 am.",
  hdu: "3 of tomorrow's orthopaedic cases are expected to need an HDU bed overnight.",
  private: "4 planned admissions have asked for a private room tomorrow morning.",
  daycare: "Day care runs 16 procedures tomorrow; all beds turn over twice.",
};

const NUDGED: Record<string, boolean> = {};
const waitIcon: Record<FlowNudge["waitingOn"], LucideIcon> = { Paperwork: FileText, Pharmacy: Pill, Insurance: ShieldCheck };

interface Row {
  key: string;
  day: string;
  range: string;
  label: string;
  admissions: number;
  discharges: number;
  free: number;
}

export function Forecast() {
  const forecast = useQuery("ops:forecast", () => opsApi.forecast());
  const nudges = useQuery("ops:nudges", () => opsApi.nudges());
  const beds = useLiveBeds();
  const [type, setType] = useState<BedType>("general");
  const [nudged, setNudged] = useShared<Record<string, boolean>>("ops:nudged", NUDGED);
  const counts = useMemo(() => countByType(beds), [beds]);

  const rows = useMemo<Row[]>(() => {
    if (!forecast || !counts[type]) return [];
    const now = new Date();
    const first = Math.floor(now.getHours() / 6);
    let free = counts[type].ready;
    return forecast[type].map((b, i) => {
      const slot = (first + i) % 4;
      const dayOffset = Math.floor((first + i) / 4);
      const day = dayOffset === 0 ? "Today" : dayOffset === 1 ? "Tomorrow" : DAYS[(now.getDay() + dayOffset) % 7];
      free += b.discharges - b.admissions;
      return { key: `${i}`, day, range: RANGE_SHORT[slot], label: `${day}, ${RANGE[slot].toLowerCase()}`, admissions: b.admissions, discharges: b.discharges, free };
    });
  }, [forecast, counts, type]);

  if (!forecast || !nudges || rows.length === 0) return <div className="h-96 animate-pulse rounded-xl border border-border bg-card" />;

  const c = counts[type];
  const worst = rows.reduce((a, b) => (b.free < a.free ? b : a));
  const name = bedTypeLabel(type);
  const lower = /^[A-Z]{3}$/.test(name) ? name : name.toLowerCase();
  const callouts: { tone: Tone; icon: LucideIcon; title: string; body: string }[] = [
    worst.free < 0
      ? { tone: "danger", icon: TrendingDown, title: `${worst.label}: ${lower} beds short by ${-worst.free}`, body: `Expected admissions run ahead of discharges. ${c.ready} ${lower} ${c.ready === 1 ? "bed is" : "beds are"} ready now.` }
      : { tone: "success", icon: CircleCheck, title: `No shortage of ${lower} beds expected in the next 48 hours`, body: `The tightest point is ${worst.label.toLowerCase()}, with ${worst.free} ${worst.free === 1 ? "bed" : "beds"} free.` },
    { tone: c.discharge ? "warning" : "neutral", icon: FileText, title: c.discharge ? `${c.discharge} ${c.discharge === 1 ? "discharge is" : "discharges are"} waiting on paperwork, pharmacy or insurance` : "No discharges are held up right now", body: c.discharge ? "The doctor has already decided. Clearing these before noon frees the beds ahead of the evening admissions." : "Every patient marked fit for discharge has their paperwork in hand." },
    { tone: "info", icon: CalendarClock, title: "Planned demand", body: OT_NOTE[type] ?? `No planned ${lower} admissions from tomorrow's OT list.` },
  ];

  const sendNudge = (n: FlowNudge) => {
    useDemo.getState().addTask({ toCohort: n.toCohort, text: n.taskText, patientId: n.patientId });
    setNudged({ ...nudged, [n.id]: true });
    toast({ kind: "task", title: `Nudge sent to ${n.toLabel}`, body: `${n.bed}: ${n.detail.toLowerCase()}.` });
  };

  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_340px]" data-testid="forecast">
      <Panel
        title="Next 48 hours: expected admissions and discharges"
        description="By 6-hour block. The line shows beds expected to be free at the end of each block."
        action={<Illustrative />}
      >
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Bed type">
          {BED_TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={type === t.id}
              data-testid={`forecast-type-${t.id}`}
              onClick={() => setType(t.id)}
              className={cn("rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring", type === t.id ? "border-brand bg-brand-soft text-brand-strong" : "border-border text-muted-foreground hover:bg-muted hover:text-foreground")}
            >
              {t.label}
              <span className="tabular ml-1.5 opacity-70">{counts[t.id]?.total}</span>
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-[3px] bg-chart-2" /> Expected admissions
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-[3px] bg-chart-1" /> Expected discharges
          </span>
          <span className="flex items-center gap-1.5">
            <span className="relative h-0.5 w-4 rounded bg-foreground">
              <span className="absolute top-1/2 left-1/2 size-1.5 -translate-1/2 rounded-full bg-foreground" />
            </span>
            {name} beds free at end of block
          </span>
          <span className="tabular ml-auto">
            Now: {c.ready} ready · {c.occupied} of {c.total} occupied
          </span>
        </div>

        <div className="mt-2 h-[280px]" data-testid="forecast-chart">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={rows} margin={{ top: 12, right: 8, bottom: 4, left: -18 }} barGap={2} barCategoryGap="28%">
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis dataKey="key" tickLine={false} axisLine={false} interval={0} height={38} tick={<BlockTick rows={rows} />} />
              <YAxis tickLine={false} axisLine={false} allowDecimals={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
              <ReferenceLine y={0} stroke="var(--muted-foreground)" strokeOpacity={0.6} />
              <Tooltip cursor={{ fill: "var(--muted)", opacity: 0.6 }} content={<ForecastTip name={name} />} />
              <Bar dataKey="admissions" name="Expected admissions" fill="var(--chart-2)" radius={[4, 4, 0, 0]} maxBarSize={22} isAnimationActive={false} />
              <Bar dataKey="discharges" name="Expected discharges" fill="var(--chart-1)" radius={[4, 4, 0, 0]} maxBarSize={22} isAnimationActive={false} />
              <Line dataKey="free" name="Beds free" type="monotone" stroke="var(--foreground)" strokeWidth={2} dot={{ r: 3.5, fill: "var(--foreground)", stroke: "var(--card)", strokeWidth: 2 }} activeDot={{ r: 5 }} isAnimationActive={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <table className="sr-only">
          <caption>{name} beds: forecast by 6-hour block</caption>
          <thead>
            <tr>
              <th>Block</th>
              <th>Expected admissions</th>
              <th>Expected discharges</th>
              <th>Beds free at end</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key}>
                <td>{r.label}</td>
                <td>{r.admissions}</td>
                <td>{r.discharges}</td>
                <td>{r.free}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <ul className="mt-3 grid gap-2 md:grid-cols-3" data-testid="forecast-callouts">
          {callouts.map((k) => (
            <li key={k.title} className="rounded-lg border border-border bg-surface/60 p-3">
              <StatusPill tone={k.tone} icon={k.icon}>
                {k.tone === "danger" ? "Shortage" : k.tone === "success" ? "On track" : k.tone === "warning" ? "Held up" : k.tone === "info" ? "Planned" : "Clear"}
              </StatusPill>
              <p className="mt-2 text-[13px] leading-snug font-semibold text-foreground">{k.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{k.body}</p>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="Medically fit, waiting to leave" description="The doctor has decided. Nudge the team that holds the next step." flush data-testid="nudges">
        <ul className="divide-y divide-border/70">
          {nudges.map((n) => {
            const W = waitIcon[n.waitingOn];
            const done = !!nudged[n.id];
            return (
              <li key={n.id} className="px-4 py-3" data-testid="nudge-row">
                <div className="flex items-center gap-2">
                  <span className="tabular rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-semibold">{n.bed}</span>
                  <PatientLink id={n.patientId} className="min-w-0 truncate text-[13px] font-semibold" />
                  <StatusPill tone="warning" icon={W} className="ml-auto">
                    {n.waitingOn}
                  </StatusPill>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {n.detail} · fit since {timeAgo(n.fitSince).replace(" ago", "")}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  {done ? (
                    <StatusPill tone="success" icon={Check}>
                      Nudge sent to {n.toLabel}
                    </StatusPill>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => sendNudge(n)} data-testid="nudge">
                      <BellRing /> Nudge {n.toLabel}
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        <p className="border-t border-border/70 px-4 py-2.5 text-[11px] leading-relaxed text-muted-foreground">Nudges only chase paperwork after the doctor's decision. They never ask for an earlier discharge, and no points are given for one.</p>
      </Panel>
    </div>
  );
}

function BlockTick({ x = 0, y = 0, payload, rows }: { x?: number; y?: number; payload?: { value: string; index: number }; rows: Row[] }) {
  const r = rows.find((q) => q.key === payload?.value);
  if (!r) return null;
  const firstOfDay = rows.findIndex((q) => q.day === r.day) === rows.indexOf(r);
  return (
    <g transform={`translate(${x},${y})`}>
      <text textAnchor="middle" y={12} fontSize={11} fill="var(--muted-foreground)">
        {r.range}
      </text>
      {firstOfDay && (
        <text textAnchor="middle" y={27} fontSize={11} fontWeight={600} fill="var(--foreground)">
          {r.day}
        </text>
      )}
    </g>
  );
}

function ForecastTip({ active, payload, name }: { active?: boolean; payload?: { payload: Row }[]; name: string }) {
  const r = payload?.[0]?.payload;
  if (!active || !r) return null;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-foreground">{r.label}</p>
      <dl className="tabular mt-1.5 grid grid-cols-[auto_auto] gap-x-4 gap-y-0.5 text-muted-foreground">
        <dt className="flex items-center gap-1.5">
          <span className="size-2 rounded-[2px] bg-chart-2" /> Expected admissions
        </dt>
        <dd className="text-right font-medium text-foreground">{r.admissions}</dd>
        <dt className="flex items-center gap-1.5">
          <span className="size-2 rounded-[2px] bg-chart-1" /> Expected discharges
        </dt>
        <dd className="text-right font-medium text-foreground">{r.discharges}</dd>
        <dt>{name} beds free at end</dt>
        <dd className={cn("text-right font-semibold", r.free < 0 ? "text-danger" : "text-foreground")}>{r.free < 0 ? `short by ${-r.free}` : r.free}</dd>
      </dl>
    </div>
  );
}
