"use client";

// Small game visuals: level badge, streak flame, XP bar, badge medallion.

import { Flame } from "lucide-react";
import { Icon } from "@/components/kit/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { LEVELS } from "@/data/game-rules";
import { levelInfo } from "@/lib/game/engine";
import { num } from "@/lib/format";
import type { Badge } from "@/lib/types";
import { cn } from "@/lib/utils";

export function LevelBadge({ level, size = "md", className }: { level: number; size?: "sm" | "md" | "lg"; className?: string }) {
  const sz = { sm: "size-6 text-[11px]", md: "size-8 text-sm", lg: "size-14 text-2xl" }[size];
  return (
    <span
      aria-label={`Level ${level}: ${LEVELS[level - 1]?.title}`}
      className={cn("relative inline-grid shrink-0 place-items-center font-semibold text-primary-foreground", sz, className)}
    >
      {/* soft hexagon */}
      <svg viewBox="0 0 40 40" aria-hidden className="absolute inset-0 size-full text-brand drop-shadow-[0_1px_1px_rgb(0_0_0/0.12)]">
        <path d="M20 2.5 34.7 11v18L20 37.5 5.3 29V11z" fill="currentColor" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      </svg>
      <span className="tabular relative">{level}</span>
    </span>
  );
}

export function StreakFlame({ streak, className }: { streak: number; className?: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span tabIndex={0} aria-label={`${streak}-day streak`} className={cn("inline-flex items-center gap-1 rounded-full bg-xp-soft px-2 py-1 text-xs font-semibold text-xp", className)}>
          <Flame aria-hidden className="size-3.5 fill-current" />
          <span className="tabular">{streak}</span>
        </span>
      </TooltipTrigger>
      <TooltipContent className="text-xs">{streak}-day streak. Any checked action keeps it alive.</TooltipContent>
    </Tooltip>
  );
}

export function XPBar({ xp, className, showNumbers = true }: { xp: number; className?: string; showNumbers?: boolean }) {
  const info = levelInfo(xp);
  return (
    <div className={cn("min-w-0", className)}>
      {showNumbers && (
        <div className="mb-1 flex items-baseline justify-between gap-3 text-[11px] leading-none">
          <span className="font-semibold text-foreground">{info.title}</span>
          <span className="tabular whitespace-nowrap text-muted-foreground">{info.next ? `${num(xp)} / ${num(info.next.xp)} XP` : `${num(xp)} XP`}</span>
        </div>
      )}
      <div role="progressbar" aria-label="Progress to next level" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(info.progress * 100)} className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-gradient-to-r from-brand to-xp transition-[width] duration-700 ease-out" style={{ width: `${Math.max(3, info.progress * 100)}%` }} />
      </div>
    </div>
  );
}

export function BadgeMedal({ badge, earned, size = "md", className }: { badge: Badge; earned: boolean; size?: "md" | "lg"; className?: string }) {
  const sz = size === "lg" ? "size-20" : "size-14";
  return (
    <span
      className={cn(
        "relative inline-grid shrink-0 place-items-center rounded-full",
        sz,
        earned ? "bg-gradient-to-br from-xp-soft to-brand-soft text-brand-strong ring-1 ring-xp/40" : "bg-muted text-muted-foreground/50 ring-1 ring-border",
        className,
      )}
    >
      <span className={cn("absolute inset-1 rounded-full border border-dashed", earned ? "border-xp/40" : "border-border")} />
      <Icon name={badge.icon} className={size === "lg" ? "size-9" : "size-6"} strokeWidth={1.6} />
    </span>
  );
}
