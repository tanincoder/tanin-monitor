// Tanin Coder Monitor — Service Worker V17.1 (Offline-First PWA)
const CACHE_NAME = "tanin-monitor-v17-1";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith("tanin-monitor-") && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  // Chỉ cache file giao diện cùng domain (GitHub Pages); các API ngoài (GitHub Gist, Telegram, TradingView, FF) để đi thẳng mạng
  if (url.origin !== self.location.origin) return;

  // Network-First: có mạng luôn lấy bản mới nhất từ GitHub Pages & cập nhật cache; mất mạng lấy ngay từ cache
  event.respondWith(
    fetch(req)
      .then((networkResp) => {
        if (networkResp && networkResp.status === 200) {
          const copy = networkResp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return networkResp;
      })
      .catch(() =>
        caches.match(req).then((cached) => cached || caches.match("./index.html"))
      )
  );
});
