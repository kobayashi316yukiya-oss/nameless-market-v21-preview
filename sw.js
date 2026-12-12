const CACHE='nameless-market-v21-trial-34',ASSETS=[
  './audio/auction-awards.wav',
  './art/item-18.png','./art/item-19.png','./art/item-20.png',
  './art/item-21.png','./art/item-22.png','./art/item-23.png',
  './art/titles/hell-complete.webp',
  './audio/hell-battle.mp3',
  './art/rewards/easy-art.webp','./art/rewards/easy-mat.webp',
  './art/rewards/normal-art.webp','./art/rewards/normal-mat.webp',
  './art/rewards/hard-art.webp','./art/rewards/hard-mat.webp',
  './art/rewards/expert-art.webp','./art/rewards/expert-mat.webp',
  './art/hell/easy-stand.webp','./art/hell/easy-battle.webp','./art/hell/normal-stand.webp','./art/hell/normal-battle.webp','./art/hell/hard-stand.webp','./art/hell/hard-battle.webp','./art/hell/expert-stand.webp','./art/hell/expert-battle.webp','./','./index.html','./bgm.js','./art/titles/auction.webp','./art/titles/complete.webp','./art/titles/market.webp','./art/titles/mishap.webp','./manifest.webmanifest','./icon-192.png','./icon-512.png','./art/easy.png','./art/goal-0.png','./art/goal-1.png','./art/goal-2.png','./art/goal-3.png','./art/goal-4.png','./art/goal-5.png','./art/item-0.png','./art/item-1.png','./art/item-10.png','./art/item-11.png','./art/item-12.png','./art/item-13.png','./art/item-14.png','./art/item-15.png','./art/item-16.png','./art/item-17.png','./art/item-2.png','./art/item-3.png','./art/item-4.png','./art/item-5.png','./art/item-6.png','./art/item-7.png','./art/item-8.png','./art/item-9.png','./art/normal.png','./art/hard.png','./art/easy-stand.png','./art/normal-stand.png','./art/hard-stand.png','./art/expert-stand.png','./art/hard-battle.png','./art/expressions/easy-happy.png','./art/expressions/easy-focused.png','./art/expressions/easy-sad.png','./art/expressions/normal-happy.png','./art/expressions/normal-focused.png','./art/expressions/normal-sad.png','./art/expressions/hard-happy.png','./art/expressions/hard-focused.png','./art/expressions/hard-sad.png','./art/expressions/expert-happy.png','./art/expressions/expert-focused.png','./art/expressions/expert-sad.png','./art/easy-battle.png','./art/normal-battle.png'];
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
// Revalidate the document and its assets against the published copy. Keep the
// last successful response for offline use and temporary server failures.
async function latestOrCached(request, cacheKey, isDocument) {
  const cache = await caches.open(CACHE);
  let response;
  try {
    response = await fetch(request, {cache:'no-cache'});
  } catch {
    return (await cache.match(cacheKey)) || Response.error();
  }
  const html = response.headers.get('content-type')?.includes('text/html');
  if (!response.ok || (isDocument ? !html : html)) {
    return (await cache.match(cacheKey)) || response;
  }
  try {
    await cache.put(cacheKey, response.clone());
  } catch {
    // Storage may be full. The online response can still be used.
  }
  return response;
}
const assetURLs = new Set(ASSETS.map(path => new URL(path, self.registration.scope).href));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.search = '';
  const isDocument = request.mode === 'navigate' &&
    (url.href === self.registration.scope || url.href === new URL('index.html', self.registration.scope).href);
  if (isDocument) event.respondWith(latestOrCached(request, './index.html', true));
  else if (assetURLs.has(request.url)) event.respondWith(latestOrCached(request, request, false));
});
