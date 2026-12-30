// FR-01: landing page. A one-line pitch, three value points and an "Enter demo" button that
// opens the persona picker.

import Link from "next/link";
import {
  ArrowRight, BadgeCheck, BookOpenCheck, Cable, Check, ClipboardCheck, Database, FileText, Flame, Globe, HeartPulse, History, IndianRupee, PenLine, ShieldCheck, Sparkles, Target, Timer, Trophy,
} from "lucide-react";
import { PrototypeBanner } from "@/components/shell/banner";
import { Logo } from "@/components/shell/logo";
import { Icon } from "@/components/kit/icon";
import { TOTAL_SCENES, simPersonas } from "@/data/sim";

const values = [
  { icon: Timer, title: "Time back to patient care", body: "Notes, discharge summaries, handovers and insurer replies arrive as drafts. Staff check and sign instead of typing from scratch." },
  { icon: IndianRupee, title: "Paid faster, with fewer deductions", body: "Pre-auths and claims are checked against each insurer's own rules before they are sent, with the clause cited for every gap." },
  { icon: ShieldCheck, title: "Governance built in", body: "Every answer shows its source, every draft needs a named person to approve it, and every action lands in a tamper-evident audit trail." },
];

const engines = [
  { name: "TradeGuard", trade: "Checks shipping documents before filing", health: "Checks pre-auth and claim files against insurer rules before sending" },
  { name: "TariffIQ", trade: "Classifies goods into HS codes with an audit trail", health: "Suggests ICD-10 and package codes, each with its reason" },
  { name: "Patram", trade: "Cited Q&A over long regulations", health: "Cited answers from SOPs, NABH standards and policy wordings" },
  { name: "Dwarpal", trade: "Screens counterparties", health: "Screens drug and device vendors before purchase" },
];

const phases = [
  { n: 1, title: "Quick wins", when: "Months 0 to 6", risk: "Low risk, reuses our products", items: ["Pre-auth checks", "Coding and claims", "NABH and SOP assistant", "Procurement and imports", "Registration intake"], gate: "Gate: pilot ROI shown and audit log live" },
  { n: 2, title: "Clinician time", when: "Months 6 to 12", risk: "Low risk, some new build", items: ["Discharge summaries", "Front desk agent", "Doctor scribe", "Nursing charting", "Lab tracking and alerts"], gate: "Gate: data feeds and governance in place" },
  { n: 3, title: "Clinical support", when: "Months 12 to 24", risk: "Medium risk, clinical", items: ["Medication checks", "Bed and flow forecast", "Patient report summaries"], gate: "Needs: clinical sign-off and alert acceptance over 60%" },
];

function HeroVisual() {
  return (
    <div aria-hidden className="relative mx-auto w-full max-w-[34rem] select-none">
      <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-brand-soft via-transparent to-xp-soft opacity-80 blur-2xl" />
      {/* AI draft card */}
      <div className="relative overflow-hidden rounded-2xl border border-brand/25 bg-card shadow-xl shadow-brand/10">
        <div className="flex items-center gap-3 border-b border-border/70 bg-gradient-to-r from-brand-soft/60 to-transparent px-4 py-3">
          <span className="grid size-7 place-items-center rounded-lg bg-brand-soft text-brand"><Sparkles className="size-4" /></span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">Discharge summary</p>
            <p className="text-xs text-muted-foreground">Ramesh Babu · 64 M · Ward 3B, bed 04</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-medium text-brand-strong"><PenLine className="size-3" /> Draft</span>
        </div>
        <div className="space-y-3 px-4 py-4">
          <div>
            <p className="text-[10.5px] font-semibold tracking-wide text-muted-foreground uppercase">Diagnosis</p>
            <p className="mt-0.5 text-sm">Community-acquired pneumonia, right lower lobe</p>
          </div>
          <div>
            <p className="text-[10.5px] font-semibold tracking-wide text-muted-foreground uppercase">Course in hospital</p>
            <p className="mt-0.5 text-sm leading-relaxed text-foreground/85">Treated with IV antibiotics for 3 days, then oral. <mark className="rounded-[3px] bg-info-soft px-0.5 text-info ring-1 ring-info/25">Afebrile for 48 hours</mark>, SpO2 97% on room air.</p>
          </div>
          <div className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-soft px-3 py-2 text-[12.5px] leading-snug">
            <ShieldCheck className="mt-px size-4 shrink-0 text-danger" />
            <span><span className="font-semibold text-danger">Conflict: </span>allergy to sulfonamides is on record but missing from the summary.</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 border-t border-border/70 bg-surface/60 px-4 py-2.5">
          {["Case sheet", "Lab results", "Discharge SOP · p. 2"].map((s) => (
            <span key={s} className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-1 text-[11px] text-muted-foreground"><FileText className="size-3 text-brand" />{s}</span>
          ))}
        </div>
        <div className="flex items-center gap-2 border-t border-border/70 px-4 py-3">
          <span className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-[13px] font-medium text-primary-foreground"><Check className="size-4" /> Approve &amp; sign</span>
          <span className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-3 text-[13px] font-medium"><PenLine className="size-4" /> Edit</span>
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-1 text-[11px] font-medium text-success"><Check className="size-3" /> Reviewed 0:24</span>
        </div>
      </div>
      {/* XP toast */}
      <div className="absolute -right-3 -bottom-7 flex items-center gap-3 rounded-xl border border-xp/30 bg-card p-3 pr-4 shadow-lg sm:-right-8">
        <span className="grid size-8 place-items-center rounded-lg bg-xp-soft text-xp"><Sparkles className="size-4" /></span>
        <div>
          <p className="text-[13px] font-medium">+15 XP · Edited and approved</p>
          <p className="text-[11px] text-muted-foreground">Catching an error earns more than approving</p>
        </div>
      </div>
      {/* Mission chip */}
      <div className="absolute -top-14 -left-3 flex items-center gap-2.5 rounded-xl border border-border bg-card px-3 py-2 shadow-lg sm:-left-8">
        <span className="grid size-7 place-items-center rounded-lg bg-brand-soft text-brand"><Target className="size-4" /></span>
        <div className="w-36">
          <p className="text-[11px] font-medium">Review 5 AI notes with care</p>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full w-4/5 rounded-full bg-brand" /></div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-xp-soft px-1.5 py-0.5 text-[10.5px] font-semibold text-xp"><Flame className="size-3 fill-current" />6</span>
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-dvh bg-background">
      <PrototypeBanner />
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Logo />
          <nav aria-label="Sections" className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
            <a href="#personas" className="hover:text-foreground">Personas</a>
            <a href="#one-source" className="hover:text-foreground">One source</a>
            <a href="#game" className="hover:text-foreground">Game layer</a>
            <a href="#roadmap" className="hover:text-foreground">Roadmap</a>
          </nav>
          <Link href="/sim" className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/85">
            Enter demo <ArrowRight className="size-4" />
          </Link>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="bg-dots absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-x-10 gap-y-16 px-5 pt-16 pb-24 lg:grid-cols-[1.05fr_1fr] lg:pt-24">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand-soft/60 px-3 py-1 text-xs font-medium text-brand-strong">
                <HeartPulse className="size-3.5" /> LiquidMind for Healthcare
              </p>
              <h1 className="mt-5 text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl lg:text-[3.4rem]">
                One AI co-pilot for every team in your hospital.
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
                On one source of truth. Vaidya takes on the hospital's paperwork with audit trails built in, so doctors and nurses get their time back and the hospital gets paid faster.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/sim" data-testid="enter-demo" className="inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-6 text-[15px] font-medium text-primary-foreground shadow-lg shadow-brand/20 transition-all hover:-translate-y-0.5 hover:bg-primary/90">
                  Enter demo <ArrowRight className="size-4" />
                </Link>
                <a href="#personas" className="inline-flex h-12 items-center rounded-xl border border-border bg-card px-5 text-[15px] font-medium transition-colors hover:bg-muted">
                  See what is inside
                </a>
              </div>
              <dl className="mt-10 grid max-w-lg grid-cols-3 gap-6 border-t border-border pt-6">
                {[[String(simPersonas.length), "personas to step into"], [String(TOTAL_SCENES), "guided chapters"], ["1", "shared knowledge hub"]].map(([n, l]) => (
                  <div key={l}>
                    <dt className="sr-only">{l}</dt>
                    <dd className="tabular text-3xl font-semibold tracking-tight text-brand-strong">{n}</dd>
                    <dd className="mt-1 text-xs leading-snug text-muted-foreground">{l}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <HeroVisual />
          </div>
        </section>

        {/* Three value points */}
        <section className="border-y border-border bg-card">
          <div className="mx-auto grid max-w-6xl gap-px bg-border md:grid-cols-3">
            {values.map((v) => (
              <div key={v.title} className="bg-card px-6 py-9">
                <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand"><v.icon className="size-5" /></span>
                <h2 className="mt-4 text-lg font-semibold tracking-tight">{v.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{v.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Personas */}
        <section id="personas" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20">
          <p className="text-xs font-semibold tracking-[0.12em] text-brand uppercase">Every staff group, not just doctors</p>
          <h2 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight">Step into a role and work through their day, with the AI beside you</h2>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">Each persona has three operations. In every chapter the AI drafts or answers, and you check it, question it and decide.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {simPersonas.map((p) => (
              <Link key={p.id} href={`/sim/${p.id}`} className="group rounded-2xl border border-border bg-card p-5 transition-colors hover:border-brand/40">
                <span className="grid size-9 place-items-center rounded-lg bg-brand-soft text-brand"><Icon name={p.icon} className="size-[18px]" /></span>
                <h3 className="mt-3.5 text-[15px] font-semibold">{p.name}</h3>
                <p className="text-xs text-muted-foreground">{p.role}</p>
                <ul className="mt-2.5 space-y-1.5">
                  {p.operations.map((o) => (
                    <li key={o.id} className="flex items-start gap-2 text-sm text-muted-foreground"><span className="mt-2 size-1 shrink-0 rounded-full bg-brand/50" />{o.title}</li>
                  ))}
                </ul>
              </Link>
            ))}
            <Link href="/sim" className="flex flex-col justify-between rounded-2xl border border-dashed border-brand/40 bg-brand-soft/40 p-5 transition-colors hover:bg-brand-soft/70">
              <div>
                <h3 className="text-[15px] font-semibold">Who are you today?</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">Pick a persona. Each one keeps its own XP, missions and badges.</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-strong">Choose a persona <ArrowRight className="size-4" /></span>
            </Link>
          </div>
        </section>

        {/* One source */}
        <section id="one-source" className="scroll-mt-20 border-y border-border bg-surface">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <div className="grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:items-center">
              <div>
                <p className="text-xs font-semibold tracking-[0.12em] text-brand uppercase">One source</p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight">One knowledge hub and one data layer. No copies per department.</h2>
                <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
                  The doctor, the nurse, the pharmacist and the insurance desk all ask the same assistant. The answer cites the same SOP page or the same database rows, whoever asks.
                </p>
                <ul className="mt-6 space-y-3 text-sm">
                  {[[BookOpenCheck, "Cited answers", "from SOPs, NABH standards, insurer policies and the formulary"], [History, "Audit trail", "on every AI suggestion, edit and approval"], [ClipboardCheck, "Human sign-off", "before anything reaches a record, an insurer or a patient"]].map(([I, t, d]) => {
                    const Ico = I as typeof Check;
                    return (
                      <li key={t as string} className="flex items-start gap-3">
                        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md bg-brand-soft text-brand"><Ico className="size-3.5" /></span>
                        <span><span className="font-medium">{t as string}</span> <span className="text-muted-foreground">{d as string}</span></span>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                <div className="grid grid-cols-3 gap-3">
                  {[[FileText, "PDF library", "SOPs, NABH, policies"], [Globe, "Web crawler", "Insurer rules, circulars, drug alerts"], [Database, "Hospital database", "Read-only, via MCP"]].map(([I, t, d]) => {
                    const Ico = I as typeof Check;
                    return (
                      <div key={t as string} className="rounded-xl border border-border bg-surface p-3 text-center">
                        <Ico className="mx-auto size-5 text-brand" />
                        <p className="mt-2 text-[13px] font-medium">{t as string}</p>
                        <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">{d as string}</p>
                      </div>
                    );
                  })}
                </div>
                <div className="mx-auto h-6 w-px bg-border" />
                <div className="rounded-xl border border-brand/30 bg-brand-soft/60 p-4 text-center">
                  <p className="flex items-center justify-center gap-2 text-sm font-semibold text-brand-strong"><Cable className="size-4" /> One knowledge hub · one data layer</p>
                  <p className="mt-1 text-xs text-muted-foreground">Ask Vaidya · Knowledge hub · Connected sources</p>
                </div>
                <div className="mx-auto h-6 w-px bg-border" />
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {["Doctors", "Nursing", "Pharmacy", "Insurance desk"].map((g) => (
                    <div key={g} className="rounded-lg border border-border bg-card px-2 py-2.5 text-center text-xs font-medium">{g}</div>
                  ))}
                </div>
                <div className="mx-auto h-6 w-px bg-border" />
                <div className="rounded-xl border border-xp/30 bg-xp-soft/50 p-3 text-center">
                  <p className="flex items-center justify-center gap-2 text-sm font-semibold"><Trophy className="size-4 text-xp" /> Game layer across all personas</p>
                  <p className="mt-1 text-xs text-muted-foreground">Missions · XP and levels · Badges · Arena · League</p>
                </div>
              </div>
            </div>

            <div className="mt-16">
              <h3 className="text-lg font-semibold tracking-tight">Built on engines already at work in trade</h3>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">The core skill is the same: read messy documents, check them against rules, and leave an audit trail.</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {engines.map((e) => (
                  <div key={e.name} className="rounded-xl border border-border bg-card p-4">
                    <p className="inline-flex items-center gap-1.5 rounded-md border border-brand/25 bg-brand-soft/60 px-1.5 py-0.5 text-[11px] font-semibold text-brand-strong"><span className="size-1.5 rounded-full bg-brand" />{e.name}</p>
                    <p className="mt-3 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">In trade</p>
                    <p className="text-[13px] leading-snug">{e.trade}</p>
                    <p className="mt-2.5 text-[11px] font-medium tracking-wide text-brand uppercase">In the hospital</p>
                    <p className="text-[13px] leading-snug">{e.health}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Game layer */}
        <section id="game" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-xs font-semibold tracking-[0.12em] text-xp uppercase">Game layer</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight">The game rewards checking, not speed.</h2>
              <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
                Most hospital AI pilots fail because staff do not use the tools. Missions, levels and team leagues bring people back every day, and the rules are written so that the safe behaviour is the one that scores.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                [BadgeCheck, "+10 XP", "Approve a draft after at least 10 seconds of review. Faster approvals earn nothing."],
                [PenLine, "+15 XP", "Edit a draft, then approve. An edit is proof of review."],
                [ShieldCheck, "+25 XP", "Flag an AI error. Catching a mistake earns the most."],
                [Trophy, "Team leagues", "Departments are ranked, never individuals. No points for patient volume."],
              ].map(([I, t, d]) => {
                const Ico = I as typeof Check;
                return (
                  <div key={t as string} className="rounded-2xl border border-border bg-card p-5">
                    <Ico className="size-5 text-xp" />
                    <p className="mt-3 text-lg font-semibold tracking-tight">{t as string}</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{d as string}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Roadmap */}
        <section id="roadmap" className="scroll-mt-20 border-t border-border bg-card">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <p className="text-xs font-semibold tracking-[0.12em] text-brand uppercase">Phased roadmap</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">Start with paperwork, earn the right to clinical AI</h2>
            <div className="mt-10 grid gap-4 lg:grid-cols-3">
              {phases.map((p) => (
                <div key={p.n} className={`flex flex-col rounded-2xl border p-6 ${p.n === 1 ? "border-brand/40 bg-brand-soft/40" : "border-border bg-background"}`}>
                  <p className="text-xs font-medium text-muted-foreground">{p.when} · {p.risk}</p>
                  <h3 className="mt-1 text-lg font-semibold tracking-tight">Phase {p.n}: {p.title}</h3>
                  <ul className="mt-4 flex-1 space-y-2">
                    {p.items.map((i) => (
                      <li key={i} className="flex items-center gap-2 text-sm"><Check className="size-4 shrink-0 text-brand" />{i}</li>
                    ))}
                  </ul>
                  <p className="mt-5 border-t border-border pt-3 text-xs text-muted-foreground">{p.gate}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 max-w-3xl text-sm leading-relaxed text-muted-foreground">
              Not in any phase until clinically validated: diagnosis, image reading, treatment recommendations, or anything that would be regulated as a medical device.
            </p>

            <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-2xl bg-brand-strong px-8 py-9 text-white sm:flex-row sm:items-center dark:bg-brand-soft dark:text-foreground">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight">Step into any desk in the hospital</h2>
                <p className="mt-1.5 text-sm text-white/75 dark:text-muted-foreground">A 10-minute walk-through on synthetic data. No login needed.</p>
              </div>
              <Link href="/sim" className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl bg-white px-6 text-[15px] font-medium text-brand-strong transition-transform hover:-translate-y-0.5 dark:bg-brand dark:text-primary-foreground">
                Enter demo <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-xs leading-relaxed text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <Logo />
          <p className="max-w-2xl sm:text-right">
            Prototype with synthetic data, not for clinical use. Sunrise Multispeciality Hospital, Orbit Health Insurance, Meridian General Insurance and ClearPath TPA are fictional. All metrics are illustrative. “Vaidya” is a working name.
          </p>
        </div>
      </footer>
    </div>
  );
}
