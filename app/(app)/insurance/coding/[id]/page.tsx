"use client";

// INS-04: Coding assistant. Suggested ICD-10 and package codes from the approved discharge
// summary. Each code has a one-line reason and the words in the summary it rests on (hover or
// focus a code to highlight them). The user accepts or changes each code.

import { use, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, CircleAlert, FileCheck, Quote, Replace, X } from "lucide-react";
import { BackLink } from "@/components/insurance/shared";
import { EmptyState, EngineLabel, Meter, PageHeader, Panel, StatusPill } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { Button } from "@/components/ui/button";
import { patientById } from "@/data/patients";
import { ai } from "@/lib/adapters/ai";
import { data } from "@/lib/adapters/data";
import { useQuery } from "@/lib/adapters/hooks";
import { insuranceApi } from "@/lib/adapters/insurance";
import { xpForApproval } from "@/lib/game/engine";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { K } from "@/lib/store/keys";
import { cn } from "@/lib/utils";

type Decision = { status: "accepted" | "removed" | "changed"; code?: string; description?: string };

function Highlighted({ text, quote, active }: { text: string; quote?: string; active: boolean }) {
  const i = quote ? text.indexOf(quote) : -1;
  if (i < 0 || !quote) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className={cn("rounded px-0.5 transition-colors", active ? "bg-brand/25 text-foreground ring-1 ring-brand/40" : "bg-brand-soft/60 text-foreground")}>{quote}</mark>
      {text.slice(i + quote.length)}
    </>
  );
}

export default function CodingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const claims = useQuery("claims", () => data.claims());
  const claim = claims?.find((c) => c.id === id);
  const kase = useQuery(`coding-case:${id}`, () => insuranceApi.codingCase(id));
  const codes = useQuery(`codes:${id}`, () => ai.suggestCodes(id));
  const [decisions, setDecisions] = useShared<Record<string, Decision>>(`insurance:codes:${id}`, {});
  const [confirmed, setConfirmed] = useShared(`insurance:coded:${id}`, false);
  const [signed] = useShared(K.summarySigned(claim?.patientId ?? "-"), false);
  const [active, setActive] = useState<string | null>(null);
  const [changing, setChanging] = useState<string | null>(null);
  const openedAt = useRef(Date.now());
  const targetId = `coding-${id}`;

  const activeQuote = useMemo(() => codes?.find((c) => c.code === active)?.quote, [codes, active]);

  if ((claims && !claim) || kase === null)
    return (
      <EmptyState title="No discharge summary to code for this claim" body="Codes are suggested once the doctor has approved the discharge summary.">
        <Button asChild variant="outline">
          <Link href="/insurance/coding">Back to coding</Link>
        </Button>
      </EmptyState>
    );
  if (!claim || !kase || !codes) return <p className="py-16 text-center text-sm text-muted-foreground">Reading the discharge summary…</p>;
  const patient = patientById(claim.patientId)!;
  const decided = codes.filter((c) => decisions[c.code]).length;
  const allDecided = decided === codes.length;
  const edited = Object.values(decisions).some((d) => d.status !== "accepted");

  const decide = (code: string, d: Decision) => {
    setDecisions((m) => ({ ...m, [code]: d }));
    setChanging(null);
  };

  const confirm = () => {
    const r = xpForApproval({ reviewMs: Date.now() - openedAt.current, edited });
    const final = codes.filter((c) => decisions[c.code]?.status !== "removed").map((c) => decisions[c.code]?.code ?? c.code);
    setConfirmed(true);
    useDemo.getState().addAudit({ action: edited ? "edited" : "approved", targetId, target: `Code set · ${patient.name}`, sources: [kase.summaryTitle], note: `Final codes: ${final.join(", ")}` });
    useDemo.getState().addTimeline(patient.id, `Claim codes confirmed (${final.join(", ")})`, { refId: claim.id });
    const game = useGame.getState();
    game.countApproval("coding");
    if (r.tooFast) game.notify({ kind: "hint", title: r.hint!, body: "The codes are saved. No XP for approvals under 10 seconds." });
    else game.award(r.action, edited ? "Corrected and confirmed claim codes" : "Confirmed claim codes after review", { refId: targetId, once: true });
    game.track("coding.reviewed");
  };

  return (
    <>
      <BackLink href="/insurance/coding">Coding assistant</BackLink>
      <PageHeader
        eyebrow={
          <>
            <EngineLabel engine="TradeGuard" /> <span>Coding assistant · {claim.id}</span>
          </>
        }
        title={
          <>
            Codes for <PatientLink id={patient.id} name={patient.name} className="font-semibold" />
          </>
        }
        description={`${claim.payer} · ${claim.procedure}`}
        actions={
          signed && (
            <StatusPill tone="success" size="md" icon={FileCheck}>
              Summary signed by the doctor today
            </StatusPill>
          )
        }
      />

      <div className="grid items-start gap-5 xl:grid-cols-[1fr_1.1fr]">
        <Panel title={kase.summaryTitle} description="Approved discharge summary. Highlighted words are the evidence for a code." className="xl:sticky xl:top-0">
          <div className="space-y-4">
            {kase.summary.map((s) => (
              <section key={s.heading}>
                <h3 className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">{s.heading}</h3>
                <p className="mt-1 text-sm leading-relaxed">
                  <Highlighted text={s.text} quote={codes.find((c) => s.text.includes(c.quote) && (!active || c.code === active))?.quote} active={!!activeQuote && s.text.includes(activeQuote)} />
                </p>
              </section>
            ))}
          </div>
        </Panel>

        <div>
          <ul className="space-y-3" data-testid="code-list">
            {codes.map((c) => {
              const d = decisions[c.code];
              const low = c.confidence < 0.6;
              const alts = kase.alternatives[c.code] ?? [];
              return (
                <li key={c.code} onMouseEnter={() => setActive(c.code)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(c.code)} data-code={c.code} data-status={d?.status ?? "open"} className={cn("rounded-xl border bg-card p-4 transition-colors", d?.status === "removed" ? "border-border opacity-60" : d ? "border-success/40" : low ? "border-warning/50" : "border-border", active === c.code && "ring-2 ring-brand/25")}>
                  <div className="flex flex-wrap items-start gap-3">
                    <div className="min-w-0 flex-1 basis-60">
                      <p className="flex flex-wrap items-center gap-2">
                        <span className={cn("rounded-md bg-muted px-2 py-0.5 font-mono text-sm font-semibold", d?.status === "removed" && "line-through")}>{d?.code ?? c.code}</span>
                        <span className="rounded-full bg-surface px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground ring-1 ring-border">{c.system}</span>
                        {d?.status === "changed" && <span className="text-[11px] text-muted-foreground line-through">{c.code}</span>}
                        {low && !d && (
                          <StatusPill tone="warning" icon={CircleAlert}>
                            Weak evidence
                          </StatusPill>
                        )}
                      </p>
                      <p className="mt-1.5 text-sm font-medium">{d?.description ?? c.description}</p>
                      <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{c.reason}</p>
                      <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-brand-soft/40 px-2.5 py-1.5 text-xs leading-relaxed text-foreground/85">
                        <Quote className="mt-0.5 size-3 shrink-0 text-brand" /> “{c.quote}”
                      </p>
                    </div>
                    <div className="w-24 shrink-0">
                      <p className="mb-1 text-right text-[10.5px] text-muted-foreground">Confidence</p>
                      <Meter value={c.confidence * 100} tone={low ? "warning" : "brand"} label={`Confidence ${Math.round(c.confidence * 100)}%`} />
                      <p className="tabular mt-1 text-right text-xs font-medium">{Math.round(c.confidence * 100)}%</p>
                    </div>
                  </div>

                  {confirmed ? null : d ? (
                    <div className="mt-3 flex items-center gap-2 border-t border-border/70 pt-3">
                      <StatusPill tone={d.status === "removed" ? "neutral" : "success"} icon={d.status === "removed" ? X : Check}>
                        {d.status === "accepted" ? "Accepted" : d.status === "changed" ? "Changed by you" : "Removed by you"}
                      </StatusPill>
                      <button type="button" className="text-xs text-muted-foreground underline-offset-2 hover:underline" onClick={() => setDecisions((m) => Object.fromEntries(Object.entries(m).filter(([k]) => k !== c.code)))}>
                        Undo
                      </button>
                    </div>
                  ) : changing === c.code ? (
                    <div className="mt-3 border-t border-border/70 pt-3">
                      <p className="mb-2 text-xs font-medium">Change to:</p>
                      <div className="flex flex-wrap gap-2">
                        {alts.map((a) => (
                          <button key={a.code} type="button" onClick={() => decide(c.code, { status: "changed", code: a.code, description: a.description })} className="rounded-lg border border-border px-3 py-2 text-left text-xs hover:border-brand/50 hover:bg-brand-soft/40">
                            <span className="font-mono font-semibold">{a.code}</span> <span className="text-muted-foreground">· {a.description}</span>
                          </button>
                        ))}
                        <button type="button" onClick={() => decide(c.code, { status: "removed" })} className="rounded-lg border border-danger/40 px-3 py-2 text-xs font-medium text-danger hover:bg-danger-soft">
                          Remove this code
                        </button>
                        <Button variant="ghost" size="sm" onClick={() => setChanging(null)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 flex gap-2 border-t border-border/70 pt-3">
                      <Button size="sm" onClick={() => decide(c.code, { status: "accepted" })} data-testid={`accept-${c.code}`}>
                        <Check /> Accept
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setChanging(c.code)} data-testid={`change-${c.code}`}>
                        <Replace /> Change
                      </Button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          {confirmed ? (
            <div className="mt-4 rounded-xl border border-success/40 bg-success-soft/50 p-4" data-testid="codes-confirmed">
              <p className="flex items-center gap-2 text-sm font-semibold text-success">
                <Check className="size-4" /> Code set confirmed and added to the claim file
              </p>
              <p className="mt-1 text-[13px] text-foreground/80">Recorded in the audit log with your name. The final bill can now be sent for discharge approval.</p>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-border bg-card p-4">
              <Button size="lg" className="h-11 w-full text-[15px]" disabled={!allDecided} onClick={confirm} data-testid="confirm-codes">
                <Check /> Confirm code set
              </Button>
              <p className="mt-2 text-xs text-muted-foreground">{allDecided ? "Every code has a decision. Confirm to add them to the claim." : `${decided} of ${codes.length} codes decided. Accept or change each code before confirming.`}</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
