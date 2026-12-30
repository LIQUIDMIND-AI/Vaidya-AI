"use client";

// FR-16: weekly league table by department.

import { ShieldCheck } from "lucide-react";
import { LeagueTable } from "@/components/game/league";
import { PageHeader, Panel } from "@/components/kit";

export default function LeaguePage() {
  return (
    <>
      <PageHeader title="Department league" description="A weekly table by department. It ranks teams on checked, safe use of AI. No individual is ever ranked, and nothing here counts patients or speed." />
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
        <LeagueTable />
        <Panel
          title={
            <span className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-brand" /> How the league stays safe
            </span>
          }
        >
          <ul className="space-y-3 text-[13px] leading-relaxed text-muted-foreground">
            <li>
              <span className="font-medium text-foreground">Team averages. </span>A large department cannot win on headcount: the score is XP per active staff member.
            </li>
            <li>
              <span className="font-medium text-foreground">Team mission bonuses. </span>When a whole team finishes its weekly mission, such as every operation completed, it adds a fixed bonus.
            </li>
            <li>
              <span className="font-medium text-foreground">Individuals stay private. </span>Each person sees their own progress on My progress, and nowhere else.
            </li>
            <li>
              <span className="font-medium text-foreground">No volume. </span>XP comes from reviewing, correcting and learning, never from patients seen or time taken.
            </li>
          </ul>
        </Panel>
      </div>
    </>
  );
}
