import { expect, test, type Page } from "@playwright/test";

// SIM-01: the guided simulation. Chooses a persona, checks Ask Vaidya (documents, database, not
// found), plays every operation of that persona, then a practice round in the arena.

const shots = process.env.SIM_SHOTS;
const snap = async (page: Page, name: string) => {
  if (!shots) return;
  await page.waitForTimeout(700); // let entry animations settle
  await page.screenshot({ path: `${shots}/${name}.png` });
};

async function playScene(page: Page, shot?: string) {
  // 1. Situation: reveal every card.
  await expect(page.getByTestId("next")).toBeDisabled();
  while (await page.getByTestId("reveal-next").isVisible()) await page.getByTestId("reveal-next").click();
  if (shot) await snap(page, `${shot}-1-situation`);
  await page.getByTestId("next").click();

  // 2. Reflection, Ask Vaidya or Spot the error.
  await expect(page.getByTestId("next")).toBeDisabled();
  if (await page.getByTestId("reflection").isVisible()) {
    await page.getByTestId("reflection").fill("Allergies, doses and durations against the record.");
  } else if (await page.getByTestId("ask-question").first().isVisible()) {
    await page.getByTestId("ask-question").first().click();
    await page.getByTestId("open-source").first().click();
  } else {
    await page.getByTestId("line-0").click(); // a miss first (line 0 is never the planted error)
    await expect(page.getByTestId("found")).toHaveCount(0);
    for (let i = 1; i < 5 && !(await page.getByTestId("found").isVisible()); i++) await page.getByTestId(`line-${i}`).click();
    await expect(page.getByTestId("found")).toBeVisible();
  }
  if (shot) await snap(page, `${shot}-2-engage`);
  await page.getByTestId("next").click();

  // 3. Decision: pick the best option and confirm.
  await expect(page.getByTestId("next")).toBeDisabled();
  await page.locator('[data-grade="best"]').click();
  await page.getByTestId("confirm-decision").click();
  await expect(page.getByTestId("outcome")).toContainText("Best choice");
  if (shot) await snap(page, `${shot}-3-decision`);
  await page.getByTestId("next").click();

  // 4. Debrief.
  await expect(page.getByTestId("xp-earned")).toBeVisible();
  if (shot) await snap(page, `${shot}-4-debrief`);
  await page.getByTestId("next").click();
}

test("simulation: choose a persona, ask Vaidya, run every operation, then the arena", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));

  // Choose who you are.
  await page.goto("/sim");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByTestId("xp-chip")).toContainText("0 XP");
  await snap(page, "chooser");
  await page.getByTestId("persona-ananya").click();
  await expect(page).toHaveURL(/\/sim\/ananya$/);

  // The portal: spoken intro with captions.
  await page.getByTestId("play-intro").click();
  await expect(page.getByTestId("intro-caption")).toContainText("I am Dr Ananya Rao");
  await page.getByTestId("play-intro").click();
  await expect(page.getByTestId("intro-caption")).toHaveCount(0);

  // Ask Vaidya: a document answer with a citation that opens the page, a database answer with
  // its rows, and a question no source can answer.
  const answers = page.getByTestId("ask-answer");
  await page.getByTestId("suggest-doc").first().click();
  await expect(answers.nth(0)).toHaveAttribute("data-state", "done");
  await expect(answers.nth(0)).toHaveAttribute("data-kind", "doc");
  await answers.nth(0).getByRole("button").first().click();
  await expect(page.getByRole("dialog")).toContainText("cited passage highlighted");
  await snap(page, "citation");
  await page.keyboard.press("Escape");
  await page.getByTestId("suggest-db").first().click();
  await expect(answers.nth(1)).toHaveAttribute("data-state", "done");
  await expect(answers.nth(1).getByTestId("db-source")).toBeVisible();
  await page.getByTestId("ask-input").fill("What is the weather tomorrow?");
  await page.keyboard.press("Enter");
  await expect(answers.nth(2)).toHaveAttribute("data-state", "done");
  await expect(answers.nth(2)).toHaveAttribute("data-kind", "none");
  await snap(page, "portal");

  // Inside an operation the second chapter is locked until the first is done.
  await page.goto("/sim/ananya/2");
  await expect(page).toHaveURL(/\/sim\/ananya\/1$/);
  await page.goto("/sim/ananya");
  await page.getByTestId("start-opd").click();
  await expect(page.getByTestId("stage")).toContainText("Morning OPD");

  await page.getByTestId("know-more").click();
  await expect(page.getByTestId("persona-profile")).toBeVisible();
  await page.getByTestId("know-more").click();

  // Operation 1: two chapters.
  await playScene(page, "ops");
  await expect(page).toHaveURL(/\/sim\/ananya\/2$/);
  await expect(page.getByTestId("completion")).toHaveText("1/2");
  await expect(page.getByTestId("xp-chip")).toContainText("35 XP"); // best 30 + reflection 5
  await playScene(page, "ai");
  await expect(page.getByTestId("operation-complete")).toContainText("Morning OPD");
  await expect(page.getByTestId("xp-chip")).toContainText("75 XP"); // + best 30 + source 10
  await snap(page, "operation-complete");

  // Operation 2, then the training round.
  await page.getByTestId("next-operation").click();
  await expect(page).toHaveURL(/\/sim\/ananya\/3$/);
  await playScene(page);
  await playScene(page);
  await page.getByTestId("next-operation").click();
  await expect(page).toHaveURL(/\/sim\/ananya\/5$/);
  await playScene(page, "arena");
  await expect(page.getByTestId("operation-complete")).toBeVisible();
  await expect(page.getByTestId("next-operation")).toHaveCount(0);
  // 75 + 35 + 40 + (30 best + 10 found after a miss)
  await expect(page.getByTestId("xp-chip")).toContainText("190 XP");

  await page.getByTestId("back-to-portal").click();
  await expect(page.getByTestId("persona-progress")).toContainText("5 of 5 chapters");
  await expect(page.getByTestId("start-opd")).toContainText("Review");
  await snap(page, "portal-after");
  await page.goto("/sim");
  await expect(page.getByTestId("persona-ananya")).toContainText("Complete");
  await expect(page.getByTestId("persona-arjun")).toContainText("Enter as Dr Arjun");
  await expect(page.getByTestId("team-grid").getByRole("link")).toHaveCount(3);
  await expect(page.getByTestId("persona-mary")).toContainText("Enter as Sister Mary");
  await snap(page, "chooser-after");

  // A non-doctor persona: the insurance desk, with its own operations and database answers.
  await page.getByTestId("persona-suresh").click();
  await expect(page.getByTestId("op-preauth")).toContainText("Pre-authorisations");
  await page.getByTestId("suggest-db").first().click();
  await expect(page.getByTestId("db-source").first()).toContainText("Claims board");
  await snap(page, "portal-suresh");

  // Arena practice: one round, answered correctly (card 1 is supported).
  await page.goto("/sim/arena");
  await page.getByTestId("say-supported").click();
  await expect(page.getByTestId("practice-result")).toContainText("Correct");
  await expect(page.getByTestId("xp-chip")).toContainText("200 XP");
  await snap(page, "arena");
  await page.getByTestId("practice-next").click();
  await page.getByTestId("say-supported").click(); // card 2 is not supported
  await expect(page.getByTestId("practice-result")).toContainText("Not quite");

  expect(errors).toEqual([]);
});

for (const id of ["mary", "farhan", "suresh"]) {
  test(`simulation: every operation of ${id} plays through`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    for (const start of [1, 3, 5]) {
      await page.goto(`/sim/${id}/${start}`);
      await playScene(page, start === 1 ? `${id}-ops` : undefined);
      if (start < 5) await playScene(page);
      await expect(page.getByTestId("operation-complete")).toBeVisible();
    }
    await page.goto(`/sim/${id}`);
    await expect(page.getByTestId("persona-progress")).toContainText("5 of 5 chapters");
    expect(errors).toEqual([]);
  });
}

test("simulation: entry points from the landing page and role picker", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("enter-sim").click();
  await expect(page).toHaveURL(/\/sim$/);
  await page.goto("/demo");
  await page.getByTestId("sim-banner").click();
  await expect(page).toHaveURL(/\/sim$/);
});
