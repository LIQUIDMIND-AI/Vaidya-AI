"use client";

// FR-02: app shell. Left nav with the cohort's screens; top bar with global search, Ask Vaidya,
// XP bar, level badge, streak flame, notifications bell and role switcher; prototype banner.

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Check, ChevronsUpDown, Menu, Moon, RotateCcw, Search, Sparkles, Sun } from "lucide-react";
import { AskPanel } from "@/components/ai/ask-vaidya";
import { CitationViewer } from "@/components/ai/doc-viewer";
import { HistoryDrawer } from "@/components/ai/history-drawer";
import { LevelBadge, StreakFlame, XPBar } from "@/components/game/bits";
import { Avatar } from "@/components/kit";
import { Icon } from "@/components/kit/icon";
import { PatientDrawer } from "@/components/patient/patient-drawer";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { TooltipProvider } from "@/components/ui/tooltip";
import { HOSPITAL, cohortLabels, personaById, personas } from "@/data/personas";
import { searchPatients } from "@/lib/adapters/data";
import { timeAgo } from "@/lib/format";
import { levelInfo } from "@/lib/game/engine";
import { alsoAllowed, cohortHome, cohortNav, gameNav, routeOwner, sharedNav, type NavItem } from "@/lib/nav";
import { resetDemo } from "@/lib/store/demo";
import { useGame, useMyGame } from "@/lib/store/game";
import { usePersonaStore } from "@/lib/store/persona";
import { useUI } from "@/lib/store/ui";
import type { Persona } from "@/lib/types";
import { cn } from "@/lib/utils";
import { PrototypeBanner } from "./banner";
import { Celebrations } from "./celebrations";
import { Logo, LogoMark } from "./logo";
import { Toaster } from "./toasts";

function useHydrated() {
  const [ok, setOk] = useState(false);
  useEffect(() => setOk(true), []);
  return ok;
}

function isActive(pathname: string, href: string, siblings: NavItem[]) {
  if (pathname === href) return true;
  if (!pathname.startsWith(`${href}/`)) return false;
  // A longer sibling that also matches wins (e.g. /nurse vs /nurse/meds).
  return !siblings.some((s) => s.href !== href && s.href.length > href.length && (pathname === s.href || pathname.startsWith(`${s.href}/`)));
}

function NavLink({ item, siblings, onNavigate, collapsed }: { item: NavItem; siblings: NavItem[]; onNavigate?: () => void; collapsed?: boolean }) {
  const pathname = usePathname();
  const active = isActive(pathname, item.href, siblings);
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      title={collapsed ? item.label : undefined}
      className={cn(
        "group flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium transition-colors",
        active ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
        collapsed && "justify-center px-0",
      )}
    >
      <Icon name={item.icon} className={cn("size-4 shrink-0", active ? "text-brand" : "text-muted-foreground group-hover:text-foreground")} />
      {!collapsed && <span className="truncate">{item.label}</span>}
    </Link>
  );
}

function NavGroup({ label, items, onNavigate, collapsed }: { label: string; items: NavItem[]; onNavigate?: () => void; collapsed?: boolean }) {
  return (
    <div>
      {!collapsed ? <p className="mb-1 px-2.5 text-[10.5px] font-semibold tracking-[0.08em] text-muted-foreground/80 uppercase">{label}</p> : <div className="mx-auto mb-2 h-px w-6 bg-border" />}
      <div className="flex flex-col gap-0.5">
        {items.map((i) => (
          <NavLink key={i.href + i.label} item={i} siblings={items} onNavigate={onNavigate} collapsed={collapsed} />
        ))}
      </div>
    </div>
  );
}

function SidebarBody({ persona, onNavigate, collapsed }: { persona: Persona; onNavigate?: () => void; collapsed?: boolean }) {
  const leadership = persona.cohort === "leadership";
  return (
    <>
      <Link href={cohortHome[persona.cohort]} onClick={onNavigate} className={cn("flex h-14 shrink-0 items-center border-b border-sidebar-border px-4", collapsed && "justify-center px-0")} aria-label="Vaidya home">
        {collapsed ? <LogoMark /> : <Logo />}
      </Link>
      <nav aria-label="Main" className="scrollbar-thin flex flex-1 flex-col gap-5 overflow-y-auto px-2.5 py-4">
        <NavGroup label={cohortLabels[persona.cohort]} items={cohortNav[persona.cohort]} onNavigate={onNavigate} collapsed={collapsed} />
        <NavGroup label="One source" items={sharedNav} onNavigate={onNavigate} collapsed={collapsed} />
        <NavGroup label="Game layer" items={leadership ? gameNav.filter((g) => g.href !== "/profile") : gameNav} onNavigate={onNavigate} collapsed={collapsed} />
      </nav>
      {!collapsed && (
        <div className="shrink-0 border-t border-sidebar-border px-4 py-3">
          <p className="text-xs font-medium text-foreground">{HOSPITAL.name}</p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {HOSPITAL.city} · {HOSPITAL.beds} beds · fictional
          </p>
        </div>
      )}
    </>
  );
}

function GlobalSearch() {
  // FR-09: search patients by name or UHID; results open the patient drawer.
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const openPatient = useUI((s) => s.openPatient);
  const inputRef = useRef<HTMLInputElement>(null);
  const results = useMemo(() => (q.trim().length >= 2 ? searchPatients(q).slice(0, 7) : []), [q]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <Popover open={open && q.trim().length >= 2} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div className="relative w-full max-w-sm">
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            ref={inputRef}
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onClick={(e) => e.stopPropagation()}
            placeholder="Search patients by name or UHID"
            aria-label="Search patients by name or UHID"
            className="h-9 w-full rounded-lg border border-border bg-surface pr-12 pl-9 text-sm outline-none placeholder:text-muted-foreground/80 focus:border-ring focus:bg-card focus:ring-3 focus:ring-ring/20"
          />
          <kbd className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded border border-border bg-card px-1.5 py-0.5 font-sans text-[10px] font-medium text-muted-foreground lg:block">Ctrl K</kbd>
        </div>
      </PopoverTrigger>
      <PopoverContent align="start" sideOffset={6} onOpenAutoFocus={(e) => e.preventDefault()} className="w-[min(92vw,24rem)] p-1.5">
        {results.length === 0 ? (
          <p className="px-3 py-4 text-center text-sm text-muted-foreground">No patient matches “{q}”.</p>
        ) : (
          <ul>
            {results.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => {
                    openPatient(p.id);
                    setOpen(false);
                    setQ("");
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-muted focus-visible:bg-muted"
                >
                  <Avatar name={p.name} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{p.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {p.age} {p.sex} · {p.uhid} · {p.ward ? `${p.ward}, bed ${p.bed}` : "OPD"}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}

function NotificationsBell() {
  const g = useMyGame();
  const markRead = useGame((s) => s.markRead);
  const list = g?.notifications ?? [];
  return (
    <Popover onOpenChange={(o) => o && markRead()}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon-lg" aria-label={`Notifications${g?.unread ? `, ${g.unread} unread` : ""}`} className="relative">
          <Bell />
          {!!g?.unread && <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-danger ring-2 ring-background" />}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(92vw,22rem)] p-0">
        <div className="border-b border-border px-4 py-3">
          <p className="text-sm font-semibold">Notifications</p>
          <p className="text-xs text-muted-foreground">Last 20 · XP, missions, badges and tasks</p>
        </div>
        {list.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">Nothing yet.</p>
        ) : (
          <ul className="scrollbar-thin max-h-96 divide-y divide-border/70 overflow-y-auto">
            {list.map((n) => (
              <li key={n.id} className="flex gap-3 px-4 py-2.5">
                <span className={cn("mt-1 size-2 shrink-0 rounded-full", n.kind === "xp" || n.kind === "mission" ? "bg-xp" : n.kind === "badge" || n.kind === "level" ? "bg-brand" : n.kind === "hint" ? "bg-warning" : "bg-muted-foreground/40")} />
                <div className="min-w-0">
                  <p className="text-[13px] leading-snug">{n.title}</p>
                  {n.body && <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{n.body}</p>}
                  <p className="mt-0.5 text-[11px] text-muted-foreground/80">{timeAgo(n.at)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}

export function useTheme() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  const toggle = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("vaidya:theme", next ? "dark" : "light");
    } catch {}
    setDark(next);
  };
  return { dark, toggle };
}

function RoleSwitcher({ persona }: { persona: Persona }) {
  // FR-02: switching role is instant and keeps each persona's game progress.
  const router = useRouter();
  const setPersona = usePersonaStore((s) => s.setPersona);
  const { dark, toggle } = useTheme();
  const go = (p: Persona) => {
    setPersona(p.id);
    router.push(cohortHome[p.cohort]);
  };
  const core = personas.filter((p) => p.tier === "core");
  const extended = personas.filter((p) => p.tier === "extended");
  const row = (p: Persona) => (
    <DropdownMenuItem key={p.id} onSelect={() => go(p)} className="gap-2.5 py-1.5">
      <Avatar name={p.name} size="sm" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-medium">{cohortLabels[p.cohort]}</span>
        <span className="block truncate text-[11px] text-muted-foreground">{p.name}</span>
      </span>
      {p.cohort === persona.cohort && <Check className="size-4 text-brand" />}
    </DropdownMenuItem>
  );
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" aria-label="Switch role" className="flex h-10 items-center gap-2 rounded-lg border border-border bg-card py-1 pr-2 pl-1.5 text-left transition-colors hover:bg-muted">
          <Avatar name={persona.name} size="sm" />
          <span className="hidden min-w-0 leading-tight lg:block">
            <span className="block max-w-36 truncate text-[13px] font-medium">{persona.name}</span>
            <span className="block max-w-36 truncate text-[11px] text-muted-foreground">{persona.role}</span>
          </span>
          <ChevronsUpDown aria-hidden className="size-3.5 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="scrollbar-thin max-h-[min(80vh,40rem)] w-72 overflow-y-auto">
        <DropdownMenuLabel className="text-[11px] tracking-wide text-muted-foreground uppercase">Switch workspace</DropdownMenuLabel>
        <DropdownMenuGroup>{core.map(row)}</DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-[11px] tracking-wide text-muted-foreground uppercase">Extended workspaces</DropdownMenuLabel>
        <DropdownMenuGroup>{extended.map(row)}</DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => router.push("/demo")}>
          <Icon name="LayoutGrid" className="size-4" /> All roles
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault();
            toggle();
          }}
        >
          {dark ? <Sun className="size-4" /> : <Moon className="size-4" />} {dark ? "Light theme" : "Dark theme"}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => resetDemo()} data-testid="reset-demo">
          <RotateCcw className="size-4" /> Reset demo
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function GameCluster() {
  const g = useMyGame();
  if (!g) return null;
  const info = levelInfo(g.xp);
  return (
    <Link href="/profile" aria-label={`Level ${info.level} ${info.title}, ${g.xp} XP. Open my progress`} className="hidden items-center gap-2.5 rounded-lg px-2 py-1 transition-colors hover:bg-muted md:flex">
      <LevelBadge level={info.level} />
      <XPBar xp={g.xp} className="w-32 xl:w-40" />
      <StreakFlame streak={g.streak} />
    </Link>
  );
}

function ShellSkeleton() {
  return (
    <div className="flex h-dvh flex-col">
      <PrototypeBanner />
      <div className="grid flex-1 place-items-center">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <LogoMark className="size-10 animate-pulse" />
          <p className="text-sm">Opening workspace…</p>
        </div>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated();
  const pathname = usePathname();
  const router = useRouter();
  const personaId = usePersonaStore((s) => s.personaId);
  const persona = personaById(personaId);
  const openAsk = useUI((s) => s.openAsk);
  const [mobileNav, setMobileNav] = useState(false);

  // Route guard (Build plan: Routes). A persona opens shared pages and its own workspace;
  // other cohorts' routes redirect home. Leadership can open every route.
  const owner = routeOwner(pathname);
  const allowed =
    !persona || owner === "shared" || owner === null || owner === persona.cohort || persona.cohort === "leadership" || (alsoAllowed[persona.cohort] ?? []).some((p) => pathname.startsWith(p));

  useEffect(() => {
    if (!hydrated) return;
    if (!persona) router.replace("/demo");
    else if (!allowed) router.replace(cohortHome[persona.cohort]);
  }, [hydrated, persona, allowed, router]);

  if (!hydrated || !persona || !allowed) return <ShellSkeleton />;

  return (
    <TooltipProvider delayDuration={150}>
      <div className="flex h-dvh flex-col overflow-hidden bg-background">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-1 focus:left-1 focus:z-[100] focus:rounded-md focus:bg-card focus:px-3 focus:py-1.5 focus:text-sm focus:shadow">
          Skip to content
        </a>
        <PrototypeBanner />
        <div className="flex min-h-0 flex-1">
          {/* Sidebar: icon rail on tablet, full on desktop */}
          <aside className="hidden w-[60px] shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:flex lg:hidden">
            <SidebarBody persona={persona} collapsed />
          </aside>
          <aside className="hidden w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
            <SidebarBody persona={persona} />
          </aside>

          <div className="flex min-w-0 flex-1 flex-col">
            <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border bg-card/80 px-3 backdrop-blur md:gap-3 md:px-5">
              <Button variant="ghost" size="icon-lg" className="md:hidden" aria-label="Open menu" onClick={() => setMobileNav(true)}>
                <Menu />
              </Button>
              <GlobalSearch />
              <div className="flex-1" />
              <Button variant="outline" size="lg" onClick={() => openAsk()} className="gap-1.5 border-brand/30 bg-brand-soft/60 text-brand-strong hover:bg-brand-soft" data-testid="ask-vaidya-button">
                <Sparkles className="size-4" />
                <span className="hidden sm:inline">Ask Vaidya</span>
              </Button>
              <GameCluster />
              <NotificationsBell />
              <RoleSwitcher persona={persona} />
            </header>
            <main id="main" tabIndex={-1} className="scrollbar-thin min-h-0 flex-1 overflow-y-auto outline-none">
              <div className="mx-auto w-full max-w-[1400px] px-4 py-6 md:px-7 md:py-7">{children}</div>
            </main>
          </div>
        </div>

        <Sheet open={mobileNav} onOpenChange={setMobileNav}>
          <SheetContent side="left" className="w-64 gap-0 p-0" showCloseButton={false}>
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <SidebarBody persona={persona} onNavigate={() => setMobileNav(false)} />
          </SheetContent>
        </Sheet>

        <AskPanel />
        <PatientDrawer />
        <CitationViewer />
        <HistoryDrawer />
        <Toaster />
        <Celebrations />
      </div>
    </TooltipProvider>
  );
}

/** The active persona. Only use inside the app shell (a persona is always set there). */
export function usePersona(): Persona {
  const id = usePersonaStore((s) => s.personaId);
  return personaById(id) ?? personas[0];
}
