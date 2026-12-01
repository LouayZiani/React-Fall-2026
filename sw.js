/* Service worker template. vite.config.js fills in the cache version and the precache list at build time. */
const VERSION = 'nfl-roster-v3';
const SHELL_CACHE = VERSION + '-shell';
const STATIC_CACHE = VERSION + '-static';
const API_CACHE = VERSION + '-public-api';
const IMAGE_CACHE = VERSION + '-team-logos';
const PRECACHE_URLS = ["./","./index.html","./offline.html","./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png","./nfl.jpg","./chiefs-bg.jpg","./assets/index-BbWVHk0v.css","./assets/index-matybAVN.js","./assets/About-Be-T5gsh.js","./assets/Login-DQPJZoFZ.js","./assets/Dashboard-CAuX5wRF.js","./assets/PlayerDetail-7nzgjpNd.js","./assets/Teams-CYkOO1Le.js","./assets/TeamDetail-DIx9lpyC.js","./assets/Compare-BBff_qVV.js","./assets/RandomPlayer-B46Q_alm.js","./assets/Signup-Dt2nKBeE.js","./assets/Profile-hLA7h4A9.js","./assets/Offline-B-_Sel3a.js","./assets/ChooseTeam-CUhwQz-o.js","./assets/Predictions-ueAIUcEd.js","./assets/ScoutingList-CfnC0jnV.js","./assets/StatCard-CXdx92Y9.js","./assets/ScoutingForm-BHwRVJPd.js","./assets/ScoutingDetail-DI4EKh7q.js","./assets/ConfirmButton-DDvXFgJh.js","./assets/Friends-DuOKKzco.js","./assets/usePredictions-DJAYsTvZ.js","./assets/Watchlist-DAKqoJcx.js","./assets/useWatchlist-C7WibEnG.js","./assets/useReports-DfO4RiEJ.js"];
const MAX_API_ENTRIES = 60;
const MAX_IMAGES = 150;
const BASE_PATH = new URL(self.registration.scope).pathname;

const ESPN_API_HOST = 'site.api.espn.com';
const ESPN_IMAGE_HOST = 'a.espncdn.com';

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    await cache.addAll(PRECACHE_URLS.map((path) => new URL(path, self.registration.scope).href));
    // Keep the new worker waiting until the user explicitly accepts the update.
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keep = new Set([SHELL_CACHE, STATIC_CACHE, API_CACHE, IMAGE_CACHE]);
    const names = await caches.keys();
    await Promise.all(names.filter((name) =>
      (name.startsWith('nfl-roster-') || name.startsWith('redux-roster-')) && !keep.has(name)
    ).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length > maxEntries) {
    await Promise.all(keys.slice(0, keys.length - maxEntries).map((key) => cache.delete(key)));
  }
}

// Firebase / Google auth and Firestore traffic is never touched by the worker.
function isFirebaseOrPrivateRequest(url) {
  return /firebase|googleapis\.com|gstatic\.com\/firebasejs|securetoken|identitytoolkit|\/auth(?:\/|$)/i.test(url.href);
}

// Strategy 1, cache-first: built files, icons, fonts. Fast, and works offline.
async function cacheFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request) || await (await caches.open(SHELL_CACHE)).match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    await cache.put(request, response.clone());
    await trimCache(STATIC_CACHE, 100);
  }
  return response;
}

// Strategy 2, network-first: public JSON (our roster file and ESPN). Fresh when online, last copy when offline.
async function networkFirstApi(request) {
  const cache = await caches.open(API_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) {
      await cache.put(request, response.clone());
      await trimCache(API_CACHE, MAX_API_ENTRIES);
    }
    return response;
  } catch (error) {
    const cached = await cache.match(request) || await (await caches.open(SHELL_CACHE)).match(request);
    if (cached) return cached;
    return new Response(JSON.stringify({ error: 'Offline and no cached public data is available.' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json', 'X-Offline-Cache': 'miss' },
    });
  }
}

// Strategy 3, cache-first with background refresh: team logos from ESPN's image CDN (opaque responses are fine for <img>).
async function logoCache(request) {
  const cache = await caches.open(IMAGE_CACHE);
  const cached = await cache.match(request);
  const refresh = fetch(request).then(async (response) => {
    if (response.ok || response.type === 'opaque') {
      await cache.put(request, response.clone());
      await trimCache(IMAGE_CACHE, MAX_IMAGES);
    }
    return response;
  });
  if (cached) {
    refresh.catch(() => {});
    return cached;
  }
  return refresh;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (url.hostname === ESPN_API_HOST) {
    event.respondWith(networkFirstApi(request));
    return;
  }
  if (url.hostname === ESPN_IMAGE_HOST) {
    event.respondWith(logoCache(request));
    return;
  }

  if (url.origin !== self.location.origin) return;
  if (isFirebaseOrPrivateRequest(url)) return;

  // Public list data: network-first, with cached response as the offline fallback.
  if (url.pathname.startsWith(BASE_PATH + 'api/public/')) {
    event.respondWith(networkFirstApi(request));
    return;
  }

  // Navigations: prefer the network; use the cached offline document if unavailable.
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        return await fetch(request);
      } catch {
        const cache = await caches.open(SHELL_CACHE);
        const offlineDocument = await cache.match(new URL('./offline.html', self.registration.scope).href);
        const appShell = await cache.match(new URL('./index.html', self.registration.scope).href);
        // Internal React routes can still load from the pre-cached app shell.
        // The dedicated offline route, or a missing shell, uses the standalone offline document.
        if (url.pathname === BASE_PATH + 'offline' || url.pathname === BASE_PATH + 'offline/') {
          return offlineDocument || appShell;
        }
        return appShell || offlineDocument;
      }
    })());
    return;
  }

  // Images, icons, fonts, and built files: cache-first.
  if (/\.(?:js|css|png|jpe?g|webp|gif|svg|woff2?|ttf|otf)$/i.test(url.pathname)) {
    event.respondWith(cacheFirst(request));
  }
});
