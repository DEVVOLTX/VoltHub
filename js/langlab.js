/* ============================================================
   VoltHub — js/langlab.js  (تابات اللغة: كلمات · جمل · جرامر · شادوينج)
   ------------------------------------------------------------
   المحتوى في data/langpack-2026-12-24-langlab.js (شكل واحد لكل لغة).
   الملف ده بيعرضه: كارت واحد كامل (A) وزرار يقلبه شبكة كروت (B)،
   والنطق من صوت المتصفح (SpeechSynthesis) — من غير ملفات ولا مفاتيح.

   ليه ملف لوحده ومش جوه app.js؟
   - app.js ١٣ ألف سطر وبيتغيّر كل يوم؛ التابات دي منطقها مستقل،
     وapp.js بينده عليه بس: VHLangLab.of(f) · VHLangLab.isTab(tab) · VHLangLab.render(body, f, tab).
   - أي لغة جديدة بتضيف كائن في حزمة الداتا وخلاص — الكود مش بيتغيّر.
   ============================================================ */
(function (w) {
  'use strict';

  var LABS = w.VOLTHUB_LANGLAB || {};
  var LS_PROG = 'volthub.langlab.progress.v1';
  var LS_VIEW = 'volthub.langlab.view.v1';
  var LS_SPEED = 'volthub.langlab.speed.v1';

  /* ---------------- أدوات صغيرة ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function read(key, fb) {
    try { var v = localStorage.getItem(key); return v == null ? fb : JSON.parse(v); } catch (e) { return fb; }
  }
  function write(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  function ar(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  /* عدّاد بيتقرا من الشمال لليمين: ١ / ١٥ مش ١٥ / ١ */
  function num(n) { return '<span dir="ltr">' + ar(n) + '</span>'; }
  /* عدّاد كامل في عزل واحد: ١ / ١٥ — لو كل رقم اتعزل لوحده الفاصل بيتقلب */
  function counter(a, b) { return '<span dir="ltr" class="ll-c">' + a + ' / ' + b + '</span>'; }
  /* العربي RTL وجواه إنجليزي: بنعزل المقاطع اللاتينية بـbdi
     عشان النقطة والأقواس مايقفزوش لأول السطر */
  var LAT = /[A-Za-zÀ-ÿ\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7AF\u1100-\u11FF][A-Za-zÀ-ÿ0-9'’\-\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7AF\u1100-\u11FF]*(?:[ \/\+][A-Za-zÀ-ÿ0-9'’\-\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7AF\u1100-\u11FF]+)*/g;
  function fmt(v) {
    var t = String(v == null ? '' : v), out = '', last = 0, m;
    LAT.lastIndex = 0;
    while ((m = LAT.exec(t))) {
      out += esc(t.slice(last, m.index)) + '<bdi dir="ltr">' + esc(m[0]) + '</bdi>';
      last = m.index + m[0].length;
    }
    return out + esc(t.slice(last));
  }

  /* ---------------- الداتا ---------------- */
  function D() { return w.VOLTHUB_DATA || {}; }

  function codeOf(f) {
    if (!f) return null;
    var t = (D().langTabs || {})[f.id];
    if (t && t.meta && t.meta.code) return t.meta.code;
    return LABS[f.id] ? f.id : null;
  }
  function of(f) {
    var c = codeOf(f);
    return (c && LABS[c]) ? LABS[c] : null;
  }
  var LAB_TABS = ['words', 'sentences', 'grammar', 'shadowing', 'annexes'];
  function isTab(tab) { return LAB_TABS.indexOf(tab) !== -1; }

  /* ---------------- النطق (SpeechSynthesis) ---------------- */
  var synth = w.speechSynthesis || null;
  var voices = [];
  var picked = null;
  var unlocked = false;
  var currentBtn = null;

  function loadVoices() {
    if (!synth) return [];
    var all = [];
    try { all = synth.getVoices() || []; } catch (e) { all = []; }
    voices = all;
    return all;
  }
  function pickVoice(lang) {
    var want = String(lang || 'en').toLowerCase().slice(0, 2);
    var list = loadVoices();
    var best = null, bestScore = 1e9;
    for (var i = 0; i < list.length; i++) {
      var v = list[i];
      var l = String(v.lang || '').toLowerCase();
      if (l.slice(0, 2) !== want) continue;
      var score = 100;
      if (v.localService) score -= 20;                     /* المحلي أسرع وبيشتغل أوفلاين */
      if (v.default) score -= 6;
      if (/natural|premium|enhanced/i.test(v.name || '')) score -= 12;
      if (/compact|eloquence/i.test(v.name || '')) score += 14;
      if (l === 'en-gb' || l === 'en-us') score -= 4;
      if (score < bestScore) { bestScore = score; best = v; }
    }
    return best;
  }
  function unlock() {
    if (unlocked || !synth) return;
    unlocked = true;
    try {
      var u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      u.rate = 1;
      synth.speak(u);
    } catch (e) {}
  }
  function stop() {
    if (!synth) return;
    try { synth.cancel(); } catch (e) {}
    if (currentBtn) { currentBtn.classList.remove('on'); currentBtn = null; }
  }
  /* بيتكلم دايمًا: حتى لو مفيش صوت مثبّت على الجهاز بننده speak ونخلي
     المتصفح يقرا بالصوت الافتراضي، وبعدين نرجّع ok:false لو مفيش صوت خالص */
  function speak(text, opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      if (!text) return resolve({ ok: false, reason: 'empty' });
      if (!synth) return resolve({ ok: false, reason: 'unsupported' });
      stop();
      var u;
      try { u = new SpeechSynthesisUtterance(String(text)); }
      catch (e) { return resolve({ ok: false, reason: 'unsupported' }); }
      var lang = opts.lang || 'en-GB';
      var v = pickVoice(lang);
      if (v) picked = v;
      if (picked && String(picked.lang || '').toLowerCase().slice(0, 2) === String(lang).toLowerCase().slice(0, 2)) v = picked;
      u.lang = (v && v.lang) || lang;
      if (v) u.voice = v;
      u.rate = opts.rate || 0.9;
      u.pitch = 1;
      u.volume = 1;
      var done = false;
      function finish(res) {
        if (done) return;
        done = true;
        if (currentBtn) { currentBtn.classList.remove('on'); currentBtn = null; }
        resolve(res);
      }
      u.onend = function () { finish({ ok: true }); };
      u.onerror = function () { finish({ ok: false, reason: 'error' }); };
      /* كروم بيسكت لو speak جت فورًا بعد cancel */
      setTimeout(function () {
        try { synth.speak(u); } catch (e) { finish({ ok: false, reason: 'error' }); return; }
        /* شبكة أمان: لو onend ماجاتش (مفيش صوت مثبّت) منعلّقش الزرار */
        setTimeout(function () {
          if (!done) finish({ ok: true, soft: true });
        }, Math.min(20000, 1200 + String(text).length * 90));
      }, 40);
    });
  }
  function ready() {
    return new Promise(function (resolve) {
      if (!synth) return resolve({ ok: false, reason: 'unsupported' });
      var list = loadVoices();
      if (list.length) return resolve({ ok: !!pickVoice('en'), voice: pickVoice('en') });
      var done = false;
      function fin() { if (done) return; done = true; loadVoices(); resolve({ ok: !!pickVoice('en'), voice: pickVoice('en') }); }
      try { synth.addEventListener('voiceschanged', fin, { once: true }); } catch (e) {}
      setTimeout(fin, 1000);
    });
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('pointerdown', unlock, { once: true, passive: true });
    document.addEventListener('keydown', unlock, { once: true });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); });
  }

  /* ---------------- التقدم ---------------- */
  var prog = read(LS_PROG, {}) || {};
  function pkey(tab, id) { return tab + ':' + id; }
  function isDone(tab, id) { return !!prog[pkey(tab, id)]; }
  function toggle(tab, id) {
    var k = pkey(tab, id);
    if (prog[k]) delete prog[k]; else prog[k] = Date.now();
    write(LS_PROG, prog);
    return !!prog[k];
  }
  function doneCount(tab, ids) {
    var n = 0;
    for (var i = 0; i < ids.length; i++) if (isDone(tab, ids[i])) n++;
    return n;
  }

  /* ---------------- أيقونات ---------------- */
  var I = {
    play: '<path d="M8.4 5.6 18.6 12 8.4 18.4z"/>',
    stop: '<rect x="7" y="7" width="10" height="10" rx="2"/>',
    card: '<rect x="4" y="6" width="16" height="12" rx="2.4"/><path d="M4 10.4h16"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/>',
    prev: '<path d="M14.5 6 8.5 12l6 6"/>',
    next: '<path d="M9.5 6 15.5 12l-6 6"/>',
    check: '<path d="M4.8 12.6 9.4 17l9.8-10"/>',
    slow: '<circle cx="12" cy="12" r="8.2"/><path d="M12 7.6V12l3 1.8"/>',
    mic: '<rect x="9" y="3.6" width="6" height="10" rx="3"/><path d="M5.6 11.4a6.4 6.4 0 0 0 12.8 0M12 17.8v2.6"/>',
    spark: '<path d="M12 3.6 13.9 9 19.4 11l-5.5 2L12 18.4 10.1 13 4.6 11 10.1 9z"/>',
    warn: '<path d="M12 4.4 21 19.6H3z"/><path d="M12 9.6v4.2M12 16.4v.1"/>',
    book: '<path d="M4.5 5.5h9.2A3 3 0 0 1 16.7 8.5v10H7.5a3 3 0 0 1-3-3z"/><path d="M19.5 8.2v10.3H9.4"/>'
  };
  function ico(name, cls) {
    return '<svg class="ll-i ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (I[name] || '') + '</svg>';
  }

  /* ---------------- الحالة ---------------- */
  var st = {
    tab: 'words',
    group: 0,
    wi: 0,
    si: 0,
    ci: 0,
    speed: read(LS_SPEED, 0.9) || 0.9,
    view: read(LS_VIEW, 'card') || 'card',
    sentTopic: 'all',
    an: '',
    quiz: {}
  };

  function lab() { return st._lab; }
  function ttsRate(kind) {
    var m = (lab() && lab().meta && lab().meta.tts) || {};
    var r = (m.rate && m.rate[kind]) || 0.9;
    return r * (kind === 'slow' ? 1 : st.speed === 0.9 ? 1 : st.speed / 0.9);
  }
  function ttsLang() {
    var m = (lab() && lab().meta && lab().meta.tts) || {};
    return m.lang || 'en-GB';
  }

  /* ---------------- عناصر مشتركة ---------------- */
  function chips(items, active, attr) {
    return '<div class="ll-chips">' + items.map(function (it, i) {
      return '<button type="button" class="ll-chip-btn ' + (i === active ? 'on' : '') + '" data-' + attr + '="' + i + '">' +
        esc(it) + '</button>';
    }).join('') + '</div>';
  }
  function progressBar(done, total, label) {
    var pct = total ? Math.round(done * 100 / total) : 0;
    return '<div class="ll-prog"><span class="ll-prog-t">' + esc(label) + '</span>' +
      '<div class="ll-line"><i style="width:' + pct + '%"></i></div>' +
      '<span class="ll-prog-n">' + counter(done, total) + '</span></div>';
  }
  function viewToggle() {
    return '<div class="ll-view">' +
      '<button type="button" data-view="card" class="' + (st.view === 'card' ? 'on' : '') + '">' + ico('card') + '<span>بطاقة</span></button>' +
      '<button type="button" data-view="grid" class="' + (st.view === 'grid' ? 'on' : '') + '">' + ico('grid') + '<span>شبكة</span></button>' +
      '</div>';
  }
  function lvlChip(l) {
    var k = String(l || '').toUpperCase();
    return '<span class="ll-chip lvl lvl-' + esc(k) + '">' + esc(k) + '</span>';
  }
  function speakBtn(text, rate, cls, label) {
    return '<button type="button" class="ll-say-btn ' + (cls || '') + '" data-speak="' + esc(text) + '" data-rate="' + rate + '" aria-label="اسمع النطق">' +
      ico('play') + (label ? '<span>' + esc(label) + '</span>' : '') + '</button>';
  }

  /* ================= كلمات ================= */
  function groupWords() {
    var L = lab();
    var gid = (L.wordGroups[st.group] || {}).id;
    return L.words.filter(function (x) { return x.group === gid; });
  }
  function wordsView(root) {
    var L = lab();
    var list = groupWords();
    if (!list.length) return '<div class="ll-empty">مفيش كلمات في المجموعة دي لسه.</div>';
    if (st.wi >= list.length) st.wi = 0;
    var ids = L.words.map(function (x) { return x.id; });
    var head = chips(L.wordGroups.map(function (g) { return g.title; }), st.group, 'group') +
      '<div class="ll-tools">' + progressBar(doneCount('words', ids), ids.length, 'حفظت') + viewToggle() + '</div>';

    if (st.view === 'grid') {
      return head + '<div class="ll-grid">' + list.map(function (x, i) {
        var on = isDone('words', x.id);
        return '<article class="ll-mini">' +
          '<div class="ll-mini-top">' + lvlChip(x.level) + '<span class="ll-mini-i" dir="ltr">' + ar(i + 1) + '</span></div>' +
          '<div class="ll-mini-w"><b dir="ltr">' + esc(x.en) + '</b><span dir="ltr">' + esc(x.ipa) + '</span></div>' +
          '<p class="ll-mini-ar">' + esc(x.ar) + ' <i>· ' + esc(x.say) + '</i></p>' +
          '<p class="ll-mini-ex" dir="ltr">' + esc(x.ex.en) + '</p>' +
          (x.note ? '<p class="ll-mini-note">' + fmt(x.note) + '</p>' : '') +
          '<div class="ll-mini-acts">' +
            speakBtn(x.en, ttsRate('word')) +
            speakBtn(x.ex.en, ttsRate('sentence')) +
            '<button type="button" class="ll-save-mini ' + (on ? 'on' : '') + '" data-save="words:' + esc(x.id) + '">' + (on ? 'محفوظة' : 'حفظتها') + '</button>' +
          '</div></article>';
      }).join('') + '</div>';
    }

    var x2 = list[st.wi];
    var on2 = isDone('words', x2.id);
    return head + '<article class="ll-card" data-card="word">' +
      '<div class="ll-card-top">' + lvlChip(x2.level) + '<span class="ll-chip">' + esc(groupTitle(x2.group)) + '</span>' +
        '<span class="ll-idx">' + counter(st.wi + 1, list.length) + '</span></div>' +
      '<h2 class="ll-word" dir="ltr" lang="en">' + esc(x2.en) + '</h2>' +
      '<div class="ll-say">' +
        '<span class="ll-ipa" dir="ltr">' + esc(x2.ipa) + '</span><i class="ll-dot"></i>' +
        '<span class="ll-say-ar">' + esc(x2.say) + '</span>' +
        '<span class="ll-chip pos">' + esc(x2.pos) + '</span></div>' +
      '<div class="ll-meaning">' + esc(x2.ar) + '</div>' +
      '<div class="ll-ex">' + speakBtn(x2.ex.en, ttsRate('sentence')) +
        '<div><p class="ll-en" dir="ltr" lang="en">' + esc(x2.ex.en) + '</p><p class="ll-ar">' + esc(x2.ex.ar) + '</p></div></div>' +
      (x2.note ? '<div class="ll-note">' + ico('spark') + '<div><b>الغلطة الشائعة: </b>' + fmt(x2.note) + '</div></div>' : '') +
      (x2.spell ? '<div class="ll-note nato">' + ico('book') + '<div><b>لو هتتهجّاها في التليفون (NATO): </b><span class="ll-spell" dir="ltr">' + esc(x2.spell) + '</span></div></div>' : '') +
      '<div class="ll-acts">' +
        speakBtn(x2.en, ttsRate('word'), 'main', 'اسمع الكلمة') +
        speakBtn(x2.ex.en, ttsRate('sentence'), 'ghost', 'اسمع الجملة') +
        '<button type="button" class="ll-save ' + (on2 ? 'on' : '') + '" data-save="words:' + esc(x2.id) + '" aria-pressed="' + on2 + '">' + ico('check') + (on2 ? ' محفوظة' : ' حفظتها') + '</button>' +
      '</div>' +
      '<div class="ll-foot">' +
        '<button type="button" class="ll-nav" data-nav="-1" aria-label="اللي قبله">' + ico('prev') + '</button>' +
        '<div class="ll-line"><i style="width:' + Math.round((st.wi + 1) * 100 / list.length) + '%"></i></div>' +
        '<span class="ll-foot-n">' + counter(st.wi + 1, list.length) + '</span>' +
        '<button type="button" class="ll-nav" data-nav="1" aria-label="اللي بعده">' + ico('next') + '</button>' +
      '</div></article>';
  }
  function groupTitle(gid) {
    var L = lab();
    for (var i = 0; i < L.wordGroups.length; i++) if (L.wordGroups[i].id === gid) return L.wordGroups[i].title;
    return '';
  }

  /* ================= جمل ================= */
  function sentTopics() {
    var L = lab(), seen = [], out = [];
    L.sentences.forEach(function (s) { if (seen.indexOf(s.topic) === -1) { seen.push(s.topic); out.push(s.topic); } });
    return out;
  }
  function sentList() {
    var L = lab();
    if (st.sentTopic === 'all') return L.sentences;
    return L.sentences.filter(function (s) { return s.topic === st.sentTopic; });
  }
  function sentencesView() {
    var L = lab();
    var list = sentList();
    if (!list.length) return '<div class="ll-empty">مفيش جمل في الموضوع ده.</div>';
    if (st.si >= list.length) st.si = 0;
    var ids = L.sentences.map(function (x) { return x.id; });
    var topics = ['كل الجمل'].concat(sentTopics());
    var head = chips(topics, st.sentTopic === 'all' ? 0 : sentTopics().indexOf(st.sentTopic) + 1, 'topic') +
      '<div class="ll-tools">' + progressBar(doneCount('sentences', ids), ids.length, 'حفظت') + viewToggle() + '</div>';

    if (st.view === 'grid') {
      return head + '<div class="ll-quotes">' + list.map(function (s) {
        var on = isDone('sentences', s.id);
        return '<article class="ll-quote">' +
          '<div class="ll-mini-top">' + lvlChip(s.level) + '<span class="ll-chip">' + esc(s.topic) + '</span>' +
            speakBtn(s.en, ttsRate('sentence'), 'sm') + '</div>' +
          '<p class="ll-en big" dir="ltr" lang="en">' + esc(s.en) + '</p>' +
          '<p class="ll-ar">' + esc(s.ar) + '</p>' +
          '<p class="ll-why">' + fmt(s.why) + '</p>' +
          '<button type="button" class="ll-save-mini ' + (on ? 'on' : '') + '" data-save="sentences:' + esc(s.id) + '">' + (on ? 'محفوظة' : 'حفظتها') + '</button>' +
          '</article>';
      }).join('') + '</div>';
    }

    var s2 = list[st.si];
    var on2 = isDone('sentences', s2.id);
    return head + '<article class="ll-card" data-card="sentence">' +
      '<div class="ll-card-top">' + lvlChip(s2.level) + '<span class="ll-chip">' + esc(s2.topic) + '</span>' +
        '<span class="ll-idx">' + counter(st.si + 1, list.length) + '</span></div>' +
      '<p class="ll-sent" dir="ltr" lang="en">' + esc(s2.en) + '</p>' +
      '<p class="ll-sent-ar">' + esc(s2.ar) + '</p>' +
      '<div class="ll-why-box"><b>بتتدرّب على: </b>' + fmt(s2.why) + '</div>' +
      '<div class="ll-acts">' +
        speakBtn(s2.en, ttsRate('sentence'), 'main', 'اسمع الجملة') +
        speakBtn(s2.en, ttsRate('slow'), 'ghost', 'ببطء') +
        '<button type="button" class="ll-save ' + (on2 ? 'on' : '') + '" data-save="sentences:' + esc(s2.id) + '" aria-pressed="' + on2 + '">' + ico('check') + (on2 ? ' محفوظة' : ' حفظتها') + '</button>' +
      '</div>' +
      '<div class="ll-foot">' +
        '<button type="button" class="ll-nav" data-nav="-1" aria-label="اللي قبله">' + ico('prev') + '</button>' +
        '<div class="ll-line"><i style="width:' + Math.round((st.si + 1) * 100 / list.length) + '%"></i></div>' +
        '<span class="ll-foot-n">' + counter(st.si + 1, list.length) + '</span>' +
        '<button type="button" class="ll-nav" data-nav="1" aria-label="اللي بعده">' + ico('next') + '</button>' +
      '</div></article>';
  }

  /* ================= جرامر ================= */
  function grammarView() {
    var L = lab();
    var ids = L.grammar.map(function (g) { return g.id; });
    var head = '<div class="ll-tools only">' + progressBar(doneCount('grammar', ids), ids.length, 'خلّصت') + '</div>';
    var cards = L.grammar.map(function (g, gi) {
      var on = isDone('grammar', g.id);
      return '<article class="ll-card ll-gram" data-card="grammar" id="ll-g-' + esc(g.id) + '">' +
        '<div class="ll-card-top">' + lvlChip(g.level) + '<span class="ll-chip pos">' + esc(g.en) + '</span>' +
          '<span class="ll-idx">قاعدة ' + counter(gi + 1, L.grammar.length) + '</span></div>' +
        '<h3 class="ll-gtitle">' + esc(g.title) + '</h3>' +
        '<p class="ll-rule">' + fmt(g.summary) + '</p>' +
        '<div class="ll-form">' +
          '<div><span class="k">+</span><code dir="ltr">' + esc(g.formula.aff) + '</code></div>' +
          '<div><span class="k">−</span><code dir="ltr">' + esc(g.formula.neg) + '</code></div>' +
          '<div><span class="k">?</span><code dir="ltr">' + esc(g.formula.q) + '</code></div>' +
        '</div>' +
        '<div class="ll-exlist">' + g.examples.map(function (e) {
          return '<div class="ll-exrow">' + speakBtn(e.en, ttsRate('sentence')) +
            '<div><p class="ll-en" dir="ltr" lang="en">' + esc(e.en) + '</p><p class="ll-ar">' + esc(e.ar) + '</p></div></div>';
        }).join('') + '</div>' +
        '<div class="ll-note">' + ico('warn') + '<div><b>الغلط: </b><span class="ll-bad" dir="ltr">' + esc(g.mistake.wrong) + '</span><br>' +
          '<b>الصح: </b><span class="ll-good" dir="ltr">' + esc(g.mistake.right) + '</span><br>' + fmt(g.mistake.why) + '</div></div>' +
        '<div class="ll-quiz"><h4>تمرين سريع</h4>' + g.quiz.map(function (q, qi) {
          var key = g.id + ':' + qi;
          var ans = st.quiz[key];
          return '<div class="ll-q" data-qk="' + esc(key) + '">' +
            '<p class="ll-q-t" dir="ltr">' + esc(q.q) + '</p>' +
            q.options.map(function (o, oi) {
              var cls = '';
              if (ans != null) cls = oi === q.a ? 'ok' : (oi === ans ? 'bad' : '');
              return '<button type="button" class="ll-opt ' + cls + '" data-qopt="' + esc(key) + '" data-oi="' + oi + '"' + (ans != null ? ' disabled' : '') + ' dir="ltr">' + esc(o) + '</button>';
            }).join('') +
            (ans != null ? '<div class="ll-fb">' + esc(q.why) + '</div>' : '') +
          '</div>';
        }).join('') + '</div>' +
        '<div class="ll-acts"><button type="button" class="ll-save ' + (on ? 'on' : '') + '" data-save="grammar:' + esc(g.id) + '">' + ico('check') + (on ? ' خلّصت القاعدة' : ' علّم إنك خلّصتها') + '</button></div>' +
      '</article>';
    }).join('');
    return head + cards + oldGrammarIndex();
  }
  /* فهرس القواعد القديم (٣٨ موضوع بلينكات) بيفضل موجود كمرجع ورا الـ7 الجداد */
  function oldGrammarIndex() {
    var f = st._field;
    var t = (D().langTabs || {})[f.id];
    var topics = (t && t.grammar && t.grammar.topics) || [];
    if (!topics.length) return '';
    return '<details class="ll-more"><summary>' + ico('book') + ' فهرس القواعد الكامل (' + ar(topics.length) + ' موضوع بلينكات) — نفس اللي كان في التاب قبل كده</summary>' +
      '<ul class="ll-idxlist">' + topics.map(function (tp) {
        var label = esc(tp.title || tp.en || '') + (tp.en && tp.title !== tp.en ? ' <i dir="ltr">' + esc(tp.en) + '</i>' : '');
        return '<li>' + lvlChip(tp.level) + (tp.url
          ? '<a href="' + esc(tp.url) + '" target="_blank" rel="noopener noreferrer">' + label + '</a>'
          : '<span>' + label + '</span>') + '</li>';
      }).join('') + '</ul></details>';
  }

  /* ================= شادوينج ================= */
  function shadowView() {
    var L = lab();
    if (!L.shadowing.length) return '<div class="ll-empty">مفيش نصوص شادوينج لسه.</div>';
    if (st.ci >= L.shadowing.length) st.ci = 0;
    var ids = L.shadowing.map(function (c) { return c.id; });
    var c = L.shadowing[st.ci];
    var on = isDone('shadowing', c.id);
    var head = chips(L.shadowing.map(function (x) { return x.title; }), st.ci, 'clip') +
      '<div class="ll-tools">' + progressBar(doneCount('shadowing', ids), ids.length, 'خلّصت') +
      '<div class="ll-speed"><span>السرعة</span>' + [0.75, 0.9, 1].map(function (r) {
        return '<button type="button" data-speed="' + r + '" class="' + (st.speed === r ? 'on' : '') + '"><span dir="ltr">' + String(r).replace('0.', '.') + '×</span></button>';
      }).join('') + '</div></div>';

    return head + '<article class="ll-card" data-card="shadow">' +
      '<div class="ll-card-top">' + lvlChip(c.level) + '<span class="ll-chip">' + ico('slow') + ' ' + ar(c.secs) + ' ثانية</span>' +
        '<span class="ll-idx">مقطع ' + counter(st.ci + 1, L.shadowing.length) + '</span></div>' +
      '<h3 class="ll-gtitle">' + esc(c.title) + '</h3>' +
      '<p class="ll-scene">' + fmt(c.scene) + ' · <b>' + fmt(c.focus) + '</b></p>' +
      '<div class="ll-acts">' +
        '<button type="button" class="ll-say-btn main" data-playall="1">' + ico('play') + '<span>شغّل المقطع كله</span></button>' +
        '<button type="button" class="ll-say-btn ghost" data-playall="slow">' + ico('slow') + '<span>كله ببطء</span></button>' +
      '</div>' +
      '<ul class="ll-lines">' + c.lines.map(function (l, li) {
        return '<li>' + speakBtn(l.en, ttsRate('line')) +
          '<div><p class="ll-en" dir="ltr" lang="en">' + esc(l.en) + '</p><p class="ll-ar">' + esc(l.ar) + '</p></div></li>';
      }).join('') + '</ul>' +
      '<div class="ll-tips">' + c.tips.map(function (t) { return '<p>' + ico('spark') + fmt(t) + '</p>'; }).join('') + '</div>' +
      '<div class="ll-acts"><button type="button" class="ll-save ' + (on ? 'on' : '') + '" data-save="shadowing:' + esc(c.id) + '">' + ico('check') + (on ? ' خلّصت المقطع' : ' علّم إنك خلّصت المقطع') + '</button>' +
        '<button type="button" class="ll-nav wide" data-nav="1">المقطع اللي بعده ' + ico('next') + '</button></div>' +
      '</article>' + oldShadow() ;
  }
  function oldShadow() {
    var f = st._field;
    var t = (D().langTabs || {})[f.id];
    var sh = t && t.shadowing;
    if (!sh) return '';
    var scripts = sh.scripts || [], clips = sh.clips || [];
    var out = '';
    if (scripts.length) {
      out += '<details class="ll-more"><summary>' + ico('mic') + ' نصوص إضافية (' + ar(scripts.length) + ')</summary>' +
        scripts.map(function (s) {
          return '<div class="ll-extra"><h4>' + esc(s.title) + ' <span class="ll-chip">' + esc(s.level || '') + '</span></h4>' +
            (s.focus ? '<p class="ll-scene">' + fmt(s.focus) + '</p>' : '') +
            '<ul class="ll-lines">' + (s.lines || []).map(function (l) {
              return '<li>' + speakBtn(l[0], ttsRate('line')) +
                '<div><p class="ll-en" dir="ltr">' + esc(l[0]) + '</p><p class="ll-ar">' + esc(l[1]) + '</p></div></li>';
            }).join('') + '</ul></div>';
        }).join('') + '</details>';
    }
    if (clips.length) {
      out += '<details class="ll-more"><summary>' + ico('book') + ' مقاطع خارجية للاستماع (' + ar(clips.length) + ')</summary>' +
        '<ul class="ll-idxlist">' + clips.map(function (c) {
          return '<li>' + lvlChip(c.level) + (c.url
            ? '<a href="' + esc(c.url) + '" target="_blank" rel="noopener noreferrer">' + esc(c.title) + '</a>'
            : '<span>' + esc(c.title) + '</span>') + (c.source ? ' <i>' + esc(c.source) + '</i>' : '') + '</li>';
        }).join('') + '</ul></details>';
    }
    return out;
  }

  /* ================= ملاحق ================= */
  function anSecs() {
    var L = lab();
    return (L && L.annexes && L.annexes.sections) || [];
  }
  function anCur() {
    var s = anSecs();
    if (!s.length) return null;
    for (var i = 0; i < s.length; i++) if (s[i].id === st.an) return s[i];
    return s[0];
  }
  function glossaryItems() {
    var L = lab(), out = [], seen = {};
    var src = (L.words || []).concat((L.annexes && L.annexes.extraWords) || []);
    src.forEach(function (x) {
      var w = String(x.en || x.w || '').trim();
      if (!w) return;
      var k = w.toLowerCase();
      if (seen[k]) return;
      seen[k] = 1;
      out.push({ w: w, ar: x.ar || '', pos: x.pos || '', say: x.say || '' });
    });
    var _loc = (L.meta && L.meta.sortLocale) || 'fr';
    out.sort(function (a, b) { return a.w.toLowerCase().localeCompare(b.w.toLowerCase(), _loc); });
    return out;
  }
  /* جملة فيها أقواس [..] بتتحول لخانات المستخدم يغيّرها */
  function anSentence(fr) {
    var parts = String(fr || '').split(/\[([^\]]*)\]/g);
    return '<span class="an-sent" dir="ltr">' + parts.map(function (p, i) {
      if (i % 2) return '<input class="an-in" dir="ltr" value="' + esc(p) + '" aria-label="غيّر الكلمة" spellcheck="false" />';
      return esc(p);
    }).join('') + '</span>';
  }
  function anBlock(b) {
    if (!b) return '';
    if (b.t === 'note') return '<p class="an-note">' + fmt(b.text) + '</p>';
    if (b.t === 'steps') return '<ol class="an-steps">' + (b.items || []).map(function (x) {
      return '<li>' + fmt(x) + '</li>';
    }).join('') + '</ol>';
    if (b.t === 'rules') return '<div class="an-rules">' + (b.items || []).map(function (x) {
      return '<div class="an-rule"><b>' + fmt(x.k) + '</b><span>' + fmt(x.v) + '</span></div>';
    }).join('') + '</div>';
    if (b.t === 'table') {
      return '<div class="an-tw"><table class="an-table"><thead><tr>' +
        (b.head || []).map(function (h) { return '<th>' + fmt(h) + '</th>'; }).join('') +
        '</tr></thead><tbody>' + (b.rows || []).map(function (r) {
          return '<tr>' + r.map(function (c, ci) {
            return ci === 0 ? '<td class="an-k">' + fmt(c) + '</td>' : '<td dir="ltr">' + esc(c) + '</td>';
          }).join('') + '</tr>';
        }).join('') + '</tbody></table></div>' + (b.note ? '<p class="an-tnote">' + fmt(b.note) + '</p>' : '');
    }
    if (b.t === 'qa') {
      return '<div class="an-qa">' + (b.items || []).map(function (x, i) {
        return '<details class="an-q"><summary><span class="an-qn">' + ar(i + 1) + '</span>' + fmt(x.q) + '</summary>' +
          '<div class="an-a"><b>الإجابة: </b>' + fmt(x.a) + '</div></details>';
      }).join('') + '</div>';
    }
    if (b.t === 'glossary') {
      var g = glossaryItems();
      return '<div class="an-gtools">' +
        '<input type="search" class="an-search" placeholder="ابحث بالفرنساوي أو بالعربي…" aria-label="بحث في المسرد" />' +
        '<span class="an-gcount" data-gcount>' + ar(g.length) + ' كلمة</span></div>' +
        '<div class="an-g">' + g.map(function (x) {
          return '<div class="an-g-row"><b dir="ltr">' + esc(x.w) + '</b><span class="an-g-ar">' + esc(x.ar) + '</span>' +
            (x.say ? '<i dir="ltr">' + esc(x.say) + '</i>' : '') +
            (x.pos ? '<span class="an-g-pos">' + esc(x.pos) + '</span>' : '') + '</div>';
        }).join('') + '</div>';
    }
    if (b.t === 'mistakes') {
      return '<div class="an-mis">' + (b.items || []).map(function (x) {
        return '<div class="an-mrow"><div class="an-mbad"><span>غلط</span><b dir="ltr">' + esc(x.wrong) + '</b></div>' +
          '<div class="an-mgood"><span>صح</span><b dir="ltr">' + esc(x.right) + '</b></div>' +
          '<p>' + fmt(x.why) + '</p></div>';
      }).join('') + '</div>';
    }
    if (b.t === 'sentences') {
      return '<div class="an-sents">' + (b.items || []).map(function (x) {
        return '<div class="an-srow">' + anSentence(x.fr) + '<p class="an-sar">' + esc(x.ar) + '</p></div>';
      }).join('') + '</div>';
    }
    if (b.t === 'exam') {
      var items = b.items || [], answered = 0, right = 0;
      items.forEach(function (q, i) { var v = st.quiz['exam:' + i]; if (v != null) { answered++; if (v === q.a) right++; } });
      var done = answered === items.length && items.length > 0;
      var out = '<div class="an-score"><div><b>' + counter(answered, items.length) + '</b> جاوبت</div>' +
        '<div><b>' + ar(right) + '</b> إجابة صح</div>' +
        (done ? '<div class="an-verdict">' + fmt(anVerdict(b.scale, right, items.length)) + '</div>' : '<div class="an-hint">كمّل كل الأسئلة عشان يطلعلك التقييم</div>') + '</div>';
      out += items.map(function (q, i) {
        var key = 'exam:' + i, ans = st.quiz[key];
        return '<div class="ll-q an-eq" data-qk="' + esc(key) + '"><div class="an-eqh"><span class="an-eqn">' + ar(i + 1) + '</span>' +
          '<p class="ll-q-t" dir="ltr">' + esc(q.q) + '</p></div>' +
          q.options.map(function (o, oi) {
            var cls = '';
            if (ans != null) cls = oi === q.a ? 'ok' : (oi === ans ? 'bad' : '');
            return '<button type="button" class="ll-opt an-opt ' + cls + '" data-qopt="' + esc(key) + '" data-oi="' + oi + '"' + (ans != null ? ' disabled' : '') + '>' +
              '<span class="an-ab">' + 'abc'.charAt(oi) + '</span><span dir="ltr">' + esc(o) + '</span></button>';
          }).join('') +
          (ans != null ? '<div class="ll-fb">' + fmt(q.why) + '</div>' : '') + '</div>';
      }).join('');
      if (b.scale && b.scale.length) {
        out += '<div class="an-scale"><h4>سلم التقييم</h4>' + b.scale.map(function (s) {
          return '<div class="an-sc-row"><b dir="ltr">' + esc(s.range) + '</b><span>' + fmt(s.text) + '</span></div>';
        }).join('') + '</div>';
      }
      return out;
    }
    return '';
  }

  function anVerdict(scale, right, total) {
    if (!scale || !scale.length) return '';
    var pct = total ? right * 100 / total : 0;
    var pick = scale[scale.length - 1];
    if (pct >= 90) pick = scale[0];
    else if (pct >= 70) pick = scale[1] || scale[0];
    else if (pct >= 50) pick = scale[2] || scale[0];
    return 'نتيجتك ' + right + ' من ' + total + ' — ' + pick.text;
  }
  function anCSS() {
    if (typeof document === 'undefined' || document.getElementById('llAnnexesCSS')) return;
    var css = [
      '.an-secs{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 16px}',
      '.an-sec{border:1px solid rgba(140,120,255,.35);background:rgba(140,120,255,.08);color:inherit;border-radius:999px;padding:7px 13px;font:inherit;font-size:.82rem;cursor:pointer}',
      '.an-sec.on{background:rgba(140,120,255,.28);border-color:rgba(140,120,255,.75);font-weight:700}',
      '.an-card{background:rgba(255,255,255,.03);border:1px solid rgba(140,120,255,.22);border-radius:16px;padding:16px 16px 6px;margin:0 0 16px}',
      '.an-h{font-size:1.05rem;font-weight:800;margin:0 0 6px}',
      '.an-sub{font-size:.84rem;opacity:.72;line-height:1.8;margin:0 0 12px}',
      '.an-note{background:rgba(255,193,7,.08);border-inline-start:3px solid rgba(255,193,7,.6);border-radius:10px;padding:10px 12px;font-size:.85rem;line-height:1.9;margin:0 0 12px}',
      '.an-steps{margin:0 0 12px;padding-inline-start:20px;font-size:.87rem;line-height:2}',
      '.an-rules{display:grid;gap:8px;margin:0 0 12px}',
      '.an-rule{display:grid;grid-template-columns:minmax(90px,150px) 1fr;gap:10px;background:rgba(140,120,255,.06);border-radius:10px;padding:9px 12px;font-size:.85rem;line-height:1.85}',
      '.an-rule b{color:#a99cff;font-weight:700}',
      '.an-tw{overflow-x:auto;margin:0 0 8px}',
      '.an-table{width:100%;border-collapse:collapse;font-size:.85rem}',
      '.an-table th,.an-table td{border:1px solid rgba(140,120,255,.18);padding:7px 10px;text-align:start;vertical-align:top}',
      '.an-table th{background:rgba(140,120,255,.12);font-weight:700;font-size:.8rem}',
      '.an-table td.an-k{font-weight:700;color:#cfc8ff}',
      '.an-tnote{font-size:.78rem;opacity:.66;margin:0 0 12px;line-height:1.8}',
      '.an-qa{display:grid;gap:8px;margin:0 0 12px}',
      '.an-q{background:rgba(255,255,255,.03);border:1px solid rgba(140,120,255,.2);border-radius:12px;padding:9px 12px}',
      '.an-q summary{cursor:pointer;font-size:.86rem;line-height:1.9;list-style:none;display:flex;gap:8px;align-items:flex-start}',
      '.an-q summary::-webkit-details-marker{display:none}',
      '.an-qn{flex:0 0 auto;width:22px;height:22px;border-radius:50%;background:rgba(140,120,255,.22);display:inline-flex;align-items:center;justify-content:center;font-size:.72rem}',
      '.an-a{margin-top:8px;padding:9px 11px;border-radius:10px;background:rgba(76,217,100,.08);border:1px solid rgba(76,217,100,.25);font-size:.84rem;line-height:1.95}',
      '.an-gtools{display:flex;gap:10px;align-items:center;margin:0 0 10px;flex-wrap:wrap}',
      '.an-search{flex:1 1 200px;min-width:0;padding:9px 12px;border-radius:10px;border:1px solid rgba(140,120,255,.35);background:rgba(0,0,0,.25);color:inherit;font:inherit;font-size:.85rem}',
      '.an-gcount{font-size:.78rem;opacity:.7;white-space:nowrap}',
      '.an-g{max-height:520px;overflow:auto;border:1px solid rgba(140,120,255,.18);border-radius:12px}',
      '.an-g-row{display:grid;grid-template-columns:minmax(110px,1.2fr) 1.4fr minmax(80px,.9fr) auto;gap:8px;align-items:center;padding:7px 11px;font-size:.84rem;border-bottom:1px solid rgba(140,120,255,.1)}',
      '.an-g-row:last-child{border-bottom:0}',
      '.an-g-row b{color:#dcd6ff;font-weight:700}',
      '.an-g-ar{opacity:.92}',
      '.an-g-row i{font-style:normal;opacity:.62;font-size:.78rem}',
      '.an-g-pos{font-size:.7rem;opacity:.6;justify-self:end}',
      '.an-mis{display:grid;gap:12px;margin:0 0 12px}',
      '.an-mrow{background:rgba(255,255,255,.03);border:1px solid rgba(140,120,255,.2);border-radius:12px;padding:11px 12px}',
      '.an-mbad,.an-mgood{display:flex;gap:8px;align-items:center;font-size:.86rem;line-height:1.8}',
      '.an-mbad span,.an-mgood span{flex:0 0 auto;font-size:.7rem;padding:2px 8px;border-radius:999px}',
      '.an-mbad span{background:rgba(255,90,90,.16);color:#ff9a9a}',
      '.an-mgood span{background:rgba(76,217,100,.16);color:#8ee89f}',
      '.an-mbad b{color:#ffb3b3;font-weight:600}',
      '.an-mgood b{color:#a6f0b6;font-weight:600}',
      '.an-mrow p{margin:8px 0 0;font-size:.8rem;opacity:.75;line-height:1.9}',
      '.an-sents{display:grid;gap:10px;margin:0 0 12px}',
      '.an-srow{background:rgba(140,120,255,.06);border-radius:12px;padding:10px 12px}',
      '.an-sent{display:inline-flex;flex-wrap:wrap;gap:4px;align-items:center;font-size:.92rem;line-height:2}',
      '.an-in{width:auto;min-width:70px;max-width:150px;padding:3px 7px;border-radius:7px;border:1px dashed rgba(140,120,255,.6);background:rgba(140,120,255,.1);color:inherit;font:inherit;font-size:.85rem}',
      '.an-sar{margin:6px 0 0;font-size:.8rem;opacity:.72}',
      '.an-score{display:flex;flex-wrap:wrap;gap:14px;align-items:center;background:rgba(140,120,255,.1);border:1px solid rgba(140,120,255,.3);border-radius:14px;padding:12px 14px;margin:0 0 16px;font-size:.85rem}',
      '.an-score b{font-size:1rem;color:#cfc8ff}',
      '.an-verdict{flex:1 1 100%;font-size:.85rem;line-height:1.9;color:#a6f0b6}',
      '.an-hint{flex:1 1 100%;font-size:.78rem;opacity:.6}',
      '.an-eq{margin:0 0 12px}',
      '.an-eqh{display:flex;gap:8px;align-items:flex-start;margin:0 0 8px}',
      '.an-eqn{flex:0 0 auto;width:24px;height:24px;border-radius:8px;background:rgba(140,120,255,.22);display:inline-flex;align-items:center;justify-content:center;font-size:.74rem}',
      '.an-opt{display:flex;gap:8px;align-items:center;text-align:start}',
      '.an-ab{flex:0 0 auto;width:20px;height:20px;border-radius:6px;background:rgba(140,120,255,.18);display:inline-flex;align-items:center;justify-content:center;font-size:.7rem;font-weight:700;text-transform:uppercase}',
      '.an-scale{background:rgba(255,255,255,.03);border:1px solid rgba(140,120,255,.2);border-radius:14px;padding:12px 14px;margin:16px 0 12px}',
      '.an-scale h4{margin:0 0 8px;font-size:.88rem}',
      '.an-sc-row{display:grid;grid-template-columns:minmax(80px,110px) 1fr;gap:10px;font-size:.82rem;line-height:1.9;padding:4px 0;border-top:1px solid rgba(140,120,255,.1)}',
      '.an-sc-row:first-of-type{border-top:0}',
      '.an-sc-row b{color:#cfc8ff}',
      '@media(max-width:640px){.an-g-row{grid-template-columns:1fr 1fr;row-gap:2px}.an-g-pos{justify-self:start}.an-rule{grid-template-columns:1fr}}'
    ].join('');
    var el = document.createElement('style');
    el.id = 'llAnnexesCSS';
    el.textContent = css;
    document.head.appendChild(el);
  }
  function annexesView() {
    anCSS();
    var secs = anSecs();
    if (!secs.length) return '<div class="ll-empty">مفيش ملاحق لسه.</div>';
    var cur = anCur();
    var head = '<div class="an-secs">' + secs.map(function (s) {
      return '<button type="button" class="an-sec ' + (s.id === cur.id ? 'on' : '') + '" data-an-sec="' + esc(s.id) + '">' + esc(s.title) + '</button>';
    }).join('') + '</div>';
    var ids = secs.map(function (s) { return s.id; });
    var on = isDone('annexes', cur.id);
    var body = '<article class="an-card">' +
      '<h3 class="an-h">' + esc(cur.title) + '</h3>' +
      (cur.note ? '<p class="an-sub">' + fmt(cur.note) + '</p>' : '') +
      (cur.blocks || []).map(anBlock).join('') +
      '<div class="ll-acts"><button type="button" class="ll-save ' + (on ? 'on' : '') + '" data-save="annexes:' + esc(cur.id) + '">' + ico('check') + (on ? ' خلّصت القسم' : ' علّم إنك خلّصت القسم') + '</button></div>' +
      '</article>';
    return head + '<div class="ll-tools only">' + progressBar(doneCount('annexes', ids), ids.length, 'أقسام خلّصتها') + '</div>' + body;
  }

  /* ================= الرسم والتفاعل ================= */
  function view() {
    if (st.tab === 'words') return wordsView();
    if (st.tab === 'sentences') return sentencesView();
    if (st.tab === 'grammar') return grammarView();
    if (st.tab === 'shadowing') return shadowView();
    if (st.tab === 'annexes') return annexesView();
    return '';
  }

  function paint(root) {
    root.innerHTML = '<div class="ll-wrap">' + view() + '</div>';
    var note = root.querySelector('.ll-tts');
    if (!synth && !note) {
      root.insertAdjacentHTML('beforeend', '<div class="ll-tts">جهازك مافيهوش نطق من المتصفح. النطق المكتوب والـIPA شغالين عادي، وزرار الصوت بيشتغل على أي متصفح حديث.</div>');
    }
  }

  /* الربط على العنصر نفسه: app.js بيعيد بناء #tabBody مع كل تنقّل، فلازم
     كل عنصر جديد ياخد الـlistener بتاعه (علم عام واحد كان بيقتل التابات بعد أول تنقّل) */
  function bind(root) {
    if (root.__llBound) return;
    root.__llBound = true;

    /* فلترة المسرد من غير إعادة رسم: لو أعدنا الرسم، الخانة بتفقد التركيز */
    root.addEventListener('input', function (e) {
      var inp = e.target;
      if (!inp || !inp.classList || !inp.classList.contains('an-search')) return;
      var q = String(inp.value || '').trim().toLowerCase();
      var rows = root.querySelectorAll('.an-g-row');
      var n = 0;
      for (var i = 0; i < rows.length; i++) {
        var hit = !q || rows[i].textContent.toLowerCase().indexOf(q) !== -1;
        rows[i].style.display = hit ? '' : 'none';
        if (hit) n++;
      }
      var c = root.querySelector('[data-gcount]');
      if (c) c.textContent = ar(n) + ' كلمة';
    });

    root.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target : null;
      var el = t && t.closest('[data-speak],[data-nav],[data-save],[data-view],[data-group],[data-topic],[data-clip],[data-speed],[data-qopt],[data-playall],[data-an-sec]');
      if (!el) return;

      if (el.hasAttribute('data-an-sec')) { st.an = el.getAttribute('data-an-sec'); paint(root); return; }

      if (el.hasAttribute('data-speak')) {
        var txt = el.getAttribute('data-speak');
        var rate = parseFloat(el.getAttribute('data-rate') || '0.9');
        if (el.classList.contains('on')) { stop(); return; }
        stop();
        el.classList.add('on');
        currentBtn = el;
        speak(txt, { rate: rate, lang: ttsLang() }).then(function (r) {
          el.classList.remove('on');
          if (currentBtn === el) currentBtn = null;
          if (!r.ok) {
            if (!root.querySelector('.ll-tts')) {
              root.insertAdjacentHTML('beforeend', '<div class="ll-tts">مفيش صوت مثبّت على الجهاز. النطق المكتوب والـIPA شغالين، وزرار الصوت هيشتغل أول ما تضيف صوت من إعدادات الجهاز.</div>');
            }
          }
        });
        return;
      }
      if (el.hasAttribute('data-nav')) {
        var d = +el.getAttribute('data-nav');
        if (st.tab === 'words') { var lw = groupWords(); st.wi = (st.wi + d + lw.length) % lw.length; }
        else if (st.tab === 'sentences') { var ls = sentList(); st.si = (st.si + d + ls.length) % ls.length; }
        else if (st.tab === 'shadowing') { st.ci = (st.ci + d + lab().shadowing.length) % lab().shadowing.length; }
        paint(root); return;
      }
      if (el.hasAttribute('data-save')) {
        var p = el.getAttribute('data-save').split(':');
        toggle(p[0], p[1]);
        paint(root); return;
      }
      if (el.hasAttribute('data-view')) {
        st.view = el.getAttribute('data-view');
        write(LS_VIEW, st.view);
        paint(root); return;
      }
      if (el.hasAttribute('data-group')) { st.group = +el.getAttribute('data-group'); st.wi = 0; paint(root); return; }
      if (el.hasAttribute('data-topic')) {
        var i = +el.getAttribute('data-topic');
        st.sentTopic = i === 0 ? 'all' : sentTopics()[i - 1];
        st.si = 0; paint(root); return;
      }
      if (el.hasAttribute('data-clip')) { st.ci = +el.getAttribute('data-clip'); paint(root); return; }
      if (el.hasAttribute('data-speed')) {
        st.speed = parseFloat(el.getAttribute('data-speed'));
        write(LS_SPEED, st.speed);
        paint(root); return;
      }
      if (el.hasAttribute('data-qopt')) {
        var k = el.getAttribute('data-qopt');
        if (st.quiz[k] != null) return;
        st.quiz[k] = +el.getAttribute('data-oi');
        paint(root);
        var back = root.querySelector('[data-qk="' + k + '"]');
        if (back) back.scrollIntoView({ block: 'nearest' });
        return;
      }
      if (el.hasAttribute('data-playall')) {
        var slow = el.getAttribute('data-playall') === 'slow';
        var clip = lab().shadowing[st.ci];
        var idx = 0;
        (function step() {
          if (idx >= clip.lines.length) return;
          var line = clip.lines[idx++];
          speak(line.en, { rate: slow ? ttsRate('slow') : ttsRate('line'), lang: ttsLang() }).then(step);
        })();
        return;
      }
    });
  }

  function render(root, field, tab) {
    st._lab = of(field);
    st._field = field;
    if (!st._lab) { root.innerHTML = '<div class="ll-empty">مفيش محتوى لسه.</div>'; return; }
    if (isTab(tab)) st.tab = tab;
    if (!root.id) root.id = 'tabBody';
    bind(root);
    paint(root);
    ready();
  }

  w.VHLangLab = {
    of: of,
    isTab: isTab,
    render: render,
    tabs: LAB_TABS,
    speak: speak,
    stop: stop,
    ready: ready,
    supported: !!synth
  };
})(window);
