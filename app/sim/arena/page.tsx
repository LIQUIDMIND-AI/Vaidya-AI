"use client";

// SIM-01, FR-17: training arena. Quick practice rounds (does the source support the AI's claim?),
// team "spot the error" challenges, the arena chapter from each persona, the level ladder and how
// XP is earned. Everything here pays into the same XP, missions and badges as the scenarios.

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BookOpen, Check, CircleCheck, CircleX, RotateCcw, Sparkles, Zap } from "lucide-react";
import { TeamChallenges } from "@/components/game/team-challenges";
import { Bar, LevelCard, TrackBadge, useXp } from "@/components/sim/chrome";
import { Button } from "@/components/ui/button";
import { EARNING_RULES, LEVELS, NEVER_REWARDED } from "@/data/game-rules";
import { XP, practiceCards, simPersonas } from "@/data/sim";
import { num } from "@/lib/format";
import { sceneKey, useHydrated, useSim } from "@/lib/store/sim";
import { completePractice } from "@/lib/store/sim-game";
import { cn } from "@/lib/utils";

function Practice() {
  const hydrated = useHydrated();
  const practice = useSim((s) => s.practice);
  const answer = useSim((s) => s.answerPractice);
  const reset = useSim((s) => s.resetPractice);
  const answered = hydrated ? practice : {};
  const firstOpen = practiceCards.findIndex((c) => !(c.id in answered));
  const [at, setAt] = useState<number | null>(null);
  const index = at ?? (firstOpen === -1 ? practiceCards.length : firstOpen);
  const count = Object.keys(answered).length;
  const correct = Object.values(answered).filter(Boolean).length;
  const card = practiceCards[index];
  const result = card ? answered[card.id] : undefined;
  // Pin the current card so its result stays on screen after answering.
  const pick = (ok: boolean) => {
    setAt(index);
    answer(card.id, ok);
    if (ok) completePractice(card.id);
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6" data-testid="practice">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Quick practice: supported or not?</h2>
          <p className="mt-1 text-sm text-muted-foreground">Read what the AI said, then the line it cites. Does the source back it up?</p>
        </div>
        <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground tabular">
          {Math.min(index + 1, practiceCards.length)} / {practiceCards.length}
        </span>
      </div>
      <Bar value={(count / practiceCards.length) * 100} tone="xp" className="mt-4" />

      <AnimatePresence mode="wait">
        {card ? (
          <motion.div key={card.id} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.22 }} className="mt-5 space-y-3">
            <div className="rounded-xl border border-brand/30 bg-brand-soft/40 p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-brand uppercase">
                <Sparkles className="size-3.5" aria-hidden /> Vaidya said
              </p>
              <p className="mt-1.5 text-[15px] leading-relaxed font-medium">{card.claim}</p>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                <BookOpen className="size-3.5" aria-hidden /> {card.sourceRef}
              </p>
              <p className="mt-2 border-l-2 border-xp bg-xp-soft/50 px-3 py-2 font-mono text-[12.5px] leading-relaxed">{card.source}</p>
            </div>
            {result === undefined ? (
              <div className="grid gap-2 sm:grid-cols-2">
                <Button size="lg" variant="outline" className="h-11" onClick={() => pick(card.supported)} data-testid="say-supported">
                  <CircleCheck className="text-success" /> The source supports it
                </Button>
                <Button size="lg" variant="outline" className="h-11" onClick={() => pick(!card.supported)} data-testid="say-unsupported">
                  <CircleX className="text-danger" /> The source does not support it
                </Button>
              </div>
            ) : (
              <div className={cn("flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4", result ? "border-success/30 bg-success-soft" : "border-warning/40 bg-warning-soft")} data-testid="practice-result">
                <div>
                  <p className={cn("text-sm font-semibold", result ? "text-success" : "text-warning")}>
                    {result ? `Correct, +${XP.practice} XP` : "Not quite"} · {card.supported ? "The source supports it" : "The source does not support it"}
                  </p>
                  <p className="mt-0.5 text-[13px] text-foreground">{card.why}</p>
                </div>
                <Button size="lg" className="h-10 px-4" onClick={() => setAt(index + 1)} data-testid="practice-next">
                  {index + 1 < practiceCards.length ? "Next round" : "See result"} <ArrowRight />
                </Button>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div key="end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-5 rounded-xl border border-border bg-surface p-6 text-center" data-testid="practice-done">
            <p className="text-3xl font-semibold tracking-tight tabular">
              {correct} / {practiceCards.length}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              rounds correct. Each round pays <span className="font-semibold text-foreground">+{XP.practice} XP</span> the first time you get it right.
            </p>
            <Button
              variant="outline"
              size="lg"
              className="mt-4 h-10 px-4"
              onClick={() => {
                reset();
                setAt(null);
              }}
            >
              <RotateCcw /> Practise again
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function ArenaScenes() {
  const hydrated = useHydrated();
  const runs = useSim((s) => s.runs);
  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <h2 className="text-lg font-semibold tracking-tight">Arena chapters</h2>
      <p className="mt-1 text-sm text-muted-foreground">The training chapter from each persona's day. Open any of them at any time.</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {simPersonas.map((p) => {
          const i = p.scenes.findIndex((s) => s.track === "arena");
          const scene = p.scenes[i];
          const done = hydrated && !!runs[sceneKey(p.id, scene.id)]?.done;
          const inner = (
            <>
              <div className="flex items-center justify-between gap-2">
                <TrackBadge track="arena" />
                {done && <Check className="size-4 text-success" aria-label="Done" />}
              </div>
              <p className="mt-3 text-sm font-semibold">{scene.title.replace("Arena: ", "").replace(/^./, (c) => c.toUpperCase())}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {p.name} · {done ? "Review" : "Ready to play"}
              </p>
            </>
          );
          return (
            <li key={p.id}>
              <Link href={`/sim/${p.id}/${i + 1}`} className="block rounded-xl border border-border bg-card p-4 transition-colors hover:border-xp/50">
                {inner}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function ArenaPage() {
  const { xp, level } = useXp();
  return (
    <>
      <div className="mx-auto grid w-full max-w-6xl gap-5 px-5 py-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Training arena</h1>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">Hospital AI fails when staff ignore it or accept it without checking. The arena trains the checking habit: short rounds, every answer linked to its source.</p>
          </div>
          <Practice />
          <TeamChallenges />
          <ArenaScenes />
        </div>
        <aside className="space-y-5">
          <LevelCard />
          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-[15px] font-semibold">Levels</h2>
            <ol className="mt-3 space-y-1.5">
              {LEVELS.map((l) => {
                const reached = xp >= l.xp;
                const current = l.level === level.level;
                return (
                  <li key={l.level} className={cn("flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm", current && "bg-xp-soft")}>
                    <span className={cn("grid size-7 place-items-center rounded-lg text-xs font-semibold tabular", reached ? "bg-xp text-white dark:text-background" : "bg-muted text-muted-foreground")}>{l.level}</span>
                    <span className={cn("flex-1 font-medium", !reached && "text-muted-foreground")}>{l.title}</span>
                    <span className="text-xs text-muted-foreground tabular">{num(l.xp)} XP</span>
                  </li>
                );
              })}
            </ol>
          </section>
          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">
              <Zap className="size-4 text-xp" aria-hidden /> How XP is earned
            </h2>
            <ul className="mt-3 divide-y divide-border/70">
              {EARNING_RULES.map((r) => (
                <li key={r.label} className="flex items-center justify-between gap-3 py-2 text-[13px]">
                  <span>{r.label}</span>
                  <span className="shrink-0 font-semibold text-xp tabular">{r.xp}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Never rewarded: {NEVER_REWARDED.map((n) => n.charAt(0).toLowerCase() + n.slice(1)).join("; ")}.</p>
          </section>
        </aside>
      </div>
    </>
  );
}
