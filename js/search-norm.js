/* ============================================================
   VoltHub — تطبيع البحث العربي (ملف واحد لكل أماكن البحث)

   كل خانة بحث في الموقع بتستخدم الدالة دي، عشان اللي بيكتب «ڤيب»
   يلاقي «فيب»، و«کود» يلاقي «كود»، و«اسئله» تلاقي «أسئلة».

   القواعد:
   - التشكيل والتطويل بيتشالوا.
   - أ إ آ ٱ ← ا · ى ← ي · ة ← ه · ڤ ← ف · ک ← ك · گ ← ك · ؤ ← و · ئ ← ي
   - أي حاجة مش حرف أو رقم بتبقى مسافة (زي البحث القديم).

   الترتيب في البحث (VHNorm.filter / VHNorm.matcher):
   ١) المطابقة بعد التطبيع.
   ٢) لو النتيجة فاضية: محاولة احتياطية بتبديل ق ↔ ك.
   ٣) لو لسه فاضية: البحث القديم بالحرف — مفيش بحث بيتبطّل.
   ============================================================ */
(function (global) {
  'use strict';

  /* التشكيل + التطويل (ـ) */
  var TASHKEEL = /[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  var LETTER = /[\p{L}\p{N}]/u;
  var NON_WORD = /[^\p{L}\p{N}]+/gu;

  /* الحروف اللي ليها أكتر من شكل */
  var FIX = {
    'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا',
    'ى': 'ي', 'ة': 'ه', 'ؤ': 'و', 'ئ': 'ي',
    'ڤ': 'ف', 'ڢ': 'ف', 'ڥ': 'ف',
    'ڪ': 'ك', 'ڰ': 'ك', 'ک': 'ك', 'گ': 'ك', 'ﻜ': 'ك'
  };
  var FIX_RE = /[أإآٱىةؤئڤڢڥڪڰکگﻜ]/g;

  function norm(s) {
    if (s == null) return '';
    return String(s)
      .toLowerCase()
      .replace(TASHKEEL, '')
      .replace(FIX_RE, function (c) { return FIX[c] || c; })
      .replace(NON_WORD, ' ')
      .trim();
  }

  function tokens(q) {
    var n = norm(q);
    return n ? n.split(' ').filter(Boolean) : [];
  }

  /* نسخ احتياطية بتبديل ق ↔ ك (بتتجرّب بس لما النتيجة تطلع فاضية) */
  function variants(q) {
    var n = norm(q);
    if (!n || !/[قك]/.test(n)) return [];
    var toK = n.replace(/ق/g, 'ك');
    var toQ = n.replace(/ك/g, 'ق');
    var out = [];
    if (toK !== n) out.push(toK);
    if (toQ !== n && toQ !== toK) out.push(toQ);
    return out;
  }

  /* كاش تطبيع لكل عنصر — عشان الكتابة السريعة ما تعيدش التطبيع كل مرة */
  var cache = (typeof WeakMap === 'function') ? new WeakMap() : null;
  var fnSeq = 0;

  function fnId(fn) {
    if (!fn._vhNormId) {
      try { fn._vhNormId = ++fnSeq; } catch (e) { return 0; }
    }
    return fn._vhNormId;
  }

  function normHay(item, hayFn, id) {
    var raw = hayFn(item);
    raw = (raw == null) ? '' : String(raw);
    if (cache && item && typeof item === 'object') {
      var c = cache.get(item);
      if (c && c.raw === raw && c.fn === id) return c.n;
      var n = norm(raw);
      try { cache.set(item, { raw: raw, fn: id, n: n }); } catch (e) {}
      return n;
    }
    return norm(raw);
  }

  function allTokens(nstr) { return nstr.split(' ').filter(Boolean); }

  function matchNorm(items, tk, hayFn, id) {
    var out = [];
    for (var i = 0; i < items.length; i++) {
      var n = normHay(items[i], hayFn, id);
      if (!n) continue;
      var ok = true;
      for (var t = 0; t < tk.length; t++) {
        if (n.indexOf(tk[t]) === -1) { ok = false; break; }
      }
      if (ok) out.push(items[i]);
    }
    return out;
  }

  function matchRaw(items, rawQ, hayFn) {
    var out = [];
    for (var i = 0; i < items.length; i++) {
      var h = hayFn(items[i]);
      if (h == null) continue;
      if (String(h).toLowerCase().indexOf(rawQ) !== -1) out.push(items[i]);
    }
    return out;
  }

  /* بترجّع { items, mode } — mode: empty | norm | loose | raw */
  function filter(items, query, hayFn) {
    var list = items || [];
    var q = (query == null) ? '' : String(query).trim();
    if (!q) return { items: list.slice ? list.slice() : list, mode: 'empty' };
    var id = fnId(hayFn);
    var nq = norm(q);
    if (nq) {
      var hit = matchNorm(list, allTokens(nq), hayFn, id);
      if (hit.length) return { items: hit, mode: 'norm' };
      var vs = variants(q);
      for (var i = 0; i < vs.length; i++) {
        var h2 = matchNorm(list, allTokens(vs[i]), hayFn, id);
        if (h2.length) return { items: h2, mode: 'loose' };
      }
    }
    return { items: matchRaw(list, q.toLowerCase(), hayFn), mode: 'raw' };
  }

  /* نفس الترتيب لكن للعناصر اللي بتتفحص واحدة واحدة (صفوف DOM مثلاً):
     استخدم test() في اللفة، ولو مجموع النتايج صفر نادي next() ولف تاني. */
  function matcher(query) {
    var q = (query == null) ? '' : String(query).trim();
    var stages = [];
    if (q) {
      var nq = norm(q);
      if (nq) {
        stages.push({ mode: 'norm', tk: allTokens(nq) });
        variants(q).forEach(function (v) { stages.push({ mode: 'loose', tk: allTokens(v) }); });
      }
      stages.push({ mode: 'raw', raw: q.toLowerCase() });
    }
    var at = 0;

    function api() {
      var st = stages[at] || null;
      return {
        q: q,
        empty: !q,
        mode: st ? st.mode : 'empty',
        test: function (hay) {
          if (!q) return true;
          if (!st) return false;
          var s = (hay == null) ? '' : String(hay);
          if (st.mode === 'raw') return s.toLowerCase().indexOf(st.raw) !== -1;
          var n = norm(s);
          for (var t = 0; t < st.tk.length; t++) {
            if (n.indexOf(st.tk[t]) === -1) return false;
          }
          return true;
        },
        next: function () {
          at += 1;
          return at < stages.length ? api() : null;
        }
      };
    }
    return api();
  }

  global.VHNorm = {
    norm: norm,
    tokens: tokens,
    variants: variants,
    filter: filter,
    matcher: matcher,
    FIX: FIX,
    TASHKEEL: TASHKEEL,
    NON_WORD: NON_WORD,
    isLetter: function (c) { return LETTER.test(c); }
  };
})(window);
