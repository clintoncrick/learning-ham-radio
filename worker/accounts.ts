import { pushKey, reminderRequest, netRequest } from "./reminders";
import type { D1Database } from "@cloudflare/workers-types";
import { verifyGoogle } from "./google";
import { portable } from "../src/domain/sync";
import { initial, reduce, type StudyEvent } from "../src/domain/study";
import { byId } from "../src/content/course";

// Check the incoming wire shape before appending. State-dependent rules are
// checked by full replay on the receiving device before committing a download.
function valid(e: StudyEvent) {
  const item = (id: string) =>
    typeof id === "string" && /^T\d[A-Z]\d{2}$/.test(id);
  const choice = (value: string) =>
    typeof value === "string" && /^[ABCD]$/.test(value);
  const revision = (value: string) =>
    typeof value === "string" && /^NCVEC-E2-\d{4}-\d{2}-\d{2}$/.test(value);
  if (
    typeof e.id !== "string" ||
    !e.id ||
    e.id.length > 128 ||
    typeof e.at !== "string" ||
    !Number.isFinite(Date.parse(e.at))
  )
    return false;
  byId(e.lesson);
  switch (e.type) {
    case "edit":
      // A reveal may depend on choices saved by an earlier edit.
      if (
        e.patch.revealed !== undefined &&
        typeof e.patch.revealed !== "boolean"
      )
        return false;
      reduce(
        { ...initial, id: e.lesson },
        { ...e, patch: { ...e.patch, revealed: false } },
      );
      return true;
    case "attempt":
      return (
        item(e.question) &&
        choice(e.choice) &&
        revision(e.revision) &&
        typeof e.guess === "boolean" &&
        ["lesson", "review"].includes(e.mode)
      );
    case "review":
      return item(e.question);
    case "round-start":
      return (
        Array.isArray(e.ids) &&
        e.ids.length > 0 &&
        e.ids.length <= 5 &&
        e.ids.every(item)
      );
    case "exam": {
      const a = e.action;
      switch (a.op) {
        case "start":
          return (
            typeof a.date === "string" &&
            /^\d{4}-\d{2}-\d{2}$/.test(a.date) &&
            revision(a.revision) &&
            Array.isArray(a.ids) &&
            a.ids.length === 35 &&
            a.ids.every(item)
          );
        case "go":
          return Number.isInteger(a.index) && a.index >= 0 && a.index < 35;
        case "pick":
          return item(a.question) && choice(a.choice);
        case "flag":
          return item(a.question);
        default:
          return a.op === "submit";
      }
    }
    case "drill": {
      const a = e.action;
      if (a.op === "open") return item(a.question);
      if (a.op === "choose") return choice(a.choice);
      return ["guess", "check", "close"].includes(a.op);
    }
    default:
      return true;
  }
}

export type Env = {
  DB?: D1Database;
  VAPID_PUBLIC_KEY?: string;
  VAPID_PRIVATE_KEY?: string;
  VAPID_SUBJECT?: string;
  GOOGLE_CLIENT_ID?: string;
};
type Session = { learner: string; email: string; expires: number };
const sessionName = "__Host-lhr-session",
  challengeName = "__Host-lhr-login";
const lifetime = 7 * 24 * 3600;
function cookie(name: string, token: string, seconds: number) {
  return (
    name +
    "=" +
    token +
    "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=" +
    seconds
  );
}
function token(request: Request, name: string) {
  return (
    request.headers
      .get("Cookie")
      ?.split(";")
      .map((c) => c.trim())
      .find((c) => c.startsWith(name + "="))
      ?.slice(name.length + 1) ?? ""
  );
}
async function digest(value: string) {
  const bytes = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return Array.from(new Uint8Array(bytes), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
}
function reply(data: unknown, status = 200, cookies: string[] = []) {
  const headers = new Headers({ "Cache-Control": "private, no-store" });
  for (const value of cookies) headers.append("Set-Cookie", value);
  return Response.json(data, { status, headers });
}
const deny = (status = 403) => reply({ error: "Request declined" }, status);
async function body(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw Error("Missing request body");
  const decoder = new TextDecoder();
  let bytes = 0,
    text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > 65536) {
      void reader.cancel();
      throw Error("Large body");
    }
    text += decoder.decode(value, { stream: true });
  }
  return JSON.parse(text + decoder.decode());
}
export async function accounts(
  request: Request,
  env: Env,
  verify = verifyGoogle,
) {
  const { DB: db, GOOGLE_CLIENT_ID: client } = env;
  const { pathname, origin, searchParams } = new URL(request.url);
  const get = request.method === "GET";
  if (!client || !db)
    return get && pathname === "/api/session"
      ? reply({ enabled: false })
      : deny(404);
  if (
    !get &&
    (request.headers.get("Origin") !== origin ||
      request.headers.get("X-LHR") !== "1" ||
      request.headers.get("Content-Type") !== "application/json")
  )
    return deny();
  const post = request.method === "POST";
  const sessionKey = await digest(token(request, sessionName));
  const now = Date.now();
  const session = await db
    .prepare(
      "SELECT learner,email,expires FROM sessions WHERE digest=? AND expires>?",
    )
    .bind(sessionKey, now)
    .first<Session>();
  if (get && pathname === "/api/session")
    return reply({
      enabled: true,
      session,
      pushKey: session ? pushKey(env) : undefined,
    });
  if (post && pathname === "/api/auth/challenge" && !session) {
    const nonce = crypto.randomUUID();
    await db.batch([
      db.prepare("DELETE FROM login_challenges WHERE expires<=?").bind(now),
      db.prepare("DELETE FROM sessions WHERE expires<=?").bind(now),
      db
        .prepare("INSERT INTO login_challenges VALUES(?,?)")
        .bind(await digest(nonce), now + 300000),
    ]);
    return reply({ client, nonce }, 200, [cookie(challengeName, nonce, 300)]);
  }
  if (post && pathname === "/api/auth/google" && !session) {
    const nonce = token(request, challengeName);
    if (
      !nonce ||
      !(await db
        .prepare(
          "DELETE FROM login_challenges WHERE digest=? AND expires>? RETURNING digest",
        )
        .bind(await digest(nonce), now)
        .first())
    )
      return deny(401);
    let identity;
    try {
      const { credential } = await body(request);
      identity = await verify(credential, client, nonce);
    } catch {
      return deny(401);
    }
    const secret = crypto.randomUUID() + crypto.randomUUID();
    const hash = await digest(secret);
    const expires = now + lifetime * 1000;
    await db.batch([
      db
        .prepare(
          "INSERT INTO learners(id,google_sub) VALUES(?,?) ON CONFLICT(google_sub) DO NOTHING",
        )
        .bind(crypto.randomUUID(), identity.sub),
      db
        .prepare(
          "INSERT INTO sessions SELECT ?,id,?,? FROM learners WHERE google_sub=?",
        )
        .bind(hash, identity.email, expires, identity.sub),
    ]);
    return reply({ ok: true }, 200, [
      cookie(challengeName, "", 0),
      cookie(sessionName, secret, lifetime),
    ]);
  }
  if (!session) return deny(401);
  // A second tab may have changed the cookie since this page loaded.
  const owner = session.learner;
  if (request.headers.get("X-LHR-Profile") !== owner) return deny(409);
  if (
    (post && pathname === "/api/logout") ||
    (request.method === "DELETE" && pathname === "/api/account")
  ) {
    if (post)
      await db
        .prepare("DELETE FROM sessions WHERE digest=?")
        .bind(sessionKey)
        .run();
    else await db.prepare("DELETE FROM learners WHERE id=?").bind(owner).run();
    return reply({ ok: true }, 200, [cookie(sessionName, "", 0)]);
  }
  if (pathname === "/api/nets") {
    const value = await netRequest(
      db,
      env,
      owner,
      request.method,
      searchParams.get("net"),
      post ? await body(request) : {},
    );
    return value ? reply(value) : deny(400);
  }
  if (pathname === "/api/reminders") {
    const value = await reminderRequest(
      db,
      env,
      owner,
      request.method,
      post ? await body(request) : {},
      now,
    );
    return value ? reply(value) : deny(400);
  }
  if (pathname !== "/api/sync") return deny(404);
  const offset = Number(searchParams.get("offset"));
  if (!Number.isSafeInteger(offset) || offset < 0) return deny(400);
  if (get) {
    const rows = await db
      .prepare(
        "SELECT payload FROM progress_events WHERE learner=? AND seq>=? ORDER BY seq LIMIT 128",
      )
      .bind(owner, offset)
      .all<{ payload: string }>();
    return reply({ events: rows.results.map((r) => JSON.parse(r.payload)) });
  }
  if (!post) return deny(405);
  let events: StudyEvent[];
  try {
    const input = await body(request);
    if (
      !Array.isArray(input.events) ||
      !input.events.length ||
      input.events.length > 32
    )
      return deny(400);
    events = input.events.map(portable);
    if (!events.every(valid)) return deny(400);
  } catch {
    return deny(400);
  }
  const head = await db
    .prepare("SELECT MAX(seq) AS last FROM progress_events WHERE learner=?")
    .bind(owner)
    .first<{ last: number | null }>();
  const count = (head?.last ?? -1) + 1;
  if (offset > count) return deny(409);
  if (offset < count) {
    const rows = await db
      .prepare(
        "SELECT payload FROM progress_events WHERE learner=? AND seq>=? ORDER BY seq LIMIT ?",
      )
      .bind(owner, offset, events.length)
      .all<{ payload: string }>();
    if (
      rows.results.length !== events.length ||
      !rows.results.every((r, i) => r.payload === JSON.stringify(events[i]))
    )
      return deny(409);
    return reply({ ok: true });
  }
  try {
    await db.batch(
      events.map((e, i) =>
        db
          .prepare("INSERT INTO progress_events VALUES(?,?,?,?)")
          .bind(owner, offset + i, e.id, JSON.stringify(e)),
      ),
    );
  } catch (error) {
    if (String(error).includes("UNIQUE constraint")) return deny(409);
    throw error;
  }
  return reply({ ok: true });
}
