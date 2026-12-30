"use client";

// SIM-01: the four steps of a scene. Situation (reveal the facts one card at a time), then
// Reflection / Ask Vaidya / Spot the error depending on the track, then Decision and Debrief.

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Check, CircleAlert, CircleCheck, Database, FileText, Hand, Lightbulb, SearchX, Sparkles, TriangleAlert, X, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AskItem, Grade, Reveal, SimScene, Step2 } from "@/data/sim";
import { sceneXp, sum, type SceneRun } from "@/lib/store/sim";
import { cn } from "@/lib/utils";

type Patch = (p: Partial<SceneRun>) => void;

const fade = { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.28, ease: "easeOut" as const } };

function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("text-[11px] font-semibold tracking-[0.1em] uppercase", className)}>{children}</p>;
}

/* ------------------------------------------------------------------ 1. Situation */

const revealStyle: Record<NonNullable<Reveal["tone"]>, { card: string; label: string }> = {
  neutral: { card: "border-border", label: "bg-muted text-muted-foreground" },
  ai: { card: "border-brand/30", label: "bg-brand-soft text-brand-strong" },
  alert: { card: "border-warning/40", label: "bg-warning-soft text-warning" },
};

function RevealCard({ r }: { r: Reveal }) {
  const st = revealStyle[r.tone ?? "neutral"];
  return (
    <motion.div {...fade} className={cn("rounded-xl border bg-card p-4", st.card)}>
      <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold", st.label)}>
        {r.tone === "ai" && <Sparkles className="size-3" aria-hidden />}
        {r.tone === "alert" && <TriangleAlert className="size-3" aria-hidden />}
        {r.label}
      </span>
      <h3 className="mt-2 text-[15px] font-semibold">{r.title}</h3>
      {r.body && <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{r.body}</p>}
      {r.rows && (
        <dl className="mt-3 divide-y divide-border/70 rounded-lg bg-surface px-3">
          {r.rows.map(([k, v]) => (
            <div key={k + v} className="flex items-baseline justify-between gap-4 py-2 text-[13px]">
              <dt className="shrink-0 text-muted-foreground">{k}</dt>
              <dd className="text-right font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      )}
    </motion.div>
  );
}

export function SituationStep({ scene, run, patch, sceneNo }: { scene: SimScene; run: SceneRun; patch: Patch; sceneNo: number }) {
  const total = scene.reveals.length;
  const shown = Math.min(run.revealed, total);
  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-border border-t-[3px] border-t-brand bg-card p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Eyebrow className="text-muted-foreground">Chapter {String(sceneNo).padStart(2, "0")}</Eyebrow>
          <span className="rounded-md bg-brand-soft px-2 py-0.5 text-[11px] font-semibold tracking-wide text-brand-strong uppercase">{scene.tag}</span>
        </div>
        <h2 className="mt-3 text-2xl leading-tight font-semibold tracking-tight">{scene.headline}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{scene.intro}</p>
      </div>
      <div className="rounded-xl border border-xp/30 border-l-[3px] border-l-xp bg-xp-soft/40 p-4">
        <Eyebrow className="text-xp">Your briefing</Eyebrow>
        <p className="mt-1.5 text-sm leading-relaxed">{scene.briefing}</p>
      </div>
      {scene.reveals.slice(0, shown).map((r) => (
        <RevealCard key={r.label + r.title} r={r} />
      ))}
      <div className="flex items-center justify-between gap-4 pt-1">
        <div className="flex items-center gap-1.5" aria-label={`${shown} of ${total} shown`}>
          {scene.reveals.map((r, i) => (
            <span key={r.label + r.title} className={cn("size-2 rounded-full transition-colors", i < shown ? "bg-brand" : "bg-border")} />
          ))}
        </div>
        {shown < total ? (
          <Button size="lg" onClick={() => patch({ revealed: shown + 1 })} data-testid="reveal-next" className="h-10 rounded-full bg-xp px-4 text-white hover:bg-xp/85 dark:text-background">
            <Hand /> {shown === 0 ? scene.revealLabel : "See the next part"}
          </Button>
        ) : (
          <span className="flex items-center gap-1.5 text-[13px] font-medium text-success">
            <CircleCheck className="size-4" aria-hidden /> You have seen everything
          </span>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 2a. Reflection */

function LeadCard({ eyebrow, lead, prompt }: { eyebrow: string; lead: string; prompt?: string }) {
  return (
    <div className="rounded-xl border border-xp/30 border-t-[3px] border-t-xp bg-xp-soft/40 p-5">
      <span className="inline-flex rounded-full border border-xp/40 bg-card px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-xp uppercase">{eyebrow}</span>
      <p className="mt-3 text-sm text-muted-foreground">{lead}</p>
      {prompt && <p className="mt-1 text-lg leading-snug font-semibold tracking-tight">{prompt}</p>}
    </div>
  );
}

export const REFLECT_MIN = 10;

function ReflectStep({ step, run, patch, locked }: { step: Extract<Step2, { kind: "reflect" }>; run: SceneRun; patch: Patch; locked: boolean }) {
  const n = run.reflection.trim().length;
  return (
    <div className="space-y-3">
      <LeadCard eyebrow="Pause and think" lead={step.lead} prompt={step.prompt} />
      <textarea
        value={run.reflection}
        onChange={(e) => patch({ reflection: e.target.value })}
        readOnly={locked}
        rows={6}
        data-testid="reflection"
        placeholder="Write what you would keep in mind before you decide..."
        className="w-full resize-y rounded-xl border border-input bg-card p-4 text-sm leading-relaxed outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
      />
      <div className="h-1 overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full rounded-full transition-all", n >= REFLECT_MIN ? "bg-success" : "bg-xp")} style={{ width: `${Math.min(100, (n / REFLECT_MIN) * 100)}%` }} />
      </div>
      <p className="text-xs text-muted-foreground">
        {n >= REFLECT_MIN ? "Saved on this device only. There is no right answer here." : `${n} / ${REFLECT_MIN} characters minimum`}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ 2b. Ask Vaidya */

function useTyped(text: string, active: boolean) {
  const [n, setN] = useState(active ? 0 : text.length);
  useEffect(() => {
    if (!active) return;
    setN(0);
    const id = setInterval(() => setN((v) => (v >= text.length ? (clearInterval(id), v) : v + 3)), 16);
    return () => clearInterval(id);
  }, [text, active]);
  return { shown: text.slice(0, n), done: n >= text.length };
}

function Answer({ item, fresh, opened, onOpen }: { item: AskItem; fresh: boolean; opened: boolean; onOpen: () => void }) {
  const { shown, done } = useTyped(item.answer, fresh);
  const notFound = item.verdict === "notfound";
  return (
    <motion.div {...fade} className="space-y-2">
      <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-brand px-3.5 py-2 text-sm text-primary-foreground">{item.q}</p>
      <div className="max-w-[92%] rounded-2xl rounded-bl-md border border-border bg-card p-3.5">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-brand uppercase">
          {notFound ? <SearchX className="size-3.5" aria-hidden /> : <Sparkles className="size-3.5" aria-hidden />} Vaidya
        </p>
        <p className={cn("mt-1.5 text-sm leading-relaxed", !done && "stream-caret")}>{shown}</p>
        {done && item.source && (
          <div className="mt-3">
            <button type="button" onClick={onOpen} data-testid="open-source" aria-expanded={opened} className={cn("inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors", opened ? "border-brand/40 bg-brand-soft text-brand-strong" : "border-border bg-background hover:border-brand/40")}>
              {item.source.db ? <Database className="size-3.5 text-info" aria-hidden /> : <BookOpen className="size-3.5" aria-hidden />} {opened ? "Source" : "Open source"} · {item.source.ref}
            </button>
            <AnimatePresence>
              {opened && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <div className="mt-2 rounded-lg border border-border bg-surface p-3">
                    <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                      {item.source.db ? <Database className="size-3.5 text-info" aria-hidden /> : <FileText className="size-3.5" aria-hidden />} {item.source.doc}
                      {item.source.db && <span className="rounded-full bg-info-soft px-1.5 py-px text-[10px] font-semibold text-info">Live record</span>}
                    </p>
                    <p className="mt-2 border-l-2 border-xp bg-xp-soft/50 px-3 py-2 font-mono text-[12.5px] leading-relaxed">{item.source.quote}</p>
                    {item.verdict === "mismatch" && (
                      <p className="mt-2 flex items-start gap-1.5 text-xs font-medium text-warning">
                        <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden /> Compare this with the answer above. Do they agree?
                      </p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
        {done && notFound && <p className="mt-2 text-xs text-muted-foreground">No source shown: nothing in the hospital&apos;s documents answers this.</p>}
      </div>
    </motion.div>
  );
}

function AskStep({ step, run, patch }: { step: Extract<Step2, { kind: "ask" }>; run: SceneRun; patch: Patch }) {
  const [fresh, setFresh] = useState<number | null>(null);
  const left = step.items.map((_, i) => i).filter((i) => !run.asked.includes(i));
  return (
    <div className="space-y-3">
      <LeadCard eyebrow="Ask Vaidya" lead={step.lead} />
      {step.file && (
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
          <span className="grid size-10 place-items-center rounded-lg bg-danger-soft text-danger">
            <FileText className="size-5" aria-hidden />
          </span>
          <div>
            <p className="text-sm font-medium">{step.file.name}</p>
            <p className="text-xs text-muted-foreground">{step.file.meta}</p>
          </div>
          <span className="ml-auto rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success">Read by Vaidya</span>
        </div>
      )}
      <div className="space-y-4 rounded-xl border border-border bg-surface p-4">
        {run.asked.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">Pick a question below to ask it.</p>}
        {run.asked.map((i) => (
          <Answer
            key={i}
            item={step.items[i]}
            fresh={fresh === i}
            opened={run.opened.includes(i)}
            onOpen={() => patch({ opened: run.opened.includes(i) ? run.opened : [...run.opened, i] })}
          />
        ))}
      </div>
      {left.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-muted-foreground">Suggested questions</p>
          {left.map((i) => (
            <button
              key={i}
              type="button"
              data-testid="ask-question"
              onClick={() => {
                setFresh(i);
                patch({ asked: [...run.asked, i] });
              }}
              className="flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2.5 text-left text-sm font-medium transition-colors hover:border-brand/50 hover:bg-brand-soft/40"
            >
              <Sparkles className="size-4 shrink-0 text-brand" aria-hidden /> {step.items[i].q}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ 2c. Spot the error */

function InspectStep({ step, run, patch }: { step: Extract<Step2, { kind: "inspect" }>; run: SceneRun; patch: Patch }) {
  const [wrong, setWrong] = useState<number | null>(null);
  const pick = (i: number) => {
    if (run.found) return;
    if (i === step.errorIndex) patch({ found: true });
    else {
      setWrong(i);
      patch({ misses: run.misses + 1 });
    }
  };
  return (
    <div className="space-y-3">
      <LeadCard eyebrow="Spot the error" lead="One line was changed on purpose." prompt={step.lead} />
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <p className="flex items-center gap-1.5 border-b border-border bg-surface px-4 py-2.5 text-[13px] font-semibold">
          <Sparkles className="size-4 text-brand" aria-hidden /> {step.draftTitle}
        </p>
        <ul className="divide-y divide-border/70">
          {step.lines.map((l, i) => {
            const isHit = run.found && i === step.errorIndex;
            const isMiss = !run.found && wrong === i;
            return (
              <li key={l.label}>
                <button
                  type="button"
                  onClick={() => pick(i)}
                  disabled={run.found}
                  data-testid={`line-${i}`}
                  className={cn("flex w-full items-start gap-3 px-4 py-3 text-left transition-colors", !run.found && "hover:bg-brand-soft/40", isHit && "bg-danger-soft", isMiss && "bg-muted")}
                >
                  <span className="w-24 shrink-0 pt-px text-xs font-semibold text-muted-foreground">{l.label}</span>
                  <span className={cn("flex-1 text-sm leading-relaxed", isHit && "font-medium text-danger")}>{l.text}</span>
                  {isHit && <CircleAlert className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden />}
                  {isMiss && <X className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      {run.found ? (
        <motion.p {...fade} className="flex items-start gap-2 rounded-xl border border-success/30 bg-success-soft p-3.5 text-sm font-medium text-success" data-testid="found">
          <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            Found it{run.misses === 0 ? " on the first try" : ""}. {step.why}
          </span>
        </motion.p>
      ) : (
        wrong !== null && <p className="text-[13px] text-muted-foreground">That line matches. Read the facts again and try another line.</p>
      )}
    </div>
  );
}

export function StepTwo({ scene, run, patch, locked }: { scene: SimScene; run: SceneRun; patch: Patch; locked: boolean }) {
  const s = scene.step2;
  if (s.kind === "reflect") return <ReflectStep step={s} run={run} patch={patch} locked={locked} />;
  if (s.kind === "ask") return <AskStep step={s} run={run} patch={patch} />;
  return <InspectStep step={s} run={run} patch={patch} />;
}

export function stepTwoReady(step: Step2, run: SceneRun) {
  if (step.kind === "reflect") return run.reflection.trim().length >= REFLECT_MIN;
  if (step.kind === "ask") return run.asked.length > 0;
  return run.found;
}

export const stepTwoHint = (step: Step2) =>
  step.kind === "reflect" ? "Write a short reflection to continue" : step.kind === "ask" ? "Ask at least one question to continue" : "Find the wrong line to continue";

/* ------------------------------------------------------------------ 3. Decision */

const gradeStyle: Record<Grade, { label: string; cls: string; icon: typeof Check }> = {
  best: { label: "Best choice", cls: "border-success/40 bg-success-soft text-success", icon: CircleCheck },
  ok: { label: "Workable, with a cost", cls: "border-warning/40 bg-warning-soft text-warning", icon: CircleAlert },
  poor: { label: "Risky choice", cls: "border-danger/40 bg-danger-soft text-danger", icon: TriangleAlert },
};

export function DecisionStep({ scene, run, patch }: { scene: SimScene; run: SceneRun; patch: Patch }) {
  const [pick, setPick] = useState<number | null>(run.choice);
  const locked = run.choice !== null;
  const chosen = locked ? scene.decision.options[run.choice!] : null;
  return (
    <div className="space-y-3">
      <LeadCard eyebrow="Your decision" lead="Choose what you would do. Your choice shapes what happens next." prompt={scene.decision.question} />
      <div role="radiogroup" aria-label={scene.decision.question} className="space-y-2">
        {scene.decision.options.map((o, i) => {
          const on = pick === i;
          return (
            <button
              key={o.text}
              type="button"
              role="radio"
              aria-checked={on}
              disabled={locked}
              onClick={() => setPick(i)}
              data-testid={`option-${i}`}
              data-grade={o.grade}
              className={cn(
                "flex w-full items-start gap-3 rounded-xl border bg-card p-4 text-left text-sm leading-relaxed transition-all",
                on ? "border-brand ring-2 ring-brand/20" : "border-border",
                !locked && !on && "hover:border-brand/40",
                locked && !on && "opacity-55",
              )}
            >
              <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2", on ? "border-brand bg-brand text-primary-foreground" : "border-input")}>{on && <Check className="size-3" aria-hidden />}</span>
              <span className="flex-1 font-medium">{o.text}</span>
              <span className="text-xs font-semibold text-muted-foreground">{String.fromCharCode(65 + i)}</span>
            </button>
          );
        })}
      </div>
      {!locked ? (
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">You cannot change a decision once it is confirmed.</p>
          <Button size="lg" className="h-10 px-4" disabled={pick === null} onClick={() => pick !== null && patch({ choice: pick })} data-testid="confirm-decision">
            Confirm decision
          </Button>
        </div>
      ) : (
        chosen && (
          <motion.div {...fade} className={cn("rounded-xl border p-4", gradeStyle[chosen.grade].cls)} data-testid="outcome">
            <p className="flex items-center gap-1.5 text-[13px] font-semibold">
              {(() => {
                const I = gradeStyle[chosen.grade].icon;
                return <I className="size-4" aria-hidden />;
              })()}
              {gradeStyle[chosen.grade].label}
            </p>
            <Eyebrow className="mt-3 opacity-80">What happened next</Eyebrow>
            <p className="mt-1 text-sm leading-relaxed text-foreground">{chosen.outcome}</p>
          </motion.div>
        )
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ 4. Debrief */

export function DebriefStep({ scene, run }: { scene: SimScene; run: SceneRun }) {
  const lines = sceneXp(scene, run);
  const best = scene.decision.options.find((o) => o.grade === "best")!;
  const choseBest = run.choice !== null && scene.decision.options[run.choice].grade === "best";
  return (
    <div className="space-y-3">
      <motion.div {...fade} className="rounded-xl border border-xp/30 bg-xp-soft/50 p-5" data-testid="xp-earned">
        <div className="flex items-center justify-between gap-3">
          <div>
            <Eyebrow className="text-xp">XP earned in this scene</Eyebrow>
            <p className="mt-1 flex items-center gap-2 text-3xl font-semibold tracking-tight tabular">
              <Zap className="size-6 text-xp" aria-hidden />+{sum(lines)}
            </p>
          </div>
          <ul className="space-y-1 text-right text-[13px]">
            {lines.map((l) => (
              <li key={l.label} className="text-muted-foreground">
                {l.label} <span className="ml-1 font-semibold text-foreground tabular">+{l.xp}</span>
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
      <div className="rounded-xl border border-border border-t-[3px] border-t-brand bg-card p-5">
        <Eyebrow className="flex items-center gap-1.5 text-brand">
          <Lightbulb className="size-3.5" aria-hidden /> The takeaway
        </Eyebrow>
        <p className="mt-2 text-lg leading-snug font-semibold tracking-tight">{scene.debrief.takeaway}</p>
        <ul className="mt-4 space-y-2">
          {scene.debrief.points.map((p) => (
            <li key={p} className="flex items-start gap-2 text-sm leading-relaxed">
              <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden /> {p}
            </li>
          ))}
        </ul>
      </div>
      {!choseBest && (
        <div className="rounded-xl border border-success/30 bg-success-soft/60 p-4">
          <Eyebrow className="text-success">The strongest choice</Eyebrow>
          <p className="mt-1.5 text-sm leading-relaxed font-medium">{best.text}</p>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{best.outcome}</p>
        </div>
      )}
      <p className="flex items-start gap-2 rounded-xl border border-border bg-card p-3.5 text-[13px] text-muted-foreground">
        <BookOpen className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
        <span>
          <span className="font-medium text-foreground">Where this comes from: </span>
          {scene.debrief.source}
        </span>
      </p>
    </div>
  );
}
