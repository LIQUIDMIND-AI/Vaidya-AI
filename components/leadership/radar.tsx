"use client";

import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from "recharts";

/** LEAD-01: six-dimension maturity radar. One series (today) with a dashed outline for the next level. */
export function MaturityRadar({ dimensions }: { dimensions: { name: string; score: number; target: number }[] }) {
  return (
    <div className="h-80 w-full" role="img" aria-label={`Radar chart of AI maturity (scores out of 5, axis shown to 4). ${dimensions.map((d) => `${d.name} ${d.score}`).join(", ")}.`}>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={dimensions} outerRadius="82%">
          <PolarGrid stroke="var(--border)" />
          <PolarAngleAxis dataKey="name" tick={{ fontSize: 12, fill: "var(--foreground)" }} />
          <PolarRadiusAxis domain={[0, 4]} tickCount={5} tick={false} axisLine={false} />
          <Radar name="Needed for level 3" dataKey="target" stroke="var(--muted-foreground)" strokeWidth={1.5} strokeDasharray="4 4" fill="none" isAnimationActive={false} />
          <Radar name="Today" dataKey="score" stroke="var(--chart-1)" strokeWidth={2} fill="var(--chart-1)" fillOpacity={0.16} dot={{ r: 4, fill: "var(--chart-1)", stroke: "var(--card)", strokeWidth: 2 }} isAnimationActive={false} />
          <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 10, fontSize: 12, color: "var(--foreground)" }} itemStyle={{ color: "var(--foreground)" }} formatter={(v) => `${v} of 5`} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
