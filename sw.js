/* ============================================================
   VoltHub — service worker
   بيخلي الموقع يشتغل أوفلاين وياخد التحديثات لوحده.
   لما تنزّل نسخة جديدة من الموقع: غيّر VERSION هنا.
   ============================================================ */

const VERSION = '2026-12-09.67';
const CACHE = 'volthub-' + VERSION;
const IMG_CACHE = 'volthub-img-' + VERSION;

const SHELL = [
  './',
  './index.html',
  './all.html',
  './app.js',
  './orientation.js',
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
  './dl.js',
  './dl.css',
  './prompts.js',
  './prompts.css',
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
  './assets/cyber-library/book-1.webp',
  './assets/cyber-library/book-2.webp',
  './assets/cyber-library/book-3.webp',
  './assets/cyber-library/book-4.webp',
  './assets/cyber-library/book-5.webp',
  './assets/cyber-library/book-6.webp',
  './assets/cyber-library/book-7.webp',
  './assets/cyber-library/book-8.webp',
  './games.css',
  './games.js',
  './games/vh-game.css',
  './games/tetris/',
  './games/tetris/jquery.min.js',
  './games/tetris/blockrain.min.js',
  './games/tetris/blockrain.css',
  './games/tetris/vh.css',
  './games/2048/',
  './games/2048/vh.css',
  './games/2048/style/main.css',
  './games/2048/js/application.js',
  './games/2048/js/game_manager.js',
  './games/2048/js/grid.js',
  './games/2048/js/tile.js',
  './games/2048/js/html_actuator.js',
  './games/2048/js/keyboard_input_manager.js',
  './games/2048/js/local_storage_manager.js',
  './games/2048/js/bind_polyfill.js',
  './games/2048/js/classlist_polyfill.js',
  './games/2048/js/animframe_polyfill.js',
  './games/solitaire/',
  './games/solitaire/solitaire.js',
  './games/solitaire/solitaire.css',
  './games/solitaire/vh.css',
  './games/chess/',
  './games/chess/chess.js',
  './games/chess/chessboard.js',
  './games/chess/chessboard.css',
  './games/chess/jquery.js',
  './games/chess/vh.css',
  './games/wordle/',
  './games/wordle/script.js',
  './games/wordle/styles.css',
  './games/wordle/vh.css',
  './games/voltx-racing/',
  './games/voltx-racing/css/style.css',
  './games/voltx-racing/js/game.js',
  './games/voltx-racing/three.module.js',
  './games/snake/',
  './games/snake/snake.js',
  './games/snake/vh.css',
  './games/laser/',
  './games/laser/pixi.min.js',
  './games/laser/pixi-unsafe-eval.js',
  './games/laser/pixi-filters.js',
  './games/laser/bundle.js',
  './games/laser/laserfortress.js',
  './games/laser/vh.css',
  './games/blockworld/',
  './games/blockworld/bw.css',
  './games/blockworld/game.js',
  './games/blockworld/three.module.js',
  './games/royale/',
  './games/royale/br.css',
  './games/royale/game.js',
  './games/royale/three.module.js',
  './projects/lyrics/',
  './projects/lyrics/style.css',
  './projects/lyrics/script.js',
  './games/orient.js',
  './games/quran/',
  './games/quran/vh.css',
  './games/quran/game.js',
  './games/logic/',
  './games/logic/vh.css',
  './games/logic/game.js',
  './games/sudoku/',
  './games/sudoku/vh.css',
  './games/sudoku/game.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    /* كل ملف لوحده: لو واحد مش موجود (زي student.js) الباقي بيكمل */
    await Promise.all(SHELL.map((url) =>
      cache.add(new Request(url, { cache: 'reload' })).catch(() => {})
    ));
    /* أول تثبيت (مفيش نسخة شغالة) نفعّلها على طول.
       تحديث: بنستنى لحد ما الصفحة تقول SKIP_WAITING (زرار «تحديث»
       في الشريط) عشان مايحصلش خلط HTML قديم + JS جديد. */
    if (!self.registration.active) await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((k) => k.indexOf('volthub-') === 0 && k !== CACHE && k !== IMG_CACHE)
      .map((k) => caches.delete(k)));
    await self.clients.claim();
    /* نبلّغ أي صفحة مفتوحة إن النسخة الجديدة بقت شغالة */
    const wins = await self.clients.matchAll({ type: 'window' });
    wins.forEach((c) => { try { c.postMessage({ type: 'VH_SW_ACTIVE', version: VERSION }); } catch (e) {} });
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

  /* أي حاجة من دومين تاني (صور يوتيوب المصغّرة، لوجوهات القنوات):
     بنسيبها للمتصفح خالص. السبب إن fetch جوه الـSW بيخضع لـconnect-src
     بتاع الـCSP، فأي صورة مش مسموحة هناك كانت بترجع فشل والـSW كان
     بيرد عليها بـ504 فاضية → صورة مكسورة. المتصفح بيعملها أحسن:
     كاش HTTP بتاعه + إعادة محاولة لوحده. */
  if (url.origin !== self.location.origin) return;

  /* cleanUrls في Vercel بيحوّل games/x/index.html إلى /games/x (من غير سلاش)،
     والمسارات النسبية (css/ و js/) بتتكسر وتبان الصفحة HTML خام.
     نرجّعه لنفس الصفحة بسلاش في الآخر. */
  if (req.mode === 'navigate') {
    const m = url.pathname.match(/^\/((?:games|projects)\/[^/]+)(?:\/index\.html)?$/);
    if (m) {
      event.respondWith(Response.redirect('/' + m[1] + '/' + url.search + url.hash, 302));
      return;
    }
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
    if (req.mode !== 'navigate') return Response.error();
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
  return Response.error();
}
