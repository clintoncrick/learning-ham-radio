import { control } from "./control";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { pool } from "../src/domain/study";
test("scheduled review works offline and returns to Progress after the last due question", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.clock.setFixedTime(new Date("2027-01-01T12:00:00Z"));
  await page.goto("/#/question/T7A07");
  await expect(page.locator("footer")).toContainText("Ready offline", {
    timeout: 20000,
  });
  await context.setOffline(true);
  const click = (name: string) => control(page, name).click();
  const answer = async (index: number) => {
    await expect(page.locator(".options [aria-pressed=true]")).toHaveCount(0);
    await page.locator(".options button").nth(index).click();
    await click("Check answer");
    await expect(page.getByText(/Next review for this question/)).toBeVisible();
  };
  await answer(0);
  await expect(page.getByText(/A key input times/)).toBeVisible();
  await page.goto("/#/question/T4B02");
  await expect(page.getByText(/Independent practice · T4B02/)).toBeVisible();
  await page.getByRole("checkbox").check();
  await answer(0);
  await click("Progress");
  await expect(page.getByText(/All caught up/)).toBeVisible();
  await page.clock.setFixedTime(new Date("2027-01-01T12:11:00Z"));
  await page.reload();
  const dueButton = page.getByRole("button", {
    name: "Review due questions · 2",
  });
  await expect(dueButton).toBeVisible();
  const box = (await dueButton.boundingBox())!;
  const line = (await page.locator(".study-due details").boundingBox())!;
  expect(line.y - box.y - box.height).toBeGreaterThanOrEqual(16);
  await click("Review due questions · 2");
  await expect(page).toHaveURL(/review\/T4B02$/);
  await answer(0);
  await click("Next due");
  await expect(page).toHaveURL(/review\/T7A07$/);
  await answer(1);
  await expect(page.getByText("All caught up for now.")).toBeVisible();
  await click("Back to progress");
  await expect(page).toHaveURL(/progress$/);
  await expect(page.getByText(/No outstanding misses/)).toBeVisible();
  await expect(page.locator(".totals")).toContainText("0/50");
});
test("offline topic practice explains a miss, opens blank and clears after a confident retry", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/#/question/T4B02");
  await expect(page.locator("footer")).toContainText("Ready offline", {
    timeout: 20000,
  });
  await context.setOffline(true);
  const click = (name: string) => control(page, name).click();
  await page.locator(".options button").nth(1).click();
  await expect(page.getByText(/These encoders/)).toHaveCount(0);
  await click("Check answer");
  await expect(page.getByText(/These encoders/)).toBeVisible();
  await page.getByText("Compare the other choices").click();
  await expect(
    page.getByText(
      /Automatic frequency control keeps|Automatic frequency control corrects/,
    ),
  ).toBeVisible();
  await click("Progress");
  await page.reload();
  const topics = page.getByRole("region", { name: "Practice by topic" });
  await expect(topics).toContainText("Practice · Missed · T4B02");
  await topics.getByRole("button").click();
  await expect(page.locator(".options [aria-pressed=true]")).toHaveCount(0);
  await expect(page.getByText(/These encoders/)).toHaveCount(0);
  await page.locator(".options button").first().click();
  await click("Check answer");
  await click("Try another on this topic");
  await expect(page).toHaveURL(/question\/T4B04$/);
  await expect(page.locator(".options [aria-pressed=true]")).toHaveCount(0);
  await click("Progress");
  await expect(topics).toContainText("No outstanding misses");
  await expect(page.locator(".totals")).toContainText("0/50");
});
test("radio lab and question bank work offline without course activity", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/");
  await expect(page.locator("footer")).toContainText("Ready offline");
  await context.setOffline(true);
  const click = async (name: string) => control(page, name).click();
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
  await expect(page).toHaveURL(/#\/bank\?review=1$/);
  await expect(page.getByRole("checkbox")).toBeChecked();
  await expect(page.getByText("3 matches")).toBeVisible();
  await expect(page.getByText(/3 of 409 tried/)).toBeVisible();
});
