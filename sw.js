/* ============================================================
   VoltHub — service worker
   بيخلي الموقع يشتغل أوفلاين وياخد التحديثات لوحده.
   لما تنزّل نسخة جديدة من الموقع: غيّر VERSION هنا.
   ============================================================ */

const VERSION = '2027-01-02.5';
const CACHE = 'volthub-' + VERSION;
const IMG_CACHE = 'volthub-img-' + VERSION;

const SHELL = [
  './',
  './index.html',
  './pages/all.html',
  './pages/anatomy.html',
  './js/anatomy.js',
  './css/anatomy.css',
  './pages/text-animations.html',
  './js/text-animations.js',
  './css/text-animations.css',
  './js/field-icons.js',
  './js/app.js',
  './js/step-lab.js',
  './js/game-save.js',
  './data/ref.js',
  './data/langpack-2026-12-23-causative.js',
  './js/voltguide.js',
  './js/field-collapse.js',
  './css/field-collapse.css',
  './js/shelf.js',
  './js/proofs.js',
  './js/search-norm.js',
  './js/egypt.js',
  './data/egypt.js',
  './css/egypt.css',
  './css/physics-cards.css',
  './data/physics-cards.js',
  './js/physics-cards.js',
  './data/fields-pack-2026-12-22.js',
  './js/heartfx.js',
  './css/heartfx.css',
  './js/tools-loaders.js',
  './js/ui-prompts-loaders.js',
  './js/holo.js',
  './js/icons-holo.js',
  './css/holo.css',
  './data/fields-pack-2026-12-22-holo.js',
  './data/fields-pack-2026-12-22-backend.js',
  './data/fields-pack-2026-12-22-sysdesign.js',
  './libs/fuse.min.js',
  './js/icons.js',
  './js/group-icons.js',
  './js/orientation.js',
  './js/landscape.js',
  './css/neo.css',
  './css/shelf.css',
  './css/style.css',
  './css/neo-standalone.css',
  './js/supabase-config.js',
  './js/supabase-auth.js',
  './js/identity.js',
  './js/cyber-checklist.js',
  './css/identity.css',
  './assets/characters/volt-card.webp',
  './assets/characters/vera-card.webp',
  './fonts/fonts.css',
  './fonts/f0.woff2',
  './fonts/f1.woff2',
  './fonts/f2.woff2',
  './fonts/f3.woff2',
  './fonts/f4.woff2',
  './fonts/f5.woff2',
  './data/data.js',
  './data/lang-logos.js',
  './data/fields-pack-2026-12-16.js',
  './data/fields-pack-2026-12-21.js',
  './data/fields-pack-2026-12-21-batch2.js',
  './data/channels.js',
  './data/skills.js',
  './data/fields-pack-2026-12-24-fundamentals.js',
  './data/fields-pack-2026-12-24-deepen1.js',
  './data/fields-pack-2026-12-25-xr.js',
  './data/fields-pack-2026-12-25-gaps.js',
  './data/fields-pack-2026-12-25-nature.js',
  './data/fields-pack-2027-01-01-dialects.js',
  './data/exams.js',
  './data/pack-2027-01-02-markup.js',
  './data/proofs.js',
  './data/field-prompts.js',
  './data/langpack-2026-12-23-german-sentences.js',
  './data/langpack-2026-12-27-de-a1.js',
  './data/langpack-2026-12-27-es-a1.js',
  './data/langpack-2026-12-27-fr.js',
  './data/langpack-2026-12-27-fr-lab.js',
  './data/langpack-2026-12-28-ja.js',
  './data/langpack-2026-12-28-ja-lab.js',
  './data/langpack-2026-12-28-ko.js',
  './data/langpack-2026-12-28-ko-lab.js',
  './data/langpack-2026-12-24-langlab.js',
  './data/langpack-2026-12-24-langlab-legacy.js',
  './js/langlab.js',
  './css/langlab.css',
  './data/fields-pack-2026-12-22-islam-3.js',
  './data/fields-pack-2026-12-22-islam-2.js',
  './data/fields-pack-2026-12-22-islam-4.js',
  './data/fields-pack-2026-12-22-islam-1.js',
  './data/fields-pack-2026-12-22-islam-5.js',
  './js/tools.js',
  './js/tools-lab.js',
  './js/pixelfx.js',
  './js/ui-prompts.js',
  './js/slider-confirm.js',
  './js/cert-record.js',
  './js/cert.js',
  './js/cert-a4.js',
  './css/cert-a4.css',
  './pages/certificate.html',
  './pages/request.html',
  './pages/verify.html',
  './js/general-prompts.js',
  './js/prompt-libs-cta.js',
  './js/general-prompts-loaders.js',
  './js/general-prompts-motion.js',
  './js/suggest.js',
  './js/push.js',
  './js/tools-meta.js',
  './js/tools-merge.js',
  './js/tools-files.js',
  './js/tools-extra.js',
  './pages/tools-frame.html',
  './pages/glossary.html',
  './assets/logos/coursera.png',
  './assets/logos/edx.png',
  './assets/logos/freecodecamp.png',
  './assets/logos/gdg.png',
  './assets/logos/harvard.png',
  './assets/logos/javascriptinfo.png',
  './assets/logos/maharatech.png',
  './assets/logos/oracle.png',
  './assets/logos/satr.png',
  './assets/logos/skillsbuild.png',
  './assets/logos/theodinproject.png',
  './assets/logos/tofas.png',
  './assets/logos/vscode.png',
  './assets/logos/x.png',
  './assets/logos/youtube.png',
  './assets/logos/route.svg',
  './assets/glossary.json',
  './css/tools-lab.css',
  './css/tools-merge.css',
  './css/uv-card.css',
  './css/frameworks.css',
  './css/news.css',
  './data/frameworks.js',
  './js/frameworks.js',
  './css/exam.css',
  './css/pixelfx.css',
  './css/ui-fixes.css',
  './css/vh-nav.css',
  './js/vh-nav.js',
  './js/dl.js',
  './css/dl.css',
  './student.js',
  './manifest.webmanifest',
  './og-image.png',
  './assets/mascot-engineer-34.png',
  './assets/mascot-engineer-56.png',
  './assets/mascot-engineer-256.png',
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
  './css/games.css',
  './js/games.js',
  './games/city/',
  './games/city/index.html',
  './games/city/city.css',
  './games/city/data.js',
  './games/city/engine.js',
  './games/city/game.js',
  './games/city/planner.js',
  './games/city/three.module.js',
  './games/city/manifest.webmanifest',
  './js/tools-city.js',
  './pages/city-plan.html',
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
  './projects/lyrics/index.html',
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
  './icons/favicon-512.png',
  './icons/favicon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon.svg',
  './icons/favicon-16.png',
  './icons/favicon-32.png',
  './icons/favicon-48.png',
  './icons/favicon-180.png',
  './favicon.ico',
  './games/cat-trap/',
  './games/cat-trap/LICENSE',
  './games/cat-trap/catch-the-cat.js',
  './games/cat-trap/index.html',
  './games/cat-trap/manifest.webmanifest',
  './games/cat-trap/phaser.min.js',
  './games/cat-trap/play.html',
  './games/cat-trap/vh.css',
  './games/bubbles/',
  './games/bubbles/LICENSE',
  './games/bubbles/bubble-sprites.png',
  './games/bubbles/game.js',
  './games/bubbles/index.html',
  './games/bubbles/manifest.webmanifest',
  './games/bubbles/play.html',
  './games/bubbles/vh.css',
  './games/match3/',
  './games/match3/LICENSE',
  './games/match3/game.js',
  './games/match3/index.html',
  './games/match3/manifest.webmanifest',
  './games/match3/play.html',
  './games/match3/vh.css',
  './games/blocks/',
  './games/blocks/LICENSE',
  './games/blocks/game.js',
  './games/blocks/index.html',
  './games/blocks/manifest.webmanifest',
  './games/blocks/play.html',
  './games/blocks/vh.css',
  './games/mines/',
  './games/mines/LICENSE',
  './games/mines/game.js',
  './games/mines/icon-192.png',
  './games/mines/index.html',
  './games/mines/manifest.webmanifest',
  './games/mines/play.html',
  './games/mines/twemoji.js',
  './games/mines/vh.css',
  './games/hextris/',
  './games/hextris/.gitignore',
  './games/hextris/CNAME',
  './games/hextris/LICENSE.md',
  './games/hextris/README.md',
  './games/hextris/a.js',
  './games/hextris/favicon.ico',
  './games/hextris/index.html',
  './games/hextris/manifest.webmanifest',
  './games/hextris/play.html',
  './games/hextris/vh.css',
  './games/hextris/images/android.png',
  './games/hextris/images/appstore.svg',
  './games/hextris/images/btn_back.svg',
  './games/hextris/images/btn_facebook.svg',
  './games/hextris/images/btn_help.svg',
  './games/hextris/images/btn_pause.svg',
  './games/hextris/images/btn_restart.svg',
  './games/hextris/images/btn_resume.svg',
  './games/hextris/images/btn_share.svg',
  './games/hextris/images/btn_twitter.svg',
  './games/hextris/images/facebook-opengraph.png',
  './games/hextris/images/icon_arrows.svg',
  './games/hextris/images/twitter-opengraph.png',
  './games/hextris/images/icons/apple-touch-120.png',
  './games/hextris/images/icons/apple-touch-152.png',
  './games/hextris/images/icons/apple-touch-167.png',
  './games/hextris/images/icons/apple-touch-180.png',
  './games/hextris/images/icons/apple-touch-512.png',
  './games/hextris/images/icons/apple-touch.svg',
  './games/hextris/images/icons/maskable-192.png',
  './games/hextris/images/icons/maskable-192.webp',
  './games/hextris/images/icons/maskable-512.png',
  './games/hextris/images/icons/maskable-512.webp',
  './games/hextris/images/icons/maskable.svg',
  './games/hextris/images/icons/transparent-192.png',
  './games/hextris/images/icons/transparent-192.webp',
  './games/hextris/images/icons/transparent-512.png',
  './games/hextris/images/icons/transparent-512.webp',
  './games/hextris/images/icons/transparent.svg',
  './games/hextris/style/rrssb.css',
  './games/hextris/style/style.css',
  './games/hextris/style/fonts/Exo2-ExtraLight.otf',
  './games/hextris/style/fonts/Exo2-Regular.otf',
  './games/hextris/style/fonts/Exo2-SemiBold.otf',
  './games/hextris/style/fonts/Lovelo.otf',
  './games/hextris/style/fonts/QuattrocentoSans-Regular.ttf',
  './games/hextris/style/fonts/roboto.woff',
  './games/hextris/style/fa/fonts/FontAwesome.otf',
  './games/hextris/style/fa/fonts/fontawesome-webfont.eot',
  './games/hextris/style/fa/fonts/fontawesome-webfont.svg',
  './games/hextris/style/fa/fonts/fontawesome-webfont.ttf',
  './games/hextris/style/fa/fonts/fontawesome-webfont.woff',
  './games/hextris/style/fa/css/font-awesome.css',
  './games/hextris/style/fa/css/font-awesome.min.css',
  './games/hextris/js/Block.js',
  './games/hextris/js/Hex.js',
  './games/hextris/js/Text.js',
  './games/hextris/js/checking.js',
  './games/hextris/js/comboTimer.js',
  './games/hextris/js/initialization.js',
  './games/hextris/js/input.js',
  './games/hextris/js/main.js',
  './games/hextris/js/math.js',
  './games/hextris/js/render.js',
  './games/hextris/js/save-state.js',
  './games/hextris/js/update.js',
  './games/hextris/js/view.js',
  './games/hextris/js/wavegen.js',
  './games/hextris/vendor/hammer.min.js',
  './games/hextris/vendor/jquery.js',
  './games/hextris/vendor/js.cookie.js',
  './games/hextris/vendor/jsonfn.min.js',
  './games/hextris/vendor/keypress.min.js',
  './games/hextris/vendor/sweet-alert.min.js',
  './games/hextris/.github/FUNDING.yml',
  './games/tower/',
  './games/tower/LICENSE.md',
  './games/tower/index.html',
  './games/tower/manifest.webmanifest',
  './games/tower/play.html',
  './games/tower/td-pkg-en-min.js',
  './games/tower/vh.css',
  './games/racer/',
  './games/racer/LICENSE',
  './games/racer/camera.js',
  './games/racer/circuit.js',
  './games/racer/index.html',
  './games/racer/main.js',
  './games/racer/manifest.webmanifest',
  './games/racer/play.html',
  './games/racer/player.js',
  './games/racer/settings.js',
  './games/racer/vh.css',
  './games/racer/assets/img_back.png',
  './games/racer/assets/img_billboards.png',
  './games/racer/assets/img_cars.png',
  './games/racer/assets/img_city.png',
  './games/racer/assets/img_hills.png',
  './games/racer/assets/img_player.png',
  './games/racer/assets/img_signs.png',
  './games/racer/assets/img_sky.png',
  './games/racer/assets/img_trees.png',
  './games/racer/assets/img_trucks.png',
  './games/racer/libs/phaser.min.js',
  './games/chef/',
  './games/chef/LICENSE',
  './games/chef/index.html',
  './games/chef/manifest.webmanifest',
  './games/chef/play.html',
  './games/chef/vh.css',
  './games/radius/',
  './games/radius/LICENSE.md',
  './games/radius/index.html',
  './games/radius/manifest.webmanifest',
  './games/radius/play.html',
  './games/radius/vh.css',
  './games/radius/js/audio.js',
  './games/radius/js/bullet.js',
  './games/radius/js/button.js',
  './games/radius/js/definitions.js',
  './games/radius/js/enemy.js',
  './games/radius/js/explosion.js',
  './games/radius/js/game.js',
  './games/radius/js/hero.js',
  './games/radius/js/jsfxr.js',
  './games/radius/js/levelpop.js',
  './games/radius/js/particle.js',
  './games/radius/js/particleemitter.js',
  './games/radius/js/powerup.js',
  './games/radius/js/storage.js',
  './games/radius/js/text.js',
  './games/radius/js/textpop.js',
  './games/radius/js/util.js',
  './games/spartan/',
  './games/spartan/LICENSE',
  './games/spartan/index.html',
  './games/spartan/manifest.webmanifest',
  './games/spartan/play.html',
  './games/spartan/vh.css',
  './games/code-quiz/',
  './games/code-quiz/game.js',
  './games/code-quiz/index.html',
  './games/code-quiz/manifest.webmanifest',
  './games/code-quiz/vh.css',
  './games/charge-run/',
  './games/charge-run/game.js',
  './games/charge-run/index.html',
  './games/charge-run/manifest.webmanifest',
  './games/charge-run/vh.css',
  './pages/idioms.html',
  './css/idioms.css',
  './js/idioms.js',
  './data/idioms.js',
  './pages/professional-emails.html',
  './css/professional-emails.css',
  './js/professional-emails.js',
  './data/professional-emails.js',
  './data/pack-2026-12-30-email.js',
  './pages/design-styles.html',
  './css/design-styles.css',
  './js/design-styles.js',
  './data/design-styles.js',
  './fonts/ds-hand.woff2',
  './js/playlists.js',
  './data/playlists-2026-12-23.js',
  './data/pack-2026-12-23-cyber.js',
  './js/fileicons.js',
  './js/fileicons-mount.js',
  './pages/tools-frame.html',
  './pages/dialects.html',
  './css/dialects.css',
  './js/dialects.js',
  './data/dialects-pack-2026-12-26.js',
  './data/summaries-english-tenses.js',
  './data/summaries-networks-devices.js',
  './pages/reminders.html',
  './css/reminders.css',
  './fonts/amiri-quran.woff2',
  './data/pack-2026-12-30-reminders.js',
  './data/pack-2026-12-31-deepweb-leaks.js',
  './pages/infographic.html',
  './pages/parts-drone.html',
  './pages/parts-template.html',
  './css/parts.css',
  './css/infographic.css',
  './assets/infographics/fire-colors.png',
  './assets/infographics/template-guide.png',
  './data/summaries-german-b1.js',
  './data/pack-2027-01-01-de-b1.js',
  './pages/de-b1-email.html',
  './pages/eng-grammar.html',
  './js/eng-grammar.js',
  './css/eng-grammar.css',
  './pages/eng-bac-unit1.html',
  './js/eng-bac-unit1.js',
  './css/eng-bac-unit1.css',
  './data/engbac-unit1-2027-01-01.js',
  './data/langpack-2027-01-01-eng-bac-unit1.js',
  './data/pack-2027-01-01-eng-bac-unit1.js',
  './data/enggrammar-2027-01-01.js',
  './data/enggrammar-pack-2027-01-01.js'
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

/* ============================================================
   إشعارات الـWeb Push (js/push.js بيستخدم الاشتراك ده).
   البلوك ده لازم يفضل قبل الـfetch listener.
   النص هنا بيتبعت لـshowNotification كنص عادي (مش HTML)،
   فمفيش أي احتمال يتنفّذ كود من محتوى الإشعار.
   ============================================================ */

self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; }
  catch (e) { data = { body: event.data ? event.data.text() : '' }; }

  const title = String((data && data.title) || 'VoltHub').slice(0, 120);
  const options = {
    body: String((data && data.body) || '').slice(0, 300),
    icon: '/icons/icon-192.png',
    badge: '/icons/favicon-48.png',
    dir: 'rtl',
    lang: 'ar',
    tag: String((data && data.tag) || 'volthub').slice(0, 40),
    renotify: !!(data && data.tag),
    data: { url: String((data && data.url) || '/').slice(0, 200), kind: String((data && data.kind) || '').slice(0, 20) },
    vibrate: [90, 40, 90]
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || '/';
  let url;
  try { url = new URL(target, self.location.origin).href; } catch (e) { url = self.location.origin + '/'; }
  /* لينكات برّه الموقع بتترمي — الإشعار مش هيودي حد على موقع تاني */
  if (url.indexOf(self.location.origin) !== 0) url = self.location.origin + '/';

  event.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of wins) {
      if (c.url.indexOf(self.location.origin) !== 0) continue;
      try {
        await c.focus();
        if ('navigate' in c) await c.navigate(url);
        else c.postMessage({ type: 'VH_OPEN', url: url });
        return;
      } catch (e) { /* جرّب النافذة اللي بعدها */ }
    }
    await self.clients.openWindow(url);
  })());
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

  /* فيد «جديد في فولتهب»: نفس القاعدة — من الشبكة على طول عشان أي سطر
     جديد في الملف يبان من غير نسخة جديدة من الموقع، وapp.js بيدير الكاش
     الاحتياطي بنفسه لو النت قطع */
  if (url.pathname.indexOf('/assets/updates.json') !== -1) return;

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
    /* cleanUrls: /pages/glossary بيتخزن في الكاش باسم pages/glossary.html،
       فلو الطلب أوفلاين ومساره من غير .html بنجيب النسخة اللي بالـ.html */
    const _u = new URL(req.url);
    const _cleanAlt = _u.pathname.replace(/\/+$/, '') + '.html';
    const hit = (await cache.match(req)) ||
      (req.mode === 'navigate' ? ((await cache.match(_cleanAlt)) || (await cache.match('./index.html')) || (await cache.match('./'))) : null);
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
