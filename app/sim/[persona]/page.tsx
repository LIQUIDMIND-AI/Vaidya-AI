"use client";

// SIM-01: a persona's portal. After choosing who you are, this is your day: the operations to
// work through, Ask Vaidya grounded in the hospital's documents and database, and your progress.

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Check, Clock3, Eye, Lock, MapPin, Play, Square, Swords, Zap } from "lucide-react";
import { SimAsk } from "@/components/sim/ask";
import { Bar, Crumbs, LevelCard, TrackBadge } from "@/components/sim/chrome";
import { Portrait, useNarration } from "@/components/sim/portrait";
import { Icon } from "@/components/kit/icon";
import { opsOf, simPersonaById, type SimOp, type SimPersona } from "@/data/sim";
import { opProgress, personaProgress, sceneKey, sceneUnlocked, useHydrated, useSim, type SceneRun } from "@/lib/store/sim";
import { cn } from "@/lib/utils";

function OperationCard({ persona, op, no, runs }: { persona: SimPersona; op: SimOp; no: number; runs: Record<string, SceneRun> }) {
  const pr = opProgress(persona, op, runs);
  const state = pr.complete ? "complete" : pr.started ? "progress" : "new";
  const cta = { complete: { label: "Review", icon: Eye }, progress: { label: "Resume", icon: Play }, new: { label: "Start", icon: Play } }[state];
  const href = `/sim/${persona.id}/${(pr.complete ? op.start : pr.nextIndex) + 1}`;
  return (
    <motion.li initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.06 * no }} className="overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-brand/40" data-testid={`op-${op.id}`}>
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start">
        <span className={cn("grid size-12 shrink-0 place-items-center rounded-xl", pr.complete ? "bg-success-soft text-success" : "bg-brand-soft text-brand")}>
          {pr.complete ? <Check className="size-6" aria-hidden /> : <Icon name={op.icon} className="size-6" />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-muted-foreground">
            <span className="font-semibold tracking-wide text-brand uppercase">Operation {no}</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3" aria-hidden /> {op.place}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock3 className="size-3" aria-hidden /> {op.time}
            </span>
          </p>
          <h3 className="mt-1 text-lg font-semibold tracking-tight">{op.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{op.summary}</p>
        </div>
        <Link href={href} data-testid={`start-${op.id}`} className={cn("inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition-colors sm:w-32", pr.complete ? "border border-border bg-background hover:bg-muted" : "bg-primary text-primary-foreground hover:bg-primary/85")}>
          <cta.icon className="size-4" aria-hidden /> {cta.label}
        </Link>
      </div>
      <ol className="divide-y divide-border/70 border-t border-border bg-surface/60">
        {op.scenes.map((s, k) => {
          const i = op.start + k;
          const done = !!runs[sceneKey(persona.id, s.id)]?.done;
          const open = sceneUnlocked(persona, i, runs);
          return (
            <li key={s.id} className="flex items-center gap-3 px-5 py-2.5 text-[13px]">
              <span className={cn("grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-semibold", done ? "bg-success-soft text-success" : "bg-muted text-muted-foreground")}>
                {done ? <Check className="size-3.5" aria-hidden /> : open ? k + 1 : <Lock className="size-3" aria-hidden />}
              </span>
              <span className={cn("min-w-0 flex-1 truncate font-medium", !open && "text-muted-foreground")}>{s.title}</span>
              <TrackBadge track={s.track} />
            </li>
          );
        })}
      </ol>
      <div className="flex items-center gap-3 border-t border-border px-5 py-3 text-xs text-muted-foreground">
        <span className="shrink-0 tabular">
          {pr.done} of {pr.total} {pr.total === 1 ? "chapter" : "chapters"}
        </span>
        <Bar value={(pr.done / pr.total) * 100} className="flex-1" />
        <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-xp tabular">
          <Zap className="size-3" aria-hidden /> {pr.xp} XP
        </span>
      </div>
    </motion.li>
  );
}

function Portal({ persona }: { persona: SimPersona }) {
  const hydrated = useHydrated();
  const allRuns = useSim((s) => s.runs);
  const runs = hydrated ? allRuns : {};
  const narration = useNarration(persona.intro, persona.voice);
  const ops = opsOf(persona);
  const pr = personaProgress(persona, runs);
  const first = persona.name.replace(/^Dr /, "").split(" ")[0];

  return (
    <>
      <Crumbs items={[{ label: "Choose a persona", href: "/sim" }, { label: persona.name }]} />

      {/* The stage: who you are today */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-strong via-brand to-brand-strong text-white dark:from-card dark:via-brand-soft dark:to-card dark:text-foreground">
        <div aria-hidden className="absolute inset-0 bg-dots opacity-20" />
        <div aria-hidden className="absolute -top-24 right-1/4 size-80 rounded-full bg-white/10 blur-3xl" />
        <div className="relative mx-auto grid w-full max-w-6xl gap-6 px-5 py-7 md:grid-cols-[240px_minmax(0,1fr)] md:items-center">
          <Portrait
            persona={persona}
            className="h-64 border-white/25 shadow-2xl shadow-black/20"
            talking={narration.playing}
            action={
              <button type="button" onClick={narration.playing ? narration.stop : narration.play} data-testid="play-intro" aria-label={narration.playing ? "Stop the intro" : `Play ${persona.name}'s intro`} className="inline-flex h-8 items-center gap-1.5 rounded-full bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/85">
                {narration.playing ? <Square className="size-3 fill-current" aria-hidden /> : <Play className="size-3 fill-current" aria-hidden />}
                {narration.playing ? "Stop" : "Play intro"}
              </button>
            }
          />
          <div className="min-w-0">
            <p className="text-sm font-medium opacity-80">You are signed in as</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">{persona.name}</h1>
            <p className="mt-1 text-[15px] opacity-90">
              {persona.role} · {persona.facts.find(([k]) => k === "Location")?.[1]}
            </p>
            <div className="mt-4 min-h-[4.5rem] max-w-2xl">
              {narration.playing ? (
                <div className="rounded-2xl rounded-tl-sm border border-white/25 bg-white/15 p-3.5 backdrop-blur" aria-live="polite" data-testid="intro-caption">
                  <p className="text-[15px] leading-relaxed">{narration.line}</p>
                  <div className="mt-2.5 flex gap-1">
                    {persona.intro.map((l, i) => (
                      <span key={l} className={cn("h-1 flex-1 rounded-full", i <= (narration.index ?? -1) ? "bg-white" : "bg-white/25")} />
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-[15px] leading-relaxed opacity-90">{persona.profile[0]}</p>
              )}
            </div>
            <dl className="mt-4 flex flex-wrap gap-2">
              {persona.facts.slice(1, 4).map(([k, v]) => (
                <div key={k} className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 backdrop-blur">
                  <dt className="text-[10px] font-semibold tracking-[0.1em] uppercase opacity-70">{k}</dt>
                  <dd className="text-[13px] font-semibold">{v}</dd>
                </div>
              ))}
              <div className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 backdrop-blur" data-testid="persona-progress">
                <dt className="text-[10px] font-semibold tracking-[0.1em] uppercase opacity-70">Your progress</dt>
                <dd className="text-[13px] font-semibold tabular">
                  {pr.done} of {pr.total} chapters · {pr.xp} XP
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <div className="mx-auto grid w-full max-w-6xl gap-5 px-5 py-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-tight">{first}&apos;s operations today</h2>
          <p className="mt-1 text-sm text-muted-foreground">Take them in any order. Inside an operation, each chapter opens when the one before it is done.</p>
          <ol className="mt-4 space-y-4">
            {ops.map((op, i) => (
              <OperationCard key={op.id} persona={persona} op={op} no={i + 1} runs={runs} />
            ))}
          </ol>
        </div>

        <aside className="space-y-5">
          <SimAsk persona={persona} />
          <LevelCard />
          <Link href="/sim/arena" className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-xp/50">
            <span className="grid size-10 place-items-center rounded-xl bg-xp-soft text-xp">
              <Swords className="size-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-semibold">Training arena</span>
              <span className="block text-xs text-muted-foreground">Quick practice rounds, levels and XP rules</span>
            </span>
            <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-xp" aria-hidden />
          </Link>
        </aside>
      </div>
    </>
  );
}

export default function PersonaPage() {
  const { persona: personaId } = useParams<{ persona: string }>();
  const persona = simPersonaById(personaId);
  if (!persona) notFound();
  return <Portal persona={persona} />;
}
