"use client";

// FR-12 levels, FR-14 badge cabinet, FR-15 streak, FR-18 impact wallet. Individuals see only
// their own progress here; leaderboards are by team (FR-16).

import Link from "next/link";
import { Ban, Clock, Flame, HeartHandshake, Lock, Sparkles } from "lucide-react";
import { BadgeMedal, LevelBadge, XPBar } from "@/components/game/bits";
import { MissionRow } from "@/components/game/home";
import { Avatar, EmptyState, Illustrative, PageHeader, Panel, StatusPill } from "@/components/kit";
import { usePersona } from "@/components/shell/app-shell";
import { Button } from "@/components/ui/button";
import { BADGES, LEVELS, NEVER_REWARDED, XP_RULES } from "@/data/game-rules";
import { fmtDuration, num, timeAgo } from "@/lib/format";
import { levelInfo } from "@/lib/game/engine";
import { useMyGame } from "@/lib/store/game";
import { cn } from "@/lib/utils";

export default function ProfilePage() {
  const persona = usePersona();
  const g = useMyGame();

  if (!g)
    return (
      <>
        <PageHeader title="My progress" />
        <EmptyState icon={Sparkles} title="Leadership does not earn XP" body="The game layer is for the teams using AI in daily work. Leadership sees the result: adoption, value and the department league.">
          <Button asChild>
            <Link href="/league">Open the department league</Link>
          </Button>
        </EmptyState>
      </>
    );

  const info = levelInfo(g.xp);
  const earned = BADGES.filter((b) => g.badges.includes(b.id));
  const hours = g.impactMinutes / 60;

  return (
    <>
      <PageHeader title="My progress" description="Only you can see this page. Progress is framed as impact: checked work, mistakes caught and time returned to patients." />

      <div className="grid items-start gap-5 xl:grid-cols-[1.15fr_1fr]">
        <Panel bodyClassName="p-0">
          <div className="flex flex-wrap items-center gap-5 bg-gradient-to-br from-brand-soft/70 via-transparent to-xp-soft/50 p-6">
            <div className="relative">
              <Avatar name={persona.name} size="xl" />
              <LevelBadge level={info.level} size="sm" className="absolute -right-1.5 -bottom-1.5" />
            </div>
            <div className="min-w-0 flex-1 basis-56">
              <p className="text-lg font-semibold tracking-tight">{persona.name}</p>
              <p className="text-sm text-muted-foreground">{persona.role}</p>
              <div className="mt-3 max-w-md">
                <XPBar xp={g.xp} />
                <p className="mt-1.5 text-xs text-muted-foreground" data-testid="profile-level">
                  Level {info.level} · {info.title}. {info.meaning}. {info.next ? `${num(info.toNext)} XP to ${info.next.title}.` : "Top level."}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-xp/30 bg-card px-4 py-3">
              <Flame className="size-7 fill-current text-xp" />
              <div>
                <p className="tabular text-2xl leading-none font-semibold">{g.streak}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">day streak</p>
              </div>
            </div>
          </div>
          <ol className="grid grid-cols-5 border-t border-border/70">
            {LEVELS.map((l) => {
              const reached = info.level >= l.level;
              return (
                <li key={l.level} className={cn("border-r border-border/70 px-3 py-3.5 text-center last:border-r-0", l.level === info.level && "bg-brand-soft/50")}>
                  <LevelBadge level={l.level} size="sm" className={cn(!reached && "opacity-30 grayscale")} />
                  <p className={cn("mt-1.5 text-xs font-medium", !reached && "text-muted-foreground")}>{l.title}</p>
                  <p className="tabular text-[10.5px] text-muted-foreground">{num(l.xp)} XP</p>
                </li>
              );
            })}
          </ol>
        </Panel>

        {/* FR-18 impact wallet */}
        <Panel
          title={
            <span className="flex items-center gap-2">
              <HeartHandshake className="size-4 text-brand" /> Impact wallet
            </span>
          }
          action={<Illustrative>Illustrative estimate</Illustrative>}
          data-testid="impact-wallet"
        >
          <p className="text-xs text-muted-foreground">Time returned to patient care this week</p>
          <p className="tabular mt-1 text-4xl font-semibold tracking-tight text-brand-strong">{fmtDuration(g.impactMinutes)}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            from {num(g.counters.approve ?? 0)} drafts you checked and approved. That is about {Math.max(1, Math.round(hours * 4))} more unhurried bedside conversations.
          </p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {[
              ["Drafts approved", g.counters.approve ?? 0],
              ["AI errors caught", g.counters.flag ?? 0],
              ["Cited answers used", g.counters.cited ?? 0],
            ].map(([l, v]) => (
              <div key={l as string} className="rounded-lg bg-surface px-3 py-2.5">
                <p className="tabular text-lg font-semibold">{v as number}</p>
                <p className="text-[11px] leading-snug text-muted-foreground">{l as string}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-muted-foreground">
            <Clock className="mt-px size-3 shrink-0" /> Calculated from approved drafts using fixed values in the rules file (for example, an approved discharge summary counts as 20 minutes).
          </p>
        </Panel>
      </div>

      <h2 className="mt-8 mb-3 text-sm font-semibold">Missions</h2>
      <MissionRow />

      {/* FR-14 badge cabinet */}
      <Panel className="mt-6" title="Badge cabinet" description={`${earned.length} of ${BADGES.length} earned. Locked badges show how to earn them.`} data-testid="badge-cabinet">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {BADGES.map((b) => {
            const has = g.badges.includes(b.id);
            const cur = b.counter ? Math.min(g.counters[b.counter] ?? 0, b.threshold ?? 1) : 0;
            return (
              <li key={b.id} data-badge={b.id} data-earned={has} className={cn("flex items-center gap-3 rounded-xl border p-3", has ? "border-xp/30 bg-xp-soft/30" : "border-border bg-surface/50")}>
                <BadgeMedal badge={b} earned={has} />
                <div className="min-w-0">
                  <p className={cn("flex items-center gap-1.5 text-[13px] font-semibold", !has && "text-muted-foreground")}>
                    {b.name} {!has && <Lock className="size-3" />}
                  </p>
                  <p className="text-[11.5px] leading-snug text-muted-foreground">{has ? b.description : b.rule}</p>
                  {!has && b.threshold && b.threshold > 1 && b.counter !== "level" && (
                    <p className="tabular mt-1 text-[10.5px] font-medium text-muted-foreground">
                      {cur} / {b.threshold}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </Panel>

      <div className="mt-6 grid items-start gap-5 xl:grid-cols-2">
        <Panel title="How XP is earned" description="The game rewards care, accuracy and learning." flush>
          <table className="w-full text-left text-[13px]">
            <tbody className="divide-y divide-border/60">
              {Object.entries(XP_RULES)
                .filter(([k]) => k !== "challengeRepeat")
                .map(([k, r]) => (
                  <tr key={k}>
                    <td className="px-4 py-2.5">
                      <p className="font-medium">{r.label}</p>
                      <p className="text-[11.5px] text-muted-foreground">{k === "challengeFirst" ? "First attempt +30, later attempts +10" : r.condition}</p>
                    </td>
                    <td className="tabular px-4 py-2.5 text-right font-semibold whitespace-nowrap text-xp">{k === "streak" ? "+5 × day" : `+${r.xp}`}</td>
                  </tr>
                ))}
            </tbody>
          </table>
          <div className="border-t border-border/70 bg-surface/60 px-4 py-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-danger uppercase">
              <Ban className="size-3.5" /> Never rewarded
            </p>
            <ul className="mt-2 grid gap-x-4 gap-y-1 text-[12.5px] text-muted-foreground sm:grid-cols-2">
              {NEVER_REWARDED.map((n) => (
                <li key={n} className="flex items-start gap-1.5">
                  <span className="mt-1.5 size-1 shrink-0 rounded-full bg-danger/60" /> {n}
                </li>
              ))}
            </ul>
          </div>
        </Panel>

        <Panel title="Recent XP" description="Every XP event, newest first" flush action={<StatusPill tone="xp" icon={Sparkles}>{num(g.xp)} XP total</StatusPill>}>
          <ul className="scrollbar-thin max-h-[26rem] divide-y divide-border/60 overflow-y-auto" data-testid="xp-events">
            {g.events.map((e) => (
              <li key={e.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-[13px]">{e.label}</p>
                  <p className="text-[11px] text-muted-foreground">{timeAgo(e.at)}</p>
                </div>
                <span className="tabular shrink-0 rounded-full bg-xp-soft px-2 py-0.5 text-xs font-semibold text-xp">+{e.xp}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
