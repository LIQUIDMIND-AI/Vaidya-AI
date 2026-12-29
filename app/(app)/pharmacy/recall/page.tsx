"use client";

// PH-04: Recall tracer. Enter a batch number to list every patient who received it
// (ward, date, dispensed by), with a drafted notice for the doctor and the case worker.

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Ban, BellRing, Boxes, Check, Radar, Search, SearchX, Timer, Users } from "lucide-react";
import { AIDraftCard } from "@/components/ai/ai-draft-card";
import { Avatar, EmptyState, Illustrative, PageHeader, Panel, StatTile, StatusPill } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { usePatients, useQuery } from "@/lib/adapters/hooks";
import { pharmacyApi, type RecallBatch } from "@/lib/adapters/pharmacy";
import { fmtDate, fmtTime, num, timeAgo } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";

type Result = { batch: string; found: RecallBatch | null };

function Results({ r }: { r: RecallBatch }) {
  const patients = usePatients();
  const byId = useMemo(() => new Map(patients.map((p) => [p.id, p])), [patients]);
  const [quarantined, setQuarantined] = useShared<Record<string, string>>("pharmacy:recallQuarantine", {});
  const onShelf = r.shelf.reduce((n, s) => n + s.qty, 0);
  const wards = new Set(r.recipients.map((x) => x.ward.split(" · ")[0])).size;
  const isQ = !!quarantined[r.batch];

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="space-y-4" data-testid="recall-results">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Patients who received it" value={r.recipients.length} sub={`Across ${wards} ward${wards > 1 ? "s" : ""}, from dispensing records`} icon={Users} tone="danger" />
        <StatTile label="Still on shelves" value={`${num(onShelf)} ${r.shelf[0].unit}`} sub={`${r.shelf.length} location${r.shelf.length > 1 ? "s" : ""} · ${isQ ? "quarantined" : "to quarantine"}`} icon={Boxes} tone={isQ ? "success" : "warning"} />
        <StatTile label="Doctors to inform" value={new Set(r.recipients.map((x) => byId.get(x.patientId)?.doctor)).size} sub="One notice, with each doctor's own patients" icon={BellRing} tone="info" />
        <StatTile
          label="Time to trace"
          value={
            <span className="flex items-center gap-2">
              4 sec <Illustrative />
            </span>
          }
          sub="Against about 2 days from paper registers"
          icon={Timer}
          tone="brand"
        />
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <Panel title={`Patients who received batch ${r.batch}`} description={`${r.item} · one row per patient, newest first`} flush data-testid="recall-patients">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-4">Patient</TableHead>
                  <TableHead>Ward</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="hidden sm:table-cell">Quantity</TableHead>
                  <TableHead className="pr-4">Dispensed by</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {r.recipients.map((x) => {
                  const p = byId.get(x.patientId);
                  return (
                    <TableRow key={x.patientId} data-testid="recall-row">
                      <TableCell className="py-2.5 pl-4">
                        <span className="flex items-center gap-2.5">
                          <Avatar name={p?.name ?? x.patientId} size="sm" />
                          <span className="min-w-0">
                            <PatientLink id={x.patientId} name={p?.name} className="text-[13px] font-medium" />
                            <span className="block text-[11px] text-muted-foreground">{p?.doctor}</span>
                          </span>
                        </span>
                      </TableCell>
                      <TableCell className="text-[13px]">{x.ward}</TableCell>
                      <TableCell>
                        <p className="tabular text-[13px]">{fmtDate(x.at)}</p>
                        <p className="tabular text-[11px] text-muted-foreground">{fmtTime(x.at)}</p>
                      </TableCell>
                      <TableCell className="tabular hidden text-[13px] sm:table-cell">{x.qty}</TableCell>
                      <TableCell className="pr-4 text-[13px] text-muted-foreground">{x.dispensedBy}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Panel>

          <Panel
            title="Stock still on the shelf"
            description="Move every unit of this batch to the quarantine cage."
            flush
            data-testid="recall-shelf"
            action={
              isQ ? (
                <StatusPill tone="success" icon={Check} size="md">
                  Quarantined at {fmtTime(quarantined[r.batch])}
                </StatusPill>
              ) : (
                <Button
                  size="lg"
                  data-testid="recall-quarantine"
                  onClick={() => {
                    setQuarantined((prev) => ({ ...prev, [r.batch]: new Date().toISOString() }));
                    useDemo.getState().addAudit({ action: "acknowledged", targetId: `recall-${r.batch}`, target: `Recall · batch ${r.batch}`, sources: ["Pharmacy stock register"], note: `${num(onShelf)} ${r.shelf[0].unit} quarantined in ${r.shelf.length} locations` });
                    toast({ kind: "info", title: "Batch quarantined", body: `${num(onShelf)} ${r.shelf[0].unit} blocked from dispensing in ${r.shelf.length} locations.` });
                  }}
                >
                  <Ban /> Quarantine all {num(onShelf)}
                </Button>
              )
            }
          >
            <ul className="divide-y divide-border/70">
              {r.shelf.map((s) => (
                <li key={s.location} className="flex items-center gap-3 px-4 py-2.5">
                  <span className="min-w-0 flex-1 text-[13px]">{s.location}</span>
                  <span className="tabular text-[13px] font-medium">
                    {num(s.qty)} <span className="text-[11px] font-normal text-muted-foreground">{s.unit}</span>
                  </span>
                  {isQ ? (
                    <StatusPill tone="neutral" icon={Ban}>
                      Quarantined
                    </StatusPill>
                  ) : (
                    <StatusPill tone="warning">On shelf</StatusPill>
                  )}
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <AIDraftCard
          key={r.draftId}
          request={{ kind: "message", draftId: r.draftId }}
          title="Recall notice"
          subtitle={`Batch ${r.batch} · for the treating doctors and the case worker`}
          noun="recall notice"
          recordSources={["Dispensing records", "Pharmacy stock register", "Regulator alert"]}
          approveLabel="Approve and send"
          trackEvents={["recall.traced"]}
          onApproved={() => {
            const demo = useDemo.getState();
            demo.addTask({ toCohort: "doctor", text: `Recall: ${r.recipients.length} of your inpatients received ${r.item}, batch ${r.batch}. Please review each and record it in the case sheet.`, patientId: r.recipients[0].patientId });
            demo.addTask({ toCohort: "caseworker", text: `Recall of ${r.item} batch ${r.batch}: ${r.recipients.length} inpatients affected. Doctors are reviewing; inform families only where the doctor confirms.` });
            for (const x of r.recipients) demo.addTimeline(x.patientId, `Recall notice sent: received ${r.item}, batch ${r.batch}. Treating doctor asked to review.`);
            toast({ kind: "task", title: "Recall notice sent", body: "Doctors and the case worker have it in their inboxes. Each patient's timeline is updated." });
          }}
        />
      </div>
    </motion.div>
  );
}

export default function RecallPage() {
  const suggestions = useQuery("pharmacy:recallSuggestions", () => pharmacyApi.recallSuggestions());
  const [batch, setBatch] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const trace = async (b: string) => {
    const value = b.trim();
    if (!value || loading) return;
    setBatch(value);
    setLoading(true);
    setResult(null);
    const found = await pharmacyApi.traceBatch(value);
    setResult({ batch: value.toUpperCase(), found });
    setLoading(false);
  };

  return (
    <div>
      <PageHeader title="Recall tracer" description="Every dispensing record carries the batch number. Enter a batch to see every patient who received it, what is still on the shelf, and a notice ready for the doctors and the case worker." />

      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-danger/25 bg-danger-soft/40 px-4 py-3" data-testid="recall-alert">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-danger-soft text-danger">
          <BellRing aria-hidden className="size-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold text-foreground">New regulator alert: paracetamol infusion, batch PCM-2291</p>
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">Found by the drug-alerts crawler {timeAgo(new Date(Date.now() - 2 * 3600_000))} (Connected sources). One batch recalled for visible particles in some bottles.</p>
        </div>
        <Button size="lg" onClick={() => trace("PCM-2291")} data-testid="recall-alert-trace">
          <Radar /> Trace this batch
        </Button>
      </div>

      <Panel className="mb-4">
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            trace(batch);
          }}
        >
          <div className="min-w-0 flex-1 basis-64">
            <label htmlFor="batch" className="text-xs font-medium text-muted-foreground">
              Batch number
            </label>
            <div className="relative mt-1.5">
              <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="batch" value={batch} onChange={(e) => setBatch(e.target.value)} placeholder="e.g. PCM-2291" autoComplete="off" className="tabular h-10 pl-9 font-mono text-sm uppercase placeholder:normal-case" data-testid="recall-input" />
            </div>
          </div>
          <Button type="submit" size="lg" className="h-10 px-5" disabled={!batch.trim() || loading} data-testid="recall-trace">
            <Radar /> {loading ? "Tracing…" : "Trace batch"}
          </Button>
        </form>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-muted-foreground">Try</span>
          {suggestions?.map((s) => (
            <button key={s.batch} type="button" onClick={() => trace(s.batch)} data-testid="recall-chip" className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-xs transition-colors hover:border-brand/40 hover:bg-brand-soft/40">
              <span className="tabular font-mono font-medium text-foreground">{s.batch}</span>
              <span className="text-muted-foreground">{s.item}</span>
            </button>
          ))}
          <button type="button" onClick={() => trace("XYZ-0000")} className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted">
            <span className="tabular font-mono">XYZ-0000</span> a batch we never stocked
          </button>
        </div>
      </Panel>

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center justify-center gap-3 rounded-xl border border-dashed border-border px-6 py-14 text-sm text-muted-foreground" data-testid="recall-loading">
            <span className="relative grid size-8 place-items-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-brand/20" />
              <Radar aria-hidden className="size-5 text-brand" />
            </span>
            Searching dispensing records, ward stock and returns for batch <span className="tabular font-mono font-medium text-foreground">{batch.toUpperCase()}</span>…
          </motion.div>
        ) : result?.found ? (
          <Results key={result.found.batch} r={result.found} />
        ) : result ? (
          <motion.div key="none" data-testid="recall-empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <EmptyState icon={SearchX} title={`No patients received batch ${result.batch}`} body="No dispensing record, ward stock or return note carries this batch number. Check the number on the regulator's notice, or try another batch." className="bg-card py-14" />
          </motion.div>
        ) : (
          <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <EmptyState icon={Radar} title="Enter a batch number to start" body="The trace covers inpatient and OPD dispensing, ward medicine rooms and sub-stores." className="bg-card py-14" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
