import { test, expect, type Route } from "@playwright/test";

test("Google opt-in, guest copy, manual sync and offline resume", async ({
  page,
  context,
  browser,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  let user = "",
    requests = 0;
  const cloud: Record<string, unknown[]> = {};
  await page.route("https://accounts.google.com/gsi/client", (route) => {
    requests++;
    return route.fulfill({
      contentType: "application/javascript",
      body: `
    let callback;
    window.google={accounts:{id:{
      initialize:config=>callback=config.callback,
      renderButton:node=>{
        const button=document.createElement('button');
        button.innerText="Test Google identity";
        button.onclick=()=>callback({credential:"fixture"});
        node.replaceChildren(button);
      }
    }}};
    `,
    });
  });
  const next = "alice";
  const service = (route: Route) => {
    const request = route.request(),
      url = new URL(request.url());
    const ok = (json: unknown) => route.fulfill({ json });
    if (url.pathname === "/api/session")
      return ok({
        enabled: true,
        session: user
          ? {
              learner: user,
              email: user + "@example.org",
              expires: Date.now() + 100000,
            }
          : null,
      });
    if (url.pathname === "/api/auth/challenge")
      return ok({ client: "fixture", nonce: "once" });
    if (url.pathname === "/api/auth/google") {
      user = next;
      return ok({ ok: true });
    }
    if (request.headers()["x-lhr-profile"] !== user || !user)
      return route.fulfill({ status: 403 });
    if (url.pathname === "/api/logout") {
      user = "";
      return ok({ ok: true });
    }
    if (url.pathname === "/api/sync") {
      const history = (cloud[user] ??= []);
      if (request.method() === "GET")
        return ok({
          events: history.slice(Number(url.searchParams.get("offset"))),
        });
      history.push(...request.postDataJSON().events);
      return ok({ ok: true });
    }
    return route.fulfill({ status: 404 });
  };
  await page.route("**/api/**", service);
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const signin = async () => {
    await click("Progress");
    await click("Connect Google");
    await click("Test Google identity");
    await expect(page.locator(".guest")).toHaveText("Account");
  };
  await page.goto("/");
  await expect(page.locator("footer")).toContainText("Ready offline");
  await page.locator(".options button").nth(1).click();
  await click("Continue");
  expect(requests).toBe(0);
  await signin();
  await expect(page.getByText(/alice@example.org/)).toBeVisible();
  await click("Copy guest progress");
  await expect(page.getByText(/Guest progress copied/)).toBeVisible();
  await click("Sync now");
  await expect(page.getByText(/Sync finished/)).toBeVisible();
  expect(cloud.alice.length).toBeGreaterThanOrEqual(2);
  const phone = await browser.newContext({
    viewport: { width: 360, height: 780 },
  });
  try {
    const other = await phone.newPage();
    await other.route("**/api/**", service);
    await other.goto(page.url());
    await other.getByRole("button", { name: "Sync now" }).click();
    await expect(other.getByText(/Sync finished/)).toBeVisible();
    await other.getByRole("button", { name: "Today" }).click();
    await expect(other.getByText("Try lowering the squelch.")).toBeVisible();
    await other.getByRole("button", { name: "Try it out" }).click();
    await other.getByRole("button", { name: "Progress" }).click();
    await other.getByRole("button", { name: "Sync now" }).click();
    await expect(other.getByText(/Sync finished/)).toBeVisible();
  } finally {
    await phone.close();
  }
  await click("Today");
  await expect(page.getByText("Try lowering the squelch.")).toBeVisible();
  await context.setOffline(true);
  await page.unroute("**/api/**");
  await page.reload();
  await expect(page.getByText("Try lowering the squelch.")).toBeVisible();
  await expect(page.locator(".guest")).toHaveText("Account");
  await page.route("**/api/**", service);
  await context.setOffline(false);
  await click("Progress");
  await click("Sync now");
  await expect(page.getByText(/Sync finished/)).toBeVisible();
  await click("Today");
  await expect(page.getByText("Choose one experiment")).toBeVisible();
});

test("changing account clears the old lesson view and sign-out returns to the unchanged guest", async ({
  page,
}) => {
  let user = "account-a";
  await page.route("**/api/**", (route) => {
    if (route.request().url().endsWith("/logout")) user = "";
    return route.fulfill({
      json: {
        enabled: true,
        session: user
          ? {
              learner: user,
              email: user + "@example.org",
              expires: Date.now() + 100000,
            }
          : null,
      },
    });
  });
  await page.goto("/");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await expect(page.getByText(/account-a@example.org/)).toBeVisible();
  await click("Today");
  await page.locator(".options button").first().click();
  await click("Continue");
  await expect(page.locator("footer")).toContainText("Saved");
  user = "account-b";
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(page.getByText(/account-b@example.org/)).toBeVisible();
  await click("Today");
  await expect(page.locator(".options [aria-pressed=true]")).toHaveCount(0);
  await click("Progress");
  await click("Sign out");
  await expect(page.locator(".guest")).toHaveText("Guest");
  await expect(page.getByText("Make a prediction")).toBeVisible();
});
