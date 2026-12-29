"use client";

// DIET-02: Diet plan drafter. Vaidya drafts the plan from the diagnosis, latest labs, allergies
// and food habits; the labs that drove each rule are shown beside it. The dietician approves,
// which sends the kitchen order and readies the discharge diet sheet in English and Kannada.

import { ArrowDown, ArrowUp, Check, ChefHat, FileText, FlaskConical, Minus, Printer, TriangleAlert, Utensils } from "lucide-react";
import { AIDraftCard } from "@/components/ai/ai-draft-card";
import { Field, Illustrative, Panel, StatusPill, comingSoon } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { KN_SHEET } from "@/data/drafts/dietician";
import { dieticianApi, type PlanBasis, type PlanLab } from "@/lib/adapters/dietician";
import { usePatient, usePatients, useQuery } from "@/lib/adapters/hooks";
import { fmtTime, timeAgo } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { cn } from "@/lib/utils";

export type KitchenOrders = Record<string, { at: string }>;

const SECTION_SOURCES: Record<string, string> = {
  "Diet order": "Diagnosis and doctor's orders",
  "Rules and the labs behind them": "Lab results (shown on the right)",
  "Day plan": "Hospital kitchen menu and food habits",
  Avoid: "Allergy list and food habits",
};

export function PlanDrafter({ selected, onSelect }: { selected: string | null; onSelect: (patientId: string) => void }) {
  const plans = useQuery("diet:plans", () => dieticianApi.plans());
  const patients = usePatients();
  const drafts = useDemo((s) => s.drafts);
  const [orders] = useShared<KitchenOrders>("diet:kitchenOrders", {});

  if (!plans) return <Skeleton className="h-96 w-full rounded-xl" />;
  const current = plans.find((p) => p.patientId === selected) ?? plans[0];

  return (
    <section className="space-y-4" id="diet-plans" data-testid="plan-drafter">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">Diet plans to review</h2>
          <p className="text-xs text-muted-foreground">Patients screened as at risk. Each plan is a draft until you approve it.</p>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-3" role="tablist" aria-label="Patients with a diet plan to review">
        {plans.map((p) => {
          const pt = patients.find((x) => x.id === p.patientId);
          const st = drafts[p.draftId]?.status;
          const approved = st === "approved" || st === "edited";
          const active = p.patientId === current.patientId;
          return (
            <button
              key={p.patientId}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelect(p.patientId)}
              data-testid="plan-tab"
              className={cn("rounded-xl border px-3.5 py-2.5 text-left transition-colors", active ? "border-brand/50 bg-brand-soft/50" : "border-border bg-card hover:bg-muted/60")}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="truncate text-[13px] font-medium">{pt?.name}</span>
                {approved ? (
                  <StatusPill tone="success" icon={Check}>
                    {orders[p.patientId] ? "Sent to kitchen" : "Approved"}
                  </StatusPill>
                ) : st === "rejected" ? (
                  <StatusPill tone="neutral">Rejected</StatusPill>
                ) : (
                  <StatusPill tone="warning">Draft</StatusPill>
                )}
              </span>
              <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                {pt?.ward} · bed {pt?.bed} · {p.habit}
              </span>
            </button>
          );
        })}
      </div>

      <PlanView key={current.patientId} basis={current} />
    </section>
  );
}

function PlanView({ basis }: { basis: PlanBasis }) {
  const patient = usePatient(basis.patientId);
  const [orders, setOrders] = useShared<KitchenOrders>("diet:kitchenOrders", {});
  const order = orders[basis.patientId];
  if (!patient) return null;

  const approved = () => {
    setOrders((o) => ({ ...o, [basis.patientId]: { at: new Date().toISOString() } }));
    useDemo.getState().addAudit({ action: "sent", targetId: `kitchen:${basis.patientId}`, target: `Kitchen order · ${patient.name}`, sources: ["Approved diet plan"], note: `Diet code ${basis.kitchen.dietCode} sent to the kitchen; discharge diet sheet ready in English and Kannada` });
    toast({ kind: "task", title: "Kitchen order sent", body: `${basis.kitchen.dietCode} for ${patient.name}, ${patient.ward} bed ${patient.bed}. The diet sheet is ready in English and Kannada.` });
  };

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_23rem]">
      <div className="min-w-0 space-y-4">
        <AIDraftCard
          request={{ kind: "plan", draftId: basis.draftId }}
          title={`Diet plan: ${patient.name}`}
          subtitle={
            <>
              {patient.age} {patient.sex} · {patient.ward}, bed {patient.bed} · {patient.diagnosis}
            </>
          }
          noun="diet plan"
          approveLabel="Approve and send to kitchen"
          recordSources={["Diagnosis", "Lab results", "Allergy list", "Food habits (nursing admission assessment)"]}
          sectionSources={SECTION_SOURCES}
          sectionLang={{ [KN_SHEET]: "kn" }}
          timelineText={`Diet plan approved (${basis.kitchen.dietCode}); kitchen order sent and diet sheet ready in English and Kannada`}
          trackEvents={["diet.planApproved"]}
          onApproved={approved}
        />

        {order && (
          <Panel
            title={
              <span className="flex items-center gap-2">
                <ChefHat aria-hidden className="size-4 text-brand" /> Kitchen order
              </span>
            }
            action={
              <StatusPill tone="success" icon={Check}>
                Sent at {fmtTime(order.at)}
              </StatusPill>
            }
            data-testid="kitchen-order"
          >
            <dl className="grid gap-4 sm:grid-cols-2">
              <Field label="Diet code">
                <span className="tabular font-semibold">{basis.kitchen.dietCode}</span>
              </Field>
              <Field label="Deliver to">
                {patient.ward}, bed {patient.bed}
              </Field>
              <Field label="Texture">{basis.kitchen.texture}</Field>
              <Field label="Meals">{basis.kitchen.meals}</Field>
              <Field label="Tray card" className="sm:col-span-2">
                {basis.kitchen.tray}
              </Field>
              {patient.allergies.length > 0 && (
                <Field label="Allergy on the tray card" className="sm:col-span-2">
                  <span className="font-medium text-danger">{patient.allergies.join(", ")}</span>
                </Field>
              )}
            </dl>
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
              <span className="mr-auto flex items-center gap-1.5 text-xs text-muted-foreground">
                <FileText aria-hidden className="size-3.5" /> Discharge diet sheet ready: English and <span lang="kn">ಕನ್ನಡ</span> (Kannada)
              </span>
              <Button variant="outline" onClick={() => comingSoon("Printing the diet sheet")}>
                <Printer /> Print diet sheet
              </Button>
            </div>
          </Panel>
        )}
      </div>

      <aside className="space-y-4" data-testid="plan-basis">
        <Panel title="What this plan rests on" description="Check these against the draft before you approve.">
          <div className="space-y-4">
            <div>
              <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                <TriangleAlert aria-hidden className="size-3" /> Allergies on record
              </p>
              {patient.allergies.length ? (
                <div className="space-y-1.5">
                  <div className="flex flex-wrap gap-1.5">
                    {patient.allergies.map((a) => (
                      <StatusPill key={a} tone="danger">
                        {a}
                      </StatusPill>
                    ))}
                  </div>
                  {basis.allergyNotes.map((n) => (
                    <p key={n} className="text-xs leading-relaxed text-muted-foreground">
                      {n}
                    </p>
                  ))}
                </div>
              ) : (
                <p className="text-[13px]">No known allergies</p>
              )}
            </div>
            <div>
              <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                <Utensils aria-hidden className="size-3" /> Food habits
              </p>
              <StatusPill tone="brand" icon={Utensils}>
                {basis.habit}
              </StatusPill>
              <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-xs leading-relaxed text-muted-foreground">
                {basis.preferences.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-1.5 flex items-center gap-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                Daily targets <Illustrative />
              </p>
              <dl className="grid grid-cols-2 gap-2">
                {basis.targets.map((t) => (
                  <div key={t.label} className="rounded-lg bg-muted/60 px-2.5 py-1.5">
                    <dt className="text-[11px] text-muted-foreground">{t.label}</dt>
                    <dd className="tabular text-[13px] font-semibold">{t.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Panel>

        <Panel
          title={
            <span className="flex items-center gap-2">
              <FlaskConical aria-hidden className="size-4 text-brand" /> Latest labs and the rule each one drives
            </span>
          }
          flush
        >
          <ul className="divide-y divide-border/70">
            {basis.labs.map((l) => (
              <LabRow key={l.test} l={l} />
            ))}
          </ul>
          <p className="border-t border-border/70 px-4 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
            Results come from the lab system for <PatientLink id={patient.id} name={patient.name} />. Vaidya drafts; the dietician decides.
          </p>
        </Panel>
      </aside>
    </div>
  );
}

function LabRow({ l }: { l: PlanLab }) {
  const I = l.flag === "high" ? ArrowUp : l.flag === "low" ? ArrowDown : Minus;
  return (
    <li className="px-4 py-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[13px] font-medium">{l.test}</span>
        <span className="tabular text-[13px] font-semibold">{l.value}</span>
      </div>
      <div className="mt-0.5 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
        <span className="tabular">
          Normal {l.range} · {timeAgo(l.at)}
        </span>
        <StatusPill tone={l.flag === "normal" ? "neutral" : "warning"} icon={I}>
          {l.flag === "high" ? "High" : l.flag === "low" ? "Low" : "Normal"}
        </StatusPill>
      </div>
      <p className="mt-1.5 rounded-md bg-surface px-2 py-1.5 text-xs leading-relaxed text-foreground/85">
        <span className="font-medium text-brand-strong">Drives: </span>
        {l.drives}
      </p>
    </li>
  );
}
