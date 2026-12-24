/* ============================================================
   مختبر المنطق — لعبة البوابات المنطقية (games/logic/)
   لوحة على ضهر ساحة قطع: مدخلات 0/1، بوابات، لمبة مخرج،
   وجدول حقيقة بيتكتب قدامك صف صف. وفي الآخر جامع نصفي وكامل.
   الحقيقة كلها متولدة من GATES تحت — مفيش جدول مكتوب بالإيد
   في اللعبة، عشان مستحيل يختلف عن سلوك البوابة.
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- أدوات ---------------- */
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* ---------------- البوابات: مصدر الحقيقة الوحيد ---------------- */
  var GATES = {
    AND:  { ar: 'و',        color: '#2f6df6', c2: '#1b46b8', tip: 'المخرج 1 بس لما A و B الاتنين 1.', fn: function (a, b) { return (a && b) ? 1 : 0; } },
    OR:   { ar: 'أو',       color: '#f97316', c2: '#c2410c', tip: 'المخرج 1 لو أي واحد فيهم 1، أو الاتنين.', fn: function (a, b) { return (a || b) ? 1 : 0; } },
    NOT:  { ar: 'ليس',      color: '#22c55e', c2: '#15803d', n: 1, tip: 'بيقلب الإشارة: 0 يبقى 1، و1 يبقى 0.', fn: function (a) { return a ? 0 : 1; } },
    NAND: { ar: 'ناند',     color: '#0ea5e9', c2: '#0369a1', bubble: 1, tip: 'عكس AND: المخرج 0 بس لما الاتنين 1.', fn: function (a, b) { return (a && b) ? 0 : 1; } },
    NOR:  { ar: 'نور',      color: '#ef4444', c2: '#b91c1c', bubble: 1, tip: 'عكس OR: المخرج 1 بس لما الاتنين 0.', fn: function (a, b) { return (a || b) ? 0 : 1; } },
    XOR:  { ar: 'إكس أور',  color: '#a855f7', c2: '#7e22ce', tip: 'المخرج 1 لما المدخلين مختلفين.', fn: function (a, b) { return (a !== b) ? 1 : 0; } },
    XNOR: { ar: 'إكس نور',  color: '#8b5cf6', c2: '#5b21b6', bubble: 1, tip: 'المخرج 1 لما المدخلين زي بعض.', fn: function (a, b) { return (a === b) ? 1 : 0; } }
  };

  function gateArity(name) { return GATES[name].n === 1 ? 1 : 2; }
  function evalGate(name, bits) {
    var f = GATES[name].fn, a = bits[0] ? 1 : 0;
    return gateArity(name) === 1 ? f(a) : f(a, bits[1] ? 1 : 0);
  }
  function combos(n) {
    var out = [], total = 1 << n, i, j, row;
    for (i = 0; i < total; i++) {
      row = [];
      for (j = n - 1; j >= 0; j--) row.push((i >> j) & 1);
      out.push(row);
    }
    return out;
  }
  function gateTable(name) {
    return combos(gateArity(name)).map(function (c) { return { in: c, out: evalGate(name, c) }; });
  }
  function bin(n, pad) {
    var s = n.toString(2);
    while (pad && s.length < pad) s = '0' + s;
    return s;
  }
  function arNum(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }

  /* ---------------- الدواير ---------------- */
  function gateCircuit(name) {
    var one = gateArity(name) === 1;
    return {
      ins: one ? [{ id: 'A', label: 'A' }] : [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }],
      units: [{ id: 'g', type: name, x: 45, y: 50, w: 23 }],
      outs: [{ id: 'Y', label: 'Y', src: 'g', port: 0, x: 84, y: 50 }],
      links: one
        ? [['A', 'g', 0, 0], ['g', 'Y', 0, 0]]
        : [['A', 'g', 0, 0], ['B', 'g', 1, 0], ['g', 'Y', 0, 0]],
      calc: function (v) { return { g: [one ? evalGate(name, [v.A]) : evalGate(name, [v.A, v.B])] }; }
    };
  }

  var HALF = {
    ins: [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }],
    units: [
      { id: 'x', type: 'XOR', x: 44, y: 27, w: 22 },
      { id: 'a', type: 'AND', x: 44, y: 73, w: 22 }
    ],
    outs: [
      { id: 'S', label: 'S', src: 'x', port: 0, x: 84, y: 27 },
      { id: 'C', label: 'C', src: 'a', port: 0, x: 84, y: 73 }
    ],
    links: [
      ['A', 'x', 0, 0], ['B', 'x', 1, 0], ['A', 'a', 0, 0], ['B', 'a', 1, 0],
      ['x', 'S', 0, 0], ['a', 'C', 0, 0]
    ],
    calc: function (v) {
      return { x: [evalGate('XOR', [v.A, v.B])], a: [evalGate('AND', [v.A, v.B])] };
    }
  };

  var FULL = {
    ins: [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }, { id: 'C', label: 'Cin' }],
    units: [
      { id: 'h1', type: 'HA', label: 'جامع نصفي ١', x: 32, y: 22, w: 24 },
      { id: 'h2', type: 'HA', label: 'جامع نصفي ٢', x: 56, y: 24, w: 20 },
      { id: 'o', type: 'OR', x: 76, y: 72, w: 16 }
    ],
    outs: [
      { id: 'S', label: 'S', src: 'h2', port: 0, x: 92, y: 24 },
      { id: 'Co', label: 'Cout', src: 'o', port: 0, x: 92, y: 72 }
    ],
    links: [
      ['A', 'h1', 0, 0], ['B', 'h1', 1, 0],
      ['h1', 'h2', 0, 0], ['C', 'h2', 1, 0, 0.5],
      ['h1', 'o', 1, 1, 0.06], ['h2', 'o', 1, 0],
      ['h2', 'S', 0, 0], ['o', 'Co', 0, 0]
    ],
    calc: function (v) {
      var s1 = evalGate('XOR', [v.A, v.B]), c1 = evalGate('AND', [v.A, v.B]);
      var s = evalGate('XOR', [s1, v.C]), c2 = evalGate('AND', [s1, v.C]);
      return { h1: [s1, c1], h2: [s, c2], o: [evalGate('OR', [c1, c2])] };
    }
  };

  /* ---------------- المراحل ---------------- */
  var STAGES = [
    { id: 'and',  kind: 'gate', gate: 'AND',  title: 'بوابة AND',  en: 'AND',  obj: 'خلّي اللمبة تنوّر: لازم A و B الاتنين 1.', rule: 'المخرج 1 بس لما الاتنين 1 — زي ما يكون الاتنين لازم يوافقوا.' },
    { id: 'or',   kind: 'gate', gate: 'OR',   title: 'بوابة OR',   en: 'OR',   obj: 'خلّي اللمبة تنوّر بأي مدخل واحد.', rule: 'المخرج 1 لو أي مدخل فيه 1، مش لازم الاتنين.' },
    { id: 'not',  kind: 'gate', gate: 'NOT',  title: 'بوابة NOT',  en: 'NOT',  obj: 'مدخل واحد بس: شوف إزاي بيقلب الإشارة.', rule: 'المخرج دايماً عكس المدخل. 0 يبقى 1، و1 يبقى 0.' },
    { id: 'nand', kind: 'gate', gate: 'NAND', title: 'بوابة NAND', en: 'NAND', obj: 'دي AND بس بالمقلوب.', rule: 'عكس AND: المخرج 0 بس في حالة واحدة — لما الاتنين 1.' },
    { id: 'nor',  kind: 'gate', gate: 'NOR',  title: 'بوابة NOR',  en: 'NOR',  obj: 'دي OR بس بالمقلوب.', rule: 'عكس OR: المخرج 1 بس لما الاتنين 0.' },
    { id: 'xor',  kind: 'gate', gate: 'XOR',  title: 'بوابة XOR',  en: 'XOR',  obj: 'جرّب المدخلين المختلفين.', rule: 'المخرج 1 لما المدخلين مختلفين (واحد 0 وواحد 1).' },
    { id: 'xnor', kind: 'gate', gate: 'XNOR', title: 'بوابة XNOR', en: 'XNOR', obj: 'دي XOR بس بالمقلوب.', rule: 'المخرج 1 لما المدخلين زي بعض (الاتنين 0 أو الاتنين 1).' },
    { id: 'half', kind: 'adder', bits: 2, title: 'الجامع النصفي', en: 'HALF ADDER', obj: 'بوابتين مع بعض: XOR بيطلع المجموع، و AND بيطلع الحمل.', rule: 'ده اللي بيجمع رقمين ثنائيين. 1 + 1 = 10: المجموع 0 والحمل 1.', goals: [2] },
    { id: 'full', kind: 'adder', bits: 3, title: 'الجامع الكامل', en: 'FULL ADDER', obj: 'جامعين نصفيين و OR: بيجمع تلات بتات مع بعض.', rule: 'بياخد حمل من اللي قبله. عشان كده بتقدر تجمع أرقام طويلة: كل عمود بياخد حمل العمود اللي قبله.', goals: [1, 2, 3] }
  ];

  STAGES.forEach(function (s) {
    if (s.kind === 'gate') { s.circuit = gateCircuit(s.gate); }
    else if (s.id === 'half') { s.circuit = HALF; }
    else { s.circuit = FULL; }
  });

  var CHAPTERS = [
    { title: 'البوابات الأساسية', sub: 'التلاتة اللي كل حاجة مبنية منهم.', ids: ['and', 'or', 'not'] },
    { title: 'البوابات المشتقة', sub: 'نفس الفكرة بالعكس أو بالدمج.', ids: ['nand', 'nor', 'xor', 'xnor'] },
    { title: 'الجامع', sub: 'بوابتين وتلاتة بيجمعوا أرقام.', ids: ['half', 'full'] }
  ];

  var KEY = 'vh.logic.v1';
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function save(o) {
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
  }
  function stageRec(prog, id) {
    prog.stages = prog.stages || {};
    prog.stages[id] = prog.stages[id] || { done: false, stars: 0, table: {}, best: 0 };
    return prog.stages[id];
  }
  function allDone(prog) {
    return STAGES.every(function (s) { return (prog.stages || {})[s.id] && prog.stages[s.id].done; });
  }
  function totalStars(prog) {
    var t = 0;
    STAGES.forEach(function (s) { var r = (prog.stages || {})[s.id]; if (r && r.done) t += r.stars || 0; });
    return t;
  }

  window.VHL_LOGIC = {
    GATES: GATES, gateTable: gateTable, gateArity: gateArity, evalGate: evalGate,
    STAGES: STAGES, combos: combos, HALF: HALF, FULL: FULL, KEY: KEY
  };

  /* ---------------- حالة الشاشة ---------------- */
  var S = {
    app: null, board: null, stage: null, ins: {}, vals: null, visited: {},
    phase: 'table', preds: [], predIdx: 0, predOk: 0, goals: [], goalIdx: 0,
    mistakes: 0, timer: null, settled: null
  };

  function stars(n) {
    var s = '';
    for (var i = 0; i < 3; i++) s += '<i class="' + (i < n ? 'on' : '') + '">★</i>';
    return s;
  }

  /* ---------------- شاشة المراحل ---------------- */
  function renderJourney() {
    var prog = load();
    var app = document.getElementById('lgApp');
    app.className = 'lg-app is-journey';
    var done = STAGES.map(function (s) { return !!(prog.stages && prog.stages[s.id] && prog.stages[s.id].done); });
    var first = done.indexOf(false);
    var lastDone = -1;
    done.forEach(function (d, i) { if (d) lastDone = i; });
    var nextIdx = first === -1 ? STAGES.length : first;

    var chapters = CHAPTERS.map(function (ch) {
      var nodes = ch.ids.map(function (id) {
        var i = STAGES.map(function (s) { return s.id; }).indexOf(id);
        var st = STAGES[i], rec = (prog.stages || {})[id] || {};
        var cls = done[i] ? 'done' : (i === nextIdx ? 'live' : 'lock');
        var num = done[i] ? '✓' : arNum(i + 1);
        return '<button type="button" class="lg-node ' + cls + '" data-id="' + id + '">' +
          '<span class="lg-dot">' + num + '</span>' +
          '<span class="lg-nm">' + st.title + '<span class="lg-ns">' + (st.kind === 'adder' ? 'دايرة' : 'بوابة') + ' ' + st.en + '</span></span>' +
          (done[i] ? '<span class="lg-st">' + stars(rec.stars || 0) + '</span>' : '<span class="lg-st">' + (i === nextIdx ? 'ابدأ' : '') + '</span>') +
        '</button>';
      }).join('');
      return '<div class="lg-ch"><h3>' + ch.title + '</h3><p class="lg-ch-sub">' + ch.sub + '</p>' + nodes + '</div>';
    }).join('');

    var all = allDone(prog);
    var examBest = (prog.exam && prog.exam.best) || 0;
    var examCard = '<div class="lg-ch lg-ch-exam">' +
      '<h3>الامتحان</h3><p class="lg-ch-sub">٨ أسئلة على البوابات والجامع.</p>' +
      '<button type="button" class="lg-node ' + (all ? 'live' : 'lock') + '" data-id="exam"' + (all ? '' : ' disabled') + '>' +
        '<span class="lg-dot">' + (examBest ? '✓' : '؟') + '</span>' +
        '<span class="lg-nm">امتحان البوابات<span class="lg-ns">' + (all ? 'جاهز' : 'بعد ما تخلص ٩ مراحل') + '</span></span>' +
        '<span class="lg-st">' + (examBest ? arNum(examBest) + '/٨' : '') + '</span>' +
      '</button></div>';

    app.innerHTML =
      '<div class="lg-journey">' +
        '<span class="lg-eyebrow"><span class="dot"></span> لعبة منطق · بوابات وجداول حقيقة</span>' +
        '<h1>مختبر المنطق</h1>' +
        '<p class="lg-lead">البوابات المنطقية هي اللي الكمبيوتر بيفكر بيها: كل حاجة جواه في الآخر بتتحول لـ 0 و 1. هنا بتوصّل مدخلات 0 و 1 بنفسك، وتشوف المخرج بيحصل إيه، والجدول بيتكتب قدامك صف صف.</p>' +
        '<div class="lg-chapters">' + chapters + examCard + '</div>' +
        '<p class="lg-foot">المراحل: <b>' + arNum(STAGES.length) + '</b> · النجوم: <b>' + arNum(totalStars(prog)) + '/' + arNum(STAGES.length * 3) + '</b> · كل حاجة بتتحفظ على جهازك.</p>' +
      '</div>';

    app.querySelectorAll('.lg-node').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-id');
        if (b.classList.contains('lock')) return;
        if (id === 'exam') { renderExam(); } else { renderStage(id); }
      });
    });
  }

  /* ---------------- رسم اللوحة ---------------- */
  function inYs(n) { return n === 3 ? [20, 47, 80] : (n === 2 ? [30, 70] : [50]); }

  function buildBoard(st) {
    var board = document.getElementById('lgBoard');
    S.board = board;
    var c = st.circuit;
    var ys = inYs(c.ins.length);

    c.ins.forEach(function (i, k) {
      var b = el('button', 'lg-in',
        '<span class="lg-in-l">' + i.label + '</span>' +
        '<span class="lg-in-v">0</span>' +
        '<i class="lg-led"></i>');
      b.type = 'button';
      b.setAttribute('data-uid', i.id);
      b.style.left = '9%';
      b.style.top = ys[k] + '%';
      b.addEventListener('click', function () { toggle(i.id); });
      board.appendChild(b);
    });

    c.units.forEach(function (u) {
      if (u.type === 'HA') {
        var blk = el('div', 'lg-ha',
          '<span class="lg-ha-l">' + u.label + '</span>' +
          '<span class="lg-ha-g"><i style="--gc:#a855f7">XOR</i><i style="--gc:#2f6df6">AND</i></span>');
        blk.setAttribute('data-uid', u.id);
        blk.style.left = u.x + '%';
        blk.style.top = u.y + '%';
        blk.style.width = u.w + '%';
        board.appendChild(blk);
      } else {
        var g = el('div', 'lg-gate');
        g.setAttribute('data-uid', u.id);
        g.setAttribute('data-type', u.type);
        g.style.left = u.x + '%';
        g.style.top = u.y + '%';
        g.style.width = u.w + '%';
        g.style.setProperty('--gc', GATES[u.type].color);
        g.style.setProperty('--gc2', GATES[u.type].c2);
        g.innerHTML = '<span class="lg-sh"><b>' + u.type + '</b></span>' +
          (GATES[u.type].bubble ? '<i class="lg-bub"></i>' : '');
        board.appendChild(g);
      }
    });

    c.outs.forEach(function (o) {
      var L = el('div', 'lg-lamp',
        '<i class="lg-bulb"></i><span class="lg-lamp-l">' + o.label + '</span>');
      L.setAttribute('data-uid', o.id);
      L.style.left = o.x + '%';
      L.style.top = o.y + '%';
      board.appendChild(L);
    });

    drawWires();
  }

  function posOf(uid, side, port) {
    var e = S.board.querySelector('[data-uid="' + uid + '"]');
    if (!e) return null;
    var b = e.getBoundingClientRect(), r = S.board.getBoundingClientRect();
    var x = b.left - r.left, y = b.top - r.top, w = b.width, h = b.height;
    if (e.classList.contains('lg-in')) return { x: x + w + 5, y: y + h / 2 };
    if (e.classList.contains('lg-lamp')) return { x: x - 5, y: y + h / 2 };
    if (e.classList.contains('lg-ha')) return { x: side === 'out' ? x + w + 5 : x - 5, y: y + h * (port === 0 ? 0.30 : 0.70) };
    var bub = e.querySelector('.lg-bub') ? 14 : 5;
    if (side === 'out') return { x: x + w + bub, y: y + h / 2 };
    var one = gateArity(e.getAttribute('data-type')) === 1;
    return { x: x - 5, y: y + h * (one ? 0.5 : (port === 0 ? 0.30 : 0.70)) };
  }

  function wirePath(p, q, mx) {
    var mid = p.x + (q.x - p.x) * (mx == null ? 0.5 : mx);
    mid = clamp(mid, p.x + 8, q.x - 8);
    if (Math.abs(q.y - p.y) < 2) return 'M' + p.x + ' ' + p.y + 'H' + q.x;
    var dir = q.y > p.y ? 1 : -1;
    var r = Math.min(11, Math.abs(mid - p.x) - 1, Math.abs(q.x - mid) - 1, Math.abs(q.y - p.y) / 2);
    if (!(r > 1)) return 'M' + p.x + ' ' + p.y + 'H' + mid + 'V' + q.y + 'H' + q.x;
    return 'M' + p.x + ' ' + p.y +
      'H' + (mid - r) + 'Q' + mid + ' ' + p.y + ' ' + mid + ' ' + (p.y + dir * r) +
      'V' + (q.y - dir * r) + 'Q' + mid + ' ' + q.y + ' ' + (mid + r) + ' ' + q.y +
      'H' + q.x;
  }

  function drawWires() {
    var st = S.stage, svg = document.getElementById('lgWires');
    if (!st || !svg || !S.board) return;
    var r = S.board.getBoundingClientRect();
    svg.setAttribute('viewBox', '0 0 ' + Math.round(r.width) + ' ' + Math.round(r.height));
    var html = '';
    st.circuit.links.forEach(function (L, i) {
      var p = posOf(L[0], 'out', L[2]), q = posOf(L[1], 'in', L[3]);
      if (!p || !q) return;
      html += '<path class="lg-w" data-w="' + i + '" d="' + wirePath(p, q, L[4]) + '"/>';
    });
    svg.innerHTML = html;
    paintWires();
  }

  /* ---------------- الحساب والرسم ---------------- */
  function srcVal(from, port) {
    if (!S.vals) return 0;
    if (S.vals[from]) return S.vals[from][port || 0] ? 1 : 0;
    return S.ins[from] ? 1 : 0;
  }

  function paintWires() {
    var st = S.stage, svg = document.getElementById('lgWires');
    if (!st || !svg) return;
    st.circuit.links.forEach(function (L, i) {
      var p = svg.querySelector('[data-w="' + i + '"]');
      if (p) p.classList.toggle('on', srcVal(L[0], L[2]) === 1);
    });
  }

  function outBits() {
    return S.stage.circuit.outs.map(function (o) { return S.vals[o.src][o.port] ? 1 : 0; });
  }

  function paint() {
    var st = S.stage, c = st.circuit;
    S.vals = c.calc(S.ins);
    S.board.querySelectorAll('.lg-in').forEach(function (b) {
      var v = S.ins[b.getAttribute('data-uid')] ? 1 : 0;
      b.classList.toggle('on', v === 1);
      b.querySelector('.lg-in-v').textContent = v;
    });
    c.units.forEach(function (u) {
      var e = S.board.querySelector('[data-uid="' + u.id + '"]');
      if (!e) return;
      var v = S.vals[u.id] || [0];
      var lit = u.type === 'HA' ? (v[0] || v[1]) : v[0];
      e.classList.toggle('on', !!lit);
    });
    c.outs.forEach(function (o) {
      var e = S.board.querySelector('[data-uid="' + o.id + '"]');
      if (!e) return;
      e.classList.toggle('on', S.vals[o.src][o.port] === 1);
    });
    paintWires();
    var tbl = document.getElementById('lgTbl');
    if (tbl) tbl.innerHTML = tableHTML();
    var p = document.getElementById('lgTblP');
    if (p) p.textContent = arNum(Object.keys(S.visited).length) + '/' + arNum(combos(c.ins.length).length);
    var bin = document.getElementById('lgBin');
    if (bin) bin.innerHTML = binHTML();
    var cur = document.getElementById('lgCur');
    if (cur) cur.textContent = curText();
  }

  function tableHTML() {
    var st = S.stage, c = st.circuit;
    var rows = combos(c.ins.length);
    var curKey = rows[0].map(function (_, k) { return S.ins[c.ins[k].id]; }).join('');
    var h = '<table class="lg-tbl"><thead><tr>' +
      c.ins.map(function (i) { return '<th>' + i.label + '</th>'; }).join('') +
      '<th class="sp"></th>' +
      c.outs.map(function (o) { return '<th class="o">' + o.label + '</th>'; }).join('') +
      '</tr></thead><tbody>';
    rows.forEach(function (r) {
      var k = r.join(''), v = S.visited[k];
      h += '<tr class="' + (k === curKey ? 'cur ' : '') + (v ? 'got' : '') + '">' +
        r.map(function (b) { return '<td>' + b + '</td>'; }).join('') +
        '<td class="sp"></td>' +
        (v ? v.out.map(function (b) { return '<td class="o">' + b + '</td>'; }).join('')
           : c.outs.map(function () { return '<td class="o q">·</td>'; }).join('')) +
        '</tr>';
    });
    return h + '</tbody></table>';
  }

  function sumNow() {
    var st = S.stage, v = S.vals;
    if (st.id === 'half') return v.a[0] * 2 + v.x[0];
    return v.o[0] * 2 + v.h2[0];
  }

  function binHTML() {
    var st = S.stage;
    if (st.kind !== 'adder') return '';
    var ins = st.circuit.ins.map(function (i) { return S.ins[i.id]; }).join(' + ');
    var s = bin(sumNow(), 2);
    return '<span class="lg-bin-t">BINARY</span>' +
      '<span class="lg-bin-eq">' + ins + ' = ' +
      s.split('').map(function (d) { return '<b>' + d + '</b>'; }).join('') + '</span>';
  }

  function curText() {
    var st = S.stage, v = S.vals;
    return st.circuit.ins.map(function (i) { return i.label + '=' + S.ins[i.id]; }).join(' · ') +
      ' → ' + st.circuit.outs.map(function (o) { return o.label + '=' + (v[o.src][o.port] ? 1 : 0); }).join(' · ');
  }

  /* ---------------- فتح مرحلة ---------------- */
  function formula(st) {
    if (st.kind === 'gate') return st.gate === 'NOT' ? 'Y = NOT A' : 'Y = A ' + st.gate + ' B';
    if (st.id === 'half') return 'S = A XOR B  ·  C = A AND B';
    return 'S = A XOR B XOR Cin  ·  Cout = (A AND B) OR ((A XOR B) AND Cin)';
  }

  function renderStage(id) {
    var st = null;
    STAGES.forEach(function (s) { if (s.id === id) st = s; });
    if (!st) return renderJourney();
    if (S.timer) { clearTimeout(S.timer); S.timer = null; }
    var app = document.getElementById('lgApp');
    app.className = 'lg-app';
    S.stage = st; S.phase = 'table'; S.visited = {}; S.ins = {}; S.mistakes = 0;
    S.goalIdx = 0; S.preds = []; S.predIdx = 0; S.predOk = 0; S.busy = false;
    st.circuit.ins.forEach(function (i) { S.ins[i.id] = 0; });
    var idx = STAGES.indexOf(st) + 1;
    var isAdder = st.kind === 'adder';
    var prog = load();
    var rec = (prog.stages || {})[id] || { stars: 0 };

    app.innerHTML = '<div class="lg-wrap" data-stage="' + st.id + '">' +
      '<div class="lg-main">' +
        '<div class="lg-hud">' +
          '<button class="vh-btn ghost" id="lgBack" type="button">← المراحل</button>' +
          '<div class="lg-hud-t"><b>' + st.title + '</b><span>مرحلة ' + arNum(idx) + ' من ' + arNum(STAGES.length) + ' · ' + st.en + '</span></div>' +
          '<span class="lg-stars" id="lgStars">' + stars(rec.stars || 0) + '</span>' +
        '</div>' +
        '<div class="lg-board" id="lgBoard"><svg class="lg-wires" id="lgWires" xmlns="http://www.w3.org/2000/svg"></svg></div>' +
        (isAdder ? '<div class="lg-bin" id="lgBin"></div>' : '<p class="lg-formula" id="lgFormula">' + formula(st) + '</p>') +
      '</div>' +
      '<aside class="lg-side">' +
        '<div class="lg-card lg-task">' +
          '<span class="lg-eyebrow"><span class="dot"></span> ' + (isAdder ? 'دايرة' : 'بوابة') + ' ' + st.en + '</span>' +
          '<h2>' + st.title + '</h2>' +
          '<p class="lg-obj">' + st.obj + '</p>' +
          '<p class="lg-rule">' + st.rule + '</p>' +
          '<p class="lg-cur" id="lgCur"></p>' +
        '</div>' +
        '<div class="lg-card lg-tblc">' +
          '<div class="lg-tbl-h"><span>جدول الحقيقة</span><span id="lgTblP">0/4</span></div>' +
          '<div id="lgTbl"></div>' +
        '</div>' +
        '<div class="lg-card lg-chal" id="lgChal"></div>' +
      '</aside>' +
    '</div>';

    document.getElementById('lgBack').addEventListener('click', renderJourney);
    buildBoard(st);
    paint();
    renderChal();
    settle();
  }

  function toggle(id) {
    if (!S.stage || S.phase === 'done' || !(id in S.ins)) return;
    S.ins[id] = S.ins[id] ? 0 : 1;
    paint();
    settle();
  }

  function settle() {
    if (S.timer) clearTimeout(S.timer);
    S.timer = setTimeout(function () {
      S.timer = null;
      var st = S.stage;
      if (!st || S.phase === 'done') return;
      var key = st.circuit.ins.map(function (i) { return S.ins[i.id]; }).join('');
      if (!S.visited[key]) {
        S.visited[key] = { out: outBits() };
        paint();
        if (Object.keys(S.visited).length === combos(st.circuit.ins.length).length) { startChallenge(); return; }
        renderChal();
      }
      if (S.phase === 'goal') checkGoal();
    }, 600);
  }

  function startChallenge() {
    var st = S.stage;
    if (st.kind === 'gate') {
      S.phase = 'quiz';
      var pool = shuffle(gateTable(st.gate).slice());
      S.preds = pool.slice(0, Math.min(3, pool.length));
      S.predIdx = 0; S.predOk = 0;
    } else {
      S.phase = 'goal';
      S.goalIdx = 0; S.mistakes = 0;
      renderChal();
      /* لو المدخلات اللي واقف عليها أصلاً بتحقق الهدف، متستناش حركة */
      setTimeout(function () { if (S.phase === 'goal') checkGoal(true); }, 550);
      return;
    }
    renderChal();
  }

  function renderChal() {
    var box = document.getElementById('lgChal');
    if (!box || !S.stage) return;
    var appEl = document.getElementById('lgApp');
    if (appEl) appEl.setAttribute('data-phase', S.phase);
    var st = S.stage;
    if (S.phase === 'table') {
      var left = combos(st.circuit.ins.length).length - Object.keys(S.visited).length;
      box.innerHTML = '<div class="lg-chal-h"><span>١ · اكتب الجدول</span></div>' +
        '<p class="lg-q">قلّب المدخلات وشوف اللمبة. كل تركيبة تستقر عليها بتتسجل في الجدول لوحدها. فاضل ' +
        '<b>' + arNum(left) + '</b> ' + (left === 1 ? 'صف' : 'صفوف') + '.</p>';
      return;
    }
    if (S.phase === 'quiz') {
      var q = S.preds[S.predIdx];
      if (!q) return;
      var insTxt = q.in.map(function (b, k) { return st.circuit.ins[k].label + ' = ' + b; }).join(' و ');
      box.innerHTML = '<div class="lg-chal-h"><span>٢ · التحدي</span><span class="lg-cnt">' + arNum(S.predIdx + 1) + '/' + arNum(S.preds.length) + '</span></div>' +
        '<p class="lg-q">لو ' + insTxt + ' — المخرج <b>Y</b> كام؟</p>' +
        '<div class="lg-ans"><button type="button" data-a="0">0</button><button type="button" data-a="1">1</button></div>' +
        '<p class="lg-fb" id="lgFb"></p>';
      box.querySelectorAll('.lg-ans button').forEach(function (b) {
        b.addEventListener('click', function () { answer(+b.getAttribute('data-a')); });
      });
      return;
    }
    if (S.phase === 'goal') {
      var goal = st.goals[S.goalIdx];
      box.innerHTML = '<div class="lg-chal-h"><span>٢ · التحدي</span><span class="lg-cnt">' + arNum(S.goalIdx + 1) + '/' + arNum(st.goals.length) + '</span></div>' +
        '<p class="lg-q">خلي المجموع <b>' + bin(goal, 2) + '</b> (يعني ' + arNum(goal) + ' بالعشري).</p>' +
        '<p class="lg-fb" id="lgFb">المجموع دلوقتي: <b>' + bin(sumNow(), 2) + '</b></p>';
    }
  }

  function answer(a) {
    if (S.phase !== 'quiz' || S.busy) return;
    S.busy = true;
    var q = S.preds[S.predIdx], fb = document.getElementById('lgFb');
    var ok = a === q.out;
    if (ok) S.predOk++; else S.mistakes++;
    if (fb) { fb.className = 'lg-fb ' + (ok ? 'ok' : 'no'); fb.innerHTML = ok ? 'صح ✓ المخرج ' + q.out : 'غلط — الصح ' + q.out; }
    var box = document.getElementById('lgChal');
    box.querySelectorAll('.lg-ans button').forEach(function (b) {
      b.disabled = true;
      if (+b.getAttribute('data-a') === q.out) b.classList.add('on');
    });
    setTimeout(function () {
      S.busy = false;
      if (!S.stage || S.phase === 'done') return;
      S.predIdx++;
      if (S.predIdx >= S.preds.length) finishStage();
      else renderChal();
    }, ok ? 750 : 1250);
  }

  function checkGoal(silent) {
    if (S.busy) return;
    var st = S.stage, goal = st.goals[S.goalIdx];
    if (goal == null) return;
    var s = sumNow(), fb = document.getElementById('lgFb');
    if (s === goal) {
      S.busy = true;
      if (fb) { fb.className = 'lg-fb ok'; fb.innerHTML = 'تمام ✓ المجموع ' + bin(s, 2); }
      S.goalIdx++;
      setTimeout(function () {
        S.busy = false;
        if (!S.stage || S.phase === 'done') return;
        if (S.goalIdx >= st.goals.length) finishStage();
        else renderChal();
      }, 750);
    } else if (!silent) {
      S.mistakes++;
      if (fb) fb.innerHTML = 'المجموع دلوقتي: <b>' + bin(s, 2) + '</b>';
    }
  }

  function finishStage() {
    var st = S.stage;
    if (!st || S.phase === 'done') return;
    S.phase = 'done';
    var got = st.kind === 'gate'
      ? (S.predOk >= S.preds.length ? 3 : (S.predOk >= S.preds.length - 1 ? 2 : 1))
      : (S.mistakes <= 1 ? 3 : (S.mistakes <= 4 ? 2 : 1));
    var prog = load(), rec = stageRec(prog, st.id);
    rec.done = true; rec.stars = Math.max(rec.stars || 0, got);
    save(prog);
    var i = STAGES.indexOf(st), next = STAGES[i + 1];
    var app = document.getElementById('lgApp');
    app.innerHTML = '<div class="lg-end">' +
      '<div class="lg-medal">✓</div>' +
      '<h2>' + st.title + ' خلصت</h2>' +
      '<div class="lg-bigstars">' + stars(got) + '</div>' +
      '<p>' + (st.kind === 'gate'
        ? 'كتبت الجدول كله، وجاوبت ' + arNum(S.predOk) + ' من ' + arNum(S.preds.length) + ' في التحدي.'
        : 'كتبت الجدول كله ووصلت لكل الأهداف.') + '</p>' +
      '<p class="lg-score">' + (next ? 'اللي بعدها: ' + next.title : 'دي آخر مرحلة — الامتحان فتح.') + '</p>' +
      '<div class="lg-actions">' +
        '<button class="vh-btn" type="button" id="lgNext">' + (next ? 'المرحلة اللي بعدها →' : 'الامتحان →') + '</button>' +
        '<button class="vh-btn ghost" type="button" id="lgAgain">أعيد المرحلة</button>' +
        '<button class="vh-btn ghost" type="button" id="lgMenu">المراحل</button>' +
      '</div></div>';
    document.getElementById('lgNext').addEventListener('click', function () {
      if (next) renderStage(next.id); else renderExam();
    });
    document.getElementById('lgAgain').addEventListener('click', function () { renderStage(st.id); });
    document.getElementById('lgMenu').addEventListener('click', renderJourney);
  }

  /* ---------------- الامتحان ---------------- */
  function miniTable(g) {
    var n = gateArity(g), labels = n === 1 ? ['A'] : ['A', 'B'];
    var h = '<table class="lg-tbl mini"><thead><tr>' +
      labels.map(function (l) { return '<th>' + l + '</th>'; }).join('') +
      '<th class="sp"></th><th class="o">Y</th></tr></thead><tbody>';
    gateTable(g).forEach(function (r) {
      h += '<tr>' + r.in.map(function (b) { return '<td>' + b + '</td>'; }).join('') +
        '<td class="sp"></td><td class="o">' + r.out + '</td></tr>';
    });
    return h + '</tbody></table>';
  }

  function buildExam() {
    var items = [];
    ['AND', 'NAND', 'XOR', 'NOR'].forEach(function (g) {
      var others = shuffle(Object.keys(GATES).filter(function (x) { return x !== g; })).slice(0, 3);
      items.push({ kind: 'id', gate: g, q: 'الجدول ده بتاع أنهي بوابة؟', opts: shuffle([g].concat(others)), a: g });
    });
    items.push({ kind: 'pred', q: 'A = 1 و B = 0 على بوابة XOR — المخرج Y كام؟', opts: ['0', '1'], a: '1' });
    items.push({ kind: 'pred', q: 'A = 1 و B = 1 على بوابة NAND — المخرج Y كام؟', opts: ['0', '1'], a: '0' });
    items.push({ kind: 'bin', q: '١ + ١ بالنظام الثنائي = ؟', opts: shuffle(['10', '2', '11', '01']), a: '10' });
    items.push({ kind: 'bin', q: '١١ + ١ بالنظام الثنائي = ؟', opts: shuffle(['100', '11', '101', '110']), a: '100' });
    return items;
  }

  function renderExam() {
    S.stage = null;
    if (S.timer) { clearTimeout(S.timer); S.timer = null; }
    S.exam = { items: buildExam(), i: 0, right: 0, busy: false };
    var app = document.getElementById('lgApp');
    app.className = 'lg-app';
    renderExamQ();
  }

  function renderExamQ() {
    var E = S.exam, it = E.items[E.i];
    var app = document.getElementById('lgApp');
    if (!it) return examEnd();
    app.innerHTML = '<div class="lg-exam">' +
      '<div class="lg-exam-h">' +
        '<button class="vh-btn ghost" id="lgBack" type="button">← المراحل</button>' +
        '<span class="lg-eyebrow"><span class="dot"></span> امتحان البوابات</span>' +
        '<span class="lg-cnt">' + arNum(E.i + 1) + '/' + arNum(E.items.length) + '</span>' +
      '</div>' +
      '<div class="lg-exam-body">' +
        (it.kind === 'id' ? '<div class="lg-exam-tbl">' + miniTable(it.gate) + '</div>' : '') +
        '<div class="lg-exam-q">' +
          '<p class="lg-q">' + it.q + '</p>' +
          '<div class="lg-opts">' + it.opts.map(function (o, k) {
            return '<button type="button" data-k="' + k + '">' + o + '</button>';
          }).join('') + '</div>' +
          '<p class="lg-fb" id="lgFb"></p>' +
        '</div>' +
      '</div></div>';
    document.getElementById('lgBack').addEventListener('click', renderJourney);
    app.querySelectorAll('.lg-opts button').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = it.opts[+b.getAttribute('data-k')];
        examAnswer(v);
      });
    });
  }

  function examAnswer(v) {
    var E = S.exam, it = E.items[E.i];
    if (E.busy) return;
    E.busy = true;
    var ok = v === it.a;
    if (ok) E.right++;
    var app = document.getElementById('lgApp'), fb = document.getElementById('lgFb');
    app.querySelectorAll('.lg-opts button').forEach(function (b) {
      b.disabled = true;
      if (b.textContent === it.a) b.classList.add('on');
      if (b.textContent === v && !ok) b.classList.add('no');
    });
    if (fb) { fb.className = 'lg-fb ' + (ok ? 'ok' : 'no'); fb.innerHTML = ok ? 'صح ✓' : 'غلط — الصح ' + it.a; }
    setTimeout(function () {
      E.busy = false;
      E.i++;
      renderExamQ();
    }, ok ? 750 : 1300);
  }

  function examEnd() {
    var E = S.exam, n = E.right, tot = E.items.length;
    var got = n === tot ? 3 : (n >= tot - 2 ? 2 : 1);
    var prog = load();
    prog.exam = prog.exam || { best: 0 };
    prog.exam.best = Math.max(prog.exam.best || 0, n);
    save(prog);
    var app = document.getElementById('lgApp');
    app.innerHTML = '<div class="lg-end">' +
      '<div class="lg-medal">' + (n === tot ? '★' : '✓') + '</div>' +
      '<h2>' + (n === tot ? 'كل الإجابات صح' : 'خلصت الامتحان') + '</h2>' +
      '<div class="lg-bigstars">' + stars(got) + '</div>' +
      '<p class="lg-score">' + arNum(n) + ' من ' + arNum(tot) + '</p>' +
      '<p>' + (n === tot ? 'المنطق كله في دماغك: البوابات، جداولها، والجمع الثنائي.' : 'ارجع للمراحل اللي فيها أخطاء وشوف الجدول تاني.') + '</p>' +
      '<div class="lg-actions">' +
        '<button class="vh-btn" type="button" id="lgAgain">امتحان تاني</button>' +
        '<button class="vh-btn ghost" type="button" id="lgMenu">المراحل</button>' +
      '</div></div>';
    document.getElementById('lgAgain').addEventListener('click', renderExam);
    document.getElementById('lgMenu').addEventListener('click', renderJourney);
  }

  /* ---------------- تشغيل ---------------- */
  function boot() {
    var app = document.getElementById('lgApp');
    if (!app) return;
    var home = document.getElementById('lgHome');
    if (home) home.addEventListener('click', function () { if (S.timer) clearTimeout(S.timer); renderJourney(); });
    renderJourney();
    var rt = null;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { if (S.stage && document.getElementById('lgBoard')) drawWires(); }, 150);
    });
    document.addEventListener('keydown', function (e) {
      if (!S.stage || S.phase === 'done') return;
      var k = (e.key || '').toLowerCase();
      if (k === 'a' || k === '1') { e.preventDefault(); toggle('A'); }
      else if (k === 'b' || k === '2') { e.preventDefault(); toggle('B'); }
      else if (k === 'c' || k === '3') { e.preventDefault(); toggle('C'); }
    });
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
  }
})();
