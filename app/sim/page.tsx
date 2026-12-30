"use client";

// SIM-01: the way in. Choose who you are today; each persona opens its own portal with its
// operations and Ask Vaidya.

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check, Clock3, Database, FileText, Swords } from "lucide-react";
import { Bar, TrackIcon, useXp } from "@/components/sim/chrome";
import { Portrait } from "@/components/sim/portrait";
import { HOSPITAL } from "@/data/personas";
import { TRACKS, shortName, simPersonas, type PersonaGroup, type SimPersona, type Track } from "@/data/sim";
import { personaProgress, useHydrated, useSim } from "@/lib/store/sim";

function PersonaCard({ p, i }: { p: SimPersona; i: number }) {
  const hydrated = useHydrated();
  const runs = useSim((s) => s.runs);
  const pr = personaProgress(p, hydrated ? runs : {});
  return (
    <motion.li initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.07 * i, ease: "easeOut" }}>
      <Link href={`/sim/${p.id}`} data-testid={`persona-${p.id}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-1 hover:border-brand/50 hover:shadow-xl hover:shadow-brand/10">
        <Portrait persona={p} className="h-56 rounded-none border-0 border-b" />
        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold tracking-tight">{p.name}</h2>
            {pr.complete ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success">
                <Check className="size-3" aria-hidden /> Complete
              </span>
            ) : (
              pr.started && (
                <span className="inline-flex items-center gap-1 rounded-full bg-xp-soft px-2 py-0.5 text-[11px] font-semibold text-xp">
                  <Clock3 className="size-3" aria-hidden /> In progress
                </span>
              )
            )}
          </div>
          <p className="text-[13px] font-medium text-muted-foreground">{p.role}</p>
          <p className="mt-2 flex-1 text-[13px] leading-relaxed text-muted-foreground">{p.blurb}</p>
          <div className="mt-4 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="shrink-0 tabular">
              {p.operations.length} operations · {pr.done}/{pr.total} chapters
            </span>
            <Bar value={(pr.done / pr.total) * 100} className="flex-1" />
          </div>
          <span className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-colors group-hover:bg-primary/85">
            {pr.started ? "Continue" : "Enter"} as {shortName(p)} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </span>
        </div>
      </Link>
    </motion.li>
  );
}

export default function SimHome() {
  const { xp, level } = useXp();
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-strong via-brand to-brand-strong text-white dark:from-card dark:via-brand-soft dark:to-card dark:text-foreground">
        <div aria-hidden className="absolute inset-0 bg-dots opacity-20" />
        <div aria-hidden className="absolute -top-28 left-1/2 size-96 -translate-x-1/2 rounded-full bg-white/10 blur-3xl" />
        <div className="relative mx-auto w-full max-w-6xl px-5 pt-10 pb-24 text-center">
          <p className="text-xs font-semibold tracking-[0.14em] uppercase opacity-80">
            {HOSPITAL.name} · {HOSPITAL.city}
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Who are you today?</h1>
          <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed opacity-90">
            Choose a role and step into their day. The AI drafts the work and answers from the hospital&apos;s own sources. You check it, question it and decide.
          </p>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl px-5 pb-10">
        {(["Doctors", "Hospital teams"] as PersonaGroup[]).map((g, gi) => {
          const list = simPersonas.filter((p) => p.group === g);
          return (
            <div key={g} className={gi === 0 ? "relative -mt-16" : "mt-8"}>
              {gi > 0 && <h2 className="mb-3 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">Nursing, pharmacy and insurance</h2>}
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4" data-testid={gi === 0 ? "persona-grid" : "team-grid"}>
                {list.map((p, i) => (
                  <PersonaCard key={p.id} p={p} i={i + gi * 4} />
                ))}
              </ul>
            </div>
          );
        })}

        <section className="mt-8 rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="text-lg font-semibold tracking-tight">What you will find inside each persona</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {(Object.keys(TRACKS) as Track[]).map((t) => (
              <div key={t} className="rounded-xl border border-border bg-surface p-4">
                <TrackIcon track={t} />
                <h3 className="mt-3 text-[15px] font-semibold">{TRACKS[t].label}</h3>
                <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{TRACKS[t].blurb}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-[minmax(0,1fr)_auto]">
            <p className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl bg-brand-soft/60 px-4 py-3 text-[13px] leading-relaxed">
              <span className="font-semibold">Ask Vaidya is grounded in two places:</span>
              <span className="inline-flex items-center gap-1.5">
                <FileText className="size-4 text-brand" aria-hidden /> the hospital&apos;s documents, with page citations
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Database className="size-4 text-info" aria-hidden /> the hospital database, with the rows it read
              </span>
            </p>
            <Link href="/sim/arena" data-testid="arena-card" className="group inline-flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 text-[13px] font-semibold transition-colors hover:border-xp/50">
              <Swords className="size-4 text-xp" aria-hidden />
              <span>
                Training arena
                <span className="block text-xs font-normal text-muted-foreground tabular">
                  Level {level.level} {level.title} · {xp} XP
                </span>
              </span>
              <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
