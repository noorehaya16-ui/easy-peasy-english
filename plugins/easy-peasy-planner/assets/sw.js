/* Service worker for the planner pages only. Constants (V, PAGES, ASSET, REST) are added above by PHP. */
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('epp-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
function mine(u) { return u.pathname.indexOf(ASSET) === 0 || u.pathname.indexOf(UP) === 0 || u.pathname.indexOf(REST) === 0 || PAGES.some(p => u.pathname === p || u.pathname.indexOf(p) === 0) || u.pathname.indexOf('/wp-json/epp/v1/') >= 0; }
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin || !mine(u)) return;
  if (u.pathname.indexOf('/state') > 0) return; // never cache saved progress
  e.respondWith(fetch(r).then(res => { if (res.status === 200) { const c = res.clone(); caches.open(V).then(ch => ch.put(r, c)); } return res; }).catch(() => caches.match(r).then(m => m || (r.mode === 'navigate' ? caches.match(PAGES[0] || '/') : Response.error()))));
});
