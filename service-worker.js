const CACHE_NAME = 'redsant-group-app-v1.3.12-rev1';
const APP_FILES = [
  './',
  './index.html',
  './site.webmanifest',
  './offline.html',
  './assets/redsant-group-app-icon-512.svg',
  './assets/redsant-group-blanc.png',
  './assets/redsant-group-intro.mp3',
  './assets/redsant-group-noir.png',
  './assets/redsant-productions-mark.webp',
  './assets/redsant-games-logo.webp',
  './assets/dealeuring-game-studio.jpg',
  './assets/shark-studio-logo.svg',
  './assets/asphalt-fury-cover.svg',
  './assets/asphalt-fury-gameplay.svg',
  './assets/asphalt-fury-3d-cover.svg',
  './assets/asphalt-fury-3d-gameplay.svg',
  './assets/asphalt-fury-iii-cover.svg',
  './assets/asphalt-fury-iii-gameplay.svg',
  './assets/ironballs-world-at-war-cover.jpg',
  './assets/ironballs-world-at-war-gameplay.jpg',
  './assets/ma-vie-cover.jpg',
  './assets/ma-vie-gameplay.jpg',
  './assets/ragdoll-forge-cover.jpg',
  './assets/ragdoll-forge-gameplay.jpg',
  './assets/ravage-cover.jpg',
  './assets/ravage-gameplay.jpg',
  './assets/terra-medievale-cover.jpg',
  './assets/terra-medievale-gameplay.jpg',
  './assets/voxelia-cover.jpg',
  './assets/voxelia-gameplay.jpg',
  './assets/warfront-cover.jpg',
  './assets/warfront-gameplay.jpg',
  './assets/hexagone-rp-logo.png',
  './assets/steam-engine-cover.jpg',
  './assets/steam-engine-gameplay.jpg',
  './assets/coil-clash-cover.jpg',
  './assets/coil-clash-gameplay.jpg',
  './assets/shark-snake-cover.jpg',
  './assets/shark-snake-gameplay.jpg',
  './assets/pulse-maze-cover.jpg',
  './assets/pulse-maze-gameplay.jpg',
  './assets/mondes-sheam-cover.jpg',
  './assets/mondes-sheam-gameplay.jpg',
  './assets/sharkgpt-cover.jpg',
  './assets/sharkgpt-interface.jpg',
  './assets/abyss-cover.jpg',
  './assets/abyss-gameplay.jpg',
  './assets/nebula-shift-cover.jpg',
  './assets/nebula-shift-gameplay.jpg',
  './assets/sheam-logo.png',
  './assets/sharkgpt-logo.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key.startsWith('redsant-group-app-') && key !== CACHE_NAME)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(async (response) => {
          if (response.ok) {
            const cache = await caches.open(CACHE_NAME);
            await cache.put(new URL('./index.html', self.location).href, response.clone());
          }
          return response;
        })
        .catch(async () => (await caches.match(request)) || (await caches.match(new URL('./index.html', self.location).href)) || (await caches.match(new URL('./offline.html', self.location).href)))
    );
    return;
  }

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request);
      const fresh = fetch(request).then((response) => {
        if (response.ok) cache.put(request, response.clone());
        return response;
      });
      return cached || fresh;
    })
  );
});

