"use client";

// ICU-03: Deterioration flags and the weekly acceptance-rate tile.
// A flag only ever says "review suggested": it shows its reason and the values behind it,
// and must be acknowledged or dismissed with a reason. Dismissing is how staff tell us an
// alert was wrong, so thresholds can be tuned with the ICU team (book Ch 6).

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BellOff,
  Check,
  ChevronDown,
  Sparkles,
  Stethoscope,
  TriangleAlert,
} from "lucide-react";
import {
  Illustrative,
  Panel,
  RuleTag,
  Sparkline,
  StatusPill,
} from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { usePersona } from "@/components/shell/app-shell";
import { Button } from "@/components/ui/button";
import type { IcuBed, IcuFlag } from "@/lib/adapters/icu";
import { fmtTime } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { cn } from "@/lib/utils";

export interface FlagState {
  status: "acknowledged" | "dismissed";
  reason?: string;
  at: string;
  by: string;
}

export const FLAGS_KEY = "icu:flags";
export const useFlagStates = () =>
  useShared<Record<string, FlagState>>(FLAGS_KEY, {});

export function acceptance(
  seed: { accepted: number; total: number },
  states: Record<string, FlagState>,
) {
  const handled = Object.values(states);
  const accepted =
    seed.accepted + handled.filter((s) => s.status === "acknowledged").length;
  const total = seed.total + handled.length;
  return { accepted, total, rate: Math.round((accepted / total) * 100) };
}

export function AcceptanceTile({
  seed,
  states,
}: {
  seed: { accepted: number; total: number; byDay: number[] };
  states: Record<string, FlagState>;
}) {
  const { accepted, total, rate } = acceptance(seed, states);
  const low = rate < 60;
  return (
    <section
      data-testid="acceptance-tile"
      data-low={low}
      className={cn(
        "flex h-full flex-col rounded-xl border p-4 transition-colors duration-300",
        low
          ? "border-warning/50 bg-warning-soft"
          : "border-border bg-card shadow-[0_1px_2px_rgb(15_60_60/0.04)]",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-medium text-muted-foreground">
          Alert acceptance rate · this week
        </h2>
        <Illustrative />
      </div>
      <div className="mt-3 flex items-end justify-between gap-4">
        <div>
          <p
            className={cn(
              "tabular text-4xl leading-none font-semibold tracking-tight",
              low ? "text-warning" : "text-foreground",
            )}
          >
            {rate}%
          </p>
          <p className="tabular mt-2 text-xs text-muted-foreground">
            {accepted} accepted of {total} flags handled
          </p>
        </div>
        <div className="w-28">
          <Sparkline
            data={[...seed.byDay.slice(0, -1), rate]}
            tone={low ? "warning" : "brand"}
            height={36}
          />
          <p className="mt-1 text-right text-[10.5px] text-muted-foreground">
            last 7 days
          </p>
        </div>
      </div>
      {/* Bar with the 60% line the ICU team agreed. */}
      <div className="relative mt-4 pb-5">
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              "h-full rounded-full transition-[width] duration-500 ease-out",
              low ? "bg-warning" : "bg-success",
            )}
            style={{ width: `${rate}%` }}
          />
        </div>
        <span
          aria-hidden
          className="absolute top-[-3px] left-[60%] h-3.5 w-px bg-foreground/60"
        />
        <span className="tabular absolute top-3.5 left-[60%] -translate-x-1/2 text-[10.5px] font-medium text-muted-foreground">
          target 60%
        </span>
      </div>
      {low ? (
        <StatusPill tone="warning" size="md" className="mt-1 bg-card">
          Review thresholds with the ICU team
        </StatusPill>
      ) : (
        <StatusPill tone="success" size="md" className="mt-1">
          Above the 60% line: alerts are mostly useful
        </StatusPill>
      )}
      <p className="mt-auto pt-3 text-[11px] leading-relaxed text-muted-foreground">
        Accepted = reviewed at the bedside and found useful. Dismissed flags
        count against the rate, which is the point: a low rate means the
        thresholds are wrong, not the staff. No points for alert volume.
      </p>
    </section>
  );
}

function FlagCard({
  flag,
  bed,
  state,
  reasons,
  expanded,
  onToggle,
  onHandled,
}: {
  flag: IcuFlag;
  bed: IcuBed;
  state?: FlagState;
  reasons: string[];
  expanded: boolean;
  onToggle: () => void;
  onHandled: () => void;
}) {
  const [, setStates] = useFlagStates();
  const persona = usePersona();
  const [dismissing, setDismissing] = useState(false);
  const [reason, setReason] = useState<string | null>(null);

  const handle = (status: FlagState["status"], why?: string) => {
    const demo = useDemo.getState();
    const game = useGame.getState();
    const at = new Date().toISOString();
    const by = persona.name;
    setStates((prev) => ({
      ...prev,
      [flag.id]: { status, reason: why, at, by },
    }));
    demo.addAudit({
      action: status === "acknowledged" ? "acknowledged" : "rejected",
      targetId: flag.id,
      target: `Deterioration flag · ${bed.name} (${bed.bed})`,
      sources: ["Monitor feed", "ICU chart"],
      note:
        status === "acknowledged"
          ? "Reviewed at bedside"
          : `Dismissed as a wrong alert: ${why}`,
    });
    if (bed.patientId)
      demo.addTimeline(
        bed.patientId,
        status === "acknowledged"
          ? `ICU flag reviewed at the bedside (${flag.title.toLowerCase()})`
          : `ICU flag dismissed: ${why}`,
        { refId: flag.id },
      );
    game.track("icu.flagHandled");
    if (status === "acknowledged") game.track("icu.acceptance");
    game.award(
      "careAction",
      status === "acknowledged"
        ? "Reviewed a flag at the bedside"
        : "Explained a wrong alert",
      { refId: flag.id, once: true },
    );
    setDismissing(false);
    onHandled();
  };

  if (state) {
    const ok = state.status === "acknowledged";
    return (
      <motion.li
        layout
        data-testid="icu-flag"
        data-status={state.status}
        className="rounded-xl border border-border bg-surface px-4 py-3"
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <span className="tabular rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-semibold">
            {bed.bed}
          </span>
          <span className="text-[13px] font-medium">{bed.name}</span>
          <span className="text-xs text-muted-foreground">{flag.title}</span>
          <StatusPill
            tone={ok ? "success" : "neutral"}
            icon={ok ? Check : BellOff}
            className="ml-auto"
          >
            {ok ? "Acknowledged" : "Dismissed"}
          </StatusPill>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
          {ok ? "Reviewed at bedside" : state.reason} · {state.by},{" "}
          {fmtTime(state.at)}
          {!ok && (
            <span className="text-foreground/80">
              {" "}
              · Sent to the weekly threshold review, so the model improves.
            </span>
          )}
        </p>
      </motion.li>
    );
  }

  return (
    <motion.li
      layout
      data-testid="icu-flag"
      data-status="open"
      data-bed={bed.bed}
      className={cn(
        "overflow-hidden rounded-xl border bg-card",
        expanded ? "border-warning/50" : "border-border",
      )}
    >
      <div
        role="button"
        tabIndex={0}
        aria-expanded={expanded}
        onClick={onToggle}
        onKeyDown={(e) =>
          (e.key === "Enter" || e.key === " ") &&
          (e.preventDefault(), onToggle())
        }
        className={cn(
          "flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-2.5 outline-none hover:bg-surface focus-visible:bg-surface",
          expanded && "border-b border-border/70",
        )}
      >
        <span className="tabular rounded-md bg-warning-soft px-1.5 py-0.5 text-[11px] font-semibold text-warning">
          {bed.bed}
        </span>
        {bed.patientId ? (
          <PatientLink
            id={bed.patientId}
            name={bed.name}
            className="text-[13px] font-semibold"
          />
        ) : (
          <span className="text-[13px] font-semibold">{bed.name}</span>
        )}
        <span className="text-xs text-muted-foreground">
          {bed.age} {bed.sex} · {flag.title}
        </span>
        <span className="ml-auto flex items-center gap-2">
          <span className="text-[11px] text-muted-foreground">
            raised {flag.raisedMinsAgo} min ago
          </span>
          <StatusPill tone="warning" icon={TriangleAlert}>
            Review suggested
          </StatusPill>
          <ChevronDown
            aria-hidden
            className={cn(
              "size-4 text-muted-foreground transition-transform duration-200",
              expanded && "rotate-180",
            )}
          />
        </span>
        {!expanded && (
          <p className="w-full truncate text-xs text-muted-foreground">
            {flag.reason}
          </p>
        )}
      </div>
      {expanded && (
        <>
          <div className="px-4 py-3">
            <p className="text-sm leading-snug font-medium text-foreground">
              {flag.reason}
            </p>
            <dl className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
              {flag.values.map((v) => (
                <div key={v.label} className="rounded-lg bg-surface px-3 py-2">
                  <dt className="text-[10.5px] font-medium tracking-wide text-muted-foreground uppercase">
                    {v.label}
                  </dt>
                  <dd className="tabular mt-0.5 text-sm font-semibold">
                    {v.value}
                  </dd>
                  {v.change && (
                    <dd className="tabular text-[11px] text-muted-foreground">
                      {v.change}
                    </dd>
                  )}
                </div>
              ))}
            </dl>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-muted-foreground">
              <RuleTag>Rule: {flag.rule}</RuleTag>
              <span className="inline-flex items-center gap-1">
                <Sparkles aria-hidden className="size-3 text-brand" />
                {flag.pattern}
              </span>
            </div>
          </div>
          <div className="border-t border-border/70 px-4 py-3">
            <AnimatePresence initial={false} mode="wait">
              {dismissing ? (
                <motion.div
                  key="dismiss"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  <p className="text-xs font-medium">
                    Why is this alert wrong? Your reason goes to the weekly
                    threshold review.
                  </p>
                  <div
                    role="radiogroup"
                    aria-label="Reason for dismissing"
                    className="mt-2 flex flex-wrap gap-1.5"
                  >
                    {reasons.map((r) => (
                      <button
                        key={r}
                        type="button"
                        role="radio"
                        aria-checked={reason === r}
                        onClick={() => setReason(r)}
                        className={cn(
                          "rounded-lg border px-2.5 py-1.5 text-xs transition-colors",
                          reason === r
                            ? "border-brand bg-brand-soft font-medium text-brand-strong"
                            : "border-border bg-background hover:bg-muted",
                        )}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <Button
                      size="lg"
                      disabled={!reason}
                      onClick={() => reason && handle("dismissed", reason)}
                    >
                      <BellOff /> Dismiss flag
                    </Button>
                    <Button
                      size="lg"
                      variant="ghost"
                      onClick={() => setDismissing(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="actions"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="flex flex-wrap items-center gap-2"
                >
                  <Button size="lg" onClick={() => handle("acknowledged")}>
                    <Stethoscope /> Reviewed at bedside
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={() => setDismissing(true)}
                  >
                    <BellOff /> Dismiss as wrong alert
                  </Button>
                  <span className="ml-auto text-[11px] text-muted-foreground">
                    Suggests a review only. Not a diagnosis or a treatment
                    advice.
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </>
      )}
    </motion.li>
  );
}

export function FlagsPanel({
  flags,
  beds,
  states,
  reasons,
}: {
  flags: IcuFlag[];
  beds: IcuBed[];
  states: Record<string, FlagState>;
  reasons: string[];
}) {
  const open = flags.filter((f) => !states[f.id]).length;
  const [picked, setPicked] = useState<string | null | undefined>(undefined);
  const expandedId =
    picked === undefined ? flags.find((f) => !states[f.id])?.id : picked;
  const ordered = [...flags].sort(
    (a, b) => Number(!!states[a.id]) - Number(!!states[b.id]),
  );
  return (
    <Panel
      title="Deterioration flags"
      description="Fixed rules plus a trend model tuned with the ICU team. Every flag shows why it was raised, and each one is acknowledged or dismissed with a reason."
      action={
        <StatusPill tone={open ? "warning" : "success"} size="md">
          {open ? `${open} to review` : "All handled"}
        </StatusPill>
      }
      data-testid="icu-flags"
    >
      <ul className="space-y-3">
        {ordered.map((f) => {
          const bed = beds.find((b) => b.bed === f.bed);
          return bed ? (
            <FlagCard
              key={f.id}
              flag={f}
              bed={bed}
              state={states[f.id]}
              reasons={reasons}
              expanded={expandedId === f.id}
              onToggle={() => setPicked(expandedId === f.id ? null : f.id)}
              onHandled={() => setPicked(undefined)}
            />
          ) : null;
        })}
      </ul>
    </Panel>
  );
}
