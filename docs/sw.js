/* ============================================================
   Service Worker — Offline & Server-Unavailable Interceptor
   Serves cached custom ./offline.html whenever primary host
   returns 5xx or visitor loses network connectivity.
   ============================================================ */

const CACHE_NAME = "sachin-portfolio-offline-v1";
const OFFLINE_URL = "./offline.html";
const PRECACHE_URLS = [
  OFFLINE_URL,
  "./assets/logo.png?v=2",
  "./assets/cursor-bird.png?v=1"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

// Allow Admin Studio to push customized offline HTML directly into SW cache immediately
self.addEventListener("message", (event) => {
  const msg = event.data;
  if (!msg || msg.type !== "UPDATE_OFFLINE_HTML" || typeof msg.html !== "string") return;
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.put(
        new Request(OFFLINE_URL),
        new Response(msg.html, {
          status: 200,
          headers: { "Content-Type": "text/html; charset=utf-8" }
        })
      )
    )
  );
});

async function fetchWithTimeout(request, timeoutMs = 6500) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(request, { signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept explicit preview/offline page requests when online,
  // or health pings used to detect availability!
  if (url.searchParams.has("health") || url.searchParams.has("ping")) {
    return;
  }

  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const networkRes = await fetchWithTimeout(req, 6500);
          if (networkRes && networkRes.status < 500) {
            return networkRes;
          }
        } catch {
          // Network unreachable or timed out — fall back to custom offline page
        }
        const cache = await caches.open(CACHE_NAME);
        const cachedOffline = await cache.match(OFFLINE_URL);
        if (cachedOffline) return cachedOffline;
        return new Response(
          "<!DOCTYPE html><html><body style='font-family:system-ui;text-align:center;padding:3rem'><h1>Website Unavailable</h1><p>Please check your connection and try again.</p></body></html>",
          { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } }
        );
      })()
    );
  }
});
