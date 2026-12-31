"use client";

// SIM-01: the way in. Choose who you are today; each persona opens its own portal with its
// operations, missions and Ask Vaidya. Below: the two things every persona shares, One source
// and the Game layer.

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check, Clock3, Flame } from "lucide-react";
import { LevelBadge } from "@/components/game/bits";
import { Icon } from "@/components/kit/icon";
import { Bar, TrackIcon } from "@/components/sim/chrome";
import { Portrait } from "@/components/sim/portrait";
import { HOSPITAL } from "@/data/personas";
import { PERSONA_GROUPS, TRACKS, shortName, simPersonas, type PersonaGroup, type SimPersona, type Track } from "@/data/sim";
import { num } from "@/lib/format";
import { levelInfo } from "@/lib/game/engine";
import { useGame } from "@/lib/store/game";
import { personaProgress, useHydrated, useSim } from "@/lib/store/sim";

function PersonaCard({ p, i }: { p: SimPersona; i: number }) {
  const hydrated = useHydrated();
  const runs = useSim((s) => s.runs);
  const pr = personaProgress(p, hydrated ? runs : {});
  const game = useGame((s) => s.byPersona[p.id]);
  const g = hydrated ? game : undefined;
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
          {g && (
            <p className="mt-3 flex items-center gap-2 text-xs font-medium" data-testid={`persona-xp-${p.id}`}>
              <LevelBadge level={levelInfo(g.xp).level} size="sm" />
              <span>{levelInfo(g.xp).title}</span>
              <span className="text-muted-foreground tabular">· {num(g.xp)} XP</span>
              <span className="ml-auto inline-flex items-center gap-0.5 font-semibold text-xp tabular" aria-label={`${g.streak}-day streak`}>
                <Flame className="size-3.5 fill-current" aria-hidden /> {g.streak}
              </span>
            </p>
          )}
          <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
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

const SHARED = [
  {
    id: "one-source",
    kicker: "One source",
    title: "One place every answer comes from",
    body: "The hospital's SOPs, policies and database sit behind one assistant. Every answer shows the page or the rows it used.",
    links: [
      { href: "/files", icon: "FolderHeart", label: "Patient files", hint: "Add a patient's reports and ask about them, with sources" },
      { href: "/ask", icon: "Sparkles", label: "Ask Vaidya", hint: "Cited answers from documents and the database" },
      { href: "/knowledge", icon: "LibraryBig", label: "Knowledge hub", hint: "Every document, with its owner and review date" },
      { href: "/sources", icon: "Cable", label: "Connected sources", hint: "HIS, lab, pharmacy and the insurer-page crawler" },
    ],
  },
  {
    id: "game-layer",
    kicker: "Game layer",
    title: "Checking the AI is what earns points",
    body: "XP, missions and badges reward careful review, never speed or volume. Teams compete; individuals are never ranked.",
    links: [
      { href: "/sim/arena", icon: "Swords", label: "Training arena", hint: "Practice rounds and spot-the-error challenges" },
      { href: "/league", icon: "Trophy", label: "Department league", hint: "Team scores this week" },
      { href: "/profile", icon: "Award", label: "My progress", hint: "Level, missions, badges and the XP rules" },
    ],
  },
];

const GROUP_TITLES: Record<PersonaGroup, string> = { Doctors: "Doctors", Diagnostics: "Pathology and radiology", "Hospital teams": "Nursing, pharmacy and insurance" };

export default function SimHome() {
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

      <div className="mx-auto w-full max-w-6xl px-5 pb-10 lg:px-8">
        {PERSONA_GROUPS.map((g, gi) => {
          const list = simPersonas.filter((p) => p.group === g);
          return (
            <div key={g} className={gi === 0 ? "relative -mt-16" : "mt-8"}>
              {gi > 0 && <h2 className="mb-3 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">{GROUP_TITLES[g]}</h2>}
              <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4" data-testid={gi === 0 ? "persona-grid" : `${g === "Diagnostics" ? "diagnostics" : "team"}-grid`}>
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
        </section>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          {SHARED.map((g) => (
            <section key={g.title} className="rounded-2xl border border-border bg-card p-5 sm:p-6" data-testid={g.id}>
              <p className="text-[11px] font-semibold tracking-[0.12em] text-brand uppercase">{g.kicker}</p>
              <h2 className="mt-1 text-lg font-semibold tracking-tight">{g.title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{g.body}</p>
              <ul className="mt-4 space-y-2">
                {g.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="group flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3 transition-colors hover:border-brand/40">
                      <span className={g.id === "game-layer" ? "grid size-9 shrink-0 place-items-center rounded-lg bg-xp-soft text-xp" : "grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand"}>
                        <Icon name={l.icon} className="size-[18px]" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold">{l.label}</span>
                        <span className="block text-xs text-muted-foreground">{l.hint}</span>
                      </span>
                      <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
