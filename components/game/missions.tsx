"use client";

// FR-13: mission cards for the persona being played.

import { CalendarCheck, Check, Target, Users } from "lucide-react";
import { Meter, StatusPill } from "@/components/kit";
import { MISSIONS } from "@/data/game-rules";
import { useMyGame } from "@/lib/store/game";
import { usePersona } from "@/lib/store/persona";
import type { Mission } from "@/lib/types";
import { cn } from "@/lib/utils";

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
