/* ============================================================
   VoltHub — السببية get / have something done (js/causatives.js)
   ------------------------------------------------------------
   قسم ١  المساعدات والأيقونات
   قسم ٢  القاعدة والفرق في المعنى
   قسم ٣  الأزواج والأمثلة
   قسم ٤  إمتى تستخدم إيه والأخطاء الشائعة
   قسم ٥  التدريب
   قسم ٦  الامتحان
   قسم ٧  النطق
   قسم ٨  التشغيل
   البيانات في data/causatives.js — الملف ده للعرض بس.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- قسم ١: المساعدات والأيقونات ---------- */
  var IC = {
    rule: '<path d="M6 4.6h9.4L20 9.2v10.2A1.6 1.6 0 0 1 18.4 21H6a1.6 1.6 0 0 1-1.6-1.6V6.2A1.6 1.6 0 0 1 6 4.6z"/><path d="M15 4.6v5h5"/><path d="M8.4 13h7M8.4 16.4h4.6"/>',
    scale: '<path d="M12 4.2v15.6M7 19.8h10"/><path d="M5.4 8.4h13.2"/><path d="M5.4 8.4 2.8 14a3 3 0 0 0 5.2 0z"/><path d="M18.6 8.4 16 14a3 3 0 0 0 5.2 0z"/>',
    brush: '<path d="M14.6 3.8l5.6 5.6-8.2 8.2-5.6-5.6z"/><path d="M6.4 12 3.6 20.4 12 17.6"/>',
    tools: '<path d="M14.8 4.4a4.4 4.4 0 0 0 5.6 5.6L9.6 20.8a2.2 2.2 0 0 1-3.1-3.1z"/><path d="M5.2 4.6l3.6 3.6M4 8.2l3.6-3.6"/>',
    scissors: '<circle cx="6.4" cy="17.6" r="2.6"/><circle cx="17.6" cy="17.6" r="2.6"/><path d="M8.2 15.4 18 3.6M15.8 15.4 6 3.6"/>',
    phone: '<rect x="7" y="3" width="10" height="18" rx="2.4"/><path d="M10.6 18.4h2.8"/>',
    car: '<path d="M4 15.4h16M5.4 15.4l1.4-4.8A2 2 0 0 1 8.7 9.2h6.6a2 2 0 0 1 1.9 1.4l1.4 4.8"/><path d="M3.4 15.4h17.2v3.4H3.4z"/><circle cx="7.4" cy="18.8" r="1.4"/><circle cx="16.6" cy="18.8" r="1.4"/>',
    sparkle: '<path d="M12 3.4l1.9 5 5 1.9-5 1.9-1.9 5-1.9-5-5-1.9 5-1.9z"/><path d="M18.4 16.4l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z"/>',
    ac: '<rect x="3.4" y="5.4" width="17.2" height="7.4" rx="2"/><path d="M7 9.2h10M8.4 16.4v1.8M12 16.4v3M15.6 16.4v1.8"/>',
    wrench: '<path d="M15.2 4.4a4.4 4.4 0 0 0 4.4 6.6l-9 9a2.4 2.4 0 0 1-3.4-3.4l9-9"/>',
    washer: '<rect x="4.4" y="3.4" width="15.2" height="17.2" rx="2.4"/><circle cx="12" cy="13.4" r="4.2"/><path d="M7.4 6.8h2.2"/>',
    printer: '<path d="M7 8.4V3.8h10v4.6"/><rect x="3.6" y="8.4" width="16.8" height="7.4" rx="2"/><path d="M7 13.4h10v6.8H7z"/>',
    suit: '<path d="M9 3.6 12 6l3-2.4 3.6 2v14.8H5.4V5.6z"/><path d="M12 6v14.4M9.4 10.4h5.2"/>',
    window: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 4v16M4 12h16"/>',
    bag: '<path d="M5 8.4h14l-1.2 11.2a1.6 1.6 0 0 1-1.6 1.4H7.8a1.6 1.6 0 0 1-1.6-1.4z"/><path d="M8.8 8.4V6.6a3.2 3.2 0 0 1 6.4 0v1.8"/>',
    compass: '<circle cx="12" cy="12" r="8.4"/><path d="M14.8 9.2l-1.6 4-4 1.6 1.6-4z"/>',
    alert: '<path d="M12 4.2 21 19.8H3z"/><path d="M12 9.8v4.4M12 17h.01"/>',
    target: '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="4.4"/><circle cx="12" cy="12" r="1"/>',
    trophy: '<path d="M7.4 4.4h9.2v4.4a4.6 4.6 0 0 1-9.2 0z"/><path d="M7.4 6h-2.6a3.6 3.6 0 0 0 3.6 3.6M16.6 6h2.6a3.6 3.6 0 0 1-3.6 3.6"/><path d="M12 13.4v3.4M8.6 20.4h6.8"/>',
    speaker: '<path d="M4.5 9.5h3L12 5.5v13L7.5 14.5h-3z"/><path d="M15.6 9a4.2 4.2 0 0 1 0 6"/><path d="M18 6.6a7.4 7.4 0 0 1 0 10.8"/>',
    arrow: '<path d="M19.5 12H6"/><path d="M11.5 6.5 6 12l5.5 5.5"/>',
    check: '<path d="M5 12.8 9.6 17.4 19 8"/>',
    cross: '<path d="M6.4 6.4l11.2 11.2M17.6 6.4 6.4 17.6"/>',
    clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3.2 2"/>'
  };
  function icon(name, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (IC[name] || IC.rule) + '</svg>';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function toAr(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* |get| → كلمة متلوّنة. strip() بيشيل الخطين قبل النطق والنسخ. */
  function strip(s) { return String(s == null ? '' : s).replace(/\|/g, ''); }
  function hi(s) {
    return esc(s).replace(/\|([^|]+)\|/g, function (m, tok) {
      var aux = /^(get|gets|got|gotten|getting|have|has|had|having)$/i.test(tok);
      return '<b class="k ' + (aux ? 'k-get' : 'k-v3') + '">' + tok + '</b>';
    });
  }
  function sayBtn(text, cls) {
    var t = strip(text);
    return '<button class="say' + (cls ? ' ' + cls : '') + '" type="button" data-say="' + esc(t) + '"' +
      ' aria-label="اسمع ' + esc(t) + '">' + icon('speaker') + '</button>';
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  var D = window.VH_CAUS;
  if (!D) return;

  /* ---------- قسم ٢: القاعدة والفرق في المعنى ---------- */
  function secOpen(id, ico, title, en, note) {
    return '<section class="sec" id="' + id + '">' +
      '<div class="sec-head">' +
        '<span class="s-ico">' + icon(ico) + '</span>' +
        '<span class="s-tt"><h2>' + esc(title) + '</h2>' +
          (en ? '<span class="en">' + esc(en) + '</span>' : '') + '</span>' +
      '</div>' +
      (note ? '<p class="s-note">' + esc(note) + '</p>' : '');
  }

  function ruleHTML() {
    var r = D.rule;
    var parts = r.formula.parts.map(function (p, i) {
      return (i ? '<span class="f-plus">+</span>' : '') +
        '<span class="f-part f-' + i + '">' + esc(p) + '</span>';
    }).join('');
    return secOpen('rule', r.ico, r.title, r.en, r.note) +
      '<div class="formula">' +
        '<div class="f-line">' + parts + '</div>' +
        '<div class="f-ex"><span class="f-en">' + hi(r.formula.example) + '</span>' + sayBtn(r.formula.example, 'sm') + '</div>' +
        '<div class="f-ar">' + esc(r.formula.exampleAr) + '</div>' +
        '<p class="f-note">' + icon('clock') + esc(r.formula.exampleNote) + '</p>' +
      '</div>' +
      '<ul class="points">' + r.points.map(function (p) {
        return '<li>' + esc(p) + '</li>';
      }).join('') + '</ul>' +
      '<h3 class="sub-h">' + esc(r.tenseTitle) + '</h3>' +
      '<div class="tense">' + r.tense.map(function (t) {
        return '<div class="t-row">' +
          '<span class="t-en">' + hi(t[0]) + '</span>' +
          '<span class="t-tag">' + esc(t[2]) + '</span>' + sayBtn(t[0], 'sm') +
          '<span class="t-ar">' + esc(t[1]) + '</span>' +
        '</div>';
      }).join('') + '</div>' +
      '<h3 class="sub-h">' + esc(r.v3Title) + '</h3>' +
      '<div class="v3">' + r.v3.map(function (v) {
        return '<span class="v3-chip"><span class="v3-en" dir="ltr">' +
          '<b class="en">' + esc(v[0]) + '</b><span class="v3-arr">→</span>' +
          '<i class="en">' + esc(v[1]) + '</i></span><em>' + esc(v[2]) + '</em></span>';
      }).join('') + '</div>' +
      '</section>';
  }

  function meaningHTML() {
    var m = D.meaning;
    return secOpen('meaning', m.ico, m.title, m.en, m.note) +
      '<div class="m-rows">' + m.rows.map(function (row) {
        return '<div class="m-row is-' + row.kind + '">' +
          '<span class="m-tag">' + esc(row.tag) + '</span>' +
          '<div class="m-body">' +
            '<div class="m-en">' + hi(row.form) + sayBtn(row.form, 'sm') + '</div>' +
            '<div class="m-ar">' + esc(row.ar) + '</div>' +
            '<p class="m-sub">' + esc(row.sub) + '</p>' +
          '</div>' +
        '</div>';
      }).join('') + '</div>' +
      '<p class="why-box">' + esc(m.why) + '</p>' +
      '</section>';
  }

  /* ---------- قسم ٣: الأزواج والأمثلة ---------- */
  function pairCard(p) {
    return '<article class="pcard">' +
      '<div class="p-head"><span class="p-ico">' + icon(p.ico) + '</span>' +
        '<h3>' + esc(p.topic) + '</h3></div>' +
      '<div class="p-row is-active">' +
        '<span class="p-lbl-wrap"><span class="p-lbl">أنا عملتها</span></span>' +
        '<span class="p-en">' + hi(p.active.en) + '</span>' + sayBtn(p.active.en, 'sm') +
        '<span class="p-ar">' + esc(p.active.ar) + '</span>' +
      '</div>' +
      '<div class="p-row is-caus">' +
        '<span class="p-lbl-wrap"><span class="p-lbl">خليت حد يعملها</span></span>' +
        '<span class="p-en">' + hi(p.caus.en) + '</span>' + sayBtn(p.caus.en, 'sm') +
        '<span class="p-ar">' + esc(p.caus.ar) + '</span>' +
      '</div>' +
      (p.note ? '<p class="p-note">' + esc(p.note) + '</p>' : '') +
    '</article>';
  }

  function pairsHTML() {
    return secOpen('pairs', 'layers', D.pairsTitle, 'Active vs get it done', D.pairsNote) +
      '<div class="pgrid">' + D.pairs.map(pairCard).join('') + '</div>' +
      '</section>';
  }
  function moreHTML() {
    return secOpen('more', 'layers', D.moreTitle, 'More everyday examples', D.moreNote) +
      '<div class="pgrid">' + D.more.map(pairCard).join('') + '</div>' +
      '</section>';
  }

  /* ---------- قسم ٤: إمتى تستخدم إيه والأخطاء ---------- */
  function chooseHTML() {
    var c = D.choose;
    return secOpen('choose', c.ico, c.title, c.en, c.note) +
      '<div class="crows">' + c.rows.map(function (row) {
        return '<div class="c-row">' +
          '<span class="c-when">' + esc(row.tag) + '</span>' +
          '<div class="c-body">' +
            '<div class="c-form">' + hi(row.form) + '</div>' +
            '<div class="c-ar">' + esc(row.ar) + '</div>' +
            '<p class="c-note">' + esc(row.note) + '</p>' +
          '</div>' +
        '</div>';
      }).join('') + '</div>' +
      '<div class="gh-box"><b>' + esc(c.getVsHave.title) + '</b><p>' + esc(c.getVsHave.body) + '</p></div>' +
      '</section>';
  }

  function mistakesHTML() {
    var m = D.mistakes;
    return secOpen('mistakes', m.ico, m.title, m.en, m.note) +
      '<div class="mks">' + m.items.map(function (it) {
        return '<div class="mk">' +
          '<div class="mk-line is-bad">' + icon('cross', 'mk-i') + '<span class="mk-en">' + hi(it.bad) + '</span></div>' +
          '<div class="mk-line is-good">' + icon('check', 'mk-i') + '<span class="mk-en">' + hi(it.good) + '</span>' + sayBtn(it.good, 'sm') + '</div>' +
          '<p class="mk-why">' + esc(it.why) + '</p>' +
        '</div>';
      }).join('') + '</div>' +
      '</section>';
  }

  /* ---------- قسم ٥: التدريب ---------- */
  function practiceHTML() {
    var p = D.practice;
    return secOpen('practice', p.ico, p.title, p.en, p.note) +
      '<div class="drill-score" id="drillScore"></div>' +
      '<div class="drill">' + p.items.map(function (it, i) {
        return '<div class="d-item" data-i="' + i + '">' +
          '<div class="d-q"><span class="d-n">' + toAr(i + 1) + '</span>' + esc(it.ar) + '</div>' +
          '<div class="d-opts">' + it.opts.map(function (o, k) {
            return '<button class="d-opt" type="button" data-i="' + i + '" data-k="' + k + '">' +
              '<span class="d-k">' + toAr(k + 1) + '</span><span class="en">' + esc(o.t) + '</span></button>';
          }).join('') + '</div>' +
          '<p class="d-why"></p>' +
        '</div>';
      }).join('') + '</div>' +
      '</section>';
  }

  /* ---------- قسم ٦: الامتحان ---------- */
  var EXAM_KEY = 'vh_caus_exam_v1';
  var EX = { items: [], answers: [], idx: 0, done: false };

  function best() {
    try { return JSON.parse(localStorage.getItem(EXAM_KEY) || 'null'); } catch (e) { return null; }
  }
  function saveBest(score, total) {
    var b = best() || { best: 0, tries: 0 };
    b.tries = (b.tries || 0) + 1;
    if (score > (b.best || 0)) b.best = score;
    b.total = total;
    try { localStorage.setItem(EXAM_KEY, JSON.stringify(b)); } catch (e) {}
    return b;
  }

  function examStart() {
    EX.items = shuffle(D.exam.items.map(function (it) {
      var opts = [{ t: it[1][0], ok: true }].concat(it[1].slice(1).map(function (t) { return { t: t }; }));
      return { q: it[0], opts: shuffle(opts), why: it[2] };
    }));
    EX.answers = [];
    EX.idx = 0;
    EX.done = false;
  }

  function examHTML() {
    var e = D.exam;
    return secOpen('exam', e.ico, e.title, e.en, e.note) +
      '<p class="pass-note">' + icon('trophy') + esc(e.passNote) + '</p>' +
      '<div class="xwrap" id="xwrap"></div>' +
      '</section>';
  }

  function examRender() {
    var wrap = $('#xwrap');
    if (!wrap) return;
    var total = EX.items.length;
    var b = best();
    var bestLine = b && b.best ? '<span class="x-best">أفضل نتيجة ليك: <b>' + toAr(b.best) + '</b> من ' + toAr(b.total || total) + '</span>' : '';

    if (!EX.done) {
      var it = EX.items[EX.idx];
      var picked = EX.answers[EX.idx];
      var pct = Math.round(EX.idx / total * 100);
      wrap.innerHTML =
        '<div class="xcard">' +
          '<div class="x-bar"><i style="width:' + pct + '%"></i></div>' +
          '<div class="x-meta"><span class="x-count">سؤال ' + toAr(EX.idx + 1) + ' من ' + toAr(total) + '</span>' + bestLine + '</div>' +
          '<p class="x-q">' + esc(it.q) + '</p>' +
          '<div class="x-opts">' + it.opts.map(function (o, i) {
            return '<button class="x-opt' + (picked === i ? ' on' : '') + '" type="button" data-x="' + i + '">' +
              '<span class="x-k">' + toAr(i + 1) + '</span>' +
              '<span class="x-t en">' + esc(o.t) + '</span></button>';
          }).join('') + '</div>' +
          '<div class="x-foot"><button class="x-btn" type="button" data-xnext ' + (picked == null ? 'disabled' : '') + '>' +
            (EX.idx + 1 === total ? 'خلّص واعرف النتيجة' : 'السؤال اللي بعده') + '</button></div>' +
        '</div>';
      return;
    }

    var score = EX.answers.reduce(function (n, a, i) {
      return n + (a != null && EX.items[i].opts[a].ok ? 1 : 0);
    }, 0);
    var pass = Math.ceil(total * 0.8);
    var ok = score >= pass;
    var nb = saveBest(score, total);
    wrap.innerHTML =
      '<div class="xcard is-done">' +
        '<div class="x-res">' +
          '<div class="x-score ' + (ok ? 'ok' : 'no') + '">' + toAr(score) +
            '<span class="x-of">من</span>' + toAr(total) + '</div>' +
          '<p class="x-verdict">' + (ok
            ? 'نجحت ✓ الصيغة واقفة معاك: get / have + الحاجة + التصريف التالت، والفرق بينها وبين الجملة العادية واضح.'
            : 'محتاج ' + toAr(pass) + ' صح عشان تنجح. شوف تحت إيه اللي غلط، اقرا السبب، وجرّب تاني. المحاولات مفتوحة.') + '</p>' +
          '<span class="x-best">أفضل نتيجة: <b>' + toAr(nb.best) + '</b> من ' + toAr(total) + ' · محاولات: ' + toAr(nb.tries) + '</span>' +
        '</div>' +
        '<div class="x-review">' + EX.items.map(function (it, i) {
          var a = EX.answers[i];
          var right = a != null && it.opts[a].ok;
          var correctText = it.opts.filter(function (o) { return o.ok; })[0].t;
          return '<div class="x-rv ' + (right ? 'good' : 'bad') + '">' +
            '<b>' + toAr(i + 1) + '. ' + esc(it.q) + '</b>' +
            (right ? '<span class="x-yes">✓ إجابتك صح: <i class="en">' + esc(correctText) + '</i></span>'
              : '<span class="x-no">✕ إجابتك: <i class="en">' + esc(a == null ? 'مفيش إجابة' : it.opts[a].t) + '</i></span>' +
                '<span class="x-yes">✓ الصح: <i class="en">' + esc(correctText) + '</i></span>') +
            '<span class="x-why">' + esc(it.why) + '</span>' +
          '</div>';
        }).join('') + '</div>' +
        '<div class="x-foot"><button class="x-btn ghost" type="button" data-xretry>جرّب تاني</button></div>' +
      '</div>';
  }

  /* ---------- قسم ٧: النطق ---------- */
  var voice = null;
  function pickVoice() {
    if (!window.speechSynthesis) return;
    var vs = speechSynthesis.getVoices() || [];
    var en = vs.filter(function (v) { return /^en(-|_|$)/i.test(v.lang); });
    voice = en.find(function (v) { return /google us english|samantha|en-us/i.test(v.name + ' ' + v.lang); }) || en[0] || null;
  }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }

  function say(text, btn) {
    if (!window.speechSynthesis) return;
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(strip(text));
    u.lang = 'en-US';
    u.rate = 0.86;
    if (voice) u.voice = voice;
    if (btn) {
      btn.classList.add('is-on');
      u.onend = u.onerror = function () { btn.classList.remove('is-on'); };
    }
    speechSynthesis.speak(u);
  }

  /* ---------- قسم ٨: التشغيل ---------- */
  function boot() {
    var root = $('#caus');
    if (!root) return;
    root.innerHTML = ruleHTML() + meaningHTML() + pairsHTML() + moreHTML() +
      chooseHTML() + mistakesHTML() + practiceHTML() + examHTML();

    examStart();
    examRender();

    /* التدريب */
    var drill = { done: {}, right: 0 };
    function drillScore() {
      var n = Object.keys(drill.done).length;
      var el = $('#drillScore');
      if (!el) return;
      el.innerHTML = n
        ? 'جاوبت <b>' + toAr(n) + '</b> من <b>' + toAr(D.practice.items.length) + '</b> · صح <b>' + toAr(drill.right) + '</b>'
        : 'لسه ما بدأتش. دوس على أي اختيار وهتعرف على طول.';
    }
    drillScore();

    document.addEventListener('click', function (e) {
      /* النطق */
      var s = e.target.closest('[data-say]');
      if (s) { say(s.getAttribute('data-say'), s); return; }

      /* التدريب */
      var opt = e.target.closest('.d-opt');
      if (opt) {
        var i = +opt.getAttribute('data-i');
        var k = +opt.getAttribute('data-k');
        var item = D.practice.items[i];
        var box = opt.closest('.d-item');
        if (drill.done[i]) return;
        drill.done[i] = true;
        var ok = !!item.opts[k].ok;
        if (ok) drill.right++;
        all('.d-opt', box).forEach(function (b, bi) {
          b.disabled = true;
          if (item.opts[bi].ok) b.classList.add('is-right');
          else if (bi === k) b.classList.add('is-wrong');
        });
        var why = $('.d-why', box);
        if (why) {
          why.className = 'd-why is-on ' + (ok ? 'good' : 'bad');
          why.innerHTML = (ok ? '✓ صح. ' : '✕ لأ. ') + esc(item.why);
        }
        drillScore();
        return;
      }

      /* الامتحان */
      var x = e.target.closest('[data-x]');
      if (x) {
        EX.answers[EX.idx] = +x.getAttribute('data-x');
        examRender();
        return;
      }
      if (e.target.closest('[data-xnext]')) {
        if (EX.answers[EX.idx] == null) return;
        if (EX.idx + 1 >= EX.items.length) { EX.done = true; examRender(); }
        else { EX.idx++; examRender(); }
        return;
      }
      if (e.target.closest('[data-xretry]')) {
        examStart();
        examRender();
        var w = $('#exam');
        if (w) w.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    /* تمييز القسم اللي إنت فيه في شريط الأقسام */
    var links = all('#secnav a');
    var secs = all('.sec');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          links.forEach(function (a) {
            a.classList.toggle('is-on', a.getAttribute('href') === '#' + en.target.id);
          });
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      secs.forEach(function (s) { io.observe(s); });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
