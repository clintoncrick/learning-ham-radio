import { useEffect, useRef, useState } from "react";
import { guest, type ProfileStorage } from "./storage";
import { restore, type StudyEvent } from "./domain/study";
import {
  commonPrefix,
  exchange,
  HistoryConflict,
  readRemote,
} from "./domain/sync";

import { radioPreferenceKey } from "./RadioSelect";
export type Session = { learner: string; email: string; expires: number };
export type Account = {
  enabled: boolean;
  pushKey?: string;
  session?: Session | null;
  offline?: boolean;
};
const marker = "lhr-profile";
const guestAccount: Account = { enabled: false };

export async function api<T>(
  path: string,
  method = "GET",
  data?: unknown,
  session?: Session,
): Promise<T> {
  const response = await fetch("/api/" + path, {
    method,
    credentials: "same-origin",
    redirect: "error",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      "X-LHR": "1",
      ...(session ? { "X-LHR-Profile": session.learner } : {}),
    },
    body: data === undefined ? undefined : JSON.stringify(data),
    signal: AbortSignal.timeout(path === "session" ? 4500 : 15000),
  });
  if (response.status === 409) throw new HistoryConflict();
  if (
    !response.ok ||
    !response.headers.get("Content-Type")?.includes("application/json")
  )
    throw Error("Unavailable");
  return response.json();
}

function cached(): Account {
  try {
    const value = JSON.parse(localStorage.getItem(marker) ?? "null");
    if (value?.expires > Date.now() && typeof value.learner === "string")
      return { enabled: true, session: value, offline: true };
  } catch {
    /* Storage may be disabled. */
  }
  return guestAccount;
}
function remember(session?: Session | null) {
  try {
    if (session) {
      const next = JSON.stringify({
        learner: session.learner,
        expires: session.expires,
        email: "",
      });
      if (localStorage.getItem(marker) !== next)
        localStorage.setItem(marker, next);
    } else localStorage.removeItem(marker);
  } catch {
    /* The session can still work online. */
  }
}
export function useAccount() {
  const [account, set] = useState<Account>();
  useEffect(() => {
    let generation = 0;
    let currentLearner: string | undefined;
    async function check() {
      const ticket = ++generation;
      try {
        const value = await api<Account>("session");
        if (ticket !== generation) return;
        // A different account in another tab must not inherit the old view.
        if (currentLearner && currentLearner !== value.session?.learner)
          history.replaceState(
            null,
            "",
            value.session ? "#/progress" : "#/today",
          );
        currentLearner = value.session?.learner;
        remember(value.session);
        set(value);
      } catch {
        if (ticket === generation) set(cached());
      }
    }
    function change(e: StorageEvent) {
      if (e.key === marker || e.key === null) {
        set(undefined);
        void check();
      }
    }
    void check();
    function resume() {
      if (!document.hidden) void check();
    }
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("lhr-check-session", check);
    window.addEventListener("storage", change);
    window.addEventListener("online", check);
    window.addEventListener("focus", check);
    return () => {
      generation++;
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("lhr-check-session", check);
      window.removeEventListener("storage", change);
      window.removeEventListener("online", check);
      window.removeEventListener("focus", check);
    };
  }, []);
  useEffect(() => {
    const expiry = account?.session?.expires;
    if (!expiry) return;
    const timer = setTimeout(
      () => {
        remember();
        set({ enabled: true });
      },
      Math.max(0, expiry - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [account]);
  return account;
}

type GoogleButton = {
  initialize(options: {
    client_id: string;
    nonce: string;
    callback: (value: { credential: string }) => void;
    auto_select: boolean;
  }): void;
  renderButton(
    node: HTMLElement,
    options: { type: string; size: string },
  ): void;
};
async function loadGoogle() {
  const provider = () =>
    (window as Window & { google?: { accounts: { id: GoogleButton } } }).google
      ?.accounts.id;
  if (!provider())
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.onload = () => resolve();
      script.onerror = reject;
      document.head.append(script);
    });
  return provider()!;
}

async function progressPage(session: Session, offset: number) {
  return (
    await api<{ events: StudyEvent[] }>(
      "sync?offset=" + offset,
      "GET",
      undefined,
      session,
    )
  ).events;
}

export function useSync(
  account: Account,
  storage: ProfileStorage,
  ready: boolean,
  refresh: () => void,
) {
  const session = account.session;
  const key = "lhr-auto-" + session?.learner;
  const syncKey = "lhr-last-sync-" + session?.learner;
  const [lastSync, setLastSync] = useState(() => {
    try {
      const value = localStorage.getItem(syncKey);
      return value && Number.isFinite(Date.parse(value)) ? value : null;
    } catch {
      return null;
    }
  });
  function synced() {
    const value = new Date().toISOString();
    setLastSync(value);
    try {
      localStorage.setItem(syncKey, value);
    } catch {
      /* Keep the in-memory timestamp. */
    }
  }
  const [auto, setAuto] = useState(() => {
    try {
      return !!session && localStorage.getItem(key) === "yes";
    } catch {
      return false;
    }
  });
  const [message, say] = useState("");
  const [status, setStatus] = useState<"Synced" | "Pending" | "Paused">(
    "Pending",
  );
  const [running, run] = useState(false);
  const active = useRef(false);
  const pending = useRef(false);
  const [tick, wake] = useState(0);
  const conflict = useRef(false);
  const confirmed = useRef<StudyEvent[]>([]);
  const revision = useRef(0);
  // Study is keyed by learner. Finish the initial pull before reading the
  // first lesson or offering a guest import. Never upload on sign-in alone.
  const [opening, setOpening] = useState(!!session && !account.offline);
  useEffect(() => {
    if (!opening || !session) return;
    const owner = session;
    let cancelled = false;
    async function pull() {
      try {
        const local = await storage.read();
        const remote = await readRemote((offset) =>
          progressPage(owner, offset),
        );
        if (cancelled) return;
        const shared = commonPrefix(local, remote);
        const extra = remote.slice(shared);
        if (extra.length) {
          restore({ version: 1, events: [...local, ...extra] });
          await storage.write(extra, local.at(-1)?.id ?? null);
        }
        confirmed.current = remote;
        setStatus(local.length === shared ? "Synced" : "Pending");
        if (local.length === shared) synced();
        say(
          local.length > shared
            ? "This device has unsent progress. Use Sync now to upload it."
            : extra.length
              ? "Latest progress downloaded. Open Today to continue."
              : remote.length
                ? "Progress is up to date."
                : "No progress saved online yet.",
        );
      } catch (e) {
        conflict.current = e instanceof HistoryConflict;
        setStatus(conflict.current ? "Paused" : "Pending");
        if (!conflict.current && !cancelled)
          window.dispatchEvent(new Event("lhr-check-session"));
        say(
          conflict.current
            ? "Histories or profiles differ. Sync paused. Export backups on both devices before continuing."
            : "Could not download progress. Check your connection and use Sync now before studying.",
        );
      } finally {
        if (!cancelled) setOpening(false);
      }
    }
    void pull();
    return () => {
      cancelled = true;
    };
  }, [opening, session?.learner, storage]);
  function toggle(value: boolean) {
    try {
      localStorage.setItem(key, value ? "yes" : "no");
      setAuto(value);
      setStatus("Pending");
      say("");
      conflict.current = false;
    } catch {
      say("Could not save this preference. Use Sync now.");
    }
  }
  async function now() {
    if (!session) return;
    if (active.current) {
      pending.current = true;
      return;
    }
    active.current = true;
    run(true);
    try {
      const start = revision.current;
      const local = await storage.read();
      // Only skip an immutable server prefix while our local copy still matches.
      // A restore can replace a history with another of the same length.
      let skip = 0;
      try {
        skip = commonPrefix(confirmed.current, local);
      } catch {
        confirmed.current = [];
      }
      if (skip !== confirmed.current.length) skip = 0;
      const extra = await exchange(local.slice(skip), {
        page: (offset) => progressPage(session, offset + skip),
        append: async (offset, events) => {
          await api(
            "sync?offset=" + (offset + skip),
            "POST",
            { events },
            session,
          );
        },
      });

      if (extra.length) {
        restore({ version: 1, events: [...local, ...extra] });
        await storage.write(extra, local.at(-1)?.id ?? null);
        refresh();
      }
      conflict.current = false;
      confirmed.current = local.concat(extra);
      setStatus(start === revision.current ? "Synced" : "Pending");
      if (start === revision.current) synced();
      say(
        start === revision.current
          ? "Sync finished. Written answers stay on this device."
          : "Sync pending",
      );
    } catch (e) {
      conflict.current = e instanceof HistoryConflict;
      setStatus(conflict.current ? "Paused" : "Pending");
      if (!conflict.current)
        window.dispatchEvent(new Event("lhr-check-session"));
      say(
        conflict.current
          ? "Histories or profiles differ. Sync paused. Export backups on both devices before continuing."
          : "Sync pending. Check your connection and sign-in, then retry.",
      );
    } finally {
      active.current = false;
      run(false);
      if (pending.current) {
        pending.current = false;
        wake((n) => n + 1);
      }
    }
  }
  useEffect(() => {
    function change(e: StorageEvent) {
      if (e.key === key) setAuto(e.newValue === "yes");
    }
    window.addEventListener("storage", change);
    return () => window.removeEventListener("storage", change);
  }, [key]);
  useEffect(() => {
    if (!auto || !session || !ready || account.offline) return;
    function resume() {
      if (!document.hidden && navigator.onLine && !conflict.current) void now();
    }
    function visibility() {
      if (document.hidden) {
        if (navigator.onLine && !active.current && !conflict.current)
          void now();
      } else resume();
    }
    const timer = setTimeout(resume, 900);
    window.addEventListener("online", resume);
    window.addEventListener("focus", resume);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("online", resume);
      window.removeEventListener("focus", resume);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [auto, ready, account.offline, tick]);
  return {
    opening,
    status: account.offline ? "Paused" : running ? "Syncing" : status,
    lastSync,
    auto,
    toggle,
    message,
    running,
    now,
    changed: () => {
      revision.current++;
      if (!conflict.current) setStatus("Pending");
      if (!conflict.current)
        say(
          auto
            ? "Sync pending"
            : "This device has unsent progress. Use Sync now to upload it.",
        );
      wake((n) => n + 1);
    },
  };
}

export function AccountPanel({
  sync,
  account,
  storage,
  disabled,
  refresh,
}: {
  sync: ReturnType<typeof useSync>;
  account: Account;
  storage: ProfileStorage;
  disabled: boolean;
  refresh: () => void;
}) {
  const session = account.session;
  const button = useRef<HTMLDivElement>(null);
  const [working, setWorking] = useState(false);
  const [message, say] = useState("");
  const [preview, show] = useState<StudyEvent[]>([]);
  const [confirmDelete, confirm] = useState(false);
  const [readyGoogle, prepared] = useState(false);
  useEffect(() => {
    if (!session) return;
    Promise.all([guest.read(), storage.read()])
      .then(([events, local]) => {
        if (
          !local.length &&
          localStorage.getItem("lhr-separate-" + session.learner) !== "yes"
        )
          show(events);
        else show([]);
      })
      .catch(() => say("Guest history unavailable."));
  }, [session?.learner, sync.running]);
  async function run(fn: () => Promise<void>) {
    setWorking(true);
    say("");
    try {
      await fn();
    } catch (error) {
      say(
        error instanceof HistoryConflict
          ? "The histories or signed-in profiles differ. No history was replaced. Export a backup on both devices before continuing."
          : "Could not finish. Your local progress is still here. Check your connection and sign-in, then retry.",
      );
    } finally {
      setWorking(false);
    }
  }
  async function connect() {
    const [{ client, nonce }, google] = await Promise.all([
      api<{ client: string; nonce: string }>("auth/challenge", "POST", {}),
      loadGoogle(),
    ]);
    if (!button.current) return;
    google.initialize({
      client_id: client,
      nonce,
      auto_select: false,
      callback: ({ credential }) => {
        if (!button.current) return;
        prepared(false);
        button.current.replaceChildren();
        void run(async () => {
          await api("auth/google", "POST", { credential });
          location.reload();
        });
      },
    });
    google.renderButton(button.current, { type: "standard", size: "large" });
    prepared(true);
  }
  async function copyGuest() {
    if (!session) return;
    const local = await storage.read();

    commonPrefix(local, preview);
    const extra = preview.slice(local.length);
    if (extra.length) {
      restore({ version: 1, events: [...local, ...extra] });
      await storage.write(extra, local.at(-1)?.id ?? null);
      refresh();
    }
    sync.changed();
    show([]);
    say("Guest progress copied on this device. The guest copy is unchanged.");
  }
  async function leave(remove: boolean) {
    if (!session) return;
    await api(
      remove ? "account" : "logout",
      remove ? "DELETE" : "POST",
      {},
      session,
    );
    remember();
    try {
      if (remove) {
        localStorage.removeItem(radioPreferenceKey(session.learner));
        localStorage.removeItem("lhr-auto-" + session.learner);
        localStorage.removeItem("lhr-last-sync-" + session.learner);
        localStorage.removeItem("lhr-separate-" + session.learner);
        const local = await storage.read();
        await storage.write([], local.at(-1)?.id ?? null, true);
      }
    } catch {
      window.alert(
        "Account removed online. This browser could not clear the local copy. Back up your guest data before clearing site storage.",
      );
    } finally {
      history.replaceState(null, "", "#/today");
      location.reload();
    }
  }
  const blocked = working || disabled || sync.running;
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  const paused = account.offline || !online;
  return (
    <section className="account">
      <h3>{session ? "Study account" : "Study across devices"}</h3>
      {!session ? (
        <>
          <p>
            Sign in to download your latest progress into a separate study
            profile. Guest progress stays on this device.
          </p>
          {!readyGoogle && (
            <button disabled={blocked} onClick={() => run(connect)}>
              Connect Google
            </button>
          )}
          <div ref={button} />
        </>
      ) : (
        <>
          {paused ? (
            <div className="note">
              <strong role="status">Sync paused</strong>
              <p>
                Your saved progress stays on this device.{" "}
                {online
                  ? "We couldn’t verify your account. Reconnect to continue. Cloudflare may ask you to sign in."
                  : "You’re offline. We’ll check your account when you’re back online."}
              </p>
              <button
                className="primary"
                disabled={blocked || !online}
                onClick={() => location.assign("/api/reconnect")}
              >
                Reconnect
              </button>
            </div>
          ) : (
            <p>
              {session.email} · {sync.auto ? "Automatic sync" : "Manual sync"}
            </p>
          )}
          <p>
            {sync.lastSync ? (
              <>
                Last successful sync on this device ·{" "}
                <time dateTime={sync.lastSync}>
                  {new Date(sync.lastSync).toLocaleString()}
                </time>
              </>
            ) : (
              "No successful sync recorded on this device yet."
            )}
          </p>
          {preview.length > 0 && (
            <div className="note">
              <p>
                Guest activity on this device includes{" "}
                {preview.filter((e) => e.type === "attempt").length} lesson
                answers. Copy it into this profile, including local notes, or
                keep it separate. The original remains available to guests.
              </p>
              <div className="row">
                <button disabled={blocked} onClick={() => run(copyGuest)}>
                  Copy guest progress
                </button>
                <button
                  disabled={blocked}
                  onClick={() => {
                    localStorage.setItem(
                      "lhr-separate-" + session.learner,
                      "yes",
                    );
                    show([]);
                  }}
                >
                  Keep separate
                </button>
              </div>
            </div>
          )}
          <p>
            Sync sends saved study activity, quiz answers and exam history to
            your private account. Written reflections and corrections stay
            local. Wait for sync to finish before switching devices.
          </p>
          <label className="guess">
            <input
              type="checkbox"
              checked={sync.auto}
              disabled={blocked}
              onChange={(e) => sync.toggle(e.target.checked)}
            />{" "}
            Sync automatically on this device
          </label>
          <p>
            Sync when you open or return to the app, save changes or reconnect.
            Use one device at a time.
          </p>
          {!paused && (
            <button
              className="primary"
              disabled={blocked}
              onClick={() => run(sync.now)}
            >
              Sync now
            </button>
          )}
          {sync.message &&
            (!paused || sync.message.startsWith("Histories")) && (
              <p role="status">{sync.message}</p>
            )}
          <p>
            Signing out keeps a local copy for this profile on this device.
            Export a backup before deleting.
          </p>
          <div className="row">
            <button
              disabled={blocked || paused}
              onClick={() => run(() => leave(false))}
            >
              Sign out
            </button>
            <button
              disabled={blocked || paused}
              onClick={() => confirm(!confirmDelete)}
            >
              {confirmDelete ? "Cancel deletion" : "Delete study account"}
            </button>
          </div>
          {confirmDelete && !paused && (
            <>
              <p>
                Delete the study account, its cloud history and this profile’s
                local progress? Other offline copies, guest history and your
                Google account remain.
              </p>
              <button disabled={blocked} onClick={() => run(() => leave(true))}>
                Permanently delete study account
              </button>
            </>
          )}
        </>
      )}
      {(working || message) && (
        <p role="status">{working ? "Working…" : message}</p>
      )}
      {session && account.pushKey && (
        <Reminders
          session={session}
          publicKey={account.pushKey}
          disabled={blocked || !!account.offline}
        />
      )}
    </section>
  );
}

export async function notificationStep<T>(promise: Promise<T>) {
  let timer: number | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = window.setTimeout(() => reject(new Error("timeout")), 20000);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}
type Schedule = { device: string; hour: number; zone: string; snooze: number };
function Reminders({
  session,
  publicKey,
  disabled,
}: {
  session: Session;
  publicKey: string;
  disabled: boolean;
}) {
  const [row, setRow] = useState<Schedule | null>();
  const [hour, setHour] = useState(18);
  const [message, say] = useState("");
  const [busy, setBusy] = useState(false);
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const supported =
    "PushManager" in window &&
    "Notification" in window &&
    "serviceWorker" in navigator;
  const marker = "lhr-reminder-" + session.learner;
  useEffect(() => {
    if (disabled) return;
    let cancelled = false;
    api<{ row: Schedule | null }>("reminders", "GET", undefined, session)
      .then(({ row }) => {
        if (!cancelled) {
          setRow(row);
          if (row) setHour(row.hour);
        }
      })
      .catch(() => {
        if (!cancelled) say("Reconnect to check your reminder.");
      });
    return () => {
      cancelled = true;
    };
  }, [session.learner, disabled]);
  async function update(action: "enable" | "off" | "snooze") {
    setBusy(true);
    say("");
    try {
      if (action === "off") {
        await api("reminders", "DELETE", {}, session);
        setRow(null);
        // Local radio alerts can still use the same browser subscription.
        localStorage.removeItem(marker);
        say("Reminders turned off.");
      } else if (action === "snooze") {
        await api("reminders", "POST", { snooze: true }, session);
        setRow(row ? { ...row, snooze: Date.now() + 86400000 } : null);
      } else {
        if (
          Notification.permission === "denied" ||
          (await notificationStep(Notification.requestPermission())) !==
            "granted"
        ) {
          say("Notifications are off. You can still study from Today.");
          return;
        }
        const manager = (await notificationStep(navigator.serviceWorker.ready))
          .pushManager;
        const subscription = await notificationStep(
          manager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: publicKey,
          }),
        );
        const { device } = await api<{ device: string }>(
          "reminders",
          "POST",
          { subscription, hour, zone },
          session,
        );
        localStorage.setItem(marker, device);
        setRow({ device, hour, zone, snooze: 0 });
        say("Test notification sent. Check this device.");
      }
    } catch {
      say(
        "Could not confirm the reminder. Allow notifications in your browser and retry, or open the app on your phone.",
      );
    } finally {
      setBusy(false);
    }
  }
  const time = (h: number) => (h % 12 || 12) + (h < 12 ? " AM" : " PM");
  function zoneLabel(id: string) {
    try {
      const name = new Intl.DateTimeFormat("en-US", {
        timeZone: id,
        timeZoneName: "longGeneric",
      })
        .formatToParts()
        .find((p) => p.type === "timeZoneName")?.value;
      return name || id;
    } catch {
      return id;
    }
  }
  return (
    <section className="reminders">
      <h3>Study reminders</h3>
      <p>
        Manage <a href="#/local">local radio alerts</a> separately.
      </p>
      {row && (
        <>
          <p>
            Daily at {time(row.hour)} ({zoneLabel(row.zone)}).{" "}
            {row.snooze > Date.now()
              ? "Paused until " + new Date(row.snooze).toLocaleString() + "."
              : ""}
          </p>
          <div className="row">
            <button
              disabled={busy || disabled}
              onClick={() => update("snooze")}
            >
              Pause for 24 hours
            </button>
            <button disabled={busy || disabled} onClick={() => update("off")}>
              Turn off reminders
            </button>
          </div>
        </>
      )}
      {supported ? (
        <>
          <p>
            One device at a time. We’ll send a test first and skip days with
            synced activity. Reminders continue after sign-out until you turn
            them off.
          </p>
          <div className="reminder-schedule">
            <label htmlFor="study-hour">Daily at</label>
            <select
              id="study-hour"
              aria-describedby="study-zone"
              value={hour}
              onChange={(e) => setHour(Number(e.target.value))}
            >
              {Array.from({ length: 13 }, (_, i) => (
                <option key={i} value={i + 8}>
                  {time(i + 8)}
                </option>
              ))}
            </select>
            <span id="study-zone" title={zone}>
              Time zone · {zoneLabel(zone)}
            </span>
            <button
              disabled={busy || disabled || row === undefined}
              onClick={() => update("enable")}
            >
              {row ? "Replace reminder on this device" : "Enable and send test"}
            </button>
          </div>
        </>
      ) : (
        <p>
          On iPhone or iPad, add this app to your Home Screen and open it there.
          You can always return to Today for your lesson.
        </p>
      )}
      {message && <p role="status">{message}</p>}
    </section>
  );
}
