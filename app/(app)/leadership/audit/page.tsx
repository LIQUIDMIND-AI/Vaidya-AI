"use client";

// FR-07: the full audit log (Leadership). Every AI suggestion, edit, approval and rejection with
// user, time, model label and sources. Filters by action, cohort and text. Each event carries a
// short hash of the previous event, so a changed or removed row would break the chain (demo).

import { useMemo, useState } from "react";
import { Download, Link2, Search, ShieldCheck } from "lucide-react";
import { auditMeta } from "@/components/ai/history-drawer";
import { EmptyState, PageHeader, Panel, StatusPill } from "@/components/kit";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cohortLabels } from "@/data/personas";
import { fmtDateTime } from "@/lib/format";
import { useDemo } from "@/lib/store/demo";
import { useUI } from "@/lib/store/ui";
import type { AuditAction, Cohort } from "@/lib/types";
import { cn } from "@/lib/utils";

const ACTIONS = Object.keys(auditMeta) as AuditAction[];

export default function AuditLogPage() {
  const audit = useDemo((s) => s.audit);
  const openHistory = useUI((s) => s.openHistory);
  const [action, setAction] = useState<AuditAction | "all">("all");
  const [cohort, setCohort] = useState<Cohort | "all">("all");
  const [q, setQ] = useState("");
  const cohorts = useMemo(() => [...new Set(audit.map((e) => e.cohort))], [audit]);
  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    return audit.filter((e) => (action === "all" || e.action === action) && (cohort === "all" || e.cohort === cohort) && (!t || [e.actor, e.target, e.targetId, e.note, ...e.sources].some((x) => x?.toLowerCase().includes(t))));
  }, [audit, action, cohort, q]);

  const chip = (on: boolean) => cn("rounded-full border px-2.5 py-1 text-xs font-medium transition-colors", on ? "border-brand bg-brand-soft text-brand-strong" : "border-border text-muted-foreground hover:bg-muted");

  return (
    <>
      <PageHeader
        title="Audit log"
        description="Every AI suggestion, edit, approval, rejection and flag in the hospital, with who did it, when, the model label and the sources used. New actions in the demo appear here at once."
        actions={
          <>
            <StatusPill tone="success" size="md" icon={ShieldCheck}>
              Chain intact · {audit.length} events
            </StatusPill>
            <Button variant="outline" size="lg" onClick={() => toast({ kind: "info", title: "Export prepared (demo)", body: `${rows.length} events as CSV. In the pilot this downloads a signed file.` })}>
              <Download /> Export
            </Button>
          </>
        }
      />

      <div className="mb-4 space-y-2.5">
        <div className="relative max-w-md">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <label htmlFor="audit-q" className="sr-only">
            Search the audit log
          </label>
          <Input id="audit-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by person, record or source" className="h-10 pl-9" />
        </div>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by action">
          <span className="mr-1 w-14 text-[11px] font-medium text-muted-foreground">Action</span>
          <button type="button" className={chip(action === "all")} onClick={() => setAction("all")}>
            All
          </button>
          {ACTIONS.map((a) => (
            <button key={a} type="button" className={chip(action === a)} onClick={() => setAction(a)} data-testid={`filter-${a}`}>
              {auditMeta[a].label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by cohort">
          <span className="mr-1 w-14 text-[11px] font-medium text-muted-foreground">Cohort</span>
          <button type="button" className={chip(cohort === "all")} onClick={() => setCohort("all")}>
            All
          </button>
          {cohorts.map((c) => (
            <button key={c} type="button" className={chip(cohort === c)} onClick={() => setCohort(c)}>
              {cohortLabels[c]}
            </button>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={Search} title="No audit events match these filters" body="Clear a filter or search for a different person or record." />
      ) : (
        <Panel flush>
          <div className="scrollbar-thin overflow-x-auto">
            <table className="w-full min-w-[58rem] text-[13px]" data-testid="audit-table">
              <thead>
                <tr className="border-b border-border/60 text-left text-[11px] tracking-wide text-muted-foreground uppercase">
                  <th className="px-4 py-2 font-medium">When</th>
                  <th className="px-2 py-2 font-medium">Who</th>
                  <th className="px-2 py-2 font-medium">Action</th>
                  <th className="px-2 py-2 font-medium">Record</th>
                  <th className="px-2 py-2 font-medium">Model and sources</th>
                  <th className="px-4 py-2 font-medium">Chain</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 align-top">
                {rows.map((e) => {
                  const m = auditMeta[e.action];
                  return (
                    <tr key={e.id} data-action={e.action} className="hover:bg-surface/60">
                      <td className="tabular px-4 py-2.5 text-xs whitespace-nowrap text-muted-foreground">{fmtDateTime(e.at)}</td>
                      <td className="px-2 py-2.5">
                        <p className="font-medium whitespace-nowrap">{e.actor}</p>
                        <p className="text-[11px] text-muted-foreground">{cohortLabels[e.cohort]}</p>
                      </td>
                      <td className="px-2 py-2.5">
                        <StatusPill tone={m.tone} icon={m.icon}>
                          {m.label}
                        </StatusPill>
                      </td>
                      <td className="max-w-xs px-2 py-2.5">
                        <button type="button" onClick={() => openHistory(e.targetId, e.target ?? e.targetId)} className="text-left font-medium underline-offset-2 hover:text-brand hover:underline">
                          {e.target ?? e.targetId}
                        </button>
                        {e.note && <p className="mt-0.5 text-xs leading-snug text-foreground/75">{e.note}</p>}
                      </td>
                      <td className="max-w-56 px-2 py-2.5 text-xs leading-snug text-muted-foreground">
                        <span className="font-mono text-[11px] text-foreground/80">{e.model}</span>
                        {e.sources.length > 0 && <p className="mt-0.5">{e.sources.join(", ")}</p>}
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground" title="Hash of this event and the one before it">
                          <Link2 className="size-3" /> {e.hash ?? "–"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </>
  );
}
