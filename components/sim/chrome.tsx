"use client";

// SIM-01: shared frame for the app: the sidebar, breadcrumbs and small labels.

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronRight, Flame, Menu, Moon, RotateCcw, Sun } from "lucide-react";
import { LevelBadge, XPBar } from "@/components/game/bits";
import { Avatar } from "@/components/kit";
import { Icon } from "@/components/kit/icon";
import { useTheme } from "@/lib/theme";
import { Logo } from "@/components/shell/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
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

interface NavItem {
  href: string;
  label: string;
  icon: string;
  testid?: string;
}

const isOn = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

/** The sidebar's contents. Used as the fixed left rail on a laptop and inside a drawer on a phone. */
function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  const { xp, level, active, streak } = useXp();
  const persona = useSimPersona();
  const pathname = usePathname();
  const { dark, toggle } = useTheme();
  const day = persona ? `/sim/${persona.id}` : "/sim";

  const groups: { group: string; items: NavItem[] }[] = [
    {
      group: "Workspace",
      items: [
        { href: day, label: persona ? "My day" : "Personas", icon: persona ? "CalendarDays" : "Users", testid: "nav-day" },
        { href: "/files", label: "Patient files", icon: "FolderHeart", testid: "nav-files" },
      ],
    },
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
  // "My day" stays lit on the persona picker, the portal and inside a chapter.
  const on = (it: NavItem) => (it.testid === "nav-day" ? pathname === "/sim" || (/^\/sim\/[^/]+/.test(pathname) && !pathname.startsWith("/sim/arena")) : isOn(pathname, it.href));

  return (
    <div className="flex h-full flex-col">
      <Link href="/sim" aria-label="Vaidya: choose a persona" onClick={onNavigate} className="flex h-16 shrink-0 items-center px-5">
        <Logo />
      </Link>

      <div className="px-3">
        {persona ? (
          <div className="flex items-center gap-1 rounded-xl border border-border bg-background p-1.5">
            <Link href={`/sim/${persona.id}`} onClick={onNavigate} data-testid="persona-chip" className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg p-1 transition-colors hover:bg-muted">
              <Avatar name={persona.name} size="sm" className="shrink-0" />
              <span className="min-w-0">
                <span className="block truncate text-[13px] leading-tight font-semibold">{persona.name}</span>
                <span className="block truncate text-[11px] leading-snug text-muted-foreground">{persona.role}</span>
              </span>
            </Link>
            <Link href="/sim" onClick={onNavigate} data-testid="nav-switch" title="Switch persona" aria-label="Switch persona" className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
              <Icon name="ArrowLeftRight" className="size-4" />
            </Link>
          </div>
        ) : (
          <Link href="/sim" onClick={onNavigate} className="flex items-center gap-2.5 rounded-xl border border-dashed border-border p-2.5 text-[13px] font-medium text-muted-foreground transition-colors hover:border-brand/50 hover:text-foreground">
            <span className="grid size-8 place-items-center rounded-full bg-muted">
              <Icon name="UserRound" className="size-4" />
            </span>
            Choose a persona
          </Link>
        )}
      </div>

      <nav aria-label="Main" data-testid="main-nav" className="scrollbar-thin mt-4 flex-1 space-y-5 overflow-y-auto px-3 pb-4">
        {groups.map((g) => (
          <div key={g.group}>
            <p className="mb-1.5 px-2.5 text-[10.5px] font-semibold tracking-[0.1em] text-muted-foreground/80 uppercase">{g.group}</p>
            <ul className="space-y-0.5">
              {g.items.map((it) => {
                const active = on(it);
                return (
                  <li key={it.label}>
                    <Link
                      href={it.href}
                      onClick={onNavigate}
                      data-testid={it.testid}
                      aria-current={active ? "page" : undefined}
                      className={cn("flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13.5px] font-medium transition-colors", active ? "bg-brand-soft text-brand-strong" : "text-muted-foreground hover:bg-muted hover:text-foreground")}
                    >
                      <Icon name={it.icon} className="size-4 shrink-0" />
                      {it.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 space-y-2 border-t border-border p-3">
        {active ? (
          <Link href="/profile" onClick={onNavigate} data-testid="xp-chip" className="block rounded-xl border border-border bg-background p-3 transition-colors hover:border-xp/50">
            <span className="flex items-center gap-2.5">
              <LevelBadge level={level.level} size="sm" />
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block text-[13px] font-semibold tabular">{num(xp)} XP</span>
                <span className="block truncate text-[11px] text-muted-foreground">{level.title}</span>
              </span>
              <span className="inline-flex items-center gap-0.5 rounded-full bg-xp-soft px-1.5 py-0.5 text-[11px] font-semibold text-xp tabular" aria-label={`${streak}-day streak`}>
                <Flame className="size-3 fill-current" aria-hidden /> {streak}
              </span>
            </span>
            <XPBar xp={xp} showNumbers={false} className="mt-2.5" />
            <span className="mt-1.5 block text-[11px] text-muted-foreground">{level.next ? `${num(level.toNext)} XP to ${level.next.title}` : "Top level reached"}</span>
          </Link>
        ) : (
          <p data-testid="xp-chip" className="rounded-xl bg-muted px-3 py-2.5 text-xs leading-relaxed font-medium text-muted-foreground">
            Choose a persona to start earning points
          </p>
        )}
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={toggle} className="flex-1 justify-start gap-2 text-muted-foreground" aria-label={dark ? "Use the light theme" : "Use the dark theme"}>
            {dark ? <Sun /> : <Moon />} {dark ? "Light theme" : "Dark theme"}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => resetDemo("/sim")} data-testid="reset-demo" title="Reset demo" className="gap-2 text-muted-foreground">
            <RotateCcw /> Reset
          </Button>
        </div>
      </div>
    </div>
  );
}

/** Fixed left rail (laptop and wider). */
export function SimSidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 self-start border-r border-border bg-card lg:block" data-testid="sidebar">
      <SidebarBody />
    </aside>
  );
}

/** Slim top bar with a menu button (phone and tablet); the sidebar opens as a drawer. */
export function SimMobileBar() {
  const [open, setOpen] = useState(false);
  const { xp, active } = useXp();
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-card/95 px-4 backdrop-blur lg:hidden">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon-lg" aria-label="Open menu" onClick={() => setOpen(true)}>
          <Menu />
        </Button>
        <Link href="/sim" aria-label="Vaidya">
          <Logo sub={false} />
        </Link>
      </div>
      {active && (
        <Link href="/profile" className="rounded-full border border-border bg-background px-3 py-1 text-[13px] font-medium tabular">
          {num(xp)} XP
        </Link>
      )}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-72 gap-0 p-0">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SidebarBody onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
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
