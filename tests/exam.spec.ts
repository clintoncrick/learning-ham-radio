import { control } from "./control";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { pool } from "../src/domain/study";
test("complete a fresh exam offline without advancing a lesson", async ({
  page,
  context,
}) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/");
  await expect(page.locator("footer")).toContainText("Ready offline");
  const btn = (name: string) => control(page, name);
  const click = async (name: string) => btn(name).click();
  await click("Exam");
  await page.locator("input[type=date]").fill("2030-07-01");
  await expect(btn("Start practice exam")).toBeDisabled();
  await page.locator("input[type=date]").fill("2027-03-13");
  await click("Start practice exam");
  await context.setOffline(true);
  const ids = new Set<string>();
  for (let i = 0; i < 35; i++) {
    await expect(page.locator(".options [aria-pressed=true]")).toHaveCount(0);
    const id = (await page.locator("article small").innerText()).slice(-5);
    const q = pool.items.find((item) => item.id === id)!;
    ids.add(q.group);
    await page.locator(".options button").nth("ABCD".indexOf(q.key)).click();
    if (!i) {
      await click("Flag");
      await expect(btn("Submit exam")).toBeDisabled();
      await click("Pause exam");
      await expect(
        page.getByRole("region", { name: "Exam readiness" }),
      ).toHaveCount(0);
      await expect(page.locator(".options")).toHaveCount(0);
      await click("Resume exam");
      await expect(page.locator("footer")).toContainText("Saved");
      await page.reload();
      await click("Exam");
      await expect(btn("Flag")).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator(".options [aria-pressed=true]")).toHaveCount(1);
      const scan = await new AxeBuilder({ page }).analyze();
      expect(scan.violations.map((v) => v.id)).toEqual([]);
    }
    await expect(page.getByText(/Answer key/)).toHaveCount(0);
    await expect(page.getByText("Compare the other choices")).toHaveCount(0);
    if (i < 34) await click("Next");
  }
  expect(ids.size).toBe(35);
  page.once("dialog", (d) => d.accept());
  await click("Submit exam");
  await expect(page.getByText("35 / 35 · Passed")).toBeVisible();
  await click("Progress");
  const topics = page.getByRole("region", { name: "Practice by topic" });
  await expect(topics).toContainText("Exam · Flagged");
  await expect(topics).toContainText("34 of 35");
  const dashboard = page.getByRole("region", { name: "Exam readiness" });
  await expect(dashboard.getByRole("progressbar")).toHaveAttribute(
    "value",
    "35",
  );
  await dashboard.getByText(/Scores by area/).click();
  await expect(dashboard.getByRole("button", { name: /Retry T/ })).toHaveCount(
    1,
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await dashboard.getByRole("button", { name: /Retry T/ }).click();
  await expect(page.locator(".options button")).toHaveCount(4);
  await expect(page.locator(".options [aria-pressed=true]")).toHaveCount(0);
  await click("Exam");
  await expect(
    page.locator("summary").filter({ hasText: /T\d[A-Z]\d\d · Correct/ }),
  ).toHaveCount(35);
  await expect(page.locator("footer")).toContainText("Saved");
  await page.reload();
  await expect(page).toHaveURL(/#\/exam$/);
  await expect(page.getByText("35 / 35 · Passed")).toBeVisible();
});
