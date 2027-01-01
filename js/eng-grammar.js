/* ============================================================
   VoltHub — مسار الجرامر الإنجليزي (js/eng-grammar.js)
   ------------------------------------------------------------
   المحرّك بس: بيقرا المحتوى من data/enggrammar-2027-01-01.js
   (window.VOLTHUB_ENGG) وبيرسم:

     ١) قائمة المحطات   — بحث + فلتر مستوى + تقدّم محفوظ
     ٢) صفحة المحطة     — شرح · صندوق تركيب · جدول صيغ · أمثلة ·
                          سطر الخطأ · تمارين بتصحيح فوري
     ٣) النتيجة         — نسبة، نجاح/رسوب، أحسن نتيجة محفوظة

   الراوت بالهاش: #s12 = المحطة ١٢ · #r1 = المراجعة ١ · #x1 = إضافة ١
   التقدّم في localStorage تحت vhEngGrammar.v1 (على جهاز الزائر بس).
   ============================================================ */
(function () {
  'use strict';

  var D = window.VOLTHUB_ENGG;
  var root = document.getElementById('eg');
  if (!D || !root) return;

  var KEY = 'vhEngGrammar.v1';
  var PASS = 70;                       /* نسبة النجاح في المحطة */
  var AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  var ALL = D.stations || [];

  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  /* نعزل أي مقطع إنجليزي جوه نص عربي عشان اتجاه الحروف ما يتلخبطش */
  function bdi(html) {
    return html.replace(/([A-Za-z][A-Za-z0-9 ,.;:'\u2019\-\/!?]*[A-Za-z0-9.!?])/g, '<bdi>$1</bdi>');
  }
  function byId(id) {
    for (var i = 0; i < ALL.length; i++) if (ALL[i].id === id) return ALL[i];
    return null;
  }
  function norm(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/[\u2019\u2018']/g, '')
      .replace(/[.,!?;:"]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /* ---------- ١) التقدّم ---------- */
  var P = (function () {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; }
  })();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} }
  function doneCount() {
    var n = 0;
    for (var i = 0; i < ALL.length; i++) if (P[ALL[i].id] && P[ALL[i].id].done) n++;
    return n;
  }

  /* ---------- ٢) الحالة ---------- */
  var state = { view: 'list', id: null, filter: 'all', q: '' };

  var ICON = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.4"/><path d="M15.6 15.6 20 20"/></svg>',
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M15.4 4.6l4 4L8.8 19.2l-4.6 1 1-4.6z"/><path d="M13.6 6.4l4 4"/></svg>'
  };

  /* ---------- ٣) القائمة ---------- */
  function blockOf(st) {
    if (st.kind === 'review') return 'مراجعات تراكمية';
    if (st.kind === 'extra') return 'محطات زيادة (مش في السلسلة)';
    var n = st.n || 0;
    if (n <= 10) return 'الدرس ١–١٠ · الأساسيات';
    if (n <= 20) return 'الدرس ١١–٢٠ · الأزمنة الحاضرة والمستقبل';
    if (n <= 30) return 'الدرس ٢١–٣٠ · الأزمنة الباقية والأسماء';
    if (n <= 40) return 'الدرس ٣١–٤٠ · المودالز والشرط والبناء للمجهول';
    return 'الدرس ٤١–٥٠ · الكلام المنقول والمتقدم';
  }

  function match(st) {
    if (state.filter !== 'all') {
      if (state.filter === 'review' && st.kind !== 'review') return false;
      if (state.filter === 'extra' && st.kind !== 'extra') return false;
      if (['A1', 'A2', 'B1', 'B2'].indexOf(state.filter) !== -1 && st.level !== state.filter) return false;
    }
    if (!state.q) return true;
    var q = norm(state.q);
    return norm(st.title + ' ' + (st.en || '') + ' ' + (st.keywords || '')).indexOf(q) !== -1;
  }

  function cardHTML(st) {
    var p = P[st.id] || {};
    var cls = 'card' + (p.done ? ' done' : '') + (st.kind === 'review' ? ' review' : '') + (st.kind === 'extra' ? ' extra' : '');
    var num = st.kind === 'review' ? 'R' + ar(st.n) : (st.kind === 'extra' ? '+' + ar(st.n) : ar(st.n));
    return '<button class="' + cls + '" type="button" data-open="' + esc(st.id) + '">' +
      '<span class="top"><span class="num">' + num + '</span>' +
      (st.level ? '<span class="lvl">' + esc(st.level) + '</span>' : '') +
      '</span>' +
      '<h3>' + esc(st.title) + (st.en ? '<span class="en">' + esc(st.en) + '</span>' : '') + '</h3>' +
      '<span class="meta">' + ar((st.qs || []).length) + ' سؤال' +
      (p.best ? ' · أحسن نتيجة ' + ar(p.best) + '٪' : '') + '</span>' +
      '</button>';
  }

  function listHTML() {
    var out = '';
    var blocks = [];
    ALL.forEach(function (st) { var b = blockOf(st); if (blocks.indexOf(b) === -1) blocks.push(b); });
    var shown = 0;
    blocks.forEach(function (b) {
      var items = ALL.filter(function (st) { return blockOf(st) === b && match(st); });
      if (!items.length) return;
      shown += items.length;
      out += '<div class="sec-title">' + esc(b) + '</div><div class="grid">' + items.map(cardHTML).join('') + '</div>';
    });
    if (!shown) out = '<p class="prose" style="color:var(--muted-2)">مفيش محطة بالفلتر ده. جرّب كلمة تانية.</p>';
    var total = ALL.length, done = doneCount();
    return '' +
      '<div class="hero">' +
        '<span class="kicker">' + ICON.pen + ' مسار كامل · ' + ar(total) + ' محطة</span>' +
        '<h1>جرامر إنجليزي كامل: ٥٠ درس<span class="en">English Grammar Track</span></h1>' +
        '<p>خمسين درس جرامر بالترتيب من أقسام الكلام لحد القلب والكلام المنقول، كل درس بمحطة مستقلة: شرح بالعربي، صندوق تركيب، جدول صيغ، أمثلة بترجمة، أشهر غلطة بتخسّرك الدرجة، و' + ar(12) + '–' + ar(15) + ' سؤال بتصحيح فوري وسبب. وفي الآخر ٤ محطات بتكمّل اللي السلسلة ماغطتهوش، و٥ مراجعات تراكمية كل ١٠ دروس.</p>' +
        '<div class="hero-stats">' +
          '<div class="stat"><b>' + ar(total) + '</b><span>محطة</span></div>' +
          '<div class="stat"><b>' + ar(ALL.reduce(function (s, x) { return s + (x.qs || []).length; }, 0)) + '</b><span>سؤال تفاعلي</span></div>' +
          '<div class="stat"><b>' + ar(done) + '</b><span>خلصتها من ' + ar(total) + '</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="toolbar"><div class="tb-row">' +
        '<div class="tb-search">' + ICON.search + '<input id="egq" type="search" placeholder="دوّر على قاعدة أو كلمة (wish · passive · articles)" value="' + esc(state.q) + '" aria-label="بحث في المحطات"></div>' +
        '<div class="chips">' +
          ['all', 'A1', 'A2', 'B1', 'B2', 'review', 'extra'].map(function (k) {
            var lab = k === 'all' ? 'الكل' : (k === 'review' ? 'مراجعات' : (k === 'extra' ? 'محطات زيادة' : k));
            return '<button class="chip" type="button" data-f="' + k + '" aria-pressed="' + (state.filter === k) + '">' + lab + '</button>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<div class="pbar"><span>' + ar(done) + ' من ' + ar(total) + '</span><span class="track"><span class="fill" style="width:' + Math.round(done / total * 100) + '%"></span></span></div>' +
      '</div>' + out;
  }

  /* ---------- ٤) صفحة المحطة ---------- */
  function sectionHTML(st) {
    var h = '';
    h += '<div class="st-head"><button class="back" type="button" data-back>→ كل المحطات</button>' +
      '<span class="num" style="font-family:var(--font-en);color:var(--accent);background:rgba(0,212,232,.1);border:1px solid rgba(0,212,232,.25);border-radius:9px;padding:2px 10px">' +
      (st.kind === 'review' ? 'R' + ar(st.n) : (st.kind === 'extra' ? '+' + ar(st.n) : ar(st.n))) + '</span>' +
      (st.level ? '<span class="lvl" style="font-size:12px;color:var(--purple-2);border:1px solid rgba(167,139,250,.32);border-radius:7px;padding:1px 8px">' + esc(st.level) + '</span>' : '') +
      '</div>';
    h += '<h1 class="st-title">' + esc(st.title) + '</h1>';
    if (st.en) h += '<div class="st-en">' + esc(st.en) + '</div>';
    if (st.ar) {
      h += '<div class="prose">' + String(st.ar).split('\n\n').map(function (p) { return '<p>' + bdi(esc(p)) + '</p>'; }).join('') + '</div>';
    }
    if (st.box) {
      h += '<div class="box"><span class="lbl">التركيب</span><span class="f">' + esc(st.box) + '</span></div>';
    }
    if (st.table && st.table.rows && st.table.rows.length) {
      h += '<div class="tbl-wrap"><table class="forms"><thead><tr>' +
        st.table.head.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') +
        '</tr></thead><tbody>' +
        st.table.rows.map(function (r) {
          return '<tr>' + r.map(function (c, i) {
            return '<td' + (i === r.length - 1 ? ' class="en"' : '') + '>' + esc(c) + '</td>';
          }).join('') + '</tr>';
        }).join('') + '</tbody></table></div>';
    }
    if (st.ex && st.ex.length) {
      h += '<div class="exs">' + st.ex.map(function (e) {
        return '<div class="ex"><div class="e">' + esc(e[0]) + '</div><div class="a">' + esc(e[1]) + '</div></div>';
      }).join('') + '</div>';
    }
    if (st.trap) {
      h += '<div class="trap"><span class="ic">!</span><div class="t"><b>الخطأ اللي بيخسّرك الدرجة</b>' + bdi(esc(st.trap)) + '</div></div>';
    }
    return h;
  }

  function quizHTML(st) {
    var qs = st.qs || [];
    var h = '<div class="qz-head"><h2>تمارين المحطة</h2><span class="qz-count" id="qzc">٠ / ' + ar(qs.length) + '</span></div><div class="quiz" data-qid="' + esc(st.id) + '">';
    qs.forEach(function (q, i) {
      var isType = q.t === 'type';
      h += '<div class="q" data-i="' + i + '"><div class="qtext"><span class="n">' + ar(i + 1) + '</span>' +
        (isType ? esc(q.q) : '<span class="sent">' + esc(q.q) + '</span>') + '</div>';
      if (isType) {
        h += '<div class="typed"><input type="text" inputmode="latin" autocomplete="off" spellcheck="false" placeholder="اكتب الإجابة بالإنجليزي" aria-label="إجابتك">' +
          '<button class="btn" type="button" data-check>تحقّق</button></div>';
      } else {
        h += '<div class="opts">' + (q.o || []).map(function (op, oi) {
          return '<button class="opt" type="button" data-o="' + oi + '"><span class="k">' + 'ABCD'[oi] + '</span><span class="v">' + esc(op) + '</span></button>';
        }).join('') + '</div>';
      }
      h += '<div class="fb"></div></div>';
    });
    h += '</div><div id="egres"></div>';
    return h;
  }

  function navHTML(st) {
    var i = ALL.indexOf(st);
    var prev = ALL[i - 1], next = ALL[i + 1];
    return '<div class="nav2">' +
      (prev ? '<button class="btn ghost" type="button" data-open="' + esc(prev.id) + '">→ ' + esc(prev.title) + '</button>' : '<span></span>') +
      (next ? '<button class="btn" type="button" data-open="' + esc(next.id) + '">المحطة اللي بعدها: ' + esc(next.title) + ' ←</button>' : '<span></span>') +
      '</div>';
  }

  function stationHTML(st) {
    return sectionHTML(st) + quizHTML(st) + navHTML(st);
  }

  /* ---------- ٥) التصحيح ---------- */
  function paintCount(st) {
    var el = document.getElementById('qzc');
    if (!el) return;
    var answered = root.querySelectorAll('.q[data-answered="1"]').length;
    el.textContent = ar(answered) + ' / ' + ar((st.qs || []).length);
  }

  function finish(st) {
    var qs = st.qs || [];
    var nodes = root.querySelectorAll('.q');
    var right = 0;
    nodes.forEach(function (n) { if (n.getAttribute('data-right') === '1') right++; });
    var pct = qs.length ? Math.round(right / qs.length * 100) : 0;
    var pass = pct >= PASS;
    var rec = P[st.id] || {};
    rec.best = Math.max(rec.best || 0, pct);
    if (pass) rec.done = true;
    P[st.id] = rec;
    save();
    var box = document.getElementById('egres');
    if (!box) return;
    box.innerHTML = '<div class="result"><h3>' + (pass ? 'عدّيتها ✓' : 'لسه محتاج مراجعة') + '</h3>' +
      '<div class="sc ' + (pass ? 'pass' : 'fail') + '">' + ar(right) + ' / ' + ar(qs.length) + ' <small>· ' + ar(pct) + '٪</small></div>' +
      '<p class="prose" style="margin:8px 0 0;font-size:14px;color:var(--muted)">' +
      (pass ? 'النجاح من ' + ar(PASS) + '٪. المحطة دي اتسجلت في تقدّمك.' : 'النجاح من ' + ar(PASS) + '٪. اقرا سبب كل غلطة تحت السؤال، وجرّب تاني.') +
      '</p><div class="row"><button class="btn" type="button" data-retry>أعد المحاولة</button>' +
      '<button class="btn ghost" type="button" data-back>كل المحطات</button></div></div>';
    var pb = root.querySelector('.pbar .fill');
    if (pb) {
      var done = doneCount();
      pb.style.width = Math.round(done / ALL.length * 100) + '%';
    }
  }

  function checkTyped(qNode, q) {
    var input = qNode.querySelector('input');
    var fb = qNode.querySelector('.fb');
    var val = norm(input.value);
    if (!val) return;
    var acc = (q.a || []).map(norm);
    var ok = acc.indexOf(val) !== -1;
    input.disabled = true;
    qNode.querySelector('[data-check]').disabled = true;
    qNode.setAttribute('data-answered', '1');
    qNode.setAttribute('data-right', ok ? '1' : '0');
    fb.className = 'fb on ' + (ok ? 'ok' : 'no');
    fb.innerHTML = '<b>' + (ok ? 'صح' : 'الصح: ' + esc(q.a[0])) + '</b>' + esc(q.why || '');
    paintCount(current());
    maybeFinish();
  }

  function current() { return byId(state.id); }
  function maybeFinish() {
    var st = current(); if (!st) return;
    var qs = st.qs || [];
    if (root.querySelectorAll('.q[data-answered="1"]').length >= qs.length) finish(st);
  }

  /* ---------- ٦) الرسم والأحداث ---------- */
  function render() {
    if (state.view === 'station') {
      var st = current();
      if (!st) { state.view = 'list'; return render(); }
      root.innerHTML = stationHTML(st);
      window.scrollTo({ top: 0, behavior: 'auto' });
      paintCount(st);
      return;
    }
    root.innerHTML = listHTML();
  }

  function open(id) {
    if (!byId(id)) return;
    state.view = 'station'; state.id = id;
    if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
    render();
  }
  function back() {
    state.view = 'list'; state.id = null;
    if (location.hash) history.replaceState(null, '', location.pathname);
    render();
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target.closest ? ev.target.closest('[data-open],[data-back],[data-f],[data-o],[data-check],[data-retry]') : null;
    if (!t) return;

    if (t.hasAttribute('data-open')) { open(t.getAttribute('data-open')); return; }
    if (t.hasAttribute('data-back')) { back(); return; }
    if (t.hasAttribute('data-f')) {
      state.filter = t.getAttribute('data-f');
      render();
      return;
    }
    if (t.hasAttribute('data-retry')) {
      var st = current(); if (!st) return;
      render();
      return;
    }
    if (t.hasAttribute('data-o')) {
      var qNode = t.closest('.q');
      if (!qNode || qNode.getAttribute('data-answered') === '1') return;
      var st2 = current(); if (!st2) return;
      var q = st2.qs[+qNode.getAttribute('data-i')];
      var pick = +t.getAttribute('data-o');
      var ok = pick === q.a;
      qNode.setAttribute('data-answered', '1');
      qNode.setAttribute('data-right', ok ? '1' : '0');
      qNode.querySelectorAll('.opt').forEach(function (b, bi) {
        b.disabled = true;
        if (bi === q.a) b.classList.add('right');
        else if (bi === pick) b.classList.add('wrong');
      });
      var fb = qNode.querySelector('.fb');
      fb.className = 'fb on ' + (ok ? 'ok' : 'no');
      fb.innerHTML = '<b>' + (ok ? 'صح' : 'الصح: ' + esc(q.o[q.a])) + '</b>' + esc(q.why || '');
      paintCount(st2);
      maybeFinish();
      return;
    }
    if (t.hasAttribute('data-check')) {
      var qn = t.closest('.q'); if (!qn) return;
      var st3 = current(); if (!st3) return;
      checkTyped(qn, st3.qs[+qn.getAttribute('data-i')]);
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Enter') return;
    var inp = ev.target;
    if (inp && inp.tagName === 'INPUT' && inp.type === 'text') {
      var qn = inp.closest('.q'); if (qn && qn.getAttribute('data-answered') !== '1') {
        var st = current();
        if (st) checkTyped(qn, st.qs[+qn.getAttribute('data-i')]);
      }
    }
  });

  document.addEventListener('input', function (ev) {
    if (ev.target && ev.target.id === 'egq') {
      state.q = ev.target.value;
      var pos = ev.target.selectionStart;
      render();
      var again = document.getElementById('egq');
      if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (e) {} }
    }
  });

  window.addEventListener('hashchange', function () {
    var id = location.hash.replace('#', '');
    if (id && byId(id)) open(id); else if (!id) back();
  });

  /* ---------- ٧) البداية ---------- */
  var h = location.hash.replace('#', '');
  if (h && byId(h)) { state.view = 'station'; state.id = h; }
  render();
})();
