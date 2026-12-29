"use client";

// Specialty report drafts (SPEC-02 to SPEC-07). Every report goes through the shared AI draft
// card; signing counts towards the "sign all specialty reports" mission.

import { AIDraftCard } from "@/components/ai/ai-draft-card";
import { isShared } from "@/lib/adapters/doctor";
import { useDemo } from "@/lib/store/demo";
import type { DraftKind } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ReportDraft({
  draftId,
  title,
  subtitle,
  patientId,
  timelineText,
  recordSources,
  kind = "report",
  approveLabel = "Sign report",
  children,
  className,
}: {
  draftId: string;
  title: string;
  subtitle?: React.ReactNode;
  /** Shared patient this report belongs to: signing adds a timeline event. */
  patientId?: string;
  timelineText?: string;
  recordSources: string[];
  kind?: DraftKind;
  approveLabel?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <AIDraftCard
      key={draftId}
      request={{ kind, draftId }}
      title={title}
      subtitle={subtitle}
      recordSources={recordSources}
      approveLabel={approveLabel}
      trackEvents={kind === "report" ? ["report.signed"] : undefined}
      onApproved={() => {
        if (patientId && isShared(patientId) && timelineText) useDemo.getState().addTimeline(patientId, timelineText, { refId: draftId });
      }}
      className={className}
    >
      {children}
    </AIDraftCard>
  );
}

/** Pick one of several pending reports. */
export function ReportTabs<T extends { draftId: string; name: string }>({ items, value, onChange, meta }: { items: T[]; value: string; onChange: (id: string) => void; meta: (item: T) => React.ReactNode }) {
  const drafts = useDemo((s) => s.drafts);
  return (
    <div className="mb-3 grid gap-2 sm:grid-cols-2">
      {items.map((it) => {
        const st = drafts[it.draftId]?.status;
        const signed = st === "approved" || st === "edited";
        const active = it.draftId === value;
        return (
          <button
            key={it.draftId}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(it.draftId)}
            className={cn("rounded-xl border px-3.5 py-2.5 text-left transition-colors", active ? "border-brand/40 bg-brand-soft/40" : "border-border/80 bg-background hover:bg-surface")}
          >
            <p className="flex items-center justify-between gap-2 text-[13px] font-medium">
              {it.name}
              <span className={cn("text-[11px] font-medium", signed ? "text-success" : "text-warning")}>{signed ? "Signed" : "Draft ready"}</span>
            </p>
            <p className="mt-0.5 text-[11.5px] text-muted-foreground">{meta(it)}</p>
          </button>
        );
      })}
    </div>
  );
}
