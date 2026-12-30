"use client";

// The top row every cohort home screen shares (FRD: cohort features): greeting, today's
// missions, XP and level, streak, and a "Waiting for your review" count. Plus the inbox of
// tasks other teams have sent (FRD: App map).

import Link from "next/link";
import { ArrowRight, CalendarCheck, Check, ClipboardCheck, Inbox, Target, Users } from "lucide-react";
import { Meter, Panel, StatusPill } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { usePersona } from "@/components/shell/app-shell";
import { Button } from "@/components/ui/button";
import { MISSIONS } from "@/data/game-rules";
import { patientById } from "@/data/patients";
import { HOSPITAL, cohortLabels } from "@/data/personas";
import { useTasksFor } from "@/lib/adapters/hooks";
import { fmtDate, timeAgo } from "@/lib/format";
import { levelInfo } from "@/lib/game/engine";
import { useDemo } from "@/lib/store/demo";
import { useMyGame } from "@/lib/store/game";
import type { Mission } from "@/lib/types";
import { cn } from "@/lib/utils";
import { LevelBadge, StreakFlame, XPBar } from "./bits";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

const firstName = (name: string) => {
  const parts = name.split(" ");
  return /^(Dr|Sister)$/.test(parts[0]) ? `${parts[0]} ${parts[1]}` : parts[0];
};

export function MissionCard({ mission, progress, done }: { mission: Mission; progress: number; done: boolean }) {
  const pct = Math.round((progress / mission.target) * 100);
  return (
    <div data-testid="mission-card" data-mission={mission.id} data-done={done} className={cn("flex min-w-0 flex-col rounded-xl border bg-card p-3.5 transition-colors", done ? "border-success/35 bg-success-soft/30" : "border-border")}>
      <div className="flex items-center justify-between gap-2">
        <span className={cn("inline-flex items-center gap-1 text-[10.5px] font-semibold tracking-wide whitespace-nowrap uppercase", mission.period === "daily" ? "text-brand" : "text-info")}>
          {mission.period === "daily" ? <Target aria-hidden className="size-3" /> : <CalendarCheck aria-hidden className="size-3" />}
          {mission.period === "daily" ? "Today" : "This week"}
          {mission.team && (
            <span className="ml-1 inline-flex items-center gap-0.5 text-muted-foreground normal-case">
              <Users aria-hidden className="size-3" /> team
            </span>
          )}
        </span>
        {done ? (
          <StatusPill tone="success" icon={Check}>
            Done
          </StatusPill>
        ) : (
          <span className="tabular shrink-0 rounded-full bg-xp-soft px-1.5 py-0.5 text-[10.5px] font-semibold whitespace-nowrap text-xp">+{mission.xp} XP</span>
        )}
      </div>
      <p className="mt-2 line-clamp-2 min-h-[2.5rem] text-[13px] leading-snug font-medium text-foreground">{mission.title}</p>
      <div className="mt-auto pt-2.5">
        <Meter value={progress} max={mission.target} tone={done ? "success" : "brand"} label={mission.title} />
        <p className="tabular mt-1.5 text-[11px] text-muted-foreground">
          {mission.unit === "%" ? `${progress}% of ${mission.target}%` : `${progress} of ${mission.target}${mission.unit ? ` ${mission.unit}` : ""}`}
          <span className="sr-only"> ({pct}%)</span>
        </p>
      </div>
    </div>
  );
}

export function MissionRow({ className }: { className?: string }) {
  const persona = usePersona();
  const g = useMyGame();
  const missions = MISSIONS.filter((m) => m.cohort === persona.cohort);
  if (!g || missions.length === 0) return null;
  const sorted = [...missions].sort((a, b) => (a.period === b.period ? 0 : a.period === "daily" ? -1 : 1));
  return (
    <div className={cn("grid gap-3 sm:grid-cols-2 lg:grid-cols-3", sorted.length >= 5 ? "2xl:grid-cols-5" : sorted.length === 4 ? "xl:grid-cols-4" : "", className)} aria-label="Missions">
      {sorted.map((m) => {
        const st = g.missions[m.id] ?? { progress: m.progress, done: false };
        return <MissionCard key={m.id} mission={m} progress={st.progress} done={st.done || st.progress >= m.target} />;
      })}
    </div>
  );
}

/**
 * The shared top of every cohort home screen.
 *   <WorkspaceHeader waiting={3} waitingHint="2 notes · 1 discharge summary" />
 */
export function WorkspaceHeader({
  waiting,
  waitingLabel = "Waiting for your review",
  waitingHint,
  waitingHref,
  subtitle,
  actions,
  missions = true,
}: {
  waiting: number;
  waitingLabel?: string;
  waitingHint?: string;
  waitingHref?: string;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  missions?: boolean;
}) {
  const persona = usePersona();
  const g = useMyGame();
  const info = g ? levelInfo(g.xp) : null;
  const waitingTile = (
    <div className="flex h-full items-center gap-3 rounded-xl border border-border bg-card px-4 py-3" data-testid="waiting-count">
      <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", waiting > 0 ? "bg-warning-soft text-warning" : "bg-success-soft text-success")}>
        <ClipboardCheck aria-hidden className="size-[18px]" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-muted-foreground">{waitingLabel}</p>
        <p className="flex items-baseline gap-2">
          <span className="tabular text-xl leading-tight font-semibold">{waiting}</span>
          {waitingHint && <span className="truncate text-xs text-muted-foreground">{waitingHint}</span>}
        </p>
      </div>
      {waitingHref && <ArrowRight aria-hidden className="ml-auto size-4 text-muted-foreground" />}
    </div>
  );
  return (
    <div className="mb-6 space-y-4">
      <div className="flex flex-wrap items-stretch gap-3">
        <div className="mr-auto min-w-0 self-center">
          <p className="text-xs font-medium text-muted-foreground">
            {fmtDate(new Date())} · {persona.department} · {HOSPITAL.short}
          </p>
          <h1 className="mt-1 text-[1.6rem] leading-tight font-semibold tracking-tight">
            {greeting()}, {firstName(persona.name)}
          </h1>
          {subtitle && <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">{subtitle}</p>}
        </div>
        {actions && <div className="flex items-center gap-2 self-center">{actions}</div>}
        {waitingHref ? (
          <Link href={waitingHref} className="rounded-xl transition-shadow hover:shadow-md">
            {waitingTile}
          </Link>
        ) : (
          waitingTile
        )}
        {g && info && (
          <Link href="/profile" className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 transition-shadow hover:shadow-md" aria-label="Open my progress">
            <LevelBadge level={info.level} />
            <div className="w-40">
              <XPBar xp={g.xp} />
              <p className="mt-1 text-[11px] text-muted-foreground">{info.next ? `${info.toNext} XP to ${info.next.title}` : "Top level reached"}</p>
            </div>
            <StreakFlame streak={g.streak} />
          </Link>
        )}
      </div>
      {missions && <MissionRow />}
    </div>
  );
}

/** Tasks other cohorts have sent to this one ("Send to" and "Nudge" land here). */
export function TaskInbox({ className, title = "From other teams", limit = 6 }: { className?: string; title?: string; limit?: number }) {
  const persona = usePersona();
  const tasks = useTasksFor(persona.cohort);
  const complete = useDemo((s) => s.completeTask);
  const open = tasks.filter((t) => t.status === "open");
  return (
    <Panel
      title={title}
      description="Tasks sent to your team from other workspaces. One source, so nothing is lost between departments."
      action={
        <StatusPill tone={open.length ? "warning" : "success"} icon={Inbox}>
          {open.length} open
        </StatusPill>
      }
      flush
      className={className}
      data-testid="task-inbox"
    >
      {tasks.length === 0 ? (
        <p className="px-4 py-6 text-center text-sm text-muted-foreground">No tasks from other teams right now.</p>
      ) : (
        <ul className="divide-y divide-border/70">
          {tasks.slice(0, limit).map((t) => {
            const p = patientById(t.patientId);
            return (
              <li key={t.id} data-testid="task-item" className={cn("flex items-start gap-3 px-4 py-3", t.status === "done" && "opacity-55")}>
                <div className="min-w-0 flex-1">
                  <p className={cn("text-[13px] leading-snug", t.status === "done" && "line-through")}>{t.text}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-[11px] text-muted-foreground">
                    <span className="font-medium text-foreground/70">{cohortLabels[t.fromCohort]}</span>
                    {t.fromName && <span>· {t.fromName}</span>}
                    <span>· {timeAgo(t.createdAt)}</span>
                    {p && (
                      <>
                        <span>·</span>
                        <PatientLink id={p.id} name={p.name} className="text-[11px] font-medium text-brand" />
                      </>
                    )}
                  </p>
                </div>
                {t.status === "open" ? (
                  <Button size="sm" variant="outline" onClick={() => complete(t.id)}>
                    <Check /> Done
                  </Button>
                ) : (
                  <StatusPill tone="success" icon={Check}>
                    Done
                  </StatusPill>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
