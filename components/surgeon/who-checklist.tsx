"use client";

// SUR-02: WHO surgical safety checklist. Three steps, pre-filled from the record. The surgeon
// confirms each item; a step cannot be started until the one before it is complete; completion
// is written to the audit trail.

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, History, Lock, ShieldCheck } from "lucide-react";
import { StatusPill } from "@/components/kit";
import { Button } from "@/components/ui/button";
import type { WhoStep } from "@/data/surgeon";
import { fmtTime } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { useUI } from "@/lib/store/ui";
import type { Patient } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface WhoState {
  /** Confirmed items, as "step:item". */
  confirmed: string[];
  /** Completed steps → time completed. */
  completed: Record<string, string>;
}

export function WhoChecklist({ caseId, steps, patient, procedure, onDone }: { caseId: string; steps: WhoStep[]; patient: Patient; procedure: string; onDone: () => void }) {
  const [state, setState] = useShared<WhoState>(`surgeon:who:${caseId}`, { confirmed: [], completed: {} });
  const targetId = `who-${caseId}`;
  const target = `WHO surgical safety checklist · ${patient.name}`;
  const allDone = steps.every((s) => state.completed[s.id]);
  const lastTime = state.completed[steps[steps.length - 1].id];

  const toggle = (stepId: string, itemId: string) => {
    const key = `${stepId}:${itemId}`;
    setState((prev) => ({ ...prev, confirmed: prev.confirmed.includes(key) ? prev.confirmed.filter((k) => k !== key) : [...prev.confirmed, key] }));
  };

  const complete = (step: WhoStep, index: number) => {
    const at = new Date().toISOString();
    setState((prev) => ({ ...prev, completed: { ...prev.completed, [step.id]: at } }));
    const demo = useDemo.getState();
    const last = index === steps.length - 1;
    if (!last) {
      demo.addAudit({ action: "acknowledged", targetId, target, sources: ["Patient record", "OT schedule"], note: `${step.title} complete: ${step.items.length} items confirmed` });
      return;
    }
    demo.addAudit({ action: "approved", targetId, target, sources: ["Patient record", "OT schedule"], note: `Sign out complete. All three steps confirmed for ${procedure}` });
    demo.addTimeline(patient.id, `WHO surgical safety checklist completed (sign in, time out, sign out): ${procedure}`, { refId: targetId });
    useGame.getState().track("ot.checklist");
    useGame.getState().award("careAction", "Completed the WHO surgical safety checklist", { refId: targetId, once: true });
  };

  return (
    <div data-testid="who-checklist">
      <AnimatePresence initial={false}>
        {allDone && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-success/30 bg-success-soft/50 px-4 py-3"
            data-testid="who-complete"
          >
            <span className="grid size-9 place-items-center rounded-full bg-success-soft text-success">
              <ShieldCheck aria-hidden className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Checklist complete</p>
              <p className="text-xs text-muted-foreground">All three steps confirmed{lastTime ? ` at ${fmtTime(lastTime)}` : ""}. Logged in the audit trail and on the patient timeline.</p>
            </div>
            <Button variant="outline" size="lg" onClick={() => useUI.getState().openHistory(targetId, target)}>
              <History /> Audit trail
            </Button>
            <Button size="lg" onClick={onDone}>
              Operation note <ArrowRight />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid items-start gap-4 lg:grid-cols-3">
        {steps.map((step, i) => {
          const done = !!state.completed[step.id];
          const locked = i > 0 && !state.completed[steps[i - 1].id];
          const confirmed = step.items.filter((it) => state.confirmed.includes(`${step.id}:${it.id}`)).length;
          const ready = confirmed === step.items.length;
          return (
            <section
              key={step.id}
              data-testid={`who-step-${step.id}`}
              data-state={done ? "done" : locked ? "locked" : "active"}
              aria-disabled={locked}
              className={cn("flex flex-col rounded-xl border bg-card shadow-[0_1px_2px_rgb(15_60_60/0.04)]", done ? "border-success/30" : locked ? "border-border" : "border-brand/40")}
            >
              <header className="flex items-start gap-3 border-b border-border/70 px-4 py-3">
                <span className={cn("tabular grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold", done ? "bg-success-soft text-success" : locked ? "bg-muted text-muted-foreground" : "bg-brand text-primary-foreground")}>
                  {done ? <Check aria-hidden className="size-4" /> : i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-sm font-semibold">{step.title}</h2>
                  <p className="text-xs text-muted-foreground">{step.when}</p>
                </div>
                {done ? (
                  <StatusPill tone="success">Done {fmtTime(state.completed[step.id])}</StatusPill>
                ) : locked ? (
                  <StatusPill tone="neutral" icon={Lock}>
                    Locked
                  </StatusPill>
                ) : (
                  <StatusPill tone="brand" icon={null}>
                    <span className="tabular">
                      {confirmed} of {step.items.length}
                    </span>
                  </StatusPill>
                )}
              </header>

              <ul className={cn("flex-1 divide-y divide-border/60", locked && "opacity-55")}>
                {step.items.map((it) => {
                  const on = done || state.confirmed.includes(`${step.id}:${it.id}`);
                  return (
                    <li key={it.id}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={on}
                        disabled={locked || done}
                        onClick={() => toggle(step.id, it.id)}
                        data-testid="who-item"
                        className={cn("flex w-full items-start gap-3 px-4 py-3 text-left transition-colors outline-none focus-visible:bg-surface", !locked && !done && "hover:bg-surface", locked && "cursor-not-allowed")}
                      >
                        <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border transition-colors", on ? "border-success bg-success text-white" : "border-border bg-background")}>
                          {on && <Check aria-hidden className="size-3.5" strokeWidth={3} />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13px] leading-snug font-medium text-foreground">{it.text}</span>
                          {it.value && (
                            <span className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs leading-relaxed text-muted-foreground">
                              <span className={cn(/^(Yes|Gap):/.test(it.value) && "font-medium text-danger")}>{it.value}</span>
                              <span className="rounded border border-border bg-muted px-1 py-px text-[10px] font-medium whitespace-nowrap text-muted-foreground">from record</span>
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              <footer className="border-t border-border/70 px-4 py-3">
                {done ? (
                  <p className="text-xs text-muted-foreground">{step.led}</p>
                ) : locked ? (
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Lock aria-hidden className="size-3.5" /> Complete “{steps[i - 1].title}” first. Steps cannot be skipped.
                  </p>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <p className="min-w-0 text-xs text-muted-foreground">{ready ? step.led : "Confirm each item aloud with the team."}</p>
                    <Button size="lg" disabled={!ready} onClick={() => complete(step, i)} data-testid="who-complete-step">
                      <Check /> Complete {step.title.toLowerCase()}
                    </Button>
                  </div>
                )}
              </footer>
            </section>
          );
        })}
      </div>
    </div>
  );
}
