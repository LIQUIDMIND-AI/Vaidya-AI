"use client";

// DIET-01: Screening list. DIET-02: Diet plan drafter. The dietician's home screen.

import { useMemo, useState } from "react";
import { ClipboardCheck, Clock, Salad, Soup } from "lucide-react";
import { PlanDrafter, type KitchenOrders } from "@/components/dietician/plan-drafter";
import { ScreeningList, useScreening } from "@/components/dietician/screening";
import { TaskInbox, WorkspaceHeader } from "@/components/game/home";
import { StatTile } from "@/components/kit";
import { dieticianApi } from "@/lib/adapters/dietician";
import { useQuery } from "@/lib/adapters/hooks";
import { useDemo, useShared } from "@/lib/store/demo";

export default function DieticianPage() {
  const rows = useScreening();
  const plans = useQuery("diet:plans", () => dieticianApi.plans());
  const drafts = useDemo((s) => s.drafts);
  const [orders] = useShared<KitchenOrders>("diet:kitchenOrders", {});
  const [selected, setSelected] = useState<string | null>(null);

  const planFor = useMemo(() => new Set((plans ?? []).map((p) => p.patientId)), [plans]);
  const overdue = (rows ?? []).filter((r) => r.state === "overdue").length;
  const due = (rows ?? []).filter((r) => r.state === "due").length;
  const done = (rows ?? []).filter((r) => r.state === "done").length;
  const plansOpen = (plans ?? []).filter((p) => !["approved", "edited", "rejected"].includes(drafts[p.draftId]?.status ?? "draft")).length;

  const openPlan = (patientId: string) => {
    setSelected(patientId);
    document.getElementById("diet-plans")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <WorkspaceHeader
        waiting={overdue + due + plansOpen}
        waitingHint={`${overdue + due} screenings · ${plansOpen} diet plans`}
        subtitle="Screen every admission within 24 hours. Plans are drafted from the labs, allergies and food habits on record, and nothing reaches the kitchen until you approve it."
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Screening overdue" value={overdue} sub="Past 24 hours since admission" icon={Clock} tone={overdue ? "danger" : "success"} />
        <StatTile label="Screening due" value={due} sub="Still inside the 24-hour window" icon={ClipboardCheck} tone="warning" />
        <StatTile label="Screened" value={done} sub={`of ${(rows ?? []).length} new admissions on the list`} icon={Salad} tone="success" />
        <StatTile label="Kitchen orders sent today" value={Object.keys(orders).length} sub={`${plansOpen} diet plans waiting for approval`} icon={Soup} tone="brand" />
      </div>

      <div className="space-y-6">
        <ScreeningList onDraftPlan={openPlan} planFor={planFor} />
        <PlanDrafter selected={selected} onSelect={setSelected} />
      </div>

      <TaskInbox className="mt-6" />
    </>
  );
}
