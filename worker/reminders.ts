import {
  buildPushPayload,
  type PushSubscription,
} from "@block65/webcrypto-web-push";
import type { Env } from "./accounts";
import { nets, nextNet, leads } from "../src/domain/nets";
import type { D1Database } from "@cloudflare/workers-types";
type Row = {
  learner: string;
  device: string;
  subscription: string;
  zone: string;
  hour: number;
  delivered: string;
  snooze: number;
};
export function pushKey(env: Env) {
  return env.VAPID_PRIVATE_KEY && env.VAPID_PUBLIC_KEY && env.VAPID_SUBJECT
    ? env.VAPID_PUBLIC_KEY
    : undefined;
}
export function allowed(sub: PushSubscription) {
  try {
    const url = new URL(sub.endpoint);
    return (
      url.protocol === "https:" &&
      !url.port &&
      !url.username &&
      !url.password &&
      !url.hash &&
      !url.search &&
      sub.endpoint.length <= 2048 &&
      ((url.hostname === "fcm.googleapis.com" &&
        /^\/(fcm|wp)\/send\/[\w:-]+$/.test(url.pathname)) ||
        (url.hostname === "updates.push.services.mozilla.com" &&
          url.pathname.startsWith("/wpush/")) ||
        (url.hostname === "web.push.apple.com" && url.pathname.length > 1)) &&
      /^[\w-]{87}$/.test(sub.keys.p256dh) &&
      /^[\w-]{22}$/.test(sub.keys.auth)
    );
  } catch {
    return false;
  }
}
async function deliver(env: Env, sub: PushSubscription, tag: string) {
  if (!allowed(sub)) return 410;
  try {
    const payload = await buildPushPayload(
      { data: JSON.stringify({ tag }), options: { ttl: 600 } },
      sub,
      {
        subject: env.VAPID_SUBJECT!,
        publicKey: env.VAPID_PUBLIC_KEY!,
        privateKey: env.VAPID_PRIVATE_KEY!,
      },
    );
    return (
      await fetch(sub.endpoint, {
        ...payload,
        redirect: "error",
        signal: AbortSignal.timeout(8000),
      })
    ).status;
  } catch {
    return 503;
  }
}
export function localTime(zone: string, now: number) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const field = (name: string) => parts.find((p) => p.type === name)!.value;
  return {
    day: [field("year"), field("month"), field("day")].join("-"),
    hour: Number(field("hour")),
    minute: Number(field("minute")),
  };
}
export async function reminderRequest(
  db: D1Database,
  env: Env,
  owner: string,
  method: string,
  input: {
    subscription?: PushSubscription;
    zone?: string;
    hour?: number;
    snooze?: boolean;
  },
  now: number,
) {
  if (method === "DELETE") {
    await db.prepare("DELETE FROM reminders WHERE learner=?").bind(owner).run();
    return { ok: true };
  }
  if (!pushKey(env)) return null;
  if (method === "GET") {
    const row = await db
      .prepare("SELECT device,zone,hour,snooze FROM reminders WHERE learner=?")
      .bind(owner)
      .first();
    return { row };
  }
  if (method !== "POST") return null;
  if (input.snooze) {
    await db
      .prepare("UPDATE reminders SET snooze=? WHERE learner=?")
      .bind(now + 86400000, owner)
      .run();
    return { ok: true };
  }
  const { subscription: sub, hour, zone } = input;
  if (
    !sub ||
    !allowed(sub) ||
    typeof hour !== "number" ||
    !Number.isInteger(hour) ||
    hour < 8 ||
    hour > 20 ||
    typeof zone !== "string" ||
    zone.length > 64
  )
    return null;
  try {
    localTime(zone, now);
  } catch {
    return null;
  }
  const device = crypto.randomUUID();
  const subscription = {
    endpoint: sub.endpoint,
    keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth },
    expirationTime: null,
  };
  const result = await deliver(env, subscription, "test");
  if (result < 200 || result >= 300) return null;
  // One pilot device per learner. Replace only after the test push is accepted.
  await db
    .prepare(
      "INSERT INTO reminders(learner,device,subscription,zone,hour) VALUES(?,?,?,?,?) ON CONFLICT(learner) DO UPDATE SET device=excluded.device,subscription=excluded.subscription,zone=excluded.zone,hour=excluded.hour,snooze=0",
    )
    .bind(owner, device, JSON.stringify(subscription), zone, hour)
    .run();
  return { device };
}
export async function netRequest(
  db: D1Database,
  env: Env,
  owner: string,
  method: string,
  id: string | null,
  input: { subscription?: PushSubscription; lead?: number },
  send = deliver,
) {
  if (method === "GET") {
    const rows = await db
      .prepare("SELECT net,device,lead FROM net_reminders WHERE learner=?")
      .bind(owner)
      .all();
    return { rows: rows.results };
  }
  if (!nets.some((net) => net.id === id)) return null;
  if (method === "DELETE") {
    await db
      .prepare("DELETE FROM net_reminders WHERE learner=? AND net=?")
      .bind(owner, id)
      .run();
    return { ok: true };
  }
  const sub = input?.subscription;
  if (
    method !== "POST" ||
    !pushKey(env) ||
    !sub ||
    !allowed(sub) ||
    !leads.includes(input.lead!)
  )
    return null;
  const subscription = {
    endpoint: sub.endpoint,
    keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth },
    expirationTime: null,
  };
  const result = await send(env, subscription, "net-test");
  if (result < 200 || result >= 300) return null;
  const device = crypto.randomUUID();
  await db
    .prepare(
      "INSERT INTO net_reminders(learner,net,device,subscription,lead) VALUES(?,?,?,?,?) ON CONFLICT(learner,net) DO UPDATE SET device=excluded.device,subscription=excluded.subscription,lead=excluded.lead",
    )
    .bind(owner, id, device, JSON.stringify(subscription), input.lead!)
    .run();
  return { device };
}
async function scheduleNets(
  db: D1Database,
  env: Env,
  now: number,
  send: typeof deliver,
) {
  for (const net of nets) {
    const start = nextNet(net, now);
    if (now < start - 3600000 || now >= start) continue;
    const rows = await db
      .prepare(
        "SELECT device,subscription,delivered FROM net_reminders WHERE net=? AND delivered<? AND lead*60000>=?",
      )
      .bind(net.id, start, start - now)
      .all<{ device: string; subscription: string; delivered: number }>();
    for (const row of rows.results) {
      const claim = await db
        .prepare(
          "UPDATE net_reminders SET delivered=? WHERE device=? AND delivered<? RETURNING device",
        )
        .bind(start, row.device, start)
        .first();
      if (!claim) continue;
      const status = await send(
        env,
        JSON.parse(row.subscription),
        "net-" + net.id + "-" + start,
      );
      if (status === 404 || status === 410)
        await db
          .prepare("DELETE FROM net_reminders WHERE device=?")
          .bind(row.device)
          .run();
      else if (status === 429 || status >= 500)
        await db
          .prepare(
            "UPDATE net_reminders SET delivered=? WHERE device=? AND delivered=?",
          )
          .bind(row.delivered, row.device, start)
          .run();
    }
  }
}
export async function schedule(env: Env, now = Date.now(), send = deliver) {
  const db = env.DB;
  if (!db || !pushKey(env)) return;
  await scheduleNets(db, env, now, send);
  const rows = await db
    .prepare("SELECT * FROM reminders WHERE snooze<=?")
    .bind(now)
    .all<Row>();
  for (const row of rows.results) {
    const { day, hour, minute } = localTime(row.zone, now);
    if (hour !== row.hour || minute >= 15 || row.delivered >= day) continue;
    const latest = await db
      .prepare(
        "SELECT payload FROM progress_events WHERE learner=? ORDER BY seq DESC LIMIT 1",
      )
      .bind(row.learner)
      .first<{ payload: string }>();
    if (
      latest &&
      localTime(row.zone, Date.parse(JSON.parse(latest.payload).at)).day === day
    )
      continue;
    const claim = await db
      .prepare(
        "UPDATE reminders SET delivered=? WHERE device=? AND delivered<? AND snooze<=? RETURNING device",
      )
      .bind(day, row.device, day, now)
      .first();
    if (!claim) continue;
    const status = await send(env, JSON.parse(row.subscription), day);
    if (status === 404 || status === 410)
      await db
        .prepare("DELETE FROM reminders WHERE device=?")
        .bind(row.device)
        .run();
    else if (status === 429 || status >= 500)
      await db
        .prepare(
          "UPDATE reminders SET delivered=? WHERE device=? AND delivered=?",
        )
        .bind(row.delivered, row.device, day)
        .run();
  }
}
