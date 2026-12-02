// يخزّن الموقع ليعمل بدون إنترنت. الشبكة أولاً حتى تصل التعديلات فوراً.
// غيّر رقم النسخة (v5 ← v6) كلما عدّلت الملفات حتى يُحدَّث الكاش عند المستخدمين.
const C = 'nawawi-v5';
const F = ['./', 'index.html', 'maps.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(C)
    .then(c => Promise.all(F.map(u => c.add(u).catch(() => {}))))  // ملف ناقص لا يُفشل التثبيت كله
    .then(() => self.skipWaiting())
));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(r => {
        if ((r.ok && r.status === 200) || r.type === 'opaque') {
          const x = r.clone();
          caches.open(C).then(c => c.put(e.request, x)).catch(() => {});
        }
        return r;
      })
      .catch(() =>
        caches.match(e.request, { ignoreSearch: true })
          .then(m => m || (e.request.mode === 'navigate' ? caches.match('index.html') : undefined))
      )
  );
});
