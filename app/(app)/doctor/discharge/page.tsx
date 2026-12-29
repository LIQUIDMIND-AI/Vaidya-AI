"use client";

// DOC-04: Discharge summaries. Inpatients marked "likely discharge today" at the ward round,
// each with a summary Vaidya has drafted from the case sheet, labs and medication chart.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { BedDouble, FileOutput } from "lucide-react";
import { Loading, PatientName, useSpecialty, useSummarySigned } from "@/components/doctor/shared";
import { EmptyState, PageHeader, Panel, StatusPill } from "@/components/kit";
import { payerLabel } from "@/components/patient/patient-drawer";
import { Button } from "@/components/ui/button";
import { specialtyLabels } from "@/data/personas";
import { doctorApi, type InpatientRow } from "@/lib/adapters/doctor";
import { useQuery } from "@/lib/adapters/hooks";

export default function DischargeListPage() {
  const [specialty] = useSpecialty();
  const home = useQuery(`doctor:home:${specialty}`, () => doctorApi.home(specialty));
  const signed = useSummarySigned(home?.inpatients);
  const likely = (home?.inpatients ?? []).filter((r) => r.likelyDischarge);
  const others = (home?.inpatients ?? []).filter((r) => !r.likelyDischarge);
  const waiting = likely.filter((r) => !signed[r.patientId]).length;

  return (
    <div data-testid="discharge-list">
      <PageHeader
        eyebrow={`${specialtyLabels[specialty]} · ${home?.doctor ?? ""}`}
        title="Discharge summaries"
        description="Patients marked fit for discharge at this morning's ward round. Vaidya drafts each summary from the case sheet, lab results and medication chart; you check it and sign."
        actions={
          <StatusPill tone={waiting ? "warning" : "success"} size="md">
            {waiting ? `${waiting} waiting for your signature` : "All summaries signed"}
          </StatusPill>
        }
      />
      {!home ? (
        <Loading rows={4} />
      ) : (
        <div className="space-y-5">
          <Panel title={`Likely discharge today · ${likely.length}`} description="The hospital's rule is to sign within 2 hours of the discharge decision, so paperwork and the final bill can start." flush>
            {likely.length === 0 ? (
              <EmptyState title="No discharges planned today" body="Nobody was marked fit for discharge at the ward round." className="border-0" />
            ) : (
              <ul className="divide-y divide-border/70">
                {likely.map((r) => (
                  <Row key={r.patientId} row={r} signed={signed[r.patientId]} />
                ))}
              </ul>
            )}
          </Panel>
          {others.length > 0 && (
            <Panel title={`Other inpatients · ${others.length}`} description="Not marked for discharge yet. You can open a preparation draft; it cannot be signed until the patient is marked fit at a ward round." flush>
              <ul className="divide-y divide-border/70">
                {others.map((r) => (
                  <Row key={r.patientId} row={r} signed={false} />
                ))}
              </ul>
            </Panel>
          )}
        </div>
      )}
    </div>
  );
}

function Row({ row: r, signed }: { row: InpatientRow; signed: boolean }) {
  const router = useRouter();
  const href = `/doctor/discharge/${r.patientId}`;
  return (
    <li data-testid="discharge-row" onClick={() => router.push(href)} className="grid cursor-pointer grid-cols-[3.6rem_minmax(0,1fr)_auto] items-center gap-x-3 px-4 py-3 transition-colors hover:bg-surface">
      <div className="leading-tight">
        <p className="flex items-center gap-1 text-xs font-semibold">
          <BedDouble aria-hidden className="size-3.5 text-muted-foreground" />
          <span className="tabular">{r.patient.bed}</span>
        </p>
        <p className="mt-0.5 text-[10.5px] text-muted-foreground">Day {r.day}</p>
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <PatientName patient={r.patient} className="text-[13px]" />
          <span className="text-[11px] text-muted-foreground">
            {r.patient.age} {r.patient.sex} · {r.patient.ward} · {payerLabel(r.patient)}
          </span>
          {signed ? (
            <StatusPill tone="success">Summary signed</StatusPill>
          ) : r.likelyDischarge ? (
            <StatusPill tone="warning" icon={FileOutput}>
              Draft ready to check
            </StatusPill>
          ) : null}
        </div>
        <p className="mt-0.5 truncate text-xs text-foreground/85">{r.patient.diagnosis}</p>
        <p className="truncate text-[11px] text-muted-foreground">Ward round: {r.round}</p>
      </div>
      <Button asChild size="lg" variant={r.likelyDischarge && !signed ? "default" : "outline"} onClick={(e) => e.stopPropagation()}>
        <Link href={href}>{signed ? "View summary" : r.likelyDischarge ? "Review and sign" : "Open draft"}</Link>
      </Button>
    </li>
  );
}
