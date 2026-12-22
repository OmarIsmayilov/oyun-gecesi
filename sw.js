const CACHE = 'oyun-gecesi-v10';
const FILES = ['./', './index.html', './styles.css', './app.js', './shared.js', './groups.js', './words.js', './alias-words.js', './murder.js', './impostor.js', './mafia.js', './werewolf.js', './spy.js', './artist.js', './teams.js', './forehead.js', './bomb.js', './bunker-config.js', './bunker-specials.js', './bunker-logic.js', './bunker-net.js', './bunker.js', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

// Network first, fall back to cache (so updates arrive, but it works offline)
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  // Bunker talks to Firebase live: only this site's own files belong in the cache
  if (new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
