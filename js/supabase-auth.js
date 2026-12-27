/* ============================================================
   VoltHub، الحساب والمزامنة (Supabase Auth + Postgres)
   ------------------------------------------------------------
   • إنشاء حساب / دخول / خروج / استرجاع باسورد (إيميل + باسورد)
   • الجلسة بتفضل مفتوحة بعد ما تقفل الصفحة (refresh token محفوظ محليًا)
   • التقدم بيترفع على جدول user_progress في Supabase، وRLS بتمنع أي حد
     يقرا أو يكتب غير صفّه هو.
   • localStorage يفضل كاش أوفلاين: التطبيق بيقرا منه على طول، والمزامنة
     في طبقة واحدة (الملف ده) مش في ١٢ مكان.
   • volthub.ai.settings.v1 (مفتاح Gemini) مش بيتزامن: بيفضل على الجهاز.
   • «رستر التطبيق»: يمسح التقدم المحلي والبعيد ويرجّع من الأول، الحساب بيفضل.

   محتاج من Supabase: Email provider مفعّل (شغال) + جدول user_progress
   والـRLS اللي في README-ACCOUNTS.md.
   ============================================================ */
(function () {
  'use strict';

  var CFG = window.VOLTHUB_SB || {};
  var URL_BASE = String(CFG.url || '').replace(/\/+$/, '');
  var KEY = CFG.anonKey || '';
  var TABLE = 'user_progress';
  var SESSION_KEY = 'volthub.auth.v1';

  /* المفاتيح اللي بتتزامن. مفتاح Gemini مش منهم. */
  var SYNC_KEYS = [
    'volthub.roadmaps.progress.v1',
    'volthub.roadmaps.dates.v1',
    'volthub.roadmaps.challenges.v1',
    'volthub.roadmaps.exams.v1',
    'volthub.exams.wrong.v1',
    'volthub.roadmaps.favorites.v1',
    'volthub.roadmaps.notes.v1',
    'volthub.roadmaps.recent.v1',
    'volthub.plan.v1',
    'volthub.activity.v1',
    'volthub.tools.cat.v1',
    'volthub.roadmaps.focus.v1',
    'volthub.roadmaps.game.v1',
    'volthub.roadmaps.follows.v1',
    'volthub.roadmaps.archived.v1',
    'volthub.quest.v1',
    'volthub.xp.v1',
    'volthub.games.v1'
  ];
  var KEEP_ON_RESET = ['volthub.ai.settings.v1'];
  var ENVELOPE = '__volthub';

  var st = {
    enabled: !!(URL_BASE && KEY),
    ready: false,
    busy: false,
    hold: false,       /* ممنوع رفع أي حاجة للسيرفر لحد ما أول مزامنة تحسم */
    conflict: null,    /* الجهاز فيه تقدم، والحساب فيه تقدم تاني — مستني قرار */
    owner: 'guest',    /* مين صاحب البيانات اللي على الجهاز */
    user: null,
    meta: {},          /* user_metadata الخام آخر مرة قاريناه — بنبني عليه أي تعديل */
    error: '',
    note: '',
    lastSync: 0,
    syncing: false,
    needsConfirm: false,
    recovery: false,
    memberId: null     /* معرّف اللاعب من صف الحساب — مصدره السيرفر مش الجهاز */
  };
  var listeners = [];
  var pushTimer = null;
  var started = false;

  function emit() { listeners.forEach(function (fn) { try { fn(snapshot()); } catch (e) {} }); }
  function snapshot() {
    return {
      enabled: st.enabled, ready: st.ready, busy: st.busy,
      user: st.user ? {
        id: st.user.id, email: st.user.email, name: st.user.name || '',
        avatar: st.user.avatar || { mode: 'letter', url: '', url2x: '', initial: '؟' }
      } : null,
      error: st.error, note: st.note, lastSync: st.lastSync, needsConfirm: st.needsConfirm,
      recovery: st.recovery,
      conflict: st.conflict ? { local: st.conflict.local, remote: st.conflict.remote } : null,
      owner: ownerGet(),
      hold: !!st.hold,
      memberId: st.memberId
    };
  }
  function fail(msg) { st.error = msg; st.note = ''; st.busy = false; emit(); }
  function ok(msg) { st.error = ''; st.note = msg; st.busy = false; emit(); }

  /* ---------- أخطاء عربية ---------- */
  function arabicError(payload, status) {
    var code = (payload && (payload.error_code || payload.code || payload.error)) || '';
    var msg = (payload && (payload.msg || payload.message)) || '';
    var c = String(code || msg || status || '');
    var map = {
      invalid_credentials: 'الإيميل أو الباسورد غلط.',
      email_not_confirmed: 'لازم تفعّل إيميلك الأول، بص على الرسالة اللي بعتناها.',
      user_already_exists: 'الإيميل ده معمول بيه حساب قبل كده، جرّب تدخل.',
      email_exists: 'الإيميل ده معمول بيه حساب قبل كده، جرّب تدخل.',
      weak_password: 'الباسورد ضعيف، لازم ٦ حروف على الأقل.',
      email_address_invalid: 'الإيميل مش صحيح.',
      signup_disabled: 'التسجيل مقفول حاليًا.',
      over_email_send_rate_limit: 'بعتنالك رسائل كتير، استنى دقيقة وجرّب تاني.',
      over_request_rate_limit: 'محاولات كتير، استنى شوية وجرّب تاني.',
      same_password: 'الباسورد الجديد لازم يختلف عن القديم.',
      validation_failed: 'البيانات مش مظبوطة، راجع الإيميل والباسورد.',
      user_not_found: 'مفيش حساب بالإيميل ده.',
      bucket_not_found: 'باكت الصور «avatars» مش موجود في Supabase.',
      payload_too_large: 'الصورة كبيرة على الرفع، جرّب صورة أصغر.',
      invalid_mime_type: 'نوع الملف مش مسموح في الباكت (لازم jpg أو png).'
    };
    for (var k in map) { if (c.indexOf(k) !== -1) return map[k]; }
    if (status === 401 || status === 403) return 'الإيميل أو الباسورد غلط.';
    if (status === 429) return 'محاولات كتير، استنى شوية وجرّب تاني.';
    if (!navigator.onLine) return 'مفيش اتصال بالنت.';
    if (/Failed to fetch|NetworkError/i.test(msg)) return 'مش قادر أوصل للسيرفر، اتأكد من النت.';
    return 'حصل خطأ: ' + String(msg || c || status || '').slice(0, 120);
  }

  function api(path, opts) {
    opts = opts || {};
    var headers = { apikey: KEY, 'Content-Type': 'application/json' };
    if (opts.token) headers.Authorization = 'Bearer ' + opts.token;
    else headers.Authorization = 'Bearer ' + KEY;
    if (opts.headers) Object.keys(opts.headers).forEach(function (k) { headers[k] = opts.headers[k]; });
    var body = opts.body === undefined ? undefined : JSON.stringify(opts.body);
    return fetch(URL_BASE + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: body,
      cache: 'no-store'
    }).then(function (r) {
      return r.text().then(function (txt) {
        var data = null;
        try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = null; }
        if (!r.ok) {
          var err = new Error((data && (data.msg || data.message)) || ('HTTP ' + r.status));
          err.payload = data; err.status = r.status;
          throw err;
        }
        return data;
      });
    });
  }

  /* ---------- الجلسة ---------- */
  function readSession() {
    try {
      var raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      var s = JSON.parse(raw);
      if (!s || !s.refresh_token) return null;
      return s;
    } catch (e) { return null; }
  }
  function writeSession(s) {
    try { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch (e) {}
  }
  function clearSession() {
    try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
  }
  /* اسم المستخدم من بروفايل Supabase (بيجي من user_metadata: OAuth أو حقل الاسم وقت التسجيل).
     • custom_name: الاسم اللي المستخدم كتبه بنفسه — بياخد الأولوية، لأن جوجل/GitHub
       بيرجّعوا full_name بتاعهم مع كل دخول فممكن يكتبوا فوقه.
     • user_name: حسابات GitHub كتير بروفايلها مفيهوش الاسم، فبنجرّب اسم المستخدم قبل ما نرجّع فاضي. */
  function nameOf(u) {
    if (!u) return '';
    var m = u.user_metadata || {};
    var n = m.custom_name || m.full_name || m.name || m.given_name || m.nickname || m.display_name || m.user_name || '';
    return String(n || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  }

  /* ---------- الصورة الشخصية ----------
     الصورة بقت في user_metadata:
     • avatar_mode: 'provider' (صورة جوجل/GitHub) أو 'custom' (اللي رفعها) أو 'letter' (الحرف الأول)
     • avatar_provider_url: الصورة الأصلية بتتحفظ أول مرة نغيّرها، عشان الرجوع ليها
     • avatar_custom_url + avatar_url_2x: آخر صورة اترفعت (١٢٨ و٢٥٦)
     • avatar_url: اللي بيتعرض دلوقتي — ده اللي أي حاجة برّه بتقراه */
  function initialsOf(name, email) {
    var n = String(name || '').replace(/\s+/g, ' ').trim();
    if (!n) n = String(email || '').trim();
    var ch = n ? n.charAt(0) : '';
    if (!ch || ch === '@') return '؟';
    return ch.toUpperCase();
  }
  function avatarOf(u) {
    var m = (u && u.user_metadata) || {};
    var initial = initialsOf(nameOf(u), u && u.email);
    var provider = String(m.avatar_provider_url || '').trim();
    var custom = String(m.avatar_custom_url || '').trim();
    var current = String(m.avatar_url || m.picture || '').trim();
    var mode = String(m.avatar_mode || '').trim();
    if (mode !== 'custom' && mode !== 'letter') mode = 'provider';
    if (mode === 'custom' && !custom) mode = 'provider';
    if (mode === 'provider' && !provider) provider = current;
    if (mode === 'custom') return { mode: mode, url: custom, url2x: String(m.avatar_url_2x || ''), initial: initial, hasProvider: !!provider, hasCustom: !!custom };
    if (mode === 'provider' && provider) return { mode: mode, url: provider, url2x: '', initial: initial, hasProvider: true, hasCustom: !!custom };
    return { mode: 'letter', url: '', url2x: '', initial: initial, hasProvider: !!provider, hasCustom: !!custom };
  }
  /* شكل المستخدم اللي بنحفظه في الجلسة وفي st.user — الاسم والصورة جاهزين للعرض */
  function userFrom(u) {
    if (!u || !u.id) return null;
    return { id: u.id, email: u.email || '', name: nameOf(u), avatar: avatarOf(u) };
  }
  function storeFromAuth(data) {
    var s = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: data.expires_at || (Math.floor(Date.now() / 1000) + (data.expires_in || 3600)),
      user: data.user ? userFrom(data.user) : null
    };
    writeSession(s);
    st.user = s.user;
    st.meta = (data.user && data.user.user_metadata) || {};
    return s;
  }
  function refreshSession() {
    var s = readSession();
    if (!s) return Promise.resolve(null);
    return api('/auth/v1/token?grant_type=refresh_token', {
      method: 'POST', body: { refresh_token: s.refresh_token }
    }).then(function (data) {
      return storeFromAuth(data);
    }).catch(function (e) {
      if (e.status === 400 || e.status === 401 || e.status === 403) clearSession();
      return null;
    });
  }
  function withSession() {
    var s = readSession();
    if (!s) return Promise.resolve(null);
    var now = Math.floor(Date.now() / 1000);
    if (s.expires_at && s.expires_at - 60 > now) return Promise.resolve(s);
    return refreshSession();
  }

  /* ---------- لينكات الإيميل (تأكيد الحساب / باسورد جديد) ----------
     سوبابيز بترجّع اللينك على شكل #access_token=...&refresh_token=...&type=recovery
     فبنقراه قبل الراوتر، بنحفظ الجلسة، وبننضّف العنوان. */
  function consumeUrlAuth() {
    var raw = String(location.hash || '').replace(/^#/, '') + '&' + String(location.search || '').replace(/^\?/, '');
    if (raw.indexOf('access_token=') === -1) return false;
    var q = {};
    raw.split('&').forEach(function (part) {
      var i = part.indexOf('=');
      if (i < 1) return;
      var k = part.slice(0, i), v = part.slice(i + 1).replace(/\+/g, ' ');
      try { q[decodeURIComponent(k)] = decodeURIComponent(v); } catch (e) {}
    });
    if (!q.access_token) return false;
    var exp = parseInt(q.expires_in, 10);
    writeSession({
      access_token: q.access_token,
      refresh_token: q.refresh_token || '',
      expires_at: Math.floor(Date.now() / 1000) + (isNaN(exp) ? 3600 : exp),
      user: null
    });
    var type = String(q.type || '');
    if (type === 'recovery') {
      st.recovery = true;
    } else if (type === 'signup' || type === 'email_change') {
      st.note = 'إيميلك اتأكد وانت داخل بحسابك.';
    } else {
      st.note = 'انت داخل بحسابك.';
    }
    try { history.replaceState(null, '', location.pathname + '#/account'); } catch (e) {}
    return true;
  }

  function loadUser() {
    var s = readSession();
    if (!s || !s.access_token) return Promise.resolve(null);
    return api('/auth/v1/user', { token: s.access_token }).then(function (u) {
      if (!u || !u.id) return null;
      s.user = userFrom(u);
      st.meta = u.user_metadata || {};
      writeSession(s);
      st.user = s.user;
      return st.user;
    }).catch(function () { return null; });
  }

  /* ---------- المزامنة ---------- */
  function readLocal() {
    var out = {};
    SYNC_KEYS.forEach(function (k) {
      var raw = null;
      try { raw = localStorage.getItem(k); } catch (e) {}
      if (!raw) return;
      try {
        var p = JSON.parse(raw);
        out[k] = (p && typeof p === 'object' && p[ENVELOPE]) ? p.data : p;
      } catch (e) {}
    });
    return out;
  }
  function writeLocal(map) {
    if (!map) return;
    st.syncing = true;
    try {
      Object.keys(map).forEach(function (k) {
        if (SYNC_KEYS.indexOf(k) === -1) return;
        if (map[k] === null || map[k] === undefined) return;
        try { localStorage.setItem(k, JSON.stringify({ __volthub: 2, t: Date.now(), data: map[k] })); } catch (e) {}
      });
    } finally { st.syncing = false; }
  }
  /* ---------- صاحب البيانات اللي على الجهاز ----------
     كل التقدم على الجهاز ليه صاحب واحد: إما «guest» (جهاز من غير حساب)
     أو user_id. ده اللي بيمنع إن بيانات حساب ترفع على حساب تاني. */
  var OWNER_KEY = 'volthub.owner.v1';
  var SNAP_PREFIX = 'volthub.snapshot.';

  function ownerKeyExists() {
    try { return !!localStorage.getItem(OWNER_KEY); } catch (e) { return false; }
  }
  function ownerGet() {
    try {
      var v = JSON.parse(localStorage.getItem(OWNER_KEY) || 'null');
      return (v && v.id) ? String(v.id) : 'guest';
    } catch (e) { return 'guest'; }
  }
  function ownerSet(id) {
    st.owner = id || 'guest';
    try { localStorage.setItem(OWNER_KEY, JSON.stringify({ id: st.owner, t: Date.now() })); } catch (e) {}
  }
  /* بيمسح مفاتيح التقدم المحلية بس (مش إعدادات الجهاز ولا مفاتيح ثانية) */
  function clearSynced() {
    st.syncing = true;
    try {
      SYNC_KEYS.forEach(function (k) {
        try { localStorage.removeItem(k); localStorage.removeItem(k + '.bak'); } catch (e) {}
      });
    } finally { st.syncing = false; }
  }
  /* نسخة من تقدم الحساب بتتحفظ على الجهاز قبل الخروج، عشان لو رجع
     من غير نت يلاقي تقدمه زي ما هو */
  function snapshotSave(uid) {
    if (!uid) return;
    try {
      localStorage.setItem(SNAP_PREFIX + uid, JSON.stringify({ t: Date.now(), data: readLocal() }));
    } catch (e) {}
  }
  function snapshotLoad(uid) {
    try {
      var v = JSON.parse(localStorage.getItem(SNAP_PREFIX + uid) || 'null');
      return (v && v.data) ? v.data : null;
    } catch (e) { return null; }
  }
  /* ---------- معرّف اللاعب: بيتولد مرة واحدة على صف الحساب ----------
     نفس الحساب = نفس المعرّف على أي جهاز وفي أي دخول. الجهاز بيحتفظ
     بنسخة محلية عشان الكارت يترسم قبل ما الشبكة ترد، والنسخة بتتشال
     مع الخروج عشان معرّف حساب ما يفضلش معروض على جهاز زائر. */
  var MEMBER_KEY = 'volthub.member.account.v1';
  var SWAP_KEY = 'volthub.idswap.pending.v1';
  var GUEST_SNAP = 'volthub.guest.snapshot.v1';
  var M_ID = /^VH-[A-Z0-9]{3,4}-[A-Z0-9]{4}$/;
  var M_ALPHA = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

  function memberCacheGet(uid) {
    try {
      var v = JSON.parse(localStorage.getItem(MEMBER_KEY) || 'null');
      if (v && v.uid === uid && M_ID.test(String(v.id || ''))) return String(v.id);
    } catch (e) {}
    return null;
  }
  function memberCacheSet(uid, id) {
    st.memberId = id || null;
    try {
      if (id) localStorage.setItem(MEMBER_KEY, JSON.stringify({ uid: uid, id: id, t: Date.now() }));
      else localStorage.removeItem(MEMBER_KEY);
    } catch (e) {}
  }
  function memberCacheClear() { st.memberId = null; try { localStorage.removeItem(MEMBER_KEY); } catch (e) {} }

  function memberTag(name, email) {
    /* الاسم الأول (لو لاتيني)، وبعده الجزء اللي قبل @ في الإيميل.
       الاسم العربي مش بيطلع منه حروف لاتينية، فبنرجع للإيميل. */
    var srcs = [String(name || ''), String(email || '').split('@')[0] || ''];
    for (var s = 0; s < srcs.length; s++) {
      var src = srcs[s], out = '';
      for (var i = 0; i < src.length && out.length < 3; i++) {
        var c = src.charAt(i).toUpperCase();
        if (/[A-Z0-9]/.test(c)) out += c;
      }
      if (out) return out;
    }
    return 'USR';
  }
  function newMemberId(name, email) {
    var buf = [];
    try {
      var u = new Uint8Array(4);
      (window.crypto || window.msCrypto).getRandomValues(u);
      for (var i = 0; i < 4; i++) buf.push(u[i]);
    } catch (e) {
      for (var j = 0; j < 4; j++) buf.push(Math.floor(Math.random() * 256));
    }
    var tail = '';
    for (var k = 0; k < 4; k++) tail += M_ALPHA[buf[k] % M_ALPHA.length];
    return 'VH-' + memberTag(name, email) + '-' + tail;
  }

  /* المعرّف اللي الكارت كان بيعرضه قبل ما نعتمد معرّف الحساب */
  function shownDeviceId() {
    try {
      if (window.VHIdentity && typeof window.VHIdentity.memberId === 'function') return String(window.VHIdentity.memberId() || '');
    } catch (e) {}
    return '';
  }
  function adoptMember(uid, id) {
    var clean = String(id || '').toUpperCase();
    if (!M_ID.test(clean)) return null;
    var prev = shownDeviceId();
    var had = memberCacheGet(uid);
    memberCacheSet(uid, clean);
    /* التبديل بيحصل مرة واحدة، وبيتقال في سطر واحد جنب بانر الدمج */
    if (!had && prev && prev !== clean) {
      try { localStorage.setItem(SWAP_KEY, JSON.stringify({ uid: uid, from: prev, to: clean, t: Date.now() })); } catch (e) {}
    }
    emit();
    return clean;
  }

  function ensureMemberId() {
    return withSession().then(function (s) {
      if (!s || !s.user) return null;
      var uid = s.user.id;
      var cached = memberCacheGet(uid);
      if (cached) { st.memberId = cached; emit(); return cached; }
      var sel = '/rest/v1/' + TABLE + '?select=member_id&user_id=eq.' + encodeURIComponent(uid);
      return api(sel, { token: s.access_token }).then(function (rows) {
        var row = rows && rows[0];
        if (!row) {
          var fresh = newMemberId(s.user.name, s.user.email);
          return api('/rest/v1/' + TABLE + '?on_conflict=user_id', {
            method: 'POST', token: s.access_token,
            headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
            body: [{ user_id: uid, data: readLocal(), member_id: fresh, updated_at: new Date().toISOString() }]
          }).then(function (res) {
            return adoptMember(uid, (res && res[0] && res[0].member_id) || fresh);
          });
        }
        if (row.member_id) return adoptMember(uid, row.member_id);
        /* صف قديم من غير معرّف: بنكتبه بشرط إنه لسه فاضي — أول جهاز بيفوز */
        var want = newMemberId(s.user.name, s.user.email);
        return api('/rest/v1/' + TABLE + '?user_id=eq.' + encodeURIComponent(uid) + '&member_id=is.null', {
          method: 'PATCH', token: s.access_token,
          headers: { Prefer: 'return=representation' },
          body: { member_id: want }
        }).then(function (res) {
          if (res && res[0] && res[0].member_id) return adoptMember(uid, res[0].member_id);
          return api(sel, { token: s.access_token }).then(function (r2) {
            return adoptMember(uid, (r2 && r2[0] && r2[0].member_id) || want);
          });
        });
      });
    }).catch(function () { return null; });   /* الشبكة وقعت: الكارت يفضل على معرّف الجهاز */
  }

  function guestSnapSave() {
    try { localStorage.setItem(GUEST_SNAP, JSON.stringify({ t: Date.now(), data: readLocal() })); } catch (e) {}
  }
  function guestSnapLoad() {
    try {
      var v = JSON.parse(localStorage.getItem(GUEST_SNAP) || 'null');
      return (v && v.data) ? v.data : null;
    } catch (e) { return null; }
  }

  /* ملخص صغير بيتعرض للمستخدم وقت التعارض */
  function localSummary(map) {
    var m = map || {};
    var prog = m['volthub.roadmaps.progress.v1'] || {};
    var steps = 0;
    Object.keys(prog).forEach(function (f) {
      var row = prog[f] || {};
      steps += Object.keys(row).filter(function (k) { return row[k]; }).length;
    });
    return { steps: steps, xp: Number((m['volthub.xp.v1'] || {}).total) || 0 };
  }

  function hasLocal() {
    var d = readLocal();
    return Object.keys(d).some(function (k) {
      var v = d[k];
      if (v == null) return false;
      if (typeof v === 'object') return Object.keys(v).length > 0;
      return true;
    });
  }

  function pushAll() {
    return withSession().then(function (s) {
      if (!s || !s.user) return null;
      /* مفيش رفع قبل ما أول مزامنة تحسم، ومفيش رفع لبيانات حساب تاني */
      if (st.hold) return null;
      var own = ownerGet();
      if (own !== 'guest' && own !== s.user.id) return null;
      return api('/rest/v1/' + TABLE + '?on_conflict=user_id', {
        method: 'POST',
        token: s.access_token,
        headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: [{ user_id: s.user.id, data: readLocal(), updated_at: new Date().toISOString() }]
      }).then(function () {
        st.lastSync = Date.now();
        return true;
      });
    });
  }

  function pullAll() {
    return withSession().then(function (s) {
      if (!s || !s.user) return false;
      return api('/rest/v1/' + TABLE + '?select=data&user_id=eq.' + encodeURIComponent(s.user.id), {
        token: s.access_token
      }).then(function (rows) {
        var data = (rows && rows[0] && rows[0].data) || null;
        if (!data || !Object.keys(data).length) return false;
        writeLocal(data);
        st.lastSync = Date.now();
        return true;
      });
    });
  }

  /* ============================================================
     أول مزامنة بعد الدخول — القاعدة اللي بنمشي عليها:
     ١) تقدم الجهاز ليه صاحب: «guest» أو حساب معيّن.
     ٢) حساب جديد فاضي + جهاز فيه شغل الزائر → بنرفع شغل الزائر عليه.
     ٣) حساب فيه بيانات + جهاز فيه شغل مختلف → مفيش استبدال قبل ما
        المستخدم يختار (st.conflict)، والافتراضي إن تقدم الحساب هو اللي يفضل.
     ٤) بيانات حساب تاني على نفس الجهاز مبتترفعش على حساب جديد أبدًا.
     ============================================================ */
  /* أول مزامنة بتحسم مين صاحب البيانات، وبعدها بنعتمد معرّف الحساب.
     المعرّف بيتطلب دايمًا في الآخر، نجحت المزامنة أو فشلت، عشان الكارت
     ما يفضلش على معرّف الجهاز لمجرد إن الشبكة وقعت. */
  function firstSync() {
    return firstSyncCore().then(ensureMemberId, ensureMemberId);
  }

  function firstSyncCore() {
    st.busy = true; st.hold = true; st.conflict = null; emit();
    return withSession().then(function (s) {
      if (!s || !s.user) { st.busy = false; st.hold = false; emit(); return; }
      var uid = s.user.id;
      var owner = ownerGet();
      /* تقدم الزائر بيتحفظ قبل أي دمج، عشان لو خرج من الحساب يرجع يلاقي
         شغله اللي كان على الجهاز قبل الدخول — من غير ما يشوف تقدم الحساب. */
      if (owner === 'guest' && hasLocal()) guestSnapSave();
      return api('/rest/v1/' + TABLE + '?select=data&user_id=eq.' + encodeURIComponent(uid), {
        token: s.access_token
      }).then(function (rows) {
        var remote = (rows && rows[0] && rows[0].data) || null;
        var remoteHas = !!(remote && Object.keys(remote).length);
        var localHas = hasLocal();

        /* (٤) الجهاز ده كان عليه حساب تاني */
        if (owner !== 'guest' && owner !== uid) {
          var snapForeign = snapshotLoad(uid);
          if (remoteHas) {
            writeLocal(remote);
            ownerSet(uid);
            st.hold = false; st.busy = false;
            ok('نزّلنا تقدم حسابك.');
            setTimeout(function () { location.reload(); }, 700);
            return;
          }
          /* الحساب فاضي: منسوّيش بيانات حساب تاني عليه.
             بنحفظ نسخة من تقدم صاحب الجهاز القديم قبل ما نمسحه. */
          snapshotSave(owner);
          clearSynced();
          ownerSet(uid);
          if (snapForeign) writeLocal(snapForeign);
          st.hold = false; st.busy = false;
          ok('الحساب جاهز. كان على الجهاز تقدم حساب تاني، شلناه من هنا وهو محفوظ على حسابه.');
          emit();
          return;
        }

        /* (٢) حساب فاضي */
        if (!remoteHas) {
          if (!localHas) {
            ownerSet(uid);
            st.hold = false; st.busy = false;
            ok('حسابك جاهز، ابدأ من أي مسار.');
            emit();
            return;
          }
          ownerSet(uid);
          st.hold = false;
          return pushAll().then(function () {
            st.busy = false;
            ok('تقدمك اللي على الجهاز اترفع على حسابك.');
            emit();
          });
        }

        /* (٣) الحساب فيه بيانات + الزائر عنده شغل تاني.
           لو الرقمين نفس الرقم مفيش حاجة تتختار — بنكمّل من غير بانر. */
        if (owner === 'guest' && localHas) {
          var L = localSummary(readLocal()), R = localSummary(remote);
          if (L.xp !== R.xp || L.steps !== R.steps) {
            st.conflict = { local: L, remote: R, at: Date.now() };
            st.busy = false;
            st.hold = true;
            st.note = 'الحساب ده فيه تقدم، والجهاز فيه تقدم تاني. اختار تحتفظ بإيه.';
            emit();
            return;
          }
        }

        return pullAll().then(function (applied) {
          ownerSet(uid);
          st.hold = false; st.busy = false;
          if (applied) {
            ok('نزّلنا تقدمك من حسابك.');
            setTimeout(function () { location.reload(); }, 700);
          } else { emit(); }
        });
      });
    }).catch(function (e) {
      st.hold = false; st.busy = false;
      if (e.status === 404 || (e.payload && e.payload.code === 'PGRST205')) {
        fail('جدول user_progress لسه مش موجود في Supabase، محتاج تشغّل الـSQL اللي في README-ACCOUNTS.');
      } else if (e.status === 401 || e.status === 403) {
        fail('السيرفر رفض القراءة، اتأكد من الـRLS والصلاحيات (GRANT) للجدول.');
      } else {
        fail(arabicError(e.payload, e.status));
      }
    });
  }

  /* قرار المستخدم لما الجهاز والحساب فيهم تقدم مختلف */
  function resolveConflict(choice) {
    if (!st.conflict) return Promise.resolve(false);
    st.busy = true; emit();
    return withSession().then(function (s) {
      if (!s || !s.user) { st.busy = false; st.conflict = null; st.hold = false; emit(); return false; }
      var uid = s.user.id;
      if (choice === 'device') {
        ownerSet(uid);
        st.conflict = null; st.hold = false;
        return pushAll().then(function () {
          st.busy = false;
          ok('رفعنا تقدم الجهاز على حسابك.');
          setTimeout(function () { location.reload(); }, 700);
          return true;
        });
      }
      /* الافتراضي: تقدم الحساب هو اللي يفضل، وتقدم الجهاز بيتشال */
      return pullAll().then(function () {
        ownerSet(uid);
        st.conflict = null; st.hold = false; st.busy = false;
        ok('احتفظنا بتقدم حسابك.');
        setTimeout(function () { location.reload(); }, 700);
        return true;
      });
    }).catch(function (e) {
      st.busy = false;
      fail(arabicError(e.payload, e.status));
      return false;
    });
  }

  function schedulePush() {
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(function () {
      pushTimer = null;
      if (st.hold) return;
      pushAll().then(function () { emit(); }).catch(function (e) {
        st.error = arabicError(e.payload, e.status); emit();
      });
    }, 2500);
  }

  function hookStorage() {
    if (window.__vhStorageHooked) return;
    window.__vhStorageHooked = true;
    try {
      var proto = window.Storage && window.Storage.prototype;
      if (!proto || !proto.setItem) return;
      var orig = proto.setItem;
      proto.setItem = function (k, v) {
        var out = orig.apply(this, arguments);
        try {
          if (!st.syncing && st.user && k.indexOf('volthub.') === 0 &&
              k.indexOf('.bak') === -1 && k !== SESSION_KEY &&
              SYNC_KEYS.indexOf(k) !== -1) schedulePush();
        } catch (e) {}
        return out;
      };
    } catch (e) {}
  }

  /* ---------- الإجراءات ---------- */
  function signUp(email, pass, name) {
    st.busy = true; st.error = ''; st.note = ''; st.needsConfirm = false; emit();
    var nm = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    var body = { email: String(email || '').trim(), password: pass };
    if (nm) body.data = { full_name: nm };
    return api('/auth/v1/signup', { method: 'POST', body: body })
      .then(function (data) {
        if (data && data.access_token) {
          storeFromAuth(data);
          return firstSync();
        }
        st.needsConfirm = true;
        ok('بعتنالك إيميل تأكيد، اضغط اللينك اللي فيه وبعدها ادخل.');
      })
      .catch(function (e) { fail(arabicError(e.payload, e.status)); });
  }

  function signIn(email, pass) {
    st.busy = true; st.error = ''; st.note = ''; st.needsConfirm = false; emit();
    return api('/auth/v1/token?grant_type=password', {
      method: 'POST', body: { email: String(email || '').trim(), password: pass }
    }).then(function (data) {
      storeFromAuth(data);
      return firstSync();
    }).catch(function (e) {
      var code = (e.payload && (e.payload.error_code || e.payload.code)) || '';
      if (String(code) === 'email_not_confirmed') st.needsConfirm = true;
      fail(arabicError(e.payload, e.status));
    });
  }

  function signOutUser() {
    st.busy = true; emit();
    return withSession().then(function (s) {
      if (s && s.access_token) {
        return api('/auth/v1/logout', { method: 'POST', token: s.access_token }).catch(function () {});
      }
    }).then(function () {
      var uid = st.user && st.user.id;
      /* بنحفظ نسخة من تقدم الحساب على الجهاز قبل ما نمسح، عشان لو رجع
         من غير نت يلاقيه. بعد كده الجهاز بيرجع «زائر» نضيف: مفيش حد
         تاني يشوف تقدم صاحب الحساب. */
      if (uid) snapshotSave(uid);
      clearSession();
      clearSynced();
      /* نتايج الألعاب بتتحفظ في البلوب، بس مفاتيحها الخام على الجهاز
         لازم تتمسح كمان، وإلا اللي يدخل بعدك يشوف نتايجك. */
      try { if (window.VHGameSave && window.VHGameSave.clearAll) window.VHGameSave.clearAll(); } catch (e) {}
      /* تقدم الزائر اللي كان قبل الدخول بيرجع للجهاز. تقدم الحساب لأ. */
      var g = guestSnapLoad();
      if (g) writeLocal(g);
      /* معرّف الحساب بيتشال من الجهاز: بعد الخروج الجهاز زائر بمعرّفه المحلي */
      memberCacheClear();
      try { localStorage.removeItem(SWAP_KEY); } catch (e) {}
      try { if (window.VHIdentity && window.VHIdentity.resetMemberId) window.VHIdentity.resetMemberId(); } catch (e) {}
      ownerSet('guest');
      st.user = null;
      st.meta = {};
      st.conflict = null;
      st.hold = false;
      ok('خرجت من الحساب. تقدمك محفوظ على حسابك، والجهاز رجع زي أول مرة.');
      emit();
      setTimeout(function () { location.reload(); }, 700);
    });
  }

  function resetPassword(email) {
    st.busy = true; st.error = ''; emit();
    return api('/auth/v1/recover', { method: 'POST', body: { email: String(email || '').trim() } })
      .then(function () { ok('بعتنالك إيميل لإعادة تعيين الباسورد.'); })
      .catch(function (e) { fail(arabicError(e.payload, e.status)); });
  }

  function updatePassword(pass) {
    st.busy = true; st.error = ''; st.note = ''; emit();
    return withSession().then(function (s) {
      if (!s) { var e0 = new Error('no session'); e0.status = 401; throw e0; }
      return api('/auth/v1/user', { method: 'PUT', token: s.access_token, body: { password: String(pass || '') } });
    }).then(function () {
      st.recovery = false;
      st.needsConfirm = false;
      st.busy = false;
      ok('اتغيّر الباسورد، انت داخل بحسابك.');
      return firstSync();
    }).catch(function (e) { fail(arabicError(e.payload, e.status)); });
  }

  function cancelRecovery() {
    st.recovery = false;
    return signOutUser();
  }

  /* ============================================================
     البروفايل: الاسم والصورة
     كل حاجة هنا بتعدّل user_metadata عن طريق PUT /auth/v1/user.
     بنبعت الميتاداتا كاملة (القديمة + الجديدة) عشان ما نضيّعش
     بيانات جوجل/GitHub اللي سوبابيز حطتها وقت الدخول.
     ============================================================ */
  function notSignedIn() { var e = new Error('no session'); e.status = 401; return e; }

  function metaPatch(patch) {
    var out = {};
    Object.keys(st.meta || {}).forEach(function (k) { out[k] = st.meta[k]; });
    Object.keys(patch || {}).forEach(function (k) {
      if (patch[k] === null || patch[k] === undefined) delete out[k];
      else out[k] = patch[k];
    });
    return out;
  }

  /* بتبعت تعديل واحد للميتاداتا وبتحدّث المستخدم اللي في الذاكرة والجلسة */
  function saveMeta(patch, note) {
    st.busy = true; st.error = ''; st.note = ''; emit();
    return withSession().then(function (s) {
      if (!s || !s.user) throw notSignedIn();
      return api('/auth/v1/user', { method: 'PUT', token: s.access_token, body: { data: metaPatch(patch) } });
    }).then(function (u) {
      if (u && u.id) {
        st.meta = u.user_metadata || metaPatch(patch);
        st.user = userFrom(u);
      } else if (st.user) {
        st.meta = metaPatch(patch);
        st.user = userFrom({ id: st.user.id, email: st.user.email, user_metadata: st.meta });
      }
      var s = readSession();
      if (s && st.user) { s.user = st.user; writeSession(s); }
      ok(note || 'اتحفظ.');
      return true;
    }).catch(function (e) { fail(profileError(e)); return false; });
  }

  /* الاسم اللي المستخدم بيكتبه — بيحل مكان أي اسم جاي من جوجل/GitHub */
  function setName(name) {
    var nm = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    if (!nm) { fail('اكتب اسمك الأول.'); return Promise.resolve(false); }
    if (nm === nameOf({ user_metadata: st.meta })) { ok('الاسم زي ما هو.'); return Promise.resolve(true); }
    /* full_name هو اللي بيتعرض، وcustom_name بيفضل محفوظ لو المزوّد كتب فوق الأول */
    return saveMeta({ full_name: nm, custom_name: nm }, 'الاسم اتحدّث.');
  }

  /* تبديل الصورة بين: صورة الحساب الأصلية / اللي رفعها / الحرف الأول */
  function setAvatarMode(mode) {
    mode = (mode === 'custom' || mode === 'letter') ? mode : 'provider';
    var m = st.meta || {};
    var provider = String(m.avatar_provider_url || '').trim();
    var custom = String(m.avatar_custom_url || '').trim();
    var current = String(m.avatar_url || m.picture || '').trim();
    var patch = { avatar_mode: mode };
    if (mode === 'custom') {
      if (!custom) { fail('مفيش صورة رفعتها لسه، اختار صورة الأول.'); return Promise.resolve(false); }
      patch.avatar_url = custom;
      if (!provider && current && current !== custom) patch.avatar_provider_url = current;
    } else if (mode === 'provider') {
      if (!provider) provider = (current && current !== custom) ? current : '';
      if (!provider) { fail('الحساب ده مالوش صورة أصلية، تقدر ترفع صورة أو تسيب الحرف.'); return Promise.resolve(false); }
      patch.avatar_provider_url = provider;
      patch.avatar_url = provider;
    } else if (!provider && current && current !== custom) {
      patch.avatar_provider_url = current;
    }
    return saveMeta(patch, mode === 'letter' ? 'الصورة اتشالت، اسمك بيظهر بحرفه.' :
      (mode === 'custom' ? 'رجّعنا صورتك اللي رفعتها.' : 'رجّعنا صورة حسابك الأصلية.'));
  }

  /* ---------- الرفع على Supabase Storage ----------
     الباكت «avatars» عام للقراءة، والكتابة لصاحب الصورة بس (سياسة على
     الفولدر اللي اسمه نفس user_id)، فبنرفع بجلسة المستخدم نفسه. */
  var BUCKET = 'avatars';

  function objectPath(path) {
    return path.split('/').map(function (p) { return encodeURIComponent(p); }).join('/');
  }
  function publicUrl(path) {
    return URL_BASE + '/storage/v1/object/public/' + BUCKET + '/' + objectPath(path);
  }

  function storagePut(token, path, blob) {
    return fetch(URL_BASE + '/storage/v1/object/' + BUCKET + '/' + objectPath(path), {
      method: 'POST',
      headers: {
        apikey: KEY,
        Authorization: 'Bearer ' + token,
        'Content-Type': 'image/jpeg',
        'x-upsert': 'false'
      },
      body: blob,
      cache: 'no-store'
    }).then(function (r) {
      return r.text().then(function (txt) {
        var data = null;
        try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = null; }
        if (!r.ok) {
          var err = new Error((data && (data.message || data.error)) || ('HTTP ' + r.status));
          err.payload = data; err.status = r.status;
          throw err;
        }
        return data;
      });
    });
  }

  /* بنمسح الصور القديمة بعد ما الجديدة تنجح — لو فشل مش مشكلة */
  function storageRemove(token, paths) {
    if (!paths || !paths.length) return Promise.resolve(null);
    return fetch(URL_BASE + '/storage/v1/object/' + BUCKET, {
      method: 'DELETE',
      headers: { apikey: KEY, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prefixes: paths })
    }).then(function (r) { return r.text(); }).catch(function () { return null; });
  }

  /* 401/403 هنا معناها الجلسة خلصت، مش باسورد غلط */
  function profileError(e) {
    if (e && (e.status === 401 || e.status === 403)) return 'جلسة الدخول خلصت، اعمل تسجيل خروج وادخل تاني.';
    return arabicError(e && e.payload, e && e.status);
  }

  function avatarError(e) {
    var msg = String((e.payload && (e.payload.message || e.payload.error || e.payload.code)) || e.message || '');
    if (/bucket not found/i.test(msg)) return 'باكت الصور «avatars» مش موجود في Supabase. اعمل الباكت الأول (public) وشغّل السياسات.';
    if (/row-level security|new row violates|not authorized|unauthorized|permission/i.test(msg)) {
      return 'سوبابيز رفضت الرفع. اتأكد إن سياسات الـavatars بتسمح للمستخدم يرفع/يعدّل/يمسح في فولدره هو بس.';
    }
    if (/too large|payload too large|maximum allowed size/i.test(msg)) return 'الصورة كبيرة على الرفع، جرّب صورة أصغر.';
    if (/mime|content type/i.test(msg)) return 'نوع الملف مش مسموح في الباكت (لازم jpg أو png أو webp).';
    return profileError(e);
  }

  /* الصورة بتوصل هنا جاهزة: مربع ١٢٨ ونسخة ٢٥٦ للريتينا */
  function uploadAvatar(small, big) {
    if (!small) { fail('اختار صورة الأول.'); return Promise.resolve(false); }
    st.busy = true; st.error = ''; st.note = ''; emit();
    var oldPaths = [];
    return withSession().then(function (s) {
      if (!s || !s.user) throw notSignedIn();
      var uid = s.user.id;
      var stamp = Date.now();
      var p1 = uid + '/avatar-' + stamp + '.jpg';
      var p2 = uid + '/avatar-' + stamp + '@2x.jpg';
      var marker = '/object/public/' + BUCKET + '/';
      [String((st.meta || {}).avatar_custom_url || ''), String((st.meta || {}).avatar_url_2x || '')]
        .forEach(function (u) {
          var i = u.indexOf(marker);
          if (i !== -1) {
            var p = u.slice(i + marker.length);
            try { p = decodeURIComponent(p); } catch (e) {}
            if (p && oldPaths.indexOf(p) === -1) oldPaths.push(p);
          }
        });
      return storagePut(s.access_token, p1, small).then(function () {
        if (!big) return null;
        return storagePut(s.access_token, p2, big).catch(function () { return null; });
      }).then(function () {
        var url = publicUrl(p1);
        var patch = {
          avatar_mode: 'custom',
          avatar_custom_url: url,
          avatar_url: url,
          avatar_url_2x: big ? publicUrl(p2) : ''
        };
        var m = st.meta || {};
        if (!m.avatar_provider_url) {
          var orig = String(m.avatar_url || m.picture || '').trim();
          if (orig && orig !== url) patch.avatar_provider_url = orig;
        }
        return saveMeta(patch, 'صورتك اتحفظت.');
      }).then(function (good) {
        if (good && oldPaths.length) storageRemove(s.access_token, oldPaths);
        return good;
      });
    }).catch(function (e) {
      fail(avatarError(e));
      return false;
    });
  }

  function resetApp() {
    st.busy = true; emit();
    var cleared = 0;
    try {
      var keys = [];
      for (var i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i));
      keys.forEach(function (k) {
        if (!k || k.indexOf('volthub.') !== 0) return;
        if (KEEP_ON_RESET.indexOf(k) !== -1) return;
        try {
          localStorage.removeItem(k);
          localStorage.removeItem(k + '.bak');
          cleared++;
        } catch (e) {}
      });
    } catch (e) {}
    /* المفاتيح الخام للألعاب (vh.snake.best، bestScore، highscores…)
       مش بتبدأ بـvolthub. فبتتمسح من هنا. */
    try { if (window.VHGameSave && window.VHGameSave.clearAll) window.VHGameSave.clearAll(); } catch (e) {}
    var remote = Promise.resolve();
    if (st.user) {
      remote = withSession().then(function (s) {
        if (!s || !s.user) return null;
        return api('/rest/v1/' + TABLE + '?user_id=eq.' + encodeURIComponent(s.user.id), {
          method: 'PATCH', token: s.access_token,
          headers: { Prefer: 'return=minimal' },
          body: { data: {}, updated_at: new Date().toISOString() }
        });
      }).catch(function () {});
    }
    return remote.then(function () {
      st.busy = false;
      st.note = 'اتمسح ' + cleared + ' مفتاح، التطبيق رجع من الأول.';
      emit();
      setTimeout(function () { location.reload(); }, 500);
    });
  }

  /* ---------- الدخول بجوجل و GitHub (OAuth) ---------- */
  var OAUTH = {
    google:   { label: 'Google',   ar: 'جوجل' },
    github:   { label: 'GitHub',   ar: 'GitHub' }
  };
  var providers = null;

  /* بنسأل سوبابيز مرة واحدة: أنهي مزوّدين متفعّلين فعلاً */
  function providerState() {
    if (providers) return Promise.resolve(providers);
    return api('/auth/v1/settings').then(function (s) {
      providers = (s && s.external) || {};
      return providers;
    }).catch(function () { return null; });
  }

  function redirectTo() {
    var path = location.pathname;
    if (/\.[a-z0-9]+$/i.test(path)) path = path.replace(/[^\/]*$/, '');
    if (!path || path === '') path = '/';
    return location.origin + path;
  }

  function oauth(provider) {
    var meta = OAUTH[provider];
    if (!meta) return Promise.resolve(null);
    st.busy = true; st.error = ''; st.note = 'بنجهز التحويل لحساب ' + meta.ar + '…'; emit();
    return providerState().then(function (ext) {
      if (ext && ext[provider] !== true) {
        fail('الدخول بحساب ' + meta.ar + ' لسه مش متفعّل على السيرفر. فعّله من لوحة سوبابيز من قسم Sign In / Providers وبعدها جرّب تاني.');
        return null;
      }
      st.busy = false; emit();
      location.assign(URL_BASE + '/auth/v1/authorize?provider=' + encodeURIComponent(provider) +
        '&redirect_to=' + encodeURIComponent(redirectTo()));
      return null;
    }).catch(function (e) {
      fail(arabicError(e.payload, e.status));
      return null;
    });
  }

  /* ---------- التشغيل ---------- */
  function init() {
    if (started) return;
    started = true;
    hookStorage();
    if (!st.enabled) return;
    var cameFromLink = consumeUrlAuth() || linkConsumed;
    linkConsumed = false;
    var sess = readSession();
    /* الجلسة المحفوظة فيها الاسم والصورة من آخر مرة؛ بنسأل السيرفر برضه
       عشان لو الاسم/الصورة اتغيّروا من جهاز تاني يبانوا هنا. */
    var boot = sess ? loadUser() : Promise.resolve(null);
    boot.then(function () { return withSession(); }).then(function (s) {
      st.user = s && s.user ? s.user : null;
      /* جلسة محفوظة من قبل ما نضيف «صاحب البيانات»: بنعتبر التقدم اللي
         على الجهاز بتاع صاحب الجلسة (ده اللي كان بيحصل فعليًا قبل كده) */
      if (st.user && !ownerKeyExists()) ownerSet(st.user.id);
      st.ready = true;
      if (s) st.lastSync = Date.now();
      emit();
      /* رجع من لينك إيميل أو من جوجل/GitHub: نزامن أول مرة على طول */
      if (cameFromLink && st.user && !st.recovery) firstSync();
    }).catch(function () {
      st.ready = true;
      emit();
    });
  }

  /* بنقرا لينك الإيميل فورًا قبل ما الراوتر يشتغل، عشان ما نلخبطش العنوان.
     وبنسجّل إن اللينك اتقرا، لأن init() بتتنادى بعد كده والهاش بقى '#/account'
     — من غير العلامة دي أول مزامنة بعد الدخول مكانت بتحصلش خالص. */
  var linkConsumed = false;
  try { if (st.enabled) linkConsumed = consumeUrlAuth(); } catch (e) {}

  window.VHAuth = {
    init: init,
    isEnabled: function () { return st.enabled; },
    state: snapshot,
    onChange: function (fn) { listeners.push(fn); return function () { listeners = listeners.filter(function (f) { return f !== fn; }); }; },
    signUp: signUp,
    signIn: signIn,
    signOut: signOutUser,
    resetPassword: resetPassword,
    oauth: oauth,
    providerState: providerState,
    updatePassword: updatePassword,
    cancelRecovery: cancelRecovery,
    setName: setName,
    setAvatarMode: setAvatarMode,
    uploadAvatar: uploadAvatar,
    resetApp: resetApp,
    resolveConflict: resolveConflict,
    owner: ownerGet,
    memberId: function () { return st.memberId || memberCacheGet(ownerGet()) || ''; },
    idSwap: function () {
      try {
        var v = JSON.parse(localStorage.getItem(SWAP_KEY) || 'null');
        if (v && v.from && v.to && v.from !== v.to) return { from: String(v.from), to: String(v.to) };
      } catch (e) {}
      return null;
    },
    ackIdSwap: function () { try { localStorage.removeItem(SWAP_KEY); } catch (e) {} },
    refreshMemberId: function () { return ensureMemberId(); },
    syncNow: function () {
      st.busy = true; emit();
      return pushAll().then(function () { ok('اتزامن.'); })
        .catch(function (e) { fail(arabicError(e.payload, e.status)); });
    },
    isSyncing: function () { return !!st.syncing || !!pushTimer; }
  };
})();
