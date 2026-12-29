"use client";

// SPEC-08: Orthopaedics widget. Implant size availability check per OT case, implant-to-package
// match, home exercise adherence list after discharge.

import { CircleAlert, CircleCheck, MessageCircle, PackageSearch, PhoneCall, Send } from "lucide-react";
import { SourceChips } from "@/components/ai/citations";
import { Illustrative, RuleTag, StatusPill, type Tone } from "@/components/kit";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import type { ExerciseRow, ImplantNeed, OrthoCase, PackageMatch } from "@/data/specialties";
import { doctorApi, findPatient, isShared } from "@/lib/adapters/doctor";
import { useQuery } from "@/lib/adapters/hooks";
import { inr } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { cn } from "@/lib/utils";
import { Loading, PatientName } from "../shared";
import { Box, DayDots, Row, RowList, SubHead, WidgetFrame } from "./kit";

const shortOf = (c: OrthoCase) => c.needs.filter((n) => n.onShelf === 0 || n.backup?.onShelf === 0);

function Name({ patientId, name }: { patientId?: string; name: string }) {
  const p = patientId ? findPatient(patientId) : undefined;
  return p ? <PatientName patient={p} className="text-[13px]" /> : <>{name}</>;
}

export function OrthoWidget() {
  const data = useQuery("doctor:ortho", () => doctorApi.ortho());
  const [asked] = useShared<Record<string, boolean>>("doctor:ortho:stores", {});
  const [consent] = useShared<Record<string, boolean>>("doctor:ortho:consent", {});
  const [calls] = useShared<Record<string, boolean>>("doctor:ortho:calls", {});
  if (!data) return <Loading className="mb-6" />;
  const shortCases = data.cases.filter((c) => shortOf(c).length > 0 && !asked[c.patientId]).length;
  const above = data.matches.filter((m) => m.status === "above" && !consent[m.patientId]).length;
  const flags = data.exercises.filter((e) => e.flag && !calls[e.id]).length;
  return (
    <WidgetFrame
      id="orthopaedics"
      title="Orthopaedics desk"
      subtitle="Are the right implant sizes on the shelf for today's cases, does each implant fit the payer's package, and are patients doing their exercises at home."
      icon="Bone"
      tabs={[
        { id: "sizes", label: "Implant sizes for today", icon: "PackageSearch", count: shortCases, tone: "danger" },
        { id: "match", label: "Implant-to-package match", icon: "Scale", count: above, tone: "warning" },
        { id: "exercise", label: "Home exercises", icon: "Dumbbell", count: flags, tone: "warning" },
      ]}
    >
      {(tab) => (tab === "sizes" ? <Sizes cases={data.cases} /> : tab === "match" ? <Matches rows={data.matches} /> : <Exercises rows={data.exercises} />)}
    </WidgetFrame>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Implant size availability per OT case                                                       */
/* ------------------------------------------------------------------------------------------ */

function Shelf({ n }: { n: number }) {
  return n > 0 ? (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
      <CircleCheck aria-hidden className="size-3.5" />
      <span className="tabular">{n} on shelf</span>
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-danger">
      <CircleAlert aria-hidden className="size-3.5" /> Not on shelf
    </span>
  );
}

function Sizes({ cases }: { cases: OrthoCase[] }) {
  const [asked, setAsked] = useShared<Record<string, boolean>>("doctor:ortho:stores", {});
  const ask = (c: OrthoCase, short: ImplantNeed[]) => {
    const what = short.map((n) => (n.onShelf === 0 ? `${n.part}, ${n.size}` : `${n.part}, backup ${n.backup!.size}`)).join("; ");
    setAsked((a) => ({ ...a, [c.patientId]: true }));
    useDemo.getState().addTask({ toCohort: "stores", patientId: isShared(c.patientId) ? c.patientId : undefined, text: `${c.theatre} ${c.time}, ${c.name} (${c.procedure}): not on the shelf: ${what}. Please arrange before the case` });
    useDemo.getState().addAudit({ action: "sent", targetId: `ortho-size:${c.patientId}`, target: `Implant size check · ${c.name}`, sources: ["Stores stock list", "OT list"], note: `Asked stores for: ${what}` });
    toast({ kind: "task", title: "Sent to stores", body: `${c.name} · ${what}.` });
  };
  const sorted = [...cases].sort((a, b) => shortOf(b).length - shortOf(a).length);
  return (
    <div data-testid="implant-sizes">
      <SubHead
        title={
          <>
            Implant sizes for today&apos;s OT cases <Illustrative>Illustrative stock</Illustrative>
          </>
        }
        hint="The sizes planned in the pre-op note are compared with the stores shelf count, including the backup size the surgeon asked for. Cases with a gap come first."
      >
        <RuleTag />
      </SubHead>
      <div className="grid gap-3 lg:grid-cols-2">
        {sorted.map((c) => {
          const short = shortOf(c);
          const done = asked[c.patientId];
          return (
            <Box key={c.patientId} data-testid="ortho-case" data-short={short.length ? "yes" : "no"} className={cn("overflow-hidden", short.length > 0 && !done && "border-danger/40")}>
              <div className="flex flex-wrap items-start gap-x-3 gap-y-2 px-3.5 py-3">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-[13px] font-medium">
                    <Name patientId={c.patientId} name={c.name} />
                    <span className="tabular font-normal text-muted-foreground">
                      {c.theatre} · {c.time}
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs text-foreground/85">{c.procedure}</p>
                  {c.vendor && <p className="text-[11.5px] text-muted-foreground">{c.vendor}</p>}
                </div>
                {c.needs.length === 0 ? (
                  <StatusPill tone="neutral" icon={null}>
                    No implant needed
                  </StatusPill>
                ) : short.length === 0 ? (
                  <StatusPill tone="success">All sizes on shelf</StatusPill>
                ) : done ? (
                  <StatusPill tone="info">Stores asked</StatusPill>
                ) : (
                  <Button size="sm" onClick={() => ask(c, short)} data-testid="ortho-ask-stores">
                    <PackageSearch /> Ask stores
                  </Button>
                )}
              </div>
              {c.needs.length > 0 && (
                <ul className="divide-y divide-border/60 border-t border-border/70 bg-card">
                  {c.needs.map((n) => (
                    <li key={n.part} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 px-3.5 py-2">
                      <p className="min-w-0 text-[13px]">
                        {n.part} <span className="text-muted-foreground">· {n.size}</span>
                      </p>
                      <Shelf n={n.onShelf} />
                      {n.backup && (
                        <>
                          <p className="min-w-0 text-[11.5px] text-muted-foreground">Backup: {n.backup.size}</p>
                          <Shelf n={n.backup.onShelf} />
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </Box>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Implant-to-package match                                                                    */
/* ------------------------------------------------------------------------------------------ */

const matchMeta: Record<PackageMatch["status"], { label: string; tone: Tone }> = {
  within: { label: "Payable at invoice price", tone: "success" },
  above: { label: "Above the cap", tone: "danger" },
  included: { label: "Included in package", tone: "success" },
  self: { label: "Self-pay: estimate shared", tone: "neutral" },
};

function Matches({ rows }: { rows: PackageMatch[] }) {
  const [consent, setConsent] = useShared<Record<string, boolean>>("doctor:ortho:consent", {});
  const ask = (m: PackageMatch) => {
    setConsent((c) => ({ ...c, [m.patientId]: true }));
    const gap = m.invoice - (m.cap ?? 0);
    useDemo.getState().addTask({ toCohort: "caseworker", patientId: isShared(m.patientId) ? m.patientId : undefined, text: `${m.name}: the implant is ${inr(gap)} above ${m.payer}'s cap. Please explain the difference to the family and take written consent before surgery` });
    useDemo.getState().addAudit({ action: "sent", targetId: `ortho-match:${m.patientId}`, target: `Implant-to-package match · ${m.name}`, sources: m.citation ? [m.citation.title] : [], note: `Consent for ${inr(gap)} difference requested through the case worker` });
    toast({ kind: "task", title: "Sent to the case workers", body: `Consent for the ${inr(gap)} difference · ${m.name}.` });
  };
  return (
    <div data-testid="package-match">
      <SubHead
        title={
          <>
            Implant against the payer&apos;s package <Illustrative>Illustrative prices</Illustrative>
          </>
        }
        hint="Before surgery, each planned implant is matched to the payer's cap or package, so the family hears about any difference before the operation, not at discharge."
      />
      <RowList>
        {rows.map((m) => {
          const meta = matchMeta[m.status];
          const done = consent[m.patientId];
          return (
            <Row
              key={m.patientId}
              data-testid="match-row"
              data-status={m.status}
              tone={m.status === "above" && !done ? "danger" : undefined}
              title={
                <>
                  <Name patientId={m.patientId} name={m.name} />
                  <span className="font-normal text-muted-foreground">{m.payer}</span>
                  <StatusPill tone={meta.tone}>{meta.label}</StatusPill>
                </>
              }
              meta={
                <>
                  {m.item} · matched to: {m.matchedTo}
                  <span className="mt-0.5 block text-foreground/80">{m.note}</span>
                </>
              }
              right={
                <>
                  <span className="text-right text-[11.5px] leading-tight text-muted-foreground">
                    <span className="tabular block text-[13px] font-medium text-foreground">Invoice {inr(m.invoice)}</span>
                    {m.cap !== undefined && <span className="tabular">Cap {inr(m.cap)}</span>}
                  </span>
                  {m.status === "above" &&
                    (done ? (
                      <StatusPill tone="info">Consent requested</StatusPill>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => ask(m)} data-testid="match-consent">
                        <Send /> Ask case worker for consent
                      </Button>
                    ))}
                </>
              }
            >
              {m.citation && (
                <div className="mt-1.5">
                  <SourceChips citations={[m.citation]} label="Rule" />
                </div>
              )}
            </Row>
          );
        })}
      </RowList>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Home exercise adherence after discharge                                                     */
/* ------------------------------------------------------------------------------------------ */

function Exercises({ rows }: { rows: ExerciseRow[] }) {
  const [calls, setCalls] = useShared<Record<string, boolean>>("doctor:ortho:calls", {});
  const call = (r: ExerciseRow) => {
    setCalls((c) => ({ ...c, [r.id]: true }));
    useDemo.getState().addTask({ toCohort: "nurse", patientId: r.patientId && isShared(r.patientId) ? r.patientId : undefined, text: `Home exercises: please call ${r.name} today (${r.procedure}; ${r.flag?.toLowerCase()}; ${r.pain.toLowerCase()})` });
    toast({ kind: "task", title: "Sent to the nursing team", body: `Call-back requested for ${r.name}.` });
  };
  const sorted = [...rows].sort((a, b) => Number(!!b.flag) - Number(!!a.flag));
  return (
    <div data-testid="exercise-list">
      <SubHead
        title={
          <>
            Home exercises after discharge, last 14 days <Illustrative />
          </>
        }
        hint="Patients get the physiotherapist's exercise video on WhatsApp and tap “done” each day, with a pain score. A fixed rule flags 3 quiet days in a row or under half the sessions done."
      >
        <RuleTag />
      </SubHead>
      <RowList>
        {sorted.map((r) => {
          const doneDays = r.days.filter(Boolean).length;
          const asked = calls[r.id];
          return (
            <Row
              key={r.id}
              data-testid="exercise-row"
              tone={r.flag && !asked ? "warning" : undefined}
              title={
                <>
                  <Name patientId={r.patientId} name={r.name} />
                  {r.flag && <StatusPill tone="warning">{r.flag}</StatusPill>}
                </>
              }
              meta={
                <>
                  {r.procedure}
                  <span className="mt-1 flex items-start gap-1.5 text-foreground/85">
                    <MessageCircle aria-hidden className="mt-0.5 size-3 shrink-0 text-muted-foreground" /> {r.pain}
                  </span>
                </>
              }
              right={
                <>
                  <span className="flex flex-col items-end gap-1">
                    <DayDots days={r.days} label={`Exercises done on ${doneDays} of ${r.days.length} days`} />
                    <span className="tabular text-[11.5px] text-muted-foreground">
                      {doneDays} of {r.days.length} days
                    </span>
                  </span>
                  {r.flag ? (
                    asked ? (
                      <StatusPill tone="info">Nurse call requested</StatusPill>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => call(r)} data-testid="exercise-call">
                        <PhoneCall /> Ask nurse to call
                      </Button>
                    )
                  ) : (
                    <StatusPill tone="success">On track</StatusPill>
                  )}
                </>
              }
            />
          );
        })}
      </RowList>
    </div>
  );
}
