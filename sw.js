/* Offline cache for Word Explorers.
   IMPORTANT: change CACHE to a new name (match CONFIG.VERSION in index.html) every time you
   upload a new index.html, otherwise devices keep showing the old version.
   Freeze it once the study starts so every learner gets the same version. */
const CACHE = "slr-prototype-0.10";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", e => {
  /* index.html and "./" are required. The other files are optional: if one is missing (for example the icons),
     the app still installs and works offline. */
  const REQUIRED = ["./", "./index.html"];
  e.waitUntil(caches.open(CACHE).then(c =>
    c.addAll(REQUIRED).then(() => Promise.all(FILES.filter(f => REQUIRED.indexOf(f) < 0).map(f => c.add(f).catch(() => {}))))
  ).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
