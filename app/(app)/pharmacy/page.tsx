"use client";

// PH-01: Prescription queue (pharmacy home).

import Link from "next/link";
import { ClipboardList, Hourglass, PackageCheck, PackageSearch, Radar, ShieldCheck, Ship, ThumbsUp } from "lucide-react";
import { WorkspaceHeader, TaskInbox } from "@/components/game/home";
import { Illustrative, Panel, Sparkline, StatTile, StatusPill } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { RxQueue } from "@/components/pharmacy/rx-queue";
import { RX_DISPENSED_KEY, RX_FLAGS_KEY, type FlagResolution } from "@/components/pharmacy/rx-meta";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery, usePatient } from "@/lib/adapters/hooks";
import { pharmacyApi } from "@/lib/adapters/pharmacy";
import { timeAgo } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { K } from "@/lib/store/keys";

function DischargeMedRow({ patientId, items, requestedBy, requestedAt, note }: { patientId: string; items: number; requestedBy: string; requestedAt: string; note: string }) {
  const patient = usePatient(patientId);
  const [ready, setReady] = useShared(K.dischargeMeds(patientId), false);
  return (
    <li className="flex flex-wrap items-center gap-3 px-4 py-3" data-testid="discharge-meds-row">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
        <PackageCheck aria-hidden className="size-[18px]" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[13px]">
          <PatientLink id={patientId} name={patient?.name} className="font-medium" /> <span className="text-muted-foreground">· {items} medicines to pack</span>
        </p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          {note} · asked by {requestedBy}, {timeAgo(requestedAt)}
        </p>
      </div>
      {ready ? (
        <StatusPill tone="success" size="md">
          Ready · ward told
        </StatusPill>
      ) : (
        <Button
          size="lg"
          data-testid="discharge-meds-ready"
          onClick={() => {
            setReady(true);
            useDemo.getState().addTimeline(patientId, "Discharge medicines packed and ready at the pharmacy; ward informed");
            useDemo.getState().addTask({ toCohort: "nurse", patientId, text: `Discharge medicines for ${patient?.name} are ready at the pharmacy counter` });
            toast({ kind: "task", title: "Discharge medicines ready", body: "The ward and the discharge board can see it now." });
          }}
        >
          Mark ready
        </Button>
      )}
    </li>
  );
}

const shortcuts = [
  { href: "/pharmacy/stock", icon: PackageSearch, label: "Stock & expiry", text: "5 near expiry · 3 running low" },
  { href: "/pharmacy/procurement", icon: Ship, label: "Imports desk", text: "4 imported lines to review" },
  { href: "/pharmacy/recall", icon: Radar, label: "Recall tracer", text: "1 new regulator alert" },
];

export default function PharmacyHome() {
  const prescriptions = useQuery("pharmacy:rx", () => pharmacyApi.prescriptions());
  const flags = useQuery("pharmacy:flags", () => pharmacyApi.flags());
  const stats = useQuery("pharmacy:alertStats", () => pharmacyApi.alertStats());
  const discharge = useQuery("pharmacy:dischargeMeds", () => pharmacyApi.dischargeMedRequests());
  const [res] = useShared<Record<string, FlagResolution>>(RX_FLAGS_KEY, {});
  const [dispensed] = useShared<Record<string, string>>(RX_DISPENSED_KEY, {});

  const allFlags = Object.values(flags ?? {}).flat();
  const openAlerts = allFlags.filter((f) => !res[f.id]).length;
  const toDispense = (prescriptions?.length ?? 10) - Object.keys(dispensed).length;

  return (
    <div>
      <WorkspaceHeader
        waiting={flags ? openAlerts : 5}
        waitingLabel="Alerts waiting for you"
        waitingHint={openAlerts ? `on ${new Set(allFlags.filter((f) => !res[f.id]).map((f) => f.id.split("-f")[0])).size} prescriptions` : "all resolved"}
        subtitle="Vaidya reads every prescription and checks it. You decide what happens to each alert."
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Prescriptions to dispense" value={toDispense} sub={`${prescriptions?.filter((r) => r.source === "photo").length ?? 3} handwritten, read from photos`} icon={ClipboardList} tone="brand" />
        <StatTile label="Open alerts" value={flags ? openAlerts : "–"} sub={openAlerts ? "Dispensing waits until each is resolved" : "Nothing is holding up the queue"} icon={ShieldCheck} tone={openAlerts ? "danger" : "success"} />
        <StatTile
          label="Alert acceptance rate"
          value={
            <span className="flex items-center gap-2">
              {stats?.acceptanceRate ?? 72}% <Illustrative />
            </span>
          }
          sub={`Target: above ${stats?.target ?? 60}%. Alerts are kept few and useful.`}
          icon={ThumbsUp}
          tone="success"
          hint="Share of alerts where the pharmacist or doctor changed the order or confirmed the check was needed. If it falls below 60%, the alert rules are reviewed with the pharmacists so staff do not learn to ignore them."
        >
          <Sparkline data={stats?.last30 ?? [70, 72]} tone="success" height={24} />
        </StatTile>
        <StatTile
          label="Errors intercepted this month"
          value={
            <span className="flex items-center gap-2">
              {stats?.intercepted ?? 19} <Illustrative />
            </span>
          }
          sub={`${stats?.alertsPer100Rx ?? 6.4} alerts per 100 prescriptions`}
          icon={Hourglass}
          tone="info"
        />
      </div>

      {prescriptions ? <RxQueue prescriptions={prescriptions} flags={flags} /> : <Skeleton className="h-96 w-full rounded-xl" />}

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <Panel title="Discharge medicines" description="Marking these ready moves the patient forward on the case worker's discharge board." flush data-testid="discharge-meds">
            <ul className="divide-y divide-border/70">{discharge?.map((d) => <DischargeMedRow key={d.patientId} {...d} />)}</ul>
          </Panel>
          <div className="grid gap-3 sm:grid-cols-3">
            {shortcuts.map((s) => (
              <Link key={s.href} href={s.href} className="group rounded-xl border border-border bg-card p-3.5 transition-colors hover:border-brand/40 hover:bg-brand-soft/30">
                <s.icon aria-hidden className="size-4 text-brand" />
                <p className="mt-2 text-[13px] font-medium text-foreground">{s.label}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">{s.text}</p>
              </Link>
            ))}
          </div>
        </div>
        <TaskInbox />
      </div>
    </div>
  );
}
