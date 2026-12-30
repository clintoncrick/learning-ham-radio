import { expect, test } from "@playwright/test";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";

test("release checks work even if the browser blocks worker registration", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    serviceWorkers: "block",
    baseURL,
  });
  try {
    const page = await context.newPage();
    await page.route("**/version.json*", (route) =>
      route.fulfill({ json: { version: "9.2.0", build: "aaaaaaaaaaaaaaaa" } }),
    );
    await page.goto("/");
    await expect(page.locator("footer")).toContainText(
      "Version 9.2.0 is available.",
    );
    await expect(
      page.getByRole("button", { name: "Check for updates" }),
    ).toBeEnabled();
  } finally {
    await context.close();
  }
});

test("a waiting update reloads only on request and keeps offline progress", async ({
  page,
  context,
  baseURL,
}) => {
  let revision = 1;
  const release = JSON.parse(readFileSync("dist/version.json", "utf8"));
  const next = "1234567890abcdef";
  let denied = false;
  let invalid = false;
  let publish = false;
  const script = readFileSync("dist/sw.js", "utf8");
  expect(script.split('self.addEventListener("fetch"')[0]).not.toContain(
    '"/version.json"',
  );
  expect(script).not.toContain('"/_headers"');
  expect(script).toContain(release.build);
  const server = createServer(async (req, res) => {
    const path = req.url!;
    if (path.startsWith("/version.json")) {
      if (denied) {
        res.writeHead(302, { location: "/login" });
        res.end();
        return;
      }
      if (invalid) {
        res.writeHead(200, { "content-type": "text/html" });
        res.end("<p>Sign in</p>");
        return;
      }
      res.setHeader("Content-Type", "application/json");
      res.end(
        JSON.stringify(
          revision === 1
            ? release
            : {
                version: revision === 2 ? release.version : "9.1.0",
                build: next,
              },
        ),
      );
      return;
    }
    if (path === "/sw.js") {
      res.setHeader("Content-Type", "text/javascript");
      res.end(publish ? script.replace(release.build, next) : script);
      return;
    }
    if (path === "/" && publish) {
      res.setHeader("Content-Type", "text/html");
      res.end(
        readFileSync("dist/index.html", "utf8").replace(release.build, next),
      );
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
    const footer = page.locator("footer");
    await expect(footer).toContainText("Ready offline", { timeout: 20000 });
    await expect(page.locator("meta[name=lhr-build]")).toHaveAttribute(
      "content",
      release.build,
    );
    await check.click();
    await expect(page.getByText("Up to date.")).toBeVisible();
    await page.locator(".options button").first().click();
    await page.getByRole("button", { name: "Check answer" }).click();
    denied = true;
    await check.click();
    await expect(
      footer.getByRole("link", { name: "Reconnect" }),
    ).toHaveAttribute("href", "/api/reconnect");
    await expect(footer).not.toContainText("Up to date.");
    denied = false;
    invalid = true;
    await check.click();
    await expect(footer).toContainText("Couldn’t verify");
    invalid = false;
    // Even if the browser sees an identical worker, announce the new build.
    revision++;
    await page.evaluate(() =>
      document.dispatchEvent(new Event("visibilitychange")),
    );
    await expect(footer).toContainText("A new build is available.");
    await expect(footer).toContainText("Download hasn’t started");
    revision++;
    await check.click();
    await expect(footer).toContainText("Version 9.1.0 is available.");
    await expect(page.getByRole("button", { name: "Update now" })).toHaveCount(
      0,
    );
    publish = true;
    await check.click();
    const update = page.getByRole("button", { name: "Update now" });
    await expect(update).toBeVisible({ timeout: 20000 });
    await expect(page.getByText(/A key input times/)).toBeVisible();
    await context.setOffline(true);
    await Promise.all([page.waitForEvent("load"), update.click()]);
    await expect(check).toBeVisible();
    await expect(page.locator("meta[name=lhr-build]")).toHaveAttribute(
      "content",
      next,
    );
    await check.click();
    await expect(footer).toContainText("Offline.");
    await page.getByRole("button", { name: "Progress", exact: true }).click();
    await expect(page.getByText(/Practice · Missed · T7A07/)).toBeVisible();
  } finally {
    server.close();
    server.closeAllConnections();
  }
});
