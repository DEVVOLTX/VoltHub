/* ============================================================================
   VoltHub — VoltGuide · شريط المرشد
   ملف مستقل بالكامل: مابيعتمدش على app.js ولا بيعدّل فيه.

   الحالات:
   ١) أول دخول للمجال  → بالونة من الروبوت (A) جنب الماسكوت، وبتتحرك لمكان
      مابيغطيش أي حاجة قابلة للضغط.
   ٢) أول خطوة        → شريط المرشد (B) تحت شريط التقدم، وشريط التقدم بيفضل
      ظاهر زي ما هو.
   ٣) زرار «؟»        → نفس الشريط (B) بشرح أوسع (٣-٤ سطور).
   ٤) «الشرح كامل»    → Bottom Sheet (C) بتتسحب وتتقفل.
   ٥) «اسأل فولت»     → محادثة المساعد الموجودة نفسها، بسياق المجال والمرحلة
      والخطوة. لو مفيش مفتاح Gemini، الشريط بيقول للمستخدم يحط مفتاحه وبياخده
      على اللينك.

   النصوص بتتولّد من محتوى الخطوة الحقيقي (العنوان + الشرح)، من غير أي كلام
   بيشرح حاجة الواجهة واضحة أصلاً.
   ========================================================================== */
(function () {
  'use strict';

  var K_GUIDE = 'volthub.voltguide.v1';          /* { fieldId: { enter:1, step:1 } } */
  var K_AI = 'volthub.ai.settings.v1';           /* نفس مفتاح إعدادات المساعد في app.js */
  var KEY_URL = 'https://aistudio.google.com/apikey';
  var MAX_BAR = 120;      /* سطرين */
  var MAX_WIDE = 300;     /* ٣-٤ سطور */

  var bar = null, balloon = null, sheet = null, veil = null;
  var dockEl = null, dockH = 0, dockMt = 0;
  var current = null;     /* { el, fieldId } */
  var timers = [];

  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function txt(el) { return el ? String(el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  function readStore() {
    try { var o = JSON.parse(localStorage.getItem(K_GUIDE) || '{}'); return (o && typeof o === 'object') ? o : {}; } catch (e) { return {}; }
  }
  function writeStore(o) { try { localStorage.setItem(K_GUIDE, JSON.stringify(o)); } catch (e) {} }
  function seen(fid, kind) { var s = readStore(); return !!(s[fid] && s[fid][kind]); }
  function markSeen(fid, kind) { var s = readStore(); s[fid] = s[fid] || {}; s[fid][kind] = 1; writeStore(s); }
  function hasKey() {
    try { var o = JSON.parse(localStorage.getItem(K_AI) || '{}'); return !!(o && typeof o.key === 'string' && o.key.trim().length > 6); } catch (e) { return false; }
  }
  function reduced() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  /* ---------------------------------------------------- محتوى الخطوة الحقيقي */
  function uiTalk(s) {
    return /^(اضغط|دوس|علّم|اختار من التاب|افتح التاب|من التاب|في التاب|الزرار ده|المربع ده)/.test(s) ||
      /(التاب ده|الزرار ده|المربع اللي جنب)/.test(s);
  }
  function sentences(s) {
    var t = String(s || '').replace(/\s+/g, ' ').trim();
    if (!t) return [];
    return t.split(/(?<=[.؟!…])\s+/).map(function (p) { return p.replace(/[\s:؛،]+$/, '').trim(); }).filter(Boolean);
  }
  function trim(s, max) {
    s = String(s || '').replace(/\s+/g, ' ').trim();
    if (s.length <= max) return s;
    var cut = s.slice(0, max - 1);
    var sp = cut.lastIndexOf(' ');
    if (sp > max * 0.6) cut = cut.slice(0, sp);
    return cut.replace(/[\s،,:؛.\-]+$/, '') + '…';
  }
  function stepData(stepEl) {
    var title = txt(stepEl.querySelector('.s-title'));
    var desc = txt(stepEl.querySelector('.s-more .s-desc'));
    var lines = [];
    var ps = stepEl.querySelectorAll('.s-more .sx p');
    for (var i = 0; i < ps.length; i++) {
      var t = txt(ps[i]);
      if (t) lines.push(t);
    }
    var all = [];
    sentences(desc).forEach(function (s) { if (!uiTalk(s)) all.push(s); });
    lines.forEach(function (l) { sentences(l).forEach(function (s) { if (!uiTalk(s)) all.push(s); }); });
    if (!all.length && desc) all.push(desc);
    return { title: title, desc: desc, lines: lines, all: all };
  }

  /* شريط B: سطرين كتير (١٢٠ حرف بالكتير) */
  function barText(d) {
    if (!d.title && !d.all.length) return '';
    var head = d.title ? ('«' + d.title + '»: ') : '';
    var room = MAX_BAR - head.length;
    if (!d.all.length) return trim(head || ('«' + d.title + '»'), MAX_BAR);
    if (room < 30) return trim('«' + d.title + '» ' + d.all[0], MAX_BAR);
    return head + trim(d.all[0], room);
  }
  /* شريط B الموسّع (Hint): ٣-٤ سطور، لحد ٣٠٠ حرف */
  function wideText(d) {
    if (!d.title && !d.all.length) return '';
    var head = d.title ? ('«' + d.title + '» ' + '') : '';
    var body = d.all.join(' ');
    var room = MAX_WIDE - head.length;
    return head + trim(body, room);
  }
  function fieldText(d) {
    if (!d.title) return '';
    var head = 'ابدأ بـ«' + d.title + '»: ';
    var room = MAX_BAR - head.length;
    if (!d.all.length || room < 30) return trim(head + (d.all[0] || ''), MAX_BAR);
    return head + trim(d.all[0], room);
  }

  /* ------------------------------------------------------------------ ستايل */
  function css() {
    if (document.getElementById('vh-voltguide-css')) return;
    var st = document.createElement('style');
    st.id = 'vh-voltguide-css';
    st.textContent = [
      /* ===== الشريط B: جوّه .dock، وشريط التقدم بيفضل مكانه على الديسكتوب ===== */
      '.dock.vg-on{flex-wrap:wrap;align-content:center;row-gap:5px;padding-top:6px!important;padding-bottom:6px!important}',
      '.dock.vg-on > .dock-reset{display:none!important}',
      '.vg-bar{flex:1 0 100%;min-width:0;display:flex;align-items:center;gap:8px;',
      '  font-family:var(--font,Cairo,system-ui,sans-serif);direction:rtl;color:var(--text,#eef3fa);',
      '  padding:4px 9px;border-radius:10px;border:1px solid rgba(124,92,255,.34);',
      '  background:linear-gradient(100deg,rgba(124,92,255,.16),rgba(34,211,238,.08))}',
      '.vg-bar.wide{align-items:flex-start;padding:7px 10px}',
      '.vg-ic{flex:0 0 auto;width:23px;height:23px;border-radius:8px;display:grid;place-items:center;',
      '  background:linear-gradient(150deg,rgba(124,92,255,.34),rgba(34,211,238,.16));border:1px solid rgba(124,92,255,.45)}',
      '.vg-ic svg{width:13px;height:13px;display:block;stroke:#cdbcff;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}',
      '.vg-txt{flex:1;min-width:0;margin:0;font-size:12.5px;line-height:1.34;font-weight:600;color:#eaf1fb;',
      '  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
      '.vg-bar.wide .vg-txt{-webkit-line-clamp:4;line-height:1.5;font-weight:500;color:#e2ecf9}',
      '.vg-acts{flex:0 0 auto;display:flex;align-items:center;gap:6px}',
      '.vg-bar.wide .vg-acts{flex-wrap:wrap;justify-content:flex-start}',
      '.vg-b{font:inherit;font-size:11.5px;font-weight:700;line-height:1;cursor:pointer;white-space:nowrap;',
      '  padding:6px 9px;border-radius:8px;border:1px solid rgba(255,255,255,.16);',
      '  background:rgba(255,255,255,.06);color:#dbe6f5;transition:background .16s,border-color .16s,color .16s}',
      '.vg-b:hover{background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.3);color:#fff}',
      '.vg-b:focus-visible{outline:2px solid #22d3ee;outline-offset:2px}',
      '.vg-ask{border-color:rgba(34,211,238,.45);background:rgba(34,211,238,.15);color:#bff1fb}',
      '.vg-ask:hover{background:rgba(34,211,238,.24);border-color:rgba(34,211,238,.65);color:#eafcff}',
      '.vg-ok{border-color:rgba(124,92,255,.5);background:rgba(124,92,255,.22);color:#e6ddff}',
      '.vg-ok:hover{background:rgba(124,92,255,.34);border-color:rgba(124,92,255,.75);color:#fff}',
      '.vg-more{border-color:rgba(255,255,255,.22);background:rgba(255,255,255,.08)}',
      '.vg-x{padding:6px 8px;color:#b9c6d8}',
      '.vg-link{flex:0 0 auto;font-size:11.5px;font-weight:700;color:#8fe3f2;text-decoration:none;',
      '  padding:6px 9px;border-radius:8px;border:1px solid rgba(34,211,238,.45);background:rgba(34,211,238,.1)}',
      '.vg-link:hover{background:rgba(34,211,238,.2);color:#fff}',
      /* ===== زرار «؟» على كل خطوة ===== */
      '.vg-step{position:relative}',
      '.vg-step .s-body{position:relative}',
      '.vg-step .s-head{padding-inline-end:32px}',
      '.vg-askbtn{position:absolute;top:7px;inset-inline-end:1px;width:23px;height:23px;border-radius:50%;',
      '  display:grid;place-items:center;cursor:pointer;font:inherit;font-size:11.5px;font-weight:800;line-height:1;',
      '  color:#9fb0c6;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.14);',
      '  transition:background .16s,color .16s,border-color .16s,transform .16s}',
      '.vg-askbtn:hover{color:#06131a;background:#22d3ee;border-color:#22d3ee;transform:scale(1.06)}',
      '.vg-askbtn:focus-visible{outline:2px solid #22d3ee;outline-offset:2px}',
      '.vg-askbtn.on{color:#06131a;background:#7c5cff;border-color:#7c5cff}',
      /* ===== البالونة A (من الماسكوت) ===== */
      '.vg-bub{position:fixed;z-index:70;width:min(320px,calc(100vw - 28px));direction:rtl;',
      '  font-family:var(--font,Cairo,system-ui,sans-serif);padding:11px 12px 10px;border-radius:16px;',
      '  border:1px solid rgba(124,92,255,.5);background:linear-gradient(160deg,#1a1140,#0b1220 72%);',
      '  box-shadow:0 22px 48px -18px rgba(0,0,0,.85),inset 0 1px 0 rgba(255,255,255,.1);',
      '  color:#eaf1fb;opacity:0;transform:translateY(6px);transition:opacity .18s ease,transform .18s ease}',
      '.vg-bub.on{opacity:1;transform:none}',
      '.vg-bub::after{content:"";position:absolute;width:12px;height:12px;background:#0b1220;',
      '  border-right:1px solid rgba(124,92,255,.5);border-bottom:1px solid rgba(124,92,255,.5);',
      '  transform:rotate(45deg);inset-inline-start:26px;bottom:-7px}',
      '.vg-bub.tail-t::after{bottom:auto;top:-7px;transform:rotate(225deg)}',
      '.vg-bub.no-tail::after{display:none}',
      '.vg-bub-head{display:flex;align-items:center;gap:8px;margin:0 0 6px}',
      '.vg-bub-ic{flex:0 0 auto;width:26px;height:26px;border-radius:9px;display:grid;place-items:center;',
      '  background:linear-gradient(150deg,rgba(124,92,255,.4),rgba(34,211,238,.2));border:1px solid rgba(124,92,255,.55)}',
      '.vg-bub-ic svg{width:15px;height:15px;stroke:#d7c9ff;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}',
      '.vg-bub-k{font-size:11px;font-weight:800;color:#a9b8cc;letter-spacing:.02em}',
      '.vg-bub-x{margin-inline-start:auto;font:inherit;font-size:13px;line-height:1;padding:3px 6px;border-radius:7px;',
      '  border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#b9c6d8;cursor:pointer}',
      '.vg-bub-x:hover{color:#fff;background:rgba(255,255,255,.13)}',
      '.vg-bub-txt{margin:0;font-size:13px;line-height:1.6;font-weight:600;color:#eef4fc;',
      '  display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}',
      '.vg-bub-acts{display:flex;align-items:center;gap:6px;margin-top:9px}',
      'body.vg-bub-on .ai-bub{opacity:0!important;pointer-events:none!important}',
      /* ===== Bottom Sheet C ===== */
      '.vg-veil{position:fixed;inset:0;z-index:200;background:rgba(4,7,14,.62);backdrop-filter:blur(2px);opacity:0;transition:opacity .2s}',
      '.vg-veil.on{opacity:1}',
      '.vg-sheet{position:fixed;z-index:201;inset-inline:0;bottom:0;margin-inline:auto;width:min(620px,100%);',
      '  max-height:min(78vh,620px);display:flex;flex-direction:column;direction:rtl;',
      '  font-family:var(--font,Cairo,system-ui,sans-serif);color:#eaf1fb;',
      '  background:linear-gradient(180deg,#151d33,#0a1120);border:1px solid rgba(255,255,255,.14);',
      '  border-bottom:0;border-radius:20px 20px 0 0;box-shadow:0 -24px 60px -20px rgba(0,0,0,.9);',
      '  transform:translateY(100%);transition:transform .26s cubic-bezier(.22,.9,.3,1)}',
      '.vg-sheet.on{transform:none}',
      '.vg-sheet-grab{padding:9px 0 5px;display:grid;place-items:center;cursor:grab;touch-action:none}',
      '.vg-sheet-grab i{display:block;width:44px;height:4px;border-radius:99px;background:rgba(255,255,255,.28)}',
      '.vg-sheet-h{display:flex;align-items:flex-start;gap:9px;padding:2px 16px 8px}',
      '.vg-sheet-h h3{margin:0;font-size:16px;font-weight:800;line-height:1.45;flex:1;min-width:0}',
      '.vg-sheet-h .vg-x{flex:0 0 auto}',
      '.vg-sheet-body{overflow:auto;padding:0 16px 14px;-webkit-overflow-scrolling:touch}',
      '.vg-sheet-body p{margin:0 0 10px;font-size:13.5px;line-height:1.9;color:#dfe8f4}',
      '.vg-sheet-body .vg-sheet-desc{color:#a9b8cc;font-size:13px}',
      '.vg-sheet-foot{display:flex;align-items:center;gap:8px;padding:10px 16px calc(12px + env(safe-area-inset-bottom));',
      '  border-top:1px solid rgba(255,255,255,.09);background:rgba(255,255,255,.02)}',
      '.vg-sheet-foot .vg-b{padding:9px 12px;font-size:12.5px}',
      /* على الموبايل: الشريط بياخد صف التقدم مؤقتًا (بيرجع بـ✕ أو «تمام، فهمت») */
      '@media(max-width:640px){',
      '  .dock.vg-on > .dock-num,.dock.vg-on > .dock-bar,.dock.vg-on > .dock-reset{display:none!important}',
      '  .dock.vg-on{padding-top:4px!important;padding-bottom:4px!important;row-gap:0}',
      '  .vg-bar{flex-direction:column;align-items:stretch;gap:5px;padding:5px 8px}',
      '  .vg-ic{display:none}',
      '  .vg-txt{font-size:11.5px;line-height:1.34}',
      '  .vg-b{font-size:10.5px;padding:5px 7px}',
      '  .vg-step .s-head{padding-inline-end:30px}',
      '  .vg-bub{width:min(286px,calc(100vw - 22px));padding:10px}',
      '}',
      '@media(prefers-reduced-motion:reduce){.vg-bar,.vg-b,.vg-askbtn,.vg-bub,.vg-sheet,.vg-veil{transition:none!important;animation:none!important}}'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ============================================================ A: البالونة */
  var CLICKABLE = 'a[href],button,input,select,textarea,label,.step,.tab,.meta-pill,.spec-card,.subject-card';

  /* مساحة التداخل الموزونة: الأزرار واللينكات أغلى بكتير من أي حاجة تانية */
  function isHot(e) { return e.matches('button,a[href],input,select,textarea,label'); }
  function weightOf(e) {
    if (isHot(e)) return 8;
    if (e.matches('.tab,.meta-pill,.spec-card,.subject-card')) return 3;
    return 1.2;
  }

  function collectTargets() {
    var out = [];
    var hits = document.querySelectorAll(CLICKABLE);
    for (var i = 0; i < hits.length; i++) {
      var e = hits[i];
      if (balloon && (e === balloon || balloon.contains(e))) continue;
      if (e.closest('.vg-bub') || e.closest('.ai-bub')) continue;
      var b = e.getBoundingClientRect();
      if (!b.width || !b.height) continue;
      if (b.bottom < 0 || b.top > window.innerHeight || b.right < 0 || b.left > window.innerWidth) continue;
      out.push({ l: b.left, t: b.top, r: b.right, b: b.bottom, w: weightOf(e), hot: isHot(e) });
    }
    return out;
  }

  /* بحث شبكي: بنجرّب مواضع كتير ونختار أقل تداخل موزون، مع تفضيل القريب
     من الماسكوت عشان تفضل بالونة بتتكلم منه */
  function placeBalloon() {
    if (!balloon) return;
    var w = balloon.offsetWidth, h = balloon.offsetHeight;
    var vw = window.innerWidth, vh = window.innerHeight, m = 8;
    var fab = document.querySelector('.ai-fab');
    var f = fab ? fab.getBoundingClientRect() : { left: vw - 70, right: vw - 12, top: vh - 80, bottom: vh - 22, width: 58, height: 58 };
    var ax = f.left + f.width / 2, ay = f.top + f.height / 2;
    var targets = collectTargets();
    targets.push({ l: f.left, t: f.top, r: f.right, b: f.bottom, w: 8, hot: true });  /* الماسكوت نفسه */
    var top = 62;                        /* تحت النافبار الثابت */
    var best = null, bestScore = Infinity;
    for (var y = top; y + h <= vh - m; y += 24) {
      for (var x = m; x + w <= vw - m; x += 24) {
        var area = 0, count = 0;
        for (var i = 0; i < targets.length; i++) {
          var t = targets[i];
          var ox = Math.min(x + w, t.r) - Math.max(x, t.l);
          var oy = Math.min(y + h, t.b) - Math.max(y, t.t);
          if (ox > 0 && oy > 0) { area += ox * oy * t.w; if (t.hot) count++; }
        }
        var dx = (x + w / 2) - ax, dy = (y + h / 2) - ay;
        /* الأولوية: صفر تداخل، وبعده أقل مساحة تداخل، وبعده الأقرب للماسكوت */
        var score = count * 1e9 + area * 1e3 + Math.sqrt(dx * dx + dy * dy);
        if (score < bestScore) { bestScore = score; best = { left: x, top: y }; }
      }
    }
    if (!best) best = { left: Math.max(m, Math.min(vw - w - m, ax - w / 2)), top: Math.max(top, f.top - h - 14) };
    balloon.style.left = Math.round(best.left) + 'px';
    balloon.style.top = Math.round(best.top) + 'px';
    balloon.classList.toggle('tail-t', best.top < f.top);
    /* لو البالونة بعيدة عن الماسكوت مفيش ديل — الديل بيوهم إنها طالعة منه */
    var far = Math.hypot((best.left + w / 2) - ax, (best.top + h) - f.top) > 260;
    balloon.classList.toggle('no-tail', far);
  }

  function showBalloon(text, fid) {
    css();
    hideBalloon();
    balloon = el('div', 'vg-bub');
    balloon.setAttribute('role', 'dialog');
    balloon.setAttribute('aria-label', 'تلميح من فولت');
    balloon.innerHTML =
      '<div class="vg-bub-head">' +
        '<span class="vg-bub-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3.2 13.9 9l5.8 1.9-5.8 1.9L12 18.6 10.1 12.8 4.3 10.9 10.1 9Z"/></svg></span>' +
        '<span class="vg-bub-k">فولت</span>' +
        '<button class="vg-bub-x" type="button" aria-label="إغلاق">✕</button>' +
      '</div>' +
      '<p class="vg-bub-txt"></p>' +
      '<div class="vg-bub-acts">' +
        '<button class="vg-b vg-ask" type="button">اسأل فولت</button>' +
        '<button class="vg-b vg-ok" type="button">تمام، فهمت</button>' +
      '</div>';
    balloon.querySelector('.vg-bub-txt').textContent = text;
    balloon.querySelector('.vg-bub-x').addEventListener('click', hideBalloon);
    balloon.querySelector('.vg-ok').addEventListener('click', hideBalloon);
    balloon.querySelector('.vg-ask').addEventListener('click', function () { askVolt(); });
    document.body.appendChild(balloon);
    document.body.classList.add('vg-bub-on');
    placeBalloon();
    requestAnimationFrame(function () { if (balloon) balloon.classList.add('on'); });
    if (fid) markSeen(fid, 'enter');
    window.addEventListener('resize', placeBalloon);
    window.addEventListener('scroll', placeBalloon, { passive: true });
  }

  function hideBalloon() {
    window.removeEventListener('resize', placeBalloon);
    window.removeEventListener('scroll', placeBalloon);
    if (balloon && balloon.parentNode) balloon.parentNode.removeChild(balloon);
    balloon = null;
    document.body.classList.remove('vg-bub-on');
  }

  /* ====================================================== B: شريط المرشد */
  function buildBar() {
    var b = el('div', 'vg-bar');
    b.setAttribute('role', 'status');
    b.setAttribute('aria-live', 'polite');
    b.innerHTML =
      '<span class="vg-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3.2 13.9 9l5.8 1.9-5.8 1.9L12 18.6 10.1 12.8 4.3 10.9 10.1 9Z"/></svg></span>' +
      '<p class="vg-txt"></p>' +
      '<div class="vg-acts">' +
        '<button class="vg-b vg-more" type="button">الشرح كامل</button>' +
        '<button class="vg-b vg-ask" type="button">اسأل فولت</button>' +
        '<a class="vg-link" href="' + KEY_URL + '" target="_blank" rel="noopener noreferrer" hidden>افتح صفحة المفتاح</a>' +
        '<button class="vg-b vg-x" type="button" aria-label="إغلاق التلميح" title="إغلاق">✕</button>' +
        '<button class="vg-b vg-ok" type="button">تمام، فهمت</button>' +
      '</div>';
    b.querySelector('.vg-x').addEventListener('click', closeBar);
    b.querySelector('.vg-ok').addEventListener('click', closeBar);
    b.querySelector('.vg-ask').addEventListener('click', function () { askVolt(); });
    b.querySelector('.vg-more').addEventListener('click', function () { openSheet(); });
    return b;
  }

  /* ارتفاع .dock بيزيد قد الشريط، وبناخد الزيادة من الهامش اللي فوقه
     عشان الصفحة اللي تحته ماتتحركش */
  function fitDock() {
    if (!dockEl) return;
    var h1 = dockEl.offsetHeight;
    var grow = h1 - dockH;
    var mt = dockMt - Math.max(0, grow);
    dockEl.style.marginTop = Math.max(0, Math.round(mt)) + 'px';
  }

  function showBar(text, wide) {
    if (!text) return;
    css();
    var dock = document.querySelector('.dock');
    if (!dock) return;
    if (dockEl && dockEl !== dock) restoreDock();
    if (!dockEl) {
      dockH = dock.offsetHeight;
      dockMt = parseFloat(getComputedStyle(dock).marginTop) || 0;
    }
    dockEl = dock;
    if (!bar) bar = buildBar();
    bar.classList.toggle('wide', !!wide);
    bar.querySelector('.vg-txt').textContent = text;
    bar.querySelector('.vg-link').hidden = true;
    if (!bar.parentNode) dock.appendChild(bar);
    dock.classList.add('vg-on');
    fitDock();
    var on = document.querySelectorAll('.vg-askbtn.on');
    for (var i = 0; i < on.length; i++) on[i].classList.remove('on');
    if (current && current.el) {
      var mine = current.el.querySelector('.vg-askbtn');
      if (mine) mine.classList.add('on');
    }
  }

  function showKeyNotice() {
    if (!bar) return;
    bar.classList.add('wide');
    bar.querySelector('.vg-txt').textContent =
      'مفيش مفتاح Gemini متسجل على الجهاز ده. حط مفتاحك من صفحة المفتاح، وارجع اضغط «اسأل فولت» تاني.';
    var link = bar.querySelector('.vg-link');
    link.hidden = false;
    link.href = KEY_URL;
    fitDock();
  }

  function restoreDock() {
    if (dockEl) {
      dockEl.classList.remove('vg-on');
      dockEl.style.marginTop = '';
    }
    dockEl = null; dockH = 0; dockMt = 0;
  }

  function closeBar() {
    if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
    restoreDock();
    var on = document.querySelectorAll('.vg-askbtn.on');
    for (var i = 0; i < on.length; i++) on[i].classList.remove('on');
  }

  /* ================================================== C: الشرح التفصيلي */
  function openSheet() {
    if (!current || !current.el) return;
    css();
    closeSheet();
    closeBar();          /* الشرح بقى في الشيت، فالشريط مبيفضلش مكرر وراه */
    var d = stepData(current.el);
    var phEl = current.el.closest('.phase');
    var phName = phEl ? txt(phEl.querySelector('.phase-head h3')) : '';
    var body = '';
    if (d.desc) body += '<p class="vg-sheet-desc">' + esc(d.desc) + '</p>';
    d.lines.forEach(function (l) { body += '<p>' + esc(l) + '</p>'; });
    if (!body) body = '<p class="vg-sheet-desc">الخطوة دي ملهاش شرح مكتوب لسه.</p>';

    veil = el('div', 'vg-veil');
    sheet = el('div', 'vg-sheet');
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-label', 'شرح الخطوة');
    sheet.innerHTML =
      '<div class="vg-sheet-grab" aria-hidden="true"><i></i></div>' +
      '<div class="vg-sheet-h"><h3>' + esc(d.title) + (phName ? '<span style="display:block;font-size:11.5px;font-weight:600;color:#8fa2ba;margin-top:3px">' + esc(phName) + '</span>' : '') + '</h3>' +
        '<button class="vg-b vg-x" type="button" aria-label="إغلاق">✕</button></div>' +
      '<div class="vg-sheet-body">' + body + '</div>' +
      '<div class="vg-sheet-foot">' +
        '<button class="vg-b vg-ask" type="button">اسأل فولت عن الخطوة</button>' +
        '<button class="vg-b vg-ok" type="button" data-open-step>افتح الخطوة</button>' +
      '</div>';
    document.body.appendChild(veil);
    document.body.appendChild(sheet);
    veil.addEventListener('click', closeSheet);
    sheet.querySelector('.vg-x').addEventListener('click', closeSheet);
    sheet.querySelector('.vg-ask').addEventListener('click', function () { closeSheet(); askVolt(); });
    sheet.querySelector('[data-open-step]').addEventListener('click', function () {
      closeSheet();
      var head = current && current.el ? current.el.querySelector('.s-head') : null;
      if (head) { head.click(); current.el.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' }); }
    });
    dragSheet();
    requestAnimationFrame(function () { if (veil) veil.classList.add('on'); if (sheet) sheet.classList.add('on'); });
    document.addEventListener('keydown', onKey);
  }

  function dragSheet() {
    var grab = sheet.querySelector('.vg-sheet-grab');
    var startY = 0, dy = 0, dragging = false;
    function down(e) {
      dragging = true; startY = (e.touches ? e.touches[0].clientY : e.clientY); dy = 0;
      sheet.style.transition = 'none';
      document.addEventListener('pointermove', move);
      document.addEventListener('pointerup', up);
    }
    function move(e) {
      if (!dragging) return;
      dy = Math.max(0, (e.touches ? e.touches[0].clientY : e.clientY) - startY);
      sheet.style.transform = 'translateY(' + dy + 'px)';
    }
    function up() {
      if (!dragging) return;
      dragging = false;
      sheet.style.transition = '';
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      if (dy > 90) { closeSheet(); return; }
      sheet.style.transform = '';
    }
    grab.addEventListener('pointerdown', down);
  }

  function onKey(e) { if (e.key === 'Escape' || e.key === 'Esc') { closeSheet(); hideBalloon(); } }

  function closeSheet() {
    document.removeEventListener('keydown', onKey);
    if (sheet) {
      sheet.classList.remove('on');
      var s = sheet; setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, reduced() ? 0 : 260);
      sheet = null;
    }
    if (veil) { var v = veil; v.classList.remove('on'); setTimeout(function () { if (v.parentNode) v.parentNode.removeChild(v); }, reduced() ? 0 : 200); veil = null; }
  }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }

  /* ============================================== اسأل فولت (المساعد الحالي) */
  function contextQuestion() {
    var f = txt(document.querySelector('.fh-title'));
    var phEl = (current && current.el) ? current.el.closest('.phase') : null;
    var ph = phEl ? txt(phEl.querySelector('.phase-head h3')) : '';
    var d = (current && current.el) ? stepData(current.el) : { title: '', all: [] };
    var q = 'أنا في مجال «' + f + '»';
    if (ph) q += '، المرحلة «' + ph + '»';
    if (d.title) q += '، الخطوة «' + d.title + '»';
    q += '.';
    if (d.all.length) q += ' ' + d.all[0];
    q += ' اشرحها لي بمثال عملي في ٥ سطور.';
    return q;
  }

  function askVolt() {
    if (!hasKey()) { showKeyNotice(); return; }
    var q = contextQuestion();
    var fab = document.querySelector('.ai-fab');
    if (!fab) { showKeyNotice(); return; }
    hideBalloon();
    fab.click();
    later(function () {
      var askBtn = document.querySelector('.ai-bub [data-bub="ask"]');
      var openBtn = document.querySelector('.ai-bub [data-bub="open"]');
      if (askBtn) askBtn.click(); else if (openBtn) openBtn.click();
      later(function () {
        var inp = document.getElementById('aiInput');
        var form = document.getElementById('aiForm');
        if (!inp || !form) return;
        inp.value = q;
        form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
        closeBar();
      }, 220);
    }, 120);
  }

  /* ================================================================ التركيب */
  function fieldFromHash() {
    var m = /^#\/f\/([A-Za-z0-9_-]+)(?:\/([^/?#]+))?(?:\/([^/?#]+))?/.exec(location.hash || '');
    if (!m) return null;
    var tab = m[2] || '';
    if (tab && tab !== 'roadmap' && !/^stage-\d+$/.test(tab)) return null;
    return { id: m[1] };
  }

  function addAskBtn(stepEl) {
    if (!stepEl || stepEl.querySelector('.vg-askbtn')) return;
    var body = stepEl.querySelector('.s-body');
    if (!body) return;
    stepEl.classList.add('vg-step');
    var b = el('button', 'vg-askbtn', '؟');
    b.type = 'button';
    b.setAttribute('aria-label', 'تلميح عن الخطوة: ' + txt(stepEl.querySelector('.s-title')));
    b.setAttribute('title', 'تلميح عن الخطوة');
    b.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      current = { el: stepEl, fieldId: current ? current.fieldId : '' };
      showBar(wideText(stepData(stepEl)), true);
    });
    body.appendChild(b);
  }

  function mount() {
    hideBalloon();
    closeBar();
    var f = fieldFromHash();
    if (!f) return;
    var dock = document.querySelector('.dock');
    var steps = document.querySelectorAll('.step');
    if (!dock || !steps.length) return;

    for (var i = 0; i < steps.length; i++) addAskBtn(steps[i]);

    /* ٢) أول خطوة → شريط المرشد (مرة واحدة لكل مجال) */
    if (!seen(f.id, 'step')) {
      var head = steps[0].querySelector('.s-head');
      if (head) head.addEventListener('click', function () {
        if (seen(f.id, 'step')) return;
        markSeen(f.id, 'step');
        later(function () {
          current = { el: steps[0], fieldId: f.id };
          showBar(barText(stepData(steps[0])), false);
        }, 70);
      });
    }

    /* ١) أول دخول للمجال → بالونة من الماسكوت (مرة واحدة لكل مجال) */
    if (!seen(f.id, 'enter')) {
      current = { el: steps[0], fieldId: f.id };
      showBalloon(fieldText(stepData(steps[0])), f.id);
    }
  }

  function boot() {
    css();
    hideBalloon();
    closeBar();
    var route = location.hash;
    (function attempt(n) {
      if (location.hash !== route) return;
      if (!fieldFromHash()) return;
      if (document.querySelector('.dock') && document.querySelectorAll('.step').length) { mount(); return; }
      if (n > 0) later(function () { attempt(n - 1); }, 220);
    })(12);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('hashchange', function () { later(boot, 30); });
  window.addEventListener('resize', function () {
    if (dockEl) { var h = dockEl.offsetHeight; if (h) fitDock(); }
  });

  window.VHVoltGuide = { mount: mount, bar: showBar, wide: function () { if (current) showBar(wideText(stepData(current.el)), true); }, sheet: openSheet, balloon: function () { if (current) showBalloon(fieldText(stepData(current.el)), ''); }, close: function () { closeBar(); hideBalloon(); closeSheet(); } };
})();
