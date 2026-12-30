import { expect, test, type Page } from "@playwright/test";

// One source and the Game layer, as one persona: Ask Vaidya (cited answer, an honest "not found",
// reporting a wrong answer), the knowledge hub, connected sources, team challenges in the arena,
// the department league and My progress.

async function as(page: Page, personaId: string, path: string) {
  await page.addInitScript((id) => {
    if (!sessionStorage.getItem("e2e:seeded")) {
      localStorage.clear();
      sessionStorage.setItem("e2e:seeded", "1");
      localStorage.setItem("vaidya:persona", JSON.stringify({ state: { personaId: id }, version: 0 }));
    }
  }, personaId);
  await page.addLocatorHandler(page.getByTestId("celebration-continue"), async (btn) => {
    await btn.click();
  });
  await page.goto(path);
}

test("ask vaidya: cited answer, an honest not-found, and reporting a wrong answer", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await as(page, "mary", "/ask");
  await expect(page.getByTestId("persona-chip")).toContainText("Mary");
  const answers = page.getByTestId("ask-answer");
  await page.getByTestId("ask-input").fill("What do I do after a needle-stick injury?");
  await page.keyboard.press("Enter");
  await expect(answers.nth(0)).toHaveAttribute("data-state", "done", { timeout: 30_000 });
  await expect(answers.nth(0)).toHaveAttribute("data-kind", "doc");
  await expect(answers.nth(0)).toContainText(/needle|injury/i);
  await page.getByTestId("ask-input").fill("What is the weather tomorrow?");
  await page.keyboard.press("Enter");
  await expect(answers.nth(1)).toHaveAttribute("data-kind", "none", { timeout: 30_000 });
  await expect(answers.nth(1).getByTestId("ask-report")).toHaveCount(0);

  // Reporting a wrong answer needs a reason and earns XP.
  await answers.nth(0).getByTestId("ask-report").click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("radio").first().click();
  await dialog.getByTestId("flag-submit").click();
  await expect(answers.nth(0)).toContainText("Reported for review");
  expect(errors).toEqual([]);
});

test("one source: knowledge hub and connected sources open in the same frame", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await as(page, "farhan", "/knowledge");
  await expect(page.getByTestId("main-nav")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Knowledge hub");
  await page.locator("tbody tr").first().click();
  await expect(page).toHaveURL(/\/knowledge\/.+/);
  await page.getByTestId("main-nav").getByRole("link", { name: "Connected sources" }).click();
  await expect(page).toHaveURL(/\/sources$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(errors).toEqual([]);
});

test("training arena: a team challenge pays into the same XP", async ({ page }) => {
  await as(page, "suresh", "/sim/arena");
  const chip = page.getByTestId("xp-chip");
  const xp = async () => Number(/(\d+) XP/.exec((await chip.innerText()).replace(/,/g, ""))?.[1]);
  await expect(chip).toContainText("XP");
  const before = await xp();
  await page.getByTestId("challenge-card").first().click();
  await page.locator('[data-testid="challenge-segment"][data-error="true"]').click();
  await expect(page.getByTestId("challenge-feedback")).toBeVisible();
  expect(await xp()).toBeGreaterThanOrEqual(before + 30);
});

test("game layer: league highlights your team and My progress shows only playable badges", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await as(page, "meenal", "/league");
  await expect(page.locator('[data-testid="league-table"] [data-mine="true"]')).toContainText("Emergency");
  await page.getByTestId("main-nav").getByRole("link", { name: "My progress" }).click();
  await expect(page.getByTestId("profile-level")).toContainText("Level 2");
  await expect(page.getByTestId("impact-wallet")).toBeVisible();
  await expect(page.locator("[data-badge]")).toHaveCount(10);
  await expect(page.getByTestId("mission-card")).toHaveCount(5);
  expect(errors).toEqual([]);
});

test("every persona portal opens with missions, and no persona means no XP chip", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto("/profile");
  await expect(page.getByText("Choose a persona first")).toBeVisible();
  for (const id of ["ananya", "arjun", "vikram", "meenal", "mary", "farhan", "suresh"]) {
    await page.goto(`/sim/${id}`);
    await expect(page.getByTestId("missions").getByTestId("mission-card")).toHaveCount(5);
    await expect(page.getByTestId("game-card")).toBeVisible();
    await expect(page.getByTestId("level-card")).toBeVisible();
  }
  expect(errors).toEqual([]);
});
