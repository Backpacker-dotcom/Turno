/* Turno servis çalışanı: önce ağ, ağ yoksa son indirilen kopya.
   Yalnızca kendi dosyalarımız (uygulama, simgeler); Firebase'e dokunmaz.
   Sayfa her açılışta sunucuya sorulur (no-cache), böylece yayınlanan sürüm hemen gelir. */
const C = 'turno-shell-v2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== C) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.search || /version\.json$/.test(u.pathname)) return;
  const nav = r.mode === 'navigate';
  e.respondWith((async () => {
    try {
      const res = await fetch(nav ? new Request(u.origin + u.pathname, { cache: 'no-cache' }) : r);
      if (res && res.ok) { const c = await caches.open(C); c.put(nav ? './' : r, res.clone()); }
      return res;
    } catch (err) {
      const c = await caches.open(C);
      const hit = await c.match(nav ? './' : r);
      if (hit) return hit;
      throw err;
    }
  })());
});
