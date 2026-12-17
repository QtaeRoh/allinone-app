const V = 'aio-app-0.2.0-w1';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'img/logo_h.png', 'icons/icon-192.png', 'icons/apple-180.png', 'icons/favicon-48.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (/google-analytics|googletagmanager|facebook/.test(u.hostname)) return;
  const netFirst = r.mode === 'navigate' || /\/week\/data\//.test(u.pathname);
  if (netFirst) {
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(V).then(x => x.put(r.mode === 'navigate' ? 'index.html' : u.origin + u.pathname, c)); return res; })
      .catch(() => caches.match(r.mode === 'navigate' ? 'index.html' : u.origin + u.pathname)));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; })));
});
