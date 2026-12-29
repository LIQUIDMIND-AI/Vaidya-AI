"use client";

// Small pieces shared by the Diagnostics screens.

import { Avatar } from "@/components/kit";
import type { TubeId } from "@/lib/adapters/diagnostics";
import { cn } from "@/lib/utils";

type Tubes = Record<TubeId, { name: string; additive: string; color: string }>;

/** Tube colour is never shown by colour alone: the swatch always carries the colour's name. */
export function Tube({ tube, tubes, compact }: { tube: TubeId; tubes: Tubes; compact?: boolean }) {
  const t = tubes[tube];
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs">
      <span aria-hidden className="inline-flex flex-col items-center">
        <span className="h-1.5 w-3 rounded-t-[3px]" style={{ background: t.color }} />
        <span className="h-3 w-2 rounded-b-full border border-t-0 border-border bg-background" />
      </span>
      <span className="font-medium text-foreground/90">{t.name}</span>
      {!compact && <span className="text-muted-foreground">{t.additive}</span>}
    </span>
  );
}

/** Each diagnostics page names the role that owns it. */
export function RoleOwner({ name, role, className }: { name: string; role: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 rounded-full border border-border bg-card py-1 pr-3 pl-1", className)}>
      <Avatar name={name} size="sm" />
      <span className="text-xs leading-tight">
        <span className="font-semibold text-foreground">{name}</span>
        <span className="text-muted-foreground"> · {role}</span>
      </span>
    </span>
  );
}
