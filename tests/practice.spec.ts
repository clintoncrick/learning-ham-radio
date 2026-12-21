import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { pool } from "../src/domain/study";
test("radio lab and question bank work offline without course activity", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/");
  await expect(page.locator("footer")).toContainText("Ready offline");
  await context.setOffline(true);
  const click = async (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Lab");
  await expect(page.getByText(/2 of 4 pass/)).toBeVisible();
  await page.getByRole("slider", { name: "Volume" }).press("End");
  await expect(page.getByText(/2 of 4 pass/)).toBeVisible();
  await page.getByRole("slider", { name: "Squelch" }).press("Home");
  await expect(page.getByText(/4 of 4 pass/)).toBeVisible();
  await click("Play tones");
  await expect(page.locator(".scope .active")).toHaveCount(1);
  await click("Stop");
  await click("450 MHz");
  await expect(page.getByText("0.67 meters")).toBeVisible();
  const audit = async () => {
    expect(
      (await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id),
    ).toEqual([]);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  };
  await audit();
  await click("Learn");
  await click("Practice question bank");
  await audit();
  for (const name of Object.keys(pool.figures)) {
    const q = pool.items.find((q) => q.figure === name)!;
    await page.getByRole("searchbox").fill(q.id);
    await page.locator(".unit").first().click();
    await expect(page.locator("figure img")).toHaveAttribute(
      "alt",
      new RegExp(name),
    );
    await expect
      .poll(() =>
        page
          .locator("figure img")
          .evaluate((img: HTMLImageElement) => img.naturalWidth),
      )
      .toBeGreaterThan(0);
    await expect(page.locator(".options [aria-pressed=true]")).toHaveCount(0);
    await page.locator(".options button").first().click();
    await page.getByRole("checkbox").check();
    await click("Check answer");
    await click("Back to bank");
  }
  await page.getByRole("searchbox").fill("");
  await page.getByRole("checkbox").check();
  await expect(page.getByText("3 matches")).toBeVisible();
  await expect(page.locator("footer")).toContainText("Saved");
  await page.reload();
  await expect(page.getByText("Make a prediction")).toBeVisible();
  await click("Learn");
  await click("Practice question bank");
  await expect(page.getByText(/3 of 409 tried/)).toBeVisible();
});
