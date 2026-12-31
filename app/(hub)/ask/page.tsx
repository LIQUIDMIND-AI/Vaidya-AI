"use client";

// FR-03: Ask Vaidya, full page. Answers come from the hospital's documents (with citations) or
// its database (with the rows read); if neither has it, Vaidya says so.

import Link from "next/link";
import { ArrowRight, BookOpen, Database, FolderHeart, Globe, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/kit";
import { SimAsk } from "@/components/sim/ask";
import { useSimPersona } from "@/components/sim/chrome";
import { simPersonas } from "@/data/sim";

const SOURCES = [
  { href: "/knowledge", icon: BookOpen, title: "Knowledge hub", body: "12 documents: SOPs, NABH chapters, insurer policies and the formulary. A citation opens the exact page." },
  { href: "/sources", icon: Database, title: "Hospital database", body: "Patient lists, beds, claims and stock. Each answer shows the rows it read." },
  { href: "/sources", icon: Globe, title: "Web crawler", body: "Insurer and regulator pages, watched for changes." },
  { href: "/files", icon: FolderHeart, title: "Patient files", body: "For questions about one patient's reports, open their file." },
];

export default function AskPage() {
  const persona = useSimPersona() ?? simPersonas[0];
  return (
    <>
      <PageHeader title="Ask Vaidya" description="Plain-language answers from the hospital's own documents and database. Every answer shows where it came from." />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
        <SimAsk key={persona.id} persona={persona} tall />
        <aside className="rounded-2xl border border-border bg-card p-2">
          <h2 className="px-3 pt-2.5 pb-1 text-[11px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">Where answers come from</h2>
          <ul>
            {SOURCES.map((s) => (
              <li key={s.title}>
                <Link href={s.href} className="group flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-muted">
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
                    <s.icon className="size-4" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1 text-[13px] font-semibold">
                      {s.title}
                      <ArrowRight className="size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
                    </span>
                    <span className="block text-xs leading-relaxed text-muted-foreground">{s.body}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="m-2 flex items-start gap-2 rounded-xl bg-brand-soft/60 p-3 text-xs leading-relaxed">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
            <span>Spot a wrong answer? Report it. That earns more XP than accepting it.</span>
          </p>
        </aside>
      </div>
    </>
  );
}
