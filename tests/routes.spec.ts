import { expect, test } from "@playwright/test";
test("offline lesson and question links restore navigation without sharing answers", async ({
  page,
  context,
}) => {
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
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
