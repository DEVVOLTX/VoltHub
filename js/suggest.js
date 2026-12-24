/* ============================================================
   VoltHub — suggest.js
   صفحة «اقتراحات» (#/suggest): لوحة اقتراحات عامة.
   المستخدم بيكتب اقتراحه ويقيّم المنصة بالنجوم، وكل الزوار بيشوفوا
   الاقتراحات المنشورة وتقييماتها، ويصوّتوا لللي عاجبهم عشان يطلع فوق.
   كل اقتراح ليه حالة: مفتوح / اتنفّذ ✅ (والتحويل لصاحب الموقع بس).

   التخزين: GET/POST /api/suggest على Vercel، والسيرفر بيتكلم مع Supabase
   بالـservice role. مفيش أي كتابة مباشرة من المتصفح على الجداول.
   لو الإرسال فشل، الاقتراح بيتحفظ على جهاز المستخدم وبيتبعت لوحده بعدين.
   ============================================================ */
(function () {
  'use strict';

  var K_QUEUE = 'volthub.suggest.queue.v1';
  var K_VOTED = 'volthub.suggest.voted.v1';
  var K_VOTER = 'volthub.suggest.voter.v1';
  var MAX_QUEUE = 50;

  var KINDS = [
    { id: 'problem', label: 'مشكلة', ico: '⚠️' },
    { id: 'idea', label: 'فكرة', ico: '💡' },
    { id: 'content', label: 'محتوى', ico: '📚' }
  ];
  var KIND_LABEL = { problem: 'مشكلة', idea: 'فكرة', content: 'محتوى' };

  var CSS = [
    '.sg-page [hidden]{display:none!important}',
    '.sg-hero{margin:6px 0 18px}',
    '.sg-hero h1{font:900 clamp(26px,4vw,38px)/1.25 var(--font-ar);margin:6px 0 8px;color:#fff}',
    '.sg-hero h1 span{color:var(--accent)}',
    '.sg-hero p{margin:0;max-width:760px;color:var(--muted);font-size:13.5px;line-height:1.85}',
    '.sg-card{position:relative;margin:0 0 16px;padding:20px;border-radius:22px;border:1px solid rgba(255,255,255,.13);background:linear-gradient(165deg,rgba(255,255,255,.085),rgba(255,255,255,.028));box-shadow:0 30px 70px -40px rgba(0,0,0,.9),inset 0 1px 0 rgba(255,255,255,.08);-webkit-backdrop-filter:blur(16px) saturate(130%);backdrop-filter:blur(16px) saturate(130%)}',
    '.sg-lbl{display:flex;align-items:center;gap:8px;margin:0 0 9px;font:700 13px var(--font-ar);color:#e8e4ff}',
    '.sg-lbl i{font:400 11px var(--font-ar);color:var(--muted-2);font-style:normal}',
    '.sg-kinds{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 18px}',
    '.sg-kind{display:inline-flex;align-items:center;gap:7px;padding:9px 14px;border-radius:13px;border:1px solid rgba(255,255,255,.13);background:rgba(255,255,255,.05);color:#cfcae8;font:600 12.5px var(--font-ar);cursor:pointer;transition:border-color .18s,background .18s,color .18s,transform .18s}',
    '.sg-kind:hover{background:rgba(255,255,255,.09);border-color:rgba(167,139,250,.4);transform:translateY(-1px)}',
    '.sg-kind[aria-pressed="true"]{color:#fff;background:rgba(0,212,232,.16);border-color:rgba(0,212,232,.55);box-shadow:0 0 0 1px rgba(0,212,232,.2) inset}',
    '.sg-kind .sg-kico{font-size:14px;line-height:1}',
    '.sg-stars{display:flex;align-items:center;gap:6px;margin:0 0 6px;direction:ltr}',
    '.sg-star{width:42px;height:42px;display:grid;place-items:center;padding:0;border:0;border-radius:12px;background:transparent;color:rgba(255,255,255,.22);cursor:pointer;transition:transform .14s,color .14s,background .14s}',
    '.sg-star:hover{transform:translateY(-2px);background:rgba(255,255,255,.06)}',
    '.sg-star svg{width:28px;height:28px;display:block}',
    '.sg-star.on{color:#ffd24a}',
    '.sg-star:focus-visible{outline:2px solid var(--accent);outline-offset:2px}',
    '.sg-rate-tx{min-height:20px;margin:0 0 18px;font:600 12.5px var(--font-ar);color:var(--accent)}',
    '.sg-textwrap{position:relative}',
    '.sg-text{width:100%;min-height:126px;resize:vertical;padding:14px 15px;border-radius:16px;border:1px solid rgba(255,255,255,.14);background:rgba(8,6,20,.5);color:var(--text);font:400 13.5px/1.8 var(--font-ar);outline:none;transition:border-color .18s,box-shadow .18s}',
    '.sg-text::placeholder{color:rgba(185,178,220,.55)}',
    '.sg-text:focus{border-color:rgba(0,212,232,.55);box-shadow:0 0 0 3px rgba(0,212,232,.13)}',
    '.sg-text.err{border-color:rgba(255,107,107,.6)}',
    '.sg-count{position:absolute;inset-inline-start:12px;bottom:10px;font:400 11px var(--font-mono,monospace);color:var(--muted-2);pointer-events:none;direction:ltr;unicode-bidi:isolate}',
    '.sg-row{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:16px 0 0}',
    '.sg-send{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 26px;border:0;border-radius:14px;background:linear-gradient(135deg,#7c3aed,#00d4e8);color:#fff;font:800 14px var(--font-ar);cursor:pointer;box-shadow:0 18px 40px -22px rgba(0,212,232,.85);transition:transform .16s,filter .16s}',
    '.sg-send:hover{transform:translateY(-1px);filter:brightness(1.06)}',
    '.sg-send:disabled{opacity:.6;cursor:progress;transform:none}',
    '.sg-hint{margin:0;font:400 11.5px var(--font-ar);color:var(--muted-2)}',
    '.sg-err{margin:10px 0 0;font:600 12.5px var(--font-ar);color:#ff9a9a}',
    '.sg-thanks{padding:24px 18px;text-align:center}',
    '.sg-thanks .sg-big{font-size:40px;line-height:1}',
    '.sg-thanks h2{margin:12px 0 8px;font:900 21px var(--font-ar);color:#fff}',
    '.sg-thanks p{margin:0 auto;max-width:560px;color:var(--muted);font-size:13px;line-height:1.85}',
    '.sg-thanks .sg-row{justify-content:center;margin-top:16px}',
    '.sg-ghost{display:inline-flex;align-items:center;gap:7px;min-height:42px;padding:0 18px;border-radius:13px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);color:#e6e2ff;font:700 12.5px var(--font-ar);cursor:pointer;text-decoration:none}',
    '.sg-ghost:hover{background:rgba(255,255,255,.1)}',
    '.sg-pending{display:flex;align-items:center;gap:10px;margin:0 0 14px;padding:12px 14px;border-radius:14px;border:1px solid rgba(255,190,90,.35);background:rgba(255,190,90,.09);color:#ffd9a1;font:600 12px var(--font-ar);line-height:1.7}',
    '.sg-mine{margin:0 0 16px;padding:14px 16px;border-radius:16px;border:1px dashed rgba(0,212,232,.45);background:rgba(0,212,232,.07)}',
    '.sg-mine b{display:block;margin:0 0 6px;font:800 12px var(--font-ar);color:#8ff0ff}',
    '.sg-mine p{margin:0;font:400 12.5px/1.8 var(--font-ar);color:#dfe9ff}',
    '.sg-board-head{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;flex-wrap:wrap;margin:26px 0 12px}',
    '.sg-board-head h2{margin:0;font:900 21px var(--font-ar);color:#fff}',
    '.sg-board-head p{margin:4px 0 0;font:400 12px var(--font-ar);color:var(--muted-2)}',
    '.sg-sorts{display:flex;gap:7px}',
    '.sg-sort{padding:8px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.13);background:rgba(255,255,255,.04);color:#cfcae8;font:700 12px var(--font-ar);cursor:pointer;transition:background .16s,border-color .16s,color .16s}',
    '.sg-sort:hover{background:rgba(255,255,255,.09)}',
    '.sg-sort.on{color:#fff;background:rgba(124,58,237,.3);border-color:rgba(167,139,250,.5)}',
    '.sg-list{display:flex;flex-direction:column;gap:11px}',
    '.sg-item{position:relative;display:grid;grid-template-columns:auto 1fr;gap:14px;padding:16px;border-radius:18px;border:1px solid rgba(255,255,255,.11);background:rgba(255,255,255,.04);transition:border-color .18s,background .18s}',
    '.sg-item:hover{border-color:rgba(167,139,250,.32);background:rgba(255,255,255,.055)}',
    '.sg-item.done{border-color:rgba(74,222,128,.35);background:rgba(74,222,128,.06)}',
    '.sg-vote{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:58px;min-height:62px;padding:6px 4px;border-radius:14px;border:1px solid rgba(255,255,255,.13);background:rgba(255,255,255,.05);color:#cfcae8;font:800 13px var(--font-ar);cursor:pointer;transition:transform .16s,background .16s,border-color .16s,color .16s}',
    '.sg-vote:hover{transform:translateY(-2px);background:rgba(0,212,232,.14);border-color:rgba(0,212,232,.45);color:#fff}',
    '.sg-vote.on{background:rgba(0,212,232,.18);border-color:rgba(0,212,232,.55);color:#8ff0ff;cursor:default}',
    '.sg-vote span:first-child{font-size:15px;line-height:1}',
    '.sg-vote-done{display:grid;place-items:center;width:58px;min-height:62px;border-radius:14px;border:1px solid rgba(74,222,128,.3);background:rgba(74,222,128,.1);color:#7ff0ab;font-size:20px}',
    '.sg-item-body{min-width:0}',
    '.sg-meta{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 7px}',
    '.sg-badge{padding:3px 9px;border-radius:9px;font:700 10.5px var(--font-ar);border:1px solid rgba(255,255,255,.13);background:rgba(255,255,255,.06);color:#cfcae8}',
    '.sg-badge.problem{color:#ffb4b4;border-color:rgba(255,120,120,.35);background:rgba(255,120,120,.1)}',
    '.sg-badge.idea{color:#ffe08a;border-color:rgba(255,210,74,.32);background:rgba(255,210,74,.1)}',
    '.sg-badge.content{color:#9fd6ff;border-color:rgba(120,190,255,.32);background:rgba(120,190,255,.1)}',
    '.sg-badge.ok{display:inline-flex;align-items:center;gap:4px;color:#7ff0ab;border-color:rgba(74,222,128,.4);background:rgba(74,222,128,.12);font-weight:800}',
    '.sg-item p.msg{margin:0 0 9px;font:400 13.5px/1.85 var(--font-ar);color:#eee9ff;overflow-wrap:anywhere}',
    '.sg-item .foot{display:flex;align-items:center;gap:12px;flex-wrap:wrap;font:400 11px var(--font-ar);color:var(--muted-2)}',
    '.sg-mini-stars{display:inline-flex;gap:2px;direction:ltr;color:#ffd24a}',
    '.sg-mini-stars i{display:block;width:12px;height:12px;color:rgba(255,255,255,.2)}',
    '.sg-mini-stars i.on{color:#ffd24a}',
    '.sg-empty{padding:26px 18px;text-align:center;border-radius:18px;border:1px dashed rgba(255,255,255,.16);color:var(--muted);font:400 13px var(--font-ar);line-height:1.9}',
    '.sg-skel{height:88px;border-radius:18px;border:1px solid rgba(255,255,255,.08);background:linear-gradient(90deg,rgba(255,255,255,.04),rgba(255,255,255,.09),rgba(255,255,255,.04));background-size:200% 100%;animation:sgsh 1.3s linear infinite}',
    '@keyframes sgsh{0%{background-position:0 0}100%{background-position:-200% 0}}',
    '.sg-info{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:11px;margin:18px 0 6px}',
    '.sg-info div{padding:14px 15px;border-radius:16px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.035)}',
    '.sg-info b{display:block;margin:0 0 4px;font:800 12.5px var(--font-ar);color:#e9e4ff}',
    '.sg-info span{font:400 11.5px/1.75 var(--font-ar);color:var(--muted-2)}',
    '@media(max-width:640px){',
    '.sg-card{padding:16px;border-radius:18px}',
    '.sg-star{width:40px;height:40px}.sg-star svg{width:26px;height:26px}',
    '.sg-send{width:100%}.sg-row{gap:9px}',
    '.sg-item{grid-template-columns:auto 1fr;gap:10px;padding:13px}',
    '.sg-vote,.sg-vote-done{width:46px;min-height:56px}',
    '.sg-board-head{margin-top:20px}',
    '}',
    '@media(prefers-reduced-motion:reduce){.sg-kind,.sg-star,.sg-send,.sg-vote{transition:none}.sg-kind:hover,.sg-star:hover,.sg-send:hover,.sg-vote:hover{transform:none}.sg-skel{animation:none}}'
  ].join('');

  var STAR = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3.4l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8L3.5 9.6l5.9-.9z"/></svg>';
  var MINI_STAR = '<i>' + STAR + '</i>';
  var CHECK = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12.5 9.5 17.5 19.5 6.5"/></svg>';
  var CHECK_BIG = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12.5 9.5 17.5 19.5 6.5"/></svg>';

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function stars(n) {
    var out = '';
    for (var i = 1; i <= 5; i++) out += '<i class="' + (i <= n ? 'on' : '') + '">' + STAR + '</i>';
    return '<span class="sg-mini-stars" aria-label="' + ar(n) + ' من ٥">' + out + '</span>';
  }
  function when(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    var diff = (Date.now() - d.getTime()) / 1000;
    if (diff < 60) return 'دلوقتي';
    if (diff < 3600) return 'من ' + ar(Math.round(diff / 60)) + ' دقيقة';
    if (diff < 86400) return 'من ' + ar(Math.round(diff / 3600)) + ' ساعة';
    if (diff < 86400 * 7) return 'من ' + ar(Math.round(diff / 86400)) + ' يوم';
    try {
      return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long' }).format(d);
    } catch (e) { return d.toISOString().slice(0, 10); }
  }

  /* ---------- تخزين محلي ---------- */
  function ls(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function lsSet(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; }
  }
  function voterId() {
    var v = ls(K_VOTER, null);
    if (v && typeof v === 'string' && v.length >= 6) return v;
    v = 'v-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
    lsSet(K_VOTER, v);
    return v;
  }
  function readQueue() { var q = ls(K_QUEUE, []); return Array.isArray(q) ? q : []; }
  function writeQueue(arr) { return lsSet(K_QUEUE, arr.slice(-MAX_QUEUE)); }
  function pushQueue(item) { var q = readQueue(); q.push(item); return writeQueue(q); }
  function dropFromQueue(id) { writeQueue(readQueue().filter(function (x) { return x.id !== id; })); }

  function sendCreate(item) {
    return fetch('/api/suggest', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        action: 'create',
        message: item.message,
        rating: item.rating,
        kind: item.kind,
        page: item.page,
        client_id: item.id
      })
    }).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.json();
    }).then(function (j) {
      if (!j || j.ok !== true) throw new Error((j && j.error) || 'not_ok');
      return j;
    });
  }

  function flushQueue(onChange) {
    var q = readQueue();
    if (!q.length) return Promise.resolve(0);
    var sent = 0;
    var chain = Promise.resolve();
    q.forEach(function (item) {
      chain = chain.then(function () {
        if (item.tries >= 12) { dropFromQueue(item.id); return; }
        return sendCreate(item).then(function () { sent++; dropFromQueue(item.id); })
          .catch(function () {
            var arr = readQueue();
            arr.forEach(function (x) { if (x.id === item.id) x.tries = (x.tries || 0) + 1; });
            writeQueue(arr);
            throw { stop: true };
          });
      }).catch(function (e) { if (!e || !e.stop) throw e; });
    });
    return chain.then(function () { if (onChange) onChange(); return sent; });
  }

  function ensureCSS() {
    if (document.getElementById('sgCSS')) return;
    var st = document.createElement('style');
    st.id = 'sgCSS';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ---------- الهيكل ---------- */
  function pageHTML() {
    var kinds = KINDS.map(function (k) {
      return '<button type="button" class="sg-kind" data-kind="' + k.id + '" aria-pressed="false">' +
        '<span class="sg-kico" aria-hidden="true">' + k.ico + '</span>' + k.label + '</button>';
    }).join('');
    var starsHtml = [1, 2, 3, 4, 5].map(function (n) {
      return '<button type="button" class="sg-star" data-star="' + n + '" role="radio" aria-checked="false" aria-label="' + ar(n) + ' من ٥" tabindex="' + (n === 1 ? '0' : '-1') + '">' + STAR + '</button>';
    }).join('');
    var pending = readQueue().length;
    return '' +
      '<a class="back" href="#/">→ الرئيسية</a>' +
      '<header class="sg-hero">' +
        '<p class="eyebrow">VoltHub · رأي الزوار</p>' +
        '<h1>اقتراحات <span>الزوار</span></h1>' +
        '<p>اكتب اللي ناقص أو اللي مضايقك وقيّم الموقع. اقتراحك بيتنشر هنا بعد المراجعة، وكل الزوار بيشوفوه ويصوّتوا ليه — واللي بياخد تصويتات أكتر بيطلع فوق.</p>' +
      '</header>' +
      '<div class="sg-pending" id="sgPending"' + (pending ? '' : ' hidden') + '></div>' +
      '<section class="sg-card" id="sgFormCard">' +
        '<form id="sgForm" novalidate>' +
          '<p class="sg-lbl">نوع الاقتراح <i>(اختياري)</i></p>' +
          '<div class="sg-kinds" role="group" aria-label="نوع الاقتراح">' + kinds + '</div>' +
          '<p class="sg-lbl">تقييمك للمنصة <i>(من ٥)</i></p>' +
          '<div class="sg-stars" role="radiogroup" aria-label="تقييم المنصة من ٥">' + starsHtml + '</div>' +
          '<p class="sg-rate-tx" id="sgRateTx" aria-live="polite"></p>' +
          '<p class="sg-lbl" for="sgText">اقتراحك</p>' +
          '<div class="sg-textwrap">' +
            '<textarea class="sg-text" id="sgText" maxlength="1200" rows="5" placeholder="مثال: نفسي يبقى في مرحلة عن الشبكات اللاسلكية، أو: تاب الكورسات في مجال كذا بطيء على الموبايل…"></textarea>' +
            '<span class="sg-count" id="sgCount">٠ / ١٢٠٠</span>' +
          '</div>' +
          '<p class="sg-err" id="sgErr" role="alert" hidden></p>' +
          '<div class="sg-row">' +
            '<button class="sg-send" type="submit" id="sgSend">ابعته ⚡</button>' +
            '<p class="sg-hint">مش لازم تسجّل دخول. الاقتراح بيتراجع قبل ما ينشر عشان مفيش سبام.</p>' +
          '</div>' +
        '</form>' +
      '</section>' +
      '<section class="sg-card sg-thanks" id="sgThanks" hidden>' +
        '<div class="sg-big">⚡</div>' +
        '<h2>وصل، شكرًا!</h2>' +
        '<p id="sgThanksTx"></p>' +
        '<div class="sg-row"><button class="sg-ghost" type="button" id="sgAgain">ابعته تاني</button><button class="sg-ghost" type="button" id="sgToBoard">شوف اقتراحات الزوار</button></div>' +
      '</section>' +
      '<div class="sg-mine" id="sgMine" hidden></div>' +
      '<section class="sg-board" id="sgBoard">' +
        '<div class="sg-board-head">' +
          '<div><h2>كل الاقتراحات</h2><p id="sgStats">بيحمّل…</p></div>' +
          '<div class="sg-sorts" role="group" aria-label="ترتيب الاقتراحات">' +
            '<button class="sg-sort on" type="button" data-sort="new">الأحدث</button>' +
            '<button class="sg-sort" type="button" data-sort="top">الأعلى تصويتًا</button>' +
          '</div>' +
        '</div>' +
        '<div class="sg-list" id="sgList"><div class="sg-skel"></div><div class="sg-skel"></div></div>' +
      '</section>' +
      '<section class="sg-info">' +
        '<div><b>إيه اللي بيفيد فعلًا؟</b><span>اكتب الحاجة بالظبط: اسم الصفحة أو المجال، وإيه اللي حصل. «التاب بطيء» أقل فايدة من «تاب الكورسات في مجال البرمجة بيفضل بيحمّل على الموبايل».</span></div>' +
        '<div><b>الاقتراحات بتتنفذ؟</b><span>اللي بياخد تصويتات أكتر بيتنفذ الأول. لما اقتراح يتنفذ بيتحول لـ«اتنفّذ ✅» وبيفضل في اللوحة زي ما هو.</span></div>' +
        '<div><b>لو النت قطع؟</b><span>اقتراحك بيتحفظ على جهازك وبيتبعت لوحده أول ما ترجع تفتح الموقع والنت شغال. مش هيضيع.</span></div>' +
      '</section>';
  }

  function itemHTML(it, votedSet) {
    var isDone = it.status === 'done';
    var voted = !!votedSet[it.id];
    var voteCell = isDone
      ? '<span class="sg-vote-done" title="اتنفّذ" aria-label="اتنفّذ">' + CHECK_BIG + '</span>'
      : '<button type="button" class="sg-vote' + (voted ? ' on' : '') + '" data-vote="' + esc(it.id) + '"' +
        (voted ? ' aria-pressed="true" disabled' : ' aria-pressed="false"') +
        ' aria-label="صوّت للاقتراح"><span aria-hidden="true">▲</span><span data-count>' + ar(it.votes || 0) + '</span></button>';
    return '<article class="sg-item' + (isDone ? ' done' : '') + '" data-id="' + esc(it.id) + '">' +
      voteCell +
      '<div class="sg-item-body">' +
        '<div class="sg-meta">' +
          (it.kind ? '<span class="sg-badge ' + esc(it.kind) + '">' + esc(KIND_LABEL[it.kind] || it.kind) + '</span>' : '') +
          (isDone ? '<span class="sg-badge ok">' + CHECK + ' اتنفّذ</span>' : '<span class="sg-badge">مفتوح</span>') +
        '</div>' +
        '<p class="msg">' + esc(it.message) + '</p>' +
        '<div class="foot">' +
          (it.rating ? stars(it.rating) + '<span>تقييم ' + ar(it.rating) + ' من ٥</span>' : '<span>من غير تقييم</span>') +
          '<span>·</span><span>' + esc(when(it.created_at)) + '</span>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function wire(root) {
    var form = root.querySelector('#sgForm');
    var text = root.querySelector('#sgText');
    var count = root.querySelector('#sgCount');
    var errEl = root.querySelector('#sgErr');
    var sendBtn = root.querySelector('#sgSend');
    var rateTx = root.querySelector('#sgRateTx');
    var starBtns = Array.prototype.slice.call(root.querySelectorAll('.sg-star'));
    var kindBtns = Array.prototype.slice.call(root.querySelectorAll('.sg-kind'));
    var thanks = root.querySelector('#sgThanks');
    var thanksTx = root.querySelector('#sgThanksTx');
    var formCard = root.querySelector('#sgFormCard');
    var pendingEl = root.querySelector('#sgPending');
    var mineEl = root.querySelector('#sgMine');
    var listEl = root.querySelector('#sgList');
    var statsEl = root.querySelector('#sgStats');
    var state = { rating: 0, kind: '', busy: false, sort: 'new', voted: ls(K_VOTED, {}) || {} };

    /* ----- النجوم ----- */
    function paintStars() {
      starBtns.forEach(function (b) {
        var n = +b.getAttribute('data-star');
        b.classList.toggle('on', n <= state.rating);
        b.setAttribute('aria-checked', String(n === state.rating));
        b.setAttribute('tabindex', String(state.rating === 0 ? (n === 1 ? 0 : -1) : (n === state.rating ? 0 : -1)));
      });
      var words = ['', 'ضعيف', 'مقبول', 'كويس', 'حلو', 'ممتاز'];
      rateTx.textContent = state.rating ? ar(state.rating) + ' من ٥ — ' + words[state.rating] : '';
    }
    function setRating(n) { state.rating = n; paintStars(); }
    starBtns.forEach(function (b) {
      var n = +b.getAttribute('data-star');
      b.addEventListener('click', function () { setRating(n); });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); setRating(Math.min(5, (state.rating || 0) + 1)); starBtns[Math.max(0, state.rating - 1)].focus(); }
        else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); setRating(Math.max(1, (state.rating || 1) - 1)); starBtns[Math.max(0, Math.min(4, state.rating - 1))].focus(); }
        else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setRating(n); }
      });
    });
    kindBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-kind');
        state.kind = state.kind === id ? '' : id;
        kindBtns.forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-kind') === state.kind)); });
      });
    });

    function paintCount() { count.textContent = ar(text.value.length) + ' / ١٢٠٠'; }
    text.addEventListener('input', function () { paintCount(); errEl.hidden = true; text.classList.remove('err'); });
    paintCount();
    function showErr(msg) { errEl.textContent = msg; errEl.hidden = false; }

    function paintPending() {
      var n = readQueue().length;
      if (!pendingEl) return;
      pendingEl.hidden = !n;
      if (n) pendingEl.textContent = '⏳ عندك ' + ar(n) + ' اقتراح محفوظ على جهازك ولسه ماوصلش. بنجرّب نبعته لوحده كل ما تفتح الصفحة والنت يبقى شغال.';
    }

    /* ----- اللوحة ----- */
    function loadBoard() {
      var seq = ++loadBoard.seq || (loadBoard.seq = 1);
      statsEl.textContent = 'بيحمّل…';
      fetch('/api/suggest?sort=' + state.sort, { headers: { accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
        .then(function (j) {
          if (seq !== loadBoard.seq) return;
          if (!j || j.ok !== true || !Array.isArray(j.items)) throw new Error('bad');
          paint(j.items, j.stats);
        })
        .catch(function () {
          if (seq !== loadBoard.seq) return;
          listEl.innerHTML = '<div class="sg-empty">الاقتراحات مش بتحمّل دلوقتي — يمكن النت واقف. جرّب تحدّث الصفحة بعد شوية.</div>';
          statsEl.textContent = 'مش متاح دلوقتي';
        });
    }
    loadBoard.seq = 0;

    function paint(items, stats) {
      if (!items.length) {
        listEl.innerHTML = '<div class="sg-empty">لسه مفيش اقتراحات منشورة. كن أول واحد يكتب حاجة 👆</div>';
      } else {
        listEl.innerHTML = items.map(function (it) { return itemHTML(it, state.voted); }).join('');
      }
      var bits = [];
      if (stats) {
        bits.push(ar(stats.published) + ' اقتراح منشور');
        if (stats.avg_rating) bits.push('متوسط التقييم ' + ar(stats.avg_rating) + ' من ٥');
        if (stats.rated) bits.push(ar(stats.rated) + ' تقييم');
        if (stats.done) bits.push(ar(stats.done) + ' اتنفّذ');
      }
      statsEl.textContent = bits.join(' · ') || '';
      bindVotes();
    }

    function bindVotes() {
      Array.prototype.forEach.call(listEl.querySelectorAll('[data-vote]'), function (btn) {
        btn.addEventListener('click', function () {
          if (btn.classList.contains('on') || btn.disabled) return;
          var id = btn.getAttribute('data-vote');
          var before = btn.querySelector('[data-count]');
          var n = parseInt(String(before.textContent).replace(/[^\d٠-٩]/g, '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }), 10) || 0;
          btn.classList.add('on'); btn.disabled = true; btn.setAttribute('aria-pressed', 'true');
          before.textContent = ar(n + 1);
          fetch('/api/suggest', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ action: 'vote', suggestion_id: id, voter_id: voterId() })
          }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
            .then(function (res) {
              if (!res.ok || !res.j || res.j.ok !== true) throw new Error('vote_failed');
              if (typeof res.j.votes === 'number') before.textContent = ar(res.j.votes);
              state.voted[id] = 1; lsSet(K_VOTED, state.voted);
            })
            .catch(function () {
              btn.classList.remove('on'); btn.disabled = false; btn.setAttribute('aria-pressed', 'false');
              before.textContent = ar(n);
              showErr('التصويت ماحصلش — يمكن النت واقف. جرّب تاني.');
            });
        });
      });
    }

    Array.prototype.forEach.call(root.querySelectorAll('[data-sort]'), function (b) {
      b.addEventListener('click', function () {
        state.sort = b.getAttribute('data-sort');
        Array.prototype.forEach.call(root.querySelectorAll('[data-sort]'), function (x) { x.classList.toggle('on', x === b); });
        listEl.innerHTML = '<div class="sg-skel"></div><div class="sg-skel"></div>';
        loadBoard();
      });
    });

    /* ----- الإرسال ----- */
    function resetForm() {
      form.reset();
      state.rating = 0; state.kind = '';
      paintStars(); paintCount();
      kindBtns.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
    }

    function thanksFor(mode, msgText) {
      formCard.hidden = true;
      thanks.hidden = false;
      if (mode === 'queued') {
        thanksTx.textContent = 'النت مش متاح دلوقتي، فاقتراحك اتحفظ على جهازك بأمان. هيتابع لوحده أول ما تفتح الموقع والنت يبقى شغال — مش محتاج تعيد كتابته.';
        mineEl.hidden = true;
      } else {
        thanksTx.textContent = 'اقتراحك دخل قايمة المراجعة، وبعد ما يتراجع هينشر هنا للزوار كلهم عشان ياخد تصويتات. رأيك بيبني اللي بعده.';
        if (msgText) {
          mineEl.hidden = false;
          mineEl.innerHTML = '<b>⏳ اقتراحك — قيد المراجعة</b><p>' + esc(msgText) + '</p>';
        }
      }
      thanks.scrollIntoView({ block: 'center', behavior: 'smooth' });
      paintPending();
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (state.busy) return;
      var msg = text.value.trim();
      if (!state.rating) { showErr('اختار تقييمك بالنجوم الأول (١ لـ٥).'); return; }
      if (msg.length < 10) { text.classList.add('err'); showErr('اكتب الاقتراح بتفصيل شوية (١٠ حروف على الأقل).'); text.focus(); return; }
      errEl.hidden = true; text.classList.remove('err');

      var item = {
        id: 'sg-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8),
        message: msg.slice(0, 1200),
        rating: state.rating,
        kind: state.kind || null,
        page: location.hash || '#/suggest',
        ts: new Date().toISOString(),
        tries: 0
      };

      state.busy = true;
      sendBtn.disabled = true;
      sendBtn.textContent = 'بيبعت…';

      sendCreate(item).then(function () {
        state.busy = false; sendBtn.disabled = false; sendBtn.textContent = 'ابعته ⚡';
        resetForm();
        thanksFor('sent', item.message);
      }).catch(function () {
        var saved = pushQueue(item);
        state.busy = false; sendBtn.disabled = false; sendBtn.textContent = 'ابعته ⚡';
        if (saved) { resetForm(); thanksFor('queued'); }
        else showErr('مش قادر أحفظ اقتراحك على الجهاز (الذاكرة مليانة؟). جرّب تقصّر النص أو تفتح الموقع في نافذة تانية.');
      });
    });

    root.querySelector('#sgAgain').addEventListener('click', function () {
      thanks.hidden = true; formCard.hidden = false; mineEl.hidden = true;
      text.focus();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    root.querySelector('#sgToBoard').addEventListener('click', function () {
      root.querySelector('#sgBoard').scrollIntoView({ block: 'start', behavior: 'smooth' });
    });

    paintStars();
    paintPending();
    loadBoard();
    flushQueue(function () { paintPending(); }).catch(function () {});
    window.addEventListener('online', function () { flushQueue(paintPending).catch(function () {}); });
  }

  function render(host) {
    ensureCSS();
    host.innerHTML = '<div class="wrap sg-page">' + pageHTML() + '</div>';
    var page = host.querySelector('.sg-page');
    if (page) wire(page);
  }

  window.VHL_SUGGEST = { render: render, _queue: readQueue, _flush: flushQueue };
})();
