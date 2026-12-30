/* global self, caches, ASSET_LIST, Request, Response, fetch, URL */
const name = "lhr-BUILD_ID";
self.addEventListener("message", (event) => {
  if (event.data === "activate-update") event.waitUntil(self.skipWaiting());
});
self.addEventListener("install", (event) =>
  event.waitUntil(
    caches.open(name).then((cache) =>
      cache.addAll(
        ASSET_LIST.map(
          (path) =>
            new Request(path, {
              cache: path === "/" ? "reload" : "default",
              redirect: "error",
            }),
        ),
      ),
    ),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith("lhr-") && key !== name) await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const request = event.request,
    url = new URL(request.url);
  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin ||
    url.pathname === "/version.json" ||
    url.pathname.startsWith("/api/")
  )
    return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(name);
      const response = await cache.match(
        url.pathname === "/index.html" ? "/" : url.pathname,
      );
      if (!response) return fetch(request);
      const range = request.headers.get("Range")?.match(/^bytes=(\d+)-(\d*)$/);
      if (!range) return response;
      const bytes = await response.arrayBuffer(),
        start = Number(range[1]),
        end = Math.min(
          bytes.byteLength - 1,
          range[2] ? Number(range[2]) : Infinity,
        );
      if (start > end) return new Response(null, { status: 416 });
      return new Response(bytes.slice(start, end + 1), {
        status: 206,
        headers: {
          "Content-Type": response.headers.get("Content-Type"),
          "Accept-Ranges": "bytes",
          "Content-Range":
            "bytes " + start + "-" + end + "/" + bytes.byteLength,
        },
      });
    })(),
  );
});

self.addEventListener("push", (event) => {
  const tag = event.data?.json()?.tag;
  const local = tag?.startsWith("net-");
  event.waitUntil(
    self.registration.showNotification("Learning Ham Radio", {
      body: local
        ? tag === "net-test"
          ? "Local radio test notification."
          : "A local radio event starts soon. Tap for details."
        : tag === "test"
          ? "Study reminders are on."
          : "Ready for a radio lesson?",
      tag: "lhr-" + tag,
      data: { local },
    }),
  );
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      const clients = await self.clients.matchAll({ type: "window" });
      const app = clients.find((c) => new URL(c.url).pathname === "/");
      const target = event.notification.data?.local ? "local" : "today";
      if (app) {
        app.postMessage(target);
        return app.focus();
      }
      return self.clients.openWindow("/#/" + target);
    })(),
  );
});
