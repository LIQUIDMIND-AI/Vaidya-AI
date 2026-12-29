"use client";

// FR-16 / LEAD-04: department league. Score = average XP per active staff member + team mission
// bonuses. Individuals are never ranked publicly. The user's department is highlighted.

import { ArrowDown, ArrowUp, Minus, Trophy, Users } from "lucide-react";
import { Illustrative, Panel, StatusPill } from "@/components/kit";
import { usePersona } from "@/components/shell/app-shell";
import { LEAGUE } from "@/data/game-rules";
import { personas } from "@/data/personas";
import { leagueScore } from "@/lib/game/engine";
import { num } from "@/lib/format";
import { useGame } from "@/lib/store/game";
import { cn } from "@/lib/utils";

export function useLeague() {
  const byPersona = useGame((s) => s.byPersona);
  // XP earned in the demo lifts the persona's team average, so the table reacts to play.
  return LEAGUE.map((t) => {
    const gained = personas.filter((p) => p.team === t.team && p.cohort !== "leadership").reduce((n, p) => n + Math.max(0, (byPersona[p.id]?.xp ?? p.xp) - p.xp), 0);
    const avgXp = t.avgXp + gained / t.activeStaff;
    return { ...t, avgXp, score: leagueScore(avgXp, t.missionBonus) };
  })
    .sort((a, b) => b.score - a.score)
    .map((t, i) => ({ ...t, rank: i + 1 }));
}

export function LeagueTable({ limit, className, compact }: { limit?: number; className?: string; compact?: boolean }) {
  const persona = usePersona();
  const rows = useLeague();
  const max = rows[0]?.score ?? 1;
  const shown = limit ? rows.slice(0, limit) : rows;
  return (
    <Panel
      flush
      className={className}
      title={
        <span className="flex items-center gap-2">
          <Trophy className="size-4 text-xp" /> Department league · this week
        </span>
      }
      description="Teams, never individuals. Score = average XP per active staff member + team mission bonuses."
      action={<Illustrative />}
      data-testid="league-table"
    >
      <ol>
        {shown.map((t) => {
          const mine = t.team === persona.team;
          const delta = t.lastWeekRank - t.rank;
          return (
            <li key={t.team} data-mine={mine} className={cn("flex items-center gap-3 border-b border-border/60 px-4 last:border-b-0", compact ? "py-2" : "py-3", mine && "bg-brand-soft/50")}>
              <span className={cn("tabular grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold", t.rank <= 3 ? "bg-xp-soft text-xp" : "bg-muted text-muted-foreground")}>{t.rank}</span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-[13px] font-medium">
                  <span className="truncate">{t.team}</span>
                  {mine && (
                    <StatusPill tone="brand" icon={null}>
                      Your team
                    </StatusPill>
                  )}
                </p>
                {!compact && (
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <div className={cn("h-full rounded-full transition-[width] duration-700", mine ? "bg-brand" : "bg-brand/45")} style={{ width: `${(t.score / max) * 100}%` }} />
                    </div>
                    <span className="hidden w-40 shrink-0 items-center gap-1 text-[11px] text-muted-foreground sm:flex">
                      <Users className="size-3" /> {t.activeStaff} active · bonus {t.missionBonus ? `+${t.missionBonus}` : "0"}
                    </span>
                  </div>
                )}
              </div>
              <span className={cn("inline-flex w-12 shrink-0 items-center justify-end gap-0.5 text-[11px] font-medium", delta > 0 ? "text-success" : delta < 0 ? "text-danger" : "text-muted-foreground")} title={`Last week: rank ${t.lastWeekRank}`}>
                {delta > 0 ? <ArrowUp className="size-3" /> : delta < 0 ? <ArrowDown className="size-3" /> : <Minus className="size-3" />}
                {delta !== 0 ? Math.abs(delta) : "same"}
              </span>
              <span className="tabular w-14 shrink-0 text-right text-sm font-semibold">{num(t.score)}</span>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}
