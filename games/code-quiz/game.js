/* ============================================================
   كمّل الكود — لعبة بازل سريعة داخل VoltHub
   كل سؤال من مواضيع مراحل المنصة. إجابة واحدة صح لكل سؤال.
   ============================================================ */
(function () {
  'use strict';

  var BANK = [
    { t: 'HTML', q: 'إزاي نربط الصفحة بملف ستايل خارجي؟', code: '<link rel="stylesheet" ____="style.css">', a: 'href', w: ['src', 'url'] },
    { t: 'HTML', q: 'إزاي نعرض صورة؟', code: '<img ____="logo.png" alt="لوجو">', a: 'src', w: ['href', 'link'] },
    { t: 'CSS', q: 'إيه الخاصية اللي بتغيّر لون النص؟', code: 'p { ____: #00d4e8; }', a: 'color', w: ['background', 'border'] },
    { t: 'CSS', q: 'إيه قيمة display اللي بتعمل تخطيط شبكي؟', code: '.grid { display: ____; }', a: 'grid', w: ['inline', 'block'] },
    { t: 'JavaScript', q: 'إيه المقارنة اللي تقارن القيمة والنوع مع بعض؟', code: 'if (a ____ b) { }', a: '===', w: ['=', '!'] },
    { t: 'JavaScript', q: 'إزاي نعمل مصفوفة جديدة بعد تحويل كل عنصر؟', code: 'const out = nums.____(n => n * 2);', a: 'map', w: ['push', 'pop'] },
    { t: 'JavaScript', q: 'إزاي نكتب دالة سهم (arrow function)؟', code: 'const add = (a, b) ____ a + b;', a: '=>', w: ['->', '::'] },
    { t: 'JavaScript', q: 'إزاي نحفظ قيمة تفضل بعد ما تقفل الصفحة؟', code: 'localStorage.____("theme", "dark");', a: 'setItem', w: ['getItem', 'removeItem'] },
    { t: 'Python', q: 'إزاي نلف على الأرقام من ٠ لـ ٤؟', code: 'for i in ____(5):\n    print(i)', a: 'range', w: ['len', 'list'] },
    { t: 'Python', q: 'بأي كلمة بنعرّف دالة؟', code: '____ greet(name):\n    return "أهلاً " + name', a: 'def', w: ['func', 'function'] },
    { t: 'Git', q: 'إيه الأمر اللي بيسجّل تغييراتك في الريبو؟', code: 'git ____ -m "أول نسخة"', a: 'commit', w: ['push', 'clone'] },
    { t: 'شبكات', q: 'إيه العنوان اللي بيميّز الجهاز في الشبكة؟', code: 'ping 192.168.1.1', a: 'IP', w: ['DNS', 'MAC'] },
    { t: 'أمن', q: 'الحرف s في https معناه إيه؟', code: 'https://example.com', a: 'اتصال مشفّر', w: ['سرعة أعلى', 'ضغط الملفات'] },
    { t: 'SQL', q: 'من أي جدول بنقرأ البيانات؟', code: 'SELECT * ____ users;', a: 'FROM', w: ['WHERE', 'ORDER'] },
    { t: 'SQL', q: 'إزاي نفلتر الصفوف بشرط؟', code: 'SELECT * FROM users ____ age > 18;', a: 'WHERE', w: ['GROUP', 'LIMIT'] },
    { t: 'Linux', q: 'إيه الأمر اللي بيعرض ملفات الفولدر؟', code: '$ ____\nnotes.txt  projects/', a: 'ls', w: ['cd', 'rm'] }
  ];

  var ROUNDS = 10, TIME_MS = 7000, HEARTS = 3;
  var BEST_KEY = 'volthub.codequiz.best.v1';

  var cv = document.getElementById('cq');
  var ctx = cv.getContext('2d');
  var W = cv.width, H = cv.height;

  var state = 'intro';
  var deck = [], idx = 0, score = 0, hearts = HEARTS, best = 0;
  var deadline = 0, now = 0, picked = -1, feedback = 0, feedbackOk = false;
  var order = [];
  var boxes = [];

  try { best = parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0; } catch (e) { best = 0; }

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }

  function startGame() {
    deck = shuffle(BANK).slice(0, ROUNDS);
    idx = 0; score = 0; hearts = HEARTS; state = 'play'; picked = -1; feedback = 0;
    nextQuestion();
  }
  function nextQuestion() {
    if (idx >= deck.length || hearts <= 0) { endGame(); return; }
    var q = deck[idx];
    order = shuffle([q.a].concat(q.w));
    picked = -1; feedback = 0;
    deadline = performance.now() + TIME_MS;
  }
  function endGame() {
    state = 'over';
    if (score > best) { best = score; try { localStorage.setItem(BEST_KEY, String(best)); } catch (e) {} }
  }
  function answer(i) {
    if (state !== 'play' || feedback || i < 0 || i > 2) return;
    var q = deck[idx];
    picked = i;
    feedbackOk = (order[i] === q.a);
    if (feedbackOk) {
      var left = Math.max(0, deadline - performance.now());
      score += 100 + Math.round(left / 100);
    } else hearts--;
    feedback = performance.now();
  }

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function bg() {
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#0b0722'); g.addColorStop(.55, '#0a0620'); g.addColorStop(1, '#06040f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = .10; ctx.strokeStyle = '#7c3aed'; ctx.lineWidth = 1;
    for (var x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (var y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.restore();
  }
  function heart(x, y, filled) {
    ctx.save(); ctx.translate(x, y); ctx.scale(.85, .85);
    ctx.beginPath(); ctx.moveTo(0, 6);
    ctx.bezierCurveTo(-12, -6, -18, 8, 0, 20);
    ctx.bezierCurveTo(18, 8, 12, -6, 0, 6);
    ctx.closePath();
    ctx.fillStyle = filled ? '#ff3d71' : 'rgba(255,255,255,.13)';
    ctx.fill(); ctx.restore();
  }
  function wrapText(text, x, y, maxW, lh) {
    var words = text.split(' '), line = '', yy = y;
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, yy); line = words[i]; yy += lh; }
      else line = test;
    }
    if (line) ctx.fillText(line, x, yy);
    return yy;
  }
  function bigBtn(y, label, g1, g2, ink) {
    var b = { x: W / 2 - 140, y: y, w: 280, h: 80 };
    var g = ctx.createLinearGradient(b.x, b.y, b.x + b.w, b.y + b.h);
    g.addColorStop(0, g1); g.addColorStop(1, g2);
    ctx.fillStyle = g; rr(b.x, b.y, b.w, b.h, 18); ctx.fill();
    ctx.fillStyle = ink; ctx.font = '900 30px Cairo, Tahoma, sans-serif'; ctx.textAlign = 'center'; ctx.direction = 'rtl';
    ctx.fillText(label, W / 2, b.y + 52);
    boxes = [b];
  }
  function drawIntro() {
    ctx.textAlign = 'center'; ctx.direction = 'rtl';
    ctx.fillStyle = '#fff'; ctx.font = '900 52px Cairo, Tahoma, sans-serif';
    ctx.fillText('كمّل الكود', W / 2, 168);
    ctx.font = '600 23px Cairo, Tahoma, sans-serif'; ctx.fillStyle = '#a78bfa';
    ctx.fillText('سطر ناقص و٣ اختيارات — ٧ ثواني لكل سؤال', W / 2, 214);
    ctx.fillStyle = 'rgba(255,255,255,.05)'; rr(60, 254, W - 120, 148, 20); ctx.fill();
    ctx.strokeStyle = 'rgba(167,139,250,.35)'; ctx.stroke();
    ctx.fillStyle = '#cfc6ff'; ctx.font = '700 21px Cairo, Tahoma, sans-serif';
    ctx.fillText('دوس على الاختيار الصح', W / 2, 302);
    ctx.fillText('أو استخدم الأرقام ١ ٢ ٣', W / 2, 338);
    ctx.fillStyle = '#8b84b8'; ctx.font = '700 19px Cairo, Tahoma, sans-serif';
    ctx.fillText('أعلى نتيجة: ' + arNum(best), W / 2, 378);
    bigBtn(438, 'ابدأ', '#22d3ee', '#0891b2', '#04121a');
  }
  function drawPlay() {
    var q = deck[idx];
    ctx.direction = 'rtl'; ctx.textAlign = 'right';
    ctx.fillStyle = '#9b93c4'; ctx.font = '700 19px Cairo, Tahoma, sans-serif';
    ctx.fillText('سؤال ' + arNum(idx + 1) + ' من ' + arNum(deck.length), W - 28, 50);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff'; ctx.font = '900 26px Cairo, Tahoma, sans-serif';
    ctx.fillText(arNum(score), 28, 52);
    for (var h = 0; h < HEARTS; h++) heart(W - 34 - h * 32, 74, h < hearts);

    var left = Math.max(0, deadline - now), p = left / TIME_MS;
    ctx.fillStyle = 'rgba(255,255,255,.08)'; rr(28, 102, W - 56, 12, 6); ctx.fill();
    var tg = ctx.createLinearGradient(28, 0, W - 28, 0);
    tg.addColorStop(0, p > .35 ? '#22d3ee' : '#ff3d71'); tg.addColorStop(1, p > .35 ? '#7c3aed' : '#ff3d71');
    ctx.fillStyle = tg; rr(28, 102, Math.max(6, (W - 56) * p), 12, 6); ctx.fill();

    ctx.textAlign = 'right'; ctx.direction = 'rtl';
    ctx.fillStyle = '#22d3ee'; ctx.font = '800 18px Cairo, Tahoma, sans-serif';
    ctx.fillText(q.t, W - 28, 156);
    ctx.fillStyle = '#eef2ff'; ctx.font = '700 26px Cairo, Tahoma, sans-serif';
    var qEnd = wrapText(q.q, W - 28, 198, W - 56, 34);

    var lines = q.code.split('\n');
    var codeY = qEnd + 26, codeH = 34 + lines.length * 32;
    ctx.fillStyle = 'rgba(0,0,0,.55)'; rr(28, codeY, W - 56, codeH, 16); ctx.fill();
    ctx.strokeStyle = 'rgba(34,211,238,.28)'; ctx.stroke();
    ctx.direction = 'ltr'; ctx.textAlign = 'left';
    ctx.fillStyle = '#9ef7ff'; ctx.font = '600 23px "JetBrains Mono", Consolas, monospace';
    for (var i = 0; i < lines.length; i++) ctx.fillText(lines[i], 50, codeY + 40 + i * 32);

    boxes = [];
    var oy = codeY + codeH + 28;
    for (var k = 0; k < order.length; k++) {
      var b = { x: 28, y: oy + k * 92, w: W - 56, h: 76, i: k };
      var chosen = picked === k, isRight = order[k] === q.a;
      var fill = 'rgba(255,255,255,.06)', stroke = 'rgba(255,255,255,.14)', ink = '#eef2ff';
      if (feedback && chosen) { fill = feedbackOk ? 'rgba(34,197,94,.22)' : 'rgba(255,61,113,.22)'; stroke = feedbackOk ? '#22c55e' : '#ff3d71'; }
      else if (feedback && isRight) { fill = 'rgba(34,197,94,.16)'; stroke = 'rgba(34,197,94,.6)'; ink = '#b9f6c8'; }
      ctx.fillStyle = fill; rr(b.x, b.y, b.w, b.h, 16); ctx.fill();
      ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1;
      ctx.fillStyle = 'rgba(124,58,237,.35)'; rr(b.x + b.w - 62, b.y + 18, 40, 40, 12); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '800 21px Cairo, Tahoma, sans-serif';
      ctx.textAlign = 'center'; ctx.direction = 'ltr';
      ctx.fillText(arNum(k + 1), b.x + b.w - 42, b.y + 45);
      ctx.textAlign = 'left'; ctx.direction = 'ltr';
      ctx.fillStyle = ink; ctx.font = '700 23px "JetBrains Mono", Consolas, monospace';
      ctx.fillText(order[k], b.x + 24, b.y + 47);
      boxes.push(b);
    }
  }
  function drawOver() {
    ctx.direction = 'rtl'; ctx.textAlign = 'center';
    ctx.fillStyle = '#fff'; ctx.font = '900 44px Cairo, Tahoma, sans-serif';
    ctx.fillText('خلصت الجولة', W / 2, 190);
    ctx.fillStyle = '#22d3ee'; ctx.font = '900 70px Cairo, Tahoma, sans-serif';
    ctx.fillText(arNum(score), W / 2, 290);
    ctx.font = '700 22px Cairo, Tahoma, sans-serif'; ctx.fillStyle = '#a78bfa';
    ctx.fillText('أعلى نتيجة: ' + arNum(best), W / 2, 340);
    bigBtn(410, 'العب تاني', '#8b5cf6', '#6d28d9', '#fff');
  }

  function loop(t) {
    now = t || performance.now();
    bg();
    if (state === 'intro') drawIntro();
    else if (state === 'play') {
      drawPlay();
      if (feedback) { if (now - feedback > 700) { idx++; nextQuestion(); } }
      else if (now > deadline) { hearts--; picked = -1; feedbackOk = false; feedback = now; }
    } else drawOver();
    requestAnimationFrame(loop);
  }

  function hit(ev) {
    var r = cv.getBoundingClientRect();
    var x = (ev.clientX - r.left) * (W / r.width);
    var y = (ev.clientY - r.top) * (H / r.height);
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        if (state === 'play' && typeof b.i === 'number') answer(b.i);
        else startGame();
        return;
      }
    }
  }
  cv.addEventListener('click', hit);
  cv.addEventListener('touchstart', function (e) { if (e.touches[0]) { hit(e.touches[0]); e.preventDefault(); } }, { passive: false });
  window.addEventListener('keydown', function (e) {
    if (state === 'play' && (e.key === '1' || e.key === '2' || e.key === '3')) answer(parseInt(e.key, 10) - 1);
    else if (state !== 'play' && (e.key === 'Enter' || e.key === ' ')) startGame();
  });
  document.getElementById('vhRestart').addEventListener('click', function () { state = 'intro'; score = 0; hearts = HEARTS; idx = 0; });

  requestAnimationFrame(loop);
})();
