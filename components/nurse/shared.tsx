"use client";

// Small pieces shared by the nurse screens (NUR-01..04).

import { Activity } from "lucide-react";
import { StatusPill, type Tone } from "@/components/kit";
import type { Ews, EwsBand, MedDue } from "@/lib/adapters/nurse";
import { cn } from "@/lib/utils";

export type MedsGiven = Record<string, { at: string; by: string }>;
export const MEDS_GIVEN_KEY = "nurse:medsGiven";
export const HANDOVER_ACK_KEY = "nurse:handoverAck";
export const HANDOVER_DAY_KEY = "nurse:handoverDay";

export const ewsMeta: Record<EwsBand, { tone: Tone; word: string; action: string }> = {
  low: { tone: "success", word: "Low", action: "Routine observations" },
  medium: { tone: "warning", word: "Medium", action: "Urgent review by the ward doctor" },
  high: { tone: "danger", word: "High", action: "Emergency review now" },
};

/** Early-warning score chip: score + band word + icon (never colour alone). */
export function EwsBadge({ ews, size = "sm", className }: { ews: Ews; size?: "sm" | "md"; className?: string }) {
  const m = ewsMeta[ews.band];
  return (
    <StatusPill tone={m.tone} size={size} icon={ews.band === "low" ? Activity : undefined} className={className}>
      <span className="tabular">EWS {ews.score}</span> · {m.word}
    </StatusPill>
  );
}

export const isGiven = (m: MedDue, given: MedsGiven) => !!(m.seededGivenAt || given[m.id]);

/** Large bed number tile used on ward tiles and the chart header. */
export function BedTile({ bed, tone = "neutral", size = "md" }: { bed?: string; tone?: Tone; size?: "md" | "lg" }) {
  const cls: Partial<Record<Tone, string>> = { neutral: "bg-brand-soft text-brand-strong", danger: "bg-danger-soft text-danger", warning: "bg-warning-soft text-warning" };
  return (
    <span className={cn("flex shrink-0 flex-col items-center justify-center rounded-xl", size === "lg" ? "size-[72px]" : "size-14", cls[tone] ?? cls.neutral)}>
      <span className="text-[9.5px] leading-none font-semibold tracking-wider uppercase opacity-80">Bed</span>
      <span className={cn("tabular mt-0.5 leading-none font-semibold", size === "lg" ? "text-[2rem]" : "text-2xl")}>{bed}</span>
    </span>
  );
}
