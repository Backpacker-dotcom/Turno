/* Turno servis çalışanı: önce ağ, ağ yoksa son indirilen kopya.
   Yalnızca kendi dosyalarımız (uygulama, simgeler); Firebase'e dokunmaz. */
const C = 'turno-shell-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    try {
      const res = await fetch(r);
      if (res && res.ok) { const c = await caches.open(C); c.put(r.mode === 'navigate' ? './' : r, res.clone()); }
      return res;
    } catch (err) {
      const c = await caches.open(C);
      const hit = await c.match(r.mode === 'navigate' ? './' : r);
      if (hit) return hit;
      throw err;
    }
  })());
});
