import { control } from "./control";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("credits and full license texts are available offline on a phone", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await page.goto("/#/progress");
  await expect(page.locator("footer")).toContainText("Ready offline");
  await page.getByRole("link", { name: "About & licenses" }).click();
  await expect(page).toHaveURL(/progress\?section=about$/);
  await context.setOffline(true);
  await page.reload();
  const about = page.locator("#progress-about");
  for (const title of [
    "Teaching materials and sources",
    "Code license",
    "Third-party notices",
  ]) {
    await about.getByText(title, { exact: true }).click();
  }
  await expect(about.getByText(/Microsoft Zira Desktop/)).toBeVisible();
  await expect(
    about.getByRole("link", { name: /Technician pool and diagrams/ }),
  ).toHaveAttribute("href", /ncvec.org/);
  await expect(about.locator("pre").first()).toContainText(
    "Learning Ham Radio contributors",
  );
  const notices = about.locator("pre").last();
  for (const name of [
    "Block65 Pte Ltd",
    "Sindre Sorhus",
    "SIL OPEN FONT LICENSE",
    "Lucide Icons",
    "Meta Platforms",
  ]) {
    await expect(notices).toContainText(name);
  }
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
});

test("a profile sets the repeater default while shared links override it", async ({
  page,
}) => {
  await page.goto("/#/progress");
  const preferred = page.getByLabel("Preferred radio");
  await preferred.selectOption("uv-5r8w");
  await page.reload();
  await expect(preferred).toHaveValue("uv-5r8w");
  await page.goto("/#/lab/repeater");
  await expect(page).toHaveURL(/repeater\?radio=uv-5r8w$/);
  const radio = page.getByLabel("Radio profile");
  await expect(radio).toHaveValue("uv-5r8w");
  await radio.selectOption("");
  await expect(page).toHaveURL(/radio=generic$/);
  await page.reload();
  await expect(radio).toHaveValue("");
  await page.goto("/#/progress");
  await expect(preferred).toHaveValue("uv-5r8w");
  await preferred.selectOption("");
  await page.goto("/#/lab/repeater?radio=uv-5r8w&step=3");
  await expect(radio).toHaveValue("uv-5r8w");
  await page.goto("/#/lab/repeater");
  await expect(radio).toHaveValue("");
});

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

test("the cookbook and guided keypad share steps, listing and history", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/#/lab/repeater?radio=uv-5r8w&listing=146.940");
  await expect(page.locator("footer")).toContainText("Ready offline");
  await context.setOffline(true);
  const book = page.getByRole("list", { name: "Radio setup steps" });
  const active = book.locator('[aria-current="step"]');
  const guide = page.getByRole("group", { name: "Guided practice" });
  await expect(book.getByRole("listitem")).toHaveCount(9);
  await expect(active).toContainText("Switch to frequency mode");
  const offset = book.getByRole("link", { name: /Set OFFSET/ });
  await expect(offset.locator("kbd")).toHaveText([
    "0",
    "0",
    "6",
    "0",
    "0",
    "MENU",
    "EXIT",
  ]);
  await expect(offset).toHaveAttribute(
    "href",
    "#/lab/repeater?radio=uv-5r8w&listing=146.940&step=7",
  );
  await offset.click();
  await expect(guide).toBeFocused();
  await expect(active).toContainText("Set OFFSET");
  await guide.getByRole("button", { name: "0", exact: true }).click();
  await guide.getByRole("button", { name: "Show step 7 in cookbook" }).click();
  await expect(offset).toBeFocused();
  await expect(active.locator("kbd").nth(1)).toHaveClass("next-key");
  await offset.click();
  await expect(guide.locator(".radio-screen span")).toHaveText("0");
  await page.goBack();
  await expect(active).toContainText("Switch to frequency mode");
  await page.goForward();
  await expect(active).toContainText("Set OFFSET");
  await page.getByLabel("Practice listing").selectOption("1");
  await expect(active).toContainText("Switch to frequency mode");
  await expect(
    book.getByRole("link", { name: /Set T-CTCS/ }).locator("kbd"),
  ).toHaveText(["0", "8", "8", "5", "MENU", "EXIT"]);
  await expect(page).not.toHaveURL(/step=/);
});

test("radio profile links restore the listing offline without sharing key presses", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/#/lab/repeater");
  await expect(page.locator("footer")).toContainText("Ready offline");
  await context.setOffline(true);
  await page.getByLabel("Radio profile").selectOption("uv-5r8w");
  await page.getByLabel("Practice listing").selectOption("2");
  await expect(page).toHaveURL(
    /lab\/repeater\?radio=uv-5r8w&listing=444\.500$/,
  );
  const radio = page.getByRole("region", { name: "Radio keypad practice" });
  const key = (name: string) =>
    radio.getByRole("button", { name, exact: true }).click({ timeout: 3000 });
  await key("MENU");
  await expect(radio.getByRole("status")).toContainText("Try again");
  await key("VFO/MR");
  await expect(page).toHaveURL(/step=2$/);
  await expect(radio.locator('[aria-current="step"]')).toContainText(
    "Select the upper line",
  );
  await page.reload();
  await expect(page.getByLabel("Practice listing")).toHaveValue("2");
  await expect(radio.getByRole("status")).toContainText("Step 2");
  await key("Restart");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  expect(
    (await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id),
  ).toEqual([]);
  await radio.getByRole("checkbox").uncheck();
  for (const k of [
    "VFO/MR",
    "A/B",
    ..."444500",
    "MENU",
    "2",
    "5",
    "MENU",
    "Up",
    "MENU",
    "EXIT",
    "MENU",
    "2",
    "6",
    "MENU",
    ..."05000",
    "MENU",
    "EXIT",
    "MENU",
    "1",
    "3",
    "MENU",
    ..."1230",
    "MENU",
    "EXIT",
  ])
    await key(k);
  await expect(radio.getByRole("status")).toContainText("449.500 MHz");
  await key("Restart");
  await expect(radio.getByRole("status")).toContainText("Step 1");
  await page.goBack();
  await expect(page.getByLabel("Practice listing")).toHaveValue("0");
  await page.goBack();
  await expect(radio).toHaveCount(0);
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
  await expect(page).toHaveURL(/#\/lab\/signals$/);
  await click("Repeater");
  await expect(page).toHaveURL(/#\/lab\/repeater$/);
  await page.reload();
  await click("147.540");
  await expect(page.getByText(/Check the sign/)).toBeVisible();
  await click("146.340");
  await click("88.5");
  await expect(page.getByText(/wrong tone/)).toBeVisible();
  await click("100.0");
  await expect(page.getByText(/Voice relayed/)).toBeVisible();
  await page.getByLabel("Practice listing").selectOption("2");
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
  await expect(page).toHaveURL(/#\/lab\/net-check-in$/);
  await page.goBack();
  await expect(control(page, "Repeater")).toHaveAttribute(
    "aria-current",
    "page",
  );
  await page.goForward();
  await page.reload();
  await expect(control(page, "Net check-in")).toHaveAttribute(
    "aria-current",
    "page",
  );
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
