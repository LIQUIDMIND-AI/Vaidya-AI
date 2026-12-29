"use client";

// FR-03 / FR-04: an HTML page viewer that looks like a PDF (page numbers, highlight on the
// cited passage). Real PDF files are optional in the prototype.

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { StatusPill } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { knowledge } from "@/lib/adapters/knowledge";
import { useQuery } from "@/lib/adapters/hooks";
import { fmtDate } from "@/lib/format";
import { useUI } from "@/lib/store/ui";
import type { KnowledgeDoc } from "@/lib/types";
import { cn } from "@/lib/utils";

export const docTypeLabel: Record<KnowledgeDoc["type"], string> = {
  SOP: "Hospital SOP",
  NABH: "NABH standard",
  InsurerPolicy: "Insurer policy",
  Formulary: "Formulary",
  Circular: "Circular",
  PackageList: "Package list",
};

export const docSourceLabel: Record<KnowledgeDoc["source"], string> = { pdf: "PDF upload", crawl: "Web crawl", mcp: "Hospital DB via MCP" };

function Highlighted({ text, quote }: { text: string; quote?: string }) {
  if (!quote) return <>{text}</>;
  const i = text.indexOf(quote);
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark data-cited className="rounded-[3px] bg-xp-soft px-0.5 py-px text-foreground ring-1 ring-xp/40 [box-decoration-break:clone]">
        {quote}
      </mark>
      {text.slice(i + quote.length)}
    </>
  );
}

/** The pages of a document, PDF-style. Scrolls to `page` and highlights `quote` in `section`. */
export function DocPages({ doc, page, section, quote, className }: { doc: KnowledgeDoc; page?: number; section?: string; quote?: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const id = window.setTimeout(() => {
      const target = root.querySelector("[data-cited]") ?? (page ? root.querySelector(`[data-page="${page}"]`) : null);
      target?.scrollIntoView({ block: "center", behavior: "smooth" });
    }, 120);
    return () => window.clearTimeout(id);
  }, [doc.id, page, quote]);

  return (
    <div ref={ref} className={cn("flex flex-col items-center gap-5 bg-surface px-3 py-5 sm:px-6", className)}>
      {doc.pages.map((p) => (
        <article key={p.n} data-page={p.n} aria-label={`Page ${p.n}`} className="relative w-full max-w-[46rem] rounded-sm border border-border bg-card px-7 pt-9 pb-14 shadow-sm sm:px-12">
          <header className="mb-6 flex items-baseline justify-between gap-4 border-b border-border pb-2 text-[10.5px] tracking-wide text-muted-foreground uppercase">
            <span className="truncate">{doc.title}</span>
            <span className="shrink-0">{doc.version}</span>
          </header>
          {p.n === 1 && (
            <div className="mb-7">
              <h2 className="text-xl leading-snug font-semibold tracking-tight text-foreground">{doc.title}</h2>
              <p className="mt-1.5 text-xs text-muted-foreground">
                {docTypeLabel[doc.type]} · Owner: {doc.owner} · Updated {fmtDate(doc.updatedAt)}
              </p>
            </div>
          )}
          <div className="space-y-5">
            {p.sections.map((s) => {
              const cited = p.n === page && (!section || s.heading === section);
              return (
                <section key={s.heading}>
                  <h3 className="text-[13px] font-semibold text-foreground">{s.heading}</h3>
                  <p className="mt-1.5 text-[13px] leading-[1.75] whitespace-pre-line text-foreground/85">{cited ? <Highlighted text={s.text} quote={quote} /> : s.text}</p>
                </section>
              );
            })}
          </div>
          <footer className="absolute inset-x-0 bottom-4 flex items-center justify-between px-7 text-[10.5px] text-muted-foreground sm:px-12">
            <span>Synthetic document written for the demo</span>
            <span className="tabular">
              Page {p.n} of {doc.pages.length}
            </span>
          </footer>
        </article>
      ))}
    </div>
  );
}

/** Opens from any source chip, anywhere in the app. */
export function CitationViewer() {
  const citation = useUI((s) => s.citation);
  const close = useUI((s) => s.closeCitation);
  const doc = useQuery(`doc:${citation?.docId ?? "none"}`, async () => (citation ? knowledge.getDoc(citation.docId).catch(() => null) : null));

  return (
    <Dialog open={!!citation} onOpenChange={(o) => !o && close()}>
      <DialogContent className="flex h-[min(88dvh,54rem)] w-[min(96vw,54rem)] max-w-none flex-col gap-0 overflow-hidden p-0 sm:max-w-none">
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border px-5 py-3.5 pr-12">
          <div className="min-w-0">
            <DialogTitle className="truncate text-sm font-semibold">{citation?.title}</DialogTitle>
            <DialogDescription className="mt-0.5 truncate text-xs">
              {citation?.section} · page {citation?.page} · cited passage highlighted
            </DialogDescription>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {doc && <StatusPill tone="brand" icon={null}>{docTypeLabel[doc.type]}</StatusPill>}
            {citation && (
              <Button asChild variant="outline" size="sm" onClick={close}>
                <Link href={`/knowledge/${citation.docId}?page=${citation.page}&section=${encodeURIComponent(citation.section)}&quote=${encodeURIComponent(citation.quote)}`}>
                  <ExternalLink /> Open in hub
                </Link>
              </Button>
            )}
          </div>
        </div>
        <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">
          {doc ? <DocPages doc={doc} page={citation?.page} section={citation?.section} quote={citation?.quote} /> : <p className="p-10 text-center text-sm text-muted-foreground">Opening document…</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
