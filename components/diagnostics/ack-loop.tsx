"use client";

// DX-02 / DX-05: the acknowledgement chain. Once started it escalates by itself to the next
// person every few seconds of demo time, until someone acknowledges. The whole chain is on the
// record: who was called, when, and who answered.

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, PhoneCall, PhoneForwarded, PhoneMissed, RotateCcw, UserRound } from "lucide-react";
import { StatusPill } from "@/components/kit";
import { Button } from "@/components/ui/button";
import type { ChainStep } from "@/lib/adapters/diagnostics";
import { fmtTime } from "@/lib/format";
import { useShared } from "@/lib/store/demo";
import { cn } from "@/lib/utils";

export interface LoopState {
  startedAt?: number;
  ackAt?: number;
  ackStep?: number;
  minutes?: number;
}

/** 10 seconds on the demo clock stand for 5 minutes on the ward. */
export const STEP_SECONDS = 10;
const MIN_PER_STEP = 5;

export const useLoop = (id: string) => useShared<LoopState>(`dx:loop:${id}`, {});

export function AckLoop({
  id,
  steps,
  startLabel,
  startHint,
  onAck,
  className,
}: {
  id: string;
  steps: ChainStep[];
  startLabel: string;
  startHint: string;
  onAck: (r: { minutes: number; step: ChainStep }) => void;
  className?: string;
}) {
  const [state, setState] = useLoop(id);
  const [now, setNow] = useState(() => Date.now());
  const running = !!state.startedAt && !state.ackAt;

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [running]);

  if (!state.startedAt) {
    return (
      <div className={cn("flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-border bg-surface px-4 py-3.5", className)}>
        <p className="max-w-md text-xs leading-relaxed text-muted-foreground">{startHint}</p>
        <Button size="lg" onClick={() => setState({ startedAt: Date.now() })} data-testid="loop-start">
          <PhoneCall /> {startLabel}
        </Button>
      </div>
    );
  }

  const elapsed = Math.max(0, ((state.ackAt ?? now) - state.startedAt) / 1000);
  const rawStep = Math.floor(elapsed / STEP_SECONDS);
  const current = state.ackStep ?? Math.min(rawStep, steps.length - 1);
  const round = Math.floor(rawStep / steps.length) + 1;
  const intoStep = elapsed - rawStep * STEP_SECONDS;
  const at = (i: number) => (i === 0 ? `at ${fmtTime(new Date(state.startedAt!))}` : `${i * MIN_PER_STEP} min later`);

  const acknowledge = () => {
    const minutes = Math.max(1, Math.round((elapsed / STEP_SECONDS) * MIN_PER_STEP));
    setState({ ...state, ackAt: Date.now(), ackStep: current, minutes });
    onAck({ minutes, step: steps[current] });
  };

  return (
    <div className={className} data-testid="ack-loop" data-state={state.ackAt ? "acknowledged" : "running"}>
      <ol className="relative">
        {steps.map((s, i) => {
          const acked = state.ackAt !== undefined && i === state.ackStep;
          const skipped = state.ackAt !== undefined && i > (state.ackStep ?? 0);
          const active = running && i === current;
          const passed = i < current;
          const pending = !state.ackAt && i > current;
          return (
            <li key={s.role} className="relative flex gap-3 pb-4 last:pb-0" data-testid="loop-step" data-step-state={acked ? "acknowledged" : active ? "calling" : passed ? "escalated" : "waiting"}>
              {i < steps.length - 1 && <span aria-hidden className={cn("absolute top-8 left-[15px] h-[calc(100%-2rem)] w-px", passed ? "bg-warning/50" : "bg-border")} />}
              <span
                className={cn(
                  "relative z-10 grid size-8 shrink-0 place-items-center rounded-full border",
                  acked ? "border-success/40 bg-success-soft text-success" : active ? "border-danger/40 bg-danger-soft text-danger" : passed ? "border-warning/40 bg-warning-soft text-warning" : "border-border bg-muted text-muted-foreground",
                )}
              >
                {acked ? <Check className="size-4" /> : active ? <PhoneCall className="size-4" /> : passed ? <PhoneMissed className="size-4" /> : <UserRound className="size-4" />}
                {active && <motion.span aria-hidden className="absolute inset-0 rounded-full border border-danger" animate={{ scale: [1, 1.5], opacity: [0.7, 0] }} transition={{ duration: 1.2, repeat: Infinity, ease: "easeOut" }} />}
              </span>
              <div className={cn("min-w-0 flex-1 pt-0.5", (pending || skipped) && "opacity-55")}>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-[13px] font-semibold">{s.role}</span>
                  <span className="text-xs text-muted-foreground">{s.name}</span>
                  <span className="ml-auto">
                    {acked ? (
                      <StatusPill tone="success" icon={Check}>
                        Acknowledged
                      </StatusPill>
                    ) : active ? (
                      <StatusPill tone="danger" icon={PhoneCall}>
                        {round > 1 ? `Calling again · round ${round}` : "Calling"}
                      </StatusPill>
                    ) : passed ? (
                      <StatusPill tone="warning" icon={PhoneForwarded}>
                        No answer · escalated
                      </StatusPill>
                    ) : skipped ? (
                      <StatusPill tone="neutral">Not needed</StatusPill>
                    ) : (
                      <StatusPill tone="neutral">Next in line</StatusPill>
                    )}
                  </span>
                </div>
                <p className="tabular mt-0.5 text-[11px] text-muted-foreground">
                  {s.channel}
                  {(passed || active || acked) && ` · notified ${at(i)}`}
                  {acked && state.minutes !== undefined && ` · acknowledged after ${state.minutes} min`}
                </p>
                {active && (
                  <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Time until the next escalation" aria-valuemin={0} aria-valuemax={STEP_SECONDS} aria-valuenow={Math.round(intoStep)}>
                    <div className="h-full rounded-full bg-danger transition-[width] duration-200 ease-linear" style={{ width: `${Math.min(100, (intoStep / STEP_SECONDS) * 100)}%` }} />
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
        {running ? (
          <>
            <Button size="lg" onClick={acknowledge} data-testid="loop-ack">
              <Check /> Simulate acknowledgement
              <span className="font-normal opacity-80">(as the {steps[current].role.toLowerCase()})</span>
            </Button>
            <span className="tabular text-[11px] text-muted-foreground">
              Escalates by itself every {STEP_SECONDS} s here. Demo clock: {STEP_SECONDS} s = {MIN_PER_STEP} min on the ward.
            </span>
          </>
        ) : (
          <>
            <p className="text-xs text-muted-foreground">
              Loop closed by <span className="font-medium text-foreground">{steps[state.ackStep ?? 0].name}</span> in <span className="tabular font-medium text-foreground">{state.minutes} min</span>. Saved to the audit trail and the patient timeline.
            </p>
            <Button size="sm" variant="ghost" className="ml-auto" onClick={() => setState({})}>
              <RotateCcw /> Replay for demo
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
