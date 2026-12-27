// Each release installs as a unit. Retain the previous game while its tabs are open.
const prefix = 'noisy-bay:' + self.registration.scope + ':';
const version = prefix + 'b198d0362dd9460851d0';
const files = ["index.144x144.png", "index.180x180.png", "index.192x192.png", "index.512x512.png", "index.apple-touch-icon.png", "index.audio.position.worklet.js", "index.audio.worklet.js", "index.html", "index.icon.png", "index.js", "index.manifest.json", "index.pck", "index.wasm", "licenses.txt"];
const base = new URL(self.registration.scope);
const paths = new Set(files.map(file => new URL(file, base).href));

self.addEventListener('install', event => {
    event.waitUntil(caches.open(version).then(cache =>
        cache.addAll(files.map(file => new Request(new URL(file, base), {cache: 'no-cache'})))
    ));
});

self.addEventListener('activate', event => {
    event.waitUntil(caches.keys().then(keys => Promise.all(
        keys.filter(key => key.startsWith(prefix) && key !== version).map(key => caches.delete(key))
    )));
});

self.addEventListener('fetch', event => {
    const request = event.request;
    if (request.method !== 'GET' || request.headers.has('Range')) return;
    const url = new URL(request.url);
    if (url.origin !== base.origin) return;
    if (request.mode === 'navigate' && url.pathname === base.pathname) url.pathname += 'index.html';
    url.search = '';
    if (!paths.has(url.href)) return;
    event.respondWith(caches.open(version).then(async cache =>
        (await cache.match(url.href)) || fetch(request)
    ));
});
