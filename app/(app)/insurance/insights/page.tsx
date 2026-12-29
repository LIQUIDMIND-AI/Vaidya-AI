"use client";

// INS-05: Deductions and denials. Charts by reason, insurer and department for the last
// 6 months; the top three fixable causes; and an appeal draft for a deducted claim.

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Gavel, Lightbulb, Wrench } from "lucide-react";
import { AIDraftCard } from "@/components/ai/ai-draft-card";
import { SourceChip } from "@/components/ai/citations";
import { EmptyState, EngineLabel, Illustrative, PageHeader, Panel, StatTile, StatusPill } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { patientById } from "@/data/patients";
import { data } from "@/lib/adapters/data";
import { useQuery } from "@/lib/adapters/hooks";
import { insuranceApi } from "@/lib/adapters/insurance";
import { inr } from "@/lib/format";
import { cn } from "@/lib/utils";

const SERIES = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"];

function HBar({ rows, max, total }: { rows: { label: string; amount: number; note?: string; muted?: boolean }[]; max: number; total: number }) {
  return (
    <ul className="space-y-2.5">
      {rows.map((r) => (
        <li key={r.label} title={`${r.label}: ${inr(r.amount)} (${Math.round((r.amount / total) * 100)}% of all deductions)`} className="group">
          <div className="flex items-baseline justify-between gap-3 text-[13px]">
            <span className="truncate">
              {r.label} {r.note && <span className="ml-1 text-[11px] text-muted-foreground">{r.note}</span>}
            </span>
            <span className="tabular shrink-0 font-medium">{inr(r.amount, { compact: true })}</span>
          </div>
          <div className="mt-1 h-2 rounded-r bg-muted/60">
            <div className={cn("h-full rounded-r transition-opacity group-hover:opacity-80", r.muted ? "bg-chart-1/45" : "bg-chart-1")} style={{ width: `${(r.amount / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function Insights() {
  const params = useSearchParams();
  const d = useQuery("deductions", () => insuranceApi.deductions());
  const claims = useQuery("claims", () => data.claims());
  const deducted = (claims ?? []).filter((c) => c.stage === "deducted");
  const [picked, setPicked] = useState<string | null>(params.get("claim"));
  const [asTable, setAsTable] = useState(false);
  if (!d) return <p className="py-16 text-center text-sm text-muted-foreground">Loading 6 months of settlements…</p>;

  const total = d.byReason.reduce((n, r) => n + r.amount, 0);
  const fixable = d.byReason.filter((r) => r.fixable).reduce((n, r) => n + r.amount, 0);
  const trend = d.months.map((m, i) => ({ month: m, ...Object.fromEntries(d.byInsurer.map((p) => [p.payer, p.months[i]])) }));
  const first = d.byInsurer.reduce((n, p) => n + p.months[0], 0);
  const last = d.byInsurer.reduce((n, p) => n + p.months[5], 0);
  const claim = deducted.find((c) => c.id === picked) ?? null;

  return (
    <>
      <PageHeader eyebrow={<EngineLabel engine="TradeGuard" />} title="Deductions and denials" description="Where the hospital lost money on settled claims in the last 6 months, which causes can be fixed at the desk, and an appeal draft for each deducted claim." actions={<Illustrative>Illustrative data</Illustrative>} />

      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Deducted in 6 months" value={inr(total, { compact: true })} sub="across 202 claims" tone="danger" />
        <StatTile label="Fixable at the desk" value={`${Math.round((fixable / total) * 100)}%`} sub={`${inr(fixable, { compact: true })} from 4 causes`} tone="warning" />
        <StatTile label="Monthly trend" value={`−${Math.round((1 - last / first) * 100)}%`} sub="December against July" tone="success" />
        <StatTile label="Appeals to draft" value={deducted.length} sub="deducted claims this month" />
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Panel title="By reason" description="Total deducted, last 6 months. Faded bars are not fixable by the hospital.">
          <HBar total={total} max={d.byReason[0].amount} rows={d.byReason.map((r) => ({ label: r.reason, amount: r.amount, note: `${r.claims} claims`, muted: !r.fixable }))} />
        </Panel>
        <Panel title="By department" description="Total deducted, last 6 months.">
          <HBar total={total} max={d.byDepartment[0].amount} rows={d.byDepartment.map((r) => ({ label: r.department, amount: r.amount }))} />
        </Panel>

        <Panel
          className="xl:col-span-2"
          title="By insurer, month by month"
          description="Deducted amount per month (₹). Falling since the pre-submission check went live in October."
          action={
            <button type="button" onClick={() => setAsTable((v) => !v)} className="text-xs font-medium text-brand underline-offset-2 hover:underline">
              {asTable ? "Show chart" : "Show as table"}
            </button>
          }
        >
          <ul className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
            {d.byInsurer.map((p, i) => (
              <li key={p.payer} className="flex items-center gap-1.5">
                <span className="h-0.5 w-4 rounded-full" style={{ background: SERIES[i] }} /> {p.payer}
              </li>
            ))}
          </ul>
          {asTable ? (
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-border text-left text-[11px] tracking-wide text-muted-foreground uppercase">
                  <th className="py-2 font-medium">Insurer</th>
                  {d.months.map((m) => (
                    <th key={m} className="py-2 text-right font-medium">
                      {m}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {d.byInsurer.map((p) => (
                  <tr key={p.payer}>
                    <td className="py-2">{p.payer}</td>
                    {p.months.map((v, i) => (
                      <td key={i} className="tabular py-2 text-right">
                        {inr(v)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="h-64" role="img" aria-label="Line chart: deductions per month for three insurers, all falling from July to December">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trend} margin={{ top: 8, right: 16, bottom: 0, left: 4 }}>
                  <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="0" />
                  <XAxis dataKey="month" tickLine={false} axisLine={{ stroke: "var(--border)" }} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                  <YAxis width={44} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickFormatter={(v: number) => `₹${v / 1000}k`} domain={[0, 160000]} ticks={[0, 40000, 80000, 120000, 160000]} />
                  <Tooltip cursor={{ stroke: "var(--muted-foreground)", strokeWidth: 1, strokeDasharray: "3 3" }} contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 10, fontSize: 12, color: "var(--foreground)" }} itemStyle={{ color: "var(--foreground)" }} formatter={(v) => inr(Number(v))} />
                  {d.byInsurer.map((p, i) => (
                    <Line key={p.payer} type="monotone" dataKey={p.payer} stroke={SERIES[i]} strokeWidth={2} dot={{ r: 4, strokeWidth: 2, stroke: "var(--card)", fill: SERIES[i] }} activeDot={{ r: 5, stroke: "var(--card)", strokeWidth: 2 }} isAnimationActive={false} />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>
      </div>

      <h2 className="mt-8 mb-3 flex items-center gap-2 text-sm font-semibold">
        <Wrench className="size-4 text-brand" /> Top three fixable causes
      </h2>
      <ol className="grid gap-4 lg:grid-cols-3" data-testid="fixable-causes">
        {d.fixable.map((f, i) => (
          <li key={f.title} className="flex flex-col rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <span className="grid size-7 place-items-center rounded-full bg-brand-soft text-xs font-semibold text-brand">{i + 1}</span>
              <StatusPill tone="success" icon={Lightbulb}>
                Up to {inr(f.saving, { compact: true })} recoverable
              </StatusPill>
            </div>
            <h3 className="mt-3 text-[15px] font-semibold tracking-tight">{f.title}</h3>
            <p className="mt-1.5 flex-1 text-[13px] leading-relaxed text-muted-foreground">{f.detail}</p>
            <div className="mt-3">
              <SourceChip citation={f.source} />
            </div>
          </li>
        ))}
      </ol>

      <h2 className="mt-8 mb-3 flex items-center gap-2 text-sm font-semibold">
        <Gavel className="size-4 text-brand" /> Appeal a deducted claim
      </h2>
      <div className="grid items-start gap-5 xl:grid-cols-[22rem_1fr]">
        <ul className="space-y-2.5" data-testid="deducted-claims">
          {deducted.map((c) => {
            const p = patientById(c.patientId);
            return (
              <li key={c.id}>
                <div className={cn("rounded-xl border bg-card p-4 transition-colors", picked === c.id ? "border-brand ring-2 ring-brand/20" : "border-border")}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      {p && <PatientLink id={p.id} name={p.name} className="text-sm" />}
                      <p className="text-xs text-muted-foreground">
                        {c.payer} · <span className="font-mono">{c.id}</span>
                      </p>
                    </div>
                    <span className="tabular rounded-md bg-danger-soft px-2 py-0.5 text-xs font-semibold text-danger">−{inr(c.deductedAmount ?? 0)}</span>
                  </div>
                  <p className="mt-2 text-[13px] leading-snug text-foreground/85">{c.deductionReason}</p>
                  <button type="button" onClick={() => setPicked(c.id)} data-testid={`appeal-${c.id}`} className="mt-3 text-xs font-medium text-brand underline-offset-2 hover:underline">
                    {picked === c.id ? "Appeal draft open" : "Draft an appeal"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
        {claim ? (
          <AIDraftCard
            key={claim.id}
            request={{ kind: "appeal", draftId: `appeal-${claim.id}` }}
            title={`Appeal to ${claim.payer}`}
            subtitle={`${claim.id} · ${patientById(claim.patientId)?.name} · −${inr(claim.deductedAmount ?? 0)}`}
            engine="TradeGuard"
            approveLabel="Approve and file appeal"
            recordSources={["Final bill", "Settlement advice", "Procedure note"]}
            timelineText={`Appeal filed with ${claim.payer} against a deduction of ${inr(claim.deductedAmount ?? 0)}`}
            trackEvents={["appeal.drafted"]}
          />
        ) : (
          <EmptyState icon={Gavel} title="Pick a deducted claim" body="Vaidya drafts the appeal from the bill, the settlement advice and the insurer's own policy wording. You review, edit and file it." />
        )}
      </div>
    </>
  );
}

export default function InsightsPage() {
  return (
    <Suspense>
      <Insights />
    </Suspense>
  );
}
