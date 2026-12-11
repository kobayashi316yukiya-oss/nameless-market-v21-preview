const CACHE='nameless-market-v21-trial-20',ASSETS=['./art/hell/easy-stand.webp','./art/hell/easy-battle.webp','./art/hell/normal-stand.webp','./art/hell/normal-battle.webp','./art/hell/hard-stand.webp','./art/hell/hard-battle.webp','./art/hell/expert-stand.webp','./art/hell/expert-battle.webp','./','./index.html','./bgm.js','./art/titles/auction.webp','./art/titles/complete.webp','./art/titles/market.webp','./art/titles/mishap.webp','./manifest.webmanifest','./icon-192.png','./icon-512.png','./art/easy.png','./art/goal-0.png','./art/goal-1.png','./art/goal-2.png','./art/goal-3.png','./art/goal-4.png','./art/goal-5.png','./art/item-0.png','./art/item-1.png','./art/item-10.png','./art/item-11.png','./art/item-12.png','./art/item-13.png','./art/item-14.png','./art/item-15.png','./art/item-16.png','./art/item-17.png','./art/item-2.png','./art/item-3.png','./art/item-4.png','./art/item-5.png','./art/item-6.png','./art/item-7.png','./art/item-8.png','./art/item-9.png','./art/normal.png','./art/hard.png','./art/easy-stand.png','./art/normal-stand.png','./art/hard-stand.png','./art/expert-stand.png','./art/hard-battle.png','./art/expressions/easy-happy.png','./art/expressions/easy-focused.png','./art/expressions/easy-sad.png','./art/expressions/normal-happy.png','./art/expressions/normal-focused.png','./art/expressions/normal-sad.png','./art/expressions/hard-happy.png','./art/expressions/hard-focused.png','./art/expressions/hard-sad.png','./art/expressions/expert-happy.png','./art/expressions/expert-focused.png','./art/expressions/expert-sad.png','./art/easy-battle.png','./art/normal-battle.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE)
    .then(cache => cache.addAll(ASSETS.map(path => new Request(path, {cache:'reload'}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(key => key.startsWith('nameless-market-v21-') && key !== CACHE).map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});
async function openGame(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request, {cache:'no-cache'});
    if (response.ok && response.headers.get('content-type')?.includes('text/html')) {
      await cache.put('./index.html', response.clone());
    }
    return response;
  } catch {
    return (await cache.match('./index.html')) || Response.error();
  }
}
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const path = new URL(request.url).pathname;
  const root = new URL(self.registration.scope).pathname;
  if (request.mode === 'navigate' && (path === root || path === root + 'index.html')) {
    event.respondWith(openGame(request));
    return;
  }
  event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(request)) || fetch(request)));
});