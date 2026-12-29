"use client";

// SUP-01: Task app (phone-sized) for ward attenders. SUP-02: Auto tasks from discharges and scan slots.

import { BedDouble, CalendarClock, Check, ListChecks, LogOut, ShieldCheck, type LucideIcon } from "lucide-react";
import { SourceChips } from "@/components/ai/citations";
import { WorkspaceHeader } from "@/components/game/home";
import { Panel, StatusPill } from "@/components/kit";
import { TaskApp, useSupportTasks } from "@/components/support/task-app";
import { cite } from "@/lib/adapters/knowledge";

export default function SupportPage() {
  const { tasks, states } = useSupportTasks();
  const all = tasks ?? [];
  const isDone = (id: string) => states[id]?.status === "done";
  const todo = all.filter((t) => !isDone(t.id));
  const cleaned = all.filter((t) => t.kind === "clean" && isDone(t.id));
  const autoOpen = todo.filter((t) => t.auto);
  const count = (k: string) => todo.filter((t) => t.kind === k).length;

  return (
    <>
      <WorkspaceHeader
        waiting={todo.length}
        waitingLabel="Tasks to do"
        waitingHint={`${count("transfer")} transfers · ${count("sample")} sample · ${count("clean")} beds · ${count("equipment")} fault`}
        subtitle="This is the app the attender carries. It is shown at phone size, in English, Kannada or Hindi."
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <div className="order-2 space-y-4 xl:order-1">
          <Panel title="How tasks reach this phone" description="Nobody has to phone the attender. Tasks are created by what happens in other workspaces.">
            <ul className="space-y-3.5">
              <Trigger icon={LogOut} title="A discharge is confirmed" text="The care coordinator confirms the discharge. A bed-cleaning task for that bed appears here at once." />
              <Trigger icon={CalendarClock} title="A scan slot is 20 minutes away" text="Radiology's booking creates the transfer task, with the wheelchair or trolley the patient needs." />
              <Trigger icon={ListChecks} title="A ward asks" text="Nurses send a request, often as a short voice note in their own language." />
            </ul>
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
              {autoOpen.length ? (
                <StatusPill tone="brand">
                  {autoOpen.length} auto {autoOpen.length === 1 ? "task" : "tasks"} open now
                </StatusPill>
              ) : (
                <StatusPill tone="success" icon={Check}>
                  No auto tasks open
                </StatusPill>
              )}
            </div>
          </Panel>
        </div>

        <div className="order-1 xl:order-2">
          <TaskApp />
        </div>

        <div className="order-3 space-y-4">
          <Panel title="When a bed is cleaned" description="Finishing the checklist is what releases the bed.">
            <ul className="space-y-3.5">
              <Trigger icon={ListChecks} title="Every step is ticked" text="The app does not let a bed-cleaning task finish until all six steps of the terminal cleaning checklist are ticked." />
              <Trigger icon={BedDouble} title="Flow Master updates" text="The bed changes from “cleaning” to “ready” on the bed board, so the bed manager can place the next patient." />
            </ul>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
              <span className="text-xs text-muted-foreground">
                Beds released from this phone today: <span className="tabular font-semibold text-foreground">{cleaned.length}</span>
                {cleaned.length > 0 && <> ({cleaned.map((t) => t.bedId).join(", ")})</>}
              </span>
              <SourceChips citations={[cite("nabh-hic", "HIC 8")]} label="Checklist source" />
            </div>
          </Panel>

          <div className="flex items-start gap-2.5 rounded-xl border border-border bg-card px-4 py-3 text-xs leading-relaxed text-muted-foreground">
            <ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
            <p>
              <span className="font-medium text-foreground">Safe scoring. </span>
              Points are for a complete checklist, once per bed. There are no points for doing a task faster or for doing more tasks, so nobody is pushed to rush a patient or skip a step.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

function Trigger({ icon: I, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <li className="flex items-start gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
        <I aria-hidden className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[13px] font-medium">{title}</p>
        <p className="text-xs leading-relaxed text-muted-foreground">{text}</p>
      </div>
    </li>
  );
}
