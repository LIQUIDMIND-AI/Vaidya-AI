// Unit tests for the game engine's safety rules (Build plan, Phase 1).
// Run with: npm test  (uses Node's built-in test runner, no extra library).

import assert from "node:assert/strict";
import { test } from "node:test";
import { BADGES, LEVELS, MIN_REVIEW_MS, MISSIONS, XP_RULES } from "../../data/game-rules.ts";
import { advanceMission, earnedBadges, levelForXp, levelInfo, nextStreak, streakBonus, xpForApproval } from "./engine.ts";

test("10-second rule: approving in under 10 s saves the draft but earns 0 XP", () => {
  const r = xpForApproval({ reviewMs: 9_999, edited: false });
  assert.equal(r.xp, 0);
  assert.equal(r.tooFast, true);
  assert.match(r.hint ?? "", /XP is for checked work/);
});

test("10-second rule: approving at exactly 10 s earns +10", () => {
  assert.equal(MIN_REVIEW_MS, 10_000);
  const r = xpForApproval({ reviewMs: 10_000, edited: false });
  assert.equal(r.xp, 10);
  assert.equal(r.tooFast, false);
});

test("editing then approving earns +15, more than a plain approve", () => {
  const edited = xpForApproval({ reviewMs: 2_000, edited: true });
  const plain = xpForApproval({ reviewMs: 60_000, edited: false });
  assert.equal(edited.xp, 15);
  assert.equal(edited.action, "editApprove");
  assert.ok(edited.xp > plain.xp);
});

test("catching an AI error earns more than approving", () => {
  assert.ok(XP_RULES.flagError.xp > XP_RULES.editApprove.xp);
  assert.ok(XP_RULES.flagError.xp > XP_RULES.approve.xp);
});

test("reviewing longer never earns more: no reward for time or speed beyond the floor", () => {
  assert.equal(xpForApproval({ reviewMs: 10_000, edited: false }).xp, xpForApproval({ reviewMs: 600_000, edited: false }).xp);
});

test("no XP rule or mission rewards patient volume or speed", () => {
  const banned = /patients seen|per hour|fastest|speed|volume/i;
  for (const rule of Object.values(XP_RULES)) assert.doesNotMatch(rule.label, banned);
  for (const mission of MISSIONS) assert.doesNotMatch(mission.title, banned);
});

test("streak bonus is +5 per day, capped at +50", () => {
  assert.equal(streakBonus(1), 5);
  assert.equal(streakBonus(7), 35);
  assert.equal(streakBonus(10), 50);
  assert.equal(streakBonus(40), 50);
  assert.equal(streakBonus(0), 0);
});

test("streak: same day unchanged, next day +1, missed day resets", () => {
  assert.deepEqual(nextStreak(6, "2026-12-29", "2026-12-29"), { streak: 6, isNewDay: false });
  assert.deepEqual(nextStreak(6, "2026-12-28", "2026-12-29"), { streak: 7, isNewDay: true });
  assert.deepEqual(nextStreak(6, "2026-12-26", "2026-12-29"), { streak: 1, isNewDay: true });
});

test("levels follow the 5-level maturity model thresholds", () => {
  assert.deepEqual(LEVELS.map((l) => l.xp), [0, 200, 600, 1500, 3000]);
  assert.equal(levelForXp(0), 1);
  assert.equal(levelForXp(599), 2);
  assert.equal(levelForXp(600), 3);
  assert.equal(levelForXp(1500), 4);
  assert.equal(levelForXp(99_999), 5);
  assert.equal(levelInfo(560).toNext, 40);
});

test("badges: Clean Claim unlocks on the 5th first-pass approval, not before", () => {
  assert.deepEqual(earnedBadges({ firstPass: 4 }, []), []);
  assert.deepEqual(earnedBadges({ firstPass: 5 }, []), ["clean-claim"]);
  assert.deepEqual(earnedBadges({ firstPass: 5 }, ["clean-claim"]), []);
});

test("at least 12 badges, including every required one", () => {
  assert.ok(BADGES.length >= 12);
  const names = BADGES.map((b) => b.name);
  for (const required of ["Eagle Eye", "Clean Claim", "Handover Hero", "Protocol Pro", "Zero Query Week", "Discharge by Noon", "Safe Dispense", "Arena Ace", "First Draft", "Mentor", "Streak 7", "Knowledge Keeper"]) {
    assert.ok(names.includes(required), `missing badge ${required}`);
  }
});

test("missions clamp at the target and complete only once", () => {
  assert.deepEqual(advanceMission(2, 3), { progress: 3, justCompleted: true });
  assert.deepEqual(advanceMission(3, 3), { progress: 3, justCompleted: false });
  assert.deepEqual(advanceMission(0, 3), { progress: 1, justCompleted: false });
});

test("each core cohort has 3 daily and 2 weekly missions", () => {
  for (const cohort of ["doctor", "surgeon", "nurse", "frontdesk", "caseworker", "insurance", "pharmacy"]) {
    const mine = MISSIONS.filter((x) => x.cohort === cohort);
    assert.equal(mine.filter((x) => x.period === "daily").length, 3, `${cohort} daily`);
    assert.equal(mine.filter((x) => x.period === "weekly").length, 2, `${cohort} weekly`);
  }
});
