"use client";

// SIM-01: the scene player. An operation is a run of chapters, each with four steps. A stage
// header sets the place and time; the left column shows who you are and the chapters of this
// operation. Chapters unlock in order; finished ones can be reopened to review.

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, ChevronDown, ChevronRight, Clock3, Lock, MapPin, PartyPopper, Play, Square } from "lucide-react";
import { Icon } from "@/components/kit/icon";
import { Button } from "@/components/ui/button";
import { TRACKS, opOfScene, opsOf, type SimPersona } from "@/data/sim";
import { emptyRun, opProgress, sceneKey, sceneUnlocked, useHydrated, useSim } from "@/lib/store/sim";
import { completeChapter, playAs } from "@/lib/store/sim-game";
import { cn } from "@/lib/utils";
import { Crumbs, TrackBadge } from "./chrome";
import { Portrait, useNarration } from "./portrait";
import { DebriefStep, DecisionStep, SituationStep, StepTwo, stepTwoHint, stepTwoReady } from "./steps";

function Profile({ persona }: { persona: SimPersona }) {
  return (
    <div className="space-y-4" data-testid="persona-profile">
      <div className="rounded-2xl border border-border bg-card p-6">
        <p className="text-xs font-semibold tracking-[0.1em] text-brand uppercase">Persona profile</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">{persona.name}</h2>
        <p className="text-sm text-muted-foreground">{persona.role}</p>
        <dl className="mt-5 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
          {persona.facts.map(([k, v]) => (
            <div key={k} className="rounded-xl border border-border bg-surface px-3.5 py-2.5">
              <dt className="text-[10px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">{k}</dt>
              <dd className="mt-0.5 text-sm font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="rounded-2xl border border-border bg-card p-6">
        <p className="text-xs font-semibold tracking-[0.1em] text-brand uppercase">In this simulation</p>
        <div className="mt-3 space-y-3 border-l-[3px] border-brand bg-brand-soft/50 px-4 py-3.5">
          {persona.profile.map((p) => (
            <p key={p} className="text-sm leading-relaxed">
              {p}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ScenePlayer({ persona, sceneIndex }: { persona: SimPersona; sceneIndex: number }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const allRuns = useSim((s) => s.runs);
  const runs = hydrated ? allRuns : {};
  const patchRun = useSim((s) => s.patch);
  const scene = persona.scenes[sceneIndex];
  const op = opOfScene(persona, sceneIndex);
  const chapter = sceneIndex - op.start;
  const key = sceneKey(persona.id, scene.id);
  const run = runs[key] ?? emptyRun;
  const progress = opProgress(persona, op, runs);
  const [step, setStep] = useState(0);
  const [showProfile, setShowProfile] = useState(false);
  const [finished, setFinished] = useState(false);
  const narration = useNarration(persona.intro, persona.voice);
  const home = `/sim/${persona.id}`;

  // Open at the furthest step reached; send a locked chapter back to the next open one.
  useEffect(() => {
    if (!hydrated) return;
    const saved = useSim.getState().runs;
    if (!sceneUnlocked(persona, sceneIndex, saved)) {
      router.replace(`/sim/${persona.id}/${opProgress(persona, op, saved).nextIndex + 1}`);
      return;
    }
    setStep(saved[key]?.done ? 0 : (saved[key]?.step ?? 0));
    setShowProfile(false);
    setFinished(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, key]);

  // XP, missions and badges from this chapter go to the persona being played.
  useEffect(() => playAs(persona.id), [persona.id]);

  const patch = (p: Parameters<typeof patchRun>[1]) => patchRun(key, p);
  const steps = TRACKS[scene.track].steps;
  const lastChapter = chapter === op.count - 1;

  const ready = [run.revealed >= scene.reveals.length, stepTwoReady(scene.step2, run), run.choice !== null, true][step];
  const hint = ["Reveal every card to continue", stepTwoHint(scene.step2), "Confirm a decision to continue", ""][step];

  const go = (n: number) => {
    setStep(n);
    if (n > run.step) patch({ step: n });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const next = () => {
    if (!ready) return;
    if (step < 3) return go(step + 1);
    if (!run.done) completeChapter(persona, scene, run, allRuns);
    patch({ done: true, step: 3 });
    if (lastChapter) {
      setFinished(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else router.push(`/sim/${persona.id}/${sceneIndex + 2}`);
  };

  // One segment per step of the whole operation.
  const segments = op.scenes.flatMap((s, c) =>
    [0, 1, 2, 3].map((n) => {
      const done = !!runs[sceneKey(persona.id, s.id)]?.done;
      if (c === chapter) return finished || done || n < step ? "done" : n === step ? "now" : "todo";
      return done ? "done" : "todo";
    }),
  );
  const nextOp = opsOf(persona).find((o) => o.id !== op.id && !opProgress(persona, o, runs).complete);

  return (
    <>
      <Crumbs items={[{ label: "Personas", href: "/sim" }, { label: persona.name, href: home }, { label: op.title }]} />

      {/* Stage: where and when this operation happens */}
      <section className="relative overflow-hidden bg-gradient-to-r from-brand-strong via-brand to-brand-strong text-white dark:from-card dark:via-brand-soft dark:to-card dark:text-foreground" data-testid="stage">
        <div aria-hidden className="absolute inset-0 bg-dots opacity-20" />
        <div className="relative mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-5 gap-y-3 px-5 py-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-white/25 bg-white/15 backdrop-blur">
            <Icon name={op.icon} className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-x-3 text-xs font-medium opacity-85">
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3" aria-hidden /> {op.place}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock3 className="size-3" aria-hidden /> {op.time}
              </span>
            </p>
            <p className="truncate text-lg font-semibold tracking-tight">{op.title}</p>
          </div>
          <div className="w-full sm:w-72">
            <p className="flex justify-between text-xs font-medium opacity-85">
              <span>
                Chapter {chapter + 1} of {op.count}
              </span>
              <span className="tabular">{segments.filter((s) => s === "done").length} / {segments.length} steps</span>
            </p>
            <div className="mt-1.5 flex gap-1" aria-hidden>
              {segments.map((s, i) => (
                <span key={i} className={cn("h-1.5 flex-1 rounded-full transition-colors", i % 4 === 0 && i > 0 && "ml-1.5", s === "done" ? "bg-white" : s === "now" ? "bg-white/60" : "bg-white/20")} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid w-full max-w-6xl gap-5 px-5 py-5 lg:grid-cols-[320px_minmax(0,1fr)]">
        {/* ---- Left: persona and the chapters of this operation ---- */}
        <aside className="h-fit rounded-2xl border border-border bg-card p-5 lg:sticky lg:top-[5.25rem]">
          <Portrait
            persona={persona}
            className="h-56"
            talking={narration.playing}
            action={
              <button
                type="button"
                onClick={narration.playing ? narration.stop : narration.play}
                data-testid="play-intro"
                aria-label={narration.playing ? "Stop the intro" : `Play ${persona.name}'s intro`}
                className="inline-flex h-8 items-center gap-1.5 rounded-full bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/85"
              >
                {narration.playing ? <Square className="size-3 fill-current" aria-hidden /> : <Play className="size-3 fill-current" aria-hidden />}
                {narration.playing ? "Stop" : "Play"}
              </button>
            }
          />
          <p className="mt-3 text-[15px] font-semibold">You are {persona.name}</p>
          {narration.playing ? (
            <div className="mt-1.5 rounded-xl rounded-tl-sm border border-brand/30 bg-brand-soft/60 p-3" aria-live="polite" data-testid="intro-caption">
              <p className="text-[13px] leading-relaxed">{narration.line}</p>
              <div className="mt-2 flex gap-1">
                {persona.intro.map((l, i) => (
                  <span key={l} className={cn("h-1 flex-1 rounded-full", i <= (narration.index ?? -1) ? "bg-brand" : "bg-border")} />
                ))}
              </div>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">{persona.role}</p>
          )}
          <button
            type="button"
            onClick={() => setShowProfile((v) => !v)}
            data-testid="know-more"
            className="mt-3 flex h-9 w-full items-center justify-center gap-1 rounded-lg border border-brand/40 text-[13px] font-semibold text-brand transition-colors hover:bg-brand-soft"
          >
            {showProfile ? "Continue to scene" : "Know more"} {showProfile ? <ChevronDown className="size-4" aria-hidden /> : <ChevronRight className="size-4" aria-hidden />}
          </button>

          <p className="mt-5 flex items-center justify-between text-[11px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
            <span>This operation</span>
            <span className="tabular" data-testid="completion">
              {progress.done}/{progress.total}
            </span>
          </p>
          <ol className="mt-2 space-y-1.5">
            {op.scenes.map((s, c) => {
              const i = op.start + c;
              const done = !!runs[sceneKey(persona.id, s.id)]?.done;
              const open = hydrated ? sceneUnlocked(persona, i, runs) : c === 0;
              const current = i === sceneIndex;
              const body = (
                <>
                  <span className={cn("grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-semibold", current ? "bg-white text-brand dark:bg-background" : done ? "bg-success-soft text-success" : "bg-muted text-muted-foreground")}>
                    {done ? <Check className="size-3.5" aria-hidden /> : open ? c + 1 : <Lock className="size-3" aria-hidden />}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{s.title}</span>
                  {!current && open && <TrackBadge track={s.track} className="shrink-0" />}
                </>
              );
              const cls = cn(
                "flex h-10 items-center gap-2.5 rounded-lg border px-2.5 text-[13px] font-medium transition-colors",
                current ? "border-brand bg-brand text-primary-foreground" : open ? "border-border bg-card hover:border-brand/40" : "border-border/60 bg-surface text-muted-foreground",
              );
              return (
                <li key={s.id}>
                  {open ? (
                    <Link href={`/sim/${persona.id}/${i + 1}`} className={cls} aria-current={current ? "step" : undefined}>
                      {body}
                    </Link>
                  ) : (
                    <span className={cls} aria-disabled title="Finish the chapter before this one to unlock it">
                      {body}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
          <Link href={home} className="mt-4 flex items-center justify-center gap-1.5 text-[13px] font-medium text-muted-foreground hover:text-brand" data-testid="all-operations">
            <ArrowLeft className="size-3.5" aria-hidden /> All operations and missions
          </Link>
        </aside>

        {/* ---- Right: the chapter ---- */}
        <section className="min-w-0 space-y-4">
          {showProfile ? (
            <Profile persona={persona} />
          ) : finished ? (
            <div className="rounded-2xl border border-border bg-card p-8 text-center" data-testid="operation-complete">
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-xp-soft text-xp">
                <PartyPopper className="size-7" aria-hidden />
              </span>
              <h2 className="mt-4 text-2xl font-semibold tracking-tight">Operation complete: {op.title}</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                You finished {op.count === 1 ? "the chapter" : `all ${op.count} chapters`} and earned <span className="font-semibold text-foreground tabular">{progress.xp} XP</span> in this operation. Every chapter can be reopened to review.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {nextOp && (
                  <Button asChild size="lg" className="h-10 px-4">
                    <Link href={`/sim/${persona.id}/${opProgress(persona, nextOp, runs).nextIndex + 1}`} data-testid="next-operation">
                      Next: {nextOp.title} <ArrowRight />
                    </Link>
                  </Button>
                )}
                <Button asChild size="lg" variant={nextOp ? "outline" : "default"} className="h-10 px-4">
                  <Link href={home} data-testid="back-to-portal">
                    Back to {persona.name}&apos;s day
                  </Link>
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="rounded-2xl border border-border bg-card p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand-strong tabular">
                    Chapter {chapter + 1} / {op.count}
                  </span>
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground" data-testid="step-label">
                    Step {step + 1} of 4 · {steps[step]}
                  </span>
                  <TrackBadge track={scene.track} className="ml-auto" />
                </div>
                <h1 className="mt-3 text-xl font-semibold tracking-tight">{scene.title}</h1>
                <ol className="mt-3 flex flex-wrap gap-2">
                  {steps.map((label, i) => {
                    const reachable = i <= run.step || run.done;
                    return (
                      <li key={label}>
                        <button
                          type="button"
                          disabled={!reachable}
                          onClick={() => setStep(i)}
                          className={cn(
                            "rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                            i === step ? "border-brand bg-brand text-primary-foreground" : reachable ? "border-success/30 bg-success-soft text-success hover:border-success" : "border-border bg-surface text-muted-foreground",
                          )}
                        >
                          {i + 1}. {label}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="rounded-2xl border border-border bg-background p-4 sm:p-5" key={`${key}-${step}`}>
                {step === 0 && <SituationStep scene={scene} run={run} patch={patch} sceneNo={chapter + 1} />}
                {step === 1 && <StepTwo scene={scene} run={run} patch={patch} locked={run.done} />}
                {step === 2 && <DecisionStep scene={scene} run={run} patch={patch} />}
                {step === 3 && <DebriefStep scene={scene} run={run} />}
              </div>

              <div className="flex items-center justify-between gap-3">
                <Button variant="secondary" size="lg" className="h-11 bg-foreground px-4 text-background hover:bg-foreground/85" onClick={() => (step === 0 ? router.push(home) : setStep(step - 1))} data-testid="back">
                  <ArrowLeft /> Back
                </Button>
                <p className="hidden text-center text-[13px] text-muted-foreground sm:block">{ready ? "Click Next to continue" : hint}</p>
                <Button size="lg" className="h-11 px-5" disabled={!ready} onClick={next} data-testid="next">
                  {step === 3 ? (lastChapter ? "Finish operation" : "Next chapter") : "Next"} <ArrowRight />
                </Button>
              </div>
            </>
          )}
        </section>
      </div>
    </>
  );
}
