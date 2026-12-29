"use client";

// DX-04: Scan prep and safety. For every MRI or contrast CT booking the safety checklist is
// pre-filled from the record (implants from operation notes, kidney function, allergies).
// A missing or unsafe item blocks the slot and says why. These are fixed rules, not AI.

import { useState } from "react";
import { Ban, Check, CircleAlert, CircleHelp, FlaskConical, Lock, MessageSquareText, PhoneCall, ScanLine } from "lucide-react";
import { SourceChips } from "@/components/ai/citations";
import { Field, Illustrative, Panel, RuleTag, StatusPill } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import type { PrepItem, ScanBooking } from "@/lib/adapters/diagnostics";
import { cite } from "@/lib/adapters/knowledge";
import { fmtDate, fmtTime } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { cn } from "@/lib/utils";

interface PrepState {
  /** The blocking gap has been routed to the right person. */
  actioned?: string;
  /** "check" items the radiographer has ticked at the scanner. */
  checked?: string[];
}

export const usePrepState = () => useShared<Record<string, PrepState>>("dx:prep", {});

const itemMeta: Record<PrepItem["status"], { icon: typeof Check; cls: string; word: string }> = {
  ok: { icon: Check, cls: "bg-success-soft text-success", word: "OK" },
  check: { icon: CircleHelp, cls: "bg-warning-soft text-warning", word: "Confirm at scanner" },
  block: { icon: Ban, cls: "bg-danger-soft text-danger", word: "Blocks the slot" },
};

function slotStatus(b: ScanBooking, st?: PrepState): { tone: "success" | "warning" | "danger"; label: string } {
  if (b.block) return st?.actioned ? { tone: "warning", label: "Slot held" } : { tone: "danger", label: "Slot blocked" };
  const toCheck = b.items.filter((i) => i.status === "check" && !st?.checked?.includes(i.label)).length;
  return toCheck ? { tone: "warning", label: "Confirm at scanner" } : { tone: "success", label: "Ready to scan" };
}

export function ScanPrep({ bookings }: { bookings: ScanBooking[] }) {
  const [states, setStates] = usePrepState();
  const [selectedId, setSelectedId] = useState(bookings.find((b) => b.block)?.id ?? bookings[0].id);
  const b = bookings.find((x) => x.id === selectedId) ?? bookings[0];
  const st = states[b.id];
  const status = slotStatus(b, st);
  const blocked = bookings.filter((x) => x.block && !states[x.id]?.actioned).length;

  const act = () => {
    if (!b.block) return;
    const demo = useDemo.getState();
    setStates((p) => ({ ...p, [b.id]: { ...p[b.id], actioned: new Date().toISOString() } }));
    if (b.block.kind === "creatinine") demo.addTask({ toCohort: "diagnostics", text: `Urgent creatinine for ${b.name} before contrast CT at ${fmtTime(b.slot)}`, patientId: b.patientId });
    else demo.addTask({ toCohort: "doctor", text: `${b.name} has an iodinated contrast allergy on record: radiologist to decide on the ${b.study.toLowerCase()}`, patientId: b.patientId });
    demo.addTimeline(b.patientId, b.block.kind === "creatinine" ? `Contrast CT slot held: creatinine requested from the lab` : `Contrast CT slot held: radiologist informed of contrast allergy`, { refId: b.id });
    useGame.getState().award("careAction", "Closed a scan safety gap", { refId: b.id, once: true });
  };

  const toggle = (label: string) =>
    setStates((p) => {
      const cur = p[b.id]?.checked ?? [];
      return { ...p, [b.id]: { ...p[b.id], checked: cur.includes(label) ? cur.filter((l) => l !== label) : [...cur, label] } };
    });

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,25rem)_minmax(0,1fr)]">
      <Panel
        title="Today's MRI and contrast CT bookings"
        description="Safety checks run the moment a slot is booked, not at the scanner door."
        action={<StatusPill tone={blocked ? "danger" : "success"}>{blocked ? `${blocked} blocked` : "No open blocks"}</StatusPill>}
        flush
        data-testid="scan-list"
      >
        <ul className="divide-y divide-border/70">
          {bookings.map((x) => {
            const s = slotStatus(x, states[x.id]);
            return (
              <li key={x.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(x.id)}
                  aria-current={x.id === b.id}
                  data-testid="scan-row"
                  data-blocked={!!x.block}
                  className={cn("flex w-full items-center gap-3 px-4 py-3 text-left transition-colors outline-none hover:bg-surface focus-visible:bg-surface", x.id === b.id && "bg-brand-soft/60 hover:bg-brand-soft/60")}
                >
                  <span className="tabular w-16 shrink-0 text-[13px] font-semibold">{fmtTime(x.slot)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold">{x.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">{x.study}</span>
                    <span className="block text-[11px] text-muted-foreground">
                      {x.scanner} · {x.from}
                    </span>
                  </span>
                  <StatusPill tone={s.tone} icon={s.tone === "danger" ? Lock : undefined}>
                    {s.label}
                  </StatusPill>
                </button>
              </li>
            );
          })}
        </ul>
      </Panel>

      <Panel
        data-testid="scan-detail"
        title={
          <span className="flex flex-wrap items-center gap-2">
            <PatientLink id={b.patientId} name={b.name} className="text-sm font-semibold" />
            <span className="text-xs font-normal text-muted-foreground">
              {b.age} {b.sex} · {b.from}
            </span>
          </span>
        }
        description={`${b.study} · ${b.scanner} · slot ${fmtTime(b.slot)}`}
        action={
          <StatusPill tone={status.tone} size="md" icon={status.tone === "danger" ? Lock : undefined}>
            {status.label}
          </StatusPill>
        }
      >
        {b.block && (
          <div className={cn("mb-4 rounded-xl border px-4 py-3.5", st?.actioned ? "border-warning/40 bg-warning-soft" : "border-danger/40 bg-danger-soft")} data-testid="scan-block">
            <p className={cn("flex items-center gap-1.5 text-[11px] font-semibold tracking-wide uppercase", st?.actioned ? "text-warning" : "text-danger")}>
              <Lock aria-hidden className="size-3.5" /> {st?.actioned ? "Slot held, not released" : "Slot blocked"}
            </p>
            <p className="mt-1 text-sm leading-snug font-medium">{b.block.reason}</p>
            {st?.actioned ? (
              <p className="mt-1.5 text-xs leading-relaxed text-foreground/80">
                {b.block.done} <span className="text-muted-foreground">Routed at {fmtTime(st.actioned)}.</span>
              </p>
            ) : (
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <Button size="lg" onClick={act} data-testid="scan-action">
                  {b.block.kind === "creatinine" ? <FlaskConical /> : <PhoneCall />} {b.block.action}
                </Button>
                <span className="text-xs text-muted-foreground">The scan cannot start from this screen until this is closed.</span>
              </div>
            )}
          </div>
        )}

        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">{b.modality === "MRI" ? "MRI safety checklist" : "Contrast safety checklist"}</h3>
          <RuleTag>Pre-filled from the record · fixed rules, not AI</RuleTag>
        </div>
        <ul className="divide-y divide-border/70 rounded-xl border border-border">
          {b.items.map((it) => {
            const ticked = st?.checked?.includes(it.label);
            const m = itemMeta[it.status === "check" && ticked ? "ok" : it.status];
            return (
              <li key={it.label} className="flex items-start gap-3 px-3.5 py-3">
                <span className={cn("mt-0.5 grid size-6 shrink-0 place-items-center rounded-full", m.cls)}>
                  <m.icon aria-hidden className="size-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{it.label}</p>
                  <p className="mt-0.5 text-[13px] leading-snug font-medium">{it.value}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">From: {it.source}</p>
                </div>
                {it.status === "check" ? (
                  <Button variant={ticked ? "ghost" : "outline"} size="sm" onClick={() => toggle(it.label)}>
                    {ticked ? (
                      <>
                        <Check /> Confirmed
                      </>
                    ) : (
                      "Confirm"
                    )}
                  </Button>
                ) : (
                  <span className={cn("shrink-0 text-[11px] font-medium", it.status === "block" ? "text-danger" : "text-success")}>{m.word}</span>
                )}
              </li>
            );
          })}
        </ul>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {b.modality === "Contrast CT" && (
            <div className="rounded-xl border border-border p-3.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">Kidney function</h3>
                <Illustrative />
              </div>
              {b.kidney ? (
                <dl className="mt-2 grid grid-cols-3 gap-3">
                  <Field label="Creatinine">
                    <span className="tabular font-medium">{b.kidney.creatinine}</span>
                  </Field>
                  <Field label="eGFR">
                    <span className="tabular font-medium">{b.kidney.egfr}</span>
                  </Field>
                  <Field label="Dated">{fmtDate(b.kidney.date)}</Field>
                </dl>
              ) : (
                <p className="mt-2 flex items-start gap-2 text-[13px] leading-snug text-danger">
                  <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" /> No creatinine result in the last 30 days.
                </p>
              )}
              <SourceChips citations={[cite("formulary", "6.")]} label="Rule from" className="mt-3" />
            </div>
          )}
          <div className={cn("rounded-xl border border-border p-3.5", b.modality === "MRI" && "sm:col-span-2")}>
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-sm font-semibold">
                <MessageSquareText aria-hidden className="size-4 text-brand" /> Preparation message
              </h3>
              <StatusPill tone={b.prepMessage.status === "read" ? "success" : b.prepMessage.status === "sent" ? "info" : "neutral"}>{b.prepMessage.status === "read" ? "Sent · read" : b.prepMessage.status === "sent" ? "Sent · not read yet" : "Not sent"}</StatusPill>
            </div>
            <p className="mt-2 text-[13px] leading-snug">{b.prepMessage.text}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">Language: {b.prepMessage.lang}</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border/70 pt-4">
          <Button size="lg" disabled={status.tone !== "success"} onClick={() => {
            useDemo.getState().addTimeline(b.patientId, `${b.study}: safety checklist complete, patient on the table`, { refId: b.id });
            toast({ kind: "info", title: "Scan started", body: `${b.name}: safety checklist saved with the study.` });
          }}>
            <ScanLine /> Start scan
          </Button>
          <span className="text-xs text-muted-foreground">{status.tone === "success" ? "All safety items are complete." : status.tone === "danger" || b.block ? "Disabled while the slot is blocked or held." : "Confirm the highlighted item at the scanner first."}</span>
        </div>
      </Panel>
    </div>
  );
}
