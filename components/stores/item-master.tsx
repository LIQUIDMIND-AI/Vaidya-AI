"use client";

// STOCK-03: Item master clean-up. Vaidya suggests groups of entries that are the same item typed
// in different ways. The keeper merges them under one standard name and unit, or keeps them apart.

import { useState } from "react";
import { Check, GitMerge, Split, Undo2 } from "lucide-react";
import { EmptyState, Illustrative, Meter, Panel, StatusPill } from "@/components/kit";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { DuplicateGroup } from "@/data/stores";
import { useQuery } from "@/lib/adapters/hooks";
import { storesApi } from "@/lib/adapters/stores";
import { num, timeAgo } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { cn } from "@/lib/utils";

export type MergeDecisions = Record<string, { decision: "merged" | "separate"; unit: string; at: string }>;

export function ItemMaster() {
  const groups = useQuery("stores:duplicates", () => storesApi.duplicates());
  const [decisions, setDecisions] = useShared<MergeDecisions>("stores:merges", {});

  if (!groups) return <Skeleton className="h-96 w-full rounded-xl" />;

  const pending = groups.filter((g) => !decisions[g.id]);
  const cleaned = groups.filter((g) => decisions[g.id]?.decision === "merged").reduce((n, g) => n + g.entries.length - 1, 0);
  const possible = groups.reduce((n, g) => n + g.entries.length - 1, 0);

  const decide = (g: DuplicateGroup, decision: "merged" | "separate", unit: string) => {
    setDecisions((d) => ({ ...d, [g.id]: { decision, unit, at: new Date().toISOString() } }));
    const d = useDemo.getState();
    if (decision === "merged") {
      const removed = g.entries.length - 1;
      d.addAudit({ action: "approved", targetId: g.id, target: `Item master · ${g.standardName}`, sources: ["Item master", "Issue history"], note: `${g.entries.length} entries merged into one; standard unit "${unit}"` });
      useGame.getState().track("item.merged", removed);
      useGame.getState().award("careAction", "Merged duplicate items", { refId: g.id, once: true });
      toast({ kind: "info", title: `${removed} duplicate ${removed === 1 ? "entry" : "entries"} removed`, body: `Stock and history now sit under “${g.standardName}”. Old codes still work when scanned.` });
    } else {
      d.addAudit({ action: "rejected", targetId: g.id, target: `Item master · ${g.standardName}`, sources: ["Item master"], note: "Suggested merge not accepted: entries kept as separate items" });
      toast({ kind: "info", title: "Kept as separate items", body: "Vaidya will not suggest this group again." });
    }
  };

  const undo = (g: DuplicateGroup) =>
    setDecisions((d) => {
      const next = { ...d };
      delete next[g.id];
      return next;
    });

  return (
    <div className="space-y-4" data-testid="item-master">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-xl border border-border bg-card px-4 py-3">
        <div>
          <p className="text-xs font-medium text-muted-foreground">Suggested groups to review</p>
          <p className="tabular text-xl font-semibold">{pending.length}</p>
        </div>
        <div className="min-w-48 flex-1">
          <p className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
            <span>Duplicate entries removed here</span>
            <span className="tabular font-medium text-foreground">
              {cleaned} of {possible}
            </span>
          </p>
          <Meter value={cleaned} max={possible} label="Duplicate entries removed" />
        </div>
        <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">One item, one name, one unit: indents, forecasts and purchase orders all read the same stock figure. Nothing is merged until you say so.</p>
      </div>

      {groups.length === 0 && <EmptyState title="No duplicates suggested" body="The item master is clean." />}

      <div className="grid gap-4 xl:grid-cols-2">
        {groups.map((g) => (
          <GroupCard key={g.id} g={g} decision={decisions[g.id]} onDecide={decide} onUndo={() => undo(g)} />
        ))}
      </div>
    </div>
  );
}

function GroupCard({ g, decision, onDecide, onUndo }: { g: DuplicateGroup; decision?: MergeDecisions[string]; onDecide: (g: DuplicateGroup, d: "merged" | "separate", unit: string) => void; onUndo: () => void }) {
  const units = [g.standardUnit, ...new Set(g.entries.map((e) => e.unit).filter((u) => u !== g.standardUnit))];
  const [unit, setUnit] = useState(decision?.unit ?? g.standardUnit);
  const merged = decision?.decision === "merged";
  const total = g.entries.reduce((n, e) => n + e.stock, 0);
  const mixed = new Set(g.entries.map((e) => e.unit)).size > 1;

  return (
    <Panel
      title={
        <span className="flex flex-wrap items-center gap-2">
          {g.entries.length} entries look like one item
          {decision ? (
            <StatusPill tone={merged ? "success" : "neutral"} icon={merged ? Check : Split}>
              {merged ? "Merged" : "Kept separate"}
            </StatusPill>
          ) : (
            <StatusPill tone={g.confidence >= 90 ? "brand" : "warning"}>Match {g.confidence}%</StatusPill>
          )}
        </span>
      }
      description={g.itemClass}
      action={!decision && <Illustrative />}
      flush
      data-testid="dup-group"
      data-group={g.id}
    >
      <ul className={cn("divide-y divide-border/60", merged && "opacity-60")}>
        {g.entries.map((e) => (
          <li key={e.code} className="grid grid-cols-[4.75rem_minmax(0,1fr)_auto] items-center gap-x-3 px-4 py-2 text-[13px]">
            <span className="tabular text-xs text-muted-foreground">{e.code}</span>
            <span className={cn("truncate", merged && "line-through")}>{e.name}</span>
            <span className="tabular text-right text-xs text-muted-foreground">
              <span className="font-medium text-foreground">{num(e.stock)}</span> {e.unit} · used {timeAgo(e.lastUsed)}
            </span>
          </li>
        ))}
      </ul>

      <div className="space-y-3 border-t border-border/70 bg-surface/60 px-4 py-3">
        <p className="text-xs leading-relaxed text-muted-foreground">
          <span className="font-medium text-foreground">Why Vaidya grouped these: </span>
          {g.reason}
        </p>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_11rem]">
          <div className="min-w-0">
            <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Standard name</p>
            <p className="mt-0.5 text-[13px] font-medium">{g.standardName}</p>
          </div>
          <label className="block">
            <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Standard unit</span>
            <select value={unit} disabled={!!decision} onChange={(e) => setUnit(e.target.value)} className="mt-0.5 h-8 w-full rounded-lg border border-border bg-background px-2 text-[13px] disabled:opacity-70" aria-label="Standard unit">
              {units.map((u) => (
                <option key={u}>{u}</option>
              ))}
            </select>
          </label>
        </div>
        {mixed && !decision && (
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            The entries use different units, so the stock figures ({num(total)} across all entries) are converted to the standard unit during the merge, not simply added.
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          {decision ? (
            <>
              <p className="mr-auto text-xs text-muted-foreground">{merged ? `Merged under one code with unit “${decision.unit}”. Old codes point to it.` : "You kept these as separate items."}</p>
              <Button variant="ghost" onClick={onUndo}>
                <Undo2 /> Undo
              </Button>
            </>
          ) : (
            <>
              <Button size="lg" onClick={() => onDecide(g, "merged", unit)} data-testid="merge">
                <GitMerge /> Merge {g.entries.length} into 1
              </Button>
              <Button size="lg" variant="outline" onClick={() => onDecide(g, "separate", unit)} data-testid="keep-separate">
                <Split /> Keep separate
              </Button>
            </>
          )}
        </div>
      </div>
    </Panel>
  );
}
