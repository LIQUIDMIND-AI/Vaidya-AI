"use client";

// STOCK-02: Implant vault. Every high-value implant by serial number, with its consignment vendor
// and where it stands: in stock → used in OT → billed → reported to vendor. A unit that was used
// but is not yet billed and reported is "unreconciled" and is flagged until the keeper closes it.
// The "used" step is the shared fact K.implantStatus(serial), written by the surgeon's OT scan.

import { useMemo, useState } from "react";
import { Check, FileText, LockKeyhole, ReceiptIndianRupee, ScanLine, Send, TriangleAlert, type LucideIcon } from "lucide-react";
import { Panel, StatTile, StatusPill } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { IMPLANT_KINDS, IMPLANT_STEPS, type ImplantStatus, type ImplantUnit } from "@/data/stores";
import { usePatients, useQuery } from "@/lib/adapters/hooks";
import { storesApi } from "@/lib/adapters/stores";
import { fmtDate, inr, timeAgo } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { K } from "@/lib/store/keys";
import { cn } from "@/lib/utils";

const ORDER: ImplantStatus[] = ["stock", "used", "billed", "reported"];
const rank = (s: unknown) => Math.max(0, ORDER.indexOf(s as ImplantStatus));
const STEP_ICON: Record<ImplantStatus, LucideIcon> = { stock: LockKeyhole, used: ScanLine, billed: ReceiptIndianRupee, reported: Send };

/** Steps the stores desk has closed here (billed / reported), kept apart from the OT scan fact. */
type Progress = Record<string, { status: "billed" | "reported"; at: string }>;

export interface LiveImplant extends ImplantUnit {
  live: ImplantStatus;
  /** Scanned in OT during this demo session (the shared fact), not in the seed data. */
  scannedNow: boolean;
}

export function useLiveImplants(): LiveImplant[] | undefined {
  const units = useQuery("stores:implants", () => storesApi.implants());
  const kv = useDemo((s) => s.kv);
  return useMemo(() => {
    const progress = (kv["stores:implantProgress"] as Progress | undefined) ?? {};
    return units?.map((u) => {
      const shared = kv[K.implantStatus(u.serial)];
      const live = ORDER[Math.max(rank(u.status), rank(shared), rank(progress[u.serial]?.status))];
      return { ...u, live, scannedNow: rank(shared) > rank(u.status) };
    });
  }, [units, kv]);
}

export const isUnreconciled = (u: LiveImplant) => u.live === "used" || u.live === "billed";

export function ImplantVault() {
  const units = useLiveImplants();
  const patients = usePatients();
  const [, setProgress] = useShared<Progress>("stores:implantProgress", {});
  const [onlyOpen, setOnlyOpen] = useState(false);

  if (!units) return <Skeleton className="h-96 w-full rounded-xl" />;

  const open = units.filter(isUnreconciled);
  const inStock = units.filter((u) => u.live === "stock");
  const closed = units.filter((u) => u.live === "reported");
  const nameOf = (u: ImplantUnit) => (u.patientId ? patients.find((p) => p.id === u.patientId)?.name : u.patientName);

  const advance = (u: LiveImplant) => {
    const next = u.live === "used" ? "billed" : "reported";
    setProgress((p) => ({ ...p, [u.serial]: { status: next, at: new Date().toISOString() } }));
    const who = nameOf(u) ?? "the patient";
    const d = useDemo.getState();
    if (next === "billed") {
      d.addAudit({ action: "acknowledged", targetId: u.serial, target: `Implant ${u.serial}`, sources: ["OT implant log", "Patient bill"], note: `Matched to the bill of ${who}: ${inr(u.value)}` });
      if (u.patientId) d.addTimeline(u.patientId, `Implant ${u.serial} (${u.name}) added to the bill by stores`, { refId: u.serial });
      toast({ kind: "info", title: "Added to the patient's bill", body: `${u.name}, ${inr(u.value)}. One step left: report the use to ${u.vendor}.` });
    } else {
      d.addAudit({ action: "sent", targetId: u.serial, target: `Implant ${u.serial}`, sources: ["OT implant log", "Patient bill", "Consignment register"], note: `Use reported to ${u.vendor}. Used = billed = reported` });
      useGame.getState().track("implant.reconciled");
      useGame.getState().award("careAction", "Reconciled an implant", { refId: u.serial, once: true });
      toast({ kind: "info", title: "Implant reconciled", body: `Used, billed and reported to ${u.vendor}. A replacement unit has been requested on consignment.` });
    }
  };

  return (
    <div className="space-y-4" data-testid="implant-vault">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Units in the vault" value={inStock.length} sub={`${inr(inStock.reduce((n, u) => n + u.value, 0), { compact: true })} on consignment`} icon={LockKeyhole} tone="brand" />
        <StatTile label="Unreconciled" value={open.length} sub={open.length ? `${inr(open.reduce((n, u) => n + u.value, 0), { compact: true })} used but not closed` : "Used = billed = reported"} icon={TriangleAlert} tone={open.length ? "warning" : "success"} hint="A unit is unreconciled when it has been used in OT but is not yet both on the patient's bill and reported to the consignment vendor." />
        <StatTile label="Reconciled this month" value={closed.length} sub="Used, billed and reported" icon={Check} tone="success" />
        <StatTile label="Full Trace" value={`${Math.round((closed.length / Math.max(1, closed.length + open.length)) * 100)}%`} sub="of used implants fully reconciled" icon={ScanLine} tone="info" hint="Reconciled units ÷ all units used. The weekly mission needs 100%." />
      </div>

      {open.length > 0 && (
        <Panel
          title={`Needs reconciling (${open.length})`}
          description="These units have left the vault. Each one must be on the patient's bill and reported to the vendor."
          className="border-warning/40"
          flush
          data-testid="unreconciled"
        >
          <ul className="divide-y divide-border/70">
            {open.map((u) => (
              <UnitRow key={u.serial} u={u} name={nameOf(u)} onAdvance={() => advance(u)} highlight />
            ))}
          </ul>
        </Panel>
      )}

      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">All units by type</h2>
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          <input type="checkbox" className="size-3.5 accent-[var(--brand)]" checked={onlyOpen} onChange={(e) => setOnlyOpen(e.target.checked)} /> Hide units still in stock
        </label>
      </div>

      {IMPLANT_KINDS.map((k) => {
        const list = units.filter((u) => u.kind === k.id && (!onlyOpen || u.live !== "stock"));
        if (!list.length) return null;
        const all = units.filter((u) => u.kind === k.id);
        return (
          <Panel key={k.id} title={k.label} description={`Consignment vendor: ${k.vendor} · ${all.filter((u) => u.live === "stock").length} of ${all.length} in stock`} flush>
            <ul className="divide-y divide-border/70">
              {list.map((u) => (
                <UnitRow key={u.serial} u={u} name={nameOf(u)} onAdvance={() => advance(u)} />
              ))}
            </ul>
          </Panel>
        );
      })}
    </div>
  );
}

function UnitRow({ u, name, onAdvance, highlight }: { u: LiveImplant; name?: string; onAdvance: () => void; highlight?: boolean }) {
  const open = isUnreconciled(u);
  return (
    <li className={cn("grid items-center gap-x-4 gap-y-2 px-4 py-3 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,19rem)_9.5rem]", highlight && "bg-warning-soft/30")} data-testid="implant-row" data-serial={u.serial} data-status={u.live}>
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2">
          <span className="tabular text-[13px] font-semibold">{u.serial}</span>
          {open && !highlight && <StatusPill tone="warning">Unreconciled</StatusPill>}
          {u.scannedNow && (
            <StatusPill tone="info" icon={ScanLine}>
              Scanned in OT today
            </StatusPill>
          )}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {u.name} · <span className="tabular">{inr(u.value)}</span>
        </p>
      </div>

      <div className="min-w-0 text-xs text-muted-foreground">
        {name ? (
          <>
            <p className="text-[13px] text-foreground">{u.patientId ? <PatientLink id={u.patientId} name={name} /> : name}</p>
            <p className="truncate">
              {u.live === "stock" ? u.reservedFor : (u.procedure ?? u.reservedFor?.replace("Today's OT list: ", "Used in OT: "))}
              {u.usedAt && u.live !== "stock" && <> · {Date.now() - Date.parse(u.usedAt) > 36 * 3_600_000 ? fmtDate(u.usedAt) : timeAgo(u.usedAt)}</>}
            </p>
          </>
        ) : (
          <p>Not assigned to a patient</p>
        )}
      </div>

      <Steps status={u.live} />

      <div className="flex justify-start lg:justify-end">
        {u.live === "used" ? (
          <Button size="lg" onClick={onAdvance} data-testid="implant-bill">
            <FileText /> Match to bill
          </Button>
        ) : u.live === "billed" ? (
          <Button size="lg" onClick={onAdvance} data-testid="implant-report">
            <Send /> Report to vendor
          </Button>
        ) : u.live === "reported" ? (
          <StatusPill tone="success" icon={Check}>
            Reconciled
          </StatusPill>
        ) : (
          <StatusPill tone="neutral" icon={LockKeyhole}>
            {u.reservedFor ? "Reserved" : "In the vault"}
          </StatusPill>
        )}
      </div>
    </li>
  );
}

function Steps({ status }: { status: ImplantStatus }) {
  const at = ORDER.indexOf(status);
  return (
    <ol className="flex items-start" aria-label={`Status: ${IMPLANT_STEPS[at].label}`}>
      {IMPLANT_STEPS.map((s, i) => {
        const I = STEP_ICON[s.id];
        const done = i < at || (i === at && (at === 0 || at === 3));
        const current = i === at && !done;
        return (
          <li key={s.id} className="relative flex flex-1 flex-col items-center gap-1 text-center">
            {i > 0 && <span aria-hidden className={cn("absolute top-3 right-1/2 h-0.5 w-full -translate-y-1/2", i <= at ? "bg-brand" : "bg-border")} />}
            <span className={cn("relative z-10 grid size-6 place-items-center rounded-full border", done ? "border-brand bg-brand text-primary-foreground" : current ? "border-warning bg-warning-soft text-warning" : "border-border bg-card text-muted-foreground/60")}>
              {done && i < at ? <Check aria-hidden className="size-3.5" /> : <I aria-hidden className="size-3.5" />}
            </span>
            <span className={cn("text-[10.5px] leading-tight", i <= at ? "font-medium text-foreground" : "text-muted-foreground")}>{s.label}</span>
          </li>
        );
      })}
    </ol>
  );
}
