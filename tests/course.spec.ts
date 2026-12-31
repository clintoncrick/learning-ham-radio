import { control } from "./control";
import { test, expect } from "@playwright/test";
import { lessons, pools } from "../src/content/course";
import { introductions } from "../src/content/introductions";
test("ten weeks offline, independent positions and five-item review", async ({
  page,
  context,
}) => {
  test.setTimeout(480000);
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/");
  const click = async (name: string) => control(page, name).click();
  const choose = async () => {
    await expect(page.locator(".options [aria-pressed=true]")).toHaveCount(0);
    await page.locator(".options button").first().click();
  };
  await expect(page.locator("footer")).toContainText("Ready offline");
  await context.setOffline(true);
  const checkIntro = async (number: string) => {
    const intro = page.getByRole("region", { name: "Intro", exact: true });
    await expect(intro).toBeVisible();
    await expect(intro.locator("p")).toHaveText(introductions[number]);
    await expect(
      page.locator("article .lesson-intro ~ .options"),
    ).toBeVisible();
  };
  await checkIntro(lessons[0].number);
  await choose();
  await click("Learn");
  const week = page.getByLabel("Study week");
  await week.selectOption("10");
  await expect(page.locator(".unit")).toHaveCount(5);
  await expect(page.locator(".unit").last()).toContainText("Review 3");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
  await week.selectOption("0");
  await page.locator(".unit").nth(1).click();
  for (const l of lessons.slice(1)) {
    await checkIntro(l.number);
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
    if (l.number === "16") {
      await page.getByText("Try another example", { exact: true }).click();
      await page.getByText("Show reasoning", { exact: true }).click();
      await expect(page.getByText(/ARES registration records/)).toBeVisible();
    }
    await expect(page.locator("article figure")).toHaveCount(l.diagrams.length);
    await click("Try it out");
    if (Number(l.number) % 2 === 0) {
      await click("Phone only");
      await choose();
      await click("Reveal result");
    } else {
      await click(Number(l.number) >= 16 ? "Radio or paper" : "With a radio");
      await choose();
    }
    await click("Start check");
    for (const [i, q] of l.checks.entries()) {
      await expect(page.locator("article small")).toContainText(q.id);
      const figure = pools[0].items.find((item) => item.id === q.id)?.figure;
      if (figure) {
        const image = page.locator("article figure img");
        await expect(image).toHaveAttribute(
          "src",
          pools[0].figures[figure as keyof (typeof pools)[0]["figures"]],
        );
        await expect
          .poll(() =>
            image.evaluate((img: HTMLImageElement) => img.naturalWidth),
          )
          .toBeGreaterThan(0);
      }
      await expect(
        page.getByRole("button", { name: "Check answer" }),
      ).toBeDisabled();
      await choose();
      await page.getByRole("checkbox").check();
      await click("Check answer");
      if (q.id === "T1A01") {
        await expect(page.getByText("Why A misses")).toBeVisible();
        await page.getByText("Compare the other choices").click();
        await expect(
          page.getByText(/Contesting is one activity/),
        ).toBeVisible();
      }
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
  await page.getByText("Progress by week").click();
  await expect(
    page.getByRole("progressbar", { name: "Week 10 sessions complete" }),
  ).toHaveAttribute("value", "5");
  await click("Quick review · 5");
  await expect(page.locator("footer")).toContainText("Saved");
  await page.reload();
  for (let i = 5; i > 0; i--) {
    await expect(page.locator("article small")).toContainText(i + " left");
    await choose();
    await click("Check answer");
    await click(i > 1 ? "Next review" : "End review");
  }
  await expect(page.locator(".hero small")).toContainText("50");
  await click("Learn");
  await expect(page.getByText("49 of 50 lessons complete")).toBeVisible();
  await page.locator(".unit").first().click();
  await expect(page.locator(".options button").first()).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});
