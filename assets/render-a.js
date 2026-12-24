/* الاتجاه أ — «بطاقة» */
(function () {
  'use strict';
  var D = window.VOLTHUB_LANGS.en, S = window.VH, svg = S.svg, esc = S.esc;
  var app = document.getElementById('app');
  var tab = new URLSearchParams(location.search).get('tab') || 'words';
  var wi = 0, si = 0, gi = 0;
  var TABS = [
    { id: 'roadmap', label: 'المسار', ico: 'roadmap', n: '٥ مراحل' },
    { id: 'words', label: 'كلمات', ico: 'words', n: D.words.length },
    { id: 'sentences', label: 'جمل', ico: 'sentences', n: D.sentences.length },
    { id: 'grammar', label: 'جرامر', ico: 'grammar', n: D.grammar.length },
    { id: 'shadowing', label: 'شادوينج', ico: 'shadow', n: D.shadowing.length }
  ];
  var speed = 1;

  function pct() { return Math.round((S.count('words') / D.words.length) * 100); }

  function head() {
    return '<div class="a-crumb">المسارات <i>·</i> اللغات <i>·</i> <b>الإنجليزي</b></div>' +
      '<h1>الإنجليزي <span class="chip lvl lvl-A">' + D.meta.level + '</span></h1>' +
      '<p class="a-sub">خمس تابات جوه صفحة اللغة: المسار · كلمات · جمل · جرامر · شادوينج. النطق بصوت الجهاز — من غير ملفات ولا مفاتيح.</p>';
  }

  function render() {
    app.innerHTML =
      '<div class="a-wrap"><header class="a-head"><div>' + head() + '</div>' +
      '<div class="a-prog">' + S.ring(pct(), 52) + '<span><b>خلّصت ' + S.count('words') + ' من ' + D.words.length + '</b>كلمات محفوظة</span></div></header>' +
      '<nav class="a-tabs">' + TABS.map(function (t) {
        return '<button class="a-tab ' + (tab === t.id ? 'on' : '') + '" data-tab="' + t.id + '">' + svg(t.ico) +
          '<span>' + t.label + '</span><span class="n">' + t.n + '</span></button>';
      }).join('') + '</nav><main id="panel"></main></div>' +
      '<div id="ttsNote" hidden style="position:fixed;bottom:14px;inset-inline:14px;max-width:640px;margin:auto;padding:11px 14px;border-radius:14px;font-size:12.5px;line-height:1.8;border:1px solid rgba(251,191,36,.35);background:#2a1f06;color:#ffe0ad;z-index:50">جهازك مافيهوش صوت إنجليزي مثبّت — النطق المكتوب والـIPA شغالين، وتركيب صوت إنجليزي من إعدادات الجهاز بيشغّل الزرار.</div>';

    app.querySelectorAll('.a-tab').forEach(function (b) {
      b.onclick = function () { tab = b.dataset.tab; render(); };
    });
    document.getElementById('panel').innerHTML = panels();
    wire();
  }

  function panels() {
    if (tab === 'words') return wordPanel();
    if (tab === 'sentences') return sentPanel();
    if (tab === 'grammar') return gramPanel();
    if (tab === 'shadowing') return shadowPanel();
    return roadPanel();
  }

  function wordPanel() {
    var w = D.words[wi], isSaved = S.saved('words', w.id);
    return '<article class="a-card">' +
      '<div class="a-card-top"><span class="chip lvl lvl-' + w.level[0] + '">' + w.level + '</span>' +
      '<span class="chip">' + esc(w.topic) + '</span>' +
      '<span class="a-idx mono">' + (wi + 1) + ' / ' + D.words.length + '</span></div>' +
      '<h2 class="a-word ltr">' + esc(w.en) + '</h2>' +
      '<div class="a-say"><span class="ipa mono ltr">' + esc(w.ipa) + '</span><i class="dot"></i><span class="say-ar">' + esc(w.say) + '</span>' +
      '<span class="chip pos">' + esc(w.pos) + '</span></div>' +
      '<div class="a-ar">' + esc(w.ar) + '</div>' +
      '<div class="a-ex"><button class="iconbtn sm" data-speak="' + esc(w.ex.en) + '" data-rate="0.9" aria-label="اسمع الجملة">' + svg('play', 'sm') + '</button>' +
      '<div><p class="en ltr">' + esc(w.ex.en) + '</p><p class="ar">' + esc(w.ex.ar) + '</p></div></div>' +
      (w.note ? '<div class="a-note">' + svg('spark', 'sm') + '<div><b>الغلطة الشائعة: </b>' + esc(w.note) + '</div></div>' : '') +
      (w.spell ? '<div class="a-note" style="border-color:rgba(167,139,250,.32);background:rgba(124,58,237,.14);color:#ddd3ff">' + svg('lock', 'sm') + '<div><b>لو حبيت تتهجّاها في التليفون (NATO): </b><span class="mono ltr" style="font-size:11.5px">' + esc(w.spell) + '</span></div></div>' : '') +
      '<div class="a-actions">' +
      '<button class="btn" data-speak="' + esc(w.en) + '" data-rate="0.85">' + svg('play', 'sm') + ' اسمع الكلمة</button>' +
      '<button class="btn ghost" data-speak="' + esc(w.ex.en) + '" data-rate="0.9">' + svg('play', 'sm') + ' اسمع الجملة</button>' +
      '<button class="btn ' + (isSaved ? 'ok' : 'purple') + '" data-save="words:' + w.id + '" aria-pressed="' + isSaved + '">' + svg('check', 'sm') + (isSaved ? ' محفوظة' : ' حفظتها') + '</button>' +
      '</div>' +
      '<div class="a-foot"><button class="iconbtn ghost sm" data-nav="-1" aria-label="الكلمة السابقة">' + svg('arrowL', 'sm') + '</button>' +
      '<div class="bar"><i style="width:' + ((wi + 1) / D.words.length * 100) + '%"></i></div>' +
      '<span class="mono">' + (wi + 1) + '/' + D.words.length + '</span>' +
      '<button class="iconbtn ghost sm" data-nav="1" aria-label="الكلمة التالية">' + svg('arrow', 'sm') + '</button></div>' +
      '</article>';
  }

  function sentPanel() {
    var s = D.sentences[si], isSaved = S.saved('sentences', s.id);
    return '<article class="a-card">' +
      '<div class="a-card-top"><span class="chip lvl lvl-' + s.level[0] + '">' + s.level + '</span><span class="chip">' + esc(s.topic) + '</span>' +
      '<span class="a-idx mono">' + (si + 1) + ' / ' + D.sentences.length + '</span></div>' +
      '<p class="a-sent-en ltr">' + esc(s.en) + '</p>' +
      '<p class="a-sent-ar">' + esc(s.ar) + '</p>' +
      '<div class="a-why"><b>بتتدرّب على: </b>' + esc(s.why) + '</div>' +
      '<div class="a-actions">' +
      '<button class="btn" data-speak="' + esc(s.en) + '" data-rate="0.9">' + svg('play', 'sm') + ' اسمع الجملة</button>' +
      '<button class="btn ghost" data-speak="' + esc(s.en) + '" data-rate="0.7">' + svg('clock', 'sm') + ' ببطء</button>' +
      '<button class="btn ' + (isSaved ? 'ok' : 'purple') + '" data-save="sentences:' + s.id + '" aria-pressed="' + isSaved + '">' + svg('check', 'sm') + (isSaved ? ' محفوظة' : ' حفظتها') + '</button></div>' +
      '<div class="a-foot"><button class="iconbtn ghost sm" data-nav="-1">' + svg('arrowL', 'sm') + '</button>' +
      '<div class="bar"><i style="width:' + ((si + 1) / D.sentences.length * 100) + '%"></i></div><span class="mono">' + (si + 1) + '/' + D.sentences.length + '</span>' +
      '<button class="iconbtn ghost sm" data-nav="1">' + svg('arrow', 'sm') + '</button></div></article>';
  }

  function gramPanel() {
    var g = D.grammar[gi];
    return '<article class="a-card">' +
      '<div class="a-card-top"><span class="chip lvl lvl-' + g.level[0] + '">' + g.level + '</span><span class="chip pos">' + esc(g.en) + '</span>' +
      '<span class="a-idx mono">قاعدة ' + (gi + 1) + ' / ' + D.grammar.length + '</span></div>' +
      '<h2 class="a-ar" style="font-size:21px;margin-top:12px">' + esc(g.title) + '</h2>' +
      '<p class="a-rule">' + esc(g.summary) + '</p>' +
      '<div class="a-form"><div><span class="k">+</span><code>' + esc(g.formula.aff) + '</code></div>' +
      '<div><span class="k">−</span><code>' + esc(g.formula.neg) + '</code></div>' +
      '<div><span class="k">?</span><code>' + esc(g.formula.q) + '</code></div></div>' +
      '<div class="a-exlist">' + g.examples.map(function (e) {
        return '<div><button class="iconbtn ghost sm" data-speak="' + esc(e.en) + '" data-rate="0.9">' + svg('play', 'sm') + '</button>' +
          '<div><p class="ltr">' + esc(e.en) + '</p><p class="ar">' + esc(e.ar) + '</p></div></div>';
      }).join('') + '</div>' +
      '<div class="a-note">' + svg('spark', 'sm') + '<div><b>الغلطة: </b><span class="ltr mono" style="color:#ffb3b3">' + esc(g.mistake.wrong) + '</span><br><b>الصح: </b><span class="ltr mono" style="color:#b9f7c9">' + esc(g.mistake.right) + '</span><br>' + esc(g.mistake.why) + '</div></div>' +
      '<div class="a-quiz" data-g="' + g.id + '"><h4>تمرين سريع — دوس على الإجابة الصح</h4>' +
      '<p style="margin:0 0 10px;font-size:14px" class="ltr">' + esc(g.quiz[0].q) + '</p>' +
      g.quiz[0].options.map(function (o, i) {
        return '<button class="a-qopt ltr" data-a="' + i + '">' + esc(o) + '</button>';
      }).join('') + '<div class="a-qfb" hidden></div></div>' +
      '<div class="a-foot"><button class="iconbtn ghost sm" data-nav="-1">' + svg('arrowL', 'sm') + '</button>' +
      '<div class="bar"><i style="width:' + ((gi + 1) / D.grammar.length * 100) + '%"></i></div><span class="mono">' + (gi + 1) + '/' + D.grammar.length + '</span>' +
      '<button class="iconbtn ghost sm" data-nav="1">' + svg('arrow', 'sm') + '</button></div></article>';
  }

  function shadowPanel() {
    var c = D.shadowing[0], isSaved = S.saved('shadowing', c.id);
    return '<article class="a-card">' +
      '<div class="a-clip-head"><span class="chip lvl lvl-' + c.level[0] + '">' + c.level + '</span>' +
      '<span class="chip">' + svg('clock', 'sm') + ' ' + c.secs + ' ثانية</span>' +
      '<div class="a-speeds" style="margin-inline-start:auto">' + [0.7, 0.85, 1].map(function (r) {
        return '<button data-speed="' + r + '" class="' + (speed === r ? 'on' : '') + '">' + r + '×</button>';
      }).join('') + '</div></div>' +
      '<h2 class="a-ar" style="font-size:20px;margin:12px 0 0">' + esc(c.title) + '</h2>' +
      '<p class="a-clip-meta">' + esc(c.scene) + ' · <b style="color:#bff4ff">' + esc(c.focus) + '</b></p>' +
      '<div class="a-actions" style="margin-top:12px">' +
      '<button class="btn" data-play-all="' + c.id + '">' + svg('play', 'sm') + ' شغّل المقطع كله</button>' +
      '<button class="btn ghost" data-speak="' + esc(c.lines[0].en) + '" data-rate="' + (0.9 * speed) + '">' + svg('play', 'sm') + ' أول جملة</button></div>' +
      '<ul class="a-lines">' + c.lines.map(function (l, i) {
        return '<li><button class="iconbtn ghost sm" data-speak="' + esc(l.en) + '" data-rate="' + (0.9 * speed) + '">' + svg('play', 'sm') + '</button>' +
          '<div><p class="en ltr" style="margin:0">' + esc(l.en) + '</p><p class="ar">' + esc(l.ar) + '</p></div></li>';
      }).join('') + '</ul>' +
      '<div class="a-rec">' + svg('mic') + '<p><b>سجّل صوتك وقارن</b>اضغط المايك، قول الجملة، واسمّع نفسك بعدين اسمّع الأصل — الفرق هو اللي بتصلّحه.</p>' +
      '<button class="btn purple" style="margin-inline-start:auto" data-rec>سجّل</button></div>' +
      '<div class="a-foot"><button class="btn ghost" data-save="shadowing:' + c.id + '" aria-pressed="' + isSaved + '">' + svg('check', 'sm') + (isSaved ? ' اتعمل' : ' خلّصت المقطع') + '</button>' +
      '<span class="mono" style="margin-inline-start:auto">مقطع ١ / ٢</span></div></article>';
  }

  function roadPanel() {
    var rows = [['words', 'كلمات', D.words.length], ['sentences', 'جمل', D.sentences.length], ['grammar', 'جرامر', D.grammar.length], ['shadowing', 'شادوينج', D.shadowing.length]];
    return '<article class="a-card"><div class="a-card-top"><span class="chip">تاب المسار</span><span class="a-idx mono">موجود بالفعل</span></div>' +
      '<h2 class="a-ar" style="font-size:20px;margin:12px 0 6px">المسار زي ما هو — التابات الجديدة بتوسّعه</h2>' +
      '<p class="a-rule">المسار الحالي (المراحل والخطوات) بيفضل زي ما هو. كل تاب جديد بياخد جزء من المسار ويوسّعه: الكلمات للمفردات، الجمل للكلام اليومي، الجرامر للقواعد، والشادوينج للنطق.</p>' +
      '<div class="a-path">' + rows.map(function (r) {
        var p = Math.round(S.count(r[0]) / r[2] * 100);
        return '<a href="?tab=' + r[0] + '"><span class="ico sm">' + svg(r[0] === 'words' ? 'words' : r[0] === 'sentences' ? 'sentences' : r[0] === 'grammar' ? 'grammar' : 'shadow') + '</span>' +
          '<div><div class="t">' + r[1] + '</div><div class="s">' + S.count(r[0]) + ' من ' + r[2] + '</div></div>' +
          '<div class="bar"><i style="width:' + p + '%"></i></div></a>';
      }).join('') + '</div></article>';
  }

  function wire() {
    var p = document.getElementById('panel');
    p.querySelectorAll('[data-nav]').forEach(function (b) {
      b.onclick = function () {
        var d = +b.dataset.nav;
        if (tab === 'words') wi = (wi + d + D.words.length) % D.words.length;
        if (tab === 'sentences') si = (si + d + D.sentences.length) % D.sentences.length;
        if (tab === 'grammar') gi = (gi + d + D.grammar.length) % D.grammar.length;
        render();
      };
    });
    p.querySelectorAll('[data-save]').forEach(function (b) {
      b.onclick = function () {
        var parts = b.dataset.save.split(':');
        var on = S.toggle(parts[0], parts[1]);
        b.setAttribute('aria-pressed', on);
        b.classList.toggle('ok', on); b.classList.toggle('purple', !on);
        b.innerHTML = svg('check', 'sm') + (on ? ' محفوظة' : (parts[0] === 'shadowing' ? ' خلّصت المقطع' : ' حفظتها'));
      };
    });
    p.querySelectorAll('[data-speed]').forEach(function (b) {
      b.onclick = function () { speed = +b.dataset.speed; render(); };
    });
    p.querySelectorAll('.a-qopt').forEach(function (b) {
      b.onclick = function () {
        var g = D.grammar[gi], i = +b.dataset.a, box = b.parentElement;
        box.querySelectorAll('.a-qopt').forEach(function (x, xi) {
          x.disabled = true;
          if (xi === g.quiz[0].a) x.classList.add('ok');
        });
        if (i !== g.quiz[0].a) b.classList.add('bad');
        var fb = box.querySelector('.a-qfb');
        fb.hidden = false; fb.textContent = g.quiz[0].why;
      };
    });
    p.querySelectorAll('[data-play-all]').forEach(function (b) {
      b.onclick = function () {
        var c = D.shadowing[0], i = 0;
        (function step() {
          if (i >= c.lines.length) return;
          VHSpeech.speak(c.lines[i++].en, { rate: 0.9 * speed }).then(step);
        })();
      };
    });
  }

  render();
  if (VHSpeech) VHSpeech.ready();
})();
