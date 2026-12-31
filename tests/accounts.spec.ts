import { control } from "./control";
import { test, expect, type Route } from "@playwright/test";

test("sync changes leave the footer controls in place", async ({ page }) => {
  let hold = false,
    pause = false;
  let finish!: () => void;
  const gate = new Promise<void>((resolve) => {
    finish = resolve;
  });
  await page.route("**/api/**", async (route) => {
    if (route.request().url().endsWith("/session")) {
      if (pause) return route.abort();
      return route.fulfill({
        json: {
          enabled: true,
          session: {
            learner: "footer",
            email: "footer@example.org",
            expires: Date.now() + 120000,
          },
        },
      });
    }
    if (hold) await gate;
    return route.fulfill({ json: { events: [] } });
  });
  await page.goto("/#/progress");
  const footer = page.locator("footer");
  await expect(footer).toContainText("Ready offline");
  await page.evaluate(() => document.fonts.ready.then(() => true));
  hold = true;
  await page.getByLabel("Sync automatically on this device").check();
  const badge = footer.locator(".sync-status");
  const measure = async () => {
    const positions = [];
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      positions.push(
        await footer.evaluate((node) => {
          const bounds = node.getBoundingClientRect();
          return [
            bounds.height,
            ...Array.from(node.children, (child) => {
              const rect = child.getBoundingClientRect();
              return [
                rect.left,
                rect.top - bounds.top,
                rect.width,
                rect.height,
              ];
            }),
          ];
        }),
      );
    }
    return positions;
  };
  await expect(badge).toHaveText("Pending");
  const baseline = await measure();
  await expect(badge).toHaveText("Syncing");
  expect(await measure()).toEqual(baseline);
  finish();
  await expect(badge).toHaveText("Synced");
  expect(await measure()).toEqual(baseline);
  pause = true;
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(badge).toHaveText("Paused");
  expect(await measure()).toEqual(baseline);
});

test("a cached account can reconnect through Access or resume without uploading manual changes", async ({
  page,
}) => {
  let available = true,
    uploads = 0;
  await page.route("**/api/**", (route) => {
    const req = route.request();
    const path = new URL(req.url()).pathname;
    if (path === "/api/reconnect") {
      available = true;
      return route.fulfill({
        status: 302,
        headers: { location: "/#/progress" },
      });
    }
    if (!available) return route.abort();
    if (path === "/api/session")
      return route.fulfill({
        json: {
          enabled: true,
          session: {
            learner: "manual",
            email: "manual@example.org",
            expires: Date.now() + 120000,
          },
        },
      });
    if (req.method() === "POST") uploads++;
    return route.fulfill({ json: { events: [] } });
  });
  await page.goto("/#/progress");
  const last = page.locator(".account time");
  await expect(last).toBeVisible();
  const before = await last.getAttribute("datetime");
  await page.getByRole("link", { name: "Today", exact: true }).click();
  await page.locator(".options button").first().click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.locator("footer")).toContainText("Saved on this device");
  available = false;
  await page.goto("/#/progress");
  const resume = () =>
    page.evaluate(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
  await resume();
  const reconnect = page.getByRole("button", {
    name: "Reconnect",
    exact: true,
  });
  await expect(reconnect).toBeEnabled();
  await expect(last).toHaveAttribute("datetime", before!);
  available = true;
  await resume();
  await expect(page.getByText(/manual@example.org/)).toBeVisible();
  available = false;
  await page.reload();
  await reconnect.click();
  await expect(page.getByText(/unsent progress/)).toBeVisible();
  await expect(last).toHaveAttribute("datetime", before!);
  expect(uploads).toBe(0);
});

test("Header navigation, guest copy, automatic and manual sync, offline resume", async ({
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
  const click = (name: string) => control(page, name).click();
  const signin = async () => {
    await click("Guest");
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
  await click("Sign out");
  await expect(page.locator(".guest")).toHaveText("Guest");
  await signin();
  await expect(page.getByText(/unsent progress/)).toBeVisible();
  expect(cloud.alice).toHaveLength(0);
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
    await expect(other.getByText(/Latest progress downloaded/)).toBeVisible();
    await expect(
      other.getByLabel("Sync automatically on this device"),
    ).not.toBeChecked();
    await other.getByRole("link", { name: "Today", exact: true }).click();
    await expect(other.getByText("Try lowering the squelch.")).toBeVisible();
    await other.getByRole("link", { name: "Account", exact: true }).click();
    await other.getByLabel("Sync automatically on this device").check();
    await expect(other.getByText(/Sync finished/)).toBeVisible();
    await other.getByRole("link", { name: "Learning Ham Radio home" }).click();
    await other.reload();
    await other.getByRole("link", { name: "Account", exact: true }).click();
    await expect(
      other.getByLabel("Sync automatically on this device"),
    ).toBeChecked();
    await expect(other.getByText(/Sync finished/)).toBeVisible();
    await other.getByRole("link", { name: "Learning Ham Radio home" }).click();
    await expect(other.getByText("Try lowering the squelch.")).toBeVisible();
    const before = cloud.alice.length;
    await other.getByRole("button", { name: "Try it out" }).click();
    await expect.poll(() => cloud.alice.length).toBeGreaterThan(before);
    await other.getByRole("link", { name: "Account", exact: true }).click();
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
  await click("Progress");
  await expect(
    page.getByRole("button", { name: "Reconnect", exact: true }),
  ).toBeDisabled();
  await expect(page.getByText(/Last successful sync/)).toBeVisible();
  await page.route("**/api/**", service);
  await context.setOffline(false);
  await click("Progress");
  await click("Sync now");
  await expect(page.getByText(/Sync finished/)).toBeVisible();
  await click("Today");
  await expect(page.getByText("Choose one experiment")).toBeVisible();
  cloud.alice = [{ ...(cloud.alice[0] as object), id: "different-origin" }];
  await page.reload();
  await click("Account");
  await expect(page.getByText(/Sync paused/)).toBeVisible();
  await click("Today");
  await expect(page.getByText("Choose one experiment")).toBeVisible();
  expect(cloud.alice).toHaveLength(1);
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
  const click = (name: string) => control(page, name).click();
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

test("reminders need a click and can be paused or revoked", async ({
  page,
}) => {
  let schedule: unknown = null;
  let uploads = 0;
  let netLead = 0;
  await page.addInitScript(() => {
    Object.defineProperty(window, "PushManager", { value: class {} });
    Object.defineProperty(window, "Notification", {
      value: {
        permission: "default",
        requestPermission: async () => "granted",
      },
    });
    Object.defineProperty(ServiceWorkerRegistration.prototype, "pushManager", {
      get: () => ({
        subscribe: async () => ({ endpoint: "fixture" }),
        getSubscription: async () => null,
      }),
    });
  });
  await page.route("**/api/**", (route) => {
    const request = route.request();
    if (request.url().endsWith("/session"))
      return route.fulfill({
        json: {
          enabled: true,
          pushKey: "test",
          session: {
            learner: "a",
            email: "a@example.com",
            expires: Date.now() + 90000,
          },
        },
      });
    if (request.url().endsWith("/nets"))
      return route.fulfill({
        json: {
          rows: netLead
            ? [{ net: "hara", device: "phone", lead: netLead }]
            : [],
        },
      });
    if (request.url().endsWith("/nets?net=hara")) {
      netLead = request.method() === "DELETE" ? 0 : request.postDataJSON().lead;
      return route.fulfill({ json: { device: "phone" } });
    }
    if (request.url().endsWith("/reminders")) {
      if (request.method() === "GET")
        return route.fulfill({ json: { row: schedule } });
      if (request.method() === "DELETE") schedule = null;
      else if (!request.postDataJSON().snooze) {
        uploads++;
        schedule = { device: "a", hour: 18, zone: "UTC", snooze: 0 };
        return route.fulfill({ json: { device: "a" } });
      }
      return route.fulfill({ json: { ok: true } });
    }
    return route.fulfill({ status: 404 });
  });
  await page.goto("/");
  await expect(page.locator("footer")).toContainText("Ready offline");
  const click = (name: string) => control(page, name).click();
  await expect(page.getByText("Enable and send test")).toBeVisible();
  const controls = page.locator(".reminder-schedule");
  const hour = controls.getByRole("combobox", {
    name: "Daily at",
    exact: true,
  });
  const enable = controls.getByRole("button");
  const zone = controls.locator("#study-zone");
  await expect(zone).toContainText(/Time zone · .+/);
  for (const width of [320, 720, 1100]) {
    await page.setViewportSize({ width, height: 800 });
    const field = (await hour.boundingBox())!;
    const action = (await enable.boundingBox())!;
    const hint = (await zone.boundingBox())!;
    expect(hint.y - field.y - field.height).toBeGreaterThanOrEqual(7);
    if (width === 320) {
      expect(action.y - hint.y - hint.height).toBeGreaterThanOrEqual(12);
      expect(action.width).toBeCloseTo(field.width);
    } else {
      expect(action.y).toBeCloseTo(field.y);
      expect(action.height).toBeCloseTo(field.height);
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  await page.getByRole("link", { name: "Current lesson" }).click();
  await expect(page.locator("#progress-lesson")).toBeFocused();
  await click("Account");
  await expect(page.locator("#progress-account")).toBeFocused();
  await expect(page).toHaveURL(/progress\?section=account$/);
  await page.reload();
  await expect(page.locator("#progress-account")).toBeFocused();
  await page.getByRole("link", { name: "Account settings" }).click();
  await expect(page.locator("#progress-account")).toBeFocused();
  expect(uploads).toBe(0);
  await click("Enable and send test");
  await expect(page.getByText(/Test notification sent/)).toBeVisible();
  await click("Local");
  const card = page.getByRole("region", { name: "HARA Sunday Night Net" });
  await expect(card.getByText("Enable alert")).toBeVisible();
  expect(netLead).toBe(0);
  await card.getByRole("combobox").selectOption("30");
  await card.getByText("Enable alert").click();
  await expect(
    card.getByText(/30 minutes before on this device/),
  ).toBeVisible();
  expect(netLead).toBe(30);
  await click("Account");
  await click("Pause for 24 hours");
  await expect(page.getByText(/Paused until/)).toBeVisible();
  await click("Turn off reminders");
  await expect(page.getByText("Reminders turned off.")).toBeVisible();
  expect(schedule).toBeNull();
  expect(uploads).toBe(1);
  await click("Local");
  await expect(
    card.getByText(/30 minutes before on this device/),
  ).toBeVisible();
  await card.getByText("Turn off alert").click();
  await expect(card.getByText("Enable alert")).toBeVisible();
  expect(netLead).toBe(0);
});

test("regional filters distinguish FM, online HF options and in-person events offline", async ({
  page,
  context,
}) => {
  await page.clock.setFixedTime(new Date("2027-01-01T12:00:00Z"));
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/#/local");
  await expect(page.locator("footer")).toContainText("Ready offline", {
    timeout: 20000,
  });
  const area = page.getByRole("combobox", { name: "Area", exact: true });
  const kind = page.getByRole("combobox", { name: "How to join", exact: true });
  const events = page.locator(".net");
  await page.getByText("Six linked repeater frequencies").click();
  await expect(page.locator(".linked dd")).toHaveCount(6);
  await kind.selectOption("FM");
  await expect(events).toHaveCount(7);
  await expect(page.getByText(/Baofeng UV-5R8W/)).toBeVisible();
  await area.selectOption("Central U.P.");
  await expect(events).toHaveCount(3);
  await expect(events.first()).toContainText("Delta County");
  await kind.selectOption("HF");
  await expect(events).toHaveCount(1);
  await expect(events).toContainText("Tuesdays · 7:30 PM ET");
  await expect(events).toContainText("3900 kHz LSB");
  await expect(
    events.getByRole("link", { name: /online receiver/ }),
  ).toHaveAttribute("href", "https://www.receiverbook.de/map");
  await kind.selectOption("Meeting");
  await expect(page.getByText(/No matching events/)).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(events).toHaveCount(12);
  await context.setOffline(true);
  await page.reload();
  await area.selectOption("Copper Country");
  await expect(events).toHaveCount(4);
  await expect(events.first()).toContainText("Keweenaw ARES and Skywarn");
  const saturday = events.nth(1);
  await expect(saturday).toContainText("3812 kHz LSB");
  await expect(saturday).toContainText("Reconnect for the receiver map");
  await expect(page.getByText(/About 8:30 PM ET/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
});

test("local calendar links align with the reminder controls", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2027-01-01T12:00:00Z"));
  await page.goto("/#/local");
  const actions = page.locator(".net-actions");
  await expect(actions).toHaveCount(12);
  await page.evaluate(() => document.fonts.ready);
  for (const width of [1025, 721, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    for (const row of await actions.all()) {
      const field = (await row.getByRole("combobox").boundingBox())!;
      const link = (await row.getByRole("link").boundingBox())!;
      if (width > 720) {
        expect(link.x).toBeGreaterThan(field.x + field.width);
        expect(
          Math.abs(link.y + link.height / 2 - (field.y + field.height / 2)),
        ).toBeLessThan(1);
      } else {
        expect(link.y).toBeGreaterThanOrEqual(field.y + field.height + 8);
        expect(link.x).toBeCloseTo(field.x);
        expect(link.width).toBeCloseTo(field.width);
      }
    }
  }
});

test("local radio links, calendar and offline schedule fit a narrow phone", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/#/local");
  await expect(page.locator("footer")).toContainText("Ready offline");
  await expect(
    page.getByRole("link", { name: "Listen on Broadcastify" }),
  ).toHaveAttribute("href", "https://www.broadcastify.com/listen/feed/40699");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByText(/Offline · Use a receiver/)).toBeVisible();
  const card = page.getByRole("region", { name: "HARA Sunday Night Net" });
  await expect(card.getByText(/147.270 MHz FM/)).toBeVisible();
  await card.getByRole("combobox").selectOption("15");
  const file = card.getByRole("link", { name: "Add this date" });
  if (await file.count())
    expect(decodeURIComponent((await file.getAttribute("href"))!)).toContain(
      "TRIGGER:-PT15M",
    );
});

test("status footer fills spare space and follows long content above mobile navigation", async ({
  page,
}) => {
  await page.goto("/#/exam");
  await expect(page.locator("footer")).toContainText("Ready offline");
  for (const width of [1280, 390]) {
    for (const height of [1200, 360]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() =>
        window.scrollTo(0, document.documentElement.scrollHeight),
      );
      const { gap, space } = await page.evaluate(() => {
        const footer = document
          .querySelector("footer")!
          .getBoundingClientRect();
        const nav = document.querySelector("nav")!;
        const bottom =
          getComputedStyle(nav).position === "fixed"
            ? nav.getBoundingClientRect().top
            : innerHeight;
        return {
          gap: bottom - footer.bottom,
          space:
            footer.top -
            document.querySelector("article")!.getBoundingClientRect().bottom,
        };
      });
      expect(gap).toBeGreaterThanOrEqual(0);
      expect(gap).toBeLessThan(12);
      if (height === 1200) expect(space).toBeGreaterThan(0);
      else expect(space).toBe(0);
    }
  }
});

test("both header shortcuts fit at phone, tablet and desktop widths", async ({
  page,
}) => {
  await page.goto("/");
  const home = page.getByRole("link", { name: "Learning Ham Radio home" });
  const badge = page.getByRole("link", { name: "Guest", exact: true });
  for (const width of [320, 375, 721, 870, 960, 1061, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(home).toBeInViewport({ ratio: 1 });
    await expect(badge).toBeInViewport({ ratio: 1 });
    expect(
      await page
        .locator("header")
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBeTruthy();
  }
  await badge.click();
  await expect(
    page.getByRole("heading", { name: "Your progress" }),
  ).toBeInViewport();
  await home.click();
  await expect(
    page.getByRole("link", { name: "Today", exact: true }),
  ).toHaveAttribute("aria-current", "page");
});
