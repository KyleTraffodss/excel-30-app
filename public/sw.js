/* Semua aset build disimpan saat pemasangan agar seluruh materi bisa dibuka offline. */
const DAFTAR = /* __DAFTAR_ASET__ */ [];
const CACHE = 'excel30-v2';
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => Promise.all(DAFTAR.map((u) => c.add(u).catch(() => undefined))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  e.respondWith(fetch(req).then((res) => {
    if (res.ok && res.type === 'basic') {
      const salinan = res.clone();
      void caches.open(CACHE).then((c) => c.put(req, salinan));
    }
    return res;
  }).catch(async () => {
    const ada = await caches.match(req);
    if (ada) return ada;
    if (req.mode === 'navigate') return (await caches.match('./')) ?? Response.error();
    return Response.error();
  }));
});
