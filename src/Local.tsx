import { useEffect, useState } from "react";
import { useFilters } from "./routes";
import { ArrowUpRight, Bell, CalendarPlus, RadioTower } from "lucide-react";
import { api, notificationStep, type Account } from "./Account";
import {
  calendar,
  club,
  delta,
  linked,
  receiverMap,
  recurrence,
  leads,
  nets,
  nextNet,
  stream,
  zone,
  type Net,
} from "./domain/nets";

type Alert = { net: string; device: string; lead: number };
const localTime = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});
const eastern = new Intl.DateTimeFormat("en-US", {
  timeZone: zone,
  hour: "numeric",
  minute: "2-digit",
});
const streamName = "Listen on Broadcastify";

export function Local({ account }: { account: Account }) {
  const [now, tick] = useState(Date.now);
  const [online, connect] = useState(navigator.onLine);
  const [alerts, setAlerts] = useState<Alert[]>();
  const [failed, fail] = useState(false);
  const [retry, reload] = useState(0);
  const { read, change } = useFilters();
  const area = read(
    "area",
    nets.map((n) => n.area),
  );
  const kind = read(
    "kind",
    nets.map((n) => n.kind),
  );
  const session = account.session;
  useEffect(() => {
    function update() {
      tick(Date.now());
      connect(navigator.onLine);
    }
    const timer = setInterval(update, 30000);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    window.addEventListener("focus", update);
    return () => {
      clearInterval(timer);
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
      window.removeEventListener("focus", update);
    };
  }, []);
  const enabled = online && !!account.pushKey && !account.offline;
  useEffect(() => {
    if (!enabled || !session) return;
    let ignore = false;
    fail(false);
    setAlerts(undefined);
    api<{ rows: Alert[] }>("nets", "GET", undefined, session)
      .then((data) => {
        if (!ignore) setAlerts(data.rows);
      })
      .catch(() => {
        if (!ignore) fail(true);
      });
    return () => {
      ignore = true;
    };
  }, [enabled, session?.learner, retry]);
  const events = nets
    .filter(
      (net) => (!area || net.area === area) && (!kind || net.kind === kind),
    )
    .map((net) => ({ net, start: nextNet(net, now) }))
    .filter((e) => Number.isFinite(e.start))
    .sort((a, b) => a.start - b.start);
  return (
    <div className="local">
      <small>Local radio · Michigan</small>
      <h1>Listen across the Upper Peninsula</h1>
      <section className="receiver">
        <small>
          <RadioTower size={18} /> U.P. linked repeaters
        </small>
        <h2>
          147.270 <span>MHz FM</span>
        </h2>
        <p>
          Listen for Marquette’s Sunday net at 7 PM Eastern or drop in anytime.
          Quiet stretches are normal.
        </p>
        {online ? (
          <a className="tune" href={stream} target="_blank" rel="noreferrer">
            {streamName} <ArrowUpRight size={18} />
          </a>
        ) : (
          <p role="status">
            Offline · Use a receiver or reconnect for streaming.
          </p>
        )}
        <p className="fine">
          Opens the shared regional feed. Press play there. Coverage varies and
          longer listening may require a free account.
        </p>
      </section>
      <details className="linked">
        <summary>Six linked repeater frequencies</summary>
        <p>
          Try the nearest output in FM receive mode. Terrain and link
          availability affect what you hear.{" "}
          <a href={club} target="_blank" rel="noreferrer">
            HARA repeater list ↗
          </a>
        </p>
        <dl>
          {linked.map(([town, freq]) => (
            <div key={town}>
              <dt>{town}</dt>
              <dd>{freq} MHz</dd>
            </div>
          ))}
        </dl>
      </details>
      <h2>On the calendar</h2>
      <p>
        Times shown for your device. A net is a scheduled radio gathering. The
        first 30 minutes are a suggested listening window.
      </p>
      {!session && account.enabled && (
        <p>
          <a href="#/progress">Sign in</a> for recurring phone alerts, or add a
          single date to your calendar.
        </p>
      )}
      {session && enabled && (
        <p>
          Choose alerts separately from study reminders. Each follows the
          Marquette schedule on one device, even after sign-out. We send a test
          when you save.
        </p>
      )}
      {failed && (
        <p role="status">
          Couldn’t load your alerts.{" "}
          <button onClick={() => reload(retry + 1)}>Retry</button>
        </p>
      )}
      <div className="net-filters">
        <label>
          Area
          <select
            value={area}
            onChange={(e) => change({ area: e.target.value })}
          >
            <option value="">All areas</option>
            {Array.from(new Set(nets.map((net) => net.area))).map((region) => (
              <option key={region} value={region}>
                {region === "Upper Peninsula" ? "Region-wide" : region}
              </option>
            ))}
          </select>
        </label>
        <label>
          How to join
          <select
            value={kind}
            onChange={(e) => change({ kind: e.target.value })}
          >
            <option value="">All events</option>
            <option value="FM">FM handheld</option>
            <option value="HF">HF / online SDR</option>
            <option value="Meeting">In person</option>
          </select>
        </label>
      </div>
      <p aria-live="polite" className="net-count">
        {events.length === 0
          ? "No matching events"
          : events.length +
            " upcoming " +
            (events.length === 1 ? "event" : "events")}
        {(kind || area) && (
          <button
            onClick={() => {
              change({ kind: "", area: "" });
            }}
          >
            Clear filters
          </button>
        )}
      </p>
      {kind === "FM" && (
        <p>
          FM handhelds like the Baofeng UV-5R8W can tune these frequencies.
          You’ll need to be within range of the repeater.
        </p>
      )}
      {kind === "HF" && (
        <p>
          For online listening, choose a receiver near the U.P. with the right
          band. Enter the frequency in kHz and select the sideband shown.
          Reception and available slots vary.
        </p>
      )}
      {events.map(({ net, start }) => {
        const saved = alerts?.find((r) => r.net === net.id);
        return (
          <EventCard
            key={net.id + "-" + (saved?.device ?? "")}
            net={net}
            start={start}
            now={now}
            saved={saved}
            account={account}
            available={enabled && !!alerts}
            online={online}
            change={(row) =>
              setAlerts((prev) => [
                ...(prev ?? []).filter((r) => r.net !== net.id),
                ...(row ? [row] : []),
              ])
            }
          />
        );
      })}
      <p className="fine">
        Schedules can change. Check each club’s schedule before heading out.
        Listening only? Leave push-to-talk alone and VOX off.
      </p>
    </div>
  );
}
function EventCard({
  net,
  start,
  now,
  account,
  saved,
  available,
  online,
  change,
}: {
  net: Net;
  start: number;
  now: number;
  account: Account;
  saved?: Alert;
  available: boolean;
  online: boolean;
  change: (row?: Alert) => void;
}) {
  const [lead, pick] = useState(saved?.lead ?? 10);
  const [busy, lock] = useState(false);
  const [message, say] = useState("");
  const { session, pushKey } = account;
  const marker = "lhr-net-" + session?.learner + "-" + net.id;
  const supported =
    "PushManager" in window &&
    "Notification" in window &&
    "serviceWorker" in navigator;
  let here = false;
  try {
    here = !!saved && localStorage.getItem(marker) === saved.device;
  } catch {
    /* Calendar links still work. */
  }
  async function update(remove: boolean) {
    if (!session || !pushKey) return;
    lock(true);
    say("");
    try {
      const path = "nets?net=" + net.id;
      if (remove) {
        await api(path, "DELETE", {}, session);
        change();
        return;
      }
      if (
        Notification.permission === "denied" ||
        (await notificationStep(Notification.requestPermission())) !== "granted"
      ) {
        say("Notifications are off. You can still use your calendar.");
        return;
      }
      const registration = await notificationStep(
        navigator.serviceWorker.ready,
      );
      const subscription = await notificationStep(
        registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: pushKey,
        }),
      );
      const { device } = await api<{ device: string }>(
        path,
        "POST",
        { subscription, lead },
        session,
      );
      try {
        localStorage.setItem(marker, device);
      } catch {
        /* Server remains authoritative. */
      }
      change({ device, net: net.id, lead });
    } catch {
      say(
        "Couldn’t confirm the alert. Check your connection and notification settings, then retry.",
      );
    } finally {
      lock(false);
    }
  }
  const recurring = recurrence(net);
  const minutes = Math.ceil((start - now) / 60000);
  return (
    <section className="net" aria-label={net.name}>
      <small>
        {minutes <= 0
          ? "Scheduled now"
          : minutes <= 60
            ? "Starts in " + minutes + " min"
            : recurring}{" "}
        · {net.kind !== "Meeting" && net.approximate ? "About " : ""}
        {eastern.format(start)} ET · {net.area}
      </small>
      <h3>{net.name}</h3>
      <time dateTime={new Date(start).toISOString()}>
        {localTime.format(start)}
      </time>
      <strong>
        {net.frequency}{" "}
        {net.id === "hara"
          ? "· Linked feed"
          : net.kind === "Meeting"
            ? ""
            : net.kind === "FM"
              ? "· FM handheld"
              : "· HF receiver"}
      </strong>
      <p>
        {net.tip}{" "}
        <a href={net.source} target="_blank" rel="noreferrer">
          Schedule ↗
        </a>
      </p>
      {net.id === "up" && (
        <p>
          The Michigan ARPSC lists 5 PM Eastern daily.{" "}
          <a href={delta} target="_blank" rel="noreferrer">
            Delta County
          </a>{" "}
          lists noon on Sundays. Alerts follow the 5 PM listing.
        </p>
      )}
      {net.kind === "HF" && (
        <p>
          {online ? (
            <a href={receiverMap} target="_blank" rel="noreferrer">
              Find an online receiver ↗
            </a>
          ) : (
            "Reconnect for the receiver map"
          )}{" "}
          · {Math.round(parseFloat(net.frequency) * 1000)} kHz{" "}
          {net.frequency.split(" ").at(-1)}
        </p>
      )}
      {saved && (
        <p role="status">
          <Bell size={15} /> {recurring} · {saved.lead} minutes before{" "}
          {here ? "on this device" : "on file"}
        </p>
      )}
      <div className="net-actions">
        <label>
          Remind me{" "}
          <select
            aria-label={"Reminder time for " + net.name}
            value={lead}
            disabled={busy}
            onChange={(e) => pick(Number(e.target.value))}
          >
            {leads.map((n) => (
              <option key={n} value={n}>
                {n} min before
              </option>
            ))}
          </select>
        </label>
        {available && supported && (!saved || !here || lead !== saved.lead) && (
          <button
            className="primary"
            disabled={busy}
            onClick={() => update(false)}
          >
            {busy
              ? "Saving…"
              : saved
                ? here
                  ? "Update alert"
                  : "Move alert here"
                : "Enable alert"}
          </button>
        )}
        {available && saved && (
          <button disabled={busy} onClick={() => update(true)}>
            Turn off alert
          </button>
        )}
        {minutes > 0 && (
          <a href={calendar(net, start, lead)} download={net.id + ".ics"}>
            <CalendarPlus size={17} /> Add this date
          </a>
        )}
      </div>
      {available && !supported && (
        <p>
          On iPhone or iPad, open the app from your Home Screen for push alerts.
        </p>
      )}
      {minutes <= lead && (
        <p className="fine">
          New recurring alerts start with the next available reminder window.
          Calendar alerts depend on your calendar settings.
        </p>
      )}
      {net.id === "hara" && online && minutes <= 60 && (
        <a href={stream} target="_blank" rel="noreferrer">
          Open linked feed ↗
        </a>
      )}
      {message && <p role="status">{message}</p>}
    </section>
  );
}
