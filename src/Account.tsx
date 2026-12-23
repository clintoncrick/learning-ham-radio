import { useEffect, useRef, useState } from "react";
import { guest, type ProfileStorage } from "./storage";
import { restore, type StudyEvent } from "./domain/study";
import { commonPrefix, exchange, HistoryConflict } from "./domain/sync";

type Session = { learner: string; email: string; expires: number };
export type Account = {
  enabled: boolean;
  session?: Session | null;
  offline?: boolean;
};
const marker = "lhr-profile";
const guestAccount: Account = { enabled: false };

async function api<T>(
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
    async function check() {
      const ticket = ++generation;
      try {
        const value = await api<Account>("session");
        if (ticket !== generation) return;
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
    window.addEventListener("storage", change);
    window.addEventListener("online", check);
    window.addEventListener("focus", check);
    return () => {
      generation++;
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

export function AccountPanel({
  account,
  storage,
  disabled,
  refresh,
}: {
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
      })
      .catch(() => say("Guest history unavailable."));
  }, [session?.learner]);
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
  async function transfer(fromGuest: boolean) {
    if (!session) return;
    const local = await storage.read();
    let extra: StudyEvent[];
    if (fromGuest) {
      commonPrefix(local, preview);
      extra = preview.slice(local.length);
    } else {
      extra = await exchange(local, {
        page: async (offset) =>
          (
            await api<{ events: StudyEvent[] }>(
              "sync?offset=" + offset,
              "GET",
              undefined,
              session,
            )
          ).events,
        append: async (offset, events) => {
          await api("sync?offset=" + offset, "POST", { events }, session);
        },
      });
    }
    if (extra.length) {
      restore({ version: 1, events: [...local, ...extra] });
      await storage.write(extra, local.at(-1)?.id ?? null);
      refresh();
    }
    if (fromGuest) show([]);
    say(
      fromGuest
        ? "Guest progress copied on this device. The guest copy is unchanged."
        : "Sync finished. Written answers stay on this device.",
    );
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
        localStorage.removeItem("lhr-separate-" + session.learner);
        const local = await storage.read();
        await storage.write([], local.at(-1)?.id ?? null, true);
      }
    } catch {
      window.alert(
        "Account removed online. This browser could not clear the local copy. Back up your guest data before clearing site storage.",
      );
    } finally {
      location.reload();
    }
  }
  const blocked = working || disabled;
  return (
    <section className="account">
      <h3>{session ? "Study account" : "Study across devices"}</h3>
      {!session ? (
        <>
          <p>
            Sign in to use a separate study profile. You can keep studying here
            as a guest.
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
          <p>{session.email || "Offline profile"} · Manual sync</p>
          {preview.length > 0 && (
            <div className="note">
              <p>
                Guest activity on this device includes{" "}
                {preview.filter((e) => e.type === "attempt").length} lesson
                answers. Copy it into this profile, including local notes, or
                keep it separate. The original remains available to guests.
              </p>
              <div className="row">
                <button
                  disabled={blocked}
                  onClick={() => run(() => transfer(true))}
                >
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
            local. Sync before switching devices and again before studying on
            the other device.
          </p>
          <button
            className="primary"
            disabled={blocked || account.offline}
            onClick={() => run(() => transfer(false))}
          >
            Sync now
          </button>
          <p>
            Signing out keeps a local copy for this profile on this device.
            Export a backup before deleting.
          </p>
          <div className="row">
            <button disabled={blocked} onClick={() => run(() => leave(false))}>
              Sign out
            </button>
            <button disabled={blocked} onClick={() => confirm(!confirmDelete)}>
              {confirmDelete ? "Cancel deletion" : "Delete study account"}
            </button>
          </div>
          {confirmDelete && (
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
    </section>
  );
}
