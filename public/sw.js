/* Semua aset build disimpan saat pemasangan agar seluruh materi bisa dibuka offline. */
const DAFTAR = /* __DAFTAR_ASET__ */ [];
const CACHE = 'excel30-v3';
const BATAS_JARINGAN = 1500;
const batasWaktu = () => new Promise((_, tolak) => { setTimeout(() => tolak(new Error('jaringan terlalu lambat')), BATAS_JARINGAN); });
const simpan = (req, res) => {
  if (res.ok && res.type === 'basic') {
    const salinan = res.clone();
    void caches.open(CACHE).then((c) => c.put(req, salinan));
  }
  return res;
};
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
  // Aset build ber-hash tidak berubah; cache selalu valid. Jaringan hanya untuk aset yang belum ada di cache.
  if (url.pathname.startsWith('/assets/') || url.pathname === '/.vite/manifest.json') {
    e.respondWith(caches.match(req, { ignoreVary: true }).then((ada) => ada ?? fetch(req).then((res) => simpan(req, res))).catch(() => Response.error()));
    return;
  }
  // Navigasi dan berkas lain: jaringan dulu dengan batas waktu agar WebKit offline tidak menggantung, lalu cache.
  e.respondWith(Promise.race([fetch(req), batasWaktu()]).then((res) => simpan(req, res)).catch(async () => {
    const ada = await caches.match(req, { ignoreVary: true });
    if (ada) return ada;
    if (req.mode === 'navigate') return (await caches.match('./')) ?? Response.error();
    return Response.error();
  }));
});
