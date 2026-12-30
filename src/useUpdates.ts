import { useEffect, useRef, useState } from "react";
import { version } from "../package.json";

const running = document.querySelector<HTMLMetaElement>(
  'meta[name="lhr-build"]',
)?.content;
type Release = { version: string; build: string };

async function liveRelease(): Promise<Release> {
  const response = await fetch("/version.json?check=" + Date.now(), {
    cache: "no-store",
    redirect: "manual",
    signal: AbortSignal.timeout(10000),
  });
  if (
    response.type === "opaqueredirect" ||
    response.status === 401 ||
    response.status === 403
  )
    throw new Error("access");
  if (
    !response.ok ||
    !response.headers.get("content-type")?.includes("application/json")
  )
    throw new Error("unavailable");
  const data = await response.json();
  if (
    !running ||
    typeof data?.version !== "string" ||
    typeof data.build !== "string" ||
    !/^[a-f0-9]{16}$/.test(data.build)
  )
    throw new Error("invalid");
  return data;
}

export function useUpdates(enabled: boolean) {
  const [cached, cache] = useState(false);
  const [ready, setReady] = useState(false);
  const [available, setAvailable] = useState("");
  const [status, setStatus] = useState("");
  const [reconnect, setReconnect] = useState(false);
  const [checking, setChecking] = useState(false);
  const registration = useRef<ServiceWorkerRegistration | null>(null);
  const changed = useRef(false);
  const requested = useRef(false);
  const check = useRef(() => {});

  useEffect(() => {
    if (!enabled) return;
    const sw = navigator.serviceWorker;
    const events = new AbortController();
    const options = { signal: events.signal };
    let controlled = !!sw?.controller;
    let busy = false;
    const report = (text: string) => {
      if (!events.signal.aborted) setStatus(text);
    };
    function installed() {
      setReady(true);
      setReconnect(false);
      report("");
    }
    sw?.addEventListener(
      "controllerchange",
      () => {
        if (controlled) {
          changed.current = true;
          if (requested.current) window.location.reload();
          else installed();
        }
        controlled = true;
      },
      options,
    );

    async function register() {
      if (!sw) return null;
      const reg = await sw.register("/sw.js", { updateViaCache: "none" });
      if (events.signal.aborted || !reg) return null;
      registration.current = reg;
      function watch() {
        const worker = reg.installing;
        if (!worker || !reg.active) return;
        report("Downloading update…");
        worker.addEventListener(
          "statechange",
          () => {
            if (worker.state === "installed") installed();
            if (worker.state === "redundant" && !reg.waiting)
              report("Download failed. Check again when connected.");
          },
          options,
        );
      }
      if (reg.waiting && reg.active) installed();
      watch();
      reg.addEventListener("updatefound", watch, options);
      void sw.ready.then(() => {
        if (!events.signal.aborted) cache(true);
      });
      return reg;
    }
    let setup = register().catch(() => null);

    async function inspect(manual = false) {
      if (busy || events.signal.aborted || changed.current) return;
      busy = true;
      setChecking(true);
      if (manual) report("Checking for updates…");
      try {
        // Detect the release independently of worker registration and installation.
        const live = await liveRelease();
        if (events.signal.aborted) return;
        setReconnect(false);
        const latest =
          live.build === running
            ? ""
            : live.version === version
              ? "A new build is available."
              : "Version " + live.version + " is available.";
        setAvailable(latest);
        if (latest) report("Preparing download…");
        else report(manual ? "Up to date." : "");
        if (!sw) {
          if (latest) installed();
          return;
        }
        let reg = await setup;
        if (events.signal.aborted) return;
        if (!reg && (manual || latest)) {
          setup = register().catch(() => null);
          reg = await setup;
        }
        if (!reg) {
          report("Offline setup failed. Check again when connected.");
          return;
        }
        if (!latest || reg.waiting || changed.current) return;
        if (!reg.installing) {
          try {
            await reg.update();
          } catch {
            report("Couldn’t download the update. Try again.");
            return;
          }
        }
        if (reg.installing) report("Downloading update…");
        else if (!reg.waiting && !changed.current)
          report("Download hasn’t started. Try again.");
      } catch (error) {
        if (events.signal.aborted) return;
        const access = error instanceof Error && error.message === "access";
        setReconnect(access);
        report(
          access
            ? "Sign in to Cloudflare to check for updates."
            : navigator.onLine
              ? "Couldn’t verify the live version. Try again."
              : "Offline. We’ll check when you reconnect.",
        );
      } finally {
        busy = false;
        if (!events.signal.aborted) setChecking(false);
      }
    }
    check.current = () => void inspect(true);
    const resume = () => {
      if (!document.hidden) void inspect();
    };
    window.addEventListener("online", resume, options);
    window.addEventListener(
      "pageshow",
      (e) => {
        if (e.persisted) resume();
      },
      options,
    );
    document.addEventListener("visibilitychange", resume, options);
    const interval = setInterval(resume, 15 * 60 * 1000);
    resume();
    return () => {
      events.abort();
      clearInterval(interval);
    };
  }, [enabled]);

  function activate() {
    const waiting = registration.current?.waiting;
    if (changed.current || !waiting) return window.location.reload();
    requested.current = true;
    waiting.postMessage("activate-update");
  }
  return {
    cached,
    ready,
    status,
    available,
    reconnect,
    checking,
    check: () => check.current(),
    activate,
  };
}
