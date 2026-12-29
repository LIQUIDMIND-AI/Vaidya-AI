"use client";

// DOC-01: Doctor home (today's OPD list, inpatients, notes and summaries waiting for sign-off).
// DOC-05: Ask Vaidya prompts. SPEC-01: specialty switcher, driven by `?specialty=`.
// SPEC-02 to SPEC-08: one widget per specialty.

import { Suspense, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { AskPrompts, InpatientPanel, NoPatients, NotesToSignCard, OpdPanel, selectSpecialty, SpecialtySwitcher, SummariesWaitingCard } from "@/components/doctor/home";
import { Loading, useOpdStatuses, useSpecialty, useSummarySigned } from "@/components/doctor/shared";
import { CardiologyWidget } from "@/components/doctor/widgets/cardiology";
import { EntWidget } from "@/components/doctor/widgets/ent";
import { GastroWidget } from "@/components/doctor/widgets/gastro";
import { NephrologyWidget } from "@/components/doctor/widgets/nephrology";
import { NeurologyWidget } from "@/components/doctor/widgets/neurology";
import { OrthoWidget } from "@/components/doctor/widgets/ortho";
import { PulmonologyWidget } from "@/components/doctor/widgets/pulmonology";
import { TaskInbox, WorkspaceHeader } from "@/components/game/home";
import { usePersona } from "@/components/shell/app-shell";
import { specialtyLabels } from "@/data/personas";
import { doctorApi } from "@/lib/adapters/doctor";
import { useQuery } from "@/lib/adapters/hooks";
import type { Specialty } from "@/lib/types";

const widgets: Partial<Record<Specialty, () => React.ReactNode>> = {
  cardiology: CardiologyWidget,
  pulmonology: PulmonologyWidget,
  nephrology: NephrologyWidget,
  gastroenterology: GastroWidget,
  ent: EntWidget,
  neurology: NeurologyWidget,
  orthopaedics: OrthoWidget,
};

const isSpecialty = (s: string | null): s is Specialty => !!s && s in specialtyLabels;

export default function Page() {
  return (
    <Suspense fallback={<Loading rows={6} />}>
      <DoctorHome />
    </Suspense>
  );
}

function DoctorHome() {
  const persona = usePersona();
  const param = useSearchParams().get("specialty");
  const [current] = useSpecialty();
  const canSwitch = persona.cohort === "doctor" || persona.id === "meera";

  // The link decides the view: `/doctor?specialty=nephrology` opens the nephrology view and the
  // persona follows it. Applied once per link change, so the switcher itself stays in charge.
  const applied = useRef<string | null>(null);
  useEffect(() => {
    if (!canSwitch || !isSpecialty(param) || applied.current === param) return;
    applied.current = param;
    selectSpecialty(param);
  }, [param, canSwitch]);

  const pendingLink = canSwitch && isSpecialty(param) && applied.current !== param && param !== current;
  const specialty: Specialty = pendingLink ? param : current;

  const home = useQuery(`doctor:home:${specialty}`, () => doctorApi.home(specialty));
  const statuses = useOpdStatuses(home?.opd);
  const signed = useSummarySigned(home?.inpatients);

  const toSign = (home?.opd ?? []).filter((r) => statuses[r.patientId] === "note-to-sign");
  const summaries = (home?.inpatients ?? []).filter((r) => r.likelyDischarge && !signed[r.patientId]);
  const waiting = toSign.length + summaries.length;
  const Widget = widgets[specialty];

  return (
    <div data-testid="doctor-home" data-specialty={specialty}>
      <WorkspaceHeader
        waiting={waiting}
        waitingHint={home ? `${toSign.length} ${toSign.length === 1 ? "note" : "notes"} · ${summaries.length} discharge ${summaries.length === 1 ? "summary" : "summaries"}` : undefined}
        subtitle={`${specialtyLabels[specialty]} view. Briefs are ready before each patient walks in; every note and summary waits for your sign-off.`}
      />
      <SpecialtySwitcher specialty={specialty} />

      {Widget && <Widget key={specialty} />}

      {!home ? (
        <Loading rows={6} />
      ) : (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="min-w-0 space-y-5">
            {home.opd.length ? <OpdPanel rows={home.opd} statuses={statuses} template={home.template} /> : <NoPatients what="OPD patients" />}
            {home.inpatients.length ? <InpatientPanel rows={home.inpatients} signed={signed} /> : <NoPatients what="inpatients" />}
          </div>
          <div className="grid min-w-0 gap-5 md:grid-cols-2 xl:grid-cols-1">
            <NotesToSignCard rows={toSign} />
            <SummariesWaitingCard rows={summaries} />
            <AskPrompts specialty={specialty} />
            <TaskInbox />
          </div>
        </div>
      )}
    </div>
  );
}
