/* الاتجاه ب — «لوحة» */
(function () {
  'use strict';
  var D = window.VOLTHUB_LANGS.en, S = window.VH, svg = S.svg, esc = S.esc;
  var app = document.getElementById('app');
  var tab = new URLSearchParams(location.search).get('tab') || 'words';
  var lvl = 'all';
  var TABS = [
    { id: 'roadmap', label: 'المسار', ico: 'roadmap' },
    { id: 'words', label: 'كلمات', ico: 'words' },
    { id: 'sentences', label: 'جمل', ico: 'sentences' },
    { id: 'grammar', label: 'جرامر', ico: 'grammar' },
    { id: 'shadowing', label: 'شادوينج', ico: 'shadow' }
  ];
  function total(id) { return id === 'words' ? D.words.length : id === 'sentences' ? D.sentences.length : id === 'grammar' ? D.grammar.length : D.shadowing.length; }
  function pct(id) { return Math.round(S.count(id) / total(id) * 100); }
  function allPct() { return Math.round((S.count('words') + S.count('sentences') + S.count('grammar') + S.count('shadowing')) / (D.words.length + D.sentences.length + D.grammar.length + D.shadowing.length) * 100); }

  function side() {
    return '<aside class="b-side">' +
      '<div class="b-lang"><div class="b-lang-top"><span class="b-mono">EN</span><div><h2>الإنجليزي</h2><p>English · مستوى ' + D.meta.level + '</p></div></div>' +
      '<div class="bar"><i style="width:' + allPct() + '%"></i></div>' +
      '<div class="meta"><span>خلّصت ' + allPct() + '%</span><span><bdi dir="ltr">' + (S.count('words') + S.count('sentences') + S.count('grammar') + S.count('shadowing')) + ' / ' + (D.words.length + D.sentences.length + D.grammar.length + D.shadowing.length) + '</bdi></span></div></div>' +
      '<nav class="b-nav">' + TABS.map(function (t) {
        var isLang = t.id !== 'roadmap';
        return '<button data-tab="' + t.id + '" class="' + (tab === t.id ? 'on' : '') + '">' + svg(t.ico, 'sm') +
          '<span>' + t.label + '</span><span class="cnt">' + (isLang ? S.count(t.id) + '/' + total(t.id) : '٥') + '</span>' +
          '</button>';
      }).join('') + '</nav>' +
      '<div class="b-audio"><h3>' + svg('settings', 'sm') + ' صوت النطق</h3>' +
      '<select id="voiceSel"><option>Google UK English Female</option><option>Microsoft Aria</option><option>Samantha</option></select>' +
      '<p>الصوت بيتشغّل من الجهاز. اختيارك بيتحفظ، ولو مفيش صوت إنجليزي بنقول للمستخدم يثبّته.</p></div>' +
      '</aside>';
  }

  function head() {
    var label = (TABS.filter(function (t) { return t.id === tab; })[0] || TABS[1]).label;
    return '<div class="b-head"><h1>الإنجليزي · ' + label + '</h1><span class="sep"></span>' +
      '<span class="chip lvl lvl-A">' + D.meta.level + '</span>' +
      '<div class="b-filters">' + ['all', 'A1', 'A2', 'B1', 'B2'].map(function (l) {
        return '<button data-lvl="' + l + '" class="' + (lvl === l ? 'on' : '') + '">' + (l === 'all' ? 'الكل' : l) + '</button>';
      }).join('') + '</div></div>';
  }

  function cards() {
    if (tab === 'words') {
      var ws = D.words.filter(function (w) { return lvl === 'all' || w.level === lvl; });
      return '<div class="b-sec"><h2>المجموعة ١ · كلمات أول أسبوع</h2><i class="rule"></i><span class="n">' + ws.length + ' كلمة</span></div>' +
        '<div class="b-cards">' + ws.map(function (w, i) {
          var on = S.saved('words', w.id);
          return '<article class="b-card"><div class="b-card-top"><span class="chip lvl lvl-' + w.level[0] + '">' + w.level + '</span><span class="chip">' + esc(w.topic) + '</span><span class="idx">' + (i + 1) + '</span></div>' +
            '<div class="b-w"><b class="ltr">' + esc(w.en) + '</b><span>' + esc(w.ipa) + '</span></div>' +
            '<p class="ar">' + esc(w.ar) + ' <span style="color:var(--muted-2);font-size:11px">· ' + esc(w.say) + '</span></p>' +
            '<p class="ex">' + esc(w.ex.en) + '</p>' +
            (w.note ? '<p class="note">' + esc(w.note) + '</p>' : '') +
            '<div class="b-card-acts"><button class="iconbtn" data-speak="' + esc(w.en) + '" data-rate="0.85" aria-label="اسمع">' + svg('play', 'sm') + '</button>' +
            '<button class="iconbtn ghost" data-speak="' + esc(w.ex.en) + '" data-rate="0.9" aria-label="اسمع الجملة">' + svg('sentences', 'sm') + '</button>' +
            '<button class="sv ' + (on ? 'on' : '') + '" data-save="words:' + w.id + '">' + (on ? 'محفوظة' : 'حفظتها') + '</button></div></article>';
        }).join('') + '</div>';
    }
    if (tab === 'sentences') {
      return '<div class="b-sec"><h2>جمل بتتقال كل يوم</h2><i class="rule"></i><span class="n">' + D.sentences.length + ' جملة</span></div>' +
        '<div style="display:grid;gap:10px">' + D.sentences.map(function (s) {
          var on = S.saved('sentences', s.id);
          return '<article class="b-quote"><div class="b-card-top"><span class="chip lvl lvl-' + s.level[0] + '">' + s.level + '</span><span class="chip">' + esc(s.topic) + '</span>' +
            '<span class="idx" style="margin-inline-start:auto"><button class="iconbtn sm" data-speak="' + esc(s.en) + '" data-rate="0.9">' + svg('play', 'sm') + '</button></span></div>' +
            '<p class="en">' + esc(s.en) + '</p><p class="ar">' + esc(s.ar) + '</p><p class="why">' + esc(s.why) + '</p>' +
            '<div class="b-card-acts"><button class="sv ' + (on ? 'on' : '') + '" data-save="sentences:' + s.id + '">' + (on ? 'محفوظة' : 'حفظتها') + '</button></div></article>';
        }).join('') + '</div>';
    }
    if (tab === 'grammar') {
      return '<div class="b-sec"><h2>قواعد مرتبة بالمستوى</h2><i class="rule"></i><span class="n">' + D.grammar.length + ' قاعدة</span></div>' +
        '<div style="display:grid;gap:10px">' + D.grammar.map(function (g) {
          return '<article class="b-rule"><h3><span class="chip lvl lvl-' + g.level[0] + '">' + g.level + '</span>' + esc(g.title) + '<span class="chip pos">' + esc(g.en) + '</span></h3>' +
            '<p>' + esc(g.summary) + '</p><p class="f">' + esc(g.formula.aff) + '</p>' +
            '<div class="b-card-acts"><button class="iconbtn sm" data-speak="' + esc(g.examples[0].en) + '" data-rate="0.9">' + svg('play', 'sm') + '</button>' +
            '<span style="font-size:11px;color:var(--muted)">' + esc(g.examples[0].en) + '</span>' +
            '<button class="sv" data-save="grammar:' + g.id + '">اتعملت</button></div></article>';
        }).join('') + '</div>';
    }
    if (tab === 'shadowing') {
      return '<div class="b-sec"><h2>مقاطع شادوينج</h2><i class="rule"></i><span class="n">' + D.shadowing.length + ' مقطع</span></div>' +
        '<div style="display:grid;gap:10px">' + D.shadowing.map(function (c) {
          return '<article class="b-clip"><button class="iconbtn" data-speak="' + esc(c.lines[0].en) + '" data-rate="0.9">' + svg('play', 'sm') + '</button>' +
            '<div><h3>' + esc(c.title) + '</h3><p>' + esc(c.scene) + ' · ' + c.secs + ' ثانية · ' + esc(c.focus) + '</p></div>' +
            '<span class="chip lvl lvl-' + c.level[0] + '" style="margin-inline-start:auto">' + c.level + '</span></article>';
        }).join('') + '</div>';
    }
    return '<div class="b-empty">تاب المسار زي ما هو — التابات الجديدة بتظهر جواه كأقسام أوسع.</div>';
  }

  function render() {
    app.innerHTML = '<div class="b-grid">' + side() + '<section class="b-main">' + head() + cards() + '</section></div>';
    app.querySelectorAll('.b-nav button').forEach(function (b) { b.onclick = function () { tab = b.dataset.tab; render(); }; });
    app.querySelectorAll('.b-filters button').forEach(function (b) { b.onclick = function () { lvl = b.dataset.lvl; render(); }; });
    app.querySelectorAll('[data-save]').forEach(function (b) {
      b.onclick = function () {
        var p = b.dataset.save.split(':'), on = S.toggle(p[0], p[1]);
        b.classList.toggle('on', on); b.textContent = on ? (p[0] === 'grammar' ? 'اتعملت' : 'محفوظة') : (p[0] === 'grammar' ? 'اتعملت' : 'حفظتها');
      };
    });
    var sel = document.getElementById('voiceSel');
    if (sel) sel.onchange = function () { VHSpeech.setVoice(sel.value); };
  }
  render();
  if (VHSpeech) VHSpeech.ready().then(function (r) {
    var sel = document.getElementById('voiceSel');
    if (!sel || !r.voices) return;
    sel.innerHTML = r.voices.map(function (v) { return '<option>' + v.name + '</option>'; }).join('');
    if (r.voice) sel.value = r.voice.name;
  });
})();
