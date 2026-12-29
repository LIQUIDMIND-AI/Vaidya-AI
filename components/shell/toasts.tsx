"use client";

// FR-08: toasts for XP earned, mission completed and hints. Subtle, no sound.

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BellRing, Info, Lightbulb, Sparkles, Target, X } from "lucide-react";
import { useGame, type Toast } from "@/lib/store/game";
import type { Notification } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Show a toast (and record it in the bell). */
export function toast(n: { kind?: Notification["kind"]; title: string; body?: string }) {
  useGame.getState().notify({ kind: n.kind ?? "info", title: n.title, body: n.body });
}

const iconFor = { xp: Sparkles, mission: Target, badge: Sparkles, level: Sparkles, task: BellRing, info: Info, hint: Lightbulb } as const;

function ToastItem({ t }: { t: Toast }) {
  const dismiss = useGame((s) => s.dismissToast);
  useEffect(() => {
    const id = setTimeout(() => dismiss(t.id), t.kind === "hint" ? 6500 : 4600);
    return () => clearTimeout(id);
  }, [t.id, t.kind, dismiss]);
  const I = iconFor[t.kind] ?? Info;
  const game = t.kind === "xp" || t.kind === "mission";
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 24, transition: { duration: 0.18 } }}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      role="status"
      className={cn(
        "pointer-events-auto flex w-[min(92vw,22rem)] items-start gap-3 rounded-xl border bg-popover p-3 pr-2 text-popover-foreground shadow-lg shadow-black/5",
        game ? "border-xp/30" : t.kind === "hint" ? "border-warning/30" : "border-border",
      )}
    >
      <span className={cn("mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg", game ? "bg-xp-soft text-xp" : t.kind === "hint" ? "bg-warning-soft text-warning" : "bg-brand-soft text-brand")}>
        <I aria-hidden className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] leading-snug font-medium">{t.title}</p>
        {t.body && <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{t.body}</p>}
      </div>
      <button type="button" onClick={() => dismiss(t.id)} aria-label="Dismiss" className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground">
        <X className="size-3.5" />
      </button>
    </motion.li>
  );
}

export function Toaster() {
  const toasts = useGame((s) => s.toasts);
  return (
    <ol aria-live="polite" className="pointer-events-none fixed right-4 bottom-4 z-[70] flex flex-col items-end gap-2">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <ToastItem key={t.id} t={t} />
        ))}
      </AnimatePresence>
    </ol>
  );
}
