import { control } from "./control";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("two offline tabs follow progress and an equal-length restore", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await expect(page.locator("footer")).toContainText("Ready offline");
  const other = await context.newPage();
  await other.goto("/");
  await expect(other.locator("footer")).toContainText("Ready offline");
  await context.setOffline(true);
  await page.locator(".options button").first().click();
  await expect(other.locator(".options button").first()).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  const pending = other.waitForEvent("download");
  await other.getByRole("link", { name: "Progress" }).click();
  await other.getByRole("button", { name: "Export JSON" }).click();
  const backup = await (await pending).path();
  const file = JSON.parse(
    (await import("node:fs")).readFileSync(backup, "utf8"),
  );
  file.events[0].id = "synthetic-replacement";
  file.events[0].patch.prediction = 2;
  other.once("dialog", (d) => d.accept());
  await other.locator("input[type=file]").setInputFiles({
    name: "demo.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(file)),
  });
  await expect(page.locator(".options button").last()).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("button", { name: "Continue" }).click();
  await other.getByRole("link", { name: "Today" }).click();
  await expect(other.getByText("Try lowering the squelch.")).toBeVisible();
  await other.getByRole("button", { name: "Try it out" }).click();
  await expect(page.getByText("Choose one experiment")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Choose one experiment")).toBeVisible();
});

test("repeater and net simulations stay independent offline", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/");
  await expect(page.locator("footer")).toContainText("Ready offline");
  await context.setOffline(true);
  const click = async (name: string) => control(page, name).click();
  await click("Lab");
  await click("Repeater");
  await click("147.540");
  await expect(page.getByText(/Check the sign/)).toBeVisible();
  await click("146.340");
  await click("88.5");
  await expect(page.getByText(/wrong tone/)).toBeVisible();
  await click("100.0");
  await expect(page.getByText(/Voice relayed/)).toBeVisible();
  await page.locator("select").selectOption("2");
  await click("449.500");
  await click("123.0");
  await expect(page.getByText(/Voice relayed/)).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(
    (await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id),
  ).toEqual([]);
  await click("Net check-in");
  await click("Check in as a visitor");
  await expect(page.getByText(/Try again/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue" })).toBeDisabled();
  for (const answer of [
    "Wait for the visitor call",
    "[Call sign], Sam, no traffic.",
    "Echo, Lima, Mike",
  ]) {
    await click(answer);
    await click("Continue");
  }
  await click("Listen for further instructions");
  await click("Finish rehearsal");
  await expect(page.getByText("Check-in complete")).toBeVisible();
  await click("Today");
  await expect(page.getByText("Make a prediction")).toBeVisible();
});

test("a stale tab retries safely after missing a broadcast", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await expect(page.locator("footer")).toContainText("Ready offline");
  const delayed = await context.newPage();
  await delayed.addInitScript(() => {
    Object.defineProperty(window, "BroadcastChannel", { value: undefined });
  });
  await delayed.goto("/");
  await expect(delayed.locator("footer")).toContainText("Saved");
  await page.locator(".options button").first().click();
  await expect(page.locator("footer")).toContainText("Saved");
  await delayed
    .locator(".options button")
    .last()
    .evaluate((button: HTMLButtonElement) => button.click());
  await expect(delayed.getByText(/Another tab saved first/)).toBeVisible();
  await expect(delayed.locator(".options button").first()).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await delayed.getByRole("button", { name: "Continue" }).click();
  await expect(delayed.locator("footer")).toContainText("Saved");
  // With broadcasts disabled in the writer, the reader refreshes on focus.
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(page.getByText("Try lowering the squelch.")).toBeVisible();
  await expect(delayed.getByText(/Another tab saved first/)).toHaveCount(0);
});
