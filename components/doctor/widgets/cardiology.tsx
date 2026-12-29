"use client";

// SPEC-02: Cardiology widget. STEMI pathway clock (door-to-balloon) with team alert status,
// cath lab report draft, implant traceability with a price-cap check, heart-failure follow-up.

import { CircleAlert, HeartPulse, MessageCircle, PhoneCall, ScanBarcode } from "lucide-react";
import { SourceChips } from "@/components/ai/citations";
import { Illustrative, Ring, Sparkline, StatusPill } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import type { HfPatient, ImplantUnit } from "@/data/specialties";
import { doctorApi, isShared } from "@/lib/adapters/doctor";
import { useQuery } from "@/lib/adapters/hooks";
import { inr } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { K } from "@/lib/store/keys";
import { cn } from "@/lib/utils";
import { Loading } from "../shared";
import { Box, ClockFace, MilestoneList, RecentBars, Row, RowList, SubHead, TeamAlerts, useElapsed, usePathwayStart, WidgetFrame } from "./kit";
import { ReportDraft } from "./report";

type Data = Awaited<ReturnType<typeof doctorApi.cardiology>>;

export function CardiologyWidget() {
  const data = useQuery("doctor:cardiology", () => doctorApi.cardiology());
  const [implantState] = useShared<Record<string, string>>("doctor:cardio:implants", {});
  const [hfState] = useShared<Record<string, boolean>>("doctor:cardio:hf", {});
  if (!data) return <Loading className="mb-6" />;
  const implantIssues = data.implants.filter((u) => (!u.scanned && implantState[u.serial] !== "scanned") || (u.cap !== undefined && (u.billed ?? 0) > u.cap && implantState[u.serial] !== "requested")).length;
  const hfFlags = data.heartFailure.filter((p) => p.flag && !hfState[p.id]).length;
  return (
    <WidgetFrame
      id="cardiology"
      title="Cardiology desk"
      subtitle="Vaidya coordinates the team, keeps time and drafts the paperwork. Reading ECGs and angiograms stays with the cardiologist."
      icon="HeartPulse"
      tabs={[
        { id: "stemi", label: "STEMI pathway", icon: "Siren", count: 1, tone: "danger" },
        { id: "report", label: "Cath lab report", icon: "FileText", count: 1 },
        { id: "implants", label: "Implant traceability", icon: "ScanBarcode", count: implantIssues, tone: "warning" },
        { id: "hf", label: "Heart-failure follow-up", icon: "Weight", count: hfFlags, tone: "warning" },
      ]}
    >
      {(tab) =>
        tab === "stemi" ? (
          <Stemi data={data} />
        ) : tab === "report" ? (
          <div>
            <SubHead title="Cath lab report draft" hint="Written from the structured findings the operator entered in the cath lab. Vaidya adds no finding of its own." />
            <ReportDraft
              draftId={data.cathReport.draftId}
              title={`Cath lab report · ${data.cathReport.name}`}
              subtitle={data.cathReport.meta}
              patientId={data.cathReport.patientId}
              timelineText="Cath lab report signed"
              recordSources={["Cath lab structured findings", "STEMI pathway clock", "Implant scan", "Medication chart"]}
            />
          </div>
        ) : tab === "implants" ? (
          <Implants units={data.implants} />
        ) : (
          <HeartFailure rows={data.heartFailure} />
        )
      }
    </WidgetFrame>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* STEMI pathway clock                                                                         */
/* ------------------------------------------------------------------------------------------ */

function Stemi({ data }: { data: Data }) {
  const { live, completed, recent } = data.stemi;
  const start = usePathwayStart("stemi", live.startedMinsAgo);
  const [rec, setRec] = useShared<{ lab?: number; balloon?: number }>("doctor:stemi:rec", {});
  const seconds = useElapsed(start, rec.balloon ? start + rec.balloon * 1000 : null);
  const elapsedMin = Math.floor(seconds / 60);
  const milestones = live.milestones.map((m) => (m.id === "lab" && rec.lab ? { ...m, atMin: Math.floor(rec.lab / 60) } : m.id === "balloon" && rec.balloon ? { ...m, atMin: Math.floor(rec.balloon / 60) } : m));
  const record = (what: "lab" | "balloon") => {
    setRec((r) => ({ ...r, [what]: seconds }));
    const label = what === "lab" ? "Patient in cath lab" : "Door-to-balloon time";
    useDemo.getState().addAudit({ action: "acknowledged", targetId: `stemi:${what}`, target: `STEMI pathway · ${live.name}`, note: `${label} recorded at +${elapsedMin} min` });
    toast({ kind: "info", title: `${label} recorded`, body: `+${elapsedMin} min from door. Saved to the pathway record.` });
  };
  const total = completed.segments.reduce((n, s) => n + s.min, 0);
  const segTone = ["bg-brand/45", "bg-brand/65", "bg-brand/85", "bg-brand"];
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <Box className="p-4" data-testid="stemi-clock">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
              {live.name}
              <StatusPill tone={rec.balloon ? "success" : "danger"} icon={rec.balloon ? undefined : null} className="gap-1.5">
                {!rec.balloon && <span className="size-1.5 animate-pulse rounded-full bg-danger" />}
                {rec.balloon ? "Pathway complete" : "STEMI pathway live"}
              </StatusPill>
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">{live.meta}</p>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
            <HeartPulse aria-hidden className="size-3.5" /> New ER arrival
          </span>
        </div>
        <ClockFace label="Door-to-balloon" seconds={seconds} targetMin={live.targetMin} stopped={!!rec.balloon} testid="stemi-timer" />
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div>
            <p className="mb-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Pathway steps</p>
            <MilestoneList items={milestones} start={start} />
          </div>
          <div className="space-y-4">
            <TeamAlerts storeKey="doctor:stemi:acks" team={live.team} elapsedMin={elapsedMin} patient={live.name} />
            <div className="flex flex-wrap gap-2">
              <Button size="lg" variant="outline" disabled={!!rec.lab} onClick={() => record("lab")} data-testid="stemi-lab">
                {rec.lab ? "In cath lab: recorded" : "Record: patient in cath lab"}
              </Button>
              <Button size="lg" disabled={!rec.lab || !!rec.balloon} title={!rec.lab ? "Record the cath lab arrival first" : undefined} onClick={() => record("balloon")} data-testid="stemi-balloon">
                {rec.balloon ? "Balloon time recorded" : "Record balloon time"}
              </Button>
            </div>
          </div>
        </div>
      </Box>
      <div className="space-y-4">
        <Box className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[13px] font-semibold">
              Completed today: <PatientLink id={completed.patientId} name={completed.name} />
            </p>
            <StatusPill tone="success">{total} min · within target</StatusPill>
          </div>
          <div className="mt-3 flex h-2.5 overflow-hidden rounded-full" role="img" aria-label={completed.segments.map((s) => `${s.label} ${s.min} minutes`).join(", ")}>
            {completed.segments.map((s, i) => (
              <span key={s.label} className={cn("h-full border-r border-card last:border-0", segTone[i])} style={{ width: `${(s.min / total) * 100}%` }} />
            ))}
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5">
            {completed.segments.map((s, i) => (
              <div key={s.label} className="flex items-center justify-between gap-2 text-xs">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <span className={cn("size-2 rounded-[2px]", segTone[i])} />
                  {s.label}
                </dt>
                <dd className="tabular font-medium">{s.min} min</dd>
              </div>
            ))}
          </dl>
        </Box>
        <Box className="p-4">
          <RecentBars values={recent} target={live.targetMin} label="Door-to-balloon, last 8 cases" />
        </Box>
        <p className="px-1 text-[11px] leading-relaxed text-muted-foreground">Coordination only: Vaidya pages the team and keeps time. No XP or points are given for speed.</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Implant traceability with price-cap check                                                   */
/* ------------------------------------------------------------------------------------------ */

function Implants({ units }: { units: ImplantUnit[] }) {
  const [state, setState] = useShared<Record<string, string>>("doctor:cardio:implants", {});
  const scannedCount = units.filter((u) => u.scanned || state[u.serial] === "scanned").length;
  const scan = (u: ImplantUnit) => {
    setState((s) => ({ ...s, [u.serial]: "scanned" }));
    useDemo.getState().setKV(K.implantStatus(u.serial), "used");
    useDemo.getState().addAudit({ action: "acknowledged", targetId: u.serial, target: `Implant scan · ${u.item}`, note: `Matched to ${u.suggestedCase}` });
    useGame.getState().award("careAction", "Scanned an implant to its patient", { refId: `implant:${u.serial}`, once: true });
    useGame.getState().track("implant.reconciled");
  };
  const askBilling = (u: ImplantUnit) => {
    setState((s) => ({ ...s, [u.serial]: "requested" }));
    useDemo.getState().addTask({ toCohort: "insurance", patientId: u.patientId && isShared(u.patientId) ? u.patientId : undefined, text: `Stent ${u.serial} for ${u.patientName} is billed at ${inr(u.billed!)}, above the ${inr(u.cap!)} cap: please correct the bill before the claim goes` });
    useDemo.getState().addAudit({ action: "sent", targetId: u.serial, target: `Price-cap check · ${u.item}`, sources: u.citation ? [u.citation.title] : [], note: "Sent to the insurance desk for bill correction" });
    toast({ kind: "task", title: "Sent to the insurance desk", body: `Bill correction requested for ${u.patientName}.` });
  };
  return (
    <div>
      <SubHead
        title={
          <>
            Stents, valves and devices used <Illustrative>Illustrative prices</Illustrative>
          </>
        }
        hint="Every implant is scanned to a patient in the cath lab. The bill line is then checked against the payer's price cap."
      >
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          <Ring value={(scannedCount / units.length) * 100} size={34} stroke={3.5} tone={scannedCount === units.length ? "success" : "warning"} label={`${scannedCount} of ${units.length} scanned`}>
            {scannedCount}/{units.length}
          </Ring>
          scanned to a patient
        </span>
      </SubHead>
      <RowList>
        {units.map((u) => {
          const scanned = u.scanned || state[u.serial] === "scanned";
          const above = u.cap !== undefined && (u.billed ?? 0) > u.cap;
          const requested = state[u.serial] === "requested";
          return (
            <Row
              key={u.serial}
              data-testid="implant-row"
              data-serial={u.serial}
              tone={above && !requested ? "danger" : !scanned ? "warning" : undefined}
              title={
                <>
                  {u.item}
                  <span className="tabular rounded border border-border bg-card px-1.5 py-px font-mono text-[10.5px] font-normal text-muted-foreground">{u.serial}</span>
                </>
              }
              meta={
                <>
                  {scanned ? (
                    <>
                      Scanned to {u.patientId && isShared(u.patientId) ? <PatientLink id={u.patientId} name={u.patientName} className="text-[11.5px]" /> : <span className="font-medium text-foreground">{u.patientName ?? u.suggestedCase?.split(" · ")[0]}</span>}
                    </>
                  ) : (
                    <>Used, but not scanned. Suggested match: {u.suggestedCase}</>
                  )}{" "}
                  · {u.usedOn}
                  {u.payer && <> · {u.payer}</>}
                </>
              }
              right={
                <>
                  {u.billed !== undefined && (
                    <span className="text-right text-[11.5px] leading-tight text-muted-foreground">
                      <span className="tabular block text-[13px] font-medium text-foreground">Billed {inr(u.billed)}</span>
                      {u.cap !== undefined ? <span className="tabular">Cap {inr(u.cap)}</span> : u.capNote}
                    </span>
                  )}
                  {!scanned ? (
                    <Button size="sm" onClick={() => scan(u)} data-testid="implant-scan">
                      <ScanBarcode /> Confirm scan
                    </Button>
                  ) : above ? (
                    requested ? (
                      <StatusPill tone="info">Correction requested</StatusPill>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => askBilling(u)} data-testid="implant-fix">
                        Ask to correct bill
                      </Button>
                    )
                  ) : (
                    <StatusPill tone="success">{u.cap !== undefined ? "Within cap" : "Traced"}</StatusPill>
                  )}
                </>
              }
            >
              {above && (
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <StatusPill tone="danger" icon={CircleAlert}>
                    Billed above cap by {inr(u.billed! - u.cap!)}
                  </StatusPill>
                  {u.citation && <SourceChips citations={[u.citation]} label="Rule" />}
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
/* Heart-failure home follow-up                                                                */
/* ------------------------------------------------------------------------------------------ */

function HeartFailure({ rows }: { rows: HfPatient[] }) {
  const [asked, setAsked] = useShared<Record<string, boolean>>("doctor:cardio:hf", {});
  const ask = (p: HfPatient) => {
    setAsked((a) => ({ ...a, [p.id]: true }));
    useDemo.getState().addTask({ toCohort: "nurse", patientId: p.patientId && isShared(p.patientId) ? p.patientId : undefined, text: `Heart-failure follow-up: please call ${p.name} today (${p.flag?.toLowerCase()})` });
    toast({ kind: "task", title: "Sent to the nursing team", body: `Call-back requested for ${p.name}.` });
  };
  return (
    <div>
      <SubHead
        title={
          <>
            Daily weight and symptoms by WhatsApp <Illustrative />
          </>
        }
        hint="Patients send their morning weight each day. A fixed rule flags a gain of 2 kg in 3 days, a worrying reply, or 2 days of silence, for a nurse to call."
      />
      <RowList>
        {rows.map((p) => {
          const w = p.weights.filter((x): x is number => x !== null);
          const last = w[w.length - 1];
          const delta = +(last - w[Math.max(0, w.length - 4)]).toFixed(1);
          return (
            <Row
              key={p.id}
              data-testid="hf-row"
              tone={p.flag && !asked[p.id] ? "warning" : undefined}
              title={
                <>
                  {p.patientId && isShared(p.patientId) ? <PatientLink id={p.patientId} name={p.name} className="text-[13px]" /> : p.name}
                  {p.flag && <StatusPill tone="warning">{p.flag}</StatusPill>}
                </>
              }
              meta={
                <>
                  {p.age} years · replies in {p.language} · discharged {p.dischargedDaysAgo} days ago
                  {p.reply && (
                    <span className="mt-1 flex items-start gap-1.5 text-foreground/85">
                      <MessageCircle aria-hidden className="mt-0.5 size-3 shrink-0 text-muted-foreground" /> Reply today: {p.reply}
                    </span>
                  )}
                </>
              }
              right={
                <>
                  <span className="w-24">
                    <Sparkline data={w} tone={p.flag && delta > 1 ? "warning" : "brand"} height={26} />
                  </span>
                  <span className="w-20 text-right text-[11.5px] leading-tight text-muted-foreground">
                    <span className="tabular block text-[13px] font-medium text-foreground">{last.toFixed(1)} kg</span>
                    <span className="tabular">{delta > 0 ? `+${delta}` : delta} kg in 3 days</span>
                  </span>
                  {p.flag ? (
                    asked[p.id] ? (
                      <StatusPill tone="info">Nurse call requested</StatusPill>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => ask(p)} data-testid="hf-ask">
                        <PhoneCall /> Ask nurse to call
                      </Button>
                    )
                  ) : (
                    <StatusPill tone="success">Steady</StatusPill>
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
