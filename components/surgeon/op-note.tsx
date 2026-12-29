"use client";

// SUR-03: Operation note dictation. Same scribe pattern as DOC-03: dictate, then review and sign
// a structured note (procedure, findings, implants with batch numbers, blood loss, post-op plan).

import { ArrowRight, FileText } from "lucide-react";
import { AIDraftCard } from "@/components/ai/ai-draft-card";
import { Scribe, type ScribeLine } from "@/components/ai/scribe";
import { EmptyState } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { useDemo, useShared } from "@/lib/store/demo";
import type { Patient } from "@/lib/types";

export function OpNote({ caseId, lines, patient, procedure, onSigned }: { caseId: string; lines: ScribeLine[]; patient: Patient; procedure: string; onSigned: () => void }) {
  const [dictated, setDictated] = useShared(`surgeon:dictated:${caseId}`, false);
  const draftId = `opnote-${caseId}`;
  const status = useDemo((s) => s.drafts[draftId]?.status);
  const signed = status === "approved" || status === "edited";

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" data-testid="op-note">
      <Scribe
        lines={lines}
        onEnd={() => setDictated(true)}
        title="Operation note dictation"
        startLabel="Start dictation"
        endLabel="End dictation"
        languages="English"
        primarySpeaker="Surgeon"
        lineDelayMs={1300}
        className="xl:sticky xl:top-2"
      />
      {dictated || status ? (
        <div className="space-y-3">
          <AIDraftCard
            request={{ kind: "opnote", draftId }}
            title="Operation note"
            subtitle={`${patient.name} · ${procedure}`}
            recordSources={["Dictation", "OT schedule", "Implant stickers"]}
            sectionSources={{ Implants: "Dictation + implant stickers" }}
            timelineText={`Operation note signed: ${procedure}`}
            trackEvents={["opnote.signed"]}
            approveLabel="Sign note"
          />
          {signed && (
            <div className="flex justify-end">
              <Button size="lg" variant="outline" onClick={onSigned}>
                Implants and consumables <ArrowRight />
              </Button>
            </div>
          )}
        </div>
      ) : (
        <EmptyState icon={FileText} title="The structured note appears here" body="After dictation, Vaidya drafts the note in five sections: procedure, findings, implants with batch numbers, blood loss and post-op plan. You review and sign it." className="min-h-64" />
      )}
    </div>
  );
}
