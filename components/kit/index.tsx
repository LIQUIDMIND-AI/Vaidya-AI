"use client";

// Small building blocks shared by every workspace, so screens look like one product (NFR-03).

import * as React from "react";
import { CircleAlert, CircleCheck, CircleDashed, Clock, Info, Sparkles, TriangleAlert, type LucideIcon } from "lucide-react";
import { toast } from "@/components/shell/toasts";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { initials } from "@/lib/format";
import type { Engine } from "@/lib/types";
import { cn } from "@/lib/utils";

/* ----------------------------------------------------------------------------------------- */
/* Page header                                                                                */
/* ----------------------------------------------------------------------------------------- */

export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Small line above the title, e.g. the FR id or the engine label. */
  eyebrow?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3", className)}>
      <div className="min-w-0">
        {eyebrow && <div className="mb-1.5 flex items-center gap-2 text-xs font-medium text-muted-foreground">{eyebrow}</div>}
        <h1 className="text-[1.6rem] leading-tight font-semibold tracking-tight text-foreground">{title}</h1>
        {description && <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/* ----------------------------------------------------------------------------------------- */
/* Panel: the standard card                                                                   */
/* ----------------------------------------------------------------------------------------- */

export function Panel({
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
  flush,
  ...rest
}: Omit<React.ComponentProps<"section">, "title"> & {
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  bodyClassName?: string;
  /** Remove body padding (tables, lists that run edge to edge). */
  flush?: boolean;
}) {
  return (
    <section className={cn("rounded-xl border border-border bg-card shadow-[0_1px_2px_rgb(15_60_60/0.04)]", className)} {...rest}>
      {(title || action) && (
        <header className="flex items-start justify-between gap-3 border-b border-border/70 px-4 py-3">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-foreground">{title}</h2>
            {description && <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{description}</p>}
          </div>
          {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
        </header>
      )}
      <div className={cn(!flush && "p-4", bodyClassName)}>{children}</div>
    </section>
  );
}

/* ----------------------------------------------------------------------------------------- */
/* Status pill: status is never shown by colour alone (NFR-04): always an icon and a word.    */
/* ----------------------------------------------------------------------------------------- */

export type Tone = "success" | "warning" | "danger" | "info" | "neutral" | "brand" | "xp";

const toneClass: Record<Tone, string> = {
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
  neutral: "bg-muted text-muted-foreground",
  brand: "bg-brand-soft text-brand-strong",
  xp: "bg-xp-soft text-xp",
};

const toneIcon: Record<Tone, LucideIcon> = {
  success: CircleCheck,
  warning: TriangleAlert,
  danger: CircleAlert,
  info: Info,
  neutral: CircleDashed,
  brand: Sparkles,
  xp: Sparkles,
};

export function StatusPill({
  tone = "neutral",
  children,
  icon,
  className,
  size = "sm",
}: {
  tone?: Tone;
  children: React.ReactNode;
  /** Pass null to hide the icon (only when the text alone carries the status). */
  icon?: LucideIcon | null;
  className?: string;
  size?: "sm" | "md";
}) {
  const I = icon === null ? null : (icon ?? toneIcon[tone]);
  return (
    <span className={cn("inline-flex w-fit shrink-0 items-center gap-1 rounded-full font-medium whitespace-nowrap", size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs", toneClass[tone], className)}>
      {I && <I aria-hidden className={size === "sm" ? "size-3" : "size-3.5"} />}
      {children}
    </span>
  );
}

export const toneText: Record<Tone, string> = {
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  info: "text-info",
  neutral: "text-muted-foreground",
  brand: "text-brand",
  xp: "text-xp",
};
export const toneBg = toneClass;

/* ----------------------------------------------------------------------------------------- */
/* Stat tile                                                                                  */
/* ----------------------------------------------------------------------------------------- */

export function StatTile({
  label,
  value,
  sub,
  icon: I,
  tone = "neutral",
  trend,
  children,
  className,
  hint,
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  icon?: LucideIcon;
  tone?: Tone;
  /** e.g. "▲ 12% vs last week" */
  trend?: React.ReactNode;
  /** Sparkline or other small visual. */
  children?: React.ReactNode;
  className?: string;
  /** "How this is calculated" tooltip. */
  hint?: string;
}) {
  return (
    <div className={cn("flex flex-col rounded-xl border border-border bg-card p-4 shadow-[0_1px_2px_rgb(15_60_60/0.04)]", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
          {label}
          {hint && (
            <Tooltip>
              <TooltipTrigger asChild>
                <button type="button" aria-label={`How "${label}" is calculated`} className="rounded-full text-muted-foreground/70 hover:text-foreground">
                  <Info className="size-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent className="max-w-64 text-xs leading-relaxed">{hint}</TooltipContent>
            </Tooltip>
          )}
        </span>
        {I && (
          <span className={cn("grid size-7 place-items-center rounded-lg", toneClass[tone])}>
            <I aria-hidden className="size-4" />
          </span>
        )}
      </div>
      <div className="tabular mt-2 text-2xl leading-none font-semibold tracking-tight text-foreground">{value}</div>
      {(sub || trend) && (
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
          {trend && <span className={cn("font-medium", toneText[tone === "neutral" ? "success" : tone])}>{trend}</span>}
          {sub && <span>{sub}</span>}
        </div>
      )}
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}

/* ----------------------------------------------------------------------------------------- */
/* Avatar: photo-free, initials on a tint picked from the name (FR-01).                       */
/* ----------------------------------------------------------------------------------------- */

const avatarTints = [
  "bg-brand-soft text-brand-strong",
  "bg-info-soft text-info",
  "bg-success-soft text-success",
  "bg-warning-soft text-warning",
  "bg-danger-soft text-danger",
];

export function Avatar({ name, size = "md", className }: { name: string; size?: "xs" | "sm" | "md" | "lg" | "xl"; className?: string }) {
  const tint = avatarTints[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % avatarTints.length];
  const sz = { xs: "size-5 text-[9px]", sm: "size-7 text-[11px]", md: "size-9 text-xs", lg: "size-11 text-sm", xl: "size-14 text-lg" }[size];
  return (
    <span aria-hidden className={cn("inline-grid shrink-0 place-items-center rounded-full font-semibold tracking-wide select-none", sz, tint, className)}>
      {initials(name)}
    </span>
  );
}

/* ----------------------------------------------------------------------------------------- */
/* Labels                                                                                     */
/* ----------------------------------------------------------------------------------------- */

const engineBlurb: Record<Engine, string> = {
  TradeGuard: "LiquidMind's document pre-check engine, already used to catch errors in trade filings before submission.",
  TariffIQ: "LiquidMind's classification engine, already used to assign HS codes with an audit trail.",
  Patram: "LiquidMind's document AI, already used for cited Q&A over long regulations and for reading scans.",
  Dwarpal: "LiquidMind's screening engine, already used for sanctions and counterparty checks.",
};

/** Small label naming the LiquidMind engine behind an AI feature (FRD: insurance and pharmacy). */
export function EngineLabel({ engine, className }: { engine: Engine; className?: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span tabIndex={0} className={cn("inline-flex cursor-help items-center gap-1 rounded-md border border-brand/25 bg-brand-soft/60 px-1.5 py-0.5 text-[10.5px] font-semibold tracking-wide text-brand-strong", className)}>
          <span className="size-1.5 rounded-full bg-brand" />
          {engine} engine
        </span>
      </TooltipTrigger>
      <TooltipContent className="max-w-64 text-xs leading-relaxed">{engineBlurb[engine]}</TooltipContent>
    </Tooltip>
  );
}

/** "Illustrative" tag for any number that is not a measured result (NFR-06). */
export function Illustrative({ className, children = "Illustrative" }: { className?: string; children?: React.ReactNode }) {
  return <span className={cn("inline-flex items-center rounded border border-dashed border-border px-1.5 py-px text-[10px] font-medium tracking-wide text-muted-foreground uppercase", className)}>{children}</span>;
}

/** Tag for things that are a fixed rule, not AI (e.g. early-warning score, NUR-01). */
export function RuleTag({ children = "Rule-based, not AI", className }: { children?: React.ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center gap-1 rounded border border-border bg-muted px-1.5 py-px text-[10px] font-medium text-muted-foreground", className)}>{children}</span>;
}

/** Tag for device or partner output that Vaidya does not interpret (BR-20). */
export function DeviceOutputTag({ children = "Device output", className }: { children?: React.ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center gap-1 rounded border border-info/30 bg-info-soft px-1.5 py-px text-[10px] font-medium text-info", className)}>{children}</span>;
}

/* ----------------------------------------------------------------------------------------- */
/* Misc                                                                                       */
/* ----------------------------------------------------------------------------------------- */

export function EmptyState({ icon: I = CircleCheck, title, body, className, children }: { icon?: LucideIcon; title: string; body?: string; className?: string; children?: React.ReactNode }) {
  return (
    <div className={cn("flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-6 py-10 text-center", className)}>
      <span className="grid size-10 place-items-center rounded-full bg-brand-soft text-brand">
        <I aria-hidden className="size-5" />
      </span>
      <p className="mt-3 text-sm font-medium text-foreground">{title}</p>
      {body && <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">{body}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

/** NFR-07: every button does something. Use for actions that are out of the prototype's scope. */
export function comingSoon(what = "This action") {
  toast({ kind: "info", title: "Coming in the pilot", body: `${what} is simulated in this prototype.` });
}

/** Key–value row used in detail panels. */
export function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{label}</dt>
      <dd className="mt-0.5 text-sm text-foreground">{children}</dd>
    </div>
  );
}

/** Waiting-time chip with a clock icon. */
export function WaitChip({ children, tone = "neutral" }: { children: React.ReactNode; tone?: Tone }) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-[11px] font-medium", toneText[tone])}>
      <Clock aria-hidden className="size-3" />
      {children}
    </span>
  );
}

/** A thin progress bar with an accessible label. */
export function Meter({ value, max = 100, tone = "brand", className, label }: { value: number; max?: number; tone?: Tone; className?: string; label?: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const bar: Record<Tone, string> = { success: "bg-success", warning: "bg-warning", danger: "bg-danger", info: "bg-info", neutral: "bg-muted-foreground", brand: "bg-brand", xp: "bg-xp" };
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={max} className={cn("h-1.5 w-full overflow-hidden rounded-full bg-muted", className)}>
      <div className={cn("h-full rounded-full transition-[width] duration-500 ease-out", bar[tone])} style={{ width: `${pct}%` }} />
    </div>
  );
}

/** Dependency-free sparkline (used in tiles and bed cards). */
export function Sparkline({ data, className, tone = "brand", height = 28, fill = true }: { data: number[]; className?: string; tone?: Tone; height?: number; fill?: boolean }) {
  if (data.length < 2) return null;
  const w = 100;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const pts = data.map((v, i) => [(i / (data.length - 1)) * w, height - 2 - ((v - min) / span) * (height - 4)] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none" aria-hidden className={cn("w-full overflow-visible", toneText[tone], className)} style={{ height }}>
      {fill && <path d={`${line} L${w},${height} L0,${height} Z`} fill="currentColor" opacity={0.1} />}
      <path d={line} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Ring progress (readiness scores, mission rings). */
export function Ring({ value, size = 44, stroke = 4, tone = "brand", children, className, label }: { value: number; size?: number; stroke?: number; tone?: Tone; children?: React.ReactNode; className?: string; label?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value));
  return (
    <span role="img" aria-label={label ?? `${Math.round(pct)}%`} className={cn("relative inline-grid shrink-0 place-items-center", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-muted" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} strokeLinecap="round" stroke="currentColor" strokeDasharray={c} strokeDashoffset={c - (pct / 100) * c} className={cn("transition-[stroke-dashoffset] duration-700 ease-out", toneText[tone])} />
      </svg>
      <span className="tabular absolute inset-0 grid place-items-center text-[11px] font-semibold text-foreground">{children}</span>
    </span>
  );
}

/** Tone for a 0–100 readiness score. */
export const scoreTone = (score: number): Tone => (score >= 100 ? "success" : score >= 70 ? "warning" : "danger");
