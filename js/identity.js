/* ============================================================
   VoltHub — هوية اللاعب (المرحلة ١)
   ------------------------------------------------------------
   الملف ده مسؤول عن حاجة واحدة: إن المستخدم يشوف «كارت لاعب»
   بيوصف حالته الحقيقية في المنصة، وبيتحدّث لوحده.

   مبادئ ثابتة (متكسرهاش وإنت بتعدّل):
   • مفيش نظام XP جديد. بنقرا نفس المفاتيح الموجودة:
       volthub.xp.v1                 → إجمالي الخبرة
       volthub.activity.v1           → الستريك (نفس حساب streakCount)
       volthub.roadmaps.progress.v1  → الخطوات المكتملة
       volthub.roadmaps.challenges.v1→ شارات التحديات ٧/٧
       volthub.roadmaps.exams.v1     → الاختبارات الناجحة
   • مفيش كتابة في أي مفتاح قديم. المفتاح الوحيد اللي بنكتبه
     volthub.identity.v1 (معرّف الجهاز للزائر + أي إعدادات للهوية).
   • مفيش لمس للهوية البصرية: نفس ألوان الموقع (--accent / --accent-2)
     ونفس الفونتات (Cairo / Anton / JetBrains Mono).
   • المستوى محسوب من الـXP بباندات محددة (LEVEL_BANDS) — قاعدة واحدة
     في مكان واحد، والسيرفر في المراحل الجاية هيبقى هو المرجع.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- مفاتيح ---------- */
  var K_IDENT = 'volthub.identity.v1';
  var K_XP = 'volthub.xp.v1';
  var K_ACT = 'volthub.activity.v1';
  var K_PROG = 'volthub.roadmaps.progress.v1';
  var K_CHAL = 'volthub.roadmaps.challenges.v1';
  var K_EXAMS = 'volthub.roadmaps.exams.v1';
  var K_VIEW = 'volthub.card.view.v1';   /* عرض الكارت: مصغّر ولا كامل (على الجهاز) */
  var K_OWNER = 'volthub.owner.v1';      /* مين صاحب البيانات اللي على الجهاز دلوقتي: 'guest' أو معرّف المستخدم */

  var STORE_V = 2, STORE_TAG = '__volthub';

  /* نفس حروف أكواد الشهادات (من غير اللي بيتلخبط: 0/O/1/I/L) */
  var ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

  /* تكلفة الفل: [XP لكل مستوى، عدد المستويات في الباند].
     نفس باندات السبيك: 100 → 300 → 700 → 1500 → 2500.
     يعني ٤١٠٠٠ XP ≈ مستوى ٥٠، زي ما الموقع كله ≈٤٥٠٠٠ XP. */
  var LEVEL_BANDS = [[100, 10], [300, 10], [700, 10], [1500, 20], [2500, 50]];

  var RANKS = [
    { min: 50, ar: 'أسطورة', en: 'LEGEND' },
    { min: 35, ar: 'خبير', en: 'EXPERT' },
    { min: 20, ar: 'محترف', en: 'PRO' },
    { min: 10, ar: 'ممارس', en: 'PRACTITIONER' },
    { min: 5, ar: 'متعلّم', en: 'LEARNER' },
    { min: 1, ar: 'مبتدئ', en: 'STARTER' }
  ];

  /* عتبات الشارات اللي بتتقري من بيانات موجودة (مش نظام جديد) */
  var STAGE_PASS = 4;     /* نفس عتبة امتحان المرحلة في الموقع */
  var FIELD_PASS = 11;    /* نفس عتبة امتحان المجال */

  var ART = {
    volt: 'assets/characters/volt-card.webp',
    vera: 'assets/characters/vera-card.webp'
  };

  var ICONS = {
    bolt: '<path d="M13 2 4.5 13.5H10l-1 8.5 8.5-11.5H12z"/>',
    flame: '<path d="M12 3c3.2 3.4 5 6 5 9a5 5 0 0 1-10 0c0-2 1-3.6 2.4-5.2.6 1.3 1.3 2 2.2 2.4C11.2 7.6 11.4 5.4 12 3z"/>',
    star: '<path d="m12 3.4 2.6 5.4 5.9.8-4.3 4.1 1.1 5.8L12 16.8l-5.3 2.7 1.1-5.8-4.3-4.1 5.9-.8z"/>',
    chart: '<path d="M4 20V9M10 20V4M16 20v-7M22 20H2"/>',
    compass: '<circle cx="12" cy="12" r="8.6"/><path d="m15.4 8.6-2 4.8-4.8 2 2-4.8z"/>',
    medal: '<circle cx="12" cy="15" r="5.2"/><path d="M8.4 10.4 6 3h4l2 5 2-5h4l-2.4 7.4"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 6.5A2.5 2.5 0 0 0 12.5 4H6.5A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15"/>',
    share: '<path d="M12 16V4"/><path d="m7.5 8.5 4.5-4.5 4.5 4.5"/><path d="M5 14v4.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V14"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    download: '<path d="M12 4v11"/><path d="m7.5 11 4.5 4.5 4.5-4.5"/><path d="M5 19h14"/>',
    arrow: '<path d="M14 6l-6 6 6 6"/>',
    user: '<circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6"/>',
    device: '<rect x="7" y="3" width="10" height="18" rx="2.4"/><path d="M11 18.4h2"/>'
  };

  /* ---------- أدوات صغيرة ---------- */
  function svg(name, cls) {
    return '<svg class="' + (cls || 'vhi-i') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function num(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function obj(v) { return (v && typeof v === 'object' && !Array.isArray(v)) ? v : {}; }

  /* ---------- جمع الأسماء المعدودة (قواعد العربية) ----------
     0        → جمع (مجالات)
     1        → مفرد (مجال)
     2        → مثنى (مجالان)
     3 إلى 10  → جمع (مجالات)
     11 وأكثر  → مفرد منصوب (مجالًا)
     كل اسم معدود في الكارت بيمرّ من هنا، مفيش نص بيلزق الرقم بالاسم لوحده. */
  var PLURAL = {
    field: { one: 'مجال',   two: 'مجالان',   few: 'مجالات',  many: 'مجالًا' },
    step:  { one: 'خطوة',   two: 'خطوتان',   few: 'خطوات',   many: 'خطوةً'  },
    badge: { one: 'شارة',   two: 'شارتان',   few: 'شارات',   many: 'شارةً'  },
    day:   { one: 'يوم',    two: 'يومان',    few: 'أيام',    many: 'يومًا'  },
    exam:  { one: 'اختبار', two: 'اختباران', few: 'اختبارات', many: 'اختبارًا' }
  };

  function pluralAr(n, kind) {
    var f = PLURAL[kind];
    if (!f) return '';
    var v = Math.abs(Math.round(Number(n) || 0));
    if (v === 1) return f.one;
    if (v === 2) return f.two;
    if (v === 0 || (v >= 3 && v <= 10)) return f.few;
    return f.many;
  }

  function countAr(n, kind) {
    return num(n) + ' ' + pluralAr(n, kind);
  }

  function read(key) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return null;
      var v = JSON.parse(raw);
      if (v && typeof v === 'object' && v[STORE_TAG] === STORE_V) return v.data;
      if (v && typeof v === 'object' && v[STORE_TAG] !== undefined) return v.data;
      return v;
    } catch (e) { return null; }
  }
  function write(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify({ __volthub: STORE_V, t: Date.now(), data: val }));
      return true;
    } catch (e) { return false; }
  }

  /* عرض الكارت: مصغّر افتراضيًا على الموبايل، وكامل على الشاشات الكبيرة.
     أول ما المستخدم يختار بنحفظ اختياره على الجهاز. */
  /* صاحب البيانات المكتوبة على الجهاز — نفس المفتاح اللي بيتزامن معاه supabase-auth */
  function dataOwner() {
    try { return String(window.localStorage.getItem(K_OWNER) || ''); } catch (e) { return ''; }
  }

  function currentView() {
    var v = read(K_VIEW);
    if (v === 'compact' || v === 'full') return v;
    try {
      if (window.matchMedia && window.matchMedia('(max-width: 719px)').matches) return 'compact';
    } catch (e) { }
    return 'full';
  }

  function hash32(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  /* ---------- تاريخ محلي (نفس شكل الموقع: YYYY-MM-DD) ---------- */
  function ymd(d) {
    var x = d || new Date();
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  }
  function shiftDay(key, delta) {
    var p = String(key).split('-');
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    d.setDate(d.getDate() + delta);
    return ymd(d);
  }

  /* ---------- المستوى ---------- */
  function levelFromXP(total) {
    var left = Math.max(0, Math.floor(Number(total) || 0));
    var level = 1;
    for (var i = 0; i < LEVEL_BANDS.length; i++) {
      var cost = LEVEL_BANDS[i][0], count = LEVEL_BANDS[i][1], block = cost * count;
      if (left >= block) { left -= block; level += count; continue; }
      var into = Math.floor(left / cost);
      level += into;
      left -= into * cost;
      return { level: level, into: left, need: cost, pct: Math.max(0, Math.min(100, Math.round(left / cost * 100))) };
    }
    var last = LEVEL_BANDS[LEVEL_BANDS.length - 1][0];
    return { level: level, into: left, need: last, pct: Math.max(0, Math.min(100, Math.round(left / last * 100))) };
  }
  /* طلوع مستوى: بنقارن المستوى اللي اتشافه قبل كده بالمستوى الحالي.
     الفرق بيظهر مرة واحدة بس — بعد كده بنكتب الجديد، فالرندر اللي بعده ساكت. */
  var K_LVLSEEN = 'volthub.identity.lvlseen.v1';
  function tookLevel(level) {
    var lv = Math.max(0, Math.floor(Number(level) || 0));
    var prev = Number(read(K_LVLSEEN)) || 0;
    var up = prev > 0 && lv > prev;
    if (prev !== lv) write(K_LVLSEEN, lv);
    return up;
  }
  function rankOf(level) {
    for (var i = 0; i < RANKS.length; i++) if (level >= RANKS[i].min) return RANKS[i];
    return RANKS[RANKS.length - 1];
  }

  /* ---------- الستريك: نفس منطق streakCount() في app.js ---------- */
  function streakFrom(activity) {
    var a = obj(activity);
    var n = 0, d = ymd(new Date());
    if (!a[d]) d = shiftDay(d, -1);
    while (Number(a[d]) > 0) { n++; d = shiftDay(d, -1); if (n > 4000) break; }
    return n;
  }

  /* ---------- التقدم ---------- */
  function progressStats(progress) {
    var p = obj(progress), steps = 0, fields = 0, doneFields = 0;
    Object.keys(p).forEach(function (fid) {
      var marks = obj(p[fid]);
      var n = Object.keys(marks).filter(function (k) { return marks[k]; }).length;
      if (n > 0) { fields++; steps += n; }
    });
    return { steps: steps, fields: fields, doneFields: doneFields };
  }

  function fieldName(id) {
    try {
      var D = window.VOLTHUB_DATA || {};
      var list = Array.isArray(D.fields) ? D.fields : [];
      for (var i = 0; i < list.length; i++) if (list[i] && list[i].id === id) return list[i].name || id;
    } catch (e) { }
    return id;
  }

  /* ---------- الشارات: كلها مشتقة من بيانات موجودة ---------- */
  function badgesFrom(challenges, exams, streak, steps) {
    var out = [];
    var road = topFieldId();
    var roadHref = road ? '#/f/' + road + '/roadmap' : '#/';

    var chal = obj(challenges);
    Object.keys(chal).forEach(function (fid) {
      var days = obj(chal[fid]).days;
      if (Array.isArray(days) && days.length >= 7 && days.filter(Boolean).length >= 7) {
        out.push({
          id: 'chal:' + fid, icon: 'flame', ar: 'تحدي 7/7', sub: fieldName(fid),
          desc: 'خلّصت تحدي السبعة أيام كامل في مجال «' + fieldName(fid) + '».',
          how: 'افتح صفحة التحديات، اختار المجال، وكمّل يوم كل يوم لحد ما توصل 7/7.',
          prog: '7 / 7 أيام', href: '#/challenges', goLabel: 'افتح التحديات'
        });
      }
    });

    var ex = obj(exams), stagePass = 0, fieldPass = 0;
    Object.keys(ex).forEach(function (fid) {
      var row = obj(ex[fid]);
      var st = obj(row.stages);
      Object.keys(st).forEach(function (k) { if (Number(obj(st[k]).best) >= STAGE_PASS) stagePass++; });
      if (row.field && Number(obj(row.field).best) >= FIELD_PASS) {
        fieldPass++;
        out.push({
          id: 'fieldexam:' + fid, icon: 'medal', ar: 'اختبار مجال', sub: fieldName(fid),
          desc: 'نجحت في اختبار مجال «' + fieldName(fid) + '» بنتيجة ' + Number(obj(row.field).best) + ' من 15.',
          how: 'من صفحة المجال → خارطة الطريق، خلّص المراحل وبعدها قدّم امتحان المجال.',
          prog: Number(obj(row.field).best) + ' / 15', href: '#/f/' + fid + '/roadmap', goLabel: 'افتح المجال'
        });
      }
    });
    if (stagePass > 0) {
      out.push({
        id: 'exams', icon: 'medal', ar: 'اختبارات ناجحة', sub: pluralAr(stagePass, 'exam'),
        desc: 'نجحت في ' + num(stagePass) + ' امتحان مرحلة. كل امتحان بيتفتح بعد ما تخلّص خطوات المرحلة.',
        how: 'افتح خارطة الطريق في أي مجال، خلّص خطوات المرحلة، وبعدها امتحانها بيظهر.',
        prog: pluralAr(stagePass, 'exam') + ' ناجح', href: roadHref, goLabel: 'افتح خارطة الطريق'
      });
    }
    if (streak >= 30) {
      out.push({
        id: 'streak30', icon: 'flame', ar: 'ستريك ' + countAr(30, 'day'), sub: 'مكتمل ✓',
        desc: 'فضلت تشتغل ' + countAr(30, 'day') + ' ورا بعض من غير ما تقطع.',
        how: 'خلّص خطوة واحدة على الأقل كل يوم. الستريك بيتحسب من نشاطك الحقيقي.',
        prog: countAr(streak, 'day') + ' متتالي', href: '#/plan', goLabel: 'افتح خطتي'
      });
    } else if (streak >= 7) {
      out.push({
        id: 'streak7', icon: 'flame', ar: 'ستريك ' + countAr(7, 'day'), sub: 'مكتمل ✓',
        desc: countAr(7, 'day') + ' ورا بعض فيهم شغل. كمّل لحد 30 وتاخد شارة الستريك الكبيرة.',
        how: 'خلّص خطوة واحدة على الأقل كل يوم.',
        prog: countAr(streak, 'day') + ' متتالي', href: '#/plan', goLabel: 'افتح خطتي'
      });
    }
    if (steps >= 500) {
      out.push({
        id: 'steps500', icon: 'star', ar: countAr(500, 'step'), sub: 'مكتمل ✓',
        desc: 'خلّصت ' + countAr(500, 'step') + ' في المسارات.',
        how: 'أي خطوة بتعلّمها خلصت بتتحسب هنا.',
        prog: countAr(steps, 'step'), href: roadHref, goLabel: 'افتح خارطة الطريق'
      });
    } else if (steps >= 100) {
      out.push({
        id: 'steps100', icon: 'star', ar: countAr(100, 'step'), sub: 'مكتمل ✓',
        desc: 'خلّصت ' + countAr(100, 'step') + ' في المسارات. اللي بعدها 500.',
        how: 'أي خطوة بتعلّمها خلصت بتتحسب هنا.',
        prog: countAr(steps, 'step'), href: roadHref, goLabel: 'افتح خارطة الطريق'
      });
    }

    return out;
  }

  /* أكتر مجال شغّال فيه — بيفتح منه خارطة الطريق */
  function topFieldId() {
    var p = obj(read(K_PROG));
    var best = '', n = 0;
    Object.keys(p).forEach(function (fid) {
      var m = obj(p[fid]);
      var c = Object.keys(m).filter(function (k) { return m[k]; }).length;
      if (c > n) { n = c; best = fid; }
    });
    if (best) return best;
    try {
      var D = window.VOLTHUB_DATA || {};
      if (D.fields && D.fields[0]) return D.fields[0].id;
    } catch (e) { }
    return '';
  }

  /* ---------- الهوية ---------- */
  function identityStore() {
    var v = obj(read(K_IDENT));
    if (!v.deviceId) {
      var buf = '';
      try {
        var arr = new Uint8Array(8);
        (window.crypto || window.msCrypto).getRandomValues(arr);
        for (var i = 0; i < arr.length; i++) buf += ALPHA[arr[i] % ALPHA.length];
      } catch (e) { buf = String(Date.now()).slice(-6); }
      v.deviceId = 'dev-' + buf;
      write(K_IDENT, v);
    }
    return v;
  }

  /* ---------- التخصيص: الإطار والمؤثر اللي المستخدم لابسهم ----------
     شكل البيانات جاهز من دلوقتي (جوه نفس مفتاح الهوية، من غير مفتاح جديد):
       { card: { frame: 'chassis', effect: 'glow' } }
     الإطار الفاضي = الشكل الحالي بالظبط، فمفيش أي تغيير للمستخدمين الحاليين. */
  function equipped() {
    var v = obj(read(K_IDENT));
    var c = obj(v.card);
    return {
      frame: FRAMES[c.frame] ? c.frame : '',
      effect: typeof c.effect === 'string' ? c.effect : ''
    };
  }
  function equip(patch) {
    var v = obj(read(K_IDENT));
    var c = obj(v.card);
    if (patch && typeof patch.frame === 'string') c.frame = FRAMES[patch.frame] ? patch.frame : '';
    if (patch && typeof patch.effect === 'string') c.effect = patch.effect;
    v.card = c;
    write(K_IDENT, v);
    refresh();
    return equipped();
  }

  function tagFrom(text) {
    var m = String(text || '').toUpperCase().replace(/[^A-Z]/g, '');
    if (m.length >= 3) return m.slice(0, 3);
    return '';
  }

  /* المعرّف بيتصدر مرة واحدة وبعدها بيتثبّت في volthub.identity.v1 — وهو مفتاح
     محلي مش بيتزامن. السبب: لو اتحسب من صاحب البيانات كل مرة، الدخول والخروج
     بيغيّروا معرّف اللاعب من غير ما حد يطلب. بعد التثبيت، الدخول والخروج
     والتزامن مش بيلمسوه. */
  var M_ID = /^VH-[A-Z0-9]{3,4}-[A-Z0-9]{4}$/;

  /* المعرّف بيتحدد من الحساب لو فيه حساب. الحساب هو المصدر: نفس الحساب
     بيطلع نفس المعرّف على أي جهاز. الجهاز بيدّي معرّف محلي للزائر بس،
     والمحلي بيتشال مع الخروج فما يفضلش معروض على جهاز زائر. */
  function accountMemberId() {
    try {
      var A = window.VHAuth;
      if (A && typeof A.memberId === 'function') {
        var id = String(A.memberId() || '').toUpperCase();
        if (M_ID.test(id)) return id;
      }
    } catch (e) {}
    return '';
  }

  function memberIdOf(ownerId, hintText) {
    var store = identityStore();
    var acct = accountMemberId();
    if (acct) return acct;
    var pinned = String(store.memberId || '');
    if (M_ID.test(pinned)) return pinned;
    var tag = tagFrom(store.tag) || tagFrom(hintText) || 'USR';
    var h = hash32('volthub:member:' + ownerId);
    var out = '';
    for (var i = 0; i < 4; i++) {
      out += ALPHA[h % ALPHA.length];
      h = (Math.imul(h, 31) + 7) >>> 0;
    }
    var mid = 'VH-' + tag + '-' + out;
    store.memberId = mid;
    try { write(K_IDENT, store); } catch (e) {}
    return mid;
  }

  function handleOf(email, name) {
    var base = String(email || '').split('@')[0] || '';
    base = base.toLowerCase().replace(/[^a-z0-9._-]/g, '');
    if (!base) base = String(name || '').toLowerCase().replace(/[^a-z0-9._-]/g, '');
    return base ? '@' + base.slice(0, 18) : '';
  }

  /* ---------- الحالة الكاملة ---------- */
  function stats() {
    var A = window.VHAuth;
    var st = {};
    try { st = (A && A.state) ? A.state() : {}; } catch (e) { st = {}; }
    var user = st.user || null;
    var signedIn = !!(user && user.id);

    var store = identityStore();
    var ownerId = signedIn ? user.id : store.deviceId;
    var name = (user && user.name) || '';
    var email = (user && user.email) || '';
    var avatar = (user && user.avatar) || {};
    var avatarUrl = avatar.url || '';

    /* الكارت بيتكلم عن مصدر واحد بس. لو البيانات اللي على الجهاز مش بتاعة
       صاحب الكارت (لحظة الدخول/الخروج) مفيش أرقام بتتعرض خالص. */
    var expect = signedIn ? user.id : 'guest';
    var tag = dataOwner();
    var syncing = !!tag && tag !== expect;

    var xp = 0, lv = levelFromXP(0), rank = rankOf(lv.level), streak = 0,
        prog = { steps: 0, fields: 0, doneFields: 0 }, badges = [];
    if (!syncing) {
      var xpData = obj(read(K_XP));
      xp = Math.max(0, Number(xpData.total) || 0);
      lv = levelFromXP(xp);
      rank = rankOf(lv.level);
      streak = streakFrom(read(K_ACT));
      prog = progressStats(read(K_PROG));
      badges = badgesFrom(read(K_CHAL), read(K_EXAMS), streak, prog.steps);
    }

    var hint = name || email;
    var mid = memberIdOf(ownerId, hint);

    return {
      signedIn: signedIn,
      syncing: syncing,
      source: syncing ? 'syncing' : (signedIn ? 'account' : 'device'),
      sourceLabel: syncing ? 'بيتزامن…' : (signedIn ? 'حسابك' : 'تقدم الجهاز'),
      name: name || 'زائر',
      displayName: name || (signedIn ? 'من غير اسم' : 'زائر'),
      email: email,
      handle: handleOf(email, name),
      avatarUrl: avatarUrl,
      avatarMode: avatar.mode || 'letter',
      initial: avatar.initial || (name ? String(name).trim().charAt(0) : '؟'),
      art: ART.volt,
      memberId: mid,
      level: lv.level,
      xp: xp,
      xpInto: lv.into,
      xpNeed: lv.need,
      xpPct: lv.pct,
      rankAr: rank.ar,
      rankEn: rank.en,
      streak: streak,
      steps: prog.steps,
      fields: prog.fields,
      badges: badges,
      badgesCount: badges.length,
      ownerId: ownerId
    };
  }

  /* ---------- عرض: كارت مصغّر (جوه صفحة الحساب) ---------- */
  function avatarHTML(s, cls) {
    if (s.avatarUrl) {
      return '<img class="' + cls + '" src="' + esc(s.avatarUrl) + '" alt="" loading="lazy" decoding="async">';
    }
    if (!s.signedIn) {
      /* الزائر مالوش حرف، فبنحط البرق */
      return '<span class="' + cls + ' vhi-av-bolt" aria-hidden="true">' + svg('bolt') + '</span>';
    }
    return '<span class="' + cls + ' vhi-av-letter" aria-hidden="true">' + esc(s.initial || '؟') + '</span>';
  }

  function statTile(icon, val, kind, href, title) {
    return '<a class="vhi-ms" href="' + esc(href) + '" title="' + esc(title) + '">' +
      svg(icon) + '<b dir="ltr">' + num(val) + '</b><span>' + esc(pluralAr(val, kind)) + '</span></a>';
  }

  function miniStatsHTML(s) {
    var road = topFieldId();
    var roadHref = road ? '#/f/' + road + '/roadmap' : '#/';
    return '' +
      statTile('flame', s.streak, 'day', '#/plan', 'افتح خطتي — الستريك والأيام') +
      statTile('chart', s.steps, 'step', roadHref, 'افتح خارطة الطريق — الخطوات اللي خلصتها') +
      statTile('compass', s.fields, 'field', '#/', 'افتح المجالات') +
      statTile('medal', s.badgesCount, 'badge', '#/challenges', 'افتح التحديات والشارات');
  }

  function compactHTML(s) {
    return '' +
      '<section class="vhi-compact" id="vhIdCompact" aria-label="كارت اللاعب">' +
        '<div class="vhi-c-top">' +
          '<div class="vhi-c-av">' + avatarHTML(s, 'vhi-c-avimg') + '</div>' +
          '<div class="vhi-c-who">' +
            '<b class="vhi-c-name">' + esc(s.displayName) + '</b>' +
            '<span class="vhi-c-sub">' + (s.handle ? esc(s.handle) + ' · ' : '') +
              '<span dir="ltr" class="vhi-mid">' + esc(s.memberId) + '</span></span>' +
          sourceChipHTML(s) + '</div>' +
          '<div class="vhi-c-lv">' +
            '<span class="vhi-c-lvlab">LEVEL</span>' +
            '<b dir="ltr">' + s.level + '</b>' +
            '<span class="vhi-c-rank">' + esc(s.rankAr) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="vhi-xp">' +
          '<div class="vhi-xp-top"><span>الخبرة</span><span dir="ltr">' + num(s.xp) + ' XP · ' + num(s.xpInto) + ' / ' + num(s.xpNeed) + '</span></div>' +
          xpTrackHTML(s.xpPct) +
        '</div>' +
        '<div class="vhi-c-stats">' + miniStatsHTML(s) + '</div>' +
        '<div class="vhi-c-foot">' +
          '<a class="vhi-btn" href="#/card">الكارت الكامل ←</a>' +
          (s.signedIn ? '' : '<a class="vhi-btn ghost" href="#/account">سجّل حسابك عشان يتحفظ ←</a>') +
        '</div>' +
      '</section>';
  }

  /* ---------- عرض: الكارت الكامل (#/card) ---------- */
  function badgeChipsHTML(s) {
    if (!s.badges.length) {
      return '<div class="vhi-empty">لسه مفيش شارات. كمّل تحدي مجال 7/7، أو انجح في امتحان مرحلة.</div>';
    }
    var top = s.badges.slice(0, 4);
    var html = top.map(function (b) {
      return '<button type="button" class="vhi-chip" data-badge="' + esc(b.id) + '" aria-label="' + esc(b.ar + ' — تفاصيل') + '">' +
        '<span class="vhi-chip-ic">' + svg(b.icon) + '</span>' +
        '<span class="vhi-chip-tx"><b>' + esc(b.ar) + '</b>' + (b.sub ? '<i>' + esc(b.sub) + '</i>' : '') + '</span>' +
        '</button>';
    }).join('');
    if (s.badges.length > top.length) {
      html += '<button type="button" class="vhi-chip vhi-chip--more" data-badges-all aria-label="كل الشارات">+' +
        num(s.badges.length - top.length) + '</button>';
    }
    return html;
  }

  /* ============================================================
     الإطارات (المرحلة ٣) — طبقة زخرفة حوالين نفس المحتوى.
     الإطار بيغيّر «الشاسيه» بس، والمحتوى جواه بيتحرّك (layout).
     مفيش أي إطار بيلمس البيانات أو المقاسات الأساسية.
     ============================================================ */
  /* إطار واحد بس: الشاسيه المعدني. عمرو اختاره من التلاتة،
     ونيون والملف التقني اتشالوا خلاص (٢٧ ديسمبر). */
  var FRAMES = {
    chassis: { ar: 'شاسيه معدني', en: 'CHASSIS', unlock: 'المستوى 5 — رتبة متعلّم' }
  };

  function starsHTML(n) {
    var out = '';
    for (var i = 1; i <= 5; i++) out += '<i class="' + (i <= n ? 'on' : '') + '">★</i>';
    return '<span class="vhi-stars" aria-hidden="true">' + out + '</span>';
  }
  function starsFor(level) { return Math.max(1, Math.min(5, 1 + Math.floor(level / 10))); }

  /* الشاسيه المعدني: بلاطة معدن حوالين الكارت.
     الدالة دي بتولّد الطبقة الزخرفية بس، ومحتاجة من الكارت حاجتين:
     level و memberId. أي كارت (لاعب / كارنيه / كوليكتبل) بيستخدمها زي ما هي،
     وبياخد slot رقمه من ١ لـ ٩ عشان سطر السيريال تحت. */
  function pad2(n) { n = Math.abs(Math.floor(Number(n) || 0)) % 100; return (n < 10 ? '0' : '') + n; }

  function frameChromeHTML(kind, s, slot) {
    if (kind !== 'chassis' || !FRAMES[kind]) return '';
    var lv = Math.max(0, Math.floor(Number(s && s.level) || 0));
    var mid = String((s && s.memberId) || 'VH-USR-0000').toUpperCase();
    var parts = mid.split('-');
    var tag = parts[1] || 'USR';
    var tail = parts.slice(2).join('-') || '0000';
    var serial = 'VH-CHS-' + pad2(slot || 1) + ' / ' + pad2(lv) + ' ' + tag + '-' + tail;
    return '<div class="vhi-frame vhi-fr-chassis" aria-hidden="true">' +
      '<i class="vpl-screw tl"></i><i class="vpl-screw tr"></i>' +
      '<i class="vpl-screw bl"></i><i class="vpl-screw br"></i>' +
      '<span class="vpl-readout"><i class="vpl-dot"></i><b dir="ltr">SYS\u00b7OK</b></span>' +
      '<span class="vpl-lights"><i></i><i></i><i></i><i></i><i></i><i></i></span>' +
      '<span class="vpl-rail"></span>' +
      '<span class="vpl-serial" dir="ltr">' + serial + '</span>' +
      '<span class="vpl-rev" dir="ltr">REV 01</span>' +
      '</div>';
  }

  /* ----- المحتوى: ثلاث حالات ترتيب (layouts) على نفس الإطار ----- */
  /* ترتيب القراءة: المستوى والرتبة ← الشريط ← الأرقام تحته ← إجمالي الخبرة في سطر لوحده */
  /* شريط الـXP: عدّاد مقسّم في الـCSS. لما النسبة صفر بنعلّم الشريط is-empty
     عشان الخانة الأولى تتنفّس بدل ما الشريط يبان مكسور. */
  function xpTrackHTML(pct) {
    pct = Math.max(0, Math.min(100, Number(pct) || 0));
    return '<div class="vhi-xp-track' + (pct > 0 ? '' : ' is-empty') + '" data-xp="' + pct + '">' +
      '<i style="width:' + pct + '%"></i></div>';
  }
  function xpBarHTML(s) {
    return xpTrackHTML(s.xpPct) +
      '<div class="vhi-xp-nums">' +
        '<span class="vhi-xp-frac" dir="ltr"><b>' + num(s.xpInto) + '</b> / ' + num(s.xpNeed) + '</span>' +
        '<span class="vhi-xp-to">للمستوى <b dir="ltr">' + (s.level + 1) + '</b></span>' +
      '</div>';
  }
  function xpTotalHTML(s) {
    return '<div class="vhi-xp-total"><span>إجمالي الخبرة</span>' +
      '<b dir="ltr">' + num(s.xp) + ' XP</b></div>';
  }
  function xpBlockHTML(s) {
    return '<div class="vhi-xp">' + xpBarHTML(s) + xpTotalHTML(s) + '</div>';
  }
  function idBlockHTML(s) {
    return '<div class="vhi-card-id">' +
      '<div class="vhi-id-top">' +
        '<span class="vhi-eyebrow" dir="ltr">PLAYER · ' + esc(s.rankEn) + '</span>' +
        '<h2 class="vhi-name">' + esc(s.displayName) + '</h2>' +
        (s.handle ? '<span class="vhi-handle" dir="ltr">' + esc(s.handle) + '</span>' : '') +
      '</div>' +
      '<div class="vhi-id-unit">' +
        '<div class="vhi-lv">' +
          '<div class="vhi-lv-box">' +
            '<span class="vhi-lv-lab">LEVEL</span>' +
            '<span class="vhi-lv-num"><b dir="ltr">' + s.level + '</b>' +
              '<i class="vhi-rank">' + esc(s.rankAr) + '</i></span>' +
          '</div>' +
          '<div class="vhi-lv-bar">' + xpTrackHTML(s.xpPct) + '</div>' +
          '<div class="vhi-lv-nums">' +
            '<span class="vhi-xp-frac" dir="ltr"><b>' + num(s.xpInto) + '</b> / ' + num(s.xpNeed) + '</span>' +
            '<span class="vhi-xp-to">للمستوى <b dir="ltr">' + (s.level + 1) + '</b></span>' +
          '</div>' +
        '</div>' +
        xpTotalHTML(s) +
      '</div>' +
    '</div>';
  }
  /* QR حقيقي من نفس مولّد الأدوات اللي في js/tools.js — بيتحسب من المعرّف نفسه،
     فالشارة والكارت عمرهم ما يختلفوا. لو المولّد مش محمّل بيرجع فاضي. */
  function qrSVG(text) {
    var gen = window.VHQR;
    if (!gen || !gen.QrCode || !text) return '';
    var code;
    try { code = gen.QrCode.encodeText(String(text), gen.QrCode.Ecc.MEDIUM); } catch (e) { return ''; }
    var n = code.size, quiet = 2, d = '', x, y;
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
      if (code.getModule(x, y)) d += 'M' + (x + quiet) + ',' + (y + quiet) + 'h1v1h-1z';
    }
    var vb = n + quiet * 2;
    return '<svg class="vhi-qr" viewBox="0 0 ' + vb + ' ' + vb + '" shape-rendering="crispEdges" ' +
      'role="img" aria-label="QR ' + esc(text) + '"><path fill="currentColor" d="' + d + '"/></svg>';
  }

  /* ============================================================
     نافذة الصورة في الكارت: تلات مصادر
       ١) الشخصية (Volt / Vera) — الأصل
       ٢) صورة الحساب (جوجل/جيتهب) — من بيانات الدخول
       ٣) صورة يرفعها هو — بتفضل على الجهاز، مفيش تخزين جديد
     القص: object-fit:cover مربوط من فوق (الوش مش بيتقص)، وبيتحرّك بسهمين.
     لو مفيش صورة أو فشلت أو صغرت عن الحد: حرف الاسم، وبعده شعار فولتهب.
     ============================================================ */
  var K_ART = 'volthub.card.art.v1';
  var K_PHOTO = 'volthub.card.photo.v1';
  var PHOTO_IN_MAX = 12 * 1024 * 1024;  /* أكبر ملف بيقبله */
  var PHOTO_MIN_PX = 320;               /* أصغر عرض يصلح يملأ النافذة */
  var PHOTO_OUT_PX = 900;               /* أقصى عرض بنحفظه */

  function clampNum(v, lo, hi, def) {
    var n = Number(v);
    if (!isFinite(n)) return def;
    return Math.max(lo, Math.min(hi, Math.round(n)));
  }
  function artState() {
    var a = obj(read(K_ART));
    return {
      source: (a.source === 'account' || a.source === 'photo') ? a.source : 'character',
      who: a.who === 'vera' ? 'vera' : 'volt',
      x: clampNum(a.x, 0, 100, 50),
      y: clampNum(a.y, 0, 100, 0),
      graded: !!a.graded
    };
  }
  function saveArt(patch) {
    var a = artState();
    Object.keys(patch || {}).forEach(function (k) { a[k] = patch[k]; });
    write(K_ART, a);
    return a;
  }
  function photoData() {
    var v = read(K_PHOTO);
    return (typeof v === 'string' && v.indexOf('data:image/') === 0) ? v : '';
  }
  function artSourceAvailable(s) {
    var a = artState();
    if (a.source === 'photo') return !!photoData();
    if (a.source === 'account') return !!s.avatarUrl;
    return true;
  }
  /* الصورة بتتقري بـEXIF قبل الرسم (createImageBitmap)، فصور الموبايل
     ما بتنزلش على جنبها. لو المتصفح مش داعم، <img> بيطبّق الاتجاه بنفسه. */
  function processPhotoFile(file) {
    return new Promise(function (resolve, reject) {
      if (!file) return reject(new Error('no_file'));
      if (!/^image\/(jpeg|jpg|png|webp|avif)$/i.test(String(file.type || ''))) return reject(new Error('type'));
      if (file.size > PHOTO_IN_MAX) return reject(new Error('big'));
      var url = URL.createObjectURL(file);
      var im = new Image();
      /* المتصفح بيطبّق اتجاه EXIF على <img> بنفسه، فالرسم على الكانفس بياخد
         الصورة معدولة. صور الموبايل ما بتنزلش على جنبها. */
      im.onload = function () {
        try {
          var w = im.naturalWidth, h = im.naturalHeight;
          if (!w || !h) throw new Error('decode');
          if (w < PHOTO_MIN_PX) throw new Error('small');
          var scale = Math.min(1, PHOTO_OUT_PX / w);
          var c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(w * scale));
          c.height = Math.max(1, Math.round(h * scale));
          var ctx = c.getContext('2d');
          if (!ctx) throw new Error('encode');
          ctx.drawImage(im, 0, 0, c.width, c.height);
          var out = c.toDataURL('image/jpeg', 0.86);
          URL.revokeObjectURL(url);
          resolve(out);
        } catch (e) {
          URL.revokeObjectURL(url);
          reject(e instanceof Error ? e : new Error('encode'));
        }
      };
      im.onerror = function () { URL.revokeObjectURL(url); reject(new Error('decode')); };
      im.src = url;
    });
  }

  function artHTML(s) {
    var a = artState();
    var src = '';
    if (a.source === 'photo') src = photoData();
    else if (a.source === 'account') src = s.avatarUrl || '';
    if (src) {
      var letter = s.initial || (s.displayName ? String(s.displayName).trim().charAt(0) : '');
      return '<div class="vhi-card-art vhi-art-photo' + (a.graded ? ' is-graded' : '') + '" aria-hidden="true">' +
        '<img src="' + esc(src) + '" alt="" data-art-photo style="object-position:' + a.x + '% ' + a.y + '%">' +
        '<span class="vhi-art-fb">' +
          (letter && letter !== '؟'
            ? '<b class="vhi-art-letter">' + esc(letter) + '</b>'
            : '<i class="vhi-art-bolt">' + svg('bolt') + '</i>') +
        '</span></div>';
    }
    return '<div class="vhi-card-art" aria-hidden="true">' +
      '<img src="' + esc(ART[a.who] || ART.volt) + '" alt=""></div>';
  }
  function statRowsHTML(s) {
    var rows = [
      ['الستريك', num(s.streak), Math.min(100, s.streak / 30 * 100)],
      ['الخطوات', num(s.steps), Math.min(100, s.steps / 60 * 100)],
      ['المجالات', num(s.fields), Math.min(100, s.fields / 24 * 100)],
      ['الشارات', num(s.badgesCount), Math.min(100, s.badgesCount / 6 * 100)]
    ];
    return rows.map(function (r) {
      return '<div class="vhi-ss-row"><span class="vhi-ss-lab">' + r[0] + '</span>' +
        '<b class="vhi-ss-val" dir="ltr">' + r[1] + '</b>' +
        '<i class="vhi-ss-track"><b style="width:' + r[2].toFixed(1) + '%"></b></i></div>';
    }).join('');
  }

  function sourceChipHTML(s) {
    return '<span class="vhi-src vhi-src--' + s.source + '">' +
      (s.source === 'account' ? svg('user') : svg('device')) + esc(s.sourceLabel) + '</span>';
  }

  function topBarHTML(s, layout) {
    var mid = (layout === 'art')
      ? sourceChipHTML(s)
      : '<b class="vhi-topname">' + esc(s.displayName) + '</b>' + sourceChipHTML(s);
    return '<header class="vhi-card-top">' +
      '<span class="vhi-brand">' + svg('bolt', 'vhi-bolt') + '<b>VOLTHUB</b></span>' + mid + '</header>';
  }

  function bodyHTML(s, layout) {
    if (layout === 'stats') {
      return '<div class="vhi-card-body vhi-ly-stats">' + artHTML(s) +
        '<div class="vhi-statside">' +
          '<div class="vhi-ss-head"><span>LEVEL <b dir="ltr">' + s.level + '</b></span>' +
            '<span class="vhi-ss-rank">' + esc(s.rankAr) + '</span></div>' +
          '<div class="vhi-ss-rows">' + statRowsHTML(s) + '</div>' +
          xpBlockHTML(s) +
        '</div>' +
      '</div>';
    }
    if (layout === 'role') {
      var role = topFieldLabel(s);
      return '<div class="vhi-card-body vhi-ly-role">' + artHTML(s) +
        '<div class="vhi-rolebar">' +
          '<span class="vhi-role-lab">ROLE</span>' +
          '<b class="vhi-role-name">' + esc(role) + '</b>' +
          starsHTML(starsFor(s.level)) +
        '</div>' +
        '<div class="vhi-rolefoot">' +
          '<span class="vhi-eyebrow">' + esc(s.rankAr) + ' · ' + esc(s.rankEn) + '</span>' +
          xpBlockHTML(s) +
        '</div>' +
      '</div>';
    }
    return '<div class="vhi-card-body">' + artHTML(s) + idBlockHTML(s) + '</div>';
  }

  function topFieldLabel(s) {
    var id = topFieldId();
    var map = {
      programming: 'PROGRAMMING', cyber: 'CYBER SECURITY', ai: 'AI', networks: 'NETWORKS',
      vibe: 'VIBE CODING', ml: 'MACHINE LEARNING', ctf: 'CTF', backend: 'BACKEND',
      apidesign: 'API DESIGN', sysdesign: 'SYSTEM DESIGN', devops: 'DEVOPS', seo: 'SEO',
      doctor: 'MEDICAL', student: 'STUDY', sport: 'SPORT', skills: 'SKILLS', fitpro: 'FITNESS',
      langs: 'LANGUAGES', uiux: 'UI / UX', data: 'DATA', freelance: 'FREELANCE',
      softskills: 'SOFT SKILLS', automation: 'AUTOMATION', teacher: 'TEACHING'
    };
    if (!id) return 'PLAYER';
    return map[id] || String(id).toUpperCase();
  }

  function fullHTML(s, opts) {
    opts = opts || {};
    var frame = FRAMES[opts.frame] ? opts.frame : (opts.frame === '' ? '' : equipped().frame);
    var layout = (opts.layout === 'stats' || opts.layout === 'role') ? opts.layout : 'art';
    var lvlUp = tookLevel(s.level);
    return '' +
      '<div class="vhi-card" id="vhIdCard" data-view="full" data-layout="' + layout + '"' +
        (lvlUp ? ' data-lvlup="1"' : '') +
        (frame ? ' data-frame="' + frame + '"' : '') +
        ' data-rank="' + esc(s.rankEn.toLowerCase()) + '">' +
        '<div class="vhi-card-bg" aria-hidden="true"></div>' +
        /* طبقة التخصيص (إطارات/زخارف من الكوليكتبل) — المرحلة ٣ بتستخدمها من غير ما نغيّر الشكل */
        '<div class="vhi-card-deco" aria-hidden="true"></div>' +
        frameChromeHTML(frame, s, 1) +
        topBarHTML(s, layout) +
        bodyHTML(s, layout) +
        (layout === 'stats' ? '' : '<div class="vhi-card-stats">' + miniStatsHTML(s) + '</div>') +
        '<div class="vhi-card-badges">' + badgeChipsHTML(s) + '</div>' +
        '<footer class="vhi-card-foot">' +
          '<button type="button" class="vhi-midbtn" data-vhi-copy>' + svg('copy') +
            '<span dir="ltr" class="vhi-mid">' + esc(s.memberId) + '</span></button>' +
          '<button type="button" class="vhi-share" data-vhi-share>' + svg('share') + '<span>شارك</span></button>' +
          '<span class="vhi-set">VOLTHUB · PLAYER CARD</span>' +
        '</footer>' +
      '</div>';
  }

  /* الكارت المصغّر في صفحة الكارت — نفس الإطار، محتوى أقصر */
  function compactCardHTML(s) {
    return '' +
      '<div class="vhi-card vhi-card--compact" id="vhIdCard" data-view="compact" data-rank="' + esc(s.rankEn.toLowerCase()) + '">' +
        '<div class="vhi-card-bg" aria-hidden="true"></div>' +
        '<div class="vhi-card-deco" aria-hidden="true"></div>' +
        '<div class="vhi-cc">' +
          '<div class="vhi-c-top">' +
            '<div class="vhi-c-av">' + avatarHTML(s, 'vhi-c-avimg') + '</div>' +
            '<div class="vhi-c-who">' +
              '<b class="vhi-c-name">' + esc(s.displayName) + '</b>' +
              '<span class="vhi-c-sub">' + esc(s.rankAr) +
                (s.handle ? ' · <span dir="ltr">' + esc(s.handle) + '</span>' : '') + '</span>' +
              sourceChipHTML(s) +
            '</div>' +
            '<div class="vhi-c-lv"><span class="vhi-c-lvlab">LEVEL</span><b dir="ltr">' + s.level + '</b></div>' +
          '</div>' +
          '<div class="vhi-xp">' +
            '<div class="vhi-xp-top"><span>الخبرة</span><span dir="ltr"><b>' + num(s.xp) + '</b> XP · ' +
              num(s.xpInto) + ' / ' + num(s.xpNeed) + '</span></div>' +
            xpTrackHTML(s.xpPct) +
          '</div>' +
          '<div class="vhi-c-stats">' + miniStatsHTML(s) + '</div>' +
          '<footer class="vhi-card-foot">' +
            '<button type="button" class="vhi-midbtn" data-vhi-copy>' + svg('copy') +
              '<span dir="ltr" class="vhi-mid">' + esc(s.memberId) + '</span></button>' +
            '<button type="button" class="vhi-share" data-vhi-share>' + svg('share') + '<span>شارك</span></button>' +
          '</footer>' +
        '</div>' +
      '</div>';
  }

  /* ---------- شريط صورة الكارت (تحت الكارت في صفحة الكارت) ---------- */
  function artBarHTML(s) {
    var a = artState();
    var hasPhoto = !!photoData();
    var hasAcc = !!s.avatarUrl;
    var b = function (attr, val, label, on, extra) {
      return '<button type="button" class="vhi-ab-b' + (on ? ' is-on' : '') + '" ' + attr + '="' + val + '"' +
        (extra || '') + '>' + label + '</button>';
    };
    return '<div class="vhi-artbar" id="vhArtBar">' +
      '<div class="vhi-ab-row">' +
        '<span class="vhi-ab-lab">صورة الكارت</span>' +
        b('data-art-src', 'character', 'الشخصية', a.source === 'character') +
        b('data-art-src', 'account', 'صورة حسابك', a.source === 'account', hasAcc ? '' : ' disabled') +
        b('data-art-src', 'photo', hasPhoto ? 'صورة من جهازك' : 'ارفع صورة', a.source === 'photo') +
      '</div>' +
      (a.source === 'character'
        ? '<div class="vhi-ab-row">' +
            '<span class="vhi-ab-lab">مين</span>' +
            b('data-art-who', 'volt', 'Volt', a.who === 'volt') +
            b('data-art-who', 'vera', 'Vera', a.who === 'vera') +
          '</div>'
        : '<div class="vhi-ab-row">' +
            '<span class="vhi-ab-lab">ظبّط القص</span>' +
            '<button type="button" class="vhi-ab-b vhi-ab-n" data-art-nudge="up" aria-label="فوق">↑</button>' +
            '<button type="button" class="vhi-ab-b vhi-ab-n" data-art-nudge="down" aria-label="تحت">↓</button>' +
            '<button type="button" class="vhi-ab-b vhi-ab-n" data-art-nudge="right" aria-label="يمين">→</button>' +
            '<button type="button" class="vhi-ab-b vhi-ab-n" data-art-nudge="left" aria-label="شمال">←</button>' +
            '<button type="button" class="vhi-ab-b" data-art-grade aria-pressed="' + (a.graded ? 'true' : 'false') + '">معالجة لونية</button>' +
            (a.source === 'photo' ? '<button type="button" class="vhi-ab-b vhi-ab-x" data-art-clear>شيل الصورة</button>' : '') +
          '</div>') +
      '<p class="vhi-ab-msg" data-art-msg hidden></p>' +
      '<input type="file" accept="image/*" class="vhi-ab-file" data-art-file hidden>' +
      '</div>';
  }

  function redrawCard() {
    var ch = document.getElementById('vhIdCardHost');
    if (!ch) return;
    var v = currentView();
    ch.className = 'vhi-host vhi-host--' + v;
    ch.innerHTML = cardHTML(stats(), v);
    bindCard(ch);
    var bar = document.getElementById('vhArtBar');
    if (bar) {
      var tmp = document.createElement('div');
      tmp.innerHTML = artBarHTML(stats());
      bar.parentNode.replaceChild(tmp.firstChild, bar);
      bindArtBar(document);
    }
  }

  function bindArtBar(scope) {
    var bar = (scope || document).querySelector('#vhArtBar');
    if (!bar || bar.getAttribute('data-bound') === '1') return;
    bar.setAttribute('data-bound', '1');
    var file = bar.querySelector('[data-art-file]');
    function msg(t) {
      var m = bar.querySelector('[data-art-msg]');
      if (!m) return;
      m.hidden = !t; m.textContent = t || '';
    }
    bar.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var srcB = t.closest('[data-art-src]');
      if (srcB) {
        var want = srcB.getAttribute('data-art-src');
        if (want === 'photo' && !photoData()) { if (file) file.click(); return; }
        saveArt({ source: want });
        redrawCard();
        return;
      }
      var whoB = t.closest('[data-art-who]');
      if (whoB) { saveArt({ who: whoB.getAttribute('data-art-who') }); redrawCard(); return; }
      var nud = t.closest('[data-art-nudge]');
      if (nud) {
        var a = artState(), d = nud.getAttribute('data-art-nudge');
        if (d === 'up') a.y = clampNum(a.y - 5, 0, 100, 0);
        else if (d === 'down') a.y = clampNum(a.y + 5, 0, 100, 0);
        else if (d === 'right') a.x = clampNum(a.x + 5, 0, 100, 50);
        else if (d === 'left') a.x = clampNum(a.x - 5, 0, 100, 50);
        saveArt({ x: a.x, y: a.y });
        var im = document.querySelector('.vhi-art-photo img');
        if (im) im.style.objectPosition = a.x + '% ' + a.y + '%';
        return;
      }
      var gradeB = t.closest('[data-art-grade]');
      if (gradeB) {
        var g = !artState().graded;
        saveArt({ graded: g });
        var box = document.querySelector('.vhi-art-photo');
        if (box) box.classList.toggle('is-graded', g);
        gradeB.setAttribute('aria-pressed', g ? 'true' : 'false');
        return;
      }
      if (t.closest('[data-art-clear]')) {
        try { localStorage.removeItem(K_PHOTO); } catch (e) {}
        saveArt({ source: 'character', x: 50, y: 0, graded: false });
        redrawCard();
      }
    });
    if (file) file.addEventListener('change', function () {
      var f = file.files && file.files[0];
      file.value = '';
      if (!f) return;
      msg('بنجهّز الصورة…');
      processPhotoFile(f).then(function (data) {
        try { write(K_PHOTO, data); } catch (err) { msg('مساحة المتصفح مش كفاية للصورة دي.'); return; }
        saveArt({ source: 'photo', x: 50, y: 0 });
        msg('');
        redrawCard();
      }).catch(function (err) {
        var m = String((err && err.message) || '');
        msg(m === 'type' ? 'الملف ده مش صورة مدعومة.'
          : m === 'big' ? 'الصورة أكبر من 12 ميجا.'
          : m === 'small' ? 'الصورة صغيرة أوي — ارفع صورة أوضح.'
          : 'مقدرتش أقرا الصورة دي.');
      });
    });
  }

  /* صورة الكارت لو فشلت أو صغرت: بنشيلها وبنعرض حرف الاسم (أو شعار فولتهب) */
  function artImgGuard(e) {
    var t = e.target;
    if (!t || !t.getAttribute || !t.hasAttribute || !t.hasAttribute('data-art-photo')) return;
    var box = t.parentNode;
    if (!box) return;
    if (e.type === 'error') { box.classList.add('is-fallback'); return; }
    if (t.naturalWidth && t.naturalWidth < PHOTO_MIN_PX) box.classList.add('is-fallback');
  }

  function cardHTML(s, view, opts) { return view === 'compact' ? compactCardHTML(s) : fullHTML(s, opts); }

  /* ---------- صفحة الكارت ---------- */
  function renderPage(root) {
    if (!root) return;
    var s = stats();
    var view = currentView();
    root.innerHTML = '' +
      '<div class="wrap vhi-page">' +
        '<a class="back" href="#/account">→ حسابك</a>' +
        '<div class="vhi-page-head">' +
          '<div class="vhi-ph-row">' +
            '<div class="vhi-ph-tx">' +
              '<h1 class="vhi-page-title">كارت اللاعب</h1>' +
              '<p class="vhi-page-sub">بيتحدّث مع كل خطوة تخلصها. الأرقام كلها من تقدمك في فولتهب.</p>' +
            '</div>' +
            '<div class="vhi-viewsw" role="group" aria-label="حجم الكارت">' +
              '<button type="button" data-vhi-view="compact" aria-pressed="' + (view === 'compact') + '">مصغّر</button>' +
              '<button type="button" data-vhi-view="full" aria-pressed="' + (view === 'full') + '">كامل</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div id="vhIdCardHost" class="vhi-host vhi-host--' + view + '">' + cardHTML(s, view) + '</div>' +
        (view === 'full' ? artBarHTML(s) : '') +
        '<div class="vhi-page-foot">' +
          (s.signedIn
            ? '<span class="vhi-fine">الكارت مربوط بحسابك. نفس المعرّف على أي جهاز.</span>'
            : '<span class="vhi-fine">ده كارت الجهاز. ادخل بحسابك وهيتزامن معاك.</span>') +
          '<a class="vhi-btn ghost" href="#/account">إعدادات الحساب</a>' +
        '</div>' +
      '</div>';
    bindView(root);
    bindCard(root);
    bindArtBar(root);
  }

  /* سطر واحد وقت أول دخول: معرّف الجهاز بيتبدّل بمعرّف الحساب.
     مكانه جنب بانر الدمج في صفحة الحساب، مش نافذة جديدة، وبيظهر مرة واحدة. */
  function idSwapHTML() {
    var A = window.VHAuth;
    var sw = null;
    try { sw = (A && typeof A.idSwap === 'function') ? A.idSwap() : null; } catch (e) { sw = null; }
    if (!sw) return '';
    try { if (A && typeof A.ackIdSwap === 'function') A.ackIdSwap(); } catch (e) {}
    return '<div class="vhi-idswap"><span class="vhi-idswap-lab">معرّفك</span>' +
      '<span dir="ltr" class="vhi-idswap-old">' + esc(sw.from) + '</span>' +
      '<span class="vhi-idswap-ar">بقى</span>' +
      '<span dir="ltr" class="vhi-idswap-new">' + esc(sw.to) + '</span>' +
      '<span class="vhi-idswap-note">ده معرّف حسابك، وبيظهر على أي جهاز تدخل منه.</span></div>';
  }

  function bindView(root) {
    var btns = root.querySelectorAll('[data-vhi-view]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function () {
        var v = this.getAttribute('data-vhi-view');
        write(K_VIEW, v);
        var host = document.getElementById('vhIdCardHost');
        if (!host) return;
        host.className = 'vhi-host vhi-host--' + v;
        host.innerHTML = cardHTML(stats(), v);
        var all = root.querySelectorAll('[data-vhi-view]');
        for (var j = 0; j < all.length; j++) {
          all[j].setAttribute('aria-pressed', String(all[j].getAttribute('data-vhi-view') === v));
        }
        bindCard(host);
      });
    }
  }

  /* ---------- التركيب في صفحة الحساب ---------- */
  function mountAccount(root) {
    if (!root) return;
    var oldHost = document.getElementById('vhIdHost');
    if (oldHost && oldHost.parentNode) oldHost.parentNode.removeChild(oldHost);
    var old = document.getElementById('vhIdCompact');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var host = document.createElement('div');
    host.className = 'wrap';
    host.id = 'vhIdHost';
    host.innerHTML = compactHTML(stats());
    root.appendChild(host);
    bindCard(host);
  }

  /* ---------- نسخ المعرّف ---------- */
  function copyText(txt) {
    return new Promise(function (resolve) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () { resolve(true); }, function () { resolve(fallback()); });
      } else { resolve(fallback()); }
      function fallback() {
        try {
          var ta = document.createElement('textarea');
          ta.value = txt; ta.setAttribute('readonly', '');
          ta.style.position = 'fixed'; ta.style.top = '-1000px';
          document.body.appendChild(ta); ta.select();
          var ok = document.execCommand('copy');
          document.body.removeChild(ta);
          return !!ok;
        } catch (e) { return false; }
      }
    });
  }

  function bindCopy(scope) {
    var btn = (scope || document).querySelector('[data-vhi-copy]');
    if (!btn || btn.getAttribute('data-vhi-bound') === '1') return;
    btn.setAttribute('data-vhi-bound', '1');
    btn.addEventListener('click', function () {
      var s = stats();
      copyText(s.memberId).then(function (ok) {
        btn.classList.add('is-copied');
        var label = btn.querySelector('.vhi-mid');
        var before = label ? label.textContent : '';
        if (label) label.textContent = ok ? 'اتنسخ ✓' : 'مقدرتش أنسخ';
        setTimeout(function () {
          btn.classList.remove('is-copied');
          if (label) label.textContent = before;
        }, 1600);
      });
    });
  }

  function bindShare(scope) {
    var btn = (scope || document).querySelector('[data-vhi-share]');
    if (!btn || btn.getAttribute('data-vhi-bound') === '1') return;
    btn.setAttribute('data-vhi-bound', '1');
    btn.addEventListener('click', function () {
      openSheet('<b class="vhi-bd-name">الكارت كصورة</b>' +
        '<p class="vhi-bd-desc">بنجهّز الصورة…</p>' +
        '<div class="vhi-sh-wait"><i></i></div>', 'الكارت كصورة');
      exportPNG(2).then(function (res) {
        openShareSheet(res);
      }).catch(function () {
        openSheet('<b class="vhi-bd-name">مقدرتش أصدّر الصورة</b>' +
          '<p class="vhi-bd-desc">جرّب تاني بعد لحظة، أو خد سكرين شوت للكارت.</p>', 'الكارت كصورة');
      });
    });
  }

  /* الشريط بيكمل لآخره وبعدين ينزل على نسبة المستوى الجديد — نفس اللحظة
     اللي فيها رقم المستوى بيلقط لون. مرة واحدة، وبعدها الحالة بتتشال. */
  function playLevelUp(scope) {
    var root = scope || document;
    var card = root.querySelector('.vhi-card[data-lvlup="1"]');
    if (!card) return;
    var fill = card.querySelector('.vhi-xp-track > i');
    var track = card.querySelector('.vhi-xp-track');
    if (fill && track) {
      var pct = Number(track.getAttribute('data-xp')) || 0;
      fill.style.transition = 'none';
      fill.style.width = '100%';
      void fill.offsetWidth;
      fill.style.transition = '';
      fill.style.width = pct + '%';
    }
    card.classList.add('is-lvlup');
    setTimeout(function () {
      card.classList.remove('is-lvlup');
      card.removeAttribute('data-lvlup');
    }, 2200);
  }

  function bindCard(scope) {
    var root = scope || document;
    bindCopy(root);
    bindShare(root);
    playLevelUp(root);
  }

  /* ---------- شيت التفاصيل (شارة / مشاركة) ---------- */
  function closeSheet() {
    var w = document.getElementById('vhIdSheet');
    if (!w) return;
    w.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(function () { if (w && w.parentNode) w.parentNode.removeChild(w); }, 200);
  }

  function openSheet(html, label) {
    closeSheet();
    var w = document.createElement('div');
    w.className = 'vhi-sheet-wrap';
    w.id = 'vhIdSheet';
    w.innerHTML = '<div class="vhi-sheet" role="dialog" aria-modal="true" aria-label="' + esc(label || 'تفاصيل') + '">' +
      '<button type="button" class="vhi-sheet-x" data-sheet-close aria-label="اقفل">' + svg('close') + '</button>' +
      '<div class="vhi-sheet-body">' + html + '</div>' +
      '</div>';
    document.body.appendChild(w);
    document.body.style.overflow = 'hidden';
    if (window.requestAnimationFrame) requestAnimationFrame(function () { w.classList.add('is-open'); });
    else w.classList.add('is-open');
    w.addEventListener('click', function (e) {
      if (e.target === w) { closeSheet(); return; }
      var x = e.target.closest ? e.target.closest('[data-sheet-close]') : null;
      if (x) closeSheet();
    });
  }

  function badgeById(id) {
    var list = stats().badges;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function openBadge(id) {
    var b = badgeById(id);
    if (!b) return;
    openSheet(
      '<div class="vhi-bd-head">' +
        '<span class="vhi-bd-ic">' + svg(b.icon) + '</span>' +
        '<div class="vhi-bd-hd">' +
          '<b class="vhi-bd-name">' + esc(b.ar) + '</b>' +
          (b.sub ? '<span class="vhi-bd-sub">' + esc(b.sub) + '</span>' : '') +
        '</div>' +
      '</div>' +
      '<p class="vhi-bd-desc">' + esc(b.desc || '') + '</p>' +
      (b.prog ? '<div class="vhi-bd-row"><span>تقدمك</span><b dir="auto">' + esc(b.prog) + '</b></div>' : '') +
      (b.how ? '<div class="vhi-bd-how"><span>إزاي تاخدها</span><p>' + esc(b.how) + '</p></div>' : '') +
      (b.href ? '<a class="vhi-btn vhi-bd-go" href="' + esc(b.href) + '" data-sheet-close>' +
        esc(b.goLabel || 'افتح القسم') + ' ←</a>' : ''),
      b.ar);
  }

  function openAllBadges() {
    var list = stats().badges;
    openSheet('<b class="vhi-bd-name">شاراتك (' + num(list.length) + ')</b>' +
      '<div class="vhi-bd-list">' +
      list.map(function (b) {
        return '<button type="button" class="vhi-bd-item" data-badge="' + esc(b.id) + '">' +
          '<span class="vhi-chip-ic">' + svg(b.icon) + '</span>' +
          '<span class="vhi-chip-tx"><b>' + esc(b.ar) + '</b>' + (b.sub ? '<i>' + esc(b.sub) + '</i>' : '') + '</span>' +
          '</button>';
      }).join('') + '</div>', 'الشارات');
  }

  function openShareSheet(res) {
    var name = 'volthub-card-' + String(stats().memberId).replace(/[^A-Za-z0-9-]/g, '') + '.png';
    openSheet('<b class="vhi-bd-name">الكارت كصورة</b>' +
      '<p class="vhi-bd-desc">دي نفس الكارت اللي على الشاشة، بالخط العربي الصح. نزّله أو ابعته من هنا.</p>' +
      '<img class="vhi-sh-img" src="' + res.dataUrl + '" alt="كارت اللاعب">' +
      '<div class="vhi-sh-acts">' +
        '<a class="vhi-btn" href="' + res.dataUrl + '" download="' + esc(name) + '">' + svg('download') + ' حمّل الصورة</a>' +
        '<button type="button" class="vhi-btn ghost" data-vhi-nativeshare>' + svg('share') + ' شارك</button>' +
      '</div>', 'الكارت كصورة');
    var nb = document.querySelector('[data-vhi-nativeshare]');
    if (nb) {
      var canFiles = false;
      try { canFiles = !!(res.file && navigator.canShare && navigator.canShare({ files: [res.file] })); } catch (e) { canFiles = false; }
      if (!canFiles) {
        nb.style.display = 'none';
        var acts = document.querySelector('.vhi-sh-acts');
        if (acts) acts.style.gridTemplateColumns = '1fr';
      }
      else nb.addEventListener('click', function () {
        navigator.share({ files: [res.file], title: 'كارت اللاعب — VoltHub', text: 'كارت اللاعب بتاعي على فولتهب' }).catch(function () { });
      });
    }
  }

  /* ---------- تصدير الكارت كصورة (نفس طريقة تصدير الشهادة) ---------- */
  var cssCache = null, fontCache = null;

  function fetchText(url) {
    return fetch(url, { cache: 'force-cache' }).then(function (r) {
      if (!r.ok) throw new Error('fetch_failed');
      return r.text();
    });
  }
  function blobToDataURL(blob) {
    return new Promise(function (resolve, reject) {
      var fr = new FileReader();
      fr.onload = function () { resolve(fr.result); };
      fr.onerror = function () { reject(new Error('read_failed')); };
      fr.readAsDataURL(blob);
    });
  }
  function fontsCSS() {
    if (fontCache) return fontCache;
    fontCache = fetchText('fonts/fonts.css').then(function (css) {
      var seen = {}, urls = [];
      css.replace(/url\(([^)]+)\)/g, function (m, u) {
        var k = u.replace(/['"]/g, '').trim();
        if (!seen[k]) { seen[k] = 1; urls.push(k); }
        return m;
      });
      return Promise.all(urls.map(function (u) {
        var abs = new URL(u, location.origin + '/fonts/fonts.css').toString();
        return fetch(abs, { cache: 'force-cache' })
          .then(function (r) { return r.blob(); })
          .then(blobToDataURL)
          .then(function (data) { return { u: u, data: data }; })
          .catch(function () { return { u: u, data: '' }; });
      })).then(function (list) {
        var map = {};
        list.forEach(function (x) { if (x.data) map[x.u] = x.data; });
        return css.replace(/url\(([^)]+)\)/g, function (m, u) {
          var k = u.replace(/['"]/g, '').trim();
          return 'url(' + (map[k] || k) + ')';
        });
      });
    });
    return fontCache;
  }
  function cardCSS() {
    if (cssCache) return cssCache;
    cssCache = fetchText('css/identity.css');
    return cssCache;
  }
  /* متغيرات الموقع بتتحوّل على الكارت نفسه، لأن جوه الـSVG مفيش <html> */
  function varsCSS() {
    var names = ['--accent', '--accent-2', '--purple', '--text', '--muted', '--muted-2', '--line', '--font-ar', '--font-dis', '--font-mono'];
    var cs = getComputedStyle(document.documentElement);
    var out = '.vhi-export{';
    names.forEach(function (n) {
      var v = (cs.getPropertyValue(n) || '').trim();
      if (v) out += n + ':' + v + ';';
    });
    return out + '}';
  }

  /* الكارت عنده container-type: inline-size، فبيتقاس بعرضه هو. في التصدير
     بنثبّت عرضه بالظبط زي ما هو على الصفحة (inline)، وسايبين الـcontainer
     queries تشتغل لوحدها. مفيش عرض لوحة ثابت في أي مكان. */
  /* جوه الـforeignObject الـcontainer queries مش بتشتغل، فالكارت بيرجع
     لقواعد الأساس (موبايل) وبيفيض. بنعيد هنا مقاسات dir3 بالظبط. */
  var EXPORT_CSS = '' +
    '.vhi-export{margin:0;border-radius:0;box-sizing:border-box;}' +
    '.vhi-export,.vhi-export *{min-width:0;max-width:none;}' +
    '.vhi-export .vhi-card-body{grid-template-columns:minmax(0,1fr) 330px;align-items:end;gap:52px;}' +
    '.vhi-export .vhi-card-art{height:470px;}' +
    '.vhi-export .vhi-name{font-size:3.5rem;line-height:1.2;}' +
    '.vhi-export .vhi-share,.vhi-export .vhi-viewsw{display:none!important;}';

  /* الـcontainer queries مش بتشتغل جوه الـforeignObject، فالكارت بيرجع لقواعد
     الموبايل ويفيض بره الكادر. الحل: بننسخ الـcomputed styles من الكارت الحي
     على النسخة، فيرسم بالظبط زي الصفحة. */
  var STYLE_PROPS = ('display position top right bottom left width height min-width min-height max-width max-height ' +
    'margin-top margin-right margin-bottom margin-left padding-top padding-right padding-bottom padding-left ' +
    'box-sizing flex-direction flex-wrap flex-grow flex-shrink flex-basis align-items align-self justify-content justify-self ' +
    'gap row-gap column-gap grid-template-columns grid-template-rows grid-auto-flow grid-column grid-row order ' +
    'font-family font-size font-weight font-style line-height letter-spacing text-align text-transform white-space word-spacing ' +
    'color background-color background-size background-position background-repeat ' +
    'border-top-width border-right-width border-bottom-width border-left-width border-top-style border-right-style border-bottom-style border-left-style ' +
    'border-top-color border-right-color border-bottom-color border-left-color ' +
    'border-top-left-radius border-top-right-radius border-bottom-left-radius border-bottom-right-radius ' +
    'box-shadow text-shadow opacity transform transform-origin overflow overflow-x overflow-y direction ' +
    'aspect-ratio z-index object-fit object-position mix-blend-mode').split(' ');

  function inlineComputed(liveEl, cloneEl) {
    var ln = [liveEl].concat([].slice.call(liveEl.querySelectorAll('*')));
    var cn = [cloneEl].concat([].slice.call(cloneEl.querySelectorAll('*')));
    if (ln.length !== cn.length) return false;
    for (var i = 0; i < ln.length; i++) {
      var cs;
      try { cs = getComputedStyle(ln[i]); } catch (e) { continue; }
      if (!cs) continue;
      var buf = [];
      for (var p = 0; p < STYLE_PROPS.length; p++) {
        var prop = STYLE_PROPS[p];
        var v = cs.getPropertyValue(prop);
        if (!v) continue;
        if (v.indexOf('url(') >= 0) continue;
        buf.push(prop + ':' + v);
      }
      var st = cn[i].style;
      var prev = st.cssText || '';
      st.cssText = prev ? prev.replace(/;?$/, ';') + buf.join(';') : buf.join(';');
    }
    return true;
  }

  function toBase64(str) {
    var bytes = new TextEncoder().encode(str);
    var bin = '', CH = 0x8000;
    for (var i = 0; i < bytes.length; i += CH) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
    }
    return btoa(bin);
  }

  /* النصوص اللي بتتقاس سطر واحد على الصفحة لازم تفضل سطر واحد في التصدير،
     ومحرّك الـSVG بيقيس الحروف بشكل مختلف شوية فبيكسرها. بنثبّت العرض
     المقيس والـnowrap على كل عنصر نصّه سطر واحد. */
  function pinTextWidths(liveEl, cloneEl) {
    var ln = [liveEl].concat([].slice.call(liveEl.querySelectorAll('*')));
    var cn = [cloneEl].concat([].slice.call(cloneEl.querySelectorAll('*')));
    if (ln.length !== cn.length) return;
    for (var i = 0; i < ln.length; i++) {
      var le = ln[i], ce = cn[i];
      if (!ce || !ce.style || le.children.length) continue;
      if (!(le.textContent || '').trim()) continue;
      var r = null, cs = null, lh = 0;
      try {
        r = le.getBoundingClientRect();
        cs = getComputedStyle(le);
        lh = parseFloat(cs.lineHeight) || (parseFloat(cs.fontSize) || 14) * 1.35;
      } catch (e) { continue; }
      if (!r || !r.width || !cs) continue;
      /* سطر واحد = الارتفاع مش أكبر من سطر ونص */
      if (r.height > lh * 1.5) continue;
      ce.style.whiteSpace = 'nowrap';
      ce.style.minWidth = Math.ceil(r.width) + 'px';
    }
    var pin = cloneEl.querySelectorAll('.vhi-eyebrow,.vhi-set,.vpl-serial,.vpl-rev,.vhi-mid');
    for (var k = 0; k < pin.length; k++) pin[k].style.whiteSpace = 'nowrap';
  }

  function buildExport() {
    var live = document.querySelector('.vhi-card');
    var card = null;
    if (live && !live.classList.contains('vhi-card--compact')) card = live;
    /* العرض بياخده من الكارت الحقيقي على الصفحة، مش من رقم ثابت */
    var liveW = 0;
    if (live) { try { liveW = Math.round(live.getBoundingClientRect().width) || 0; } catch (e) { liveW = 0; } }
    if (!card) {
      var tmp = document.createElement('div');
      tmp.innerHTML = fullHTML(stats());
      card = tmp.firstChild;
    }
    var clone = card.cloneNode(true);
    clone.removeAttribute('id');
    clone.className = clone.className + ' vhi-export';
    var W = liveW || 1030;
    clone.style.width = W + 'px';
    clone.style.minWidth = '0';
    clone.style.maxWidth = 'none';
    clone.style.boxSizing = 'border-box';
    clone.style.margin = '0';
    /* بننسخ الستايلات المحسوبة قبل ما نشيل أي نود، عشان الترتيب يفضل متطابق */
    inlineComputed(card, clone);
    pinTextWidths(card, clone);

    var drop = clone.querySelectorAll('[data-vhi-share]');
    for (var d = 0; d < drop.length; d++) if (drop[d].parentNode) drop[d].parentNode.removeChild(drop[d]);

    var img = clone.querySelector('.vhi-card-art img');
    var imgSrc = img ? (img.getAttribute('src') || '') : '';

    return Promise.all([fontsCSS(), cardCSS(), imgSrc ? fetchImg(imgSrc) : Promise.resolve('')]).then(function (res) {
      if (res[2] && img) img.setAttribute('src', res[2]);
      var holder = document.createElement('div');
      holder.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
      holder.setAttribute('dir', 'rtl');
      holder.style.cssText = 'width:' + W + 'px;background:#06040f;margin:0;padding:0;overflow:hidden';
      var style = document.createElement('style');
      style.textContent = res[0] + '\n' + varsCSS() + '\n' + res[1] + '\n' + EXPORT_CSS;
      holder.appendChild(style);
      holder.appendChild(clone);

      var off = document.createElement('div');
      off.style.cssText = 'position:fixed;left:-20000px;top:0;width:' + W + 'px;opacity:0;pointer-events:none';
      off.appendChild(holder);
      document.body.appendChild(off);
      var hb = holder.getBoundingClientRect();
      var cb = clone.getBoundingClientRect();
      /* الشاسيه بيرسم ريله بره صندوق الكارت (inset سالب)، فلو أخدنا
         عرض الصندوق بس الريل بيتقص. بنقيس اتحاد كل عناصر الكارت. */
      var minL = cb.left, maxR = cb.right, minT = cb.top, maxB = cb.bottom;
      var kids = clone.querySelectorAll('*');
      for (var ki = 0; ki < kids.length; ki++) {
        var kr = kids[ki].getBoundingClientRect();
        if (!kr.width && !kr.height) continue;
        if (kr.left < minL) minL = kr.left;
        if (kr.right > maxR) maxR = kr.right;
        if (kr.top < minT) minT = kr.top;
        if (kr.bottom > maxB) maxB = kr.bottom;
      }
      var padL = Math.max(0, Math.round(cb.left - minL));
      var padR = Math.max(0, Math.round(maxR - cb.right));
      var padT = Math.max(0, Math.round(cb.top - minT));
      var padB = Math.max(0, Math.round(cb.bottom - maxB));
      holder.style.padding = padT + 'px ' + padR + 'px ' + padB + 'px ' + padL + 'px';
      W = Math.ceil(Math.max(cb.width || 0, holder.scrollWidth || 0) + padL + padR);
      holder.style.width = W + 'px';
      holder.style.overflow = 'visible';
      var H = Math.ceil(Math.max(cb.height || 0, hb.height || 0) + padT + padB) || 900;
      try { window.__vhExport = { asked: liveW, rendered: Math.round(cb.width), canvas: W, h: H }; } catch (e) {}
      var xml = new XMLSerializer().serializeToString(holder);
      document.body.removeChild(off);

      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H +
        '" viewBox="0 0 ' + W + ' ' + H + '"><foreignObject x="0" y="0" width="' + W + '" height="' + H + '">' +
        xml + '</foreignObject></svg>';
      return { svg: svg, w: W, h: H };
    });
  }

  function fetchImg(src) {
    return fetch(src, { cache: 'force-cache' })
      .then(function (r) { return r.blob(); })
      .then(blobToDataURL)
      .catch(function () { return ''; });
  }

  function exportPNG(scale) {
    var s = Number(scale) || 2;
    return buildExport().then(function (o) {
      return new Promise(function (resolve, reject) {
        var img = new Image();
        img.onload = function () {
          try {
            var c = document.createElement('canvas');
            c.width = Math.round(o.w * s);
            c.height = Math.round(o.h * s);
            var ctx = c.getContext('2d');
            ctx.fillStyle = '#06040f';
            ctx.fillRect(0, 0, c.width, c.height);
            ctx.drawImage(img, 0, 0, c.width, c.height);
            var out = { dataUrl: c.toDataURL('image/png'), w: c.width, h: c.height, file: null };
            if (c.toBlob) {
              c.toBlob(function (b) {
                if (b) { try { out.file = new File([b], 'volthub-card.png', { type: 'image/png' }); } catch (e) { } }
                resolve(out);
              }, 'image/png');
            } else resolve(out);
          } catch (e) { reject(e); }
        };
        img.onerror = function () { reject(new Error('svg_render_failed')); };
        img.src = 'data:image/svg+xml;base64,' + toBase64(o.svg);
      });
    });
  }

  /* ---------- تحديث تلقائي ---------- */
  var mountedPage = false;
  var lastSig = '';

  function signature() {
    var s = stats();
    return [s.signedIn, s.source, s.ownerId, s.xp, s.streak, s.steps, s.fields, s.badgesCount, s.name, s.avatarUrl].join('|');
  }

  function refresh() {
    var sig = signature();
    if (sig === lastSig) return;
    lastSig = sig;
    var host = document.getElementById('vhIdHost');
    if (host && document.body.contains(host)) {
      host.innerHTML = compactHTML(stats());
      bindCard(host);
    }
    if (mountedPage) {
      var ch = document.getElementById('vhIdCardHost');
      if (ch && document.body.contains(ch)) {
        var v = currentView();
        ch.className = 'vhi-host vhi-host--' + v;
        ch.innerHTML = cardHTML(stats(), v);
        bindCard(ch);
      }
    }
  }

  function init() {
    lastSig = signature();
    try {
      if (window.VHAuth && window.VHAuth.onChange) window.VHAuth.onChange(function () { lastSig = ''; refresh(); });
    } catch (e) { }
    window.addEventListener('storage', function () { refresh(); });
    document.addEventListener('error', artImgGuard, true);
    document.addEventListener('load', artImgGuard, true);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) refresh(); });
    ['vh:xp', 'vh:progress', 'vh:badges'].forEach(function (ev) {
      window.addEventListener(ev, function () { refresh(); });
    });
    /* ضغطة واحدة على أي شارة أو «+N» في أي مكان */
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var b = t.closest('[data-badge]');
      if (b) { e.preventDefault(); openBadge(b.getAttribute('data-badge')); return; }
      var all = t.closest('[data-badges-all]');
      if (all) { e.preventDefault(); openAllBadges(); }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
    /* شبكة أمان: لو حاجة غيّرت الـXP من غير حدث (كود قديم أو تبويب تاني) */
    setInterval(function () { if (!document.hidden) refresh(); }, 6000);
  }

  /* معاينة إطار معيّن على شخصية معيّنة (بتُستخدم في جدول الإطارات للمراجعة) */
  function cardPreview(opts) {
    opts = opts || {};
    var st = stats();
    if (opts.character === 'vera') st.art = ART.vera;
    if (opts.name) st.displayName = opts.name;
    return fullHTML(st, { frame: opts.frame, layout: opts.layout });
  }

  window.VHIdentity = {
    cardPreview: cardPreview,
    equipped: equipped,
    equip: equip,
    FRAMES: FRAMES,
    frameChrome: function (s, slot) { return frameChromeHTML('chassis', s, slot); },
    qrSVG: qrSVG,
    version: '1.1.0',
    stats: stats,
    levelFromXP: levelFromXP,
    plural: pluralAr,
    count: countAr,
    memberId: function () { return stats().memberId; },
    resetMemberId: function () {
      /* بعد الخروج: الجهاز يرجع زائر بمعرّفه المحلي، مش بمعرّف الحساب */
      try {
        var store = identityStore();
        if (store.memberId) { delete store.memberId; write(K_IDENT, store); }
      } catch (e) {}
      lastSig = '';
    },
    idSwapHTML: idSwapHTML,
    renderPage: function (root) { mountedPage = true; lastSig = ''; renderPage(root); },
    unmountPage: function () { mountedPage = false; closeSheet(); },
    mountAccount: mountAccount,
    openBadge: openBadge,
    exportPNG: exportPNG,
    refresh: refresh
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
