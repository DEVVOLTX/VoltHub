/* ============================================================
   VoltHub — service worker
   بيخلي الموقع يشتغل أوفلاين وياخد التحديثات لوحده.
   لما تنزّل نسخة جديدة من الموقع: غيّر VERSION هنا.
   ============================================================ */

const VERSION = '2026-12-08.22';
const CACHE = 'volthub-' + VERSION;
const IMG_CACHE = 'volthub-img-' + VERSION;

const SHELL = [
  './',
  './index.html',
  './all.html',
  './app.js',
  './neo.css',
  './neo-standalone.css',
  './supabase-config.js',
  './supabase-auth.js',
  './fonts/fonts.css',
  './fonts/f0.woff2',
  './fonts/f1.woff2',
  './fonts/f2.woff2',
  './fonts/f3.woff2',
  './fonts/f4.woff2',
  './fonts/f5.woff2',
  './data.js',
  './exams.js',
  './tools.js',
  './student.js',
  './manifest.webmanifest',
  './og-image.png',
  './assets/ei-poster.webp',
  './assets/switch-poster.webp',
  './assets/login-poster.webp',
  './assets/networking-basics.webp',
  './assets/nmap-poster.webp',
  './assets/net-infra-poster.webp',
  './assets/chess-poster.webp',
  './assets/chess-rules-poster.webp',
  './assets/cyber-attacks-poster.webp',
  './assets/dev-tools-poster.webp',
  './assets/linux-cmds-poster.webp',
  './assets/janazah-poster.webp',
  './assets/sql-order-poster.webp',
  './assets/diagrams-code-poster.webp',
  './assets/sector-skills-poster.webp',
  './assets/salah-map-poster.webp',
  './assets/khusuf-poster.webp',
  './assets/gpu-tier-poster.webp',
  './assets/excel-shortcuts-poster.webp',
  './assets/run-commands-poster.webp',
  './assets/honeypot-poster.webp',
  './assets/cyber-sources-poster.webp',
  './assets/gym-day1-poster.webp',
  './assets/gym-day2-poster.webp',
  './assets/gym-day3-poster.webp',
  './assets/lab-values-poster.webp',
  './assets/security/card-01.png',
  './assets/security/card-02.png',
  './assets/security/card-03.png',
  './assets/security/card-04.png',
  './assets/security/card-05.png',
  './assets/security/card-06.png',
  './assets/security/card-07.png',
  './assets/security/card-08.png',
  './assets/security/card-09.png',
  './assets/security/card-10.png',
  './projects/lyrics/index.html',
  './projects/lyrics/style.css',
  './projects/lyrics/script.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    /* كل ملف لوحده: لو واحد مش موجود (زي student.js) الباقي بيكمل */
    await Promise.all(SHELL.map((url) =>
      cache.add(new Request(url, { cache: 'reload' })).catch(() => {})
    ));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((k) => k.indexOf('volthub-') === 0 && k !== CACHE && k !== IMG_CACHE)
      .map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  if (url.origin !== self.location.origin) {
    /* صور القنوات من يوتيوب: كاش للصور بس، والباقي سيب المتصفح */
    if (req.destination === 'image') event.respondWith(staleWhileRevalidate(req, IMG_CACHE));
    return;
  }

  if (req.mode === 'navigate') {
    event.respondWith(networkFirst(req));
    return;
  }

  /* الـAPI (حالة الطلب وبيانات الأدمن): مبتتخزنش أبدًا */
  if (url.pathname.indexOf('/api/') === 0) return;

  /* ملف أخبار الأمن السيبراني: بيتقرا من الشبكة على طول عشان التحديث يبان
     من غير نسخة جديدة من الموقع — والكاش الاحتياطي بيديره app.js لوحده */
  if (url.pathname.indexOf('/assets/cyber-news.json') !== -1) return;

  /* ملف أدوات الأمن الجديدة: نفس القاعدة — من الشبكة على طول عشان
     إضافة أداة جديدة تبان من غير نسخة جديدة من الموقع */
  if (url.pathname.indexOf('/assets/cyber-tools.json') !== -1) return;

  /* ملفات PDF والملفات المرفوعة: مبتتخزنش في كاش التطبيق (حجمها كبير ومحتاجينها دايمًا آخر نسخة) */
  if (url.pathname.indexOf('/files/') !== -1 || /\.pdf$/i.test(url.pathname)) return;

  /* الكود والستايل والخطوط: من الشبكة الأول (وبتتحقق سريع بـ304 لو مش متغيّرة)،
     والكاش احتياطي بس. كده مستحيل يحصل خلط: HTML جديد + app.js قديم من الكاش. */
  if (req.destination === 'script' || req.destination === 'style' || req.destination === 'font' ||
      /\.(?:js|mjs|css|woff2?)$/i.test(url.pathname)) {
    event.respondWith(networkFirst(req));
    return;
  }

  event.respondWith(staleWhileRevalidate(req, CACHE));
});

async function networkFirst(req) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(req);
    if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
    return res;
  } catch (err) {
    const hit = (await cache.match(req)) ||
      (req.mode === 'navigate' ? ((await cache.match('./index.html')) || (await cache.match('./'))) : null);
    if (hit) return hit;
    if (req.mode !== 'navigate') return new Response('', { status: 504, statusText: 'offline' });
    return new Response(
      '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>مفيش نت</title>' +
      '<body style="font-family:system-ui,Tahoma,sans-serif;background:#0b1226;color:#eef2ff;padding:32px">' +
      '<h1 style="font-size:1.3rem">مفيش اتصال بالنت</h1>' +
      '<p style="opacity:.75">افتح الموقع مرة واحدة وانت متصل عشان يشتغل بعد كده أوفلاين.</p>' +
      '</body></html>',
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }
}

async function staleWhileRevalidate(req, cacheName) {
  const cache = await caches.open(cacheName);
  /* ignoreSearch للصور بس (نفس الصورة بباراميترات مختلفة) */
  const hit = await cache.match(req, cacheName === IMG_CACHE ? { ignoreSearch: true } : undefined);
  const network = fetch(req).then((res) => {
    if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()).catch(() => {});
    return res;
  }).catch(() => null);
  if (hit) return hit;
  const res = await network;
  if (res) return res;
  return new Response('', { status: 504, statusText: 'offline' });
}
