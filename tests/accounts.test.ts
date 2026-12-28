import { allowed, schedule, localTime, netRequest } from "../worker/reminders";
import { nets, nextNet, calendar } from "../src/domain/nets";
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import type { D1Database } from "@cloudflare/workers-types";
import { generateKeyPair, SignJWT } from "jose";
import { accounts } from "../worker/accounts";
import { verifyGoogle } from "../worker/google";
import { event, restore, type StudyEvent } from "../src/domain/study";
import { exchange, HistoryConflict, portable } from "../src/domain/sync";

test("signed Google credentials bind issuer, client, nonce and expiry", async () => {
  const pair = await generateKeyPair("RS256");
  const sign = (changes: Record<string, unknown>) =>
    new SignJWT({
      iss: "https://accounts.google.com",
      aud: "client",
      sub: "subject",
      nonce: "once",
      email: "test@example.org",
      email_verified: true,
      exp: Math.floor(Date.now() / 1000) + 120,
      ...changes,
    })
      .setIssuedAt()
      .setProtectedHeader({ alg: "RS256" })
      .sign(pair.privateKey);
  const check = async (changes: Record<string, unknown>) =>
    verifyGoogle(
      await sign(changes),
      "client",
      "once",
      async () => pair.publicKey,
    );
  assert.equal((await check({})).sub, "subject");
  for (const changes of [
    { iss: "other" },
    { aud: "other" },
    { azp: "other" },
    { nonce: "old" },
    { exp: 1 },
    { email_verified: false },
    { sub: "" },
  ])
    await assert.rejects(check(changes));
});

// Execute the actual migration and SQL locally. Only the D1 transport is simulated.
function database() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(readFileSync("migrations/0001_accounts.sql", "utf8"));
  sqlite.exec(readFileSync("migrations/0002_reminders.sql", "utf8"));
  sqlite.exec(readFileSync("migrations/0003_net_reminders.sql", "utf8"));
  const db = {
    prepare(sql: string) {
      const stmt = sqlite.prepare(sql);
      return {
        bind(...values: (number | string)[]) {
          return {
            run: () => stmt.run(...values),
            first: () => stmt.get(...values) ?? null,
            all: () => ({ results: stmt.all(...values) }),
          };
        },
      };
    },
    batch(statements: { run(): unknown }[]) {
      sqlite.exec("BEGIN");
      try {
        const results = statements.map((s) => s.run());
        sqlite.exec("COMMIT");
        return results;
      } catch (error) {
        sqlite.exec("ROLLBACK");
        throw error;
      }
    },
  };
  return { sqlite, DB: db as unknown as D1Database };
}

test("sessions isolate accounts, consume challenges, deduplicate events and cascade deletion", async () => {
  const { DB, sqlite } = database();
  const env = { DB, GOOGLE_CLIENT_ID: "test" };
  const origin = "https://test.example";
  const call = (
    path: string,
    method = "GET",
    cookie = "",
    profile = "",
    data: unknown = {},
    source = origin,
  ) =>
    accounts(
      new Request(origin + "/api/" + path, {
        method,
        headers: {
          Origin: source,
          "Content-Type": "application/json",
          Cookie: cookie,
          "X-LHR": "1",
          "X-LHR-Profile": profile,
        },
        body: method === "GET" ? undefined : JSON.stringify(data),
      }),
      env,
      async (sub) => ({ sub, email: sub + "@example.org" }),
    );
  const login = async (sub: string) => {
    const challenge = await call("auth/challenge", "POST");
    const cookie = challenge.headers.get("set-cookie")!.split(";")[0];
    const grant = () =>
      call("auth/google", "POST", cookie, "", { credential: sub });
    const signed = await grant();
    assert.equal(signed.status, 200);
    assert.equal((await grant()).status, 401);
    const session = signed.headers
      .getSetCookie()
      .find((s) => s.startsWith("__Host-lhr-session"))!;
    assert.match(session, /HttpOnly; Secure; SameSite=Strict/);
    const token = session.split(";")[0];
    const value = await (await call("session", "GET", token)).json();
    return { token, id: value.session.learner };
  };
  assert.equal(
    (await call("auth/challenge", "POST", "", "", {}, "https://wrong.example"))
      .status,
    403,
  );
  assert.equal((await call("sync")).status, 401);
  const a = await login("a"),
    b = await login("b"),
    second = await login("a");
  assert.equal(a.id, second.id);
  assert.notEqual(a.id, b.id);
  assert.equal((await call("sync", "GET", b.token, a.id)).status, 409);
  const edit = event({
    type: "edit",
    patch: { prediction: 1, reflection: "personal", correction: "secret" },
  });
  const save = (events: StudyEvent[], offset = 0) =>
    call("sync?offset=" + offset, "POST", a.token, a.id, { events });
  assert.equal(
    (await save([event({ type: "edit", patch: { prediction: 42 } })])).status,
    400,
  );
  assert.equal((await save([event({ type: "open" }, "unknown")])).status, 400);
  for (let i = 0; i < 3; i++) assert.equal((await save([edit])).status, 200);
  assert.equal((await save([event({ type: "next" })])).status, 409);
  const cloud = await (await call("sync", "GET", second.token, a.id)).json();
  assert.deepEqual(cloud.events, [portable(edit)]);
  assert.deepEqual(cloud.events[0].patch, { prediction: 1 });
  assert.deepEqual(
    (await (await call("sync", "GET", b.token, b.id)).json()).events,
    [],
  );
  assert.equal((await call("logout", "POST", a.token, a.id)).status, 200);
  assert.equal((await save([edit])).status, 401);
  assert.equal(
    (await call("account", "DELETE", second.token, a.id)).status,
    200,
  );
  assert.equal((await call("sync", "GET", second.token, a.id)).status, 401);
  assert.equal(
    sqlite.prepare("SELECT count(*) AS n FROM progress_events").get()?.n,
    0,
  );
  assert.equal((await call("sync", "GET", b.token, b.id)).status, 200);
  sqlite.exec("UPDATE sessions SET expires=0");
  assert.equal((await call("sync", "GET", b.token, b.id)).status, 401);
  sqlite.close();
});

test("a lost acknowledgement and stale device preserve progress, while diverging edits stop", async () => {
  const local = Array.from({ length: 35 }, (_, i) =>
    event({ type: "edit", patch: { elapsed: i * 10, reflection: "private" } }),
  );
  const cloud: StudyEvent[] = [];
  let interrupt = true;
  const journal = {
    page: async (i: number) => cloud.slice(i, i + 5),
    append: async (i: number, events: StudyEvent[]) => {
      assert.equal(i, cloud.length);
      cloud.push(...events);
      if (interrupt) {
        interrupt = false;
        throw Error("Offline");
      }
    },
  };
  await assert.rejects(exchange(local, journal), /Offline/);
  assert.equal(cloud.length, 32);
  await exchange(local, journal);
  await exchange(local, journal);
  assert.equal(cloud.length, 35);
  assert.ok(!JSON.stringify(cloud).includes("private"));
  const stale = local.slice(0, 5);
  const recovered = stale.concat(await exchange(stale, journal));
  assert.equal(
    restore({ version: 1, events: recovered }).records["silent-radio"].elapsed,
    340,
  );
  await assert.rejects(
    exchange([...stale, event({ type: "open" })], journal),
    HistoryConflict,
  );
  assert.equal(cloud.length, 35);
});

test("Marquette net windows follow Eastern time and calendar alerts respect individual lead times", () => {
  const [sunday, friday, daily, meeting] = nets;
  const when = (day: string) => Date.parse(day + "T12:00:00Z");
  assert.equal(
    nextNet(sunday, when("2027-03-12")),
    Date.parse("2027-03-14T23:00Z"),
  );
  assert.equal(
    nextNet(sunday, when("2027-11-06")),
    Date.parse("2027-11-08T00:00Z"),
  );
  assert.equal(
    nextNet(friday, when("2027-01-01")),
    Date.parse("2027-01-02T00:00Z"),
  );
  assert.equal(
    nextNet(daily, when("2027-01-01")),
    Date.parse("2027-01-01T22:00Z"),
  );
  assert.equal(nextNet(meeting, when("2027-03-07")), Infinity);
  assert.match(
    decodeURIComponent(
      calendar(sunday, nextNet(sunday, when("2027-01-01")), 30),
    ),
    /TRIGGER:-PT30M/,
  );
});
test("regional nets use unique IDs, consistent calendar times and independent listening windows", () => {
  assert.equal(new Set(nets.map((n) => n.id)).size, nets.length);
  const now = Date.parse("2027-01-01T12:00:00Z");
  const expected: Record<string, string> = {
    scara: "2027-01-06T00:00Z",
    "district-8": "2027-01-06T00:30Z",
    cupan: "2027-01-08T00:00Z",
    delta: "2027-01-04T00:00Z",
    houghton: "2027-01-07T01:00Z",
    ontonagon: "2027-01-07T01:30Z",
    keweenaw: "2027-01-02T02:00Z",
    "rag-chew": "2027-01-02T14:00Z",
  };
  for (const [id, utc] of Object.entries(expected)) {
    const net = nets.find((n) => n.id === id)!;
    const start = Date.parse(utc);
    assert.equal(nextNet(net, now), start, id);
    assert.equal(nextNet(net, start + 1799999), start, id);
    assert.equal(nextNet(net, start + 1800000), start + 7 * 86400000, id);
    const event = decodeURIComponent(calendar(net, start, 15));
    assert.ok(
      event.includes("DTSTART:" + utc.replace(/[-:]/g, "").replace("Z", "00Z")),
    );
    assert.ok(event.includes("URL:" + net.source));
    assert.ok(!event.includes("LOCATION:"));
  }
  const hf = nets.find((n) => n.id === "district-8")!;
  assert.equal(
    nextNet(hf, Date.parse("2027-03-13T12:00Z")),
    Date.parse("2027-03-16T23:30Z"),
  );
});
test("simultaneous nets retry only the failing delivery and retire only an expired subscription", async () => {
  const { sqlite, DB } = database();
  const env = {
    DB,
    VAPID_PRIVATE_KEY: "test",
    VAPID_PUBLIC_KEY: "test",
    VAPID_SUBJECT: "test",
  };
  sqlite.exec("INSERT INTO learners VALUES ('a','one')");
  const insert = sqlite.prepare(
    "INSERT INTO net_reminders(learner,net,device,subscription,lead) VALUES('a',?,?, '{}',10)",
  );
  for (const id of ["hara", "delta"]) insert.run(id, id);
  const start = Date.parse("2027-01-04T00:00Z");
  const sent: string[] = [];
  const send = async (_: unknown, _sub: unknown, tag: string) => {
    sent.push(tag);
    if (tag.startsWith("net-hara-")) return 201;
    return sent.filter((x) => x === tag).length === 1 ? 503 : 410;
  };
  await schedule(env, start - 600001, send);
  assert.deepEqual(sent, []);
  await schedule(env, start - 600000, send);
  await schedule(env, start - 300000, send);
  assert.deepEqual(sent.sort(), [
    "net-delta-" + start,
    "net-delta-" + start,
    "net-hara-" + start,
  ]);
  assert.deepEqual(
    sqlite
      .prepare("SELECT net FROM net_reminders")
      .all()
      .map((row) => row.net),
    ["hara"],
  );
  await schedule(env, start + 7 * 86400000, send);
  assert.equal(sent.length, 3);
});
test("net subscriptions are per learner and event, independent of study, with one delivery per occurrence", async () => {
  const { sqlite, DB } = database();
  const env = {
    DB,
    VAPID_PRIVATE_KEY: "test",
    VAPID_PUBLIC_KEY: "test",
    VAPID_SUBJECT: "test",
  };
  sqlite.exec("INSERT INTO learners VALUES ('a','one'),('b','two')");
  const subscription = {
    endpoint: "https://fcm.googleapis.com/fcm/send/test",
    expirationTime: null,
    keys: { p256dh: "a".repeat(87), auth: "b".repeat(22) },
  };
  const add = (owner: string, lead: number) =>
    netRequest(
      DB,
      env,
      owner,
      "POST",
      "hara",
      { subscription, lead },
      async () => 201,
    );
  assert.equal(await add("a", 3), null);
  await add("a", 30);
  await add("b", 5);
  const now = Date.parse("2027-01-03T23:30Z");
  const sent: string[] = [];
  const deliver = async (_: unknown, _sub: unknown, tag: string) => {
    sent.push(tag);
    return 201;
  };
  await Promise.all([schedule(env, now, deliver), schedule(env, now, deliver)]);
  assert.equal(sent.length, 1);
  assert.match(sent[0], /^net-hara-/);
  await schedule(env, now + 25 * 60000, deliver);
  assert.equal(sent.length, 2);
  await netRequest(DB, env, "a", "DELETE", "hara", {});
  await schedule(env, now + 7 * 86400000, deliver);
  assert.equal(sent.length, 2);
  sqlite.exec("DELETE FROM learners WHERE id='b'");
  assert.equal(
    sqlite.prepare("SELECT count(*) AS n FROM net_reminders").get()?.n,
    0,
  );
});
test("private daily reminders use local time, deduplicate deliveries and retire expired subscriptions", async () => {
  const { sqlite, DB } = database();
  const env = {
    DB,
    VAPID_PRIVATE_KEY: "test",
    VAPID_PUBLIC_KEY: "test",
    VAPID_SUBJECT: "test",
  };
  const zone = "America/New_York";
  const sub = {
    endpoint: "https://fcm.googleapis.com/fcm/send/test",
    expirationTime: null,
    keys: { p256dh: "a".repeat(87), auth: "b".repeat(22) },
  };
  assert.equal(allowed(sub), true);
  for (const endpoint of [
    "http://fcm.googleapis.com/fcm/send/x",
    "https://fcm.googleapis.com.example.org/fcm/send/x",
    "https://localhost/",
  ])
    assert.equal(allowed({ ...sub, endpoint }), false);
  sqlite.exec("INSERT INTO learners VALUES ('pilot','subject')");
  sqlite
    .prepare(
      "INSERT INTO reminders(learner,device,subscription,zone,hour) VALUES (?,?,?,?,?)",
    )
    .run("pilot", "phone", JSON.stringify(sub), zone, 9);
  const now = Date.parse("2026-03-08T13:00:00Z");
  assert.equal(localTime(zone, now).hour, 9);
  assert.equal(localTime(zone, Date.parse("2026-11-01T14:00:00Z")).hour, 9);
  let sent = 0;
  const deliver = async () => {
    sent++;
    return 201;
  };
  await schedule(env, now - 3600000, deliver);
  assert.equal(sent, 0);
  await Promise.all([schedule(env, now, deliver), schedule(env, now, deliver)]);
  assert.equal(sent, 1);
  sqlite.prepare("UPDATE reminders SET snooze=?").run(now + 86400000 + 3600000);
  await schedule(env, now + 86400000, deliver);
  assert.equal(sent, 1);
  const later = now + 2 * 86400000;
  sqlite
    .prepare("INSERT INTO progress_events VALUES('pilot',0,'first',?)")
    .run(JSON.stringify({ at: new Date(later).toISOString() }));
  await schedule(env, later, deliver);
  assert.equal(sent, 1);
  await schedule(env, later + 86400000, async () => 503);
  await schedule(env, later + 86400000 + 300000, async () => 410);
  assert.equal(
    sqlite.prepare("SELECT count(*) AS n FROM reminders").get()?.n,
    0,
  );
});
