/* ============================================================
   VoltHub — «دليل إنك قادر» · واجهة الكارت
   ------------------------------------------------------------
   ملف مستقل بالكامل: بيقرا بياناته من data/proofs.js، بيرسم نفسه
   آخر كل مرحلة، وبيحفظ التسجيل في localStorage.

   • مفيش أي تعديل على app.js: بيتابع الـhashchange والـDOM بـMutationObserver.
   • الشهادة: بيروح لـ pages/verify.html ويحوّل شريط النسبة لبلوك قدرات
     (بيقرا field id من data-fid على كارت الشهادة).
   • المراحل اللي دليلها لسه بيتكتب (Tier C): كارت معلومات بس، من غير أي إجراء.

   مفتاح التخزين: volthub.proofs.v1
   ============================================================ */
(function () {
  'use strict';

  var D = window.VOLTHUB_PROOFS;
  if (!D) return;

  var LS = 'volthub.proofs.v1';
  var SEEN = new WeakSet();

  /* ---------- تخزين ---------- */
  function load() {
    try {
      var raw = localStorage.getItem(LS);
      if (!raw) return {};
      var p = JSON.parse(raw);
      if (p && typeof p === 'object' && p.__volthub === 2) p = p.data;
      return (p && typeof p === 'object') ? p : {};
    } catch (e) { return {}; }
  }
  function save(all) {
    try { localStorage.setItem(LS, JSON.stringify({ __volthub: 2, t: Date.now(), data: all })); return true; }
    catch (e) { return false; }
  }
  var STATE = load();
  /* الكارت بيبدأ مقفول في كل المراحل. اللي بيفتحه ضغطة المستخدم، وبنفتكرها
     عشان إعادة الرسم (بعد اختيار طريقة التسجيل) ما تقفلوش في وشّه. */
  var OPEN = {};
  function rec(fid, pi) { return STATE[fid + ':' + pi] || null; }
  function put(fid, pi, obj) {
    var k = fid + ':' + pi;
    STATE[k] = obj;
    save(STATE);
    try { window.dispatchEvent(new CustomEvent('vhproofchange', { detail: { key: k, rec: obj } })); } catch (e) {}
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function arNum(n) {
    return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
  }
  function fmtDate(ts) {
    try {
      var d = new Date(ts);
      var m = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
      return arNum(d.getDate()) + ' ' + m[d.getMonth()] + ' ' + arNum(d.getFullYear());
    } catch (e) { return ''; }
  }
  function isUrl(v) { return /^https?:\/\/[^\s.]+\.[^\s]{2,}$/i.test(String(v || '').trim()); }

  var ICON = {
    shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2 19 6v5.2c0 4.4-3 7.5-7 8.8-4-1.3-7-4.4-7-8.8V6z"/><path d="M9.3 12.1l1.9 1.9 3.7-3.9"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5 9.5 18 20 6.5"/></svg>',
    warn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6 20 6.8v5c0 4.6-3.3 7.8-8 9.4-4.7-1.6-8-4.8-8-9.4v-5z"/><path d="M12 8.4v4.2M12 15.8h.01"/></svg>',
    pen: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4l10-10-4-4L4 16z"/><path d="M13.5 5.5 18 10"/></svg>'
  };

  /* ---------- CSS ---------- */
  function css() {
    if (document.getElementById('prfCSS')) return;
    var st = document.createElement('style');
    st.id = 'prfCSS';
    st.textContent = [
      '.prf{margin:16px 0 4px;border-radius:20px;overflow:hidden;position:relative;',
      'border:1px solid rgba(167,139,250,.32);',
      'background:radial-gradient(120% 90% at 88% -20%,rgba(124,58,237,.22),transparent 58%),radial-gradient(90% 70% at 4% 110%,rgba(0,212,232,.10),transparent 60%),linear-gradient(180deg,rgba(255,255,255,.055),rgba(255,255,255,.018))}',
      '.prf::before{content:"";position:absolute;inset:0 0 auto 0;height:2px;background:linear-gradient(90deg,transparent,#a78bfa,#00d4e8,transparent);opacity:.8}',
      '.prf-h{display:flex;align-items:center;gap:11px;flex-wrap:wrap;padding:15px 16px 0}',
      '.prf-ic{width:36px;height:36px;flex:0 0 auto;border-radius:11px;display:grid;place-items:center;background:linear-gradient(150deg,#8b5cf6,#6d28d9);box-shadow:0 12px 26px -14px rgba(139,92,246,.95),inset 0 1px 0 rgba(255,255,255,.3)}',
      '.prf-ic svg{width:18px;height:18px;fill:none;stroke:#fff;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}',
      '.prf-ht{flex:1;min-width:150px}',
      '.prf-ht h4{margin:0;font-size:1.02rem;font-weight:900;color:var(--text,#f2f0ff);line-height:1.4}',
      '.prf-ht p{margin:2px 0 0;font-size:.76rem;line-height:1.7;color:var(--muted,#b9b2dc)}',
      '.prf-chip{display:inline-flex;align-items:center;gap:5px;font-size:.68rem;font-weight:800;padding:4px 10px;border-radius:999px;color:#d8ccff;background:rgba(124,58,237,.16);border:1px solid rgba(167,139,250,.32);white-space:nowrap}',
      '.prf-chip.cy{color:#a9ecf7;background:rgba(0,212,232,.10);border-color:rgba(0,212,232,.28)}',
      '.prf-chip.ok{color:#86efac;background:rgba(74,222,128,.10);border-color:rgba(74,222,128,.28)}',
      '.prf-chip.mut{color:var(--muted,#b9b2dc);background:rgba(255,255,255,.05);border-color:var(--line,rgba(255,255,255,.12))}',
      '.prf-b{padding:12px 16px 16px}',
      '.prf-lab{font-size:.7rem;font-weight:900;color:#c4b5fd;margin:12px 0 6px;display:flex;align-items:center;gap:6px}',
      '.prf-lab:first-child{margin-top:0}',
      '.prf-lab::before{content:"";width:6px;height:6px;border-radius:50%;background:#a78bfa;box-shadow:0 0 8px #a78bfa}',
      '.prf-task{margin:0;font-size:.9rem;line-height:1.85;color:var(--text,#f2f0ff)}',
      '.prf-meta{display:flex;gap:6px;flex-wrap:wrap;margin-top:9px}',
      '.prf-chk{display:flex;gap:10px;align-items:flex-start;padding:9px 11px;border-radius:12px;margin-bottom:6px;cursor:pointer;',
      'background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.07);transition:border-color .15s,background .15s}',
      '.prf-chk:hover{border-color:rgba(167,139,250,.34)}',
      '.prf-chk .bx{width:18px;height:18px;flex:0 0 auto;border-radius:6px;border:1.6px solid rgba(255,255,255,.24);margin-top:2px;display:grid;place-items:center}',
      '.prf-chk .bx svg{width:11px;height:11px;fill:none;stroke:#fff;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round;opacity:0}',
      '.prf-chk.on{background:rgba(124,58,237,.12);border-color:rgba(167,139,250,.34)}',
      '.prf-chk.on .bx{background:linear-gradient(150deg,#8b5cf6,#6d28d9);border-color:transparent}',
      '.prf-chk.on .bx svg{opacity:1}',
      '.prf-chk .tx{font-size:.82rem;line-height:1.7;color:var(--muted,#b9b2dc)}',
      '.prf-chk.on .tx{color:var(--text,#f2f0ff)}',
      '.prf-hint{display:block;font-size:.72rem;color:rgba(185,178,220,.62);margin-top:2px;font-weight:700}',
      '.prf-rec{margin-top:14px;padding-top:12px;border-top:1px dashed rgba(255,255,255,.10)}',
      '.prf-seg{display:flex;gap:4px;padding:3px;border-radius:11px;background:rgba(255,255,255,.04);border:1px solid var(--line,rgba(255,255,255,.12));width:fit-content;margin-bottom:8px}',
      '.prf-seg button{border:0;background:transparent;color:var(--muted,#b9b2dc);font:inherit;font-size:.74rem;font-weight:800;padding:5px 11px;border-radius:8px;cursor:pointer}',
      '.prf-seg button.on{background:linear-gradient(150deg,#8b5cf6,#6d28d9);color:#fff;box-shadow:0 8px 18px -12px rgba(139,92,246,.9)}',
      '.prf-row{display:flex;gap:7px}',
      '.prf-in{flex:1;min-width:0;height:40px;border-radius:11px;border:1px solid var(--line,rgba(255,255,255,.12));background:rgba(4,7,12,.55);color:var(--text,#f2f0ff);padding:0 12px;font:inherit;font-size:.8rem;direction:ltr;text-align:left}',
      '.prf-in::placeholder{color:rgba(185,178,220,.45)}',
      '.prf-btn{height:40px;padding:0 16px;border-radius:11px;border:0;font:inherit;font-size:.8rem;font-weight:900;cursor:pointer;',
      'background:linear-gradient(150deg,#00d4e8,#0891b2);color:#04222a;box-shadow:0 12px 26px -16px rgba(0,212,232,.9),inset 0 1px 0 rgba(255,255,255,.4)}',
      '.prf-btn.vio{background:linear-gradient(150deg,#8b5cf6,#6d28d9);color:#fff;box-shadow:0 12px 26px -16px rgba(139,92,246,.95),inset 0 1px 0 rgba(255,255,255,.3)}',
      '.prf-btn:disabled{opacity:.45;cursor:default;box-shadow:none}',
      '.prf-note{margin:8px 0 0;font-size:.72rem;line-height:1.75;color:rgba(185,178,220,.62);font-weight:700}',
      '.prf-err{color:#fca5a5}',
      '.prf-gates{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin-top:13px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07)}',
      '.prf-gate{display:inline-flex;align-items:center;gap:6px;font-size:.72rem;font-weight:800;padding:4px 10px;border-radius:999px;color:var(--muted,#b9b2dc);background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08)}',
      '.prf-gate.ok{color:#86efac;background:rgba(74,222,128,.10);border-color:rgba(74,222,128,.28)}',
      '.prf-gate.no{color:rgba(185,178,220,.75)}',
      '.prf-gtxt{font-size:.74rem;line-height:1.7;color:var(--muted,#b9b2dc);flex:1;min-width:170px}',
      '.prf-stuck{margin-top:10px;border:1px solid rgba(255,255,255,.10);background:rgba(255,255,255,.03);color:var(--muted,#b9b2dc);font:inherit;font-size:.74rem;font-weight:800;padding:8px 12px;border-radius:10px;cursor:pointer}',
      '.prf-stuck:hover{border-color:rgba(0,212,232,.4);color:#a9ecf7}',
      '.prf-sf{display:flex;gap:9px;align-items:flex-start;margin-top:12px;padding:10px 12px;border-radius:12px;background:rgba(255,217,138,.07);border:1px solid rgba(255,217,138,.22)}',
      '.prf-sf svg{width:15px;height:15px;flex:0 0 auto;margin-top:3px;fill:none;stroke:#ffd98a;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}',
      '.prf-sf p{margin:0;font-size:.74rem;line-height:1.75;color:#e8d7ab}',
      '.prf-done{display:flex;align-items:center;gap:11px;flex-wrap:wrap;padding:14px 16px}',
      '.prf-done .tk{width:32px;height:32px;border-radius:10px;display:grid;place-items:center;background:rgba(74,222,128,.14);border:1px solid rgba(74,222,128,.32)}',
      '.prf-done .tk svg{width:15px;height:15px;fill:none;stroke:#4ade80;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}',
      '.prf-done .dt{flex:1;min-width:140px}',
      '.prf-done .dt b{display:block;font-size:.86rem;color:var(--text,#f2f0ff);font-weight:900}',
      '.prf-done .dt span{display:block;font-size:.72rem;color:var(--muted,#b9b2dc);margin-top:1px;word-break:break-word}',
      '.prf-edit{border:1px solid rgba(255,255,255,.12);background:transparent;color:var(--muted,#b9b2dc);font:inherit;font-size:.72rem;font-weight:800;padding:6px 11px;border-radius:9px;cursor:pointer}',
      '.prf-pend{padding:0 16px 16px}',
      '.prf-pend p{margin:0;font-size:.82rem;line-height:1.8;color:var(--muted,#b9b2dc)}',
      '.prf-flash{animation:prfFlash 1.6s ease}',
      '@keyframes prfFlash{0%,100%{box-shadow:none}18%{box-shadow:0 0 0 3px rgba(0,212,232,.55)}55%{box-shadow:0 0 0 3px rgba(0,212,232,.22)}}',
      /* الشهادة */
      '.prf-cap{margin:14px auto 0;max-width:360px;text-align:start}',
      '.prf-cap .t{font-size:.68rem;font-weight:900;color:#b9b2dc;letter-spacing:.02em;margin-bottom:7px;text-align:center}',
      '.prf-cap .s{display:flex;gap:8px;align-items:flex-start;padding:7px 10px;border-radius:11px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);margin-bottom:5px}',
      '.prf-cap .s svg{width:13px;height:13px;flex:0 0 auto;margin-top:3px;fill:none;stroke:#67e8f9;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}',
      '.prf-cap .s b{font-size:.78rem;font-weight:800;color:#f2f0ff;line-height:1.6}',
      '.prf-b[hidden],.prf-pend[hidden]{display:none!important}',
      /* الكارت بيبدأ مقفول — الهيدر هو الزرار */
      '.prf-h{cursor:pointer;user-select:none;-webkit-user-select:none}',
      '.prf-h:hover .prf-ht h4{color:#fff}',
      '.prf-h:focus-visible{outline:2px solid rgba(167,139,250,.55);outline-offset:3px;border-radius:14px}',
      '.prf:not(.prf-open) .prf-h{padding-bottom:15px}',
      '.prf-open .prf-h{padding-bottom:0}',
      '.prf-chev{width:26px;height:26px;flex:0 0 auto;margin-inline-start:auto;border-radius:9px;display:grid;place-items:center;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.10);color:var(--muted,#b9b2dc);transition:transform .22s,background .2s,color .2s}',
      '.prf-chev svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}',
      '.prf-h:hover .prf-chev{background:rgba(167,139,250,.18);color:#d8ccff}',
      '.prf-open .prf-chev{transform:rotate(180deg)}',
      '@media(max-width:560px){.prf{border-radius:16px}.prf-h{padding:13px 13px 0}.prf-b{padding:11px 13px 14px}.prf-row{flex-direction:column}.prf-btn{width:100%}.prf-seg{width:100%;justify-content:space-between}}'
    ].join('');
    document.head.appendChild(st);
  }

  /* ---------- بوابات المرحلة ---------- */
  function examState(fid, pi) {
    var X = window.VOLTHUB_EXAMS;
    if (!X || !X.hasStage || !X.hasStage(fid, pi)) return { has: false, ok: false };
    var ok = false;
    try { ok = !!X.stagePassed(fid, pi); } catch (e) {}
    return { has: true, ok: ok, pass: (X.STAGE_PASS || 4), n: (X.STAGE_N || 5) };
  }
  function gatesHTML(fid, pi, r) {
    var ex = examState(fid, pi);
    var proofOk = !!(r && r.done);
    var examChip = ex.has
      ? '<span class="prf-gate ' + (ex.ok ? 'ok' : 'no') + '">' + (ex.ok ? '✓' : '○') + ' الاختبار ' + arNum(ex.pass) + '/' + arNum(ex.n) + '</span>'
      : '<span class="prf-gate no">○ مفيش اختبار للمرحلة دي</span>';
    var proofChip = '<span class="prf-gate ' + (proofOk ? 'ok' : 'no') + '">' + (proofOk ? '✓' : '○') + ' الدليل</span>';
    var txt;
    if (!ex.has) txt = 'المرحلة دي ملهاش اختبار، فالدليل هو البوابة: مفيش شهادة من غير مخرج مسجّل.';
    else if (ex.ok && proofOk) txt = 'المرحلة مكتملة: المعرفة والقدرة الاتنين مقفولين.';
    else if (ex.ok) txt = 'الاختبار خلص — فاضل الدليل. الشهادة بتفتح لما الاتنين يبقوا أخضر.';
    else if (proofOk) txt = 'الدليل جاهز — فاضل الاختبار. الاتنين مطلوبين للشهادة.';
    else txt = 'الاتنين مطلوبين للشهادة: الاختبار بيقفل المعرفة، والدليل بيقفل القدرة.';
    return '<div class="prf-gates">' + examChip + '<span style="color:rgba(185,178,220,.5)">+</span>' + proofChip +
      '<span class="prf-gtxt">' + esc(txt) + '</span></div>';
  }

  /* ---------- جسم الكارت ---------- */
  function checksHTML(p, r) {
    var on = (r && r.c) || [];
    return p.ch.map(function (c, i) {
      var hint = (i === 0 && p.hint) ? '<span class="prf-hint">' + esc(p.hint) + '</span>' : '';
      return '<div class="prf-chk' + (on[i] ? ' on' : '') + '" data-ci="' + i + '" role="checkbox" tabindex="0" aria-checked="' + (on[i] ? 'true' : 'false') + '">' +
        '<span class="bx">' + ICON.check + '</span>' +
        '<span class="tx">' + esc(c) + hint + '</span></div>';
    }).join('');
  }

  function bodyHTML(fid, pi, p, r, open) {
    var ev = (r && r.ev) || p.ev;
    var link = (r && r.v) || '';
    var seg = [['link', 'لينك'], ['file', 'ملف/صورة'], ['tick', 'عملته على جهازي']].map(function (o) {
      return '<button type="button" data-ev="' + o[0] + '"' + (ev === o[0] ? ' class="on"' : '') + '>' + o[1] + '</button>';
    }).join('');
    var row;
    if (ev === 'tick') {
      row = '<div class="prf-row"><button class="prf-btn vio" data-go="1">أكّد إنك عملته</button></div>' +
        '<p class="prf-note">التأكيد بيتحسب «مستوى ثقة ١» — بيدخل تقدّمك، بس مش بيتكتب على الشهادة. لو عايزه عليها، ارفع لينك أو ملف.</p>';
    } else {
      row = '<div class="prf-row"><input class="prf-in" data-link type="url" inputmode="url" placeholder="' +
        (ev === 'file' ? 'https://drive.google.com/… (لينك الملف)' : 'https://github.com/username/project') +
        '" value="' + esc(link) + '" aria-label="لينك الدليل"><button class="prf-btn" data-go="1">سجّل الدليل</button></div>' +
        '<p class="prf-note">' + (ev === 'file'
          ? 'ارفع الملف على Drive أو GitHub وحط اللينك هنا — اللي بيترفع على المنصة بيتقرا ويتقيّم.'
          : 'اللينك بيتفحص: لازم يبدأ بـhttps ويفتح. لينك بايظ = الدليل مش متسجّل.') + '</p>';
    }
    return '<div class="prf-b"' + (open ? '' : ' hidden') + '>' +
      '<div class="prf-lab">المطلوب منك</div>' +
      '<p class="prf-task">' + esc(p.task) + '</p>' +
      '<div class="prf-meta"><span class="prf-chip">المخرج: ' + esc(p.art) + '</span>' +
      '<span class="prf-chip mut">الوقت: ' + esc(p.time) + '</span>' +
      (p.t === 'B' ? '<span class="prf-chip cy">بيئة آمنة</span>' : '') + '</div>' +
      '<div class="prf-lab">قايمة التحقق — راجعها بنفسك قبل ما تسجّل</div>' +
      '<div class="prf-checks">' + checksHTML(p, r) + '</div>' +
      '<div class="prf-rec"><div class="prf-lab">إزاي تسجّل إنك عملته</div>' +
      '<div class="prf-seg">' + seg + '</div>' + row +
      '<p class="prf-err" data-err hidden></p></div>' +
      (p.sf ? '<div class="prf-sf">' + ICON.warn + '<p><b>حدود:</b> ' + esc(p.sf) + '</p></div>' : '') +
      gatesHTML(fid, pi, r) +
      (p.ant ? '<button type="button" class="prf-stuck" data-stuck="1">مش قادر لسه؟ ارجع لخطوة «' + esc(p.ant) + '»</button>' : '') +
      '</div>';
  }

  function cardHTML(fid, pi, p, r) {
    if (r && r.done) {
      var lvl = (r.ev === 'tick' || !r.v) ? 1 : 2;
      return '<div class="prf" data-proof="' + fid + ':' + pi + '">' +
        '<div class="prf-done">' +
        '<span class="tk">' + ICON.check + '</span>' +
        '<div class="dt"><b>المرحلة اتقفلت — الدليل مسجّل</b>' +
        '<span>' + esc(p.art) + ' · ' + esc(fmtDate(r.t)) + (r.v ? ' · ' + esc(r.v) : '') + '</span></div>' +
        '<span class="prf-chip ' + (lvl > 1 ? 'ok' : 'mut') + '">مستوى ثقة ' + arNum(lvl) + '</span>' +
        '<button type="button" class="prf-edit" data-edit="1">' + ICON.pen + ' تعديل</button>' +
        '</div>' + gatesHTML(fid, pi, r) + '</div>';
    }
    var open = !!OPEN[fid + ':' + pi];
    return '<div class="prf' + (open ? ' prf-open' : '') + '" data-proof="' + fid + ':' + pi + '">' +
      headHTML('آخر حاجة في المرحلة — مخرج صغير بإيدك، مش اختيار من متعدد.', '<span class="prf-chip">إجباري للشهادة</span>', open) +
      bodyHTML(fid, pi, p, r, open) + '</div>';
  }

  /* هيدر الكارت: هو الزرار اللي بيفتح ويقفل — بيبدأ مقفول */
  function headHTML(sub, chip, open) {
    return '<div class="prf-h" role="button" tabindex="0" data-prf-toggle aria-expanded="' + (open ? 'true' : 'false') + '">' +
      '<span class="prf-ic">' + ICON.shield + '</span>' +
      '<div class="prf-ht"><h4>دليل إنك قادر</h4><p>' + sub + '</p></div>' +
      chip +
      '<span class="prf-chev" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></span>' +
      '</div>';
  }

  function pendingHTML(fid, pi, pend) {
    var open = !!OPEN[fid + ':' + pi];
    return '<div class="prf' + (open ? ' prf-open' : '') + '" data-proof="' + fid + ':' + pi + '" data-pending="1">' +
      headHTML('المرحلة دي دليلها بيتكتب بإيد واحد متخصص — مش بيتولّد آليًا.', '<span class="prf-chip mut">لسه بيتكتب</span>', open) +
      '<div class="prf-pend"' + (open ? '' : ' hidden') + '><p>المجال ده فيه خطر حقيقي لو اتعمل غلط، فالدليل هنا مش تمرين على النت. لحد ما يتكتب، المرحلة بتتقفل بالاختبار وبس، ومفيش أي مطلوب منك دلوقتي.</p></div>' +
      '</div>';
  }

  /* ---------- التفاعل ---------- */
  /* فتح وقفل كارت «دليل إنك قادر» */
  function bindToggle(el, fid, pi) {
    var h = el.querySelector('[data-prf-toggle]');
    if (!h) return;
    function toggle() {
      var body = el.querySelector('.prf-b') || el.querySelector('.prf-pend');
      var open = body ? !!body.hidden : !el.classList.contains('prf-open');
      if (body) body.hidden = !open;
      el.classList.toggle('prf-open', open);
      h.setAttribute('aria-expanded', open ? 'true' : 'false');
      OPEN[fid + ':' + pi] = open;
    }
    h.addEventListener('click', function (e) { e.preventDefault(); toggle(); });
    h.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); toggle(); }
    });
  }

  function setErr(el, msg) {
    var e = el.querySelector('[data-err]');
    if (!e) return;
    e.textContent = msg || '';
    e.hidden = !msg;
  }

  function bind(el, fid, pi, p) {
    var r = rec(fid, pi);
    bindToggle(el, fid, pi);
    function rerender() {
      var fresh = document.createElement('div');
      fresh.innerHTML = cardHTML(fid, pi, p, rec(fid, pi));
      var node = fresh.firstChild;
      el.parentNode.replaceChild(node, el);
      bind(node, fid, pi, p);
      node.scrollIntoView({ block: 'nearest' });
    }

    el.addEventListener('click', function (e) {
      var chk = e.target.closest('[data-ci]');
      if (chk) {
        var i = +chk.getAttribute('data-ci');
        var cur = rec(fid, pi) || { c: [], ev: p.ev };
        var arr = (cur.c || []).slice();
        arr[i] = !arr[i];
        cur.c = arr; put(fid, pi, cur);
        chk.classList.toggle('on', !!arr[i]);
        chk.setAttribute('aria-checked', arr[i] ? 'true' : 'false');
        return;
      }
      var seg = e.target.closest('[data-ev]');
      if (seg) {
        var cur2 = rec(fid, pi) || { c: [] };
        cur2.ev = seg.getAttribute('data-ev'); put(fid, pi, cur2);
        rerender(); return;
      }
      if (e.target.closest('[data-go]')) {
        var cur3 = rec(fid, pi) || { c: [] };
        var ev = cur3.ev || p.ev;
        if (ev !== 'tick') {
          var inp = el.querySelector('[data-link]');
          var v = inp ? inp.value.trim() : '';
          if (!isUrl(v)) { setErr(el, 'لينك مش صالح — لازم يبدأ بـhttps ويكون فيه دومين.'); if (inp) inp.focus(); return; }
          cur3.v = v;
        } else { cur3.v = ''; }
        cur3.ev = ev; cur3.t = Date.now(); cur3.done = true;
        put(fid, pi, cur3);
        rerender();
        try { el.dispatchEvent(new CustomEvent('vhproofdone', { bubbles: true, detail: { fid: fid, pi: pi } })); } catch (x) {}
        return;
      }
      if (e.target.closest('[data-edit]')) {
        var cur4 = rec(fid, pi) || {};
        cur4.done = false; put(fid, pi, cur4); rerender(); return;
      }
      if (e.target.closest('[data-stuck]')) {
        /* الخطوة اللي الدليل بيقف عندها. ممكن تكون خطوة «مشروع» مش مرسومة
           كـarticle.step، فبننزل للي قبلها، وآخر حل نروح لقسم المرحلة نفسه. */
        var step = null;
        for (var k = (p.an || 0); k >= 0 && !step; k--) {
          step = document.getElementById('step-' + String(fid + ':' + pi + ':' + k).replace(/[^a-zA-Z0-9_-]/g, '-'));
        }
        if (!step) step = el.closest('section.phase');
        if (step) {
          step.scrollIntoView({ behavior: 'smooth', block: 'center' });
          step.classList.remove('prf-flash');
          void step.offsetWidth;
          step.classList.add('prf-flash');
          setTimeout(function () { step.classList.remove('prf-flash'); }, 1800);
        }
      }
    });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        var chk = e.target.closest('[data-ci]');
        if (chk) { e.preventDefault(); chk.click(); }
      }
    });
  }

  /* ---------- التركيب على صفحة المجال ---------- */
  function fieldFromHash() {
    var m = /^#\/f\/([^\/?#]+)/.exec(location.hash || '');
    return m ? decodeURIComponent(m[1]) : '';
  }

  function mount() {
    var fid = fieldFromHash();
    if (!fid) return;
    var secs = document.querySelectorAll('section.phase[id^="stage-"]');
    if (!secs.length) return;
    for (var i = 0; i < secs.length; i++) {
      var sec = secs[i];
      if (SEEN.has(sec)) continue;
      /* رقم المرحلة بناخده من الخطوات نفسها مش من id القسم:
         القسم id="stage-N" بيتكرر في أكتر من عرض، والرقم اللي بيهمنا
         هو اللي في ids الخطوات (programming:2:4). */
      var pi = -1;
      var stepEl = sec.querySelector('article.step[id]');
      if (stepEl) {
        var mStep = /^step-(.+)-(\d+)-(\d+)$/.exec(stepEl.id);
        if (mStep && mStep[1] === fid.replace(/[^a-zA-Z0-9_-]/g, '-')) pi = parseInt(mStep[2], 10);
      }
      if (pi < 0) {
        if (stepEl) { SEEN.add(sec); continue; }   /* قسم بخطوات مش بتاعة مرحلة (دليل تعليمي) */
        pi = parseInt(String(sec.id).slice(6), 10);
      }
      if (!isFinite(pi) || pi < 0) continue;
      var key = fid + ':' + pi;
      if (sec.querySelector('[data-proof="' + key + '"]')) { SEEN.add(sec); continue; }
      var p = D.get(fid, pi);
      var pend = D.pendingOf(fid, pi);
      if (!p && !pend) { SEEN.add(sec); continue; }
      var wrap = document.createElement('div');
      wrap.className = 'prf-slot';
      wrap.innerHTML = p ? cardHTML(fid, pi, p, rec(fid, pi)) : pendingHTML(fid, pi, pend);
      sec.appendChild(wrap);
      SEEN.add(sec);
      if (p) bind(wrap.firstChild, fid, pi, p);
      else bindToggle(wrap.firstChild, fid, pi);
    }
  }

  /* ---------- الشهادة: بلوك القدرات بدل النسبة ---------- */
  function patchCert() {
    var cert = document.querySelector('.vcert[data-fid]');
    if (!cert || cert.getAttribute('data-prf') === '1') return;
    var fid = cert.getAttribute('data-fid') || '';
    var caps = fid ? D.certSkills(fid) : null;
    if (!caps || !caps.length) return;
    var host = cert.querySelector('.vunit') || cert.querySelector('.vname');
    if (!host) return;
    cert.setAttribute('data-prf', '1');
    var old = cert.querySelector('.vprog');
    if (old) old.parentNode.removeChild(old);
    var box = document.createElement('div');
    box.className = 'prf-cap';
    box.innerHTML = '<div class="t">أثبت إنه قادر على</div>' + caps.map(function (c) {
      return '<div class="s">' + ICON.check + '<b>' + esc(c) + '</b></div>';
    }).join('');
    host.parentNode.insertBefore(box, host.nextSibling);
  }

  /* ---------- التشغيل ---------- */
  function boot() {
    css();
    mount();
    patchCert();
    var mo = new MutationObserver(function () { mount(); patchCert(); });
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('hashchange', function () { setTimeout(function () { mount(); patchCert(); }, 30); });
    window.addEventListener('popstate', function () { setTimeout(mount, 30); });
    /* إعادة المحاولة بعد ما الصفحة تخلص رسم (app.js بيرسم بعد hashchange) */
    [120, 400, 900, 1800].forEach(function (t) { setTimeout(function () { mount(); patchCert(); }, t); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
