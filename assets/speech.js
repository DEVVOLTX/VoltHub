/* ============================================================
   VoltHub — js/speech.js  (وحدة النطق)
   SpeechSynthesis بشكل يشتغل على الموبايل، مع اختيار صوت إنجليزي
   وتخزين اختيار المستخدم. مفيش ملفات صوت ولا مفاتيح — المتصفح بيقرا.
   واجهة الاستخدام:
     VHSpeech.ready()            → Promise<{ok, voice, voices, reason}>
     VHSpeech.speak(text, opts)  → Promise (opts: rate, lang, onstart, onend, slow)
     VHSpeech.stop()
     VHSpeech.setVoice(name) · VHSpeech.getVoice()
     VHSpeech.voices()           → أصوات إنجليزي متاحة
     VHSpeech.unlock()           → يتنادى جوه أول لمسة من المستخدم (مهم لـiOS)
   ============================================================ */
(function (global) {
  'use strict';

  var KEY_VOICE = 'volthub.tts.voice.v1';
  var KEY_RATE = 'volthub.tts.rate.v1';
  var synth = global.speechSynthesis || null;
  var cache = [];
  var picked = null;
  var unlocked = false;
  var current = null;

  /* أصوات معروفة بجودة كويسة، بالترتيب — بنحاول نلاقي واحد منها الأول */
  var PREFERRED = [
    'Google UK English Female', 'Google UK English Male',
    'Google US English', 'Samantha', 'Karen', 'Daniel', 'Moira', 'Tessa',
    'Microsoft Aria Online (Natural) - English (United States)',
    'Microsoft Guy Online (Natural) - English (United States)',
    'Microsoft Zira - English (United States)',
    'Microsoft Hazel - English (United Kingdom)',
    'Microsoft Mark - English (United States)',
    'Alex', 'Serena', 'Fiona'
  ];

  function isEnglish(v) {
    var l = String(v.lang || '').toLowerCase();
    return l.indexOf('en') === 0;
  }

  function load() {
    if (!synth) return [];
    var all = synth.getVoices() || [];
    cache = all.filter(isEnglish);
    return cache;
  }

  function rank(v) {
    var i = PREFERRED.indexOf(v.name);
    var score = i === -1 ? 100 : i;
    if (v.localService) score -= 15;          /* الأصوات المحلية أسرع وبتشتغل أوفلاين */
    if (/en-GB/i.test(v.lang)) score -= 3;    /* بريطاني أوضح للمبتدئ المصري */
    if (/natural|premium|enhanced/i.test(v.name)) score -= 8;
    if (/compact|eloquence/i.test(v.name)) score += 12;
    return score;
  }

  function pick() {
    var saved = '';
    try { saved = localStorage.getItem(KEY_VOICE) || ''; } catch (e) {}
    if (saved) {
      for (var i = 0; i < cache.length; i++) if (cache[i].name === saved) return cache[i];
    }
    if (!cache.length) return null;
    return cache.slice().sort(function (a, b) { return rank(a) - rank(b); })[0];
  }

  function ready() {
    return new Promise(function (resolve) {
      if (!synth) return resolve({ ok: false, reason: 'unsupported', voice: null, voices: [] });
      load();
      if (cache.length) {
        picked = pick();
        return resolve({ ok: true, voice: picked, voices: cache });
      }
      /* الأصوات بتحمّل بعدين على أندرويد/كروم */
      var done = false;
      var finish = function () {
        if (done) return;
        done = true;
        load();
        picked = pick();
        resolve({ ok: !!picked, reason: picked ? '' : 'no-english-voice', voice: picked, voices: cache });
      };
      synth.addEventListener('voiceschanged', finish, { once: true });
      setTimeout(finish, 1200);
    });
  }

  /* iOS: أول speak لازم يكون جوه لمسة من المستخدم، وإلا مفيش صوت خالص */
  function unlock() {
    if (unlocked || !synth) return;
    unlocked = true;
    try {
      var u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      u.rate = 1;
      if (picked) u.voice = picked;
      synth.speak(u);
    } catch (e) {}
  }

  function chunk(text) {
    /* بعض المتصفحات بتقطع النص الطويل — بنقسمه عند النقط والفواصل */
    var parts = String(text).split(/(?<=[.!?؟])\s+/);
    var out = [], buf = '';
    parts.forEach(function (p) {
      if ((buf + ' ' + p).trim().length > 180) { if (buf) out.push(buf.trim()); buf = p; }
      else buf = (buf ? buf + ' ' : '') + p;
    });
    if (buf.trim()) out.push(buf.trim());
    return out.length ? out : [String(text)];
  }

  function speak(text, opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      if (!synth || !text) return resolve({ ok: false, reason: 'unsupported' });
      if (!picked) picked = pick();
      if (!picked) return resolve({ ok: false, reason: 'no-english-voice' });

      synth.cancel();
      var pieces = chunk(text);
      var i = 0;

      function next() {
        if (i >= pieces.length) return resolve({ ok: true });
        var u = new SpeechSynthesisUtterance(pieces[i++]);
        u.lang = picked.lang || opts.lang || 'en-GB';
        u.voice = picked;
        var savedRate = 1;
        try { savedRate = parseFloat(localStorage.getItem(KEY_RATE) || '') || 1; } catch (e) {}
        u.rate = (opts.rate || 0.9) * savedRate;
        u.pitch = opts.pitch || 1;
        u.volume = 1;
        if (opts.onstart && i === 1) { try { opts.onstart(); } catch (e) {} }
        u.onend = next;
        u.onerror = function () { resolve({ ok: false, reason: 'error' }); };
        current = u;
        /* كروم بيسكت لو speak جت فورًا بعد cancel */
        setTimeout(function () { try { synth.speak(u); } catch (e) { resolve({ ok: false, reason: 'error' }); } }, i === 1 ? 60 : 0);
      }
      next();
    });
  }

  function stop() {
    if (!synth) return;
    try { synth.cancel(); } catch (e) {}
    current = null;
  }

  function voices() { return cache.length ? cache : load(); }

  function setVoice(name) {
    for (var i = 0; i < cache.length; i++) {
      if (cache[i].name === name) {
        picked = cache[i];
        try { localStorage.setItem(KEY_VOICE, name); } catch (e) {}
        return picked;
      }
    }
    return picked;
  }

  function getVoice() { return picked || pick(); }
  function setRate(r) { try { localStorage.setItem(KEY_RATE, String(r)); } catch (e) {} }
  function getRate() { try { return parseFloat(localStorage.getItem(KEY_RATE) || '') || 1; } catch (e) { return 1; } }

  /* الموبايل بيوقف الصوت لما الصفحة تروح للخلفية — بننضّف الحالة */
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); });
  }

  global.VHSpeech = {
    ready: ready, speak: speak, stop: stop, unlock: unlock,
    voices: voices, setVoice: setVoice, getVoice: getVoice,
    setRate: setRate, getRate: getRate,
    supported: !!synth
  };
})(window);
