import { expect, test, type Page } from "@playwright/test";

// Follows the 10-minute demo script (docs/walkthrough.md, section 7) on the parts that must land
// on cue: the pre-auth climbing to 100 with the Clean Claim badge, cross-team links, Ask Vaidya
// citations and "not found", the arena, and the leadership dashboard.

async function as(page: Page, personaId: string, path: string) {
  await page.addInitScript((id) => {
    if (!sessionStorage.getItem("e2e:seeded")) {
      localStorage.clear();
      sessionStorage.setItem("e2e:seeded", "1");
    }
    localStorage.setItem("vaidya:persona", JSON.stringify({ state: { personaId: id }, version: 0 }));
  }, personaId);
  await page.goto(path);
}

test("landing and role picker", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.goto("/demo");
  await expect(page.getByTestId("role-grid")).toBeVisible();
});

test("insurance: pre-auth climbs from 70 to 100 and unlocks Clean Claim", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await as(page, "suresh", "/insurance/preauth/CLM-1001");
  await expect(page.getByTestId("readiness-score")).toHaveText("70");
  await page.getByTestId("fix-hba1c").click();
  await expect(page.getByTestId("readiness-score")).toHaveText("85");
  await page.getByTestId("fix-diagnosis").click();
  await expect(page.getByTestId("readiness-score")).toHaveText("100");
  await page.waitForTimeout(10_500); // the 10-second review rule
  await page.getByTestId("send-preauth").click();
  await expect(page.getByTestId("preauth-sent")).toBeVisible();
  await page.goto("/profile");
  await expect(page.locator('[data-badge="clean-claim"]')).toHaveAttribute("data-earned", "true");
  await page.goto("/insurance");
  await expect(page.locator('[data-claim="CLM-1001"]')).toHaveAttribute("data-stage", "sent");
  expect(errors).toEqual([]);
});

test("ask vaidya: cited answer and an honest not-found", async ({ page }) => {
  await as(page, "mary", "/ask");
  const input = page.getByTestId("ask-input");
  await input.fill("What should I do after a needle-stick injury?");
  await input.press("Enter");
  await expect(page.getByTestId("ask-answer").first()).toContainText(/needle|injury/i, { timeout: 30_000 });
  await input.fill("What is the parking fee for visitors on Sundays?");
  await input.press("Enter");
  await expect(page.getByText("I couldn't find this in the hospital's sources.").first()).toBeVisible({ timeout: 30_000 });
});

test("training arena: spot the planted error", async ({ page }) => {
  await as(page, "suresh", "/arena");
  await page.getByTestId("challenge-card").first().click();
  await page.locator('[data-testid="challenge-segment"][data-error="true"]').click();
  await expect(page.getByTestId("challenge-feedback")).toBeVisible();
});

test("leadership dashboard and audit log", async ({ page }) => {
  await as(page, "meera", "/leadership");
  for (const id of ["maturity", "value-tiles", "adoption", "league-table", "ai-register", "flagged-errors"]) await expect(page.getByTestId(id)).toBeVisible();
  await page.getByTestId("open-audit").click();
  await expect(page.getByTestId("audit-table")).toBeVisible();
  await page.getByTestId("filter-flagged").click();
  await expect(page.locator('[data-testid="audit-table"] tbody tr').first()).toHaveAttribute("data-action", "flagged");
});

test("every workspace home opens without a page error", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`${page.url()} ${e}`));
  const homes: [string, string][] = [
    ["ananya", "/doctor"], ["vikram", "/surgeon"], ["mary", "/nurse"], ["priya", "/frontdesk"], ["rahul", "/caseworker"],
    ["suresh", "/insurance"], ["farhan", "/pharmacy"], ["meera", "/leadership"], ["anita", "/icu"], ["kiran", "/diagnostics/lab"],
    ["shruti", "/dietician"], ["manjunath", "/support"], ["arvind", "/operations"], ["ramesh", "/stores"],
  ];
  for (const [persona, path] of homes) {
    await page.addInitScript((id) => localStorage.setItem("vaidya:persona", JSON.stringify({ state: { personaId: id }, version: 0 })), persona);
    await page.goto(path);
    await expect(page.locator("main h1, main h2").first()).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("doctor: a reviewed note completes the mission and reaches level 3; a signed summary reaches other teams", async ({ page }) => {
  await as(page, "ananya", "/doctor/patient/P021");
  const approve = page.getByTestId("draft-approve").first();
  await expect(approve).toBeEnabled({ timeout: 30_000 });
  await page.waitForTimeout(10_500); // the 10-second review rule
  await approve.click();
  await page.goto("/profile");
  await expect(page.getByTestId("profile-level")).toContainText("Level 3");

  await page.goto("/doctor/discharge/P002");
  const sign = page.getByTestId("draft-approve").first();
  await expect(sign).toBeEnabled({ timeout: 40_000 });
  await page.waitForTimeout(10_500);
  await sign.click();
  await page.waitForTimeout(500);

  // One source: the insurance desk sees the signed summary on the same patient's claim.
  await page.addInitScript(() => localStorage.setItem("vaidya:persona", JSON.stringify({ state: { personaId: "suresh" }, version: 0 })));
  await page.goto("/insurance/coding/CLM-1010");
  await expect(page.getByText("Summary signed by the doctor today")).toBeVisible();
  // And the case worker's board no longer waits on the doctor.
  await page.addInitScript(() => localStorage.setItem("vaidya:persona", JSON.stringify({ state: { personaId: "rahul" }, version: 0 })));
  await page.goto("/caseworker");
  await expect(page.getByTestId("discharge-board")).toBeVisible();
  await expect(page.getByText("Discharge summary not signed")).toHaveCount(0);
});
