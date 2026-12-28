// Eduneers Service Worker - PWA Support
const CACHE_NAME = 'eduneers-v2.2.0';
const STATIC_CACHE = 'eduneers-static-v2.2.0';
const DYNAMIC_CACHE = 'eduneers-dynamic-v2.2.0';

// Files to cache immediately — local files only. CDN URLs are deliberately
// NOT in this list: cache.addAll() fails the whole install if any one
// asset fails, and a single CDN outage must not break the PWA install.
// Relative to the service-worker scope, so the app also works when
// served from a subpath (e.g. GitHub Pages /<repo>/), not only at /.
const STATIC_ASSETS = [
  './',
  './index.html',
  './grades.html',
  './batch-attendance.html',
  './feedback.html',
  './TasksForAll.html',
  './Quizes.html',
  './BonusForAll.html',
  './GradesSpecific.html',
  './Certificates.html',
  './Comparison.html',
  './manifest.json',
  './config.js',
  './shared.js',
  './batch-attendance.js',
  './index.js',
  './grades.js',
  './sidebar.js',
  './theme.css',
  './motion.js',
  './index.css',
  './grades.css'
];

// Install event - cache static assets, resilient to a single failure
self.addEventListener('install', (event) => {
  console.log('[SW] Installing service worker...');
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => {
        console.log('[SW] Caching static assets');
        return Promise.allSettled(
          STATIC_ASSETS.map((url) =>
            cache.add(url).catch((err) => {
              console.log('[SW] Failed to cache', url, err);
            })
          )
        );
      })
      .then(() => self.skipWaiting())
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating service worker...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== STATIC_CACHE && name !== DYNAMIC_CACHE)
          .map((name) => caches.delete(name))
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  // Skip non-GET requests
  if (event.request.method !== 'GET') return;

  // Skip chrome-extension and other non-http requests
  if (!event.request.url.startsWith('http')) return;

  // API requests: network-only, NEVER cache. Attendance/grades data
  // must always be live — a cached script.google.com response could
  // show stale attendance.
  if (event.request.url.includes('script.google.com')) {
    event.respondWith(fetch(event.request));
    return;
  }

  // Handle local static assets with a Network-First strategy (protect against stale PWA cache)
  const url = new URL(event.request.url);
  const isLocalAsset = url.origin === self.location.origin &&
                       (url.pathname.endsWith('.css') ||
                        url.pathname.endsWith('.js') ||
                        url.pathname.endsWith('.html') ||
                        url.pathname.endsWith('/'));

  if (isLocalAsset) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const responseClone = response.clone();
            caches.open(DYNAMIC_CACHE).then((cache) => {
              cache.put(event.request, responseClone);
            });
          }
          return response;
        })
        .catch(() => caches.match(event.request, { ignoreSearch: true }).then(r => r || caches.match(new URL('./index.html', self.registration.scope).href)))
    );
    return;
  }

  // For static assets: cache first, then network
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true })
      .then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }

        return fetch(event.request)
          .then((response) => {
            // Don't cache if not successful
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // Clone and cache
            const responseClone = response.clone();
            caches.open(DYNAMIC_CACHE).then((cache) => {
              cache.put(event.request, responseClone);
            });

            return response;
          })
          .catch(() => {
            // Return offline page for navigation requests
            if (event.request.mode === 'navigate') {
              return caches.match(new URL('./index.html', self.registration.scope).href);
            }
            return new Response('Offline', { status: 503 });
          });
      })
  );
});

// Message event - handle messages from client
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }

  if (event.data && event.data.type === 'CLEAN_CACHE') {
    caches.open(DYNAMIC_CACHE).then((cache) => {
      cache.keys().then((keys) => {
        keys.forEach((key) => {
          if (key.url.includes('script.google.com')) {
            cache.delete(key);
          }
        });
      });
    });
  }
});

// Background sync: the offline attendance queue lives in the page's
// localStorage, which a service worker cannot read, so real replay
// happens in index.js when the page is open and back online. Here we
// only wake open clients so they can flush their queue.
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-attendance') {
    event.waitUntil(
      self.clients.matchAll({ type: 'window' }).then((clients) => {
        clients.forEach((client) => client.postMessage({ type: 'FLUSH_OFFLINE_QUEUE' }));
      })
    );
  }
});
