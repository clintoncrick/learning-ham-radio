import { expect, test } from "@playwright/test";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";

test("a waiting update reloads only on request and keeps offline progress", async ({
  page,
  context,
  baseURL,
}) => {
  let revision = 1;
  const script = readFileSync("dist/sw.js", "utf8");
  const server = createServer(async (req, res) => {
    const path = req.url!;
    if (path === "/sw.js") {
      res.setHeader("Content-Type", "text/javascript");
      res.end(script.replace("lhr-", "lhr-" + revision + "-"));
      return;
    }
    const asset = await fetch(baseURL + path);
    res.setHeader("Content-Type", asset.headers.get("content-type")!);
    res.end(Buffer.from(await asset.arrayBuffer()));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const address = server.address();
    if (!address || typeof address === "string") throw Error("No port");
    await page.goto("http://127.0.0.1:" + address.port + "/#/question/T7A07");
    const check = page.getByRole("button", { name: "Check for updates" });
    await check.click();
    await expect(page.getByText("Up to date.")).toBeVisible();
    await page.locator(".options button").first().click();
    await page.getByRole("button", { name: "Check answer" }).click();
    revision++;
    await check.click();
    const update = page.getByRole("button", { name: "Update now" });
    await expect(update).toBeVisible({ timeout: 20000 });
    await expect(page.getByText(/A key input times/)).toBeVisible();
    await context.setOffline(true);
    await Promise.all([page.waitForEvent("load"), update.click()]);
    await expect(check).toBeVisible();
    await page.getByRole("button", { name: "Progress", exact: true }).click();
    await expect(page.getByText(/Practice · Missed · T7A07/)).toBeVisible();
  } finally {
    server.close();
    server.closeAllConnections();
  }
});
