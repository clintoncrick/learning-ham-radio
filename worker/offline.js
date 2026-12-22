/* global self, caches, ASSET_LIST, Response, fetch, URL */
const name = "lhr-BUILD_ID";
self.addEventListener("install", (event) =>
  event.waitUntil(caches.open(name).then((cache) => cache.addAll(ASSET_LIST))),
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
