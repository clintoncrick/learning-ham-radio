import { test, expect } from "@playwright/test";
import { lessons } from "../src/content/course";
test("three weeks offline, independent positions and five-item review", async ({
  page,
  context,
}) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/");
  const click = async (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const choose = async () => {
    await expect(page.locator(".options [aria-pressed=true]")).toHaveCount(0);
    await page.locator(".options button").first().click();
  };
  await expect(page.locator("footer")).toContainText("Ready offline");
  await context.setOffline(true);
  await choose();
  await click("Learn");
  await page.locator(".unit").nth(1).click();
  for (const l of lessons.slice(1)) {
    await expect(page.locator(".hero small")).toContainText(l.number);
    await expect(page.locator(".hero h1")).not.toBeEmpty();
    await click("Listen");
    await expect
      .poll(() =>
        page.locator("audio").evaluate((a: HTMLAudioElement) => a.duration),
      )
      .toBeGreaterThan(15);
    await click("Listen");
    await choose();
    await click("Continue");
    await click("Try it out");
    if (Number(l.number) % 2 === 0) {
      await click("Phone only");
      await choose();
      await click("Reveal result");
    } else {
      await click("With a radio");
      await choose();
    }
    await click("Start check");
    for (const [i, q] of l.checks.entries()) {
      await expect(page.locator("article small")).toContainText(q.id);
      await expect(
        page.getByRole("button", { name: "Check answer" }),
      ).toBeDisabled();
      await choose();
      await page.getByRole("checkbox").check();
      await click("Check answer");
      await expect(page.getByText(q.why, { exact: true })).toBeVisible();
      await click(i === l.checks.length - 1 ? "Reflect" : "Next question");
    }
    await click("Complete lesson");
    if (l !== lessons.at(-1))
      await click(
        "Next lesson · " + String(Number(l.number) + 1).padStart(2, "0"),
      );
  }
  await click("Progress");
  await click("Quick review · 5");
  await expect(page.locator("footer")).toContainText("Saved");
  await page.reload();
  for (let i = 5; i > 0; i--) {
    await expect(page.locator("article small")).toContainText(i + " left");
    await choose();
    await click("Check answer");
    await click(i > 1 ? "Next review" : "End review");
  }
  await expect(page.locator(".hero small")).toContainText("15");
  await click("Learn");
  await expect(page.getByText("14 of 15 lessons complete")).toBeVisible();
  await page.locator(".unit").first().click();
  await expect(page.locator(".options button").first()).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});
