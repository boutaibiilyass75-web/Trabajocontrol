const CACHE_NAME = "trabajocontrol-v1";
const APP_URL = "/Trabajocontrol/";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.add(APP_URL);
    })
  );
  self.skipWaiting();
});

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

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(APP_URL, copy);
          });
          return response;
        })
        .catch(async () => {
          return (
            (await caches.match(APP_URL)) ||
            new Response("No hay conexión a Internet.", {
              headers: { "Content-Type": "text/plain" }
            })
          );
        })
    );
  }
});
