const CACHE_NAME = "railquota-v3";

const ASSETS_TO_CACHE = [
    "./",
    "./index.html",
    "./manifest.webmanifest",
    "./train-banner.png",
    "./railquota-logo.jpeg",
    "./icons/icon-192.png",
    "./icons/icon-512.png"
];

// Install service worker
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(ASSETS_TO_CACHE))
            .then(() => self.skipWaiting())
    );
});

// Activate service worker
self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            );
        }).then(() => self.clients.claim())
    );
});

// Handle requests
self.addEventListener("fetch", event => {
    const request = event.request;

    if (request.method !== "GET") return;

    const url = new URL(request.url);

    // Don't cache external requests or API calls
    if (url.origin !== self.location.origin) return;

    // Load website pages from network first
    if (request.mode === "navigate") {
        event.respondWith(
            fetch(request)
                .then(response => {
                    const copy = response.clone();
                    caches.open(CACHE_NAME)
                        .then(cache => cache.put("./index.html", copy));
                    return response;
                })
                .catch(() => caches.match("./index.html"))
        );
        return;
    }

    // Load other local assets from cache first
    event.respondWith(
        caches.match(request).then(cached => {
            return cached || fetch(request);
        })
    );
});
