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
