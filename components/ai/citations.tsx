"use client";

// Source chips (FR-03): document name, section, page. Clicking opens the viewer at that page
// with the cited passage highlighted.

import { FileText } from "lucide-react";
import { useUI } from "@/lib/store/ui";
import type { Citation } from "@/lib/types";
import { cn } from "@/lib/utils";

export function SourceChip({ citation, onOpen, className }: { citation: Citation; onOpen?: () => void; className?: string }) {
  const openCitation = useUI((s) => s.openCitation);
  return (
    <button
      type="button"
      onClick={() => {
        openCitation(citation);
        onOpen?.();
      }}
      title={`${citation.title} · ${citation.section} · page ${citation.page}`}
      className={cn(
        "group inline-flex max-w-full items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1 text-left text-[11px] leading-tight text-muted-foreground transition-colors hover:border-brand/40 hover:bg-brand-soft/50 hover:text-foreground",
        className,
      )}
    >
      <FileText aria-hidden className="size-3 shrink-0 text-brand" />
      <span className="truncate font-medium text-foreground/90">{shortTitle(citation.title)}</span>
      <span className="hidden truncate sm:inline">· {citation.section}</span>
      <span className="tabular shrink-0 rounded bg-muted px-1 py-px text-[10px] font-medium group-hover:bg-card">p. {citation.page}</span>
    </button>
  );
}

export function SourceChips({ citations, onOpen, className, label = "Sources" }: { citations: Citation[]; onOpen?: () => void; className?: string; label?: string | null }) {
  if (!citations.length) return null;
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {label && <span className="mr-0.5 text-[11px] font-medium text-muted-foreground">{label}</span>}
      {citations.map((c, i) => (
        <SourceChip key={`${c.docId}-${c.section}-${i}`} citation={c} onOpen={onOpen} />
      ))}
    </div>
  );
}

/** Plain-text source labels for things that are not hub documents (case sheet, lab result). */
export function RecordSources({ sources, className }: { sources: string[]; className?: string }) {
  if (!sources.length) return null;
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      <span className="mr-0.5 text-[11px] font-medium text-muted-foreground">From the record</span>
      {sources.map((s) => (
        <span key={s} className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/60 px-2 py-1 text-[11px] text-muted-foreground">
          {s}
        </span>
      ))}
    </div>
  );
}

function shortTitle(t: string) {
  const cut = t.split(":")[0];
  return cut.length > 34 ? `${cut.slice(0, 32)}…` : cut;
}
