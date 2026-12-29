// Pure game engine (FR-11 to FR-15). No React, no storage: just rules in, numbers out,
// so the safety rules can be unit-tested (see engine.test.ts).

import { BADGES, LEVELS, MIN_REVIEW_MS, STREAK_CAP, XP_RULES } from "../../data/game-rules.ts";
import type { Level } from "../types.ts";

export interface ApprovalInput {
  /** Milliseconds the draft was on screen before the reviewer approved. */
  reviewMs: number;
  /** Whether the reviewer changed any word before approving. */
  edited: boolean;
}

export interface ApprovalResult {
  xp: number;
  action: "approve" | "editApprove";
  /** True when the draft is saved but no XP is given (FR-06). */
  tooFast: boolean;
  hint?: string;
}

/**
 * XP for approving an AI draft.
 *  - Edited then approved: +15. An edit is itself proof of review.
 *  - Approved after at least 10 s of review: +10.
 *  - Approved faster: saved, but 0 XP and a hint. The game never rewards blind approval.
 */
export function xpForApproval({ reviewMs, edited }: ApprovalInput): ApprovalResult {
  if (edited) return { xp: XP_RULES.editApprove.xp, action: "editApprove", tooFast: false };
  if (reviewMs >= MIN_REVIEW_MS) return { xp: XP_RULES.approve.xp, action: "approve", tooFast: false };
  return { xp: 0, action: "approve", tooFast: true, hint: "Take a moment to review: XP is for checked work" };
}

/** +5 × streak day, capped at +50 (FR-11). */
export function streakBonus(streakDay: number): number {
  if (streakDay <= 0) return 0;
  return Math.min(XP_RULES.streak.xp * streakDay, STREAK_CAP);
}

export function levelForXp(xp: number): Level {
  let level: Level = 1;
  for (const l of LEVELS) if (xp >= l.xp) level = l.level;
  return level;
}

export function levelInfo(xp: number) {
  const level = levelForXp(xp);
  const current = LEVELS[level - 1];
  const next = LEVELS[level] ?? null;
  const span = next ? next.xp - current.xp : 1;
  const into = xp - current.xp;
  return {
    level,
    title: current.title,
    meaning: current.meaning,
    next,
    toNext: next ? Math.max(0, next.xp - xp) : 0,
    progress: next ? Math.min(1, into / span) : 1,
  };
}

/**
 * Streak roll-over (FR-15). A day counts if the persona completes any XP action.
 * Same day: unchanged. Next day: +1. A missed day resets the streak to 1.
 */
export function nextStreak(streak: number, lastActiveDay: string | null, today: string): { streak: number; isNewDay: boolean } {
  if (lastActiveDay === today) return { streak, isNewDay: false };
  if (!lastActiveDay) return { streak: 1, isNewDay: true };
  const gap = Math.round((Date.parse(today) - Date.parse(lastActiveDay)) / 86_400_000);
  return { streak: gap === 1 ? streak + 1 : 1, isNewDay: true };
}

/** Badges newly earned given the counters (FR-14). */
export function earnedBadges(counters: Record<string, number>, owned: string[]): string[] {
  return BADGES.filter((b) => b.counter && b.threshold !== undefined && !owned.includes(b.id) && (counters[b.counter] ?? 0) >= b.threshold).map((b) => b.id);
}

/** Mission progress after an event, clamped to the target. Returns whether it just completed. */
export function advanceMission(progress: number, target: number, by = 1): { progress: number; justCompleted: boolean } {
  if (progress >= target) return { progress: target, justCompleted: false };
  const next = Math.min(target, progress + by);
  return { progress: next, justCompleted: next >= target };
}

/** League score (FR-16): average XP per active staff member + team mission bonuses. Never individual. */
export function leagueScore(avgXp: number, missionBonus: number): number {
  return Math.round(avgXp + missionBonus);
}
