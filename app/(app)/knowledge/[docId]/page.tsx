"use client";

// FR-04 detail view: the document (PDF-style pages) and its sections. Opens at a cited
// page with the passage highlighted when reached from a source chip (FR-03).

import { Suspense, use } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { DocPages, docSourceLabel, docTypeLabel } from "@/components/ai/doc-viewer";
import { EmptyState, Field, Panel, StatusPill } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { cohortLabels } from "@/data/personas";
import { useQuery } from "@/lib/adapters/hooks";
import { knowledge } from "@/lib/adapters/knowledge";
import { fmtDate } from "@/lib/format";

function Viewer({ docId }: { docId: string }) {
  const sp = useSearchParams();
  const page = Number(sp.get("page")) || undefined;
  const section = sp.get("section") ?? undefined;
  const quote = sp.get("quote") ?? undefined;
  const doc = useQuery(`doc:${docId}`, () => knowledge.getDoc(docId).catch(() => null));

  if (doc === undefined) return <p className="py-16 text-center text-sm text-muted-foreground">Opening document…</p>;
  if (doc === null)
    return (
      <EmptyState title="Document not found" body="It may have been removed by Reset demo.">
        <Button asChild variant="outline">
          <Link href="/knowledge">Back to the hub</Link>
        </Button>
      </EmptyState>
    );

  return (
    <>
      <Link href="/knowledge" className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" /> Knowledge hub
      </Link>
      <div className="grid items-start gap-5 xl:grid-cols-[19rem_1fr]">
        <div className="space-y-4 xl:sticky xl:top-0">
          <Panel>
            <StatusPill tone="brand" icon={null}>
              {docTypeLabel[doc.type]}
            </StatusPill>
            <h1 className="mt-2.5 text-lg leading-snug font-semibold tracking-tight">{doc.title}</h1>
            <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3">
              <Field label="Source">{docSourceLabel[doc.source]}</Field>
              <Field label="Version">{doc.version}</Field>
              <Field label="Owner">{doc.owner}</Field>
              <Field label="Updated">{fmtDate(doc.updatedAt)}</Field>
              <Field label="Used by" className="col-span-2">
                <span className="flex flex-wrap gap-1">
                  {doc.usedBy.map((c) => (
                    <span key={c} className="rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
                      {cohortLabels[c]}
                    </span>
                  ))}
                </span>
              </Field>
            </dl>
          </Panel>
          <Panel title="Sections" flush className="hidden xl:block">
            <ol className="scrollbar-thin max-h-[26rem] overflow-y-auto py-1.5">
              {doc.pages.flatMap((p) =>
                p.sections.map((s) => (
                  <li key={`${p.n}-${s.heading}`}>
                    <Link href={`/knowledge/${doc.id}?page=${p.n}&section=${encodeURIComponent(s.heading)}`} replace className={`flex items-baseline justify-between gap-3 px-4 py-1.5 text-[13px] hover:bg-muted ${section === s.heading ? "bg-brand-soft/60 font-medium text-brand-strong" : "text-foreground/85"}`}>
                      <span className="truncate">{s.heading}</span>
                      <span className="tabular shrink-0 text-[11px] text-muted-foreground">p. {p.n}</span>
                    </Link>
                  </li>
                )),
              )}
            </ol>
          </Panel>
        </div>
        <div className="overflow-hidden rounded-xl border border-border">
          <DocPages doc={doc} page={page} section={section} quote={quote} />
        </div>
      </div>
    </>
  );
}

export default function DocPage({ params }: { params: Promise<{ docId: string }> }) {
  const { docId } = use(params);
  return (
    <Suspense fallback={null}>
      <Viewer docId={docId} />
    </Suspense>
  );
}
