"use client";

// FD-02: the tag on every message thread (icon + word, never colour alone).

import { Bot, CalendarCheck, CircleCheck, Siren, UserRound } from "lucide-react";
import { StatusPill, type Tone } from "@/components/kit";
import type { LiveTag } from "./hooks";

export const tagMeta: Record<LiveTag, { label: string; tone: Tone; icon: typeof Bot }> = {
  urgent: { label: "Urgent", tone: "danger", icon: Siren },
  "needs-staff": { label: "Needs staff", tone: "warning", icon: UserRound },
  ai: { label: "Handled by AI", tone: "brand", icon: Bot },
  booked: { label: "Booked", tone: "success", icon: CalendarCheck },
  resolved: { label: "Resolved by staff", tone: "success", icon: CircleCheck },
};

export function TagPill({ tag, className }: { tag: LiveTag; className?: string }) {
  const m = tagMeta[tag];
  return (
    <StatusPill tone={m.tone} icon={m.icon} className={className}>
      {m.label}
    </StatusPill>
  );
}
