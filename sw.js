const CACHE = 'klara-v1';
const ASSETS = ['./','./index.html','./manifest.json','./css/tokens.css','./css/base.css','./css/components.css',
  './js/app.js','./js/store.js','./js/ui.js','./js/utils.js','./icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
// Cache-urile sunt comune întregului domeniu github.io: ștergem doar pe ale Klarei.
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('klara-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, url = new URL(r.url);
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (r.method !== 'GET' || (url.origin !== location.origin && !font)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(r);
    if (hit) return hit;
    try {
      const res = await fetch(r);
      if (res.ok) await c.put(r, res.clone());
      return res;
    } catch {
      return (r.mode === 'navigate' && await c.match('./index.html')) || Response.error();
    }
  })());
});
