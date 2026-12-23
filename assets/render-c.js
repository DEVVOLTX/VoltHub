/* الاتجاه ج — «مسار» */
(function () {
  'use strict';
  var D = window.VOLTHUB_LANGS.en, S = window.VH, svg = S.svg, esc = S.esc;
  var app = document.getElementById('app');
  var tab = new URLSearchParams(location.search).get('tab') || 'words';
  var TABS = [
    { id: 'roadmap', label: 'المسار', ico: 'roadmap', t: 0 },
    { id: 'words', label: 'كلمات', ico: 'words', t: D.words.length },
    { id: 'sentences', label: 'جمل', ico: 'sentences', t: D.sentences.length },
    { id: 'grammar', label: 'جرامر', ico: 'grammar', t: D.grammar.length },
    { id: 'shadowing', label: 'شادوينج', ico: 'shadow', t: D.shadowing.length }
  ];
  var ALL = D.words.length + D.sentences.length + D.grammar.length + D.shadowing.length;
  function done() { return S.count('words') + S.count('sentences') + S.count('grammar') + S.count('shadowing'); }
  function pct(id) { var t = (TABS.filter(function (x) { return x.id === id; })[0] || {}).t || 1; return Math.round(S.count(id) / t * 100); }

  function hero() {
    return '<section class="c-hero"><div class="c-hero-top"><div><h1>الإنجليزي <span class="chip lvl lvl-A">' + D.meta.level + '</span></h1>' +
      '<p>المسار هو الأساس، والتابات الجديدة بتملاه: كلمات · جمل · جرامر · شادوينج.</p></div>' +
      '<div class="stats"><span class="c-stat">' + svg('flame', 'sm') + ' ٧ أيام متواصلة</span><span class="c-stat">' + svg('spark', 'sm') + ' ١٢٠ نقطة</span></div></div>' +
      '<div class="c-seg">' + TABS.slice(1).map(function (t) {
        return '<div><div class="bar"><i style="width:' + pct(t.id) + '%"></i></div><span>' + t.label + ' ' + S.count(t.id) + '/' + t.t + '</span></div>';
      }).join('') + '</div></section>';
  }

  function tabs() {
    return '<nav class="c-tabs">' + TABS.map(function (t, i) {
      var p = t.id === 'roadmap' ? 0 : pct(t.id);
      return '<button class="c-tab ' + (tab === t.id ? 'on' : '') + ' ' + (p >= 100 ? 'done' : '') + '" data-tab="' + t.id + '">' +
        '<span class="dot">' + (p >= 100 ? svg('check', 'sm') : '<b>' + (i + 1) + '</b>') + '</span><span>' + t.label + '</span></button>';
    }).join('') + '</nav>';
  }

  function rows(words) {
    return '<ul class="c-rows">' + words.map(function (w) {
      var on = S.saved('words', w.id);
      return '<li><button class="c-check ' + (on ? 'on' : '') + '" data-save="words:' + w.id + '" aria-label="حفظتها">' + svg('check', 'sm') + '</button>' +
        '<span class="w ltr">' + esc(w.en) + '</span><span class="ar">' + esc(w.ar) + '</span><span class="say">' + esc(w.say) + '</span>' +
        '<button class="iconbtn sm sv" data-speak="' + esc(w.en) + '" data-rate="0.85" aria-label="اسمع">' + svg('play', 'sm') + '</button></li>';
    }).join('') + '</ul>';
  }

  function body() {
    if (tab === 'words') {
      return '<div class="c-rail">' +
        '<div class="c-node"><div class="c-card"><h3>المجموعة ١ · كلمات أول أسبوع <span class="chip">' + D.words.length + ' كلمة</span></h3>' +
        '<p class="sub">ابدأ بالكلمات اللي بتتكرر كل يوم. كل كلمة ليها نطق مكتوب وزرار صوت.</p>' + rows(D.words.slice(0, 6)) +
        '<div class="c-more"><span class="c-pill">١٢ كلمة كمان في نفس المجموعة</span><span class="c-pill">' + S.count('words') + ' محفوظة</span></div></div></div>' +
        '<div class="c-node next"><div class="c-card"><h3>مراجعة سريعة</h3><p class="sub">بعد ما تخلص ١٠ كلمات، مراجعة ٥ دقايق بتثبّت اللي حفظته.</p></div></div>' +
        '<div class="c-node next"><div class="c-card"><h3>كلمات المجموعة ٢</h3><p class="sub">بتفتح لما تحفظ ١٥ كلمة من المجموعة الأولى.</p></div></div></div>' +
        '<div class="c-footbar">' + svg('target', 'sm') + '<p>الهدف النهاردة: ٥ كلمات + جملتين. باقي ' + (D.words.length - S.count('words')) + ' كلمة في التاب.</p></div>';
    }
    if (tab === 'sentences') {
      return '<div class="c-rail">' + D.sentences.slice(0, 4).map(function (s, i) {
        return '<div class="c-node' + (i > 1 ? ' next' : '') + '"><div class="c-card"><h3>جملة ' + (i + 1) +
          '<span class="chip lvl lvl-' + s.level[0] + '">' + s.level + '</span><span class="chip">' + esc(s.topic) + '</span></h3>' +
          '<div class="c-quote"><p class="en">' + esc(s.en) + '</p><p class="ar">' + esc(s.ar) + '</p></div>' +
          '<div class="c-more"><button class="iconbtn sm" data-speak="' + esc(s.en) + '" data-rate="0.9">' + svg('play', 'sm') + '</button>' +
          '<button class="iconbtn sm" data-speak="' + esc(s.en) + '" data-rate="0.7">' + svg('clock', 'sm') + '</button>' +
          '<button class="c-pill" data-save="sentences:' + s.id + '">حفظتها</button></div></div></div>';
      }).join('') + '</div>';
    }
    if (tab === 'grammar') {
      return '<div class="c-rail">' + D.grammar.map(function (g, i) {
        return '<div class="c-node' + (i ? ' next' : '') + '"><div class="c-card"><h3>' + esc(g.title) +
          '<span class="chip lvl lvl-' + g.level[0] + '">' + g.level + '</span></h3>' +
          '<p class="sub">' + esc(g.summary) + '</p>' +
          '<div class="c-quote"><p class="en">' + esc(g.formula.aff) + '</p><p class="ar">' + esc(g.examples[0].en) + ' — ' + esc(g.examples[0].ar) + '</p></div>' +
          '<div class="c-more"><button class="iconbtn sm" data-speak="' + esc(g.examples[0].en) + '" data-rate="0.9">' + svg('play', 'sm') + '</button>' +
          '<span class="c-pill">تمرين: ٣ أسئلة</span><button class="c-pill" data-save="grammar:' + g.id + '">خلّصت القاعدة</button></div></div></div>';
      }).join('') + '</div>';
    }
    if (tab === 'shadowing') {
      return '<div class="c-rail">' + D.shadowing.map(function (c, i) {
        return '<div class="c-node' + (i ? ' next' : '') + '"><div class="c-card"><h3>' + esc(c.title) +
          '<span class="chip lvl lvl-' + c.level[0] + '">' + c.level + '</span><span class="chip">' + c.secs + ' ثانية</span></h3>' +
          '<p class="sub">' + esc(c.scene) + ' · ' + esc(c.focus) + '</p>' +
          '<ul class="c-rows">' + c.lines.slice(0, 3).map(function (l) {
            return '<li><span class="ico sm" style="color:var(--purple-2)">' + svg('shadow', 'sm') + '</span><span class="ar" style="font-size:12px">' + esc(l.en) + '</span>' +
              '<button class="iconbtn sm sv" data-speak="' + esc(l.en) + '" data-rate="0.9">' + svg('play', 'sm') + '</button></li>';
          }).join('') + '</ul>' +
          '<div class="c-more"><button class="iconbtn sm" data-speak="' + esc(c.lines[0].en) + '" data-rate="0.7">' + svg('clock', 'sm') + '</button>' +
          '<span class="c-pill">سجّل صوتك وقارن</span><button class="c-pill" data-save="shadowing:' + c.id + '">خلّصت المقطع</button></div></div></div>';
      }).join('') + '</div>';
    }
    return '<div class="c-rail"><div class="c-node"><div class="c-card"><h3>المسار الحالي</h3>' +
      '<p class="sub">المراحل والخطوات زي ما هي. التابات دي بتفتح على نفس المحتوى بس بشكل مرتب للمراجعة اليومية.</p></div></div></div>';
  }

  function render() {
    app.innerHTML = '<div class="c-wrap">' + hero() + tabs() + body() + '</div>';
    app.querySelectorAll('.c-tab').forEach(function (b) { b.onclick = function () { tab = b.dataset.tab; render(); }; });
    app.querySelectorAll('[data-save]').forEach(function (b) {
      b.onclick = function () {
        var p = b.dataset.save.split(':'), on = S.toggle(p[0], p[1]);
        if (b.classList.contains('c-check')) { b.classList.toggle('on', on); }
        else { b.textContent = on ? 'اتعمل' : (p[0] === 'shadowing' ? 'خلّصت المقطع' : 'خلّصت القاعدة'); }
      };
    });
  }
  render();
  if (VHSpeech) VHSpeech.ready();
})();
