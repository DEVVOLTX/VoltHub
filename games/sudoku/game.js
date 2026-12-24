/* ============================================================
   سودوكو — VoltHub (games/sudoku/)
   لغز ٩×٩ بيتولّد في المتصفح: بنملأ شبكة كاملة بالتراجع،
   وبعدين بنشيل خانات واحدة واحدة ونتأكد بعد كل شيل إن الحل
   لسه وحيد. مفيش لغز بيطلع من غير التأكد ده.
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
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function fmtTime(s) {
    s = Math.max(0, Math.floor(s));
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    return (h ? h + ':' : '') + pad2(m) + ':' + pad2(sec);
  }

  /* ---------------- منطق السودوكو ---------------- */
  function rowOf(i) { return Math.floor(i / 9); }
  function colOf(i) { return i % 9; }
  function canPlace(g, i, v) {
    var r = rowOf(i), c = colOf(i), k;
    for (k = 0; k < 9; k++) {
      if (g[r * 9 + k] === v) return false;
      if (g[k * 9 + c] === v) return false;
    }
    var br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3, a, b;
    for (a = 0; a < 3; a++) for (b = 0; b < 3; b++) if (g[(br + a) * 9 + bc + b] === v) return false;
    return true;
  }
  function firstEmpty(g) {
    for (var k = 0; k < 81; k++) if (g[k] === 0) return k;
    return -1;
  }
  function fill(g) {
    var i = firstEmpty(g);
    if (i < 0) return true;
    var order = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    for (var j = 0; j < 9; j++) {
      if (canPlace(g, i, order[j])) {
        g[i] = order[j];
        if (fill(g)) return true;
        g[i] = 0;
      }
    }
    return false;
  }
  function countSolutions(g, limit) {
    var n = 0;
    (function rec() {
      if (n >= limit) return;
      var i = firstEmpty(g);
      if (i < 0) { n++; return; }
      for (var v = 1; v <= 9; v++) {
        if (canPlace(g, i, v)) {
          g[i] = v; rec(); g[i] = 0;
          if (n >= limit) return;
        }
      }
    })();
    return n;
  }
  function makePuzzle(diff) {
    var sol = new Array(81).fill(0);
    fill(sol);
    var puzzle = sol.slice();
    var keep = { easy: 44, medium: 34, hard: 27 }[diff] || 40;
    var order = shuffle(Array.from({ length: 81 }, function (_, i) { return i; }));
    var left = 81 - keep;
    for (var k = 0; k < order.length && left > 0; k++) {
      var i = order[k];
      if (puzzle[i] === 0) continue;
      var v = puzzle[i];
      puzzle[i] = 0;
      if (countSolutions(puzzle.slice(), 2) !== 1) puzzle[i] = v;
      else left--;
    }
    return { puzzle: puzzle, solution: sol };
  }

  /* ---------------- الحالة ---------------- */
  var KEY = 'vh.sudoku.v1';
  var DIFFS = [
    { id: 'easy', name: 'سهل', sub: '٤٤ رقم ظاهر', keep: 44 },
    { id: 'medium', name: 'متوسط', sub: '٣٤ رقم ظاهر', keep: 34 },
    { id: 'hard', name: 'صعب', sub: '٢٧ رقم ظاهر', keep: 27 }
  ];
  var S = {
    grid: [], given: [], notes: [], sel: -1, notesMode: false,
    mistakes: 0, diff: 'easy', elapsed: 0, tick: 0, timer: null, done: false, paused: false
  };

  function loadRaw() {
    try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
  }
  function save() {
    if (S.done) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({
        grid: S.grid, given: S.given, notes: S.notes, diff: S.diff,
        elapsed: S.elapsed, mistakes: S.mistakes, notesMode: S.notesMode
      }));
    } catch (e) {}
  }
  function clearSave() { try { localStorage.removeItem(KEY); } catch (e) {} }

  /* ---------------- المؤقت ---------------- */
  function startTimer() {
    stopTimer();
    S.timer = setInterval(function () {
      if (S.done || S.paused) return;
      S.elapsed++;
      var t = document.getElementById('sdTime');
      if (t) t.textContent = fmtTime(S.elapsed);
      if (S.elapsed % 5 === 0) save();
    }, 1000);
  }
  function stopTimer() { if (S.timer) { clearInterval(S.timer); S.timer = null; } }

  /* ---------------- شاشة البداية ---------------- */
  function renderHome() {
    stopTimer();
    var app = document.getElementById('sdApp');
    app.className = 'sd-app';
    var raw = loadRaw();
    var resume = raw && raw.grid && raw.grid.some(function (v) { return v === 0; }) ? raw : null;
    var d = resume ? (DIFFS.filter(function (x) { return x.id === resume.diff; })[0] || DIFFS[0]) : null;

    app.innerHTML =
      '<div class="sd-home">' +
        '<span class="sd-eyebrow"><span class="dot"></span> لعبة أرقام · منطق</span>' +
        '<h1>سودوكو</h1>' +
        '<p class="sd-lead">شبكة ٩×٩، وكل صف وكل عمود وكل مربع ٣×٣ لازم يبقى فيهم الأرقام من ١ لـ ٩ مرة واحدة. اختار مستوى وابدأ — كل لغز بيتأكد إن ليه حل واحد بس قبل ما يظهر.</p>' +
        (resume ? '<button type="button" class="sd-resume" id="sdResume">' +
          '<span class="sd-r-l">كمّل اللعبة اللي فاتت</span>' +
          '<span class="sd-r-s">' + d.name + ' · ' + fmtTime(resume.elapsed || 0) + ' · فاضل ' +
          arNum(resume.grid.filter(function (v) { return v === 0; }).length) + ' خانة</span></button>' : '') +
        '<div class="sd-diffs">' +
          DIFFS.map(function (x) {
            return '<button type="button" class="sd-diff" data-d="' + x.id + '">' +
              '<b>' + x.name + '</b><span>' + x.sub + '</span></button>';
          }).join('') +
        '</div>' +
        '<p class="sd-foot">التحكم: دوس على خانة وبعدين على الرقم. <b>ملاحظات</b> بيكتب الأرقام المرشحة صغيرة جوه الخانة. الكيبورد بيشتغل كمان.</p>' +
      '</div>';

    app.querySelectorAll('.sd-diff').forEach(function (b) {
      b.addEventListener('click', function () { newGame(b.getAttribute('data-d')); });
    });
    var rb = document.getElementById('sdResume');
    if (rb) rb.addEventListener('click', function () { resumeGame(); });
  }

  /* ---------------- لعبة جديدة ---------------- */
  function newGame(diff) {
    var app = document.getElementById('sdApp');
    app.innerHTML = '<div class="sd-loading"><span class="sd-spin"></span>بيولّد لغز…</div>';
    setTimeout(function () {
      var made = makePuzzle(diff);
      S.grid = made.puzzle.slice();
      S.given = made.puzzle.map(function (v) { return v ? 1 : 0; });
      S.notes = new Array(81).fill(null).map(function () { return []; });
      S.sel = -1; S.notesMode = false; S.mistakes = 0; S.elapsed = 0;
      S.diff = diff; S.done = false; S.paused = false;
      clearSave();
      renderBoard();
      startTimer();
      save();
    }, 30);
  }

  function resumeGame() {
    var raw = loadRaw();
    if (!raw || !raw.grid) return renderHome();
    S.grid = raw.grid;
    S.given = raw.given;
    S.notes = (raw.notes || []).map(function (n) { return n || []; });
    while (S.notes.length < 81) S.notes.push([]);
    S.diff = raw.diff || 'easy';
    S.elapsed = raw.elapsed || 0;
    S.mistakes = raw.mistakes || 0;
    S.notesMode = !!raw.notesMode;
    S.sel = -1; S.done = false; S.paused = false;
    renderBoard();
    startTimer();
  }

  /* ---------------- اللوحة ---------------- */
  function diffName(id) {
    var d = DIFFS.filter(function (x) { return x.id === id; })[0];
    return d ? d.name : 'سهل';
  }

  function renderBoard() {
    var app = document.getElementById('sdApp');
    app.className = 'sd-app is-game';
    app.innerHTML =
      '<div class="sd-wrap">' +
        '<div class="sd-main">' +
          '<div class="sd-hud">' +
            '<button class="vh-btn ghost" id="sdBack" type="button">← المستويات</button>' +
            '<div class="sd-hud-t"><b>' + diffName(S.diff) + '</b><span id="sdTime">' + fmtTime(S.elapsed) + '</span></div>' +
            '<div class="sd-hud-r"><span class="sd-mis" id="sdMis">✕ ' + arNum(S.mistakes) + '</span>' +
            '<button class="vh-btn ghost sd-mini" id="sdNew" type="button">جديد</button></div>' +
          '</div>' +
          '<div class="sd-board" id="sdBoard"></div>' +
        '</div>' +
        '<div class="sd-side">' +
          '<div class="sd-numpad" id="sdPad">' +
            [1,2,3,4,5,6,7,8,9].map(function (n) {
              return '<button type="button" class="sd-key" data-n="' + n + '"><b>' + n + '</b><span id="sdC' + n + '"></span></button>';
            }).join('') +
          '</div>' +
          '<div class="sd-tools">' +
            '<button type="button" class="sd-tool" id="sdNotes"><i>✎</i><span>ملاحظات</span></button>' +
            '<button type="button" class="sd-tool" id="sdErase"><i>⌫</i><span>مسح</span></button>' +
          '</div>' +
          '<p class="sd-tip">دوس على خانة فاضية وبعدها رقم. في وضع الملاحظات الرقم بيتكتب صغير كمرشح.</p>' +
        '</div>' +
      '</div>';

    document.getElementById('sdBack').addEventListener('click', function () {
      save(); renderHome();
    });
    document.getElementById('sdNew').addEventListener('click', function () {
      if (S.done) return newGame(S.diff);
      if (confirm('تبدأ لغز جديد؟ اللي شغال عليه هيضيع.')) { stopTimer(); newGame(S.diff); }
    });
    document.getElementById('sdNotes').addEventListener('click', function () {
      S.notesMode = !S.notesMode;
      this.classList.toggle('on', S.notesMode);
      save();
    });
    document.getElementById('sdErase').addEventListener('click', function () { erase(); });
    document.getElementById('sdPad').addEventListener('click', function (e) {
      var b = e.target.closest('.sd-key');
      if (b) place(+b.getAttribute('data-n'));
    });
    document.getElementById('sdNotes').classList.toggle('on', S.notesMode);

    drawGrid();
    paint();
  }

  function drawGrid() {
    var board = document.getElementById('sdBoard');
    var html = '';
    for (var i = 0; i < 81; i++) {
      var r = rowOf(i), c = colOf(i);
      var cls = 'sd-cell';
      if (c % 3 === 2 && c !== 8) cls += ' br';
      if (r % 3 === 2 && r !== 8) cls += ' bb';
      html += '<button type="button" class="' + cls + '" data-i="' + i + '">' +
        '<span class="sd-v"></span><span class="sd-notes"></span></button>';
    }
    board.innerHTML = html;
    board.addEventListener('click', function (e) {
      var b = e.target.closest('.sd-cell');
      if (b) select(+b.getAttribute('data-i'));
    });
  }

  function paint() {
    var board = document.getElementById('sdBoard');
    if (!board) return;
    var sel = S.sel;
    var selVal = sel >= 0 ? S.grid[sel] : 0;
    var cells = board.children;
    for (var i = 0; i < 81; i++) {
      var c = cells[i];
      var v = S.grid[i];
      c.className = 'sd-cell' +
        (colOf(i) % 3 === 2 && colOf(i) !== 8 ? ' br' : '') +
        (rowOf(i) % 3 === 2 && rowOf(i) !== 8 ? ' bb' : '') +
        (S.given[i] ? ' given' : '') +
        (sel >= 0 && i === sel ? ' sel' : '') +
        (sel >= 0 && i !== sel && (rowOf(i) === rowOf(sel) || colOf(i) === colOf(sel) ||
          (Math.floor(rowOf(i) / 3) === Math.floor(rowOf(sel) / 3) && Math.floor(colOf(i) / 3) === Math.floor(colOf(sel) / 3))) ? ' peer' : '') +
        (selVal && v === selVal && i !== sel ? ' same' : '');
      var vs = c.querySelector('.sd-v');
      vs.textContent = v ? v : '';
      var ns = c.querySelector('.sd-notes');
      if (!v && S.notes[i] && S.notes[i].length) {
        var marks = '';
        for (var k = 1; k <= 9; k++) marks += '<i>' + (S.notes[i].indexOf(k) >= 0 ? k : '') + '</i>';
        ns.innerHTML = marks;
        ns.style.display = '';
      } else { ns.innerHTML = ''; ns.style.display = 'none'; }
    }
    // عدّاد كل رقم
    for (var n = 1; n <= 9; n++) {
      var used = S.grid.filter(function (x) { return x === n; }).length;
      var cnt = document.getElementById('sdC' + n);
      if (cnt) { cnt.textContent = used >= 9 ? '✓' : (9 - used); }
      var key = document.querySelector('.sd-key[data-n="' + n + '"]');
      if (key) key.classList.toggle('done', used >= 9);
    }
    var mis = document.getElementById('sdMis');
    if (mis) mis.textContent = '✕ ' + arNum(S.mistakes);
    var nt = document.getElementById('sdNotes');
    if (nt) nt.classList.toggle('on', S.notesMode);
  }

  function select(i) {
    if (S.given[i]) { S.sel = i; paint(); return; }
    S.sel = i;
    paint();
  }

  function place(n) {
    if (S.done || S.sel < 0) return;
    var i = S.sel;
    if (S.given[i]) return;
    if (S.notesMode) {
      if (S.grid[i]) return;
      var arr = S.notes[i] || (S.notes[i] = []);
      var k = arr.indexOf(n);
      if (k >= 0) arr.splice(k, 1); else { arr.push(n); arr.sort(); }
      paint(); save();
      return;
    }
    if (S.grid[i] === n) { S.grid[i] = 0; paint(); save(); return; }
    S.grid[i] = n;
    S.notes[i] = [];
    var cell = document.querySelector('.sd-cell[data-i="' + i + '"]');
    paint();
    if (!canPlace(S.grid.map(function (v, idx) { return idx === i ? 0 : v; }), i, n)) {
      S.mistakes++;
      if (cell) cell.classList.add('bad');
      setTimeout(function () {
        var c2 = document.querySelector('.sd-cell[data-i="' + i + '"]');
        if (c2) c2.classList.remove('bad');
      }, 900);
      paint();
    } else {
      // شيل المرشح من الصف والعمود والمربع
      for (var j = 0; j < 81; j++) {
        if (j === i) continue;
        var same = rowOf(j) === rowOf(i) || colOf(j) === colOf(i) ||
          (Math.floor(rowOf(j) / 3) === Math.floor(rowOf(i) / 3) && Math.floor(colOf(j) / 3) === Math.floor(colOf(i) / 3));
        if (same && S.notes[j]) {
          var p = S.notes[j].indexOf(n);
          if (p >= 0) S.notes[j].splice(p, 1);
        }
      }
    }
    save();
    checkWin();
  }

  function erase() {
    if (S.done || S.sel < 0 || S.given[S.sel]) return;
    S.grid[S.sel] = 0;
    S.notes[S.sel] = [];
    paint(); save();
  }

  function checkWin() {
    for (var i = 0; i < 81; i++) if (S.grid[i] === 0) return;
    // تحقق نهائي: كل صف وعمود ومربع سليم
    for (var k = 0; k < 9; k++) {
      var rs = {}, cs = {}, bs = {};
      for (var j = 0; j < 9; j++) {
        rs[S.grid[k * 9 + j]] = 1;
        cs[S.grid[j * 9 + k]] = 1;
        var br = Math.floor(k / 3) * 3, bc = (k % 3) * 3;
        bs[S.grid[(br + Math.floor(j / 3)) * 9 + bc + (j % 3)]] = 1;
      }
      if (Object.keys(rs).length !== 9 || Object.keys(cs).length !== 9 || Object.keys(bs).length !== 9) return;
    }
    S.done = true;
    stopTimer();
    clearSave();
    win();
  }

  function win() {
    var app = document.getElementById('sdApp');
    var best = {};
    try { best = JSON.parse(localStorage.getItem('vh.sudoku.best') || '{}'); } catch (e) {}
    var prev = best[S.diff];
    var isBest = !prev || S.elapsed < prev;
    if (isBest) { best[S.diff] = S.elapsed; try { localStorage.setItem('vh.sudoku.best', JSON.stringify(best)); } catch (e) {} }
    app.innerHTML = '<div class="sd-end">' +
      '<div class="sd-medal">✓</div>' +
      '<h2>خلصت اللغز</h2>' +
      '<p class="sd-stats"><span>' + diffName(S.diff) + '</span><span>' + fmtTime(S.elapsed) + '</span><span>✕ ' + arNum(S.mistakes) + '</span></p>' +
      (isBest ? '<p class="sd-best">أسرع وقت ليك في المستوى ده.</p>' : '<p class="sd-best">أحسن وقت: ' + fmtTime(prev) + '</p>') +
      '<div class="sd-actions">' +
        '<button class="vh-btn" type="button" id="sdAgain">لغز جديد</button>' +
        '<button class="vh-btn ghost" type="button" id="sdMenu">المستويات</button>' +
      '</div></div>';
    document.getElementById('sdAgain').addEventListener('click', function () { newGame(S.diff); });
    document.getElementById('sdMenu').addEventListener('click', renderHome);
  }

  /* ---------------- كيبورد ---------------- */
  function onKey(e) {
    if (S.done || !document.getElementById('sdBoard')) return;
    var k = e.key;
    if (k >= '1' && k <= '9') { place(+k); e.preventDefault(); return; }
    if (k === 'Backspace' || k === 'Delete') { erase(); e.preventDefault(); return; }
    if (k === 'n' || k === 'N') {
      S.notesMode = !S.notesMode; paint(); save(); e.preventDefault(); return;
    }
    var d = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[k];
    if (d != null) {
      e.preventDefault();
      if (S.sel < 0) S.sel = 0;
      else {
        var c = colOf(S.sel) + (d === -1 ? -1 : d === 1 ? 1 : 0);
        var r = rowOf(S.sel) + (d === -9 ? -1 : d === 9 ? 1 : 0);
        if (c >= 0 && c < 9 && r >= 0 && r < 9) S.sel = r * 9 + c;
      }
      paint();
    }
  }

  /* ---------------- تشغيل ---------------- */
  function boot() {
    var app = document.getElementById('sdApp');
    if (!app) return;
    var home = document.getElementById('sdHome');
    if (home) home.addEventListener('click', function () { save(); renderHome(); });
    document.addEventListener('keydown', onKey);
    window.addEventListener('beforeunload', save);
    var raw = loadRaw();
    if (raw && raw.grid && raw.grid.some(function (v) { return v === 0; })) resumeGame();
    else renderHome();
  }

  window.VHL_SUDOKU = {
    canPlace: canPlace, countSolutions: countSolutions, makePuzzle: makePuzzle,
    fill: fill, firstEmpty: firstEmpty, KEY: KEY
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
  }
})();
