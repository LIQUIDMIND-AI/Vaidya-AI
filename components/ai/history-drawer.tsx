"use client";

// FR-07: every record has a History drawer: time, person, action, model label and sources used.

import { Check, Eye, Flag, PenLine, Send, ShieldAlert, Sparkles, X, type LucideIcon } from "lucide-react";
import { StatusPill, type Tone } from "@/components/kit";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { fmtDateTime } from "@/lib/format";
import { useDemo } from "@/lib/store/demo";
import { useUI } from "@/lib/store/ui";
import type { AuditAction, AuditEvent } from "@/lib/types";

export const auditMeta: Record<AuditAction, { label: string; tone: Tone; icon: LucideIcon }> = {
  suggested: { label: "Suggested", tone: "brand", icon: Sparkles },
  edited: { label: "Edited", tone: "info", icon: PenLine },
  approved: { label: "Approved", tone: "success", icon: Check },
  rejected: { label: "Rejected", tone: "danger", icon: X },
  flagged: { label: "Flagged", tone: "warning", icon: Flag },
  acknowledged: { label: "Acknowledged", tone: "success", icon: Eye },
  overridden: { label: "Overridden", tone: "warning", icon: ShieldAlert },
  sent: { label: "Sent", tone: "info", icon: Send },
};

export function AuditRow({ e }: { e: AuditEvent }) {
  const m = auditMeta[e.action];
  return (
    <li className="relative pb-5 pl-7 last:pb-0">
      <span className="absolute top-1.5 left-[5px] h-full w-px bg-border last:hidden" />
      <span className="absolute top-1 left-0 grid size-[11px] place-items-center rounded-full bg-card ring-2 ring-border">
        <span className="size-1.5 rounded-full bg-brand" />
      </span>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <StatusPill tone={m.tone} icon={m.icon}>
          {m.label}
        </StatusPill>
        <span className="text-[13px] font-medium">{e.actor}</span>
        <span className="text-xs text-muted-foreground">{fmtDateTime(e.at)}</span>
      </div>
      {e.note && <p className="mt-1 text-xs leading-relaxed text-foreground/80">{e.note}</p>}
      <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
        Model <span className="font-mono">{e.model}</span>
        {e.sources.length > 0 && <> · Sources: {e.sources.join(", ")}</>}
        {e.hash && (
          <>
            {" "}
            · <span className="font-mono">#{e.hash}</span>
          </>
        )}
      </p>
    </li>
  );
}

export function HistoryDrawer() {
  const target = useUI((s) => s.history);
  const close = useUI((s) => s.closeHistory);
  const audit = useDemo((s) => s.audit);
  const rows = target ? audit.filter((a) => a.targetId === target.targetId) : [];
  return (
    <Sheet open={!!target} onOpenChange={(o) => !o && close()}>
      <SheetContent className="w-full gap-0 sm:max-w-md">
        <SheetHeader className="border-b border-border">
          <SheetTitle>History</SheetTitle>
          <SheetDescription>{target?.title} · every AI suggestion, edit and approval, hash-chained</SheetDescription>
        </SheetHeader>
        <div className="scrollbar-thin flex-1 overflow-y-auto p-5">
          {rows.length === 0 ? (
            <p className="text-sm text-muted-foreground">No events yet for this record.</p>
          ) : (
            <ol>
              {rows.map((e) => (
                <AuditRow key={e.id} e={e} />
              ))}
            </ol>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
