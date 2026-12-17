import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const panelName = "Context: sources, checklist and form";

test("welcome and assistant controls remain usable on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/");
  await expect(page.getByRole("log", { name: "Assistant updates" })).toBeVisible();
  await page.getByRole("button", { name: "Explore demo scenarios" }).click();
  await expect(page.getByRole("dialog", { name: "Demo controls" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Open the assistant", exact: true }).click();
  await expect(page.getByRole("heading", { name: "What do you need help with?" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Open conversations" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("certified answer, guided NSPR intake, confirmation and mock ticket", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Less searching. More clarity. A better next step." }),
  ).toBeVisible();
  await expect(page.getByRole("log", { name: "Assistant updates" })).toBeVisible();
  await page.getByRole("button", { name: "Explore demo scenarios" }).click();
  const demoDialog = page.getByRole("dialog", { name: "Demo controls" });
  await expect(demoDialog).toContainText("No backend or live business systems are connected.");
  await expect(demoDialog.getByRole("button", { name: /Submission failure/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Open the assistant", exact: true }).click();
  await expect(page.getByRole("heading", { name: "What do you need help with?" })).toBeVisible();
  await expect(page.getByText("Demo – sample data")).toBeVisible();

  // Certified answer with source, owner and review date.
  await page.getByRole("button", { name: "What is the daily meal limit" }).click();
  const answer = page.getByRole("article", { name: "Assistant answer" });
  await expect(answer.locator('[data-status="certified"]')).toBeVisible();
  await answer.getByRole("button", { name: /^Source 1:/ }).click();
  const drawer = page.getByRole("dialog");
  await expect(drawer.getByText("T&E Policy Owner (sample)")).toBeVisible();
  await expect(drawer.getByText("02 Oct 2026")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();

  // Guided NSPR intake.
  await page.goto("/assistant");
  await page.getByRole("button", { name: "I need to pay a vendor outside" }).click();
  await page.getByRole("button", { name: "Start guided NSPR request" }).click();
  await page.getByRole("button", { name: "No", exact: true }).click();
  await expect(page.getByText("1 of 5 ready")).toBeVisible();
  await page.getByRole("button", { name: "Use sample: Northwind Event Services (sample)" }).click();
  await page.getByRole("button", { name: "Yes, I have it" }).click();
  await page.getByLabel("What is the payment amount in USD?").fill("4,850.00");
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: /^Use sample: One-time venue deposit/ }).click();

  // Review and explicit confirmation.
  await expect(page.getByRole("heading", { name: "Review and confirm" })).toBeVisible();
  await expect(page.getByText("All 7 fields confirmed")).toBeVisible();
  const submit = page.getByRole("button", { name: "Confirm and submit for MSC review" });
  await expect(submit).toBeDisabled();

  const scan = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(scan.violations).toEqual([]);

  await page.getByLabel("I have reviewed these details and they are correct.").check();
  await submit.click();

  // Mock ticket, exactly once, and it survives a refresh.
  const panel = page.getByRole("complementary", { name: panelName });
  await expect(panel.getByText(/REQ-DEMO-\d{4}/)).toBeVisible();
  await expect(panel.getByText("MSC review pending")).toBeVisible();
  await expect(page.getByText("Ticket created")).toHaveCount(1);
  await page.reload();
  await expect(
    page.getByRole("complementary", { name: panelName }).getByText(/REQ-DEMO-\d{4}/),
  ).toBeVisible();
});
