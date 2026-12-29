"use client";

// DX-05: Radiology reporting. Worklist with ER studies on top; the clinical question and prior
// reports sit beside the dictation; the dictated words are placed into a structured template
// for the radiologist to sign; an urgent finding starts an acknowledgement loop.
// Image AI appears only as a partner tool that is not active in the prototype (BR-20).

import { useState } from "react";
import { BrainCircuit, Check, FileClock, Lock, MessageCircleQuestion, Siren } from "lucide-react";
import { AIDraftCard } from "@/components/ai/ai-draft-card";
import { Scribe } from "@/components/ai/scribe";
import { Panel, StatusPill } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { Button } from "@/components/ui/button";
import type { Study } from "@/lib/adapters/diagnostics";
import { fmtDate, fmtDuration } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { cn } from "@/lib/utils";
import { AckLoop, useLoop } from "./ack-loop";

interface RadState {
  dictated?: boolean;
  urgent?: boolean;
}

export const useRadState = () => useShared<Record<string, RadState>>("dx:rad", {});

function WorklistRow({ s, selected, state, onSelect }: { s: Study; selected: boolean; state?: RadState; onSelect: () => void }) {
  const draft = useDemo((d) => d.drafts[`rad-report-${s.id}`]);
  const signed = draft?.status === "approved" || draft?.status === "edited";
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        aria-current={selected}
        data-testid="rad-row"
        className={cn("flex w-full items-center gap-3 px-4 py-3 text-left transition-colors outline-none hover:bg-surface focus-visible:bg-surface", selected && "bg-brand-soft/60 hover:bg-brand-soft/60")}
      >
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-1.5">
            <span className="truncate text-[13px] font-semibold">{s.study}</span>
          </span>
          <span className="block truncate text-xs text-muted-foreground">
            {s.name} · {s.age} {s.sex} · {s.from}
          </span>
          <span className="tabular block text-[11px] text-muted-foreground">waiting {fmtDuration(s.waitingMin)}</span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1">
          {s.er && (
            <StatusPill tone="warning" icon={Siren}>
              ER
            </StatusPill>
          )}
          {signed ? (
            <StatusPill tone="success" icon={Check}>
              Signed
            </StatusPill>
          ) : state?.dictated ? (
            <StatusPill tone="info">Draft to sign</StatusPill>
          ) : (
            <StatusPill tone="neutral">To report</StatusPill>
          )}
        </span>
      </button>
    </li>
  );
}

function StudyDetail({ s }: { s: Study }) {
  const [states, setStates] = useRadState();
  const [loop] = useLoop(`urgent-${s.id}`);
  const st = states[s.id] ?? {};
  const patch = (p: RadState) => setStates((all) => ({ ...all, [s.id]: { ...all[s.id], ...p } }));

  return (
    <div className="space-y-4" data-testid="rad-detail">
      <Panel
        title={
          <span className="flex flex-wrap items-center gap-2">
            {s.study}
            {s.er && (
              <StatusPill tone="warning" icon={Siren}>
                ER
              </StatusPill>
            )}
          </span>
        }
        description={
          <>
            {s.patientId ? <PatientLink id={s.patientId} name={s.name} className="text-xs font-medium text-foreground" /> : <span className="font-medium text-foreground">{s.name}</span>} · {s.age} {s.sex} · {s.from} · referred by {s.referrer}
          </>
        }
        action={
          <Button variant={st.urgent ? "outline" : "destructive"} disabled={st.urgent} onClick={() => patch({ urgent: true })} data-testid="urgent-button">
            <Siren /> {st.urgent ? "Urgent finding raised" : "Urgent finding"}
          </Button>
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-border bg-surface p-3.5">
            <h3 className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              <MessageCircleQuestion aria-hidden className="size-3.5" /> Clinical question
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed">{s.question}</p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-3.5">
            <h3 className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              <FileClock aria-hidden className="size-3.5" /> Prior reports · pulled up automatically
            </h3>
            {s.priors.length ? (
              <ul className="mt-1.5 space-y-2">
                {s.priors.map((p) => (
                  <li key={p.study} className="text-[13px] leading-relaxed">
                    <span className="tabular font-medium">
                      {fmtDate(p.date)} · {p.study}
                    </span>
                    <span className="block text-foreground/80">{p.impression}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1.5 text-[13px] text-muted-foreground">No previous imaging for this patient in the record.</p>
            )}
          </div>
        </div>

        {st.urgent && (
          <div className={cn("mt-4 rounded-xl border p-4", loop.ackAt ? "border-border" : "border-danger/40")} data-testid="urgent-loop">
            <p className={cn("mb-3 flex items-center gap-1.5 text-[11px] font-semibold tracking-wide uppercase", loop.ackAt ? "text-muted-foreground" : "text-danger")}>
              <Siren aria-hidden className="size-3.5" /> Urgent finding · acknowledgement loop
            </p>
            <AckLoop
              id={`urgent-${s.id}`}
              steps={s.chain}
              startLabel="Notify the referring doctor"
              startHint="The finding goes to the referring doctor first, then up the chain, until someone acknowledges. No unrecorded phone calls."
              onAck={({ minutes, step }) => {
                const demo = useDemo.getState();
                demo.addAudit({ action: "acknowledged", targetId: `urgent-${s.id}`, target: `Urgent finding · ${s.study} · ${s.name}`, actor: step.name, sources: ["Radiology report", "Call chain log"], note: `Acknowledged by the ${step.role.toLowerCase()} in ${minutes} min` });
                if (s.patientId) demo.addTimeline(s.patientId, `Urgent finding on ${s.study} acknowledged by ${step.name} in ${minutes} min`, { refId: s.id });
                useGame.getState().track("dx.critAck");
              }}
            />
          </div>
        )}
      </Panel>

      {st.dictated ? (
        <AIDraftCard
          key={s.id}
          request={{ kind: "report", draftId: `rad-report-${s.id}` }}
          title={`Report draft · ${s.study}`}
          subtitle="Your dictated words, placed into the department template. Nothing is added to the impression."
          recordSources={["Your dictation", "Request form", "Prior reports"]}
          sectionSources={{ "Clinical question": "Request form", Technique: "Dictation", Comparison: "Prior reports in the record", Findings: "Dictation", Impression: "Dictation, word for word" }}
          timelineText={`Radiology report signed: ${s.study}`}
          approveLabel="Sign report"
        />
      ) : (
        <Scribe
          key={s.id}
          title="Report dictation"
          startLabel="Dictate"
          endLabel="End dictation"
          languages="English"
          primarySpeaker="Radiologist"
          lineDelayMs={1300}
          lines={s.dictation.map((text) => ({ speaker: "Radiologist", text }))}
          onEnd={() => patch({ dictated: true })}
        />
      )}
    </div>
  );
}

export function Radiology({ studies }: { studies: Study[] }) {
  const [states] = useRadState();
  const [selectedId, setSelectedId] = useState(studies[0].id);
  const s = studies.find((x) => x.id === selectedId) ?? studies[0];
  const ordered = [...studies].sort((a, b) => Number(b.er) - Number(a.er));
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <div className="space-y-4">
        <Panel title="Worklist" description="ER studies first, then by waiting time. Order is by urgency of the request, not by any image reading." flush data-testid="rad-list">
          <ul className="divide-y divide-border/70">
            {ordered.map((x) => (
              <WorklistRow key={x.id} s={x} selected={x.id === s.id} state={states[x.id]} onSelect={() => setSelectedId(x.id)} />
            ))}
          </ul>
        </Panel>

        <div className="rounded-xl border border-dashed border-border bg-surface p-4" aria-disabled data-testid="image-ai">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-muted text-muted-foreground">
              <BrainCircuit aria-hidden className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-muted-foreground">Image AI triage</p>
              <p className="text-[11px] text-muted-foreground">Partner tool (not active in prototype)</p>
            </div>
            <StatusPill tone="neutral" icon={Lock} className="ml-auto">
              Off
            </StatusPill>
          </div>
          <p className="mt-2.5 text-[11px] leading-relaxed text-muted-foreground">Sorting the worklist by what an AI sees in the image would need a CDSCO-cleared partner tool, validated on this hospital&apos;s own scanners and patients, with subgroup testing first. Vaidya does not read images.</p>
          <Button variant="outline" size="sm" className="mt-3" disabled>
            Turn on
          </Button>
        </div>
      </div>
      <StudyDetail key={s.id} s={s} />
    </div>
  );
}
