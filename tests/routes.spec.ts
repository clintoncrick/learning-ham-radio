import { control } from "./control";
import { expect, test } from "@playwright/test";
test("shared experiments preview the right tab without advancing a new learner", async ({
  page,
}) => {
  await page.goto("/#/lesson/7?experiment=radio");
  await expect(control(page, "With a radio")).toHaveAttribute(
    "aria-current",
    "page",
  );
  await control(page, "Phone only").click();
  await expect(page).toHaveURL(/experiment=phone$/);
  await control(page, "Resume lesson").click();
  await expect(page.getByText("Make a prediction")).toBeVisible();
});

test("week and event filters survive shared links and browser history", async ({
  page,
}) => {
  await page.goto("/#/learn");
  const week = page.getByLabel("Study week");
  await week.selectOption("4");
  await expect(page).toHaveURL(/learn\?week=4$/);
  await page.reload();
  await expect(week).toHaveValue("4");
  await control(page, "Local").click();
  await page.getByLabel("How to join").selectOption("FM");
  await expect(page).toHaveURL(/local\?kind=FM$/);
  await page.reload();
  await expect(page.getByLabel("How to join")).toHaveValue("FM");
  await control(page, "Clear filters").click();
  await page.goBack();
  await expect(page.getByLabel("How to join")).toHaveValue("FM");
});

test("header links expose real destinations and open independently", async ({
  page,
  context,
}) => {
  await page.goto("/#/lesson/9");
  const header = page.getByRole("banner");
  for (const name of [
    "Today",
    "Learn",
    "Glossary",
    "Lab",
    "Local",
    "Exam",
    "Progress",
    "Learning Ham Radio home",
    "Guest",
  ]) {
    const path =
      name === "Guest"
        ? "progress"
        : name === "Learning Ham Radio home"
          ? "today"
          : name.toLowerCase();
    await expect(
      header.getByRole("link", { name, exact: true }),
    ).toHaveAttribute("href", "#/" + path);
  }
  const popup = context.waitForEvent("page");
  await header
    .getByRole("link", { name: "Glossary" })
    .click({ modifiers: ["ControlOrMeta"] });
  const tab = await popup;
  await expect(tab).toHaveURL(/#\/glossary$/);
  await expect(tab.getByRole("searchbox")).toBeVisible();
  await expect(page).toHaveURL(/#\/lesson\/9$/);
  await tab.close();
});
test("lesson 9 introduces both modes before Predict and compares their widths", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/#/lesson/9");
  const intro = page.getByRole("region", { name: "Intro", exact: true });
  await expect(intro).toContainText("frequency modulation (FM)");
  await intro.getByRole("link", { name: "SSB", exact: true }).click();
  await expect(page).toHaveURL(/lesson\/9\?term=ssb$/);
  await expect(page.getByRole("dialog")).toContainText("same speech");
  await page.keyboard.press("Escape");
  await expect(page.locator(".options [aria-pressed=true]")).toHaveCount(0);
  await page.locator(".options button").first().click();
  await page.getByRole("button", { name: "Continue" }).click();
  const recap = page.getByText("Lesson intro", { exact: true });
  await recap.click();
  await expect(page.locator("article details[open]")).toContainText(
    "Frequency tells you where to tune",
  );
  await recap.click();
  await expect(page.locator("article")).toContainText(
    "Each group is a sideband",
  );
  const widths = await page
    .locator(".comparison span[aria-hidden]")
    .evaluateAll((bars) =>
      bars.map((bar) => bar.getBoundingClientRect().width),
    );
  expect(widths[0]).toBeGreaterThan(0);
  expect(widths[0] * 4).toBeCloseTo(widths[1], 0);
  await page.getByText("Try another example", { exact: true }).click();
  await page.getByText("Show reasoning", { exact: true }).click();
  await expect(page.locator("article")).toContainText("Matching the mode");
});
test("a definition travels with the lesson question and never changes the answer", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/#/lesson/7/question/T3C05");
  await expect(page.locator("footer")).toContainText("Ready offline");
  await context.setOffline(true);
  const term = page.getByRole("link", { name: "Diffraction", exact: true });
  const dialog = page.getByRole("dialog", { name: "Diffraction" });
  await page.locator(".options button").first().click();
  await term.click();
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/lesson\/7\/question\/T3C05\?term=diffraction$/);
  await page.goBack();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator(".options [aria-pressed=true]")).toHaveCount(1);
  await page.goForward();
  await expect(dialog).toBeVisible();
  await page.reload();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(page).toHaveURL(/lesson\/7\/question\/T3C05$/);
  await expect(page.locator(".options [aria-pressed=true]")).toHaveCount(0);
  await page.getByRole("link", { name: "Glossary" }).click();
  const search = page.getByRole("searchbox");
  await search.fill("ionospheric");
  await page.getByRole("link", { name: "Ionosphere", exact: true }).click();
  await expect(page).toHaveURL(/glossary\?q=ionospheric&term=ionosphere$/);
  await expect(page.getByRole("dialog")).toContainText("electrons");
  await page.getByRole("button", { name: "Close definition" }).click();
  await expect(search).toHaveValue("ionospheric");
  await page.goto("/#/glossary?term=vhf");
  await expect(page.getByRole("dialog")).toContainText("30 to 300 MHz");
  await page.getByRole("link", { name: "Browse glossary" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(search).toHaveValue("");
});
test("lesson checks track question IDs, history and offline refresh", async ({
  page,
  context,
}) => {
  const click = (name: string) => control(page, name).click();
  const choose = () => page.locator(".options button").first().click();
  await page.goto("/#/lesson/7");
  await expect(page.locator("footer")).toContainText("Ready offline");
  await context.setOffline(true);
  await choose();
  await click("Continue");
  await click("Try it out");
  await click("With a radio");
  await expect(page).toHaveURL(/lesson\/7\?experiment=radio$/);
  await click("Phone only");
  await expect(page).toHaveURL(/experiment=phone$/);
  await page.goBack();
  await expect(control(page, "With a radio")).toHaveAttribute(
    "aria-current",
    "page",
  );
  await page.reload();
  await expect(control(page, "With a radio")).toHaveAttribute(
    "aria-current",
    "page",
  );
  await choose();
  await click("Start check");
  await expect(page).toHaveURL(/#\/lesson\/7\/question\/T3C11$/);
  await choose();
  await click("Check answer");
  await click("Next question");
  const second = "#/lesson/7/question/T3C05";
  await expect(page).toHaveURL(/#\/lesson\/7\/question\/T3C05$/);
  await expect(
    page.getByRole("link", { name: "Copy question link" }),
  ).toHaveAttribute("href", second);
  await expect(
    page.getByRole("link", { name: "Copy lesson link" }),
  ).toHaveAttribute("href", "#/lesson/7");
  await choose();
  await page.getByRole("checkbox").check();
  await expect(page.locator("footer")).toContainText("Saved on this device");
  await page.reload();
  await expect(page.locator("article small")).toContainText(
    "Question 2 of 4 · T3C05",
  );
  await expect(page.getByRole("checkbox")).not.toBeChecked();
  await expect(page.locator(".options [aria-pressed=true]")).toHaveCount(0);
  await page.goBack();
  await expect(page.locator("article small")).toContainText(
    "Question 1 of 4 · T3C11",
  );
  await page.goForward();
  await expect(page.locator("article small")).toContainText("T3C05");
  for (const id of ["T3C05", "T3C01", "T3C02"]) {
    await expect(page.locator("article small")).toContainText(id);
    await choose();
    await click("Check answer");
    await click(id === "T3C02" ? "Reflect" : "Next question");
  }
  await expect(page).toHaveURL(/#\/lesson\/7$/);
});
test("shared lesson questions open blank and leave lesson progression alone", async ({
  page,
}) => {
  await page.goto("/#/lesson/7/question/T3C05");
  await expect(page.locator("article small")).toContainText(
    "Question 2 of 4 · T3C05",
  );
  await expect(page.locator(".options [aria-pressed=true]")).toHaveCount(0);
  await page.locator(".options button").first().click();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.locator("article .note")).toBeVisible();
  await page.getByRole("button", { name: "Resume lesson" }).click();
  await expect(page.getByText("Make a prediction")).toBeVisible();
  await page.goto("/#/lesson/7/question/T4B02");
  await expect(page.getByText(/link is unavailable/)).toBeVisible();
  await expect(page.getByText("Make a prediction")).toBeVisible();
});
test("offline lesson and question links restore navigation without sharing answers", async ({
  page,
  context,
}) => {
  const button = (name: string) => control(page, name);
  await page.goto("/#/lesson/12");
  await expect(page.locator("footer")).toContainText("Ready offline");
  const lesson = page.locator(".hero small");
  await expect(lesson).toContainText("Lesson 12");
  await expect(
    page.getByRole("link", { name: "Copy lesson link" }),
  ).toHaveAttribute("href", "#/lesson/12");
  await context.setOffline(true);
  await page.locator(".options button").first().click();
  await button("Continue").click();
  await expect(page.locator("footer")).toContainText("Saved");
  await page.reload();
  await expect(button("Try it out")).toBeVisible();
  await button("Learn").click();
  await button("Practice question bank").click();
  await page.getByRole("searchbox").fill("T4B02");
  await page.locator(".unit").first().click();
  await expect(page).toHaveURL(/#\/question\/T4B02$/);
  await expect(
    page.getByRole("link", { name: "Copy question link" }),
  ).toHaveAttribute("href", "#/question/T4B02");
  await page.locator(".options button").first().click();
  await page.getByRole("checkbox").check();
  await button("Check answer").click();
  await expect(page.locator("footer")).toContainText("Saved");
  await page.reload();
  await expect(button("Check answer")).toBeDisabled();
  await expect(page.locator(".options [aria-pressed=true]")).toHaveCount(0);
  await expect(page.getByRole("checkbox")).not.toBeChecked();
  await page.goBack();
  await expect(page.getByRole("searchbox")).toBeVisible();
  await page.goForward();
  await expect(button("Check answer")).toBeDisabled();
  await page.goto("/#/question/BAD");
  await expect(page.getByText(/link is unavailable/)).toBeVisible();
  await expect(lesson).toContainText("Lesson 12");
});
test("an independent question URL opens blank from a fresh browser", async ({
  page,
}) => {
  await page.goto("/#/question/T4B02");
  await expect(
    page.getByRole("button", { name: "Check answer" }),
  ).toBeDisabled();
  await expect(page.locator(".options [aria-pressed=true]")).toHaveCount(0);
  await page.getByRole("button", { name: "Back to bank" }).click();
  await expect(page.getByText(/0 of 409 tried/)).toBeVisible();
});
