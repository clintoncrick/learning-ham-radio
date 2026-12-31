import { control } from "./control";
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const button = (page: Page, name: string) => control(page, name);
async function audit(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual(
    [],
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
}
for (const mobile of [true, false]) {
  test(
    mobile
      ? "phone simulation, offline and restore"
      : "laptop keyboard, no signal",
    async ({ page, context, browser, baseURL }) => {
      await page.setViewportSize(
        mobile ? { width: 360, height: 780 } : { width: 1366, height: 900 },
      );
      await page.goto("/");
      const act = async (name: string) => {
        const target = button(page, name);
        if (mobile) await target.click();
        else await target.press("Enter");
      };
      const choose = async (i: number) => {
        await expect(
          page.locator('.options [aria-pressed="true"]'),
        ).toHaveCount(0);
        const target = page.locator(".options button").nth(i);
        if (mobile) await target.click();
        else await target.press("Enter");
      };
      await expect(page.locator("footer")).toContainText("Ready offline");
      const shell = await page.evaluate(async () => {
        const response = await caches.match("/");
        return { status: response?.status, redirected: response?.redirected };
      });
      expect(shell).toEqual({ status: 200, redirected: false });
      await audit(page);
      await choose(1);
      await act("Continue");
      await act("Try it out");
      if (mobile) {
        await act("Phone only");
        await page.locator("select").first().selectOption("2");
        await page.locator("select").last().selectOption("4");
        await expect(page.getByText(/two 5s/)).toHaveCount(0);
        await act("Reveal result");
        await expect(page.getByText(/two 5s/)).toBeVisible();
      } else {
        await act("Two radios");
        await choose(3);
      }
      await act("Start check");
      await choose(1);
      await page.getByRole("checkbox").press("Space");
      await expect(page.locator("footer")).toContainText("Saved");
      await page.close();
      await context.setOffline(true);
      page = await context.newPage();
      await page.setViewportSize(
        mobile ? { width: 360, height: 780 } : { width: 1366, height: 900 },
      );
      await page.clock.setFixedTime(new Date(Date.now() + 6 * 86400000));
      await page.goto("/");
      await expect(page.getByRole("checkbox")).toBeChecked();
      await expect(page.locator(".options button").nth(1)).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await act("Listen");
      await page.locator("audio").evaluate(async (el: HTMLAudioElement) => {
        await el.play();
        el.currentTime = 10;
        el.pause();
      });
      await expect(page.locator("footer")).toContainText("Saved");
      await page.reload();
      await act("Listen");
      await expect
        .poll(() =>
          page
            .locator("audio")
            .evaluate((el: HTMLAudioElement) => el.currentTime),
        )
        .toBeGreaterThan(9);
      await act("Listen");
      await expect(page.getByRole("checkbox")).not.toBeChecked();
      await choose(1);
      await page.getByRole("checkbox").press("Space");
      await act("Check answer");
      await expect(
        page.getByText(/variable frequency oscillator/),
      ).toBeVisible();
      await audit(page);
      for (const choice of [0, 3, 2]) {
        await act("Next question");
        await choose(choice);
        await act("Check answer");
      }
      await act("Reflect");
      await act("Review T4B02");
      await choose(0);
      const check = (await button(page, "Check answer").boundingBox())!;
      const leave = (await button(page, "Leave review").boundingBox())!;
      if (mobile) {
        expect(leave.y - check.y - check.height).toBeGreaterThanOrEqual(15);
        expect(leave.width).toBe(check.width);
      } else {
        expect(leave.y).toBe(check.y);
        expect(leave.height).toBe(check.height);
        expect(leave.x + leave.width).toBeLessThan(check.x);
      }
      await act("Check answer");
      await act("Return to lesson");
      await expect(button(page, "Complete lesson")).toBeEnabled();
      if (!mobile) {
        await page.locator("textarea").first().fill("The VFO knob tunes.");
        await page
          .locator("textarea")
          .last()
          .fill("Squelch already muted the words.");
      }
      await act("Complete lesson");
      await expect(page.locator("footer")).toContainText("Saved");
      await page.reload();
      await expect(
        page.getByRole("heading", { name: "Lesson complete" }),
      ).toBeVisible();
      await act("Progress");
      await audit(page);
      const pending = page.waitForEvent("download");
      await act("Export JSON");
      const backup = await (await pending).path();
      const fresh = await browser.newPage();
      await fresh.goto(baseURL!);
      await button(fresh, "Progress").click();
      fresh.once("dialog", (dialog) => dialog.accept());
      await fresh.locator("input[type=file]").setInputFiles(backup);
      await expect(fresh.getByText("Progress restored.")).toBeVisible();
      await fresh.reload();
      await expect(
        fresh.getByRole("heading", { name: "Your progress" }),
      ).toBeVisible();
      await button(fresh, "Today").click();
      await expect(
        fresh.getByRole("heading", { name: "Lesson complete" }),
      ).toBeVisible();
      await fresh.locator("summary").filter({ hasText: "T4B02" }).click();
      await expect(
        fresh.getByText(/variable frequency oscillator/),
      ).toBeVisible();
      await fresh.close();
    },
  );
}
