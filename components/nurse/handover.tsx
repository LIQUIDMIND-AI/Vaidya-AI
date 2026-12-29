"use client";

// NUR-03: SBAR handover. One AI draft per patient (Situation, Background, Assessment,
// Recommendation) built from the shift's entries. The outgoing nurse approves it, then the
// incoming nurse acknowledges it; each acknowledgement moves the handover mission.

import { useEffect, useState } from "react";
import { Check, CheckCheck, ChevronRight, ClipboardCheck, FileClock, UserRoundCheck } from "lucide-react";
import { AIDraftCard } from "@/components/ai/ai-draft-card";
import { Avatar, Meter, PageHeader, Panel, StatusPill } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { useQuery } from "@/lib/adapters/hooks";
import { nurseApi } from "@/lib/adapters/nurse";
import { fmtTime } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { cn } from "@/lib/utils";
import { EwsBadge, HANDOVER_ACK_KEY, HANDOVER_DAY_KEY } from "./shared";

export function Handover() {
  const items = useQuery("nurse:handovers", () => nurseApi.handovers());
  const shift = useQuery("nurse:shift", () => nurseApi.shift());
  const drafts = useDemo((s) => s.drafts);
  const [acks, setAcks] = useShared<Record<string, string>>(HANDOVER_ACK_KEY, {});
  const [, setDayDone] = useShared<boolean>(HANDOVER_DAY_KEY, false);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    if (items && !selected) setSelected((items.find((i) => !acks[i.draft.id]) ?? items[0])?.draft.id ?? null);
  }, [items, selected, acks]);

  const total = items?.length ?? 6;
  const acked = items?.filter((i) => acks[i.draft.id]).length ?? 0;
  const incoming = shift?.incomingNurse ?? "the incoming nurse";
  const current = items?.find((i) => i.draft.id === selected);
  const isApproved = (id: string) => drafts[id]?.status === "approved" || drafts[id]?.status === "edited";

  const acknowledge = (draftId: string) => {
    const item = items?.find((i) => i.draft.id === draftId);
    if (!item || acks[draftId]) return;
    const at = new Date().toISOString();
    const next = { ...acks, [draftId]: at };
    setAcks(next);
    const demo = useDemo.getState();
    demo.addAudit({ action: "acknowledged", targetId: draftId, target: `SBAR handover · ${item.patient.name}`, actor: incoming, cohort: "nurse", sources: ["Shift entries", "Medication chart", "Vitals"], note: "Incoming nurse acknowledged the handover" });
    demo.addTimeline(item.patient.id, `Shift handover (SBAR) acknowledged by ${incoming}`, { actor: incoming, cohort: "nurse", refId: draftId });
    useGame.getState().track("handover.ack");
    // All handovers acknowledged: counts one day towards Handover Hero (once per demo day).
    if (items && items.every((i) => next[i.draft.id]) && !useDemo.getState().kv[HANDOVER_DAY_KEY]) {
      setDayDone(true);
      useGame.getState().track("handover.day");
    }
    const following = items?.find((i) => !next[i.draft.id]);
    if (following) window.setTimeout(() => setSelected(following.draft.id), 700);
  };

  return (
    <div>
      <PageHeader
        title="SBAR handover"
        description="At shift end, Vaidya drafts one handover per patient from this shift's entries. You check and approve it; the incoming nurse acknowledges it."
        eyebrow={shift ? <span>{`${shift.name} → ${shift.nextShift} · handover at ${fmtTime(shift.to)} · ${shift.ward}`}</span> : undefined}
      />

      {/* Progress */}
      <section className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl border border-border bg-card px-4 py-3.5" data-testid="handover-progress">
        <span className={cn("grid size-10 shrink-0 place-items-center rounded-lg", acked === total ? "bg-success-soft text-success" : "bg-brand-soft text-brand")}>
          <ClipboardCheck aria-hidden className="size-5" />
        </span>
        <div className="min-w-48 flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm font-semibold">
              <span className="tabular">
                {acked} of {total}
              </span>{" "}
              acknowledged
            </p>
            <p className="text-xs text-muted-foreground">{acked === total ? "Handover complete for today" : `Incoming: ${incoming}`}</p>
          </div>
          <Meter value={acked} max={total} tone={acked === total ? "success" : "brand"} className="mt-2 h-2" label="Handovers acknowledged" />
        </div>
        <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">The prototype shows the 6 patients with the most to hand over. The other 6 beds follow the same steps.</p>
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
        {/* Patient list */}
        <Panel title="Patients" description="Abnormal and overdue items first" flush>
          <ul className="grid grid-cols-2 gap-px bg-border/70 sm:grid-cols-3 lg:grid-cols-1" data-testid="handover-list">
            {(items ?? []).map((i) => {
              const active = i.draft.id === selected;
              const ack = acks[i.draft.id];
              const approved = isApproved(i.draft.id);
              return (
                <li key={i.draft.id} className="bg-card">
                  <button
                    type="button"
                    onClick={() => setSelected(i.draft.id)}
                    aria-current={active}
                    data-testid="handover-item"
                    data-patient={i.patient.id}
                    className={cn("flex min-h-16 w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors outline-none focus-visible:bg-surface", active ? "bg-brand-soft/60" : "hover:bg-surface")}
                  >
                    <span className={cn("tabular grid size-10 shrink-0 place-items-center rounded-lg text-sm font-semibold", active ? "bg-brand text-primary-foreground" : "bg-muted text-foreground")}>{i.patient.bed}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold">{i.patient.name}</span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-1">
                        {ack ? (
                          <StatusPill tone="success" icon={CheckCheck}>
                            Acknowledged
                          </StatusPill>
                        ) : approved ? (
                          <StatusPill tone="info" icon={Check}>
                            Approved
                          </StatusPill>
                        ) : (
                          <StatusPill tone="neutral" icon={FileClock}>
                            Draft
                          </StatusPill>
                        )}
                        {i.draft.flags.length > 0 && !ack && (
                          <StatusPill tone="warning">
                            {i.draft.flags.length} to check
                          </StatusPill>
                        )}
                      </span>
                    </span>
                    <ChevronRight aria-hidden className="hidden size-4 shrink-0 text-muted-foreground lg:block" />
                  </button>
                </li>
              );
            })}
            {!items && Array.from({ length: 6 }).map((_, i) => <li key={i} className="h-16 animate-pulse bg-muted/50" />)}
          </ul>
        </Panel>

        {/* Selected draft */}
        <div className="min-w-0 space-y-4">
          {current ? (
            <>
              <AIDraftCard
                key={current.draft.id}
                draft={current.draft}
                title={`SBAR handover: bed ${current.patient.bed}`}
                subtitle={
                  <span className="flex flex-wrap items-center gap-2">
                    {current.patient.name} · {current.patient.age} {current.patient.sex} <EwsBadge ews={current.ews} />
                  </span>
                }
                recordSources={["Shift entries", "Medication chart", "Vitals"]}
                timelineText="SBAR handover approved by the outgoing nurse"
                approveLabel="Approve handover"
              />

              <section
                data-testid="handover-ack"
                data-state={acks[current.draft.id] ? "acknowledged" : isApproved(current.draft.id) ? "ready" : "waiting"}
                className={cn("flex flex-wrap items-center gap-4 rounded-xl border bg-card px-4 py-3.5", acks[current.draft.id] ? "border-success/30 bg-success-soft/40" : isApproved(current.draft.id) ? "border-brand/40" : "border-border")}
              >
                <Avatar name={incoming} size="lg" />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Incoming nurse acknowledges</p>
                  <p className="text-sm font-semibold">{incoming}</p>
                  <p className="text-xs text-muted-foreground">
                    {acks[current.draft.id]
                      ? `Acknowledged at ${fmtTime(acks[current.draft.id])}. Logged in the audit trail.`
                      : isApproved(current.draft.id)
                        ? `${shift?.nextShift ?? "Next shift"} · reads the handover at the bedside, then acknowledges.`
                        : "Approve the handover first. Then hand the tablet to the incoming nurse."}
                  </p>
                </div>
                {acks[current.draft.id] ? (
                  <StatusPill tone="success" size="md" icon={CheckCheck}>
                    Acknowledged
                  </StatusPill>
                ) : (
                  <Button className="h-11 px-5" disabled={!isApproved(current.draft.id)} onClick={() => acknowledge(current.draft.id)} data-testid="handover-ack-btn">
                    <UserRoundCheck /> Acknowledge handover
                  </Button>
                )}
              </section>
            </>
          ) : (
            <div className="h-80 animate-pulse rounded-xl bg-muted/60" />
          )}
        </div>
      </div>
    </div>
  );
}
