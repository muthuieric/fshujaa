// Keeps the offline page and its code on the device. Pages, videos and personal data are never cached:
// lessons are only kept when a student presses "Save for offline".
const CACHE = "fshujaa-v2";
const OFFLINE_URL = "/offline";

async function refreshOfflinePage() {
  const response = await fetch(OFFLINE_URL, { cache: "no-store" });
  if (!response.ok) throw new Error("Offline page unavailable");
  const cache = await caches.open(CACHE);
  const html = await response.clone().text();
  const assets = [...new Set(html.match(/\/_next\/static\/[^"'\\\s)]+/g) || [])];
  await Promise.all(
    assets.map(async (asset) => {
      if (await cache.match(asset)) return;
      const file = await fetch(asset);
      if (file.ok) await cache.put(asset, file);
    })
  );
  await cache.put(OFFLINE_URL, response);

  // Drop files from older versions of the site
  for (const request of await cache.keys()) {
    const { pathname, search } = new URL(request.url);
    if (pathname !== OFFLINE_URL && !assets.includes(pathname + search)) await cache.delete(request);
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(refreshOfflinePage().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(async () => (await caches.match(OFFLINE_URL)) || Response.error()));
    // Opening the offline page while online refreshes the stored copy, including its language
    if (url.pathname === OFFLINE_URL) event.waitUntil(refreshOfflinePage().catch(() => {}));
    return;
  }

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(caches.match(request).then((cached) => cached || fetch(request)));
  }
});
