/* اتجاه A + B مع بعض: كارت واحد أساس، وزرار يقلبه شبكة */
(function () {
  'use strict';
  var D = window.VOLTHUB_LANGS.en, S = window.VH, svg = S.svg, esc = S.esc;
  var app = document.getElementById('app');
  var qs = new URLSearchParams(location.search);
  var tab = qs.get('tab') || 'words';
  var view = qs.get('view') || (function () { try { return localStorage.getItem('volthub.langdemo.view') || 'card'; } catch (e) { return 'card'; } })();
  var wi = 0, si = 0, gi = 0, ci = 0, speed = 1;

  var TABS = [
    { id: 'roadmap', label: 'المسار', ico: 'roadmap', total: 0 },
    { id: 'words', label: 'كلمات', ico: 'words', total: D.words.length },
    { id: 'sentences', label: 'جمل', ico: 'sentences', total: D.sentences.length },
    { id: 'grammar', label: 'جرامر', ico: 'grammar', total: D.grammar.length },
    { id: 'shadowing', label: 'شادوينج', ico: 'shadow', total: D.shadowing.length }
  ];
  function tabMeta(id) { for (var i = 0; i < TABS.length; i++) if (TABS[i].id === id) return TABS[i]; return TABS[1]; }
  function done(id) { return S.count(id); }
  function pct(id) { var t = tabMeta(id).total; return t ? Math.round(done(id) / t * 100) : 0; }
  function allDone() { return done('words') + done('sentences') + done('grammar') + done('shadowing'); }
  function allTotal() { return D.words.length + D.sentences.length + D.grammar.length + D.shadowing.length; }

  function header() {
    var t = tabMeta(tab), isLang = t.id !== 'roadmap';
    return '<header class="a-head"><div>' +
      '<div class="a-crumb">المسارات <i>·</i> اللغات <i>·</i> <b>الإنجليزي</b></div>' +
      '<h1>الإنجليزي <span class="chip lvl lvl-A">' + D.meta.level + '</span></h1>' +
      '<p class="a-sub">المسار زي ما هو، وجنبه أربع تابات: كلمات · جمل · جرامر · شادوينج — والنطق بصوت الجهاز، من غير ملفات ولا مفاتيح.</p></div>' +
      '<div class="a-prog">' + S.ring(isLang ? pct(t.id) : Math.round(allDone() / allTotal() * 100), 54) +
      '<span><b>' + (isLang ? 'خلّصت ' + done(t.id) + ' من ' + t.total + ' ' + t.label : 'خلّصت ' + allDone() + ' من ' + allTotal()) + '</b>' +
      (isLang ? 'في تاب ' + t.label : 'في التابات كلها') + '</span></div></header>';
  }

  function tabs() {
    return '<div class="ab-bar"><nav class="a-tabs">' + TABS.map(function (t) {
      var n = t.id === 'roadmap' ? '٥' : done(t.id) + '/' + t.total;
      return '<button class="a-tab ' + (tab === t.id ? 'on' : '') + '" data-tab="' + t.id + '">' + svg(t.ico) +
        '<span>' + t.label + '</span><span class="n">' + n + '</span></button>';
    }).join('') + '</nav>' +
    (tab === 'words' || tab === 'sentences' ? '<div class="a-view">' +
      '<button data-view="card" class="' + (view === 'card' ? 'on' : '') + '">' + svg('words', 'sm') + '<span>بطاقة</span></button>' +
      '<button data-view="grid" class="' + (view === 'grid' ? 'on' : '') + '">' + svg('grammar', 'sm') + '<span>شبكة</span></button></div>' : '') +
    '</div>';
  }

  /* ---------- كلمات ---------- */
  function wordCard() {
    var w = D.words[wi], on = S.saved('words', w.id);
    return '<article class="a-card">' +
      '<div class="a-card-top"><span class="chip lvl lvl-' + w.level[0] + '">' + w.level + '</span>' +
      '<span class="chip">' + esc(w.topic) + '</span><span class="a-idx mono">' + (wi + 1) + ' / ' + D.words.length + '</span></div>' +
      '<h2 class="a-word ltr">' + esc(w.en) + '</h2>' +
      '<div class="a-say"><span class="ipa mono ltr">' + esc(w.ipa) + '</span><i class="dot"></i><span class="say-ar">' + esc(w.say) + '</span>' +
      '<span class="chip pos">' + esc(w.pos) + '</span></div>' +
      '<div class="a-ar">' + esc(w.ar) + '</div>' +
      '<div class="a-ex"><button class="iconbtn sm" data-speak="' + esc(w.ex.en) + '" data-rate="0.9" aria-label="اسمع الجملة">' + svg('play', 'sm') + '</button>' +
      '<div><p class="en ltr">' + esc(w.ex.en) + '</p><p class="ar">' + esc(w.ex.ar) + '</p></div></div>' +
      (w.note ? '<div class="a-note">' + svg('spark', 'sm') + '<div><b>الغلطة الشائعة: </b>' + esc(w.note) + '</div></div>' : '') +
      (w.spell ? '<div class="a-note nato">' + svg('lock', 'sm') + '<div><b>لو حبيت تتهجّاها في التليفون (NATO): </b><span class="mono ltr">' + esc(w.spell) + '</span></div></div>' : '') +
      '<div class="a-actions">' +
      '<button class="btn" data-speak="' + esc(w.en) + '" data-rate="0.85">' + svg('play', 'sm') + ' اسمع الكلمة</button>' +
      '<button class="btn ghost" data-speak="' + esc(w.ex.en) + '" data-rate="0.9">' + svg('play', 'sm') + ' اسمع الجملة</button>' +
      '<button class="btn ' + (on ? 'ok' : 'purple') + '" data-save="words:' + w.id + '" aria-pressed="' + on + '">' + svg('check', 'sm') + (on ? ' محفوظة' : ' حفظتها') + '</button></div>' +
      '<div class="a-foot"><button class="iconbtn ghost sm" data-nav="-1">' + svg('arrowL', 'sm') + '</button>' +
      '<div class="bar"><i style="width:' + ((wi + 1) / D.words.length * 100) + '%"></i></div><span class="mono">' + (wi + 1) + '/' + D.words.length + '</span>' +
      '<button class="iconbtn ghost sm" data-nav="1">' + svg('arrow', 'sm') + '</button></div></article>';
  }

  function wordGrid() {
    return '<div class="b-cards ab-grid">' + D.words.map(function (w, i) {
      var on = S.saved('words', w.id);
      return '<article class="b-card"><div class="b-card-top"><span class="chip lvl lvl-' + w.level[0] + '">' + w.level + '</span><span class="chip">' + esc(w.topic) + '</span><span class="idx">' + (i + 1) + '</span></div>' +
        '<div class="b-w"><b class="ltr">' + esc(w.en) + '</b><span>' + esc(w.ipa) + '</span></div>' +
        '<p class="ar">' + esc(w.ar) + ' <span style="color:var(--muted-2);font-size:11px">· ' + esc(w.say) + '</span></p>' +
        '<p class="ex">' + esc(w.ex.en) + '</p>' +
        (w.note ? '<p class="note">' + esc(w.note) + '</p>' : '') +
        '<div class="b-card-acts"><button class="iconbtn" data-speak="' + esc(w.en) + '" data-rate="0.85">' + svg('play', 'sm') + '</button>' +
        '<button class="iconbtn ghost" data-speak="' + esc(w.ex.en) + '" data-rate="0.9">' + svg('sentences', 'sm') + '</button>' +
        '<button class="sv ' + (on ? 'on' : '') + '" data-save="words:' + w.id + '">' + (on ? 'محفوظة' : 'حفظتها') + '</button></div></article>';
    }).join('') + '</div>';
  }

  /* ---------- جمل ---------- */
  function sentCard() {
    var s = D.sentences[si], on = S.saved('sentences', s.id);
    return '<article class="a-card"><div class="a-card-top"><span class="chip lvl lvl-' + s.level[0] + '">' + s.level + '</span>' +
      '<span class="chip">' + esc(s.topic) + '</span><span class="a-idx mono">' + (si + 1) + ' / ' + D.sentences.length + '</span></div>' +
      '<p class="a-sent-en ltr">' + esc(s.en) + '</p><p class="a-sent-ar">' + esc(s.ar) + '</p>' +
      '<div class="a-why"><b>بتتدرّب على: </b>' + esc(s.why) + '</div>' +
      '<div class="a-actions"><button class="btn" data-speak="' + esc(s.en) + '" data-rate="0.9">' + svg('play', 'sm') + ' اسمع الجملة</button>' +
      '<button class="btn ghost" data-speak="' + esc(s.en) + '" data-rate="0.7">' + svg('clock', 'sm') + ' ببطء</button>' +
      '<button class="btn ' + (on ? 'ok' : 'purple') + '" data-save="sentences:' + s.id + '" aria-pressed="' + on + '">' + svg('check', 'sm') + (on ? ' محفوظة' : ' حفظتها') + '</button></div>' +
      '<div class="a-foot"><button class="iconbtn ghost sm" data-nav="-1">' + svg('arrowL', 'sm') + '</button>' +
      '<div class="bar"><i style="width:' + ((si + 1) / D.sentences.length * 100) + '%"></i></div><span class="mono">' + (si + 1) + '/' + D.sentences.length + '</span>' +
      '<button class="iconbtn ghost sm" data-nav="1">' + svg('arrow', 'sm') + '</button></div></article>';
  }

  function sentGrid() {
    return '<div class="ab-grid one">' + D.sentences.map(function (s) {
      var on = S.saved('sentences', s.id);
      return '<article class="b-quote"><div class="b-card-top"><span class="chip lvl lvl-' + s.level[0] + '">' + s.level + '</span><span class="chip">' + esc(s.topic) + '</span>' +
        '<span class="idx" style="margin-inline-start:auto"><button class="iconbtn sm" data-speak="' + esc(s.en) + '" data-rate="0.9">' + svg('play', 'sm') + '</button></span></div>' +
        '<p class="en">' + esc(s.en) + '</p><p class="ar">' + esc(s.ar) + '</p><p class="why">' + esc(s.why) + '</p>' +
        '<div class="b-card-acts"><button class="sv ' + (on ? 'on' : '') + '" data-save="sentences:' + s.id + '">' + (on ? 'محفوظة' : 'حفظتها') + '</button></div></article>';
    }).join('') + '</div>';
  }

  /* ---------- جرامر ---------- */
  function gramList() {
    var g = D.grammar[gi];
    return '<article class="a-card"><div class="a-card-top"><span class="chip lvl lvl-' + g.level[0] + '">' + g.level + '</span>' +
      '<span class="chip pos">' + esc(g.en) + '</span><span class="a-idx mono">قاعدة ' + (gi + 1) + ' / ' + D.grammar.length + '</span></div>' +
      '<h2 class="a-ar" style="font-size:21px;margin-top:12px">' + esc(g.title) + '</h2>' +
      '<p class="a-rule">' + esc(g.summary) + '</p>' +
      '<div class="a-form"><div><span class="k">+</span><code>' + esc(g.formula.aff) + '</code></div>' +
      '<div><span class="k">−</span><code>' + esc(g.formula.neg) + '</code></div>' +
      '<div><span class="k">?</span><code>' + esc(g.formula.q) + '</code></div></div>' +
      '<div class="a-exlist">' + g.examples.map(function (e) {
        return '<div><button class="iconbtn ghost sm" data-speak="' + esc(e.en) + '" data-rate="0.9">' + svg('play', 'sm') + '</button>' +
          '<div><p class="ltr">' + esc(e.en) + '</p><p class="ar">' + esc(e.ar) + '</p></div></div>';
      }).join('') + '</div>' +
      '<div class="a-note">' + svg('spark', 'sm') + '<div><b>الغلطة: </b><span class="mono ltr" style="color:#ffb3b3">' + esc(g.mistake.wrong) + '</span><br>' +
      '<b>الصح: </b><span class="mono ltr" style="color:#b9f7c9">' + esc(g.mistake.right) + '</span><br>' + esc(g.mistake.why) + '</div></div>' +
      '<div class="a-quiz"><h4>تمرين سريع — دوس على الإجابة الصح</h4><p class="ltr" style="margin:0 0 10px;font-size:14px">' + esc(g.quiz[0].q) + '</p>' +
      g.quiz[0].options.map(function (o, i) { return '<button class="a-qopt ltr" data-a="' + i + '">' + esc(o) + '</button>'; }).join('') +
      '<div class="a-qfb" hidden></div></div>' +
      '<div class="a-foot"><button class="iconbtn ghost sm" data-nav="-1">' + svg('arrowL', 'sm') + '</button>' +
      '<div class="bar"><i style="width:' + ((gi + 1) / D.grammar.length * 100) + '%"></i></div><span class="mono">' + (gi + 1) + '/' + D.grammar.length + '</span>' +
      '<button class="btn ghost" data-save="grammar:' + g.id + '" style="margin-inline-start:8px">خلّصت القاعدة</button>' +
      '<button class="iconbtn ghost sm" data-nav="1">' + svg('arrow', 'sm') + '</button></div></article>';
  }

  /* ---------- شادوينج ---------- */
  function shadowCard() {
    var c = D.shadowing[ci], on = S.saved('shadowing', c.id);
    return '<article class="a-card"><div class="a-card-top"><span class="chip lvl lvl-' + c.level[0] + '">' + c.level + '</span>' +
      '<span class="chip">' + svg('clock', 'sm') + ' ' + c.secs + ' ثانية</span>' +
      '<div class="a-speeds" style="margin-inline-start:auto">' + [0.7, 0.85, 1].map(function (r) {
        return '<button data-speed="' + r + '" class="' + (speed === r ? 'on' : '') + '">' + r + '×</button>';
      }).join('') + '</div></div>' +
      '<h2 class="a-ar" style="font-size:20px;margin:12px 0 0">' + esc(c.title) + '</h2>' +
      '<p class="a-clip-meta">' + esc(c.scene) + ' · <b style="color:#bff4ff">' + esc(c.focus) + '</b></p>' +
      '<div class="a-actions" style="margin-top:12px">' +
      '<button class="btn" data-play-all="1">' + svg('play', 'sm') + ' شغّل المقطع كله</button>' +
      '<button class="btn ghost" data-speak="' + esc(c.lines[0].en) + '" data-rate="' + (0.9 * speed) + '">' + svg('play', 'sm') + ' أول جملة</button></div>' +
      '<ul class="a-lines">' + c.lines.map(function (l) {
        return '<li><button class="iconbtn ghost sm" data-speak="' + esc(l.en) + '" data-rate="' + (0.9 * speed) + '">' + svg('play', 'sm') + '</button>' +
          '<div><p class="en ltr" style="margin:0">' + esc(l.en) + '</p><p class="ar">' + esc(l.ar) + '</p></div></li>';
      }).join('') + '</ul>' +
      '<div class="a-rec">' + svg('mic') + '<p><b>سجّل صوتك وقارن</b>اضغط المايك، قول الجملة، واسمّع نفسك بعدين اسمّع الأصل.</p>' +
      '<button class="btn purple" style="margin-inline-start:auto" data-rec>سجّل</button></div>' +
      '<div class="a-foot"><button class="btn ghost" data-save="shadowing:' + c.id + '" aria-pressed="' + on + '">' + svg('check', 'sm') + (on ? ' اتعمل' : ' خلّصت المقطع') + '</button>' +
      '<span class="mono" style="margin-inline-start:auto">مقطع ' + (ci + 1) + ' / ' + D.shadowing.length + '</span>' +
      '<button class="iconbtn ghost sm" data-nav="1">' + svg('arrow', 'sm') + '</button></div></article>';
  }

  /* ---------- المسار ---------- */
  function road() {
    return '<article class="a-card"><div class="a-card-top"><span class="chip">تاب المسار</span><span class="a-idx mono">موجود بالفعل</span></div>' +
      '<h2 class="a-ar" style="font-size:20px;margin:12px 0 6px">المسار زي ما هو — التابات الجديدة بتوسّعه</h2>' +
      '<p class="a-rule">المراحل والخطوات في المسار مابتتغيّرش. كل تاب بياخد جزء ويوسّعه: كلمات للمفردات، جمل للكلام اليومي، جرامر للقواعد، شادوينج للنطق.</p>' +
      '<div class="a-path">' + TABS.slice(1).map(function (t) {
        return '<a href="?tab=' + t.id + '"><span class="ico sm">' + svg(t.ico) + '</span>' +
          '<div><div class="t">' + t.label + '</div><div class="s">' + done(t.id) + ' من ' + t.total + '</div></div>' +
          '<div class="bar"><i style="width:' + pct(t.id) + '%"></i></div></a>';
      }).join('') + '</div></article>';
  }

  function panel() {
    if (tab === 'words') return view === 'grid' ? wordGrid() : wordCard();
    if (tab === 'sentences') return view === 'grid' ? sentGrid() : sentCard();
    if (tab === 'grammar') return gramList();
    if (tab === 'shadowing') return shadowCard();
    return road();
  }

  function render() {
    app.innerHTML = '<div class="a-wrap">' + header() + tabs() + '<main id="panel">' + panel() + '</main></div>' +
      '<div id="ttsNote" hidden style="position:fixed;bottom:14px;inset-inline:14px;max-width:640px;margin:auto;padding:11px 14px;border-radius:14px;font-size:12.5px;line-height:1.8;border:1px solid rgba(251,191,36,.35);background:#2a1f06;color:#ffe0ad;z-index:50">جهازك مافيهوش صوت إنجليزي مثبّت — النطق المكتوب والـIPA شغالين، وتثبيت صوت إنجليزي من إعدادات الجهاز بيشغّل الزرار.</div>';
    wire();
  }

  function wire() {
    app.querySelectorAll('.a-tab').forEach(function (b) { b.onclick = function () { tab = b.dataset.tab; render(); }; });
    app.querySelectorAll('[data-view]').forEach(function (b) {
      b.onclick = function () { view = b.dataset.view; try { localStorage.setItem('volthub.langdemo.view', view); } catch (e) {} render(); };
    });
    app.querySelectorAll('[data-nav]').forEach(function (b) {
      b.onclick = function () {
        var d = +b.dataset.nav;
        if (tab === 'words') wi = (wi + d + D.words.length) % D.words.length;
        else if (tab === 'sentences') si = (si + d + D.sentences.length) % D.sentences.length;
        else if (tab === 'grammar') gi = (gi + d + D.grammar.length) % D.grammar.length;
        else ci = (ci + d + D.shadowing.length) % D.shadowing.length;
        render();
      };
    });
    app.querySelectorAll('[data-save]').forEach(function (b) {
      b.onclick = function () {
        var p = b.dataset.save.split(':'), on = S.toggle(p[0], p[1]);
        if (b.classList.contains('sv') || b.classList.contains('btn')) {
          b.classList.toggle('ok', on); b.classList.toggle('purple', !on);
          b.innerHTML = svg('check', 'sm') + (on ? ' محفوظة' : (p[0] === 'shadowing' ? ' خلّصت المقطع' : ' حفظتها'));
        }
        render();
      };
    });
    app.querySelectorAll('[data-speed]').forEach(function (b) { b.onclick = function () { speed = +b.dataset.speed; render(); }; });
    app.querySelectorAll('.a-qopt').forEach(function (b) {
      b.onclick = function () {
        var g = D.grammar[gi], i = +b.dataset.a, box = b.parentElement;
        box.querySelectorAll('.a-qopt').forEach(function (x, xi) { x.disabled = true; if (xi === g.quiz[0].a) x.classList.add('ok'); });
        if (i !== g.quiz[0].a) b.classList.add('bad');
        var fb = box.querySelector('.a-qfb'); fb.hidden = false; fb.textContent = g.quiz[0].why;
      };
    });
    app.querySelectorAll('[data-play-all]').forEach(function (b) {
      b.onclick = function () {
        var c = D.shadowing[ci], i = 0;
        (function step() { if (i >= c.lines.length) return; VHSpeech.speak(c.lines[i++].en, { rate: 0.9 * speed }).then(step); })();
      };
    });
  }

  document.addEventListener('vh:progress', function () { /* العداد بيتحدّث مع كل حفظ */ });
  render();
  if (VHSpeech) VHSpeech.ready();
})();
