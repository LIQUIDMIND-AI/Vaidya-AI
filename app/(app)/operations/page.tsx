"use client";

// FLOW-01 to FLOW-05: Operations command centre. Flow Master: the bed board, the ER queue and
// OT list, the 48-hour forecast and the surge drills, on one screen.

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarRange, ChevronDown, CircleHelp, GraduationCap, LayoutGrid, Target } from "lucide-react";
import { MissionRow, TaskInbox, WorkspaceHeader } from "@/components/game/home";
import { Drill } from "@/components/operations/drill";
import { Forecast } from "@/components/operations/forecast";
import { LiveBoard } from "@/components/operations/live-board";
import { FlowLeague, HowPointsWork } from "@/components/operations/scoring";
import { Button } from "@/components/ui/button";
import { useQuery } from "@/lib/adapters/hooks";
import { opsApi } from "@/lib/adapters/operations";
import { useDemo } from "@/lib/store/demo";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "live", label: "Live board", icon: LayoutGrid },
  { id: "forecast", label: "Forecast", icon: CalendarRange },
  { id: "drill", label: "Drill", icon: GraduationCap },
] as const;
type TabId = (typeof TABS)[number]["id"];

export default function OperationsPage() {
  const [tab, setTab] = useState<TabId>("live");
  const [missions, setMissions] = useState(false);
  const [rules, setRules] = useState(false);
  const er = useQuery("ops:er", () => opsApi.erQueue());
  const placed = useDemo((s) => s.kv["ops:placed"]) as Record<string, { erId: string }> | undefined;
  const waiting = (er?.length ?? 0) - Object.keys(placed ?? {}).length;

  // Deep link for presenters: /operations?tab=drill
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tab");
    if (t && TABS.some((x) => x.id === t)) setTab(t as TabId);
  }, []);

  return (
    <div>
      <WorkspaceHeader waiting={Math.max(0, waiting)} waitingLabel="Waiting for a bed" waitingHint="ER patients" missions={false} subtitle="Flow Master: every bed, the ER queue and today's OT list on one board." />

      <div className="-mt-2 mb-3 flex flex-wrap items-center gap-2">
        <div role="tablist" aria-label="Flow Master views" className="flex items-center rounded-lg border border-border bg-card p-0.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              data-testid={`tab-${t.id}`}
              onClick={() => setTab(t.id)}
              className={cn("flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring", tab === t.id ? "bg-brand text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}
            >
              <t.icon aria-hidden className="size-3.5" />
              {t.label}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="lg" onClick={() => setMissions((m) => !m)} aria-expanded={missions} data-testid="toggle-missions">
            <Target /> Missions <ChevronDown className={cn("transition-transform", missions && "rotate-180")} />
          </Button>
          <Button variant="outline" size="lg" onClick={() => setRules(true)} data-testid="open-rules">
            <CircleHelp /> How points work
          </Button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {missions && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }} className="overflow-hidden">
            <MissionRow className="pb-3" />
          </motion.div>
        )}
      </AnimatePresence>

      {tab === "live" && (
        <div className="space-y-3">
          <LiveBoard />
          <FlowLeague />
          <TaskInbox />
        </div>
      )}
      {tab === "forecast" && <Forecast />}
      {tab === "drill" && <Drill />}

      <HowPointsWork open={rules} onOpenChange={setRules} />
    </div>
  );
}
