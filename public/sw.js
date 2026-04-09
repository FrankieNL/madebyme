const CACHE_NAME = "madebyme-admin-v1";

// Statische bestanden die gecached worden
const STATIC_ASSETS = [
  "/admin/login",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
  "/icons/apple-touch-icon.png",
];

// Installatie: cache de statische assets
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

// Activatie: verwijder oude caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Fetch: network-first voor admin API calls, cache-first voor assets
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // API calls altijd via netwerk
  if (url.pathname.startsWith("/api/")) {
    return;
  }

  // Afbeeldingen van Supabase: network-first met cache fallback
  if (url.hostname.includes("supabase.co")) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          return response;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Navigatie (HTML pagina's): network-first
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).catch(() =>
        caches.match("/admin/login").then(
          (cached) =>
            cached ||
            new Response("<h1>Je bent offline</h1><p>Verbinding maken met internet om in te loggen.</p>", {
              headers: { "Content-Type": "text/html" },
            })
        )
      )
    );
    return;
  }

  // Overige assets: cache-first
  event.respondWith(
    caches.match(event.request).then(
      (cached) => cached || fetch(event.request)
    )
  );
});
