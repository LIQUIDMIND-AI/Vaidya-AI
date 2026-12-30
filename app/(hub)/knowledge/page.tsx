"use client";

// FR-04: Knowledge hub. One table of every document all cohorts read from, with a fake
// ingestion flow for "Upload PDF": Reading → Splitting into sections → Indexing → Ready.

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Database, FileText, FileUp, Globe, Loader2, Search } from "lucide-react";
import { docSourceLabel, docTypeLabel } from "@/components/ai/doc-viewer";
import { PageHeader, Panel, StatTile, StatusPill } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { cohortLabels } from "@/data/personas";
import { useQuery } from "@/lib/adapters/hooks";
import { knowledge } from "@/lib/adapters/knowledge";
import { fmtDate, num } from "@/lib/format";
import { useGame } from "@/lib/store/game";
import type { KnowledgeDoc } from "@/lib/types";
import { cn } from "@/lib/utils";

const STAGES = [
  { id: "reading", label: "Reading" },
  { id: "splitting", label: "Splitting into sections" },
  { id: "indexing", label: "Indexing" },
  { id: "ready", label: "Ready" },
] as const;

const sourceIcon = { pdf: FileText, crawl: Globe, mcp: Database } as const;
const TYPES: (KnowledgeDoc["type"] | "all")[] = ["all", "SOP", "NABH", "InsurerPolicy", "Formulary", "PackageList", "Circular"];

export default function KnowledgeHubPage() {
  const router = useRouter();
  const docs = useQuery("knowledge:docs", () => knowledge.listDocs());
  const [q, setQ] = useState("");
  const [type, setType] = useState<(typeof TYPES)[number]>("all");
  const [upload, setUpload] = useState<{ name: string; stage: (typeof STAGES)[number]["id"] } | null>(null);
  const [freshId, setFreshId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const rows = useMemo(() => (docs ?? []).filter((d) => (type === "all" || d.type === type) && d.title.toLowerCase().includes(q.toLowerCase())), [docs, q, type]);
  const pages = (docs ?? []).reduce((n, d) => n + d.pages.length, 0);

  const ingest = async (file: File) => {
    setUpload({ name: file.name, stage: "reading" });
    for await (const step of knowledge.ingest(file)) {
      setUpload({ name: file.name, stage: step.stage });
      if (step.stage === "ready" && step.docId) {
        setFreshId(step.docId);
        // Knowledge Keeper badge (FR-14).
        useGame.getState().track("doc.uploaded");
        useGame.getState().award("careAction", "Added a document to the knowledge hub", { refId: step.docId, once: true });
      }
    }
    setTimeout(() => setUpload(null), 1600);
  };

  return (
    <>
      <PageHeader
        title="Knowledge hub"
        description="One library for the whole hospital. Every persona asks questions of the same documents, so there are no copies per department."
        actions={
          <>
            <input ref={fileRef} type="file" accept=".pdf,application/pdf" className="sr-only" aria-label="Choose a PDF to upload" onChange={(e) => e.target.files?.[0] && ingest(e.target.files[0])} />
            <Button variant="outline" size="lg" disabled={!!upload} onClick={() => ingest(new File(["demo"], "Hand-hygiene-audit-SOP.pdf", { type: "application/pdf" }))} data-testid="upload-sample">
              Use a sample PDF
            </Button>
            <Button size="lg" disabled={!!upload} onClick={() => fileRef.current?.click()} data-testid="upload-pdf">
              <FileUp /> Upload PDF
            </Button>
          </>
        }
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Documents" value={docs?.length ?? "–"} sub="in one hub" icon={FileText} tone="brand" />
        <StatTile label="Pages indexed" value={num(pages)} sub="split into cited sections" icon={Search} tone="brand" />
        <StatTile label="From PDF uploads" value={(docs ?? []).filter((d) => d.source === "pdf").length} sub="SOPs, NABH, policies, formulary" icon={FileUp} tone="info" />
        <StatTile label="Kept current by crawler" value={(docs ?? []).filter((d) => d.source === "crawl").length} sub="package lists and circulars" icon={Globe} tone="info" />
      </div>

      <AnimatePresence>
        {upload && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mb-5 overflow-hidden" data-testid="ingest-progress">
            <div className="rounded-xl border border-brand/30 bg-brand-soft/40 p-4">
              <p className="text-sm font-medium">
                Ingesting <span className="font-mono text-[13px]">{upload.name}</span>
              </p>
              <ol className="mt-3 grid gap-2 sm:grid-cols-4">
                {STAGES.map((s, i) => {
                  const cur = STAGES.findIndex((x) => x.id === upload.stage);
                  const done = i < cur || upload.stage === "ready";
                  const active = i === cur && upload.stage !== "ready";
                  return (
                    <li key={s.id} className={cn("flex items-center gap-2 rounded-lg border px-3 py-2 text-[13px]", done ? "border-success/30 bg-success-soft text-success" : active ? "border-brand/40 bg-card font-medium" : "border-border bg-card/60 text-muted-foreground")}>
                      {done ? <Check className="size-4" /> : active ? <Loader2 className="size-4 animate-spin text-brand" /> : <span className="grid size-4 place-items-center text-[11px]">{i + 1}</span>}
                      {s.label}
                    </li>
                  );
                })}
              </ol>
              <p className="mt-2 text-[11px] text-muted-foreground">Simulated in the prototype. In the pilot the Knowledge service reads, chunks, embeds and indexes the real file.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Panel
        flush
        title="All documents"
        action={
          <div className="relative">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by title" aria-label="Filter documents by title" className="h-8 w-52 rounded-lg border border-border bg-background pr-2 pl-8 text-[13px] outline-none focus:border-ring focus:ring-3 focus:ring-ring/20" />
          </div>
        }
      >
        <div className="flex flex-wrap gap-1.5 border-b border-border/70 px-4 py-2.5">
          {TYPES.map((t) => (
            <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)} className={cn("rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors", type === t ? "border-brand bg-brand-soft text-brand-strong" : "border-border text-muted-foreground hover:bg-muted")}>
              {t === "all" ? "All types" : docTypeLabel[t]}
            </button>
          ))}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[46rem] text-left text-[13px]" data-testid="docs-table">
            <thead>
              <tr className="border-b border-border/70 text-[11px] tracking-wide text-muted-foreground uppercase">
                {["Title", "Type", "Owner", "Last updated", "Used by"].map((h) => (
                  <th key={h} scope="col" className="px-4 py-2.5 font-medium whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {rows.map((d) => {
                const S = sourceIcon[d.source];
                return (
                  <tr key={d.id} onClick={() => router.push(`/knowledge/${d.id}`)} className={cn("cursor-pointer transition-colors hover:bg-muted/60", freshId === d.id && "bg-success-soft/50")}>
                    <td className="max-w-[20rem] px-4 py-3">
                      <Link href={`/knowledge/${d.id}`} onClick={(e) => e.stopPropagation()} className="flex items-center gap-2.5 font-medium hover:text-brand">
                        <span className="grid size-7 shrink-0 place-items-center rounded-md bg-brand-soft text-brand">
                          <FileText className="size-3.5" />
                        </span>
                        <span className="truncate">{d.title}</span>
                        {freshId === d.id && <StatusPill tone="success">New</StatusPill>}
                      </Link>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="text-foreground/90">{docTypeLabel[d.type]}</p>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-[11.5px] text-muted-foreground">
                        <S className="size-3" /> {docSourceLabel[d.source]}
                      </p>
                    </td>
                    <td className="max-w-[13rem] px-4 py-3 text-muted-foreground">{d.owner}</td>
                    <td className="tabular px-4 py-3 whitespace-nowrap">
                      <p className="text-foreground/90">{fmtDate(d.updatedAt)}</p>
                      <p className="mt-0.5 text-[11.5px] text-muted-foreground">{d.version}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 whitespace-nowrap">
                        {d.usedBy.slice(0, 2).map((c) => (
                          <span key={c} className="rounded bg-muted px-1.5 py-0.5 text-[10.5px] text-muted-foreground">
                            {cohortLabels[c]}
                          </span>
                        ))}
                        {d.usedBy.length > 2 && <span className="rounded bg-muted px-1.5 py-0.5 text-[10.5px] text-muted-foreground">+{d.usedBy.length - 2}</span>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {docs && rows.length === 0 && <p className="px-4 py-8 text-center text-sm text-muted-foreground">No documents match.</p>}
        </div>
      </Panel>
      <p className="mt-3 text-xs text-muted-foreground">All documents are synthetic text written for the demo. They are not real SOPs, NABH standards or insurer policies.</p>
    </>
  );
}
