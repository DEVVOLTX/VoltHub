/* ============================================================
   VoltHub — مزامنة نتايج الألعاب
   ------------------------------------------------------------
   • الألعاب زي ما هي: بتقرا وتكتب في localStorage بمفاتيحها الخام،
     والملف ده هو اللي بيربطها بحساب اللاعب.
   • بيشتغل قبل سكربت اللعبة وبيراقب مفاتيح MAP:
       ١) هيدريت: بينزّل قيم البلوب المحلي على المفاتيح الخام، ولو القيمة
          موجودة على الجهاز وعلى الحساب بيدمجهم حسب mode.
       ٢) ميرور: أي كتابة في مفتاح من MAP بتتنسخ في البلوب بأسلوب الدمج.
   • البلوب (volthub.games.v1) مكتوب بنفس غلاف {__volthub:2,t,data} اللي
     الموقع كله بيستخدمه، فطبقة المزامنة في js/supabase-auth.js هي اللي
     بترفعه — مفيش مسار مزامنة تاني في المشروع.
   • زائر من غير حساب: مفيش أي شبكة، كله localStorage زي الأول.
   • اللي مبتتزامنش: إعدادات الجهاز (صوت/حساسية/جودة/كتم) وجلسة 2048
     وهيكستريس الشغالة، وأي مفتاح فوق سقفه — بيفضل على الجهاز، وبيتسجل
     في البلوب «اتخطى» عشان جهاز تاني ما يستوردش نسخة قديمة مكان أحدث.
   ============================================================ */
(function () {
  'use strict';

  var BLOB = 'volthub.games.v1';
  var TAG = '__volthub', V = 2;
  var SHADOW = 'volthub.games.shadow.';
  var CAP_TOTAL = 160 * 1024;
  var CAP_SMALL = 24 * 1024;
  var CAP_BIG = 96 * 1024;

  /* mode:
     max      رقم واحد، الأعلى يفوز
     min      رقم واحد، الأقل يفوز (أفضل زمن)، والصفر بيتخطى
     deepmax  كائن، كل رقم بياخد الأعلى، والبولي OR
     minmap   كائن أرقام، كل مفتاح بياخد الأقل (أفضل زمن لكل صعوبة)
     scores   مصفوفة أرقام، أحسن ٣ من الاتحاد
     events   {current, bests} — bests أقل زمن، current بيفضل المحلي
     stats    {m,w,bp,bk,tk} — أعلى عدّاد، وأفضل مركز، وأعلى إقصاءات
     newest   القيمة كاملة، المحلي بيفضل على الجهاز
  */
  var MAP = [
    { id: 'snake.best',       key: 'vh.snake.best',                   mode: 'max',    cap: CAP_SMALL },
    { id: 'chargerun.best',   key: 'volthub.chargerun.best.v1',       mode: 'max',    cap: CAP_SMALL },
    { id: 'codequiz.best',    key: 'volthub.codequiz.best.v1',        mode: 'max',    cap: CAP_SMALL },
    { id: 'chef.best',        key: 'chef_best_v2',                    mode: 'max',    cap: CAP_SMALL },
    { id: 'spartan.record',   key: 'mjf_tls',                         mode: 'newest', cap: CAP_SMALL },
    { id: 'g2048.best',       key: 'bestScore',                       mode: 'max',    cap: CAP_SMALL },
    { id: 'hextris.best',     key: 'highscores',                      mode: 'scores', cap: CAP_SMALL },
    { id: 'radius.stats',     key: 'radiusraid',                      mode: 'deepmax',cap: CAP_SMALL },
    { id: 'sudoku.best',      key: 'vh.sudoku.best',                  mode: 'minmap', cap: CAP_SMALL },
    { id: 'sudoku.save',      key: 'vh.sudoku.v1',                    mode: 'newest', cap: CAP_BIG },
    { id: 'quran.progress',   key: 'vh.quran.v1',                     mode: 'deepmax',cap: CAP_SMALL },
    { id: 'logic.progress',   key: 'vh.logic.v1',                     mode: 'deepmax',cap: CAP_BIG },
    { id: 'voltx.garage',     key: 'volthub.voltx.garage.v1',         mode: 'newest', cap: CAP_SMALL },
    { id: 'voltx.events',     key: 'volthub.voltx.events.v1',         mode: 'events', cap: CAP_SMALL },
    { id: 'voltx.lap',        key: 'voltx-racing-best-lap-v1',        mode: 'min',    cap: CAP_SMALL },
    { id: 'royale.stats',     key: 'volthub.royale.stats.v1',         mode: 'stats',  cap: CAP_SMALL },
    { id: 'blockworld.free',  key: 'volthub.blockworld.v1',           mode: 'newest', cap: CAP_BIG },
    { id: 'blockworld.surv',  key: 'volthub.blockworld.surv.v1',      mode: 'newest', cap: CAP_BIG },
    { id: 'blockworld.state', key: 'volthub.blockworld.surv.state.v1',mode: 'newest', cap: CAP_SMALL },
    { id: 'blockworld.skins', key: 'volthub.blockworld.skins.v1',     mode: 'newest', cap: CAP_SMALL },
    { id: 'city.save',        key: 'volthub.city.v1',                 mode: 'newest', cap: CAP_BIG },
    { id: 'laser.best',       prefix: 'crisp-game-',                  mode: 'newest', cap: CAP_SMALL }
  ];

  var ls = window.localStorage;
  var origSet = null;
  var pushT = 0;

  function now() { return Date.now(); }
  function parse(raw) {
    if (raw == null) return null;
    try { return JSON.parse(raw); } catch (e) { return raw; }
  }
  function str(val) {
    if (typeof val === 'string') return val;
    try { return JSON.stringify(val); } catch (e) { return String(val); }
  }
  function num(v) {
    if (typeof v === 'number' && isFinite(v)) return v;
    if (typeof v === 'string') { var n = parseFloat(v); return isFinite(n) ? n : 0; }
    return 0;
  }
  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }

  function deepMax(a, b) {
    if (typeof a === 'boolean' || typeof b === 'boolean') return !!a || !!b;
    if (typeof a === 'number' || typeof b === 'number') return Math.max(num(a), num(b));
    if (Array.isArray(a) && Array.isArray(b)) return a.length >= b.length ? a : b;
    if (isObj(a) && isObj(b)) {
      var out = {}, k;
      for (k in a) if (Object.prototype.hasOwnProperty.call(a, k)) out[k] = a[k];
      for (k in b) if (Object.prototype.hasOwnProperty.call(b, k)) out[k] = (k in out) ? deepMax(out[k], b[k]) : b[k];
      return out;
    }
    if (a === undefined || a === null) return b;
    return a;
  }

  function minMap(a, b) {
    var out = {}, k;
    if (isObj(a)) for (k in a) if (Object.prototype.hasOwnProperty.call(a, k)) out[k] = a[k];
    if (isObj(b)) for (k in b) {
      if (!Object.prototype.hasOwnProperty.call(b, k)) continue;
      if (!(k in out)) { out[k] = b[k]; continue; }
      var x = num(out[k]), y = num(b[k]);
      out[k] = (x > 0 && y > 0) ? Math.min(x, y) : Math.max(x, y);
    }
    return out;
  }

  function topScores(a, b) {
    var list = [];
    [a, b].forEach(function (arr) {
      if (!Array.isArray(arr)) return;
      arr.forEach(function (x) { var n = num(x); if (n > 0) list.push(n); });
    });
    list.sort(function (x, y) { return y - x; });
    return list.slice(0, 3);
  }

  function mergeEvents(a, b) {
    var A = isObj(a) ? a : {}, B = isObj(b) ? b : {};
    return {
      current: (A.current !== undefined ? A.current : B.current),
      bests: minMap(A.bests || {}, B.bests || {})
    };
  }

  function mergeStats(a, b) {
    var A = isObj(a) ? a : {}, B = isObj(b) ? b : {};
    var bp = 0;
    [A.bp, B.bp].forEach(function (v) {
      var n = num(v);
      if (n > 0 && (!bp || n < bp)) bp = n;
    });
    return {
      m: Math.max(num(A.m), num(B.m)),
      w: Math.max(num(A.w), num(B.w)),
      bp: bp,
      bk: Math.max(num(A.bk), num(B.bk)),
      tk: Math.max(num(A.tk), num(B.tk))
    };
  }

  function mergeMin(a, b) {
    var x = num(a), y = num(b);
    if (!x) return y;
    if (!y) return x;
    return Math.min(x, y);
  }

  function merge(mode, local, other) {
    switch (mode) {
      case 'max': return Math.max(num(local), num(other));
      case 'min': return mergeMin(local, other);
      case 'deepmax': return deepMax(local, other);
      case 'minmap': return minMap(local, other);
      case 'scores': return topScores(local, other);
      case 'events': return mergeEvents(local, other);
      case 'stats': return mergeStats(local, other);
      default: return local; /* newest: اللي على الجهاز هو الأحدث */
    }
  }

  function readBlob() {
    var raw = null;
    try { raw = ls.getItem(BLOB); } catch (e) {}
    if (!raw) return { v: 1, g: {} };
    var p = parse(raw);
    if (p && typeof p === 'object' && p[TAG] === 2) p = p.data;
    if (!p || typeof p !== 'object' || !p.g || typeof p.g !== 'object') return { v: 1, g: {} };
    return { v: 1, g: p.g };
  }

  /* البلوب بيتكتب بـ ls.setItem العادي مش origSet، عشان هوك المزامنة
     في supabase-auth.js يشوفه ويجدول الرفع. */
  function writeBlob(b) {
    var body;
    try { body = JSON.stringify({ __volthub: V, t: now(), data: { v: 1, g: b.g } }); } catch (e) { return false; }
    if (body.length > CAP_TOTAL) return false;
    try { ls.setItem(BLOB, body); return true; } catch (e) { return false; }
  }

  function putRaw(key, val) {
    try { (origSet || ls.setItem).call(ls, key, str(val)); return true; } catch (e) { return false; }
  }

  function byKey(key) {
    var i;
    for (i = 0; i < MAP.length; i++) if (MAP[i].key === key) return MAP[i];
    for (i = 0; i < MAP.length; i++) if (MAP[i].prefix && key.indexOf(MAP[i].prefix) === 0) return MAP[i];
    return null;
  }

  function dynKey(m) {
    try {
      for (var i = 0; i < ls.length; i++) {
        var k = ls.key(i);
        if (k && k.indexOf(m.prefix) === 0) return k;
      }
    } catch (e) {}
    return null;
  }

  function shadow(m, entry) {
    try { ls.setItem(SHADOW + m.id, JSON.stringify({ t: now(), v: entry.v })); } catch (e) {}
  }

  /* ---------- هيدريت: البلوب ينزل على المفاتيح الخام ---------- */
  function hydrate() {
    var b = readBlob(), changed = false;
    MAP.forEach(function (m) {
      var entry = b.g[m.id];
      if (!entry || entry.skip) return;
      var key = m.key || dynKey(m);
      if (!key) return; /* ليزر: مفتاحه بيتعمل أول ما اللعبة تلعب */
      var localRaw = null;
      try { localRaw = ls.getItem(key); } catch (e) {}
      if (localRaw == null) {
        if (putRaw(key, entry.v)) changed = true;
        return;
      }
      if (m.mode === 'newest') {
        if (str(entry.v) !== localRaw) shadow(m, entry);
        return; /* المحلي هو الأحدث على الجهاز ده، منستبدلوش */
      }
      var localVal = parse(localRaw);
      var merged = merge(m.mode, localVal, entry.v);
      if (str(merged) !== str(localVal) && putRaw(key, merged)) {
        b.g[m.id] = { v: merged, t: now() };
        changed = true;
      }
    });
    if (changed) writeBlob(b);
  }

  /* ---------- ميرور: أي كتابة على الجهاز تتنقل للبلوب ---------- */
  function mirror(m, raw) {
    var val = parse(raw);
    var sz = typeof raw === 'string' ? raw.length : 0;
    var b = readBlob();
    if (sz > (m.cap || CAP_SMALL)) {
      if (b.g[m.id] && b.g[m.id].skip) return;
      b.g[m.id] = { skip: 1, t: now() };
      writeBlob(b);
      return;
    }
    var cur = b.g[m.id];
    var merged = (cur && !cur.skip) ? merge(m.mode, val, cur.v) : val;
    b.g[m.id] = { v: merged, t: now() };
    if (writeBlob(b)) maybePush();
  }

  /* ---------- الرفع ---------- */
  function signedIn() {
    var A = window.VHAuth;
    if (!A || !A.state) return false;
    var s = A.state();
    if (!s || !s.user || !s.user.id) return false;
    var owner = (A.owner ? A.owner() : s.owner) || 'guest';
    return owner === s.user.id;
  }

  /* الجلسة بتتشغّل بكسل أول ما يبقى فيه حاجة تترفع، مش وقت التحميل:
     الصفحة الرئيسية بتشغّل VHAuth بنفسها في توقيتها. */
  function ensureAuth() {
    var A = window.VHAuth;
    if (!A) return null;
    try { if (A.init) A.init(); } catch (e) {}
    return A;
  }

  function maybePush() {
    var A = ensureAuth();
    if (!A || !A.state) return;
    var s = A.state();
    /* لو الجلسة محمّلة، هوك supabase-auth.js شايل الرفع لوحده */
    if (s && s.user) return;
    if (pushT) clearTimeout(pushT);
    pushT = setTimeout(function () {
      pushT = 0;
      if (!signedIn() || !window.VHAuth.syncNow) return;
      try { window.VHAuth.syncNow(); } catch (e) {}
    }, 2500);
  }

  function install() {
    if (window.__vhGameSaveHooked) return;
    window.__vhGameSaveHooked = true;
    var proto = window.Storage && window.Storage.prototype;
    if (!proto || !proto.setItem) return;
    origSet = proto.setItem;
    proto.setItem = function (k, v) {
      var out = origSet.apply(this, arguments);
      try {
        if (this === ls && typeof k === 'string') {
          var m = byKey(k);
          if (m) mirror(m, v);
        }
      } catch (e) {}
      return out;
    };
  }

  function clearAll() {
    MAP.forEach(function (m) {
      if (m.key) { try { ls.removeItem(m.key); } catch (e) {} return; }
      if (!m.prefix) return;
      var keys = [];
      try {
        for (var i = 0; i < ls.length; i++) {
          var k = ls.key(i);
          if (k && k.indexOf(m.prefix) === 0) keys.push(k);
        }
      } catch (e) {}
      keys.forEach(function (k) { try { ls.removeItem(k); } catch (e) {} });
    });
    var shadows = [];
    try {
      for (var j = 0; j < ls.length; j++) {
        var s = ls.key(j);
        if (s && s.indexOf(SHADOW) === 0) shadows.push(s);
      }
    } catch (e) {}
    shadows.forEach(function (k) { try { ls.removeItem(k); } catch (e) {} });
    try { ls.removeItem(BLOB); } catch (e) {}
  }

  window.VHGameSave = {
    BLOB: BLOB,
    MAP: MAP,
    hydrate: hydrate,
    clearAll: clearAll,
    read: readBlob,
    merge: merge,
    keys: function () {
      return MAP.map(function (m) { return m.key || (m.prefix + '*'); });
    }
  };

  install();
  hydrate();
})();
