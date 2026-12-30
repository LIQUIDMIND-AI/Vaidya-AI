"use client";

// FR-01: role picker. 8 cards (7 cohorts + Leadership), each with a named persona, a photo-free
// avatar and one line. Extended workspaces (BR-17) sit below. The choice is saved in localStorage.

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, RotateCcw } from "lucide-react";
import { LevelBadge } from "@/components/game/bits";
import { Avatar } from "@/components/kit";
import { Icon } from "@/components/kit/icon";
import { PrototypeBanner } from "@/components/shell/banner";
import { Logo } from "@/components/shell/logo";
import { Button } from "@/components/ui/button";
import { LEVELS } from "@/data/game-rules";
import { HOSPITAL, cohortLabels, personas } from "@/data/personas";
import { levelForXp } from "@/lib/game/engine";
import { cohortHome, cohortNav } from "@/lib/nav";
import { resetDemo } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { usePersonaStore } from "@/lib/store/persona";
import type { Persona } from "@/lib/types";

function RoleCard({ p, i, onPick, last }: { p: Persona; i: number; onPick: (p: Persona) => void; last: boolean }) {
  const xp = useGame((s) => s.byPersona[p.id]?.xp ?? p.xp);
  const level = levelForXp(xp);
  const leadership = p.cohort === "leadership";
  return (
    <motion.button
      type="button"
      onClick={() => onPick(p)}
      data-testid={`role-${p.cohort}`}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.04 * i, ease: "easeOut" }}
      className="group relative flex flex-col rounded-2xl border border-border bg-card p-5 text-left shadow-[0_1px_2px_rgb(15_60_60/0.04)] transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lg hover:shadow-brand/5"
    >
      <div className="flex items-start justify-between">
        <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand transition-colors group-hover:bg-brand group-hover:text-primary-foreground">
          <Icon name={cohortNav[p.cohort][0].icon} className="size-5" />
        </span>
        {last && <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">Last used</span>}
      </div>
      <h3 className="mt-4 text-[15px] font-semibold tracking-tight">{cohortLabels[p.cohort]}</h3>
      <p className="mt-1 min-h-[3.75rem] text-[13px] leading-relaxed text-muted-foreground">{p.blurb}</p>
      <div className="mt-4 flex items-center gap-2.5 border-t border-border/70 pt-3.5">
        <Avatar name={p.name} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-medium">{p.name}</p>
          <p className="truncate text-[11px] text-muted-foreground">{p.role}</p>
        </div>
        {leadership ? (
          <ArrowRight aria-hidden className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
        ) : (
          <span className="flex items-center gap-1.5" title={`Level ${level}: ${LEVELS[level - 1].title}`}>
            <LevelBadge level={level} size="sm" />
          </span>
        )}
      </div>
    </motion.button>
  );
}

export default function RolePickerPage() {
  const router = useRouter();
  const setPersona = usePersonaStore((s) => s.setPersona);
  const lastId = usePersonaStore((s) => s.personaId);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const pick = (p: Persona) => {
    setPersona(p.id);
    router.push(cohortHome[p.cohort]);
  };

  const core = personas.filter((p) => p.tier === "core");
  const extended = personas.filter((p) => p.tier === "extended");

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <PrototypeBanner />
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5">
        <Link href="/" aria-label="Vaidya home">
          <Logo />
        </Link>
        <Button variant="ghost" size="lg" onClick={() => resetDemo("/demo")} data-testid="reset-demo-picker">
          <RotateCcw /> Reset demo
        </Button>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-16">
        <div className="max-w-2xl pt-4 pb-8">
          <p className="text-xs font-semibold tracking-[0.12em] text-brand uppercase">
            {HOSPITAL.name} · {HOSPITAL.city}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Who are you today?</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
            One AI co-pilot for every team in the hospital, on one source of truth. Pick a role to open its workspace. You can switch at any time from the top bar, and each persona keeps its own progress.
          </p>
        </div>

        <Link href="/sim" data-testid="sim-banner" className="group mb-6 flex items-center gap-4 rounded-2xl border border-brand/30 bg-brand-soft/50 p-4 transition-colors hover:border-brand/60">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand text-primary-foreground">
            <Icon name="Gamepad2" className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-semibold tracking-tight">New here? Start with the guided simulation</span>
            <span className="block text-[13px] text-muted-foreground">Step into a doctor's, nurse's, pharmacist's or insurance desk's day: operations, grounded AI answers and a training arena.</span>
          </span>
          <ArrowRight aria-hidden className="size-4 text-brand transition-transform group-hover:translate-x-0.5" />
        </Link>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-testid="role-grid">
          {core.map((p, i) => (
            <RoleCard key={p.id} p={p} i={i} onPick={pick} last={mounted && lastId === p.id} />
          ))}
        </div>

        <div className="mt-12 mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Extended workspaces</h2>
            <p className="mt-1 text-sm text-muted-foreground">Critical care, diagnostics, dietetics, support staff and the two operations games. Specialty views for cardiology, neurology and five more sit inside Doctors.</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {extended.map((p, i) => (
            <RoleCard key={p.id} p={p} i={i + 8} onPick={pick} last={mounted && lastId === p.id} />
          ))}
        </div>

        <p className="mt-10 text-center text-xs leading-relaxed text-muted-foreground">
          All patients, staff, insurers and numbers are synthetic. {HOSPITAL.name}, Orbit Health Insurance, Meridian General Insurance and ClearPath TPA are fictional.
        </p>
      </main>
    </div>
  );
}
