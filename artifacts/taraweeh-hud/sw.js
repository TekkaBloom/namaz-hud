const scope = self.registration.scope;
const prefix = `noor-shell:${scope}:`;
const cacheName = prefix + version;
const urls = files.map((file) => new URL(file, scope).href);
self.addEventListener('install', (event) =>
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) =>
        cache.addAll(urls.map((url) => new Request(url, { cache: 'reload' }))),
      ),
  ),
);
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== cacheName)
          await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  const path = request.url.slice(scope.length).split('?')[0];
  if (
    request.mode === 'navigate' &&
    /^(?:index\.html|bookmarks\/?|rooms(?:\/[^/]+)?\/?)?$/.test(path)
  ) {
    event.respondWith(
      fetch(request).catch(
        async () =>
          (await caches.match(urls[0], { cacheName })) || Response.error(),
      ),
    );
  } else if (urls.includes(request.url)) {
    event.respondWith(
      caches.match(request, { cacheName }).then((hit) => hit || fetch(request)),
    );
  }
});
