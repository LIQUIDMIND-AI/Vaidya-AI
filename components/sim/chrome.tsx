"use client";

// SIM-01: shared frame for the simulation: top bar, breadcrumbs, persona portrait and small labels.

import Link from "next/link";
import { ChevronRight, Flame, LayoutGrid, RotateCcw, Zap } from "lucide-react";
import { Icon } from "@/components/kit/icon";
import { Logo } from "@/components/shell/logo";
import { Button } from "@/components/ui/button";
import { TRACKS, type Track } from "@/data/sim";
import { resetDemo } from "@/lib/store/demo";
import { levelFor, totalXp, useHydrated, useSim } from "@/lib/store/sim";
import { cn } from "@/lib/utils";

export function useXp() {
  const runs = useSim((s) => s.runs);
  const practice = useSim((s) => s.practice);
  const hydrated = useHydrated();
  const xp = hydrated ? totalXp(runs, practice) : 0;
  return { xp, level: levelFor(xp), hydrated };
}

export function SimHeader() {
  const { xp, level } = useXp();
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5">
        <Link href="/sim" aria-label="Simulation home" className="flex items-center gap-3">
          <Logo />
          <span className="hidden rounded-full bg-brand-soft px-2.5 py-1 text-[11px] font-semibold tracking-wide text-brand-strong sm:inline">Simulation</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link href="/sim/arena" data-testid="xp-chip" className="flex items-center gap-2 rounded-full border border-border bg-background py-1 pr-3 pl-1 text-[13px] font-medium transition-colors hover:border-xp/50">
            <span className="grid size-7 place-items-center rounded-full bg-xp-soft text-xp">
              <Zap className="size-3.5" aria-hidden />
            </span>
            <span className="tabular">{xp} XP</span>
            <span className="hidden text-muted-foreground sm:inline">· Level {level.level} {level.title}</span>
          </Link>
          <Button asChild variant="ghost" size="lg" className="hidden md:inline-flex">
            <Link href="/demo">
              <LayoutGrid /> Workspaces
            </Link>
          </Button>
          <Button variant="ghost" size="icon-lg" aria-label="Reset progress" title="Reset progress" onClick={() => resetDemo("/sim")}>
            <RotateCcw />
          </Button>
        </div>
      </div>
    </header>
  );
}

export function Crumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="border-b border-border bg-card">
      <ol className="mx-auto flex h-10 w-full max-w-6xl items-center gap-1.5 px-5 text-[13px]">
        {items.map((it, i) => (
          <li key={it.label} className="flex min-w-0 items-center gap-1.5">
            {i > 0 && <ChevronRight aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />}
            {it.href ? (
              <Link href={it.href} className="font-medium hover:text-brand">
                {it.label}
              </Link>
            ) : (
              <span className="truncate text-muted-foreground">{it.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

const trackTone: Record<Track, string> = {
  ops: "bg-info-soft text-info",
  ai: "bg-brand-soft text-brand-strong",
  arena: "bg-xp-soft text-xp",
};

export function TrackBadge({ track, className }: { track: Track; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold", trackTone[track], className)}>
      <Icon name={TRACKS[track].icon} className="size-3" />
      {TRACKS[track].short}
    </span>
  );
}

export function TrackIcon({ track, className }: { track: Track; className?: string }) {
  return (
    <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", trackTone[track], className)}>
      <Icon name={TRACKS[track].icon} className="size-5" />
    </span>
  );
}

export function Bar({ value, className, tone = "brand" }: { value: number; className?: string; tone?: "brand" | "xp" }) {
  return (
    <div className={cn("h-1.5 overflow-hidden rounded-full bg-muted", className)} role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
      <div className={cn("h-full rounded-full transition-all duration-500", tone === "xp" ? "bg-xp" : "bg-brand")} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function LevelCard() {
  const { xp, level } = useXp();
  return (
    <section className="rounded-2xl border border-border bg-card p-5" data-testid="level-card">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold">Your level</h2>
        <span className="flex items-center gap-1 text-xs font-medium text-xp">
          <Flame className="size-3.5" aria-hidden /> {xp} XP
        </span>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-xl bg-xp-soft text-lg font-semibold text-xp tabular">{level.level}</span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{level.title}</p>
          <p className="text-xs text-muted-foreground">{level.next ? `${level.next.at - xp} XP to ${level.next.title}` : "Top level reached"}</p>
        </div>
      </div>
      <Bar value={level.pct} tone="xp" className="mt-4" />
    </section>
  );
}
