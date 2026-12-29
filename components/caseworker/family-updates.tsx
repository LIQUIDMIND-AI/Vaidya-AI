"use client";

// CW-04: Family updates. A daily update for the family, drafted from the record in plain language.
// The draft adds no new clinical claims: every sentence rests on a line already in the record,
// shown next to it. The case worker approves; approving sends (simulated).

import { useState } from "react";
import { Check, FileText, ShieldCheck, Users } from "lucide-react";
import { AIDraftCard } from "@/components/ai/ai-draft-card";
import { Avatar, Panel, StatusPill } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { toast } from "@/components/shell/toasts";
import { caseworkerApi } from "@/lib/adapters/caseworker";
import { usePatients, useQuery } from "@/lib/adapters/hooks";
import { useDemo } from "@/lib/store/demo";
import { cn } from "@/lib/utils";

const LANG = { kn: "Kannada", hi: "Hindi", en: "English" } as const;

export function FamilyUpdates() {
  const updates = useQuery("caseworker:family", () => caseworkerApi.familyUpdates());
  const patients = usePatients();
  const drafts = useDemo((s) => s.drafts);
  const [pick, setPick] = useState<string | null>(null);

  if (!updates) return <div className="h-96 animate-pulse rounded-xl bg-muted/60" />;

  const isSent = (draftId: string) => ["approved", "edited"].includes(drafts[draftId]?.status ?? "");
  const selected = updates.find((u) => u.patientId === pick) ?? updates.find((u) => !isSent(u.draftId)) ?? updates[0];
  const patient = patients.find((p) => p.id === selected.patientId);

  return (
    <div className="space-y-4">
      {/* Who is due an update today */}
      <div className="grid gap-3 md:grid-cols-3" role="tablist" aria-label="Inpatients due a family update">
        {updates.map((u) => {
          const p = patients.find((x) => x.id === u.patientId);
          if (!p) return null;
          const sent = isSent(u.draftId);
          const active = selected.patientId === u.patientId;
          return (
            <button
              key={u.patientId}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setPick(u.patientId)}
              data-testid={`family-${u.patientId}`}
              className={cn("flex items-center gap-3 rounded-xl border bg-card px-4 py-3 text-left transition-colors", active ? "border-brand/50 ring-2 ring-brand/15" : "border-border hover:bg-muted/50")}
            >
              <Avatar name={p.name} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{p.name}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {p.ward}, bed {p.bed} · to {u.contact}
                </span>
              </span>
              {sent ? (
                <StatusPill tone="success" icon={Check}>
                  Sent
                </StatusPill>
              ) : (
                <StatusPill tone="brand">Draft</StatusPill>
              )}
            </button>
          );
        })}
      </div>

      {patient && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <AIDraftCard
            key={selected.draftId}
            request={{ kind: "message", draftId: selected.draftId }}
            title={`Daily family update · ${patient.name}`}
            subtitle={`To ${selected.contact} · WhatsApp · ${LANG[selected.language]}`}
            noun="family update"
            approveLabel="Approve & send"
            sectionLang={selected.language === "en" ? undefined : { [`Message to family (${LANG[selected.language]})`]: selected.language }}
            recordSources={selected.recordSources}
            timelineText={`Daily family update approved and sent to ${selected.contact}`}
            trackEvents={["family.sent"]}
            onApproved={() => {
              useDemo.getState().addAudit({ action: "sent", targetId: selected.draftId, target: `Family update · ${patient.name}`, sources: selected.recordSources, note: `Sent to ${selected.contact} on WhatsApp (simulated)` });
              toast({ kind: "info", title: `Update sent to ${selected.contact}`, body: "Sent on WhatsApp (simulated in this prototype)." });
            }}
          />

          <div className="space-y-4">
            <Panel
              title="What the record says"
              description={
                <>
                  The draft uses only these lines from <PatientLink id={patient.id} name={`${patient.name}'s record`} className="font-medium text-brand" />.
                </>
              }
              flush
            >
              <ul className="divide-y divide-border/70">
                {selected.facts.map((f) => (
                  <li key={f.source} className="flex items-start gap-2.5 px-4 py-3">
                    <FileText aria-hidden className="mt-0.5 size-3.5 shrink-0 text-brand" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{f.source}</p>
                      <p className="mt-0.5 text-[13px] leading-snug">{f.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Panel>
            <div className="rounded-xl border border-border bg-surface/60 p-4 text-xs leading-relaxed text-muted-foreground">
              <p className="flex items-center gap-1.5 font-semibold text-foreground">
                <ShieldCheck aria-hidden className="size-3.5 text-brand" /> No new clinical claims
              </p>
              <p className="mt-1.5">The update restates the record in plain words. It gives no prognosis, no advice and no promise of a discharge date; those stay with the doctor.</p>
              <p className="mt-2 flex items-center gap-1.5">
                <Users aria-hidden className="size-3.5" /> Sent only to the contact named at admission.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
