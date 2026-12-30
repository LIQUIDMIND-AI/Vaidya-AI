"use client";

// SIM-01: shared frame for the simulation: top bar, breadcrumbs, persona portrait and small labels.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Flame, Moon, RotateCcw, Sun } from "lucide-react";
import { LevelBadge, XPBar } from "@/components/game/bits";
import { Avatar } from "@/components/kit";
import { Icon } from "@/components/kit/icon";
import { useTheme } from "@/components/shell/app-shell";
import { Logo } from "@/components/shell/logo";
import { Button } from "@/components/ui/button";
import { TRACKS, simPersonaById, type Track } from "@/data/sim";
import { num } from "@/lib/format";
import { levelInfo } from "@/lib/game/engine";
import { resetDemo } from "@/lib/store/demo";
import { useMyGame } from "@/lib/store/game";
import { usePersonaStore } from "@/lib/store/persona";
import { useHydrated } from "@/lib/store/sim";
import { cn } from "@/lib/utils";

/** The active sim persona (the one you chose on "Who are you today?"), or null before a choice. */
export function useSimPersona() {
  const hydrated = useHydrated();
  const id = usePersonaStore((s) => s.personaId);
  return hydrated ? (simPersonaById(id ?? undefined) ?? null) : null;
}

/** XP and level of the persona you are playing, from the game engine (FR-11, FR-12). */
export function useXp() {
  const persona = useSimPersona();
  const g = useMyGame();
  const active = !!persona && !!g;
  const xp = active ? g.xp : 0;
  const info = levelInfo(xp);
  return { xp, active, streak: active ? g.streak : 0, level: { level: info.level, title: info.title, next: info.next, toNext: info.toNext, pct: Math.round(info.progress * 100) } };
}

const NAV: { group: string; items: { href: string; label: string; icon: string }[] }[] = [
  {
    group: "One source",
    items: [
      { href: "/ask", label: "Ask Vaidya", icon: "Sparkles" },
      { href: "/knowledge", label: "Knowledge hub", icon: "LibraryBig" },
      { href: "/sources", label: "Connected sources", icon: "Cable" },
    ],
  },
  {
    group: "Game layer",
    items: [
      { href: "/sim/arena", label: "Training arena", icon: "Swords" },
      { href: "/league", label: "Department league", icon: "Trophy" },
      { href: "/profile", label: "My progress", icon: "Award" },
    ],
  },
];

const isOn = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

export function SimHeader() {
  const { xp, level, active, streak } = useXp();
  const persona = useSimPersona();
  const pathname = usePathname();
  const { dark, toggle } = useTheme();
  // A chapter is a focused task: no side navigation while one is open.
  const inChapter = /^\/sim\/(?!arena)[^/]+\/[^/]+/.test(pathname);
  const link = (on: boolean) => cn("inline-flex h-8 shrink-0 items-center gap-1 rounded-full px-2 text-[13px] font-medium transition-colors", on ? "bg-brand-soft text-brand-strong" : "text-muted-foreground hover:bg-muted hover:text-foreground");

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-5">
        <Link href="/sim" aria-label="Choose a persona" className="flex shrink-0 items-center gap-3">
          <Logo />
        </Link>
        <div className="flex min-w-0 items-center gap-2">
          {persona && (
            <Link href={`/sim/${persona.id}`} data-testid="persona-chip" className="flex min-w-0 shrink-0 items-center gap-2 rounded-full border border-border bg-background p-1 text-[13px] transition-colors hover:border-brand/50 sm:shrink sm:pr-3">
              <Avatar name={persona.name} size="sm" className="shrink-0" />
              <span className="hidden min-w-0 sm:block">
                <span className="block truncate leading-tight font-semibold">{persona.name}</span>
                <span className="block truncate text-[11px] leading-tight text-muted-foreground">{persona.role}</span>
              </span>
            </Link>
          )}
          {persona && (
            <Link href="/sim" data-testid="nav-switch" title="Switch persona" className="hidden h-9 shrink-0 sm:inline-flex items-center gap-1.5 rounded-full px-2.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
              <Icon name="ArrowLeftRight" className="size-4" />
              <span className="hidden md:inline">Switch</span>
            </Link>
          )}
          {active ? (
            <Link href="/profile" data-testid="xp-chip" className="flex shrink-0 items-center gap-2 rounded-full border border-border bg-background py-1 pr-3 pl-1.5 text-[13px] font-medium transition-colors hover:border-xp/50">
              <LevelBadge level={level.level} size="sm" />
              <span className="tabular">{num(xp)} XP</span>
              <span className="hidden text-muted-foreground lg:inline">· {level.title}</span>
              <span className="hidden items-center gap-0.5 font-semibold text-xp tabular sm:inline-flex" aria-label={`${streak}-day streak`}>
                <Flame className="size-3.5 fill-current" aria-hidden /> {streak}
              </span>
            </Link>
          ) : (
            <span data-testid="xp-chip" className="hidden rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground sm:inline">
              Choose a persona to start
            </span>
          )}
          <Button variant="ghost" size="icon-lg" aria-label={dark ? "Use the light theme" : "Use the dark theme"} title="Theme" onClick={toggle} className="hidden sm:inline-flex">
            {dark ? <Sun /> : <Moon />}
          </Button>
          <Button variant="ghost" size="icon-lg" aria-label="Reset demo" title="Reset demo" data-testid="reset-demo" onClick={() => resetDemo("/sim")}>
            <RotateCcw />
          </Button>
        </div>
      </div>

      {!inChapter && (
        <nav aria-label="Main" className="border-t border-border/70" data-testid="main-nav">
          <div className="scrollbar-thin mx-auto flex h-12 w-full max-w-6xl items-center gap-0.5 overflow-x-auto px-5">
            <Link href={persona ? `/sim/${persona.id}` : "/sim"} className={link(pathname === "/sim" || (!!persona && pathname === `/sim/${persona.id}`))} data-testid="nav-day">
              <Icon name={persona ? "CalendarDays" : "Users"} className="size-4" />
              {persona ? "My day" : "Personas"}
            </Link>
            {NAV.map((g) => (
              <div key={g.group} className="flex shrink-0 items-center gap-0.5">
                <span className="mx-1.5 h-5 w-px bg-border" aria-hidden />
                <span className="mr-1 hidden text-[10.5px] font-semibold tracking-[0.1em] text-muted-foreground/80 uppercase lg:inline">{g.group}</span>
                {g.items.map((it) => (
                  <Link key={it.href} href={it.href} className={link(isOn(pathname, it.href))} aria-current={isOn(pathname, it.href) ? "page" : undefined}>
                    <Icon name={it.icon} className="size-4" />
                    {it.label}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </nav>
      )}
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
  const { xp, level, active, streak } = useXp();
  if (!active) return null;
  return (
    <section className="rounded-2xl border border-border bg-card p-5" data-testid="level-card">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold">Your level</h2>
        <span className="flex items-center gap-1 rounded-full bg-xp-soft px-2 py-0.5 text-xs font-semibold text-xp tabular">
          <Flame className="size-3.5 fill-current" aria-hidden /> {streak}-day streak
        </span>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <LevelBadge level={level.level} />
        <div className="min-w-0 flex-1">
          <XPBar xp={xp} />
          <p className="mt-1.5 text-xs text-muted-foreground">{level.next ? `${num(level.toNext)} XP to ${level.next.title}` : "Top level reached"}</p>
        </div>
      </div>
    </section>
  );
}
