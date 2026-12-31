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
    // A citation dialog may be open on top, so click through the DOM; the card may also close itself.
    await btn.evaluate((el) => (el as HTMLElement).click()).catch(() => {});
  }, { noWaitAfter: true });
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
  for (const id of ["ananya", "arjun", "vikram", "meenal", "sameer", "kavita", "rohit", "mary", "farhan", "suresh"]) {
    await page.goto(`/sim/${id}`);
    await expect(page.getByTestId("missions").getByTestId("mission-card")).toHaveCount(5);
    await expect(page.getByTestId("game-card")).toBeVisible();
    await expect(page.getByTestId("level-card")).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("patient files: add a document, get a cited answer with a picture, open the source, give feedback", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await as(page, "kavita", "/files");
  // The pathologist starts on the anaemia file.
  await expect(page.getByTestId("patient-anil")).toHaveAttribute("aria-selected", "true");
  const room = page.locator("div:not([hidden]) > div > [data-testid=file-chat]");
  const shelf = page.locator("div:not([hidden]) > div > aside [data-testid=doc-shelf]");
  await expect(shelf.getByTestId("doc-item")).toHaveCount(4);

  // An answer with an illustration and sources of more than one kind.
  await room.getByTestId("file-suggest").filter({ hasText: "smear" }).click();
  const first = room.getByTestId("file-answer").first();
  await expect(first).toHaveAttribute("data-state", "done", { timeout: 15_000 });
  await expect(first.getByTestId("answer-figure")).toHaveAttribute("data-figure", "smear");
  await expect(first.getByTestId("answer-sources")).toContainText("Patient documents");
  await expect(first.getByTestId("answer-sources")).toContainText("Clinician feedback");
  await first.getByTestId("open-source").first().click();
  await expect(page.getByTestId("doc-viewer").locator("[data-cited=true]")).toContainText("Microcytic");
  await page.keyboard.press("Escape");
  await first.getByTestId("feedback-right").click();
  await expect(first.getByTestId("feedback-saved")).toBeVisible();

  // A new document unlocks a new question.
  await expect(room.getByTestId("file-suggest").filter({ hasText: "stool" })).toHaveCount(0);
  await shelf.getByTestId("add-sample").click();
  await expect(shelf.getByTestId("doc-item")).toHaveCount(5);
  await room.getByTestId("file-suggest").filter({ hasText: "stool" }).click({ timeout: 10_000 });
  await expect(room.getByTestId("file-answer").nth(1)).toHaveAttribute("data-state", "done", { timeout: 15_000 });

  // A question the file cannot answer is refused, with no sources.
  await room.getByTestId("file-input").fill("What is the weather tomorrow?");
  await room.getByTestId("file-input").press("Enter");
  const third = room.getByTestId("file-answer").nth(2);
  await expect(third).toHaveAttribute("data-state", "done", { timeout: 15_000 });
  await expect(third).toHaveAttribute("data-found", "false");
  await expect(third.getByTestId("answer-sources")).toHaveCount(0);

  // Another patient: a chart answer.
  await page.getByTestId("patient-imran").click();
  await room.getByTestId("file-suggest").filter({ hasText: "HbA1c" }).click();
  await expect(room.getByTestId("file-answer").first().getByTestId("answer-figure")).toHaveAttribute("data-figure", "trend", { timeout: 15_000 });
  expect(errors).toEqual([]);
});
