"use client";

// CW-01: Case workers home: discharge readiness board.

import { DischargeBoard, WaitingByTeam, useDischargeBoard } from "@/components/caseworker/discharge-board";
import { TaskInbox, WorkspaceHeader } from "@/components/game/home";

export default function CaseworkerHome() {
  const { cases } = useDischargeBoard();
  const ready = cases?.filter((c) => c.column === "ready").length ?? 0;
  const blocked = cases?.filter((c) => c.column === "blocked").length ?? 0;
  return (
    <div>
      <WorkspaceHeader
        waiting={ready + blocked}
        waitingLabel="Discharges in progress"
        waitingHint={`${ready} ready to confirm · ${blocked} blocked`}
        subtitle="Every discharge in one place, with who it is waiting on. Other teams' work shows up here the moment they finish it."
      />
      <DischargeBoard />
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <WaitingByTeam cases={cases ?? []} />
        <TaskInbox />
      </div>
    </div>
  );
}
