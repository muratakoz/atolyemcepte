/* AtölyemCepte Service Worker
 * Amaç:
 *   - App-Shell offline erişim (build output + statik assets)
 *   - Runtime cache: navigation → network-first, static → cache-first
 *   - HTTPS PWA gereksinimlerini karşılamak (Chrome/Android + PWABuilder TWA için ZORUNLU)
 */

const VERSION = "v2.0.2-2026-11-29";
const STATIC_CACHE = `atolyem-static-${VERSION}`;
const RUNTIME_CACHE = `atolyem-runtime-${VERSION}`;

const APP_SHELL = [
  "/",
  "/index.html",
  "/manifest.json",
  "/icon-48.png",
  "/icon-72.png",
  "/icon-96.png",
  "/icon-144.png",
  "/icon-152.png",
  "/icon-180.png",
  "/icon-192.png",
  "/icon-384.png",
  "/icon-512.png",
  "/icon-192-maskable.png",
  "/icon-512-maskable.png",
];

// -------- INSTALL --------
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) =>
      cache.addAll(APP_SHELL).catch((err) => {
        console.warn("[SW] App-shell cache failed:", err);
      }),
    ),
  );
  self.skipWaiting();
});

// -------- ACTIVATE --------
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k !== STATIC_CACHE && k !== RUNTIME_CACHE)
          .map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  );
});

// -------- FETCH strategy --------
self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Sadece GET
  if (req.method !== "GET") return;
  // Cross-origin (fonts, analytics) → default browser cache
  if (url.origin !== self.location.origin) return;

  // Navigation → network-first, fallback offline shell
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const fresh = await fetch(req);
          const cache = await caches.open(RUNTIME_CACHE);
          cache.put(req, fresh.clone());
          return fresh;
        } catch {
          const cached = await caches.match(req);
          return cached || caches.match("/index.html");
        }
      })(),
    );
    return;
  }

  // Static assets → cache-first, background revalidate
  event.respondWith(
    (async () => {
      const cached = await caches.match(req);
      if (cached) {
        // background revalidate
        fetch(req)
          .then((fresh) => {
            if (fresh && fresh.status === 200) {
              caches.open(RUNTIME_CACHE).then((c) => c.put(req, fresh));
            }
          })
          .catch(() => {});
        return cached;
      }
      try {
        const fresh = await fetch(req);
        if (fresh && fresh.status === 200) {
          const cache = await caches.open(RUNTIME_CACHE);
          cache.put(req, fresh.clone());
        }
        return fresh;
      } catch {
        return cached || new Response("", { status: 504 });
      }
    })(),
  );
});
