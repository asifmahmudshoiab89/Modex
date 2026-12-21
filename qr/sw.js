/* Fast + fresh: tries the network, but on a slow connection (>1.4 s) shows the last saved copy so the page opens instantly. Data calls (Supabase) are never cached. */
const C = 'qrhub-v5';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  const net = fetch(r, { cache: 'no-cache' }).then(res => { if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); } return res; });
  const cached = () => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('./'));
  e.respondWith(Promise.race([net, new Promise(res => setTimeout(() => cached().then(m => m && res(m)), 1400))]).catch(() => cached().then(m => m || net)));
});
