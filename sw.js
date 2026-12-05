const scope = new URL(self.registration.scope);
const cachePrefix = `linkz:${scope.pathname}:`;
const cacheName = `${cachePrefix}v2`;
const appFiles = [
    'index.html', 'explore.html', 'network.html', 'profile.html', 'home-swipeup.html',
    'style.css', 'style-home.css', 'style-explore.css', 'style-account.css', 'style-home-swipeup.css',
    'app-data.js', 'home.js', 'explore.js', 'network.js', 'profile.js', 'pwa.js', 'manifest.webmanifest',
    ...['LOGO.svg', 'app_logo.svg', 'app_logo-180.png', 'app_logo-192.png', 'app_logo-512.png']
        .map((file) => `LINKZ/LOGO/${file}`),
    ...['chat', 'cross', 'dislike', 'explore-tab-fill', 'explore', 'filters', 'home-tab-fill', 'home',
        'instagram', 'like-tab-fill', 'like', 'linkedin', 'profile-tab-fill', 'profile', 'refresh', 'save', 'search']
        .map((file) => `LINKZ/ICONES/${file}.svg`),
    ...['COFFEE.jpg', 'COOKING.jpg', 'CROCHET.jpg', 'EVENT.jpg', 'IMAGE_PROFILE.jpg', 'ONLINE.jpg',
        'PROFIL 1.jpg', 'PROFIL 2.jpg', 'PROFIL 3.jpg', 'PROFIL 4.jpg', 'PROFIL 5.jpg', 'PROFIL 6.jpeg',
        'PROFIL 7.jpeg', 'PROFIL 8.jpeg', 'PROFIL 9.jpeg', 'PROFIL 10.jpeg', 'READING.jpg', 'breanna.jpeg']
        .map((file) => `LINKZ/IMAGES/${file}`),
];
const assets = new Map(appFiles.map((file) => {
    const url = new URL(file, scope);
    return [url.pathname, url.href];
}));

self.addEventListener('install', (event) => {
    event.waitUntil(caches.open(cacheName)
        .then((cache) => cache.addAll([...assets.values()]))
        .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
    event.waitUntil(caches.keys()
        .then((keys) => Promise.all(keys.filter((key) => key.startsWith(cachePrefix) && key !== cacheName)
            .map((key) => caches.delete(key))))
        .then(() => self.clients.claim()));
});

async function loadAsset(request, key) {
    try {
        const response = await fetch(request);
        if (response.ok && !response.redirected) {
            try {
                const cache = await caches.open(cacheName);
                await cache.put(key, response.clone());
            } catch {
                // A cache write failure should not interrupt the online request.
            }
        }
        return response;
    } catch (error) {
        const cache = await caches.open(cacheName);
        const cached = await cache.match(key);
        if (cached) return cached;
        throw error;
    }
}

self.addEventListener('fetch', (event) => {
    const request = event.request;
    const url = new URL(request.url);
    if (request.method !== 'GET' || url.origin !== scope.origin) return;

    const key = url.pathname === scope.pathname ? new URL('index.html', scope).href : assets.get(url.pathname);
    if (key) event.respondWith(loadAsset(request, key));
});
