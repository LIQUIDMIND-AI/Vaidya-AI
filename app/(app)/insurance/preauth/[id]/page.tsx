"use client";

// INS-02: Pre-auth builder (TradeGuard engine). The form is filled from the record. A readiness
// score (0–100) is built from that insurer's rules. Each failed rule shows why and how to fix
// it; fixing an item raises the score live. Sending is allowed at any score; the mission
// counts only at 100.

import { use, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Check, CircleAlert, FileText, History, Paperclip, Send, Sparkles, Wand2 } from "lucide-react";
import { SourceChip } from "@/components/ai/citations";
import { BackLink, setClaimStage } from "@/components/insurance/shared";
import { EmptyState, EngineLabel, Field, PageHeader, Panel, Ring, StatusPill, scoreTone } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { Button } from "@/components/ui/button";
import { patientById } from "@/data/patients";
import { ai } from "@/lib/adapters/ai";
import { data } from "@/lib/adapters/data";
import { useQuery } from "@/lib/adapters/hooks";
import { insuranceApi } from "@/lib/adapters/insurance";
import { fmtDate, inr } from "@/lib/format";
import { xpForApproval } from "@/lib/game/engine";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { useUI } from "@/lib/store/ui";
import { cn } from "@/lib/utils";

export default function PreauthBuilderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const claims = useQuery("claims", () => data.claims());
  const claim = claims?.find((c) => c.id === id);
  const form = useQuery(`preauth-form:${id}`, () => insuranceApi.preauthForm(id));
  const checks = useQuery(`preauth-checks:${id}`, () => ai.checkPreauth(id));
  const [fixed, setFixed] = useShared<string[]>(`insurance:fixed:${id}`, []);
  const [sent, setSent] = useShared<{ at: string; score: number } | null>(`insurance:sent:${id}`, null);
  const [justFixed, setJustFixed] = useState<string | null>(null);
  const openedAt = useRef(Date.now());
  const openHistory = useUI((s) => s.openHistory);
  const targetId = `preauth-${id}`;

  const rules = useMemo(() => (checks ?? []).map((r) => ({ ...r, pass: r.pass || fixed.includes(r.id) })), [checks, fixed]);
  const score = rules.reduce((n, r) => n + (r.pass ? r.weight : 0), 0);
  const failing = rules.filter((r) => !r.pass);

  // Log the AI check once per claim.
  useEffect(() => {
    if (!checks || !claim) return;
    const key = `insurance:checked:${id}`;
    if (useDemo.getState().kv[key]) return;
    useDemo.getState().setKV(key, true);
    const failed = checks.filter((c) => !c.pass).length;
    useDemo.getState().addAudit({ action: "suggested", targetId, target: `Pre-auth check · ${patientById(claim.patientId)?.name}`, sources: [claim.payer + " policy wording"], note: `Readiness ${claim.readiness}: ${failed} rule${failed === 1 ? "" : "s"} failed` });
  }, [checks, claim, id, targetId]);

  if (claims && !claim) return <EmptyState title="Claim not found"><Button asChild variant="outline"><Link href="/insurance">Back to the board</Link></Button></EmptyState>;
  if (!claim || !form || !checks) return <p className="py-16 text-center text-sm text-muted-foreground">Checking the file against {claim?.payer ?? "the insurer"}'s rules…</p>;

  const patient = patientById(claim.patientId)!;
  const diagnosis = fixed.includes("diagnosis") && form.fixes.diagnosis?.diagnosis ? form.fixes.diagnosis.diagnosis : form.formDiagnosis;
  const diagnosisChanged = diagnosis !== form.formDiagnosis;
  const attachments = [...form.attachments, ...fixed.map((f) => form.fixes[f]?.attachment).filter((x): x is string => !!x)];
  const total = form.estimate.reduce((n, e) => n + e.amount, 0);

  const fix = (ruleId: string) => {
    if (fixed.includes(ruleId)) return;
    setFixed((f) => [...f, ruleId]);
    setJustFixed(ruleId);
    const rule = rules.find((r) => r.id === ruleId);
    useDemo.getState().addAudit({ action: "edited", targetId, target: `Pre-auth · ${patient.name}`, sources: [rule?.source.title.split(":")[0] ?? claim.payer], note: form.fixes[ruleId]?.done ?? `Fixed: ${rule?.rule}` });
    setTimeout(() => setJustFixed(null), 2200);
  };

  const send = () => {
    const reviewMs = Date.now() - openedAt.current;
    const edited = fixed.length > 0;
    const r = xpForApproval({ reviewMs, edited });
    setSent({ at: new Date().toISOString(), score });
    setClaimStage(claim, "sent", `Pre-auth sent to ${claim.payer} at readiness ${score}`);
    useDemo.getState().addAudit({ action: "sent", targetId, target: `Pre-auth · ${patient.name}`, sources: [claim.payer + " policy wording"], note: `Sent at readiness ${score}${score < 100 ? ` with ${failing.length} open gap${failing.length > 1 ? "s" : ""}` : ""}` });
    const game = useGame.getState();
    game.countApproval("preauth");
    if (r.tooFast) game.notify({ kind: "hint", title: r.hint!, body: "The pre-auth is sent. No XP for approvals under 10 seconds." });
    else game.award(r.action, edited ? "Fixed and sent a pre-auth" : "Sent a pre-auth after review", { refId: targetId, once: true });
    // The mission counts only at 100. At 100 the prototype simulates a first-pass approval.
    if (score >= 100) {
      game.track("preauth.ready100");
      game.track("preauth.firstPass");
    }
  };

  return (
    <>
      <BackLink href="/insurance/preauth">Pre-auth drafts</BackLink>
      <PageHeader
        eyebrow={
          <>
            <EngineLabel engine="TradeGuard" /> <span>Pre-auth builder · {claim.id}</span>
          </>
        }
        title={
          <>
            Pre-authorisation for <PatientLink id={patient.id} name={patient.name} className="font-semibold" />
          </>
        }
        description={`${claim.payer} · ${claim.procedure}`}
        actions={
          <Button variant="outline" size="lg" onClick={() => openHistory(targetId, `Pre-auth · ${patient.name}`)}>
            <History /> History
          </Button>
        }
      />

      <div className="grid items-start gap-5 xl:grid-cols-[1fr_27rem]">
        {/* The form, filled from the record */}
        <Panel
          title="Pre-authorisation request"
          description="Filled from the hospital record. Fields changed by a fix are highlighted."
          action={
            <StatusPill tone="brand" icon={Sparkles}>
              Filled by Vaidya
            </StatusPill>
          }
        >
          <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
            <Field label="Patient">
              {patient.name}, {patient.age} {patient.sex}
            </Field>
            <Field label="UHID">
              <span className="font-mono text-[13px]">{patient.uhid}</span>
            </Field>
            <Field label="Insurer">{claim.payer}</Field>
            <Field label="Policy number">
              <span className="font-mono text-[13px]">{patient.payer.policyNo}</span>
            </Field>
            <Field label="Treating doctor">{patient.doctor}</Field>
            <Field label="Admitted">
              {fmtDate(form.admissionDate)} · {patient.ward}, bed {patient.bed}
            </Field>
            <Field label="Provisional diagnosis (on the form)" className="sm:col-span-2">
              <span data-testid="form-diagnosis" className={cn("rounded px-1 py-0.5 transition-colors", diagnosisChanged ? "bg-success-soft text-foreground ring-1 ring-success/30" : failing.some((f) => f.id === "diagnosis") ? "bg-danger-soft ring-1 ring-danger/30" : "")}>{diagnosis}</span>
              {diagnosisChanged && <span className="ml-2 text-xs text-muted-foreground line-through">{form.formDiagnosis}</span>}
            </Field>
            <Field label="Proposed treatment">{claim.procedure}</Field>
            <Field label="Expected stay">
              {form.expectedStay} · {form.roomType}
            </Field>
          </dl>

          <h3 className="mt-6 mb-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Itemised estimate</h3>
          <table className="w-full text-[13px]">
            <tbody className="divide-y divide-border/60">
              {form.estimate.map((e) => (
                <tr key={e.item}>
                  <td className="py-2">{e.item}</td>
                  <td className="tabular py-2 text-right">{inr(e.amount)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-border font-semibold">
                <td className="py-2.5">Total requested</td>
                <td className="tabular py-2.5 text-right">{inr(total)}</td>
              </tr>
            </tfoot>
          </table>

          <h3 className="mt-6 mb-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Attachments ({attachments.length})</h3>
          <ul className="grid gap-2 sm:grid-cols-2" data-testid="attachments">
            <AnimatePresence initial={false}>
              {attachments.map((a) => {
                const added = !form.attachments.includes(a);
                return (
                  <motion.li key={a} layout initial={added ? { opacity: 0, scale: 0.95 } : false} animate={{ opacity: 1, scale: 1 }} className={cn("flex items-center gap-2 rounded-lg border px-3 py-2 text-[13px]", added ? "border-success/40 bg-success-soft/60" : "border-border bg-surface/60")}>
                    {added ? <Paperclip className="size-3.5 shrink-0 text-success" /> : <FileText className="size-3.5 shrink-0 text-muted-foreground" />}
                    <span className="truncate">{a}</span>
                    {added && <span className="ml-auto shrink-0 text-[10.5px] font-medium text-success">Added</span>}
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        </Panel>

        {/* Readiness */}
        <div className="space-y-4 xl:sticky xl:top-0">
          <Panel bodyClassName="p-0">
            <div className="flex items-center gap-5 p-5">
              <Ring value={score} size={104} stroke={9} tone={scoreTone(score)} label={`Readiness score ${score} of 100`}>
                <span className="flex flex-col items-center leading-none">
                  <span className="text-3xl font-semibold" data-testid="readiness-score">{score}</span>
                  <span className="mt-1 text-[10px] font-medium text-muted-foreground">of 100</span>
                </span>
              </Ring>
              <div className="min-w-0">
                <p className="text-sm font-semibold">Readiness score</p>
                <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                  {score >= 100 ? `Every ${claim.payer.split(" ")[0]} rule is met. This file should pass without a query.` : `${failing.length} of ${rules.length} ${claim.payer.split(" ")[0]} rules ${failing.length === 1 ? "is" : "are"} not met. Each open gap usually means an insurer query and hours of delay.`}
                </p>
              </div>
            </div>

            <ul className="border-t border-border/70" data-testid="rule-checks">
              {[...rules].sort((a, b) => Number(a.pass) - Number(b.pass)).map((r) => {
                const wasFailing = !checks.find((c) => c.id === r.id)?.pass;
                return (
                  <li key={r.id} data-rule={r.id} data-pass={r.pass} className={cn("border-b border-border/60 px-4 py-3 last:border-b-0", !r.pass && "bg-danger-soft/40", justFixed === r.id && "bg-success-soft/70")}>
                    <div className="flex items-start gap-2.5">
                      <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-full", r.pass ? "bg-success-soft text-success" : "bg-danger-soft text-danger")}>{r.pass ? <Check className="size-3.5" /> : <CircleAlert className="size-3.5" />}</span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] leading-snug font-medium">
                          {r.rule}
                          <span className="sr-only">{r.pass ? " (met)" : " (not met)"}</span>
                        </p>
                        {!r.pass && r.why && <p className="mt-1 text-xs leading-relaxed text-foreground/80">{r.why}</p>}
                        {r.pass && wasFailing && <p className="mt-1 text-xs text-success">{form.fixes[r.id]?.done ?? "Fixed"}</p>}
                        {(!r.pass || wasFailing) && (
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <SourceChip citation={r.source} />
                            {!r.pass && r.fix && !sent && (
                              <Button size="sm" onClick={() => fix(r.id)} data-testid={`fix-${r.id}`}>
                                <Wand2 /> {r.fix}
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                      <span className="tabular shrink-0 text-[11px] font-medium text-muted-foreground">{r.pass ? `+${r.weight}` : `0 / ${r.weight}`}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Panel>

          {sent ? (
            <div className="rounded-xl border border-success/40 bg-success-soft/50 p-4" data-testid="preauth-sent">
              <p className="flex items-center gap-2 text-sm font-semibold text-success">
                <Check className="size-4" /> Sent to {claim.payer} at readiness {sent.score}
              </p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-foreground/80">
                {sent.score >= 100 ? "Approved first time, with no insurer query (simulated). The claim card has moved to Sent on the board, and the patient timeline shows it for every team." : "The claim card has moved to Sent. With gaps still open, expect a query from the insurer."}
              </p>
              <Button asChild variant="outline" className="mt-3">
                <Link href="/insurance">Back to the claims board</Link>
              </Button>
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-card p-4">
              <Button size="lg" className="h-11 w-full text-[15px]" onClick={send} data-testid="send-preauth">
                <Send /> Send to {claim.payer}
              </Button>
              <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
                {score >= 100 ? "A named person sends every file: nothing leaves the desk on its own." : "You can send at any score. The daily mission counts only pre-auths sent at 100."}
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
