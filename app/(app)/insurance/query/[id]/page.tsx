"use client";

// INS-03: Query reply. The insurer's query on the left; a point-by-point reply drafted from the
// record on the right, with the documents to attach. The user reviews, edits and sends.

import { use, useState } from "react";
import Link from "next/link";
import { Clock, Mail, Sparkles } from "lucide-react";
import { AIDraftCard } from "@/components/ai/ai-draft-card";
import { SourceChip } from "@/components/ai/citations";
import { BackLink, setClaimStage } from "@/components/insurance/shared";
import { EmptyState, EngineLabel, PageHeader, Panel, StatusPill } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { patientById } from "@/data/patients";
import { data } from "@/lib/adapters/data";
import { useQuery } from "@/lib/adapters/hooks";
import { insuranceApi } from "@/lib/adapters/insurance";
import { timeAgo } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";

export default function QueryReplyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const claims = useQuery("claims", () => data.claims());
  const claim = claims?.find((c) => c.id === id);
  const query = useQuery(`ins-query:${id}`, () => insuranceApi.query(id));
  const [started, setStarted] = useShared(`insurance:replyStarted:${id}`, false);
  const [replied] = useShared(`insurance:replied:${id}`, false);
  const [pasted, setPasted] = useState<string | null>(null);

  if ((claims && !claim) || query === null)
    return (
      <EmptyState title="No open query on this claim">
        <Button asChild variant="outline">
          <Link href="/insurance/query">Back to insurer queries</Link>
        </Button>
      </EmptyState>
    );
  if (!claim || !query) return <p className="py-16 text-center text-sm text-muted-foreground">Opening the query…</p>;
  const patient = patientById(claim.patientId)!;
  const text = pasted ?? query.points.map((p, i) => `${i + 1}. ${p}`).join("\n");

  return (
    <>
      <BackLink href="/insurance/query">Insurer queries</BackLink>
      <PageHeader
        eyebrow={
          <>
            <EngineLabel engine="TradeGuard" /> <span>Query reply · {claim.id}</span>
          </>
        }
        title={
          <>
            Reply to {claim.payer.split(" ")[0]} about <PatientLink id={patient.id} name={patient.name} className="font-semibold" />
          </>
        }
        description={claim.procedure}
      />
      <div className="grid items-start gap-5 xl:grid-cols-[24rem_1fr]">
        <Panel
          title={
            <span className="flex items-center gap-2">
              <Mail className="size-4 text-muted-foreground" /> Insurer's query
            </span>
          }
          action={
            <StatusPill tone="warning" icon={Clock}>
              {query.replyDue.replace("Reply within ", "Due in ").replace(" of the query", "")}
            </StatusPill>
          }
        >
          <p className="text-xs text-muted-foreground">
            From {query.from} · received {timeAgo(query.receivedAt)}
          </p>
          <p className="mt-1 text-[13px] font-medium">{query.subject}</p>
          <label htmlFor="query-text" className="sr-only">
            Query text
          </label>
          <Textarea id="query-text" value={text} onChange={(e) => setPasted(e.target.value)} rows={9} className="mt-3 resize-none text-[13px] leading-relaxed" readOnly={started} />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-muted-foreground">Reply clock:</span> <SourceChip citation={query.source} />
          </div>
          {!started && (
            <Button size="lg" className="mt-4 w-full" onClick={() => setStarted(true)} data-testid="draft-reply">
              <Sparkles /> Draft the reply from the record
            </Button>
          )}
        </Panel>

        {started ? (
          <AIDraftCard
            request={{ kind: "reply", draftId: query.draftId }}
            title={`Reply to ${claim.payer}`}
            subtitle={`Point by point, from ${patient.name}'s record`}
            engine="TradeGuard"
            approveLabel={replied ? "Sent" : "Approve and send reply"}
            recordSources={["Case sheet", "Lab and imaging reports", "Estimate"]}
            timelineText={`Reply sent to ${claim.payer} on their query (${claim.id})`}
            trackEvents={["query.replied"]}
            onApproved={() => {
              useDemo.getState().setKV(`insurance:replied:${id}`, true);
              setClaimStage(claim, "sent");
            }}
          />
        ) : (
          <EmptyState icon={Sparkles} title="The reply will be drafted here" body="Vaidya answers each point from the patient record and lists the documents to attach. Nothing is sent until you approve it." />
        )}
      </div>
    </>
  );
}
