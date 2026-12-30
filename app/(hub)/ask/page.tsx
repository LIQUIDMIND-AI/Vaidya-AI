"use client";

// FR-03: Ask Vaidya, full page. Answers come from the hospital's documents (with citations) or
// its database (with the rows read); if neither has it, Vaidya says so.

import Link from "next/link";
import { ArrowRight, BookOpen, Database, Globe, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/kit";
import { SimAsk } from "@/components/sim/ask";
import { useSimPersona } from "@/components/sim/chrome";
import { simPersonas } from "@/data/sim";

const SOURCES = [
  { href: "/knowledge", icon: BookOpen, title: "Knowledge hub", body: "12 documents: SOPs, NABH chapters, insurer policies, the formulary and circulars. Citations open the exact page." },
  { href: "/sources", icon: Database, title: "Hospital database", body: "Patient lists, beds, claims and stock, read live. Each answer shows the rows it used." },
  { href: "/sources", icon: Globe, title: "Web crawler", body: "Insurer and regulator pages are watched for changes and added to the hub." },
];

export default function AskPage() {
  const persona = useSimPersona() ?? simPersonas[0];
  return (
    <>
      <PageHeader title="Ask Vaidya" description="Plain-language answers from the hospital's own documents and database. Every answer shows where it came from, and Vaidya says so when it cannot find one." />
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <SimAsk key={persona.id} persona={persona} tall />
        <aside className="space-y-3">
          <h2 className="text-[11px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">Where answers come from</h2>
          {SOURCES.map((s) => (
            <Link key={s.title} href={s.href} className="group block rounded-2xl border border-border bg-card p-4 transition-colors hover:border-brand/40">
              <p className="flex items-center gap-2 text-[15px] font-semibold">
                <s.icon className="size-4 text-brand" aria-hidden /> {s.title}
                <ArrowRight className="ml-auto size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />
              </p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{s.body}</p>
            </Link>
          ))}
          <p className="flex items-start gap-2 rounded-2xl bg-brand-soft/60 p-4 text-[13px] leading-relaxed">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
            <span>
              Suggested questions are for <span className="font-semibold">{persona.name}</span>. Spot a wrong answer? Report it: that earns more XP than accepting it.
            </span>
          </p>
        </aside>
      </div>
    </>
  );
}
