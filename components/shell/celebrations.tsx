"use client";

// FR-08 / FR-12: badge unlock and level-up cards. Short, subtle animation, no sound.

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Target } from "lucide-react";
import { BadgeMedal, LevelBadge } from "@/components/game/bits";
import { Button } from "@/components/ui/button";
import { BADGES, LEVELS, MISSIONS } from "@/data/game-rules";
import { useGame } from "@/lib/store/game";

function Rays() {
  return (
    <motion.svg aria-hidden viewBox="0 0 200 200" className="absolute -top-10 left-1/2 size-56 -translate-x-1/2 text-xp/25" initial={{ opacity: 0, rotate: -8, scale: 0.8 }} animate={{ opacity: 1, rotate: 0, scale: 1 }} transition={{ duration: 0.7, ease: "easeOut" }}>
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x="99" y="6" width="2" height="34" rx="1" fill="currentColor" transform={`rotate(${i * 30} 100 100)`} />
      ))}
    </motion.svg>
  );
}

export function Celebrations() {
  const first = useGame((s) => s.celebrations[0]);
  const shift = useGame((s) => s.shiftCelebration);

  // Mission banners dismiss themselves; badge and level cards wait a little longer.
  useEffect(() => {
    if (!first) return;
    const id = setTimeout(shift, first.type === "mission" ? 2600 : 9000);
    return () => clearTimeout(id);
  }, [first, shift]);

  useEffect(() => {
    if (!first || first.type === "mission") return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && shift();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [first, shift]);

  const badge = first?.type === "badge" ? BADGES.find((b) => b.id === first.badgeId) : undefined;
  const level = first?.type === "level" ? LEVELS[first.level - 1] : undefined;
  const mission = first?.type === "mission" ? MISSIONS.find((m) => m.id === first.missionId) : undefined;

  return (
    <AnimatePresence mode="wait">
      {mission && (
        <motion.div key={first!.id} role="status" initial={{ opacity: 0, y: -24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ type: "spring", stiffness: 380, damping: 30 }} className="pointer-events-none fixed inset-x-0 top-14 z-[75] flex justify-center px-4">
          <div className="flex max-w-lg items-center gap-3 rounded-full border border-success/30 bg-popover py-2 pr-5 pl-2 shadow-lg shadow-black/5">
            <span className="grid size-8 place-items-center rounded-full bg-success-soft text-success">
              <Target aria-hidden className="size-4" />
            </span>
            <p className="text-sm">
              <span className="font-semibold">Mission complete</span>
              <span className="text-muted-foreground"> · {mission.title}</span>
            </p>
          </div>
        </motion.div>
      )}

      {(badge || level) && (
        <motion.div key={first!.id} className="fixed inset-0 z-[80] grid place-items-center bg-foreground/15 p-4 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={shift}>
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={badge ? `Badge unlocked: ${badge.name}` : `Level up: ${level!.title}`}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-popover px-8 pt-10 pb-6 text-center shadow-2xl shadow-black/10"
          >
            <Rays />
            <motion.div className="relative mx-auto w-fit" initial={{ scale: 0.6, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.08 }}>
              {badge ? <BadgeMedal badge={badge} earned size="lg" /> : <LevelBadge level={level!.level} size="lg" />}
            </motion.div>
            <p className="relative mt-5 text-[11px] font-semibold tracking-[0.14em] text-xp uppercase">{badge ? "Badge unlocked" : `Level ${level!.level}`}</p>
            <h2 className="relative mt-1 text-xl font-semibold tracking-tight">{badge ? badge.name : `You are now a ${level!.title}`}</h2>
            <p className="relative mt-2 text-sm leading-relaxed text-muted-foreground">{badge ? badge.description : level!.meaning + "."}</p>
            {level && <p className="relative mt-3 rounded-lg bg-muted px-3 py-2 text-xs leading-relaxed text-muted-foreground">For the hospital, level {level.level} means: {level.hospital.toLowerCase()}.</p>}
            <Button className="relative mt-6 w-full" size="lg" onClick={shift} autoFocus data-testid="celebration-continue">
              Continue
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
