const CACHE_NAME = 'nexora-cache-v2';
const STATIC_ASSETS = [
    './',
    './index.html',
    './css/style.css',
    './js/config.js',
    './js/api.js',
    './js/app.js',
    './js/home.js',
    './js/report.js',
    './js/add.js',
    './js/history.js',
    './js/profile.js',
    './manifest.json',
    'https://unpkg.com/@phosphor-icons/web',
    'https://cdn.jsdelivr.net/npm/chart.js',
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(STATIC_ASSETS);
        })
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cache => {
                    if (cache !== CACHE_NAME) {
                        return caches.delete(cache);
                    }
                })
            );
        })
    );
});

self.addEventListener('fetch', event => {
    const url = new URL(event.request.url);

    // Bypass cache for dynamic API requests to ensure fresh data
    if (url.search.includes('action=') || event.request.method === 'POST') {
        event.respondWith(
            fetch(event.request).catch(async () => {
                // If offline and trying to fetch API, return a graceful offline mock response if needed, 
                // or just let it fail so the UI handles it as designed.
                return new Response(
                    JSON.stringify({ error: "You're offline. Your latest data will appear when you're connected again." }),
                    { headers: { 'Content-Type': 'application/json' } }
                );
            })
        );
        return;
    }

    // Cache-First strategy for static assets
    event.respondWith(
        caches.match(event.request).then(cachedResponse => {
            if (cachedResponse) {
                return cachedResponse;
            }
            return fetch(event.request).catch(() => {
                // If fetching a page fails, return the cached index.html
                if (event.request.mode === 'navigate') {
                    return caches.match('./index.html');
                }
            });
        })
    );
});
