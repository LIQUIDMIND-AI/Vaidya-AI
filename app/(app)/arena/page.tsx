"use client";

// FR-17: Training arena. Short "spot the error" challenges: an AI draft with one planted
// mistake. Tap the wrong part, get instant feedback with the correct answer and its source,
// and earn XP (+30 first attempt, +10 later). Doubles as onboarding for new staff.

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, CircleX, Lightbulb, RotateCcw, Sparkles, Swords, Timer } from "lucide-react";
import { SourceChips } from "@/components/ai/citations";
import { PageHeader, Panel, StatusPill } from "@/components/kit";
import { usePersona } from "@/components/shell/app-shell";
import { Button } from "@/components/ui/button";
import { challenges } from "@/data/challenges";
import { cohortLabels } from "@/data/personas";
import { useGame, useMyGame } from "@/lib/store/game";
import type { Challenge, Cohort } from "@/lib/types";
import { cn } from "@/lib/utils";

const COHORTS = [...new Set(challenges.map((c) => c.cohort))];

function Play({ ch, onBack, onNext, hasNext }: { ch: Challenge; onBack: () => void; onNext: () => void; hasNext: boolean }) {
  const persona = usePersona();
  const total = challenges.filter((c) => c.cohort === ch.cohort).length;
  const [picked, setPicked] = useState<string | null>(null);
  const [wrong, setWrong] = useState<string[]>([]);
  const [earned, setEarned] = useState<number | null>(null);
  const solved = picked === ch.errorSegmentId;

  const pick = (id: string) => {
    if (solved) return;
    const correct = id === ch.errorSegmentId;
    setPicked(id);
    // Only count progress for the persona's own cohort; Leadership browses without XP.
    const r = useGame.getState().recordChallenge(ch.id, correct, persona.cohort === ch.cohort ? total : 0);
    if (correct) setEarned(r.xp);
    else setWrong((w) => [...w, id]);
  };

  return (
    <div className="mx-auto max-w-3xl">
      <button type="button" onClick={onBack} className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" /> All challenges
      </button>
      <div className="overflow-hidden rounded-2xl border border-border bg-card" data-testid="challenge">
        <header className="border-b border-border/70 bg-gradient-to-r from-brand-soft/50 to-transparent px-5 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill tone="brand" icon={Swords}>
              Spot the error
            </StatusPill>
            <StatusPill tone="neutral" icon={Timer}>
              Under 1 minute
            </StatusPill>
            <span className="ml-auto rounded-full bg-xp-soft px-2 py-0.5 text-[11px] font-semibold text-xp">+30 XP first try</span>
          </div>
          <h2 className="mt-3 text-lg font-semibold tracking-tight">{ch.title}</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{ch.scenario}</p>
        </header>

        <div className="px-5 py-4">
          <p className="mb-2.5 flex items-center gap-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
            <Sparkles className="size-3.5 text-brand" /> {ch.draftTitle} · tap the part that is wrong
          </p>
          <ul className="space-y-2">
            {ch.segments.map((s) => {
              const isError = s.id === ch.errorSegmentId;
              const wasWrong = wrong.includes(s.id);
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    disabled={solved || wasWrong}
                    onClick={() => pick(s.id)}
                    data-testid="challenge-segment"
                    data-error={isError}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition-all",
                      solved && isError ? "border-success/50 bg-success-soft" : wasWrong ? "border-border bg-muted/50 opacity-60" : "border-border hover:border-brand/40 hover:bg-brand-soft/30",
                    )}
                  >
                    <div className="min-w-0 flex-1">
                      {s.label && <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">{s.label}</p>}
                      <p className={cn("text-sm leading-relaxed", solved && isError && "line-through decoration-danger/60")}>{s.text}</p>
                    </div>
                    {solved && isError && <Check className="mt-0.5 size-5 shrink-0 text-success" />}
                    {wasWrong && <CircleX className="mt-0.5 size-5 shrink-0 text-muted-foreground" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <AnimatePresence mode="wait">
          {solved ? (
            <motion.div key="ok" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="border-t border-success/30 bg-success-soft/50 px-5 py-4" data-testid="challenge-feedback">
              <p className="flex items-center gap-2 text-sm font-semibold text-success">
                <Check className="size-4" /> Well spotted{earned ? ` · +${earned} XP` : ""}
              </p>
              <p className="mt-2 text-sm leading-relaxed">{ch.explanation}</p>
              <p className="mt-2 rounded-lg border border-border bg-card px-3 py-2 text-sm leading-relaxed">
                <span className="font-medium">It should say: </span>
                {ch.correction}
              </p>
              <SourceChips citations={[ch.source]} className="mt-3" label="Source" />
              <div className="mt-4 flex gap-2">
                {hasNext && (
                  <Button size="lg" onClick={onNext} data-testid="challenge-next">
                    Next challenge <ArrowRight />
                  </Button>
                )}
                <Button size="lg" variant="outline" onClick={onBack}>
                  Back to arena
                </Button>
              </div>
            </motion.div>
          ) : wrong.length > 0 ? (
            <motion.div key={`no-${wrong.length}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="border-t border-warning/30 bg-warning-soft/50 px-5 py-3.5">
              <p className="flex items-center gap-2 text-sm font-medium text-warning">
                <Lightbulb className="size-4" /> Not that one. Read the scenario again and compare it with each line.
              </p>
              <p className="mt-1 text-xs text-muted-foreground">Later attempts still earn +10 XP: the point is to find it, not to be fast.</p>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function ArenaPage() {
  const persona = usePersona();
  const g = useMyGame();
  const hasOwn = COHORTS.includes(persona.cohort);
  const [cohort, setCohort] = useState<Cohort>(hasOwn ? persona.cohort : "insurance");
  const [openId, setOpenId] = useState<string | null>(null);
  const list = useMemo(() => challenges.filter((c) => c.cohort === cohort), [cohort]);
  const open = list.find((c) => c.id === openId);
  const solvedCount = list.filter((c) => g?.arena[c.id]?.solved).length;

  if (open) {
    const idx = list.indexOf(open);
    return <Play key={open.id} ch={open} onBack={() => setOpenId(null)} hasNext={idx < list.length - 1} onNext={() => setOpenId(list[idx + 1].id)} />;
  }

  return (
    <>
      <PageHeader
        title="Training arena"
        description="Short “spot the error” challenges. Each shows an AI draft with one planted mistake. Finding it is the skill the hospital needs most: staff who check AI output instead of trusting it blindly."
        actions={
          g && (
            <StatusPill tone={solvedCount === list.length && list.length > 0 ? "success" : "brand"} size="md" icon={Swords}>
              {solvedCount} of {list.length} solved
            </StatusPill>
          )
        }
      />

      <div className="mb-5 flex flex-wrap gap-1.5" role="tablist" aria-label="Cohort">
        {COHORTS.map((c) => (
          <button key={c} type="button" role="tab" aria-selected={cohort === c} onClick={() => setCohort(c)} className={cn("rounded-full border px-3 py-1.5 text-xs font-medium transition-colors", cohort === c ? "border-brand bg-brand-soft text-brand-strong" : "border-border text-muted-foreground hover:bg-muted")}>
            {cohortLabels[c]}
            {c === persona.cohort && <span className="ml-1.5 text-[10px] opacity-70">yours</span>}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" data-testid="challenge-list">
        {list.map((c, i) => {
          const st = g?.arena[c.id];
          return (
            <button key={c.id} type="button" onClick={() => setOpenId(c.id)} data-testid="challenge-card" className="group flex flex-col rounded-xl border border-border bg-card p-5 text-left transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md">
              <div className="flex items-center justify-between">
                <span className="grid size-8 place-items-center rounded-lg bg-brand-soft text-sm font-semibold text-brand">{i + 1}</span>
                {st?.solved ? (
                  <StatusPill tone="success">Solved</StatusPill>
                ) : st?.attempts ? (
                  <StatusPill tone="warning" icon={RotateCcw}>
                    Try again
                  </StatusPill>
                ) : (
                  <span className="rounded-full bg-xp-soft px-2 py-0.5 text-[11px] font-semibold text-xp">+30 XP</span>
                )}
              </div>
              <h2 className="mt-3.5 text-[15px] font-semibold tracking-tight">{c.title}</h2>
              <p className="mt-1 line-clamp-3 text-[13px] leading-relaxed text-muted-foreground">{c.scenario}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-brand">
                {c.draftTitle} <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          );
        })}
      </div>

      <Panel className="mt-6" title="Why an arena?">
        <p className="text-sm leading-relaxed text-muted-foreground">
          Hospital AI fails when staff either ignore it or accept it without checking. The arena trains the second habit out. It is also how a new joiner learns the hospital's own rules: every answer links to the SOP or policy clause it comes from. No timer, no speed bonus.
        </p>
      </Panel>
    </>
  );
}
