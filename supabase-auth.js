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
    'volthub.roadmaps.favorites.v1',
    'volthub.roadmaps.notes.v1',
    'volthub.roadmaps.recent.v1',
    'volthub.plan.v1',
    'volthub.activity.v1',
    'volthub.tools.cat.v1',
    'volthub.roadmaps.focus.v1',
    'volthub.roadmaps.game.v1'
  ];
  var KEEP_ON_RESET = ['volthub.ai.settings.v1'];
  var ENVELOPE = '__volthub';

  var st = {
    enabled: !!(URL_BASE && KEY),
    ready: false,
    busy: false,
    user: null,
    error: '',
    note: '',
    lastSync: 0,
    syncing: false,
    needsConfirm: false,
    recovery: false
  };
  var listeners = [];
  var pushTimer = null;
  var started = false;

  function emit() { listeners.forEach(function (fn) { try { fn(snapshot()); } catch (e) {} }); }
  function snapshot() {
    return {
      enabled: st.enabled, ready: st.ready, busy: st.busy,
      user: st.user ? { id: st.user.id, email: st.user.email, name: st.user.name || '' } : null,
      error: st.error, note: st.note, lastSync: st.lastSync, needsConfirm: st.needsConfirm,
      recovery: st.recovery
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
      user_not_found: 'مفيش حساب بالإيميل ده.'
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
  /* اسم المستخدم من بروفايل Supabase (بيجي من user_metadata: OAuth أو حقل الاسم وقت التسجيل) */
  function nameOf(u) {
    if (!u) return '';
    var m = u.user_metadata || {};
    var n = m.full_name || m.name || m.given_name || m.nickname || m.display_name || '';
    return String(n || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  }
  function storeFromAuth(data) {
    var s = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: data.expires_at || (Math.floor(Date.now() / 1000) + (data.expires_in || 3600)),
      user: data.user ? { id: data.user.id, email: data.user.email, name: nameOf(data.user) } : null
    };
    writeSession(s);
    st.user = s.user;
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
      s.user = { id: u.id, email: u.email || '', name: nameOf(u) };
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

  /* أول دخول: حساب فاضي → نرفع اللي على الجهاز (هجرة مرة واحدة).
     حساب فيه بيانات → ننزّلها على الجهاز ونعمل reload. */
  function firstSync() {
    st.busy = true; emit();
    return withSession().then(function (s) {
      if (!s || !s.user) { st.busy = false; emit(); return; }
      return api('/rest/v1/' + TABLE + '?select=data&user_id=eq.' + encodeURIComponent(s.user.id), {
        token: s.access_token
      }).then(function (rows) {
        var remote = (rows && rows[0] && rows[0].data) || null;
        var remoteHas = remote && Object.keys(remote).length > 0;
        if (!remoteHas) {
          if (!hasLocal()) { ok('حسابك جاهز، ابدأ من أي مسار.'); return; }
          return pushAll().then(function () { ok('تقدمك اللي على الجهاز اترفع على حسابك.'); });
        }
        return pullAll().then(function (applied) {
          if (applied) {
            ok('نزّلنا تقدمك من حسابك، الصفحة هتتحدّث.');
            setTimeout(function () { location.reload(); }, 700);
          } else { st.busy = false; emit(); }
        });
      });
    }).catch(function (e) {
      if (e.status === 404 || (e.payload && e.payload.code === 'PGRST205')) {
        fail('جدول user_progress لسه مش موجود في Supabase، محتاج تشغّل الـSQL اللي في README-ACCOUNTS.');
      } else if (e.status === 401 || e.status === 403) {
        fail('السيرفر رفض القراءة، اتأكد من الـRLS والصلاحيات (GRANT) للجدول.');
      } else {
        fail(arabicError(e.payload, e.status));
      }
    });
  }

  function schedulePush() {
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(function () {
      pushTimer = null;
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
      clearSession();
      st.user = null;
      ok('خرجت من الحساب. تقدمك على الجهاز زي ما هو.');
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
    var cameFromLink = consumeUrlAuth();
    var sess = readSession();
    var boot = (sess && !sess.user) ? loadUser() : Promise.resolve(null);
    boot.then(function () { return withSession(); }).then(function (s) {
      st.user = s && s.user ? s.user : null;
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

  /* بنقرا لينك الإيميل فورًا قبل ما الراوتر يشتغل، عشان ما نلخبطش العنوان. */
  try { if (st.enabled) consumeUrlAuth(); } catch (e) {}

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
    resetApp: resetApp,
    syncNow: function () {
      st.busy = true; emit();
      return pushAll().then(function () { ok('اتزامن.'); })
        .catch(function (e) { fail(arabicError(e.payload, e.status)); });
    },
    isSyncing: function () { return !!st.syncing || !!pushTimer; }
  };
})();
