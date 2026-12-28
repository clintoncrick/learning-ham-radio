import { useEffect, useRef, useState } from "react";

export function useUpdates(enabled: boolean) {
  const [cached, cache] = useState(false);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState("");
  const registration = useRef<ServiceWorkerRegistration | null>(null);
  const changed = useRef(false);
  const requested = useRef(false);

  async function check(manual = true) {
    const reg = registration.current;
    if (!reg || changed.current || reg.waiting || reg.installing) return;
    if (manual) setStatus("Checking for updates…");
    try {
      await reg.update();
      if (manual && !reg.installing && !reg.waiting) setStatus("Up to date.");
    } catch {
      if (manual)
        setStatus(
          "Couldn’t check. Reconnect or sign in to Cloudflare and try again.",
        );
    }
  }

  useEffect(() => {
    if (!enabled) return;
    const sw = navigator.serviceWorker;
    const events = new AbortController();
    const options = { signal: events.signal };
    let controlled = !!sw.controller;
    sw.addEventListener(
      "controllerchange",
      () => {
        if (controlled) {
          changed.current = true;
          if (requested.current) window.location.reload();
          else setReady(true);
        }
        controlled = true;
      },
      options,
    );
    sw.register("/sw.js", { updateViaCache: "none" })
      .then((reg) => {
        if (events.signal.aborted) return;
        registration.current = reg;
        function watch() {
          const worker = reg.installing;
          if (!worker || !reg.active) return;
          setStatus("Downloading update…");
          worker.addEventListener(
            "statechange",
            () => {
              if (worker.state === "installed") setReady(true);
              if (worker.state === "redundant")
                setStatus("Download failed. Check again when connected.");
            },
            options,
          );
        }
        if (reg.waiting && reg.active) setReady(true);
        watch();
        reg.addEventListener("updatefound", watch, options);
        window.addEventListener("online", () => void check(false), options);
        document.addEventListener(
          "visibilitychange",
          () => {
            if (!document.hidden && navigator.onLine) void check(false);
          },
          options,
        );
        return sw.ready;
      })
      .then(() => {
        if (!events.signal.aborted) cache(true);
      })
      .catch(() => setStatus("Offline setup failed. Reload while connected."));
    return () => events.abort();
  }, [enabled]);

  function activate() {
    const waiting = registration.current?.waiting;
    if (changed.current || !waiting) return window.location.reload();
    requested.current = true;
    waiting.postMessage("activate-update");
  }
  return { cached, ready, status, check, activate };
}
