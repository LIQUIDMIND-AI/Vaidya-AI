"use client";

// Building blocks shared by the specialty widgets (SPEC-02 to SPEC-08): the tabbed frame,
// the pathway clock, team alert chips and small list rows.

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BellRing, Check, CircleCheck, CircleDashed, Hourglass } from "lucide-react";
import { DeviceOutputTag, Illustrative, StatusPill, type Tone } from "@/components/kit";
import { Icon } from "@/components/kit/icon";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import type { Milestone, TeamMember } from "@/data/specialties";
import { clock, fmtTime } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------------------------------ */
/* Frame with tabs                                                                             */
/* ------------------------------------------------------------------------------------------ */

export interface WidgetTab {
  id: string;
  label: string;
  icon: string;
  /** Small count after the label, e.g. items needing attention. */
  count?: number;
  tone?: Tone;
}

export function WidgetFrame({ id, title, subtitle, icon, tabs, aside, children }: { id: string; title: string; subtitle: string; icon: string; tabs: WidgetTab[]; aside?: React.ReactNode; children: (tab: string) => React.ReactNode }) {
  const [tab, setTab] = useState(tabs[0].id);
  return (
    <section data-testid="specialty-widget" data-widget={id} className="mb-6 overflow-hidden rounded-xl border border-border bg-card shadow-[0_1px_2px_rgb(15_60_60/0.04)]">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 pt-3.5 pb-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
          <Icon name={icon} className="size-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold">{title}</h2>
          <p className="text-xs leading-relaxed text-muted-foreground">{subtitle}</p>
        </div>
        {aside && <div className="flex flex-wrap items-center gap-2">{aside}</div>}
      </header>
      <div role="tablist" aria-label={title} className="scrollbar-thin flex gap-1 overflow-x-auto border-b border-border/70 px-3">
        {tabs.map((t) => {
          const active = t.id === tab;
          return (
            <button
              key={t.id}
              role="tab"
              type="button"
              aria-selected={active}
              data-testid={`widget-tab-${t.id}`}
              onClick={() => setTab(t.id)}
              className={cn(
                "relative inline-flex h-10 shrink-0 items-center gap-1.5 px-2.5 text-[13px] font-medium whitespace-nowrap transition-colors outline-none focus-visible:bg-muted",
                active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon name={t.icon} className={cn("size-3.5", active && "text-brand")} />
              {t.label}
              {t.count !== undefined && t.count > 0 && (
                <span className={cn("tabular rounded-full px-1.5 py-px text-[10.5px] font-semibold", t.tone === "danger" ? "bg-danger-soft text-danger" : t.tone === "warning" ? "bg-warning-soft text-warning" : "bg-muted text-muted-foreground")}>{t.count}</span>
              )}
              {active && <motion.span layoutId={`tab-underline-${id}`} className="absolute inset-x-1.5 -bottom-px h-0.5 rounded-full bg-brand" transition={{ duration: 0.2 }} />}
            </button>
          );
        })}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={tab} role="tabpanel" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }} className="p-4">
          {children(tab)}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

/** Title line inside a tab. */
export function SubHead({ title, hint, children }: { title: React.ReactNode; hint?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
      <div className="min-w-0">
        <h3 className="flex flex-wrap items-center gap-2 text-[13px] font-semibold">{title}</h3>
        {hint && <p className="mt-0.5 max-w-3xl text-xs leading-relaxed text-muted-foreground">{hint}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Box({ className, children, ...rest }: React.ComponentProps<"div">) {
  return (
    <div className={cn("rounded-xl border border-border/80 bg-background", className)} {...rest}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Pathway clock                                                                               */
/* ------------------------------------------------------------------------------------------ */

// One start time per pathway for the whole browser session, so the clock does not restart
// when the tab or the specialty changes.
const starts = new Map<string, number>();

/** Door time of a live pathway (ms). `minsAgo` is how long ago the patient arrived at first render. */
export function usePathwayStart(key: string, minsAgo: number): number {
  if (!starts.has(key)) starts.set(key, Date.now() - minsAgo * 60_000 - 23_000);
  return starts.get(key)!;
}

/** Seconds since `start`, ticking every second; frozen at `stopAt` when set. */
export function useElapsed(start: number, stopAt?: number | null): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (stopAt) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [stopAt]);
  return Math.max(0, Math.floor(((stopAt ?? now) - start) / 1000));
}

export function ClockFace({ label, seconds, targetMin, stopped, testid }: { label: string; seconds: number; targetMin: number; stopped?: boolean; testid?: string }) {
  const mins = seconds / 60;
  const pct = Math.min(100, (mins / targetMin) * 100);
  const left = Math.ceil(targetMin - mins);
  const tone: Tone = mins > targetMin ? "danger" : pct > 75 ? "warning" : stopped ? "success" : "brand";
  const bar = { danger: "bg-danger", warning: "bg-warning", success: "bg-success", brand: "bg-brand" }[tone as "danger" | "warning" | "success" | "brand"];
  return (
    <div data-testid={testid} data-stopped={stopped ? "true" : "false"}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">{label}</p>
        <p className="text-[11px] text-muted-foreground">
          Target <span className="tabular font-medium text-foreground">{targetMin} min</span>
        </p>
      </div>
      <div className="mt-1 flex items-baseline gap-2">
        <span className={cn("tabular text-[2.5rem] leading-none font-semibold tracking-tight", tone === "danger" ? "text-danger" : "text-foreground")} aria-live="off">
          {clock(seconds)}
        </span>
        {stopped ? (
          <StatusPill tone={mins <= targetMin ? "success" : "danger"}>{mins <= targetMin ? "Recorded · within target" : "Recorded · over target"}</StatusPill>
        ) : (
          <StatusPill tone={tone === "brand" ? "info" : tone} icon={Hourglass}>
            {left >= 0 ? `${left} min left` : `${-left} min over`}
          </StatusPill>
        )}
      </div>
      <div className="relative mt-3 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label={`${label}: ${Math.floor(mins)} of ${targetMin} minutes`} aria-valuenow={Math.floor(mins)} aria-valuemin={0} aria-valuemax={targetMin}>
        <div className={cn("h-full rounded-full transition-[width] duration-1000 ease-linear", bar)} style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-1 flex justify-between text-[10.5px] text-muted-foreground">
        <span>Door</span>
        <span className="tabular">{targetMin} min</span>
      </div>
    </div>
  );
}

/** Vertical list of pathway steps with the minute each was reached. */
export function MilestoneList({ items, start }: { items: (Milestone & { at?: number | null })[]; start: number }) {
  return (
    <ol className="space-y-0">
      {items.map((m, i) => {
        const done = m.atMin !== null;
        return (
          <li key={m.id} className="relative flex gap-3 pb-3 last:pb-0">
            {i < items.length - 1 && <span aria-hidden className={cn("absolute top-5 left-[9px] h-[calc(100%-1.25rem)] w-px", done ? "bg-success/40" : "bg-border")} />}
            <span className={cn("mt-0.5 grid size-[19px] shrink-0 place-items-center rounded-full", done ? "bg-success-soft text-success" : "bg-muted text-muted-foreground")}>{done ? <Check aria-hidden className="size-3" /> : <CircleDashed aria-hidden className="size-3" />}</span>
            <div className="min-w-0 flex-1">
              <p className={cn("flex flex-wrap items-center gap-x-2 text-[13px] leading-snug", !done && "text-muted-foreground")}>
                <span className={cn(done && "font-medium")}>{m.label}</span>
                {done ? (
                  <span className="tabular text-[11px] text-muted-foreground">
                    +{m.atMin} min · {fmtTime(new Date(start + m.atMin! * 60_000))}
                  </span>
                ) : (
                  <span className="text-[11px]">Pending</span>
                )}
              </p>
              {m.note && (
                <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11.5px] leading-snug text-muted-foreground">
                  {m.device && <DeviceOutputTag />}
                  {m.note}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** Team alert status. A member who has not replied can be nudged; the reply arrives shortly after. */
export function TeamAlerts({ storeKey, team, elapsedMin, patient }: { storeKey: string; team: TeamMember[]; elapsedMin: number; patient: string }) {
  const [acks, setAcks] = useShared<Record<string, number>>(storeKey, {});
  const [nudging, setNudging] = useState<string | null>(null);
  const nudge = (m: TeamMember) => {
    setNudging(m.id);
    toast({ kind: "task", title: `${m.role} paged again`, body: `${m.name} · phone call and app alert for ${patient}.` });
    useDemo.getState().addAudit({ action: "sent", targetId: `${storeKey}:${m.id}`, target: `Team alert · ${m.role} · ${patient}`, note: "Nudged again from the pathway clock" });
    setTimeout(() => {
      setAcks((a) => ({ ...a, [m.id]: elapsedMin }));
      setNudging(null);
      toast({ kind: "info", title: `${m.name} acknowledged`, body: `${m.role} is on the way.` });
    }, 2200);
  };
  const all = team.every((m) => m.ackMin !== null || acks[m.id] !== undefined);
  return (
    <div data-testid="team-alerts">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Team alert status</p>
        <StatusPill tone={all ? "success" : "warning"}>{all ? "Whole team acknowledged" : "Waiting for 1 reply"}</StatusPill>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {team.map((m) => {
          const at = m.ackMin ?? acks[m.id];
          const ok = at !== undefined && at !== null;
          return (
            <li key={m.id} data-testid="team-member" data-ack={ok ? "yes" : "no"} className={cn("flex items-center gap-2.5 rounded-lg border px-3 py-2", ok ? "border-border/80 bg-card" : "border-warning/40 bg-warning-soft/50")}>
              <span className={cn("grid size-7 shrink-0 place-items-center rounded-full", ok ? "bg-success-soft text-success" : "bg-warning-soft text-warning")}>{ok ? <CircleCheck aria-hidden className="size-4" /> : <BellRing aria-hidden className={cn("size-3.5", nudging === m.id && "animate-pulse")} />}</span>
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-[13px] font-medium">{m.role}</p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {m.name} · {ok ? `acknowledged at +${at} min` : nudging === m.id ? "paging…" : "paged twice, no reply"}
                </p>
              </div>
              {!ok && (
                <Button size="sm" variant="outline" disabled={nudging === m.id} onClick={() => nudge(m)} data-testid="team-nudge">
                  <BellRing /> Nudge
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Small bars for the last few cases against a target line. */
export function RecentBars({ values, target, unit = "min", label }: { values: number[]; target: number; unit?: string; label: string }) {
  const max = Math.max(target, ...values) * 1.08;
  const within = values.filter((v) => v <= target).length;
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">{label}</p>
        <Illustrative />
      </div>
      <div className="relative flex h-20 items-end gap-1.5" role="img" aria-label={`${label}: ${values.join(", ")} ${unit}. Target ${target} ${unit}.`}>
        <span aria-hidden className="absolute inset-x-0 border-t border-dashed border-foreground/35" style={{ bottom: `${(target / max) * 100}%` }} />
        {values.map((v, i) => (
          <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-0.5">
            <span className="tabular text-[9.5px] text-muted-foreground">{v}</span>
            <div className={cn("w-full rounded-t-[3px]", v <= target ? "bg-brand/70" : "bg-warning/70", i === values.length - 1 && "ring-1 ring-foreground/30")} style={{ height: `${(v / max) * 72}%` }} />
          </div>
        ))}
      </div>
      <p className="mt-1.5 text-[11px] text-muted-foreground">
        <span className="tabular font-medium text-foreground">
          {within} of {values.length}
        </span>{" "}
        within the {target}-{unit} target (dashed line). Latest case on the right.
      </p>
    </div>
  );
}

/** A row in a widget list: title, meta, right-side slot. */
export function Row({ title, meta, right, tone, className, children, ...rest }: Omit<React.ComponentProps<"li">, "title"> & { title: React.ReactNode; meta?: React.ReactNode; right?: React.ReactNode; tone?: "danger" | "warning" }) {
  return (
    <li className={cn("flex flex-wrap items-center gap-x-3 gap-y-2 px-3.5 py-2.5", tone === "danger" && "bg-danger-soft/40", tone === "warning" && "bg-warning-soft/40", className)} {...rest}>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-medium">{title}</div>
        {meta && <div className="mt-0.5 text-[11.5px] leading-snug text-muted-foreground">{meta}</div>}
        {children}
      </div>
      {right && <div className="flex shrink-0 flex-wrap items-center gap-2">{right}</div>}
    </li>
  );
}

export function RowList({ children, className }: { children: React.ReactNode; className?: string }) {
  return <ul className={cn("divide-y divide-border/70 overflow-hidden rounded-xl border border-border/80 bg-background", className)}>{children}</ul>;
}

/** Dots for the last N days (done / not done), with a text alternative. */
export function DayDots({ days, label }: { days: (number | null)[]; label: string }) {
  return (
    <span role="img" aria-label={label} className="inline-flex items-center gap-[3px]">
      {days.map((d, i) => (
        <span key={i} className={cn("size-2 rounded-[2px]", d ? "bg-brand" : "border border-border bg-muted")} />
      ))}
    </span>
  );
}
