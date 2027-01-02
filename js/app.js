/* ============================================================
   VoltHub Roadmaps — app.js
   الراوتر، الصفحات، البحث، التقدم، والملاحظات.
   ============================================================ */

(function () {
  'use strict';

  const D = window.VOLTHUB_DATA;
  const T = window.VOLTHUB_TOOLS;
  const app = document.getElementById('app');
  const K_PROGRESS = 'volthub.roadmaps.progress.v1';
  const K_NOTES = 'volthub.roadmaps.notes.v1';
  const K_DATES = 'volthub.roadmaps.dates.v1';
  const K_FOLLOWS = 'volthub.roadmaps.follows.v1';
  const K_ARCHIVED = 'volthub.roadmaps.archived.v1';
  const K_FOLLOW_NOTIFY = 'volthub.roadmaps.follownotify.v1';

  /* ---------- تخزين ---------- */
  const STORE_TAG = '__volthub';
  const STORE_V = 2;

  function storeRaw(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  /* بنقرا الشكل الجديد {__volthub:2,data:...} وبنقبل القديم الخام كمان،
     ولو الملف اتخرب بنرجع للنسخة الاحتياطية قبل ما نرجع للفاضي. */
  function load(key, fallback) {
    const raw = storeRaw(key);
    if (!raw) return fallback;
    let parsed = null;
    try { parsed = JSON.parse(raw); } catch (e) { parsed = null; }
    if (parsed == null) {
      const bak = storeRaw(key + '.bak');
      if (bak) { try { parsed = JSON.parse(bak); } catch (e2) { parsed = null; } }
    }
    if (parsed == null) return fallback;
    let data = parsed;
    if (parsed && typeof parsed === 'object' && parsed[STORE_TAG] === STORE_V) data = parsed.data;
    if (data == null) return fallback;
    if (fallback !== null && fallback !== undefined && typeof data !== typeof fallback) return fallback;
    return data;
  }

  function save(key, val) {
    const prev = storeRaw(key);
    const body = JSON.stringify({ __volthub: STORE_V, t: Date.now(), data: val });
    try {
      if (prev && prev.length < 300000) { try { localStorage.setItem(key + '.bak', prev); } catch (e0) { /* مش مشكلة */ } }
      localStorage.setItem(key, body);
      return true;
    } catch (e) {
      try { localStorage.setItem(key, body); return true; }
      catch (e2) { toast('الجهاز مش قادر يحفظ — المساحة اتملّت'); return false; }
    }
  }
  let progress = load(K_PROGRESS, {});
  /* مجالات بتتابعها + مجالات مؤرشفة. نفس شكل التخزين بتاع التقدم
     ({__volthub:2,t,data}) عشان تتنقل مع المزامنة زي أي مفتاح تاني. */
  let follows = load(K_FOLLOWS, {});
  if (!follows || typeof follows !== 'object' || Array.isArray(follows)) follows = {};
  let archived = load(K_ARCHIVED, {});
  if (!archived || typeof archived !== 'object' || Array.isArray(archived)) archived = {};
  /* ترحيل أرقام خطوات الأمن السيبراني بعد إصلاح تكرار الأرقام بين المرحلة 3 و4.
     المرحلة 4 بقت cyber:4:x (بتاخد نسخة من تقدم cyber:3:x القديم)،
     والمرحلة 5 بقت cyber:5:x (بتاخد نسخة من تقدم cyber:4:x القديم). بيحصل مرة واحدة. */
  try {
    const MK = 'volthub.migr.cyber-renumber.v1';
    if (!localStorage.getItem(MK)) {
      const cp = progress && progress.cyber;
      if (cp && typeof cp === 'object') {
        Object.keys(cp).forEach((k) => {
          const m = /^cyber:(\d+):(\d+)$/.exec(k);
          if (!m) return;
          const pi = +m[1], si = +m[2];
          if (pi === 4) { const nk = 'cyber:5:' + si; if (!cp[nk]) cp[nk] = cp[k]; }
          if (pi === 3 && si < 4) { const nk = 'cyber:4:' + si; if (!cp[nk]) cp[nk] = cp[k]; }
        });
        save(K_PROGRESS, progress);
      }
      localStorage.setItem(MK, '1');
    }
  } catch (e) {}
  /* ترحيل أرقام خطوات مجال اللغات بعد ما دخلت مرحلة «الطريقة» في المكان 2.
     كل مرحلة من 1 لـ 4 اتزحزحت خطوة، فالتقدم القديم languages:pi:si بينقل للرقم الجديد. بيحصل مرة واحدة. */
  try {
    const MK2 = 'volthub.migr.languages-method.v1';
    if (!localStorage.getItem(MK2)) {
      const lp = progress && progress.languages;
      if (lp && typeof lp === 'object') {
        [4, 3, 2, 1].forEach((pi) => {
          Object.keys(lp).forEach((k) => {
            const m = /^languages:(\d+):(\d+)$/.exec(k);
            if (!m || +m[1] !== pi) return;
            const nk = 'languages:' + (pi + 1) + ':' + m[2];
            if (!lp[nk]) lp[nk] = lp[k];
          });
        });
        save(K_PROGRESS, progress);
      }
      localStorage.setItem(MK2, '1');
    }
  } catch (e) {}
  // تواريخ المذاكرة: أول مرة تتعلّم فيها خطوة، وأول وآخر مرة تخلّص فيها وحدة.
  // متخزنة في مفتاح لوحدها عشان التقدم القديم اللي مالوش تواريخ يفضل زي ما هو.
  let studyDates = load(K_DATES, {});
  if (!studyDates || typeof studyDates !== 'object' || Array.isArray(studyDates)) studyDates = {};
  ['steps', 'fields', 'phases'].forEach(k => {
    if (!studyDates[k] || typeof studyDates[k] !== 'object' || Array.isArray(studyDates[k])) studyDates[k] = {};
  });

  /* ترحيل أرقام خطوات مجال الموشن جرافيك بعد ما دخلت مرحلة «الكينتيك تايب» في المكان ٣.
     المراحل من ٢ لـ ٤ اتزحزحت خطوة، فالتقدم المحفوظ motion:pi:si بينقل لرقمه الجديد
     (تواريخ المذاكرة كمان). بيحصل مرة واحدة. */
  try {
    const MK3 = 'volthub.migr.motion-ktype.v1';
    if (!localStorage.getItem(MK3)) {
      const mp = progress && progress.motion;
      if (mp && typeof mp === 'object') {
        [4, 3, 2].forEach((pi) => {
          Object.keys(mp).forEach((k) => {
            const m = /^motion:(\d+):(\d+)$/.exec(k);
            if (!m || +m[1] !== pi) return;
            const nk = 'motion:' + (pi + 1) + ':' + m[2];
            if (!mp[nk]) mp[nk] = mp[k];
            delete mp[k];
          });
        });
        save(K_PROGRESS, progress);
      }
      const sd = studyDates && studyDates.steps;
      if (sd && typeof sd === 'object') {
        [4, 3, 2].forEach((pi) => {
          Object.keys(sd).forEach((k) => {
            const m = /^motion:(\d+):(\d+)$/.exec(k);
            if (!m || +m[1] !== pi) return;
            const nk = 'motion:' + (pi + 1) + ':' + m[2];
            if (!sd[nk]) sd[nk] = sd[k];
            delete sd[k];
          });
        });
        save(K_DATES, studyDates);
      }
      localStorage.setItem(MK3, '1');
    }
  } catch (e) {}
  let notes = load(K_NOTES, {});
  const K_FAV = 'volthub.roadmaps.favorites.v1';
  const K_CHAL = 'volthub.roadmaps.challenges.v1';
  let favorites = load(K_FAV, []);
  if (!Array.isArray(favorites)) favorites = [];
  let challenges = load(K_CHAL, {});
  if (!challenges || typeof challenges !== 'object' || Array.isArray(challenges)) challenges = {};
  const K_AI = 'volthub.ai.settings.v1';
  let aiCfg = load(K_AI, { key: '', model: 'gemini-3.8-flash' });
  const K_RECENT = 'volthub.roadmaps.recent.v1';
  let recent = load(K_RECENT, []);
  if (!Array.isArray(recent)) recent = [];

  /* ---------- مساعدات ---------- */
  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const fieldById = (id) => D.fields.find(f => f.id === id);
  const allSteps = (field) => (field.phases || []).reduce((acc, p) => acc.concat(p.steps), []);
  const totalSteps = D.fields.reduce((n, f) => n + allSteps(f).length, 0);
  const totalCourses = D.fields.reduce((n, f) => n + (f.courses || []).length, 0);
  const totalBooks = D.fields.reduce((n, f) => n + (f.books || []).length, 0);

  function fieldProgress(field) {
    const steps = allSteps(field);
    const done = steps.filter(s => progress[field.id] && progress[field.id][s.id]).length;
    return { done, total: steps.length, pct: steps.length ? Math.round(done / steps.length * 100) : 0 };
  }
  // بيسجّل تواريخ حقيقية من ساعة الجهاز. مش بيعيد كتابة تاريخ موجود،
  // ومش بيخترع تاريخ لتقدم قديم اتعمل قبل الميزة دي — القديم بيفضل null.
  function recordStudyDates(fieldId, stepId, on) {
    const f = fieldById(fieldId);
    const now = new Date().toISOString();
    const st = studyDates.steps[fieldId] || (studyDates.steps[fieldId] = {});
    const fu = studyDates.fields[fieldId] || (studyDates.fields[fieldId] = { started_at: null, finished_at: null });
    if (on) {
      if (!st[stepId]) st[stepId] = now;
      if (!fu.started_at) fu.started_at = now;
    } else {
      delete st[stepId];
    }
    if (f) {
      const steps = allSteps(f);
      const doneAll = steps.length > 0 && steps.every(s => progress[fieldId] && progress[fieldId][s.id]);
      if (doneAll) { if (!fu.finished_at) fu.finished_at = now; }
      else fu.finished_at = null;
      const pu = studyDates.phases[fieldId] || (studyDates.phases[fieldId] = {});
      (f.phases || []).forEach((ph, i) => {
        const key = String(i);
        const rec = pu[key] || (pu[key] = { started_at: null, finished_at: null });
        const touched = (ph.steps || []).filter(s => progress[fieldId] && progress[fieldId][s.id]);
        if (!touched.length) { rec.started_at = null; rec.finished_at = null; return; }
        if (!rec.started_at) rec.started_at = now;
        if (touched.length === (ph.steps || []).length) { if (!rec.finished_at) rec.finished_at = now; }
        else rec.finished_at = null;
      });
    }
    save(K_DATES, studyDates);
  }

  function markDone(fieldId, stepId, on) {
    progress[fieldId] = progress[fieldId] || {};
    const was = !!(progress[fieldId] && progress[fieldId][stepId]);
    if (on) progress[fieldId][stepId] = 1; else delete progress[fieldId][stepId];
    save(K_PROGRESS, progress);
    /* كارت اللاعب بيقرا من نفس المفتاح ده — بنبلّغه إن فيه تغيير */
    try { window.dispatchEvent(new CustomEvent('vh:progress')); } catch (e) {}
    if (on !== was) {
      recordStudyDates(fieldId, stepId, on);
      bumpActivity(on ? 1 : -1);
      if (on) questRefreshIfVisible();
    }
  }


  /* ============================================================
     تابع مجال · أرشفة مجال · تصدير الخطة .ics · لينك خطة مشترك
     كلها على نفس التخزين المحلي ({__volthub:2,t,data}) وبتنزل مع المزامنة.
     ============================================================ */

  /* نسخة محتوى المنصة: بتتغيّر لما data.js يتحدّث بشكل كبير.
     البصمة = أعداد المحتوى + هاش أسماء الخطوات/الكورسات + النسخة دي. */
  const FOLLOW_CONTENT_V = '2026-12-20';

  function arDigits(n) {
    return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
  }

  /* ---------- أرشفة مجال ---------- */
  function isArchived(id) { return !!(archived && archived[id]); }
  function liveFields() { return D.fields.filter(f => !isArchived(f.id)); }

  function archiveField(f) {
    if (!f) return;
    archived[f.id] = { t: f.name, at: Date.now() };
    save(K_ARCHIVED, archived);
  }

  function restoreField(id) {
    if (!archived[id]) return;
    delete archived[id];
    save(K_ARCHIVED, archived);
  }

  /* ---------- تابع مجال ---------- */
  function fpHash(str) {
    let h = 2166136261;
    const t = String(str || '');
    for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36);
  }

  function fieldFingerprint(f) {
    const steps = allSteps(f);
    const libBooks = ((D.library || {})[f.id] || {}).books || [];
    const counts = {
      phases: (f.phases || []).length,
      steps: steps.length,
      courses: (f.courses || []).length,
      books: (f.books || []).length + libBooks.length,
      tools: (f.tools || []).length,
      videos: videosOf(f).length
    };
    const names = steps.map(x => x.title).join('\u0001') + '\u0002' +
      (f.courses || []).map(x => x.name).join('\u0001') + '\u0002' +
      (f.books || []).map(x => x.title).join('\u0001');
    return { c: counts, h: fpHash(names), v: FOLLOW_CONTENT_V };
  }

  function isFollowing(id) { return !!(follows && follows[id]); }

  function followField(f) {
    if (!f) return;
    follows[f.id] = { t: f.name, at: Date.now(), fp: fieldFingerprint(f), chg: null };
    save(K_FOLLOWS, follows);
  }

  function unfollowField(id) {
    if (!follows[id]) return;
    delete follows[id];
    save(K_FOLLOWS, follows);
  }

  /* صيغ الجمع العربي على قد اللي محتاجينه هنا */
  const FOLLOW_WORDS = {
    steps: ['خطوة جديدة', 'خطوتين جديدتين', n => arDigits(n) + ' خطوات جديدة', n => arDigits(n) + ' خطوة جديدة'],
    phases: ['مرحلة جديدة', 'مرحلتين جديدتين', n => arDigits(n) + ' مراحل جديدة', n => arDigits(n) + ' مرحلة جديدة'],
    courses: ['كورس جديد', 'كورسين جداد', n => arDigits(n) + ' كورسات جداد', n => arDigits(n) + ' كورس جديد'],
    books: ['كتاب جديد', 'كتابين جداد', n => arDigits(n) + ' كتب جديدة', n => arDigits(n) + ' كتاب جديد'],
    tools: ['أداة جديدة', 'أداتين جداد', n => arDigits(n) + ' أدوات جديدة', n => arDigits(n) + ' أداة جديدة'],
    videos: ['فيديو جديد', 'فيديوهين جداد', n => arDigits(n) + ' فيديوهات جديدة', n => arDigits(n) + ' فيديو جديد']
  };

  function pluralAr(key, n) {
    const w = FOLLOW_WORDS[key];
    if (!w || !n) return '';
    if (n === 1) return w[0];
    if (n === 2) return w[1];
    return (n >= 3 && n <= 10) ? w[2](n) : w[3](n);
  }

  /* «٤ خطوات جديدة · ٢ كورس جديد» — ولو الأعداد ما اتغيرتش بس المحتوى اتغيّر */
  function followChangeText(chg) {
    if (!chg) return '';
    const d = chg.d || {};
    const parts = [];
    ['steps', 'phases', 'courses', 'books', 'tools', 'videos'].forEach(k => {
      const n = d[k] || 0;
      if (n > 0) { const t = pluralAr(k, n); if (t) parts.push(t); }
    });
    if (!parts.length) return 'المحتوى اتحدّث في المسار';
    return parts.join(' · ');
  }

  function sameCounts(a, b) {
    const ka = Object.keys(a || {}), kb = Object.keys(b || {});
    if (ka.length !== kb.length) return false;
    for (let i = 0; i < ka.length; i++) { if ((a[ka[i]] || 0) !== (b[ka[i]] || 0)) return false; }
    return true;
  }

  let followCheckDone = false;
  let followToastShown = false;

  /* المقارنة بعد أول رسم (idle) — ومش بتقارن قبل ما JSON بتاع الأمن السيبراني
     يستقر، عشان ما يطلعش «جديد» وهمي من محتوى لسه بيوصل. */
  function checkFollows(tries) {
    if (followCheckDone) return;
    if (typeof cyberDataPending === 'number' && cyberDataPending > 0 && (tries || 0) < 40) {
      setTimeout(() => checkFollows((tries || 0) + 1), 150);
      return;
    }
    followCheckDone = true;
    let changed = 0;
    Object.keys(follows).forEach(id => {
      const f = fieldById(id);
      const st = follows[id];
      if (!f || !st) return;
      const now = fieldFingerprint(f);
      const prev = st.fp;
      if (!prev || !prev.c) { st.fp = now; return; }   /* أول مرة — مفيش مقارنة */
      if (prev.h === now.h && prev.v === now.v && sameCounts(prev.c, now.c)) return;
      const d = {};
      Object.keys(now.c).forEach(k => {
        const diff = (now.c[k] || 0) - ((prev.c || {})[k] || 0);
        if (diff > 0) d[k] = diff;
      });
      st.chg = { d: d, at: Date.now() };
      st.fp = now;
      changed++;
    });
    if (changed) { save(K_FOLLOWS, follows); updateFollowBadge(); }
  }

  function scheduleFollowCheck() {
    if (!Object.keys(follows).length) return;
    const run = () => { setTimeout(() => { try { checkFollows(0); } catch (e) {} }, 120); };
    if (window.requestIdleCallback) {
      try { window.requestIdleCallback(run, { timeout: 2500 }); return; } catch (e) {}
    }
    setTimeout(run, 1200);
  }

  function followPendingCount() {
    return Object.keys(follows).filter(id => follows[id] && follows[id].chg).length;
  }

  function updateFollowBadge() {
    const n = followPendingCount();
    const els = document.querySelectorAll('.vhx-nb, [data-follow-badge]');
    for (let i = 0; i < els.length; i++) {
      const el = els[i];
      if (n > 0) {
        el.textContent = n > 9 ? '+٩' : arDigits(n);
        el.classList.add('is-on');
        el.removeAttribute('hidden');
        el.setAttribute('aria-label', n + ' مجال فيهم جديد');
      } else {
        el.textContent = '';
        el.classList.remove('is-on');
        el.setAttribute('hidden', '');
        el.removeAttribute('aria-label');
      }
    }
  }

  function clearFollowChanges() {
    let any = false;
    Object.keys(follows).forEach(id => {
      const st = follows[id];
      if (st && st.chg) { st.chg = null; st.seenAt = Date.now(); any = true; }
    });
    if (any) { save(K_FOLLOWS, follows); updateFollowBadge(); }
  }

  function followNotifyOn() {
    try { return localStorage.getItem(K_FOLLOW_NOTIFY) === '1'; } catch (e) { return false; }
  }

  function setFollowNotify(on) {
    try { localStorage.setItem(K_FOLLOW_NOTIFY, on ? '1' : '0'); } catch (e) {}
  }

  /* إشعار المتصفح — بيتبعت بس لو المستخدم فعّله بنفسه والجديد لسه ما اتشافش */
  function maybeNotifyFollows() {
    if (!followNotifyOn()) return;
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    const pending = Object.keys(follows).filter(id => follows[id] && follows[id].chg);
    if (!pending.length) return;
    try {
      const names = pending.slice(0, 3).map(id => (follows[id].t || (fieldById(id) || {}).name || '')).filter(Boolean);
      new Notification('VoltHub — فيه جديد في مجالات بتتابعها', {
        body: names.join(' · ') + (pending.length > 3 ? ' وغيرهم' : ''),
        tag: 'volthub-follows',
        icon: 'icons/apple-touch-icon.png'
      });
    } catch (e) {}
  }

  /* ---------- تصدير الخطة .ics (RFC 5545) ---------- */
  function icsEsc(v) {
    return String(v == null ? '' : v)
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\r\n|\r|\n/g, '\\n');
  }

  /* الطي على ٧٥ أوكتيت بحساب UTF-8 — بنمشي على الحروف (code points)
     عشان ما نقسمش حرف عربي نصين. سطر الاستكمال بيبدأ بمسافة. */
  function icsFold(line) {
    const txt = String(line == null ? '' : line);
    let enc = null;
    try { if (typeof TextEncoder !== 'undefined') enc = new TextEncoder(); } catch (e) { enc = null; }
    const size = (ch) => {
      if (enc) return enc.encode(ch).length;
      const c = ch.codePointAt(0);
      return c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4;
    };
    const out = [];
    let cur = '';
    let len = 0;
    for (const ch of txt) {
      const b = size(ch);
      if (len + b > 75) { out.push(cur); cur = ' '; len = 1; }
      cur += ch;
      len += b;
    }
    out.push(cur);
    return out.join('\r\n');
  }

  function icsStamp() {
    const d = new Date();
    const p2 = n => (n < 10 ? '0' : '') + n;
    return d.getUTCFullYear() + p2(d.getUTCMonth() + 1) + p2(d.getUTCDate()) + 'T' +
      p2(d.getUTCHours()) + p2(d.getUTCMinutes()) + p2(d.getUTCSeconds()) + 'Z';
  }

  const icsDay = (s) => String(s || '').replace(/-/g, '');

  function planToIcs(pl) {
    if (!pl || !pl.days || !pl.days.length) return '';
    const f = fieldById(pl.fieldId) || { name: 'خطة' };
    const stamp = icsStamp();
    const L = [];
    L.push('BEGIN:VCALENDAR');
    L.push('VERSION:2.0');
    L.push('PRODID:-//VoltHub//Study Plan//AR');
    L.push('CALSCALE:GREGORIAN');
    L.push('METHOD:PUBLISH');
    L.push('X-WR-CALNAME:' + icsEsc('خطة VoltHub — ' + f.name));
    pl.days.forEach((day, i) => {
      const tasks = day.steps.map((st, k) => (k + 1) + '. ' + st.title + ' (' + st.minutes + ' دقيقة)');
      L.push('BEGIN:VEVENT');
      L.push('UID:volthub-plan-' + pl.fieldId + '-' + icsDay(pl.created || pl.days[0].date) + '-' + (i + 1) + '@volthub');
      L.push('DTSTAMP:' + stamp);
      L.push('DTSTART;VALUE=DATE:' + icsDay(day.date));
      L.push('DTEND;VALUE=DATE:' + icsDay(addDays(day.date, 1)));
      L.push('SUMMARY:' + icsEsc(f.name + ' · يوم ' + (i + 1) + ' من ' + pl.days.length));
      L.push('DESCRIPTION:' + icsEsc(tasks.join('\n') + '\n\n' + fmtMins(day.minutes) + ' · VoltHub'));
      L.push('TRANSP:TRANSPARENT');
      L.push('STATUS:CONFIRMED');
      L.push('END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.map(icsFold).join('\r\n') + '\r\n';
  }

  function downloadText(name, text, mime) {
    try {
      const blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        URL.revokeObjectURL(url);
        if (a.parentNode) a.parentNode.removeChild(a);
      }, 500);
      return true;
    } catch (e) {
      toast('المتصفح مش قادر ينزّل الملف');
      return false;
    }
  }

  function exportPlanIcs(pl) {
    if (!pl || !pl.days || !pl.days.length) { toast('مفيش خطة لتصديرها'); return; }
    const name = 'volthub-plan-' + (pl.fieldId || 'plan') + '-' + ymd(new Date()) + '.ics';
    if (downloadText(name, planToIcs(pl), 'text/calendar;charset=utf-8')) {
      toast('اتنزّل ' + name + ' — افتحه في تقويمك');
    }
  }

  /* ---------- لينك خطة مشترك (إعدادات بس، مفيش تقدم) ---------- */
  function planShareUrl(pl) {
    if (!pl) return '';
    const base = (location.origin + location.pathname).replace(/[^/]*$/, '');
    return base + '#/plan/p/' + encodeURIComponent(pl.fieldId) + '/' + pl.hours + '/' + pl.target;
  }

  function copyText(txt, done) {
    const fb = () => {
      let ok = false;
      try {
        const ta = document.createElement('textarea');
        ta.value = txt;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch (e) { ok = false; }
      if (done) done(ok);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => { if (done) done(true); }).catch(fb);
    } else fb();
  }

  function showPlanLink(url) {
    const old = document.getElementById('vhLinkOv');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    const ov = document.createElement('div');
    ov.id = 'vhLinkOv';
    ov.className = 'vh-link-ov';
    ov.innerHTML = '<div class="vh-link-panel" role="dialog" aria-modal="true" aria-labelledby="vhLinkT">' +
      '<h3 id="vhLinkT">لينك الخطة</h3>' +
      '<p>اللينك فيه إعدادات الخطة بس: المسار والساعات والتاريخ. تقدمك ومفضلتك مش جواه.</p>' +
      '<input id="vhLinkIn" dir="ltr" readonly value="' + esc(url) + '">' +
      '<div class="vh-link-acts">' +
        '<button class="btn" type="button" id="vhLinkCopy">انسخ اللينك</button>' +
        '<button class="btn ghost" type="button" id="vhLinkClose">قفل</button>' +
      '</div></div>';
    document.body.appendChild(ov);
    const close = () => {
      if (ov.parentNode) ov.parentNode.removeChild(ov);
      document.removeEventListener('keydown', onKey);
    };
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);
    ov.addEventListener('click', e => { if (e.target === ov) close(); });
    document.getElementById('vhLinkClose').addEventListener('click', close);
    document.getElementById('vhLinkCopy').addEventListener('click', () => {
      copyText(url, ok => toast(ok ? 'اتنسخ اللينك' : 'انسخه من الخانة فوق'));
    });
    const inp = document.getElementById('vhLinkIn');
    setTimeout(() => { try { inp.focus(); inp.select(); } catch (e) {} }, 40);
  }

  /* ---------- ستايل الميزات الجديدة (بيتحقن مرة واحدة) ---------- */
  function ensureFollowCSS() {
    if (document.getElementById('vhFollowCSS')) return;
    const st = document.createElement('style');
    st.id = 'vhFollowCSS';
    st.textContent = [
      /* شارة «جديد» على المفضلة في المنيو */
      '.vhx-nb{display:none;min-width:18px;height:18px;padding:0 5px;border-radius:99px;align-items:center;justify-content:center;',
      '  font:inherit;font-size:10.5px;font-weight:900;line-height:1;color:#0b0e18;background:#00d4e8;',
      '  box-shadow:0 0 0 2px rgba(11,14,24,.9);margin-inline-start:6px}',
      '.vhx-nb.is-on{display:inline-flex}',
      /* زرار «تابع» في صف معلومات المجال */
      '.fh-follow.on{border-color:rgba(0,212,232,.65);color:#6cf3ff}',
      /* قسم «بتتابعها» في المفضلة */
      '.fv-sec{margin:0 0 30px}',
      '.fv-new{display:inline-flex;align-items:center;gap:4px;margin-inline-start:8px;padding:2px 8px;border-radius:99px;',
      '  font-size:10.5px;font-weight:900;letter-spacing:.02em;color:#0b0e18;background:linear-gradient(180deg,#7df3ff,#00d4e8);',
      '  vertical-align:middle;box-shadow:0 4px 12px -6px rgba(0,212,232,.9)}',
      '.fv-chg{margin:2px 0 10px;font-size:12.5px;line-height:1.7;color:#9fe9f5}',
      '.fv-chg.dim{color:var(--muted,#8b98a6)}',
      '.fv-notif{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 14px;padding:10px 14px;',
      '  border-radius:14px;border:1px dashed rgba(0,212,232,.35);background:rgba(0,212,232,.06);font-size:12.5px}',
      '.fv-notif>span{font-weight:800;color:#cfe9f2}',
      '.fv-notif>i{color:var(--muted,#8b98a6);font-style:normal;font-size:12px}',
      '.fv-notif .btn{margin-inline-start:auto;padding:7px 13px;font-size:12.5px;min-width:0}',
      /* أزرار الخطة */
      '.plan-acts{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0 22px}',
      '.plan-acts .btn{flex:0 1 auto}',
      /* لوحة لينك الخطة */
      '.vh-link-ov{position:fixed;inset:0;z-index:11000;display:flex;align-items:center;justify-content:center;padding:18px;',
      '  background:rgba(5,6,14,.72);backdrop-filter:blur(6px)}',
      '.vh-link-panel{width:100%;max-width:460px;border-radius:20px;padding:20px;color:#eef2fb;',
      '  border:1px solid rgba(255,255,255,.16);background:linear-gradient(170deg,#151a30,#0b0e1c 70%);',
      '  box-shadow:0 40px 90px -40px #000}',
      '.vh-link-panel h3{margin:0 0 6px;font-size:18px;font-weight:900}',
      '.vh-link-panel p{margin:0 0 12px;font-size:12.5px;line-height:1.8;color:#a9b4c9}',
      '.vh-link-panel input{width:100%;padding:11px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.18);',
      '  background:rgba(255,255,255,.06);color:#e8eef7;font-family:var(--font-mono,monospace);font-size:12px}',
      '.vh-link-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}',
      '.vh-link-acts .btn{flex:1 1 120px}'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ---------- قسم «بتتابعها» في صفحة المفضلة ---------- */
  function followNotifyControlHTML() {
    if (typeof Notification === 'undefined') return '';
    const perm = Notification.permission;
    const on = followNotifyOn() && perm === 'granted';
    let label = on ? 'إشعار المتصفح مفعّل' : 'إشعار المتصفح (اختياري)';
    if (perm === 'denied') label = 'الإشعارات مرفوضة من المتصفح';
    return '<div class="fv-notif"><span>' + esc(label) + '</span>' +
      (perm === 'denied'
        ? '<i>لو عايزها، فعّلها من إعدادات المتصفح للموقع ده.</i>'
        : '<button class="btn ghost" type="button" id="fvNotifyBtn" aria-pressed="' + (on ? 'true' : 'false') + '">' +
          (on ? 'اقفله' : 'فعّله') + '</button>') +
      '</div>';
  }

  function followSectionHTML() {
    const ids = Object.keys(follows).filter(id => follows[id]);
    if (!ids.length) return '';
    ids.sort((a, b) => (follows[b].at || 0) - (follows[a].at || 0));
    const cards = ids.map(id => {
      const f = fieldById(id);
      if (!f) return '';
      const p = fieldProgress(f);
      const chg = follows[id].chg;
      return '<div class="fav-wrap">' +
        '<a class="field-card" href="#/f/' + f.id + '/roadmap" style="' + fieldVars(f) + '">' +
          '<div class="fc-top"><div class="fc-ico">' + fieldIcon(f) + '</div>' +
            '<div><h3 class="fc-title">' + esc(f.name) + (chg ? '<span class="fv-new">جديد</span>' : '') + '</h3>' +
            '<div class="fc-en">' + esc(f.en || '') + '</div></div></div>' +
          '<p class="fv-chg' + (chg ? '' : ' dim') + '">' + esc(chg ? followChangeText(chg) : 'مفيش جديد من آخر مرة') + '</p>' +
          '<div class="fc-bar"><i style="width:' + p.pct + '%"></i></div>' +
          '<div class="fc-foot"><span><b dir="ltr">' + p.done + '/' + p.total + '</b> خطوة · <b dir="ltr">' + p.pct + '%</b></span>' +
          '<span class="fc-go">افتح ←</span></div>' +
        '</a>' +
        '<button class="btn ghost" type="button" data-unfollow="' + esc(f.id) + '">إلغاء المتابعة</button>' +
      '</div>';
    }).join('');
    return '<section class="fv-sec">' +
      '<div class="sec-head"><h2>بتتابعها</h2>' +
      '<p>أول ما يتضاف محتوى جديد في مجال بتتابعه، بيظهر «جديد» وبنقولك اتغيّر إيه بالكلام.</p>' +
      '<div class="rule"></div></div>' +
      followNotifyControlHTML() +
      '<div class="grid">' + cards + '</div>' +
    '</section>';
  }

  /* ---------- صفحة الأرشيف ---------- */
  function renderArchive() {
    ensurePageCSS();
    ensureFollowCSS();
    const ids = Object.keys(archived).filter(id => archived[id] && fieldById(id));
    ids.sort((a, b) => (archived[b].at || 0) - (archived[a].at || 0));
    const cards = ids.map(id => {
      const f = fieldById(id);
      const p = fieldProgress(f);
      return '<div class="fav-wrap">' +
        '<a class="field-card" href="#/f/' + f.id + '/roadmap" style="' + fieldVars(f) + '">' +
          '<div class="fc-top"><div class="fc-ico">' + fieldIcon(f) + '</div>' +
            '<div><h3 class="fc-title">' + esc(f.name) + '</h3>' +
            '<div class="fc-en">' + esc(f.en || '') + '</div></div></div>' +
          '<p class="fc-desc">' + esc(f.tagline || '') + '</p>' +
          '<div class="fc-bar"><i style="width:' + p.pct + '%"></i></div>' +
          '<div class="fc-foot"><span><b dir="ltr">' + p.done + '/' + p.total + '</b> خطوة · <b dir="ltr">' + p.pct + '%</b></span>' +
          '<span class="fc-go">افتح ←</span></div>' +
        '</a>' +
        '<button class="btn" type="button" data-restore="' + esc(f.id) + '">استرجاع</button>' +
      '</div>';
    }).join('');

    app.innerHTML = `
      <div class="wrap">
        <section class="field-head">
          <a class="back" href="#/">→ كل المجالات</a>
          <h1 class="fh-title">الأرشيف</h1>
          <p class="fh-sub">المجالات المؤرشفة بتخرج من التصنيفات والصفحة الرئيسية، لكن تقدمك فيها لسه محفوظ زي ما هو. ترجّع أي واحد في أي وقت.</p>
        </section>
        <div class="sec-head">
          <h2>${ids.length ? ids.length + ' مجال مؤرشف' : 'الأرشيف فاضي'}</h2>
          <p>${ids.length ? 'الاسترجاع بيرجّع المجال للتصنيفات وللعدّاد على الرئيسية.' : 'لما تأرشف مجال، هتلاقيه هنا.'}</p>
          <div class="rule"></div>
        </div>
        ${ids.length ? '<div class="grid">' + cards + '</div>'
          : '<div class="empty">مفيش مجالات مؤرشفة. من صفحة أي مجال، دوس «أرشفة» في صف المعلومات.</div>'}
      </div>`;

    app.querySelectorAll('[data-restore]').forEach(b => b.addEventListener('click', () => {
      restoreField(b.getAttribute('data-restore'));
      toast('رجع من الأرشيف');
      renderArchive();
    }));
  }

  /* ---------- معاينة خطة مشتركة (#/plan/p/<field>/<hours>/<date>) ---------- */
  function renderPlanShare(fieldId, hours, target) {
    ensurePageCSS();
    ensureFollowCSS();
    const f = fieldById(fieldId);
    const today = ymd(new Date());
    const hrs = Math.max(0.5, Math.min(10, parseFloat(hours) || 2));
    const tgt = /^\d{4}-\d{2}-\d{2}$/.test(String(target || '')) ? String(target) : addDays(today, 29);
    const preview = f ? buildPlan(fieldId, hrs, tgt) : null;

    if (!f || !preview) {
      app.innerHTML = `<div class="wrap"><section class="field-head"><a class="back" href="#/plan">→ خطتي</a>
        <h1 class="fh-title">لينك الخطة</h1>
        <p class="fh-sub">اللينك ده مش مظبوط — المسار اللي جواه مش موجود.</p></section>
        <div class="empty">اطلب لينك جديد من صفحة «خطتي».</div></div>`;
      return;
    }

    app.innerHTML = `
      <div class="wrap">
        <section class="field-head plan-head">
          <a class="back" href="#/">→ الرئيسية</a>
          <h1 class="fh-title">خطة مشتركة</h1>
          <p class="fh-sub">دي معاينة لخطة حد بعتلك لينكها: الإعدادات بس، مفيش تقدم ولا ملاحظات. لو عجبتك، احفظها على جهازك.</p>
        </section>
        <section class="plan-sum">
          <div class="ps-cards">
            <div class="ps-card"><b>${esc(f.name)}</b><span>المسار</span></div>
            <div class="ps-card"><b>${hrs}</b><span>ساعة في اليوم</span></div>
            <div class="ps-card"><b>${preview.days.length}</b><span>يوم</span></div>
            <div class="ps-card"><b>${preview.totalSteps}</b><span>خطوة</span></div>
          </div>
          <p class="ps-note">
            أول يوم: <b>${fmtDay(preview.days[0].date)}</b> · آخر يوم: <b>${fmtDay(preview.days[preview.days.length - 1].date)}</b>
            ${preview.squeezed ? ' · الجدول ضاغط شوية لأن الساعات أقل من تقدير الخطوات.' : ''}
          </p>
        </section>
        <div class="plan-acts">
          <button class="btn" type="button" id="shareUse">ابدأ الخطة دي</button>
          <button class="btn ghost" type="button" id="shareIcs">صدّر .ics للتقويم</button>
          <a class="btn ghost" href="#/plan">خطتي</a>
        </div>
        <div class="plan-weeks">
          ${preview.days.slice(0, 7).map((d, i) => `
            <section class="plan-week">
              <div class="pw-head"><span class="pw-num">يوم ${i + 1}</span>
                <span class="pw-range">${fmtDay(d.date)}</span>
                <span class="pw-mins">${fmtMins(d.minutes)}</span></div>
              <div class="pw-day"><div class="pw-date"><b>${fmtDay(d.date)}</b><span>${fmtMins(d.minutes)}</span></div>
                <ul class="pw-steps">${d.steps.map(st => `<li><span class="pw-min">${st.minutes} د</span><span>${esc(st.title)}</span></li>`).join('')}</ul>
              </div>
            </section>`).join('')}
        </div>
        ${preview.days.length > 7 ? `<p class="ps-note">… و${preview.days.length - 7} يوم كمان بعد ما تحفظها.</p>` : ''}
      </div>`;

    const use = document.getElementById('shareUse');
    if (use) use.addEventListener('click', () => {
      plan = preview;
      save(K_PLAN, plan);
      toast('اتحفظت الخطة · ' + preview.days.length + ' يوم');
      location.hash = '#/plan';
    });
    const ics = document.getElementById('shareIcs');
    if (ics) ics.addEventListener('click', () => exportPlanIcs(preview));
  }

  let toastTimer = null;
  function toast(msg) {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    /* الشريط السفلي في الموبايل (.vhx-tabs: z-index 130، bottom 10px + safe-area)
       كان بيغطي الرسالة: .toast في style.css على bottom:22px وz-index:99.
       بنرفع الرسالة فوق الشريط بمقدار ارتفاعه + مكانه + 14px، وبنرفع الـz-index
       بتاعها فوقه. على الديسكتوب الشريط مخفي (display:none) فبنسيب القيم اللي
       في الـCSS زي ما هي. في العرض بالعرض الشريط بيبقى rail جانبي مش شريط سفلي،
       فبنكتفي برفع الـz-index من غير ما نرفع الرسالة لفوق. */
    const nav = document.querySelector('.vhx-tabs');
    const nr = (nav && nav.getClientRects().length) ? nav.getBoundingClientRect() : null;
    const bottomBar = !!(nr && nr.width > nr.height && nr.height < 160);
    if (bottomBar) {
      const navBottom = parseFloat(getComputedStyle(nav).bottom) || 0;
      t.style.bottom = Math.round(nr.height + navBottom + 14) + 'px';
      /* فوق المحتوى مش فوق فراغ: خلفية .toast في الـneo شفافة
         (--panel-3: rgba(255,255,255,.11))، فبنخليها معتمة عشان النص يبان */
      t.style.background = 'rgba(14,11,30,.96)';
      t.style.webkitBackdropFilter = 'blur(14px) saturate(140%)';
      t.style.backdropFilter = 'blur(14px) saturate(140%)';
    } else {
      t.style.bottom = '';
      t.style.background = '';
      t.style.webkitBackdropFilter = '';
      t.style.backdropFilter = '';
    }
    t.style.zIndex = nr ? '140' : '';
    requestAnimationFrame(() => t.classList.add('show'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  /* ---------- التصنيفات ---------- */
  const CATEGORIES = [
    { id: 'tech', en: 'Technology', name: 'البرمجة والتقنية', icon: 'code',
      desc: 'كل حاجة ليها علاقة بالبرمجة: مسارات كاملة، لغات، أمن، شبكات، ذكاء اصطناعي، ومصادر مفتوحة.',
      fields: ['computerbasics', 'programming', 'algs', 'langs', 'mobile', 'backend', 'databases', 'nextjs', 'laravel', 'apidesign', 'sysdesign', 'devops', 'opensource', 'cyber', 'bugbounty', 'networks', 'os', 'ctf', 'ai', 'ml', 'data', 'prompt', 'claude', 'aidev', 'automation', 'seo', 'vibe', 'cloud', 'qa', 'iot', 'blockchain', 'print3d', 'raspberry', 'phonerepair', 'drones'],
      groups: [
        { id: 'basics', label: 'الأساسيات', fields: ['computerbasics', 'programming', 'algs', 'langs', 'mobile'] },
        { id: 'web', label: 'الويب والباك إند', fields: ['backend', 'databases', 'nextjs', 'laravel', 'apidesign', 'sysdesign', 'devops', 'opensource'] },
        { id: 'security', label: 'الأمن', fields: ['cyber', 'bugbounty', 'networks', 'os', 'ctf'] },
        { id: 'aidata', label: 'الذكاء الاصطناعي والبيانات', fields: ['ai', 'ml', 'data', 'prompt', 'claude', 'aidev', 'automation'] },
        { id: 'toolswork', label: 'أدوات وشغل', fields: ['seo', 'vibe'] },
        { id: 'infra', label: 'السحابة والاختبار', fields: ['cloud', 'qa', 'iot'] },
        { id: 'hardware', label: 'أجهزة وإلكترونيات', fields: ['print3d', 'raspberry', 'phonerepair', 'drones'] }
      ] },
    { id: 'trades', en: 'Trades', name: 'المهن والحرف', icon: 'briefcase',
      desc: 'مهن وحرف: الهندسة (١٢ تخصص جوه مجال المهندس)، الطب (١٢ تخصص جوه مجال الدكتور)، قانون، طيران، خياطة، زراعة، سباكة، نجارة، تجارة، وظيفة، وتدريب لياقة وتغذية.',
      fields: ['engineer', 'doctor', 'law', 'teacher', 'aviation', 'tailoring', 'farmer', 'plumber', 'carpenter', 'merchant', 'employee', 'fitpro', 'electrician', 'psychology', 'solar', 'automech', 'hvac', 'hospitality', 'beauty', 'welding', 'hse'] },
    { id: 'creative', en: 'Creative', name: 'الإبداع والتصميم', icon: 'palette',
      desc: 'تصميم وصورة وصوت: جرافيك، مصمم مرئي وأنظمة تصميم، تصوير فوتوغرافي وفيديو، موشن، مونتاج، تعديل صور، رسم، 3D، موسيقى، وكتابة وصحافة.',
      fields: ['graphic', 'visual', 'uiux', 'photography', 'motion', 'editing', 'photoedit', 'drawing', 'art3d', 'music', 'writing', 'interior', 'fashion'] },
    { id: 'study', en: 'Study & Work', name: 'الدراسة والشغل', icon: 'cap',
      desc: 'منهج البكالوريا مادة مادة، وبيزنس، وتسويق رقمي وريادة أعمال، ولغات، وشغل المكتب.',
      fields: ['student', 'business', 'marketing', 'freelance', 'softskills', 'languages', 'dialects', 'linkedin', 'office', 'accounting', 'pm', 'sales', 'product', 'science', 'nature', 'admissions', 'hr', 'translation', 'ecommerce', 'crm', 'logistics'] },
    { id: 'fun', en: 'Entertainment', name: 'الترفيه والهوايات', icon: 'gamepad',
      desc: 'ألعاب الفيديو، الأنمي والمانجا والمانهوا، الطبخ، وجيم وتمرين.',
      fields: ['games', 'anime', 'cooking', 'fitness', 'sport', 'skills'] },
    { id: 'islam', en: 'Islamic Studies', name: 'الدين الإسلامي', icon: 'book',
      desc: 'قرآن وحديث وفقه وعقيدة وسيرة، بمصادر معتمدة بس — مجال مستقل بذاته.',
      fields: ['islam'] }
  ];

  /* مجالات جديدة بتيجي من ملفات منفصلة (زي data/fields-pack-*.js):
     الملف بيحط window.VH_EXTRA_FIELD_CATS = { fieldId: 'catId' }،
     وهنا بنضيفها لتصنيفها من غير ما نلمس قايمة CATEGORIES نفسها.
     التصنيف اللي فيه groups محتاج المجال يتضاف للجروب كمان — سيبناها
     للتصنيفات اللي من غير جروبات (study / creative / fun / trades) عن قصد. */
  (function () {
    const extra = (typeof window !== 'undefined' && window.VH_EXTRA_FIELD_CATS) || {};
    Object.keys(extra).forEach(function (fid) {
      const cat = CATEGORIES.filter(function (c) { return c.id === extra[fid]; })[0];
      if (!cat) return;
      cat.fields = cat.fields || [];
      if (cat.fields.indexOf(fid) === -1) cat.fields.push(fid);
    });

    /* التصنيفات اللي فيها groups (زي البرمجة والتقنية) المجال مش بيظهر فيها
       غير لو دخل جروب. الملف بيحط window.VH_EXTRA_FIELD_GROUPS = { fieldId:
       { cat, id, label } }، وهنا بنضيفه لجروب التصنيف (أو بنعمل الجروب لو مش موجود). */
    const extraGroups = (typeof window !== 'undefined' && window.VH_EXTRA_FIELD_GROUPS) || {};
    Object.keys(extraGroups).forEach(function (fid) {
      const g = extraGroups[fid] || {};
      const cat = CATEGORIES.filter(function (c) { return c.id === g.cat; })[0];
      if (!cat || !cat.groups) return;
      let grp = cat.groups.filter(function (x) { return x.id === g.id; })[0];
      if (!grp) {
        grp = { id: g.id, label: g.label || g.id, fields: [] };
        cat.groups.push(grp);
      }
      grp.fields = grp.fields || [];
      if (grp.fields.indexOf(fid) === -1) grp.fields.push(fid);
    });
  })();

  function fieldsOf(cat) {
    /* المؤرشف بيخرج من التصنيفات ومن كروت التصنيف على الرئيسية */
    return (cat.fields || []).map(id => D.fields.find(f => f.id === id)).filter(f => f && !isArchived(f.id));
  }

  function catOf(fieldId) {
    for (let i = 0; i < CATEGORIES.length; i++) {
      if ((CATEGORIES[i].fields || []).indexOf(fieldId) !== -1) return CATEGORIES[i];
    }
    return null;
  }

  /* التخصصات بتتعرف من اللينكات الداخلية: أي مجال فيه خطوة بتشاور على #/f/<id>/ يبقى هو المجال الأم. */
  function parentFieldOf(fieldId) {
    const needle = '#/f/' + fieldId + '/';
    for (let i = 0; i < D.fields.length; i++) {
      const f = D.fields[i];
      if (f.id === fieldId) continue;
      const phases = f.phases || [];
      for (let a = 0; a < phases.length; a++) {
        const steps = phases[a].steps || [];
        for (let b = 0; b < steps.length; b++) {
          const links = steps[b].links || [];
          for (let c = 0; c < links.length; c++) {
            const l = links[c];
            if (l && typeof l.url === 'string' && l.url.indexOf(needle) === 0) return f;
          }
        }
      }
    }
    return null;
  }

  function catCardHTML(cat) {
    const fs = fieldsOf(cat);
    const total = fs.reduce((n, f) => n + ((f.phases || []).reduce((m, ph) => m + ph.steps.length, 0)), 0);
    const done = fs.reduce((n, f) => { const p = fieldProgress(f); return n + p.done; }, 0);
    const pct = total ? Math.round(done / total * 100) : 0;
    return `
      <a class="field-card" href="#/c/${cat.id}">
        <div class="fc-top">
          <div class="fc-ico">${svgIcon(cat.icon)}</div>
          <div>
            <h3 class="fc-title">${esc(cat.name)}</h3>
            <div class="fc-en">${esc(cat.en || '')}</div>
          </div>
        </div>
        <p class="fc-desc">${esc(cat.desc)}</p>
        <div class="fc-bar"><i style="width:${pct}%"></i></div>
        <div class="fc-foot">
          <span><b dir="ltr">${fs.length}</b> مجال · <b dir="ltr">${total}</b> خطوة</span>
          <span class="fc-go">افتح التصنيف ←</span>
        </div>
      </a>`;
  }

  function renderCategory(catId) {
    const cat = CATEGORIES.find(c => c.id === catId);
    if (!cat) { renderHome(); return; }
    const fs = fieldsOf(cat);
    const live = fs.filter(f => !f.soon);
    const soon = fs.filter(f => f.soon);
    app.innerHTML = `
      <div class="wrap">
        <a class="back" href="#/">→ كل التصنيفات</a>
        <div class="sec-head">
          <h2>${esc(cat.name)}</h2>
          <p>${esc(cat.desc)} · ${fs.length} مجال</p>
          <div class="rule"></div>
        </div>
        ${cat.groups && cat.groups.length ? cat.groups.map(g => {
          const gfs = (g.fields || []).map(id => D.fields.find(x => x.id === id)).filter(x => x && !isArchived(x.id));
          if (!gfs.length) return '';
          const gLive = gfs.filter(x => !x.soon);
          const gSoon = gfs.filter(x => x.soon);
          return `<section class="cat-group">
            <div class="cg-head"><h3>${esc(g.label)}</h3><span class="cg-n">${gfs.length} مجال</span><i></i></div>
            ${gLive.length ? `<div class="grid">${gLive.map(cardHTML).join('')}</div>` : ''}
            ${gSoon.length ? `<div class="chips">${gSoon.map(chipHTML).join('')}</div>` : ''}
          </section>`;
        }).join('') : `${live.length ? `<div class="grid">${live.map(cardHTML).join('')}</div>` : ''}
        ${soon.length ? `<div class="chips">${soon.map(chipHTML).join('')}</div>` : ''}`}
      </div>`;
  }

  /* ---------- الصفحة الرئيسية ---------- */
  /* ============================================================
     كاروسيل المجالات في الرئيسية + معاينة المجال (فكرة ٢)
     معزول بالكامل بـ vcar- عشان مايلمسش أي كلاس موجود في الموقع.
     ============================================================ */
  let vcarIdx = 0;
  let vcarCat = '';
  let vcarList = [];
  let vcarLock = 0;
  let vcarWired = false;

  function vcarAllFields() {
    /* كل مجالات الموقع في الكاروسيل — بما فيها المجالات المرجعية اللي مالهاش
       مراحل (زي «اللهجات»)، عشان العدد هنا يساوي عدد المجالات في الهيرو بالظبط. */
    return (D.fields || []).filter(function (f) {
      return !f.soon && ((f.phases || []).length || f.ref);
    });
  }
  function vcarFields() {
    var list = vcarAllFields();
    if (!vcarCat) return list;
    var c = CATEGORIES.filter(function (x) { return x.id === vcarCat; })[0];
    if (!c) return list;
    var ids = c.fields || [];
    return list.filter(function (f) {
      if (ids.indexOf(f.id) !== -1) return true;
      var cf = catOf(f.id);
      return !!(cf && cf.id === vcarCat);
    });
  }
  /* شيبس التصنيفات جوه «اختار مجالك» — هي الفلتر بتاع الكاروسيل */
  function vcarCatChips() {
    var out = '<button type="button" class="vcar-cat' + (vcarCat === '' ? ' on' : '') + '" data-cat="">كل المجالات <b dir="ltr">' + vcarAllFields().length + '</b></button>';
    CATEGORIES.forEach(function (c) {
      var ids = c.fields || [];
      var n = vcarAllFields().filter(function (f) {
        if (ids.indexOf(f.id) !== -1) return true;
        var cf = catOf(f.id);
        return !!(cf && cf.id === c.id);
      }).length;
      if (!n) return;
      out += '<button type="button" class="vcar-cat' + (vcarCat === c.id ? ' on' : '') + '" data-cat="' + c.id + '">' + esc(c.name) + ' <b dir="ltr">' + n + '</b></button>';
    });
    return out;
  }
  function vcarStepsN(f) {
    return (f.phases || []).reduce(function (n, p) { return n + (p.steps || []).length; }, 0);
  }
  function vcarMarks(f) {
    const pr = progress[f.id] || {};
    const out = [];
    let cur = -1;
    (f.phases || []).forEach(function (p) {
      const st = p.steps || [];
      const done = st.filter(function (s) { return pr[s.id]; }).length;
      out.push({ title: p.title || '', done: done, total: st.length });
      if (cur === -1 && done < st.length) cur = out.length - 1;
    });
    return { marks: out, cur: cur === -1 ? Math.max(0, out.length - 1) : cur };
  }


  /* ===== لون لكل مجال (فكرة ١) — عائلات الألوان اللي عمرو وافق عليها.
     اللون بيمشي على الأيقونة والشيبس والأزرار وشريط التقدم بس،
     والبار والبراند فاضلين بنفسجيهم. ===== */
  var VCAR_BASE = {
    programming: '#8B5CF6', cyber: '#22C55E', ai: '#3B82F6', networks: '#14B8A6',
    data: '#F59E0B', web: '#06B6D4', mobile: '#6366F1', databases: '#0EA5E9',
    gamedev: '#EC4899', health: '#EF4444', lang: '#EAB308', biz: '#10B981',
    invest: '#D4A017', design: '#D946EF', skills: '#60A5FA', fun: '#FB7185'
  };
  var VCAR_FAM = {'programming':'programming','cyber':'cyber','ai':'ai','networks':'networks','data':'data','mobile':'mobile','databases':'databases','games':'gamedev','vibe':'web','ml':'ai','prompt':'ai','claude':'ai','aidev':'ai','automation':'ai','xr':'ai','backend':'web','nextjs':'web','laravel':'web','apidesign':'web','sysdesign':'web','qa':'web','opensource':'web','seo':'web','devops':'networks','cloud':'networks','iot':'networks','raspberry':'networks','drones':'networks','agritech':'networks','engineer':'networks','eng-civil':'networks','eng-mech':'networks','eng-elec':'networks','eng-chem':'networks','eng-arch':'networks','eng-ind':'networks','eng-mecha':'networks','eng-aero':'networks','eng-petr':'networks','eng-env':'networks','eng-bio':'networks','eng-mat':'networks','algs':'programming','langs':'programming','computerbasics':'programming','os':'cyber','ctf':'cyber','bugbounty':'cyber','blockchain':'databases','doctor':'health','med-internal':'health','med-surg':'health','med-peds':'health','med-obgyn':'health','med-ortho':'health','med-eye-ent':'health','med-neuro-psych':'health','med-derm':'health','med-rad-path':'health','med-anes-er':'health','med-family':'health','med-allied':'health','med-dentistry':'health','med-physio':'health','med-vet':'health','nursing':'health','fitness':'health','fitpro':'health','languages':'lang','english':'lang','german':'lang','spanish':'lang','french':'lang','dialects':'lang','translation':'lang','business':'biz','marketing':'biz','freelance':'biz','accounting':'biz','pm':'biz','sales':'biz','product':'biz','crm':'biz','logistics':'biz','hr':'biz','ecommerce':'biz','saas':'biz','nocode':'biz','merchant':'biz','employee':'biz','office':'biz','linkedin':'biz','islam':'biz','invest':'invest','graphic':'design','visual':'design','uiux':'design','photography':'design','motion':'design','editing':'design','photoedit':'design','drawing':'design','art3d':'design','music':'design','writing':'design','interior':'design','fashion':'design','dubbing':'design','print3d':'design','tailoring':'design','skills':'skills','softskills':'skills','science':'skills','psychology':'skills','admissions':'skills','icdl':'skills','teacher':'skills','ausbildung':'skills','callcenter':'skills','law':'skills','aviation':'skills','plumber':'skills','carpenter':'skills','electrician':'skills','welding':'skills','hvac':'skills','automech':'skills','solar':'skills','hospitality':'skills','farmer':'skills','phonerepair':'skills','hse':'skills','beauty':'skills','student':'skills','anime':'fun','cooking':'fun','sport':'fun','esports':'fun','nature':'fun'};

  function vhHex2hsl(hex) {
    var r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), h = 0, s = 0, l = (mx + mn) / 2;
    var d = mx - mn;
    if (d) {
      s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0));
      else if (mx === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    return [h, s, l];
  }
  function vhHsl2hex(h, s, l) {
    function f(p, q, t) { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; }
    var r, g, b;
    if (!s) { r = g = b = l; }
    else {
      var q = l < .5 ? l * (1 + s) : l + s - l * s, pp = 2 * l - q;
      r = f(pp, q, h + 1 / 3); g = f(pp, q, h); b = f(pp, q, h - 1 / 3);
    }
    function x(v) { var n = Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16); return n.length === 1 ? '0' + n : n; }
    return '#' + x(r) + x(g) + x(b);
  }
  /* مجالات الحرف والمهن اللي كانت واخدة أزرق المهارات، مع خياطة لأنها ضمن طلب عمرو.
     درجات رملية ونحاسية ونبيتي متناوبة عشان المجالات المتجاورة تبان مختلفة؛
     المجالات اللي ليها عائلة تانية، والبار والبراند، يفضلوا زي ما هم. */
  var VCAR_TRADE_COLORS = [
    '#C7794A', '#D1B07A', '#BA6B7C', '#B86F49', '#E0C69B', '#C27683',
    '#D58B5D', '#B58C55', '#B76678', '#CA8A61', '#C5A270', '#C77C8B',
    '#C16F40', '#D6B88A', '#C16F80', '#C98555'
  ];
  var VCAR_TRADE_IDX = {
    law: 0, teacher: 1, aviation: 2, tailoring: 3, farmer: 4, plumber: 5,
    carpenter: 6, electrician: 7, psychology: 8, solar: 9, automech: 10,
    hvac: 11, hospitality: 12, beauty: 13, welding: 14, hse: 15
  };

  function vcarColorOf(f) {
    var id = String(f.id || '');
    var cat = catOf(id);
    var family = VCAR_FAM[id];
    if (cat && cat.id === 'trades' && (family === 'skills' || !family || id === 'tailoring')) {
      var tradeIndex = VCAR_TRADE_IDX[id];
      if (typeof tradeIndex !== 'number') {
        var tradeHash = 0;
        for (var ti = 0; ti < id.length; ti++) tradeHash = (tradeHash * 31 + id.charCodeAt(ti)) | 0;
        tradeIndex = Math.abs(tradeHash) % VCAR_TRADE_COLORS.length;
      }
      return VCAR_TRADE_COLORS[tradeIndex % VCAR_TRADE_COLORS.length];
    }
    var base = VCAR_BASE[family || 'skills'] || VCAR_BASE.skills;
    var h = 0;
    for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
    var k = (Math.abs(h) % 3) - 1;                 /* -1 / 0 / +1 درجة جوه نفس العائلة */
    if (!k) return base;
    var c = vhHex2hsl(base);
    return vhHsl2hex(c[0], c[1], Math.max(.24, Math.min(.72, c[2] + k * .075)));
  }
  function vcarVars(hex) {
    return '--vacc:' + hex + ';--vaccL:' + hex + '66;--vaccBg:' + hex + '1f;';
  }

  function vcarPrevHTML(f) {
    const mk = vcarMarks(f);
    const nodes = mk.marks.slice(0, 5).map(function (m, i) {
      const cls = i < mk.cur ? ' done' : (i === mk.cur ? ' on' : '');
      return '<span class="vcar-node' + cls + '"><i>' + (i + 1) + '</i><b>' + esc(m.title) + '</b></span>';
    }).join('');
    const tnames = (f.tools || []).map(function (t) {
      const m = (T && T.meta) ? T.meta[t] : null;
      return m ? m.title : '';
    }).filter(Boolean);
    const tools = tnames.slice(0, 5).map(function (nm) {
      return '<span class="vcar-tchip">' + esc(nm) + '</span>';
    }).join('');
    const extra = tnames.length > 5 ? '<span class="vcar-tchip">+' + (tnames.length - 5) + '</span>' : '';
    const p = fieldProgress(f);
    return '<article class="vcar-prev" id="vcarPrev" style="' + vcarVars(vcarColorOf(f)) + fieldVars(f) + '">' +
      '<div class="vcar-ptop">' +
        '<div class="vcar-pic">' + fieldIcon(f) + '</div>' +
        '<div class="vcar-ptx"><h3>' + esc(f.name) + '</h3><div class="vcar-pen">' + esc(f.en || '') + '</div></div>' +
        (f.level ? '<span class="vcar-pbadge"><i></i>' + esc(f.level) + '</span>' : '') +
      '</div>' +
      '<p class="vcar-ptag">' + esc(f.tagline || '') + '</p>' +
      ((f.phases || []).length
        ? '<div class="vcar-pstats">' +
            '<div><b dir="ltr">' + (f.phases || []).length + '</b><span>مرحلة</span></div>' +
            '<div><b dir="ltr">' + vcarStepsN(f) + '</b><span>خطوة</span></div>' +
            '<div><b dir="ltr">' + (f.courses || []).length + '</b><span>كورس</span></div>' +
            '<div><b dir="ltr">' + (f.books || []).length + '</b><span>كتاب</span></div>' +
          '</div>'
        : '<p class="vcar-ptag" style="margin-top:12px"><b style="color:#fff">مرجع سريع</b> — جداول ومقارنات جاهزة، من غير مراحل ولا امتحانات.</p>') +
      (tools ? '<div class="vcar-ptools"><span class="vcar-plb">أدوات المجال</span>' + tools + extra + '</div>' : '') +
      (nodes ? '<div class="vcar-ppath"><div class="vcar-pph"><b>الخريطة في سطر</b><span>أول ' + Math.min(5, mk.marks.length) + ' مراحل</span></div><div class="vcar-pline">' + nodes + '</div></div>' : '') +
      '<div class="vcar-pcta">' +
        '<a class="btn" href="' + (f.go || ('#/f/' + f.id + '/roadmap')) + '">' + (f.go ? 'افتح الخريطة' : 'افتح المسار كامل') + '</a>' +
        '<a class="btn ghost" href="#/f/' + f.id + '/tools">أدوات المجال</a>' +
        (p.done ? '<span class="vcar-pnote">وقفت عند ' + p.done + ' من ' + p.total + ' خطوة</span>' : '') +
      '</div>' +
    '</article>';
  }

  function vcarCardHTML(f, i) {
    return '<button type="button" class="vcar-card" data-i="' + i + '" role="option" aria-selected="false" style="' + vcarVars(vcarColorOf(f)) + fieldVars(f) + '">' +
      '<span class="vcar-cic">' + fieldIcon(f) + '</span>' +
      '<b class="vcar-cname">' + esc(f.name) + '</b>' +
      '<i class="vcar-cen">' + esc(f.en || '') + '</i>' +
      '<span class="vcar-cm">' + ((f.phases || []).length
        ? '<em>' + (f.phases || []).length + ' مرحلة</em><em>' + vcarStepsN(f) + ' خطوة</em>'
        : '<em>مرجع سريع</em>') + '</span>' +
    '</button>';
  }

  const VCAR_CHEV = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>';

  function fieldCarouselHTML(curField) {
    const list = vcarFields();
    if (!list.length) return '';
    vcarList = list;
    let idx = curField ? list.findIndex(function (f) { return f.id === curField.id; }) : 0;
    if (idx < 0) idx = 0;
    vcarIdx = idx;
    vcarLock = 0;
    const total = list.reduce(function (n, f) { return n + vcarStepsN(f); }, 0);
    ensureCarouselCSS();
    return '<section class="vcar" id="fieldCarousel" aria-label="اختار مجالك">' +
      '<div class="vcar-head">' +
        '<div><h2>اختار <em>مجالك</em> واسحب</h2>' +
        '<p>الكارت اللي في النص هو المختار، وجنبه معاينة المسار قبل ما تدخل.</p>' +
        '<div class="vcar-cats" id="vcarCats" role="tablist" aria-label="تصنيفات المجالات">' + vcarCatChips() + '</div></div>' +
        '<div class="vcar-count">' +
          '<span><i></i><b dir="ltr">' + list.length + '</b> مجال</span>' +
          '<span><b dir="ltr">' + total.toLocaleString('en-US') + '</b> خطوة</span>' +
        '</div>' +
      '</div>' +
      '<div class="vcar-stage">' +
        vcarPrevHTML(list[idx]) +
        '<div class="vcar-car" style="' + vcarVars(vcarColorOf(list[idx])) + fieldVars(list[idx]) + '">' +
          '<div class="vcar-carhead"><b>' + list.length + ' مجال</b><span>اسحب بالماوس أو بإيدك، أو استخدم الأسهم</span></div>' +
          '<div class="vcar-railwrap">' +
            '<button type="button" class="vcar-arw vcar-arw-p" data-dir="-1" aria-label="المجال اللي قبله">' + VCAR_CHEV + '</button>' +
            '<div class="vcar-rail" id="vcarRail" role="listbox" aria-label="المجالات" tabindex="0">' + list.map(vcarCardHTML).join('') + '</div>' +
            '<button type="button" class="vcar-arw vcar-arw-n" data-dir="1" aria-label="المجال اللي بعده">' + VCAR_CHEV + '</button>' +
          '</div>' +
          '<div class="vcar-foot">' +
            '<span class="vcar-pos"><b id="vcarPos" dir="ltr">' + (idx + 1) + '</b> / <span dir="ltr">' + list.length + '</span></span>' +
            '<i class="vcar-prog"><u id="vcarProg" style="width:' + (((idx + 0.5) / list.length) * 100).toFixed(2) + '%"></u></i>' +
            '<span class="vcar-hint">الكارت في النص هو المختار</span>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  function vcarCenter(i, smooth) {
    const rail = document.getElementById('vcarRail');
    if (!rail) return;
    const card = rail.querySelector('.vcar-card[data-i="' + i + '"]');
    if (!card) return;
    vcarLock = Date.now() + 500;
    try {
      card.scrollIntoView({ block: 'nearest', inline: 'center', behavior: smooth ? 'smooth' : 'auto' });
    } catch (e) {
      rail.scrollLeft = card.offsetLeft - (rail.clientWidth - card.offsetWidth) / 2;
    }
  }

  function vcarSelect(i, opts) {
    opts = opts || {};
    if (!vcarList.length) return;
    i = Math.max(0, Math.min(vcarList.length - 1, i));
    const rail = document.getElementById('vcarRail');
    if (!rail) return;
    const cards = rail.querySelectorAll('.vcar-card');
    for (let n = 0; n < cards.length; n++) {
      const on = n === i;
      if (cards[n].classList.contains('on') !== on) cards[n].classList.toggle('on', on);
      cards[n].setAttribute('aria-selected', on ? 'true' : 'false');
    }
    const changed = i !== vcarIdx;
    vcarIdx = i;
    const car = document.querySelector('.vcar-car');
    if (car) car.setAttribute('style', vcarVars(vcarColorOf(vcarList[i])) + fieldVars(vcarList[i]));
    const pos = document.getElementById('vcarPos');
    if (pos) pos.textContent = String(i + 1);
    const prog = document.getElementById('vcarProg');
    if (prog) prog.style.width = (((i + 0.5) / vcarList.length) * 100).toFixed(2) + '%';
    if (changed) {
      const prev = document.getElementById('vcarPrev');
      if (prev) prev.outerHTML = vcarPrevHTML(vcarList[i]);
    }
    if (!opts.noScroll) vcarCenter(i, opts.smooth !== false);
  }

  function vcarNearest() {
    const rail = document.getElementById('vcarRail');
    if (!rail) return vcarIdx;
    const box = rail.getBoundingClientRect();
    const mid = box.left + box.width / 2;
    let best = vcarIdx, bestD = Infinity;
    const cards = rail.querySelectorAll('.vcar-card');
    for (let n = 0; n < cards.length; n++) {
      const r = cards[n].getBoundingClientRect();
      const d = Math.abs((r.left + r.width / 2) - mid);
      if (d < bestD) { bestD = d; best = n; }
    }
    return best;
  }


  /* ===== الإنترو (فكرة ٤): فولت تطلع من تحت، هب تنزل من فوق، البرق يشق الصفحة.
     مرة واحدة في أول زيارة (localStorage)، وبتتحترم reduce-motion. ===== */
  var vhiStarted = false;
  function vhiCSS() {
    if (document.getElementById('vhiCSS')) return;
    var st = document.createElement('style');
    st.id = 'vhiCSS';
    st.textContent = [
      '.vhi{position:fixed;inset:0;z-index:99999;overflow:hidden;pointer-events:none;display:grid;place-items:center;background:radial-gradient(900px 620px at 50% 52%,rgba(124,58,237,.42),transparent 66%),radial-gradient(700px 460px at 78% 74%,rgba(0,212,232,.14),transparent 68%),#06040f;transition:opacity .34s ease}',
      '.vhi.out{opacity:0}',
      '.vhi-halo{position:absolute;width:min(760px,120vw);height:min(760px,120vw);border-radius:50%;background:radial-gradient(circle,rgba(124,58,237,.55),rgba(0,212,232,.10) 45%,transparent 66%);filter:blur(10px)}',
      '.vhi-wm{position:relative;display:flex;align-items:center;justify-content:center;gap:.16em;font-family:var(--font-ar,inherit);font-weight:900;font-size:clamp(64px,15.5vw,224px);line-height:1;letter-spacing:-.02em}',
      '.vhi-wm span{display:inline-block;background:linear-gradient(176deg,#ffffff 4%,#ffffff 26%,#e4dcff 52%,#a78bfa 84%,#7c3aed 100%);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:0 40px 90px rgba(124,58,237,.45)}',
      '.vhi-a{animation:vhiRise 1.2s cubic-bezier(.25,.8,.35,1) both}',
      '.vhi-b{animation:vhiDrop 1.2s cubic-bezier(.25,.8,.35,1) both;animation-delay:.02s}',
      '@keyframes vhiRise{0%{opacity:0;transform:translateY(230px) scale(.86);filter:blur(18px)}50%{opacity:.88;transform:translateY(72px) scale(1.02);filter:blur(2.5px)}100%{opacity:1;transform:none;filter:none}}',
      '@keyframes vhiDrop{0%{opacity:0;transform:translateY(-230px) scale(.86);filter:blur(18px)}50%{opacity:.88;transform:translateY(-72px) scale(1.02);filter:blur(2.5px)}100%{opacity:1;transform:none;filter:none}}',
      '.vhi-seam{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:3px;height:64vh;border-radius:99px;background:linear-gradient(180deg,transparent,#8ef7ff 22%,#ffffff 50%,#8ef7ff 78%,transparent);box-shadow:0 0 40px 10px rgba(0,212,232,.55),0 0 120px 40px rgba(124,58,237,.35);animation:vhiSeam 1.2s ease-out both}',
      '@keyframes vhiSeam{0%{opacity:0;transform:translate(-50%,-150%) scaleY(.2)}50%{opacity:1;transform:translate(-50%,-50%) scaleY(1)}80%{opacity:.7}100%{opacity:0;transform:translate(-50%,-50%) scaleY(1.08)}}',
      '.vhi-bolt{position:absolute;top:50%;left:50%;width:min(220px,44vw);height:min(220px,44vw);transform:translate(-50%,-50%);color:#fff;filter:drop-shadow(0 0 44px rgba(0,212,232,.85)) drop-shadow(0 0 90px rgba(124,58,237,.8));animation:vhiBolt 1.2s cubic-bezier(.2,.9,.2,1) both}',
      '.vhi-bolt svg{width:100%;height:100%}',
      '@keyframes vhiBolt{0%{opacity:0;transform:translate(-50%,-170%) scale(.55) rotate(-8deg)}50%{opacity:1;transform:translate(-50%,-50%) scale(1) rotate(0)}100%{opacity:.9;transform:translate(-50%,-50%) scale(1.04)}}',
      '@media (prefers-reduced-motion:reduce){.vhi{display:none}}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }
  function vhIntroOnce() {
    if (vhiStarted) return;
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', vhIntroOnce); return; }
    vhiStarted = true;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    try {
      vhiCSS();
      var el = document.createElement('div');
      el.className = 'vhi';
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = '<span class="vhi-halo"></span>' +
        '<div class="vhi-wm"><span class="vhi-a">فولت</span><span class="vhi-b">هب</span></div>' +
        '<span class="vhi-seam"></span>' +
        '<span class="vhi-bolt"><svg viewBox="0 0 24 24" fill="none"><defs><linearGradient id="vhiChrome" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#d9d4ff"/><stop offset=".55" stop-color="#8b5cf6"/><stop offset=".75" stop-color="#22d3ee"/><stop offset="1" stop-color="#ffffff"/></linearGradient></defs><path d="M13.7 2.4 5.4 13.4h4.9L9.6 21.6 18.6 10.6h-5z" fill="url(#vhiChrome)" stroke="rgba(255,255,255,.9)" stroke-width=".5"/></svg></span>';
      document.body.appendChild(el);
      setTimeout(function () { el.classList.add('out'); }, 1200);
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1580);
    } catch (e) {}
  }

  function wireFieldCarousel() {
    const cats = document.getElementById('vcarCats');
    if (cats && cats.dataset.wired !== '1') {
      cats.dataset.wired = '1';
      cats.addEventListener('click', function (e) {
        const b = e.target.closest ? e.target.closest('.vcar-cat') : null;
        if (!b) return;
        const c = b.getAttribute('data-cat') || '';
        if (c === vcarCat) return;
        vcarCat = c;
        const sec = document.getElementById('fieldCarousel');
        if (!sec || !sec.parentNode) return;
        const list = vcarFields();
        const tmp = document.createElement('div');
        tmp.innerHTML = fieldCarouselHTML(list[0] || null);
        const fresh = tmp.firstElementChild;
        if (!fresh) return;
        sec.parentNode.replaceChild(fresh, sec);
        wireFieldCarousel();
        try { fresh.scrollIntoView({ block: 'nearest' }); } catch (err) {}
      });
    }
    const rail = document.getElementById('vcarRail');
    if (!rail || !vcarList.length) return;
    vcarSelect(vcarIdx, { noScroll: true });
    vcarCenter(vcarIdx, false);
    if (rail.dataset.wired === '1') return;
    rail.dataset.wired = '1';

    let tick = 0;
    rail.addEventListener('scroll', function () {
      if (tick) return;
      tick = requestAnimationFrame(function () {
        tick = 0;
        if (Date.now() < vcarLock) return;
        const near = vcarNearest();
        if (near !== vcarIdx) vcarSelect(near, { noScroll: true });
      });
    }, { passive: true });

    rail.addEventListener('click', function (e) {
      const card = e.target.closest ? e.target.closest('.vcar-card') : null;
      if (!card) return;
      vcarSelect(parseInt(card.getAttribute('data-i'), 10), { smooth: true });
    });

    rail.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); vcarSelect(vcarIdx + 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); vcarSelect(vcarIdx - 1); }
      else if (e.key === 'Home') { e.preventDefault(); vcarSelect(0); }
      else if (e.key === 'End') { e.preventDefault(); vcarSelect(vcarList.length - 1); }
    });

    const wrap = rail.parentNode;
    if (wrap) {
      wrap.querySelectorAll('.vcar-arw').forEach(function (b) {
        b.addEventListener('click', function () {
          vcarSelect(vcarIdx + parseInt(b.getAttribute('data-dir'), 10), { smooth: true });
        });
      });
    }

    if (!vcarWired) {
      vcarWired = true;
      window.addEventListener('resize', function () {
        if (document.getElementById('vcarRail')) vcarCenter(vcarIdx, false);
      });
    }
  }

  function ensureCarouselCSS() {
    if (document.getElementById('vcarCSS')) return;
    const st = document.createElement('style');
    st.id = 'vcarCSS';
    st.textContent = [
      '.vcar{margin:30px 0 10px}',
      '.vcar-head{display:flex;align-items:flex-end;justify-content:space-between;gap:18px;margin:0 0 14px}',
      '.vcar-head h2{margin:0;font-size:clamp(21px,2.3vw,31px);font-weight:900;letter-spacing:-.01em;color:var(--text)}',
      '.vcar-head h2 em{font-style:normal;color:var(--vacc,var(--accent))}',
      '.vcar-head p{margin:7px 0 0;font-size:13px;line-height:1.7;color:var(--muted)}',
      '.vcar-count{display:flex;gap:8px;flex:0 0 auto;flex-wrap:wrap}',
      '.vcar-count span{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px;border-radius:999px;font-size:11.5px;font-weight:800;color:var(--muted);background:var(--panel);border:1px solid var(--line)}',
      '.vcar-count b{color:#fff;font-size:12.5px}',
      '.vcar-count i{width:6px;height:6px;border-radius:50%;background:var(--vacc,var(--accent));box-shadow:0 0 10px var(--vacc,var(--accent))}',
      '.vcar-stage{display:grid;grid-template-columns:minmax(0,1fr) 560px;gap:16px;align-items:stretch}',
      '.vcar-stage>*{min-width:0}', 
      '.vcar-cats{display:flex;gap:7px;flex-wrap:wrap;margin-top:12px}',
      '.vcar-cat{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border-radius:999px;cursor:pointer;font:inherit;font-size:11.5px;font-weight:800;color:var(--muted);background:rgba(255,255,255,.04);border:1px solid var(--line);transition:border-color .18s,color .18s,background .18s}',
      '.vcar-cat:hover{border-color:rgba(255,255,255,.28);color:#fff}',
      '.vcar-cat b{font-size:10.5px;font-weight:900;color:var(--muted-2)}',
      '.vcar-cat.on{color:#04121a;background:linear-gradient(150deg,var(--accent),#4f8cff);border-color:transparent;box-shadow:0 12px 26px -14px var(--accent)}',
      '.vcar-cat.on b{color:#04121a;opacity:.75}',
      '.vcar-prev{position:relative;overflow:hidden;display:flex;flex-direction:column;padding:20px 22px 18px;border-radius:var(--radius);border:1px solid var(--line);background:radial-gradient(520px 300px at 88% -12%,rgba(0,212,232,.20),transparent 70%),linear-gradient(165deg,var(--panel-2),var(--panel));-webkit-backdrop-filter:blur(16px) saturate(140%);backdrop-filter:blur(16px) saturate(140%);box-shadow:var(--shadow),inset 0 1px 0 rgba(255,255,255,.09);animation:vcarIn .22s ease both}',
      '@keyframes vcarIn{from{opacity:.35;transform:translateY(4px)}to{opacity:1;transform:none}}',
      '.vcar-ptop{display:flex;align-items:center;gap:13px}',
      '.vcar-pic{width:54px;height:54px;border-radius:16px;display:grid;place-items:center;flex:0 0 auto;background:linear-gradient(158deg,var(--fc28,rgba(0,212,232,.28)),var(--fc10,rgba(0,212,232,.10)) 48%,rgba(10,7,24,.62));border:1px solid var(--fc32,rgba(0,212,232,.32));box-shadow:inset 0 1px 0 rgba(255,255,255,.32),inset 0 -8px 14px -10px rgba(0,0,0,.7),0 16px 34px -18px var(--fc70,rgba(0,212,232,.5))}',
      '.vcar-pic svg{width:30px;height:30px}',
      '.vcar-pic svg:not(.vf),.vcar-cic svg:not(.vf),.iv-fi svg:not(.vf){fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}',
      '.vcar-ptx{min-width:0}',
      '.vcar-ptx h3{margin:0;font-size:clamp(20px,1.9vw,27px);font-weight:900;line-height:1.2;color:#fff}',
      '.vcar-pen{font-family:var(--font-dis);font-size:10.5px;letter-spacing:.2em;color:var(--muted-2);margin-top:5px;direction:ltr;text-align:start}',
      '.vcar-pbadge{margin-inline-start:auto;display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 11px;border-radius:999px;font-size:11px;font-weight:800;color:#04121a;background:linear-gradient(150deg,var(--vacc,var(--accent)),#8ef0ff);white-space:nowrap}',
      '.vcar-pbadge i{width:5px;height:5px;border-radius:50%;background:#04121a;opacity:.75}',
      '.vcar-ptag{margin:13px 0 0;font-size:13px;line-height:1.85;color:var(--muted);max-width:560px}',
      '.vcar-pstats{display:grid;grid-template-columns:repeat(4,1fr);gap:9px;margin-top:15px}',
      '.vcar-pstats div{padding:10px 11px;border-radius:14px;background:rgba(255,255,255,.045);border:1px solid var(--line)}',
      '.vcar-pstats b{display:block;font-family:var(--font-dis);font-size:21px;line-height:1;color:#fff}',
      '.vcar-pstats span{display:block;margin-top:6px;font-size:11px;font-weight:700;color:var(--muted-2)}',
      '.vcar-ptools{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:12px}',
      '.vcar-plb{font-size:11px;font-weight:800;color:var(--muted-2);margin-inline-end:3px}',
      '.vcar-tchip{font-size:10.5px;font-weight:800;color:#d9d4f5;background:rgba(255,255,255,.05);border:1px solid var(--line);border-radius:8px;padding:4px 8px}',
      '.vcar-ppath{margin-top:14px;padding:13px 14px 11px;border-radius:16px;background:rgba(255,255,255,.035);border:1px solid var(--line)}',
      '.vcar-pph{display:flex;align-items:center;justify-content:space-between;margin-bottom:11px}',
      '.vcar-pph b{font-size:12.5px;font-weight:800;color:#efeaff}',
      '.vcar-pph span{font-size:11px;color:var(--muted-2)}',
      '.vcar-pline{position:relative;display:flex;align-items:flex-start;justify-content:space-between;gap:4px}',
      '.vcar-pline::before{content:"";position:absolute;top:9px;inset-inline:14px;height:2px;border-radius:2px;background:linear-gradient(90deg,var(--vacc,var(--accent)),rgba(255,255,255,.1))}',
      '.vcar-node{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;flex:1 1 0;text-align:center}',
      '.vcar-node i{width:19px;height:19px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:9px;font-weight:900;color:var(--muted-2);background:#0d0a24;border:2px solid rgba(255,255,255,.2);z-index:1}',
      '.vcar-node.on i{border-color:var(--vacc,var(--accent));background:var(--vacc,var(--accent));color:#04121a;box-shadow:0 0 14px var(--vacc,var(--accent))}',
      '.vcar-node.done i{border-color:rgba(0,212,232,.55);color:var(--vacc,var(--accent))}',
      '.vcar-node b{font-size:10px;font-weight:700;line-height:1.4;color:var(--muted-2);max-width:96px}',
      '.vcar-node.on b{color:#fff}',
      '.vcar-pcta{display:flex;align-items:center;gap:9px;margin-top:auto;padding-top:16px;flex-wrap:wrap}',
      '.vcar-pnote{margin-inline-start:auto;font-size:11.5px;color:var(--muted-2)}',
      '.vcar-car{display:flex;flex-direction:column;min-width:0;border-radius:var(--radius);border:1px solid var(--line);background:linear-gradient(180deg,var(--panel),rgba(255,255,255,.018));-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);box-shadow:var(--shadow);padding:15px 12px 12px}',
      '.vcar-carhead{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 6px 4px}',
      '.vcar-carhead b{font-size:12.5px;font-weight:900;color:#fff}',
      '.vcar-carhead span{font-size:11px;color:var(--muted-2)}',
      '.vcar-railwrap{position:relative;flex:1 1 auto;display:flex;align-items:center;min-height:0;min-width:0;overflow:hidden}',
      '.vcar-rail{display:flex;align-items:center;gap:10px;width:100%;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;padding:16px 0;padding-inline:calc(50% - 88px);scrollbar-width:none;-ms-overflow-style:none;outline:none}',
      '.vcar-rail::-webkit-scrollbar{display:none}',
      '.vcar-rail:focus-visible{box-shadow:inset 0 0 0 2px rgba(0,212,232,.45);border-radius:14px}',
      '.vcar-card{flex:0 0 auto;width:176px;scroll-snap-align:center;display:flex;flex-direction:column;align-items:flex-start;padding:13px 13px 12px;border-radius:17px;text-align:start;cursor:pointer;font-family:inherit;color:inherit;background:linear-gradient(170deg,rgba(255,255,255,.065),rgba(255,255,255,.02));border:1px solid rgba(255,255,255,.11);box-shadow:0 22px 44px -30px rgba(0,0,0,.95);transform:scale(.9);opacity:.55;transition:transform .24s ease,opacity .24s ease,border-color .24s ease,box-shadow .24s ease}',
      '.vcar-card.on{transform:scale(1.06);opacity:1;border-color:var(--vaccL,rgba(0,212,232,.6));background:radial-gradient(240px 150px at 80% -20%,var(--vaccBg,rgba(0,212,232,.26)),transparent 70%),linear-gradient(170deg,rgba(255,255,255,.11),rgba(255,255,255,.03));box-shadow:0 30px 60px -30px rgba(0,212,232,.65),inset 0 1px 0 rgba(255,255,255,.2)}',
      '.vcar-cic{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:linear-gradient(158deg,var(--fc28,rgba(0,212,232,.28)),var(--fc10,rgba(0,212,232,.10)) 48%,rgba(10,7,24,.62));border:1px solid var(--fc32,rgba(0,212,232,.32));box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 12px 24px -16px var(--fc70,rgba(0,212,232,.5))}',
      '.vcar-cic svg{width:22px;height:22px}',
      '.vcar-card.on .vcar-cic{width:44px;height:44px;border-radius:14px}',
      '.vcar-card.on .vcar-cic svg{width:26px;height:26px}',
      '.vcar-cname{margin-top:10px;font-size:13.5px;font-weight:900;color:#fff;line-height:1.35}',
      '.vcar-card.on .vcar-cname{font-size:15.5px}',
      '.vcar-cen{font-family:var(--font-dis);font-style:normal;font-size:8.5px;letter-spacing:.1em;color:var(--muted-2);margin-top:4px;direction:ltr;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.vcar-cm{display:flex;gap:5px;flex-wrap:wrap;margin-top:9px}',
      '.vcar-cm em{font-style:normal;font-size:10px;font-weight:800;color:#c8c2e6;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.09);border-radius:8px;padding:3px 7px}',
      '.vcar-card.on .vcar-cm em{border-color:rgba(0,212,232,.35);background:rgba(0,212,232,.12);color:#fff}',
      '.vcar-arw{position:absolute;top:50%;transform:translateY(-50%);width:34px;height:34px;border-radius:50%;display:grid;place-items:center;z-index:2;cursor:pointer;background:rgba(12,8,32,.92);border:1px solid rgba(255,255,255,.16);color:#e6e2ff;box-shadow:0 14px 28px -16px rgba(0,0,0,.9);transition:border-color .2s,color .2s}',
      '.vcar-arw:hover{border-color:var(--vacc,var(--accent));color:var(--vacc,var(--accent))}',
      '.vcar-arw-p{inset-inline-start:-9px}',
      '.vcar-arw-n{inset-inline-end:-9px}',
      '.vcar-arw-n svg{transform:scaleX(-1)}',
      '.vcar-foot{display:flex;align-items:center;gap:9px;margin:6px 6px 0}',
      '.vcar-pos{font-size:11px;font-weight:800;color:var(--muted-2);flex:0 0 auto}',
      '.vcar-pos b{color:var(--vacc,var(--accent));font-size:12px}',
      '.vcar-prog{flex:1 1 auto;height:4px;border-radius:99px;background:rgba(255,255,255,.1);overflow:hidden}',
      '.vcar-prog u{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--vacc,var(--accent)),#7c3aed);transition:width .25s ease}',
      '.vcar-hint{font-size:10.5px;color:var(--muted-2);flex:0 0 auto}',
      '@media(max-width:980px){',
      '.vcar{margin:22px 0 6px}',
      '.vcar-head{flex-direction:column;align-items:flex-start;gap:10px}',
      '.vcar-head h2{font-size:22px}',
      '.vcar-head p{font-size:12px}',
      '.vcar-count{display:none}',
      '.vcar-stage{grid-template-columns:minmax(0,1fr);gap:12px}',
      '.vcar-prev{order:1;padding:15px}',
      '.vcar-car{order:2;padding:12px 9px 10px}',
      '.vcar-ptx h3{font-size:20px}',
      '.vcar-pbadge{display:none}',
      '.vcar-pstats{gap:6px}',
      '.vcar-pstats div{padding:8px 6px;border-radius:11px}',
      '.vcar-pstats b{font-size:16px}',
      '.vcar-pstats span{font-size:9px;margin-top:4px}',
      '.vcar-ptag{font-size:12px}',
      '.vcar-ppath{display:none}',
      '.vcar-pcta{gap:8px}',
      '.vcar-pnote{display:none}',
      '.vcar-rail{padding-inline:calc(50% - 66px)}',
      '.vcar-card{width:132px;padding:10px}',
      '.vcar-card.on{transform:scale(1.04)}',
      '.vcar-cname{font-size:11.5px}',
      '.vcar-card.on .vcar-cname{font-size:12.5px}',
      '.vcar-cen{font-size:7.5px}',
      '.vcar-cm em{font-size:9px;padding:2px 6px}',
      '.vcar-arw{width:28px;height:28px}',
      '.vcar-hint{display:none}',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function renderHome() {
    const tech = D.fields.filter(f => !f.soon);
    const rest = D.fields.filter(f => f.soon);

    const nFields = liveFields().length;
    const nPhases = D.fields.reduce((n, f) => n + (f.phases || []).length, 0);
    const nCert = D.fields.reduce((n, f) => n + (f.courses || []).filter(c => c.cert).length, 0);
    const nSteps = totalSteps.toLocaleString('en-US');
    const nCourses = D.fields.reduce((n, f) => n + (f.courses || []).length, 0);
    const curField = (function () {
      const started = D.fields.filter(f => progress[f.id] && Object.keys(progress[f.id]).length);
      return started[0] || D.fields.filter(f => f.id === 'programming')[0] || D.fields[0];
    })();
    const curPhases = (curField.phases || []).length;
    const curDone = allSteps(curField).filter(s => progress[curField.id] && progress[curField.id][s.id]);
    const lastStep = curDone.length ? curDone[curDone.length - 1] : null;

    app.innerHTML = `
      <section class="hero neo-stage">
        <div class="bigword" aria-hidden="true">فولت هب</div>
        <div class="neo-grid">
          <div class="neo-copy">
            <span class="badge"><span class="dot"></span>جديد · <b>${nFields} مجال</b> جاهز تختار منهم</span>
            <h1>من أول سطر كود<br>لشغل <em>حقيقي</em></h1>
            <p class="lede">مسارات كاملة لكل مجال: مراحل، خطوات، كورسات وشهادة في الآخر. تختار مجالك وتكمّل من المكان اللي وقفت فيه.</p>
            <div class="hero-cta" id="heroCta">
              <button class="btn" type="button" id="heroPick">اختار مجالك <svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" width="15" height="15"><path d="M14 6l-6 6 6 6"/></svg></button>
              <a class="btn ghost hero-secondary" href="/pages/all.html">شوف الأدوات</a>
              <a class="btn ghost hero-secondary" href="#/f/prompt/gen">برومبتات عامة</a>
            </div>
          </div>

          <div class="boltwrap" aria-hidden="true">
            <div class="glow"></div>
            <div class="glow cy"></div>
            <svg class="boltsvg" viewBox="0 0 300 470" aria-label="VoltHub chrome bolt">
        <defs>
          <linearGradient id="chrome" x1=".35" y1="0" x2=".62" y2="1">
            <stop offset="0" stop-color="#05070f"/><stop offset=".04" stop-color="#2b2f52"/>
            <stop offset=".07" stop-color="#f4f6ff"/><stop offset=".10" stop-color="#cfd6ff"/>
            <stop offset=".13" stop-color="#7f8ce0"/><stop offset=".17" stop-color="#141634"/>
            <stop offset=".21" stop-color="#2ea8c4"/><stop offset=".235" stop-color="#c9f4ff"/>
            <stop offset=".26" stop-color="#ffffff"/><stop offset=".30" stop-color="#8f9dff"/>
            <stop offset=".34" stop-color="#2a1a5e"/><stop offset=".40" stop-color="#0a0c1e"/>
            <stop offset=".45" stop-color="#7a5cff"/><stop offset=".475" stop-color="#e9ecff"/>
            <stop offset=".50" stop-color="#ffffff"/><stop offset=".53" stop-color="#b9c4ff"/>
            <stop offset=".57" stop-color="#12142f"/><stop offset=".62" stop-color="#1f93b4"/>
            <stop offset=".645" stop-color="#d6f6ff"/><stop offset=".67" stop-color="#ffffff"/>
            <stop offset=".71" stop-color="#5a4fd0"/><stop offset=".76" stop-color="#0b0d20"/>
            <stop offset=".81" stop-color="#8b93ff"/><stop offset=".835" stop-color="#ffffff"/>
            <stop offset=".86" stop-color="#6d4bff"/><stop offset=".90" stop-color="#12102a"/>
            <stop offset=".95" stop-color="#3b2f7a"/><stop offset="1" stop-color="#05070f"/>
          </linearGradient>
          <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#ffffff" stop-opacity=".95"/>
            <stop offset=".45" stop-color="#a78bfa" stop-opacity=".55"/>
            <stop offset="1" stop-color="#00d4e8" stop-opacity=".85"/>
          </linearGradient>
          <radialGradient id="hi" cx=".32" cy=".16" r=".52">
            <stop offset="0" stop-color="#ffffff" stop-opacity=".9"/>
            <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="sheenG" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#fff" stop-opacity="0"/>
            <stop offset=".5" stop-color="#fff" stop-opacity=".85"/>
            <stop offset="1" stop-color="#fff" stop-opacity="0"/>
          </linearGradient>
          <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="18"/></filter>
          <clipPath id="clip"><path d="M188 8 74 250h62L104 462l132-248h-66L188 8Z"/></clipPath>
        </defs>
        <path d="M188 8 74 250h62L104 462l132-248h-66L188 8Z" fill="url(#chrome)"/>
        <g clip-path="url(#clip)">
          <ellipse cx="92" cy="96" rx="120" ry="96" fill="url(#hi)" filter="url(#soft)" opacity=".6"/>
          <ellipse cx="210" cy="300" rx="90" ry="120" fill="#7c3aed" opacity=".28" filter="url(#soft)"/>
          <ellipse cx="120" cy="380" rx="80" ry="60" fill="#00d4e8" opacity=".22" filter="url(#soft)"/>
          <rect id="sheen" x="0" y="-60" width="86" height="600" fill="url(#sheenG)" opacity=".55" transform="translate(-260,0) rotate(16)"/>
          <rect x="150" y="-20" width="16" height="520" fill="#ffffff" opacity=".55" transform="rotate(6 158 240)"/>
          <rect x="172" y="-20" width="6" height="520" fill="#ffffff" opacity=".3" transform="rotate(6 175 240)"/>
          <path d="M188 8 74 250h62L104 462l132-248h-66L188 8Z" fill="none" stroke="#05070f" stroke-width="7" opacity=".55"/>
        </g>
        <path d="M188 8 74 250h62L104 462l132-248h-66L188 8Z" fill="none" stroke="url(#rim)" stroke-width="2.4" opacity=".8"/>
      </svg>
          </div>

          <aside class="neo-card neo-stats">
            <div class="big"><b dir="ltr">${nSteps}</b><span>خطوة عملية</span></div>
            <div class="three">
              <div><div class="ic"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#c4b5fd" stroke-width="1.8"><path d="M4 5h16v12H4z"/><path d="M8 21h8"/></svg></div><b dir="ltr">${nCourses}</b><span>كورس</span></div>
              <div><div class="ic"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#c4b5fd" stroke-width="1.8"><circle cx="12" cy="9" r="5"/><path d="M8 14l-2 7 6-3 6 3-2-7"/></svg></div><b dir="ltr">${nCert}</b><span>بشهادة</span></div>
              <div><div class="ic"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#c4b5fd" stroke-width="1.8"><path d="M4 6h7v6H4zM13 12h7v6h-7z"/></svg></div><b dir="ltr">${nFields}</b><span>مجال</span></div>
            </div>
            <div class="trust">
              <div class="lbl"><span class="d"></span>مصادر الكورسات</div>
              <div class="logos"><span>Coursera</span><span>Udemy</span><span>MIT OCW</span><span>Google</span></div>
            </div>
          </aside>

          <aside class="neo-card neo-map">
            <div class="head"><b>مسارك · ${esc(curField.name)}</b><span dir="ltr">${curPhases} مراحل</span></div>
            <div class="map">
              <svg viewBox="0 0 240 104" preserveAspectRatio="none">
                <defs><linearGradient id="neoRt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#00d4e8"/><stop offset="1" stop-color="#a78bfa"/></linearGradient>
                <radialGradient id="neoPg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#a78bfa" stop-opacity=".9"/><stop offset="1" stop-color="#a78bfa" stop-opacity="0"/></radialGradient></defs>
                <g stroke="rgba(255,255,255,.07)" stroke-width="1">
                  <path d="M0 26h240M0 52h240M0 78h240M48 0v104M96 0v104M144 0v104M192 0v104"/>
                </g>
                <path d="M14 82 Q60 70 74 52 T130 44 T196 26" fill="none" stroke="url(#neoRt)" stroke-width="2.4" stroke-linecap="round" opacity=".95"/>
                <path d="M14 82 Q60 70 74 52 T130 44" fill="none" stroke="#00d4e8" stroke-width="2.4" stroke-linecap="round" opacity=".35"/>
                <circle cx="196" cy="26" r="16" fill="url(#neoPg)"/>
                <circle cx="196" cy="26" r="4.5" fill="#fff"/>
                <circle cx="14" cy="82" r="3.5" fill="#00d4e8"/>
              </svg>
            </div>
            <div class="foot"><span>${lastStep ? 'وقفت عند' : 'جاهز تبدأ'}</span><b>${esc(lastStep ? lastStep.title : (curField.phases && curField.phases[0] ? curField.phases[0].title : 'المرحلة 1'))}</b></div>
          </aside>
        </div>
      </section>

      <div class="wrap">
        ${fieldCarouselHTML(curField)}
        <div id="questHome"></div>
        <div id="planHome"></div>
        <div id="recentHome"></div>
      </div>`;

    const pick = document.getElementById('heroPick');
    if (pick) pick.addEventListener('click', () => {
      const target = document.getElementById('fieldCarousel');
      if (!target) return;
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 68, behavior: 'smooth' });
    });
    /* زرار «المزيد» اتشال: التلاتة بيظهروا مع بعض على الموبايل وبيلفّوا سطرين */
    const top = document.getElementById('topSearch');
    if (top) top.value = '';
    renderQuestHome();
    renderPlanHome();
    renderRecentHome();
    wireFieldCarousel();
  }

  /* ---------- طقم أيقونات واحد للتابات ----------
     كل تابات صفحة المجال من نفس العيلة: SVG، ٢٤×٢٤، خط ١.٧، rounded.
     قبل كده كان فيه إيموجي ملّون + رموز نصية (◈ ★ ▶ ▤) + SVG،
     والرموز النصية كانت بتطلع مربعات على الأجهزة اللي مفيهاش الخط. */
  const TAB_ICON = {
    roadmap: '<circle cx="5.8" cy="18.2" r="2.1"/><circle cx="18.2" cy="5.8" r="2.1"/><path d="M7.9 18.2h4.6a2.9 2.9 0 0 0 0-5.8H11a2.9 2.9 0 0 1 0-5.8h5.1"/>',
    videos: '<rect x="3.6" y="5.4" width="16.8" height="13.2" rx="3.2"/><path d="m10.6 9.4 4.6 2.6-4.6 2.6z"/>',
    courses: '<path d="M3.4 9.1 12 5.3l8.6 3.8-8.6 3.8z"/><path d="M7 11v3.5c0 1.7 2.2 2.7 5 2.7s5-1 5-2.7V11"/>',
    books: '<path d="M12 6.3c-1.7-1.4-3.9-1.9-6.6-1.9v12.9c2.7 0 4.9.5 6.6 1.9 1.7-1.4 3.9-1.9 6.6-1.9V4.4c-2.7 0-4.9.5-6.6 1.9z"/><path d="M12 6.3v12.9"/>',
    summary: '<path d="M8.4 7h11M8.4 12h11M8.4 17h7"/><path d="M4.7 7h.01M4.7 12h.01M4.7 17h.01"/>',
    tools: '<path d="M3 8.6h18v9.9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/><path d="M8.6 8.6V6.2a1.6 1.6 0 0 1 1.6-1.6h3.6a1.6 1.6 0 0 1 1.6 1.6v2.4"/><path d="M3 13.2h18"/>',
    templates: '<path d="M6.8 3.8h6.6L18.8 9.3v10.9H6.8z"/><path d="M13.4 3.8v5.5h5.4"/>',
    files: '<path d="M3.6 7.4h5.1l1.9 2.2h9.8v9.2H3.6z"/>',
    notes: '<path d="M15.4 4.7 19.3 8.6 8.7 19.2H4.8v-3.9z"/><path d="m13.6 6.5 3.9 3.9"/>',
    creators: '<circle cx="12" cy="8.2" r="3.5"/><path d="M5.4 19.6c.6-3.2 3.3-5.1 6.6-5.1s6 1.9 6.6 5.1"/>',
    news: '<path d="M12 4.5 20.6 19.4H3.4z"/><path d="M12 9.6v4.2M12 16.5h.01"/>',
    opportunities: '<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="3.5"/>',
    prompts: '<path d="M20.4 5.6H3.6v10.6h4.3v3.5l4.4-3.5h8.1z"/><path d="M7.6 9.4h8.8M7.6 12.4h5.6"/>',
    vocab: '<path d="M4.4 5.4h8.8a2.6 2.6 0 0 1 2.6 2.6v10.4H7a2.6 2.6 0 0 1-2.6-2.6z"/><path d="M15.8 8h2.2a1.6 1.6 0 0 1 1.6 1.6v8.8H9.4"/><path d="M7.4 9.2h5.2M7.4 12.2h5.2"/>',
    sentences: '<rect x="3.6" y="5.2" width="16.8" height="13.6" rx="2.6"/><path d="M3.6 9.8h16.8M9.8 9.8v9"/>',
    grammar: '<path d="M8.6 8.2 5.4 12l3.2 3.8M15.4 8.2 18.6 12l-3.2 3.8"/><path d="M13.4 6.4l-2.8 11.2"/>',
    listening: '<path d="M4.2 13.6v-1.8a7.8 7.8 0 0 1 15.6 0v1.8"/><path d="M4.2 13.4h2.4v5.2H5.6a1.4 1.4 0 0 1-1.4-1.4zM19.8 13.4h-2.4v5.2h1a1.4 1.4 0 0 0 1.4-1.4z"/>',
    shadowing: '<circle cx="12" cy="16.4" r="2.2"/><path d="M12 4.4v9.8M6.4 8.4v3.2M17.6 8.4v3.2M3.4 10v1.2M20.6 10v1.2"/>',
    podcasts: '<rect x="9.2" y="3.4" width="5.6" height="10" rx="2.8"/><path d="M5.6 11.4a6.4 6.4 0 0 0 12.8 0M12 17.8v2.6M9 20.4h6"/>',
    speaking: '<path d="M20.2 11.2c0 3.4-3.6 6.2-8.2 6.2-1 0-2-.1-2.9-.4L4.2 19l1.2-3.4c-1-1.1-1.6-2.5-1.6-4.4 0-3.4 3.6-6.2 8.2-6.2s8.2 2.8 8.2 6.2z"/><path d="M9 8.8h6M9 11.6h4"/>',
    writing: '<path d="M4.6 19.4l1-4.2L15.9 5a1.9 1.9 0 0 1 2.7 0l.4.4a1.9 1.9 0 0 1 0 2.7L8.8 18.4z"/><path d="M14.4 6.6l3 3"/>',
    formats: '<rect x="4.4" y="3.8" width="15.2" height="16.4" rx="2"/><path d="M8 8.2h8M8 11.6h8M8 15h5"/>',
    quiz: '<circle cx="12" cy="12" r="8.2"/><path d="M9.4 9.4a2.6 2.6 0 1 1 3.4 2.5c-.6.2-.8.7-.8 1.3v.6"/><path d="M12 16.9h.01"/>',
    playlists: '<rect x="3.4" y="5" width="12.6" height="9.4" rx="2.4"/><path d="M19.4 7.6v10.2a1.6 1.6 0 0 1-2.4 1.4l-3.6-2"/><path d="m8 8.6 3.6 2-3.6 2z"/>'
  };
  function tabIco(name) {
    const p = TAB_ICON[name] || '';
    return `<span class="tab-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${p}</svg></span>`;
  }

  function svgIcon(name) {
    const p = (D.icons || {})[name];
    return p || '';
  }

  /* أيقونة المجال الخاصة (js/field-icons.js) — لو الملف مش متحمّل بنرجع للأيقونة القديمة */
  function fieldIcon(f) {
    const id = f && typeof f === 'object' ? f.id : f;
    const s = id && window.VOLTHUB_FIELD_ICONS ? window.VOLTHUB_FIELD_ICONS[id] : '';
    return s || svgIcon(f && f.icon);
  }

  /* متغيرات لون المجال للمربع الزجاجي (البليت) — نفس ألوان vcarColorOf */
  function fieldVars(f) {
    if (!f) return '';
    let c;
    try { c = vcarColorOf(f); } catch (e) { return ''; }
    const r = parseInt(c.slice(1, 3), 16), g = parseInt(c.slice(3, 5), 16), b = parseInt(c.slice(5, 7), 16);
    const rgba = a => 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
    return '--fc:' + c + ';--fc28:' + rgba(.28) + ';--fc10:' + rgba(.10) + ';--fc32:' + rgba(.32) + ';--fc70:' + rgba(.70) + ';';
  }
  /* صورة مصغّرة ليوتيوب: i.ytimg.com الأول (نفس الـCDN من غير redirect)،
     ولو فشلت بنجرّب img.youtube.com، ولو فشلت برضه بنشيل الصورة ونسيب
     البلاسهولدر (مفيش أيقونة صورة مكسورة في الواجهة). */
  function ytThumbHTML(id, alt, cls) {
    return `<img${cls ? ` class="${esc(cls)}"` : ''} loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="${esc(alt || '')}" data-ytid="${esc(id)}" data-try="0" src="https://i.ytimg.com/vi/${esc(id)}/hqdefault.jpg" onerror="vhThumbFail(this)">`;
  }
  window.vhThumbFail = function (im) {
    const id = im.getAttribute('data-ytid') || '';
    if (im.getAttribute('data-try') === '0' && id) {
      im.setAttribute('data-try', '1');
      im.src = 'https://img.youtube.com/vi/' + id + '/hqdefault.jpg';
      return;
    }
    if (im.parentNode) im.parentNode.classList.add('off');
    im.remove();
  };

  /* كارت الفيديو: الصورة هي الكارت، العنوان فوقها من تحت، وشريط تحتها فيه القناة
     والرقم (مشاهدات لو موجودة) وخط سماوي رفيع في الآخر.
     المدة/عدد الدروس بتظهر في الشريحة لو الفيديو معاه dur أو lessons في data.js. */
  const VH_BOLT = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2 4.5 13.6H11l-1 8.4L19.5 10H13z"/></svg>';
  function videoCard(v) {
    const url = 'https://www.youtube.com/watch?v=' + encodeURIComponent(v.id);
    const dur = v.dur || v.lessons || '';
    const chip = dur ? `<span class="vid-chip">${esc(dur)}</span>` : '';
    const num = v.views ? `<span class="vid-num">${esc(v.views)}</span>` : '<span class="vid-num">يوتيوب</span>';
    return `<a class="vid" href="${url}" target="_blank" rel="noopener noreferrer">
      <span class="vid-shot">${ytThumbHTML(v.id, v.title)}<span class="vid-scrim"></span><span class="vid-play">▶</span>${chip}<b class="vid-title" dir="auto">${esc(v.title)}</b></span>
      <span class="vid-strip"><span class="vid-av">${VH_BOLT}</span><span class="vid-ch">${esc(v.channel)}</span>${num}</span>
      <span class="vid-line"><i></i></span></a>`;
  }

  /* كارت الفيديو الجديد (Uiverse · EddyBel stale-mule-90) — تاب «فيديوهات» بس.
     الستايل كله في css/uv-card.css وكل الكلاسات uv- عشان ماتلمسش حاجة في الموقع.
     نفس بيانات الفيديو اللي في data.js: id / title / channel / views / dur|lessons. */
  const UV_PLAY = '<svg width="8" height="8" viewBox="-0.5 0 7 7" aria-hidden="true"><path fill="#EAECEE" d="M296.494737,3608.57322 L292.500752,3606.14219 C291.83208,3605.73542 291,3606.25002 291,3607.06891 L291,3611.93095 C291,3612.7509 291.83208,3613.26444 292.500752,3612.85767 L296.494737,3610.42771 C297.168421,3610.01774 297.168421,3608.98319 296.494737,3608.57322"/></svg>';
  /* صور القنوات: data/channels.js — الاسم زي ما هو في data.js، والقيمة ملف محلي.
     لو القناة مش موجودة أو الصورة فشلت، الصورة بتتشال ودايرة التدرّج الأصلية بتبان. */
  const UV_CHANNELS = (typeof window !== 'undefined' && window.VH_CHANNELS) || {};
  function uvChannelAvatar(channel) {
    const src = UV_CHANNELS[channel];
    if (!src) return '';
    return `<img src="${esc(src)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`;
  }
  function uvVideoCard(v) {
    const url = 'https://www.youtube.com/watch?v=' + encodeURIComponent(v.id);
    const dur = v.dur || v.lessons || '';
    const len = dur ? `<p class="uv-card__len">${esc(dur)}</p>` : '';
    return `<a class="uv-card" href="${url}" target="_blank" rel="noopener noreferrer">
      <div class="uv-card__view">
        ${ytThumbHTML(v.id, v.title, 'uv-card__thumb')}
        <div class="uv-card__view__data">
          <p class="uv-card__view__preview">معاينة</p>
          <p class="uv-card__play__icon">${UV_PLAY}</p>
          ${len}
        </div>
      </div>
      <div class="uv-card__content">
        <p class="uv-channel__video__name" dir="auto">${esc(v.title)}</p>
        <div class="uv-channel__data">
          <div class="uv-channel__img">${uvChannelAvatar(v.channel)}</div>
          <div class="uv-channel__data__text">
            <p class="uv-channel__name">${esc(v.channel || 'يوتيوب')}</p>
            <div class="uv-channel__subdata">
              <p class="uv-channel__views">${esc(v.views || 'يوتيوب')}</p>
            </div>
          </div>
        </div>
      </div>
    </a>`;
  }

  function cardHTML(f) {
    const p = fieldProgress(f);
    const ico = `<div class="fc-ico">${fieldIcon(f)}</div>`;
    const foot = f.go
      ? `<div class="fc-foot"><span class="fc-go">${esc(f.goLabel || 'افتح ←')}</span></div>`
      : `<div class="fc-bar"><i style="width:${p.pct}%"></i></div>
        <div class="fc-foot">
          <span><b dir="ltr">${p.done}/${p.total}</b> خطوة · <b dir="ltr">${p.pct}%</b></span>
          <span class="fc-go">افتح المسار ←</span>
        </div>`;
    return `
      <a class="field-card" href="${f.go || ('#/f/' + f.id + '/roadmap')}" style="${fieldVars(f)}">
        <div class="fc-top">
          ${ico}
          <div>
            <h3 class="fc-title">${esc(f.name)}</h3>
            <div class="fc-en">${esc(f.en)}</div>
          </div>
        </div>
        <p class="fc-desc">${esc(f.tagline)}</p>
        ${foot}
      </a>`;
  }

  function chipHTML(f) {
    return `
            <a class="chip" href="#/f/${f.id}/tools">
              <span class="chip-ico">${fieldIcon(f)}</span><span>${esc(f.name)}</span>
              <span class="soon">قريبًا</span>
            </a>`;
  }

  /* كارت تخصص جوه صفحة المجال الأب — نفس كارت المجالات بس أصغر */
  function subCardHTML(f) {
    const p = fieldProgress(f);
    return `
      <a class="field-card sub" href="#/f/${f.id}/roadmap" style="${fieldVars(f)}">
        <div class="fc-top">
          <div class="fc-ico">${fieldIcon(f)}</div>
          <div>
            <h3 class="fc-title">${esc(f.name)}</h3>
            <div class="fc-en">${esc(f.en || '')}</div>
          </div>
        </div>
        <p class="fc-desc">${esc(f.tagline)}</p>
        <div class="fc-bar"><i style="width:${p.pct}%"></i></div>
        <div class="fc-foot">
          <span><b dir="ltr">${p.done}/${p.total}</b> خطوة · <b dir="ltr">${p.pct}%</b></span>
          <span class="fc-go">افتح ←</span>
        </div>
      </a>`;
  }

  /* ============================================================
     التخصصات جوه «اللغات» — «بينتو المحطات» (ديسمبر ٣٠)
     كارت لكل لغة بحجم مختلف حسب طول مسارها، وجوه كل كارت محطاته
     الحقيقية (f.phases) وأول محطة معلّمة «تبدأ من هنا».
     مستخدم في مجال اللغات بس — باقي المجالات لسه على subCardHTML.
     ============================================================ */
  const LSPEC_GLYPH = { english: 'Aa', german: 'ü', spanish: 'ñ', french: 'é', japanese: 'あ', korean: '한' };

  function langSpecCard(f, size, parent) {
    const p = fieldProgress(f);
    const stages = (Array.isArray(f.outline) && f.outline.length
      ? f.outline
      : (f.phases || []).map(function (ph) { return ph && ph.title; })).filter(Boolean);
    const glyph = LSPEC_GLYPH[f.id] || String(f.en || f.name || '').trim().charAt(0);
    const cjk = /[\u3040-\u30ff\uac00-\ud7af]/.test(glyph) ? ' is-cjk' : '';
    return `
      <a class="lspec-card lspec-${size}" href="#/f/${f.id}/roadmap" style="${fieldVars(parent || f)}">
        <span class="lspec-g${cjk}" aria-hidden="true">${esc(glyph)}</span>
        <span class="lspec-hd">
          <b class="lspec-name">${esc(f.name)}</b>
          <i class="lspec-en">${esc(f.en || '')}</i>
        </span>
        ${stages.length ? `<span class="lspec-mark">تبدأ من هنا</span>
        <span class="lspec-stops">${stages.map(function (t, i) {
          return `<span class="lspec-st${i === 0 ? ' first' : ''}">${esc(t)}</span>`;
        }).join('')}</span>` : ''}
        <span class="lspec-ft"><b>${p.total}</b> خطوة <span class="lspec-go">افتح ←</span></span>
      </a>`;
  }

  function langSpecsHTML(kids, parent) {
    /* الأطول الأول، وأحجام الكروت على ترتيب الطول: أطول مسار عريض وكبير،
       اللي بعده عمودين، الرابع عريض، والباقي كروت صغيرة. */
    const sorted = kids.slice().sort(function (a, b) {
      return fieldProgress(b).total - fieldProgress(a).total;
    });
    return `<div class="lspec-grid">${sorted.map(function (k, i) {
      const size = i === 0 ? 'xl' : i <= 2 ? 'lg' : i === 3 ? 'md' : 'sm';
      return langSpecCard(k, size, parent);
    }).join('')}</div>`;
  }

  /* التخصصات اللي بتتعرض جوه المجال الأب: أي مجال الأب فيه خطوة بتشاور على #/f/<id>/ (نفس منطق parentFieldOf) */
  function childFieldsOf(fieldId) {
    const f = fieldById(fieldId);
    if (!f) return [];
    const seen = {};
    const out = [];
    (f.phases || []).forEach(function (ph) {
      (ph.steps || []).forEach(function (st) {
        (st.links || []).forEach(function (l) {
          if (!l || typeof l.url !== 'string' || l.url.indexOf('#/f/') !== 0) return;
          const id = l.url.slice(4).split('/')[0];
          if (!id || id === fieldId || seen[id]) return;
          const kid = fieldById(id);
          if (!kid) return;
          seen[id] = true;
          out.push(kid);
        });
      });
    });
    return out;
  }

  /* ============================================================
     البحث (ديسمبر ٢٠٢٦)
     لوحة بحث كاملة: آخر عمليات البحث، آخر حاجة اتفتحت، فلاتر بالنوع،
     تمييز الكلمة اللي اتكتبت، «يمكن تقصد»، عدّاد نتايج + وقت، لينك لكل
     نتيجة، Ctrl+K و«/»، وبحث جوّه المجال الواحد مع زرار يوسّعه للموقع.
     كلها على الجهاز: مفيش سيرفر ولا مكتبة برا.
     ============================================================ */

  /* خانة البحث بقت واحدة في الناف بار (والنسخة اللي جوه درج القائمة). */
  function navSearchEl() {
    return document.getElementById('vhSearch') || document.getElementById('topSearch');
  }
  function navSearchSync(v, source) {
    ['vhSearch', 'topSearch', 'vhSearchDrawer'].forEach((id) => {
      const el = document.getElementById(id);
      if (el && el !== source && el.value !== v) el.value = v;
    });
  }

  /* ---------- تطبيع النص: دالة واحدة لكل الموقع في js/search-norm.js ---------- */
  const SX_TASHKEEL = /[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/;   /* من غير /g: بنستخدم test على حرف حرف */
  const SX_LETTER = /[\p{L}\p{N}]/u;
  const SX_FIX_MAP = VHNorm.FIX;

  /* بيرجّع النص المطبَّع + خريطة لكل حرف مطبَّع بيرجّعه لمكانه في الأصل
     (عشان نعلّم الكلمة اللي اتكتبت في العنوان الأصلي) */
  function sxNormMap(str) {
    const s = String(str == null ? '' : str);
    let norm = '';
    const map = [];
    for (let i = 0; i < s.length; i++) {
      let ch = s.charAt(i);
      if (SX_TASHKEEL.test(ch)) continue;
      ch = ch.toLowerCase();
      if (SX_FIX_MAP[ch]) ch = SX_FIX_MAP[ch];
      if (!SX_LETTER.test(ch)) {
        if (norm && norm.charAt(norm.length - 1) !== ' ') { norm += ' '; map.push(i); }
        continue;
      }
      norm += ch; map.push(i);
    }
    while (norm.charAt(norm.length - 1) === ' ') { norm = norm.slice(0, -1); map.pop(); }
    return { norm, map };
  }
  /* نسخة سريعة: بترجّع النص المطبَّع وبس (من غير خريطة) — دي اللي بيستخدمها الفهرس */
  function sxNorm(str) {
    return VHNorm.norm(str);
  }

  /* بيلوّن الكلمات المطلوبة جوه النص الأصلي بأمان (كل حاجة بتتعمل escape) */
  function sxHighlight(text, tokens) {
    const src = String(text == null ? '' : text);
    if (!tokens || !tokens.length) return esc(src);
    const nm = sxNormMap(src);
    if (!nm.norm) return esc(src);
    const ranges = [];
    tokens.forEach((t) => {
      if (!t) return;
      let from = 0, at;
      while ((at = nm.norm.indexOf(t, from)) !== -1) {
        const a = nm.map[at], b = nm.map[at + t.length - 1];
        if (a != null && b != null) ranges.push([a, b + 1]);
        from = at + t.length;
      }
    });
    if (!ranges.length) return esc(src);
    ranges.sort((x, y) => x[0] - y[0]);
    const merged = [];
    ranges.forEach((r) => {
      const last = merged[merged.length - 1];
      if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
      else merged.push([r[0], r[1]]);
    });
    let out = '', cur = 0;
    merged.forEach((r) => {
      out += esc(src.slice(cur, r[0])) + '<mark class="sx-mark">' + esc(src.slice(r[0], r[1])) + '</mark>';
      cur = r[1];
    });
    return out + esc(src.slice(cur));
  }

  /* ---------- أنواع المحتوى في البحث ---------- */
  const SX_KINDS = [
    ['field', 'مجال'], ['stage', 'مرحلة'], ['step', 'خطوة'], ['course', 'كورس'],
    ['book', 'كتاب'], ['tool', 'أداة'], ['video', 'فيديو'], ['tpl', 'قالب']
  ];
  const SX_LABEL = {};
  SX_KINDS.forEach((k) => { SX_LABEL[k[0]] = k[1]; });
  const SX_W = { field: 26, stage: 18, step: 20, course: 14, book: 12, tool: 13, video: 11, tpl: 9 };

  /* ---------- فهرس البحث (بيتبني مرة واحدة عند أول بحث) ---------- */
  let SX = null;

  function sxItem(k, f, title, sub, href, hayTail, nt, pi) {
    const t = nt == null ? sxNorm(title) : nt;
    return {
      k, fid: f.id, fname: f.name, title: String(title || ''), sub: String(sub || ''), href,
      nt: t, hay: t + ' ' + f.sxHay + (hayTail ? ' ' + hayTail : ''), done: 0,
      pi: (pi == null ? -1 : pi)   /* رقم المرحلة جوه المجال — منه بنقدّر المستوى */
    };
  }

  function sxBuild() {
    if (SX) return SX;
    const items = [], byField = {};
    D.fields.forEach((f) => {
      const list = byField[f.id] = [];
      const add = (it) => { items.push(it); list.push(it); };
      f.sxHay = sxNorm(f.name) + ' ' + sxNorm(f.en || '') + ' ' + sxNorm(f.tagline || '');
      add(sxItem('field', f, f.name, (f.en ? f.en + ' · ' : '') + (f.tagline || ''), '#/f/' + f.id + '/roadmap', ''));
      (f.phases || []).forEach((ph, pi) => {
        const nPh = sxNorm(ph.title);
        add(sxItem('stage', f, ph.title, f.name + ' · مرحلة ' + (pi + 1), '#/f/' + f.id + '/roadmap/stage-' + pi, nPh + ' ' + sxNorm(ph.note || ''), null, pi));
        (ph.steps || []).forEach((s) => {
          const it = sxItem('step', f, s.title, f.name + ' · ' + ph.title, '#/f/' + f.id + '/roadmap/' + encodeURIComponent(s.id), nPh + ' ' + sxNorm(s.desc || ''), null, pi);
          it.sid = s.id;
          if (progress[f.id] && progress[f.id][s.id]) it.done = 1;
          add(it);
        });
        if (ph.video && ph.video.title) add(sxItem('video', f, ph.video.title, f.name + ' · ' + ph.title, '#/f/' + f.id + '/videos', nPh + ' ' + sxNorm(ph.video.channel || ''), null, pi));
      });
      if (f.featured && f.featured.title) add(sxItem('video', f, f.featured.title, f.name + ' · فيديو البداية', '#/f/' + f.id + '/videos', sxNorm(f.featured.channel || '')));
      (f.courses || []).forEach((c, i) => {
        add(sxItem('course', f, c.name, f.name + ' · ' + (c.provider || 'كورس'), '#/f/' + f.id + '/courses/course-' + i, sxNorm(c.provider || '') + ' ' + sxNorm(c.note || '') + ' ' + sxNorm(c.group || '')));
      });
      (f.books || []).forEach((b, i) => {
        add(sxItem('book', f, b.title, f.name + ' · ' + (b.author || 'كتاب'), '#/f/' + f.id + '/books/book-' + i, sxNorm(b.author || '') + ' ' + sxNorm(b.note || '')));
      });
      (f.tools || []).forEach((tid) => {
        const m = (T && T.meta) ? T.meta[tid] : null;
        if (m) add(sxItem('tool', f, m.title, f.name + ' · أداة', '#/f/' + f.id + '/tools/' + encodeURIComponent(tid), sxNorm(m.desc || '')));
      });
      (f.templates || []).forEach((tid, i) => {
        const tp = (D.templates || {})[tid];
        if (tp) add(sxItem('tpl', f, tp.title, f.name + ' · قالب', '#/f/' + f.id + '/templates/tpl-' + i, sxNorm(tp.desc || '')));
      });
    });
    /* كلمات العناوين بس — دي اللي «يمكن تقصد» بتقترح منها */
    const vocab = [], seen = {};
    items.forEach((it) => {
      it.nt.split(' ').forEach((w) => {
        if (w.length < 3 || seen[w]) return;
        seen[w] = 1; vocab.push(w);
      });
    });
    SX = { items, byField, vocab };
    return SX;
  }

  /* مسافة الحروف — بترجع أكبر من الحد بسرعة لو الكلمتين بعيدين */
  function sxLev(a, b, max) {
    if (a === b) return 0;
    const la = a.length, lb = b.length;
    if (Math.abs(la - lb) > max) return max + 1;
    let prev = new Array(lb + 1), cur = new Array(lb + 1), i, j;
    for (j = 0; j <= lb; j++) prev[j] = j;
    for (i = 1; i <= la; i++) {
      cur[0] = i;
      let best = cur[0];
      for (j = 1; j <= lb; j++) {
        const cost = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
        if (cur[j] < best) best = cur[j];
      }
      if (best > max) return max + 1;
      const t = prev; prev = cur; cur = t;
    }
    return prev[lb];
  }

  /* «يمكن قصد»: أقرب كلمة في العناوين لكل كلمة كتبها */
  function sxDidYouMean(tokens) {
    if (!tokens.length) return [];
    const idx = sxBuild();
    const out = [];
    tokens.forEach((t) => {
      if (t.length < 3) return;
      const max = t.length <= 4 ? 1 : (t.length <= 7 ? 2 : 3);
      let best = '', bestD = max + 1;
      for (let i = 0; i < idx.vocab.length; i++) {
        const w = idx.vocab[i];
        if (Math.abs(w.length - t.length) > max) continue;
        const d = sxLev(t, w, bestD - 1);
        if (d < bestD) { bestD = d; best = w; if (d === 1) break; }
      }
      if (best && bestD <= max) out.push({ from: t, to: best, d: bestD });
    });
    return out;
  }

  /* fuse.min.js محلي في libs/ (الـCSP بيمنع الـCDN) وبيتحمّل بدري في الخلفية
     عشان يبقى جاهز أول ما حد يكتب كلمة فيها غلطة. لو ماوصلش لأي سبب، البحث
     الحرفي بيفضل شغال عادي — مفيش أي حاجة بتقف على المكتبة دي. */
  (function vhLoadFuse() {
    if (window.Fuse || typeof document === 'undefined') return;
    try {
      const sc = document.createElement('script');
      sc.src = 'libs/fuse.min.js';
      sc.async = true;
      document.head.appendChild(sc);
    } catch (e) {}
  })();

  /* ============================================================
     مطابقة تقريبية بـfuse.js — للغلطات الإملائية
     بتشتغل بس لما المطابقة الحرفية متلاقيش ولا نتيجة. المكتبة محلية في
     libs/fuse.min.js (الـCSP بيمنع الـCDN) وبتتحمّل من نفس الملف فوق.
     ============================================================ */
  const SX_FUZZY_LIMIT = 200;

  /* قد إيه نسمح بغلطات في الكلمة: ٤ حروف أو أقل مفيش سماح أصلًا (غلطة واحدة
     في ٤ حروف معناها إن أي كلمة فيها تلات حروف منها هتتطابق)، وبعد كده غلطة
     لحد ٩ حروف، اتنين لحد ١٣، وتلات بعد كده. */
  function sxFuzzyMax(word) {
    const n = word.length;
    if (n < 5) return 0;
    const errors = n < 10 ? 1 : n < 14 ? 2 : 3;
    return Math.min(0.3, (errors + 0.5) / n);
  }

  /* ثلاثيات حروف من العناوين — بتختار المرشحين قبل فايز. من غيرها البحث
     التقريبي على ٥٦٠٠ عنصر بياخد ١٠٠ مللي في كل حرف؛ معاها ٢–٥ مللي. */
  let sxTri = null;
  function sxTriIndex() {
    if (sxTri) return sxTri;
    const map = new Map();
    sxBuild().items.forEach((it, i) => {
      const str = it.nt;
      const used = Object.create(null);
      for (let p = 0; p + 3 <= str.length; p++) {
        const g = str.slice(p, p + 3);
        if (used[g]) continue;
        used[g] = 1;
        const list = map.get(g);
        if (list) list.push(i); else map.set(g, [i]);
      }
    });
    sxTri = map;
    return map;
  }
  function sxTriCandidates(word) {
    const map = sxTriIndex();
    const picked = Object.create(null);
    const out = [];
    for (let p = 0; p + 3 <= word.length; p++) {
      const list = map.get(word.slice(p, p + 3));
      if (!list) continue;
      for (let k = 0; k < list.length; k++) {
        const idx = list[k];
        if (picked[idx]) continue;
        picked[idx] = 1;
        out.push(idx);
      }
    }
    return out;
  }

  /* مطابقة كلمة واحدة جوه مجموعة عناصر: بترجّع خريطة (رقم العنصر → الدرجة).
     الكلمة القصيرة (٤ حروف أو أقل) لازم تكون موجودة زي ما هي؛ الأطول بيدوّر
     عليها فايز بالسماح المناسب لطولها. */
  function sxFuzzyToken(tok, ids, docs) {
    const out = Object.create(null);
    const max = sxFuzzyMax(tok);
    if (max === 0) {
      for (let i = 0; i < ids.length; i++) {
        if (docs[ids[i]].hay.indexOf(tok) !== -1) out[ids[i]] = 0;
      }
      return out;
    }
    if (!ids.length) return out;
    const fz = new window.Fuse(ids.map((i) => docs[i]), {
      includeScore: true,
      ignoreLocation: true,
      ignoreFieldNorm: true,
      minMatchCharLength: 2,
      threshold: max,                  /* لازم هنا: fuse ٧ مابيقراش threshold من search() */
      keys: [
        { name: 'nt', weight: 0.6 },   /* العنوان */
        { name: 'hay', weight: 0.4 }   /* العنوان + المجال + الشرح */
      ]
    });
    fz.search(tok, { limit: SX_FUZZY_LIMIT }).forEach((r) => {
      out[ids[r.refIndex]] = (typeof r.score === 'number' ? r.score : 1);
    });
    return out;
  }

  /* بترجّع [{it, score}] مرتبة بالأنسب. كل كلمة في البحث بتتطابق لوحدها،
     والعنصر لازم تلاقيه كل الكلمات (مش أي كلمة) — عشان غلطة في كلمة واحدة
     ما تفتحش الباب لكلام مالوش علاقة.
     بنبدأ بالكلمة اللي مرشحيها أقل، وكل كلمة بعدها بتدور جوه اللي فاضل بس،
     فالبحث بكلمتين مش بيبقى أبطأ من كلمة واحدة. */
  function sxFuzzyHits(nq, pool, scoped) {
    if (typeof window.Fuse !== 'function') return [];
    const tokens = nq.split(' ').filter(Boolean);
    if (!tokens.length) return [];
    if (!tokens.some((t) => sxFuzzyMax(t) > 0)) return [];
    const docs = scoped ? pool : sxBuild().items;
    const all = scoped ? docs.map((_, i) => i) : null;
    const jobs = tokens.map((tok) => ({
      tok: tok,
      ids: all || (sxFuzzyMax(tok) === 0 ? null : sxTriCandidates(tok))
    }));
    if (jobs.some((j) => j.ids && !j.ids.length)) return [];
    jobs.sort((a, b) => ((a.ids ? a.ids.length : Infinity) - (b.ids ? b.ids.length : Infinity)));

    let cur = jobs[0].ids || all;
    let acc = null;
    for (let j = 0; j < jobs.length; j++) {
      const job = jobs[j];
      let ids;
      if (j === 0) ids = job.ids || all;
      else if (job.ids) {
        const keep = Object.create(null);
        for (let q = 0; q < job.ids.length; q++) keep[job.ids[q]] = 1;
        ids = cur.filter((id) => keep[id]);
      } else ids = cur;
      if (!ids.length) return [];
      const map = sxFuzzyToken(job.tok, ids, docs);
      const next = Object.create(null);
      const out = [];
      for (let i = 0; i < ids.length; i++) {
        const id = ids[i];
        const sc = map[id];
        if (sc === undefined) continue;
        next[id] = (acc ? acc[id] : 0) + sc;
        out.push(id);
      }
      if (!out.length) return [];
      acc = next;
      cur = out;
    }
    const res = cur.map((id) => ({ it: docs[id], score: acc[id] }));
    res.sort((a, b) => (a.score - b.score) || (a.it.nt.length - b.it.nt.length) || (a.it.title < b.it.title ? -1 : 1));
    return res;
  }

  /* ---------- المحرّك ---------- */
  /* محاولة احتياطية: ق ↔ ك و ج ↔ ك و ق ↔ ج — بتتعمل بس لما المحاولة الأولى
     ترجّع صفر نتايج، عشان «كلب» مايرجعش «قلب» في المحاولة العادية.
     التبديل بيتم على الكلمة كلها، والأشكال بتتجرب بالترتيب لحد أول واحد يلاقي نتايج. */
  /* المحاولة الاحتياطية (ق ↔ ك) بقت في js/search-norm.js — بتشتغل بس
     لما البحث الأساسي يطلع فاضي، ومش بتلمس أي نتيجة ظاهرة. */
  function sxConfuseVariants(str) {
    return VHNorm.variants(str);
  }

  function sxSearch(q, opts) {
    const o = opts || {};
    const nq = sxNorm(q);
    const tokens = nq ? nq.split(' ').filter(Boolean) : [];
    const res = { q: String(q || ''), nq, tokens, hits: [], counts: {}, total: 0, ms: 0, scopeFid: o.scopeFid || null, suggest: [] };
    if (!tokens.length) return res;

    const idx = sxBuild();
    const pool = res.scopeFid ? (idx.byField[res.scopeFid] || []) : idx.items;
    SX_KINDS.forEach((k) => { res.counts[k[0]] = 0; });
    const t0 = (window.performance && performance.now) ? performance.now() : Date.now();

    /* مسحة واحدة على الفهرس بعدّاد نتايج جديد — نفس الترتيب والتقييم بالحرف */
    const scan = (tks, full) => {
      const hits = [], counts = {};
      SX_KINDS.forEach((k) => { counts[k[0]] = 0; });
      for (let i = 0; i < pool.length; i++) {
        const it = pool[i];
        let ok = true;
        for (let t = 0; t < tks.length; t++) {
          if (it.hay.indexOf(tks[t]) === -1) { ok = false; break; }
        }
        if (!ok) continue;
        let score = SX_W[it.k] || 0;
        if (it.nt.indexOf(full) !== -1) score += 60;
        if (it.nt.indexOf(full) === 0) score += 40;
        for (let t = 0; t < tks.length; t++) {
          const at = it.nt.indexOf(tks[t]);
          if (at !== -1) score += 18;
          if (at === 0) score += 12;
        }
        score -= Math.min(12, Math.floor(it.nt.length / 12));
        if (it.done) score -= 3;
        counts[it.k] = (counts[it.k] || 0) + 1;
        hits.push({ it, score });
      }
      return { hits, counts };
    };

    let pass = scan(tokens, nq);
    /* المحاولة الأولى خلصت بصفر؟ جرّب نسخ تبديل الحروف المتشابهة — مش قبل كده */
    if (!pass.hits.length) {
      const alts = sxConfuseVariants(nq);
      for (let vi = 0; vi < alts.length; vi++) {
        const alt = alts[vi];
        const altTokens = alt.split(' ').filter(Boolean);
        const pass2 = scan(altTokens, alt);
        if (pass2.hits.length) { pass = pass2; res.variant = true; res.variantQ = alt; break; }
      }
    }
    res.hits = pass.hits;
    res.counts = pass.counts;
    res.hits.sort((a, b) => (b.score - a.score) || (a.it.nt.length - b.it.nt.length) || (a.it.title < b.it.title ? -1 : 1));
    res.total = res.hits.length;
    res.ms = ((window.performance && performance.now) ? performance.now() : Date.now()) - t0;

    /* مفيش ولا نتيجة حرفية؟ نجرّب المطابقة التقريبية (غلطة إملائية أو حرف
       ناقص أو زيادة) — النتايج بتتحسب بنفس شكل الكروت، وبتتعلّم بـres.fuzzy
       عشان السطر اللي فوق يقول إنها قريبة من اللي اتكتب مش مطابقة له. */
    if (!res.total) {
      const fz = sxFuzzyHits(nq, pool, !!res.scopeFid);
      if (fz.length) {
        res.fuzzy = true;
        res.hits = fz.map((x) => ({ it: x.it, score: -x.score }));
        res.total = res.hits.length;
        SX_KINDS.forEach((k) => { res.counts[k[0]] = 0; });
        res.hits.forEach((h) => { res.counts[h.it.k] = (res.counts[h.it.k] || 0) + 1; });
        res.ms = ((window.performance && performance.now) ? performance.now() : Date.now()) - t0;
      }
    }

    if (!res.total && res.scopeFid) {
      /* مفيش نتايج جوّه المجال — نشوف لو فيه برا؟ لو فيه منقترحش «يمكن تقصد» */
      let n = 0;
      const all = idx.items;
      for (let i = 0; i < all.length && !n; i++) {
        let ok = true;
        for (let t = 0; t < tokens.length; t++) { if (all[i].hay.indexOf(tokens[t]) === -1) { ok = false; break; } }
        if (ok) n = 1;
      }
      res.widen = !!n;
    }
    if (!res.total && !res.widen) res.suggest = sxDidYouMean(tokens);
    return res;
  }

  /* ---------- آخر عمليات البحث (على الجهاز) ---------- */
  const K_SRECENT = 'volthub.search.recent.v1';
  let sxRecentQ = load(K_SRECENT, []);
  if (!Array.isArray(sxRecentQ)) sxRecentQ = [];

  function sxRecentAdd(q) {
    const s = String(q || '').trim();
    if (sxNorm(s).length < 2) return;
    const key = sxNorm(s);
    sxRecentQ = sxRecentQ.filter((r) => r && sxNorm(r.q) !== key);
    sxRecentQ.unshift({ q: s, t: Date.now() });
    sxRecentQ = sxRecentQ.slice(0, 8);
    save(K_SRECENT, sxRecentQ);
  }
  function sxRecentClear() {
    sxRecentQ = [];
    save(K_SRECENT, sxRecentQ);
    toast('اتمسح تاريخ البحث');
  }

  /* آخر حاجة اتفتحت فعلًا (مش بحث) — من نفس قايمة «كمّل من مكانك» */
  function sxViewed() {
    const out = [];
    (recent || []).forEach((r) => {
      if (!r || !r.fid || !r.sid || out.length >= 4) return;
      const f = fieldById(r.fid);
      if (!f) return;
      const st = allSteps(f).filter((x) => x.id === r.sid)[0];
      if (!st) return;
      if (out.some((x) => x.fid === f.id && x.sid === st.id)) return;
      out.push({ fid: f.id, sid: st.id, title: st.title, field: f.name, href: '#/f/' + f.id + '/roadmap/' + encodeURIComponent(st.id) });
    });
    return out;
  }

  /* مجالات بيبدأ بيها أغلب الناس + كلمات بتجيب نتايج فعلًا */
  const SX_POPULAR = ['programming', 'cyber', 'ai', 'data', 'graphic', 'uiux', 'languages', 'student'];
  const SX_TRIES = ['python', 'sql', 'vlan', 'excel', 'تصميم', 'امن سيبراني', 'ذكاء اصطناعي', 'انجليزي'];

  /* ---------- حالة اللوحة ---------- */
  let sxPanel = null;
  let sxKind = 'all';
  let sxScopeAll = false;
  let sxScopeFid = null;
  let sxActive = -1;
  let sxTimer = null;

  const sxAbsUrl = (href) => { try { return new URL(href, location.href).href; } catch (e) { return href; } };

  function sxCurrentField() {
    const m = String(location.hash || '').match(/^#\/f\/([A-Za-z0-9_-]+)/);
    return m ? fieldById(m[1]) : null;
  }
  function sxSyncScope() {
    const f = sxCurrentField();
    if (!f) { sxScopeFid = null; sxScopeAll = true; return; }
    if (sxScopeFid !== f.id) { sxScopeFid = f.id; sxScopeAll = false; }
  }

  /* ============================================================
     البحث — الدفعة التانية (ديسمبر ٢٠٢٦)
     ٩) بحث بالصوت (Web Speech، ar-EG) · ١٠) بحث بصورة (مفتاح الزائر)
     ١١) تثبيت نتيجة · ١٢) فلتر المستوى (تقديري من ترتيب المرحلة)
     ١٥) مقترحات قريبة من المحتوى · ١٦) وضع التركيز · ١٨) بحث أوفلاين
     كله على الجهاز، مفيش مكتبة جديدة ولا سيرفر.
     ============================================================ */

  /* ---------- أيقونات صغيرة (SVG زي باقي الموقع) ---------- */
  const SX_PIN_ICO = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.2 4h5.6l-.6 5.1 3 2.5V14H6.8v-2.4l3-2.5z"/><path d="M12 14v6"/></svg>';
  const SX_FOCUS_ICO = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.4 9.2V5.9c0-.8.7-1.5 1.5-1.5h3.3M15 4.4h3.2c.8 0 1.5.7 1.5 1.5v3.3M19.6 14.8v3.3c0 .8-.7 1.5-1.5 1.5H15M9.2 19.6H5.9c-.8 0-1.5-.7-1.5-1.5v-3.3"/></svg>';
  const SX_MIC_ICO = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9.2" y="3.2" width="5.6" height="10.6" rx="2.8"/><path d="M5.9 11.4a6.1 6.1 0 0 0 12.2 0M12 17.6v3"/></svg>';
  const SX_IMG_ICO = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.6" y="4.8" width="16.8" height="14.4" rx="2.6"/><circle cx="8.6" cy="10" r="1.5"/><path d="M4.4 16.6l4.6-4.1 3.1 2.7 3-2.6 4.5 4"/></svg>';

  /* ---------- ١١) تثبيت نتيجة (محفوظة على الجهاز) ---------- */
  const K_SPIN = 'volthub.search.pins.v1';
  let sxPins = load(K_SPIN, []);
  if (!Array.isArray(sxPins)) sxPins = [];
  sxPins = sxPins.filter((p) => p && p.href && p.title).slice(0, 12);

  const sxPinHas = (href) => sxPins.some((p) => p.href === href);

  function sxPinToggle(it) {
    if (sxPinHas(it.href)) {
      sxPins = sxPins.filter((p) => p.href !== it.href);
      save(K_SPIN, sxPins);
      toast('اتشالت من المثبتة');
    } else {
      sxPins.unshift({ href: it.href, k: it.k, fid: it.fid, title: it.title, sub: it.sub || '', t: Date.now() });
      sxPins = sxPins.slice(0, 12);
      save(K_SPIN, sxPins);
      toast('اتثبتت فوق اللوحة');
    }
    sxRender();
  }

  function sxPinRowHTML(p) {
    return '<div class="sx-res sx-is-pin">' +
      '<a class="sx-hit" href="' + esc(p.href) + '">' +
        '<span class="sx-k sx-k-' + esc(p.k || 'step') + '">' + esc(SX_LABEL[p.k] || 'نتيجة') + '</span>' +
        '<span class="sx-tx"><b class="sx-t">' + esc(p.title) + '</b>' +
        '<span class="sx-s">' + esc(p.sub || '') + '</span></span>' +
      '</a>' +
      '<button type="button" class="sx-ib on" data-unpin="' + esc(p.href) + '" aria-label="شيل التثبيت" title="شيل التثبيت">' + SX_PIN_ICO + '</button>' +
    '</div>';
  }

  function sxPinnedHTML() {
    if (!sxPins.length) return '';
    return '<section class="sx-pin-sec"><div class="sx-sec-h"><span>مثبتة</span><i>' + sxPins.length + ' محفوظة على الجهاز</i></div>' +
      '<div class="sx-list">' + sxPins.map(sxPinRowHTML).join('') + '</div></section>';
  }

  /* ---------- ١٢) فلتر المستوى (تقديري من ترتيب المرحلة جوه المجال) ---------- */
  const SX_LEVELS = [['all', 'الكل'], ['beginner', 'مبتدئ'], ['mid', 'متوسط'], ['adv', 'متقدم']];
  const SX_LEVEL_NAME = { beginner: 'مبتدئ', mid: 'متوسط', adv: 'متقدم' };
  let sxLevel = 'all';

  /* مفيش حقل مستوى حقيقي في البيانات، فبنقدّره من موقع المرحلة:
     أول تلت المراحل مبتدئ، الوسط متوسط، الآخر متقدم. تقدير مش تصنيف رسمي. */
  function sxLevelOf(f, pi) {
    const n = (f && f.phases) ? f.phases.length : 0;
    if (!n || pi < 0) return '';
    const r = pi / n;
    return r < 1 / 3 ? 'beginner' : (r < 2 / 3 ? 'mid' : 'adv');
  }

  function sxLevelHTML(r) {
    if (!r || !r.total || r.fromCache) return '';
    if (sxKind !== 'all' && sxKind !== 'stage' && sxKind !== 'step') return '';
    const out = SX_LEVELS.map((l) =>
      '<button type="button" class="sx-chip sx-lchip' + (sxLevel === l[0] ? ' on' : '') + '" data-lvl="' + l[0] + '">' + l[1] + '</button>').join('');
    return '<div class="sx-lvrow"><div class="sx-lvchips">' + out + '</div>' +
      '<span class="sx-lvnote">المستوى تقديري من ترتيب المرحلة جوه المجال، مش تصنيف رسمي — الفلتر على المراحل والخطوات.</span></div>';
  }

  /* ---------- ١٥) مقترحات قريبة (من المحتوى بس) ---------- */
  function sxRelated(r, list) {
    const out = { stages: [], fields: [] };
    if (!list.length) return out;
    const cnt = {}, seenS = {}, seenF = {};
    list.forEach((h) => { cnt[h.it.fid] = (cnt[h.it.fid] || 0) + 1; });
    const topFid = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
    /* المراحل اللي جنب أول نتيجة — قبلها وبعدها */
    list.filter((h) => h.it.fid === topFid && h.it.k === 'step' && h.it.pi >= 0).slice(0, 2).forEach((h) => {
      const f = fieldById(h.it.fid);
      if (!f) return;
      [h.it.pi - 1, h.it.pi + 1].forEach((x) => {
        const ph = (f.phases || [])[x];
        if (!ph || seenS[f.id + ':' + x]) return;
        seenS[f.id + ':' + x] = 1;
        out.stages.push({ fid: f.id, pi: x, title: ph.title, field: f.name });
      });
    });
    /* مجالات تانية فيها نفس الكلمة */
    Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).forEach((fid) => {
      if (fid === topFid || seenF[fid] || out.fields.length >= 3) return;
      const f = fieldById(fid);
      if (!f) return;
      seenF[fid] = 1;
      out.fields.push({ id: fid, name: f.name, n: cnt[fid] });
    });
    out.stages = out.stages.slice(0, 3);
    return out;
  }

  function sxRelatedHTML(r, list) {
    if (!r || !r.total || r.fromCache || list.length < 3) return '';
    const rel = sxRelated(r, list);
    if (!rel.stages.length && !rel.fields.length) return '';
    let out = '';
    if (rel.stages.length) {
      out += rel.stages.map((s) =>
        '<a class="sx-tag sx-tag-s" href="#/f/' + esc(s.fid) + '/roadmap/stage-' + s.pi + '">' +
        '<span>' + esc(s.title) + '</span><i>' + esc(s.field) + ' · مرحلة ' + (s.pi + 1) + '</i></a>').join('');
    }
    if (rel.fields.length) {
      out += rel.fields.map((f) =>
        '<a class="sx-tag sx-tag-f" href="#/f/' + esc(f.id) + '/roadmap">' + esc(f.name) + ' <i>' + f.n + '</i></a>').join('');
    }
    return '<section class="sx-rel"><div class="sx-sec-h"><span>مقترحات قريبة</span></div>' +
      '<div class="sx-tags">' + out + '</div>' +
      '<p class="sx-rel-note">من المحتوى نفسه: المراحل اللي جنب النتيجة، ومجالات فيها نفس الكلمة — مش من بحث ناس تانية.</p></section>';
  }

  /* ---------- ١٨) بحث أوفلاين: آخر ٢٠ بحث بنتايجهم ---------- */
  const K_SCACHE = 'volthub.search.cache.v1';
  let sxCache = load(K_SCACHE, []);
  if (!Array.isArray(sxCache)) sxCache = [];
  const SX_CACHE_MAX = 20, SX_CACHE_HITS = 20;

  const sxOffline = () => (typeof navigator !== 'undefined' && navigator.onLine === false);

  function sxCachePut(q, list) {
    const key = sxNorm(q);
    if (!key || !list || !list.length) return;
    sxCache = sxCache.filter((c) => c && sxNorm(c.q) !== key);
    sxCache.unshift({
      q: String(q).trim().slice(0, 60), t: Date.now(), total: list.length,
      hits: list.slice(0, SX_CACHE_HITS).map((h) => ({ k: h.it.k, fid: h.it.fid, title: h.it.title, sub: h.it.sub, href: h.it.href, done: h.it.done }))
    });
    sxCache = sxCache.slice(0, SX_CACHE_MAX);
    save(K_SCACHE, sxCache);
  }

  function sxCacheGet(q) {
    const key = sxNorm(q);
    if (!key) return null;
    return sxCache.filter((c) => c && sxNorm(c.q) === key)[0] || null;
  }

  /* بنأجّل كتابة الكاش شوية: الكتابة بتحصل بعد ما الكتابة في الخانة تهدى،
     مش مع كل حرف — عشان الموبايلات الضعيفة ماتتقلش. */
  let sxCacheT = null, sxCachePend = null;

  function sxCacheSoon(q, hits) {
    /* لو المستخدم بدأ بحث جديد، بنحفظ اللي قبله على طول بدل ما نلغيه */
    if (sxCachePend && sxNorm(sxCachePend.q) !== sxNorm(q)) sxCacheFlush();
    sxCachePend = { q: q, hits: hits };
    clearTimeout(sxCacheT);
    sxCacheT = setTimeout(sxCacheFlush, 600);
  }

  function sxCacheFlush() {
    clearTimeout(sxCacheT);
    const p = sxCachePend;
    sxCachePend = null;
    if (p) sxCachePut(p.q, p.hits);
  }

  function sxCacheClear() {
    sxCache = [];
    save(K_SCACHE, sxCache);
    toast('امسح كاش البحث');
  }

  function sxOfflineHTML() {
    if (!sxCache.length) return '';
    return '<section class="sx-sec"><div class="sx-sec-h"><span>بحث أوفلاين</span>' +
      '<button type="button" class="sx-clear" data-clear-cache>امسح</button></div>' +
      '<div class="sx-tags">' + sxCache.slice(0, 8).map((c) =>
        '<button type="button" class="sx-tag sx-tag-off" data-cached="' + esc(c.q) + '">' + esc(c.q) +
        ' <i>' + (c.total || c.hits.length) + '</i></button>').join('') + '</div>' +
      '<p class="sx-off-note">آخر ' + sxCache.length + ' بحث محفوظين على جهازك بنتايجهم — بيفتحوا من غير إنترنت.</p></section>';
  }

  /* ---------- ١٦) وضع التركيز: الخطوة لوحدها ----------
     دخول وخروج بأنيميشن ٢٨٠ms (وبيتشال خالص لو الجهاز مفعّل عليه
     prefers-reduced-motion)، مؤقت بومودورو (٢٥ تركيز / ٥ راحة) جوه البار،
     والحالة محفوظة على الجهاز: لو قفل الصفحة ورجع على نفس الخطوة بيرجع لوضع
     التركيز. الخروج الصريح (زرار الخروج أو Escape) بيمسح الحالة. */
  const K_FOCUS = 'volthub.focus.v1';
  const SX_FOCUS_MS = 280;
  let sxFocus = null;        /* { fid, sid, el, parent, next, startedAt, closing } */
  let sxFocusPending = null; /* { fid, sid } مستنيين الرسم */
  let sxFocusTimer = null;   /* مؤقت تحديث «انت بقالك…» */
  let sxFocusMinute = -1;

  function sxReduceMotion() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  /* ---------- محرك بومودورو واحد ----------
     محرك مشترك (window.VHPomo) بدل محركين منفصلين: بيحسب بالوقت الحقيقي
     (Date.now) مش بعدّ تنازلي كل ثانية، عشان لما التاب ينام أو المتصفح يخنق
     المؤقتات ميعوّجش الوقت. بار وضع التركيز بيرسمه دلوقتي، وأي حاجة تانية
     (المحرر مثلًا) تقدر تشترك فيه بـ VHPomo.on بدل ما تعمل محرك جديد. */
  const VHPomo = (function () {
    const DUR = { focus: 25 * 60, break: 5 * 60 };
    const K_SESS = 'volthub.pomo.sessions.v1';
    const MAX_DAYS = 30;
    let st = { mode: 'focus', left: DUR.focus, run: false, endsAt: 0 };
    let timer = null;
    const subs = [];

    function dayKey(d) {
      const x = d || new Date();
      return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
    }
    function sessions() {
      const o = load(K_SESS, {});
      return (o && typeof o === 'object') ? o : {};
    }
    function sessionsToday() { return sessions()[dayKey()] || 0; }
    function addSession() {
      const o = sessions();
      o[dayKey()] = (o[dayKey()] || 0) + 1;
      const keys = Object.keys(o).sort();
      while (keys.length > MAX_DAYS) { delete o[keys.shift()]; }
      save(K_SESS, o);
    }
    function snap() {
      return { mode: st.mode, left: st.left, run: st.run, endsAt: st.endsAt, total: DUR[st.mode], sessions: sessionsToday() };
    }
    function emit() {
      const s = snap();
      subs.forEach((f) => { try { f(s); } catch (e) {} });
    }
    function stopLoop() { if (timer) { clearInterval(timer); timer = null; } }
    function loop() { stopLoop(); timer = setInterval(tick, 500); }
    function fmt(sec) {
      const s = Math.max(0, Math.round(sec));
      return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    }
    function finish() {
      stopLoop();
      st.run = false;
      st.endsAt = 0;
      const wasFocus = st.mode === 'focus';
      if (wasFocus) addSession();
      const nx = wasFocus ? 'break' : 'focus';
      st.mode = nx;
      st.left = DUR[nx];
      emit();
      try { if (navigator.vibrate) navigator.vibrate([300, 120, 300]); } catch (e) {}
      toast(wasFocus ? 'خلصت ٢٥ دقيقة تركيز — خد ٥ دقايق راحة ⚡' : 'خلصت الراحة — يلا نرجع للتركيز ⚡');
    }
    function tick() {
      if (!st.run) return;
      const left = Math.max(0, Math.round((st.endsAt - Date.now()) / 1000));
      if (left <= 0) { finish(); return; }
      if (left !== st.left) { st.left = left; emit(); }
    }
    function start() {
      if (st.run) return;
      if (st.left <= 0) st.left = DUR[st.mode];
      st.run = true;
      st.endsAt = Date.now() + st.left * 1000;
      loop();
      emit();
    }
    function pause() {
      if (!st.run) return;
      st.left = Math.max(0, Math.round((st.endsAt - Date.now()) / 1000));
      st.run = false;
      st.endsAt = 0;
      stopLoop();
      emit();
    }
    function reset(mode) {
      stopLoop();
      const m = (mode === 'break') ? 'break' : 'focus';
      st = { mode: m, left: DUR[m], run: false, endsAt: 0 };
      emit();
    }
    function restore(saved) {
      stopLoop();
      const mode = (saved && saved.mode === 'break') ? 'break' : 'focus';
      let left = DUR[mode];
      if (saved && typeof saved.left === 'number' && isFinite(saved.left)) {
        left = Math.max(0, Math.min(DUR[mode], Math.round(saved.left)));
      }
      st = { mode: mode, left: left, run: false, endsAt: 0 };
      if (saved && saved.run && saved.endsAt) {
        const rem = Math.round((saved.endsAt - Date.now()) / 1000);
        if (rem > 0) {
          st.left = Math.min(DUR[mode], rem);
          st.run = true;
          st.endsAt = saved.endsAt;
          loop();
        } else if (mode === 'focus') {
          /* خلص وهو قافل الصفحة: بنسجّل الجلسة وننقله للراحة من غير صوت */
          addSession();
          st = { mode: 'break', left: DUR.break, run: false, endsAt: 0 };
        }
      }
      emit();
    }

    return {
      DUR: DUR,
      fmt: fmt,
      state: snap,
      on(fn) {
        subs.push(fn);
        try { fn(snap()); } catch (e) {}
        return function () { const i = subs.indexOf(fn); if (i >= 0) subs.splice(i, 1); };
      },
      start: start,
      pause: pause,
      toggle() { if (st.run) pause(); else start(); },
      reset: reset,
      toggleMode() { reset(st.mode === 'focus' ? 'break' : 'focus'); },
      restore: restore,
      stop: stopLoop
    };
  })();
  try { window.VHPomo = VHPomo; } catch (e) {}

  /* «دقيقة / دقيقتين / ٣ دقايق / ١٢ دقيقة» */
  function sxArMin(n) {
    if (n <= 0) return '';
    if (n === 1) return 'دقيقة واحدة';
    if (n === 2) return 'دقيقتين';
    if (n <= 10) return n + ' دقايق';
    return n + ' دقيقة';
  }

  function sxPomoElapsed() {
    const el = document.getElementById('sxPomoEl');
    if (!el) return;
    if (!sxFocus) { el.textContent = ''; return; }
    const mins = Math.floor((Date.now() - sxFocus.startedAt) / 60000);
    const s = VHPomo.state();
    const word = (s.mode === 'break') ? 'راحة' : 'مركز';
    const txt = (mins <= 0)
      ? 'انت لسه في أول دقيقة ' + word
      : 'انت بقالك ' + sxArMin(mins) + ' ' + word;
    if (el.textContent !== txt) el.textContent = txt;
  }

  function sxPomoPaint(s) {
    const st = s || VHPomo.state();
    const clock = document.getElementById('sxPomoClock');
    const ico = document.getElementById('sxPomoIco');
    const mode = document.getElementById('sxPomoM');
    const t = document.getElementById('sxPomoT');
    if (clock) clock.textContent = VHPomo.fmt(st.left);
    if (ico) ico.textContent = st.run ? '⏸' : '▶';
    if (t) {
      t.classList.toggle('on', !!st.run);
      t.setAttribute('aria-pressed', st.run ? 'true' : 'false');
      t.title = st.run ? 'وقّف المؤقت' : 'ابدأ المؤقت';
    }
    if (mode) {
      mode.textContent = (st.mode === 'focus') ? 'تركيز' : 'راحة';
      mode.classList.toggle('brk', st.mode === 'break');
      mode.title = 'بدّل بين تركيز ٢٥ وراحة ٥ — جلسات مكتملة النهارده: ' + st.sessions;
    }
    sxPomoElapsed();
  }

  function sxFocusBuild() {
    let wrap = document.getElementById('sxFocus');
    if (wrap) return wrap;
    wrap = document.createElement('div');
    wrap.id = 'sxFocus';
    wrap.className = 'sx-focus';
    wrap.hidden = true;
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', 'وضع التركيز');
    wrap.innerHTML =
      '<div class="sx-focus-bar">' +
        '<div class="sx-focus-top">' +
          '<span class="sx-focus-k">وضع التركيز</span>' +
          '<b class="sx-focus-t" id="sxFocusTitle"></b>' +
        '</div>' +
        '<div class="sx-pomo">' +
          '<span class="sx-pomo-el" id="sxPomoEl"></span>' +
          '<button type="button" class="sx-pomo-t" id="sxPomoT" aria-pressed="false" aria-label="ابدأ أو وقّف مؤقت التركيز" title="ابدأ المؤقت"><span id="sxPomoIco">▶</span><span id="sxPomoClock">25:00</span></button>' +
          '<button type="button" class="sx-pomo-m" id="sxPomoM" title="بدّل بين تركيز ٢٥ وراحة ٥">تركيز</button>' +
          '<button type="button" class="sx-pomo-r" id="sxPomoR" aria-label="ابدأ المؤقت من الأول" title="ابدأ المؤقت من الأول">⟲</button>' +
        '</div>' +
        '<button type="button" class="sx-focus-x" id="sxFocusExit">خروج ✕</button>' +
      '</div>' +
      '<div class="sx-focus-body" id="sxFocusBody"></div>';
    document.body.appendChild(wrap);
    wrap.querySelector('#sxFocusExit').addEventListener('click', function () { sxFocusExit(); });
    wrap.querySelector('#sxPomoT').addEventListener('click', function () { VHPomo.toggle(); sxFocusSave(); });
    wrap.querySelector('#sxPomoM').addEventListener('click', function () { VHPomo.toggleMode(); sxFocusSave(); });
    wrap.querySelector('#sxPomoR').addEventListener('click', function () { VHPomo.reset(); sxFocusSave(); });
    VHPomo.on(sxPomoPaint);
    return wrap;
  }

  function sxFocusSave() {
    if (!sxFocus) return;
    save(K_FOCUS, {
      fid: sxFocus.fid,
      sid: sxFocus.sid,
      startedAt: sxFocus.startedAt,
      pomo: VHPomo.state()
    });
  }

  function sxFocusClear() {
    try { localStorage.removeItem(K_FOCUS); } catch (e) {}
    try { localStorage.removeItem(K_FOCUS + '.bak'); } catch (e) {}
  }

  function sxFocusStopTick() {
    if (sxFocusTimer) { clearInterval(sxFocusTimer); sxFocusTimer = null; }
  }

  function sxFocusStartTick() {
    sxFocusStopTick();
    sxFocusMinute = -1;
    sxPomoElapsed();
    sxFocusTimer = setInterval(function () {
      sxPomoElapsed();
      if (!sxFocus) return;
      const m = Math.floor((Date.now() - sxFocus.startedAt) / 60000);
      if (m !== sxFocusMinute) { sxFocusMinute = m; sxFocusSave(); }
    }, 15000);
  }

  function sxFocusEnter(fid, sid) {
    const href = '#/f/' + fid + '/roadmap/' + encodeURIComponent(sid);
    sxClosePanel();
    if (location.hash === href) { sxFocusApply(fid, sid); return; }
    sxFocusPending = { fid: fid, sid: sid };
    location.hash = href;
  }

  function sxFocusApply(fid, sid, opts) {
    const el = document.getElementById('step-' + cssId(sid));
    if (!el) return;
    const wrap = sxFocusBuild();
    const body = wrap.querySelector('#sxFocusBody');
    const o = opts || {};
    const wasOpen = (!wrap.hidden && !!sxFocus);
    /* لو كان في خطوة تانية مفتوحة، بنرجّعها لمكانها الأول قبل ما نفتح الجديدة */
    if (wasOpen && sxFocus.el && sxFocus.el !== el) {
      const prev = sxFocus;
      prev.el.classList.remove('sx-focus-target');
      if (prev.parent && prev.parent.nodeType === 1 && prev.parent.isConnected) {
        try { prev.parent.insertBefore(prev.el, prev.next || null); } catch (e) { try { prev.parent.appendChild(prev.el); } catch (e2) {} }
      } else {
        try { prev.el.remove(); } catch (e3) {}
      }
    }
    sxFocus = {
      fid: fid,
      sid: sid,
      el: el,
      parent: el.parentNode,
      next: el.nextSibling,
      startedAt: (o.restore && o.restore.startedAt) || Date.now(),
      closing: false
    };
    try { toggleStep(el, true); } catch (e) {}
    el.classList.add('sx-focus-target');
    body.appendChild(el);
    const t = wrap.querySelector('#sxFocusTitle');
    const titleEl = el.querySelector('.s-title');
    if (t) t.textContent = titleEl ? titleEl.textContent : 'خطوة';
    wrap.hidden = false;
    wrap.classList.remove('sx-out');
    if (wasOpen) {
      wrap.classList.add('sx-in');
    } else {
      /* دخول ناعم: أول فريم مخفي، وبعدها بنرفع الكلاس عشان الـtransition يشتغل */
      wrap.classList.remove('sx-in');
      void wrap.offsetWidth;
      wrap.classList.add('sx-in');
    }
    document.body.classList.add('sx-focus-on');
    body.scrollTop = 0;
    window.scrollTo(0, 0);
    sxPomoPaint();
    sxFocusStartTick();
    sxFocusSave();
  }

  /* الخروج: بنرجّع الخطوة والصفحة الأول، وبعدين الستارة بتختفي بأنيميشن */
  function sxFocusExit() {
    const wrap = document.getElementById('sxFocus');
    if (!sxFocus) {
      if (wrap) { wrap.hidden = true; wrap.classList.remove('sx-in', 'sx-out'); }
      return;
    }
    if (sxFocus.closing) return;
    const st = sxFocus;
    st.closing = true;
    sxFocusStopTick();
    VHPomo.pause();
    sxFocusClear();
    if (st.el) {
      st.el.classList.remove('sx-focus-target');
      if (st.parent && st.parent.nodeType === 1 && st.parent.isConnected) {
        try { st.parent.insertBefore(st.el, st.next || null); } catch (e) { try { st.parent.appendChild(st.el); } catch (e2) {} }
      } else {
        /* الصفحة اتعاد رسمها (hashchange) — العنصر القديم مالوش لازمة */
        try { st.el.remove(); } catch (e3) {}
      }
    }
    document.body.classList.remove('sx-focus-on');
    sxFocus = null;
    if (!wrap) return;
    wrap.classList.add('sx-out');
    const done = function () {
      wrap.hidden = true;
      wrap.classList.remove('sx-in', 'sx-out');
    };
    if (sxReduceMotion()) done();
    else setTimeout(done, SX_FOCUS_MS);
  }

  /* لو قفل الصفحة وهو في وضع التركيز ورجع على نفس الخطوة، بيرجعله */
  function sxFocusRestore(tried) {
    if (sxFocus || sxFocusPending) return;
    const saved = load(K_FOCUS, null);
    if (!saved || !saved.fid || !saved.sid) return;
    /* جلسة قديمة بقالها أكتر من ١٢ ساعة مش بنكمّلها */
    if (!saved.startedAt || (Date.now() - saved.startedAt) > 12 * 3600 * 1000) { sxFocusClear(); return; }
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    const sameField = parts[0] === 'f' && parts[1] === saved.fid && (!parts[2] || parts[2] === 'roadmap');
    if (!sameField) { sxFocusClear(); return; }
    const el = document.getElementById('step-' + cssId(saved.sid));
    if (!el) {
      /* الصفحة لسه بترسم (مجال بقوايم مواد مثلًا) — محاولة تانية واحدة */
      if (!tried) setTimeout(function () { sxFocusRestore(true); }, 600);
      return;
    }
    if (saved.pomo) { try { VHPomo.restore(saved.pomo); } catch (e) {} }
    sxFocusApply(saved.fid, saved.sid, { restore: saved });
  }

  window.addEventListener('pagehide', function () { try { sxFocusSave(); } catch (e) {} });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') { try { sxFocusSave(); } catch (e) {} }
  });

  /* ---------- ٩) البحث بالصوت ---------- */
  const SX_SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  let sxMicRec = null, sxMicOn = false, sxMicGot = '', sxMicErr = '';

  function sxVoiceNote(msg, bad) {
    const el = document.getElementById('sxVoice');
    if (!el) { if (msg) toast(msg); return; }
    if (!msg) { el.hidden = true; el.textContent = ''; el.classList.remove('bad'); return; }
    el.hidden = false;
    el.textContent = msg;
    el.classList.toggle('bad', !!bad);
  }

  function sxMicUI() {
    const b = document.querySelector('.sx-mic');
    if (b) { b.classList.toggle('on', sxMicOn); b.setAttribute('aria-pressed', sxMicOn ? 'true' : 'false'); }
  }

  function sxMicStop() {
    sxMicOn = false;
    if (sxMicRec) { try { sxMicRec.stop(); } catch (e) {} }
    sxMicUI();
  }

  function sxMicStart() {
    if (!SX_SR) { toast('المتصفح ده مش بيدعم البحث بالصوت'); return; }
    if (sxMicOn) { sxMicStop(); return; }
    let rec;
    try { rec = new SX_SR(); } catch (e) { toast('مش قادر أفتح المايك في المتصفح ده'); return; }
    rec.lang = 'ar-EG';
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    sxMicRec = rec;
    sxMicOn = true;
    sxMicGot = '';
    sxMicErr = '';
    if (!sxPanel || sxPanel.hidden) sxOpenPanel();
    sxMicUI();
    sxVoiceNote('بتسمعك… اتكلم دلوقتي');
    rec.onresult = (ev) => {
      let txt = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) txt += ev.results[i][0].transcript;
      txt = txt.trim();
      if (!txt) return;
      sxMicGot = txt;
      const inp = navSearchEl();
      if (inp) inp.value = txt;
      navSearchSync(txt, inp);
      sxRender();
    };
    rec.onerror = (ev) => {
      const err = (ev && ev.error) ? String(ev.error) : 'unknown';
      sxMicErr = err;
      sxMicOn = false;
      sxMicUI();
      let msg = 'الصوت مظبوطش، جرّب تاني.';
      if (err === 'not-allowed' || err === 'service-not-allowed') msg = 'المايك مقفول. اسمح للموقع بالمايك من إعدادات المتصفح.';
      else if (err === 'no-speech') msg = 'مسمعتش حاجة — جرّب تاني.';
      else if (err === 'audio-capture') msg = 'مفيش مايك متاح على الجهاز ده.';
      else if (err === 'network') msg = 'تحويل الكلام لنص محتاج إنترنت.';
      sxVoiceNote(msg, true);
    };
    rec.onend = () => {
      const had = sxMicGot, bad = sxMicErr;
      sxMicOn = false;
      sxMicUI();
      if (had) { sxRecentAdd(had); sxVoiceNote(''); }
      else if (!bad) sxVoiceNote('مسمعتش حاجة — دوس على المايك وجرّب تاني.', true);
    };
    try { rec.start(); } catch (e) { sxMicStop(); sxVoiceNote('مش قادر أبدأ التسجيل، جرّب تاني.', true); }
  }

  function sxBuildMic() {
    if (!SX_SR) return;   /* المتصفح مش بيدعم — الزرار مش بيظهر خالص */
    const box = document.querySelector('.vhx-search');
    if (!box || box.querySelector('.sx-mic')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sx-mic';
    b.title = 'دوّر بصوتك — عربي';
    b.setAttribute('aria-label', 'بحث بالصوت');
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = SX_MIC_ICO;
    box.classList.add('sx-has-mic');
    box.appendChild(b);
    b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); sxMicStart(); });
  }

  /* ---------- ١٠) البحث بصورة (بمفتاح الزائر، ومش بيتبعت غير لما يدوس) ---------- */
  const SX_IMG_SYS = 'انت بتساعد في البحث جوه موقع VoltHub لمسارات التعلم العربي. ' +
    'بتشوف سكرين شوت وبتطلع منه كلمات بحث قصيرة تدور بيها في المنصة. ' +
    'متألفش حاجة مش باينة في الصورة، ومتكتبش أي كلام غير الـJSON المطلوب.';
  const SX_IMG_PROMPT = 'شوف الصورة دي وطلّع منها كلمات البحث اللي تنفع تدوّر بيها في منصة مسارات تعلم (بالعربي أو الإنجليزي زي ما الصورة). ' +
    'لو الصورة فيها كود أو اسم أداة أو خطأ، خد الاسم المهم بس. ' +
    'رجّع JSON بالشكل ده بالظبط: {"q":"كلمات البحث","what":"وصف قصير للصورة في ٥ كلمات"}';

  let sxImg = null;      /* { dataUrl, b64, mime, w, h, name } */
  let sxImgBusy = false;

  function sxImgBoxOpen() {
    const box = document.getElementById('sxImgBox');
    if (box) box.hidden = false;
  }

  function sxImgBoxClose() {
    const box = document.getElementById('sxImgBox');
    if (box) { box.hidden = true; box.innerHTML = ''; }
    sxImg = null;
  }

  function sxImgNote(msg, kind) {
    const box = document.getElementById('sxImgBox');
    if (!box) { toast(msg); return; }
    sxImgBoxOpen();
    box.innerHTML = '<div class="sx-img-msg ' + (kind || '') + '">' + esc(msg) + '</div>' +
      '<div class="sx-img-acts sx-img-acts-row"><button type="button" class="sx-img-x" id="sxImgClear">تمام</button></div>';
  }

  function sxImgRender() {
    const box = document.getElementById('sxImgBox');
    if (!box) return;
    if (!sxImg) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    box.innerHTML =
      '<div class="sx-img-row">' +
        '<img class="sx-img-thumb" src="' + esc(sxImg.dataUrl) + '" alt="الصورة اللي اخترتها">' +
        '<div class="sx-img-tx"><b>الصورة جاهزة</b><span>مفيش حاجة اتبعتت لسه</span></div>' +
      '</div>' +
      '<div class="sx-img-acts sx-img-acts-row">' +
        '<button type="button" class="sx-img-go" id="sxImgGo">ابحث بالصورة</button>' +
        '<button type="button" class="sx-img-x" id="sxImgClear">إلغاء</button>' +
      '</div>';
  }

  function sxImgLoad(file) {
    if (!file) return;
    if (!/^image\//.test(String(file.type || ''))) { sxImgNote('اختار صورة بس (PNG أو JPG أو سكرين شوت).', 'bad'); return; }
    if (file.size > 8 * 1024 * 1024) { sxImgNote('الصورة كبيرة أوي — خد سكرين شوت أصغر من ٨ ميجا.', 'bad'); return; }
    const fr = new FileReader();
    fr.onload = () => {
      const img = new Image();
      img.onload = () => {
        const MAX = 1280;
        let w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
        if (!w || !h) { sxImgNote('مش قادر أقرا الصورة دي.', 'bad'); return; }
        const sc = Math.min(1, MAX / Math.max(w, h));
        w = Math.round(w * sc); h = Math.round(h * sc);
        const cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        const cx = cv.getContext('2d');
        cx.fillStyle = '#ffffff';
        cx.fillRect(0, 0, w, h);
        cx.drawImage(img, 0, 0, w, h);
        let dataUrl = '';
        try { dataUrl = cv.toDataURL('image/jpeg', 0.82); } catch (e) { dataUrl = ''; }
        if (!dataUrl) { sxImgNote('مش قادر أجهّز الصورة دي، جرّب صورة تانية.', 'bad'); return; }
        sxImg = { dataUrl: dataUrl, b64: dataUrl.split(',')[1] || '', mime: 'image/jpeg', w: w, h: h, name: String(file.name || 'screenshot') };
        sxImgRender();
      };
      img.onerror = () => sxImgNote('الصورة مش مقروءة، جرّب صورة تانية.', 'bad');
      img.src = String(fr.result || '');
    };
    fr.onerror = () => sxImgNote('مش قادر أقرا الملف ده.', 'bad');
    fr.readAsDataURL(file);
  }

  function sxImgParse(out) {
    const txt = String(out || '').trim();
    if (!txt) return '';
    try {
      const j = JSON.parse(txt);
      const v = j && (j.q || j.query || j.keywords);
      if (Array.isArray(v)) return v.filter(Boolean).join(' ').slice(0, 80).trim();
      if (v) return String(v).slice(0, 80).trim();
    } catch (e) { /* مش JSON — بنكمّل */ }
    const m = /"q"\s*:\s*"([^"]{2,80})"/.exec(txt);
    if (m) return m[1].trim();
    const first = txt.split('\n')[0].replace(/^[{"\s]+|[}"\s]+$/g, '').trim();
    return first.length <= 80 ? first : first.slice(0, 80);
  }

  async function sxImgRun() {
    if (!sxImg || sxImgBusy) return;
    if (!aiCfg.key) {
      const box = document.getElementById('sxImgBox');
      if (box) {
        sxImgBoxOpen();
        box.innerHTML =
          '<div class="sx-img-msg bad">البحث بالصورة بيستخدم مفتاح Gemini بتاعك انت (نفس مفتاح المساعد)، ومفيش مفتاح محفوظ على الجهاز ده. ' +
          'المفتاح بيتحفظ في المتصفح بس.</div>' +
          '<div class="sx-img-acts sx-img-acts-row">' +
            '<button type="button" class="sx-img-go" id="sxImgCfg">افتح إعدادات المساعد</button>' +
            '<button type="button" class="sx-img-x" id="sxImgClear">إلغاء</button>' +
          '</div>';
      }
      return;
    }
    sxImgBusy = true;
    const go = document.getElementById('sxImgGo');
    if (go) { go.disabled = true; go.textContent = 'بيدوّر…'; }
    try {
      const model = (aiCfg.model || AI_MODEL_DEFAULT).trim();
      const url = 'https://generativelanguage.googleapis.com/v1beta/models/'
        + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(aiCfg.key);
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SX_IMG_SYS }] },
          contents: [{ role: 'user', parts: [
            { inlineData: { mimeType: sxImg.mime, data: sxImg.b64 } },
            { text: SX_IMG_PROMPT }
          ] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 220, responseMimeType: 'application/json' }
        })
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw aiUserError(aiErrMsg(res.status, data));
      const cand = data && data.candidates && data.candidates[0];
      const out = (cand && cand.content && cand.content.parts) ? cand.content.parts.map((p) => p.text || '').join('').trim() : '';
      const q = sxImgParse(out);
      if (!q) throw aiUserError('مش قادر أطلع كلمة بحث من الصورة دي. جرّب سكرين شوت أوضح.');
      sxImgBoxClose();
      sxSetQuery(q);
      toast('بحث من الصورة: ' + q);
    } catch (e) {
      let msg;
      if (e && e.vhUser) msg = e.message;
      else if (e && e.name === 'TypeError') msg = 'مفيش اتصال بالإنترنت، أو المتصفح منع الطلب.';
      else msg = 'حصلت مشكلة في الاتصال، جرب تاني.';
      sxImgNote(msg, 'bad');
    } finally {
      sxImgBusy = false;
      const b2 = document.getElementById('sxImgGo');
      if (b2) { b2.disabled = false; b2.textContent = 'ابحث بالصورة'; }
    }
  }

  /* ---------- اللوحة ---------- */
  function sxEnsurePanel() {
    if (sxPanel) return sxPanel;
    ensureSearchCSS();
    const el = document.createElement('div');
    el.id = 'vhSearchPanel';
    el.className = 'sx-panel';
    el.hidden = true;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'بحث VoltHub');
    el.innerHTML = `
      <div class="sx-head">
        <div class="sx-scope" id="sxScope" hidden></div>
        <button class="sx-x" id="sxClose" type="button" aria-label="اقفل البحث">✕</button>
      </div>
      <div class="sx-tools" id="sxTools">
        <button type="button" class="sx-img-btn" id="sxImgPick" title="اختار سكرين شوت أو اسحبها على اللوحة">${SX_IMG_ICO}<span>ابحث بصورة</span></button>
        <span class="sx-voice" id="sxVoice" hidden></span>
        <span class="sx-off" id="sxOff" hidden>أوفلاين</span>
      </div>
      <div class="sx-imgbox" id="sxImgBox" hidden></div>
      <div class="sx-chips" id="sxChips" role="group" aria-label="فلتر نوع المحتوى" hidden></div>
      <div class="sx-body" id="sxBody" aria-live="polite"></div>
      <div class="sx-foot"><span class="sx-hint">↑↓ تنقّل · Enter يفتح · Esc يقفل · Ctrl K يفتح البحث</span></div>`;
    document.body.appendChild(el);

    /* ١٠) البحث بصورة: input مخفي + سحب وإفلات على اللوحة */
    const fi = document.createElement('input');
    fi.type = 'file';
    fi.accept = 'image/*';
    fi.id = 'sxImgInput';
    fi.hidden = true;
    el.appendChild(fi);
    fi.addEventListener('change', () => {
      const f = fi.files && fi.files[0];
      fi.value = '';
      if (f) sxImgLoad(f);
    });
    el.addEventListener('click', (e) => {
      if (e.target.closest('#sxImgPick')) { fi.click(); return; }
      if (e.target.closest('#sxImgGo')) { sxImgRun(); return; }
      if (e.target.closest('#sxImgCfg')) { sxImgBoxClose(); openAISettings(); return; }
      if (e.target.closest('#sxImgClear')) { sxImgBoxClose(); return; }
    });
    el.addEventListener('dragover', (e) => { e.preventDefault(); el.classList.add('sx-drag'); });
    el.addEventListener('dragleave', (e) => { if (!el.contains(e.relatedTarget)) el.classList.remove('sx-drag'); });
    el.addEventListener('drop', (e) => {
      e.preventDefault();
      el.classList.remove('sx-drag');
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) sxImgLoad(f);
    });

    el.querySelector('#sxClose').addEventListener('click', () => { sxClearInput(); sxClosePanel(); });
    el.querySelector('#sxBody').addEventListener('click', sxBodyClick);
    el.addEventListener('click', (e) => {
      const sb = e.target.closest('[data-scope]');
      if (!sb) return;
      sxScopeAll = sb.getAttribute('data-scope') === 'all';
      sxRender();
      const inp = navSearchEl();
      if (inp) { try { inp.focus({ preventScroll: true }); } catch (err) {} }
    });
    el.querySelector('#sxChips').addEventListener('click', (e) => {
      const b = e.target.closest('[data-kind]');
      if (!b) return;
      sxKind = b.getAttribute('data-kind');
      sxRender();
    });
    sxPanel = el;
    return el;
  }

  function sxPlace() {
    const input = navSearchEl();
    if (!sxPanel || !input) return;
    const r = input.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
    const wide = vw >= 640;
    const w = wide ? Math.min(520, vw - 24) : vw - 16;
    const bottomRoom = wide ? 24 : 96;   /* الشريط السفلي في الموبايل */
    sxPanel.style.width = w + 'px';
    sxPanel.style.top = Math.round(r.bottom + 8) + 'px';
    /* بنلزق اللوحة في خانة البحث: لو فيه مكان على الشمال نمدّ من اليمين،
       ولو الخانة على الطرف نفتح ناحية اليمين بدل ما نخرج برا الشاشة */
    if (!wide || r.left >= w - 8) {
      sxPanel.style.right = Math.max(8, Math.min(vw - r.right, vw - w - 8)) + 'px';
      sxPanel.style.left = 'auto';
    } else {
      sxPanel.style.left = Math.max(8, Math.min(r.left, vw - w - 8)) + 'px';
      sxPanel.style.right = 'auto';
    }
    sxPanel.style.maxHeight = Math.max(240, Math.round(vh - r.bottom - 8 - bottomRoom)) + 'px';
  }

  function sxInputValue() {
    const input = navSearchEl();
    return input ? input.value : '';
  }

  function sxOpenPanel(v, src) {
    sxEnsurePanel();
    const input = navSearchEl();
    if (input && typeof v === 'string' && input.value !== v) input.value = v;
    navSearchSync(input ? input.value : '', src || input);
    sxSyncScope();
    sxPanel.hidden = false;
    document.body.classList.add('sx-open');
    sxPlace();
    sxRender();
    if (input && src !== 'keep') { try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); } }
  }

  function sxClosePanel() {
    if (!sxPanel) return;
    sxPanel.hidden = true;
    document.body.classList.remove('sx-open');
    sxActive = -1;
    sxCacheFlush();
    if (sxMicOn) sxMicStop();
    sxVoiceNote('');
  }

  /* بتفضّي الخانة من غير ما تعيد الرسم */
  function sxClearInput() {
    const input = navSearchEl();
    if (input) input.value = '';
    navSearchSync('', input);
  }

  function sxSetQuery(q) {
    const input = navSearchEl();
    if (input) input.value = q;
    navSearchSync(q, input);
    sxRender();
    if (input) { try { input.focus({ preventScroll: true }); } catch (e) {} }
  }

  const SX_COPY_ICO = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="10.5" height="10.5" rx="2.6"/><path d="M15 5.5A2.5 2.5 0 0 0 12.5 3H6.5A2.5 2.5 0 0 0 4 5.5v6A2.5 2.5 0 0 0 6.5 14"/></svg>';

  function sxChipsHTML(r) {
    const out = ['<button type="button" class="sx-chip' + (sxKind === 'all' ? ' on' : '') + '" data-kind="all">الكل <b>' + r.total + '</b></button>'];
    SX_KINDS.forEach((k) => {
      const n = r.counts[k[0]] || 0;
      out.push('<button type="button" class="sx-chip' + (sxKind === k[0] ? ' on' : '') + '" data-kind="' + k[0] + '"' + (n ? '' : ' data-zero="1"') + '>' + k[1] + (n ? ' <b>' + n + '</b>' : '') + '</button>');
    });
    return out.join('');
  }

  /* آخر لستة اتفرزت — زراير التثبيت والتركيز بتشاور عليها بالرقم */
  let sxLast = { q: '', list: [] };

  function sxRowHTML(it, tokens, i) {
    const pinned = sxPinHas(it.href);
    const lv = (it.k === 'stage' || it.k === 'step') ? sxLevelOf(fieldById(it.fid), it.pi) : '';
    const lvHTML = lv ? '<span class="sx-lv sx-lv-' + lv + '">' + SX_LEVEL_NAME[lv] + '</span>' : '';
    return '<div class="sx-res" role="option" data-i="' + i + '">' +
      '<a class="sx-hit" href="' + esc(it.href) + '" data-i="' + i + '">' +
        '<span class="sx-k sx-k-' + it.k + '">' + SX_LABEL[it.k] + '</span>' +
        '<span class="sx-tx"><b class="sx-t">' + sxHighlight(it.title, tokens) + '</b>' +
        '<span class="sx-meta"><span class="sx-s">' + esc(it.sub) + '</span>' + lvHTML + (it.done ? '<i class="sx-done">خلصتها</i>' : '') + '</span></span>' +
      '</a>' +
      '<div class="sx-acts">' +
        '<button type="button" class="sx-ib' + (pinned ? ' on' : '') + '" data-pin="' + i + '" aria-label="' + (pinned ? 'شيل التثبيت' : 'ثبّت النتيجة') + '" title="' + (pinned ? 'شيل التثبيت' : 'ثبّت فوق') + '">' + SX_PIN_ICO + '</button>' +
        (it.k === 'step' ? '<button type="button" class="sx-ib" data-focus="' + i + '" aria-label="وضع التركيز" title="وضع التركيز — الخطوة لوحدها">' + SX_FOCUS_ICO + '</button>' : '') +
        '<button type="button" class="sx-copy" data-copy="' + esc(sxAbsUrl(it.href)) + '" aria-label="انسخ لينك النتيجة" title="انسخ اللينك">' + SX_COPY_ICO + '</button>' +
      '</div>' +
    '</div>';
  }

  function sxTag(q) {
    return '<button type="button" class="sx-tag" data-q="' + esc(q) + '">' + esc(q) + '</button>';
  }

  function sxNoResultsExtra(r) {
    let out = '';
    if (!r.widen && r.suggest && r.suggest.length) {
      let sq = r.nq;
      r.suggest.forEach((s) => { sq = sq.split(s.from).join(s.to); });
      const full = sq !== r.nq;
      out += '<div class="sx-sug"><span>يمكن تقصد</span>' + (full ? sxTag(sq) : '') +
        r.suggest.map((s) => (full && s.to === sq ? '' : sxTag(s.to))).join('') + '</div>';
    }
    if (r.scopeFid) out += '<button type="button" class="sx-wide" data-scope-all>دوّر في الموقع كله بدل المجال ده</button>';
    out += '<div class="sx-tries"><span>جرّب كلمة تانية</span>' + SX_TRIES.slice(0, 5).map(sxTag).join('') + '</div>';
    return out;
  }

  function sxResultsHTML(r) {
    let list = sxKind === 'all' ? r.hits : r.hits.filter((h) => h.it.k === sxKind);
    /* فلتر المستوى: بيطبّق على المراحل والخطوات بس (دول اللي ليهم موقع في المسار) */
    if (sxLevel !== 'all' && !r.fromCache) {
      list = list.filter((h) => (h.it.k === 'stage' || h.it.k === 'step') && sxLevelOf(fieldById(h.it.fid), h.it.pi) === sxLevel);
    }
    sxLast = { q: r.q, list: list };
    const total = list.length;
    const LIMIT = 60;
    const sec = r.ms < 10 ? '0.01' : (r.ms / 1000).toFixed(2);
    const head = total
      ? (r.fromCache
        ? '<div class="sx-status"><b>' + total + '</b> نتيجة محفوظة من بحث سابق على جهازك</div>'
        : '<div class="sx-status"><b>' + total + '</b> نتيجة في <b>' + sec + '</b> ثانية' + (total > LIMIT ? ' · بيظهر أول ' + LIMIT : '') + (r.fuzzy ? ' · قريبة من اللي كتبته — مفيش تطابق حرفي' : '') + '</div>')
      : '<div class="sx-status sx-none">مفيش نتايج لـ «' + esc(String(r.q).trim()) + '»' + (r.scopeFid ? ' جوّه المجال ده' : '') + (sxLevel !== 'all' ? ' بالمستوى اللي اخترته' : '') + '</div>';
    const offBar = r.fromCache
      ? '<div class="sx-offbar">أوفلاين · النتايج دي من الكاش على جهازك' + ((r.cachedTotal && r.cachedTotal > total) ? ' (أول ' + total + ' من ' + r.cachedTotal + ')' : '') + '</div>'
      : '';
    if (!total) return head + offBar + sxLevelHTML(r) + sxPinnedHTML() + sxNoResultsExtra(r);
    return head + offBar + sxLevelHTML(r) + sxPinnedHTML() +
      '<div class="sx-list" role="listbox" aria-label="نتايج البحث">' +
      list.slice(0, LIMIT).map((h, i) => sxRowHTML(h.it, r.tokens, i)).join('') + '</div>' +
      sxRelatedHTML(r, list);
  }

  function sxEmptyHTML() {
    const parts = [];
    if (sxPins.length) parts.push(sxPinnedHTML());
    if (sxRecentQ.length) {
      parts.push('<section class="sx-sec"><div class="sx-sec-h"><span>آخر عمليات البحث</span>' +
        '<button type="button" class="sx-clear" data-clear-recent>امسح</button></div>' +
        '<div class="sx-tags">' + sxRecentQ.map((r) => sxTag(r.q)).join('') + '</div></section>');
    }
    const viewed = sxViewed();
    if (viewed.length) {
      parts.push('<section class="sx-sec"><div class="sx-sec-h"><span>آخر حاجة فتحتها</span><i>كمّل من مكانك</i></div>' +
        '<div class="sx-list sx-list-view">' + viewed.map((v) =>
          '<a class="sx-view" href="' + esc(v.href) + '"><b>' + esc(v.title) + '</b><span>' + esc(v.field) + '</span></a>').join('') +
        '</div></section>');
    }
    const pop = SX_POPULAR.map(fieldById).filter(Boolean).slice(0, 6);
    if (pop.length) {
      parts.push('<section class="sx-sec"><div class="sx-sec-h"><span>مجالات يبدأ بيها أغلب الناس</span></div>' +
        '<div class="sx-tags">' + pop.map((f) => '<a class="sx-tag sx-tag-f" href="#/f/' + f.id + '/roadmap">' + esc(f.name) + '</a>').join('') + '</div></section>');
    }
    parts.push('<section class="sx-sec"><div class="sx-sec-h"><span>جرّب تدور على</span></div>' +
      '<div class="sx-tags">' + SX_TRIES.map(sxTag).join('') + '</div></section>');
    parts.push(sxOfflineHTML());
    return '<div class="sx-empty">' + parts.join('') + '</div>';
  }

  /* علامة «أوفلاين» في شريط أدوات اللوحة */
  function sxSyncOffline() {
    const off = document.getElementById('sxOff');
    if (off) off.hidden = !sxOffline();
  }

  function sxRender() {
    const panel = sxEnsurePanel();
    const q = sxInputValue();
    const nq = sxNorm(q);
    const chips = panel.querySelector('#sxChips');
    const body = panel.querySelector('#sxBody');
    const scope = panel.querySelector('#sxScope');

    const cf = sxScopeFid ? fieldById(sxScopeFid) : null;
    if (cf) {
      scope.hidden = false;
      scope.innerHTML =
        '<button type="button" class="sx-scope-btn' + (sxScopeAll ? '' : ' on') + '" data-scope="field" title="ابحث جوّه المجال ده بس">جوّه ' + esc(cf.name) + '</button>' +
        '<button type="button" class="sx-scope-btn' + (sxScopeAll ? ' on' : '') + '" data-scope="all" title="ابحث في كل الموقع">الموقع كله</button>';
    } else { scope.hidden = true; scope.innerHTML = ''; }

    sxSyncOffline();
    if (!nq) {
      chips.hidden = true;
      body.innerHTML = sxEmptyHTML();
      sxActive = -1;
      return;
    }
    /* أوفلاين وبحث محفوظ قبل كده: بنعرض النتايج المحفوظة زي ما هي */
    const cached = sxOffline() ? sxCacheGet(q) : null;
    let r;
    if (cached) {
      const counts = {};
      SX_KINDS.forEach((k) => { counts[k[0]] = 0; });
      const hits = (cached.hits || []).map((h) => {
        counts[h.k] = (counts[h.k] || 0) + 1;
        return { it: { k: h.k, fid: h.fid, fname: '', title: h.title, sub: h.sub || '', href: h.href, done: h.done ? 1 : 0, pi: -1, nt: '', hay: '' }, score: 0 };
      });
      r = { q: String(q), nq, tokens: nq.split(' ').filter(Boolean), hits: hits, counts: counts,
        total: hits.length, ms: 0, scopeFid: null, suggest: [], fromCache: true, cachedTotal: cached.total || hits.length };
    } else {
      r = sxSearch(q, { scopeFid: sxScopeAll ? null : sxScopeFid });
      if (!sxOffline() && r.total) sxCacheSoon(q, r.hits);
    }
    chips.hidden = false;
    chips.innerHTML = sxChipsHTML(r);
    body.innerHTML = sxResultsHTML(r);
    body.scrollTop = 0;
    sxActive = -1;
  }

  function sxCopy(text, btn) {
    const done = () => { if (btn) { btn.classList.add('on'); setTimeout(() => btn.classList.remove('on'), 1400); } toast('اللينك اتنسخ'); };
    const fb = () => {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast('مش قادر أنسخ'); }
      document.body.removeChild(ta);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done).catch(fb);
    else fb();
  }

  function sxBodyClick(e) {
    const cp = e.target.closest('[data-copy]');
    if (cp) { e.preventDefault(); e.stopPropagation(); sxCopy(cp.getAttribute('data-copy'), cp); return; }
    if (e.target.closest('[data-clear-recent]')) { sxRecentClear(); sxRender(); return; }
    if (e.target.closest('[data-clear-cache]')) { sxCacheClear(); sxRender(); return; }
    if (e.target.closest('[data-scope-all]')) { sxScopeAll = true; sxRender(); return; }
    /* ١١) تثبيت/فك تثبيت */
    const pb = e.target.closest('[data-pin]');
    if (pb) {
      e.preventDefault(); e.stopPropagation();
      const h = sxLast.list[+pb.getAttribute('data-pin')];
      if (h) sxPinToggle(h.it);
      return;
    }
    const ub = e.target.closest('[data-unpin]');
    if (ub) {
      e.preventDefault(); e.stopPropagation();
      sxPins = sxPins.filter((p) => p.href !== ub.getAttribute('data-unpin'));
      save(K_SPIN, sxPins);
      toast('اتشالت من المثبتة');
      sxRender();
      return;
    }
    /* ١٦) وضع التركيز */
    const fb = e.target.closest('[data-focus]');
    if (fb) {
      e.preventDefault(); e.stopPropagation();
      const h = sxLast.list[+fb.getAttribute('data-focus')];
      if (h && h.it.sid) sxFocusEnter(h.it.fid, h.it.sid);
      return;
    }
    /* ١٢) فلتر المستوى */
    const lb = e.target.closest('[data-lvl]');
    if (lb) {
      e.preventDefault(); e.stopPropagation();
      sxLevel = lb.getAttribute('data-lvl');
      if (sxKind !== 'all' && sxKind !== 'stage' && sxKind !== 'step') sxKind = 'all';
      sxRender();
      return;
    }
    /* ١٨) بحث محفوظ للأوفلاين */
    const cb = e.target.closest('[data-cached]');
    if (cb) { e.preventDefault(); sxSetQuery(cb.getAttribute('data-cached')); return; }
    const qb = e.target.closest('[data-q]');
    if (qb) { e.preventDefault(); sxSetQuery(qb.getAttribute('data-q')); return; }
    const hit = e.target.closest('.sx-hit');
    if (hit) { sxRecentAdd(sxInputValue()); sxClearInput(); sxClosePanel(); }
  }

  function sxKey(e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const hits = sxPanel ? Array.prototype.slice.call(sxPanel.querySelectorAll('.sx-hit')) : [];
      if (!hits.length) return;
      e.preventDefault();
      sxActive += (e.key === 'ArrowDown' ? 1 : -1);
      if (sxActive < 0) sxActive = hits.length - 1;
      if (sxActive >= hits.length) sxActive = 0;
      hits.forEach((h, i) => h.classList.toggle('is-on', i === sxActive));
      try { hits[sxActive].scrollIntoView({ block: 'nearest' }); } catch (err) {}
      return;
    }
    if (e.key === 'Enter') {
      if (!sxPanel || sxPanel.hidden) { sxOpenPanel(); return; }
      const hits = sxPanel.querySelectorAll('.sx-hit');
      const el = hits[sxActive] || hits[0];
      if (el) {
        e.preventDefault();
        sxRecentAdd(sxInputValue());
        sxClearInput();
        sxClosePanel();
        location.hash = el.getAttribute('href');
      }
      return;
    }
    if (e.key === 'Escape') {
      if (sxPanel && !sxPanel.hidden) {
        e.preventDefault();
        if (sxInputValue()) sxSetQuery(''); else sxClosePanel();
      }
    }
  }

  function sxOnInput(src) {
    navSearchSync(src.value, src);
    if (!sxPanel || sxPanel.hidden) { sxOpenPanel(src.value, 'keep'); return; }
    clearTimeout(sxTimer);
    sxTimer = setTimeout(sxRender, 70);
  }

  /* بينزّل على عنصر معيّن بعد الرسم + بيعمل وميض عليه */
  function sxLand(el, block) {
    if (!el) return;
    el.classList.add('sx-land');
    setTimeout(() => {
      try { el.scrollIntoView({ block: block || 'start', behavior: 'smooth' }); } catch (e) {}
      el.classList.add('sx-flash');
      setTimeout(() => el.classList.remove('sx-flash'), 1800);
    }, 60);
  }

  function sxOpenFromDrawer(dr) {
    const v = dr ? dr.value : '';
    const closeBtn = document.getElementById('vhMenuClose');
    if (closeBtn) closeBtn.click();
    const input = navSearchEl();
    if (input) input.value = v;
    sxOpenPanel(v, 'keep');
  }

  function sxGlobalKey(e) {
    if (e.key === 'Escape' && sxFocus) { e.preventDefault(); sxFocusExit(); return; }
    const t = e.target || {};
    const tag = String(t.tagName || '').toLowerCase();
    const typing = tag === 'input' || tag === 'textarea' || tag === 'select' || !!t.isContentEditable;
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      sxOpenPanel();
      const inp = navSearchEl();
      if (inp) { try { inp.select(); } catch (err) {} }
      return;
    }
    if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      sxOpenPanel();
      return;
    }
    if (e.key === 'Escape' && !e.defaultPrevented && sxPanel && !sxPanel.hidden) sxClosePanel();
  }

  function sxOutside(e) {
    if (!sxPanel || sxPanel.hidden) return;
    if (sxPanel.contains(e.target)) return;
    const inp = navSearchEl();
    if (inp && (inp === e.target || inp.contains(e.target))) return;
    const dr = document.getElementById('vhSearchDrawer');
    if (dr && (dr === e.target || dr.contains(e.target))) return;
    sxClosePanel();
  }

  function sxInit() {
    sxEnsurePanel();
    const inp = navSearchEl();
    if (inp) {
      inp.setAttribute('aria-controls', 'vhSearchPanel');
      inp.addEventListener('input', () => sxOnInput(inp));
      inp.addEventListener('focus', () => { if (sxPanel && sxPanel.hidden) { sxSyncScope(); sxOpenPanel(inp.value, 'keep'); } });
      /* الخانة ممكن تفضل focused بعد ما اللوحة تقفل بـEsc — دوسة تانية لازم تفتحها تاني */
      inp.addEventListener('click', () => { if (sxPanel && sxPanel.hidden) { sxSyncScope(); sxOpenPanel(inp.value, 'keep'); } });
      inp.addEventListener('keydown', sxKey);
    }
    const dr = document.getElementById('vhSearchDrawer');
    if (dr) {
      dr.addEventListener('input', () => navSearchSync(dr.value, dr));
      dr.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); sxOpenFromDrawer(dr); }
        if (e.key === 'Escape') { dr.value = ''; navSearchSync('', dr); }
      });
    }
    sxBuildMic();
    window.addEventListener('online', () => { sxSyncOffline(); if (sxPanel && !sxPanel.hidden) sxRender(); });
    /* لو المستخدم قفل التاب أو خرج من الصفحة، بنحفظ آخر بحث في الكاش على طول */
    window.addEventListener('pagehide', sxCacheFlush);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') sxCacheFlush(); });
    window.addEventListener('offline', () => { sxSyncOffline(); if (sxPanel && !sxPanel.hidden) sxRender(); });
    /* وضع التركيز: بنطبّقه بعد ما الصفحة ترسم، وبنسيب الوضع لو اتنقلنا لغيره */
    window.addEventListener('hashchange', () => {
      if (sxFocusPending) {
        const pf = sxFocusPending;
        sxFocusPending = null;
        setTimeout(() => sxFocusApply(pf.fid, pf.sid), 90);
        return;
      }
      if (sxFocus) sxFocusExit();
    });
    document.addEventListener('keydown', sxGlobalKey);
    document.addEventListener('pointerdown', sxOutside, true);
    window.addEventListener('resize', () => { if (sxPanel && !sxPanel.hidden) sxPlace(); });
    window.addEventListener('scroll', () => { if (sxPanel && !sxPanel.hidden) sxPlace(); }, { passive: true });
    window.addEventListener('hashchange', () => sxClosePanel());
    /* الفهرس بيتبني عند أول لمسة لخانة البحث، مش وقت التحميل: بناؤه بياكل
       ~٣ ثواني CPU على موبايل وكان بيزاحم رسم أول شاشة. أول ما الإصبع
       يلمس الخانة بنبنيه، فالكيبورد لسه مابتدأش — أول حرف بيلاقيه جاهز. */
    const warm = () => { try { sxBuild(); } catch (e) {} };
    const sInp = document.getElementById('vhSearch');
    if (sInp) {
      sInp.addEventListener('focus', warm, { once: true });
      sInp.addEventListener('pointerdown', warm, { once: true });
      sInp.addEventListener('keydown', warm, { once: true });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' || ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K'))) warm();
    }, { once: true });
    /* شبكة أمان: لو مالمسش البحث خالص، بنبنيه بعد ما الصفحة تستقر ٦ ثواني */
    window.addEventListener('load', function () { setTimeout(warm, 6000); }, { once: true });
  }

  /* ---------- ستايل اللوحة (موبايل الأول، نفس هوية VoltHub) ---------- */
  function ensureSearchCSS() {
    if (document.getElementById('vhSearchCSS')) return;
    const st = document.createElement('style');
    st.id = 'vhSearchCSS';
    st.textContent = `
.sx-panel{position:fixed;z-index:125;display:flex;flex-direction:column;overflow:hidden;
  border-radius:18px;border:1px solid rgba(255,255,255,.13);color:#e9eef6;text-align:right;direction:rtl;
  background:linear-gradient(180deg,rgba(16,21,40,.985),rgba(8,11,22,.995));
  box-shadow:0 34px 80px -34px rgba(0,0,0,.98),inset 0 1px 0 rgba(255,255,255,.07);
  -webkit-backdrop-filter:blur(18px) saturate(140%);backdrop-filter:blur(18px) saturate(140%)}
.sx-panel[hidden]{display:none}
.sx-head{display:flex;align-items:center;gap:8px;padding:9px 10px 0}
.sx-scope{display:flex;gap:5px;flex:1;min-width:0;overflow-x:auto;scrollbar-width:none}
.sx-scope::-webkit-scrollbar{display:none}
.sx-scope[hidden]{display:none}
.sx-scope-btn{flex:0 0 auto;font:inherit;font-size:11px;font-weight:700;padding:5px 10px;border-radius:999px;cursor:pointer;
  border:1px solid rgba(255,255,255,.13);background:rgba(255,255,255,.04);color:#9fb0c4;white-space:nowrap}
.sx-scope-btn.on{background:linear-gradient(160deg,rgba(0,212,232,.20),rgba(124,58,237,.24));border-color:rgba(34,211,238,.5);color:#e8fdff}
.sx-x{margin-inline-start:auto;flex:0 0 auto;width:30px;height:30px;border-radius:50%;cursor:pointer;line-height:1;font-size:13px;
  border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:#cbd5e1}
.sx-x:hover{background:rgba(255,255,255,.12);color:#fff}
.sx-chips{display:flex;gap:6px;overflow-x:auto;padding:8px 10px;scrollbar-width:none;border-bottom:1px solid rgba(255,255,255,.07);
  -webkit-mask-image:linear-gradient(to left,#000 88%,transparent);mask-image:linear-gradient(to left,#000 88%,transparent)}
.sx-chips::-webkit-scrollbar{display:none}
.sx-chips[hidden]{display:none}
.sx-chip{flex:0 0 auto;font:inherit;font-size:11.5px;font-weight:700;padding:6px 10px;border-radius:999px;cursor:pointer;white-space:nowrap;
  display:inline-flex;align-items:center;gap:5px;border:1px solid rgba(255,255,255,.11);background:rgba(255,255,255,.035);color:#a9b7c8}
.sx-chip b{font-family:var(--font-mono,monospace);font-size:10.5px;color:#7f8ea3}
.sx-chip.on{background:linear-gradient(160deg,rgba(0,212,232,.20),rgba(124,58,237,.22));border-color:rgba(34,211,238,.52);color:#eafcff}
.sx-chip.on b{color:#bff4ff}
.sx-chip[data-zero="1"]{opacity:.42}
.sx-body{flex:1 1 auto;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:8px 8px 10px}
.sx-status{display:block;font-size:11.5px;color:#8fa0b4;padding:3px 6px 8px}
.sx-status b{color:#dbe7f2;font-family:var(--font-mono,monospace);font-size:12px}
.sx-status.sx-none{color:#c3cfdd}
.sx-list{display:flex;flex-direction:column;gap:2px}
.sx-res{display:flex;align-items:stretch;gap:4px;border-radius:12px;border:1px solid transparent}
.sx-res:hover{background:rgba(255,255,255,.045);border-color:rgba(255,255,255,.08)}
.sx-hit{display:flex;align-items:center;gap:9px;flex:1;min-width:0;padding:9px 8px;text-decoration:none;color:inherit;border-radius:12px}
.sx-hit.is-on{background:rgba(34,211,238,.10);outline:1px solid rgba(34,211,238,.35)}
.sx-k{flex:0 0 auto;font-size:10px;font-weight:800;padding:3px 7px;border-radius:7px;letter-spacing:.2px;
  background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);color:#9fb0c4}
.sx-k-field{background:rgba(0,212,232,.14);border-color:rgba(0,212,232,.35);color:#8ef0ff}
.sx-k-stage{background:rgba(167,139,250,.14);border-color:rgba(167,139,250,.32);color:#d8cbff}
.sx-k-step{background:rgba(57,229,140,.12);border-color:rgba(57,229,140,.3);color:#9bf3c4}
.sx-k-course{background:rgba(251,191,36,.12);border-color:rgba(251,191,36,.3);color:#ffd98a}
.sx-k-book{background:rgba(96,165,250,.13);border-color:rgba(96,165,250,.3);color:#a9caff}
.sx-k-tool{background:rgba(244,114,182,.12);border-color:rgba(244,114,182,.28);color:#ffb4d4}
.sx-k-video{background:rgba(239,71,111,.12);border-color:rgba(239,71,111,.3);color:#ffb0bd}
.sx-k-tpl{background:rgba(148,163,184,.13);border-color:rgba(148,163,184,.28);color:#cbd5e1}
.sx-tx{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.sx-t{font-size:13.5px;font-weight:600;color:#eef4fa;line-height:1.35;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.sx-s{font-size:10.5px;color:#8b98a6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sx-done{font-style:normal;color:#39e58c}
.sx-mark{background:rgba(0,212,232,.22);color:#d9feff;border-radius:3px;padding:0 1px}
.sx-copy{flex:0 0 auto;align-self:center;width:32px;height:32px;border-radius:9px;cursor:pointer;display:grid;place-items:center;
  border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.03);color:#8fa0b4}
.sx-copy:hover{color:#eafcff;border-color:rgba(34,211,238,.45);background:rgba(34,211,238,.12)}
.sx-copy.on{color:#39e58c;border-color:rgba(57,229,140,.5)}
.sx-empty{padding:2px}
.sx-sec{padding:6px 4px 10px}
.sx-sec + .sx-sec{border-top:1px solid rgba(255,255,255,.06);padding-top:10px}
.sx-sec-h{display:flex;align-items:center;gap:8px;margin-bottom:7px;font-size:11px;font-weight:800;color:#9fb0c4}
.sx-sec-h i{margin-inline-start:auto;font-style:normal;font-size:10.5px;color:#6f7d8f;font-weight:600}
.sx-clear{margin-inline-start:auto;font:inherit;font-size:10.5px;font-weight:700;color:#8fa0b4;background:transparent;border:0;cursor:pointer;padding:2px 4px}
.sx-clear:hover{color:#ff8fa3}
.sx-tags{display:flex;flex-wrap:wrap;gap:6px}
.sx-tag{font:inherit;font-size:12px;padding:6px 11px;border-radius:999px;cursor:pointer;white-space:nowrap;text-decoration:none;
  border:1px solid rgba(255,255,255,.11);background:rgba(255,255,255,.04);color:#cfd9e6}
.sx-tag:hover{background:rgba(255,255,255,.09);border-color:rgba(255,255,255,.22);color:#fff}
.sx-tag-f{color:#a9f0ff;border-color:rgba(0,212,232,.3);background:rgba(0,212,232,.08)}
.sx-view{display:flex;flex-direction:column;gap:1px;padding:8px 9px;border-radius:10px;text-decoration:none;
  background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07)}
.sx-view b{font-size:12.5px;color:#eef4fa;font-weight:600}
.sx-view span{font-size:10.5px;color:#8b98a6}
.sx-view:hover{border-color:rgba(34,211,238,.4)}
.sx-sug{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:8px 6px 4px;font-size:11.5px;color:#9fb0c4}
.sx-tries{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:12px 6px 4px;font-size:11.5px;color:#9fb0c4}
.sx-wide{margin:8px 6px;width:calc(100% - 12px);font:inherit;font-size:12px;font-weight:700;padding:9px 12px;border-radius:11px;cursor:pointer;
  border:1px dashed rgba(34,211,238,.45);background:rgba(0,212,232,.07);color:#a9f0ff}
.sx-wide:hover{background:rgba(0,212,232,.13)}
.sx-foot{display:none;border-top:1px solid rgba(255,255,255,.07);padding:6px 12px;font-size:10.5px;color:#6f7d8f}
.sx-flash{outline:2px solid rgba(34,211,238,.8);outline-offset:4px;border-radius:14px}
.sx-land{scroll-margin-top:84px}
@media (min-width:640px){.sx-land{scroll-margin-top:100px}}
@media (min-width:640px){.sx-foot{display:block}}
/* ---------- الدفعة التانية: صوت · صورة · تثبيت · مستوى · تركيز · أوفلاين ---------- */
.sx-tools{display:flex;align-items:center;gap:6px;padding:8px 10px 2px}
.sx-img-btn{display:inline-flex;align-items:center;gap:6px;font:inherit;font-size:11.5px;font-weight:700;cursor:pointer;
  padding:6px 10px;border-radius:999px;border:1px solid rgba(34,211,238,.35);background:rgba(0,212,232,.10);color:#bff4ff}
.sx-img-btn:hover{background:rgba(0,212,232,.18);color:#eafcff}
.sx-voice{font-size:11px;font-weight:700;color:#8ef0ff;display:inline-flex;align-items:center;gap:5px}
.sx-voice::before{content:"";width:6px;height:6px;border-radius:50%;background:#22d3ee;animation:sxPulse 1.1s ease-in-out infinite}
.sx-voice.bad{color:#ffb4c2}
.sx-voice.bad::before{background:#ef476f;animation:none}
.sx-voice[hidden]{display:none}
@keyframes sxPulse{0%,100%{opacity:.25}50%{opacity:1}}
.sx-off{margin-inline-start:auto;font-size:10.5px;font-weight:800;color:#ffd98a;border:1px solid rgba(251,191,36,.45);
  background:rgba(251,191,36,.12);border-radius:999px;padding:3px 9px}
.sx-off[hidden]{display:none}
.sx-imgbox{border-bottom:1px solid rgba(255,255,255,.07);padding:8px 10px}
.sx-imgbox[hidden]{display:none}
.sx-img-row{display:flex;align-items:center;gap:9px}
.sx-img-thumb{width:56px;height:56px;object-fit:cover;border-radius:9px;border:1px solid rgba(255,255,255,.16);flex:0 0 auto;background:#0b1116}
.sx-img-tx{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.sx-img-tx b{font-size:12px;color:#eaf2fa}
.sx-img-tx span{font-size:10.5px;color:#8b98a6;line-height:1.5}
.sx-img-acts{display:flex;gap:6px;flex:0 0 auto}
.sx-img-acts-row{margin-top:8px}
.sx-img-go{font:inherit;font-size:11.5px;font-weight:800;cursor:pointer;padding:7px 12px;border-radius:10px;border:0;
  background:linear-gradient(160deg,#22d3ee,#7c3aed);color:#04121a}
.sx-img-go[disabled]{opacity:.6;cursor:progress}
.sx-img-x{font:inherit;font-size:11.5px;font-weight:700;cursor:pointer;padding:7px 12px;border-radius:10px;
  border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.04);color:#cfd9e6}
.sx-img-msg{font-size:11.5px;line-height:1.7;color:#cfd9e6;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);
  border-radius:10px;padding:8px 10px}
.sx-img-msg.bad{color:#ffd7de;border-color:rgba(239,71,111,.35);background:rgba(239,71,111,.10)}
.sx-panel.sx-drag{outline:2px dashed rgba(34,211,238,.7);outline-offset:-6px}
.sx-acts{display:flex;align-items:center;gap:2px;flex:0 0 auto;padding-inline-end:2px}
.sx-ib{width:30px;height:30px;border-radius:9px;cursor:pointer;display:grid;place-items:center;
  border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.03);color:#8fa0b4}
.sx-ib:hover{color:#eafcff;border-color:rgba(34,211,238,.45);background:rgba(34,211,238,.12)}
.sx-ib.on{color:#ffd98a;border-color:rgba(251,191,36,.5);background:rgba(251,191,36,.14)}
.sx-pin-sec{border-bottom:1px solid rgba(255,255,255,.07);margin-bottom:6px;padding:2px 2px 8px}
.sx-is-pin{background:rgba(251,191,36,.05)}
.sx-lvrow{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:0 4px 8px}
.sx-lvchips{display:flex;gap:5px;overflow-x:auto;scrollbar-width:none}
.sx-lvchips::-webkit-scrollbar{display:none}
.sx-lchip{font-size:11px;padding:4px 9px}
.sx-lvnote{flex:1 1 100%;font-size:10px;line-height:1.6;color:#7f8ea3}
.sx-meta{display:flex;align-items:center;gap:5px;min-width:0;overflow:hidden}
.sx-meta .sx-s{min-width:0;flex:0 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sx-meta .sx-lv,.sx-meta .sx-done{flex:0 0 auto}
.sx-lv{font-weight:800;font-size:10px;padding:1px 5px;border-radius:5px}
.sx-lv-beginner{color:#9bf3c4;background:rgba(57,229,140,.14)}
.sx-lv-mid{color:#ffd98a;background:rgba(251,191,36,.14)}
.sx-lv-adv{color:#ffb4d4;background:rgba(244,114,182,.14)}
.sx-rel{border-top:1px solid rgba(255,255,255,.07);margin-top:8px;padding:10px 4px 4px}
.sx-tag-s{display:inline-flex;flex-direction:column;align-items:flex-start;gap:1px;text-decoration:none;text-align:start}
.sx-tag-s i{font-style:normal;font-size:9.5px;color:#8b98a6}
.sx-tag-f i{font-style:normal;font-size:9.5px;color:#7f8ea3}
.sx-rel-note{margin:7px 2px 0;font-size:10px;line-height:1.7;color:#6f7d8f}
.sx-offbar{margin:0 4px 8px;font-size:11px;font-weight:700;color:#ffd98a;background:rgba(251,191,36,.10);
  border:1px solid rgba(251,191,36,.35);border-radius:10px;padding:7px 10px}
.sx-tag-off i{font-style:normal;color:#7f8ea3;font-size:9.5px}
.sx-off-note{margin:7px 2px 0;font-size:10px;line-height:1.7;color:#6f7d8f}
.sx-focus{position:fixed;inset:0;z-index:145;display:flex;flex-direction:column;overflow:auto;
  direction:rtl;text-align:right;color:#e9eef6;background:linear-gradient(180deg,#0a1020,#050810);
  opacity:0}
.sx-focus[hidden]{display:none}
.sx-focus.sx-in{animation:sxFocusIn .28s cubic-bezier(.2,.8,.2,1) both}
.sx-focus.sx-out{animation:sxFocusOut .26s ease both;pointer-events:none}
@keyframes sxFocusIn{from{opacity:0;transform:translateY(12px) scale(.985)}to{opacity:1;transform:none}}
@keyframes sxFocusOut{from{opacity:1;transform:none}to{opacity:0;transform:translateY(-8px) scale(.99)}}
@media (prefers-reduced-motion:reduce){
  .sx-focus{opacity:1;transform:none}
  .sx-focus.sx-in,.sx-focus.sx-out{animation:none}
  .sx-focus.sx-out{opacity:0}
}
.sx-focus-bar{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:10px;padding:10px 14px;
  background:rgba(8,12,22,.94);border-bottom:1px solid rgba(255,255,255,.1)}
.sx-focus-top{display:flex;align-items:center;gap:10px;flex:1 1 auto;min-width:0;order:1}
.sx-focus-k{flex:0 0 auto;font-size:10.5px;font-weight:800;color:#8ef0ff;background:rgba(0,212,232,.14);
  border:1px solid rgba(34,211,238,.4);border-radius:999px;padding:4px 9px}
.sx-focus-t{flex:1;min-width:0;font-size:13px;font-weight:700;color:#eaf2fa;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sx-focus-x{order:3;flex:0 0 auto;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer;padding:8px 14px;border-radius:11px;
  border:1px solid rgba(255,120,140,.45);background:rgba(239,71,111,.16);color:#ffd7de}
.sx-focus-x:hover{background:rgba(239,71,111,.26);border-color:rgba(255,120,140,.7)}
.sx-pomo{display:flex;align-items:center;gap:7px;flex:0 0 auto;order:2}
.sx-pomo-el{font-size:11px;font-weight:700;color:#9fb0c4;white-space:nowrap}
.sx-pomo-t{display:inline-flex;align-items:center;gap:6px;font:inherit;font-size:12.5px;font-weight:800;
  cursor:pointer;padding:6px 11px;border-radius:10px;border:1px solid rgba(34,211,238,.42);
  background:rgba(34,211,238,.10);color:#bff4ff;direction:ltr;font-variant-numeric:tabular-nums}
.sx-pomo-t:hover{background:rgba(34,211,238,.18)}
.sx-pomo-t.on{background:rgba(34,211,238,.22);border-color:rgba(34,211,238,.75);color:#eafcff}
.sx-pomo-t span:first-child{font-size:10px}
.sx-pomo-m{font:inherit;font-size:10.5px;font-weight:800;cursor:pointer;padding:4px 9px;border-radius:999px;
  border:1px solid rgba(167,139,250,.45);background:rgba(167,139,250,.14);color:#e3d9ff}
.sx-pomo-m.brk{border-color:rgba(57,229,140,.5);background:rgba(57,229,140,.14);color:#c8ffdf}
.sx-pomo-r{font:inherit;font-size:13px;line-height:1;cursor:pointer;width:28px;height:28px;border-radius:9px;
  border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);color:#c3d2e2}
.sx-pomo-r:hover{color:#eafcff;border-color:rgba(34,211,238,.5);background:rgba(34,211,238,.12)}
@media (max-width:760px){
  .sx-focus-bar{flex-wrap:wrap;gap:8px;padding:8px 12px}
  .sx-focus-top{flex:1 1 auto}
  .sx-focus-x{order:2;padding:7px 11px}
  .sx-pomo{order:3;flex:1 1 100%;justify-content:space-between;gap:6px;padding-top:8px;border-top:1px solid rgba(255,255,255,.08)}
  .sx-pomo-el{font-size:10.5px;overflow:hidden;text-overflow:ellipsis}
}
.sx-focus-body{flex:1 1 auto;width:100%;max-width:780px;margin:0 auto;padding:14px 12px 70px}
body.sx-focus-on #app,body.sx-focus-on .vhx-nav,body.sx-focus-on .vhx-tabs,body.sx-focus-on .ai-fab,body.sx-focus-on .ai-bub{display:none!important}
body.sx-focus-on{overflow:hidden}
.sx-focus-btn{display:inline-flex;align-items:center;gap:6px}
.sx-mic{position:absolute;inset-inline-end:6px;top:50%;transform:translateY(-50%);width:26px;height:26px;border-radius:8px;
  display:grid;place-items:center;cursor:pointer;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:#b9c6d6}
.sx-mic:hover{color:#eafcff;border-color:rgba(34,211,238,.5);background:rgba(34,211,238,.14)}
.sx-mic.on{color:#04121a;background:#22d3ee;border-color:#22d3ee;animation:sxMicGlow 1.2s ease-in-out infinite}
@keyframes sxMicGlow{0%,100%{box-shadow:0 0 0 0 rgba(34,211,238,.5)}50%{box-shadow:0 0 0 5px rgba(34,211,238,0)}}
.vhx-search.sx-has-mic input{padding-inline-end:40px}
@media (max-width:639px){
  .sx-t{font-size:14px}
  .sx-hit{padding:10px 8px}
  .sx-copy{width:32px;height:32px}
  .sx-ib{width:32px;height:32px}
  .sx-mic{width:24px;height:24px;inset-inline-end:5px}
  .vhx-search.sx-has-mic input{padding-inline-end:36px}
}
`;
    document.head.appendChild(st);
  }

  /* ---------- إضافات VS Code: بحث + فلاتر + نسخ الأمر ----------
     التصنيف يدوي ومكتوب هنا، مفيش علامة في البيانات:
     «الأهم» = إضافات المبتدئ محتاجها فعلًا وآمنة تتثبّت من غير إعداد،
     «للمبتدئين» = بسيطة، من غير إعداد ولا مخاطرة، وبتفرق في الشغل اليومي.
     لو عايز تعدّل التصنيف، عدّل القائمتين دول وبس. */
  const VSCODE_ESSENTIAL_IDS = [
    'esbenp.prettier-vscode',
    'christian-kohler.path-intellisense',
    'streetsidesoftware.code-spell-checker',
    'formulahendry.auto-rename-tag',
    'usernamehw.errorlens',
    'eamodio.gitlens',
    'ritwickdey.LiveServer',
    'dbaeumer.vscode-eslint',
    'rangav.vscode-thunder-client',
    'ms-python.python',
    'ms-python.vscode-pylance',
    'formulahendry.code-runner'
  ];
  const VSCODE_BEGINNER_IDS = [
    'esbenp.prettier-vscode',
    'PKief.material-icon-theme',
    'adpyke.codesnap',
    'streetsidesoftware.code-spell-checker',
    'aaron-bond.better-comments',
    'oderwat.indent-rainbow',
    'zhuangtongfa.material-theme',
    'formulahendry.auto-rename-tag',
    'formulahendry.auto-close-tag',
    'usernamehw.errorlens',
    'gruntfuggly.todo-tree',
    'christian-kohler.path-intellisense',
    'ritwickdey.LiveServer',
    'pranaygp.vscode-css-peek',
    'ecmel.vscode-html-css',
    'Zignd.html-css-class-completion',
    'naumovs.color-highlight',
    'jock.svg',
    'dsznajder.es7-react-js-snippets',
    'christian-kohler.npm-intellisense',
    'mikestead.dotenv',
    'formulahendry.code-runner',
    'mhutchie.git-graph'
  ];

  function vscodeExtCardHTML(ext) {
    const cmd = 'code --install-extension ' + ext.id;
    return `
          <article class="vscode-ext-card">
            <div class="vscode-ext-top"><span class="vscode-ext-mark" aria-hidden="true">&lt;/&gt;</span><span class="vscode-ext-kicker">VS CODE EXTENSION</span></div>
            <h5 class="vscode-ext-name" dir="ltr">${esc(ext.name)}</h5>
            <code class="vscode-ext-id" dir="ltr">${esc(ext.id)}</code>
            <p>${esc(ext.desc)}</p>
            <div class="vscode-ext-actions">
              <button type="button" class="btn ghost vscode-ext-copy" data-copy="${esc(cmd)}" title="${esc(cmd)}">نسخ الأمر</button>
              <a class="btn ghost vscode-ext-link" href="${esc(ext.url)}" target="_blank" rel="noopener noreferrer">افتح صفحة الإضافة ↗</a>
            </div>
          </article>`;
  }

  function extensionGroupsHTML(groups) {
    return `<div class="vscode-ext-groups">${groups.map(group => `
      <section class="vscode-ext-group">
        <header class="vscode-ext-group-head">
          <h4>${esc(group.title)}</h4>
          <span>${group.items.length} إضافة</span>
        </header>
        <div class="vscode-ext-grid">${group.items.map(vscodeExtCardHTML).join('')}</div>
      </section>`).join('')}</div>`;
  }

  /* تاب الأُطر والمكتبات: البيانات في data/frameworks.js والعرض في js/frameworks.js */
  function renderFrameworks(root, f) {
    if (window.VHFrameworks) { window.VHFrameworks.render(root, f); return; }
    root.innerHTML = '<div class="vhf-empty">المكتبة لسه بتحمّل… حدّث الصفحة.</div>';
  }

  function renderVscodeExtensions(root, f) {
    const data = f.vscodeExtensions || {};
    const groups = data.groups || [];
    const count = groups.reduce((sum, group) => sum + group.items.length, 0);
    const all = [];
    groups.forEach((group, gi) => (group.items || []).forEach(ext => all.push({ ext: ext, gi: gi })));

    root.innerHTML = `
      <section class="vscode-ext-section">
        <header class="vscode-ext-intro">
          <div>
            <span class="vscode-ext-intro-kicker">PROGRAMMER TOOLKIT</span>
            <h2>إضافات VS Code</h2>
            <p>${esc(data.note || 'اختار الإضافات اللي تناسب شغلك.')}</p>
          </div>
          <div class="vscode-ext-intro-count"><b dir="ltr">${count}</b><span>إضافة · ${groups.length} مجموعات</span></div>
        </header>
        <div class="vscode-ext-toolbar">
          <label class="vscode-ext-search">
            <span class="vscode-ext-search-ico" aria-hidden="true">⌕</span>
            <input type="search" id="vscodeExtSearch" autocomplete="off" placeholder="ابحث بالاسم أو المعرّف أو الوصف…" aria-label="ابحث في إضافات VS Code">
          </label>
          <div class="vscode-ext-chips" role="group" aria-label="فلتر الإضافات">
            <button type="button" class="vscode-ext-chip on" data-ext-filter="all" aria-pressed="true">الكل</button>
            <button type="button" class="vscode-ext-chip" data-ext-filter="essential" aria-pressed="false">الأهم</button>
            <button type="button" class="vscode-ext-chip" data-ext-filter="beginner" aria-pressed="false">للمبتدئين</button>
          </div>
        </div>
        <p class="vscode-ext-status" id="vscodeExtStatus" role="status" aria-live="polite"></p>
        <div id="vscodeExtList"></div>
      </section>`;

    const input = root.querySelector('#vscodeExtSearch');
    const status = root.querySelector('#vscodeExtStatus');
    const list = root.querySelector('#vscodeExtList');
    const chips = Array.prototype.slice.call(root.querySelectorAll('[data-ext-filter]'));
    let mode = 'all';
    /* بحث عربي متسامح: التطبيع الموحّد بتاع الموقع كله (js/search-norm.js) */
    const norm = (s) => VHNorm.norm(s);

    function paint() {
      const raw = String(input.value || '').trim();
      const q = norm(raw);
      const pool = all.filter(function (row) {
        const id = row.ext.id;
        if (mode === 'essential' && VSCODE_ESSENTIAL_IDS.indexOf(id) === -1) return false;
        if (mode === 'beginner' && VSCODE_BEGINNER_IDS.indexOf(id) === -1) return false;
        return true;
      });
      const matched = raw ? VHNorm.filter(pool, raw, function (row) {
        return row.ext.name + ' ' + row.ext.id + ' ' + row.ext.desc;
      }).items : pool;
      const visible = groups.map(function (group, gi) {
        return {
          title: group.title,
          items: matched.filter(function (row) { return row.gi === gi; }).map(function (row) { return row.ext; })
        };
      }).filter(function (group) { return group.items.length; });
      list.innerHTML = visible.length
        ? extensionGroupsHTML(visible)
        : `<div class="vscode-ext-empty">مفيش إضافة مطابقة${q ? ' لـ «' + esc(input.value.trim()) + '»' : ''}. جرّب كلمة تانية أو ارجع لـ «الكل».</div>`;
      status.textContent = (q || mode !== 'all') ? `${matched.length} من ${count} إضافة` : '';
    }

    input.addEventListener('input', paint);
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        mode = chip.getAttribute('data-ext-filter');
        chips.forEach(function (c) {
          const on = c === chip;
          c.classList.toggle('on', on);
          c.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        paint();
      });
    });

    /* نسخ الأمر: code --install-extension <id> */
    list.addEventListener('click', function (e) {
      const btn = e.target && e.target.closest ? e.target.closest('.vscode-ext-copy') : null;
      if (!btn) return;
      const txt = btn.getAttribute('data-copy') || '';
      const done = function () {
        btn.textContent = 'اتنسخ ✓';
        btn.classList.add('on');
        setTimeout(function () { btn.textContent = 'نسخ الأمر'; btn.classList.remove('on'); }, 1600);
      };
      const fb = function () {
        const ta = document.createElement('textarea');
        ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (err) { toast('مش قادر أنسخ'); }
        document.body.removeChild(ta);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done).catch(fb);
      else fb();
    });

    paint();
  }


  /* ---------- صفحة المجال ---------- */
  /* محتوى تابات اللغة لمجال معين (الإنجليزي حاليًا) — أو null لو المجال مش لغة */
  function langOf(f) {
    const t = (D.langTabs || {})[f && f.id];
    return (t && (t.vocab || t.grammar || t.sentences)) ? t : null;
  }


  function vcolCSS() {
    if (document.getElementById('vcolCSS')) return;
    var st = document.createElement('style');
    st.id = 'vcolCSS';
    st.textContent = [
      '.field-head .fh-ico{background:linear-gradient(150deg,var(--vacc,var(--accent)),#1b1040 145%);box-shadow:0 18px 40px -18px var(--vacc,var(--accent)),inset 0 1px 0 rgba(255,255,255,.35)}',
      '.field-head .meta-pill{border-color:var(--vaccL,rgba(255,255,255,.16));background:var(--vaccBg,transparent)}',
      '.field-head .fh-share:hover,.field-head .meta-pill:hover{border-color:var(--vacc,var(--accent))}',
      '.dock-bar i{background:linear-gradient(to left,var(--vacc,var(--accent)),#7c3aed)}',
      '.dock-num{color:var(--vacc,var(--accent))}',
      '.tabs .tab.active{color:var(--vacc,var(--accent));border-bottom-color:var(--vacc,var(--accent))}',
      '.tabs .tab.active .count{background:var(--vaccBg,rgba(0,212,232,.16));color:var(--vacc,var(--accent))}'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ---------- الاتجاه ج «المحطات» ----------
     كل رقم في رأس صفحة المجال بيتحسب من الداتا نفسها (f.phases / الخطوات)،
     مش من نص مكتوب باليد، عشان الهيرو والتقدم ما يتناقضوش أبدًا. */

  /* الخطوة الجاية = أول خطوة مش متعلّمة في ترتيب المراحل */
  function vhcNext(f) {
    const pr = progress[f.id] || {};
    const phases = f.phases || [];
    let n = 0;
    for (let pi = 0; pi < phases.length; pi++) {
      const st = phases[pi].steps || [];
      for (let si = 0; si < st.length; si++) {
        n += 1;
        if (!pr[st[si].id]) return { step: st[si], n: n, pi: pi, phase: phases[pi] };
      }
    }
    return null;
  }

  /* بعض المجالات في data.js مدة ها مكتوبة باليد كملخص («٦ مراحل · ١٨ خطوة»)
     وبتقدم عن الداتا لما خطوة تتضاف. الأرقام بقت محسوبة، فبنشيل الملخص ده
     ونسيب المدة الحقيقية بس (زي «من ٨ لـ ١٤ شهر»). */
  function vhcRealDuration(f) {
    const d = String(f.duration || '').trim();
    if (!d) return '';
    if (/^[٠-٩0-9]+\s*مراحل?\s*[·\-–|]/.test(d)) return '';
    if (/^[٠-٩0-9]+\s*مراحل?$/.test(d)) return '';
    return d;
  }

  /* أرقام الهيرو: المراحل والخطوات دايمًا، وبعدهم أقرب رقمين ليهم معنى في المجال */
  function vhcStats(f, extra) {
    const phases = f.phases || [];
    const steps = allSteps(f);
    const out = [
      { n: phases.length, l: phases.length === 1 ? 'مرحلة' : 'مراحل' },
      { n: steps.length, l: steps.length === 1 ? 'خطوة' : 'خطوات' }
    ];
    const lab = (window.VHLangLab && window.VHLangLab.of) ? window.VHLangLab.of(f) : null;
    const labN = (k) => (lab && lab[k] && lab[k].length) ? lab[k].length : 0;
    const cand = [];
    if (labN('words')) cand.push({ n: labN('words'), l: 'كلمة' });
    if (labN('sentences')) cand.push({ n: labN('sentences'), l: 'جملة' });
    if (!cand.length) {
      [
        { n: (f.courses || []).length, l: 'كورس' },
        { n: (extra && typeof extra.books === 'number') ? extra.books : (f.books || []).length, l: 'كتاب' },
        { n: (f.tools || []).length, l: 'أداة' },
        { n: (f.templates || []).length, l: 'قالب' },
        { n: (f.creators || []).length, l: 'صانع' }
      ].forEach(function (x) { if (x.n > 0 && cand.length < 2) cand.push(x); });
    }
    return out.concat(cand).slice(0, 4);
  }

  /* خريطة المحطات: محطة لكل مرحلة، «أنت هنا» على أول مرحلة لسه ما خلصتش */
  function vhcStationsHTML(f) {
    const pr = progress[f.id] || {};
    let curSet = false;
    return (f.phases || []).map(function (ph, pi) {
      const st = ph.steps || [];
      const done = st.filter(function (s) { return pr[s.id]; }).length;
      const full = st.length > 0 && done === st.length;
      const cur = !full && !curSet;
      if (cur) curSet = true;
      return '<button class="vhc-sta' + (full ? ' done' : '') + (cur ? ' on' : '') + '" type="button" data-sta="' + pi + '">'
        + (cur ? '<span class="vhc-here">أنت هنا</span>' : '')
        + '<b>' + (pi + 1) + '</b>'
        + '<span class="vhc-sta-nm">' + esc(ph.title) + '</span>'
        + '<span class="vhc-sta-sm">' + st.length + ' ' + stepsWord(st.length) + (done ? ' · ' + done + ' خلصت' : '') + '</span>'
        + '</button>';
    }).join('');
  }

  function renderField(fieldId, tab, stepId) {
    const f = fieldById(fieldId);
    if (!f) { location.hash = '#/'; return; }
    tab = ['roadmap', 'extensions', 'frameworks', 'videos', 'playlists', 'courses', 'books', 'library', 'summary', 'prompts', 'news', 'opportunities', 'creators', 'tools', 'templates', 'files', 'notes', 'vocab', 'words', 'sentences', 'grammar', 'listening', 'shadowing', 'annexes', 'podcasts', 'speaking', 'writing', 'formats', 'quiz'].indexOf(tab) !== -1 ? tab : 'roadmap';
    /* لينكات قديمة: #/f/<id>/library بقت بتفتح تاب الكتب */
    if (tab === 'library') tab = 'books';
    const p = fieldProgress(f);
    const steps = allSteps(f);
    vcolCSS();
    const ico = `<div class="fh-ico">${fieldIcon(f)}</div>`;

    /* التبويبات اللي وراها محتوى فعلي بس — أي تاب فاضي بيتخفي، ويرجع لوحده أول ما المحتوى يوصل */
    const _vids = videosOf(f);
    /* تابات اللغة: المحتوى في D.langTabs[fieldId] — مجالات اللغة بس، وباقي المجالات مالهاش أي أثر */
    const _lang = langOf(f);
    /* تابات اللغة الجديدة (كلمات · جمل · جرامر · شادوينج): محتواها في data/langpack-2026-12-24-langlab.js
       وعرضها في js/langlab.js — أي لغة ليها حزمة بتبقى التابات دي واجهتها، وغيرها زي ما هو */
    const _lab = (window.VHLangLab && window.VHLangLab.of) ? window.VHLangLab.of(f) : null;
    const _nBooks = (f.books || []).length + ((_lang && _lang.books) || []).length + (((D.library || {})[f.id] || {}).books || []).length;
    const _nSum = ((D.summaries || {})[f.id] || []).length;
    const _nPrompts = fieldPrompts(f.id).length;
    const _nTips = (f.tips || []).length + ((_lang && _lang.tips) || []).length;
    const _ownNote = !!(notes[f.id] || '').trim();
    const TOOLS_ICO = tabIco('tools');
    const _sum = (arr) => arr.reduce((s, x) => s + ((x.items || []).length), 0);
    const _labN = (k) => (_lab && _lab[k] && _lab[k].length) ? _lab[k].length : 0;
    /* «ملاحق» مش مصفوفة زي باقي التابات: جواها sections */
    const _labSec = () => (_lab && _lab.annexes && _lab.annexes.sections && _lab.annexes.sections.length) ? _lab.annexes.sections.length : 0;
    const _tabEntries = {
      roadmap: { id: 'roadmap', label: 'المسار', ico: tabIco('roadmap'), n: steps.length, show: steps.length > 0 },
      extensions: { id: 'extensions', label: 'إضافات VS Code', ico: '<span class="ico">&lt;/&gt;</span>', n: (f.vscodeExtensions && f.vscodeExtensions.groups || []).reduce((sum, group) => sum + group.items.length, 0), show: f.id === 'programming' && !!f.vscodeExtensions },
      frameworks: { id: 'frameworks', label: 'الأُطر والمكتبات', ico: '<span class="ico">▤</span>', n: (window.VH_FRAMEWORKS ? window.VH_FRAMEWORKS.total : 0), show: f.id === 'programming' && !!window.VH_FRAMEWORKS },
      words: { id: 'words', label: 'كلمات', ico: tabIco('vocab'), n: _labN('words'), show: _labN('words') > 0 },
      vocab: { id: 'vocab', label: 'كلمات وجمل', ico: tabIco('vocab'), n: (_lang && _lang.vocab) ? _lang.vocab.sets.length + _lang.vocab.phrases.length : 0, show: !!(_lang && _lang.vocab) && !_lab },
      sentences: { id: 'sentences', label: 'جمل', ico: tabIco('sentences'), n: _labN('sentences') || ((_lang && _lang.sentences) ? _sum(_lang.sentences.sections) : 0), show: _labN('sentences') > 0 || !!(_lang && _lang.sentences) },
      grammar: { id: 'grammar', label: 'جرامر', ico: tabIco('grammar'), n: _labN('grammar') || ((_lang && _lang.grammar) ? _lang.grammar.topics.length : 0), show: _labN('grammar') > 0 || !!(_lang && _lang.grammar) },
      listening: { id: 'listening', label: 'استماع', ico: tabIco('listening'), n: (_lang && _lang.listening) ? _sum(_lang.listening.levels) : 0, show: !!(_lang && _lang.listening) },
      shadowing: { id: 'shadowing', label: 'شادوينج', ico: tabIco('shadowing'), n: _labN('shadowing') || ((_lang && _lang.shadowing) ? _lang.shadowing.clips.length + _lang.shadowing.scripts.length : 0), show: _labN('shadowing') > 0 || !!(_lang && _lang.shadowing) },
      annexes: { id: 'annexes', label: 'ملاحق', ico: tabIco('notes'), n: _labSec(), show: _labSec() > 0 },
      podcasts: { id: 'podcasts', label: 'بودكاست', ico: tabIco('podcasts'), n: (_lang && _lang.podcasts) ? _lang.podcasts.items.length : 0, show: !!(_lang && _lang.podcasts) },
      speaking: { id: 'speaking', label: 'محادثة', ico: tabIco('speaking'), n: (_lang && _lang.speaking) ? _sum(_lang.speaking.prompts) : 0, show: !!(_lang && _lang.speaking) },
      writing: { id: 'writing', label: 'كتابة', ico: tabIco('writing'), n: (_lang && _lang.writing) ? _lang.writing.types.length : 0, show: !!(_lang && _lang.writing) },
      formats: { id: 'formats', label: 'صيغ', ico: tabIco('formats'), n: (_lang && _lang.formats) ? _lang.formats.items.length : 0, show: !!(_lang && _lang.formats) },
      quiz: { id: 'quiz', label: 'اختار الغلط', ico: tabIco('quiz'), n: (_lang && _lang.quiz) ? _lang.quiz.items.length : 0, show: !!(_lang && _lang.quiz) },
      videos: { id: 'videos', label: 'فيديوهات', ico: tabIco('videos'), n: _vids.length, show: _vids.length > 0 },
      playlists: { id: 'playlists', label: 'بلايليست', ico: tabIco('playlists'), n: (window.VHPlaylists ? window.VHPlaylists.count(f.id) : 0), show: !!(window.VHPlaylists && window.VHPlaylists.count(f.id) > 0) },
      courses: { id: 'courses', label: 'كورسات', ico: tabIco('courses'), n: (f.courses || []).length, show: (f.courses || []).length > 0 },
      books: { id: 'books', label: 'كتب', ico: tabIco('books'), n: _nBooks, show: _nBooks > 0 },
      summary: { id: 'summary', label: 'الملخصات', ico: tabIco('summary'), n: _nSum, show: _nSum > 0 },
      prompts: { id: 'prompts', label: 'برومبتات', ico: tabIco('prompts'), n: _nPrompts, show: _nPrompts > 0 },
      tools: { id: 'tools', label: 'أدوات', ico: TOOLS_ICO, n: (f.tools || []).length, show: (f.tools || []).length > 0 },
      templates: { id: 'templates', label: 'قوالب', ico: tabIco('templates'), n: (f.templates || []).length, show: (f.templates || []).length > 0 },
      files: { id: 'files', label: 'ملفات', ico: tabIco('files'), n: (f.files || []).length, show: (f.files || []).length > 0 },
      notes: { id: 'notes', label: 'ملاحظات', ico: tabIco('notes'), n: _nTips, show: _nTips > 0 || _ownNote },
      creators: { id: 'creators', label: 'صنّاع المحتوى', ico: tabIco('creators'), n: (f.creators || []).length, show: (f.creators || []).length > 0 },
      news: { id: 'news', label: 'أخبار وثغرات', ico: tabIco('news'), n: 0, show: f.id === 'cyber' },
      opportunities: { id: 'opportunities', label: 'فرص', ico: tabIco('opportunities'), n: (_lang && _lang.opportunities) ? _lang.opportunities.items.length : 0, show: f.id === 'cyber' || !!(_lang && _lang.opportunities) }
    };
    /* ترتيب تابات اللغة زي ما عمرو طلبه بالحرف: المسار · كلمات وجمل · جرامر · استماع · شادوينج · بودكاست · محادثة · كتابة · صيغ · ملاحظات · كورسات · كتب · فرص، وبعدها أي تاب تاني فيه محتوى */
    const _tabOrder = (_lang || _lab)
      ? ['roadmap', 'words', 'vocab', 'sentences', 'grammar', 'listening', 'shadowing', 'annexes', 'podcasts', 'speaking', 'writing', 'formats', 'quiz', 'notes', 'courses', 'books', 'opportunities', 'videos', 'playlists', 'creators', 'summary', 'prompts', 'tools', 'templates', 'files', 'extensions', 'news']
      : ['roadmap', 'extensions', 'frameworks', 'videos', 'playlists', 'courses', 'books', 'summary', 'prompts', 'tools', 'templates', 'files', 'notes', 'creators', 'news', 'opportunities'];
    const tabList = _tabOrder.map(function (id) { return _tabEntries[id]; }).filter(function (t) { return t && t.show; });
    const visibleTabs = tabList.filter(t => t.show);
    if (visibleTabs.length && !visibleTabs.some(t => t.id === tab)) tab = visibleTabs[0].id;
    const tabsHTML = `<div class="tabs-wrap"><nav class="tabs">` + visibleTabs.map(t =>
      `<button class="tab ${tab === t.id ? 'active' : ''}" data-tab="${t.id}">
            ${t.ico} ${t.label}${t.n ? ` <span class="count">${t.n}</span>` : ''}
          </button>`).join('') + `</nav><button class="tabs-next" type="button" aria-label="تابات تانية" title="تابات تانية"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 6 8.5 12l6 6"/></svg></button></div>`;

    /* ---------- الاتجاه ج «المحطات»: كل رقم محسوب من الداتا، مفيش نص مكتوب باليد ---------- */
    const _pr = progress[f.id] || {};
    const _nx = vhcNext(f);
    const _stats = vhcStats(f, { books: _nBooks });
    const _dur = vhcRealDuration(f);
    const _sub = [f.level, _dur].filter(Boolean).join(' · ');
    const _eb = String(f.en || (catOf(f.id) && catOf(f.id).name) || 'VOLTHUB')
      .replace(/\s*[\u0028\uFF08]([^)\uFF09]*)[\u0029\uFF09]\s*/, ' · $1')
      .replace(/[\u2013\u2014]/g, ' → ');
    const _nPh = (f.phases || []).length;
    const _ctaLabel = !_nx ? 'خلصت المسار كله' : (p.done === 0 ? 'ابدأ الخطوة ' + _nx.n : 'كمّل الخطوة ' + _nx.n);
    const _ctaSub = _nx ? (_nx.step.title + ' · ' + _nx.phase.title) : 'كل الخطوات مكتملة';
    const _chipMax = window.innerWidth >= 1024 ? visibleTabs.length : 8;
    const _extraN = Math.max(0, visibleTabs.length - _chipMax);
    const _chipsHTML = visibleTabs.map(function (t, i) {
      const extra = i >= _chipMax;
      return '<button class="tab vhc-chip' + (tab === t.id ? ' active' : '') + (extra ? ' vhc-extra' : '') + '" type="button" data-tab="' + t.id + '"' + (extra ? ' hidden' : '') + '>'
        + esc(t.label) + (t.n ? ' <i>' + t.n + '</i>' : '') + '</button>';
    }).join('');

    app.innerHTML = `
      <div class="wrap vhc">
        <section class="field-head vhc-head" style="${vcarVars(vcarColorOf(f))}${fieldVars(f)}">
          ${vhFieldHead(f, stepId)}
          <div class="vhc-hero">
            <div class="vhc-hero-main">
              <div class="vhc-eb" dir="ltr">${esc(_eb)}</div>
              <h1 class="fh-title vhc-h1">${esc(f.name)}</h1>
              ${_sub ? `<p class="vhc-sub">${esc(_sub)}</p>` : ''}
              <p class="vhc-desc">${esc(f.tagline)}</p>
              <div class="vhc-stats" style="grid-template-columns:repeat(${_stats.length},minmax(0,1fr))">${_stats.map(function (x) { return `<div><b dir="ltr">${x.n}</b><span>${esc(x.l)}</span></div>`; }).join('')}</div>
            </div>
            <div class="vhc-side">
              ${steps.length ? `<button class="vhc-cta${_nx ? '' : ' is-done'}" type="button" id="vhStart">
                <span class="vhc-cta-txt"><b>${_ctaLabel}</b><small>${esc(_ctaSub)}</small></span>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>
              </button>` : ''}
              <div class="vhc-acts">
                <button class="vhc-act" type="button" id="sharePlan">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="m4 17 5-4 4 3 3-2 4 3"/></svg>
                  <span class="vhc-act-t">صوّر الخطة</span>
                </button>
                <button class="vhc-act" type="button" id="favField" aria-pressed="${favHas('field:' + f.id) ? 'true' : 'false'}">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 14.6 9l6 .8-4.4 4.2 1.1 6-5.3-2.9L6.7 20l1.1-6L3.4 9.8l6-.8L12 3.5Z"/></svg>
                  <span class="vhc-act-t">${favHas('field:' + f.id) ? 'محفوظ' : 'احفظ'}</span>
                </button>
                <button class="vhc-act vhc-follow${isFollowing(f.id) ? ' on' : ''}" type="button" id="followField" aria-pressed="${isFollowing(f.id) ? 'true' : 'false'}">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.6"/></svg>
                  <span class="vhc-act-t">${isFollowing(f.id) ? 'بتتابع' : 'تابع'}</span>
                </button>
                <button class="vhc-act" type="button" id="archiveField">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8"/></svg>
                  <span class="vhc-act-t">${isArchived(f.id) ? 'استرجاع' : 'أرشفة'}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        ${steps.length ? `
        <section class="vhc-mapwrap" style="${vcarVars(vcarColorOf(f))}${fieldVars(f)}">
          <div class="vhc-lab"><h2>خريطة المحطات</h2><span class="vhc-ln"></span><span class="vhc-hint">${_nPh} ${_nPh === 1 ? 'محطة' : 'محطات'}</span></div>
          <div class="vhc-maphead">
            <span id="dockNum"><span dir="ltr">${p.done}</span> من <span dir="ltr">${p.total}</span> خطوة</span>
            <span><b id="dockPct" dir="ltr">${p.pct}%</b> خلصت</span>
            <button class="vhc-reset" type="button" id="resetBtn">تصفير</button>
          </div>
          <div class="vhc-pbar"><i id="dockBar" style="width:${p.pct}%"></i></div>
          <div class="vhc-stations" id="vhcStations">${vhcStationsHTML(f)}</div>
        </section>` : ''}

        ${(() => {
          const kids = childFieldsOf(f.id).filter(k => !catOf(k.id) && !isArchived(k.id));
          if (!kids.length) return '';
          const lspec = f.id === 'languages';
          return `<section class="subs${lspec ? ' subs-lspec' : ''}">
            <div class="cg-head"><h3>التخصصات جوه ${esc(f.name)}</h3><span class="cg-n">${kids.length} تخصص</span><i></i></div>
            ${lspec ? langSpecsHTML(kids, f) : `<div class="subgrid">${kids.map(subCardHTML).join('')}</div>`}
          </section>`;
        })()}

        <section class="vhc-panel">
          <div class="vhc-lab"><h2>المحتوى</h2><span class="vhc-ln"></span><span class="vhc-hint">${visibleTabs.length} نوع</span></div>
          <div class="vhc-chips" id="vhcChips">
            ${_chipsHTML}
            ${_extraN ? `<button class="vhc-chip vhc-more" type="button" id="vhcMore" aria-expanded="false">+${_extraN} نوع</button>` : ''}
          </div>
        </section>

        <div id="tabBody"></div>
      </div>`;

    /* الهيدر مايعتمدش على أنيميشن الدخول:
       .field-head>* عندها animation-fill-mode: backwards، ولو الأنيميشن ما اشتغلتش
       (تبويب في الخلفية، كاش مختلط، تقليل حركة متأخر) العناصر بتفضل على opacity:0
       ومساحتها محجوزة — يعني هيدر فاضي بفراغ مكانه. بنأكد الظهور بعد الرسم. */
    (function () {
      const headParts = app.querySelectorAll('.field-head > *');
      headParts.forEach(el => {
        el.addEventListener('animationend', () => { el.style.opacity = '1'; }, { once: true });
      });
      setTimeout(() => {
        headParts.forEach(el => {
          if (parseFloat(getComputedStyle(el).opacity) < 1) {
            el.style.animation = 'none';
            el.style.opacity = '1';
          }
        });
      }, 800);
    })();

    document.querySelectorAll('.tab').forEach(b => {
      b.addEventListener('click', () => { location.hash = `#/f/${f.id}/${b.dataset.tab}`; });
    });
    /* شريط التابات: لو فيه تابات مخفية (موبايل) بنطلّع تلاتش على الطرف
       + سهم بيمرّر للي بعده، عشان يبان إن فيه تابات تانية */
    const tabsWrap = document.querySelector('.tabs-wrap');
    const tabsEl = tabsWrap ? tabsWrap.querySelector('.tabs') : null;
    const tabsNext = tabsWrap ? tabsWrap.querySelector('.tabs-next') : null;
    if (tabsEl) {
      const syncTabs = () => {
        const max = tabsEl.scrollWidth - tabsEl.clientWidth;
        const over = max > 6;
        const pos = Math.abs(tabsEl.scrollLeft);
        tabsWrap.classList.toggle('is-over', over);
        tabsWrap.classList.toggle('at-end', !over || pos >= max - 6);
      };
      tabsEl.addEventListener('scroll', syncTabs, { passive: true });
      window.addEventListener('resize', syncTabs);
      syncTabs();
      if (tabsNext) tabsNext.addEventListener('click', () => {
        tabsEl.scrollBy({ left: -Math.max(160, tabsEl.clientWidth * 0.8), behavior: 'smooth' });
      });
    }
    /* التابات بتتزحلق أفقيًا على الموبايل — لو التاب المفتوح على الطرف، بنجيبها في النص
       عشان يبان إنه هو اللي مفتوح (مش بيأثر على أي حاجة لو التابات كلها ظاهرة).
       scrollIntoView مش مضمون في RTL، وكمان بيتحسب قبل ما خطوط الموقع تتحمّل وتغيّر عرض
       التابات، فالتاب كان بيفضل بره الشاشة. بنحسب مكان التاب بنفسنا ونكرّرها بعد تحميل الخطوط. */
    const _centerActiveTab = () => {
      const act = document.querySelector('.tab.active');
      if (!act || !tabsEl) return;
      /* الديسكتوب: التابات كلها تقريبًا ظاهرة والشريط بيتحرك بالزرار — مانلمسوش */
      if (window.innerWidth >= 1024) return;
      const ar = act.getBoundingClientRect();
      const tr = tabsEl.getBoundingClientRect();
      if (ar.left >= tr.left - 2 && ar.right <= tr.right + 2) return; /* ظاهر كله */
      /* الهدف بيتحسب من الصفر كل مرة (مش بالفرق) عشان يتكرر بأمان لو الشكل اتغير */
      const target = ar.left + tabsEl.scrollLeft - tr.left - (tabsEl.clientWidth - ar.width) / 2;
      /* scroll-behavior:smooth على الشريط بيخلي القفزة أنيميشن — بنقفلها لحظة الضبط بس */
      const prev = tabsEl.style.scrollBehavior;
      tabsEl.style.scrollBehavior = 'auto';
      tabsEl.scrollLeft = target;
      tabsEl.style.scrollBehavior = prev;
    };
    requestAnimationFrame(_centerActiveTab);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(_centerActiveTab).catch(() => {});
    }
    /* الصفحة ساعات بتترسم تاني بعد الرسم الأول (خطوط، جلسة، تحديث)، والرسمة
       الجديدة بتعمل شريط جديد من أوله — فبنفضل نضبط الشريط أول ما يبان مش في النص
       لحد ما الشكل يستقر (٦ ثواني). الضبط آمن لو اتكرر: لو التاب في النص مش بيعمل حاجة */
    const _ctTick = setInterval(_centerActiveTab, 300);
    setTimeout(() => { clearInterval(_ctTick); _centerActiveTab(); }, 6000);

    const shareBtn = document.getElementById('sharePlan');
    if (shareBtn) shareBtn.addEventListener('click', () => exportPlanImage(f));

    /* «ابدأ/كمّل الخطوة» — بيفتح الخطوة الجاية نفسها، ولو المسار خلص بينزل للمراحل */
    const startBtn = document.getElementById('vhStart');
    if (startBtn) startBtn.addEventListener('click', () => {
      const nx = vhcNext(f);
      if (nx) { location.hash = '#/f/' + f.id + '/roadmap/' + encodeURIComponent(nx.step.id); return; }
      const first = document.querySelector('#tabBody .phase');
      if (first) first.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    /* المحطات: الضغط بينقلك للمرحلة (نفس لينك stage-N القديم) */
    const stationsEl = document.getElementById('vhcStations');
    if (stationsEl) stationsEl.addEventListener('click', (e) => {
      const b = e.target && e.target.closest ? e.target.closest('[data-sta]') : null;
      if (!b) return;
      location.hash = '#/f/' + f.id + '/stage-' + b.dataset.sta;
    });

    /* شيبس المحتوى: «+N نوع» بيفتح باقي الأنواع */
    const moreBtn = document.getElementById('vhcMore');
    if (moreBtn) moreBtn.addEventListener('click', () => {
      const open = moreBtn.getAttribute('aria-expanded') === 'true';
      moreBtn.setAttribute('aria-expanded', open ? 'false' : 'true');
      document.querySelectorAll('.vhc-chip.vhc-extra').forEach(el => { el.hidden = open; });
      moreBtn.textContent = open ? ('+' + _extraN + ' نوع') : 'أقل';
    });

    const favFieldBtn = document.getElementById('favField');
    if (favFieldBtn) favFieldBtn.addEventListener('click', () => {
      const on = favToggle({ k: 'field:' + f.id, t: f.name, s: 'مسار · ' + steps.length + ' خطوة', h: '#/f/' + f.id + '/roadmap' });
      const fl = favFieldBtn.querySelector('.vhc-act-t');
      if (fl) fl.textContent = on ? 'محفوظ' : 'احفظ';
      else favFieldBtn.textContent = on ? '★ في المفضلة' : '☆ احفظ المسار';
      favFieldBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    const followBtn = document.getElementById('followField');
    if (followBtn) followBtn.addEventListener('click', () => {
      if (isFollowing(f.id)) {
        unfollowField(f.id);
        const tl = followBtn.querySelector('.vhc-act-t');
        if (tl) tl.textContent = 'تابع'; else followBtn.textContent = '+ تابع';
        followBtn.classList.remove('on');
        followBtn.setAttribute('aria-pressed', 'false');
        toast('اتلغت متابعة ' + f.name);
      } else {
        followField(f);
        const tl2 = followBtn.querySelector('.vhc-act-t');
        if (tl2) tl2.textContent = 'بتتابع'; else followBtn.textContent = '✓ إلغاء المتابعة';
        followBtn.classList.add('on');
        followBtn.setAttribute('aria-pressed', 'true');
        toast('بتتابع ' + f.name + ' — هنقولك أول ما يتضاف جديد');
      }
      updateFollowBadge();
    });

    const archBtn = document.getElementById('archiveField');
    if (archBtn) archBtn.addEventListener('click', () => {
      if (isArchived(f.id)) {
        restoreField(f.id);
        toast('رجع من الأرشيف');
        renderField(f.id, tab, stepId);
        return;
      }
      const p2 = fieldProgress(f);
      const left = p2.total - p2.done;
      if (left > 0 && !confirm('لسه فاضل ' + left + ' خطوة في «' + f.name + '». تأرشفه برضه؟')) return;
      archiveField(f);
      toast('اتأرشف — تلاقيه في «الأرشيف» وترجّعه وقت ما تحب');
      location.hash = '#/archive';
    });

    const reset = document.getElementById('resetBtn');
    if (reset) reset.addEventListener('click', () => {
      if (!confirm('هتمسح كل علامات الخطوات في ' + f.name + '؟')) return;
      delete progress[f.id];
      save(K_PROGRESS, progress);
      delete studyDates.steps[f.id];
      delete studyDates.fields[f.id];
      delete studyDates.phases[f.id];
      save(K_DATES, studyDates);
      toast('اتصفّر تقدم ' + f.name);
      renderField(f.id, 'roadmap');
    });

    const body = document.getElementById('tabBody');
    if (tab === 'roadmap') {
      renderRoadmap(body, f, stepId);
      if (f.id === 'langs') mountToday(f);
    } else if (tab === 'extensions') renderVscodeExtensions(body, f);
    else if (tab === 'frameworks') renderFrameworks(body, f);
    else if (tab === 'videos') renderVideos(body, f);
    else if (tab === 'playlists') { if (window.VHPlaylists) window.VHPlaylists.render(body, f); }
    else if (tab === 'courses') renderCourses(body, f);
    else if (tab === 'books') renderBooks(body, f);
    else if (tab === 'files') renderFiles(body, f);
    else if (tab === 'library') renderLibrary(body, f);
    else if (tab === 'summary') renderSummaries(body, f, stepId);
    else if (tab === 'prompts') renderFieldPrompts(body, f);
    else if (tab === 'news') renderNews(body, f);
    else if (tab === 'opportunities') { if (_lang) renderLangOpportunities(body, f); else renderOpportunities(body, f); }
    else if (tab === 'words') { if (_labN('words')) window.VHLangLab.render(body, f, 'words'); }
    else if (tab === 'vocab') renderLangVocab(body, f);
    else if (tab === 'sentences') { if (_labN('sentences')) window.VHLangLab.render(body, f, 'sentences'); else renderLangSentences(body, f); }
    else if (tab === 'grammar') { if (_labN('grammar')) window.VHLangLab.render(body, f, 'grammar'); else renderLangGrammar(body, f); }
    else if (tab === 'listening') renderLangListening(body, f);
    else if (tab === 'shadowing') { if (_labN('shadowing')) window.VHLangLab.render(body, f, 'shadowing'); else renderLangShadowing(body, f); }
    else if (tab === 'annexes') { if (_labSec()) window.VHLangLab.render(body, f, 'annexes'); }
    else if (tab === 'podcasts') renderLangPodcasts(body, f);
    else if (tab === 'speaking') renderLangSpeaking(body, f);
    else if (tab === 'writing') renderLangWriting(body, f);
    else if (tab === 'formats') renderLangFormats(body, f);
    else if (tab === 'quiz') renderLangQuiz(body, f);
    else if (tab === 'creators') renderCreators(body, f);
    else if (tab === 'tools') renderTools(body, f, stepId);
    else if (tab === 'templates') renderTemplates(body, f);
    else renderNotes(body, f);

    /* النزول على المكان بالظبط: خطوة · مرحلة · كورس · كتاب · فيديو · قالب */
    if (stepId) {
      const stepEl = (tab === 'roadmap') ? document.getElementById('step-' + cssId(stepId)) : null;
      if (stepEl) {
        toggleStep(stepEl, true);
        recordOpen(f, stepId);
        sxLand(stepEl, 'start');
      } else {
        const anyEl = document.getElementById(cssId(stepId));
        if (anyEl) sxLand(anyEl, 'start');
      }
    }
  }

  const cssId = (id) => id.replace(/[^a-zA-Z0-9_-]/g, '-');

  /* ---------- تاب المسار ---------- */
  /* ---------- قايمة المواد: للمجال اللي فيه مواد كتير (زي الطالب) ---------- */
  const openSubject = {};
  /* قايمة المواد المضغوطة بتشتغل للمجال اللي فيه مواد كتير بس (الطالب)،
     أو لأي مجال في data.js متحط له subjects: true */
  const groupSubjects = (f) => f.subjects === true || f.id === 'student';

  function subjectProgress(f, ph) {
    let done = 0;
    ph.steps.forEach(s => { if (progress[f.id] && progress[f.id][s.id]) done++; });
    const total = ph.steps.length;
    return { done, total, pct: total ? Math.round(done * 100 / total) : 0 };
  }

  function phaseIndexForStep(f, stepId) {
    if (!stepId) return -1;
    const ph = f.phases || [];
    for (let i = 0; i < ph.length; i++) {
      if (ph[i].steps.some(s => s.id === stepId)) return i;
    }
    return -1;
  }

  function ensureSubjectCSS() {
    if (document.getElementById('subjectStyles')) return;
    const st = document.createElement('style');
    st.id = 'subjectStyles';
    st.textContent = [
      '.subject-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:12px;margin:14px 0 26px}',
      '.subject-card{display:flex;flex-direction:column;gap:10px;padding:14px 16px;border-radius:14px;border:1px solid rgba(128,128,128,.28);background:rgba(128,128,128,.06);cursor:pointer;text-align:right;font:inherit;color:inherit;transition:transform .15s ease,border-color .15s ease}',
      '.subject-card:hover{transform:translateY(-2px);border-color:rgba(128,128,128,.55)}',
      '.subject-card h3{margin:0;font-size:1rem;line-height:1.55;font-weight:700}',
      '.subject-card .sc-meta{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:.78rem;opacity:.75}',
      '.subject-card .sc-bar{height:5px;border-radius:99px;background:rgba(128,128,128,.22);overflow:hidden}',
      '.subject-card .sc-bar i{display:block;height:100%;border-radius:99px;background:currentColor;opacity:.7}',
      '.subject-card .sc-open{font-size:.8rem;opacity:.7;display:flex;align-items:center;gap:6px}',
      '.subject-open-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:4px 0 16px;flex-wrap:wrap}',
      '.subject-open-head .so-title{font-size:1.02rem;font-weight:700}',
      '.subject-back{font:inherit;font-size:.85rem;cursor:pointer;padding:8px 14px;border-radius:99px;border:1px solid rgba(128,128,128,.35);background:transparent;color:inherit}',
      '.subject-back:hover{border-color:rgba(128,128,128,.65)}',
      '@media(max-width:520px){.subject-grid{grid-template-columns:1fr 1fr}.subject-card{padding:12px}}'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ستايل صف الكورس والشهادة جوه الخطوة (بيتحقن مرة واحدة بس) */
  function ensureStepCSS() {
    if (document.getElementById('stepLCSS')) return;
    const st = document.createElement('style');
    st.id = 'stepLCSS';
    st.textContent = [
      '.s-lc{display:flex;flex-direction:column;gap:7px;margin:12px 0 2px}',
      '.s-lc-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
      '.s-lc-note{font-size:.84rem;opacity:.72;line-height:1.7}',
      '.sx{display:flex;flex-direction:column;gap:9px;margin:12px 0 4px;padding:12px 13px;border-radius:14px;border:1px solid var(--line);background:rgba(255,255,255,.03)}',
      '.sx-h{display:flex;align-items:center;gap:8px;font-size:.82rem;font-weight:700;color:var(--muted);letter-spacing:.02em}',
      '.sx p{margin:0;font-size:.9rem;line-height:1.95;color:var(--text)}',
      '.sx-ex{display:flex;flex-direction:column;align-items:flex-start;gap:7px;margin-top:2px}',
      '.sx-ex>.pill{align-self:flex-start}',
      '.sx-note{margin:0;font-size:.83rem;line-height:1.85;color:var(--muted)}',
      '.sx-ex .sx-code,.sx-ex .sx-scn{align-self:stretch;width:100%;box-sizing:border-box}',
      '.sx-code{margin:0;padding:11px 12px;border-radius:11px;border:1px solid var(--line);background:rgba(0,0,0,.38);font-family:var(--font-mono);font-size:12px;line-height:1.75;color:#dbe7f3;overflow-x:auto;white-space:pre-wrap;overflow-wrap:normal;direction:ltr;text-align:left;unicode-bidi:plaintext}',
      '.sx-scn{margin:0;font-size:.9rem;line-height:1.9;color:var(--text);padding:11px 12px;border-radius:11px;border:1px dashed var(--line);background:rgba(0,0,0,.18)}',
      '.s-meta-k{font-size:.78rem;color:var(--muted);margin-inline-end:2px}',
      '@media(max-width:520px){.sx{padding:11px}.sx-code{font-size:11px}}',
      '.pb{margin:12px 0;border-radius:16px;border:1px solid rgba(255,255,255,.10);background:linear-gradient(180deg,rgba(12,22,34,.92),rgba(6,12,20,.92));overflow:hidden;max-width:100%}',
      '.pb-h{display:flex;align-items:center;gap:8px;padding:9px 12px;border-bottom:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.02);direction:ltr}',
      '.pb-dots{display:flex;gap:5px;flex:0 0 auto}',
      '.pb-dots i{width:8px;height:8px;border-radius:50%;display:block;background:rgba(255,255,255,.16)}',
      '.pb-dots i:first-child{background:#22d3ee;opacity:.9}',
      '.pb-name{font-family:var(--font-mono);font-size:11.5px;color:#cfe6ff;letter-spacing:.02em;white-space:nowrap}',
      '.pb-meta{margin-inline-start:auto;font-family:var(--font-mono);font-size:9.5px;letter-spacing:.16em;color:var(--muted);white-space:nowrap}',
      '.pb-body{margin:0;padding:14px 14px 16px;font-family:var(--font-mono);font-size:12.5px;line-height:2;color:#e6eef8;white-space:pre-wrap;overflow-wrap:anywhere;overflow-x:auto;max-width:100%;box-sizing:border-box}',
      '.pb-body[dir=\"rtl\"]{text-align:right;line-height:2.05}',
      '.pb-cursor{display:inline-block;width:7px;height:14px;margin-inline-start:3px;vertical-align:-2px;background:#22d3ee;animation:pbBlink 1.05s steps(1,end) infinite}',
      '@keyframes pbBlink{0%,49%{opacity:1}50%,100%{opacity:.15}}',
      '.pb-foot{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:0 12px 12px}',
      '.pb-tags{display:flex;gap:6px;flex-wrap:wrap}',
      '.pb-tag{font-family:var(--font-mono);font-size:10px;letter-spacing:.08em;padding:4px 9px;border-radius:999px;border:1px solid rgba(34,211,238,.28);color:#8fe3f2;background:rgba(34,211,238,.07);text-transform:uppercase}',
      '.pb-tag.ar{font-family:inherit;font-size:11px;letter-spacing:0;text-transform:none}',
      '.pb-copy{margin-inline-start:auto;padding:7px 14px;border-radius:9px;border:1px solid rgba(34,211,238,.38);background:rgba(34,211,238,.12);color:#c9f3fd;font:inherit;font-size:12px;font-weight:800;cursor:pointer;line-height:1.5;white-space:nowrap}',
      '@media(max-width:520px){.pb-body{font-size:11px;line-height:1.95;padding:12px}.pb-meta{font-size:8.5px;letter-spacing:.1em}.pb-tag{font-size:9.5px;padding:3px 8px}.pb-foot{padding:0 10px 10px;flex-direction:column;align-items:stretch;gap:9px}.pb-copy{margin:0;width:100%;text-align:center;padding:9px 12px;font-size:12.5px}}',
      '.ph-accent{border-color:var(--accL);background:linear-gradient(170deg,var(--accBg),var(--panel-2) 45%,var(--panel))}',
      '.ph-accent .phase-num{background:var(--accBg);border-color:var(--accL);color:var(--acc)}',
      '.ph-accent .phase-head{box-shadow:inset 0 2px 0 0 var(--accL)}',
      '.s-logo{width:26px;height:26px;border-radius:8px;display:grid;place-items:center;flex-shrink:0;background:var(--accBg);border:1px solid var(--accL);transition:width .2s,height .2s}',
      '.s-logo svg{width:15px;height:15px;display:block;fill:var(--acc)}',
      '.s-logo .mono{font-family:var(--font-mono);font-size:9px;font-weight:800;letter-spacing:.02em;color:var(--acc);line-height:1}',
      '.step-hero{position:relative;overflow:hidden}',
      '.step-hero .s-hero-mark{position:absolute;inset-inline-end:6px;top:2px;width:120px;height:120px;opacity:0;transform:rotate(-8deg);transition:opacity .25s;pointer-events:none}',
      '.step-hero .s-hero-mark svg{width:100%;height:100%;fill:var(--acc)}',
      '.step-hero .s-hero-mark.mono-mark{display:grid;place-items:center;font-family:var(--font-mono);font-weight:900;font-size:66px;letter-spacing:-.02em;color:var(--acc)}',
      '.step-hero.open{padding:16px 14px 18px;border-radius:16px;border:1px solid var(--accL);background:linear-gradient(152deg,var(--accBg2),var(--accBg) 40%,transparent 78%)}',
      '.step-hero.open .s-hero-mark{opacity:.11}',
      '.step-hero.open .s-logo{width:38px;height:38px;border-radius:12px}',
      '.step-hero.open .s-logo svg{width:22px;height:22px}',
      '.step-hero.open .s-logo .mono{font-size:12px}',
      '.step-hero.open .s-title{font-size:18px}',
      '.step-hero.open .s-head{padding-top:0}',
      '.step-hero.open .s-more{padding-inline-start:0}',
      /* ===== كروت زجاجية: شفافة + blur، وكل كارت ينور بلون لغته ===== */
      '.step.s-glass{margin:7px 4px;padding:11px 13px;border-radius:14px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.09);-webkit-backdrop-filter:blur(14px) saturate(135%);backdrop-filter:blur(14px) saturate(135%);box-shadow:inset 0 1px 0 rgba(255,255,255,.05);transition:background .25s,border-color .25s,box-shadow .25s,transform .2s}',
      '.step.s-glass + .step.s-glass{border-top:0}',
      '.step.s-glass .s-head{gap:12px;padding:6px 0}',
      '.step.s-glass .s-title{font-size:16px;font-weight:700;letter-spacing:.1px}',
      '.step.s-glass .s-logo{width:34px;height:34px;border-radius:11px;background:rgba(255,255,255,.07);border-color:var(--accL);box-shadow:0 0 14px -6px var(--accGlow)}',
      '.step.s-glass .s-logo svg{width:20px;height:20px}',
      '.step.s-glass .s-logo .mono{font-size:11px;letter-spacing:.04em}',
      '.step.s-glass .s-num{width:26px;height:26px;font-size:12px}',
      '.step.s-glass .s-count{font-size:11px}',
      /* عدد خطوات المرحلة تحت اسمها */
      '.ph-accent .phase-head{display:grid;grid-template-columns:auto 1fr;grid-template-areas:"num title" "num meta";column-gap:12px;row-gap:1px;align-items:center}',
      '.ph-accent .phase-head .phase-num{grid-area:num}',
      '.ph-accent .phase-head h3{grid-area:title;font-size:17px}',
      '.ph-accent .phase-head .ph-meta{grid-area:meta;margin-inline-start:0;font-size:11.5px;color:var(--acc);opacity:.85}',
      '.phase.lf-in{animation:lfIn .32s ease both}',
      /* ===== الرحلة: ابدأ هنا ← اختار تخصصك ← اختار اللغة ===== */
      '.jn-strip{display:flex;align-items:center;gap:10px;margin:2px 0 18px;padding:9px 12px;border-radius:14px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);overflow:hidden}',
      '.jn-node{display:inline-flex;align-items:center;gap:7px;font-size:.82rem;color:var(--muted);white-space:nowrap}',
      '.jn-node b{width:21px;height:21px;border-radius:50%;display:grid;place-items:center;font-family:var(--font-mono);font-size:11px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16);color:var(--text)}',
      '.jn-node.on{color:var(--text);font-weight:700}',
      '.jn-node.on b{background:var(--accent);border-color:var(--accent);color:#06131a}',
      '.jn-line{flex:1;min-width:12px;height:1px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.22),transparent)}',
      '.jn-band{position:relative;margin:0 0 24px}',
      '.jn-head{display:flex;gap:12px;align-items:flex-start;margin:0 2px 12px}',
      '.jn-num{width:36px;height:36px;flex-shrink:0;border-radius:12px;display:grid;place-items:center;font-family:var(--font-mono);font-size:15px;font-weight:800;background:var(--accent-soft);border:1px solid var(--line-strong);color:var(--accent)}',
      '.jn-head h2{margin:0;font-size:19px;font-weight:800;letter-spacing:.1px}',
      '.jn-head p{margin:3px 0 0;font-size:12.5px;line-height:1.6;color:var(--muted-2)}',
      '.jn-spec{display:grid;grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:9px;margin-bottom:8px}',
      '.spec-card{position:relative;display:flex;flex-direction:column;gap:5px;align-items:flex-start;text-align:start;font:inherit;cursor:pointer;padding:12px 13px 11px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.09);-webkit-backdrop-filter:blur(12px) saturate(130%);backdrop-filter:blur(12px) saturate(130%);transition:background .22s,border-color .22s,box-shadow .25s,transform .2s}',
      '.spec-card .sc-dot{width:9px;height:9px;border-radius:50%;background:var(--acc);box-shadow:0 0 10px -1px var(--accGlow)}',
      '.spec-card .sc-t{font-size:14px;font-weight:700;color:var(--text)}',
      '.spec-card .sc-m{font-size:11px;color:var(--muted-2);font-family:var(--font-mono)}',
      /* شارة المرحلة (بحثية / تجريبية …): بتظهر جنب اسم المرحلة في كارت الاختيار وفي هيدر المرحلة */
      '.ph-badge,.sc-badge{display:inline-block;margin-inline-start:6px;padding:1px 8px;border-radius:999px;font:700 10px/1.7 var(--font-mono);color:#f6c453;background:rgba(246,196,83,.14);border:1px solid rgba(246,196,83,.45);vertical-align:middle;white-space:nowrap}',
      '.phase-head h3 .ph-badge{font-size:10.5px}',
      '.spec-card:hover{transform:translateY(-2px);border-color:var(--accL);background:linear-gradient(150deg,var(--accBg),rgba(255,255,255,.03) 65%);box-shadow:0 16px 38px -18px var(--accGlow)}',
      '.spec-card.lf-off{display:none!important}',
      '.phase.flash-stage{animation:stageFlash 1.1s ease}',
      '@keyframes stageFlash{0%{box-shadow:0 0 0 2px var(--accL)}100%{box-shadow:0 0 0 0 rgba(0,0,0,0)}}',
      '@media(max-width:560px){.jn-strip{gap:6px;padding:8px 10px;overflow-x:auto}.jn-node{font-size:.72rem}.jn-node b{width:18px;height:18px;font-size:10px}.jn-head h2{font-size:17px}.jn-spec{grid-template-columns:1fr}}',
      '.step.s-glass:hover{transform:translateY(-1px);border-color:var(--accL);background:linear-gradient(150deg,var(--accBg2),rgba(255,255,255,.03) 62%);box-shadow:0 18px 44px -16px var(--accGlow),0 0 22px -10px var(--accGlow),inset 0 0 0 1px var(--accL),inset 0 1px 0 rgba(255,255,255,.08)}',
      '.step.s-glass:hover .s-logo{border-color:var(--acc);box-shadow:0 0 16px -4px var(--accGlow)}',
      '.step.s-glass:hover .s-title{color:#fff}',
      '.step.s-glass.open{border-color:var(--accL);background:linear-gradient(150deg,var(--accBg),rgba(255,255,255,.025) 68%);box-shadow:0 14px 36px -18px var(--accGlow),inset 0 0 0 1px var(--accL)}',
      '.step.s-glass.lf-off{display:none!important}',
      '.s-row{margin:10px 0 2px}',
      '.s-row-t{display:block;font-size:11px;color:#8b98a6;letter-spacing:.02em;margin:0 2px 6px}',
      '.s-chs{display:flex;flex-wrap:wrap;gap:6px}',
      '.s-ch{display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:10px;font-size:12px;text-decoration:none;color:#dfe8f2;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1)}',
      '.s-ch:hover{border-color:var(--acc);color:#fff;background:rgba(255,255,255,.09)}',
      '.s-ch-f{font-size:9px;padding:1px 5px;border-radius:6px;background:rgba(255,255,255,.12);color:#b9c6d4}',
      '.s-ch.ar .s-ch-f{background:var(--accBg2);color:#fff}',
      '.s-kit{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px}',
      '.s-kit-i{display:flex;flex-direction:column;gap:3px;padding:7px 9px;border-radius:10px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.07)}',
      '.s-kit-k{font-size:10px;color:#8b98a6}',
      '.s-kit-i .res{font-size:12px}',
      '@media(max-width:520px){.s-kit{grid-template-columns:1fr 1fr}}',
      '.step.lf-in{animation:lfIn .3s ease both}',
      '@keyframes lfIn{from{opacity:0;transform:translateY(8px) scale(.985)}to{opacity:1;transform:none}}',
      /* ===== فلتر اللغات ===== */
      '.lang-filter{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 14px;padding:8px 10px;border-radius:99px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}',
      '.lf-chip{font:inherit;font-size:.85rem;cursor:pointer;padding:7px 14px;border-radius:99px;border:1px solid transparent;background:transparent;color:var(--muted);transition:background .2s,color .2s,border-color .2s,transform .15s}',
      '.lf-chip:hover{color:var(--text);background:rgba(255,255,255,.06)}',
      '.lf-chip:active{transform:scale(.97)}',
      '.lf-chip.on{color:#06131a;background:var(--accent);border-color:var(--accent);font-weight:700}',
      '.lf-count{margin-inline-start:auto;padding-inline-end:6px;font-size:11.5px;color:var(--muted-2);font-family:var(--font-mono)}',
      '.phase.lf-off{display:none!important}',
      '@media(max-width:560px){.lang-filter{border-radius:18px;gap:6px}.lf-chip{padding:7px 12px;font-size:.8rem}.lf-count{width:100%;margin:2px 0 0;text-align:center}}',
      /* ===== كارت جروب لغات البرمجة (المدموج): أيقونة زجاجية + شرائح لغات + شريط تقدم ===== */
      '.jn-count{margin-inline-start:auto;align-self:center;font-family:var(--font-mono);font-size:11px;color:var(--muted);padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);white-space:nowrap}',
      '.jn-spec{grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:20px;padding-top:12px}',
      '.grp-card{position:relative;display:grid;grid-template-columns:1fr 56px;grid-template-areas:"tx gl" "chips gl" "bar bar";column-gap:11px;row-gap:9px;align-items:center;width:100%;margin:0;padding:13px 15px 12px;border-radius:18px;font:inherit;color:inherit;text-align:start;cursor:pointer;touch-action:manipulation;background:radial-gradient(96% 130% at 0% 0%,color-mix(in srgb,var(--acc) 15%,transparent),transparent 60%),linear-gradient(170deg,rgba(255,255,255,.055),rgba(255,255,255,.018));border:1px solid color-mix(in srgb,var(--acc) 32%,rgba(255,255,255,.07));box-shadow:0 18px 40px -28px #000,0 0 26px -14px var(--acc),inset 0 1px 0 rgba(255,255,255,.06);-webkit-backdrop-filter:blur(12px) saturate(130%);backdrop-filter:blur(12px) saturate(130%);transition:transform .2s,border-color .25s,box-shadow .25s}',
      '.grp-card:hover,.grp-card:focus-visible{transform:translateY(-2px);outline:none;border-color:color-mix(in srgb,var(--acc) 58%,rgba(255,255,255,.1));background:radial-gradient(96% 130% at 0% 0%,color-mix(in srgb,var(--acc) 22%,transparent),transparent 62%),linear-gradient(170deg,rgba(255,255,255,.075),rgba(255,255,255,.022));box-shadow:0 22px 46px -26px #000,0 0 34px -12px var(--acc),inset 0 1px 0 rgba(255,255,255,.08)}',
      '.grp-card:active{transform:translateY(0) scale(.995)}',
      '.gc-tab{position:absolute;top:-12px;inset-inline-start:17px;height:13px;width:44px;border-radius:8px 8px 0 0;display:flex;align-items:center;justify-content:center;background:linear-gradient(180deg,color-mix(in srgb,var(--acc) 28%,#0b0819),#0b0819);border:1px solid color-mix(in srgb,var(--acc) 30%,rgba(255,255,255,.07));border-bottom:0}',
      '.gc-tab svg{width:9px;height:9px;stroke:color-mix(in srgb,var(--acc) 78%,#fff);fill:none;stroke-width:1.7;opacity:.8}',
      '.gc-tab:after{content:"";position:absolute;inset-inline:1px;bottom:-1px;height:2px;background:color-mix(in srgb,var(--acc) 10%,#0b0819)}',
      '.gc-tx{grid-area:tx;min-width:0;display:flex;flex-direction:column;gap:2px}',
      '.gc-t{margin:0;font-size:16px;font-weight:800;line-height:1.3;letter-spacing:.1px;color:var(--text);text-shadow:0 2px 14px color-mix(in srgb,var(--acc) 42%,transparent);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.gc-meta{display:inline-flex;align-items:center;gap:4px;font-family:var(--font-mono);font-size:10px;color:var(--muted-2)}',
      '.gc-meta b{color:var(--acc);font-weight:700}',
      '.gc-note{margin:1px 0 0;font-size:10px;line-height:1.55;color:var(--muted-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.gc-gl{grid-area:gl;width:56px;height:56px;justify-self:center;align-self:center;display:grid;place-items:center}',
      '.gc-gl svg{width:56px;height:56px;display:block;overflow:visible}',
      '.gc-chips{grid-area:chips;display:flex;align-items:center;gap:6px;min-width:0;overflow:hidden}',
      '.grp-card.gc-open .gc-chips{flex-wrap:wrap;overflow:visible}',
      '.grp-card.gc-open .gc-more{order:-1}',
      '.gc-chip{display:inline-flex;align-items:center;gap:5px;height:23px;padding:0 8px;border-radius:8px;font-family:var(--font-mono);font-size:9.5px;color:#ded8f2;background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.10);white-space:nowrap;flex:0 0 auto}',
      '.gc-chip[hidden]{display:none!important}',
      '.gc-nm{max-width:108px;overflow:hidden;text-overflow:ellipsis}',
      '.gc-ic{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto}',
      '.gc-logo svg{width:12px;height:12px;display:block;fill:color-mix(in srgb,var(--lc,#fff) 72%,#fff)}',
      '.gc-mono{min-width:15px;height:15px;padding:0 3px;border-radius:4px;font-family:var(--font-mono);font-size:8px;font-weight:700;line-height:1;letter-spacing:.02em;color:color-mix(in srgb,var(--lc,#fff) 78%,#fff);background:color-mix(in srgb,var(--lc,#fff) 20%,transparent);border:1px solid color-mix(in srgb,var(--lc,#fff) 42%,transparent)}',
      '.gc-mono.sm{font-size:6.6px;letter-spacing:0}',
      '.gc-more{color:color-mix(in srgb,var(--acc) 82%,#fff);background:color-mix(in srgb,var(--acc) 13%,transparent);border-color:color-mix(in srgb,var(--acc) 38%,transparent);font-weight:700;cursor:pointer;font-family:var(--font-mono);font-size:10px;padding:0 9px;transition:background .18s,transform .12s,border-color .18s}',
      '.gc-more:hover{background:color-mix(in srgb,var(--acc) 26%,transparent);border-color:color-mix(in srgb,var(--acc) 62%,transparent)}',
      '.gc-more:active{transform:scale(.94)}',
      '.gc-more[aria-expanded="true"]{background:color-mix(in srgb,var(--acc) 32%,transparent)}',
      '.gc-bar{grid-area:bar;position:relative;height:15px;border-radius:99px;background:rgba(255,255,255,.075);border:1px solid rgba(255,255,255,.06);overflow:hidden}',
      '.gc-fill{position:absolute;top:50%;inset-inline-start:0;transform:translateY(-50%);height:4px;border-radius:99px;background:linear-gradient(270deg,color-mix(in srgb,var(--acc) 40%,transparent),var(--acc));box-shadow:0 0 10px -1px var(--acc);transition:width .45s cubic-bezier(.2,.8,.3,1)}',
      '.gc-pct{position:absolute;inset-inline-end:8px;top:50%;transform:translateY(-50%);font-family:var(--font-mono);font-size:9px;font-weight:700;line-height:1;color:var(--acc);letter-spacing:.02em}',
      '.gc-bar.hi .gc-pct{color:#0b0819}',
      /* ===== محطات الجروب اللي بتفتح جوه الكارت نفسه ===== */
      '.grp-card.gc-st-open{grid-template-areas:"tx gl" "chips gl" "bar bar" "panel panel"}',
      '.jn-spec.has-open{align-items:start}',
      '.grp-card.gc-st-open .gc-chips{overflow:visible;flex-wrap:wrap}',
      '.gc-panel{grid-area:panel;display:flex;flex-direction:column;gap:6px;margin-top:1px;padding-top:10px;border-top:1px dashed color-mix(in srgb,var(--acc) 26%,rgba(255,255,255,.09))}',
      '.gc-panel[hidden]{display:none!important}',
      '.gc-ph{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-bottom:2px}',
      '.gc-ph b{font-family:var(--font-mono);font-size:9.5px;font-weight:700;letter-spacing:.02em;color:color-mix(in srgb,var(--acc) 82%,#fff)}',
      '.gc-ph span{font-size:9.5px;color:var(--muted-2)}',
      '.gc-st{display:flex;align-items:center;gap:9px;width:100%;margin:0;padding:8px 10px;border-radius:12px;font:inherit;color:inherit;text-align:start;cursor:pointer;touch-action:manipulation;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.085);transition:background .18s,border-color .18s,transform .12s}',
      '.gc-st:hover,.gc-st:focus-visible{outline:none;background:color-mix(in srgb,var(--acc) 13%,rgba(255,255,255,.03));border-color:color-mix(in srgb,var(--acc) 45%,transparent)}',
      '.gc-st:active{transform:scale(.995)}',
      '.gc-st-ic{width:26px;height:26px;flex:0 0 auto;border-radius:9px;display:grid;place-items:center;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.10)}',
      '.gc-st-ic .gc-logo svg{width:15px;height:15px}',
      '.gc-st-ic .gc-mono{font-size:8.5px}',
      '.gc-st-t{flex:1;min-width:0;font-size:12.5px;font-weight:700;line-height:1.5;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.gc-st.done .gc-st-t{color:color-mix(in srgb,var(--acc) 55%,#fff)}',
      '.gc-st-tk{width:15px;height:15px;flex:0 0 auto;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--acc) 22%,transparent);border:1px solid color-mix(in srgb,var(--acc) 48%,transparent)}',
      '.gc-st-tk svg{width:9px;height:9px;fill:none;stroke:color-mix(in srgb,var(--acc) 88%,#fff);stroke-width:3;stroke-linecap:round;stroke-linejoin:round}',
      '.gc-st:not(.done) .gc-st-tk{display:none}',
      '.gc-st-go{display:inline-flex;align-items:center;gap:3px;font-size:10px;font-weight:800;color:color-mix(in srgb,var(--acc) 88%,#fff);opacity:.85;white-space:nowrap}',
      '.gc-st-go svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}',
      '.step.flash-stage{animation:stageFlash 1.1s ease}',
      '@media(max-width:400px){.grp-card{grid-template-columns:1fr 50px;column-gap:9px}.gc-gl,.gc-gl svg{width:50px;height:50px}.gc-t{font-size:14.5px}.gc-nm{max-width:92px}}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function subjectListHTML(f) {
    return `<div class="subject-grid">` + f.phases.map((ph, pi) => {
      const sp = subjectProgress(f, ph);
      return `
        <button class="subject-card" type="button" data-subject="${pi}">
          <h3>${esc(ph.title)}</h3>
          <span class="sc-meta"><span>${sp.total} خطوة</span><span dir="ltr">${sp.done}/${sp.total} · ${sp.pct}%</span></span>
          <span class="sc-bar"><i style="width:${sp.pct}%"></i></span>
          <span class="sc-open">افتح المادة <span aria-hidden="true">‹</span></span>
        </button>`;
    }).join('') + `</div>`;
  }

  function renderSubjectList(root, f, feat) {
    root.innerHTML = feat + `
      <p class="phase-note">${f.phases.length} مواد. اختار المادة اللي عايز تذاكرها، وهتفتح لوحدها بخطواتها — مش كل الدروس مرة واحدة.</p>
      ${subjectListHTML(f)}`;
    root.querySelectorAll('[data-subject]').forEach(btn => {
      btn.addEventListener('click', () => {
        openSubject[f.id] = +btn.dataset.subject;
        renderRoadmap(root, f);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  function renderSubjectOpen(root, f, idx) {
    const phase = f.phases[idx];
    const sp = subjectProgress(f, phase);
    root.innerHTML = `
      <div class="subject-open-head">
        <button class="subject-back" type="button" id="subjectBack">→ كل المواد</button>
        <span class="so-title">${esc(phase.title)}</span>
        <span class="sc-meta" dir="ltr">${sp.done}/${sp.total} · ${sp.pct}%</span>
      </div>
      <section class="phase" id="stage-${idx}">
        ${phase.note ? `<p class="phase-note">${esc(phase.note)}</p>` : ''}
        ${(window.VOLTHUB_PHYS && window.VOLTHUB_PHYS.slotHTML) ? window.VOLTHUB_PHYS.slotHTML(f, idx) : ''}
        <div class="ph-skill-line" data-phskills="${f.id}:${idx}" hidden></div>
        ${phase.project ? `<div class="week-proj"><span class="wp-label">مشروع الأسبوع</span><b>${esc(phase.project.t)}</b><span class="wp-desc">${esc(phase.project.d)}</span></div>` : ''}
        ${phase.steps.map((s, si) => stepHTML(f, s, si + 1)).join('')}
        ${examSlot(f.id, idx)}
      </section>`;
    const back = document.getElementById('subjectBack');
    if (back) back.addEventListener('click', () => {
      delete openSubject[f.id];
      renderRoadmap(root, f);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    wireSteps(root, f);
    mountPhaseSkills(root, f);
    const subjFieldSlot = examFieldSlot(f.id);
    if (subjFieldSlot) root.insertAdjacentHTML('beforeend', subjFieldSlot);
  }

  function wireSteps(root, f) {
    root.querySelectorAll('.chk input').forEach(input => {
      input.addEventListener('change', () => {
        const sid = input.dataset.step;
        const on = input.checked;
        markDone(f.id, sid, on);
        const row = input.closest('.step');
        row.classList.toggle('done', on);
        updateDock(f);
      });
    });

    root.querySelectorAll('.s-head').forEach(head => {
      head.addEventListener('click', () => {
        const st = head.closest('.step');
        toggleStep(st);
        if (st.classList.contains('open')) {
          const inp = st.querySelector('.chk input');
          if (inp && inp.dataset.step) recordOpen(f, inp.dataset.step);
        }
      });
    });

    root.querySelectorAll('[data-explain]').forEach(btn => {
      btn.addEventListener('click', () => openAI(f, btn.dataset.explain));
    });

    /* ١٦) وضع التركيز: زرار على كل خطوة */
    root.querySelectorAll('.step').forEach((st) => {
      const acts = st.querySelector('.s-actions');
      const inp = st.querySelector('.chk input');
      if (!acts || !inp || acts.querySelector('[data-focusbtn]')) return;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ai-btn sx-focus-btn';
      b.setAttribute('data-focusbtn', '1');
      b.title = 'وضع التركيز — الخطوة لوحدها';
      b.innerHTML = SX_FOCUS_ICO + '<span>تركيز</span>';
      b.addEventListener('click', () => {
        if (sxFocus && sxFocus.sid === inp.dataset.step) { sxFocusExit(); return; }
        sxFocusApply(f.id, inp.dataset.step);
      });
      acts.appendChild(b);
    });
  }

  /* ---------- Skill Tree: عرض تاني لنفس المسار (نفس الداتا ونفس التقدم) ---------- */
  const K_VIEW = 'vh.view.v1';
  const SK_LOCK = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M8 10V7a4 4 0 018 0v3" fill="none" stroke="currentColor" stroke-width="2"/><rect x="4.5" y="10" width="15" height="10.5" rx="2.2" fill="currentColor"/></svg>';
  let viewPref = {};
  try { viewPref = JSON.parse(localStorage.getItem(K_VIEW) || '{}') || {}; } catch (e) { viewPref = {}; }

  function skStats(f, pi) {
    const ph = f.phases[pi];
    const bag = progress[f.id] || {};
    let done = 0;
    (ph.steps || []).forEach(s => { if (bag[s.id]) done++; });
    return { done: done, total: (ph.steps || []).length };
  }

  function skUnlocked(f, pi) {
    if (pi <= 0) return true;
    const prev = skStats(f, pi - 1);
    return prev.total > 0 && prev.done === prev.total;
  }

  function skTreeHTML(f) {
    const bag = progress[f.id] || {};
    return f.phases.map((ph, pi) => {
      const st = skStats(f, pi);
      const done = st.total > 0 && st.done === st.total;
      const unlocked = skUnlocked(f, pi);
      const cls = 'sk-node' + (done ? ' is-done' : '') + (unlocked ? '' : ' is-locked');
      const steps = (ph.steps || []).map(s => `
        <label class="sk-step${bag[s.id] ? ' done' : ''}">
          <input type="checkbox" data-skstep="${esc(s.id)}"${bag[s.id] ? ' checked' : ''}>
          <span class="sk-box" aria-hidden="true"></span>
          <span class="sk-step-t">${esc(s.title)}</span>
        </label>`).join('');
      return `
      <div class="${cls}" data-pi="${pi}">
        <button class="sk-node-btn" type="button" aria-expanded="false">
          <span class="sk-badge">${done ? '✓' : (pi + 1)}</span>
          <span class="sk-txt"><b>${esc(ph.title)}</b><small>${st.done}/${st.total} خطوة${unlocked ? '' : ' · مقفولة'}</small></span>
          <span class="sk-lock" aria-hidden="true">${unlocked ? '' : SK_LOCK}</span>
          <span class="sk-chev" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
        </button>
        <div class="sk-steps" hidden>${steps}</div>
      </div>`;
    }).join('');
  }

  function mountSkillTree(root, f) {
    if (f.id === 'langs') return;
    if (!f.phases || !f.phases.length) return;

    const bar = document.createElement('div');
    bar.className = 'sk-bar';
    bar.innerHTML = `<span class="sk-lbl">طريقة العرض</span>
      <div class="sk-tabs" role="group" aria-label="طريقة عرض المسار">
        <button type="button" class="sk-tab" data-skview="list">القائمة</button>
        <button type="button" class="sk-tab" data-skview="tree">الشجرة</button>
      </div>
      <span class="sk-hint"></span>`;
    root.insertBefore(bar, root.firstChild);

    const tree = document.createElement('div');
    tree.className = 'sk-tree';
    tree.hidden = true;
    root.appendChild(tree);

    const tabs = bar.querySelectorAll('.sk-tab');
    const hint = bar.querySelector('.sk-hint');

    function countDone() {
      return f.phases.filter((p, i) => { const s = skStats(f, i); return s.total > 0 && s.done === s.total; }).length;
    }

    function refreshStates() {
      const bag = progress[f.id] || {};
      tree.querySelectorAll('.sk-node').forEach(node => {
        const pi = Number(node.dataset.pi);
        const st = skStats(f, pi);
        const done = st.total > 0 && st.done === st.total;
        const unlocked = skUnlocked(f, pi);
        node.classList.toggle('is-done', done);
        node.classList.toggle('is-locked', !unlocked);
        const badge = node.querySelector('.sk-badge');
        if (badge) badge.textContent = done ? '✓' : String(pi + 1);
        const small = node.querySelector('.sk-txt small');
        if (small) small.textContent = st.done + '/' + st.total + ' خطوة' + (unlocked ? '' : ' · مقفولة');
        const lock = node.querySelector('.sk-lock');
        if (lock) lock.innerHTML = unlocked ? '' : SK_LOCK;
        const rows = node.querySelectorAll('.sk-step');
        (f.phases[pi].steps || []).forEach((s, i) => {
          if (rows[i]) rows[i].classList.toggle('done', !!bag[s.id]);
        });
      });
      hint.textContent = countDone() + '/' + f.phases.length + ' مرحلة مكتملة';
    }

    function paint() {
      tree.innerHTML = skTreeHTML(f);
      hint.textContent = countDone() + '/' + f.phases.length + ' مرحلة مكتملة';
    }

    function setView(v) {
      const isTree = v === 'tree';
      root.querySelectorAll('.phase, .xh-slot, .featured').forEach(el => { el.style.display = isTree ? 'none' : ''; });
      tree.hidden = !isTree;
      tabs.forEach(t => {
        const on = t.dataset.skview === v;
        t.classList.toggle('on', on);
        t.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      viewPref[f.id] = v;
      try { localStorage.setItem(K_VIEW, JSON.stringify(viewPref)); } catch (e) {}
      if (isTree) paint();
    }

    tabs.forEach(t => t.addEventListener('click', () => setView(t.dataset.skview)));

    tree.addEventListener('click', (e) => {
      const btn = e.target.closest('.sk-node-btn');
      if (!btn) return;
      const node = btn.closest('.sk-node');
      const pi = Number(node.dataset.pi);
      if (node.classList.contains('is-locked')) {
        toast('المرحلة دي مقفولة — خلّص المرحلة اللي قبلها الأول');
        return;
      }
      const open = btn.getAttribute('aria-expanded') === 'true';
      tree.querySelectorAll('.sk-node-btn').forEach(b => b.setAttribute('aria-expanded', 'false'));
      tree.querySelectorAll('.sk-steps').forEach(s => { s.hidden = true; });
      tree.querySelectorAll('.sk-node').forEach(n => n.classList.remove('open'));
      if (!open) {
        btn.setAttribute('aria-expanded', 'true');
        node.classList.add('open');
        const box = node.querySelector('.sk-steps');
        if (box) box.hidden = false;
      }
    });

    tree.addEventListener('change', (e) => {
      const inp = e.target;
      if (!inp || !inp.dataset || !inp.dataset.skstep) return;
      const sid = inp.dataset.skstep;
      markDone(f.id, sid, inp.checked);
      const listBox = root.querySelector('.chk input[data-step="' + sid.replace(/"/g, '\\"') + '"]');
      if (listBox) {
        listBox.checked = inp.checked;
        const row = listBox.closest('.step');
        if (row) row.classList.toggle('done', inp.checked);
      }
      updateDock(f);
      refreshStates();
    });

    setView(viewPref[f.id] === 'tree' ? 'tree' : 'list');
  }


  /* ===== بانل المراحل والمسار (فكرة ٣) =====
     بيفتح فوق صفحة المسار نفسها، من غير أي تنقّل: الصفحة وراه بتفضل زي ما هي.
     ديسكتوب: بانل جانبي ٥٢٠. موبايل: شيت من تحت بارتفاع ٨٨٪. */
  var vpanEl = null, vpanScrim = null;
  function vpanCSS() {
    if (document.getElementById('vpanCSS')) return;
    var st = document.createElement('style');
    st.id = 'vpanCSS';
    st.textContent = [
      '.vpan-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:14px 0 4px;padding:10px 12px;border-radius:16px;background:linear-gradient(150deg,var(--vaccBg,rgba(0,212,232,.10)),rgba(255,255,255,.03));border:1px solid var(--vaccL,rgba(255,255,255,.14))}',
      '.vpan-open{display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 16px;border-radius:12px;border:1px solid transparent;cursor:pointer;font:inherit;font-size:13px;font-weight:800;color:#04121a;background:linear-gradient(150deg,var(--vacc,var(--accent)),#4f8cff);box-shadow:0 14px 30px -16px var(--vacc,var(--accent))}',
      '.vpan-open svg{width:16px;height:16px}',
      '.vpan-bhint{font-size:11.5px;color:var(--muted-2)}',
      '.vpan-scrim{position:fixed;inset:0;z-index:190;background:rgba(4,2,12,.52);-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px);opacity:0;transition:opacity .22s ease}',
      '.vpan-scrim.on{opacity:1}',
      '.vpan{position:fixed;top:0;bottom:0;inset-inline-end:0;width:520px;max-width:100%;z-index:191;display:flex;flex-direction:column;background:linear-gradient(180deg,rgba(24,16,54,.985),rgba(12,8,30,.99));border-inline-start:1px solid var(--vaccL,rgba(255,255,255,.14));box-shadow:-40px 0 90px -40px rgba(0,0,0,.98);transform:translateX(-100%);transition:transform .26s cubic-bezier(.3,.8,.3,1)}',
      'html[dir="ltr"] .vpan{transform:translateX(100%)}',
      '.vpan.on{transform:none}',
      '.vpan-head{padding:16px 20px 12px;border-bottom:1px solid rgba(255,255,255,.09);display:flex;align-items:flex-start;gap:12px}',
      '.vpan-eyebrow{font-family:var(--font-dis,inherit);font-size:10px;letter-spacing:.18em;color:var(--vacc,var(--accent));margin-bottom:6px}',
      '.vpan-head h2{margin:0;font-size:21px;font-weight:900;line-height:1.3;color:#fff}',
      '.vpan-sub{margin:6px 0 0;font-size:11.5px;color:var(--muted-2)}',
      '.vpan-x{margin-inline-start:auto;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;flex:0 0 auto;cursor:pointer;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16);color:#d9d3f5;font:inherit}',
      '.vpan-body{padding:14px 16px 18px;overflow:auto;flex:1 1 auto;-webkit-overflow-scrolling:touch}',
      '.vpan-prog{display:flex;align-items:center;gap:10px;margin-bottom:14px}',
      '.vpan-prog .bar{flex:1 1 auto;height:7px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden}',
      '.vpan-prog .bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--vacc,var(--accent)),#7c3aed)}',
      '.vpan-prog span{font-size:11px;font-weight:800;color:var(--vacc,var(--accent))}',
      '.vpan-ph{border:1px solid rgba(255,255,255,.09);border-radius:15px;margin-bottom:8px;background:rgba(255,255,255,.035);overflow:hidden}',
      '.vpan-phh{display:flex;align-items:center;gap:10px;width:100%;padding:11px 12px;background:none;border:0;cursor:pointer;font:inherit;text-align:start;color:#efeaff}',
      '.vpan-num{width:26px;height:26px;border-radius:9px;display:grid;place-items:center;flex:0 0 auto;font-size:11.5px;font-weight:900;color:#04121a;background:linear-gradient(150deg,var(--vacc,var(--accent)),#4f8cff)}',
      '.vpan-phh b{font-size:13.5px;font-weight:800;line-height:1.4}',
      '.vpan-m{margin-inline-start:auto;font-size:10.5px;color:var(--muted-2);flex:0 0 auto}',
      '.vpan-chev{flex:0 0 auto;font-size:11px;color:var(--muted-2);transition:transform .2s}',
      '.vpan-ph.open .vpan-chev{transform:rotate(180deg)}',
      '.vpan-steps{padding:0 8px 8px}',
      '.vpan-st{display:flex;align-items:center;gap:9px;width:100%;padding:8px 10px;margin-top:6px;border-radius:11px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);cursor:pointer;font:inherit;text-align:start;color:#e6e1ff}',
      '.vpan-st:hover{border-color:var(--vaccL,rgba(255,255,255,.2))}',
      '.vpan-st .tx{font-size:12.5px;font-weight:700;line-height:1.45}',
      '.vpan-st .ck{width:18px;height:18px;border-radius:6px;display:grid;place-items:center;flex:0 0 auto;border:1.5px solid rgba(255,255,255,.22);font-size:10px;color:transparent}',
      '.vpan-st.done .ck{background:linear-gradient(150deg,var(--vacc,var(--accent)),#4f8cff);border-color:transparent;color:#04121a}',
      '.vpan-st .dur{margin-inline-start:auto;font-size:10px;color:var(--muted-2);flex:0 0 auto}',
      '.vpan-foot{padding:12px 18px 16px;border-top:1px solid rgba(255,255,255,.09);display:flex;align-items:center;gap:9px}',
      '.vpan-hint{font-size:10.5px;color:var(--muted-2);margin-inline-start:auto;line-height:1.5;text-align:end;max-width:180px}',
      '.vpan-flash{box-shadow:0 0 0 2px var(--vacc,var(--accent)) !important;border-radius:14px}',
      '@media(max-width:860px){',
      '.vpan{top:auto;inset-inline:0;left:0;right:0;width:auto;height:88vh;border-radius:22px 22px 0 0;border-inline-start:0;border-top:1px solid rgba(255,255,255,.14);transform:translateY(100%);box-shadow:0 -30px 70px -30px rgba(0,0,0,.98)}',
      '.vpan.on{transform:none}',
      '.vpan-grip{display:block;width:44px;height:4px;border-radius:99px;background:rgba(255,255,255,.24);margin:8px auto 0}',
      '.vpan-head{padding:10px 16px 10px}',
      '.vpan-head h2{font-size:18px}',
      '.vpan-body{padding:10px 12px 16px}',
      '.vpan-bar{padding:9px 10px}',
      '.vpan-bhint{display:none}',
      '.vpan-open{width:100%;justify-content:center}',
      '}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }
  function vpanClose() {
    if (vpanScrim) vpanScrim.classList.remove('on');
    if (vpanEl) vpanEl.classList.remove('on');
    var el = vpanEl, sc = vpanScrim;
    vpanEl = null; vpanScrim = null;
    setTimeout(function () {
      if (el && el.parentNode) el.parentNode.removeChild(el);
      if (sc && sc.parentNode) sc.parentNode.removeChild(sc);
    }, 300);
  }
  function vpanGo(f, sid) {
    vpanClose();
    setTimeout(function () {
      var el = document.getElementById('step-' + cssId(sid));
      if (!el) return;
      try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {}
      el.classList.add('vpan-flash');
      setTimeout(function () { el.classList.remove('vpan-flash'); }, 1700);
    }, 140);
  }
  function vpanBuild(f) {
    var pr = fieldProgress(f);
    var out = [];
    out.push('<div class="vpan-scrim" id="vpanScrim"></div>');
    out.push('<aside class="vpan" id="vpanEl" role="dialog" aria-modal="true" aria-label="المسار والمراحل" style="' + vcarVars(vcarColorOf(f)) + fieldVars(f) + '">');
    out.push('<span class="vpan-grip" aria-hidden="true"></span>');
    out.push('<div class="vpan-head"><div><div class="vpan-eyebrow">المسار والمراحل</div>');
    out.push('<h2>' + esc(f.name) + '</h2>');
    out.push('<p class="vpan-sub">' + f.phases.length + ' مرحلة · ' + pr.total + ' خطوة · خلّصت ' + pr.done + '</p></div>');
    out.push('<button class="vpan-x" type="button" id="vpanX" aria-label="إغلاق">✕</button></div>');
    out.push('<div class="vpan-body">');
    out.push('<div class="vpan-prog"><div class="bar"><i style="width:' + pr.pct + '%"></i></div><span>' + pr.pct + '%</span></div>');
    f.phases.forEach(function (ph, pi) {
      var steps = ph.steps || [];
      var dn = steps.filter(function (x) { return progress[f.id] && progress[f.id][x.id]; }).length;
      out.push('<div class="vpan-ph' + (pi === 0 ? ' open' : '') + '" data-pi="' + pi + '">');
      out.push('<button class="vpan-phh" type="button"><span class="vpan-num">' + (pi + 1) + '</span><b>' + esc(ph.title) + '</b><span class="vpan-m">' + dn + ' / ' + steps.length + '</span><span class="vpan-chev">▾</span></button>');
      out.push('<div class="vpan-steps"' + (pi === 0 ? '' : ' hidden') + '>');
      steps.forEach(function (x) {
        var done = !!(progress[f.id] && progress[f.id][x.id]);
        out.push('<button class="vpan-st' + (done ? ' done' : '') + '" type="button" data-sid="' + esc(x.id) + '">');
        out.push('<span class="ck">✓</span><span class="tx">' + esc(x.title) + '</span>');
        out.push('<span class="dur">' + esc(x.dur || '') + '</span></button>');
      });
      out.push('</div></div>');
    });
    out.push('</div>');
    out.push('<div class="vpan-foot"><button class="vpan-open" type="button" id="vpanDone" style="height:34px">تمام، رجّعني</button><span class="vpan-hint">الصفحة ورا البانل زي ما هي، مفيش تنقّل</span></div>');
    out.push('</aside>');
    return out.join('');
  }
  function vpanOpen(f) {
    vpanCSS();
    if (vpanEl) { vpanClose(); return; }
    var tmp = document.createElement('div');
    tmp.innerHTML = vpanBuild(f);
    vpanScrim = tmp.querySelector('.vpan-scrim');
    vpanEl = tmp.querySelector('.vpan');
    document.body.appendChild(vpanScrim);
    document.body.appendChild(vpanEl);
    requestAnimationFrame(function () { vpanScrim.classList.add('on'); vpanEl.classList.add('on'); });
    vpanScrim.addEventListener('click', vpanClose);
    vpanEl.querySelector('#vpanX').addEventListener('click', vpanClose);
    vpanEl.querySelector('#vpanDone').addEventListener('click', vpanClose);
    vpanEl.querySelectorAll('.vpan-phh').forEach(function (h) {
      h.addEventListener('click', function () {
        var box = h.parentNode, body = box.querySelector('.vpan-steps');
        var on = box.classList.toggle('open');
        if (body) body.hidden = !on;
      });
    });
    vpanEl.querySelectorAll('.vpan-st').forEach(function (b) {
      b.addEventListener('click', function () { vpanGo(f, b.getAttribute('data-sid')); });
    });
    document.addEventListener('keydown', vpanEsc, true);
  }
  function vpanEsc(e) { if (e.key === 'Escape' || e.key === 'Esc') { vpanClose(); document.removeEventListener('keydown', vpanEsc, true); } }
  function mountStagePanel(root, f) {
    if (!root || !f || !f.phases || !f.phases.length) return;
    vpanCSS();
    var bar = document.createElement('div');
    bar.className = 'vpan-bar';
    bar.innerHTML = '<button class="vpan-open" type="button" id="vpanOpenBtn">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h10M4 12h10M4 18h7"/><circle cx="18" cy="6" r="2"/><circle cx="18" cy="12" r="2"/><circle cx="15" cy="18" r="2"/></svg>' +
      'كل المراحل والخطوات</button><span class="vpan-bhint">بتفتح في بانل من غير ما تسيب الصفحة</span>';
    root.insertBefore(bar, root.firstChild);
    var b = bar.querySelector('#vpanOpenBtn');
    if (b) b.addEventListener('click', function () { vpanOpen(f); });
  }

  function renderRoadmap(root, f, stepId) {
    if (!f.phases || !f.phases.length) {
      root.innerHTML = `
        <div class="soon-card">
          <h3>مسار ${esc(f.name)} بيتجهّز</h3>
          <p>الصفحة شغالة بالكامل: الأدوات والملفات والملاحظات. المسار نفسه هيتضاف
          خطوة خطوة بمصادر حقيقية، ومش هنحط خطوات من غير مصادر.</p>
          <div class="soon-list">${(f.outline || []).map(o => `<span>${esc(o)}</span>`).join('')}</div>
        </div>`;
      return;
    }

    const feat = f.featured ? `<div class="featured"><div class="feat-label">أحسن فيديو تبدأ بيه في المجال</div>${videoCard(f.featured)}</div>` : '';

    /* مجال فيه مواد كتير: بنعرض المواد كقايمة مضغوطة، والمادة بتفتح لوحدها */
    if (groupSubjects(f)) {
      ensureSubjectCSS();
      let idx = phaseIndexForStep(f, stepId);
      const mStage = /^stage-(\d+)$/.exec(stepId || '');
      if (mStage) idx = parseInt(mStage[1], 10);
      if (idx === -1 && typeof openSubject[f.id] === 'number') idx = openSubject[f.id];
      if (idx >= 0 && idx < f.phases.length) {
        openSubject[f.id] = idx;
        renderSubjectOpen(root, f, idx);
      } else {
        renderSubjectList(root, f, feat);
      }
      return;
    }

    root.innerHTML = feat + (f.id === 'langs'
      ? journeyHTML(f)
      : roadmapPhasesHTML(f));
    const fieldSlot = examFieldSlot(f.id);
    if (fieldSlot) root.insertAdjacentHTML('beforeend', fieldSlot);

    wireSteps(root, f);
    mountSkillTree(root, f);
    mountPhaseSkills(root, f);
    mountStagePanel(root, f);
    /* لينك جاي على مرحلة معيّنة (stage-N) — بننزل عليها بعد ما الصفحة ترسم،
       عشان الراوتر بيرجّع السكرول لفوق بعد الرسم على طول */
    const _mStage = /^stage-(\d+)$/.exec(stepId || '');
    if (_mStage) {
      setTimeout(function () {
        const el = document.getElementById('stage-' + _mStage[1]);
        if (!el) return;
        try { el.scrollIntoView({ block: 'start', behavior: 'auto' }); } catch (e) {}
        el.classList.add('flash-stage');
      }, 90);
    }
    if (f.id === 'langs') { wireLangFilter(root); wireJourney(root); }
  }

  /* ---------- إضافات المرحلة: فيديو + قنوات + أدوات المجال ---------- */
  function stageExtraHTML(x) {
    ensureExtraCSS();
    const v = x.v;
    const chs = (x.ch || []).map(c => `<a class="fx-chip${c.ar ? ' ar' : ''}" href="${esc(c.u)}" target="_blank" rel="noopener noreferrer">${esc(c.n)}</a>`).join('');
    const tks = (x.tk || []).map(t => `<a class="fx-chip" href="${esc(t.u)}" target="_blank" rel="noopener noreferrer">${esc(t.n)}</a>`).join('');
    const vid = v ? videoCard(v) : '';
    return `<div class="fx">
      ${vid}
      ${chs ? `<div class="fx-line"><span class="fx-k">قنوات</span>${chs}</div>` : ''}
      ${tks ? `<div class="fx-line"><span class="fx-k">أدوات المجال</span>${tks}</div>` : ''}
    </div>`;
  }

  function ensureExtraCSS() {
    if (document.getElementById('extraCSS')) return;
    const st = document.createElement('style');
    st.id = 'extraCSS';
    st.textContent = [
      '.fx{display:flex;flex-direction:column;gap:8px;margin:10px 2px 12px;padding:10px 11px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid var(--accL,rgba(255,255,255,.09));-webkit-backdrop-filter:blur(14px) saturate(135%);backdrop-filter:blur(14px) saturate(135%);box-shadow:inset 0 1px 0 rgba(255,255,255,.05)}',
      '.fx-vid{display:flex;align-items:center;gap:10px;text-decoration:none;color:inherit;padding:6px;border-radius:11px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.06);transition:border-color .2s,background .2s}',
      '.fx-vid:hover{border-color:var(--accL,rgba(255,255,255,.24));background:rgba(255,255,255,.06)}',
      '.fx-thumb{position:relative;width:112px;height:63px;border-radius:9px;overflow:hidden;flex-shrink:0;background:#0b1116}',
      '.fx-thumb img{width:100%;height:100%;object-fit:cover;display:block}',
      '.fx-play{position:absolute;inset:0;display:grid;place-items:center;font-size:15px;color:#fff;background:rgba(0,0,0,.22)}',
      '.fx-info{display:flex;flex-direction:column;gap:3px;min-width:0}',
      '.fx-info b{font-size:13px;line-height:1.45;color:#e9f1f8;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}',
      '.fx-info small{font-size:11px;color:#8b98a6}',
      '.fx-line{display:flex;align-items:center;gap:6px;flex-wrap:wrap}',
      '.fx-k{font-size:10.5px;color:#8b98a6;min-width:66px}',
      '.fx-chip{font-size:11.5px;padding:4px 9px;border-radius:9px;text-decoration:none;color:#dfe8f2;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);transition:border-color .2s,color .2s}',
      '.fx-chip:hover{border-color:var(--acc,#7dd3fc);color:#fff}',
      '.fx-chip.ar{background:var(--accBg,rgba(255,255,255,.08))}',
      '@media(max-width:520px){.fx-thumb{width:92px;height:52px}.fx-k{min-width:100%}}'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ---------- بوابة اختبار المرحلة/المجال (exams.js) ---------- */
  /* المجال المرجعي (f.ref، زي «اللهجات») مش مسار تعليمي — الكارت بيودّي على صفحة
     مرجعية، فمفيش «اختبار مجال» يتعرض له. باقي الحقول زي ما هي بالظبط. */
  const isRefField = (fid) => {
    const f = (D && D.fields) ? D.fields.find(x => x.id === fid) : null;
    return !!(f && f.ref);
  };
  const examSlot = (fid, pi) => (window.VOLTHUB_EXAMS && window.VOLTHUB_EXAMS.hasStage(fid, pi))
    ? `<div class="xh-slot" data-xslot="${fid}:${pi}">${window.VOLTHUB_EXAMS.stageHTML(fid, pi)}</div>` : '';
  const examFieldSlot = (fid) => (!isRefField(fid) && window.VOLTHUB_EXAMS && window.VOLTHUB_EXAMS.hasField(fid))
    ? `<div class="xh-slot" data-xslot="${fid}:f">${window.VOLTHUB_EXAMS.fieldHTML(fid)}</div>` : '';

  /* ---------- قسم مرحلة واحدة ---------- */
  function ensurePosterCSS() {
    if (document.getElementById('phPosterCSS')) return;
    const st = document.createElement('style');
    st.id = 'phPosterCSS';
    st.textContent = [
      '.ph-poster{margin:18px 0 10px;padding:12px;border-radius:18px;border:1px solid var(--line);background:linear-gradient(180deg,rgba(255,255,255,.055),rgba(255,255,255,.015))}',
      '.php-head{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin-bottom:10px}',
      '.php-cap{font-size:.82rem;line-height:1.7;color:var(--muted)}',
      '.php-frame{display:block;position:relative;border-radius:14px;overflow:hidden;border:1px solid var(--line);background:#070b0e;min-height:120px;box-shadow:0 10px 28px rgba(0,0,0,.38);transition:transform .18s ease,box-shadow .18s ease}',
      '.php-frame::before{content:"";position:absolute;inset:0;background:linear-gradient(100deg,rgba(255,255,255,.035) 30%,rgba(0,212,232,.10) 50%,rgba(255,255,255,.035) 70%);background-size:200% 100%;animation:phpShimmer 1.5s linear infinite}',
      '.php-frame.loaded::before,.php-frame.failed::before{display:none}',
      '.php-frame.failed{display:grid;place-items:center;min-height:180px}',
      '.php-frame.failed::after{content:"البوستر مش متاح دلوقتي";font-size:.82rem;color:var(--muted);padding:18px;text-align:center}',
      '.php-frame img{display:block;width:100%;height:auto;position:relative;z-index:1;opacity:0;transition:opacity .35s ease}',
      '.php-frame.loaded img{opacity:1}',
      '@keyframes phpShimmer{from{background-position:200% 0}to{background-position:-200% 0}}',
      '.php-frame:hover,.php-frame:focus-visible{transform:translateY(-2px);box-shadow:0 16px 40px rgba(0,0,0,.5);outline:none}',
      '.php-frame img{display:block;width:100%;height:auto}',
      '.php-foot{margin:9px 2px 0;font-size:.78rem;line-height:1.7;color:var(--muted);opacity:.85}',
      '@media(max-width:640px){.ph-poster{padding:9px;border-radius:15px;margin:14px 0 8px}}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function posterHTML(phase) {
    const p = phase && phase.poster;
    if (!p || !p.src) return '';
    ensurePosterCSS();
    const dim = (p.w && p.h) ? ` width="${p.w}" height="${p.h}"` : '';
    const ar = (p.w && p.h) ? ` style="aspect-ratio:${p.w}/${p.h}"` : '';
    return `
        <figure class="ph-poster">
          <div class="php-head"><span class="pill">البوستر الأصلي</span>${p.caption ? `<span class="php-cap">${esc(p.caption)}</span>` : ''}</div>
          <a class="php-frame" href="${esc(p.src)}" target="_blank" rel="noopener noreferrer" aria-label="افتح البوستر بحجمه الكامل"${ar}>
            <img src="${esc(p.src)}" alt="${esc(p.alt || '')}"${dim} loading="lazy" decoding="async"
                 onload="this.parentNode.classList.add('loaded')"
                 onerror="this.parentNode.classList.add('failed');this.remove()">
          </a>
          ${p.note ? `<figcaption class="php-foot">${esc(p.note)}</figcaption>` : ''}
        </figure>`;
  }

  /* المسارات: مجال واحد ممكن يكون فيه أكتر من مسار (زي «عالم الطبيعة»:
     حيوانات / نباتات / محيطات). أول مرحلة في مسار جديد بتفتح فاصل
     باسم المسار، والترقيم بيرجع لأول المسار. رقم المرحلة العام (pi)
     بيفضل زي ما هو لأن عليه ids المراحل (#stage-N) والاختبارات. */
  function roadmapPhasesHTML(f) {
    let out = '', lastTrack = null, local = 0;
    f.phases.forEach((phase, pi) => {
      if (phase.track && phase.track !== lastTrack) {
        lastTrack = phase.track;
        local = 0;
        const t = (f.tracks || []).filter(x => x && x.id === phase.track)[0];
        const label = t ? t.label : phase.track;
        const mine = f.phases.filter(x => x.track === phase.track);
        const nSteps = mine.reduce((n, x) => n + ((x.steps || []).length), 0);
        out += `<div class="trk-head" data-track="${esc(phase.track)}">
          <span class="trk-k">${esc(label)}</span>
          <span class="trk-m">${mine.length} مراحل · ${nSteps} خطوة</span>
          ${phase.trackIntro ? `<p class="trk-intro">${esc(phase.trackIntro)}</p>` : ''}
        </div>`;
      }
      local += 1;
      out += phaseHTML(f, phase, pi, phase.track ? local : null);
    });
    return out;
  }

  function phaseHTML(f, phase, pi, numLabel) {
    /* الفيديو والقنوات في عمود، والخطوات في عمود تاني جنبه — بدل ما نص
       الكارت يفضل فاضي على الديسكتوب (الـCSS في css/ui-fixes.css) */
    const phVid = phase.video ? `<div class="featured ph-video"><div class="feat-label">فيديو المرحلة</div>${videoCard(phase.video)}</div>` : '';
    const phExtra = (f.extras && f.extras[pi]) ? stageExtraHTML(f.extras[pi]) : '';
    const phSide = (phVid || phExtra) ? `<div class="phs-side">${phVid}${phExtra}</div>` : '';
    const phSteps = phase.steps.map((s, si) => stepHTML(f, s, si + 1)).join('');
    const phBody = phSide ? `<div class="phs-split">${phSide}<div class="phs-main">${phSteps}</div></div>` : phSteps;
    return `
      <section class="phase${phase.accent ? ' ph-accent' : ''}" id="stage-${pi}"${phase.accent ? ` style="--acc:${phase.accent};--accL:${phase.accent}55;--accBg:${phase.accent}1f"` : ''}${(phase.tags && phase.tags.length) ? ` data-ptags="${esc(phase.tags.join(' '))}"` : ''}>
        <div class="phase-head">
          <span class="phase-num">${numLabel != null ? numLabel : pi + 1}</span>
          <h3>${esc(phase.title)}${phase.badge ? ` <span class="ph-badge">${esc(phase.badge)}</span>` : ''}</h3>
          <span class="ph-meta">${phase.steps.length} خطوات</span>
        </div>
        ${phase.note ? `<p class="phase-note">${esc(phase.note)}</p>` : ''}
        <div class="ph-skill-line" data-phskills="${f.id}:${pi}" hidden></div>
        ${phase.project ? `<div class="week-proj"><span class="wp-label">مشروع الأسبوع</span><b>${esc(phase.project.t)}</b><span class="wp-desc">${esc(phase.project.d)}</span></div>` : ''}
        ${phBody}
        ${posterHTML(phase)}
        ${examSlot(f.id, pi)}
      </section>`;
  }

  /* ---------- الرحلة: ابدأ هنا ← اختار تخصصك ← اختار اللغة ---------- */

  /* كارت جروب لغات البرمجة: أيقونة زجاجية + الاسم والعدّاد والوصف + شرائح اللغات + شريط تقدم.
     مفيش أي تعديل في الداتا — كل حاجة بتتقرا من المرحلة نفسها (title/note/accent/steps). */

  /* أيقونة كل جروب بتتحدد من عنوانه (مش من ترتيبه) عشان لو اتزود جروب جديد ميتلخبطش.
     اللي مش لاقي مطابقة بياخد نجمة. */
  const GRP_ICON_RULES = [
    [/الشركات/, 'legacy'],
    [/الأنظمة/, 'systems'],
    [/البداية/, 'beginner'],
    [/الويب/, 'web'],
    [/الموبايل/, 'mobile'],
    [/البيانات/, 'dataai'],
    [/وظيفية/, 'logic'],
    [/السكربتات/, 'script'],
    [/الألعاب/, 'game'],
    [/البلوكشين/, 'chain'],
    [/جديدة/, 'spark'],
    [/تاريخية/, 'column'],
    [/غريبة/, 'flask'],
    [/JVM/, 'layers'],
    [/HDL/, 'chip'],
    [/الاستعلام/, 'query'],
    [/فاتت/, 'inbox'],
    [/القرار/, 'tree'],
    [/Rattle/, 'shield'],
    [/الترميز/, 'markup']
  ];
  function groupIconKey(ph) {
    const t = String(ph.title || '');
    for (let i = 0; i < GRP_ICON_RULES.length; i++) {
      if (GRP_ICON_RULES[i][0].test(t)) return GRP_ICON_RULES[i][1];
    }
    return 'spark';
  }
  function groupIconSVG(ph, size) {
    const k = groupIconKey(ph);
    if (window.VoltHubGroupIcons) return window.VoltHubGroupIcons.svg(k, size || 56, 'vhg-ico');
    return '';
  }
  /* تقدّم الجروب = الخطوات المعلّمة في المرحلة / كل خطواتها (نفس مفتاح التقدم المحفوظ) */
  function groupProgress(ph) {
    const bag = progress.langs || {};
    const steps = ph.steps || [];
    let done = 0;
    steps.forEach(s => { if (bag[s.id]) done++; });
    return { done: done, total: steps.length, pct: steps.length ? Math.round(done / steps.length * 100) : 0 };
  }
  /* لوجو من data/lang-logos.js (خريطة عنوان اللغة → SVG).
     بياخد الأولوية على mono. المفتاح عنوان الخطوة، وللاحتياط الـid.
     أي لغة مش في الماب بترجع '' وبالتالي تفضل على mono زي الأول. */
  function langLogoOf(st) {
    const M = window.VOLTHUB_LANG_LOGOS;
    if (!M || !st) return '';
    return M[st.title] || M[st.id] || '';
  }
  /* شريحة لغة: لوجو حقيقي لو موجود، وإلا الحرفين المختصرين، وإلا نص عادي */
  function langChipHTML(st) {
    const col = st.color ? ` style="--lc:${esc(st.color)}"` : '';
    const lg = st.logo || langLogoOf(st);
    let ic = '';
    if (lg) ic = `<span class="gc-ic gc-logo"${col}>${lg}</span>`;
    else if (st.mono) ic = `<span class="gc-ic gc-mono${String(st.mono).length > 3 ? ' sm' : ''}"${col}>${esc(st.mono)}</span>`;
    return `<span class="gc-chip" title="${esc(st.title)}">${ic}<span class="gc-nm" dir="auto">${esc(st.title)}</span></span>`;
  }
  function groupStationHTML(st) {
    const done = !!(progress.langs && progress.langs[st.id]);
    const col = st.color ? ` style="--lc:${esc(st.color)}"` : '';
    const lg = st.logo || langLogoOf(st);
    let ic = '';
    if (lg) ic = `<span class="gc-ic gc-logo"${col}>${lg}</span>`;
    else if (st.mono) ic = `<span class="gc-ic gc-mono${String(st.mono).length > 3 ? ' sm' : ''}"${col}>${esc(st.mono)}</span>`;
    else ic = `<span class="gc-ic gc-mono"${col}>•</span>`;
    return `<button class="gc-st${done ? ' done' : ''}" type="button" data-st="${esc(st.id)}">
        <span class="gc-st-ic"${col}>${ic}</span>
        <span class="gc-st-t">${esc(st.title)}</span>
        <span class="gc-st-tk" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 12.5 9.5 18 20 6.5"/></svg></span>
        <span class="gc-st-go">افتح<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6 8.5 12l6 6"/></svg></span>
      </button>`;
  }
  function groupCardHTML(ph, pi) {
    const tags = (ph.tags && ph.tags.length) ? ` data-ptags="${esc(ph.tags.join(' '))}"` : '';
    const st = ph.accent ? ` style="--acc:${ph.accent};--accL:${ph.accent}55;--accBg:${ph.accent}1f;--accGlow:${ph.accent}aa"` : '';
    const g = groupProgress(ph);
    const chips = (ph.steps || []).map(langChipHTML).join('');
    const hasMore = (ph.steps || []).length > 1;
    const stations = (ph.steps || []).map(groupStationHTML).join('');
    return `<article class="spec-card grp-card" role="button" tabindex="0" data-goto="${pi}" data-pi="${pi}"${tags}${st}
        aria-expanded="false" aria-controls="gc-panel-${pi}"
        aria-label="${esc(ph.title)} — ${ph.steps.length} ${stepsWord(ph.steps.length)}">
        <span class="gc-tab" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3.2 7.4a2 2 0 0 1 2-2h4l1.7 2.2h7.9a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5.2a2 2 0 0 1-2-2z"/></svg></span>
        <div class="gc-tx">
          <h3 class="gc-t">${esc(ph.title)}${ph.badge ? ` <span class="sc-badge">${esc(ph.badge)}</span>` : ''}</h3>
          <span class="gc-meta"><b>${ph.steps.length}</b> ${stepsWord(ph.steps.length)}</span>
          ${ph.note ? `<p class="gc-note">${esc(ph.note)}</p>` : ''}
        </div>
        <span class="gc-gl" aria-hidden="true">${groupIconSVG(ph, 56)}</span>
        <div class="gc-chips">
          ${chips}
          ${hasMore ? `<button class="gc-chip gc-more" type="button" aria-expanded="false" aria-label="اعرض باقي لغات ${esc(ph.title)}">+${Math.max(0, (ph.steps || []).length - 1)}</button>` : ''}
        </div>
        <div class="gc-bar${g.pct >= 88 ? ' hi' : ''}" role="img" aria-label="تقدمك في ${esc(ph.title)}: ${g.pct}%">
          <i class="gc-fill" style="width:${g.pct}%"></i>
          <span class="gc-pct">${g.pct}%</span>
        </div>
        <div class="gc-panel" id="gc-panel-${pi}" hidden>
          <div class="gc-ph"><b>محطات الجروب</b><span>دوس على أي محطة تفتحها</span></div>
          ${stations}
        </div>
      </article>`;
  }

  /* عدد الشرائح اللي بتظهر = اللي بيدخل فعلًا في عرض الكارت، والباقي في زرار +N */
  function fitGroupChips(card) {
    const row = card.querySelector('.gc-chips');
    if (!row) return;
    const more = row.querySelector('.gc-more');
    const chips = Array.prototype.slice.call(row.querySelectorAll('.gc-chip:not(.gc-more)'));
    if (!chips.length) { if (more) more.hidden = true; return; }
    chips.forEach(c => { c.hidden = false; });
    if (card.classList.contains('gc-open')) {
      if (more) {
        more.hidden = false;
        more.textContent = '−';
        more.setAttribute('aria-expanded', 'true');
        more.setAttribute('aria-label', 'اقفل باقي اللغات');
      }
      return;
    }
    if (!more) return;
    more.hidden = false;
    more.textContent = '+99';
    let visible = chips.length;
    const fits = () => row.scrollWidth <= row.clientWidth + 1;
    while (visible > 1 && !fits()) { visible--; chips[visible].hidden = true; }
    const rest = chips.length - visible;
    if (rest > 0) {
      more.hidden = false;
      more.textContent = '+' + rest;
      more.setAttribute('aria-expanded', 'false');
      more.setAttribute('aria-label', 'اعرض باقي ' + rest + ' لغات');
    } else {
      more.hidden = true;
    }
  }

  function refreshGroupBars(root) {
    const scope = root || document;
    scope.querySelectorAll('.grp-card').forEach(card => {
      const pi = parseInt(card.dataset.pi, 10);
      const f = fieldById('langs');
      const ph = f && f.phases[pi];
      if (!ph) return;
      const g = groupProgress(ph);
      const fill = card.querySelector('.gc-fill');
      const pct = card.querySelector('.gc-pct');
      const bar = card.querySelector('.gc-bar');
      if (fill) fill.style.width = g.pct + '%';
      if (pct) pct.textContent = g.pct + '%';
      if (bar) bar.classList.toggle('hi', g.pct >= 88);
      /* علامة الخطوة اللي خلصت جوه بانل محطات الجروب */
      card.querySelectorAll('.gc-st').forEach(row => {
        const bag = progress.langs || {};
        row.classList.toggle('done', !!bag[row.dataset.st]);
      });
    });
  }

  function journeyHTML(f) {
    const intro = f.phases.slice(0, 1);
    const stages = f.phases.slice(1);
    const spec = stages.map((ph, i) => groupCardHTML(ph, i + 1)).join('');

    return `
      <div class="jn-strip">
        <span class="jn-node on"><b>1</b> ابدأ هنا</span>
        <span class="jn-line" aria-hidden="true"></span>
        <span class="jn-node"><b>2</b> اختار تخصصك</span>
        <span class="jn-line" aria-hidden="true"></span>
        <span class="jn-node"><b>3</b> اختار اللغة</span>
      </div>

      <section class="jn-band">
        <div class="jn-head"><span class="jn-num">1</span><div>
          <h2>ابدأ هنا</h2>
          <p>قبل أي لغة: افهم إيه اللي بتختاره، وإزاي تتعلم أول لغة صح.</p>
        </div></div>
        ${intro.map((ph, i) => phaseHTML(f, ph, i)).join('')}
      </section>

      <section class="jn-band">
        <div class="jn-head"><span class="jn-num">2</span><div>
          <h2>اختار تخصصك</h2>
          <p>اختار المجال اللي يخصك الأول — كل مجال مرحلة بلغاته تحتها.</p>
        </div><span class="jn-count">${stages.length} مجموعة</span></div>
        <div class="jn-spec">${spec}</div>
      </section>

      <section class="jn-band">
        <div class="jn-head"><span class="jn-num">3</span><div>
          <h2>اختار اللغة</h2>
          <p>دلوقتي اختار لغتك من المرحلة اللي اخترتها — كل لغة بكورسها وشهادتها.</p>
        </div></div>
        ${langFilterHTML(f)}
        ${stages.map((ph, i) => phaseHTML(f, ph, i + 1)).join('')}
      </section>`;
  }

  function wireJourney(root) {
    const cards = Array.prototype.slice.call(root.querySelectorAll('.spec-card[data-goto]'));

    /* كارت الجروب بيفتح محطاته جواه في نفس المكان، ونفس الضغطة تقفله. */
    const closeOthers = (keep) => {
      root.querySelectorAll('.grp-card.gc-st-open').forEach(c => {
        if (c === keep) return;
        c.classList.remove('gc-st-open');
        c.setAttribute('aria-expanded', 'false');
        const p = c.querySelector('.gc-panel');
        if (p) p.hidden = true;
      });
    };
    const syncGrid = () => {
      const grid = root.querySelector('.jn-spec');
      if (grid) grid.classList.toggle('has-open', !!grid.querySelector('.grp-card.gc-st-open'));
    };
    const toggleCard = (card) => {
      const open = !card.classList.contains('gc-st-open');
      closeOthers(card);
      card.classList.toggle('gc-st-open', open);
      card.setAttribute('aria-expanded', open ? 'true' : 'false');
      const panel = card.querySelector('.gc-panel');
      if (panel) panel.hidden = !open;
      syncGrid();
      if (!open) return;
      /* لو البانل طلع تحت الشاشة، بنزحزح شوية عشان يبان من غير ما نلخبط مكانه */
      requestAnimationFrame(() => {
        const r = card.getBoundingClientRect();
        const over = r.bottom - (window.innerHeight - 96);
        if (over > 0) window.scrollBy({ top: Math.min(over, 320), behavior: 'smooth' });
      });
    };

    /* فتح محطة من جوه الكارت: نفس اللي بيحصل لما تدوس على الخطوة نفسها */
    const openStation = (sid) => {
      const el = document.getElementById('step-' + cssId(sid));
      if (!el) return;
      const ph = el.closest('.phase');
      if (ph && ph.classList.contains('lf-off')) {
        const all = root.querySelector('[data-lf="all"]');
        if (all) all.click();
      }
      toggleStep(el, true);
      /* بننزل عليها تحت الهيدر والشريط الملتصق، مش تحتهم */
      const nav = document.querySelector('.vhx-nav');
      const dock = document.querySelector('.dock');
      const off = (nav ? nav.offsetHeight : 0) + (dock ? dock.offsetHeight : 0) + 14;
      const top = el.getBoundingClientRect().top + window.scrollY - off;
      try { window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' }); } catch (e) { window.scrollTo(0, Math.max(0, top)); }
      el.classList.remove('flash-stage');
      void el.offsetWidth;
      el.classList.add('flash-stage');
      const inp = el.querySelector('.chk input');
      if (inp && inp.dataset.step) recordOpen(fieldById('langs'), inp.dataset.step);
    };

    cards.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const row = e.target.closest('.gc-st');
        if (row) { e.preventDefault(); e.stopPropagation(); openStation(row.dataset.st); return; }
        if (e.target.closest('.gc-more')) return;   /* زرار +N ليه معالجته لوحده */
        toggleCard(btn);
      });
      btn.addEventListener('keydown', (e) => {
        if (e.target.closest('.gc-more') || e.target.closest('.gc-st')) return;
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); toggleCard(btn); }
      });
    });

    /* +N زرار حقيقي: بيفتح باقي أسماء اللغات جوه الكارت ونفس الضغطة تقفلها،
       وstopPropagation عشان ما يفتحش المحطة. click بيشتغل باللمس على الموبايل. */
    root.querySelectorAll('.gc-more').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const card = btn.closest('.grp-card');
        if (!card) return;
        const open = !card.classList.contains('gc-open');
        card.classList.toggle('gc-open', open);
        fitGroupChips(card);
      });
    });

    const fitAll = () => root.querySelectorAll('.grp-card').forEach(card => fitGroupChips(card));
    fitAll();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
    setTimeout(fitAll, 400);

    /* شريط التقدم بيتحدّث لحظيًا لما حد يعلّم خطوة (نفس الحدث اللي كارت اللاعب بيسمعه) */
    if (!window.__vhGrpBars) {
      window.__vhGrpBars = 1;
      window.addEventListener('vh:progress', () => refreshGroupBars(document));
    }
  }

  /* ---------- فلتر اللغات: الكل / للمبتدئين / ويب / موبايل ---------- */
  function langFilterHTML(f) {
    const total = f.phases.reduce((n, ph) => n + ph.steps.length, 0);
    const opts = [['all', 'الكل'], ['beginner', 'للمبتدئين'], ['web', 'ويب'], ['mobile', 'موبايل']];
    return `<div class="lang-filter" role="group" aria-label="فلتر اللغات">` +
      opts.map((o, i) => `<button class="lf-chip${i === 0 ? ' on' : ''}" type="button" data-lf="${o[0]}" aria-pressed="${i === 0}">${o[1]}</button>`).join('') +
      `<span class="lf-count">${total} خطوة</span></div>`;
  }

  function wireLangFilter(root) {
    const bar = root.querySelector('.lang-filter');
    if (!bar) return;
    const countEl = bar.querySelector('.lf-count');
    const chips = Array.prototype.slice.call(bar.querySelectorAll('[data-lf]'));
    chips.forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.lf;
        chips.forEach(b => {
          const on = b === btn;
          b.classList.toggle('on', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        let shown = 0, phases = 0, i = 0;
        root.querySelectorAll('.spec-card').forEach(card => {
          const tags = (card.dataset.ptags || '').split(/\s+/).filter(Boolean);
          card.classList.toggle('lf-off', !(key === 'all' || tags.indexOf(key) !== -1));
        });
        root.querySelectorAll('.phase').forEach(ph => {
          const tags = (ph.dataset.ptags || '').split(/\s+/).filter(Boolean);
          const match = key === 'all' || tags.indexOf(key) !== -1;
          ph.classList.toggle('lf-off', !match);
          ph.classList.remove('lf-in');
          if (match) {
            phases++;
            shown += ph.querySelectorAll('.step').length;
            void ph.offsetWidth;
            ph.style.animationDelay = (i++ * 45) + 'ms';
            ph.classList.add('lf-in');
          }
        });
        const pw = (n) => n === 1 ? 'مرحلة واحدة' : n === 2 ? 'مرحلتين' : n <= 10 ? 'مراحل' : 'مرحلة';
        if (countEl) countEl.textContent = shown + ' ' + stepsWord(shown) + ' · ' + pw(phases);
      });
    });
  }

  const resCountWord = (n) => n === 1 ? 'مصدر' : n === 2 ? 'مصدرين' : n <= 10 ? 'مصادر' : 'مصدرًا';
  const stepsWord = (n) => n === 1 ? 'خطوة' : n === 2 ? 'خطوتين' : n <= 10 ? 'خطوات' : 'خطوة';

  function setStepOpen(step, open) {
    step.classList.toggle('open', open);
    const head = step.querySelector('.s-head');
    const more = step.querySelector('.s-more');
    if (head) head.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (more) more.hidden = !open;
  }

  function toggleStep(step, forceOpen) {
    const open = forceOpen === true ? true : !step.classList.contains('open');
    const body = document.getElementById('tabBody');
    if (body) body.querySelectorAll('.step.open').forEach(st => {
      if (st !== step) setStepOpen(st, false);
    });
    setStepOpen(step, open);
  }

  function explainHTML(ex) {
    if (!ex) return '';
    /* بعض الحزم بتبعت الشرح سطر واحد كنص مش مصفوفة — بنلَفّه بدل ما الرسم يقع */
    const lines = (Array.isArray(ex.lines) ? ex.lines : (ex.lines ? [ex.lines] : [])).filter(Boolean);
    const e = ex.ex || {};
    const body = e.code
      ? `<pre class="sx-code"><code>${esc(e.code)}</code></pre>`
      : (e.text ? `<p class="sx-scn">${esc(e.text)}</p>` : '');
    return `
            <section class="sx">
              <div class="sx-h"><span class="pill">شرح</span></div>
              ${lines.map(l => `<p>${esc(l)}</p>`).join('')}
              ${body ? `<div class="sx-ex"><span class="pill">${esc(e.label || 'مثال')}</span>${body}${e.note ? `<p class="sx-note">${esc(e.note)}</p>` : ''}</div>` : ''}
            </section>`;
  }

  /* __parts: أجزاء الكود كل جزء جنبه شرحه */
  function partsHTML(list) {
    if (!list || !list.length) return '';
    var items = list.map(function (pt, i) {
      var dir = pt.dir === 'rtl' ? 'rtl' : 'ltr';
      if (pt.kind === 'prompt') {
        var tags = (pt.tags || []).map(function (t) {
          return '<span class="pb-tag' + (dir === 'rtl' ? ' ar' : '') + '">' + esc(t) + '</span>';
        }).join('');
        return '<div class="pb">' +
          '<div class="pb-h">' +
            '<span class="pb-dots" aria-hidden="true"><i></i><i></i><i></i></span>' +
            '<span class="pb-name">' + esc(pt.file || 'prompt.txt') + '</span>' +
            '<span class="pb-meta">' + esc(pt.meta || 'PLAIN TEXT · UTF-8') + '</span>' +
          '</div>' +
          '<pre class="pb-body" dir="' + dir + '">' + esc(pt.code) + '<span class="pb-cursor" aria-hidden="true"></span></pre>' +
          '<div class="pb-foot" dir="' + dir + '"><div class="pb-tags">' + tags + '</div>' +
            '<button class="s-part-copy pb-copy" type="button">نسخ النص</button>' +
          '</div>' +
        '</div>';
      }
      var wrapCss = pt.wrap ? 'white-space:pre-wrap;overflow-wrap:anywhere;' : '';
      var alignCss = dir === 'rtl' ? 'text-align:right;' : '';
      return '<div class="s-part" style="margin:12px 0;padding:12px;border-radius:14px;border:1px solid var(--line);background:rgba(255,255,255,.035)">' +
        '<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">' +
          '<span style="font-family:ui-monospace,Menlo,monospace;font-size:11px;font-weight:700;color:#0a1020;background:#22d3ee;border-radius:7px;padding:2px 7px">' + (i + 1) + '</span>' +
          '<b style="font-size:14.5px">' + esc(pt.title) + '</b>' +
          '<button class="s-part-copy" type="button" style="margin-inline-start:auto;padding:3px 10px;border-radius:8px;border:1px solid var(--line);background:rgba(7,11,14,.9);color:var(--muted);font:inherit;font-size:11px;cursor:pointer;line-height:1.5">نسخ</button>' +
        '</div>' +
        '<pre dir="' + dir + '" style="margin:0 0 8px;padding:10px 12px;border-radius:10px;background:rgba(4,10,22,.75);border:1px solid rgba(255,255,255,.09);overflow:auto;' + wrapCss + alignCss + '"><code style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12.5px;line-height:1.7;color:#cfe6ff">' + esc(pt.code) + '</code></pre>' +
        (pt.note ? '<p style="margin:0;font-size:13px;line-height:1.8;opacity:.85">' + esc(pt.note) + '</p>' : '') +
      '</div>';
    }).join('');
    return '<div class="s-parts">' + items + '</div>';
  }

  /* __preview: فيديو معاينة محلي لمشروع */
  function previewHTML(p) {
    return `<div class="s-preview" style="margin:12px 0;padding:10px;border-radius:16px;border:1px solid var(--line);background:rgba(255,255,255,.04)">
      <video controls playsinline preload="metadata" ${p.poster ? `poster="${esc(p.poster)}"` : ''} ${p.w ? `width="${p.w}" height="${p.h}"` : ''} style="display:block;width:100%;max-width:${p.max || 360}px;margin:0 auto;border-radius:12px;background:#000">
        <source src="${esc(p.src)}" type="video/mp4">
        متصفحك مش بيدعم تشغيل الفيديو.
      </video>
      <p style="margin:8px 4px 2px;font-size:13px;opacity:.75;text-align:center">${esc(p.caption || 'معاينة تشغيل المشروع')}</p>
    </div>`;
  }

  function stepHTML(f, s, num) {
    ensureStepCSS();
    const done = !!(progress[f.id] && progress[f.id][s.id]);
    const links = s.links || [];
    const goLink = links.filter(l => l.url && l.url.charAt(0) === '#')[0] || null;
    const outLinks = links.filter(l => !(l.url && l.url.charAt(0) === '#'));
    const acc = s.color || '';
    const accStyle = acc ? ` style="--acc:${acc};--accL:${acc}55;--accBg:${acc}1f;--accBg2:${acc}3d;--accGlow:${acc}aa"` : '';
    const slogo = s.logo || langLogoOf(s);
    const hero = (slogo || s.mono) ? ' step-hero s-glass' : '';
    const tagAttr = (s.tags && s.tags.length) ? ` data-tags="${esc(s.tags.join(' '))}"` : '';
    const chip = slogo
      ? `<span class="s-logo">${slogo}</span>`
      : (s.mono ? `<span class="s-logo"><span class="mono">${esc(s.mono)}</span></span>` : '');
    return `
      <article class="step ${done ? 'done' : ''}${hero}" id="step-${cssId(s.id)}"${accStyle}${tagAttr}>
        ${(slogo || s.mono) ? `<span class="s-hero-mark${slogo ? '' : ' mono-mark'}" aria-hidden="true">${slogo || esc(s.mono)}</span>` : ''}
        <label class="chk">
          <input type="checkbox" data-step="${esc(s.id)}" ${done ? 'checked' : ''} aria-label="تم إنجاز: ${esc(s.title)}">
          <span class="box"></span>
        </label>
        <div class="s-body">
          <button class="s-head" type="button" aria-expanded="false">
            ${chip}
            <span class="s-num">${num}</span>
            <span class="s-title">${esc(s.title)}</span>
            ${outLinks.length ? `<span class="s-count">${outLinks.length} ${resCountWord(outLinks.length)}</span>` : ''}
            <span class="s-chev" aria-hidden="true">▾</span>
          </button>
          ${goLink ? `<a class="res s-go" href="${esc(goLink.url)}" style="display:inline-block;margin:8px 0 4px">${esc(goLink.name)}</a>` : ''}
          <div class="s-more" hidden>
            <p class="s-desc">${esc(s.desc)}</p>
            ${explainHTML(s.explain)}
            ${(s.course || s.cert) ? `<div class="s-lc">
              ${s.course ? `<div class="s-lc-row"><span class="pill">🎓 كورس</span><a class="res" href="${esc(s.course.url)}" target="_blank" rel="noopener noreferrer">${esc(s.course.name)}</a></div>` : ''}
              ${s.cert ? (s.cert.url
                ? `<div class="s-lc-row"><span class="pill">📜 شهادة</span><a class="res" href="${esc(s.cert.url)}" target="_blank" rel="noopener noreferrer">${esc(s.cert.name)}</a></div>`
                : `<div class="s-lc-row"><span class="pill">📜 شهادة</span><span class="s-lc-note">${esc(s.cert.note)}</span></div>`) : ''}
            </div>` : ''}
            ${s.parts && s.parts.length ? partsHTML(s.parts) : ''}
            ${(s.lab || s.labs) && window.VHStepLab ? window.VHStepLab.render(s.lab || s.labs) : ''}
            ${s.preview ? previewHTML(s.preview) : ''}
            ${stepImgHTML(s.img)}
            ${s.video ? videoCard(s.video) : ''}
            ${s.yt && s.yt.length ? chansHTML(s.yt) : ''}
            ${s.kit && s.kit.length ? kitHTML(s.kit) : ''}
            <div class="s-actions">
              <button class="ai-btn" type="button" data-explain="${esc(s.id)}">✨ اشرحلي</button>
            </div>
            <div class="s-meta">
              ${s.time ? `<span class="pill">⏱ ${esc(s.time)}</span>` : ''}
              ${(s.explain && outLinks.length) ? `<span class="s-meta-k">تتعمق من هنا</span>` : ''}
              ${outLinks.map(l => `<a class="res" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.name)}</a>`).join('')}
            </div>
          </div>
        </div>
      </article>`;
  }

  /* صورة جوه الخطوة: أبعاد معروفة (مفيش قفزة في التخطيط)، lazy، وبتفتح بالحجم الكامل */
  function stepImgHTML(img) {
    if (!img || !img.src) return '';
    const w = Number(img.w) || 0, h = Number(img.h) || 0;
    const portrait = w && h && h > w;
    const dims = (w && h) ? ` width="${w}" height="${h}"` : '';
    const fit = portrait ? ';max-width:min(100%,520px);margin-inline:auto' : '';
    return `<figure class="s-stepimg" style="margin:12px 0 0;border:1px solid rgba(128,128,128,.25);border-radius:12px;overflow:hidden;background:rgba(128,128,128,.05)">`
      + `<a href="${esc(img.src)}" target="_blank" rel="noopener noreferrer" style="display:block">`
      + `<img src="${esc(img.src)}" alt="${esc(img.alt || '')}"${dims} loading="lazy" decoding="async" style="display:block;width:100%;height:auto${fit}">`
      + `</a>`
      + (img.caption ? `<figcaption style="padding:8px 12px;font-size:.78rem;opacity:.72;line-height:1.6">${esc(img.caption)}</figcaption>` : '')
      + `</figure>`;
  }

  const KIT_LABEL = { ide: '🖥 محرر / IDE', rt: '⚙️ تشغيل / كومبايلر', pkg: '📦 مدير حزم', play: '🌐 تجربة في المتصفح' };
  function chansHTML(list) {
    const items = list.map(c => `<a class="s-ch${c.ar ? ' ar' : ''}" href="${esc(c.u)}" target="_blank" rel="noopener noreferrer"><span class="s-ch-f">${c.ar ? 'عربي' : 'EN'}</span>${esc(c.n)}</a>`).join('');
    return `<div class="s-row"><span class="s-row-t">قنوات تستاهل المتابعة</span><div class="s-chs">${items}</div></div>`;
  }
  function kitHTML(list) {
    const items = list.map(t => `<div class="s-kit-i"><span class="s-kit-k">${esc(KIT_LABEL[t.k] || t.k)}</span><a class="res" href="${esc(t.u)}" target="_blank" rel="noopener noreferrer">${esc(t.n)}</a></div>`).join('');
    return `<div class="s-row"><span class="s-row-t">أدوات اللغة</span><div class="s-kit">${items}</div></div>`;
  }

  function updateDock(f) {
    const p = fieldProgress(f);
    const num = document.getElementById('dockNum');
    const bar = document.getElementById('dockBar');
    const pctEl = document.getElementById('dockPct');
    if (num) num.innerHTML = '<span dir="ltr">' + p.done + '</span> من <span dir="ltr">' + p.total + '</span> خطوة';
    if (pctEl) pctEl.textContent = p.pct + '%';
    if (bar) bar.style.width = p.pct + '%';
    /* المحطات والزرار الرئيسي بيتحدّثوا مع كل علامة — من غير إعادة رسم الصفحة */
    const stEl = document.getElementById('vhcStations');
    if (stEl) stEl.innerHTML = vhcStationsHTML(f);
    const sb = document.getElementById('vhStart');
    if (sb) {
      const nx = vhcNext(f);
      const lbl = sb.querySelector('.vhc-cta-txt b');
      const sm = sb.querySelector('.vhc-cta-txt small');
      if (lbl) lbl.textContent = !nx ? 'خلصت المسار كله' : (p.done === 0 ? 'ابدأ الخطوة ' + nx.n : 'كمّل الخطوة ' + nx.n);
      if (sm) sm.textContent = nx ? (nx.step.title + ' · ' + nx.phase.title) : 'كل الخطوات مكتملة';
      sb.classList.toggle('is-done', !nx);
    }
    if (p.done === p.total && p.total > 0) toast('خلصت مسار ' + f.name + ' كله ⚡');
  }

  /* ---------- تاب الأدوات ---------- */
  /* تصنيفات الأدوات: كل أداة ليها تصنيف واحد. التابات بتظهر حسب اللي المجال فيه بس،
     وأي أداة مش متعرّفة هنا بتقع في «أدوات تانية» عشان متختفيش. */
  const TOOL_CATS = [
    { id: 'calc',    label: 'حاسبات',        icon: '🧮' },
    { id: 'convert', label: 'تحويل ووحدات',  icon: '⇄' },
    { id: 'code',    label: 'شفرات وبيانات', icon: '🔐' },
    { id: 'time',    label: 'وقت وتواريخ',   icon: '📅' },
    { id: 'refs',    label: 'مراجع',         icon: '📋' },
    { id: 'study',   label: 'تعليم ومراجعة', icon: '🗂️' },
    { id: 'other',   label: 'أدوات تانية',   icon: '🧰' }
  ];
  const TOOL_CAT = {
    calculator: 'calc', percentage: 'calc', bmi: 'calc', calories: 'calc', water: 'calc', clincalc: 'calc',
    converter: 'convert', labs: 'convert',
    cipher: 'code', json: 'code', subnet: 'code',
    flowchart: 'code', jsontree: 'code', erd: 'code', codeimg: 'other',
    wirecalc: 'calc',
    datetime: 'time',
    refranges: 'refs',
    flashcards: 'study', quiz: 'study', sites: 'study', anatomy: 'refs',
    dl: 'other'
  };
  const K_TOOLCAT = 'volthub.tools.cat.v1';
  let toolCat = load(K_TOOLCAT, {});

  function toolGroups(f) {
    const ids = (f.tools || []).filter(id => T.meta[id]);
    const order = {};
    TOOL_CATS.forEach((c, i) => { order[c.id] = i; });
    const map = {};
    ids.forEach(id => {
      const cid = TOOL_CAT[id] || 'other';
      (map[cid] = map[cid] || []).push(id);
    });
    return Object.keys(map)
      .sort((a, b) => (order[a] == null ? 98 : order[a]) - (order[b] == null ? 98 : order[b]))
      .map(cid => {
        const d = TOOL_CATS.find(c => c.id === cid) || { label: 'أدوات تانية', icon: '🧰' };
        return { id: cid, label: d.label, icon: d.icon, ids: map[cid] };
      });
  }

  /* أيقونة الأداة: أيقونة VoltHub المرسومة (icons.js) لو موجودة، وإلا الإيموجي القديم */
  function toolIco(id, fallback, size) {
    const I = window.VoltHubIcons;
    /* لو الأداة عندها أيقونة SVG مرسومة في tools.js، منلمسهاش */
    if (typeof fallback === 'string' && fallback.trim().charAt(0) === '<') return fallback;
    return (I && I.has && I.has(id)) ? I.svg(id, size || 46) : fallback;
  }

  function renderTools(root, f, openId) {
    const groups = toolGroups(f);
    const total = groups.reduce((n, g) => n + g.ids.length, 0);
    if (!total) { root.innerHTML = `<div class="empty">مفيش أدوات للمجال ده لسه.</div>`; return; }
    const withTabs = groups.length > 1;
    const direct = (openId && T.meta[openId] && groups.some(g => g.ids.indexOf(openId) !== -1)) ? openId : null;
    let cur = withTabs ? (toolCat[f.id] || 'all') : 'all';
    if (direct) cur = withTabs ? (TOOL_CAT[direct] || 'other') : 'all';
    if (cur !== 'all' && !groups.some(g => g.id === cur)) cur = 'all';

    const cardHTML = (id) => {
      const m = T.meta[id];
      return `<button type="button" class="tcard" data-open="${id}">
          <span class="tcard-ico" aria-hidden="true">${toolIco(id, m.icon)}</span>
          <span class="tcard-name">${esc(m.title)}</span>
          <span class="tcard-desc">${esc(m.desc)}</span>
        </button>`;
    };

    function showGrid() {
      const shown = cur === 'all' ? groups : groups.filter(g => g.id === cur);
      root.innerHTML = `
        ${withTabs ? `<div class="tcat-row" role="group" aria-label="تصنيفات الأدوات">
          <button type="button" class="tcat ${cur === 'all' ? 'on' : ''}" aria-pressed="${cur === 'all'}" data-cat="all">
            <span class="tcat-ico" aria-hidden="true">🧰</span><span>الكل</span><span class="tcat-n">${total}</span>
          </button>
          ${groups.map(g => `<button type="button" class="tcat ${cur === g.id ? 'on' : ''}" aria-pressed="${cur === g.id}" data-cat="${g.id}">
            <span class="tcat-ico" aria-hidden="true">${g.icon}</span><span>${esc(g.label)}</span><span class="tcat-n">${g.ids.length}</span>
          </button>`).join('')}
        </div>` : ''}
        <div class="tcards">${shown.map(g => g.ids.map(cardHTML).join('')).join('')}</div>`;

      root.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => {
        cur = b.getAttribute('data-cat');
        toolCat[f.id] = cur;
        save(K_TOOLCAT, toolCat);
        showGrid();
        const row = root.querySelector('.tcat-row');
        if (row) row.scrollIntoView({ block: 'nearest' });
      }));
      root.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => showTool(b.getAttribute('data-open'))));
    }

    function showTool(id) {
      const m = T.meta[id];
      const g = groups.find(x => x.ids.indexOf(id) !== -1);
      const backLabel = (withTabs && cur !== 'all' && g) ? g.label : 'كل الأدوات';
      root.innerHTML = `
        <div class="tool-open">
          <button type="button" class="tool-back" data-back>→ ${esc(backLabel)}</button>
          <section class="tool" data-tool="${id}">
            <div class="tool-head">
              <span class="t-ico">${m.icon}</span>
              <div><h3>${esc(m.title)}</h3><p>${esc(m.desc)}</p></div>
              ${favBtnHTML('tool:' + id)}
            </div>
            <div class="tool-body"></div>
          </section>
        </div>`;
      root.querySelector('[data-back]').addEventListener('click', () => {
        showGrid();
        const row = root.querySelector('.tcat-row');
        (row || root).scrollIntoView({ block: 'start' });
      });
      const favB = root.querySelector('[data-fav]');
      if (favB) favB.addEventListener('click', () => {
        const on = favToggle({ k: 'tool:' + id, t: m.title, s: 'أداة · ' + f.name, h: '#/f/' + f.id + '/tools/' + id });
        favB.classList.toggle('on', on);
        favB.textContent = on ? '★ في المفضلة' : '☆ احفظ';
      });
      T.mount(id, root.querySelector('.tool-body'));
      root.scrollIntoView({ block: 'start' });
    }
    showGrid();
    if (direct) showTool(direct);
  }

  /* ============================================================
     تابات اللغة (الدفعة الأولى: الإنجليزي)
     كل التابات بتقرا من D.langTabs[fieldId] — مفيش أي بيانات متكررة في الكود.
     الستايل هنا لوحده (vhl-*) عشان ميتعارضش مع أي تاب تاني.
     ============================================================ */
  function ensureLangCSS() {
    if (document.getElementById('langTabsCSS')) return;
    const st = document.createElement('style');
    st.id = 'langTabsCSS';
    st.textContent = [
      '.vhl-note{font-size:.88rem;line-height:1.95;color:var(--muted);margin:0 0 16px;max-width:860px;text-align:start}',
      '.vhl-note b{color:var(--text)}',
      '.vhl-sec{margin:26px 0 12px;display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
      '.vhl-sec h2{margin:0;font-size:1.02rem;font-weight:800;letter-spacing:-.01em}',
      '.vhl-sec .vhl-count{font:600 11px var(--font-mono);color:var(--muted-2)}',
      '.vhl-sec .rule{flex:1;height:1px;background:var(--line);min-width:30px}',
      '.vhl-lvl{display:inline-block;font:800 10.5px var(--font-mono);letter-spacing:.06em;padding:2px 7px;border-radius:6px;border:1px solid rgba(0,212,232,.34);color:#9fe9f4;background:rgba(0,212,232,.10);direction:ltr;white-space:nowrap}',
      '.vhl-lvl[data-lvl^="A"]{border-color:rgba(0,212,232,.34);color:#9fe9f4;background:rgba(0,212,232,.10)}',
      '.vhl-lvl[data-lvl^="B"]{border-color:rgba(167,139,250,.36);color:#d3c6ff;background:rgba(124,58,237,.16)}',
      '.vhl-lvl[data-lvl^="C"]{border-color:rgba(250,204,21,.34);color:#ffe79a;background:rgba(250,204,21,.10)}',
      '.vhl-jump{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 18px}',
      '.vhl-jump a{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:9px;border:1px solid var(--line);background:rgba(255,255,255,.04);color:var(--text);font:600 .78rem var(--font-sans,inherit);text-decoration:none}',
      '.vhl-jump a:hover{border-color:var(--accent);color:var(--accent)}',
      '.vhl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(360px,100%),1fr));gap:12px}',
      '.vhl-grid.two{grid-template-columns:repeat(auto-fill,minmax(min(420px,100%),1fr))}',
      '.vhl-card{border:1px solid var(--line);border-radius:16px;background:var(--panel);padding:14px 16px;min-width:0}',
      '.vhl-card>h3{margin:0;font-size:.98rem;font-weight:800;line-height:1.5;display:flex;gap:8px;align-items:center;flex-wrap:wrap}',
      '.vhl-sub{margin:6px 0 0;font-size:.82rem;line-height:1.8;color:var(--muted)}',
      '.vhl-meta{display:flex;gap:6px;flex-wrap:wrap;margin:9px 0 0}',
      '.vhl-chip{font:600 .7rem var(--font-mono);padding:2px 7px;border-radius:6px;border:1px solid var(--line);color:var(--muted);background:rgba(255,255,255,.03);direction:ltr}',
      '.vhl-chip.free{color:#8ff0c0;border-color:rgba(34,197,94,.35);background:rgba(34,197,94,.10)}',
      '.vhl-chip.paid{color:#ffd08a;border-color:rgba(245,158,11,.35);background:rgba(245,158,11,.10)}',
      '.vhl-link{display:inline-flex;align-items:center;gap:6px;margin-top:10px;font-size:.8rem;font-weight:700;color:var(--accent);text-decoration:none}',
      '.vhl-link:hover{text-decoration:underline}',
      '.vhl-words{list-style:none;margin:10px 0 0;padding:0}',
      '.vhl-wtop{display:flex;align-items:center;gap:8px;margin-bottom:4px}',
      '.vhl-wtype{display:inline-flex;align-items:center;gap:5px;font:700 .68rem var(--font-mono);letter-spacing:.02em;color:#9fe9f4;background:rgba(0,212,232,.08);border:1px solid rgba(0,212,232,.22);border-radius:6px;padding:2px 7px 2px 5px}',
      '.vhl-pico{display:inline-flex;width:12px;height:12px}',
      '.vhl-pico svg{width:12px;height:12px}',
      '.vhl-wlvl{font:700 .66rem var(--font-mono);color:var(--muted-2);border:1px solid var(--line);border-radius:6px;padding:2px 7px}',
      '.vhl-eq{color:var(--muted-2);font-weight:700;margin:0 2px}',
      '.vhl-pron{margin:2px 0 0;font-size:.78rem;color:#bff4ff;line-height:1.7}',
      '.vhl-word{padding:8px 0;border-top:1px dashed rgba(255,255,255,.08)}',
      '.vhl-word:first-child{border-top:0}',
      '.vhl-word-top{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}',
      '.vhl-en{direction:ltr;text-align:left;font-weight:700;font-size:.9rem;color:#fff}',
      '.vhl-ar{font-size:.85rem;color:var(--text)}',
      '.vhl-ex{margin:3px 0 0;direction:ltr;text-align:left;font-size:.78rem;color:var(--muted);line-height:1.6}',
      '.vhl-exar{margin:1px 0 0;font-size:.76rem;color:var(--muted-2);line-height:1.6}',
      '.vhl-list{list-style:none;margin:10px 0 0;padding:0;display:flex;flex-direction:column;gap:8px}',
      '.vhl-list li{display:flex;gap:9px;align-items:flex-start;font-size:.85rem;line-height:1.8}',
      '.vhl-list .vhl-num{flex:0 0 22px;width:22px;height:22px;border-radius:7px;display:grid;place-items:center;background:rgba(0,212,232,.12);border:1px solid rgba(0,212,232,.28);color:#9fe9f4;font:800 11px var(--font-mono)}',
      '.vhl-topic{border:1px solid var(--line);border-radius:16px;background:var(--panel);padding:14px 16px;margin:0 0 12px}',
      '.vhl-topic h3{margin:0;font-size:.98rem;font-weight:800;display:flex;gap:8px;align-items:center;flex-wrap:wrap}',
      '.vhl-topic h3 .vhl-en-t{font:600 .72rem var(--font-mono);color:var(--muted-2);direction:ltr}',
      '.vhl-topic p{margin:8px 0 0;font-size:.87rem;line-height:1.95;color:var(--text)}',
      '.vhl-exs{margin:10px 0 0;padding:10px 12px;border-radius:11px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.06)}',
      '.vhl-exs div{font-size:.82rem;line-height:1.8}',
      '.vhl-exs .e{direction:ltr;text-align:left;color:#eaf7ff}',
      '.vhl-exs .a{color:var(--muted-2);font-size:.78rem}',
      '.vhl-tip{margin:10px 0 0;font-size:.8rem;line-height:1.85;padding:9px 12px;border-radius:11px;border:1px solid rgba(245,158,11,.28);background:rgba(245,158,11,.08);color:#ffe0ad}',
      '.vhl-tip b{color:#ffd08a}',
      '.vhl-pre{margin:10px 0 0;padding:12px 14px;border-radius:12px;border:1px solid var(--line);background:rgba(0,0,0,.30);color:#dfe8ff;font:12.5px/1.75 var(--font-mono);direction:ltr;text-align:left;white-space:pre-wrap;overflow-wrap:anywhere;max-height:230px;overflow:auto}',
      '.vhl-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}',
      '.vhl-btn{padding:6px 12px;border-radius:9px;border:1px solid var(--line-strong,rgba(255,255,255,.18));background:rgba(0,212,232,.10);color:var(--accent);font:700 .78rem var(--font-sans,inherit);cursor:pointer}',
      '.vhl-btn.ghost{background:transparent;color:var(--muted)}',
      '.vhl-btn:hover{border-color:var(--accent)}',
      '.vhl-stage{font-size:.8rem;line-height:1.8;color:var(--muted-2);margin:0 0 14px;padding:9px 12px;border-radius:11px;border:1px dashed var(--line);background:rgba(255,255,255,.02)}',
      '.vhl-tools{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}',
      '.vhl-tool{display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:9px;border:1px solid var(--line);background:rgba(255,255,255,.03);color:var(--text);font-size:.79rem;text-decoration:none}',
      '.vhl-tool:hover{border-color:var(--accent);color:var(--accent)}',
      '.vhl-quiz{border:1px solid var(--line);border-radius:18px;background:var(--panel);padding:16px 18px;max-width:900px}',
      '.vhl-qbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px;font:700 .8rem var(--font-mono);color:var(--muted)}',
      '.vhl-qscore{margin-inline-start:auto;color:var(--accent);font-weight:800}',
      '.vhl-qsent{display:flex;flex-wrap:wrap;gap:8px;align-items:center;direction:ltr;justify-content:flex-start;margin:6px 0 4px}',
      '.vhl-qpart{font:600 .95rem/1.5 var(--font-sans,inherit);padding:8px 12px;border-radius:11px;border:1px solid var(--line-strong,rgba(255,255,255,.18));background:rgba(255,255,255,.04);color:var(--text);cursor:pointer;direction:ltr;text-align:left;transition:border-color .12s,background .12s}',
      '.vhl-qpart:hover{border-color:var(--accent)}',
      '.vhl-qpart.ok{border-color:rgba(34,197,94,.7);background:rgba(34,197,94,.18);color:#c8ffd9}',
      '.vhl-qpart.bad{border-color:rgba(239,68,68,.7);background:rgba(239,68,68,.16);color:#ffc9c9}',
      '.vhl-qpart[disabled]{cursor:default;opacity:.95}',
      '.vhl-qfb{margin:12px 0 0;padding:10px 12px;border-radius:11px;font-size:.85rem;line-height:1.9}',
      '.vhl-qfb.ok{background:rgba(34,197,94,.10);border:1px solid rgba(34,197,94,.35);color:#c8ffd9}',
      '.vhl-qfb.bad{background:rgba(239,68,68,.10);border:1px solid rgba(239,68,68,.35);color:#ffc9c9}',
      '.vhl-qfb .fx{direction:ltr;display:inline-block;font-weight:800;color:#fff}',
      '.vhl-qnext{margin-top:12px}',
      '.vhl-btn{padding:8px 16px;border-radius:10px;border:1px solid rgba(0,212,232,.45);background:rgba(0,212,232,.14);color:#bff4ff;font:800 .84rem var(--font-sans,inherit);cursor:pointer}',
      '.vhl-btn:hover{background:rgba(0,212,232,.24)}',
      '.vhl-qres{max-width:900px}',
      '.vhl-qres .big{font-size:2rem;font-weight:900;color:var(--accent);font-variant-numeric:tabular-nums}',
      '@media(max-width:560px){.vhl-quiz{padding:13px 13px;border-radius:15px}.vhl-qpart{font-size:.88rem;padding:7px 10px}.vhl-card,.vhl-topic{padding:12px 13px;border-radius:14px}.vhl-grid{gap:10px}.vhl-note{font-size:.84rem}.vhl-pre{font-size:11.5px;max-height:200px}}'
    ].join('');
    document.head.appendChild(st);
  }

  /* أيقونة صغيرة لنوع الكلمة (فعل · اسم · صفة · تعبير · حرف) */
  function vhlPosIcon(pos) {
    const p = String(pos || '');
    let d = '<path d="M4 12h13M12 6l6 6-6 6"/>';
    if (/اسم/.test(p)) d = '<rect x="4.6" y="5.4" width="14.8" height="13.2" rx="2.4"/><path d="M8.4 9.4h7.2M8.4 12.6h4.6"/>';
    else if (/صفة/.test(p)) d = '<path d="M12 4.2l1.9 5.4 5.4 1.9-5.4 1.9L12 18.8l-1.9-5.4-5.4-1.9 5.4-1.9z"/>';
    else if (/تعبير/.test(p)) d = '<path d="M20 11.2c0 3.2-3.6 5.8-8 5.8-.9 0-1.9-.1-2.7-.4L4.6 18.6l1.2-3.2c-.9-1-1.4-2.4-1.4-4.2 0-3.2 3.6-5.8 8-5.8s7.6 2.6 7.6 5.8z"/>';
    else if (/حرف/.test(p)) d = '<path d="M9.6 14.4l4.8-4.8"/><path d="M8.2 12.2l-1.8 1.8a3.4 3.4 0 0 0 4.8 4.8l1.8-1.8"/><path d="M15.8 11.8l1.8-1.8a3.4 3.4 0 0 0-4.8-4.8l-1.8 1.8"/>';
    return '<span class="vhl-pico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg></span>';
  }

  function lgLvl(l) {
    return l ? '<span class="vhl-lvl" data-lvl="' + esc(String(l)) + '">' + esc(String(l)) + '</span>' : '';
  }
  function lgPriceChip(p) {
    const t = String(p || '');
    if (!t) return '';
    const cls = /مدفوع/.test(t) && !/مجاني/.test(t) ? 'paid' : (/مجاني/.test(t) ? 'free' : '');
    return '<span class="vhl-chip ' + cls + '">' + esc(t) + '</span>';
  }
  function lgSection(title, count, sub) {
    return '<div class="vhl-sec"><h2>' + esc(title) + '</h2>' +
      (count ? '<span class="vhl-count">' + count + '</span>' : '') +
      (sub ? '<span class="vhl-count">' + esc(sub) + '</span>' : '') + '<i class="rule"></i></div>';
  }
  function lgJump(levels) {
    if (!levels || !levels.length) return '';
    return '<div class="vhl-jump">' + levels.map(function (l) {
      return '<a href="#vhl-' + esc(String(l).replace(/[^A-Za-z0-9]/g, '-')) + '">' + esc(l) + '</a>';
    }).join('') + '</div>';
  }
  function lgAnchor(level) {
    return 'vhl-' + String(level).replace(/[^A-Za-z0-9]/g, '-');
  }
  function lgCopyBtn(text, label) {
    return '<button class="vhl-btn" type="button" data-lgcopy="' + esc(text) + '">' + esc(label || 'نسخ') + '</button>';
  }
  function wireLangCopy(root) {
    root.querySelectorAll('[data-lgcopy]').forEach(function (b) {
      b.addEventListener('click', function () {
        const txt = b.getAttribute('data-lgcopy') || '';
        const done = function () { toast('اتنسخ ✓'); };
        const fb = function () {
          const ta = document.createElement('textarea');
          ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); done(); } catch (e) { toast('مش قادر ينسخ'); }
          ta.remove();
        };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done).catch(fb);
        else fb();
      });
    });
  }

  /* ---------- تاب كلمات وجمل ---------- */
  function renderLangVocab(root, f) {
    const L = langOf(f); if (!L || !L.vocab) { root.innerHTML = '<div class="empty">مفيش محتوى لسه.</div>'; return; }
    ensureLangCSS();
    const v = L.vocab;
    const lvls = [];
    v.sets.forEach(function (s) { if (lvls.indexOf(s.level) === -1) lvls.push(s.level); });
    const lvlWord = function (l) {
      const s = String(l || '');
      if (/^A/.test(s)) return 'مبتدئ';
      if (/^B/.test(s)) return 'متوسط';
      if (/^C/.test(s)) return 'متقدم';
      return s;
    };
    const setsHTML = v.sets.map(function (s) {
      return '<article class="vhl-card">' +
        '<h3>' + esc(s.title) + ' ' + lgLvl(s.level) + '</h3>' +
        (s.note ? '<p class="vhl-sub">' + esc(s.note) + '</p>' : '') +
        '<ul class="vhl-words">' + s.words.map(function (w) {
          const pos = w[4] || '';
          const pron = w[5] || '';
          return '<li class="vhl-word">' +
            '<div class="vhl-wtop">' + (pos ? '<span class="vhl-wtype">' + vhlPosIcon(pos) + esc(pos) + '</span>' : '') +
              '<span class="vhl-wlvl">' + esc(lvlWord(s.level)) + '</span></div>' +
            '<div class="vhl-word-top"><span class="vhl-en">' + esc(w[0]) + '</span>' +
              '<span class="vhl-eq">=</span><span class="vhl-ar">' + esc(w[1]) + '</span></div>' +
            (pron ? '<p class="vhl-pron">النطق: ' + esc(pron) + '</p>' : '') +
            (w[2] ? '<p class="vhl-ex">' + esc(w[2]) + '</p>' : '') +
            (w[3] ? '<p class="vhl-exar">' + esc(w[3]) + '</p>' : '') + '</li>';
        }).join('') + '</ul></article>';
    }).join('');
    const phrasesHTML = v.phrases.map(function (p) {
      return '<article class="vhl-card">' +
        '<h3>' + esc(p.title) + ' ' + lgLvl(p.level) + '</h3>' +
        '<ul class="vhl-words">' + p.items.map(function (it) {
          return '<li class="vhl-word"><div class="vhl-word-top"><span class="vhl-en">' + esc(it[0]) + '</span></div>' +
            '<p class="vhl-exar">' + esc(it[1]) + (it[2] ? ' · ' + esc(it[2]) : '') + '</p></li>';
        }).join('') + '</ul></article>';
    }).join('');
    root.innerHTML =
      '<p class="vhl-note">' + esc(v.note) + '</p>' +
      '<p class="vhl-stage">المرحلة المرتبطة في المسار: <b>«٢٠٠٠ كلمة الأكثر استخدامًا»</b> — التاب ده بيحوّلها لكلمات فعلية بمستويات ومعاني وأمثلة، مش تكرار ليها.</p>' +
      lgSection('كلمات بالمستوى', v.sets.length + ' مجموعة') +
      '<div class="vhl-grid">' + setsHTML + '</div>' +
      lgSection('جمل جاهزة للمواقف', v.phrases.length + ' حزمة') +
      '<div class="vhl-grid two">' + phrasesHTML + '</div>' +
      '<div class="vhl-tools">' +
        '<a class="vhl-tool" href="https://www.oxfordlearnersdictionaries.com/wordlists/oxford3000-5000" target="_blank" rel="noopener noreferrer">Oxford 3000/5000 — قائمة الكلمات الأساسية ←</a>' +
        '<a class="vhl-tool" href="https://dictionary.cambridge.org/" target="_blank" rel="noopener noreferrer">Cambridge Dictionary — مستوى كل كلمة ←</a>' +
        '<a class="vhl-tool" href="https://apps.ankiweb.net/" target="_blank" rel="noopener noreferrer">Anki — كروت المراجعة ←</a>' +
        '<a class="vhl-tool" href="https://youglish.com/" target="_blank" rel="noopener noreferrer">YouGlish — نطق الكلمة في جمل حقيقية ←</a>' +
      '</div>';
  }

  /* ---------- تاب جمل (جدول ٣ أعمدة بأقسام) ---------- */
  function ensureSentencesCSS() {
    if (document.getElementById('langSentencesCSS')) return;
    const st = document.createElement('style');
    st.id = 'langSentencesCSS';
    st.textContent = [
      '.vhs-note{font-size:.88rem;line-height:1.95;color:var(--muted);margin:0 0 14px;max-width:920px;text-align:start}',
      '.vhs-stage{font-size:.8rem;line-height:1.8;color:var(--muted-2);margin:0 0 16px;padding:9px 12px;border-radius:11px;border:1px dashed var(--line);background:rgba(255,255,255,.02)}',
      '.vhs-legend{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(240px,100%),1fr));gap:7px 14px;margin:0 0 18px;padding:12px 14px;border:1px solid var(--line);border-radius:14px;background:rgba(255,255,255,.025)}',
      '.vhs-lg{display:flex;align-items:center;gap:8px;font-size:.78rem;color:var(--muted);line-height:1.6}',
      '.vhs-lg b{flex:0 0 auto;min-width:38px;text-align:center;padding:2px 6px;border-radius:7px;background:rgba(0,212,232,.12);border:1px solid rgba(0,212,232,.28);color:#9fe9f4;font:800 .74rem var(--font-mono)}',
      '.vhs-bar{display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap;margin:0 0 16px}',
      '.vhs-jump{display:flex;gap:6px;flex-wrap:wrap;flex:1;min-width:0}',
      '.vhs-jump button{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:9px;border:1px solid var(--line);background:rgba(255,255,255,.04);color:var(--text);font:600 .78rem var(--font-sans,inherit);cursor:pointer;white-space:nowrap}',
      '.vhs-jump button:hover{border-color:var(--accent);color:var(--accent)}',
      '.vhs-jump .n{font:800 .66rem var(--font-mono);color:var(--muted-2)}',
      '.vhs-search{display:flex;align-items:center;gap:8px;border:1px solid var(--line);border-radius:11px;background:rgba(0,0,0,.25);padding:7px 11px;min-width:min(270px,100%)}',
      '.vhs-search input{flex:1;min-width:0;background:transparent;border:0;outline:0;color:var(--text);font:600 .84rem var(--font-sans,inherit)}',
      '.vhs-search input::placeholder{color:var(--muted-2);font-weight:600}',
      '.vhs-shown{font:700 .72rem var(--font-mono);color:var(--muted-2);white-space:nowrap}',
      '.vhs-sec{margin:0 0 26px;scroll-margin-top:96px}',
      '.vhs-head{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;background:linear-gradient(135deg,rgba(30,41,89,.95),rgba(76,29,149,.82));border:1px solid rgba(255,255,255,.10);margin:0 0 8px}',
      '.vhs-badge{flex:0 0 auto;width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:rgba(255,255,255,.15);color:#fff;font:900 .9rem var(--font-mono);direction:ltr}',
      '.vhs-htxt{flex:1;min-width:0}',
      '.vhs-htxt h2{margin:0;font-size:.98rem;font-weight:800;color:#fff;line-height:1.5}',
      '.vhs-de-t{display:block;margin-top:2px;font:600 .72rem var(--font-mono);color:#c7b8ff;direction:ltr;text-align:left}',
      '.vhs-count{flex:0 0 auto;font:700 .7rem var(--font-mono);color:#dfe3ff;background:rgba(255,255,255,.10);border:1px solid rgba(255,255,255,.14);border-radius:7px;padding:3px 8px;white-space:nowrap}',
      '.vhs-secnote{margin:0 0 8px;font-size:.79rem;line-height:1.85;color:var(--muted-2)}',
      '.vhs-tblwrap{border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--panel)}',
      '.vhs-table{width:100%;border-collapse:collapse;table-layout:fixed}',
      '.vhs-table thead th{font:800 .74rem var(--font-sans,inherit);color:#dfe3ff;background:rgba(255,255,255,.06);padding:9px 10px;text-align:start;border-bottom:1px solid var(--line);white-space:nowrap}',
      '.vhs-table thead th.vhs-de{color:#fff;direction:ltr;text-align:left}',
      '.vhs-table thead th.vhs-pr{color:#9fe9f4}',
      '.vhs-table thead th.vhs-ar{color:#ffd08a}',
      '.vhs-table th.vhs-n,.vhs-table td.vhs-n{width:46px;text-align:center}',
      '.vhs-table th.vhs-de,.vhs-table td.vhs-de{width:33%}',
      '.vhs-table th.vhs-pr,.vhs-table td.vhs-pr{width:25%}',
      '.vhs-table td{padding:9px 10px;border-bottom:1px solid rgba(255,255,255,.055);font-size:.84rem;line-height:1.75;vertical-align:middle;overflow-wrap:anywhere}',
      '.vhs-table tbody tr:last-child td{border-bottom:0}',
      '.vhs-table tbody tr:hover td{background:rgba(0,212,232,.055)}',
      '.vhs-table td.vhs-n{font:800 .74rem var(--font-mono);color:var(--muted-2);direction:ltr}',
      '.vhs-table td.vhs-de{direction:ltr;text-align:left;font-weight:700;color:#fff;font-size:.86rem}',
      '.vhs-table td.vhs-pr{color:#9fe9f4;font-size:.8rem}',
      '.vhs-table td.vhs-ar{color:var(--text);font-size:.82rem}',
      '.vhs-hide{display:none!important}',
      '.vhs-none{padding:14px 16px;border:1px dashed var(--line);border-radius:12px;color:var(--muted-2);font-size:.84rem}',
      '@media(max-width:640px){',
      '.vhs-tblwrap{border:0;background:transparent;overflow:visible}',
      '.vhs-table,.vhs-table tbody{display:block}',
      '.vhs-table thead{display:none}',
      '.vhs-table tr{display:grid;grid-template-columns:32px 1fr;gap:2px 10px;padding:9px 11px;margin:0 0 7px;border:1px solid var(--line);border-radius:12px;background:var(--panel)}',
      '.vhs-table td{border:0;padding:0;width:auto!important}',
      '.vhs-table td.vhs-n{grid-row:1/span 3;grid-column:1;align-self:start;width:34px;height:24px;border-radius:7px;background:rgba(0,212,232,.12);border:1px solid rgba(0,212,232,.28);color:#9fe9f4;display:grid;place-items:center}',
      '.vhs-table td{line-height:1.6}',
      '.vhs-table td.vhs-de{grid-column:2;grid-row:1}',
      '.vhs-table td.vhs-pr{grid-column:2;grid-row:2}',
      '.vhs-table td.vhs-ar{grid-column:2;grid-row:3}',
      '.vhs-table tbody tr:hover td{background:transparent}',
      '.vhs-head{padding:10px 12px;gap:9px}',
      '.vhs-htxt h2{font-size:.9rem}',
      '.vhs-legend{padding:10px 12px}',
      '.vhs-bar{flex-direction:column;align-items:stretch;gap:8px}',
      '.vhs-jump{width:100%}',
      '.vhs-search{min-width:0;width:100%}',
      '}'
    ].join('');
    document.head.appendChild(st);
  }

  /* تطبيع بسيط للبحث: نشيل التشكيل والتطويل ونوحّد الألف والياء والتاء المربوطة */
  function vhsNorm(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0626/g, '\u064A')
      .replace(/\u0624/g, '\u0648')
      .replace(/\u0629/g, '\u0647')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function renderLangSentences(root, f) {
    const L = langOf(f);
    if (!L || !L.sentences) { root.innerHTML = '<div class="empty">مفيش محتوى لسه.</div>'; return; }
    ensureSentencesCSS();
    const S = L.sentences;
    const secs = S.sections || [];
    let n = 0;
    const secHTML = secs.map(function (sec, si) {
      const rows = (sec.items || []).map(function (it) {
        n += 1;
        return '<tr class="vhs-row" data-q="' + esc(vhsNorm(it[0] + ' ' + it[1] + ' ' + it[2])) + '">' +
          '<td class="vhs-n">' + n + '</td>' +
          '<td class="vhs-de" dir="ltr" lang="de">' + esc(it[0]) + '</td>' +
          '<td class="vhs-pr">' + esc(it[1]) + '</td>' +
          '<td class="vhs-ar">' + esc(it[2]) + '</td>' +
        '</tr>';
      }).join('');
      return '<section class="vhs-sec" id="' + esc('vhs-sec-' + (sec.id || si)) + '" data-sec="' + si + '">' +
        '<div class="vhs-head">' +
          '<span class="vhs-badge">' + (si + 1) + '</span>' +
          '<div class="vhs-htxt"><h2>' + esc(sec.title) + '</h2>' +
            (sec.de ? '<span class="vhs-de-t">' + esc(sec.de) + '</span>' : '') +
          '</div>' +
          '<span class="vhs-count">' + (sec.items || []).length + ' جملة</span>' +
        '</div>' +
        (sec.note ? '<p class="vhs-secnote">' + esc(sec.note) + '</p>' : '') +
        '<div class="vhs-tblwrap"><table class="vhs-table"><thead><tr>' +
          '<th class="vhs-n">#</th><th class="vhs-de">الجملة الألمانية</th><th class="vhs-pr">النطق بالعربي</th><th class="vhs-ar">الترجمة</th>' +
        '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '</section>';
    }).join('');
    const total = n;
    const jump = secs.map(function (sec, si) {
      return '<button type="button" data-jump="' + si + '"><span class="n">' + (si + 1) + '</span>' + esc(sec.title) + '</button>';
    }).join('');
    const legend = (S.pron || []).map(function (p) {
      return '<span class="vhs-lg"><b>' + esc(p[0]) + '</b>' + esc(p[1]) + '</span>';
    }).join('');
    root.innerHTML =
      '<p class="vhs-note">' + esc(S.note || '') + '</p>' +
      (L.meta && L.meta.stageNote ? '<p class="vhs-stage">' + esc(L.meta.stageNote) + '</p>' : '') +
      (legend ? '<div class="vhs-legend">' + legend + '</div>' : '') +
      '<div class="vhs-bar">' +
        '<div class="vhs-jump">' + jump + '</div>' +
        '<label class="vhs-search"><input type="search" id="vhsSearch" placeholder="دوّر على جملة أو كلمة…" aria-label="بحث في الجمل" autocomplete="off"><span class="vhs-shown" id="vhsShown">' + total + ' جملة</span></label>' +
      '</div>' +
      '<div id="vhsBody">' + secHTML + '</div>' +
      '<p class="vhs-none vhs-hide" id="vhsNone">مفيش جملة فيها الكلمة دي. جرّب كلمة أقصر.</p>';

    /* البحث: بيفلتر الصفوف ويخفي القسم اللي فضل فاضي */
    const inp = root.querySelector('#vhsSearch');
    const shownEl = root.querySelector('#vhsShown');
    const noneEl = root.querySelector('#vhsNone');
    const rows = Array.prototype.slice.call(root.querySelectorAll('.vhs-row'));
    const sections = Array.prototype.slice.call(root.querySelectorAll('.vhs-sec'));
    function applyFilter() {
      const q = vhsNorm(inp.value);
      let shown = 0;
      rows.forEach(function (r) {
        const ok = !q || (r.getAttribute('data-q') || '').indexOf(q) !== -1;
        r.classList.toggle('vhs-hide', !ok);
        if (ok) shown += 1;
      });
      sections.forEach(function (s) {
        const any = s.querySelectorAll('.vhs-row:not(.vhs-hide)').length;
        s.classList.toggle('vhs-hide', !any);
      });
      shownEl.textContent = q ? (shown + ' من ' + total) : (total + ' جملة');
      noneEl.classList.toggle('vhs-hide', shown > 0);
    }
    if (inp) inp.addEventListener('input', applyFilter);

    /* الزراير اللي فوق بتعمل سكرول للقسم (مش لينكات # عشان مسار الموقع) */
    root.querySelectorAll('[data-jump]').forEach(function (b) {
      b.addEventListener('click', function () {
        const i = Number(b.getAttribute('data-jump'));
        const el = root.querySelector('.vhs-sec[data-sec="' + i + '"]');
        if (!el) return;
        if (inp && inp.value) { inp.value = ''; applyFilter(); }
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  /* ---------- تاب الجرامر ---------- */
  function renderLangGrammar(root, f) {
    const L = langOf(f); if (!L || !L.grammar) { root.innerHTML = '<div class="empty">مفيش محتوى لسه.</div>'; return; }
    ensureLangCSS();
    const g = L.grammar;
    const lvls = [];
    g.topics.forEach(function (t) { if (lvls.indexOf(t.level) === -1) lvls.push(t.level); });
    const body = lvls.map(function (lv) {
      const items = g.topics.filter(function (t) { return t.level === lv; });
      return '<section id="' + lgAnchor(lv) + '">' + lgSection('مستوى ' + lv, items.length + ' موضوع') +
        '<div class="vhl-grid two">' + items.map(function (t) {
          return '<article class="vhl-topic">' +
            '<h3>' + esc(t.title) + ' ' + lgLvl(t.level) + (t.en ? '<span class="vhl-en-t">' + esc(t.en) + '</span>' : '') + '</h3>' +
            '<p>' + esc(t.ar) + '</p>' +
            (t.ex && t.ex.length ? '<div class="vhl-exs">' + t.ex.map(function (e) {
              return '<div><div class="e">' + esc(e[0]) + '</div><div class="a">' + esc(e[1]) + '</div></div>';
            }).join('') + '</div>' : '') +
            (t.tip ? '<p class="vhl-tip"><b>غلطة شائعة:</b> ' + esc(t.tip) + '</p>' : '') +
            (t.url ? '<a class="vhl-link" href="' + esc(t.url) + '" target="_blank" rel="noopener noreferrer">' + esc(t.src || 'المصدر') + ' ←</a>' : '') +
          '</article>';
        }).join('') + '</div></section>';
    }).join('');
    root.innerHTML =
      '<p class="vhl-note">' + esc(g.note) + '</p>' +
      '<p class="vhl-stage">المرحلة المرتبطة في المسار: <b>«القواعد الأساسية»</b> — التاب ده فهرس قاعدة-قاعدة مرتب بالمستوى (A1→C2)، مش نسخة تانية من المرحلة.</p>' +
      lgJump(lvls) + body;
  }
  /* نسخ بالنص المفهرس (للنصوص الطويلة: سكريبتات الشادوينج والصيغ) */
  function lgCopyIdx(i, label) {
    return '<button class="vhl-btn" type="button" data-lgi="' + i + '">' + esc(label || 'نسخ') + '</button>';
  }
  function wireLangCopyIdx(root, bodies) {
    root.querySelectorAll('[data-lgi]').forEach(function (b) {
      b.addEventListener('click', function () {
        const txt = bodies[Number(b.getAttribute('data-lgi'))] || '';
        const done = function () { toast('اتنسخ ✓'); };
        const fb = function () {
          const ta = document.createElement('textarea');
          ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); done(); } catch (e) { toast('مش قادر ينسخ'); }
          ta.remove();
        };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done).catch(fb);
        else fb();
      });
    });
  }

  /* ---------- تاب الاستماع ---------- */
  function renderLangListening(root, f) {
    const L = langOf(f); if (!L || !L.listening) { root.innerHTML = '<div class="empty">مفيش محتوى لسه.</div>'; return; }
    ensureLangCSS();
    const li = L.listening;
    const total = li.levels.reduce(function (s, x) { return s + x.items.length; }, 0);
    const method = '<article class="vhl-card"><h3>طريقة الاستماع في ٤ خطوات</h3><ul class="vhl-list">' +
      li.method.map(function (m) {
        return '<li><span class="vhl-num">' + esc(m[0]) + '</span><div><b>' + esc(m[1]) + '</b><div class="vhl-sub" style="margin-top:2px">' + esc(m[2]) + '</div></div></li>';
      }).join('') + '</ul></article>';
    const levels = li.levels.map(function (lv) {
      return '<section id="' + lgAnchor(lv.level) + '">' + lgSection('مستوى ' + lv.level, lv.items.length + ' مصدر') +
        '<p class="vhl-sub" style="margin:-4px 0 12px">' + esc(lv.desc) + '</p>' +
        '<div class="vhl-grid">' + lv.items.map(function (it) {
          return '<article class="vhl-card">' +
            '<h3>' + esc(it.name) + ' ' + lgLvl(lv.level) + '</h3>' +
            '<p class="vhl-sub">' + esc(it.desc) + '</p>' +
            '<div class="vhl-meta"><span class="vhl-chip">' + esc(it.provider) + '</span><span class="vhl-chip">' + esc(it.len) + '</span><span class="vhl-chip">' + esc(it.accent) + '</span>' + lgPriceChip(it.price) + '</div>' +
            '<a class="vhl-link" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">افتح المصدر ←</a>' +
          '</article>';
        }).join('') + '</div></section>';
    }).join('');
    root.innerHTML =
      '<p class="vhl-note">' + esc(li.note) + '</p>' +
      '<p class="vhl-stage">المرحلة المرتبطة في المسار: <b>«استماع بمستواك»</b> و<b>«استماع حقيقي»</b> — التاب ده فهرس مصادر مرتب بالمستوى، مش محتوى جديد مكرر.</p>' +
      lgJump(li.levels.map(function (x) { return x.level; })) +
      lgSection('قبل ما تبدأ', li.method.length + ' خطوات') + '<div class="vhl-grid two">' + method + '</div>' +
      levels;
  }

  /* ---------- تاب الشادوينج ---------- */
  function renderLangShadowing(root, f) {
    const L = langOf(f); if (!L || !L.shadowing) { root.innerHTML = '<div class="empty">مفيش محتوى لسه.</div>'; return; }
    ensureLangCSS();
    const sh = L.shadowing;
    const bodies = sh.scripts.map(function (s) { return s.lines.map(function (l) { return l[0]; }).join('\n'); });
    const method = '<article class="vhl-card"><h3>الطريقة في ٦ خطوات</h3><ul class="vhl-list">' +
      sh.method.map(function (m) {
        return '<li><span class="vhl-num">' + esc(m[0]) + '</span><div><b>' + esc(m[1]) + '</b><div class="vhl-sub" style="margin-top:2px">' + esc(m[2]) + '</div></div></li>';
      }).join('') + '</ul></article>';
    const clips = sh.clips.map(function (c) {
      return '<article class="vhl-card">' +
        '<h3>' + esc(c.title) + ' ' + lgLvl(c.level) + '</h3>' +
        '<p class="vhl-sub">' + esc(c.why) + '</p>' +
        '<div class="vhl-meta"><span class="vhl-chip">' + esc(c.source) + '</span><span class="vhl-chip">تركيز: ' + esc(c.focus) + '</span></div>' +
        '<a class="vhl-link" href="' + esc(c.url) + '" target="_blank" rel="noopener noreferrer">افتح المقطع ←</a>' +
      '</article>';
    }).join('');
    const scripts = sh.scripts.map(function (s, i) {
      return '<article class="vhl-card">' +
        '<h3>' + esc(s.title) + ' ' + lgLvl(s.level) + '</h3>' +
        '<p class="vhl-sub">تركيز النطق: ' + esc(s.focus) + '</p>' +
        '<div class="vhl-exs">' + s.lines.map(function (l) {
          return '<div><div class="e">' + esc(l[0]) + '</div><div class="a">' + esc(l[1]) + '</div></div>';
        }).join('') + '</div>' +
        '<div class="vhl-acts">' + lgCopyIdx(i, 'انسخ السكريبت') + '</div>' +
      '</article>';
    }).join('');
    root.innerHTML =
      '<p class="vhl-note">' + esc(sh.note) + '</p>' +
      lgSection('الطريقة', '٦ خطوات') + '<div class="vhl-grid two">' + method + '</div>' +
      lgSection('مقاطع للتدريب', sh.clips.length + ' مقطع') + '<div class="vhl-grid">' + clips + '</div>' +
      lgSection('سكريبتات جاهزة (من كتابتي)', sh.scripts.length + ' سكريبت') + '<div class="vhl-grid two">' + scripts + '</div>';
    wireLangCopyIdx(root, bodies);
  }

  /* ---------- تاب البودكاست ---------- */
  function renderLangPodcasts(root, f) {
    const L = langOf(f); if (!L || !L.podcasts) { root.innerHTML = '<div class="empty">مفيش محتوى لسه.</div>'; return; }
    ensureLangCSS();
    const p = L.podcasts;
    root.innerHTML =
      '<p class="vhl-note">' + esc(p.note) + '</p>' +
      lgSection('بودكاست مرتب بالمستوى', p.items.length + ' بودكاست') +
      '<div class="vhl-grid">' + p.items.map(function (it) {
        return '<article class="vhl-card">' +
          '<h3>' + esc(it.name) + ' ' + lgLvl(it.level) + '</h3>' +
          '<p class="vhl-sub">' + esc(it.desc) + '</p>' +
          '<div class="vhl-meta"><span class="vhl-chip">' + esc(it.provider) + '</span><span class="vhl-chip">' + esc(it.cadence) + '</span>' + lgPriceChip(it.price) + '</div>' +
          '<a class="vhl-link" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">اسمع من المصدر ←</a>' +
        '</article>';
      }).join('') + '</div>';
  }
  /* ---------- تاب المحادثة ---------- */
  function renderLangSpeaking(root, f) {
    const L = langOf(f); if (!L || !L.speaking) { root.innerHTML = '<div class="empty">مفيش محتوى لسه.</div>'; return; }
    ensureLangCSS();
    const sp = L.speaking;
    const routine = '<article class="vhl-card"><h3>روتين الكلام اليومي</h3><ul class="vhl-list">' +
      sp.routine.map(function (m) {
        return '<li><span class="vhl-num">' + esc(m[0]) + '</span><div><b>' + esc(m[1]) + '</b><div class="vhl-sub" style="margin-top:2px">' + esc(m[2]) + '</div></div></li>';
      }).join('') + '</ul></article>';
    const prompts = sp.prompts.map(function (p) {
      return '<article class="vhl-card"><h3>أسئلة مستوى ' + esc(p.level) + ' ' + lgLvl(p.level) + '</h3><ul class="vhl-words">' +
        p.items.map(function (q) {
          return '<li class="vhl-word"><p class="vhl-ex" style="margin:0">' + esc(q) + '</p></li>';
        }).join('') + '</ul></article>';
    }).join('');
    const partners = sp.partners.map(function (p) {
      return '<article class="vhl-card"><h3>' + esc(p.name) + '</h3><p class="vhl-sub">' + esc(p.desc) + '</p>' +
        '<div class="vhl-meta">' + lgPriceChip(p.price) + '</div>' +
        '<a class="vhl-link" href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer">افتح ←</a></article>';
    }).join('');
    const ai = '<article class="vhl-card"><h3>التمرين مع الـAI (من غير فلوس)</h3><ul class="vhl-list">' +
      sp.ai.map(function (m, i) {
        return '<li><span class="vhl-num">' + (i + 1) + '</span><div><b>' + esc(m[0]) + '</b><div class="vhl-sub" style="margin-top:2px">' + esc(m[1]) + '</div></div></li>';
      }).join('') + '</ul>' +
      '<div class="vhl-tools"><a class="vhl-tool" href="https://gemini.google.com/" target="_blank" rel="noopener noreferrer">Gemini ←</a><a class="vhl-tool" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">ChatGPT ←</a></div></article>';
    const sits = sp.situations.map(function (s) {
      return '<article class="vhl-card"><h3>' + esc(s.name) + ' ' + lgLvl(s.level) + '</h3>' +
        '<p class="vhl-sub">' + esc(s.task) + '</p>' +
        '<div class="vhl-meta"><span class="vhl-chip">معيار النجاح: ' + esc(s.win) + '</span></div></article>';
    }).join('');
    const exam = '<article class="vhl-card"><h3>امتحانات الكلام</h3><ul class="vhl-list">' +
      sp.exam.map(function (m, i) {
        return '<li><span class="vhl-num">' + (i + 1) + '</span><div><b>' + esc(m[0]) + '</b><div class="vhl-sub" style="margin-top:2px">' + esc(m[1]) + '</div></div></li>';
      }).join('') + '</ul></article>';
    root.innerHTML =
      '<p class="vhl-note">' + esc(sp.note) + '</p>' +
      '<p class="vhl-stage">المرحلة المرتبطة في المسار: <b>«الكلام اليومي»</b> و<b>«النطق الواضح»</b> — التاب ده بيحوّل «سجّل دقيقة كل يوم» لأسئلة وشركاء ومواقف محددة.</p>' +
      lgSection('الروتين', '٥ خطوات') + '<div class="vhl-grid two">' + routine + ai + '</div>' +
      lgSection('أسئلة للكلام', sp.prompts.reduce(function (s, p) { return s + p.items.length; }, 0) + ' سؤال') +
      '<div class="vhl-grid">' + prompts + '</div>' +
      lgSection('شركاء محادثة', sp.partners.length + ' خيار') + '<div class="vhl-grid">' + partners + '</div>' +
      lgSection('مواقف للتمرين', sp.situations.length + ' موقف') + '<div class="vhl-grid">' + sits + '</div>' +
      lgSection('الامتحانات', '٥ ملاحظات') + '<div class="vhl-grid two">' + exam + '</div>';
  }

  /* ---------- تاب الكتابة ---------- */
  function renderLangWriting(root, f) {
    const L = langOf(f); if (!L || !L.writing) { root.innerHTML = '<div class="empty">مفيش محتوى لسه.</div>'; return; }
    ensureLangCSS();
    const w = L.writing;
    const types = w.types.map(function (t) {
      return '<article class="vhl-topic">' +
        '<h3>' + esc(t.name) + ' ' + lgLvl(t.level) + (t.en ? '<span class="vhl-en-t">' + esc(t.en) + '</span>' : '') + '</h3>' +
        '<ul class="vhl-list">' + t.structure.map(function (s, i) {
          return '<li><span class="vhl-num">' + (i + 1) + '</span><div>' + esc(s) + '</div></li>';
        }).join('') + '</ul>' +
        (t.phrases && t.phrases.length ? '<div class="vhl-exs">' + t.phrases.map(function (p) {
          return '<div><div class="e">' + esc(p[0]) + '</div><div class="a">' + esc(p[1]) + '</div></div>';
        }).join('') + '</div>' : '') +
        (t.tip ? '<p class="vhl-tip"><b>نصيحة:</b> ' + esc(t.tip) + '</p>' : '') +
        (t.url ? '<a class="vhl-link" href="' + esc(t.url) + '" target="_blank" rel="noopener noreferrer">' + esc(t.src || 'المصدر') + ' ←</a>' : '') +
      '</article>';
    }).join('');
    const tools = w.tools.map(function (t) {
      return '<article class="vhl-card"><h3>' + esc(t.name) + '</h3><p class="vhl-sub">' + esc(t.desc) + '</p>' +
        '<div class="vhl-meta">' + lgPriceChip(t.price) + '</div>' +
        '<a class="vhl-link" href="' + esc(t.url) + '" target="_blank" rel="noopener noreferrer">افتح ←</a></article>';
    }).join('');
    root.innerHTML =
      '<p class="vhl-note">' + esc(w.note) + '</p>' +
      '<p class="vhl-stage">المرحلة المرتبطة في المسار: <b>«الكتابة»</b> و<b>«كتابة أكاديمية ومهنية»</b> — التاب ده بيشرح هيكل كل نوع كتابة، والمرحلة بتقول تكتب إيه وكل قد إيه.</p>' +
      lgSection('أنواع الكتابة', w.types.length + ' نوع') + '<div class="vhl-grid two">' + types + '</div>' +
      lgSection('أدوات تصحيح', w.tools.length + ' أداة') + '<div class="vhl-grid">' + tools + '</div>' +
      lgSection('قايمة المراجعة قبل التسليم', w.checklist.length + ' نقطة') +
      '<article class="vhl-card"><ul class="vhl-list">' + w.checklist.map(function (c, i) {
        return '<li><span class="vhl-num">' + (i + 1) + '</span><div>' + esc(c) + '</div></li>';
      }).join('') + '</ul></article>';
  }

  /* ---------- تاب الصيغ ---------- */
  function renderLangFormats(root, f) {
    const L = langOf(f); if (!L || !L.formats) { root.innerHTML = '<div class="empty">مفيش محتوى لسه.</div>'; return; }
    ensureLangCSS();
    const fm = L.formats;
    const bodies = fm.items.map(function (it) { return it.body; });
    root.innerHTML =
      '<p class="vhl-note">' + esc(fm.note) + '</p>' +
      lgSection('صيغ جاهزة للنسخ', fm.items.length + ' صيغة') +
      '<div class="vhl-grid two">' + fm.items.map(function (it, i) {
        return '<article class="vhl-card">' +
          '<h3>' + esc(it.title) + '</h3>' +
          '<p class="vhl-sub">' + esc(it.desc) + '</p>' +
          '<pre class="vhl-pre">' + esc(it.body) + '</pre>' +
          '<div class="vhl-acts">' + lgCopyIdx(i, 'انسخ') +
            '<button class="vhl-btn ghost" type="button" data-lgdl="' + i + '">تحميل .txt</button>' +
          '</div></article>';
      }).join('') + '</div>';
    wireLangCopyIdx(root, bodies);
    root.querySelectorAll('[data-lgdl]').forEach(function (b) {
      b.addEventListener('click', function () {
        const it = fm.items[Number(b.getAttribute('data-lgdl'))];
        download(it.filename || 'format.txt', it.body);
      });
    });
  }

  /* ---------- تاب «اختار الغلط» ---------- */
  /* كل سؤال: جملة متقسمة 3 أجزاء، جزء واحد غلط. الضغط على الجزء الغلط = صح (أخضر)،
     والضغط على جزء سليم = أحمر وتقدر تجرب تاني. النتيجة على أول محاولة. */
  function renderLangQuiz(root, f) {
    const L = langOf(f); if (!L || !L.quiz) { root.innerHTML = '<div class="empty">مفيش محتوى لسه.</div>'; return; }
    ensureLangCSS();
    const items = L.quiz.items.slice();
    const st = { i: 0, score: 0, tries: 0, solved: false, done: false, lv: {} };

    function shell(inner) {
      root.innerHTML = '<p class="vhl-note">' + esc(L.quiz.note) + '</p>' +
        '<p class="vhl-stage">تاب تدريب على نفس محتوى «جرامر» و«كلمات وجمل» — كل سؤال جملة تلات أجزاء، واحد بس فيهم غلط.</p>' + inner;
    }

    function draw() {
      if (st.done) return drawResult();
      const it = items[st.i];
      const parts = it[2].map(function (p, k) {
        return '<button class="vhl-qpart" type="button" data-k="' + k + '">' + esc(p) + '</button>';
      }).join('');
      shell('<div class="vhl-quiz">' +
        '<div class="vhl-qbar"><span>السؤال ' + (st.i + 1) + ' من ' + items.length + '</span>' +
          '<span class="vhl-chip">' + esc(it[0]) + '</span><span class="vhl-chip">' + esc(it[1]) + '</span>' +
          '<span class="vhl-qscore">النتيجة ' + st.score + '</span></div>' +
        '<div class="vhl-qsent" id="qsent">' + parts + '</div>' +
        '<div id="qfb"></div><div id="qnext"></div></div>');
      wire();
    }

    function wire() {
      const sent = document.getElementById('qsent');
      if (!sent) return;
      sent.querySelectorAll('.vhl-qpart').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (st.solved) return;
          const it = items[st.i];
          const k = Number(btn.getAttribute('data-k'));
          const fb = document.getElementById('qfb');
          if (k === it[3]) {
            st.solved = true;
            btn.classList.add('ok');
            sent.querySelectorAll('.vhl-qpart').forEach(function (b) { b.disabled = true; });
            if (st.tries === 0) { st.score++; st.lv[it[0]] = st.lv[it[0]] || [0, 0]; st.lv[it[0]][0]++; }
            st.lv[it[0]] = st.lv[it[0]] || [0, 0]; st.lv[it[0]][1]++;
            fb.className = 'vhl-qfb ok';
            fb.innerHTML = 'صح — الغلط في الجزء ده. الصح: <span class="fx">' + esc(it[4]) + '</span><br>' + esc(it[5]);
            document.getElementById('qnext').innerHTML = '<button class="vhl-btn vhl-qnext" type="button" id="qgo">' +
              (st.i + 1 >= items.length ? 'شوف النتيجة' : 'السؤال اللي بعده') + '</button>';
            document.getElementById('qgo').addEventListener('click', function () {
              st.i++; st.tries = 0; st.solved = false;
              if (st.i >= items.length) st.done = true;
              draw();
            });
          } else {
            st.tries++;
            btn.classList.add('bad');
            btn.disabled = true;
            fb.className = 'vhl-qfb bad';
            fb.textContent = 'لأ، الجزء ده سليم. دوّر على جزء تاني.';
          }
        });
      });
    }

    function drawResult() {
      const total = items.length;
      const pct = Math.round((st.score / total) * 100);
      const lvRows = ['A1', 'A2', 'B1'].filter(function (l) { return st.lv[l]; }).map(function (l) {
        const a = st.lv[l];
        return '<span class="vhl-chip">' + l + ': ' + a[0] + '/' + a[1] + '</span>';
      }).join('');
      let hint;
      if (pct >= 85) hint = 'مستوى A1–B1 قاعد كويس. الخطوة الجاية: ابدأ في تاب «جرامر» من مستوى B2، وجرّب نفس الاختبار تاني بعد أسبوع.';
      else if (pct >= 65) hint = 'أساس كويس وفيه فجوات. راجع المواضيع اللي غلطت فيها من تاب «جرامر» (المستوى مكتوب على كل موضوع)، وبعدها أعد الاختبار.';
      else hint = 'البداية محتاجة ترتيب: ارجع لتاب «جرامر» من A1، وركّز على صناديق «غلطة شائعة»، وبعدها أعد الاختبار. متقلقش — الأخطاء هنا هي الخريطة.';
      shell('<div class="vhl-quiz vhl-qres">' +
        '<div class="vhl-qbar"><span>النتيجة النهائية</span><span class="vhl-qscore">' + st.score + ' / ' + total + '</span></div>' +
        '<div class="big">' + pct + '%</div>' +
        '<div class="vhl-meta" style="margin:10px 0 0">' + lvRows + '</div>' +
        '<p class="vhl-qfb ok" style="margin-top:14px">' + esc(hint) + '</p>' +
        '<div class="vhl-acts"><button class="vhl-btn" type="button" id="qagain">أعد الاختبار</button></div></div>');
      const again = document.getElementById('qagain');
      if (again) again.addEventListener('click', function () {
        st.i = 0; st.score = 0; st.tries = 0; st.solved = false; st.done = false; st.lv = {};
        draw();
      });
    }

    draw();
  }

  /* ---------- تاب الفرص (للمجال اللي عنده فرص في langTabs) ---------- */
  function renderLangOpportunities(root, f) {
    const L = langOf(f); if (!L || !L.opportunities) { root.innerHTML = '<div class="empty">مفيش فرص للمجال ده لسه.</div>'; return; }
    ensureLangCSS();
    const op = L.opportunities;
    root.innerHTML =
      '<p class="vhl-note">' + esc(op.note) + '</p>' +
      lgSection('فرص ومسابقات', op.items.length + ' فرصة') +
      '<div class="vhl-grid two">' + op.items.map(function (it) {
        return '<article class="vhl-card">' +
          '<h3>' + esc(it.title) + '</h3>' +
          '<p class="vhl-sub">' + esc(it.desc) + '</p>' +
          '<div class="vhl-meta"><span class="vhl-chip">' + esc(it.org) + '</span><span class="vhl-chip">' + esc(it.type) + '</span>' + lgPriceChip(it.price) + '</div>' +
          '<a class="vhl-link" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">التفاصيل الرسمية ←</a>' +
        '</article>';
      }).join('') + '</div>';
  }

  /* ---------- تاب القوالب ---------- */
  function renderTemplates(root, f) {
    const ids = f.templates || [];
    if (!ids.length) { root.innerHTML = `<div class="empty">مفيش قوالب للمجال ده لسه.</div>`; return; }
    root.innerHTML = `<div class="tpl-grid">${ids.map((tid, ti) => {
      const t = D.templates[tid];
      return `
        <article class="tpl" data-tpl="${tid}" id="tpl-${ti}">
          <span class="tpl-file">${esc(t.filename)}</span>
          <h3>${esc(t.title)}</h3>
          <p>${esc(t.desc)}</p>
          <div class="tpl-actions">
            <button class="btn" data-act="dl">تحميل</button>
            <button class="btn ghost" data-act="pv">معاينة</button>
          </div>
          <pre class="tpl-preview" hidden>${esc(t.body)}</pre>
        </article>`;
    }).join('')}</div>`;

    root.querySelectorAll('.tpl').forEach(card => {
      const tid = card.dataset.tpl;
      const t = D.templates[tid];
      card.querySelector('[data-act="dl"]').addEventListener('click', () => download(t.filename, t.body));
      card.querySelector('[data-act="pv"]').addEventListener('click', (e) => {
        const pre = card.querySelector('.tpl-preview');
        pre.hidden = !pre.hidden;
        e.target.textContent = pre.hidden ? 'معاينة' : 'إخفاء';
      });
    });
  }

  function download(filename, text) {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast('اتحمّل: ' + filename);
  }

  /* ---------- تاب الملاحظات ---------- */
  function renderNotes(root, f) {
    const val = notes[f.id] || '';
    const tipList = (f.tips || []).concat(((D.langTabs || {})[f.id] || {}).tips || []);
    /* النصيحة يا إما نص عادي (زي data.js) يا إما {text, source, url} جاية من
       ملف assets/cyber-notes.json — الشكلين بيتعرضوا بنفس الطريقة */
    const tipHTML = (t) => {
      if (typeof t === 'string') return esc(t);
      const txt = esc((t && t.text) || '');
      if (t && t.url) {
        const lbl = esc(t.source || 'المصدر');
        const inner = /^#/.test(t.url)
          ? `<a href="${esc(t.url)}" style="color:inherit;opacity:.8">${lbl} ←</a>`
          : `<a href="${esc(t.url)}" target="_blank" rel="noopener noreferrer" style="color:inherit;opacity:.8">${lbl} ←</a>`;
        return txt + ' ' + inner;
      }
      return txt;
    };
    const tipsHTML = tipList.length ? `<div style="border:1px solid rgba(128,128,128,.28);border-radius:14px;padding:14px 16px;margin-bottom:14px;background:rgba(128,128,128,.06)">
        <h4 style="margin:0 0 8px;font-size:.95rem">نصائح سريعة</h4>
        <ul style="margin:0;padding-inline-start:18px;font-size:.88rem;line-height:1.9">${tipList.map(t => `<li>${tipHTML(t)}</li>`).join('')}</ul>
      </div>` : '';
    root.innerHTML = `${tipsHTML}
      <div class="notes-box">
        <div class="notes-toolbar">
          <button class="btn ghost" id="noteDl">تحميل .txt</button>
          <button class="btn ghost" id="noteClr">مسح</button>
          <span class="notes-state" id="noteState">${val ? 'محفوظ على جهازك' : 'بيتحفظ تلقائي وانت بتكتب'}</span>
        </div>
        <textarea id="noteArea" placeholder="اكتب هنا أي حاجة عن ${esc(f.name)}: ملاحظات، أسئلة، لينكات، خطة…">${esc(val)}</textarea>
      </div>`;

    const area = document.getElementById('noteArea');
    const state = document.getElementById('noteState');
    let timer = null;
    area.addEventListener('input', () => {
      state.textContent = 'بيتحفظ…';
      state.classList.remove('saved');
      clearTimeout(timer);
      timer = setTimeout(() => {
        notes[f.id] = area.value;
        save(K_NOTES, notes);
        state.textContent = 'محفوظ ✓';
        state.classList.add('saved');
      }, 400);
    });
    document.getElementById('noteDl').addEventListener('click', () => {
      download(`notes-${f.id}.txt`, area.value || '');
    });
    document.getElementById('noteClr').addEventListener('click', () => {
      if (!confirm('تمسح ملاحظات ' + f.name + '؟')) return;
      area.value = '';
      notes[f.id] = '';
      save(K_NOTES, notes);
      state.textContent = 'اتمسحت';
    });
  }

  /* ---------- تاب صنّاع المحتوى ---------- */
  function injectCreatorsStyles() {
    if (document.getElementById('creatorsStyles')) return;
    const st = document.createElement('style');
    st.id = 'creatorsStyles';
    st.textContent = `
      .cr-note{font-size:.85rem;opacity:.75;margin:4px 0 14px;line-height:1.8}
      .cr-sec{margin:20px 0 10px;font-size:.98rem;font-weight:700}
      .cr-sub{margin:14px 0 8px;font-size:.85rem;font-weight:600;opacity:.75}
      .cr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(125px,1fr));gap:12px;margin-bottom:8px}
      .cr-card{display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 8px;border:1px solid rgba(128,128,128,.28);border-radius:14px;background:rgba(128,128,128,.06);cursor:pointer;font:inherit;color:inherit;text-align:center;transition:transform .15s ease,border-color .15s ease}
      .cr-card:hover{transform:translateY(-2px);border-color:rgba(128,128,128,.55)}
      .cr-logo{position:relative;width:64px;height:64px;border-radius:50%;display:grid;place-items:center;overflow:hidden;flex:none}
      .cr-initial{font-size:1.55rem;font-weight:700;color:#fff}
      .cr-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
      .cr-name{font-size:.82rem;font-weight:600;line-height:1.45;word-break:break-word}
      .cr-plats{font-size:.7rem;opacity:.6}
      .cr-desc{font-size:.72rem;opacity:.72;line-height:1.5;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}
      .cr-empty{padding:22px;border:1px dashed rgba(128,128,128,.35);border-radius:14px;font-size:.88rem;opacity:.75;text-align:center}
      .cr-menu{position:fixed;z-index:90;background:#171d30;border:1px solid rgba(128,128,128,.4);border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:6px;min-width:180px;box-shadow:0 10px 34px rgba(0,0,0,.45)}
      .cr-menu h4{margin:2px 6px 6px;font-size:.82rem;opacity:.85}
      .cr-menu button{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 11px;border-radius:9px;border:1px solid rgba(128,128,128,.25);background:transparent;color:inherit;font:inherit;font-size:.86rem;cursor:pointer;text-align:right}
      .cr-menu button:hover{background:rgba(128,128,128,.14)}
    `;
    document.head.appendChild(st);
  }

  const crColor = (name) => {
    let h = 0;
    for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
    return `hsl(${h}, 58%, 42%)`;
  };

  /* لوجو القناة من جووجل: الرابط لازم ينتهي بمقاس صالح، وإلا بيرجع 400.
     بنضمن المقاس دايمًا، ولو الصورة فشلت بنجرّب مقاس أصغر مرة واحدة. */
  function crLogo(u, size) {
    const s = String(u || '');
    if (!/googleusercontent\.com|ggpht\.com/.test(s)) return s;
    const base = s.replace(/=(?:s\d*[^=]*)$/, '');
    return base + '=s' + (size || 128) + '-c-k-c0x00ffffff-no-rj';
  }
  window.vhLogoFail = function (im) {
    const raw = im.getAttribute('data-logo') || im.getAttribute('src') || '';
    if (im.getAttribute('data-try') === '1') { im.remove(); return; }
    im.setAttribute('data-try', '1');
    im.src = crLogo(raw, 88);
  };

  let crMenuEl = null;
  function closeCrMenu() { if (crMenuEl) { crMenuEl.remove(); crMenuEl = null; } }

  function openCrMenu(c, anchorBtn) {
    closeCrMenu();
    const r = anchorBtn.getBoundingClientRect();
    const m = document.createElement('div');
    m.className = 'cr-menu';
    m.innerHTML = `<h4>${esc(c.name)}</h4>` + c.links.map((l, i) =>
      `<button data-l="${i}"><span>${esc(l.p)}</span><span style="opacity:.5">↗</span></button>`).join('');
    document.body.appendChild(m);
    const mw = m.offsetWidth, mh = m.offsetHeight;
    let left = Math.min(Math.max(8, r.left + r.width / 2 - mw / 2), window.innerWidth - mw - 8);
    let top = r.bottom + 8;
    if (top + mh > window.innerHeight - 8) top = Math.max(8, r.top - mh - 8);
    m.style.left = left + 'px';
    m.style.top = top + 'px';
    m.querySelectorAll('button').forEach(b => b.addEventListener('click', (e) => {
      e.stopPropagation();
      window.open(c.links[+b.dataset.l].u, '_blank', 'noopener');
      closeCrMenu();
    }));
    crMenuEl = m;
    setTimeout(() => {
      const off = (e) => { if (crMenuEl && !crMenuEl.contains(e.target)) closeCrMenu(); };
      document.addEventListener('click', off, { once: true });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCrMenu(); }, { once: true });
    }, 0);
  }

  function renderCreators(root, f) {
    injectCreatorsStyles();
    const list = (f.creators || []);
    const noPhotos = f.id === 'islam';
    if (!list.length) {
      root.innerHTML = `<div class="cr-empty">لسه بنجمع قنوات متأكد منها للمجال ده. أول ما نتحقق من قنوات رسمية مناسبة هتظهر هنا.</div>`;
      return;
    }
    const flat = [];
    const card = (c) => {
      const idx = flat.length;
      flat.push(c);
      const initial = (c.name || '؟').trim().charAt(0);
      const img = (!noPhotos && c.logo)
        ? `<img class="cr-img" loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="${esc(c.name || '')}" src="${esc(crLogo(c.logo, 128))}" data-logo="${esc(c.logo)}" onerror="vhLogoFail(this)">`
        : '';
      const plat = c.links.length > 1 ? `${c.links.length} منصات` : esc(c.links[0].p);
      return `<button class="cr-card" data-cr="${idx}">
        <span class="cr-logo" style="background:${crColor(c.name)}"><span class="cr-initial">${esc(initial)}</span>${img}</span>
        <span class="cr-name">${esc(c.name)}</span>
        <span class="cr-plats">${plat}</span>
        ${c.desc ? `<span class="cr-desc">${esc(c.desc)}</span>` : ''}
      </button>`;
    };
    const section = (title, items) => {
      if (!items.length) return '';
      const secs = [];
      const grouped = items.some(c => c.sec);
      let body = '';
      if (grouped) {
        const order = [];
        items.forEach(c => { const k = c.sec || 'أخرى'; if (order.indexOf(k) === -1) order.push(k); });
        body = order.map(k => {
          const sub = items.filter(c => (c.sec || 'أخرى') === k);
          return `${order.length > 1 || items.some(c => c.sec) ? `<div class="cr-sub">${esc(k)}</div>` : ''}<div class="cr-grid">${sub.map(card).join('')}</div>`;
        }).join('');
      } else {
        body = `<div class="cr-grid">${items.map(card).join('')}</div>`;
      }
      return `<div class="cr-sec">${esc(title)}</div>${body}`;
    };
    const ar = list.filter(c => c.ar), en = list.filter(c => !c.ar);
    root.innerHTML = `
      <p class="cr-note">قنوات رسمية اتأكدنا إنها موجودة وبتقدم محتوى في المجال ده. الضغط على اللوجو بيفتح صفحة القناة، ولو ليها أكتر من منصة رسمية بتظهر قايمة تختار منها. القايمة للتعريف بس من غير ترتيب تفضيل.</p>
      ${section('قنوات عربية', ar)}
      ${section('قنوات أجنبية', en)}`;
    root.querySelectorAll('.cr-card').forEach(btn => btn.addEventListener('click', () => {
      const c = flat[+btn.dataset.cr];
      if (!c) return;
      if (c.links.length === 1) { window.open(c.links[0].u, '_blank', 'noopener'); return; }
      openCrMenu(c, btn);
    }));
  }

  /* ---------- تاب الكورسات والكتب ---------- */
  /* كارت الكورس وكارت الشهادة: نفس لغة كارت الفيديو (غلاف، عنوان فوقه، شريط تحته)
     لكن الاتنين شكلهم مختلف. الكورس: حرف المزوّد على الغلاف + شارات السعر.
     الشهادة الاحترافية: خاتم على الغلاف + شارة «شهادة احترافية» + شريط ذهبي.
     السعر في data.js نص حر زي «مدفوع · شهادة معتمدة»، فبنقسّمه على · ونطلع كل جزء
     شارة لوحده — من غير ما نفسّر أو نغيّر أي كلمة. */
  /* ---------- أغلفة VoltHub لكل كورس ----------
     كل غلاف بيتولّد من بيانات الكورس نفسها (المجال + المزوّد + الاسم)، فمفيش صور
     خارجية ولا حقوق حد: سداسية فيها أيقونة المجال، وخط إشارة بيتغيّر مع كل كورس،
     وكود المجال في الركن — نفس لغة بوسترات الموقع (خلفية داكنة، شبكة نقط، سُمك
     خطوط رفيع، ولمسة سماوي). الشهادة الاحترافية بنفس العيلة بس دهبي وبإطار
     مستدير وشرطات حواليه، عشان تفضل مختلفة من أول نظرة. */
  function courseSeed(s) {
    const str = String(s || '');
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return h % 100000;
  }
  function hexPoints(cx, cy, r) {
    const p = [];
    for (let i = 0; i < 6; i++) {
      const a = (-90 + i * 60) * Math.PI / 180;
      p.push(Math.round((cx + r * Math.cos(a)) * 10) / 10 + ' ' + Math.round((cy + r * Math.sin(a)) * 10) / 10);
    }
    return 'M' + p.join('L') + 'Z';
  }
  function glyphPaths(iconKey) {
    const raw = (D.icons || {})[iconKey] || '';
    const m = raw.match(/<svg[^>]*>([\s\S]*)<\/svg>/);
    return m ? m[1] : '';
  }
  /* لون المنصة: كل مزوّد كورسات بياخد درجة لون ثابتة من اسمه (Cisco غير
     Microsoft غير IBM)، فالغلاف بيتفرّق من أول نظرة بدل ما كل الكروت
     تبقى بنفس التدرج ونفس الأيقونة. */
  function providerHue(s) {
    const str = String(s || '');
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 37 + str.charCodeAt(i)) % 360;
    return h;
  }
  /* حروف المنصة اللي بتقعد جوه السداسية في نص الغلاف */
  function providerMono(s) {
    const parts = String(s || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '·';
    const two = parts.length > 1 ? (parts[0][0] + parts[1][0]) : parts[0].slice(0, 2);
    return two.toUpperCase();
  }
  /* لوجو المنصة الحقيقي جوه سداسية الغلاف: favicon من دومين الكورس نفسه.
     اللي ملهوش لوجو عندنا بيفضل بالحروف (HA / FR …) زي الأصل. */
  const PROVIDER_LOGO = {
    'cs50.harvard.edu': 'harvard', 'harvard.edu': 'harvard',
    'freecodecamp.org': 'freecodecamp',
    'theodinproject.com': 'theodinproject',
    'javascript.info': 'javascriptinfo',
    'coursera.org': 'coursera',
    'youtube.com': 'youtube', 'youtu.be': 'youtube',
    'oracle.com': 'oracle',
    'maharatech.gov.eg': 'maharatech',
    'gdg.community.dev': 'gdg',
    'routeeg.com': 'route',
    'satr.tuwaiq.edu.sa': 'satr',
    'edx.org': 'edx',
    'skillsbuild.org': 'skillsbuild',
    'tofas.education': 'tofas',
    'x.com': 'x', 'twitter.com': 'x',
    'code.visualstudio.com': 'vscode'
  };
  function providerLogo(c) {
    let host = '';
    try { host = new URL(String((c && c.url) || ''), location.href).hostname.replace(/^www\./, ''); } catch (e) {}
    const slug = PROVIDER_LOGO[host] || '';
    if (!slug) return null;
    return { src: '/assets/logos/' + slug + (slug === 'route' ? '.svg' : '.png'), slug: slug, host: host };
  }
  function coverArt(c, f, isCert) {
    const prov = String(c.provider || '').trim() || String((f && f.name) || '');
    const hue = providerHue(prov);
    const mono = providerMono(prov);
    const seed = courseSeed((c.name || '') + '|' + prov);
    const CX = 200, CY = 112;
    const rot = (seed % 23) - 11;
    let art = '';
    if (isCert) {
      /* الشهادة الاحترافية: إطار ذهبي بس، نفس الفكرة */
      art = `<g class="cv-ring" transform="rotate(${rot} ${CX} ${CY})"><circle cx="${CX}" cy="${CY}" r="74" class="dash"/><circle cx="${CX}" cy="${CY}" r="63"/></g>
        <circle class="cv-plate" cx="${CX}" cy="${CY}" r="46"/>`;
    } else {
      /* الكورس: خط إشارة بيتغيّر مع كل كورس + سداسية */
      const n = 3 + (seed % 3);
      const amp = 12 + (seed % 26);
      const phase = (seed % 29) / 4;
      let d = '', dots = '';
      for (let i = 0; i <= n; i++) {
        const x = 24 + Math.round((352 / n) * i);
        const y = Math.round((112 + Math.sin(phase + i * 1.55) * amp) * 10) / 10;
        d += (i ? 'L' : 'M') + x + ' ' + y;
        if (i === 1 || i === n - 1) dots += `<circle cx="${x}" cy="${y}" r="3"/>`;
      }
      art = `<g class="cv-sig"><path d="${d}"/>${dots}</g>
        <g class="cv-ring" transform="rotate(${rot} ${CX} ${CY})"><path d="${hexPoints(CX, CY, 74)}" class="dash"/><path d="${hexPoints(CX, CY, 63)}"/></g>
        <path class="cv-plate" d="${hexPoints(CX, CY, 48)}"/>`;
    }
    /* اللوجو الحقيقي مكان الحروف؛ ولو مش موجود عندنا، الحروف زي ما هي */
    const lg = providerLogo(c);
    const mark = lg
      ? `<image class="cv-logo" href="${lg.src}" x="${CX - 27}" y="${CY - 27}" width="54" height="54" preserveAspectRatio="xMidYMid meet"/>`
      : `<text class="cv-mono" x="${CX}" y="${CY + 12}" text-anchor="middle">${esc(mono)}</text>`;
    return `<span class="cv${isCert ? ' gold' : ''}" style="--cvh:${hue}" aria-hidden="true">
      <svg class="cv-art" viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice">
        ${art}
        ${mark}
      </svg>
      <span class="cv-word">${esc(prov)}</span>
    </span>`;
  }

  const COURSE_HUES = [262, 232, 196, 286, 214];
  function courseHue(s) {
    const str = String(s || '');
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 997;
    return COURSE_HUES[h % COURSE_HUES.length];
  }
  function priceTags(p) {
    return String(p || '').split('·').map(t => t.trim()).filter(Boolean).map(t => {
      /* الجزء الطويل جملة مش حالة (زي «المعلومات مجانية والامتحان برسوم»)، فبيفضل رمادي */
      let cls = 'unk';
      if (t.length <= 22) {
        if (/شهاد/.test(t)) cls = 'cert';
        else if (/جزئي/.test(t)) cls = 'part';
        else if (/مجاني/.test(t)) cls = 'free';
        else if (/مدفوع/.test(t)) cls = 'paid';
      }
      return `<span class="course-badge ${cls}${t.length > 22 ? ' long' : ''}">${esc(t)}</span>`;
    }).join('');
  }
  const VH_SEAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5.5 12.6 4.2 4.2 8.8-9"/></svg>';
  function courseCard(c, f, idx) {
    /* كارت الشهادة الاحترافية: اللي متجمّع تحت «شهادات احترافية» أو c.kind === 'cert' */
    const isCert = c.kind === 'cert' || (!c.kind && /شهادات احترافية/.test(String(c.group || '')));
    const priceTxt = String(c.price || '');
    const mentionsCert = /شهاد/.test(priceTxt);
    /* شارة «شهادة» مش بتتكرر: لا فوق كارت شهادة احترافية، ولا لو السعر نفسه مكتوب فيه شهادة */
    const certMark = isCert ? ''
      : (c.cert === 'وسام'
        ? '<span class="course-badge gold">وسام</span>'
        : (c.cert && !mentionsCert ? '<span class="course-badge cert">شهادة</span>' : ''));
    const lvl = c.level ? `<span class="course-badge lvl">${esc(c.level)}</span>` : '';
    const kind = isCert ? '<span class="course-badge kind">شهادة احترافية</span>' : '';
    const cover = coverArt(c, f, isCert);
    return `<a class="course${isCert ? ' cert' : ''}"${idx == null ? '' : ` id="course-${idx}"`} href="${esc(c.url)}" target="_blank" rel="noopener noreferrer" style="--ch:${providerHue(c.provider || c.name)}">
      <span class="course-cover">
        ${cover}
        <span class="course-tags">${kind}${priceTags(c.price)}${certMark}${lvl}</span>
      </span>
      <span class="course-body">
        <h3 dir="auto">${esc(c.name)}</h3>
        <span class="course-strip"><span class="course-av">${isCert ? VH_SEAL : VH_BOLT}</span><span class="course-prov">${esc(c.provider)}</span><span class="course-go">افتح ←</span></span>
        ${c.note ? `<span class="course-note">${esc(c.note)}</span>` : ''}
      </span>
      <span class="course-line"><i></i></span>
    </a>`;
  }

  /* أدوات كارت الكورس — بيستخدمها js/playlists.js عشان الكورسات تبان بنفس شكل البلايليست */
  window.__vhCourseKit = { coverArt: coverArt, priceTags: priceTags, providerHue: providerHue, logoFor: providerLogo, VH_SEAL: VH_SEAL, VH_BOLT: VH_BOLT, isCertCourse: function (c) { return c.kind === 'cert' || (!c.kind && /شهادات احترافية/.test(String(c.group || ''))); } };

  /* ---------- برومبتات المجال (البيانات في data/field-prompts.js) ---------- */
  function fieldPrompts(fieldId) {
    const all = window.VH_FIELD_PROMPTS || {};
    const list = all[fieldId];
    return Array.isArray(list) ? list : [];
  }

  function ensureFpCSS() {
    if (document.getElementById('fpCSS')) return;
    const st = document.createElement('style');
    st.id = 'fpCSS';
    st.textContent = [
      '.fp-head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;flex-wrap:wrap;margin:2px 0 16px}',
      '.fp-kicker{display:inline-block;font-family:var(--font-mono);font-size:10px;letter-spacing:.16em;color:var(--accent-2);margin-bottom:6px}',
      '.fp-h{margin:0 0 6px;font-size:1.12rem;font-weight:800}',
      '.fp-sub{margin:0;font-size:.86rem;color:var(--muted);line-height:1.85;max-width:62ch}',
      '.fp-count{display:flex;flex-direction:column;align-items:center;gap:2px;padding:9px 15px;border-radius:14px;border:1px solid var(--line);background:var(--panel);min-width:80px}',
      '.fp-count b{font-family:var(--font-dis);font-size:1.45rem;line-height:1;color:var(--accent-2)}',
      '.fp-count span{font-size:.72rem;color:var(--muted-2)}',
      '.fp-grid{display:grid;gap:14px;grid-template-columns:1fr}',
      '@media(min-width:1000px){.fp-grid{grid-template-columns:1fr 1fr;align-items:start}}',
      '.fp-card{position:relative;display:flex;flex-direction:column;gap:10px;padding:16px 16px 14px;border:1px solid var(--line);border-radius:18px;background:var(--panel);box-shadow:inset 0 1px 0 rgba(255,255,255,.06);transition:border-color .18s}',
      '.fp-card:hover{border-color:var(--line-strong)}',
      '.fp-top{display:flex;align-items:center;gap:10px}',
      '.fp-n{flex:0 0 auto;width:27px;height:27px;border-radius:9px;display:grid;place-items:center;background:var(--accent-soft);color:var(--accent-2);font-family:var(--font-mono);font-size:11.5px;font-weight:700}',
      '.fp-t{margin:0;font-size:.97rem;font-weight:800;line-height:1.55}',
      '.fp-for{margin:0;font-size:.83rem;color:var(--muted);line-height:1.8}',
      '.fp-box{position:relative;border:1px solid var(--line);border-radius:13px;background:rgba(0,0,0,.34);padding:12px 13px;max-height:232px;overflow:hidden}',
      '.fp-box.is-open{max-height:none}',
      '.fp-box.is-clamped:not(.is-open){-webkit-mask-image:linear-gradient(180deg,#000 0,#000 calc(100% - 52px),transparent 100%);mask-image:linear-gradient(180deg,#000 0,#000 calc(100% - 52px),transparent 100%)}',
      '.fp-pre{margin:0;font-family:var(--font-ar);font-size:.86rem;line-height:1.95;color:#ece8ff;white-space:pre-wrap;overflow-wrap:anywhere;direction:rtl;text-align:start}',
      '.fp-ph{display:inline-block;text-align:start;max-width:100%;color:var(--accent-2);background:rgba(167,139,250,.14);border-radius:6px;padding:1px 6px;vertical-align:baseline}',
      '.fp-more{align-self:flex-start;padding:0;border:0;background:none;color:var(--accent);font:inherit;font-size:.79rem;font-weight:700;cursor:pointer}',
      '.fp-more[hidden]{display:none}',
      '.fp-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:auto}',
      '.fp-copy{display:inline-flex;align-items:center;gap:7px;padding:9px 16px;border-radius:999px;border:1px solid rgba(167,139,250,.45);background:linear-gradient(145deg,rgba(167,139,250,.26),rgba(124,58,237,.24));color:#fff;font:inherit;font-size:.84rem;font-weight:700;cursor:pointer;transition:border-color .18s,background .18s,transform .18s}',
      '.fp-copy:hover{transform:translateY(-1px);border-color:rgba(167,139,250,.8)}',
      '.fp-copy svg{width:15px;height:15px;flex:0 0 auto}',
      '.fp-copy.on{border-color:rgba(74,222,128,.6);background:rgba(74,222,128,.16);color:#c8f8d8}',
      '.fp-hint{font-size:.74rem;color:var(--muted-2)}',
      '.fp-empty{padding:26px 0;text-align:center;color:var(--muted);font-size:.9rem}',
      '@media(max-width:520px){.fp-head{gap:10px}.fp-h{font-size:1.04rem}.fp-count{flex-direction:row;align-items:center;gap:7px;padding:6px 13px;border-radius:999px;min-width:0}.fp-count b{font-size:1.05rem}.fp-count span{font-size:.75rem}.fp-card{padding:13px 13px 12px;border-radius:16px}.fp-pre{font-size:.83rem;line-height:1.9}.fp-box{max-height:212px;padding:11px}.fp-copy{width:100%;justify-content:center}.fp-hint{width:100%;text-align:center}}',
    ].join('');
    document.head.appendChild(st);
  }

  function fpBody(t) {
    /* كل [بليس هولدر] بيتعزل لوحده وباتجاه محتواه: لو أول حرف قوي لاتيني
       يبقى LTR فالقوس [ على الشمال، ولو عربي يبقى RTL فالقوس على اليمين
       زي الكتابة العربي. من غير العزل ده الترتيب بيتلخبط جوه جملة عربي */
    return esc(String(t)).replace(/\[([^\]]+)\]/g, (m, inner) => {
      const firstStrong = (inner.match(/[A-Za-z\u0600-\u06FF]/) || [''])[0];
      const dir = /[\u0600-\u06FF]/.test(firstStrong) ? 'rtl' : 'ltr';
      return '<span class="fp-ph" dir="' + dir + '">[' + inner + ']</span>';
    });
  }

  function renderFieldPrompts(body, f) {
    ensureFpCSS();
    const list = fieldPrompts(f.id);
    if (!list.length) { body.innerHTML = '<div class="fp-empty">مفيش برومبتات للمجال ده لسه.</div>'; return; }
    const COPY_ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8.4" y="8.4" width="11.2" height="11.2" rx="2.6"/><path d="M15.6 8.4V6.2A2.2 2.2 0 0 0 13.4 4H6.2A2.2 2.2 0 0 0 4 6.2v7.2a2.2 2.2 0 0 0 2.2 2.2h2.2"/></svg>';
    body.innerHTML = `
      <section class="fp">
        <header class="fp-head">
          <div>
            <span class="fp-kicker">PROMPT PACK</span>
            <h2 class="fp-h">برومبتات ${esc(f.name)}</h2>
            <p class="fp-sub">${list.length} برومبت معمولين لشغل المجال ده بالتحديد، مش كلام عام. كل واحد انسخه زي ما هو، وبدّل اللي بين [الأقواس] بكودك أو هدفك.</p>
          </div>
          <div class="fp-count"><b dir="ltr">${list.length}</b><span>برومبت</span></div>
        </header>
        <div class="fp-grid">
          ${list.map((it, i) => `<article class="fp-card" id="fp-${esc(it.id)}">
            <div class="fp-top"><span class="fp-n">${String(i + 1).padStart(2, '0')}</span><h3 class="fp-t">${esc(it.t)}</h3></div>
            <p class="fp-for">${esc(it.what)}</p>
            <div class="fp-box"><pre class="fp-pre">${fpBody(it.p)}</pre></div>
            <button class="fp-more" type="button" hidden>عرض البرومبت كامل</button>
            <div class="fp-foot">
              <button class="fp-copy" type="button" data-i="${i}">${COPY_ICO} انسخ البرومبت</button>
              <span class="fp-hint">بدّل اللي بين [ ] بمعلوماتك</span>
            </div>
          </article>`).join('')}
        </div>
      </section>`;

    body.querySelectorAll('.fp-card').forEach(card => {
      const box = card.querySelector('.fp-box');
      const more = card.querySelector('.fp-more');
      if (box && more && box.scrollHeight > box.clientHeight + 8) {
        box.classList.add('is-clamped');
        more.hidden = false;
        more.addEventListener('click', () => {
          const open = box.classList.toggle('is-open');
          more.textContent = open ? 'اقفل البرومبت' : 'عرض البرومبت كامل';
        });
      }
    });

    body.querySelectorAll('.fp-copy').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = list[+btn.dataset.i];
        if (!item) return;
        const txt = String(item.p);
        const done = () => {
          btn.innerHTML = COPY_ICO + ' اتنسخ ✓';
          btn.classList.add('on');
          setTimeout(() => { btn.innerHTML = COPY_ICO + ' انسخ البرومبت'; btn.classList.remove('on'); }, 1700);
        };
        const fb = () => {
          const ta = document.createElement('textarea');
          ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); done(); } catch (e) { toast('مش قادر أنسخ، اختار النص وانسخه بإيدك'); }
          document.body.removeChild(ta);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done).catch(fb);
        else fb();
      });
    });
  }

  /* ---------- الملخصات (محتوى الكروت كنص حقيقي) ---------- */
  function ensureSumCSS() {
    if (document.getElementById('sumCSS')) return;
    const st = document.createElement('style');
    st.id = 'sumCSS';
    st.textContent = [
      '.sum-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:4px 0 10px}',
      '.sum-langs{display:flex;gap:8px;flex-wrap:wrap}',
      '.sum-lang{padding:7px 15px;border-radius:999px;border:1px solid var(--line);background:var(--panel);color:var(--muted);font:inherit;font-size:.86rem;cursor:pointer;text-decoration:none;display:inline-block}',
      '.sum-lang.on{border-color:var(--line-strong);color:var(--accent);background:var(--accent-soft)}',
      '.sum-intro{font-size:.88rem;color:var(--muted);line-height:1.85;margin:0 0 18px}',
      '.sum-part{margin:0 0 26px}',
      '.sum-part-h{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin:0 0 12px;padding-bottom:9px;border-bottom:1px solid var(--line)}',
      '.sum-part-n{font-family:var(--font-mono);font-size:10.5px;color:var(--accent);letter-spacing:.08em;border:1px solid var(--line-strong);border-radius:6px;padding:2px 7px}',
      '.sum-part-t{margin:0;font-size:1.02rem;font-weight:800}',
      '.sum-grid{display:grid;gap:13px;grid-template-columns:1fr}',
      '@media(min-width:820px){.sum-grid{grid-template-columns:1fr 1fr;align-items:start}}',
      '.sum-p{border:1px solid var(--line);border-radius:16px;background:var(--panel);padding:14px 15px;display:flex;flex-direction:column;gap:10px}',
      '.sum-cols{display:none}',
      '.sum-col{display:flex;flex-direction:column;gap:13px}',
      '.sum-stack{display:flex;flex-direction:column;gap:13px}',
      '@media(min-width:820px){.sum-cols{display:grid;grid-template-columns:1fr 1fr;gap:13px;align-items:start}.sum-stack{display:none}}',
      '.sum-flow{display:flex;align-items:center;justify-content:center;gap:7px;flex-wrap:wrap;direction:ltr;padding:2px 0}',
      '.sum-node{border:1px solid var(--line-strong);border-radius:10px;padding:7px 11px;text-align:center;background:rgba(0,212,232,.06)}',
      '.sum-node .cap{display:block;font-weight:800;font-size:.84rem;color:var(--text)}',
      '.sum-node .sub{display:block;font-family:var(--font-mono);font-size:9.5px;color:var(--muted)}',
      '.sum-arrow{color:var(--accent);font-size:.95rem;line-height:1}',
      '.sum-boxes{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
      '.sum-box{border:1px solid var(--line);border-radius:10px;padding:8px 10px;background:rgba(255,255,255,.02)}',
      '.sum-box .h{font-size:.77rem;color:var(--muted);font-weight:700;margin-bottom:5px}',
      '.sum-box .v{font-family:var(--font-mono);font-size:11.5px;color:#cfe0ec;direction:ltr;text-align:left;line-height:1.75;unicode-bidi:plaintext}',
      '.sum-p-h{display:flex;align-items:center;gap:9px;flex-wrap:wrap}',
      '.sum-p-n{width:25px;height:25px;flex:0 0 auto;border-radius:8px;display:grid;place-items:center;background:var(--accent-soft);color:var(--accent);font-family:var(--font-mono);font-size:11.5px;font-weight:700}',
      '.sum-p-t{margin:0;font-size:.96rem;font-weight:800;line-height:1.5}',
      '.sum-p-en{font-family:var(--font-mono);font-size:10.5px;color:var(--muted-2);letter-spacing:.04em}',
      '.sum-p>p{margin:0;font-size:.89rem;line-height:1.95;color:var(--text)}',
      '.sum-lbl{font-size:.81rem;color:var(--muted);font-weight:700;margin-top:1px}',
      '.sum-p>p.sum-note{font-size:.82rem;color:var(--muted);line-height:1.85}',
      '.sum-inl{font-family:var(--font-mono);font-size:.82em;padding:1px 5px;border-radius:5px;background:rgba(0,212,232,.10);color:var(--accent-2);direction:ltr;unicode-bidi:isolate;display:inline-block}',
      '.sum-code{border:1px solid var(--line);border-radius:11px;background:rgba(0,0,0,.42);overflow:hidden}',
      '.sum-code pre{margin:0;padding:11px 12px;overflow-x:auto;font-family:var(--font-mono);font-size:11.5px;line-height:1.85;color:#dbe7f3;direction:ltr;text-align:left;white-space:pre}',
      '.sum-code-bar{display:flex;justify-content:flex-end;align-items:center;padding:5px 7px;border-bottom:1px solid var(--line);background:rgba(255,255,255,.02)}',
      '.sum-copy{padding:3px 9px;border-radius:7px;border:1px solid var(--line);background:rgba(7,11,14,.9);color:var(--muted);font:inherit;font-size:10.5px;cursor:pointer;line-height:1.5}',
      '.sum-copy.on{color:var(--ok);border-color:rgba(57,229,140,.5)}',
      '.sum-chips{display:flex;flex-wrap:wrap;gap:6px}',
      '.sum-chip{font-family:var(--font-mono);font-size:11px;padding:4px 8px;border-radius:7px;border:1px solid var(--line);background:rgba(255,255,255,.03);color:#cfe0ec;direction:ltr;unicode-bidi:isolate}',
      '.sum-ul{margin:0;padding-inline-start:17px;display:flex;flex-direction:column;gap:5px}',
      '.sum-ul li{font-size:.86rem;line-height:1.85;color:var(--text)}',
      '.sum-chk{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:7px}',
      '.sum-chk li{font-size:.87rem;line-height:1.8;color:var(--text);display:flex;gap:8px;align-items:flex-start}',
      '.sum-chk li:before{content:"✓";color:var(--ok);font-weight:800;flex:0 0 auto;line-height:1.8}',
      '.sum-tbl{width:100%;border-collapse:collapse;font-size:.85rem}',
      '.sum-tbl td{padding:6px 0;border-bottom:1px solid rgba(0,212,232,.08);vertical-align:middle}',
      '.sum-tbl tr:last-child td{border-bottom:0}',
      '.sum-tbl td:first-child{font-family:var(--font-mono);font-size:11px;color:var(--accent-2);direction:ltr;text-align:left;width:54%;padding-inline-end:8px}',
      '.sum-tbl td:last-child{color:var(--muted);text-align:end}',
      '.sum-bar{display:flex;flex-wrap:wrap;align-items:center;gap:7px;font-size:.8rem;color:var(--muted);padding:9px 11px;border-radius:10px;border:1px dashed var(--line);background:rgba(0,0,0,.18)}',
      '.sum-bar b{font-family:var(--font-mono);font-size:.85rem}',
      '.sum-take{margin:11px 0 0;font-size:.82rem;color:var(--muted);line-height:1.8}',
      '.sum-bm{display:flex;flex-direction:column;gap:5px;border:1px dashed var(--line-strong);border-radius:10px;padding:8px;font-family:var(--font-mono);font-size:10.5px;color:var(--muted);direction:ltr;text-align:center}',
      '.sum-bm-b{border:2px solid var(--accent);border-radius:8px;padding:7px;display:flex;flex-direction:column;gap:5px}',
      '.sum-bm-p{background:rgba(0,212,232,.16);border-radius:6px;padding:7px;display:flex;flex-direction:column;gap:5px;color:#eaf9ff}',
      '.sum-bm-c{background:var(--accent-2);color:#04121a;border-radius:5px;padding:6px;font-weight:700}',
      '.sum-empty{padding:26px 0;text-align:center;color:var(--muted);font-size:.9rem}',
      '.sum-lcards{display:grid;gap:12px;grid-template-columns:1fr;margin-top:4px}',
      '@media(min-width:700px){.sum-lcards{grid-template-columns:1fr 1fr 1fr}}',
      '.sum-lcard{display:flex;flex-direction:column;gap:7px;padding:15px 16px;border:1px solid var(--line);border-radius:16px;background:var(--panel);text-decoration:none;color:inherit;transition:border-color .18s,transform .18s}',
      '.sum-lcard:hover{border-color:var(--line-strong);transform:translateY(-2px)}',
      '.sum-lc-top{display:flex;align-items:baseline;justify-content:space-between;gap:8px}',
      '.sum-lc-n{font-family:var(--font-dis);font-size:1.5rem;letter-spacing:.5px;color:var(--accent-2)}',
      '.sum-lc-meta{font-size:.76rem;color:var(--muted-2);font-variant-numeric:tabular-nums}',
      '.sum-lc-sub{margin:0;font-size:.85rem;color:var(--muted);line-height:1.7}',
      '.sum-lc-go{margin-top:2px;font-size:.8rem;color:var(--accent)}',
    ].join('');
    document.head.appendChild(st);
  }

  function sumInline(x) {
    return esc(x).replace(/`([^`]+)`/g, '<code class="sum-inl">$1</code>');
  }

  function sumBlockHTML(b) {
    if (b.t === 'p') return `<p>${sumInline(b.x)}</p>`;
    if (b.t === 'lbl') return `<div class="sum-lbl">${sumInline(b.x)}</div>`;
    if (b.t === 'note') return `<p class="sum-note">${sumInline(b.x)}</p>`;
    if (b.t === 'code') return `<div class="sum-code"><div class="sum-code-bar"><button class="sum-copy" type="button">نسخ</button></div><pre><code>${esc(b.x)}</code></pre></div>`;
    if (b.t === 'ul') return `<ul class="sum-ul">${b.items.map(i => `<li>${sumInline(i)}</li>`).join('')}</ul>`;
    if (b.t === 'chk') return `<ul class="sum-chk">${b.items.map(i => `<li>${sumInline(i)}</li>`).join('')}</ul>`;
    if (b.t === 'chips') return `<div class="sum-chips">${b.items.map(i => `<span class="sum-chip">${esc(i)}</span>`).join('')}</div>`;
    if (b.t === 'table') return `<table class="sum-tbl">${b.rows.map(r => `<tr><td>${esc(r[0])}</td><td>${sumInline(r[1])}</td></tr>`).join('')}</table>`;
    if (b.t === 'bar') return `<div class="sum-bar">${b.text ? `<span>${esc(b.text)}</span>` : (b.items || []).map(i => i.c ? `<b style="color:${i.c}">${esc(i.x)}</b>` : `<span>${esc(i.x)}</span>`).join('')}</div>`;
    if (b.t === 'flow') return `<div class="sum-flow">${b.nodes.map((n, i) => `${i ? '<span class="sum-arrow">→</span>' : ''}<div class="sum-node"><span class="cap">${esc(n.cap)}</span>${n.sub ? `<span class="sub">${esc(n.sub)}</span>` : ''}</div>`).join('')}</div>`;
    if (b.t === 'boxes') return `<div class="sum-boxes">${b.items.map(i => `<div class="sum-box"><div class="h">${esc(i.h)}</div><div class="v">${esc(i.v)}</div></div>`).join('')}</div>`;
    if (b.t === 'boxmodel') return `<div class="sum-bm"><span>margin</span><div class="sum-bm-b"><span>border</span><div class="sum-bm-p"><span>padding</span><div class="sum-bm-c">content</div></div></div></div>`;
    return '';
  }

  function sumWeight(p) {
    let w = 70;
    (p.blocks || []).forEach(b => {
      if (b.t === 'code') w += 30 + (String(b.x).split('\n').length * 19);
      else if (b.t === 'table') w += 12 + (b.rows.length * 26);
      else if (b.t === 'chips') w += 20 + (b.items.length * 10);
      else if (b.t === 'boxes') w += 60;
      else if (b.t === 'flow') w += 60;
      else if (b.t === 'boxmodel') w += 110;
      else if (b.t === 'ul' || b.t === 'chk') w += 14 + (b.items.length * 26);
      else if (b.t === 'bar') w += 40;
      else w += 46;
    });
    return w;
  }

  function sumColumns(panels) {
    const cols = [[], []];
    const h = [0, 0];
    panels.forEach(p => {
      const i = h[0] <= h[1] ? 0 : 1;
      cols[i].push(p);
      h[i] += sumWeight(p);
    });
    return cols;
  }

  function sumPanelHTML(p) {
    return `<article class="sum-p">
      <div class="sum-p-h"><span class="sum-p-n">${p.n}</span><h4 class="sum-p-t">${esc(p.t)}</h4>${p.en ? `<span class="sum-p-en">${esc(p.en)}</span>` : ''}</div>
      ${(p.blocks || []).map(sumBlockHTML).join('')}
    </article>`;
  }

  function renderSummaries(body, f, sumId) {
    ensureSumCSS();
    const list = (D.summaries || {})[f.id] || [];
    if (!list.length) { body.innerHTML = '<div class="sum-empty">مفيش ملخصات في المجال ده لسه.</div>'; return; }
    if (!sumId && list.length > 1) {
      body.innerHTML = `<p class="sum-intro">ملخصات المجال ده — كل واحدة نص حقيقي جوه الموقع، مقسومة أجزاء ولوحات، والكود بيتنسخ بضغطة.</p>
        <div class="sum-lcards">${list.map(s => {
          const nP = s.parts.reduce((n, p) => n + p.panels.length, 0);
          return `<a class="sum-lcard" href="#/f/${f.id}/summary/${esc(s.id)}">
            <div class="sum-lc-top"><span class="sum-lc-n">${esc(s.name)}</span><span class="sum-lc-meta">${s.parts.length} أجزاء · ${nP} لوحة</span></div>
            <p class="sum-lc-sub">${esc(s.sub)}</p>
            <span class="sum-lc-go">افتح الملخص ←</span>
          </a>`;
        }).join('')}</div>`;
      return;
    }
    const cur = list.find(s => s.id === sumId) || list[0];
    const nPanels = cur.parts.reduce((n, p) => n + p.panels.length, 0);

    body.innerHTML = `
      ${list.length > 1 ? `<div class="sum-head"><div class="sum-langs"><a class="sum-lang" href="#/f/${f.id}/summary">← كل الملخصات</a>${list.map(s => `<a class="sum-lang ${s.id === cur.id ? 'on' : ''}" href="#/f/${f.id}/summary/${esc(s.id)}">${esc(s.name)}</a>`).join('')}</div></div>` : ''}
      <p class="sum-intro">${esc(cur.name)} — ${esc(cur.sub)}. ${cur.parts.length} أجزاء و${nPanels} لوحة، كلها نص حقيقي جوه الموقع، والكود بيتنسخ بضغطة.</p>
      ${cur.parts.map(part => `
        <section class="sum-part">
          <div class="sum-part-h">
            <span class="sum-part-n">الجزء ${part.n}</span>
            <h3 class="sum-part-t">${esc(part.title)}</h3>
            <span class="meta-pill">${part.panels.length} لوحات</span>
          </div>
          <div class="sum-cols">${sumColumns(part.panels).map(col => `<div class="sum-col">${col.map(sumPanelHTML).join('')}</div>`).join('')}</div>
          <div class="sum-stack">${part.panels.map(sumPanelHTML).join('')}</div>
          ${part.take ? `<p class="sum-take">${sumInline(part.take)}</p>` : ''}
        </section>`).join('')}`;

    body.querySelectorAll('.sum-copy').forEach(btn => {
      btn.addEventListener('click', () => {
        const pre = btn.closest('.sum-code').querySelector('pre');
        const txt = pre ? pre.innerText : '';
        const done = () => { btn.textContent = 'اتنسخ ✓'; btn.classList.add('on'); setTimeout(() => { btn.textContent = 'نسخ'; btn.classList.remove('on'); }, 1500); };
        const fb = () => {
          const ta = document.createElement('textarea');
          ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); done(); } catch (e) { toast('مش قادر أنسخ'); }
          document.body.removeChild(ta);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done).catch(fb);
        else fb();
      });
    });
  }

  /* ---------- فيديوهات: فيديو المجال + فيديو كل مرحلة ---------- */
  function videosOf(f) {
    const out = [];
    if (f.featured) out.push({ label: 'أحسن فيديو تبدأ بيه في المجال', v: f.featured });
    (f.phases || []).forEach(function (p) { if (p.video) out.push({ label: p.title, v: p.video }); });
    return out;
  }

  function renderVideos(root, f) {
    const items = videosOf(f);
    if (!items.length) { root.innerHTML = `<div class="empty">مفيش فيديوهات للمجال ده لسه.</div>`; return; }
    root.innerHTML = `
      <section class="courses-block">
        <div class="sec-head"><h2>فيديوهات ${esc(f.name)}</h2><p>${items.length} فيديو · كلهم متأكدين من يوتيوب</p><div class="rule"></div></div>
        <div class="uv-grid">
          ${items.map((it, vi) => `<div class="uv-item" id="video-${vi}"><div class="uv-item__lbl">${esc(it.label)}</div>${uvVideoCard(it.v)}</div>`).join('')}
        </div>
      </section>`;
  }

  /* ---------- كورسات ---------- */
  function renderCourses(root, f) {
    if (window.VHPlaylists && window.VHPlaylists.renderCourses) { window.VHPlaylists.renderCourses(root, f); return; }
    const cs = f.courses || [];
    if (!cs.length) {
      root.innerHTML = `<div class="empty">مفيش كورسات مضافة للمجال ده لسه.</div>`;
      return;
    }
    const runs = [];
    let cIdx = 0;
    cs.forEach(c => {
      const g = c.group || '';
      const last = runs[runs.length - 1];
      if (last && last.group === g) last.items.push(c);
      else runs.push({ group: g, items: [c] });
    });
    root.innerHTML = `
      <section class="courses-block">
        <div class="sec-head"><h2>أحسن كورسات وشهادات</h2><p>${cs.length} اختيار · كلهم لينكات متأكدين منها</p><div class="rule"></div></div>
        ${runs.map(r => `${r.group ? `<div class="sec-head"><h2>${esc(r.group)}</h2><div class="rule"></div></div>` : ''}
        <div class="course-grid">
          ${r.items.map(c => courseCard(c, f, cIdx++)).join('')}
        </div>`).join('')}
      </section>`;
  }

  /* ---------- كتب (+ مكتبة المجال لو موجودة) ---------- */
  function renderBooks(root, f) {
    const bs = (f.books || []).concat(((D.langTabs || {})[f.id] || {}).books || []);
    const lib = (D.library || {})[f.id];
    const hasLib = !!(lib && (lib.books || []).length);
    if (!bs.length && !hasLib) {
      root.innerHTML = `<div class="empty">مفيش كتب للمجال ده لسه.</div>`;
      return;
    }
    const booksHTML = bs.length ? `
      <section class="books-block">
        <div class="sec-head"><h2>كتب ومراجع</h2><p>${bs.length} مرجع · أغلبهم مجاني أونلاين</p><div class="rule"></div></div>
        <div class="book-list">
          ${bs.map((b, bi) => `
            <article class="book" id="book-${bi}">
              <div class="book-head">
                <h3>${esc(b.title)}</h3>
                <span class="book-author">${esc(b.author)}</span>
              </div>
              <p>${esc(b.note)}</p>
              ${(b.chapters || []).length ? `<ol class="book-chapters">${b.chapters.map(c => `<li>${esc(c)}</li>`).join('')}</ol>` : ''}
              ${b.url
                ? `<a class="res" href="${esc(b.url)}" target="_blank" rel="noopener noreferrer">افتح المرجع</a>`
                : `<span class="pill">الملف عندك</span>`}
            </article>`).join('')}
        </div>
      </section>` : '';
    root.innerHTML = booksHTML + (hasLib ? '<div id="libSlot"></div>' : '');
    if (hasLib) renderLibrary(document.getElementById('libSlot'), f);
  }

  /* ---------- ملفات ---------- */
  function renderFiles(root, f) {
    const fl = f.files || [];
    if (!fl.length) { root.innerHTML = `<div class="empty">مفيش ملفات للمجال ده لسه.</div>`; return; }
    root.innerHTML = `
      <section class="books-block">
        <div class="sec-head"><h2>ملفات ${esc(f.name)}</h2><p>${fl.length} ملف</p><div class="rule"></div></div>
        <div class="book-list">
          ${fl.map((x, i) => `
            <article class="book" data-file="${i}">
              <div class="book-head">
                <h3>${esc(x.title || x.filename || 'ملف')}</h3>
                <span class="book-author">${esc(x.filename || '')}</span>
              </div>
              ${x.note ? `<p>${esc(x.note)}</p>` : ''}
              ${x.url
                ? `<a class="res" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">افتح الملف</a>`
                : (x.body ? `<button class="btn" type="button" data-dl="${i}">تحميل</button>` : '')}
            </article>`).join('')}
        </div>
      </section>`;
    root.querySelectorAll('[data-dl]').forEach(btn => {
      btn.addEventListener('click', () => {
        const x = fl[Number(btn.dataset.dl)];
        download(x.filename || (f.id + '-file.txt'), x.body || '');
      });
    });
  }

  /* ---------- أدوات الأمن الجديدة (ملف JSON لوحده) ---------- */
  /* القايمة بتتقرا من assets/cyber-tools.json وبتتضاف لمرحلة «أدوات بتطلع كل يوم»
     قبل الرسم. التحديث بعد كده = رفع الملف لوحده، من غير ما تلمس data.js.
     لو الـfetch فشل، المرحلة بتفضل زي ما هي في data.js ومفيش أي أثر للخطأ. */
  const CTOOLS_URL = '/assets/cyber-tools.json';
  const CTOOLS_CACHE = 'vh-cyber-tools-v1';
  const CTOOLS_PHASE = 'أدوات بتطلع كل يوم';
  let ctoolsTried = false;

  function mergeCyberTools(list) {
    const f = fieldById('cyber');
    if (!f || !list || !list.length) return false;
    const pi = (f.phases || []).findIndex(p => p.title === CTOOLS_PHASE);
    if (pi < 0) return false;
    const ph = f.phases[pi];
    ph.steps = ph.steps || [];
    let added = false;
    list.forEach(it => {
      if (!it || !it.title) return;
      if (ph.steps.some(s => s.title === it.title)) return;
      const st = {
        id: 'cyber:tools:' + it.title,
        title: it.title,
        desc: it.desc || '',
        time: it.time || 'أداة',
        links: (it.links || []).filter(l => l && l.url),
        fieldId: 'cyber',
        phaseTitle: ph.title,
        phaseIndex: pi,
        order: ph.steps.length
      };
      if (it.lines && it.lines.length) st.explain = { lines: it.lines };
      ph.steps.push(st);
      added = true;
    });
    return added;
  }

  function loadCyberTools() {
    if (ctoolsTried) return;
    ctoolsTried = true;
    const apply = (json) => {
      const list = json && (json.tools || json.items);
      if (!list || !list.length) return;
      if (!mergeCyberTools(list)) return;
      if (location.hash.indexOf('#/f/cyber') === 0) {
        /* إعادة رسم الصفحة بعد ما القايمة توصل — من غير ما الصفحة ترجع لفوق */
        const y = window.scrollY;
        const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
        renderField('cyber', parts[2] || 'roadmap', parts[3] ? decodeURIComponent(parts[3]) : null);
        window.scrollTo({ top: y, behavior: 'auto' });
      }
    };
    fetch(CTOOLS_URL, { cache: 'no-store' })
      .then(r => (r && r.ok ? r.json() : null))
      .then(json => {
        if (json) { apply(json); return; }
        throw new Error('no json');
      })
      .catch(() => {
        if (typeof caches === 'undefined' || !caches.open) return;
        caches.open(CTOOLS_CACHE).then(c => c.match(CTOOLS_URL)).then(hit => (hit ? hit.json() : null)).then(apply).catch(() => {});
      });
  }

  /* ---------- ملفات بيانات مجال الأمن السيبراني (كورسات · كتب · ملاحظات · فرص) ---------- */
  /* نفس نمط cyber-tools.json و cyber-news.json: كل ملف بيتقرا لوحده، واللي جواه
     بيتضاف على محتوى data.js من غير ما يمسحه (المطابقة بالرابط أو الاسم).
     لو الـfetch فشل بنجرّب آخر نسخة محفوظة في الكاش، ولو مفيش كاش الصفحة بتفضل
     زي ما هي في data.js من غير أي رسالة خطأ. التحديث = رفع ملف الـjson بس. */
  const CYBER_DATA_FILES = [
    { key: 'courses', url: '/assets/cyber-courses.json', cache: 'vh-cyber-courses-v1' },
    { key: 'books', url: '/assets/cyber-books.json', cache: 'vh-cyber-books-v1' },
    { key: 'notes', url: '/assets/cyber-notes.json', cache: 'vh-cyber-notes-v1' },
    { key: 'opps', url: '/assets/cyber-opportunities.json', cache: 'vh-cyber-opps-v1' }
  ];
  const cyberAssets = { courses: [], books: [], notes: [], opps: [] };
  let cyberDataPending = CYBER_DATA_FILES.length;
  let cyberDataChanged = false;

  function cyberMerge(key, list) {
    const f = fieldById('cyber');
    if (!f || !Array.isArray(list) || !list.length) return false;
    let added = false;
    if (key === 'opps') {
      const clean = list.filter(o => o && o.title && o.apply_url);
      if (clean.length !== cyberAssets.opps.length) added = true;
      cyberAssets.opps = clean;
      return added;
    }
    if (key === 'courses') {
      f.courses = f.courses || [];
      list.forEach(c => {
        if (!c || !c.name || !c.url) return;
        if (f.courses.some(x => x && (x.url === c.url || x.name === c.name))) return;
        f.courses.push({
          name: c.name,
          provider: c.provider || '',
          url: c.url,
          price: c.price || '',
          cert: !!c.cert,
          note: c.note || '',
          group: c.group || 'كورسات مضافة'
        });
        added = true;
      });
    } else if (key === 'books') {
      f.books = f.books || [];
      list.forEach(b => {
        if (!b || !b.title || !b.url) return;
        if (f.books.some(x => x && (x.url === b.url || x.title === b.title))) return;
        f.books.push({
          title: b.title,
          author: b.author || '',
          url: b.url,
          note: b.note || '',
          free: b.free !== false,
          chapters: Array.isArray(b.chapters) ? b.chapters : []
        });
        added = true;
      });
    } else if (key === 'notes') {
      f.tips = f.tips || [];
      list.forEach(t => {
        const txt = typeof t === 'string' ? t : (t && t.text);
        if (!txt) return;
        const has = f.tips.some(x => (typeof x === 'string' ? x : (x && x.text)) === txt);
        if (has) return;
        f.tips.push(typeof t === 'string' ? t : { text: txt, source: t.source || '', url: t.url || '' });
        added = true;
      });
    }
    return added;
  }

  function cyberCachePut(file, json) {
    try {
      if (!window.caches) return;
      caches.open(file.cache)
        .then(c => c.put(file.url, new Response(JSON.stringify(json), { headers: { 'Content-Type': 'application/json; charset=utf-8' } })))
        .catch(() => {});
    } catch (e) {}
  }

  function cyberCacheGet(file) {
    if (!window.caches) return Promise.resolve(null);
    return caches.match(file.url, { ignoreSearch: true }).then(r => (r ? r.json() : null)).catch(() => null);
  }

  /* إعادة رسم صفحة المجال بعد ما البيانات توصل، من غير ما الصفحة ترجع لفوق
     ولا تقاطع حد بيكتب في تاب الملاحظات */
  function cyberRedraw() {
    if (location.hash.indexOf('#/f/cyber') !== 0) return;
    const ae = document.activeElement;
    if (ae && (ae.tagName === 'TEXTAREA' || ae.tagName === 'INPUT')) return;
    const y = window.scrollY;
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    renderField('cyber', parts[2] || 'roadmap', parts[3] ? decodeURIComponent(parts[3]) : null);
    window.scrollTo({ top: y, behavior: 'auto' });
  }

  function loadCyberAssets() {
    CYBER_DATA_FILES.forEach(function (file) {
      const apply = function (json) {
        if (!json) return;
        const list = json[file.key === 'opps' ? 'opportunities' : file.key];
        if (!list || !list.length) return;
        if (cyberMerge(file.key, list)) cyberDataChanged = true;
      };
      const settle = function () {
        cyberDataPending--;
        if (cyberDataPending <= 0 && cyberDataChanged) cyberRedraw();
      };
      fetch(file.url, { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
        .then(function (json) { cyberCachePut(file, json); apply(json); })
        .catch(function () { return cyberCacheGet(file).then(apply); })
        .then(settle, settle);
    });
  }

  /* ---------- تاب الفرص (فرص ومسابقات مجال الأمن السيبراني) ---------- */
  const OPP_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function oppDate(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return '';
    const mo = OPP_MONTHS[parseInt(m[2], 10) - 1];
    return mo ? (parseInt(m[3], 10) + ' ' + mo + ' ' + m[1]) : '';
  }
  function oppCard(o) {
    const kind = String(o.kind || '').trim();
    const chip = kind
      ? '<span style="font-size:.72rem;padding:3px 9px;border-radius:999px;border:1px solid rgba(128,128,128,.4);white-space:nowrap">' + esc(kind) + '</span>'
      : '';
    const meta = [o.mode, o.deadline ? 'آخر ميعاد ' + oppDate(o.deadline) : ''].filter(Boolean).join(' · ');
    return ''
      + '<article dir="rtl" style="border:1px solid rgba(128,128,128,.22);border-radius:14px;padding:14px 16px;background:rgba(128,128,128,.05);min-width:0;overflow-wrap:anywhere;display:flex;flex-direction:column;gap:8px">'
      +   '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">'
      +     '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' + chip
      +       (o.status ? '<span style="font-size:.72rem;opacity:.65">' + esc(o.status) + '</span>' : '')
      +     '</div>'
      +     (meta ? '<span style="font-size:.72rem;opacity:.62;text-align:end">' + esc(meta) + '</span>' : '')
      +   '</div>'
      +   '<h3 style="margin:0;font-size:1rem;line-height:1.65">' + esc(o.title) + '</h3>'
      +   (o.org ? '<p style="margin:0;font-size:.8rem;opacity:.7">' + esc(o.org) + '</p>' : '')
      +   (o.desc ? '<p style="margin:0;font-size:.86rem;line-height:1.85;opacity:.92">' + esc(o.desc) + '</p>' : '')
      +   (o.who ? '<p style="margin:0;font-size:.82rem;line-height:1.8;opacity:.8"><b style="opacity:.7;font-weight:600">مين ينفع:</b> ' + esc(o.who) + '</p>' : '')
      +   (o.apply_url ? '<a class="res" style="align-self:flex-start;margin-top:2px" href="' + esc(o.apply_url) + '" target="_blank" rel="noopener noreferrer">' + esc(o.source_name || 'الصفحة الرسمية') + ' ←</a>' : '')
      + '</article>';
  }
  function renderOpportunities(root, f) {
    root.innerHTML = ''
      + '<section class="courses-block">'
      +   '<div class="sec-head"><h2>فرص ومسابقات</h2><p id="oppState"></p><div class="rule"></div></div>'
      +   '<div id="oppGrid" style="display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(440px,100%),1fr))"></div>'
      + '</section>';
    const grid = document.getElementById('oppGrid');
    const state = document.getElementById('oppState');
    if (!grid || !state) return;
    const items = (cyberAssets.opps || []).filter(o => o && o.title);
    if (!items.length) {
      state.textContent = 'التحديث القادم قريب';
      grid.innerHTML = '<div dir="rtl" style="grid-column:1/-1;border:1px dashed rgba(128,128,128,.35);border-radius:14px;padding:24px 18px;text-align:center">'
        + '<div style="font-size:.88rem;opacity:.8;line-height:1.9">القسم بيقرا ملف الفرص أول ما يتفتح. أول ما ينزل تحديث جديد هيظهر هنا لوحده.</div>'
        + '</div>';
      return;
    }
    state.textContent = items.length + ' فرصة · كلها بلينك رسمي';
    grid.innerHTML = items.map(oppCard).join('');
  }

  /* ---------- تاب المكتبة (كتب بغلافها + مرجع مجاني لكل كتاب) ---------- */
  const LIB_ORD = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن'];
  function ensureLibCSS() {
    if (document.getElementById('libCSS')) return;
    const st = document.createElement('style');
    st.id = 'libCSS';
    st.textContent = [
      '.lib-intro{font-size:.88rem;color:var(--muted);line-height:1.9;margin:0 0 18px;max-width:820px;text-align:start}',
      '.lib-list{display:flex;flex-direction:column;gap:14px;max-width:1000px}',
      '.lib-card{display:flex;gap:16px;align-items:flex-start;border:1px solid var(--line);border-radius:18px;background:var(--panel);padding:14px}',
      '.lib-cover{flex:0 0 150px;width:150px;border-radius:12px;overflow:hidden;border:1px solid var(--line-strong);background:#070b0e;box-shadow:0 10px 26px rgba(0,0,0,.45);display:block}',
      '.lib-cover img{display:block;width:100%;height:auto}',
      '.lib-body{flex:1;min-width:0}',
      '.lib-num{font-family:var(--font-mono);font-size:10.5px;color:var(--accent);letter-spacing:.08em}',
      '.lib-title{margin:4px 0 2px;font-size:1.05rem;font-weight:800;line-height:1.5}',
      '.lib-sub{font-size:.79rem;color:var(--muted);line-height:1.7}',
      '.lib-desc{font-size:.89rem;line-height:1.95;margin:9px 0;color:var(--text);text-align:start}',
      '.lib-learn{list-style:none;margin:0 0 12px;padding:0;display:flex;flex-direction:column;gap:5px}',
      '.lib-learn li{font-size:.84rem;line-height:1.75;color:var(--text);display:flex;gap:7px;align-items:flex-start}',
      '.lib-learn li:before{content:"✓";color:var(--ok);font-weight:800;flex:0 0 auto}',
      '.lib-acts{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
      '.lib-lbl{font-size:.76rem;color:var(--muted-2)}',
      '.lib-btn{padding:7px 13px;border-radius:10px;border:1px solid var(--line-strong);background:var(--accent-soft);color:var(--accent);font:inherit;font-size:.82rem;font-weight:700;text-decoration:none;line-height:1.5}',
      '.lib-btn.alt{background:transparent;color:var(--muted)}',
      '.lib-src{margin-top:16px;font-size:.8rem;color:var(--muted);line-height:1.8}',
      '.lib-src a{color:var(--accent)}',
      '@media(max-width:560px){.lib-card{gap:12px;padding:12px}.lib-cover{flex:0 0 96px;width:96px}.lib-title{font-size:.98rem}}'
    ].join('');
    document.head.appendChild(st);
  }
  function renderLibrary(root, f) {
    const lib = (D.library || {})[f.id];
    const books = (lib && lib.books) || [];
    if (!books.length) { root.innerHTML = '<div class="empty">مفيش مكتبة للمجال ده لسه.</div>'; return; }
    ensureLibCSS();
    const cards = books.map(function (b) {
      const refs = b.refs || [];
      const first = refs[0] ? refs[0].url : '';
      return ''
        + '<article class="lib-card">'
        +   '<a class="lib-cover" href="' + esc(first) + '" target="_blank" rel="noopener noreferrer">'
        +     '<img src="' + esc(b.cover) + '" alt="غلاف كتاب ' + esc(b.title) + '" loading="lazy" width="445" height="583">'
        +   '</a>'
        +   '<div class="lib-body">'
        +     '<div class="lib-num">الكتاب ' + esc(LIB_ORD[b.n] || b.n) + '</div>'
        +     '<h3 class="lib-title">' + esc(b.title) + '</h3>'
        +     '<div class="lib-sub">' + esc(b.sub) + '</div>'
        +     '<p class="lib-desc">' + esc(b.desc) + '</p>'
        +     '<ul class="lib-learn">' + (b.learn || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'
        +     '<div class="lib-acts">'
        +       '<span class="lib-lbl">مرجع مجاني على نفس الموضوع:</span>'
        +       refs.map(function (r, i) {
                  return '<a class="lib-btn' + (i ? ' alt' : '') + '" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' + esc(r.name) + ' \u2190</a>';
                }).join('')
        +     '</div>'
        +   '</div>'
        + '</article>';
    }).join('');
    root.innerHTML = ''
      + '<section class="courses-block">'
      +   '<div class="sec-head"><h2>' + esc(lib.title || 'المكتبة') + '</h2><p>' + esc(lib.sub || '') + '</p><div class="rule"></div></div>'
      +   (lib.intro ? '<p class="lib-intro">' + esc(lib.intro) + '</p>' : '')
      +   '<div class="lib-list">' + cards + '</div>'
      +   (lib.source ? '<p class="lib-src">الكتب من إصدار منصة <a href="' + esc(lib.source.url) + '" target="_blank" rel="noopener noreferrer">' + esc(lib.source.name) + '</a>.</p>' : '')
      + '</section>';
  }

  /* ---------- تاب أخبار وثغرات — «أرشيف» ---------- */
  /* بيقرا assets/cyber-news.json زي الأول (نفس الشكل، مفيش تغيير في الملف).
     الشكل: جدول كثيف بالشهور + بانل تفاصيل جنبه (على الموبايل bottom sheet).
     القصة المتكررة (نفس المنتج + نفس اليوم + نفس النوع) = صف واحد، وأرقام الـ CVE كلها في البانل.
     الوصف الإنجليزي مش جوه الصفحة — سطر عربي واحد، والتفاصيل الكاملة في لينك المصدر. */
  const NEWS_URL = '/assets/cyber-news.json';
  const NEWS_CACHE = 'vh-news-v3';
  const NEWS_FIRST = 50;
  const NEWS_PAGE = 50;
  const NW_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const NW_CWE = {
    'CWE-77': 'تنفيذ أوامر', 'CWE-78': 'تنفيذ أوامر عن بُعد', 'CWE-88': 'تنفيذ أوامر',
    'CWE-94': 'تنفيذ كود', 'CWE-95': 'تنفيذ كود', 'CWE-502': 'كود غير موثوق',
    'CWE-89': 'حقن SQL', 'CWE-79': 'حقن XSS', 'CWE-611': 'XXE', 'CWE-918': 'SSRF',
    'CWE-22': 'تلاعب في مسارات الملفات', 'CWE-23': 'تلاعب في مسارات الملفات', 'CWE-73': 'تلاعب في مسارات الملفات',
    'CWE-285': 'تخطّي صلاحيات', 'CWE-862': 'غياب تحقق صلاحيات', 'CWE-863': 'تخطّي صلاحيات',
    'CWE-288': 'تخطّي تسجيل الدخول', 'CWE-287': 'تخطّي تحقق الهوية', 'CWE-306': 'دخول من غير باسورد',
    'CWE-259': 'باسورد ثابت في الكود', 'CWE-798': 'باسورد ثابت في الكود', 'CWE-321': 'مفتاح تشفير ثابت',
    'CWE-200': 'تسريب بيانات', 'CWE-209': 'تسريب معلومات', 'CWE-532': 'تسريب في السجلات',
    'CWE-640': 'استعادة باسورد ضعيفة', 'CWE-352': 'CSRF', 'CWE-434': 'رفع ملفات خطيرة',
    'CWE-119': 'تجاوز حدود الذاكرة', 'CWE-787': 'تجاوز حدود الذاكرة', 'CWE-416': 'استخدام بعد التحرير',
    'CWE-476': 'انهيار بسبب قيمة فاضية', 'CWE-125': 'قراءة خارج حدود الذاكرة'
  };
  const nwDate = (iso) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return String(iso || '');
    const mo = NW_MONTHS[parseInt(m[2], 10) - 1];
    return mo ? (parseInt(m[3], 10) + ' ' + mo + ' ' + m[1]) : String(iso);
  };
  const nwShort = (iso) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return String(iso || '');
    const mo = NW_MONTHS[parseInt(m[2], 10) - 1];
    return mo ? (parseInt(m[3], 10) + ' ' + mo) : String(iso);
  };
  const nwMonth = (iso) => {
    const m = /^(\d{4})-(\d{2})/.exec(String(iso || ''));
    if (!m) return '';
    const mo = NW_MONTHS[parseInt(m[2], 10) - 1];
    return mo ? (mo + ' ' + m[1]) : '';
  };
  const nwYearOf = (iso) => (/^(\d{4})/.exec(String(iso || '')) || [])[1] || '';
  function nwFmt(v) {
    return String(v == null ? '' : v).split('`').map(function (part, i) {
      return i % 2 ? '<span dir="ltr" class="nw-mono">' + esc(part) + '</span>' : esc(part);
    }).join('');
  }
  const nwCwes = (it) => (String(it.problem || '') + ' ' + String(it.title || '') + ' ' + String(it.affected || '')).match(/CWE-\d+/g) || [];
  function nwProd(it) {
    const p = String(it.product || '').trim();
    if (p) return p;
    const m = /\b(?:in|for)\s+([A-Z][\w.@'\/-]*(?:\s+[A-Z][\w.@'\/-]*){0,3})\s+(?:up to|before|versions?|through|at|prior)\b/.exec(String(it.problem || ''));
    if (m && m[1] && m[1].length < 60) return m[1];
    return it.cve ? String(it.cve) : 'ثغرة NVD';
  }
  function nwType(it) {
    if (it.kind === 'news') return 'خبر';
    const list = nwCwes(it);
    for (let i = 0; i < list.length; i++) if (NW_CWE[list[i]]) return NW_CWE[list[i]];
    return 'ثغرة';
  }
  function nwLine(it) {
    const given = it.line || it.summary || it.one_liner;
    if (given) return String(given);
    const t = nwType(it);
    if (t !== 'ثغرة' && t !== 'خبر') return t;
    const ar = String(it.problem || '').split('الوصف الرسمي')[0]
      .replace(/`[^`]*`/g, ' ')
      .replace(/NVD سجلتها بدرجة [\d.]+ من 10 \((?:CRITICAL|HIGH|MEDIUM|LOW)\)\.?/g, ' ')
      .replace(/(?:نوع المشكلة|النسخ المتأثرة|المنتجات المتأثرة)\s*:?/g, ' ')
      .replace(/[.،,]+\s*$/, '')
      .replace(/\s+/g, ' ')
      .replace(/^[\s،,]+|[\s،,]+$/g, '')
      .replace(/\s+و$/, '')
      .trim();
    if (((ar.match(/[\u0621-\u064A]/g) || []).length) >= 3) return ar;
    return 'ثغرة في ' + nwProd(it);
  }
  function nwWhy(it) {
    const out = [];
    const sc = Number(it.score) || 0;
    const kev = it.kev === true || /KEV|مستغلة فعلًا/.test(String(it.title || '') + String(it.problem || ''));
    if (kev) out.push('مستغلة فعلًا في الهجوم');
    if (sc >= 9.8) out.push('أقصى درجة خطورة');
    else if (sc >= 9) out.push('خطورة عالية جدًا');
    else if (sc >= 7) out.push('خطورة عالية');
    if (!out.length) {
      const t = nwType(it);
      if (t) out.push(t);
    }
    return out.join(' · ');
  }
  const nwSevCls = (sev) => sev === 'متوسط' ? 'mid' : (sev === 'منخفض' ? 'low' : 'high');
  const nwKey = (it) => String(nwProd(it) || '').toLowerCase().replace(/\s+/g, ' ').trim()
    + '|' + String(it.date || '') + '|' + nwType(it);
  const nwIsKev = (it) => it.kev === true || /KEV|مستغلة فعلًا/.test(String(it.title || '') + String(it.problem || ''));
  const nwSrcName = (it) => String(it.source_name || 'المصدر').split('—')[0].trim();

  function renderNews(root, f) {
    root.innerHTML = ''
      + '<section class="courses-block nw-shell">'
      +   '<div class="sec-head"><h2>أرشيف الثغرات والأخبار</h2><p id="nwState">بيتم التحميل…</p><div class="rule"></div></div>'
      +   '<div class="nw-arch">'
      +     '<section class="nw-panel">'
      +       '<div id="nwBar" class="nw-bar"></div>'
      +       '<div id="nwTable" class="nw-table"></div>'
      +       '<div id="nwMore" class="nw-more"></div>'
      +     '</section>'
      +     '<div class="nw-side">'
      +       '<aside class="nw-panel nw-det" id="nwDet"></aside>'
      +       '<aside class="nw-panel nw-srcs" id="nwSources"></aside>'
      +     '</div>'
      +   '</div>'
      + '</section>'
      + '<div class="nw-scrim" id="nwScrim"></div>';

    const barEl = document.getElementById('nwBar');
    const tableEl = document.getElementById('nwTable');
    const moreEl = document.getElementById('nwMore');
    const stateEl = document.getElementById('nwState');
    const detEl = document.getElementById('nwDet');
    const srcEl = document.getElementById('nwSources');
    const scrimEl = document.getElementById('nwScrim');
    if (!tableEl || !detEl) return;

    let ALL = [], GROUPS = [], YEARS = [], SEL = '';
    let shown = NEWS_FIRST;
    const F = { q: '', sev: 'all', kev: false, year: '' };
    const hash = location.hash || '';
    const qIndex = hash.indexOf('?');
    const params = new URLSearchParams(qIndex >= 0 ? hash.slice(qIndex + 1) : '');
    if (params.get('q')) F.q = params.get('q');
    const yearFromHash = (/^#\/f\/[^/]+\/news\/(\d{4})\b/.exec(hash) || [])[1] || '';
    if (yearFromHash) F.year = yearFromHash;
    const wantOpen = params.get('open') || '';
    let sheetOpen = params.get('sheet') === '1';

    const openSheet = (on) => {
      sheetOpen = on;
      detEl.classList.toggle('expanded', on);
      if (scrimEl) scrimEl.classList.toggle('on', on);
    };
    if (scrimEl) scrimEl.addEventListener('click', () => openSheet(false));

    const chip = (key, label, count, on) => ''
      + '<button type="button" class="nw-chip' + (on ? ' on' : '') + '" data-f="' + key + '">'
      + esc(label) + (count != null ? '<b>' + count + '</b>' : '') + '</button>';

    const paintBar = () => {
      const sevCount = { 'عالي': 0, 'متوسط': 0, 'منخفض': 0 };
      GROUPS.forEach(g => { if (sevCount[g.main.severity] != null) sevCount[g.main.severity]++; });
      let years = '<option value="">كل السنين</option>';
      YEARS.forEach(y => { years += '<option value="' + y.year + '"' + (F.year === y.year ? ' selected' : '') + '>' + y.year + ' (' + y.count + ')</option>'; });
      barEl.innerHTML = ''
        + '<label class="nw-search"><span>⌕</span><input id="nwQ" type="search" placeholder="دوّر: منتج، رقم CVE، نوع المشكلة…" value="' + esc(F.q) + '"></label>'
        + '<div class="nw-seg">'
        +   chip('all', 'الكل', GROUPS.length, F.sev === 'all')
        +   chip('عالي', 'عالي', sevCount['عالي'], F.sev === 'عالي')
        +   chip('متوسط', 'متوسط', sevCount['متوسط'], F.sev === 'متوسط')
        +   (sevCount['منخفض'] ? chip('منخفض', 'منخفض', sevCount['منخفض'], F.sev === 'منخفض') : '')
        + '</div>'
        + chip('kev', 'KEV فقط', null, F.kev)
        + '<select id="nwYear" class="nw-year" aria-label="فلتر السنة">' + years + '</select>';
      const q = document.getElementById('nwQ');
      if (q) q.addEventListener('input', () => { F.q = q.value.trim(); shown = NEWS_FIRST; paintTable(); });
      Array.prototype.forEach.call(barEl.querySelectorAll('.nw-chip[data-f]'), (btn) => {
        btn.addEventListener('click', () => {
          const k = btn.getAttribute('data-f');
          if (k === 'kev') F.kev = !F.kev; else F.sev = k;
          shown = NEWS_FIRST;
          paintBar();
          paintTable();
        });
      });
      const sel = document.getElementById('nwYear');
      if (sel) sel.addEventListener('change', () => { F.year = sel.value; shown = NEWS_FIRST; paintTable(); });
    };

    const matches = (it) => {
      if (F.sev !== 'all' && it.severity !== F.sev) return false;
      if (F.kev && !nwIsKev(it)) return false;
      if (F.year && nwYearOf(it.date) !== F.year) return false;
      if (F.q) {
        const q = F.q.toLowerCase();
        const hay = (String(it.product || '') + ' ' + String(it.cve || '') + ' ' + String(it.title || '') + ' '
          + String(it.problem || '') + ' ' + String(it.affected || '') + ' ' + (it.cves || []).join(' ')).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    };

    const detail = (g) => {
      if (!g) { detEl.innerHTML = ''; return; }
      const it = g.main;
      const ids = g.items.map(x => x.cve).filter(Boolean);
      const cwe = nwCwes(it).filter((v, i, a) => a.indexOf(v) === i).slice(0, 4);
      detEl.innerHTML = ''
        + '<div class="nw-det-head">'
        +   '<div class="nw-k">الثغرة المختارة</div>'
        +   '<div class="nw-det-meta">'
        +     '<span class="nw-sev ' + nwSevCls(it.severity) + '">' + esc(it.severity || 'ثغرة') + ' · ' + (Number(it.score) || '—') + '</span>'
        +     (nwIsKev(it) ? '<span class="nw-tag kev">مستغلة فعلًا</span>' : '')
        +     '<span class="nw-date">' + esc(nwDate(it.date)) + '</span>'
        +   '</div>'
        +   '<h3>' + esc(nwProd(it)) + '</h3>'
        +   '<p class="nw-det-line">' + esc(nwLine(it)) + '</p>'
        + '</div>'
        + '<div class="nw-det-body">'
        +   (ids.length > 1 ? '<div class="nw-cves">'
        +       ids.map((id, i) => '<div class="nw-cve-row"><span class="nw-mono" dir="ltr">' + esc(id) + '</span><em>' + (i === 0 ? 'الأحدث' : 'نفس القصة') + '</em></div>').join('')
        +       '<div class="nw-cves-note">' + ids.length + ' ثغرة لنفس المنتج ونفس اليوم — بيتعرضوا كسطر واحد.</div>'
        +     '</div>' : '')
        +   (nwWhy(it) ? '<div class="nw-f"><b>ليه يهمك</b>' + esc(nwWhy(it)) + '</div>' : '')
        +   (it.affected ? '<div class="nw-f"><b>مين متأثر</b>' + nwFmt(it.affected) + '</div>' : '')
        +   (it.action ? '<div class="nw-f"><b>تعمل إيه</b>' + nwFmt(it.action) + '</div>' : '')
        +   (cwe.length ? '<div class="nw-tags">' + cwe.map(c => '<span class="nw-tag nw-mono" dir="ltr">' + esc(c) + '</span>').join('') + '</div>' : '')
        + '</div>'
        + '<div class="nw-det-foot">'
        +   (it.source_url ? '<a class="nw-btn" href="' + esc(it.source_url) + '" target="_blank" rel="noopener noreferrer">افتح ' + esc(nwSrcName(it)) + ' ←</a>' : '')
        +   '<span class="nw-hint">الوصف الإنجليزي الكامل مش جوه الكارت — في صفحة المصدر.</span>'
        + '</div>';
      const head = detEl.querySelector('.nw-det-head');
      if (head) head.addEventListener('click', () => { if (window.matchMedia('(max-width:980px)').matches) openSheet(!sheetOpen); });
    };

    const paintTable = () => {
      const filtered = GROUPS.filter(g => g.items.some(matches));
      if (!filtered.length) {
        tableEl.innerHTML = '<div class="nw-empty"><b>مفيش نتيجة للفلتر ده</b>'
          + '<span>جرّب اسم المنتج بالإنجليزي، أو رقم CVE، أو شيل الفلاتر.</span>'
          + '<button type="button" class="nw-chip" id="nwReset">امسح الفلاتر</button></div>';
        moreEl.innerHTML = '';
        detail(null);
        const rs = document.getElementById('nwReset');
        if (rs) rs.addEventListener('click', () => {
          F.q = ''; F.sev = 'all'; F.kev = false; F.year = ''; shown = NEWS_FIRST;
          paintBar(); paintTable();
        });
        return;
      }
      if (!filtered.some(g => g.key === SEL)) SEL = filtered[0].key;
      const page = filtered.slice(0, shown);
      let out = '<div class="nw-th"><span>الخطورة</span><span>الثغرة</span><span>الوسوم</span><span>التاريخ</span><span>المعرّف</span></div>';
      let lastMonth = '';
      page.forEach(g => {
        const it = g.main;
        const m = nwMonth(it.date);
        if (m && m !== lastMonth) {
          lastMonth = m;
          const n = filtered.filter(x => nwMonth(x.main.date) === m).length;
          out += '<div class="nw-month"><b>' + esc(m) + '</b><i></i><span>' + n + '</span></div>';
        }
        const dup = g.items.length;
        out += '<div class="nw-tr ' + nwSevCls(it.severity) + (g.key === SEL ? ' sel' : '') + '" data-key="' + esc(g.key) + '">'
          + '<span class="nw-c1"><i></i><b>' + (Number(it.score) || '—') + '</b></span>'
          + '<span class="nw-c2"><span class="nw-prod">' + esc(nwProd(it)) + '</span><small>' + esc(nwLine(it)) + '</small></span>'
          + '<span class="nw-c3">'
          +   (nwIsKev(it) ? '<span class="nw-tag kev">KEV</span>' : '')
          +   (nwType(it) !== 'ثغرة' && nwType(it) !== 'خبر' && nwLine(it) !== nwType(it) ? '<span class="nw-tag">' + esc(nwType(it)) + '</span>' : '')
          +   (dup > 1 ? '<span class="nw-dup">+' + (dup - 1) + '</span>' : '')
          + '</span>'
          + '<span class="nw-c4">' + esc(nwShort(it.date)) + '</span>'
          + '<span class="nw-c5 nw-mono" dir="ltr">' + esc(String(it.cve || '').replace(/^CVE-/, '')) + '</span>'
          + '</div>';
      });
      tableEl.innerHTML = out;
      Array.prototype.forEach.call(tableEl.querySelectorAll('.nw-tr'), (row) => {
        row.addEventListener('click', () => {
          SEL = row.getAttribute('data-key');
          Array.prototype.forEach.call(tableEl.querySelectorAll('.nw-tr'), r => r.classList.remove('sel'));
          row.classList.add('sel');
          const g = GROUPS.filter(x => x.key === SEL)[0];
          detail(g);
          if (window.matchMedia('(max-width:980px)').matches) openSheet(true);
        });
      });
      moreEl.innerHTML = shown < filtered.length
        ? '<button type="button" class="nw-more-btn" id="nwMoreBtn">اعرض ' + Math.min(NEWS_PAGE, filtered.length - shown) + ' كمان · ' + shown + ' من ' + filtered.length + '</button>'
        : '<span class="nw-end">وصلت لآخر ' + filtered.length + ' · مفيش أقدم من كده</span>';
      const mb = document.getElementById('nwMoreBtn');
      if (mb) mb.addEventListener('click', () => { shown += NEWS_PAGE; paintTable(); });
      detail(GROUPS.filter(x => x.key === SEL)[0]);
    };

    const paintSources = (sources) => {
      const list = (sources && sources.length) ? sources : [
        { name: 'CISA KEV', note: 'الثغرات المستغلة فعلًا', url: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog' },
        { name: 'NVD', note: 'درجات CVSS والوصف الرسمي', url: 'https://nvd.nist.gov/' },
        { name: 'MSRC', note: 'تحديثات مايكروسوفت', url: 'https://msrc.microsoft.com/update-guide' },
        { name: 'The Hacker News', note: 'أخبار الهجمات', url: 'https://thehackernews.com/' },
        { name: 'GitHub Advisory', note: 'حزم ومكتبات', url: 'https://github.com/advisories' }
      ];
      srcEl.innerHTML = '<div class="nw-srcs-head">مصادر بتتابع منها</div>'
        + list.map(s => '<a class="nw-src-row" href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">'
          + '<span>' + esc(s.name) + '</span><small>' + esc(s.note || '') + '</small><em>↗</em></a>').join('');
    };

    const paint = (j, fromCache) => {
      const raw = ((j && j.items) || []).filter(it => it && (it.title || it.product) && it.date);
      if (!raw.length) {
        stateEl.textContent = 'التحديث القادم قريب';
        tableEl.innerHTML = '<div class="nw-empty"><b>القسم بيقرا ملف الأخبار أول ما يتفتح</b>'
          + '<span>أول ما ينزل تحديث جديد هيظهر هنا لوحده.</span></div>';
        return;
      }
      raw.sort((a, b) => String(b.date).localeCompare(String(a.date)) || (Number(b.score) || 0) - (Number(a.score) || 0));
      ALL = raw;
      const map = new Map();
      raw.forEach(it => {
        const k = nwKey(it);
        if (!map.has(k)) map.set(k, { key: k, main: it, items: [it] });
        else {
          const g = map.get(k);
          g.items.push(it);
          if ((Number(it.score) || 0) > (Number(g.main.score) || 0)) g.main = it;
        }
      });
      GROUPS = Array.from(map.values());
      const yearMap = new Map();
      GROUPS.forEach(g => { const y = nwYearOf(g.main.date); if (y) yearMap.set(y, (yearMap.get(y) || 0) + 1); });
      YEARS = Array.from(yearMap.entries()).map(e => ({ year: e[0], count: e[1] }))
        .filter(y => /^\d{4}$/.test(y.year))
        .sort((a, b) => b.year.localeCompare(a.year));
      if (F.year && !YEARS.some(y => y.year === F.year)) F.year = '';
      const oldest = YEARS.length ? YEARS[YEARS.length - 1].year : '';
      stateEl.textContent = (j.updated ? 'آخر تحديث ' + nwDate(j.updated) + ' · ' : '')
        + raw.length + ' ثغرة وخبر محفوظين'
        + (oldest && YEARS[0] && oldest !== YEARS[0].year ? ' من ' + oldest + ' لـ ' + YEARS[0].year : '')
        + ' · ' + GROUPS.length + ' قصة'
        + (j.source ? ' · ' + j.source : '')
        + (fromCache ? ' · من الكاش (مفيش نت)' : '');
      if (wantOpen) {
        const hit = GROUPS.filter(g => g.items.some(x => String(x.cve || '').toUpperCase() === wantOpen.toUpperCase()))[0];
        if (hit) SEL = hit.key;
      }
      paintBar();
      paintTable();
      paintSources(j.sources);
      if (wantOpen && sheetOpen) openSheet(true);
    };

    tableEl.innerHTML = '<div class="nw-sk-wrap">'
      + Array.from({ length: 8 }).map(() => '<div class="nw-sk"><span></span><b></b><i></i></div>').join('') + '</div>';
    const fromCache = () => (window.caches
      ? caches.match(NEWS_URL, { ignoreSearch: true }).then(r => (r ? r.json() : null)).catch(() => null)
      : Promise.resolve(null));
    const saveCache = (j) => {
      try {
        if (!window.caches) return;
        caches.open(NEWS_CACHE).then(c => c.put(NEWS_URL, new Response(JSON.stringify(j), { headers: { 'Content-Type': 'application/json; charset=utf-8' } }))).catch(() => {});
      } catch (e) {}
    };

    fetch(NEWS_URL, { cache: 'no-store' })
      .then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(j => { saveCache(j); paint(j, false); })
      .catch(() => fromCache().then(j => { if (j) paint(j, true); else empty(); }));
  }

  /* ---------- صفحة من أنا ---------- */
  const CERTS = [
    { cat: 'PROGRAMMING', date: 'APRIL 2026', title: 'JavaScript Level 1', issuer: 'TOFAS / SPRIX INC. & HIROSHIMA UNIVERSITY' },
    { cat: 'PROGRAMMING', date: 'JUNE 2026', title: 'JavaScript Level 2', issuer: 'TOFAS / SPRIX INC. & HIROSHIMA UNIVERSITY' },
    { cat: 'NETWORKING', date: 'MAY 2026', title: 'Networking Basics', issuer: 'CISCO NETWORKING ACADEMY' },
    { cat: 'LANGUAGE', date: 'JUNE 2026', title: 'EF SET English Certificate', issuer: 'EF EDUCATION FIRST' },
    { cat: 'SECURITY', date: 'OCTOBER 2026', title: 'Cybersecurity Fundamentals', issuer: 'IBM SKILLSBUILD' },
    { cat: 'SECURITY', date: 'NOVEMBER 2026', title: 'Certified Cybersecurity Foundations (CORE)', issuer: 'HACKVISER' },
    { cat: 'EDUCATION', date: 'DECEMBER 2026', title: 'Idea Workshop', issuer: 'TED-ED' }
  ];

  function renderAbout() {
    app.innerHTML = `
      <div class="wrap">
        <section class="about-hero">
          <a class="back" href="#/">→ الرئيسية</a>
          <p class="eyebrow">VoltHub · من أنا</p>
          <h1 class="about-name">Amr Essam</h1>
          <p class="about-role">Aspiring Developer · طالب ومطوّر مبتدئ</p>
          <p class="about-lede">
            طالب في الثانوية (تانية بكالوريا)، وبتعلم برمجة وأمن وشبكات بنفسي.
            عملت الموقع ده عشان أرتب اللي بتعلمه، وأخليه في مكان واحد أرجع له بدل ما أضيّع اللينكات.
          </p>
          <div class="about-actions">
            <a class="btn about-btn" href="https://amressam.is-a.dev/" target="_blank" rel="noopener noreferrer">بورتفوليو Amr Essam ↗</a>
            <a class="btn ghost about-btn" href="https://devvoltx.github.io/DESIGN-HUB/" target="_blank" rel="noopener noreferrer">DevVoltX Design Hub ↗</a>
            <a class="btn ghost about-btn" href="https://t.me/MoraEditz_official" target="_blank" rel="noopener noreferrer">VOLT ASSETS PIXEL ⚡</a>
            <a class="btn ghost about-btn" href="#/f/programming/roadmap">شوف المسارات</a>
          </div>
          <p class="about-note">مش بخبير. اللي هنا خطوات بتعلمها، ومكتوب كل حاجة بمصدرها.</p>
        </section>

        <section>
          <div class="sec-head">
            <h2>الشهادات</h2>
            <p>${CERTS.length} شهادة · كل واحدة بجهة إصدارها</p>
            <div class="rule"></div>
          </div>
          <div class="cert-grid">
            ${CERTS.map(c => `
              <article class="cert">
                <div class="cert-top"><span class="cert-cat">${esc(c.cat)}</span><span class="cert-date">${esc(c.date)}</span></div>
                <h3 class="cert-title">${esc(c.title)}</h3>
                <div class="cert-issuer">${esc(c.issuer)}</div>
              </article>`).join('')}
          </div>
        </section>

        <section>
          <div class="sec-head">
            <h2>بتعلم إيه دلوقتي</h2>
            <p>بترتيب الأولوية</p>
            <div class="rule"></div>
          </div>
          <div class="chips about-chips">
            <span class="chip">JavaScript</span>
            <span class="chip">HTML/CSS</span>
            <span class="chip">Git/GitHub</span>
            <span class="chip">أساسيات الشبكات</span>
            <span class="chip">أساسيات الأمن السيبراني</span>
            <span class="chip">إنجليزي (EF SET)</span>
          </div>
        </section>

        <section>
          <div class="sec-head">
            <h2>عن الموقع</h2>
            <p>حساب اختياري · تقدمك محفوظ على جهازك ومتزامن لو سجّلت</p>
            <div class="rule"></div>
          </div>
          <div class="about-cards">
            <div class="about-card">
              <h3>تقدمك على جهازك</h3>
              <p>علامات الخطوات وملاحظاتك بتتحفظ في المتصفح (localStorage)، ولو سجّلت دخول بتتزامن مع حسابك. مفتاح Gemini بيفضل على جهازك انت بس.</p>
            </div>
            <div class="about-card">
              <h3>المصادر مفتوحة</h3>
              <p>كل خطوة فيها لينك لمصدرها، والفيديوهات متأكدين إنها شغالة قبل ما تتحط.</p>
            </div>
            <div class="about-card">
              <h3>مساعد AI اختياري</h3>
              <p>زرار 🤖 بيفتح مساعد يرشح مسارات وكورسات، وزرار «اشرحلي» بيشرح أي خطوة. المساعد بيشتغل بمفتاح Gemini بتاعك، وبيتحفظ في المتصفح بس.</p>
            </div>
          </div>
        </section>
      </div>`;
  }


  /* ---------- صفحة الإحصائيات ---------- */
  function ensureStatsCSS() {
    if (document.getElementById('statsStyles')) return;
    const st = document.createElement('style');
    st.id = 'statsStyles';
    st.textContent = [
      '.stats-hero{position:relative;overflow:hidden;padding:30px 26px 26px;border-radius:22px;border:1px solid rgba(128,128,128,.22);background:radial-gradient(130% 150% at 100% 0%,rgba(128,128,128,.17),rgba(128,128,128,.03) 62%)}',
      '.stats-hero:before{content:"";position:absolute;top:-180px;inset-inline-end:-120px;width:380px;height:380px;border-radius:50%;background:currentColor;opacity:.07;filter:blur(38px);pointer-events:none}',
      '.stats-hero .sh-title{margin:8px 0 10px;font-size:clamp(1.7rem,4.4vw,2.6rem);line-height:1.15;font-weight:800;letter-spacing:-.01em}',
      '.stats-hero .sh-lede{margin:0;max-width:62ch;opacity:.78;font-size:.95rem}',
      '.stats-live{display:inline-flex;align-items:center;gap:8px;margin-top:18px;padding:6px 13px;border-radius:99px;border:1px solid rgba(128,128,128,.3);font-size:.78rem;opacity:.85}',
      '.stats-live i{width:7px;height:7px;border-radius:50%;background:currentColor;animation:stPulse 1.8s ease-in-out infinite}',
      '@keyframes stPulse{0%,100%{opacity:.3;transform:scale(.8)}50%{opacity:1;transform:scale(1.2)}}',
      '.stats-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(152px,1fr));gap:12px;margin:22px 0 4px}',
      '.stat{position:relative;padding:15px 16px 13px;border-radius:16px;border:1px solid rgba(128,128,128,.24);background:linear-gradient(180deg,rgba(128,128,128,.1),rgba(128,128,128,.025));overflow:hidden}',
      '.stat:after{content:"";position:absolute;top:0;inset-inline-start:0;width:100%;height:2px;background:linear-gradient(90deg,currentColor,transparent);opacity:.35}',
      '.stat .st-k{display:block;font-size:.78rem;opacity:.7}',
      '.stat .st-v{display:block;margin:7px 0 2px;text-align:right;font-size:clamp(1.5rem,3.4vw,2.05rem);font-weight:800;line-height:1.05;letter-spacing:-.02em;font-variant-numeric:tabular-nums}',
      '.stat .st-s{display:block;font-size:.72rem;opacity:.58;line-height:1.5}',
      '.stats-sec{margin:32px 0 0}',
      '.st-row{display:grid;grid-template-columns:minmax(96px,1.15fr) minmax(90px,2.5fr) auto;gap:12px;align-items:center;padding:9px 0;border-bottom:1px solid rgba(128,128,128,.14);font-size:.87rem}',
      '.st-row:last-child{border-bottom:0}',
      '.st-row a{color:inherit;text-decoration:none}',
      '.st-row a:hover{text-decoration:underline}',
      '.st-bar{height:8px;border-radius:99px;background:rgba(128,128,128,.17);overflow:hidden}',
      '.st-bar i{display:block;height:100%;width:0;border-radius:99px;background:currentColor;opacity:.5;transition:width .95s cubic-bezier(.22,1,.36,1)}',
      '.st-num{font-variant-numeric:tabular-nums;opacity:.78;white-space:nowrap;font-size:.8rem}',
      '.st-mix{display:flex;height:14px;border-radius:99px;overflow:hidden;border:1px solid rgba(128,128,128,.2);margin:16px 0 14px}',
      '.st-mix i{display:block;height:100%;width:0;transition:width .95s cubic-bezier(.22,1,.36,1)}',
      '.st-legend{display:flex;flex-wrap:wrap;gap:9px 18px;font-size:.82rem}',
      '.st-legend span{display:inline-flex;align-items:center;gap:7px;opacity:.86}',
      '.st-legend b{width:9px;height:9px;border-radius:3px;display:inline-block}',
      '.st-note{font-size:.8rem;opacity:.62;margin:16px 0 0;line-height:1.7}',
      '.stats-cta{display:flex;flex-wrap:wrap;gap:10px;margin:26px 0 8px}',
      '.st-bk{border:1px solid rgba(128,128,128,.22);border-radius:16px;padding:16px 18px;background:rgba(128,128,128,.05)}',
      '.st-bk-row{display:flex;flex-wrap:wrap;gap:8px 22px;font-size:.86rem;opacity:.9}',
      '.st-bk-row b{font-variant-numeric:tabular-nums}',
      '.fh-share:hover{border-color:rgba(128,128,128,.65)}',
      '@media(max-width:520px){.st-row{grid-template-columns:1fr auto;gap:6px 10px}.st-row .st-bar{grid-column:1 / -1;order:3}.stats-hero{padding:24px 18px 22px}}',
      '@media(prefers-reduced-motion:reduce){.st-bar i,.st-mix i{transition:none}.stats-live i{animation:none}}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function statsFmt(n) {
    try { return Number(n).toLocaleString('en-US'); } catch (e) { return String(n); }
  }

  function statsCreators(fields) {
    const seen = {};
    let n = 0;
    fields.forEach(f => {
      (f.creators || []).forEach(c => {
        const first = (c.links && c.links[0] && (c.links[0].u || c.links[0].url)) || '';
        const key = (first || c.name || '').toLowerCase().replace(/\/+$/, '');
        if (!key || seen[key]) return;
        seen[key] = 1;
        n++;
      });
    });
    return n;
  }

  function animateStats(root) {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const vals = [].slice.call(root.querySelectorAll('[data-count]'));
    vals.forEach(el => {
      const target = Number(el.dataset.count) || 0;
      if (reduce) { el.textContent = statsFmt(target); return; }
      const dur = 850;
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min(1, Math.max(0, (t - t0) / dur));
        const e = 1 - Math.pow(1 - p, 3);
        el.textContent = statsFmt(Math.round(target * e));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    const bars = [].slice.call(root.querySelectorAll('[data-w]'));
    requestAnimationFrame(() => {
      bars.forEach(b => { b.style.width = b.dataset.w; });
    });
  }

  function renderStats() {
    ensureStatsCSS();
    const fields = D.fields || [];
    const stepCount = (f) => (f.phases || []).reduce((a, p) => a + ((p.steps || []).length), 0);
    const sum = (arr) => arr.reduce((a, b) => a + b, 0);

    const nSteps = sum(fields.map(stepCount));
    const nPhases = sum(fields.map(f => (f.phases || []).length));
    const nCourses = sum(fields.map(f => (f.courses || []).length));
    const nBooks = sum(fields.map(f => (f.books || []).length));
    const nFieldTools = sum(fields.map(f => (f.tools || []).length));
    /* عدد أدوات صفحة «كل الأدوات» = 43 أداة مدموجة (أوضاعها جواها)،
       مش عدد الدوال في tools.js — الاتنين بيتلخبطوا في الإحصائيات */
    const nSiteTools = (window.VOLTHUB_TOOLS_META && Object.keys(window.VOLTHUB_TOOLS_META).length)
      || ((T && T.meta) ? Object.keys(T.meta).length : null);
    const nTemplates = D.templates ? Object.keys(D.templates).length : null;
    const nCreators = statsCreators(fields);

    const cards = [
      { k: 'المجالات', v: fields.length, s: 'مسار كامل جوه الموقع' },
      { k: 'المراحل', v: nPhases, s: 'مرحلة جوه المسارات' },
      { k: 'الخطوات', v: nSteps, s: 'خطوة بتتأشر لما تخلصها' },
      { k: 'الكورسات', v: nCourses, s: 'كورس بمصدره' },
      { k: 'الكتب', v: nBooks, s: 'كتاب ومرجع' },
      { k: 'أدوات المجالات', v: nFieldTools, s: 'أداة مقترحة جوه المسارات' },
      { k: 'أدوات الموقع', v: nSiteTools, s: 'أداة بتشتغل في المتصفح' },
      { k: 'القوالب', v: nTemplates, s: 'قالب جاهز للتحميل' },
      { k: 'صنّاع المحتوى', v: nCreators, s: 'قناة متأكدين منها' }
    ].filter(c => c.v != null);

    const catRows = CATEGORIES.map(c => {
      const fs = fieldsOf(c);
      return { name: c.name, count: fs.length, steps: sum(fs.map(stepCount)), href: '#/c/' + c.id };
    }).filter(r => r.count > 0);
    const maxCat = Math.max.apply(null, catRows.map(r => r.steps).concat([1]));

    const topRows = fields.map(f => ({
      name: f.name,
      href: '#/f/' + f.id + '/roadmap',
      steps: stepCount(f),
      total: stepCount(f) + (f.courses || []).length + (f.books || []).length + (f.tools || []).length
    })).sort((a, b) => b.total - a.total || b.steps - a.steps).slice(0, 8);
    const maxTop = Math.max.apply(null, topRows.map(r => r.total).concat([1]));

    const mix = [
      { label: 'الخطوات', n: nSteps, color: '#5b8cff' },
      { label: 'الكورسات', n: nCourses, color: '#22c55e' },
      { label: 'الكتب', n: nBooks, color: '#f59e0b' },
      { label: 'أدوات المجالات', n: nFieldTools, color: '#a855f7' }
    ];
    const mixTotal = sum(mix.map(m => m.n)) || 1;
    const bk = progressCounts();

    app.innerHTML = `
      <div class="wrap">
        <section class="stats-hero">
          <a class="back" href="#/">→ الرئيسية</a>
          <p class="eyebrow">VoltHub · أرقام الموقع</p>
          <h1 class="sh-title">الموقع بالأرقام</h1>
          <p class="sh-lede">
            كل رقم في الصفحة دي بيتحسب من ملفات الموقع نفسها وقت الفتح.
            مفيش رقم مكتوب بإيد، ولو رقم مش بيتحسب من الداتا مش هيظهر هنا.
          </p>
          <span class="stats-live"><i></i> بيتحسب لايف من الداتا</span>
        </section>

        <div class="stats-grid">
          ${cards.map(c => `
            <div class="stat">
              <span class="st-k">${esc(c.k)}</span>
              <span class="st-v" dir="ltr" data-count="${c.v}">0</span>
              <span class="st-s">${esc(c.s)}</span>
            </div>`).join('')}
        </div>

        <section class="stats-sec">
          <div class="sec-head">
            <h2>المجالات حسب القسم</h2>
            <p>${catRows.length} أقسام · ${catRows.reduce((a, r) => a + r.count, 0)} مجال مصنّف من ${fields.length}</p>
            <div class="rule"></div>
          </div>
          ${catRows.map(r => `
            <div class="st-row">
              <a href="${r.href}">${esc(r.name)}</a>
              <span class="st-bar"><i data-w="${Math.round(r.steps / maxCat * 100)}%"></i></span>
              <span class="st-num"><b dir="ltr">${statsFmt(r.count)}</b> مجال · <b dir="ltr">${statsFmt(r.steps)}</b> خطوة</span>
            </div>`).join('')}
          <p class="st-note">
            ${fields.length - catRows.reduce((a, r) => a + r.count, 0)} مجال مش جوه قسم لوحده لأنهم تخصصات جوه مجالات أكبر (زي تخصصات الدكتور والمهندس).
          </p>
        </section>

        <section class="stats-sec">
          <div class="sec-head">
            <h2>أكبر المجالات محتوى</h2>
            <p>خطوات + كورسات + كتب + أدوات</p>
            <div class="rule"></div>
          </div>
          ${topRows.map(r => `
            <div class="st-row">
              <a href="${r.href}">${esc(r.name)}</a>
              <span class="st-bar"><i data-w="${Math.round(r.total / maxTop * 100)}%"></i></span>
              <span class="st-num"><b dir="ltr">${statsFmt(r.total)}</b> محتوى · <b dir="ltr">${statsFmt(r.steps)}</b> خطوة</span>
            </div>`).join('')}
        </section>

        <section class="stats-sec">
          <div class="sec-head">
            <h2>المحتوى بيتوزع إزاي</h2>
            <p>نسبة كل نوع من إجمالي المحتوى</p>
            <div class="rule"></div>
          </div>
          <div class="st-mix">
            ${mix.map(m => `<i style="background:${m.color};width:0" data-w="${Math.max(1, Math.round(m.n / mixTotal * 100))}%"></i>`).join('')}
          </div>
          <div class="st-legend">
            ${mix.map(m => `<span><b style="background:${m.color}"></b>${esc(m.label)} <span class="st-num" dir="ltr">${statsFmt(m.n)} · ${Math.round(m.n / mixTotal * 100)}%</span></span>`).join('')}
          </div>
          <p class="st-note">
            القوالب بتتشارك بين المجالات: ${statsFmt(nTemplates || 0)} قالب مختلف.
            ${nSiteTools != null ? 'أدوات الموقع (' + statsFmt(nSiteTools) + ') محسوبة لوحدها لأنها مش جوه مسار.' : ''}
          </p>
        </section>

        <section class="stats-sec">
          <div class="sec-head">
            <h2>نسخة احتياطية من تقدمك</h2>
            <p>التقدم والملاحظات وخطتك محفوظين على جهازك</p>
            <div class="rule"></div>
          </div>
          <div class="st-bk">
            <div class="st-bk-row">
              <span><b dir="ltr">${bk.done}</b> خطوة معلّمة</span>
              <span><b dir="ltr">${bk.notesCount}</b> ملاحظة</span>
              <span>${bk.hasPlan ? 'فيه خطة محفوظة' : 'مفيش خطة'}</span>
            </div>
            <div class="stats-cta" style="margin:16px 0 0">
              <button class="btn" id="bkExport" type="button">نزّل نسخة JSON</button>
              <button class="btn ghost" id="bkImport" type="button">استورد نسخة</button>
              <input type="file" id="bkFile" accept=".json,application/json" hidden>
            </div>
            <p class="st-note">النسخة فيها تقدمك وملاحظاتك وخطتك بس — مش فيها مفتاح المساعد. الاستيراد بيستبدل اللي على الجهاز بعد ما تأكد.</p>
          </div>
        </section>

        <div class="stats-cta">
          <a class="btn" href="#/">اتفرج على المسارات</a>
          <a class="btn ghost" href="#/plan">خطتي</a>
        </div>
      </div>`;

    animateStats(app);
    wireBackup();
  }

  /* ============================================================
     المساعد — Gemini (المفتاح في المتصفح بس)
     ============================================================ */
  const AI_KEY_URL = 'https://aistudio.google.com/apikey';
  const AI_DOCS_URL = 'https://ai.google.dev/gemini-api/docs/api-key';
  const AI_MODEL_DEFAULT = 'gemini-3.8-flash';
  const AI_VIDEOS = [
    { id: 'Uyn-P2nRvDA', title: 'How to Get Your Gemini API Key in 2026', channel: 'Tom Nassr | XRAY' },
    { id: 'kpCvywyaDA8', title: 'Getting Started with Gemini Pro API | In Arabic', channel: 'Youssef Hosni' }
  ];

  const AI_SYS = 'انت مساعد بيتكلم مصري بسيط جوه موقع VoltHub لمسارات التعليم. ' +
    'مهمتك: ترد على سؤال الزائر، وترشحله مجال (مسار) أو خطوات أو كورسات من كتالوج الموقع بس. ' +
    'الرد قصير: من ٣ لـ ٦ سطور، عملي، من غير مقدمات ولا اعتذار. ' +
    'لو رشحت مجال اكتب اسمه ولينكه بالشكل #/f/ID/roadmap، ولو رشحت كورسات اكتب #/f/ID/courses. ' +
    'ممنوع تألف أسعار أو لينكات مش موجودة في الكتالوج. لو السؤال بعيد عن التعلم، رد بسطر واحد وارجّعه للمسارات.';

  let aiPanel = null;
  let aiHistory = [];
  let aiCtx = null;

  function saveAI() {
    save(K_AI, { key: aiCfg.key, model: aiCfg.model });
  }

  function aiCatalog() {
    return D.fields.filter(f => !f.soon).map(f => {
      return '- ' + f.name + ' (id: ' + f.id + ')' +
        (f.duration ? ' · ' + f.duration : '') +
        (f.tagline ? ' — ' + f.tagline : '') +
        ' · كورسات: ' + ((f.courses || []).length) +
        ' · مسار: #/f/' + f.id + '/roadmap · كورسات: #/f/' + f.id + '/courses';
    }).join('\n');
  }


  /* ---------- بحث محلي في محتوى المنصة (للمساعد) ---------- */
  let aiIndex = null, aiRetrieved = [];
  function aiNorm(t) {
    /* نفس تطبيع البحث الموحّد بتاع الموقع */
    return VHNorm.norm(t);
  }
  function aiTokens(t) {
    return aiNorm(t).split(/[^0-9a-z\u0600-\u06FF]+/)
      .filter(w => w.length > 1)
      .map(w => (w.length > 3 && w.indexOf('ال') === 0) ? w.slice(2) : w);
  }
  function aiBuildIndex() {
    if (aiIndex) return aiIndex;
    const docs = [];
    D.fields.forEach(f => {
      if (f.soon) return;
      docs.push({ kind: 'field', fieldId: f.id, fieldName: f.name, text: [f.name, f.en, f.tagline, f.level, (f.tools || []).join(' ')].join(' · ') });
      (f.phases || []).forEach((ph, pi) => {
        docs.push({ kind: 'phase', fieldId: f.id, fieldName: f.name, pi: pi, phaseTitle: ph.title,
          text: [f.name, ph.title, ph.note].join(' · ') });
        (ph.steps || []).forEach((st, si) => {
          docs.push({ kind: 'step', fieldId: f.id, fieldName: f.name, pi: pi, phaseTitle: ph.title,
            si: si, stepTitle: st.title, text: [f.name, ph.title, st.title, st.desc].join(' · ') });
        });
      });
      (f.courses || []).forEach(c => {
        const nm = typeof c === 'string' ? c : (c.name || c.title || '');
        if (nm) docs.push({ kind: 'course', fieldId: f.id, fieldName: f.name, text: [f.name, 'كورس', nm].join(' · ') });
      });
      (f.books || []).forEach(b => {
        const nm = typeof b === 'string' ? b : (b.title || b.name || '');
        if (nm) docs.push({ kind: 'book', fieldId: f.id, fieldName: f.name, text: [f.name, 'كتاب', nm].join(' · ') });
      });
    });
    aiIndex = docs.map(d => ({ d: d, toks: aiTokens(d.text) }));
    return aiIndex;
  }
  const AI_STOP = ['عايز','عاوز','ممكن','ازاي','ازاى','ايه','هو','هي','في','من','علي','عن','الي','مع','ولا','او','كل','حاجه','حاجه','ابدا','بدايه','ليه','انا','محتاج','افضل','احسن','كورسات','كورس','فيه','هناك','دلوقتي','بس','عشان','يبقي','يبقى','اللي','التي','الذي','شي','شويه','قوي','جدا','واحد','تاني','بين','فرق','الفرق','اكون','يكون','عندي','عندك','ليا','ليه'];
  function aiSearch(q) {
    let qt = aiTokens(q).filter(w => AI_STOP.indexOf(w) === -1);
    if (!qt.length) qt = aiTokens(q);
    if (!qt.length) return [];
    const idx = aiBuildIndex();
    const ctxId = aiCtx && aiCtx.field ? aiCtx.field.id : null;
    const scored = [];
    for (const row of idx) {
      let score = 0;
      const set = new Set(row.toks);
      for (const w of qt) {
        if (set.has(w)) score += 3;
        else if (row.toks.some(t => t.indexOf(w) === 0 || w.indexOf(t) === 0)) score += 1;
      }
      if (!score) continue;
      const fname = aiTokens(row.d.fieldName || '');
      const hitName = qt.some(w => fname.some(t => t === w || t.indexOf(w) === 0 || w.indexOf(t) === 0));
      if (hitName) score += 6;
      if (row.d.kind === 'field') score *= 1.6;
      if (row.d.kind === 'phase') score *= 1.35;
      if (row.d.kind === 'step') score *= 1.2;
      if (ctxId && row.d.fieldId === ctxId) score *= 1.15;
      scored.push({ score: score, d: row.d });
    }
    scored.sort((a, b) => b.score - a.score);
    const out = [], seen = new Set();
    for (const s of scored) {
      const d = s.d;
      const key = d.kind + ':' + d.fieldId + ':' + (d.pi == null ? '' : d.pi) + ':' + (d.si == null ? '' : d.si);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(Object.assign({ score: s.score }, d));
      if (out.length >= 6) break;
    }
    return out;
  }
  function aiRetrievedBlock() {
    if (!aiRetrieved.length) {
      return '\n\nمفيش محتوى مطابق في المنصة للسؤال ده. قول للزائر بصراحة إن المحتوى ده مش موجود في VoltHub دلوقتي، واقترح أقرب مجال موجود، ومتألفش خطوات ولا كورسات.';
    }
    const lines = aiRetrieved.map((r, i) => {
      const where = r.kind === 'step'
        ? ('مجال «' + r.fieldName + '» ← مرحلة «' + r.phaseTitle + '» ← خطوة «' + r.stepTitle + '»')
        : (r.kind === 'phase' ? ('مجال «' + r.fieldName + '» ← مرحلة «' + r.phaseTitle + '»')
          : ('مجال «' + r.fieldName + '»' + (r.kind === 'course' ? ' ← كورسات' : r.kind === 'book' ? ' ← كتب' : '')));
      return (i + 1) + ') ' + where + ' :: ' + String(r.text).slice(0, 420);
    });
    return '\n\nمقتطفات من محتوى المنصة (استخدمها هي بس، واذكر اسم المجال والمرحلة والخطوة زي ما هي):\n' + lines.join('\n');
  }

  function aiSystemPrompt() {
    let p = AI_SYS + '\n\nكتالوج الموقع (المجالات المتاحة):\n' + aiCatalog();
    p += aiRetrievedBlock();
    if (aiCtx && aiCtx.field) {
      p += '\n\nالزائر واقف جوه مجال «' + aiCtx.field.name + '» (id: ' + aiCtx.field.id + ')';
      if (aiCtx.step) p += ' على الخطوة «' + aiCtx.step.title + '»: ' + aiCtx.step.desc;
      p += '. ركّز على المجال ده لو السؤال عنه، وقوله إنه يقدر يسأل عن أي مجال تاني.';
    } else {
      p += '\n\nالزائر مش جوه مجال معين: اسأله عن هدفه أو رشحله مجال على حسب كلامه.';
    }
    return p;
  }

  function linkify(escaped) {
    return escaped
      .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>')
      .replace(/(#\/f\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+)/g, '<a href="$1">$1</a>');
  }

  function buildAIPanel() {
    if (aiPanel) return aiPanel;
    const el = document.createElement('div');
    el.className = 'ai-panel';
    el.hidden = true;
    el.innerHTML = `
      <div class="ai-head">
        <div class="ai-title">
          <span class="ai-av">${VH_MASCOT.art('mini', 'av')}</span>
          <span class="ai-idtx"><b id="aiTitle">مساعد VoltHub</b><span class="ai-sub"><i class="ai-live" aria-hidden="true"></i>يقرأ من محتوى المنصة<span class="ai-ctx" id="aiCtxLabel"></span></span></span>
        </div>
        <div class="ai-actions">
          <button class="ai-mini" id="aiSetBtn" type="button" title="الإعدادات" aria-label="الإعدادات">⚙</button>
          <button class="ai-mini" id="aiCloseBtn" type="button" title="إغلاق" aria-label="إغلاق">✕</button>
        </div>
      </div>
      <div class="ai-log" id="aiLog" aria-live="polite"></div>
      <form class="ai-form" id="aiForm">
        <input id="aiInput" type="text" placeholder="اسأل عن أي مجال أو خطوة…" autocomplete="off">
        <button class="ai-send" type="submit">ابعت</button>
      </form>
      <p class="ai-foot">المفتاح بيتحفظ في المتصفح بس، وبيتبعت لجوجل وخلاص.</p>`;
    document.body.appendChild(el);

    el.addEventListener('click', (e) => {
      const t = e.target && e.target.closest ? e.target.closest('[data-ai-go],[data-ai-ask]') : null;
      if (!t) return;
      const ask = t.getAttribute('data-ai-ask');
      const go = t.getAttribute('data-ai-go');
      if (ask) {
        const inp = el.querySelector('#aiInput');
        inp.value = ask;
        if (aiCfg && aiCfg.key) el.querySelector('#aiForm').dispatchEvent(new Event('submit', { cancelable: true }));
        else inp.focus();
        return;
      }
      if (go === 'resume') {
        const r = aiResume();
        if (!r || !r.step) return;
        el.hidden = true;
        location.hash = '#/f/' + r.f.id + '/roadmap/' + encodeURIComponent(r.step.id);
        return;
      }
      if (go === 'fields') { el.hidden = true; location.hash = '#/'; return; }
      if (go === 'exam') {
        const rr = aiResume();
        const f = (aiCtx && aiCtx.field) || (rr && rr.f) || D.fields[0];
        if (!f) return;
        el.hidden = true;
        const hasField = !isRefField(f.id) && !!(window.VOLTHUB_EXAMS && window.VOLTHUB_EXAMS.hasField && window.VOLTHUB_EXAMS.hasField(f.id));
        const slot = f.id + ':' + (hasField ? 'f' : '0');
        location.hash = '#/f/' + f.id + '/roadmap';
        setTimeout(() => {
          const node = document.querySelector('[data-xslot="' + slot + '"]');
          if (!node) return;
          node.scrollIntoView({ behavior: 'smooth', block: 'center' });
          node.classList.add('ai-flash');
          setTimeout(() => { node.classList.remove('ai-flash'); }, 1800);
        }, 520);
        return;
      }
    });
    el.querySelector('#aiCloseBtn').addEventListener('click', () => { el.hidden = true; });
    el.querySelector('#aiSetBtn').addEventListener('click', openAISettings);
    el.querySelector('#aiForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = el.querySelector('#aiInput');
      const q = input.value.trim();
      if (!q) return;
      input.value = '';
      aiSend(q);
    });
    aiPanel = el;
    return el;
  }

  /* ---------- ماسكوت المساعد «فولت» (مهندس) ---------- */
  /* ===== ماسكوت «فولت» — البرقة الحية (SVG محقون جوه الملف، مفيش ملفات ولا طلبات زيادة) =====
     full = النسخة الكاملة (فقاعة المساعد + صفحة المساعد) · mini = نسخة 56px المبسطة (الزرار والهيدر) */
  var VH_MASCOT = (function () {
    var DEFS = "<linearGradient id=\"__vh__boltBody\" x1=\"400\" y1=\"230\" x2=\"580\" y2=\"600\" gradientUnits=\"userSpaceOnUse\"> <stop offset=\"0\" stop-color=\"#d9ccff\"/> <stop offset=\"0.16\" stop-color=\"#ab8aff\"/> <stop offset=\"0.46\" stop-color=\"#7c4dff\"/> <stop offset=\"0.76\" stop-color=\"#5a5cf0\"/> <stop offset=\"1\" stop-color=\"#2ab6e8\"/> </linearGradient> <linearGradient id=\"__vh__shadeRight\" x1=\"470\" y1=\"300\" x2=\"700\" y2=\"440\" gradientUnits=\"userSpaceOnUse\"> <stop offset=\"0\" stop-color=\"#120a34\" stop-opacity=\"0\"/> <stop offset=\"0.5\" stop-color=\"#120a34\" stop-opacity=\"0.26\"/> <stop offset=\"1\" stop-color=\"#08041f\" stop-opacity=\"0.52\"/> </linearGradient> <linearGradient id=\"__vh__topBevel\" x1=\"500\" y1=\"220\" x2=\"520\" y2=\"300\" gradientUnits=\"userSpaceOnUse\"> <stop offset=\"0\" stop-color=\"#ffffff\" stop-opacity=\"0.55\"/> <stop offset=\"1\" stop-color=\"#ffffff\" stop-opacity=\"0\"/> </linearGradient> <linearGradient id=\"__vh__bottomCyan\" x1=\"500\" y1=\"400\" x2=\"505\" y2=\"580\" gradientUnits=\"userSpaceOnUse\"> <stop offset=\"0\" stop-color=\"#22d3ee\" stop-opacity=\"0\"/> <stop offset=\"0.6\" stop-color=\"#22d3ee\" stop-opacity=\"0.16\"/> <stop offset=\"1\" stop-color=\"#7df3ff\" stop-opacity=\"0.55\"/> </linearGradient> <radialGradient id=\"__vh__faceShade\" cx=\"513\" cy=\"330\" r=\"200\" gradientUnits=\"userSpaceOnUse\"> <stop offset=\"0\" stop-color=\"#0a0722\" stop-opacity=\"0.36\"/> <stop offset=\"0.62\" stop-color=\"#0a0722\" stop-opacity=\"0.13\"/> <stop offset=\"1\" stop-color=\"#0a0722\" stop-opacity=\"0\"/> </radialGradient> <linearGradient id=\"__vh__sideDark\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"> <stop offset=\"0\" stop-color=\"#45309e\"/> <stop offset=\"0.45\" stop-color=\"#31206f\"/> <stop offset=\"1\" stop-color=\"#1c1148\"/> </linearGradient> <radialGradient id=\"__vh__eyeCore\" cx=\"48%\" cy=\"38%\" r=\"66%\"> <stop offset=\"0\" stop-color=\"#ffffff\"/> <stop offset=\"0.4\" stop-color=\"#d6feff\"/> <stop offset=\"1\" stop-color=\"#22d3ee\"/> </radialGradient> <linearGradient id=\"__vh__gloveGrad\" x1=\"0.2\" y1=\"0\" x2=\"0.4\" y2=\"1\"> <stop offset=\"0\" stop-color=\"#ffffff\"/> <stop offset=\"0.5\" stop-color=\"#eef1ff\"/> <stop offset=\"1\" stop-color=\"#a9b3dd\"/> </linearGradient> <linearGradient id=\"__vh__armGrad\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"> <stop offset=\"0\" stop-color=\"#9a8bf8\"/> <stop offset=\"0.55\" stop-color=\"#6a5ad0\"/> <stop offset=\"1\" stop-color=\"#3a2c8c\"/> </linearGradient> <linearGradient id=\"__vh__bootGrad\" x1=\"0.15\" y1=\"0\" x2=\"0.4\" y2=\"1\"> <stop offset=\"0\" stop-color=\"#8a78f2\"/> <stop offset=\"0.35\" stop-color=\"#4a3aa0\"/> <stop offset=\"1\" stop-color=\"#1a1240\"/> </linearGradient> <linearGradient id=\"__vh__flameOuter\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"> <stop offset=\"0\" stop-color=\"#8b5cf6\"/> <stop offset=\"0.3\" stop-color=\"#7c4dff\"/> <stop offset=\"0.72\" stop-color=\"#22d3ee\" stop-opacity=\"0.55\"/> <stop offset=\"1\" stop-color=\"#22d3ee\" stop-opacity=\"0\"/> </linearGradient> <linearGradient id=\"__vh__flameMid\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"> <stop offset=\"0\" stop-color=\"#ded3ff\"/> <stop offset=\"0.28\" stop-color=\"#ab7dff\"/> <stop offset=\"0.7\" stop-color=\"#48dcf3\"/> <stop offset=\"1\" stop-color=\"#67e8f9\" stop-opacity=\"0.12\"/> </linearGradient> <linearGradient id=\"__vh__flameInner\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"> <stop offset=\"0\" stop-color=\"#ffffff\"/> <stop offset=\"0.35\" stop-color=\"#dcfeff\"/> <stop offset=\"0.8\" stop-color=\"#22d3ee\"/> <stop offset=\"1\" stop-color=\"#22d3ee\" stop-opacity=\"0.25\"/> </linearGradient> <filter id=\"__vh__soft6\" x=\"-60%\" y=\"-60%\" width=\"220%\" height=\"220%\"><feGaussianBlur stdDeviation=\"6\"/></filter> <filter id=\"__vh__soft14\" x=\"-60%\" y=\"-60%\" width=\"220%\" height=\"220%\"><feGaussianBlur stdDeviation=\"14\"/></filter> <filter id=\"__vh__soft28\" x=\"-60%\" y=\"-60%\" width=\"220%\" height=\"220%\"><feGaussianBlur stdDeviation=\"28\"/></filter> <filter id=\"__vh__eyeGlow\" x=\"-120%\" y=\"-120%\" width=\"340%\" height=\"340%\"> <feGaussianBlur stdDeviation=\"12\" result=\"b\"/> <feMerge><feMergeNode in=\"b\"/><feMergeNode in=\"SourceGraphic\"/></feMerge> </filter> <!-- ================= mascot parts (1024 space) ================= --> <path id=\"__vh__boltShape\" d=\"M432 238 C 486 218 620 220 656 244 C 663 251 658 266 648 286 C 624 328 598 358 584 382 C 608 382 632 383 650 387 C 658 389 660 399 654 409 C 630 448 604 476 578 498 C 566 508 550 508 544 498 C 540 490 546 480 552 470 C 558 452 562 444 562 432 C 526 432 474 434 440 438 C 420 438 408 430 410 416 C 416 356 424 292 432 238 Z\"/> <clipPath id=\"__vh__bodyClip\"><use href=\"#__vh__boltShape\"/></clipPath> <g id=\"__vh__mBody\"> <use href=\"#__vh__boltShape\" fill=\"url(#__vh__boltBody)\" stroke=\"url(#__vh__boltBody)\" stroke-width=\"30\" stroke-linejoin=\"round\"/> <use href=\"#__vh__boltShape\" fill=\"url(#__vh__shadeRight)\"/> <use href=\"#__vh__boltShape\" fill=\"url(#__vh__bottomCyan)\"/> <use href=\"#__vh__boltShape\" fill=\"url(#__vh__faceShade)\"/> <g clip-path=\"url(#__vh__bodyClip)\"> <ellipse cx=\"486\" cy=\"424\" rx=\"86\" ry=\"46\" fill=\"#ffffff\" opacity=\"0.14\" filter=\"url(#__vh__soft14)\"/> <path d=\"M404 296 C 426 258 476 240 524 238 L 524 266 C 476 270 436 288 420 314 Z\" fill=\"#ffffff\" opacity=\"0.3\" filter=\"url(#__vh__soft6)\"/> </g> <!-- top bevel --> <path d=\"M436 234 C 488 216 618 218 654 240 C 656 246 654 250 650 252 C 616 234 490 232 440 248 C 436 246 434 238 436 234 Z\" fill=\"url(#__vh__topBevel)\"/> <!-- edge lights --> <path d=\"M436 234 C 488 216 618 218 654 240\" stroke=\"#ffffff\" stroke-opacity=\"0.5\" stroke-width=\"5\" fill=\"none\" stroke-linecap=\"round\"/> <path d=\"M412 412 C 416 350 424 290 434 242\" stroke=\"#ffffff\" stroke-opacity=\"0.28\" stroke-width=\"5\" fill=\"none\" stroke-linecap=\"round\"/> <path d=\"M652 408 C 630 446 604 474 580 496\" stroke=\"#7df3ff\" stroke-opacity=\"0.5\" stroke-width=\"5\" fill=\"none\" stroke-linecap=\"round\"/> <path d=\"M650 387 C 632 383 608 382 584 382\" stroke=\"#7df3ff\" stroke-opacity=\"0.35\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\"/> <path d=\"M444 262 C 430 312 434 356 452 388 L 474 388 C 456 354 452 310 464 262 Z\" fill=\"#ffffff\" opacity=\"0.45\"/> </g>  <g id=\"__vh__mLimbs\"> <!-- legs --> <path d=\"M452 416 C 448 464 448 500 452 528\" stroke=\"url(#__vh__armGrad)\" stroke-width=\"36\" fill=\"none\" stroke-linecap=\"round\"/> <path d=\"M568 414 C 570 462 568 498 564 526\" stroke=\"url(#__vh__armGrad)\" stroke-width=\"36\" fill=\"none\" stroke-linecap=\"round\"/> <!-- boots --> <rect x=\"408\" y=\"520\" width=\"84\" height=\"68\" rx=\"28\" fill=\"url(#__vh__bootGrad)\"/> <path d=\"M416 530 q32 -14 66 -2\" stroke=\"#8f7ff0\" stroke-width=\"5\" fill=\"none\" opacity=\"0.5\" stroke-linecap=\"round\"/> <rect x=\"414\" y=\"570\" width=\"72\" height=\"13\" rx=\"6.5\" fill=\"#22d3ee\" opacity=\"0.9\"/> <rect x=\"414\" y=\"570\" width=\"72\" height=\"13\" rx=\"6.5\" fill=\"#67e8f9\" opacity=\"0.5\" filter=\"url(#__vh__soft6)\"/> <rect x=\"510\" y=\"518\" width=\"84\" height=\"68\" rx=\"28\" fill=\"url(#__vh__bootGrad)\"/> <path d=\"M518 528 q32 -14 66 -2\" stroke=\"#8f7ff0\" stroke-width=\"5\" fill=\"none\" opacity=\"0.5\" stroke-linecap=\"round\"/> <rect x=\"516\" y=\"568\" width=\"72\" height=\"13\" rx=\"6.5\" fill=\"#22d3ee\" opacity=\"0.85\"/> <rect x=\"516\" y=\"568\" width=\"72\" height=\"13\" rx=\"6.5\" fill=\"#67e8f9\" opacity=\"0.45\" filter=\"url(#__vh__soft6)\"/> <!-- arms --> <path d=\"M420 386 C 392 406 366 436 352 466\" fill=\"none\" stroke=\"url(#__vh__armGrad)\" stroke-width=\"42\" stroke-linecap=\"round\"/> <circle cx=\"342\" cy=\"484\" r=\"43\" fill=\"url(#__vh__gloveGrad)\"/> <circle cx=\"306\" cy=\"458\" r=\"19\" fill=\"url(#__vh__gloveGrad)\"/> <path d=\"M314 464 a39 39 0 0 0 20 54\" fill=\"none\" stroke=\"#98a4d2\" stroke-width=\"4\" opacity=\"0.45\"/> <path d=\"M638 372 C 672 358 698 338 712 314\" fill=\"none\" stroke=\"url(#__vh__armGrad)\" stroke-width=\"42\" stroke-linecap=\"round\"/> <circle cx=\"724\" cy=\"298\" r=\"43\" fill=\"url(#__vh__gloveGrad)\"/> <circle cx=\"756\" cy=\"324\" r=\"18\" fill=\"url(#__vh__gloveGrad)\"/> <path d=\"M694 286 a39 39 0 0 1 28 -10\" fill=\"none\" stroke=\"#98a4d2\" stroke-width=\"4\" opacity=\"0.45\"/> </g>";
    var FULL = "<use href=\"#__vh__boltShape\" fill=\"#7c4dff\" opacity=\"0.38\" filter=\"url(#__vh__soft28)\"/> <!-- plume behind --> <ellipse cx=\"504\" cy=\"600\" rx=\"58\" ry=\"15\" fill=\"#22d3ee\" opacity=\"0.5\" filter=\"url(#__vh__soft14)\"/> <!-- extruded side: the bolt has thickness --> <use href=\"#__vh__boltShape\" transform=\"translate(16 13)\" fill=\"url(#__vh__sideDark)\" stroke=\"url(#__vh__sideDark)\" stroke-width=\"44\" stroke-linejoin=\"round\"/> <use href=\"#__vh__boltShape\" transform=\"translate(16 13)\" fill=\"#000000\" opacity=\"0.12\"/> <use href=\"#__vh__mLimbs\"/> <use href=\"#__vh__mBody\"/> <g> <g class=\"vh-m-eye\" filter=\"url(#__vh__eyeGlow)\"> <ellipse cx=\"476\" cy=\"330\" rx=\"33\" ry=\"41\" fill=\"url(#__vh__eyeCore)\"/> <ellipse cx=\"560\" cy=\"330\" rx=\"33\" ry=\"41\" fill=\"url(#__vh__eyeCore)\"/> </g> <ellipse cx=\"467\" cy=\"315\" rx=\"10\" ry=\"12\" fill=\"#ffffff\"/> <ellipse cx=\"551\" cy=\"315\" rx=\"10\" ry=\"12\" fill=\"#ffffff\"/> <path d=\"M494 396 q24 20 48 0\" fill=\"none\" stroke=\"#eaf6ff\" stroke-width=\"9\" stroke-linecap=\"round\" opacity=\"0.9\"/> <ellipse cx=\"428\" cy=\"382\" rx=\"18\" ry=\"9\" fill=\"#22d3ee\" opacity=\"0.34\" filter=\"url(#__vh__soft6)\"/> <ellipse cx=\"606\" cy=\"382\" rx=\"15\" ry=\"8\" fill=\"#22d3ee\" opacity=\"0.26\" filter=\"url(#__vh__soft6)\"/> </g> <!-- plume --> <path d=\"M504 820 C 488 776 474 742 472 706 C 470 674 466 626 462 592 C 476 582 490 578 504 578 C 518 578 532 582 546 592 C 542 626 538 674 536 706 C 534 742 520 776 504 820 Z\" fill=\"url(#__vh__flameOuter)\"/> <path d=\"M470 644 C 454 682 452 722 466 760 C 478 724 476 682 484 652 Z\" fill=\"url(#__vh__flameMid)\" opacity=\"0.5\"/> <path d=\"M540 644 C 556 682 558 722 544 758 C 532 722 534 682 526 652 Z\" fill=\"url(#__vh__flameMid)\" opacity=\"0.42\"/> <path d=\"M504 792 C 490 762 478 736 476 712 C 474 688 470 636 468 598 C 480 590 492 586 504 586 C 516 586 528 590 540 598 C 538 636 534 688 532 712 C 530 736 518 762 504 792 Z\" fill=\"url(#__vh__flameMid)\" opacity=\"0.96\"/> <path d=\"M504 736 C 496 718 490 704 488 688 C 487 674 484 634 483 600 C 490 596 497 594 504 594 C 511 594 518 596 525 600 C 524 634 521 674 520 688 C 518 704 512 718 504 736 Z\" fill=\"url(#__vh__flameInner)\"/> <ellipse cx=\"504\" cy=\"598\" rx=\"28\" ry=\"8\" fill=\"#ffffff\" opacity=\"0.95\"/> <ellipse cx=\"504\" cy=\"596\" rx=\"15\" ry=\"5\" fill=\"#ffffff\" filter=\"url(#__vh__soft6)\"/> <!-- sparks --> <g fill=\"#67e8f9\"> <circle cx=\"398\" cy=\"640\" r=\"5.5\" opacity=\"0.7\"/> <circle cx=\"616\" cy=\"628\" r=\"5\" opacity=\"0.6\"/> <circle cx=\"446\" cy=\"820\" r=\"4\" opacity=\"0.5\"/> <circle cx=\"566\" cy=\"828\" r=\"4\" opacity=\"0.45\"/> <circle cx=\"636\" cy=\"720\" r=\"3.5\" opacity=\"0.4\"/> </g> <g fill=\"#a5f3fc\" opacity=\"0.5\"> <path d=\"M742 500 l-13 22 h9 l-11 20 22 -26 h-10 z\"/> <path d=\"M292 528 l-11 19 h8 l-9 17 19 -22 h-9 z\"/> </g>";
    var MINI = "<use href=\"#__vh__boltShape\" fill=\"#7c4dff\" opacity=\"0.38\" filter=\"url(#__vh__soft28)\"/> <!-- plume behind --> <ellipse cx=\"504\" cy=\"600\" rx=\"58\" ry=\"15\" fill=\"#22d3ee\" opacity=\"0.5\" filter=\"url(#__vh__soft14)\"/> <!-- extruded side: the bolt has thickness --> <use href=\"#__vh__boltShape\" transform=\"translate(16 13)\" fill=\"url(#__vh__sideDark)\" stroke=\"url(#__vh__sideDark)\" stroke-width=\"44\" stroke-linejoin=\"round\"/> <use href=\"#__vh__boltShape\" transform=\"translate(16 13)\" fill=\"#000000\" opacity=\"0.12\"/> <use href=\"#__vh__mLimbs\"/> <use href=\"#__vh__mBody\"/> <g> <g class=\"vh-m-eye\" filter=\"url(#__vh__eyeGlow)\"> <ellipse cx=\"476\" cy=\"330\" rx=\"33\" ry=\"41\" fill=\"url(#__vh__eyeCore)\"/> <ellipse cx=\"560\" cy=\"330\" rx=\"33\" ry=\"41\" fill=\"url(#__vh__eyeCore)\"/> </g> <ellipse cx=\"467\" cy=\"315\" rx=\"10\" ry=\"12\" fill=\"#ffffff\"/> <ellipse cx=\"551\" cy=\"315\" rx=\"10\" ry=\"12\" fill=\"#ffffff\"/> <path d=\"M494 396 q24 20 48 0\" fill=\"none\" stroke=\"#eaf6ff\" stroke-width=\"9\" stroke-linecap=\"round\" opacity=\"0.9\"/> <ellipse cx=\"428\" cy=\"382\" rx=\"18\" ry=\"9\" fill=\"#22d3ee\" opacity=\"0.34\" filter=\"url(#__vh__soft6)\"/> <ellipse cx=\"606\" cy=\"382\" rx=\"15\" ry=\"8\" fill=\"#22d3ee\" opacity=\"0.26\" filter=\"url(#__vh__soft6)\"/> </g> <!-- plume (\u0646\u0633\u062e\u0629 56px: \u0644\u0647\u0628 \u0623\u0642\u0635\u0631) --> <path d=\"M504 706 C 493 678 485 656 483 634 C 481 612 479 596 477 582 C 489 574 497 571 504 571 C 511 571 519 574 531 582 C 529 596 527 612 525 634 C 523 656 515 678 504 706 Z\" fill=\"url(#__vh__flameOuter)\"/> <path d=\"M481 600 C 470 622 468 646 477 668 C 484 646 483 620 488 606 Z\" fill=\"url(#__vh__flameMid)\" opacity=\"0.5\"/> <path d=\"M527 600 C 538 622 540 646 531 668 C 524 646 525 620 520 606 Z\" fill=\"url(#__vh__flameMid)\" opacity=\"0.42\"/> <path d=\"M504 684 C 495 666 488 650 486 634 C 484 618 482 590 481 584 C 488 579 496 577 504 577 C 512 577 520 579 527 584 C 526 590 524 618 522 634 C 520 650 513 666 504 684 Z\" fill=\"url(#__vh__flameMid)\" opacity=\"0.96\"/> <path d=\"M504 650 C 499 638 496 630 495 620 C 494 610 492 588 492 584 C 497 582 501 581 504 581 C 507 581 511 582 516 584 C 516 588 514 610 513 620 C 512 630 509 638 504 650 Z\" fill=\"url(#__vh__flameInner)\"/> <ellipse cx=\"504\" cy=\"582\" rx=\"22\" ry=\"6\" fill=\"#ffffff\" opacity=\"0.95\"/>";
    var VBF = "252 196 556 646", VBM = "272 202 518 516";
    var n = 0;
    function art(kind, tag) {
      var key = '__vh__' + (tag || 'm') + (++n) + '_';
      var body = (kind === 'mini' ? MINI : FULL);
      var svg = '<defs>' + DEFS + '</defs>' + body;
      svg = svg.split('__vh__').join(key);
      return '<svg class="vh-m-art" viewBox="' + (kind === 'mini' ? VBM : VBF) + '" ' +
        'xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' + svg + '</svg>';
    }
    return { art: art };
  })();

  function vhMascotCSS() {
    if (document.getElementById('vhMascotCss')) return;
    var st = document.createElement('style');
    st.id = 'vhMascotCss';
    st.textContent = "\n.ai-fab .vh-m-art{width:100%;height:100%;display:block;pointer-events:none}\n.ai-av .vh-m-art{width:100%;height:100%;display:block;pointer-events:none}\n.ai-mascot .vh-m-art{position:relative;z-index:1;width:100%;height:100%;display:block;border-radius:50%;\n  background:radial-gradient(circle at 50% 40%,#2a1f63,#0a0718 76%)}\n.vh-m-eye{transform-box:fill-box;transform-origin:center}\n@keyframes vhBlink{0%,89%,100%{transform:scaleY(1)}93%{transform:scaleY(.07)}97%{transform:scaleY(1)}}\n@keyframes vhFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.2px)}}\n@keyframes vhPulse{0%{transform:scale(1)}38%{transform:scale(1.15)}100%{transform:scale(1)}}\n.vh-bub-head{display:flex;align-items:center;gap:9px;margin:0 0 7px}\n.vh-bub-head .ai-bub-t{margin:0;min-width:0}\n.vh-bub-av{width:38px;height:38px;border-radius:50%;overflow:hidden;flex:0 0 auto;display:grid;place-items:center;\n  border:1px solid rgba(0,212,232,.45);box-shadow:0 0 14px -6px rgba(0,212,232,.85);\n  background:radial-gradient(circle at 50% 40%,#2a1f63,#0a0718 76%)}\n.vh-bub-av .vh-m-art{width:100%;height:100%;display:block;pointer-events:none}\n@media (prefers-reduced-motion:no-preference){\n  .ai-fab .vh-m-art{animation:vhFloat 3.9s ease-in-out infinite}\n  .ai-fab:active .vh-m-art{animation:vhPulse .34s ease-out}\n  .vh-m-eye{animation:vhBlink 5.6s ease-in-out infinite}\n  .ai-mascot .vh-m-art{animation:vhFloat 4.6s ease-in-out infinite}\n}\n@media (prefers-reduced-motion:reduce){\n  .ai-fab .vh-m-art,.ai-mascot .vh-m-art,.vh-m-eye{animation:none!important}\n}\n";
    document.head.appendChild(st);
  }


  /* اسم المستخدم من بروفايل Supabase — بيرجع فاضي لو زائر أو مفيش اسم */
  function aiUserName() {
    try {
      const A = window.VHAuth;
      if (!A || !A.state) return '';
      const st = A.state();
      const u = st && st.user;
      if (!u) return '';
      const raw = String(u.name || u.full_name || '').replace(/\s+/g, ' ').trim();
      if (!raw) return '';
      return raw.split(' ')[0].slice(0, 18);
    } catch (e) { return ''; }
  }

  /* أول خطوة مش متعلّمة في أول مجال بدأه — دي اللي «كمّل من آخر مرحلة» بتوّدي عليها */
  function aiResume() {
    const started = D.fields.filter(function (f) { return progress[f.id] && Object.keys(progress[f.id]).length; });
    const f = started[0] || (aiCtx && aiCtx.field) || D.fields.filter(function (x) { return x.id === 'programming'; })[0] || D.fields[0];
    if (!f) return null;
    const bag = progress[f.id] || {};
    const phases = f.phases || [];
    for (let i = 0; i < phases.length; i++) {
      const ph = phases[i];
      const openStep = (ph.steps || []).filter(function (s) { return !bag[s.id]; })[0];
      if (openStep) {
        return { f: f, ph: ph, pi: i, step: openStep,
          done: (ph.steps || []).filter(function (s) { return bag[s.id]; }).length, total: (ph.steps || []).length };
      }
    }
    const ph0 = phases[0];
    if (!ph0) return null;
    return { f: f, ph: ph0, pi: 0, step: (ph0.steps || [])[0], done: (ph0.steps || []).length, total: (ph0.steps || []).length };
  }



  let aiAuthOff = null;

  /* لو المستخدم سجّل دخول/خروج والبانل فاضي قدامه: نحدّث الترحيب فورًا */
  function aiWatchAuth() {
    const A = window.VHAuth;
    if (aiAuthOff || !A || !A.onChange) return;
    aiAuthOff = A.onChange(() => {
      const el = aiPanel;
      if (!el || el.hidden || !el.classList.contains('ai-empty')) return;
      el.querySelector('#aiLog').innerHTML = aiGreeting();
      el.classList.add('ai-empty');
    });
  }

  function aiGreeting() {
    const nF = D.fields.length;
    const r = aiResume();
    const resumeSub = (r && r.step)
      ? ('المرحلة ' + (r.pi + 1) + ' — ' + r.ph.title + ' · ' + r.done + '/' + r.total + ' خطوة')
      : 'اختار أول مجال ليك وابدأ';
    let ctx = '';
    if (aiCtx && aiCtx.step) {
      ctx = `<div class="ai-msg bot ai-ctxmsg">
        <b>${esc(aiCtx.step.title)}</b><br>${esc(aiCtx.step.desc)}<br><br>
        اسألني أي حاجة: عايز مثال؟ مش فاهم كلمة؟ عايز ترتيب تذاكر بيه؟
      </div>`;
    } else if (aiCtx && aiCtx.field) {
      ctx = `<div class="ai-msg bot ai-ctxmsg">
        <b>انت جوه «${esc(aiCtx.field.name)}»</b><br>اسألني عن خطواته أو كورساته، أو اطلب مني أرشحلك مجال تاني.
      </div>`;
    }
    return `<div class="ai-welcome">
      <div class="ai-mascot"><span class="ai-mascot-glow" aria-hidden="true"></span>${VH_MASCOT.art('full', 'pg')}</div>
      <h3>${aiUserName() ? ('وحشتني يا ' + esc(aiUserName())) : 'أهلاً بيك'}</h3>
      <p class="ai-ask">هنذاكر إيه النهاردة؟</p>
      ${ctx}
      <div class="ai-rows">
        <button class="ai-row" type="button" data-ai-go="resume">
          <span class="ai-row-ic" aria-hidden="true">▸</span>
          <span class="ai-row-tx"><b>كمّل من آخر مرحلة</b><i>${esc(resumeSub)}</i></span>
          <span class="ai-row-go" aria-hidden="true">‹</span>
        </button>
        <button class="ai-row" type="button" data-ai-go="fields">
          <span class="ai-row-ic" aria-hidden="true">＋</span>
          <span class="ai-row-tx"><b>ابدأ مجال جديد</b><i>${nF} مجال جاهز تختار منهم</i></span>
          <span class="ai-row-go" aria-hidden="true">‹</span>
        </button>
        <button class="ai-row" type="button" data-ai-go="exam">
          <span class="ai-row-ic" aria-hidden="true">✓</span>
          <span class="ai-row-tx"><b>امتحنّي في حاجة</b><i>اختبار سريع على اللي اتعلّمته</i></span>
          <span class="ai-row-go" aria-hidden="true">‹</span>
        </button>
        <button class="ai-row p" type="button" data-ai-ask="إيه الجديد في المنصة؟">
          <span class="ai-row-ic" aria-hidden="true">✦</span>
          <span class="ai-row-tx"><b>إيه الجديد؟</b><i>آخر اللي اتضاف على المنصة</i></span>
          <span class="ai-row-go" aria-hidden="true">‹</span>
        </button>
      </div>
    </div>`;
  }

  function openAIAssistant(field, step) {
    fabBubHide();
    const el = buildAIPanel();
    aiCtx = field ? { field: field, step: step || null } : null;
    aiHistory = [];
    el.hidden = false;
    el.querySelector('#aiTitle').textContent = 'مساعد VoltHub';
    el.querySelector('#aiCtxLabel').textContent = field ? field.name : '';
    const log = el.querySelector('#aiLog');
    log.innerHTML = aiGreeting();
    el.classList.add('ai-empty');
    aiWatchAuth();
    const input = el.querySelector('#aiInput');
    setTimeout(() => input.focus(), 60);
  }

  function openAI(field, stepId) {
    const step = allSteps(field).find(s => s.id === stepId);
    if (!step) return;
    openAIAssistant(field, step);
  }

  /* ===================== ماسكوت «فولت»: سحب + فقاعة سريعة =====================
     (٢٠ ديسمبر ٢٠٢٦) الماسكوت بقى:
       • بيتسحب بالـpointer (ماوس ولمس) وبيفضل في مكانه بعد الريلود (localStorage)،
         ومحصور جوه الشاشة — ومابيركبش على الشريط السفلي (بيوقف فوقه بالظبط).
       • ضغطة خفيفة = فقاعة صغيرة: «كمل» · «امتحني» · «اسألني».
       • ضغطة مطوّلة (أو «افتح صفحة المساعد») = المساعد الكامل زي الأول بالظبط.
       • السحب مابيعملش click خالص (بنحرس الـclick بـfabGuard). */
  const K_FABPOS = 'volthub.mascot.pos.v1';
  const FAB_PAD = 8;      /* مسافة أمان من حواف الشاشة */
  const FAB_LONG = 550;   /* مدة الضغطة المطوّلة */
  const FAB_SLOP = 6;     /* أقل حركة بتتحسب سحب مش ضغطة */
  const FAB_TABS = ['roadmap', 'extensions', 'frameworks', 'videos', 'playlists', 'courses', 'books', 'library', 'summary',
    'prompts', 'news', 'opportunities', 'creators', 'tools', 'templates', 'files', 'notes'];

  let fabEl = null, fabBub = null, fabDrag = null, fabLP = 0, fabGuard = 0, fabBubOpen = false;

  function fabReadPos() {
    try {
      const p = JSON.parse(localStorage.getItem(K_FABPOS) || 'null');
      if (p && isFinite(p.l) && isFinite(p.t)) return { l: +p.l, t: +p.t };
    } catch (e) { /* مش مشكلة */ }
    return null;
  }
  function fabSavePos(l, t) {
    try { localStorage.setItem(K_FABPOS, JSON.stringify({ l: Math.round(l), t: Math.round(t), at: Date.now() })); } catch (e) {}
  }
  function fabSize() {
    const r = fabEl ? fabEl.getBoundingClientRect() : null;
    return { w: (r && r.width) || 54, h: (r && r.height) || 54 };
  }

  /* الحدود المسموح بيها: الشاشة نفسها، تحت البار العلوي، وفوق الشريط السفلي */
  function fabBounds() {
    const s = fabSize();
    let minX = FAB_PAD, maxX = window.innerWidth - s.w - FAB_PAD;
    let minY = FAB_PAD, maxY = window.innerHeight - s.h - FAB_PAD;
    const top = document.querySelector('.vhx-nav');
    if (top) {
      const tr = top.getBoundingClientRect();
      if (tr.height && getComputedStyle(top).position !== 'static') minY = Math.max(minY, tr.bottom + 6);
    }
    const nav = document.querySelector('.vhx-tabs');
    if (nav) {
      const nr = nav.getBoundingClientRect();
      const vis = getComputedStyle(nav).display !== 'none' && nr.height > 0 && nr.width > 0;
      if (vis) {
        if (nr.height > nr.width * 1.4) {
          /* موبايل بالعرض: الشريط بقى rail رأسي — بنحصر ضده أفقيًا */
          if (nr.left > window.innerWidth / 2) maxX = Math.min(maxX, nr.left - s.w - FAB_PAD);
          else minX = Math.max(minX, nr.right + FAB_PAD);
        } else {
          /* الشريط السفلي العايم: الماسكوت بيقف فوقه بالظبط */
          maxY = Math.min(maxY, nr.top - s.h - FAB_PAD);
        }
      }
    }
    if (maxX < minX) maxX = minX;
    if (maxY < minY) maxY = minY;
    return { minX: minX, maxX: maxX, minY: minY, maxY: maxY };
  }

  /* تثبيت المكان (بـleft/top عشان مايتأثرش باتجاه الصفحة) + حصر + حفظ
     persist = المكان ده المستخدم هو اللي اختاره (بيتحفظ ويثبت بعد الريلود). */
  function fabPlace(l, t, persist) {
    if (!fabEl) return null;
    const b = fabBounds();
    const x = Math.max(b.minX, Math.min(b.maxX, l));
    const y = Math.max(b.minY, Math.min(b.maxY, t));
    fabEl.classList.add('is-moved');
    if (persist) fabEl.classList.add('is-user');
    fabEl.style.left = Math.round(x) + 'px';
    fabEl.style.top = Math.round(y) + 'px';
    if (persist) fabSavePos(x, y);
    if (fabBubOpen) fabBubPlace();
    return { x: x, y: y };
  }
  function fabClamp() {
    if (!fabEl || !fabEl.classList.contains('is-moved')) return;
    fabPlace(parseFloat(fabEl.style.left) || 0, parseFloat(fabEl.style.top) || 0,
      fabEl.classList.contains('is-user'));
  }
  /* المكان الافتراضي (بتاع الـCSS) ممكن يقع فوق الشريط — زي الموبايل بالعرض
     لما الشريط يبقى rail على اليمين. بنزحزحه لأقرب مكان فاضي من غير ما نحفظه،
     فأول ما الشاشة ترجع بورتريه بيرجع لمكانه الافتراضي. */
  function fabAutoAvoid() {
    if (!fabEl || fabEl.classList.contains('is-user')) return;
    const nav = document.querySelector('.vhx-tabs');
    if (!nav) return;
    const n = nav.getBoundingClientRect();
    if (!n.width || !n.height || getComputedStyle(nav).display === 'none') return;
    const f = fabEl.getBoundingClientRect();
    const overlap = f.left < n.right && f.right > n.left && f.top < n.bottom && f.bottom > n.top;
    if (!overlap) return;
    if (n.height > n.width * 1.4) {
      fabPlace(n.left > window.innerWidth / 2 ? (n.left - f.width - FAB_PAD) : (n.right + FAB_PAD), f.top, false);
    } else {
      fabPlace(f.left, n.top - f.height - FAB_PAD, false);
    }
  }
  /* الشاشة اتغيرت: لو المستخدم سحب الماسكوت بنحصر مكانه، ولو لسه في مكانه
     الافتراضي بنرجّعه للافتراضي ونتأكد إنه مش راكب على الشريط */
  function fabOnResize() {
    if (!fabEl) return;
    if (fabEl.classList.contains('is-user')) fabClamp();
    else {
      fabEl.classList.remove('is-moved');
      fabEl.style.left = '';
      fabEl.style.top = '';
      fabAutoAvoid();
    }
    syncBottomReserve();
  }

  /* مساحة سفلية محسوبة: الشريط السفلي + الماسكوت نفسه — عشان آخر كارت مايتغطاش */
  function syncBottomReserve() {
    let v = 0;
    const nav = document.querySelector('.vhx-tabs');
    if (nav) {
      const nr = nav.getBoundingClientRect();
      if (getComputedStyle(nav).display !== 'none' && nr.height > 0) v = Math.max(0, window.innerHeight - nr.top) + 10;
    }
    const fh = fabEl ? fabEl.getBoundingClientRect().height : 0;
    if (fh) v += fh + 12;
    v += 14;
    try { document.documentElement.style.setProperty('--vh-bottom', Math.round(v) + 'px'); } catch (e) {}
  }

  /* ---------- سياق «المرحلة اللي هو فيها» ---------- */
  function fabFirstOpenStep(f) {
    const bag = progress[f.id] || {};
    const phases = f.phases || [];
    for (let i = 0; i < phases.length; i++) {
      const ph = phases[i];
      const open = (ph.steps || []).filter(function (s) { return !bag[s.id]; })[0];
      if (open) return { pi: i, phase: ph, step: open };
    }
    const ph0 = phases[0];
    return ph0 ? { pi: 0, phase: ph0, step: (ph0.steps || [])[0] || null } : null;
  }

  function fabCtx() {
    let f = null, pi = -1, phase = null, step = null, fromRoute = false;
    const m = (location.hash || '').match(/^#\/f\/([A-Za-z0-9_-]+)(?:\/([^/?#]+))?(?:\/([^/?#]+))?/);
    if (m) {
      f = fieldById(m[1]) || null;
      let tab = m[2] || '', sid = m[3] || '';
      /* لو الراوت مش فيه تاب (خطوة بس) بنعرفها من القايمة */
      if (tab && !sid && FAB_TABS.indexOf(tab) === -1) { sid = tab; tab = ''; }
      if (f && sid) {
        const p = phaseIndexForStep(f, decodeURIComponent(sid));
        if (p >= 0) {
          pi = p;
          phase = f.phases[p];
          step = (phase.steps || []).filter(function (s) { return s.id === decodeURIComponent(sid); })[0] || null;
          fromRoute = !!step;
        }
      }
      if (f && !step) {
        const o = fabFirstOpenStep(f);
        if (o) { pi = o.pi; phase = o.phase; step = o.step; }
      }
    } else {
      const r = aiResume();
      if (r) { f = r.f; pi = r.pi; phase = r.ph; step = r.step; }
    }
    if (!f) return null;
    const bag = progress[f.id] || {};
    const steps = (phase && phase.steps) || [];
    let done = 0;
    steps.forEach(function (s) { if (bag[s.id]) done++; });
    return {
      f: f, pi: pi, phase: phase, step: step, done: done, total: steps.length, fromRoute: fromRoute,
      started: !!(progress[f.id] && Object.keys(progress[f.id]).length)
    };
  }

  /* ---------- الفقاعة الصغيرة ---------- */
  function fabBubBuild() {
    if (fabBub) return fabBub;
    const el = document.createElement('div');
    el.className = 'ai-bub';
    el.id = 'aiBub';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'مساعد فولت السريع');
    el.innerHTML = '<div class="vh-bub-head"><span class="vh-bub-av">' + VH_MASCOT.art('full', 'bub') + '</span>' +
      '<p class="ai-bub-t">عايز ايه يا DevVoltX؟</p></div>' +
      '<p class="ai-bub-s" id="aiBubSub"></p>' +
      '<div class="ai-bub-rows">' +
        '<button class="ai-bub-b main" type="button" data-bub="resume"><b>كمل</b></button>' +
        '<div class="ai-bub-two">' +
          '<button class="ai-bub-b" type="button" data-bub="exam"><b>امتحني</b></button>' +
          '<button class="ai-bub-b" type="button" data-bub="ask"><b>اسألني</b></button>' +
        '</div>' +
      '</div>' +
      '<p class="ai-bub-hint" id="aiBubHint" hidden></p>' +
      '<button class="ai-bub-open" type="button" data-bub="open">افتح صفحة المساعد</button>';
    document.body.appendChild(el);
    el.addEventListener('click', function (e) {
      const t = e.target && e.target.closest ? e.target.closest('[data-bub]') : null;
      if (!t || t.disabled) return;
      e.preventDefault();
      fabBubAct(t.getAttribute('data-bub'));
    });
    fabBub = el;
    return el;
  }

  function fabBubFill() {
    const c = fabCtx();
    const sub = fabBub.querySelector('#aiBubSub');
    const hint = fabBub.querySelector('#aiBubHint');
    const bResume = fabBub.querySelector('[data-bub="resume"]');
    const bExam = fabBub.querySelector('[data-bub="exam"]');
    const ex = window.VOLTHUB_EXAMS;

    if (!c) {
      sub.textContent = 'لسه مفيش مجال مفتوح';
    } else if (!c.started && !c.fromRoute) {
      sub.textContent = 'أول خطوة في «' + c.f.name + '»';
    } else {
      sub.textContent = 'المرحلة ' + (c.pi + 1) + (c.phase ? (' · ' + c.phase.title) : '') + ' · ' + c.done + '/' + c.total + ' خطوة';
    }
    sub.title = sub.textContent;

    bResume.disabled = !(c && c.step);
    bResume.title = bResume.disabled ? 'مفيش خطوة جاهزة دلوقتي' : ('روح لـ«' + (c.step.title || '') + '»');

    const stageOk = !!(c && c.f && c.pi >= 0 && ex && ex.hasStage && ex.hasStage(c.f.id, c.pi));
    const fieldOk = !!(c && c.f && !isRefField(c.f.id) && ex && ex.hasField && ex.hasField(c.f.id));
    bExam.disabled = !stageOk;

    if (stageOk) {
      hint.hidden = true;
      hint.innerHTML = '';
      bExam.title = 'اختبار المرحلة ' + (c.pi + 1);
    } else {
      hint.hidden = false;
      if (!c) {
        hint.textContent = 'اختار مجال الأول عشان أقدر أمتحنك.';
      } else if (fieldOk) {
        hint.innerHTML = 'المرحلة دي ملهاش اختبار لسه — بس تقدر ' +
          '<button class="ai-bub-link" type="button" data-bub="fieldexam">تختبر المجال كامل</button>.';
      } else {
        hint.textContent = 'مفيش اختبار جاهز للمرحلة دي لسه.';
      }
      bExam.title = 'مفيش اختبار للمرحلة دي';
    }
  }

  function fabBubPlace() {
    if (!fabBub || !fabEl) return;
    const r = fabEl.getBoundingClientRect();
    const bw = fabBub.offsetWidth, bh = fabBub.offsetHeight;
    const gap = 10;
    let top = r.top - bh - gap;
    if (top < 8) top = Math.min(window.innerHeight - bh - 12, r.bottom + gap);
    let left = r.left + (r.width / 2) - (bw / 2);
    left = Math.max(10, Math.min(window.innerWidth - bw - 10, left));
    const topPx = Math.round(Math.max(8, top));
    fabBub.style.top = topPx + 'px';
    fabBub.style.left = Math.round(left) + 'px';
    /* ذيل الفقاعة بيشاور على الماسكوت */
    const above = (topPx + bh) <= r.top + 2;
    fabBub.classList.toggle('vh-tail-b', above);
    fabBub.classList.toggle('vh-tail-t', !above);
    const tx = Math.max(22, Math.min(bw - 22, (r.left + r.width / 2) - left));
    fabBub.style.setProperty('--vh-tx', Math.round(tx) + 'px');
  }

  function fabBubShow() {
    fabBubBuild();
    fabBubFill();
    fabBubOpen = true;
    fabBub.classList.add('is-on');
    fabBubPlace();
    requestAnimationFrame(fabBubPlace);
  }
  function fabBubHide() {
    fabBubOpen = false;
    if (fabBub) fabBub.classList.remove('is-on');
  }
  function fabBubToggle() {
    if (fabBubOpen) fabBubHide(); else fabBubShow();
  }

  function fabFlashStep(stepId) {
    const el = document.getElementById('step-' + cssId(stepId));
    if (!el) return;
    toggleStep(el, true);
    try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { el.scrollIntoView(); }
    el.classList.add('ai-flash');
    setTimeout(function () { el.classList.remove('ai-flash'); }, 1900);
  }

  /* تنفيذ أزرار الفقاعة */
  function fabBubAct(kind) {
    const c = fabCtx();
    if (kind === 'open') { fabBubHide(); openAIAssistant(); return; }
    if (kind === 'ask') { fabBubHide(); openAIAssistant(c && c.f, c && c.step); return; }
    if (kind === 'resume') {
      if (!c || !c.step) return;
      fabBubHide();
      const target = '#/f/' + c.f.id + '/roadmap/' + encodeURIComponent(c.step.id);
      if (location.hash === target) { fabFlashStep(c.step.id); return; }
      location.hash = target;
      return;
    }
    if (kind === 'exam' || kind === 'fieldexam') {
      const ex = window.VOLTHUB_EXAMS;
      if (!c || !c.f || !ex) return;
      fabBubHide();
      const ok = kind === 'exam' ? ex.open(c.f.id, c.pi) : ex.open(c.f.id, 'f');
      if (!ok) toast(kind === 'exam' ? 'مفيش أسئلة جاهزة للمرحلة دي' : 'مفيش أسئلة جاهزة للمجال ده');
    }
  }

  function vhMascotCSS2() {
    if (document.getElementById('vhMascotCss2')) return;
    var st = document.createElement('style');
    st.id = 'vhMascotCss2';
    st.textContent = "\n/* ===== \u062a\u0639\u062f\u064a\u0644\u0627\u062a 6:22 \u2014 \u0645\u0646 \u063a\u064a\u0631 \u0625\u0637\u0627\u0631 + \u0641\u0642\u0627\u0639\u0629 \u0634\u0627\u062a ===== */\n.ai-fab,.ai-fab:hover,.ai-fab:focus-visible,.ai-fab.is-drag,.ai-fab.is-grab{\n  background:transparent!important;border:0!important;box-shadow:none!important;\n  border-radius:0!important;overflow:visible!important;\n}\n.ai-fab:focus-visible{outline:2px solid #22d3ee;outline-offset:7px;border-radius:50%!important}\n.ai-av{border:0!important;background:transparent!important;box-shadow:none!important;overflow:visible!important}\n.ai-mascot .vh-m-art{background:none!important;border-radius:0!important}\n.ai-mascot-glow{display:none!important}\n.vh-bub-av{border:0!important;background:transparent!important;box-shadow:none!important;overflow:visible!important}\n\n/* \u0630\u064a\u0644 \u0627\u0644\u0641\u0642\u0627\u0639\u0629 */\n.ai-bub::before,.ai-bub::after{content:\"\";position:absolute;width:0;height:0;border-style:solid;pointer-events:none}\n.ai-bub.vh-tail-b::after{border-width:11px 9px 0 9px;border-color:rgba(11,8,26,.99) transparent transparent transparent;\n  bottom:-11px;left:calc(var(--vh-tx,50%) - 9px)}\n.ai-bub.vh-tail-b::before{border-width:12px 10px 0 10px;border-color:rgba(0,212,232,.32) transparent transparent transparent;\n  bottom:-12px;left:calc(var(--vh-tx,50%) - 10px)}\n.ai-bub.vh-tail-t::after{border-width:0 9px 11px 9px;border-color:transparent transparent rgba(24,17,54,.98) transparent;\n  top:-11px;left:calc(var(--vh-tx,50%) - 9px)}\n.ai-bub.vh-tail-t::before{border-width:0 10px 12px 10px;border-color:transparent transparent rgba(0,212,232,.32) transparent;\n  top:-12px;left:calc(var(--vh-tx,50%) - 10px)}\n\n/* \u062f\u062e\u0648\u0644 \u0639\u0627\u0626\u0645 \u0632\u064a \u0631\u0633\u0627\u0644\u0629 \u0634\u0627\u062a + \u0637\u0641\u0648 \u062e\u0641\u064a\u0641 \u0628\u0639\u062f\u0647\u0627 */\n@keyframes vhBubIn{0%{opacity:0;transform:translateY(18px) scale(.94)}55%{opacity:1}100%{opacity:1;transform:none}}\n@keyframes vhBubInD{0%{opacity:0;transform:translateY(-18px) scale(.94)}55%{opacity:1}100%{opacity:1;transform:none}}\n@keyframes vhBubBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}\n.ai-bub.is-on{animation:vhBubIn .34s cubic-bezier(.2,.9,.25,1) both, vhBubBob 4.4s ease-in-out .42s infinite}\n.ai-bub.vh-tail-t.is-on{animation-name:vhBubInD,vhBubBob}\n@media (prefers-reduced-motion:reduce){\n  .ai-bub.is-on{animation:none!important}\n}\n";
    document.head.appendChild(st);
  }

  function buildAIFab() {
    if (document.querySelector('.ai-fab')) return;
    vhMascotCSS();
    vhMascotCSS2();
    const b = document.createElement('button');
    b.className = 'ai-fab';
    b.type = 'button';
    b.title = 'مساعد الموقع — اسحبني من مكاني';
    b.setAttribute('aria-label', 'مساعد الموقع — ضغطة تفتح الفقاعة، وضغطة مطوّلة تفتح المساعد الكامل');
    b.setAttribute('aria-haspopup', 'dialog');
    b.innerHTML = VH_MASCOT.art('mini', 'fab');
    document.body.appendChild(b);
    fabEl = b;

    /* المكان المحفوظ من آخر مرة (لو مفيش، بنتأكد إن الافتراضي مش راكب على الشريط) */
    const saved = fabReadPos();
    requestAnimationFrame(function () {
      if (saved) fabPlace(saved.l, saved.t, true);
      else fabAutoAvoid();
      syncBottomReserve();
    });

    b.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const r = b.getBoundingClientRect();
      fabDrag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, l0: r.left, t0: r.top, moved: false, long: false };
      try { b.setPointerCapture(e.pointerId); } catch (err) {}
      b.classList.add('is-grab');
      clearTimeout(fabLP);
      fabLP = setTimeout(function () {
        if (!fabDrag || fabDrag.moved) return;
        fabDrag.long = true;
        fabGuard = performance.now() + 700;
        b.classList.remove('is-grab');
        fabBubHide();
        if (navigator.vibrate) { try { navigator.vibrate(12); } catch (err) {} }
        openAIAssistant();   /* الضغطة المطوّلة = المساعد الكامل زي الأول */
      }, FAB_LONG);
    });

    b.addEventListener('pointermove', function (e) {
      if (!fabDrag || e.pointerId !== fabDrag.id) return;
      const dx = e.clientX - fabDrag.x0, dy = e.clientY - fabDrag.y0;
      if (!fabDrag.moved && (Math.abs(dx) > FAB_SLOP || Math.abs(dy) > FAB_SLOP)) {
        fabDrag.moved = true;
        clearTimeout(fabLP);
        b.classList.add('is-drag');
        document.body.classList.add('ai-fab-dragging');
        fabBubHide();
      }
      if (!fabDrag.moved) return;
      if (e.cancelable) e.preventDefault();
      fabPlace(fabDrag.l0 + dx, fabDrag.t0 + dy, false);
    });

    b.addEventListener('pointerup', function (e) {
      if (!fabDrag || e.pointerId !== fabDrag.id) return;
      clearTimeout(fabLP);
      const moved = fabDrag.moved, long = fabDrag.long;
      fabDrag = null;
      b.classList.remove('is-grab', 'is-drag');
      document.body.classList.remove('ai-fab-dragging');
      try { b.releasePointerCapture(e.pointerId); } catch (err) {}
      if (moved) {
        fabGuard = performance.now() + 500;
        const r = b.getBoundingClientRect();
        b.classList.add('is-snap');
        fabPlace(r.left, r.top, true);   /* snap جوه الحدود + حفظ المكان */
        setTimeout(function () { b.classList.remove('is-snap'); }, 240);
        return;
      }
      if (long) { fabGuard = performance.now() + 500; return; }
      fabGuard = performance.now() + 500;
      fabBubToggle();                    /* ضغطة خفيفة = الفقاعة */
    });

    b.addEventListener('pointercancel', function () {
      if (!fabDrag) return;
      const wasMoved = fabDrag.moved;
      fabDrag = null;
      clearTimeout(fabLP);
      b.classList.remove('is-grab', 'is-drag');
      document.body.classList.remove('ai-fab-dragging');
      if (wasMoved) {
        const r = b.getBoundingClientRect();
        fabPlace(r.left, r.top, true);
      }
    });

    /* الكيبورد (Enter/Space) بيفتح الفقاعة — والسحب مابيوصلش هنا خالص */
    b.addEventListener('click', function (e) {
      if (performance.now() < fabGuard) { e.preventDefault(); e.stopPropagation(); return; }
      fabBubToggle();
    });
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    /* قفل الفقاعة: ضغطة برّا أو Escape أو تغيير الصفحة */
    document.addEventListener('pointerdown', function (e) {
      if (!fabBubOpen) return;
      const t = e.target;
      if (fabBub && fabBub.contains(t)) return;
      if (fabEl && fabEl.contains(t)) return;
      fabBubHide();
    }, true);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && fabBubOpen) fabBubHide();
    });
    window.addEventListener('hashchange', fabBubHide);

    /* الشاشة اتغيرت (لف الموبايل/تصغير النافذة): نحصر المكان ونجدد المساحة السفلية */
    window.addEventListener('resize', fabOnResize);
    window.addEventListener('orientationchange', function () { setTimeout(fabOnResize, 280); });

    fabBubBuild();
    syncBottomReserve();
  }

  /* رسالة عربية قصيرة للمستخدم. نص الـAPI الخام بيروح للكونسول بس
     (عشان مايظهرش إنجليزي مكسور قدام حد)، وبنستخدمه هنا للتصنيف فقط. */
  function aiUserError(msg) {
    const e = new Error(msg);
    e.vhUser = true;
    return e;
  }

  function aiErrMsg(status, data) {
    const errObj = (data && data.error) || null;
    const raw = errObj && errObj.message ? String(errObj.message) : '';
    const code = errObj && errObj.status ? String(errObj.status) : '';
    try { if (status || raw || code) console.warn('[VoltHub AI] HTTP ' + status + ' ' + code + ' — ' + raw); } catch (x) {}
    const keyIssue = status === 401 || status === 403
      || /api[\s_-]*key|credential|permission/i.test(raw)
      || /^(UNAUTHENTICATED|PERMISSION_DENIED|API_KEY_INVALID)$/.test(code);
    if (keyIssue) return 'المفتاح مش صالح. اعمله من Google AI Studio وحطه في ⚙.';
    if (status === 404 || /is not found|not supported|does not exist/i.test(raw)) {
      const cur = aiCfg.model || AI_MODEL_DEFAULT;
      return cur === AI_MODEL_DEFAULT
        ? 'الموديل «' + cur + '» مش متاح على المفتاح ده. افتح ⚙ واضغط «جيب الموديلات المتاحة» واختار واحد.'
        : 'الموديل «' + cur + '» مش متاح على المفتاح ده. غيّره من ⚙ (جرّب ' + AI_MODEL_DEFAULT + ').';
    }
    if (status === 429 || /quota|rate limit|RESOURCE_EXHAUSTED/i.test(raw) || /RESOURCE_EXHAUSTED/.test(code)) {
      return 'وصلت لحد الاستخدام المسموح، استنى شوية وجرب تاني.';
    }
    if (status >= 500) return 'سيرفر جوجل مش رادّ دلوقتي. جرّب بعد شوية.';
    return 'حصلت مشكلة في الاتصال، جرب تاني.';
  }

  async function aiFetchModels(key) {
    const url = 'https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=' + encodeURIComponent(key);
    const res = await fetch(url);
    const data = await res.json().catch(() => null);
    if (!res.ok) throw aiUserError(aiErrMsg(res.status, data));
    const list = (data && data.models ? data.models : [])
      .filter(m => (m.supportedGenerationMethods || []).indexOf('generateContent') >= 0)
      .map(m => String(m.name || '').replace(/^models\//, ''))
      .filter(Boolean);
    return list;
  }

  async function aiSend(text) {
    const el = buildAIPanel();
    const log = el.querySelector('#aiLog');

    if (!aiCfg.key) {
      log.insertAdjacentHTML('beforeend', `<div class="ai-msg err">محتاج تحط مفتاح Gemini الأول من ⚙ فوق. المفتاح بيتحفظ في المتصفح بس.</div>`);
      openAISettings();
      return;
    }

    el.classList.remove('ai-empty');
    aiRetrieved = aiSearch(text);
    aiHistory.push({ role: 'user', text: text });
    log.insertAdjacentHTML('beforeend', `<div class="ai-msg me">${esc(text)}</div>`);
    const pending = document.createElement('div');
    pending.className = 'ai-msg bot pending';
    pending.textContent = 'بيفكر…';
    log.appendChild(pending);
    log.scrollTop = log.scrollHeight;

    try {
      const model = (aiCfg.model || AI_MODEL_DEFAULT).trim();
      const url = 'https://generativelanguage.googleapis.com/v1beta/models/'
        + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(aiCfg.key);
      const contents = aiHistory.slice(-8).map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: aiSystemPrompt() }] },
          contents: contents,
          generationConfig: { temperature: 0.7, maxOutputTokens: 700 }
        })
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw aiUserError(aiErrMsg(res.status, data));
      const cand = data && data.candidates && data.candidates[0];
      const out = cand && cand.content && cand.content.parts
        ? cand.content.parts.map(p => p.text || '').join('').trim() : '';
      pending.remove();
      if (!out) throw aiUserError('الرد جه فاضي. جرّب تصيغ السؤال بطريقة تانية.');
      aiHistory.push({ role: 'model', text: out });
      log.insertAdjacentHTML('beforeend', `<div class="ai-msg bot">${linkify(esc(out)).replace(/\n/g, '<br>')}</div>`);
      if (aiRetrieved.length) {
        const chips = aiRetrieved.slice(0, 3).map(r => {
          const label = r.kind === 'step' ? (r.phaseTitle + ' · ' + r.stepTitle)
            : (r.kind === 'phase' ? r.phaseTitle : (r.kind === 'course' ? 'كورسات ' + r.fieldName : r.fieldName));
          const href = '#/f/' + r.fieldId + '/roadmap';
          return '<a class="ai-chip" href="' + href + '">افتح: ' + esc(String(label).slice(0, 46)) + '</a>';
        }).join('');
        log.insertAdjacentHTML('beforeend', '<div class="ai-chips">' + chips + '</div>');
      }
    } catch (e) {
      pending.remove();
      let msg;
      if (e && e.vhUser) {
        msg = e.message;
      } else {
        try { console.warn('[VoltHub AI]', e); } catch (x) {}
        msg = (e && e.name === 'TypeError')
          ? 'مفيش اتصال بالإنترنت، أو المتصفح منع الطلب.'
          : 'حصلت مشكلة في الاتصال، جرب تاني.';
      }
      log.insertAdjacentHTML('beforeend', `<div class="ai-msg err">${esc(msg)}</div>`);
    }
    log.scrollTop = log.scrollHeight;
  }

  /* ---- وضع العرض: الزرار اللي جوه الإعدادات بيستخدم نفس المتحكّم المشترك
     (orientation.js) اللي شغّال في كل صفحات الموقع، عشان الحالة تفضل متزامنة
     بين الزرار العايم والزرار اللي هنا. ---- */
  function vhFullscreenEl() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }
  /* ستايل سويتش العرض — بيتحقن مرة واحدة */
  function ensureRotCSS() {
    if (document.getElementById('vhRotCSS')) return;
    const st = document.createElement('style');
    st.id = 'vhRotCSS';
    st.textContent = [
      '.vh-rot-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}',
      '.vh-switch{display:inline-flex;align-items:center;gap:9px;padding:7px 13px;border-radius:999px;',
      'border:1px solid var(--line-strong);background:rgba(255,255,255,.05);color:var(--text);',
      'font:800 12.5px/1 Cairo,system-ui,Tahoma,sans-serif;cursor:pointer}',
      '.vh-switch i{width:34px;height:18px;border-radius:999px;background:rgba(255,255,255,.16);position:relative;transition:background .16s}',
      '.vh-switch i::after{content:"";position:absolute;top:2px;right:2px;width:14px;height:14px;border-radius:50%;background:#fff;transition:transform .16s}',
      '.vh-switch.on{background:rgba(139,92,246,.26);border-color:rgba(167,139,250,.6)}',
      '.vh-switch.on i{background:#8b5cf6}',
      '.vh-switch.on i::after{transform:translateX(-16px)}'
    ].join('');
    document.head.appendChild(st);
  }

  function bindRotateControl(scope) {
    const sw = scope.querySelector('[data-rot-toggle]');
    const fsBtn = scope.querySelector('[data-rot-fs]');
    const st = scope.querySelector('[data-rotstatus]');
    if (!sw) return;
    ensureRotCSS();
    const L = window.VHLandscape;
    const sync = () => {
      const on = L ? L.isOn() : false;
      sw.classList.toggle('on', on);
      sw.setAttribute('aria-checked', on ? 'true' : 'false');
      if (fsBtn) fsBtn.textContent = (L ? L.isFullscreen() : !!vhFullscreenEl()) ? 'اخرج من ملء الشاشة' : 'ملء الشاشة';
    };
    sync();
    sw.addEventListener('click', () => {
      if (!L) { if (st) st.textContent = 'إعداد العرض مش متحمّل في الصفحة دي.'; return; }
      const on = L.toggle();
      if (st) st.textContent = on
        ? 'اتحفظ — الصفحة بقت بالعرض، وده هيطبق على كل صفحات الموقع.'
        : 'اتحفظ — رجعنا للوضع الطولي.';
      sync();
    });
    if (fsBtn) fsBtn.addEventListener('click', () => {
      if (!L) { if (st) st.textContent = 'ملء الشاشة مش متاح في الصفحة دي.'; return; }
      if (L.isFullscreen()) { L.exitFullscreen().then(sync, sync); return; }
      L.fullscreen().then(sync, () => { if (st) st.textContent = 'المتصفح رفض ملء الشاشة — جرّب تاني.'; });
    });
    if (!window.__vhRotBound) {
      window.__vhRotBound = true;
      document.addEventListener('fullscreenchange', sync);
      document.addEventListener('webkitfullscreenchange', sync);
    }
    if (L && L.onChange) L.onChange(sync);
  }

  function openAISettings() {
    let ov = document.querySelector('.ai-modal');
    if (ov) { ov.remove(); }
    ov = document.createElement('div');
    ov.className = 'ai-modal';
    ov.innerHTML = `
      <div class="ai-modal-box" role="dialog" aria-modal="true" aria-label="إعدادات المساعد">
        <div class="ai-modal-head">
          <h3>إعدادات المساعد</h3>
          <button class="ai-mini" type="button" data-close aria-label="إغلاق">✕</button>
        </div>
        <div class="vh-rot">
          <b>وضع العرض</b>
          <p class="ai-hint" style="margin:6px 0 8px">الموقع شغال بالطول زي ما هو. شغّل «العرض بالعرض» لو عايزه مقلوب — الإعداد بيتحفظ على جهازك وبيتطبّق على كل صفحات الموقع، ومفيش زرار عايم في الصفحات.</p>
          <div class="vh-rot-row">
            <button class="vh-switch" type="button" role="switch" aria-checked="false" data-rot-toggle><i aria-hidden="true"></i><span>العرض بالعرض</span></button>
            <button class="btn ghost" type="button" data-rot-fs style="padding:6px 12px">ملء الشاشة</button>
          </div>
          <p class="ai-hint" data-rotstatus style="margin:8px 0 0"></p>
        </div>
        <p class="ai-hint"><b>إزاي تجيب المفتاح — ٣ خطوات:</b></p>
        <ol class="ai-hint" style="padding-inline-start:20px;margin:0 0 10px">
          <li>افتح صفحة إنشاء المفتاح من الزرار اللي تحت، وسجّل دخول بحساب Google.</li>
          <li>اضغط «Create API key»، واختار مشروع، وانسخ المفتاح اللي هيظهر.</li>
          <li>ارجع هنا، الصق المفتاح في الخانة اللي تحت، واضغط «حفظ».</li>
        </ol>
        <a href="${AI_KEY_URL}" target="_blank" rel="noopener noreferrer" style="display:block;text-align:center;padding:11px 14px;margin:0 0 12px;border-radius:10px;background:#5b8cff;color:#0b1020;font-weight:700;text-decoration:none">افتح صفحة إنشاء المفتاح ↗</a>
        <p class="ai-hint">شرح بالفيديو:
          ${AI_VIDEOS.map(v => `<a href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener noreferrer">${esc(v.title)}</a>`).join(' · ')}
        </p>
        <p class="ai-hint">المفتاح بيتحفظ في المتصفح بتاعك بس (localStorage)، ومش بيتبعت لأي مكان غير جوجل. التوثيق الرسمي: <a href="${AI_DOCS_URL}" target="_blank" rel="noopener noreferrer">Gemini API keys</a>.</p>
        <div class="ai-search-test">
          <b>اختبر البحث في المحتوى</b>
          <p class="ai-hint" style="margin:6px 0 8px">اكتب سؤال وشوف المقتطفات اللي المساعد هيبعتها للموديل — من غير مفتاح ومن غير أي اتصال.</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <input id="aiTestQ" type="text" placeholder="مثال: عايز أبدأ برمجة من الصفر" style="flex:1;min-width:160px" autocomplete="off">
            <button class="btn ghost" type="button" data-aitest style="padding:6px 12px">اختبر البحث</button>
          </div>
          <div id="aiTestOut" class="ai-test-out" hidden></div>
        </div>
        <label class="ai-field">
          <span>مفتاح Gemini API</span>
          <input id="aiKeyInp" type="password" placeholder="AIza…" autocomplete="off" spellcheck="false">
        </label>
        <label class="ai-field">
          <span>الموديل المتاح في حسابك</span>
          <select id="aiModelSel">
            <option value="">— اختار موديل من القائمة —</option>
          </select>
        </label>
        <p class="ai-hint">
          <button class="btn ghost" type="button" data-fetch style="padding:6px 12px">جيب الموديلات المتاحة</button>
          <span id="aiMStatus" class="ai-hint"></span>
        </p>
        <label class="ai-field">
          <span>أو اكتب اسم الموديل يدوي</span>
          <input id="aiModelInp" type="text" placeholder="${AI_MODEL_DEFAULT}" autocomplete="off" spellcheck="false">
        </label>
        <p class="ai-hint">اسم الموديل لازم يطابق اللي في قائمة جوجل بالظبط (زي ${AI_MODEL_DEFAULT}). لو ظهرلك خطأ 404، اضغط «جيب الموديلات المتاحة» واختار من القائمة.</p>
        <div class="ai-modal-actions">
          <button class="btn" type="button" data-save>حفظ</button>
          <button class="btn ghost" type="button" data-clear>مسح المفتاح</button>
        </div>
      </div>`;
    document.body.appendChild(ov);
    bindRotateControl(ov);
    const testBtn = ov.querySelector('[data-aitest]');
    if (testBtn) testBtn.addEventListener('click', () => {
      const qEl = ov.querySelector('#aiTestQ');
      const outEl = ov.querySelector('#aiTestOut');
      const q = (qEl && qEl.value || '').trim();
      if (!q) { if (outEl) { outEl.hidden = false; outEl.textContent = 'اكتب سؤال الأول.'; } return; }
      const rows = aiSearch(q);
      if (!rows.length) {
        outEl.hidden = false;
        outEl.textContent = 'مفيش محتوى مطابق في المنصة للسؤال ده — المساعد هيقول كده صريح مش هيخترع.';
        return;
      }
      outEl.hidden = false;
      outEl.innerHTML = rows.map(r => {
        const where = r.kind === 'step'
          ? (r.fieldName + ' ← ' + r.phaseTitle + ' ← ' + r.stepTitle)
          : (r.kind === 'phase' ? (r.fieldName + ' ← ' + r.phaseTitle)
            : (r.fieldName + (r.kind === 'course' ? ' ← كورسات' : r.kind === 'book' ? ' ← كتب' : '')));
        return '<div class="ai-test-row"><b>' + esc(where) + '</b><span>' + esc(String(r.text).slice(0, 140)) + '…</span></div>';
      }).join('');
    });

    const keyInp = ov.querySelector('#aiKeyInp');
    const modelInp = ov.querySelector('#aiModelInp');
    const modelSel = ov.querySelector('#aiModelSel');
    const mStatus = ov.querySelector('#aiMStatus');
    keyInp.value = aiCfg.key || '';
    modelInp.value = aiCfg.model || AI_MODEL_DEFAULT;
    if (aiCfg.model) {
      const opt = document.createElement('option');
      opt.value = aiCfg.model;
      opt.textContent = aiCfg.model;
      modelSel.appendChild(opt);
      modelSel.value = aiCfg.model;
    }
    ov.querySelector('[data-fetch]').addEventListener('click', async () => {
      const k = keyInp.value.trim() || aiCfg.key;
      if (!k) { mStatus.textContent = 'حط المفتاح الأول.'; return; }
      mStatus.textContent = 'بيجيب القائمة…';
      try {
        const list = await aiFetchModels(k);
        if (!list.length) { mStatus.textContent = 'مفيش موديلات ظاهرة للمفتاح ده.'; return; }
        modelSel.innerHTML = '<option value="">— اختار موديل من القائمة —</option>';
        list.sort().forEach(name => {
          const opt = document.createElement('option');
          opt.value = name;
          opt.textContent = name;
          modelSel.appendChild(opt);
        });
        if (list.indexOf(aiCfg.model) >= 0) modelSel.value = aiCfg.model;
        mStatus.textContent = 'لقيت ' + list.length + ' موديل. اختار واحد.';
      } catch (e) {
        if (!(e && e.vhUser)) { try { console.warn('[VoltHub AI]', e); } catch (x) {} }
        mStatus.textContent = (e && e.vhUser) ? e.message : 'مش عارف أجيب قائمة الموديلات، جرب تاني.';
      }
    });

    const close = () => ov.remove();
    ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
    ov.querySelector('[data-close]').addEventListener('click', close);
    ov.querySelector('[data-save]').addEventListener('click', () => {
      aiCfg.key = keyInp.value.trim();
      aiCfg.model = (modelSel.value || modelInp.value.trim() || AI_MODEL_DEFAULT);
      saveAI();
      close();
      toast('اتحفظت إعدادات المساعد');
    });
    ov.querySelector('[data-clear]').addEventListener('click', () => {
      aiCfg.key = '';
      saveAI();
      keyInp.value = '';
      toast('اتمسح المفتاح');
    });
    setTimeout(() => keyInp.focus({ preventScroll: true }), 60);
  }

  /* ============================================================
     الحساب، Supabase: إنشاء حساب / دخول / خروج / باسورد جديد / رستر التطبيق
     ============================================================ */
  let accMode = 'login';
  let accEmail = '';
  let accName = '';
  let accPass = '';
  let accConfirmReset = false;
  let accOff = null;
  let accPreview = null;     /* صورة متختارة ولسه متحفظتش: {url, small, big} */
  let accNameDraft = null;   /* اللي المستخدم بيكتبه في خانة الاسم دلوقتي */

  function accTime(ts) {
    if (!ts) return 'لسه';
    try {
      return new Intl.DateTimeFormat('ar-EG', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' }).format(new Date(ts));
    } catch (e) { return ''; }
  }

  const OAUTH_ICONS = {
    google: '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>',
    github: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.4 7.4 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>',
  };

  function accOauthHTML(s) {
    return [['google', 'جوجل'], ['github', 'GitHub']]
      .map(([id, label]) => `<button type="button" data-oauth="${id}"${s.busy ? ' disabled' : ''}>${OAUTH_ICONS[id]}<span>${label}</span></button>`)
      .join('');
  }

  function accFormHTML(s) {
    const reg = accMode === 'reg';
    return `<div class="wrap"><section class="panel acc-card">
      <h1>${reg ? 'حساب جديد' : 'تسجيل الدخول'}</h1>
      <p class="acc-dim">${reg
        ? 'اعمل حساب وهنرفع تقدمك اللي على الجهاز ده عليه، وتلاقيه على أي جهاز تاني.'
        : 'ادخل بحسابك وهننزّل تقدمك على الجهاز ده.'}</p>
      <div class="acc-tabs">
        <button type="button" class="acc-tab${reg ? '' : ' on'}" data-mode="login">دخول</button>
        <button type="button" class="acc-tab${reg ? ' on' : ''}" data-mode="reg">حساب جديد</button>
      </div>
      ${reg ? `<label class="acc-lbl" for="accName">الاسم</label>
      <input id="accName" type="text" autocomplete="given-name" placeholder="اسمك" maxlength="40" value="${esc(accName)}">` : ''}
      <label class="acc-lbl" for="accEmail">الإيميل</label>
      <input id="accEmail" type="email" dir="ltr" autocomplete="email" inputmode="email" placeholder="name@example.com" value="${esc(accEmail)}">
      <label class="acc-lbl" for="accPass">الباسورد</label>
      <input id="accPass" type="password" dir="ltr" autocomplete="${reg ? 'new-password' : 'current-password'}" placeholder="٦ حروف على الأقل" value="${esc(accPass)}">
      ${s.error ? `<p class="acc-err">${esc(s.error)}</p>` : ''}
      ${s.note ? `<p class="acc-note">${esc(s.note)}</p>` : ''}
      ${s.needsConfirm ? `<p class="acc-fine">مش لاقي الرسالة؟ بص في Spam، واللينك بيقفل بعد شوية. لو خلص، اطلب «نسيت الباسورد» وهتوصلك رسالة تانية.</p>` : ''}
      <button class="btn acc-go" type="button" id="accGo"${s.busy ? ' disabled' : ''}>${s.busy ? 'لحظة…' : (reg ? 'إنشاء الحساب' : 'دخول')}</button>
      <div class="acc-or">أو</div>
      <div class="acc-oauth">${accOauthHTML(s)}</div>
      <p class="acc-fine">${reg ? 'عندك حساب؟' : 'معندكش حساب؟'} <a href="#" id="accSwap">${reg ? 'ادخل' : 'اعمل حساب جديد'}</a>${reg ? '' : ' · <a href="#" id="accForgot">نسيت الباسورد</a>'}</p>
      <p class="acc-fine">تقدمك وملاحظاتك بتتحفظ في حسابك، ومفتاح الذكاء الاصطناعي بيفضل على الجهاز ده بس.</p>
    </section></div>`;
  }

  function accProfileHTML(s) {
    const av = (s.user && s.user.avatar) || {};
    const preview = accPreview;
    const shown = preview ? { url: preview.url, url2x: '', initial: av.initial } : av;
    const mode = preview ? 'preview' : (av.mode || 'letter');
    const nameVal = accNameDraft !== null ? accNameDraft : (s.user.name || '');
    return `<div class="wrap"><section class="panel acc-card">
      <h1>حسابك</h1>
      <div class="acc-head">
        <div class="acc-av${preview ? ' acc-av-preview' : ''}">${accAvatarHTML(shown)}</div>
        <div class="acc-head-info">
          <b class="acc-head-name">${esc(s.user.name || 'من غير اسم')}</b>
          <span class="acc-head-mail" dir="ltr">${esc(s.user.email || '')}</span>
        </div>
      </div>

      <div class="acc-sec">
        <div class="acc-sec-t">الصورة</div>
        <div class="acc-chips">
          <button type="button" class="acc-chip" id="accPick">اختار صورة</button>
          ${av.hasProvider ? `<button type="button" class="acc-chip${mode === 'provider' ? ' on' : ''}" id="accAvProvider"${s.busy ? ' disabled' : ''}>صورة الحساب الأصلية</button>` : ''}
          ${av.hasCustom ? `<button type="button" class="acc-chip${mode === 'custom' ? ' on' : ''}" id="accAvCustom"${s.busy ? ' disabled' : ''}>صورتي المرفوعة</button>` : ''}
          <button type="button" class="acc-chip${mode === 'letter' ? ' on' : ''}" id="accAvLetter"${s.busy ? ' disabled' : ''}>الحرف الأول</button>
        </div>
        <p class="acc-fine">${preview
          ? 'دي معاينة بس، لسه متحفظتش.'
          : 'بتتقصّر مربع ١٢٨×١٢٨، وبنرفع معاها نسخة ٢٥٦ للشاشات الريتينا.'}</p>
        ${preview ? `<div class="acc-prevbar">
          <b>معاينة</b>
          <div class="acc-actions">
            <button class="btn" type="button" id="accAvatarSave"${s.busy ? ' disabled' : ''}>${s.busy ? 'بيرفع…' : 'احفظ الصورة'}</button>
            <button class="btn ghost" type="button" id="accAvatarCancel"${s.busy ? ' disabled' : ''}>إلغاء</button>
          </div>
        </div>` : ''}
        <input type="file" id="accAvatarFile" accept="image/png,image/jpeg,image/webp" hidden>
      </div>

      <div class="acc-sec">
        <div class="acc-sec-t">الاسم</div>
        <label class="acc-lbl" for="accNameEdit">الاسم اللي بيظهر في حسابك</label>
        <input id="accNameEdit" type="text" maxlength="40" autocomplete="name" placeholder="اكتب اسمك" value="${esc(nameVal)}">
        <div class="acc-actions">
          <button class="btn" type="button" id="accNameSave"${s.busy ? ' disabled' : ''}>احفظ الاسم</button>
        </div>
      </div>

      ${s.error ? `<p class="acc-err">${esc(s.error)}</p>` : ''}
      ${s.note ? `<p class="acc-note">${esc(s.note)}</p>` : ''}
      <div class="acc-sec">
        <div class="acc-row"><span>الإيميل</span><b dir="ltr">${esc(s.user.email || '')}</b></div>
        <div class="acc-row"><span>آخر مزامنة</span><b>${accTime(s.lastSync)}</b></div>
        <div class="acc-row"><span>الحالة</span><b>${s.busy ? 'بيزامن…' : 'متزامن'}</b></div>
      </div>
      <div class="acc-actions">
        <button class="btn ghost" type="button" id="accSync"${s.busy ? ' disabled' : ''}>زامن دلوقتي</button>
        <button class="btn ghost" type="button" id="accOut"${s.busy ? ' disabled' : ''}>تسجيل خروج</button>
      </div>
      <div class="acc-danger">
        <b>رستر التطبيق</b>
        <p>بيمسح تقدمك وملاحظاتك ومفضلتك وخطتك ويرجّعك من الأول، على الجهاز وفي حسابك. الحساب نفسه بيفضل.</p>
        ${accConfirmReset
          ? `<div class="acc-actions">
               <button class="btn acc-del" type="button" id="accResetYes">متأكد؟ امسح كل حاجة</button>
               <button class="btn ghost" type="button" id="accResetNo">إلغاء</button>
             </div>`
          : `<button class="btn acc-del" type="button" id="accReset">رستر التطبيق</button>`}
      </div>
    </section></div>`;
  }

  /* ---------- صورة الحساب: قراءة الملف، قص مربع، معاينة، وبعدين الرفع ---------- */
  const ACC_AV = 128;              /* المقاس اللي بيتحفظ */
  const ACC_AV_2X = 256;           /* نسخة الريتينا */
  const ACC_AV_MAX_FILE = 15 * 1024 * 1024;
  const ACC_AV_BG = '#0b0826';     /* ورا الصور الشفافة (JPEG مش بيعرف شفافية) */

  /* الحرف دايمًا موجود تحت الصورة: لو لينك الصورة باظ (صورة جوجل بتبوظ
     لما الحساب يتغيّر) الصورة بتتشال والحرف بيبان مكانها. */
  function accAvatarHTML(av) {
    const a = av || {};
    const letter = `<span class="acc-av-letter" aria-hidden="true">${esc(a.initial || '؟')}</span>`;
    if (!a.url) return letter;
    return letter + `<img src="${esc(a.url)}"${a.url2x ? ` srcset="${esc(a.url2x)} 2x"` : ''} alt="" width="${ACC_AV}" height="${ACC_AV}" decoding="async" referrerpolicy="no-referrer">`;
  }

  function accWatchAvatarImg() {
    const img = document.querySelector('.acc-head .acc-av img');
    if (!img) return;
    const drop = () => { try { img.remove(); } catch (e) {} };
    img.addEventListener('error', drop);
    img.addEventListener('load', () => { if (!img.naturalWidth) drop(); });
  }

  /* فك الصورة: createImageBitmap بتصلّح دوران الكاميرا (EXIF) لوحدها،
     ولو المتصفح ميعرفهاش بنرجع لـ<Image>. */
  function accDecode(file) {
    const viaBitmap = () => (window.createImageBitmap
      ? createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => createImageBitmap(file))
      : Promise.reject(new Error('no-bitmap')));
    return viaBitmap()
      .then(b => ({ src: b, w: b.width, h: b.height }))
      .catch(() => new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => resolve({ src: img, w: img.naturalWidth, h: img.naturalHeight, url });
        img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('bad-image')); };
        img.src = url;
      }));
  }

  /* قص مربع من نص الصورة + تصغير لمقاس واحد */
  function accSquare(src, w, h, size) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = ACC_AV_BG;
    ctx.fillRect(0, 0, size, size);
    const side = Math.min(w, h);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(src, (w - side) / 2, (h - side) / 2, side, side, 0, 0, size, size);
    return canvas;
  }

  function accCanvasBlob(canvas) {
    return new Promise(resolve => {
      try { canvas.toBlob(b => resolve(b), 'image/jpeg', 0.92); } catch (e) { resolve(null); }
    });
  }

  function accPickAvatar(file) {
    if (!file) return;
    if (!/^image\//i.test(file.type || '')) { toast('اختار صورة (jpg أو png أو webp)'); return; }
    if (file.size > ACC_AV_MAX_FILE) { toast('الصورة كبيرة أوي، اختار صورة أقل من ١٥ ميجا'); return; }
    accDecode(file).then(async (d) => {
      if (!d.w || !d.h) throw new Error('empty');
      const small = accSquare(d.src, d.w, d.h, ACC_AV);
      const big = accSquare(d.src, d.w, d.h, ACC_AV_2X);
      const b1 = await accCanvasBlob(small);
      const b2 = await accCanvasBlob(big);
      if (d.url) URL.revokeObjectURL(d.url);
      if (d.src && d.src.close) { try { d.src.close(); } catch (e) {} }
      if (!b1) throw new Error('encode');
      accPreview = { url: small.toDataURL('image/jpeg', 0.92), small: b1, big: b2 };
      renderAccount();
      toast('دي معاينة — اضغط «احفظ الصورة»');
    }).catch(() => toast('مش قادر أقرا الصورة دي، جرّب صورة تانية'));
  }

  function accSaveAvatar() {
    const A = window.VHAuth;
    if (!accPreview || !accPreview.small) { toast('اختار صورة الأول'); return; }
    if (!A || !A.uploadAvatar) { toast('مكتبة الحساب مش متحمّلة، اعمل تحديث للصفحة'); return; }
    const sending = accPreview;
    A.uploadAvatar(sending.small, sending.big).then(good => {
      if (good) { accPreview = null; toast('صورتك اتحفظت'); }
      renderAccount();
    });
  }

  function accSaveName() {
    const A = window.VHAuth;
    const el = document.getElementById('accNameEdit');
    const v = el ? el.value : '';
    if (!String(v || '').trim()) { toast('اكتب اسمك الأول'); return; }
    if (!A || !A.setName) { toast('مكتبة الحساب مش متحمّلة، اعمل تحديث للصفحة'); return; }
    accNameDraft = v;
    A.setName(v).then(good => {
      if (good) { accNameDraft = null; toast('الاسم اتحدّث'); }
      renderAccount();
    });
  }

  function bindAccForm() {
    const A = window.VHAuth;
    const email = () => { const el = document.getElementById('accEmail'); accEmail = el ? el.value : ''; return accEmail.trim(); };
    const pass = () => { const el = document.getElementById('accPass'); accPass = el ? el.value : ''; return accPass; };
    const name = () => { const el = document.getElementById('accName'); if (el) accName = el.value; return accName.trim(); };
    document.querySelectorAll('.acc-tab').forEach(b => b.addEventListener('click', () => {
      accMode = b.dataset.mode === 'reg' ? 'reg' : 'login';
      renderAccount();
    }));
    const swap = document.getElementById('accSwap');
    if (swap) swap.addEventListener('click', (e) => {
      e.preventDefault();
      accMode = accMode === 'reg' ? 'login' : 'reg';
      renderAccount();
    });
    const forgot = document.getElementById('accForgot');
    if (forgot) forgot.addEventListener('click', (e) => {
      e.preventDefault();
      const em = email();
      if (!em) { toast('اكتب إيميلك الأول'); return; }
      A.resetPassword(em);
    });
    document.querySelectorAll('[data-oauth]').forEach(b => b.addEventListener('click', () => A.oauth(b.dataset.oauth)));
    const go = document.getElementById('accGo');
    if (go) go.addEventListener('click', () => {
      const em = email(), pw = pass();
      if (!em) { toast('اكتب الإيميل'); return; }
      if (!pw) { toast('اكتب الباسورد'); return; }
      if (accMode === 'reg') A.signUp(em, pw, name()); else A.signIn(em, pw);
    });
  }

  function bindAccProfile() {
    const A = window.VHAuth;
    const file = document.getElementById('accAvatarFile');
    const pick = document.getElementById('accPick');
    if (pick && file) pick.addEventListener('click', () => file.click());
    if (file) file.addEventListener('change', () => {
      const f = file.files && file.files[0];
      file.value = '';
      if (f) accPickAvatar(f);
    });
    accWatchAvatarImg();
    const avSave = document.getElementById('accAvatarSave');
    if (avSave) avSave.addEventListener('click', accSaveAvatar);
    const avCancel = document.getElementById('accAvatarCancel');
    if (avCancel) avCancel.addEventListener('click', () => { accPreview = null; renderAccount(); });
    const avProvider = document.getElementById('accAvProvider');
    if (avProvider) avProvider.addEventListener('click', () => { accPreview = null; A.setAvatarMode('provider'); });
    const avCustom = document.getElementById('accAvCustom');
    if (avCustom) avCustom.addEventListener('click', () => { accPreview = null; A.setAvatarMode('custom'); });
    const avLetter = document.getElementById('accAvLetter');
    if (avLetter) avLetter.addEventListener('click', () => { accPreview = null; A.setAvatarMode('letter'); });
    const nameEl = document.getElementById('accNameEdit');
    if (nameEl) {
      nameEl.addEventListener('input', () => { accNameDraft = nameEl.value; });
      nameEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); accSaveName(); }
      });
    }
    const nameSave = document.getElementById('accNameSave');
    if (nameSave) nameSave.addEventListener('click', accSaveName);
    const s = document.getElementById('accSync');
    if (s) s.addEventListener('click', () => A.syncNow());
    const o = document.getElementById('accOut');
    if (o) o.addEventListener('click', () => A.signOut());
    const r = document.getElementById('accReset');
    if (r) r.addEventListener('click', () => {
      /* الكومبوننت الجديد: سحب للتأكيد. لو مش متحمّل، بنرجع للتأكيد القديم. */
      if (window.VHSliderConfirm) {
        window.VHSliderConfirm.open({
          title: 'رستر التطبيق',
          sub: 'ده بيمسح تقدمك وملاحظاتك ومفضلتك وخطتك، على الجهاز وفي حسابك، ويرجّعك من الأول. الحساب نفسه بيفضل.',
          action: 'ارستر التطبيق',
          approved: 'رستر التطبيق — مسح التقدم والملاحظات والمفضلة والخطة',
          tone: 'danger',
          details: [
            { k: 'هيتمسح', v: 'التقدم · الملاحظات · المفضلة · الخطة · التحديات' },
            { k: 'هيفضل', v: 'حسابك وإيميلك وصورة الحساب' }
          ],
          onComplete: () => { accConfirmReset = false; A.resetApp(); }
        });
        return;
      }
      accConfirmReset = true;
      renderAccount();
    });
    const no = document.getElementById('accResetNo');
    if (no) no.addEventListener('click', () => { accConfirmReset = false; renderAccount(); });
    const yes = document.getElementById('accResetYes');
    if (yes) yes.addEventListener('click', () => { accConfirmReset = false; A.resetApp(); });
  }

  /* ستايل الصورة والاسم في صفحة الحساب — مرة واحدة بس */
  function ensureAccCSS() {
    if (document.getElementById('accProfileStyles')) return;
    const st = document.createElement('style');
    st.id = 'accProfileStyles';
    st.textContent = [
      '.acc-head{display:flex;align-items:center;gap:16px;margin:2px 0 20px}',
      '.acc-av{position:relative;flex:none;width:96px;height:96px;border-radius:50%;overflow:hidden;display:grid;place-items:center;',
      '  background:linear-gradient(135deg,rgba(139,92,246,.6),rgba(0,212,232,.35));border:1px solid rgba(167,139,250,.45);',
      '  box-shadow:0 14px 34px -18px rgba(124,58,237,.9)}',
      '.acc-av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}',
      '.acc-av-letter{font-family:var(--font-dis);font-size:38px;font-weight:900;color:#fff;line-height:1}',
      '.acc-av-preview{box-shadow:0 0 0 3px rgba(167,139,250,.6),0 14px 34px -18px rgba(124,58,237,.9)}',
      '.acc-head-info{min-width:0}',
      '.acc-head-name{display:block;font-family:var(--font-dis);font-size:21px;font-weight:900;line-height:1.45;word-break:break-word}',
      '.acc-head-mail{display:block;color:var(--muted);font-size:12.5px;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.acc-sec{margin:20px 0 0;padding-top:18px;border-top:1px solid var(--line)}',
      '.acc-sec-t{font-size:13px;font-weight:800;color:var(--muted);margin:0 0 10px}',
      '.acc-chips{display:flex;gap:8px;flex-wrap:wrap}',
      '.acc-chip{font:inherit;font-size:12.5px;font-weight:800;padding:8px 13px;border-radius:99px;border:1px solid var(--line-strong);',
      '  background:rgba(255,255,255,.05);color:var(--text);cursor:pointer;transition:border-color .15s,background .15s}',
      '.acc-chip:hover:not(:disabled){border-color:rgba(167,139,250,.5)}',
      '.acc-chip.on{border-color:rgba(167,139,250,.8);background:rgba(124,58,237,.28);color:#fff}',
      '.acc-chip:disabled{opacity:.45;cursor:default}',
      '.acc-prevbar{display:flex;align-items:center;gap:10px;margin-top:12px;padding:10px 12px;border-radius:14px;',
      '  background:rgba(167,139,250,.1);border:1px dashed rgba(167,139,250,.45);font-size:12.5px;color:var(--muted)}',
      '.acc-prevbar>b{color:#fff;font-weight:800;flex:none}',
      '.acc-prevbar .acc-actions{margin:0;margin-inline-start:auto;flex:none}',
      '.acc-prevbar .btn{flex:none;min-width:0;padding:8px 12px;font-size:12.5px}',
      '@media(max-width:640px){.acc-head{gap:12px}.acc-av{width:80px;height:80px}.acc-av-letter{font-size:32px}.acc-head-name{font-size:19px}}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function accRecoveryHTML(s) {
    return `<div class="wrap"><section class="panel acc-card">
      <h1>باسورد جديد</h1>
      <p class="acc-dim">اختار باسورد جديد لحسابك، وبعدها هترجع لحسابك على طول.</p>
      <label class="acc-lbl" for="accNewPass">الباسورد الجديد</label>
      <input id="accNewPass" type="password" dir="ltr" autocomplete="new-password" placeholder="٦ حروف على الأقل">
      <label class="acc-lbl" for="accNewPass2">تأكيد الباسورد</label>
      <input id="accNewPass2" type="password" dir="ltr" autocomplete="new-password" placeholder="اكتبه تاني">
      ${s.error ? `<p class="acc-err">${esc(s.error)}</p>` : ''}
      ${s.note ? `<p class="acc-note">${esc(s.note)}</p>` : ''}
      <button class="btn acc-go" type="button" id="accSavePass"${s.busy ? ' disabled' : ''}>${s.busy ? 'لحظة…' : 'احفظ الباسورد'}</button>
      <p class="acc-fine"><a href="#" id="accCancelRec">إلغاء</a></p>
    </section></div>`;
  }

  function bindAccRecovery() {
    const A = window.VHAuth;
    const btn = document.getElementById('accSavePass');
    if (btn) btn.addEventListener('click', () => {
      const a = document.getElementById('accNewPass');
      const b = document.getElementById('accNewPass2');
      const p1 = a ? a.value : '', p2 = b ? b.value : '';
      if (!p1 || p1.length < 6) { toast('الباسورد ٦ حروف على الأقل'); return; }
      if (p1 !== p2) { toast('الباسوردين مش زي بعض'); return; }
      A.updatePassword(p1);
    });
    const c = document.getElementById('accCancelRec');
    if (c) c.addEventListener('click', (e) => { e.preventDefault(); A.cancelRecovery(); });
  }

  /* ---------- تعارض المزامنة: الجهاز فيه تقدم والحساب فيه تقدم تاني ----------
     سطر واحد لكل اختيار، وفيه أرقام اللي هيتحفظ بس. اللي هيتشال مذكور مرة واحدة
     فوق، والزرار بيقول الفعل. مفيش حاجة بتتغيّر غير بعد ما المستخدم يختار ويأكد. */
  function syncConflictHTML(st) {
    const c = st.conflict || {};
    const l = c.local || {}, r = c.remote || {};
    const n = (v) => esc(String(Number(v) || 0).replace(/\B(?=(\d{3})+(?!\d))/g, ','));
    const steps = (v) => (window.VHIdentity && window.VHIdentity.count)
      ? window.VHIdentity.count(v, 'step') : n(v) + ' خطوة';
    const line = (label, v, def) => `<span class="vh-cf-line"><b>${label}</b>` +
      `<i><span dir="ltr">${n(v.xp)} XP</span> · ${steps(v.steps)}</i>` +
      (def ? '<em>الافتراضي</em>' : '') + '</span>';
    return `<div class="wrap"><section class="panel vh-cf" id="accConflict">
      <h2 class="vh-cf-h">أي تقدم تحتفظ بيه؟</h2>
      <p class="vh-cf-sub">اللي تختاره هيفضل، والتاني هيتمسح. مفيش حاجة اتغيرت قبل ما تأكد.</p>
      <div class="vh-cf-opts">
        <label class="vh-cf-opt is-on" data-cf-label="احتفظ بتقدم الحساب">
          <input type="radio" name="cfPick" value="account" checked>
          ${line('تقدم الحساب', r, true)}
        </label>
        <label class="vh-cf-opt" data-cf-label="احتفظ بتقدم الجهاز">
          <input type="radio" name="cfPick" value="device">
          ${line('تقدم الجهاز', l)}
        </label>
      </div>
      <button class="btn vh-cf-go" type="button" id="cfGo">احتفظ بتقدم الحساب</button>
    </section></div>`;
  }
  function bindSyncConflict() {
    const A = window.VHAuth;
    const opts = Array.from(document.querySelectorAll('.vh-cf-opt'));
    const go = document.getElementById('cfGo');
    opts.forEach((el) => {
      el.addEventListener('click', () => {
        opts.forEach((o) => o.classList.remove('is-on'));
        el.classList.add('is-on');
        if (go) go.textContent = el.getAttribute('data-cf-label') || go.textContent;
      });
    });
    if (go) go.addEventListener('click', () => {
      const picked = document.querySelector('input[name="cfPick"]:checked');
      go.disabled = true;
      go.textContent = 'لحظة…';
      A.resolveConflict(picked ? picked.value : 'account');
    });
  }

  function renderAccount() {
    const A = window.VHAuth;
    if (accOff) { try { accOff(); } catch (e) {} accOff = null; }
    if (!A) {
      app.innerHTML = `<div class="wrap"><section class="panel acc-card">
        <h1>الحساب</h1>
        <p class="acc-dim">مكتبة الحساب لسه ما اتحمّلتش. اعمل تحديث للصفحة وجرّب تاني.</p>
      </section></div>`;
      return;
    }
    if (!A.isEnabled()) {
      app.innerHTML = `<div class="wrap"><section class="panel acc-card">
        <h1>الحساب</h1>
        <p class="acc-dim">الحسابات لسه مش مفعّلة على الموقع. محتاجين مفاتيح Supabase في <span dir="ltr">supabase-config.js</span> وهتلاقي هنا إنشاء حساب ودخول.</p>
        <p class="acc-fine">دلوقتي تقدمك محفوظ على الجهاز ده.</p>
      </section></div>`;
      return;
    }
    ensureAccCSS();
    const draw = () => {
      const st = A.state();
      /* لو المستخدم واقف بيكتب اسمه، الصفحة بتترسم من جديد مع كل تغيير حالة
         (مزامنة مثلاً) — بنرجّع الفوكس والكيرسور مكانهم بعد الرسم. */
      const act = document.activeElement;
      const keepFocus = !!(act && act.id === 'accNameEdit');
      const caret = keepFocus ? act.selectionStart : 0;
      if (st.recovery) { app.innerHTML = accRecoveryHTML(st); bindAccRecovery(); }
      else if (!st.user) {
        accPreview = null;
        accNameDraft = null;
        app.innerHTML = accFormHTML(st);
        bindAccForm();
        /* الزائر ليه كارت كمان: تقدمه محفوظ على الجهاز */
        if (window.VHIdentity) { try { window.VHIdentity.mountAccount(app); } catch (e) {} }
      }
      else {
        app.innerHTML = accProfileHTML(st);
        bindAccProfile();
        mountCertsCard();
        /* كارت اللاعب — بيقرا من نفس مفاتيح التقدم، مش نظام جديد */
        if (window.VHIdentity) { try { window.VHIdentity.mountAccount(app); } catch (e) {} }
      }
      /* سطر تبديل المعرّف (جهاز → حساب) بيقعد فوق بانر الدمج، مرة واحدة */
      const idSwap = (window.VHIdentity && window.VHIdentity.idSwapHTML)
        ? window.VHIdentity.idSwapHTML() : '';
      if (idSwap) app.insertAdjacentHTML('afterbegin', `<div class="wrap">${idSwap}</div>`);
      if (st.conflict) {
        app.insertAdjacentHTML('afterbegin', syncConflictHTML(st));
        /* البانر بيترسم فوق، ولو الصفحة كانت متسكرولَة من قبل العنوان
           بيقعد تحت النافبار العايم. بنرجّع السكرول لفوق مع ظهوره. */
        try { window.scrollTo(0, 0); } catch (e) {}
        bindSyncConflict();
      }
      if (keepFocus) {
        const el = document.getElementById('accNameEdit');
        if (el) {
          el.focus();
          try { el.setSelectionRange(caret, caret); } catch (e) {}
        }
      }
    };
    accOff = A.onChange(draw);
    draw();
  }

  /* شهاداتي ومشاريعي: كارت تحت بروفايل الحساب. البناء كله في
     js/cert-record.js (نفس الموديول اللي بيشتغل في صفحة /verify)،
     فالسجل والتقييم بيتقروا من نفس المصدر: /api/record. */
  function mountCertsCard() {
    if (!window.VHRecord || !app) return;
    const wrap = document.createElement('div');
    wrap.className = 'wrap';
    wrap.id = 'accCerts';
    app.appendChild(wrap);
    try { window.VHRecord.mountMine(wrap); } catch (e) {}
  }

  /* ---------- منيو «المزيد» في الشريط ----------
     بقت هي القائمة الوحيدة في الشريط: عمود «صفحات» وعمود «المسارات».
     بتفتح بالضغط، وبتقفل بالضغط برّه أو Esc (والفوكس بيرجع للزرار). */
  function closeMoreMenu() {
    const box = document.getElementById('navMore');
    const btn = document.getElementById('navMoreBtn');
    if (box) box.hidden = true;
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function buildMoreMenu() {
    const btn = document.getElementById('navMoreBtn');
    const box = document.getElementById('navMore');
    if (!btn || !box) return;
    const burger = document.getElementById('navBurger');

    const setOpen = (on, focusFirst) => {
      box.hidden = !on;
      btn.setAttribute('aria-expanded', on ? 'true' : 'false');
      if (burger) burger.setAttribute('aria-expanded', on ? 'true' : 'false');
      if (on && focusFirst) {
        const first = box.querySelector('a, button');
        if (first) first.focus();
      }
    };

    if (btn.dataset.wired !== '1') {
      btn.dataset.wired = '1';
      btn.addEventListener('click', () => setOpen(box.hidden, false));
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true, true); }
      });
    }

    if (burger && burger.dataset.wired !== '1') {
      burger.dataset.wired = '1';
      burger.addEventListener('click', (e) => { e.stopPropagation(); setOpen(box.hidden, false); });
    }

    if (box.dataset.wired !== '1') {
      box.dataset.wired = '1';
      box.addEventListener('keydown', (e) => {
        const list = Array.from(box.querySelectorAll('a, button')).filter((el) => el.offsetParent !== null);
        const i = list.indexOf(document.activeElement);
        if (e.key === 'Escape') { e.preventDefault(); closeMoreMenu(); btn.focus(); return; }
        if (e.key === 'ArrowDown') { e.preventDefault(); (list[i + 1] || list[0]).focus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); (list[i - 1] || list[list.length - 1]).focus(); }
        else if (e.key === 'Home') { e.preventDefault(); list[0].focus(); }
        else if (e.key === 'End') { e.preventDefault(); list[list.length - 1].focus(); }
      });
      box.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => closeMoreMenu()));
    }

    document.addEventListener('click', (e) => {
      if (box.hidden) return;
      if (box.contains(e.target) || e.target === btn || (burger && e.target === burger)) return;
      closeMoreMenu();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !box.hidden) { closeMoreMenu(); btn.focus(); }
    });

    const st = box.querySelector('#ddSettings');
    if (st && st.dataset.wired !== '1') {
      st.dataset.wired = '1';
      st.addEventListener('click', () => { closeMoreMenu(); openAISettings(); });
    }
    const inst = box.querySelector('#ddInstall');
    if (inst && inst.dataset.wired !== '1') {
      inst.dataset.wired = '1';
      inst.addEventListener('click', () => { closeMoreMenu(); doInstall(); });
    }
    const gear = document.getElementById('navGear');
    if (gear && gear.dataset.wired !== '1') {
      gear.dataset.wired = '1';
      gear.addEventListener('click', () => openAISettings());
    }
  }

  /* ============================================================
     خطتي — جدول أسبوعي من تقديرات وقت الخطوات
     ============================================================ */
  const K_PLAN = 'volthub.plan.v1';
  const K_ACT = 'volthub.activity.v1';
  let plan = load(K_PLAN, null);
  let activity = load(K_ACT, {});

  const AR_D = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' };
  const toLatin = (s) => String(s == null ? '' : s).replace(/[٠-٩]/g, d => AR_D[d]);
  const pad2 = (n) => String(n).padStart(2, '0');
  const ymd = (d) => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  const parseYmd = (s) => { const p = String(s).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  const addDays = (base, n) => { const d = parseYmd(base); d.setDate(d.getDate() + n); return ymd(d); };
  const dayDiff = (a, b) => Math.round((parseYmd(b) - parseYmd(a)) / 86400000);
  const DAY_NAMES = ['الأحد', 'الاتنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const DAY_SHORT = ['حد', 'اثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'];
  const fmtDay = (s) => { const d = parseYmd(s); return DAY_NAMES[d.getDay()] + ' ' + d.getDate() + '/' + (d.getMonth() + 1); };
  const fmtMins = (m) => m >= 60 ? (Math.round(m / 6) / 10) + ' ساعة' : m + ' دقيقة';

  function stepMinutes(time) {
    const t = toLatin(time || '');
    if (!t) return 60;
    if (/مستمر|كل أسبوع|قبل كل|مع كل تحدي|بعد ٣ شهور/.test(t)) return 90;
    const num = (t.match(/\d+/) || [null])[0];
    let n = num ? parseInt(num, 10) : 1;
    if (/يومين/.test(t)) n = 2;
    else if (/أسبوعين/.test(t)) n = 2;
    else if (/شهرين/.test(t)) n = 2;
    if (/أسبوع/.test(t)) return n * 300;
    if (/شهر/.test(t)) return n * 1200;
    if (/يوم/.test(t)) return n * 60;
    return 60;
  }

  function buildPlan(fieldId, hours, target) {
    const f = fieldById(fieldId);
    if (!f) return null;
    const budget = Math.max(30, Math.round(hours * 60));
    const today = ymd(new Date());
    let span = dayDiff(today, target) + 1;
    if (!isFinite(span) || span < 1) span = 1;

    let items = allSteps(f).map(s => ({ stepId: s.id, title: s.title, minutes: stepMinutes(s.time), phase: s.phaseTitle }));
    const total = items.reduce((n, i) => n + i.minutes, 0);
    let squeezed = false;
    if (total > span * budget) {
      squeezed = true;
      const k = (span * budget) / total;
      items = items.map(i => ({ ...i, minutes: Math.max(10, Math.round(i.minutes * k)) }));
    }

    const days = [];
    let cur = { date: today, minutes: 0, steps: [] };
    items.forEach(it => {
      if (cur.steps.length && cur.minutes + it.minutes > budget) {
        days.push(cur);
        cur = { date: addDays(today, days.length), minutes: 0, steps: [] };
      }
      cur.steps.push({ stepId: it.stepId, title: it.title, minutes: it.minutes, phase: it.phase });
      cur.minutes += it.minutes;
    });
    if (cur.steps.length) days.push(cur);

    return {
      fieldId, hours, target, created: today, budget, squeezed,
      days, totalSteps: items.length,
      totalMinutes: items.reduce((n, i) => n + i.minutes, 0)
    };
  }

  function bumpActivity(delta) {
    const t = ymd(new Date());
    activity[t] = Math.max(0, (activity[t] || 0) + delta);
    save(K_ACT, activity);
  }

  function streakCount() {
    let n = 0;
    let d = ymd(new Date());
    if (!activity[d]) d = addDays(d, -1);
    while (activity[d] > 0) { n++; d = addDays(d, -1); }
    return n;
  }

  function last7() {
    const out = [];
    const today = ymd(new Date());
    for (let i = 6; i >= 0; i--) {
      const d = addDays(today, -i);
      out.push({ date: d, count: activity[d] || 0 });
    }
    return out;
  }

  function chartHTML() {
    const days = last7();
    const max = Math.max(1, ...days.map(d => d.count));
    return `<div class="chart" role="img" aria-label="عدد الخطوات اللي خلصتها آخر ٧ أيام">
      ${days.map(d => `
        <div class="chart-col">
          <span class="chart-val">${d.count || ''}</span>
          <div class="chart-bar"><i style="height:${Math.round(d.count / max * 100)}%"></i></div>
          <span class="chart-day">${DAY_SHORT[parseYmd(d.date).getDay()]}</span>
        </div>`).join('')}
    </div>`;
  }

  /* ============================================================
     خطوة النهاردة (جوه المسار) + كمّل من مكانك (على الصفحة الرئيسية)
     ============================================================ */
  function recordOpen(f, sid) {
    if (!f || !sid) return;
    recent = recent.filter(r => !(r && r.fid === f.id && r.sid === sid));
    recent.unshift({ fid: f.id, sid: sid, t: Date.now() });
    if (recent.length > 8) recent = recent.slice(0, 8);
    save(K_RECENT, recent);
  }

  function stepColor(f, sid) {
    const st = allSteps(f).find(x => x.id === sid);
    return (st && st.color) ? st.color : '';
  }

  function accVars(color) {
    if (!color) return '';
    return ' style="--acc:' + color + ';--accL:' + color + '55;--accBg:' + color + '1f;--accGlow:' + color + 'aa"';
  }

  function planDayFor(fieldId) {
    if (!plan || plan.fieldId !== fieldId || !plan.days) return null;
    const today = ymd(new Date());
    let day = plan.days.filter(d => d.date === today)[0];
    let label = 'النهاردة';
    if (!day) {
      day = plan.days.filter(d => d.date > today)[0];
      label = day ? 'الجاي · ' + fmtDay(day.date) : '';
    }
    return day ? { day: day, label: label } : null;
  }

  function todayHTML(f) {
    if (!plan || plan.fieldId !== f.id) {
      const other = plan ? fieldById(plan.fieldId) : null;
      const sub = other
        ? 'خطتك على «' + esc(other.name) + '» — اعمل خطة للمسار ده كمان'
        : 'مفيش خطة للمسار ده — اعمل واحدة وحدد ساعاتك في اليوم';
      return '<a class="td-empty" href="#/plan"><b>خطوة النهاردة</b><span>' + sub + '</span><i>اعمل خطة ←</i></a>';
    }
    const pd = planDayFor(f.id);
    if (!pd) {
      return '<a class="td-empty" href="#/plan"><b>خطوة النهاردة</b><span>كل أيام الخطة عدّت — اعمل خطة جديدة</span><i>خطة جديدة ←</i></a>';
    }
    const day = pd.day;
    const fp = progress[f.id] || {};
    const done = day.steps.filter(x => fp[x.stepId]).length;
    const accent = stepColor(f, day.steps[0].stepId);
    return '<section class="td-card"' + accVars(accent) + '>' +
      '<div class="td-head">' +
        '<span class="td-tag">📅 خطوة النهاردة</span>' +
        '<span class="td-when">' + esc(pd.label) + '</span>' +
        '<span class="td-prog"><span class="td-pn" dir="ltr">' + done + '/' + day.steps.length + '</span><span class="td-pm">· ' + esc(fmtMins(day.minutes)) + '</span></span>' +
        '<a class="td-link" href="#/plan">الجدول كله ←</a>' +
      '</div>' +
      '<ul class="td-list">' +
        day.steps.map(x => '<li class="td-item ' + (fp[x.stepId] ? 'done' : '') + '"' + accVars(stepColor(f, x.stepId) || accent) + '>' +
          '<label class="chk"><input type="checkbox" data-today-step="' + esc(x.stepId) + '" ' + (fp[x.stepId] ? 'checked' : '') + ' aria-label="' + esc(x.title) + '"><span class="box"></span></label>' +
          '<span class="td-dot" aria-hidden="true"></span>' +
          '<a class="td-t" href="#/f/' + f.id + '/roadmap/' + encodeURIComponent(x.stepId) + '">' + esc(x.title) + '</a>' +
          '<span class="td-mins">' + x.minutes + ' د</span>' +
        '</li>').join('') +
      '</ul>' +
    '</section>';
  }

  function mountToday(f) {
    const body = document.getElementById('tabBody');
    if (!body) return;
    ensureHomeCardsCSS();
    const wrap = document.createElement('div');
    wrap.className = 'td-wrap';
    wrap.innerHTML = todayHTML(f);
    body.insertBefore(wrap, body.firstChild);
    wrap.querySelectorAll('[data-today-step]').forEach(inp => {
      inp.addEventListener('change', () => {
        markDone(f.id, inp.dataset.todayStep, inp.checked);
        const li = inp.closest('.td-item');
        if (li) li.classList.toggle('done', inp.checked);
        const all = wrap.querySelectorAll('[data-today-step]');
        let n = 0;
        all.forEach(x => { if (x.checked) n++; });
        const pn = wrap.querySelector('.td-pn');
        if (pn) pn.textContent = n + '/' + all.length;
      });
    });
  }

  function renderRecentHome() {
    const box = document.getElementById('recentHome');
    if (!box) return;
    const items = [];
    recent.forEach(r => {
      if (!r || !r.fid || !r.sid) return;
      const f = fieldById(r.fid);
      if (!f) return;
      const st = allSteps(f).filter(x => x.id === r.sid)[0];
      if (!st) return;
      if (items.some(x => x.fid === f.id && x.sid === st.id)) return;
      items.push({ fid: f.id, sid: st.id, title: st.title, field: f.name, color: st.color || '' });
    });
    const show = items.slice(0, 2);
    if (!show.length) { box.innerHTML = ''; return; }
    ensureHomeCardsCSS();
    box.innerHTML = '<section class="rc-card">' +
      '<div class="rc-head"><span class="rc-title">كمّل من مكانك</span><span class="rc-sub">آخر خطوتين فتحتهم</span></div>' +
      '<div class="rc-list">' +
        show.map(it => '<a class="rc-item" href="#/f/' + it.fid + '/roadmap/' + encodeURIComponent(it.sid) + '"' + accVars(it.color) + '>' +
          '<span class="rc-dot" aria-hidden="true"></span>' +
          '<span class="rc-txt"><b class="rc-t">' + esc(it.title) + '</b><span class="rc-f">' + esc(it.field) + '</span></span>' +
          '<span class="rc-go">كمّل ←</span>' +
        '</a>').join('') +
      '</div>' +
    '</section>';
  }

  function ensureHomeCardsCSS() {
    if (document.getElementById('homeCardsCSS')) return;
    const st = document.createElement('style');
    st.id = 'homeCardsCSS';
    st.textContent = [
      /* خطوة النهاردة */
      '.td-wrap{margin:0 0 16px}',
      '.td-card{padding:13px 14px;border-radius:16px;background:rgba(255,255,255,.045);border:1px solid var(--accL,rgba(255,255,255,.09));-webkit-backdrop-filter:blur(14px) saturate(135%);backdrop-filter:blur(14px) saturate(135%);box-shadow:inset 0 1px 0 rgba(255,255,255,.05),0 16px 40px -24px var(--accGlow,transparent)}',
      '.td-head{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin-bottom:9px}',
      '.td-tag{font-size:13px;font-weight:700;color:#e6eef6;letter-spacing:.1px}',
      '.td-when{font-size:11px;color:var(--acc,#9fb3c8);background:var(--accBg,rgba(255,255,255,.06));border:1px solid var(--accL,rgba(255,255,255,.12));padding:2px 8px;border-radius:99px}',
      '.td-prog{margin-inline-start:auto;font-size:11.5px;color:#8b98a6;font-family:var(--font-mono)}',
      '.td-pm{margin-inline-start:4px}',
      '.td-link{font-size:11.5px;color:#8b98a6;text-decoration:none}',
      '.td-link:hover{color:var(--acc,#7dd3fc)}',
      '.td-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}',
      '.td-item{display:flex;align-items:center;gap:9px;padding:7px 9px;border-radius:11px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.07)}',
      '.td-item.done{opacity:.6}',
      '.td-item.done .td-t{text-decoration:line-through}',
      '.td-dot{width:7px;height:7px;border-radius:50%;flex-shrink:0;background:var(--acc,#7dd3fc);box-shadow:0 0 8px -1px var(--accGlow,rgba(125,211,252,.6))}',
      '.td-t{flex:1;min-width:0;font-size:13px;color:#e6eef6;text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.td-t:hover{color:#fff}',
      '.td-mins{font-size:10.5px;color:#8b98a6;font-family:var(--font-mono);flex-shrink:0}',
      '.td-empty{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:11px 14px;border-radius:14px;text-decoration:none;background:rgba(255,255,255,.03);border:1px dashed rgba(255,255,255,.14);font-size:12.5px;color:#8b98a6;line-height:1.6}',
      '.td-empty b{color:#dfe8f2;font-size:12.5px}',
      '.td-empty i{margin-inline-start:auto;font-style:normal;color:var(--accent,#7dd3fc);white-space:nowrap}',
      '.td-empty:hover{border-color:rgba(255,255,255,.26);background:rgba(255,255,255,.05)}',
      /* كمّل من مكانك */
      '.rc-card{margin:14px 0 18px;padding:13px 14px;border-radius:16px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.09);-webkit-backdrop-filter:blur(14px) saturate(135%);backdrop-filter:blur(14px) saturate(135%);box-shadow:inset 0 1px 0 rgba(255,255,255,.05)}',
      '.rc-head{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:9px}',
      '.rc-title{font-size:13px;font-weight:700;color:#e6eef6}',
      '.rc-sub{font-size:11px;color:#8b98a6}',
      '.rc-list{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
      '.rc-item{display:flex;align-items:center;gap:9px;padding:9px 11px;border-radius:12px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.07);text-decoration:none;transition:border-color .2s,background .2s,transform .15s}',
      '.rc-item:hover{border-color:var(--accL,rgba(255,255,255,.24));background:rgba(255,255,255,.07);transform:translateY(-1px)}',
      '.rc-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0;background:var(--acc,#7dd3fc);box-shadow:0 0 9px -1px var(--accGlow,rgba(125,211,252,.6))}',
      '.rc-txt{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1}',
      '.rc-t{font-size:13px;font-weight:600;color:#eef4fa;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.rc-f{font-size:10.5px;color:#8b98a6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.rc-go{font-size:11px;color:var(--acc,#7dd3fc);white-space:nowrap;flex-shrink:0}',
      '@media(max-width:560px){.rc-list{grid-template-columns:1fr}.td-prog{margin-inline-start:0;order:9;width:100%}.td-when{order:1}.td-link{margin-inline-start:auto}}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function renderPlanHome() {
    const box = document.getElementById('planHome');
    if (!box) return;

    if (!plan) {
      box.innerHTML = `
        <section class="plan-strip">
          <div class="ps-txt">
            <b>خطتي</b>
            <span>اختار مسار وساعات في اليوم وتاريخ هدف، والموقع يوزّعلك خطواته على الأيام.</span>
          </div>
          <a class="btn" href="#/plan">اعمل خطة</a>
        </section>`;
      return;
    }

    const f = fieldById(plan.fieldId);
    if (!f) { plan = null; save(K_PLAN, null); return; }

    const today = ymd(new Date());
    let day = plan.days.find(d => d.date === today);
    let when = 'النهاردة';
    if (!day) {
      day = plan.days.find(d => d.date > today);
      when = day ? 'الجاي · ' + fmtDay(day.date) : '';
    }
    const fp = progress[plan.fieldId] || {};
    const done = day ? day.steps.filter(s => fp[s.stepId]).length : 0;

    box.innerHTML = `
      <section class="plan-home">
        <div class="ph-head">
          <div class="ph-title">
            <span class="ph-tag">خطتي · ${esc(f.name)}</span>
            <h2>${day ? when : 'خلص جدول الخطة'}</h2>
          </div>
          <div class="ph-side">
            <div class="streak" title="أيام متتالية فيهم شغل">
              <b>${streakCount()}</b><span>يوم متتالي</span>
            </div>
            <a class="btn ghost ph-link" href="#/plan">الجدول كله ←</a>
          </div>
        </div>

        ${day ? `
          <div class="ph-day">
            <div class="ph-dayhead">
              <span>${day.steps.length} مهمة · ${fmtMins(day.minutes)}</span>
              <span class="ph-prog">${done}/${day.steps.length}</span>
            </div>
            <ul class="ph-tasks">
              ${day.steps.map(s => `
                <li class="ph-task ${fp[s.stepId] ? 'done' : ''}">
                  <label class="chk">
                    <input type="checkbox" data-plan-step="${esc(s.stepId)}" ${fp[s.stepId] ? 'checked' : ''} aria-label="${esc(s.title)}">
                    <span class="box"></span>
                  </label>
                  <a href="#/f/${plan.fieldId}/roadmap/${encodeURIComponent(s.stepId)}">${esc(s.title)}</a>
                  <span class="ph-mins">${s.minutes} د</span>
                </li>`).join('')}
            </ul>
          </div>` : `
          <p class="ph-empty">كل أيام الخطة عدّت. اعمل خطة جديدة أو كمّل المسار من مكانه.</p>`}

        <div class="ph-chart">
          <span class="ph-chart-label">آخر ٧ أيام</span>
          ${chartHTML()}
        </div>
      </section>`;

    box.querySelectorAll('[data-plan-step]').forEach(inp => {
      inp.addEventListener('change', () => {
        markDone(plan.fieldId, inp.dataset.planStep, inp.checked);
        renderPlanHome();
      });
    });
  }

  function renderPlan() {
    const today = ymd(new Date());
    const tech = D.fields.filter(f => !f.soon);
    const cur = plan || { fieldId: tech[0].id, hours: 2, target: addDays(today, 29) };

    let summary = '';
    if (plan) {
      const f = fieldById(plan.fieldId);
      const weeks = [];
      for (let i = 0; i < plan.days.length; i += 7) weeks.push(plan.days.slice(i, i + 7));
      const fp = progress[plan.fieldId] || {};
      const doneAll = plan.days.reduce((n, d) => n + d.steps.filter(s => fp[s.stepId]).length, 0);

      summary = `
        <section class="plan-sum">
          <div class="ps-cards">
            <div class="ps-card"><b>${esc(f ? f.name : '')}</b><span>المسار</span></div>
            <div class="ps-card"><b>${plan.hours}</b><span>ساعة في اليوم</span></div>
            <div class="ps-card"><b>${plan.days.length}</b><span>يوم</span></div>
            <div class="ps-card"><b>${doneAll}/${plan.totalSteps}</b><span>خطوة خلصت</span></div>
          </div>
          <p class="ps-note">
            آخر يوم في الجدول: <b>${fmtDay(plan.days[plan.days.length - 1].date)}</b>
            ${plan.squeezed ? ' · الوقت اللي حددته أقل من تقدير الخطوات، فالجدول ضاغط شوية. مدّ التاريخ أو زوّد الساعات.' : ''}
          </p>
        </section>

        <div class="plan-acts">
          <button class="btn ghost" type="button" id="planIcs">صدّر .ics للتقويم</button>
          <button class="btn ghost" type="button" id="planShare">لينك الخطة</button>
        </div>

        <div class="plan-weeks">
          ${weeks.map((w, wi) => `
            <section class="plan-week">
              <div class="pw-head">
                <span class="pw-num">الأسبوع ${wi + 1}</span>
                <span class="pw-range">${fmtDay(w[0].date)} → ${fmtDay(w[w.length - 1].date)}</span>
                <span class="pw-mins">${fmtMins(w.reduce((n, d) => n + d.minutes, 0))}</span>
              </div>
              ${w.map(d => `
                <div class="pw-day ${d.date === today ? 'is-today' : ''} ${d.date < today ? 'is-past' : ''}">
                  <div class="pw-date">
                    <b>${fmtDay(d.date)}</b>
                    <span>${fmtMins(d.minutes)}</span>
                  </div>
                  <ul class="pw-steps">
                    ${d.steps.map(s => `
                      <li class="${fp[s.stepId] ? 'done' : ''}">
                        <label class="chk">
                          <input type="checkbox" data-plan-step="${esc(s.stepId)}" ${fp[s.stepId] ? 'checked' : ''} aria-label="${esc(s.title)}">
                          <span class="box"></span>
                        </label>
                        <a href="#/f/${plan.fieldId}/roadmap/${encodeURIComponent(s.stepId)}">${esc(s.title)}</a>
                        <span class="pw-min">${s.minutes} د</span>
                      </li>`).join('')}
                  </ul>
                </div>`).join('')}
            </section>`).join('')}
        </div>`;
    }

    app.innerHTML = `
      <div class="wrap">
        <section class="field-head plan-head">
          <a class="back" href="#/">→ الرئيسية</a>
          <h1 class="fh-title">خطتي</h1>
          <p class="fh-sub">اختار مسار وساعات في اليوم وتاريخ هدف، والموقع يوزّع الخطوات على الأيام حسب تقدير وقت كل خطوة.</p>
        </section>

        <form class="plan-form" id="planForm">
          <label class="pf-field">
            <span>المسار</span>
            <select id="pfField">
              ${tech.map(f => `<option value="${f.id}" ${f.id === cur.fieldId ? 'selected' : ''}>${esc(f.name)} — ${esc(f.en)}</option>`).join('')}
            </select>
          </label>
          <label class="pf-field">
            <span>ساعات في اليوم</span>
            <input id="pfHours" type="number" min="0.5" max="10" step="0.5" value="${cur.hours}">
          </label>
          <label class="pf-field">
            <span>تاريخ الهدف</span>
            <input id="pfTarget" type="date" value="${cur.target}" min="${today}">
          </label>
          <button class="btn" type="submit">${plan ? 'حدّث الخطة' : 'اعمل الخطة'}</button>
          ${plan ? '<button class="btn ghost" type="button" id="planClear">مسح الخطة</button>' : ''}
        </form>

        ${summary || `<div class="empty">لسه مفيش خطة. حدد المسار والساعات والتاريخ واضغط «اعمل الخطة».</div>`}
      </div>`;

    const form = document.getElementById('planForm');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fid = document.getElementById('pfField').value;
      const hrs = Math.max(0.5, Math.min(10, parseFloat(document.getElementById('pfHours').value) || 2));
      const tgt = document.getElementById('pfTarget').value || addDays(today, 29);
      const next = buildPlan(fid, hrs, tgt);
      if (!next) { toast('اختار مسار فيه خطوات'); return; }
      plan = next;
      save(K_PLAN, plan);
      toast('اتعملت الخطة · ' + next.days.length + ' يوم');
      renderPlan();
    });

    const clr = document.getElementById('planClear');
    if (clr) clr.addEventListener('click', () => {
      if (!confirm('تمسح الخطة الحالية؟ التقدم في المسار مش هيتمسح.')) return;
      plan = null;
      save(K_PLAN, null);
      renderPlan();
    });

    const icsBtn = document.getElementById('planIcs');
    if (icsBtn) icsBtn.addEventListener('click', () => exportPlanIcs(plan));
    const shareBtn = document.getElementById('planShare');
    if (shareBtn) shareBtn.addEventListener('click', () => showPlanLink(planShareUrl(plan)));

    document.querySelectorAll('[data-plan-step]').forEach(inp => {
      inp.addEventListener('change', () => {
        markDone(plan.fieldId, inp.dataset.planStep, inp.checked);
        renderPlan();
      });
    });
  }


  /* ============================================================
     PWA: مانيفست + سيرفس وركر + تثبيت
     ============================================================ */
  const SITE_NAME = 'VoltHub';
  const SITE_DESC = 'مسارات تعلم مرتبة: خطوات، كورسات، كتب، أدوات وقوالب، وكل حاجة بمصدرها.';
  const OG_IMG = 'og-image.png';

  function ensurePWAHead() {
    const add = (tag, attrs) => {
      const el = document.createElement(tag);
      Object.keys(attrs).forEach(k => el.setAttribute(k, attrs[k]));
      document.head.appendChild(el);
      return el;
    };
    if (!document.querySelector('link[rel="manifest"]')) add('link', { rel: 'manifest', href: 'manifest.webmanifest' });
    if (!document.querySelector('link[rel="apple-touch-icon"]')) add('link', { rel: 'apple-touch-icon', sizes: '180x180', href: 'icons/apple-touch-icon.png' });
    if (!document.querySelector('link[rel="icon"][type="image/png"]')) {
      add('link', { rel: 'icon', type: 'image/png', sizes: '32x32', href: 'icons/favicon-32.png' });
      add('link', { rel: 'icon', type: 'image/png', sizes: '16x16', href: 'icons/favicon-16.png' });
      add('link', { rel: 'shortcut icon', href: 'favicon.ico' });
    }
    if (!document.querySelector('meta[name="theme-color"]')) add('meta', { name: 'theme-color', content: '#0b1226' });
    if (!document.querySelector('meta[name="apple-mobile-web-app-capable"]')) add('meta', { name: 'apple-mobile-web-app-capable', content: 'yes' });
    if (!document.querySelector('meta[name="apple-mobile-web-app-title"]')) add('meta', { name: 'apple-mobile-web-app-title', content: 'VoltHub' });
    if (!document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')) add('meta', { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' });
  }

  let installEvent = null;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    installEvent = e;
  });
  window.addEventListener('appinstalled', () => {
    installEvent = null;
    toast('اتثبّت VoltHub على جهازك');
  });

  function doInstall() {
    if (installEvent) {
      installEvent.prompt();
      installEvent.userChoice.then(() => { installEvent = null; }).catch(() => { installEvent = null; });
      return;
    }
    const ua = navigator.userAgent || '';
    const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    toast(ios ? 'من زرار المشاركة في سفاري ← إضافة إلى الشاشة الرئيسية'
              : 'من قايمة المتصفح ← تثبيت التطبيق');
  }

  /* ============================================================
     التحديث من غير Ctrl+Shift+R
     • sw.js بياخد الـHTML والـJS والـCSS من الشبكة الأول (network-first)
     • أول ما نسخة جديدة تبقى جاهزة، بيظهر شريط صغير «في تحديث جديد» مرة واحدة
     • الزرار بيقول للـSW يفعّل الجديدة، والصفحة بتتحدث لوحدها بعدها
     ============================================================ */
  function vhUpdateCSS() {
    if (document.getElementById('vhUpdCSS')) return;
    const st = document.createElement('style');
    st.id = 'vhUpdCSS';
    st.textContent = [
      '#vhUpd{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 14px);z-index:9999;display:flex;flex-wrap:wrap;align-items:center;gap:8px;max-width:min(420px,calc(100vw - 24px));padding:11px 13px;border-radius:14px;background:#171d33;border:1px solid rgba(255,255,255,.18);box-shadow:0 12px 34px rgba(0,0,0,.45);font-size:12.5px;line-height:1.7;color:#eef2ff}',
      '#vhUpd span{flex:1 1 100%;min-width:0;order:1}',
      '#vhUpd button{font:inherit;font-size:12px;font-weight:700;padding:7px 14px;border-radius:10px;border:1px solid transparent;cursor:pointer;flex:none;order:2;margin-inline-start:auto}',
      '#vhUpdX{order:3;margin-inline-start:0}',
      '#vhUpdGo{background:linear-gradient(135deg,#00d4e8,#a78bfa);color:#08111c}',
      '#vhUpdGo[disabled]{opacity:.6;cursor:default}',
      '#vhUpdX{background:transparent;color:#9fb0c8;border-color:rgba(255,255,255,.16);padding:7px 9px}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function vhUpdateBar(reg) {
    if (document.getElementById('vhUpd')) return;
    try {
      if (sessionStorage.getItem('vh.upd.shown') === '1') return;   /* مرة واحدة في الجلسة */
      sessionStorage.setItem('vh.upd.shown', '1');
    } catch (e) {}
    vhUpdateCSS();
    const bar = document.createElement('div');
    bar.id = 'vhUpd';
    bar.setAttribute('dir', 'rtl');
    bar.innerHTML = '<span>في تحديث جديد — اضغط تحديث</span>' +
      '<button type="button" id="vhUpdGo">تحديث</button>' +
      '<button type="button" id="vhUpdX" aria-label="إغلاق">✕</button>';
    document.body.appendChild(bar);
    bar.querySelector('#vhUpdX').addEventListener('click', () => bar.remove());
    bar.querySelector('#vhUpdGo').addEventListener('click', () => {
      const b = bar.querySelector('#vhUpdGo');
      b.textContent = 'بنحدّث…';
      b.disabled = true;
      try { if (reg && reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' }); } catch (e) {}
      /* لو الـSW اتفعّل قبل كده ومفيش waiting، بنعمل reload على طول */
      setTimeout(() => { if (document.getElementById('vhUpd')) location.reload(); }, 1500);
    });
  }

  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    const local = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if (location.protocol !== 'https:' && !local) return;
    const hadController = !!navigator.serviceWorker.controller;
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloading) return;
      reloading = true;
      location.reload();
    });
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).then((reg) => {
      /* نسخة جديدة مستنية من زيارة فاتت */
      if (reg.waiting && navigator.serviceWorker.controller) vhUpdateBar(reg);
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) vhUpdateBar(reg);
        });
      });
      /* فحص هادي للتحديثات: لما ترجع للصفحة، وكل نص ساعة */
      const check = () => { try { reg.update(); } catch (e) {} };
      document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
      setInterval(check, 30 * 60 * 1000);
    }).catch(() => { /* مش مشكلة: الموقع بيفضل شغال بدون أوفلاين */ });
  }

  /* ============================================================
     عنوان ووصف كل صفحة (SEO + المشاركة)
     ============================================================ */
  function absUrl(rel) {
    try { return new URL(rel, location.href).href; } catch (e) { return rel; }
  }
  function baseUrl() {
    return location.origin + location.pathname;
  }
  function setMetaTag(attr, key, content) {
    let el = document.head.querySelector('meta[' + attr + '="' + key + '"]');
    if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
    el.setAttribute('content', content);
  }
  function setLinkTag(rel, href) {
    let el = document.head.querySelector('link[rel="' + rel + '"]');
    if (!el) { el = document.createElement('link'); el.setAttribute('rel', rel); document.head.appendChild(el); }
    el.setAttribute('href', href);
  }
  function setJsonLd(obj) {
    let el = document.getElementById('vh-jsonld') || document.querySelector('script[data-vh-jsonld]');
    if (!el) {
      el = document.createElement('script');
      el.type = 'application/ld+json';
      el.id = 'vh-jsonld';
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify(obj);
  }

  function applyMetaFor(parts) {
    const base = baseUrl();
    let crumbTab = '';
    let crumbField = null;
    const site = { '@type': 'WebSite', '@id': base + '#website', name: SITE_NAME, url: base, inLanguage: 'ar' };
    let title = SITE_NAME + ' — مسارات تعلم لكل المجالات';
    let desc = SITE_DESC;
    let ld = {
      '@context': 'https://schema.org',
      '@graph': [
        site,
        {
          '@type': 'CollectionPage',
          name: SITE_NAME,
          url: base,
          inLanguage: 'ar',
          description: SITE_DESC,
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: D.fields.length,
            itemListElement: D.fields.slice(0, 60).map((f, i) => ({ '@type': 'ListItem', position: i + 1, name: f.name }))
          }
        }
      ]
    };

    if (parts[0] === 'f' && parts[1]) {
      const f = fieldById(parts[1]);
      if (f) {
        const st = allSteps(f);
        const tabs = { roadmap: 'المسار', videos: 'فيديوهات', playlists: 'بلايليست', courses: 'كورسات', books: 'كتب', library: 'كتب', summary: 'الملخصات', prompts: 'برومبتات', creators: 'صنّاع المحتوى', tools: 'أدوات', templates: 'قوالب', files: 'ملفات', notes: 'ملاحظات', news: 'أخبار وثغرات', frameworks: 'الأُطر والمكتبات' };
        const tabName = tabs[parts[2]] || 'المسار';
        crumbField = f;
        crumbTab = parts[2] ? tabName : '';
        title = f.name + ' · ' + tabName + ' — ' + SITE_NAME;
        desc = (f.tagline ? f.tagline + ' ' : '') + st.length + ' خطوة و' + ((f.courses || []).length + (f.books || []).length) + ' كورس وكتاب و' + (f.tools || []).length + ' أداة في مسار ' + f.name + '.';
        ld = {
          '@context': 'https://schema.org',
          '@graph': [
            site,
            {
              '@type': 'CollectionPage',
              name: f.name,
              description: desc,
              inLanguage: 'ar',
              isPartOf: site,
              mainEntity: {
                '@type': 'ItemList',
                numberOfItems: st.length,
                itemListElement: st.slice(0, 50).map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.title }))
              }
            }
          ]
        };
      }
    } else if (parts[0] === 'skill') {
      title = 'المهارات — ' + SITE_NAME;
      desc = 'كل مهارة في VoltHub: المجالات اللي بتتعلّم فيها، مكانها في كل مسار، وأقصر طريق ليها.';
      ld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description: desc, inLanguage: 'ar', isPartOf: site };
    } else if (parts[0] === 'c' && parts[1]) {
      const cat = CATEGORIES.filter(c => c.id === parts[1])[0];
      if (cat) {
        const fs = fieldsOf(cat);
        title = cat.name + ' — ' + SITE_NAME;
        desc = cat.desc || SITE_DESC;
        ld = {
          '@context': 'https://schema.org',
          '@graph': [
            site,
            {
              '@type': 'CollectionPage',
              name: cat.name,
              description: desc,
              inLanguage: 'ar',
              isPartOf: site,
              mainEntity: {
                '@type': 'ItemList',
                numberOfItems: fs.length,
                itemListElement: fs.map((f, i) => ({ '@type': 'ListItem', position: i + 1, name: f.name }))
              }
            }
          ]
        };
      }
    } else if (parts[0] === 'dl') {
      title = 'مدير التحميل — ' + SITE_NAME;
      desc = 'قياس سرعة نت حقيقي، لاقط روابط m3u8 و mp4 من أي صفحة، وتحميل مباشر بشريط تقدم — كله جوه المتصفح.';
      ld = { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: desc, inLanguage: 'ar', isPartOf: site };
    } else if (parts[0] === 'stats') {
      title = 'الموقع بالأرقام — ' + SITE_NAME;
      desc = 'أرقام الموقع بتتحسب لايف من الداتا: المجالات والمراحل والخطوات والكورسات والكتب والأدوات والقوالب.';
      ld = { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: desc, inLanguage: 'ar', isPartOf: site };
    } else if (parts[0] === 'account') {
      title = 'حسابي · ' + SITE_NAME;
      desc = 'حسابك على VoltHub: تقدمك وملاحظاتك ومفضلتك محفوظين ومتزامنين على كل أجهزتك.';
      ld = { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: desc, inLanguage: 'ar', isPartOf: site };
    } else if (parts[0] === 'wheel') {
      renderWheel();
    } else if (parts[0] === 'about') {
      title = 'من أنا — ' + SITE_NAME;
      desc = 'الشهادات والبورتفوليو، وطريقة عمل الموقع ومصادره.';
      ld = { '@context': 'https://schema.org', '@type': 'AboutPage', name: title, description: desc, inLanguage: 'ar', isPartOf: site };
    } else if (parts[0] === 'plan') {
      title = 'خطتي — ' + SITE_NAME;
      desc = 'جدول أسبوعي بيتعمل من تقديرات وقت خطواتك.';
      ld = { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: desc, inLanguage: 'ar', isPartOf: site };
    } else if (parts[0] === 'favorites') {
      title = 'المفضلة — ' + SITE_NAME;
      desc = 'كل أداة أو مسار حفظته، محفوظ على جهازك.';
      ld = { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: desc, inLanguage: 'ar', isPartOf: site };
    } else if (parts[0] === 'challenges') {
      title = 'التحديات — ' + SITE_NAME;
      desc = 'تحدي ٧ أيام لكل مجال: خطوة كل يوم، وتقدمك محفوظ على جهازك.';
      ld = { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: desc, inLanguage: 'ar', isPartOf: site };
    } else if (parts[0] === 'egypt') {
      title = 'استكشف مصر — ' + SITE_NAME;
      desc = 'أشهر آثار مصر كارت كارت: مكانها على الخريطة، اللي بناها وامتى، وأسئلة علل بإجاباتها النموذجية بأسلوب الامتحان.';
      ld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description: desc, inLanguage: 'ar', isPartOf: site };
    } else if (parts[0] === 'suggest') {
      title = 'اقتراحات الزوار — ' + SITE_NAME;
      desc = 'لوحة اقتراحات VoltHub: اكتب اقتراحك وقيّم الموقع بالنجوم، وشوف اقتراحات الزوار التانية وصوّت للأهم.';
      ld = { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: desc, inLanguage: 'ar', isPartOf: site };
    } else if (parts[0] === 'playbook') {
      title = '٥٠ حاجة تقدر تعملها بعد ما تتعلم — ' + SITE_NAME;
      desc = 'خمسين مهمة عملية، كل واحدة مربوطة بمجال في VoltHub والخطوة اللي بتوصلك ليها.';
      ld = { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: desc, inLanguage: 'ar', isPartOf: site };
    } else if (parts[0] === 'memes') {
      title = 'ميمز المبرمجين — ' + SITE_NAME;
      desc = 'سبع ميمز من عالم البرمجة بتعليق عربي، والصورة الكاملة بضغطة.';
    } else if (parts[0] === 'quickrefs') {
      title = 'مراجع سريعة: ويندوز وأوفيس وأوامر Run وBIOS واللهجات — ' + SITE_NAME;
      desc = 'جداول مرجعية قابلة للبحث والنسخ: اختصارات ويندوز وExcel، وأوامر Run، ومفاتيح Boot Menu و BIOS/UEFI لكل براند، وبيانات الموبايل (IMEI وMAC)، وكلمات اللهجات العربية جنب بعضها.';
      ld = { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: desc, inLanguage: 'ar', isPartOf: site };
    } else if (parts[0] === 'ref') {
      title = 'مرجع الأمراض والأدوية — ' + SITE_NAME;
      desc = 'مرجع للتعلم بس: أمراض وأدوية بأسمائها التجارية.';
      ld = { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: desc, inLanguage: 'ar', isPartOf: site };
    }

    /* ---------- كيان الموقع + المسار (Breadcrumb) ---------- */
    if (!ld) ld = { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: desc, inLanguage: 'ar', isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: base } };
    const graph = (ld && ld['@graph']) ? ld['@graph'] : [ld];
    graph.push({
      '@type': ['Organization', 'EducationalOrganization'],
      '@id': base + '#org',
      name: SITE_NAME,
      alternateName: 'فولت هب',
      url: base,
      logo: { '@type': 'ImageObject', url: absUrl('icons/icon-512.png'), width: 512, height: 512 },
      image: absUrl(OG_IMG),
      description: SITE_DESC,
      inLanguage: 'ar',
      areaServed: 'EG',
      knowsLanguage: ['ar', 'en']
    });
    graph.push({
      '@type': 'WebApplication',
      '@id': base + '#webapp',
      name: SITE_NAME,
      alternateName: 'VoltHub by Amr Essam',
      url: base,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Any (web browser)',
      inLanguage: 'ar',
      isPartOf: { '@id': base + '#website' },
      author: { '@id': 'https://amressam.is-a.dev/#person' }
    });
    graph.push({
      '@type': 'Person',
      '@id': 'https://amressam.is-a.dev/#person',
      name: 'Amr Essam',
      alternateName: 'DevVoltX',
      url: 'https://amressam.is-a.dev/',
      jobTitle: 'Student & Aspiring Developer'
    });
    const crumbs = [{ name: 'الرئيسية', url: base }];
    if (crumbField) {
      crumbs.push({ name: crumbField.name, url: base + '#/f/' + crumbField.id + '/roadmap' });
      if (crumbTab) crumbs.push({ name: crumbTab, url: base + '#/f/' + crumbField.id + '/' + parts[2] });
    } else if (parts[0] && parts[0] !== 'wheel') {
      crumbs.push({ name: title.split(' — ')[0].split(' · ')[0], url: base });
    }
    if (crumbs.length > 1) {
      graph.push({
        '@type': 'BreadcrumbList',
        '@id': base + '#breadcrumb',
        itemListElement: crumbs.map(function (c, i) {
          return { '@type': 'ListItem', position: i + 1, name: c.name, item: c.url };
        })
      });
    }
    ld = { '@context': 'https://schema.org', '@graph': graph };

    document.title = title;
    setMetaTag('name', 'description', desc);
    setLinkTag('canonical', base);
    setMetaTag('property', 'og:site_name', SITE_NAME);
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', desc);
    setMetaTag('property', 'og:url', base);
    setMetaTag('property', 'og:image', absUrl(OG_IMG));
    setMetaTag('property', 'og:image:type', 'image/png');
    setMetaTag('property', 'og:image:width', '1200');
    setMetaTag('property', 'og:image:height', '630');
    setMetaTag('property', 'og:image:alt', 'VoltHub — مسارات تعلم عربية لكل المجالات');
    setMetaTag('name', 'twitter:image:alt', 'VoltHub — مسارات تعلم عربية لكل المجالات');
    setMetaTag('property', 'og:locale', 'ar_EG');
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', desc);
    setMetaTag('name', 'twitter:image', absUrl(OG_IMG));
    setMetaTag('name', 'robots', 'index,follow');
    setJsonLd(ld);
  }

  /* ============================================================
     نسخة احتياطية من التقدم (تصدير واستيراد)
     ============================================================ */
  function progressCounts() {
    let done = 0;
    Object.keys(progress || {}).forEach(fid => { done += Object.keys(progress[fid] || {}).length; });
    let notesCount = 0;
    Object.keys(notes || {}).forEach(k => { if (String(notes[k] || '').trim()) notesCount++; });
    return { done: done, notesCount: notesCount, hasPlan: !!(plan && plan.fieldId) };
  }

  function exportBackup() {
    const payload = {
      app: SITE_NAME,
      kind: 'progress-backup',
      version: 2,
      exportedAt: new Date().toISOString(),
      progress: progress || {},
      notes: notes || {},
      plan: plan || null,
      studyDates: studyDates || {}
    };
    const text = JSON.stringify(payload, null, 2);
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'volthub-progress-' + ymd(new Date()) + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('اتحمّلت نسخة من تقدمك');
  }

  function importBackup(file) {
    const rd = new FileReader();
    rd.onload = () => {
      let data = null;
      try { data = JSON.parse(String(rd.result)); } catch (e) { toast('الملف مش JSON صالح'); return; }
      if (!data || typeof data !== 'object' || !data.progress || typeof data.progress !== 'object' || Array.isArray(data.progress)) {
        toast('الملف مش نسخة تقدم من VoltHub');
        return;
      }
      if (!confirm('هيتم استبدال تقدمك وملاحظاتك الحالية بالنسخة اللي في الملف. تكمل؟')) return;
      progress = data.progress;
      notes = (data.notes && typeof data.notes === 'object' && !Array.isArray(data.notes)) ? data.notes : {};
      plan = (data.plan && typeof data.plan === 'object') ? data.plan : null;
      studyDates = (data.studyDates && typeof data.studyDates === 'object' && !Array.isArray(data.studyDates))
        ? data.studyDates : { steps: {}, fields: {}, phases: {} };
      ['steps', 'fields', 'phases'].forEach(k => {
        if (!studyDates[k] || typeof studyDates[k] !== 'object' || Array.isArray(studyDates[k])) studyDates[k] = {};
      });
      save(K_PROGRESS, progress);
      save(K_NOTES, notes);
      save(K_PLAN, plan);
      save(K_DATES, studyDates);
      toast('اترجع التقدم من الملف');
      renderStats();
    };
    rd.onerror = () => toast('مش قادر يقرا الملف');
    rd.readAsText(file);
  }

  function wireBackup() {
    const ex = document.getElementById('bkExport');
    const im = document.getElementById('bkImport');
    const fi = document.getElementById('bkFile');
    if (ex) ex.addEventListener('click', exportBackup);
    if (im && fi) {
      im.addEventListener('click', () => fi.click());
      fi.addEventListener('change', () => {
        const file = fi.files && fi.files[0];
        if (file) importBackup(file);
        fi.value = '';
      });
    }
  }

  /* ============================================================
     صورة الخطة (PNG من غير أي مكتبة خارجية)
     ============================================================ */
  const PLAN_FONT = '"Noto Kufi Arabic","Noto Sans Arabic","Segoe UI",Tahoma,system-ui,sans-serif';

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, h / 2, w / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function drawBolt(ctx, x, baseline, size, color) {
    const s = size / 24;
    ctx.save();
    ctx.translate(x, baseline - size * 0.42);
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(13, -11);
    ctx.lineTo(4, 1);
    ctx.lineTo(11, 1);
    ctx.lineTo(9, 11);
    ctx.lineTo(19, -2);
    ctx.lineTo(12, -2);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  function drawPlanCanvas(field) {
    const W = 1080;
    const PAD = 64;
    const maxW = W - PAD * 2;
    const phases = field.phases || [];
    const steps = allSteps(field);
    const doneMap = progress[field.id] || {};
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    function wrap(text, font, width) {
      ctx.font = font;
      const words = String(text == null ? '' : text).split(/\s+/).filter(Boolean);
      const out = [];
      let cur = '';
      words.forEach(w => {
        const t = cur ? cur + ' ' + w : w;
        if (ctx.measureText(t).width > width && cur) { out.push(cur); cur = w; }
        else cur = t;
      });
      if (cur) out.push(cur);
      return out.length ? out : [''];
    }

    const nameFont = '800 58px ' + PLAN_FONT;
    const tagFont = '400 26px ' + PLAN_FONT;
    const metaFont = '600 24px ' + PLAN_FONT;
    const phaseFont = '700 32px ' + PLAN_FONT;
    const stepFont = '600 27px ' + PLAN_FONT;

    const nameLines = wrap(field.name, nameFont, maxW - 80);
    const tagLines = field.tagline ? wrap(field.tagline, tagFont, maxW).slice(0, 2) : [];
    const headH = 150 + nameLines.length * 68 + tagLines.length * 36 + 46;

    let compact = false;
    let blocks = [];
    let bodyH = 0;

    const buildBlocks = (isCompact) => {
      const out = [];
      phases.forEach((ph, pi) => {
        out.push({ kind: 'phase', h: isCompact ? 54 : 68, title: ph.title || ('المرحلة ' + (pi + 1)), count: (ph.steps || []).length });
        (ph.steps || []).forEach((st) => {
          if (isCompact) {
            out.push({ kind: 'step', h: 34, lines: wrap(st.title, '600 22px ' + PLAN_FONT, maxW - 140).slice(0, 1), done: !!doneMap[st.id] });
          } else {
            out.push({ kind: 'step', h: 26 + wrap(st.title, stepFont, maxW - 96).length * 38 + 14, lines: wrap(st.title, stepFont, maxW - 96), done: !!doneMap[st.id] });
          }
        });
      });
      return out;
    };

    blocks = buildBlocks(false);
    bodyH = blocks.reduce((a, b) => a + b.h, 0);
    if (headH + bodyH + 140 > 13000) {
      compact = true;
      blocks = buildBlocks(true);
      bodyH = blocks.reduce((a, b) => a + b.h, 0);
    }

    const H = headH + bodyH + 140;
    /* الصور الطويلة جداً بنصغّرها شوية عشان الملف ميبقاش تقيل */
    const scale = H > 7000 ? 0.7 : (H > 5000 ? 0.85 : 1);
    canvas.width = Math.round(W * scale);
    canvas.height = Math.round(H * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';

    const bg = ctx.createLinearGradient(0, 0, W * 0.7, H);
    bg.addColorStop(0, '#0b1226');
    bg.addColorStop(1, '#17213d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(W * 0.88, 30, 10, W * 0.88, 30, 640);
    glow.addColorStop(0, 'rgba(122,162,255,.34)');
    glow.addColorStop(1, 'rgba(122,162,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, headH + 300);

    ctx.font = '800 26px ' + PLAN_FONT;
    ctx.fillStyle = '#8fb2ff';
    ctx.fillText('VoltHub', W - PAD, 68);
    const bw = ctx.measureText('VoltHub').width;
    drawBolt(ctx, W - PAD - bw - 28, 68, 22, '#8fb2ff');

    let y = 150;
    ctx.fillStyle = '#eef2ff';
    ctx.font = nameFont;
    nameLines.forEach(l => { ctx.fillText(l, W - PAD, y); y += 68; });
    if (tagLines.length) {
      ctx.fillStyle = 'rgba(238,242,255,.66)';
      ctx.font = tagFont;
      tagLines.forEach(l => { ctx.fillText(l, W - PAD, y); y += 36; });
    }
    ctx.fillStyle = '#8fb2ff';
    ctx.font = metaFont;
    ctx.fillText(steps.length + ' خطوة · ' + phases.length + ' مراحل', W - PAD, y + 24);

    let cy = headH;
    blocks.forEach(b => {
      if (b.kind === 'phase') {
        ctx.fillStyle = 'rgba(122,162,255,.14)';
        roundRect(ctx, PAD, cy + 10, maxW, b.h - 20, 14);
        ctx.fill();
        ctx.textAlign = 'right';
        ctx.fillStyle = '#eef2ff';
        ctx.font = phaseFont;
        ctx.fillText(b.title, W - PAD - 22, cy + b.h - 24);
        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(238,242,255,.55)';
        ctx.font = '600 21px ' + PLAN_FONT;
        ctx.fillText(b.count + ' خطوة', PAD + 22, cy + b.h - 24);
        ctx.textAlign = 'right';
      } else {
        ctx.beginPath();
        ctx.arc(W - PAD - 30, cy + (compact ? 22 : 30), 9, 0, Math.PI * 2);
        ctx.fillStyle = b.done ? '#4ade80' : 'rgba(238,242,255,.26)';
        ctx.fill();
        ctx.fillStyle = 'rgba(238,242,255,.92)';
        ctx.font = compact ? ('600 22px ' + PLAN_FONT) : stepFont;
        b.lines.forEach((l, i) => {
          ctx.fillText(l, W - PAD - 56, cy + (compact ? 30 : 40) + i * (compact ? 26 : 38));
        });
      }
      cy += b.h;
    });

    const fy = H - 58;
    ctx.fillStyle = 'rgba(238,242,255,.16)';
    ctx.fillRect(PAD, fy - 30, maxW, 1);
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(238,242,255,.55)';
    ctx.font = '600 22px ' + PLAN_FONT;
    ctx.fillText('VoltHub · مسارات تعلم', W - PAD, fy);
    const doneN = steps.filter(st => doneMap[st.id]).length;
    if (doneN) {
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(74,222,128,.9)';
      ctx.fillText(doneN + ' من ' + steps.length + ' خطوة متعلمة', PAD, fy);
      ctx.textAlign = 'right';
    }
    return canvas;
  }

  function exportPlanImage(field) {
    if (!allSteps(field).length) { toast('المجال ده لسه من غير خطوات'); return; }
    const go = () => {
      let canvas = null;
      try { canvas = drawPlanCanvas(field); } catch (e) { canvas = null; }
      if (!canvas) { toast('مش قادر يعمل الصورة'); return; }
      canvas.toBlob((blob) => {
        if (!blob) { toast('مش قادر يعمل الصورة'); return; }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'volthub-' + field.id + '-plan.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        toast('اتحمّلت صورة الخطة');
      }, 'image/png');
    };
    toast('بيجهز الصورة...');
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(go).catch(go);
    } else {
      go();
    }
  }

  /* ============================================================
     المفضلة + التحديات (محفوظين على الجهاز بس)
     ============================================================ */
  function ensurePageCSS() {
    if (document.getElementById('favChalStyles')) return;
    const st = document.createElement('style');
    st.id = 'favChalStyles';
    st.textContent = [
      '.fav-btn{margin-inline-start:auto;font:inherit;font-size:.78rem;padding:5px 11px;border-radius:99px;border:1px solid rgba(128,128,128,.4);background:transparent;color:inherit;cursor:pointer;white-space:nowrap}',
      '.fav-btn.on{border-color:#22c55e;color:#22c55e}',
      '.fav-wrap{display:flex;flex-direction:column;gap:8px;align-items:stretch}',
      '.fav-wrap .btn{text-align:center}',
      '.fav-wrap .field-card{display:block;border:1px solid rgba(128,128,128,.28);border-radius:16px;padding:14px;background:rgba(128,128,128,.05);color:inherit;text-decoration:none}',
      '.chal-card{border:1px solid rgba(128,128,128,.28);border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:10px;background:rgba(128,128,128,.05)}',
      '.fav-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}',
      '.fav-wrap .fc-ico svg,.chal-card .fc-ico svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.6}',
      '.fav-wrap .fc-ico,.chal-card .fc-ico{display:flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:12px;background:rgba(128,128,128,.12);flex:0 0 auto}',
      '.chal-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}',
      '.chal-day{height:44px;border-radius:10px;border:1px solid rgba(128,128,128,.35);background:transparent;color:inherit;font:inherit;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:0;line-height:1}',
      '.chal-day-n{font-size:.8rem;font-weight:700}',
      '.chal-day-p{font-family:var(--font-mono);font-size:.66rem;opacity:.8}',
      '.chal-day.on{background:rgba(34,197,94,.22);border-color:#22c55e;color:#eafff1}',
      '.chal-day.on .chal-day-p{opacity:1}',
      '.chal-days .chal-day[disabled]{opacity:.45;cursor:default}',
      '.chal-card .fc-foot{flex-wrap:wrap;gap:4px 10px}',
      '.chal-badge{display:inline-flex;align-items:center;gap:4px;margin-inline-start:auto;align-self:flex-start;padding:3px 8px;border-radius:99px;border:1px solid rgba(0,212,232,.5);background:rgba(0,212,232,.12);color:#6cf3ff;font-size:.64rem;white-space:nowrap}',
      '.chal-badge svg{width:11px;height:11px;fill:currentColor;stroke:none;display:block}',
      '@media (max-width:380px){.chal-badge{padding:2px 7px;gap:3px;font-size:.58rem}.chal-badge svg{width:10px;height:10px}}',
      '.chal-badge b{font-family:var(--font-mono);font-weight:700}',
      '.chal-sum{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}',
      '.chal-sum span{display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:99px;border:1px solid rgba(0,212,232,.22);background:rgba(0,212,232,.08);color:var(--muted);font-size:12.5px}',
      '.chal-sum b{font-family:var(--font-mono);font-size:14px;font-weight:700;color:var(--accent)}',
      '.chal-empty-note{font-size:.8rem;opacity:.7;margin:0}'
    ].join('');
    document.head.appendChild(st);
  }

  function favHas(k) { return favorites.some(x => x && x.k === k); }

  function favSave() { save(K_FAV, favorites); }

  function favToggle(item) {
    const i = favorites.findIndex(x => x && x.k === item.k);
    if (i === -1) { favorites.unshift(item); favSave(); toast('اتحفظ في المفضلة'); return true; }
    favorites.splice(i, 1); favSave(); toast('اتشال من المفضلة'); return false;
  }

  function favBtnHTML(k) {
    const on = favHas(k);
    return `<button class="fav-btn ${on ? 'on' : ''}" type="button" data-fav="${esc(k)}">${on ? '★ في المفضلة' : '☆ احفظ'}</button>`;
  }

  function renderFavorites() {
    ensurePageCSS();
    const rows = favorites.filter(x => x && x.k && x.t);
    const cards = rows.map(it => {
      const isTool = it.k.indexOf('tool:') === 0;
      const ico = isTool ? (T.meta[it.k.slice(5)] || {}).icon || '🧰' : svgIcon((fieldById(it.k.slice(6)) || {}).icon || '');
      return `<div class="fav-wrap">
        <a class="field-card" href="${esc(it.h || '#/')}">
          <div class="fc-top">
            <div class="fc-ico">${ico}</div>
            <div>
              <h3 class="fc-title">${esc(it.t)}</h3>
              <div class="fc-en">${esc(it.s || '')}</div>
            </div>
          </div>
          <div class="fc-foot"><span class="fc-go">افتح ←</span></div>
        </a>
        <button class="btn ghost" type="button" data-rm="${esc(it.k)}">شيل من المفضلة</button>
      </div>`;
    }).join('');

    app.innerHTML = `
      <div class="wrap">
        <section class="field-head">
          <a class="back" href="#/">→ كل المجالات</a>
          <h1 class="fh-title">المفضلة</h1>
          <p class="fh-sub">المجالات اللي بتتابعها فوق، وكل أداة أو مسار حفظته تحت — كله محفوظ على جهازك.</p>
        </section>
        ${followSectionHTML()}
        <div class="sec-head">
          <h2>${rows.length ? rows.length + ' عنصر محفوظ' : 'لسه مفيش حاجة محفوظة'}</h2>
          <p>${rows.length ? 'تقدر تشيل أي عنصر من هنا في أي وقت.' : 'دوس ☆ احفظ على أي أداة أو مسار وهتلاقيه هنا.'}</p>
          <div class="rule"></div>
        </div>
        ${rows.length ? `<div class="grid">${cards}</div>` : `<div class="empty">افتح أي أداة أو مسار ودوس «☆ احفظ» وهتلاقيه في الصفحة دي.</div>`}
      </div>`;

    app.querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => {
      const k = b.getAttribute('data-rm');
      favorites = favorites.filter(x => !(x && x.k === k));
      favSave();
      toast('اتشال من المفضلة');
      renderFavorites();
    }));

    app.querySelectorAll('[data-unfollow]').forEach(b => b.addEventListener('click', () => {
      const id = b.getAttribute('data-unfollow');
      unfollowField(id);
      toast('اتلغت المتابعة');
      renderFavorites();
    }));

    const nb = document.getElementById('fvNotifyBtn');
    if (nb) nb.addEventListener('click', () => {
      /* إذن الإشعارات بيتطلب بضغطة صريحة بس — مفيش سؤال من نفسه */
      if (followNotifyOn()) { setFollowNotify(false); renderFavorites(); return; }
      if (typeof Notification === 'undefined') return;
      if (Notification.permission === 'granted') { setFollowNotify(true); renderFavorites(); return; }
      if (Notification.permission === 'denied') { toast('الإشعارات مرفوضة من إعدادات المتصفح'); return; }
      Notification.requestPermission().then(perm => {
        if (perm === 'granted') { setFollowNotify(true); toast('الإشعارات اتفعّلت'); }
        else toast('من غير إذن الإشعارات — «جديد» هيبان هنا بس');
        renderFavorites();
      }).catch(() => toast('المتصفح مش قادر يطلب الإذن'));
    });

    /* «جديد» بيتشال أول ما تسيب الصفحة، مش وهي مفتوحة — عشان تشوف اللي اتغير */
    if (followPendingCount()) {
      const clearOnce = () => { clearFollowChanges(); window.removeEventListener('hashchange', clearOnce); };
      window.addEventListener('hashchange', clearOnce);
      if (!followToastShown) {
        followToastShown = true;
        toast('فيه جديد في ' + arDigits(followPendingCount()) + ' مجال بتتابعه');
      }
      maybeNotifyFollows();
    }
    updateFollowBadge();
  }

  function chalSteps(f) { return allSteps(f).slice(0, 7); }

  /* نقط أيام التحدي السبعة: يوم 1 = 10 لحد يوم 7 = 100.
     النقط مش متخزنة — بتتحسب من نفس أيام التقدم المحفوظة (K_CHAL). */
  const CHAL_PTS = [10, 20, 30, 40, 60, 80, 100];
  const CHAL_MAX = CHAL_PTS.reduce((a, b) => a + b, 0);

  function chalDaysOf(f) {
    const c = challenges[f.id];
    return (c && Array.isArray(c.days) && c.days.length === 7) ? c.days : null;
  }

  function chalPoints(days) {
    if (!days) return 0;
    return days.reduce((n, on, i) => n + (on ? (CHAL_PTS[i] || 0) : 0), 0);
  }

  function renderChallenges() {
    ensurePageCSS();
    const fields = D.fields.filter(f => chalSteps(f).length);
    const started = [];
    const fresh = [];
    let allPts = 0;
    let doneFields = 0;
    fields.forEach(f => {
      const c = challenges[f.id];
      if (c && Array.isArray(c.days) && c.days.length === 7) {
        started.push(f);
        allPts += chalPoints(c.days);
        if (c.days.filter(Boolean).length === 7) doneFields += 1;
      } else fresh.push(f);
    });
    started.sort((a, b) => {
      const da = (challenges[a.id].days || []).filter(Boolean).length;
      const db = (challenges[b.id].days || []).filter(Boolean).length;
      return db - da;
    });
    const order = started.concat(fresh);

    const card = (f) => {
      const steps = chalSteps(f);
      const days = chalDaysOf(f);
      const done = days ? days.filter(Boolean).length : 0;
      const pts = chalPoints(days);
      const won = done === 7;
      const pct = days ? Math.round(done / 7 * 100) : 0;
      const dayBtns = steps.map((st, i) => {
        const on = days && days[i];
        return `<button class="chal-day ${on ? 'on' : ''}" type="button" data-day="${i}" data-field="${esc(f.id)}" title="${esc(st.title)} · ${CHAL_PTS[i]} نقطة" ${days ? '' : 'disabled'}><span class="chal-day-n">${i + 1}</span><span class="chal-day-p" dir="ltr">${CHAL_PTS[i]}</span></button>`;
      }).join('');
      return `<article class="chal-card" style="${fieldVars(f)}">
        <div class="fc-top">
          <div class="fc-ico">${fieldIcon(f)}</div>
          <div>
            <h3 class="fc-title">${esc(f.name)}</h3>
            <div class="fc-en">تحدي ٧ أيام · خطوة كل يوم</div>
          </div>
          ${won ? `<span class="chal-badge" title="مجال مكتمل 7/7"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z"/></svg><b dir="ltr">7/7</b></span>` : ''}
        </div>
        <div class="fc-bar"><i style="width:${pct}%"></i></div>
        <div class="fc-foot"><span><b dir="ltr">${done}/7</b> أيام · <b dir="ltr">${pts}/${CHAL_MAX}</b> نقطة</span><span class="fc-go">${days ? (won ? 'خلصت التحدي ✓' : 'شغال') : 'لسه مبدوء'}</span></div>
        <div class="chal-days">${dayBtns}</div>
        <div class="fav-actions">
          ${days ? `<button class="btn ghost" type="button" data-reset="${esc(f.id)}">تصفير</button>` : `<button class="btn" type="button" data-start="${esc(f.id)}">ابدأ التحدي</button>`}
          <a class="btn ghost" href="#/f/${esc(f.id)}/roadmap">المسار</a>
        </div>
      </article>`;
    };

    app.innerHTML = `
      <div class="wrap">
        <section class="field-head">
          <a class="back" href="#/">→ كل المجالات</a>
          <h1 class="fh-title">التحديات</h1>
          <p class="fh-sub">تحدي ٧ أيام لكل مجال: خطوة كل يوم. تقدمك محفوظ على جهازك.</p>
          <div class="chal-sum">
            <span><b dir="ltr">${allPts}</b> نقطة</span>
            <span><b dir="ltr">${doneFields}</b> مجال مكتمل</span>
          </div>
        </section>
        <div class="sec-head">
          <h2>${started.length ? 'التحديات الجارية' : 'التحديات'}</h2>
          <p>${order.length} مجال متاح · ${started.length} تحدي بدأته</p>
          <div class="rule"></div>
        </div>
        <div class="grid">${order.map(card).join('')}</div>
        ${started.length ? `<div class="sec-head" style="margin-top:22px"><h2>لسه مبدوء</h2><p>اختار تحدي وابدأ.</p><div class="rule"></div></div>` : ''}
      </div>`;

    app.querySelectorAll('[data-start]').forEach(b => b.addEventListener('click', () => {
      const id = b.getAttribute('data-start');
      challenges[id] = { start: Date.now(), days: [false, false, false, false, false, false, false] };
      save(K_CHAL, challenges);
      toast('بدأ التحدي — خطوة كل يوم');
      renderChallenges();
    }));
    app.querySelectorAll('[data-reset]').forEach(b => b.addEventListener('click', () => {
      const id = b.getAttribute('data-reset');
      if (!confirm('هتصفّر تحدي «' + (fieldById(id) || {}).name + '»؟')) return;
      delete challenges[id];
      save(K_CHAL, challenges);
      toast('اتصفّر التحدي');
      renderChallenges();
    }));
    app.querySelectorAll('[data-day]').forEach(b => b.addEventListener('click', () => {
      const id = b.getAttribute('data-field');
      const i = Number(b.getAttribute('data-day'));
      const c = challenges[id];
      if (!c || !Array.isArray(c.days) || !c.days.length) return;
      c.days[i] = !c.days[i];
      save(K_CHAL, challenges);
      renderChallenges();
    }));
  }


  /* ============================================================
     ٥٠ حاجة تقدر تعملها — صفحة القائمة
     ============================================================ */
  function playbookSections() {
    const pb = D.playbook;
    if (!pb) return [];
    let n = 0;
    return (pb.sections || []).map(sec => ({
      id: sec.id,
      title: sec.title,
      note: sec.note || '',
      rows: (sec.tasks || []).map(t => {
        n += 1;
        const f = fieldById(t.f);
        const step = f ? allSteps(f).filter(s => s.id === t.s)[0] : null;
        return {
          n: n,
          t: t.t,
          field: f ? f.name : '',
          step: step ? step.title : '',
          href: f ? '#/f/' + f.id + '/roadmap/' + encodeURIComponent(t.s) : '#/'
        };
      })
    }));
  }

  function renderPlaybook() {
    ensurePlaybookCSS();
    const pb = D.playbook;
    if (!pb) { app.innerHTML = '<div class="wrap"><div class="empty">الصفحة دي لسه مش موجودة.</div></div>'; return; }
    const secs = playbookSections();
    const total = secs.reduce((a, s) => a + s.rows.length, 0);
    const fieldSet = {};
    secs.forEach(s => s.rows.forEach(r => { fieldSet[r.field] = 1; }));
    const nFields = Object.keys(fieldSet).length;

    app.innerHTML = `
      <div class="wrap pb-wrap">
        <section class="pb-cover">
          <a class="back" href="#/">→ الرئيسية</a>
          <p class="eyebrow">VoltHub · قائمة المهام</p>
          <div class="pb-cover-top">
            <h1 class="pb-title">${esc(pb.title)}</h1>
            <span class="pb-big" dir="ltr" aria-hidden="true">${total}</span>
          </div>
          <p class="pb-lede">${esc(pb.lede)}</p>
          <div class="pb-meta">
            <span class="pb-pill"><b dir="ltr">${total}</b> مهمة</span>
            <span class="pb-pill"><b dir="ltr">${secs.length}</b> أقسام</span>
            <span class="pb-pill"><b dir="ltr">${nFields}</b> مجال من مجالات الموقع</span>
          </div>
          <a class="btn pb-pdf" href="50-tasks.pdf" download="50-tasks.pdf" target="_blank" rel="noopener">⬇ حمّل القائمة PDF</a>
        </section>

        <section class="pb-intro">
          ${(pb.intro || []).map(p => `<p>${esc(p)}</p>`).join('')}
        </section>

        <div class="pb-layout">
          <nav class="pb-toc" aria-label="أقسام القائمة">
            ${secs.map(s => `<a href="#pb-${esc(s.id)}"><span>${esc(s.title)}</span><b dir="ltr">${s.rows.length}</b></a>`).join('')}
          </nav>

          <div class="pb-main">
            <div class="pb-flow">
              ${secs.map(s => `
                <section class="pb-sec" id="pb-${esc(s.id)}">
                  <div class="pb-sec-head">
                    <h2>${esc(s.title)}</h2>
                    <span class="pb-sec-note">${esc(s.note)}</span>
                    <span class="pb-sec-count" dir="ltr">${s.rows.length}</span>
                  </div>
                  <ol class="pb-list">
                    ${s.rows.map(r => `
                      <li class="pb-row">
                        <span class="pb-n" dir="ltr">${String(r.n).padStart(2, '0')}</span>
                        <div class="pb-rbody">
                          <p class="pb-t">${esc(r.t)}</p>
                          <a class="pb-link" href="${r.href}">
                            <span class="pb-field">${esc(r.field)}</span>
                            <span class="pb-sep">·</span>
                            <span class="pb-step">${esc(r.step)}</span>
                          </a>
                        </div>
                      </li>`).join('')}
                  </ol>
                </section>`).join('')}
            </div>

            <section class="pb-close">
              <h2>${esc(pb.closing.title)}</h2>
              <ul>${(pb.closing.body || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
              <p class="pb-note">${esc(pb.closing.note)}</p>
            </section>

            <p class="pb-credit">${esc(pb.credit)}</p>
          </div>
        </div>
      </div>`;
  }

  function ensurePlaybookCSS() {
    if (document.getElementById('playbookStyles')) return;
    const st = document.createElement('style');
    st.id = 'playbookStyles';
    st.textContent = [
      '.pb-pdf{display:inline-flex;align-items:center;gap:7px;margin-top:14px;text-decoration:none}',
      '.pb-wrap{max-width:1180px}',
      '.pb-cover{position:relative;overflow:hidden;padding:26px 26px 22px;border-radius:22px;border:1px solid var(--line-strong);background:radial-gradient(130% 150% at 100% 0%,rgba(0,212,232,.16),rgba(0,212,232,.02) 62%),linear-gradient(180deg,var(--panel),var(--bg-2))}',
      '.pb-cover .eyebrow{margin:10px 0 6px;font-family:var(--font-mono);font-size:11px;letter-spacing:.18em;color:var(--accent);text-transform:uppercase}',
      '.pb-cover-top{display:flex;align-items:flex-start;gap:18px}',
      '.pb-title{margin:0;font-size:clamp(1.45rem,3.6vw,2.15rem);line-height:1.3;font-weight:900;letter-spacing:-.01em;max-width:26ch}',
      '.pb-big{margin-inline-start:auto;font-family:var(--font-dis);font-size:clamp(3.4rem,8vw,5.6rem);line-height:.82;color:var(--accent);opacity:.22;letter-spacing:-.02em}',
      '.pb-lede{margin:14px 0 0;max-width:62ch;color:var(--muted);font-size:.95rem}',
      '.pb-meta{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}',
      '.pb-pill{display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:99px;border:1px solid var(--line);background:rgba(0,212,232,.05);font-size:.8rem;color:var(--muted)}',
      '.pb-pill b{color:var(--accent);font-family:var(--font-mono);font-size:.9rem}',
      '.pb-intro{margin:20px 0 0;padding:16px 20px;border-radius:16px;border:1px solid var(--line);background:var(--panel)}',
      '.pb-intro p{margin:0 0 8px;font-size:.93rem;color:var(--muted);max-width:78ch}',
      '.pb-intro p:last-child{margin:0}',
      '.pb-layout{display:flex;flex-direction:column;gap:16px;margin:18px 0 0}',
      '.pb-toc{display:flex;flex-wrap:wrap;gap:8px;order:-1}',
      '.pb-toc a{display:inline-flex;align-items:center;gap:7px;padding:6px 12px;border-radius:99px;border:1px solid var(--line);background:var(--panel-2);font-size:.82rem;color:var(--text);transition:border-color .15s,color .15s}',
      '.pb-toc a:hover{border-color:var(--line-strong);color:var(--accent-2)}',
      '.pb-toc b{font-family:var(--font-mono);font-size:.76rem;color:var(--accent);opacity:.85}',
      '.pb-main{min-width:0}',
      '.pb-flow{display:flex;flex-direction:column;gap:14px}',
      '.pb-sec{border-radius:18px;border:1px solid var(--line);background:var(--panel);padding:14px 16px 6px;scroll-margin-top:14px}',
      '.pb-sec-head{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;padding-bottom:10px;border-bottom:1px solid var(--line)}',
      '.pb-sec-head h2{margin:0;font-size:1.02rem;font-weight:800;letter-spacing:-.01em}',
      '.pb-sec-note{font-size:.76rem;color:var(--muted-2)}',
      '.pb-sec-count{margin-inline-start:auto;font-family:var(--font-mono);font-size:.78rem;color:var(--accent);opacity:.8}',
      '.pb-list{list-style:none;margin:0;padding:0}',
      '.pb-row{display:grid;grid-template-columns:30px 1fr;gap:10px;padding:11px 0;border-bottom:1px solid rgba(0,212,232,.07)}',
      '.pb-row:last-child{border-bottom:0}',
      '.pb-n{font-family:var(--font-mono);font-size:.78rem;color:var(--accent);opacity:.75;padding-top:3px;font-variant-numeric:tabular-nums}',
      '.pb-rbody{min-width:0}',
      '.pb-t{margin:0;font-size:.92rem;line-height:1.65;color:var(--text)}',
      '.pb-link{display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:5px;font-size:.74rem;color:var(--muted);text-decoration:none}',
      '.pb-link:hover .pb-field{color:var(--accent);text-decoration:underline}',
      '.pb-field{color:var(--accent-2);opacity:.85}',
      '.pb-sep{opacity:.4}',
      '.pb-step{color:var(--muted-2)}',
      '.pb-close{margin:16px 0 0;padding:18px 20px;border-radius:18px;border:1px solid var(--line-strong);background:linear-gradient(180deg,rgba(0,212,232,.07),transparent)}',
      '.pb-close h2{margin:0 0 10px;font-size:1rem;font-weight:800}',
      '.pb-close ul{margin:0;padding-inline-start:18px;color:var(--muted);font-size:.88rem}',
      '.pb-close li{margin:0 0 6px}',
      '.pb-note{margin:12px 0 0;font-size:.8rem;color:var(--muted-2)}',
      '.pb-credit{margin:20px 0 6px;text-align:center;font-family:var(--font-mono);font-size:.76rem;letter-spacing:.06em;color:var(--muted-2)}',
      '@media (min-width:1080px){.pb-layout{display:grid;grid-template-columns:minmax(0,1fr) 216px;gap:22px;align-items:start}.pb-toc{order:0;grid-column:2;grid-row:1;flex-direction:column;gap:6px;position:sticky;top:14px;padding:10px;border-radius:14px;border:1px solid var(--line);background:var(--panel)}.pb-main{grid-column:1;grid-row:1;max-width:900px}.pb-toc a{width:100%;justify-content:space-between;border-radius:9px;border-color:transparent;background:transparent;padding:7px 10px}.pb-toc a:hover{background:rgba(0,212,232,.07)}}',
      '@media (max-width:520px){.pb-cover{padding:20px 16px 18px}.pb-cover-top{gap:10px}.pb-title{font-size:1.35rem}.pb-big{font-size:3rem}.pb-sec{padding:12px 12px 4px}.pb-row{grid-template-columns:24px 1fr;gap:8px;padding:10px 0}.pb-t{font-size:.88rem}.pb-close{padding:14px 16px}}'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ---------- الراوتر ---------- */

  /* ---------- المراجع السريعة ---------- */
  /* مجموعات الصفحة: كل كارت بيدخل مجموعته بالـ id، وأي كارت جديد مش متسجل هنا
     بينزل في مجموعة «مراجع تانية» عشان ما يختفيش. */
  const QR_GROUPS = [
    { id: 'win', title: 'ويندوز', sub: 'اختصارات النظام الأساسية، وتقييم أداء ويندوز',
      ids: ['windows-shortcuts', 'win-winsat'] },
    { id: 'office', title: 'أوفيس', sub: '٢٠ اختصار Excel: التحرير والتنقل والتحديد والتنسيق',
      ids: ['excel-keys'] },
    { id: 'bios', title: 'أوامر وBIOS', sub: 'أوامر Run، ومفاتيح Boot Menu و BIOS/UEFI، وبيانات الموبايل',
      ids: ['run-commands', 'boot-bios-keys', 'phone-ids'] },
    { id: 'shell', title: 'طرفية', sub: 'المهمة الواحدة بأمر CMD وPowerShell ولينكس', ids: ['shell-commands'] },
    /* جداول اللهجات بتيجي من data/dialects-pack-2026-12-26.js — أي جدول جديد
       بيدخل هنا بالـid، وإلا بيروح لمجموعة «مراجع تانية». */
    { id: 'dialect', title: 'لهجات', sub: 'الكلمة الواحدة بكل لهجة (١٣ لهجة)، جنب بعضها',
      ids: ['dialects-how-to', 'dialects-now', 'dialects-why', 'dialects-where', 'dialects-how',
            'dialects-from-where', 'dialects-who', 'dialects-thing', 'dialects-when', 'dialects-howmuch',
            'dialects-want', 'dialects-good', 'dialects-much', 'dialects-greet', 'dialects-neg',
            'dialects-tomorrow', 'dialects-money'] }
  ];
  const QR_WIDE_MIN = 20; /* الكروت اللي عندها ٢٠ صف أو أكتر بتاخد عرض كامل لوحدها */
  const QR_INTRO = 'جداول مرجعية تفتحها وقت الحاجة، خمس مجموعات: اختصارات ويندوز وتقييم أداء الجهاز، و٢٠ اختصار Excel، وأوامر Run ومفاتيح Boot Menu و BIOS/UEFI وبيانات الموبايل (IMEI وMAC)، وأوامر الطرفية CMD وPowerShell ولينكس، والكلمة الواحدة بكل لهجة عربية جنب بعضها. نص حقيقي — ابحث فيه، وانسخ منه.';

  function qrGroups(refs) {
    const byId = {};
    refs.forEach(r => { byId[r.id] = r; });
    const used = {};
    const out = [];
    QR_GROUPS.forEach(g => {
      const items = g.ids.map(id => byId[id]).filter(Boolean);
      items.forEach(r => { used[r.id] = true; });
      if (items.length) out.push({ id: g.id, title: g.title, sub: g.sub, items });
    });
    const rest = refs.filter(r => !used[r.id]);
    if (rest.length) out.push({ id: 'more', title: 'مراجع تانية', sub: 'مراجع إضافية لسه ما اتقسمتش على المجموعات', items: rest });
    return out;
  }

  function ensureQuickCSS() {
    if (document.getElementById('quickCSS')) return;
    const st = document.createElement('style');
    st.id = 'quickCSS';
    st.textContent = [
      '.qr-wrap{padding-bottom:40px}',
      '.qr-hero{position:relative;border:1px solid var(--line);border-radius:22px;padding:24px 22px 20px;margin:10px 0 4px;overflow:hidden;background:radial-gradient(120% 140% at 85% -20%,rgba(0,212,232,.16),rgba(0,212,232,0) 60%),linear-gradient(180deg,rgba(10,17,22,.94),rgba(7,11,14,.94))}',
      '.qr-hero:after{content:"";position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:26px 26px;-webkit-mask-image:radial-gradient(120% 100% at 70% 0%,#000,transparent 70%);mask-image:radial-gradient(120% 100% at 70% 0%,#000,transparent 70%)}',
      '.qr-title{position:relative;margin:6px 0 8px;font-size:clamp(1.6rem,4.4vw,2.3rem);font-weight:900;letter-spacing:-.4px}',
      '.qr-title span{color:var(--accent)}',
      '.qr-lede{position:relative;margin:0 0 14px;color:var(--muted);font-size:.92rem;line-height:1.95;max-width:74ch}',
      '.qr-stats{position:relative;display:flex;gap:8px;flex-wrap:wrap;align-items:center}',
      '.qr-pill{border:1px solid var(--line-strong);background:rgba(0,212,232,.06);color:var(--text);border-radius:999px;padding:6px 13px;font-size:.8rem;display:inline-flex;gap:7px;align-items:center}',
      '.qr-pill b{color:var(--accent);font-family:var(--font-mono);font-size:.86rem}',
      '.qr-actions{display:inline-flex;gap:6px;margin-inline-start:auto}',
      '.qr-hint{position:relative;margin:12px 0 0;font-size:.78rem;color:var(--muted-2);line-height:1.8}',
      '.qr-hint b{color:var(--accent-2)}',
      '.qr-sticky{position:sticky;top:var(--qr-top,64px);z-index:20;padding:10px 0 6px;margin:0 0 4px;background:linear-gradient(180deg,rgba(6,4,15,.97) 55%,rgba(6,4,15,.62) 100%);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}',
      '.qr-searchwrap{display:flex;align-items:center;gap:10px;border:1px solid var(--line);border-radius:14px;background:rgba(11,8,38,.92);padding:9px 12px}',
      '.qr-ico{color:var(--accent);font-size:1.05rem;line-height:1}',
      '.qr-searchwrap input{flex:1;min-width:0;background:none;border:0;outline:0;color:var(--text);font:inherit;font-size:.95rem}',
      '.qr-searchwrap input::placeholder{color:var(--muted-2)}',
      '.qr-count{font-family:var(--font-mono);font-size:11px;color:var(--muted);white-space:nowrap}',
      '.qr-x{border:1px solid var(--line);background:rgba(255,255,255,.05);color:var(--muted);border-radius:8px;width:26px;height:26px;line-height:1;cursor:pointer;font:inherit;display:none}',
      '.qr-x.on{display:block}',
      '.qr-chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;align-items:center}',
      '.qr-chip{font:inherit;font-size:12.5px;color:var(--muted);border:1px solid var(--line);background:rgba(255,255,255,.04);border-radius:999px;padding:6px 12px;cursor:pointer;white-space:nowrap}',
      '.qr-chip:hover{color:var(--accent);border-color:var(--accent);background:var(--accent-soft)}',
      '.qr-chip b{font-family:var(--font-mono);font-size:10.5px;color:var(--accent);margin-inline-start:7px}',
      '.qr-chip.qr-all{color:var(--accent-2);border-color:rgba(167,139,250,.42);background:rgba(124,58,237,.14);font-weight:700}',
      '.qr-chip.qr-all:hover{color:#fff;border-color:var(--accent-2)}',
      '.qr-grp{margin:20px 0 4px;scroll-margin-top:150px}',
      '.qr-grp.grphide{display:none}',
      '.qr-ghead{display:flex;align-items:center;gap:11px;flex-wrap:wrap;padding:12px 14px;border:1px solid var(--line);border-radius:16px;background:linear-gradient(180deg,rgba(124,58,237,.20),rgba(124,58,237,.05))}',
      '.qr-gnum{width:34px;height:34px;flex:0 0 auto;border-radius:11px;display:grid;place-items:center;font-family:var(--font-mono);font-size:12px;font-weight:700;color:var(--accent);background:rgba(0,212,232,.10);border:1px solid var(--line-strong)}',
      '.qr-gtitles{min-width:0}',
      '.qr-gtitle{margin:0;font-size:1.06rem;font-weight:900;line-height:1.4}',
      '.qr-gsub{margin:1px 0 0;font-size:.78rem;color:var(--muted);line-height:1.6}',
      '.qr-gcount{margin-inline-start:auto;font-family:var(--font-mono);font-size:10.5px;color:var(--accent);border:1px solid var(--line-strong);border-radius:999px;padding:3px 9px;white-space:nowrap}',
      '.qr-gcount b{color:var(--accent)}',
      '.qr-gtoggle{font:inherit;font-size:12px;color:var(--muted);border:1px solid var(--line);background:rgba(255,255,255,.04);border-radius:999px;padding:5px 11px;cursor:pointer}',
      '.qr-gtoggle:hover{color:var(--accent);border-color:var(--accent)}',
      '.qr-gbody{margin-top:10px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;align-items:start}',
      '.qr-gbody .qr-card{margin:0}',
      '.qr-gbody .qr-card.qr-wide{grid-column:1 / -1}',
      '@media(max-width:820px){.qr-gbody{grid-template-columns:1fr}.qr-gbody .qr-card{margin:0 0 10px}}',
      '.qr-card{border:1px solid var(--line);border-radius:16px;background:var(--panel);overflow:hidden;margin:0 0 10px;transition:border-color .18s,background .18s}',
      '.qr-card[open]{border-color:var(--line-strong);background:rgba(255,255,255,.062)}',
      '.qr-sum{list-style:none;cursor:pointer;display:flex;align-items:center;gap:11px;padding:13px 14px;min-height:56px}',
      '.qr-sum::-webkit-details-marker{display:none}',
      '.qr-badge{width:30px;height:30px;flex:0 0 auto;border-radius:10px;display:grid;place-items:center;font-family:var(--font-mono);font-size:11.5px;font-weight:700;color:var(--accent);background:var(--accent-soft);border:1px solid var(--line-strong)}',
      '.qr-titles{min-width:0;display:flex;flex-direction:column;gap:2px}',
      '.qr-ctitle{font-weight:800;font-size:.97rem;line-height:1.5}',
      '.qr-csub{font-size:.77rem;color:var(--muted);line-height:1.6;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
      '.qr-cnum{margin-inline-start:auto;font-family:var(--font-mono);font-size:10.5px;color:var(--accent);border:1px solid var(--line-strong);border-radius:7px;padding:2px 7px;flex:0 0 auto}',
      '.qr-chev{width:8px;height:8px;border-inline-start:2px solid var(--muted);border-bottom:2px solid var(--muted);transform:rotate(-45deg);transition:transform .2s;flex:0 0 auto;margin-inline-start:2px}',
      '.qr-card[open] .qr-chev{transform:rotate(135deg);border-color:var(--accent)}',
      '.qr-body{padding:0 14px 14px;border-top:1px solid var(--line);container-type:inline-size}',
      '.qr-cmd{margin:12px 0 2px;padding:9px 12px;border-radius:10px;background:rgba(0,0,0,.38);border:1px solid var(--line);font-family:var(--font-mono);font-size:12.5px;color:#cfe9f2;overflow-x:auto}',
      '.qr-scroll{overflow-x:auto}',
      '.qr-table{width:100%;border-collapse:collapse;margin-top:10px}',
      '.qr-table.qr-two .qr-kc{width:30%}',
      '.qr-table.qr-three .qr-c1{width:30%}',
      '.qr-table.qr-three .qr-c2{width:35%}',
      '.qr-table.qr-four .qr-c1{width:26%}',
      '.qr-table.qr-four .qr-c2{width:24%}',
      '.qr-table.qr-four .qr-c3{width:25%}',
      '.qr-table.qr-four{table-layout:fixed;width:100%}',
      '.qr-table.qr-four .qr-bl{font-weight:700;color:var(--text)}',
      '.qr-table.qr-four .qr-k{white-space:normal;word-break:break-word;overflow-wrap:anywhere;max-width:100%;display:inline-block;text-align:start}',
      '.qr-table thead th{text-align:start;font-size:.74rem;letter-spacing:.03em;color:var(--muted);font-weight:700;padding:9px 10px;background:rgba(0,0,0,.28);border-bottom:1px solid var(--line-strong)}',
      '.qr-table td{padding:8px 10px;border-bottom:1px solid rgba(255,255,255,.055);font-size:.86rem;line-height:1.8;vertical-align:top;overflow-wrap:anywhere}',
      '.qr-table tbody tr:last-child td{border-bottom:0}',
      '.qr-table tbody tr:hover td{background:rgba(0,212,232,.05)}',
      '.qr-table tr.hide{display:none}',
      '.qr-k{display:inline-flex;align-items:center;font-family:var(--font-mono);font-size:11.5px;line-height:1.55;padding:3px 8px;border-radius:8px;border:1px solid var(--line-strong);border-bottom-width:2px;background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.02));color:#dbe7f3;direction:ltr;unicode-bidi:isolate;cursor:pointer;white-space:nowrap}',
      '.qr-k:hover{border-color:var(--accent);color:var(--accent-2)}',
      '.qr-k.on{color:var(--ok);border-color:rgba(57,229,140,.55)}',
      '.qr-brand{display:inline-flex;align-items:center;gap:9px;font-weight:800;font-size:.9rem}',
      '.qr-brand i{width:24px;height:24px;flex:0 0 auto;border-radius:7px;display:grid;place-items:center;background:rgba(0,212,232,.10);color:var(--accent);font-style:normal;font-family:var(--font-mono);font-size:11px;border:1px solid var(--line)}',
      '.qr-nores{margin:12px 0 0;padding:12px;text-align:center;color:var(--muted);font-size:.84rem;border:1px dashed var(--line);border-radius:10px}',
      '.qr-noresults{margin:22px 0 0;padding:22px 16px;text-align:center;color:var(--muted);font-size:.9rem;border:1px dashed var(--line-strong);border-radius:16px;background:rgba(255,255,255,.03)}',
      '.qr-noresults b{color:var(--accent)}',
      '.qr-poster{margin:14px 0 0;padding:0;border:1px solid rgba(128,128,128,.25);border-radius:12px;overflow:hidden;background:rgba(128,128,128,.05)}',
      '.qr-poster img{display:block;width:100%;height:auto}',
      '.qr-poster figcaption{padding:8px 12px;font-size:.78rem;color:var(--muted);line-height:1.6}',
      '.qr-foot{margin:26px 0 0;padding-top:16px;border-top:1px solid var(--line);color:var(--muted);font-size:.8rem;line-height:1.9}',
      '.qr-foot a{color:var(--accent-2)}',
      '@container (max-width:540px){',
      '.qr-k{white-space:normal;word-break:break-word;overflow-wrap:anywhere;display:inline-block;text-align:start;max-width:100%}',
      '.qr-table.qr-three colgroup{display:none}',
      '.qr-table.qr-three thead{display:none}',
      '.qr-table.qr-three,.qr-table.qr-three tbody,.qr-table.qr-three tr,.qr-table.qr-three td{display:block;width:100%}',
      '.qr-table.qr-three tr{padding:9px 0;border-bottom:1px solid rgba(255,255,255,.07)}',
      '.qr-table.qr-three tr:last-child{border-bottom:0}',
      '.qr-table.qr-three td{border:0;padding:2px 0}',
      '.qr-table.qr-three td[data-label]::before{content:attr(data-label) " · ";color:var(--muted);font-size:10.5px;font-family:var(--font-mono)}',
      '.qr-table.qr-three td.qr-bl{margin-bottom:3px}',
      '.qr-table.qr-four colgroup{display:none}',
      '.qr-table.qr-four thead{display:none}',
      '.qr-table.qr-four,.qr-table.qr-four tbody,.qr-table.qr-four tr,.qr-table.qr-four td{display:block;width:100%}',
      '.qr-table.qr-four tr{padding:9px 0;border-bottom:1px solid rgba(255,255,255,.07)}',
      '.qr-table.qr-four tr:last-child{border-bottom:0}',
      '.qr-table.qr-four td{border:0;padding:2px 0}',
      '.qr-table.qr-four td[data-label]::before{content:attr(data-label) " · ";color:var(--muted);font-size:10.5px;font-family:var(--font-mono)}',
      '.qr-table.qr-four td.qr-bl{margin-bottom:3px}',
      '}',
      '@container (max-width:430px){',
      '.qr-table{table-layout:fixed;width:100%}',
      '.qr-table.qr-two .qr-kc{width:38%}',
      '.qr-k{font-size:11px}',
      '.qr-brand{font-size:.84rem}',
      '}',
      '@media(max-width:560px){',
      '.qr-hero{padding:18px 16px 16px;border-radius:18px}',
      '.qr-lede{font-size:.87rem;line-height:1.9}',
      '.qr-pill{font-size:.74rem;padding:5px 11px}',
      '.qr-actions{margin-inline-start:0}',
      '.qr-chips{flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;padding-bottom:4px;-webkit-mask-image:linear-gradient(to left,#000 92%,transparent);mask-image:linear-gradient(to left,#000 92%,transparent)}',
      '.qr-chips::-webkit-scrollbar{display:none}',
      '.qr-chip{font-size:11.5px;padding:5px 10px;flex:0 0 auto}',
      '.qr-ghead{padding:10px 11px;gap:9px}',
      '.qr-gtitle{font-size:1rem}',
      '.qr-gcount{font-size:10px}',
      '.qr-sum{padding:11px 11px;gap:9px}',
      '.qr-ctitle{font-size:.92rem}',
      '.qr-body{padding:0 11px 11px}',
      '.qr-table thead th,.qr-table td{padding:7px 7px}',
      '.qr-table td{font-size:.82rem}',
      '}',
      '@media(prefers-reduced-motion:reduce){.qr-card,.qr-chev{transition:none!important}}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function qrKeyChip(txt) {
    return '<span class="qr-k" data-copy="' + esc(txt) + '" role="button" tabindex="0" title="دوس للنسخ">' + esc(txt) + '</span>';
  }

  function renderQuickRefs() {
    ensureQuickCSS();
    const q = D.quickRefs;
    if (!q || !Array.isArray(q.refs) || !q.refs.length) {
      app.innerHTML = '<div class="wrap"><div class="empty">القسم ده لسه مش موجود.</div></div>';
      return;
    }
    const refs = q.refs;
    const groups = qrGroups(refs);
    const total = refs.reduce((a, r) => a + (r.rows || []).length, 0);
    let seq = 0;

    const cardHtml = (r, wide) => {
      seq += 1;
      const cols = r.cols || [];
      const rowsArr = r.rows || [];
      const three = cols.length >= 3;
      const four = cols.length >= 4;   /* جدول المقارنة: المهمة · CMD · PowerShell · Linux */
      const colgroup = four
        ? '<colgroup><col class="qr-c1"><col class="qr-c2"><col class="qr-c3"><col class="qr-c4"></colgroup>'
        : (three
          ? '<colgroup><col class="qr-c1"><col class="qr-c2"><col></colgroup>'
          : '<colgroup><col class="qr-kc"><col></colgroup>');
      const rows = rowsArr.map((row) => {
        const qs = esc(row.join(' ').toLowerCase());
        let cells;
        if (four) {
          /* عمود المهمة نص عادي، والأوامر التلاتة بتبقى شرائح قابلة للنسخ */
          cells = '<td class="qr-bl">' + esc(row[0]) + '</td>' +
            row.slice(1).map((cell, i) => {
              const c = String(cell == null ? '' : cell);
              return '<td data-label="' + esc(cols[i + 1] || '') + '">' + (c === '—' ? '<span class="qr-dash">—</span>' : qrKeyChip(c)) + '</td>';
            }).join('');
        } else if (three) {
          cells = '<td class="qr-bl"><span class="qr-brand"><i>' + esc(String(row[0]).slice(0, 1)) + '</i>' + esc(row[0]) + '</span></td>' +
            row.slice(1).map((cell, i) => '<td data-label="' + esc(cols[i + 1] || '') + '">' + qrKeyChip(cell) + '</td>').join('');
        } else {
          cells = '<td>' + qrKeyChip(row[0]) + '</td><td>' + esc(row[1]) + '</td>';
        }
        return '<tr data-q="' + qs + '">' + cells + '</tr>';
      }).join('');
      return '<details class="qr-card' + (wide ? ' qr-wide' : '') + '" id="qrc-' + esc(r.id) + '" data-rows="' + rowsArr.length + '">' +
        '<summary class="qr-sum">' +
          '<span class="qr-badge">' + String(seq).padStart(2, '0') + '</span>' +
          '<span class="qr-titles"><span class="qr-ctitle">' + esc(r.title) + '</span>' +
            '<span class="qr-csub">' + esc(r.sub || '') + '</span></span>' +
          '<span class="qr-cnum">' + rowsArr.length + '</span>' +
          '<span class="qr-chev" aria-hidden="true"></span>' +
        '</summary>' +
        '<div class="qr-body">' +
          (r.cmd ? '<div class="qr-cmd" dir="ltr"><code>' + esc(r.cmd) + '</code></div>' : '') +
          '<div class="qr-scroll"><table class="qr-table ' + (four ? 'qr-four' : (three ? 'qr-three' : 'qr-two')) + '">' + colgroup +
            '<thead><tr>' + cols.map(c => '<th>' + esc(c) + '</th>').join('') + '</tr></thead>' +
            '<tbody>' + rows + '</tbody></table></div>' +
          '<p class="qr-nores" hidden>مفيش صف مطابق للبحث في الجدول ده.</p>' +
          (r.poster ? '<figure class="qr-poster"><img src="' + esc(r.poster.src) + '" alt="' + esc(r.poster.alt || '') + '" loading="lazy" decoding="async">' +
            (r.poster.caption ? '<figcaption>' + esc(r.poster.caption) + '</figcaption>' : '') + '</figure>' : '') +
        '</div></details>';
    };

    /* المجال المرجعي ملهوش «اختبار مجال» (شوف isRefField فوق). مكان الكارت القديم
       بقى لينك لصفحة «خريطة اللهجات» اللي فيها التحويل الكامل — الجداول هنا مكانها. */
    const qrRefLink = () => '<a href="#/dialects" style="grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:14px;padding:13px 16px;border-radius:14px;border:1px solid var(--line);background:linear-gradient(90deg,rgba(0,212,232,.12),rgba(124,58,237,.14));color:var(--text);text-decoration:none;font-weight:700;font-size:.9rem;line-height:1.7">' +
      '<span>عايز تحوّل جملة كاملة بين لهجتين؟ افتح «خريطة اللهجات» — ٢٢ دولة ومحوّل</span>' +
      '<span aria-hidden="true" style="font-size:1.1rem">←</span></a>';

    const groupsHtml = groups.map((g, gi) => {
      const gRows = g.items.reduce((a, r) => a + (r.rows || []).length, 0);
      const shorts = g.items.filter(r => (r.rows || []).length < QR_WIDE_MIN);
      /* لو الكروت القصيرة عددها فردي، الأخير بياخد عرض كامل عشان ما يفضلش فراغ في الشبكة */
      const stretch = shorts.length % 2 === 1 ? shorts[shorts.length - 1].id : null;
      return '<section class="qr-grp" id="qr-g-' + esc(g.id) + '" data-group="' + esc(g.id) + '">' +
        '<div class="qr-ghead">' +
          '<span class="qr-gnum">' + String(gi + 1).padStart(2, '0') + '</span>' +
          '<span class="qr-gtitles"><h2 class="qr-gtitle">' + esc(g.title) + '</h2>' +
            '<p class="qr-gsub">' + esc(g.sub) + '</p></span>' +
          '<span class="qr-gcount"><b>' + g.items.length + '</b> كارت · <b>' + gRows + '</b> صف</span>' +
          '<button class="qr-gtoggle" type="button" data-group-toggle="' + esc(g.id) + '">افتح المجموعة</button>' +
        '</div>' +
        '<div class="qr-gbody">' + g.items.map((r) => {
          const isWide = (r.rows || []).length >= QR_WIDE_MIN || r.id === stretch;
          return cardHtml(r, isWide);
        }).join('') + (g.id === 'dialect' ? qrRefLink() : '') + '</div>' +
      '</section>';
    }).join('');

    const chips = groups.map(g =>
      '<button class="qr-chip" type="button" data-jump="' + esc(g.id) + '">' + esc(g.title) + ' <b>' + g.items.length + '</b></button>'
    ).join('');

    app.innerHTML = '<div class="wrap qr-wrap">' +
      '<a class="back" href="#/">→ الرئيسية</a>' +
      '<section class="qr-hero">' +
        '<p class="eyebrow">VoltHub · ' + esc(q.section || 'مراجع سريعة') + '</p>' +
        '<h1 class="qr-title">مراجع <span>سريعة</span></h1>' +
        '<p class="qr-lede">' + esc(QR_INTRO) + '</p>' +
        '<div class="qr-stats">' +
          '<span class="qr-pill"><b dir="ltr">' + groups.length + '</b> مجموعات</span>' +
          '<span class="qr-pill"><b dir="ltr">' + refs.length + '</b> مرجع</span>' +
          '<span class="qr-pill"><b dir="ltr">' + total + '</b> صف</span>' +
          '<span class="qr-pill">نص حقيقي · قابل للبحث والنسخ</span>' +
          '<span class="qr-actions">' +
            '<button class="qr-chip qr-all" type="button" data-all="open">افتح الكل</button>' +
            '<button class="qr-chip qr-all" type="button" data-all="close">اقفل الكل</button>' +
          '</span>' +
        '</div>' +
        '<p class="qr-hint">دوس على أي كارت يتفتح على صفوفه — أو اكتب في البحث فوق، وهو بيفتح لوحده الكروت اللي فيها نتيجة.</p>' +
      '</section>' +
      '<div class="qr-sticky">' +
        '<div class="qr-searchwrap">' +
          '<span class="qr-ico" aria-hidden="true">⌕</span>' +
          '<input id="qrSearch" type="text" role="searchbox" placeholder="ابحث: Ctrl، F12، Dell، IMEI، دلوقتي، شاشة…" autocomplete="off" aria-label="بحث في المراجع السريعة">' +
          '<button class="qr-x" id="qrClear" type="button" aria-label="مسح البحث">✕</button>' +
          '<span class="qr-count" id="qrCount">' + total + ' صف</span>' +
        '</div>' +
        '<div class="qr-chips">' + chips + '</div>' +
      '</div>' +
      groupsHtml +
      '<p class="qr-noresults" id="qrNoRes" hidden></p>' +
      '<p class="qr-foot">دوس على أي مفتاح في الجدول ينسخه. الجداول دي مرجع للتعلم والاستخدام الشخصي، ولو جهازك مختلف في المفتاح جرّب التاني قبل ما تفترض إنه مش شغال. · <a href="' + esc(q.credit || 'https://www.instagram.com/3amourr_09') + '" target="_blank" rel="noopener noreferrer">انستجرام</a></p>' +
    '</div>';

    /* ---- السلوك ---- */
    const wrap = app.querySelector('.qr-wrap');
    if (!wrap) return;
    const nav = document.getElementById('vhNav');
    if (nav) wrap.style.setProperty('--qr-top', Math.round(nav.getBoundingClientRect().height) + 'px');

    const cards = Array.prototype.slice.call(wrap.querySelectorAll('.qr-card'));
    const grps = Array.prototype.slice.call(wrap.querySelectorAll('.qr-grp'));
    const gtoggles = Array.prototype.slice.call(wrap.querySelectorAll('[data-group-toggle]'));
    const saved = new Map();
    cards.forEach(c => saved.set(c, c.open));
    const inp = wrap.querySelector('#qrSearch');
    const cnt = wrap.querySelector('#qrCount');
    const xb = wrap.querySelector('#qrClear');
    const nores = wrap.querySelector('#qrNoRes');

    const setOpen = (c, v) => { c.open = v; saved.set(c, v); };
    const groupCards = (id) => Array.prototype.slice.call(wrap.querySelectorAll('#qr-g-' + id + ' .qr-card'));
    const allRows = Array.prototype.slice.call(wrap.querySelectorAll('.qr-card tbody tr'));

    const syncToggles = () => {
      gtoggles.forEach(b => {
        const cs = groupCards(b.dataset.groupToggle);
        const allOpen = cs.length > 0 && cs.every(c => c.open);
        b.textContent = allOpen ? 'اقفل المجموعة' : 'افتح المجموعة';
      });
    };

    const filter = () => {
      const q = (inp.value || '').trim();
      xb.classList.toggle('on', !!q);
      /* تطبيع واحد لكل الموقع + احتياطي ق↔ك + رجوع للبحث بالحرف */
      const hitSet = q ? new Set(VHNorm.filter(allRows, q, (tr) => tr.dataset.q || '').items) : null;
      let shown = 0;
      cards.forEach(c => {
        let hits = 0;
        c.querySelectorAll('tbody tr').forEach(tr => {
          const hit = !q || hitSet.has(tr);
          tr.classList.toggle('hide', !hit);
          if (hit) hits += 1;
        });
        shown += hits;
        const em = c.querySelector('.qr-nores');
        if (em) em.hidden = hits !== 0;
        c.style.display = (q && hits === 0) ? 'none' : '';
        c.open = q ? hits > 0 : saved.get(c);
      });
      grps.forEach(g => {
        const visible = Array.prototype.slice.call(g.querySelectorAll('.qr-card')).some(c => c.style.display !== 'none');
        g.classList.toggle('grphide', !visible);
      });
      cnt.textContent = q ? (shown + ' نتيجة') : (total + ' صف');
      if (nores) {
        if (q && shown === 0) {
          nores.innerHTML = 'مفيش صف مطابق لـ «<b>' + esc(q) + '</b>». جرّب كلمة تانية زي Ctrl أو F12 أو Dell أو IMEI.';
          nores.hidden = false;
        } else {
          nores.hidden = true;
        }
      }
      syncToggles();
    };

    inp.addEventListener('input', filter);
    inp.addEventListener('keydown', (e) => { if (e.key === 'Escape') { inp.value = ''; filter(); } });
    xb.addEventListener('click', () => { inp.value = ''; filter(); inp.focus(); });

    gtoggles.forEach(b => {
      b.addEventListener('click', () => {
        const cs = groupCards(b.dataset.groupToggle);
        const allOpen = cs.length > 0 && cs.every(c => c.open);
        cs.forEach(c => setOpen(c, !allOpen));
        syncToggles();
      });
    });

    cards.forEach(c => {
      c.addEventListener('toggle', () => {
        const searching = inp.value && inp.value.trim();
        if (!searching) saved.set(c, c.open);
        syncToggles();
      });
    });

    wrap.addEventListener('click', (e) => {
      const all = e.target.closest('[data-all]');
      if (all) {
        const open = all.dataset.all === 'open';
        cards.forEach(c => setOpen(c, open));
        syncToggles();
        return;
      }
      const jump = e.target.closest('[data-jump]');
      if (jump) {
        const target = wrap.querySelector('#qr-g-' + jump.dataset.jump);
        if (target) {
          const off = (nav ? nav.offsetHeight : 0) + (wrap.querySelector('.qr-sticky') ? wrap.querySelector('.qr-sticky').offsetHeight : 0) + 16;
          window.scrollTo({ top: Math.max(0, target.getBoundingClientRect().top + window.pageYOffset - off), behavior: 'smooth' });
        }
        return;
      }
      const k = e.target.closest('.qr-k');
      if (!k) return;
      const txt = k.dataset.copy || k.textContent;
      const done = () => {
        k.classList.add('on');
        const t = k.textContent;
        k.textContent = 'تم النسخ';
        setTimeout(() => { k.classList.remove('on'); k.textContent = t; }, 900);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done).catch(done);
      else done();
    });

    wrap.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('qr-k')) {
        e.preventDefault();
        e.target.click();
      }
    });

    syncToggles();
  }

  /* ---------- ميمز المبرمجين ---------- */
  function ensureMemesCSS() {
    if (document.getElementById('memesCSS')) return;
    const st = document.createElement('style');
    st.id = 'memesCSS';
    st.textContent = [
      '.mm-wrap{padding-bottom:60px}',
      '.mm-hero{margin:18px 0 22px}',
      '.mm-title{font-size:1.9rem;font-weight:800;margin:6px 0 8px}',
      '.mm-lede{color:var(--muted);line-height:1.9;max-width:62ch}',
      '.mm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px}',
      '.mm-card{margin:0;border:1px solid var(--line);border-radius:18px;overflow:hidden;background:rgba(255,255,255,.03);display:flex;flex-direction:column;cursor:zoom-in;transition:transform .18s ease,box-shadow .18s ease}',
      '.mm-card:hover{transform:translateY(-3px);box-shadow:0 16px 38px rgba(0,0,0,.45)}',
      '.mm-shot{display:block;width:100%;height:320px;object-fit:cover;object-position:center top;background:#0b1220}',
      '.mm-body{padding:11px 13px 14px}',
      '.mm-tag{display:inline-block;font-size:.72rem;color:var(--muted);border:1px solid var(--line);border-radius:999px;padding:2px 8px;margin-bottom:7px;direction:ltr}',
      '.mm-cap{font-size:.9rem;line-height:1.8;margin:0}',
      '.mm-lb{position:fixed;inset:0;z-index:9999;background:rgba(4,8,16,.93);display:flex;align-items:center;justify-content:center;padding:18px;cursor:zoom-out}',
      '.mm-lb img{max-width:min(96vw,760px);max-height:88vh;width:auto;height:auto;border-radius:12px;box-shadow:0 24px 60px rgba(0,0,0,.6)}',
      '.mm-lb-cap{position:absolute;bottom:16px;left:50%;transform:translateX(-50%);max-width:min(92vw,720px);text-align:center;font-size:.86rem;line-height:1.7;color:#dbe6f5}',
      '.mm-lb-x{position:absolute;top:14px;left:16px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#fff;border-radius:999px;padding:6px 14px;font-size:.85rem;cursor:pointer}',
      '@media(max-width:640px){.mm-grid{grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:11px}.mm-shot{height:210px}.mm-title{font-size:1.5rem}}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function renderMemes() {
    ensureMemesCSS();
    const m = D.memes;
    if (!m) { app.innerHTML = '<div class="wrap"><div class="empty">القسم ده لسه مش موجود.</div></div>'; return; }
    const cards = m.items.map((it, i) => `
      <figure class="mm-card" data-mi="${i}" tabindex="0" role="button" aria-label="افتح الميم بحجمه الكامل">
        <img class="mm-shot" src="${esc(it.src)}" width="${it.w}" height="${it.h}" alt="${esc(it.title || '')}" loading="lazy" decoding="async">
        <figcaption class="mm-body">
          ${it.tag ? `<span class="mm-tag">${esc(it.tag)}</span>` : ''}
          <p class="mm-cap">${esc(it.caption)}</p>
        </figcaption>
      </figure>`).join('');
    app.innerHTML = `<div class="wrap mm-wrap">
      <a class="back" href="#/">→ الرئيسية</a>
      <section class="mm-hero">
        <p class="eyebrow">VoltHub · ${esc(m.section)}</p>
        <h1 class="mm-title">${esc(m.section)}</h1>
        <p class="mm-lede">${esc(m.intro)}</p>
      </section>
      <div class="mm-grid">${cards}</div>
    </div>`;
    const open = (i) => {
      const it = m.items[i]; if (!it) return;
      const lb = document.createElement('div');
      lb.className = 'mm-lb';
      lb.innerHTML = `<button class="mm-lb-x" type="button">إغلاق ✕</button>
        <img src="${esc(it.src)}" width="${it.w}" height="${it.h}" alt="${esc(it.title || '')}">
        ${it.caption ? `<div class="mm-lb-cap">${esc(it.caption)}</div>` : ''}`;
      const onKey = (e) => { if (e.key === 'Escape') close(); };
      const close = () => { lb.remove(); document.removeEventListener('keydown', onKey); };
      lb.addEventListener('click', close);
      document.addEventListener('keydown', onKey);
      document.body.appendChild(lb);
    };
    app.querySelectorAll('.mm-card').forEach(c => {
      c.addEventListener('click', () => open(Number(c.dataset.mi)));
      c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(Number(c.dataset.mi)); } });
    });
  }

  /* ============================================================
     دفعة ٢١ ديسمبر — المهمة اليومية · كبسولة الزمن · المقابلة الذكية
     ------------------------------------------------------------
     • المهمة اليومية: ٣ مهام صغيرة بتتصفّر مع نص الليل المحلي،
       ولما تخلص التلاتة بيفتح «صندوق» بياخد XP. الحالة في
       volthub.quest.v1 وXP في volthub.xp.v1 — الاتنين بيتزامنوا
       مع الحساب زي باقي المفاتيح.
     • كبسولة الزمن: رسالة من الزائر لنفسه، بتتقفل ٦ شهور وبتفتح
       بعدها بس، وبتوريه تاريخ الكتابة واللي زاده من ساعتها.
       محلية بس (volthub.capsule.v1) — مفيش سيرفر ومفيش مزامنة.
     • المقابلة الذكية: مقابلة تجريبية على مجال خلّصه، بمفتاح
       Gemini بتاع الزائر نفسه (نفس volthub.ai.settings.v1).
       من غير مفتاح مفيش أي طلب بيتبعت.
     ============================================================ */
  const K_QUEST = 'volthub.quest.v1';
  const K_XP = 'volthub.xp.v1';
  const K_CAPSULE = 'volthub.capsule.v1';
  const QUEST_XP = 50;
  const CAPSULE_DAYS = 183;   /* ٦ شهور تقريبًا */

  function dayKey(d) {
    const x = d || new Date();
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  }
  function msToMidnight() {
    const n = new Date();
    const t = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1, 0, 0, 0, 0);
    return t.getTime() - n.getTime();
  }
  function fmtLeft(ms) {
    const h = Math.floor(ms / 3600000);
    const m = Math.max(0, Math.round((ms % 3600000) / 60000));
    return h > 0 ? (arDigits(h) + ' ساعة و' + arDigits(m) + ' دقيقة') : (arDigits(m) + ' دقيقة');
  }

  /* ---------- XP ---------- */
  function xpState() {
    const x = load(K_XP, { total: 0, days: {} });
    const out = (x && typeof x === 'object') ? x : { total: 0, days: {} };
    out.total = Math.max(0, +out.total || 0);
    if (!out.days || typeof out.days !== 'object') out.days = {};
    return out;
  }
  function xpAdd(n, why) {
    const x = xpState();
    x.total += n;
    const d = dayKey();
    x.days[d] = Math.max(0, (+x.days[d] || 0) + n);
    const keys = Object.keys(x.days).sort();
    while (keys.length > 120) delete x.days[keys.shift()];
    save(K_XP, x);
    try { window.dispatchEvent(new CustomEvent('vh:xp')); } catch (e) {}
    return x;
  }

  /* ---------- حالة المهمة اليومية ---------- */
  let quest = load(K_QUEST, { day: '', quiz: 0, chest: '' });
  function questState() {
    if (!quest || typeof quest !== 'object') quest = { day: '', quiz: 0, chest: '' };
    const d = dayKey();
    if (quest.day !== d) {
      quest = { day: d, quiz: 0, chest: '' };
      save(K_QUEST, quest);
    }
    quest.quiz = Math.max(0, +quest.quiz || 0);
    quest.chest = typeof quest.chest === 'string' ? quest.chest : '';
    return quest;
  }
  /* الخطوات المكتملة النهارده بتتقرا من نفس عدّاد النشاط (volthub.activity.v1)
     اللي بيسجّل كل خطوة بتتعلم — مفيش عدّاد تاني بيتعمل. */
  function questStepsToday() {
    const t = ymd(new Date());
    return Math.max(0, +(activity && activity[t]) || 0);
  }
  function questTasks() {
    const q = questState();
    const steps = questStepsToday();
    let focus = 0;
    try { focus = (typeof VHPomo !== 'undefined' && VHPomo.state) ? (+VHPomo.state().sessions || 0) : 0; } catch (e) { focus = 0; }
    return [
      { id: 'steps', label: 'خلّص خطوتين في أي مسار', got: Math.min(steps, 2), need: 2 },
      { id: 'quiz', label: 'جاوب ٥ أسئلة في أي اختبار', got: Math.min(q.quiz, 5), need: 5 },
      { id: 'focus', label: 'جلسة تركيز ٢٥ دقيقة', got: Math.min(focus, 1), need: 1 }
    ];
  }
  function questDoneCount() {
    return questTasks().filter(function (t) { return t.got >= t.need; }).length;
  }
  function questClaim() {
    const q = questState();
    if (q.chest === q.day) { toast('صندوق النهارده اتفتح خلاص'); return; }
    if (questDoneCount() < 3) { toast('كمّل التلات مهام الأول'); return; }
    q.chest = q.day;
    save(K_QUEST, q);
    xpAdd(QUEST_XP, 'quest');
    toast('فتحت الصندوق: +' + arDigits(QUEST_XP) + ' XP ⚡');
    questRefresh();
  }
  /* كل إجابة في أي اختبار = ضغطة على زرار «التالي» (بيبقى مقفول
     لحد ما الزائر يختار إجابة)، فبنعدّها من هنا من غير ما نلمس exams.js */
  document.addEventListener('click', function (e) {
    const b = e.target && e.target.closest ? e.target.closest('[data-xh-next]') : null;
    if (!b || b.disabled) return;
    const q = questState();
    if (q.quiz >= 5) return;
    q.quiz += 1;
    save(K_QUEST, q);
    questRefresh();
  });

  function questCardHTML() {
    const tasks = questTasks();
    const done = tasks.filter(function (t) { return t.got >= t.need; }).length;
    const q = questState();
    const claimed = q.chest === q.day;
    const rows = tasks.map(function (t) {
      const ok = t.got >= t.need;
      return '<li class="dq-task' + (ok ? ' ok' : '') + '">' +
        '<span class="dq-tick" aria-hidden="true">' + (ok ? '✓' : '') + '</span>' +
        '<span class="dq-lbl">' + esc(t.label) + '</span>' +
        '<span class="dq-num" dir="ltr">' + arDigits(t.got) + '/' + arDigits(t.need) + '</span>' +
        '</li>';
    }).join('');
    const chest = claimed
      ? '<div class="dq-chest is-done"><b>صندوق النهارده اتفتح ✓</b><span>+' + arDigits(QUEST_XP) + ' XP — الصندوق الجديد بكرة</span></div>'
      : '<button class="dq-chest" type="button" data-quest-claim' + (done === 3 ? '' : ' disabled') + '>' +
        '<span class="dq-chest-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="9.5" width="17" height="11" rx="2"/><path d="M2.5 9.5h19M12 9.5v11"/><path d="M12 9.5C10.6 6.2 8.7 5.1 7.2 5.7 5.6 6.4 6.3 9.5 12 9.5zM12 9.5c1.4-3.3 3.3-4.4 4.8-3.8 1.6.7.9 3.8-4.8 3.8z"/></svg></span>' +
        '<span>' + (done === 3 ? 'افتح الصندوق (+' + arDigits(QUEST_XP) + ' XP)' : 'الصندوق مقفول — كمّل التلاتة') + '</span>' +
        '</button>';
    return '<section class="dq-card">' +
      '<div class="dq-head"><div><h2 class="dq-title">مهمة النهارده</h2>' +
      '<p class="dq-sub">' + arDigits(done) + ' من ٣ خلصوا · بتتصفّر فاضل ' + fmtLeft(msToMidnight()) + '</p></div>' +
      '<span class="dq-xp" dir="ltr">' + arDigits(xpState().total) + ' XP</span></div>' +
      '<ul class="dq-list">' + rows + '</ul>' + chest +
      '<div class="dq-links"><a href="#/quest">كل التفاصيل</a><a href="#/capsule">كبسولة الزمن</a><a href="#/interview">مقابلة تجريبية</a></div>' +
      '</section>';
  }
  function bindQuestCard(scope) {
    const root = scope || document;
    const btn = root.querySelector('[data-quest-claim]');
    if (btn) btn.addEventListener('click', questClaim);
  }
  function questRefresh() {
    const host = document.getElementById('questHome');
    if (host) { host.innerHTML = questCardHTML(); bindQuestCard(host); }
    if (document.getElementById('questPage')) renderQuest();
  }
  function questRefreshIfVisible() {
    try { questRefresh(); } catch (e) { /* مش مشكلة */ }
  }

  /* ---------- صفحة المهمة اليومية (#/quest) ---------- */
  function xpWeekHTML() {
    const x = xpState();
    const today = ymd(new Date());
    const days = [];
    for (let i = 6; i >= 0; i--) days.push(addDays(today, -i));
    const max = Math.max(1, Math.max.apply(null, days.map(function (d) { return +x.days[d] || 0; })));
    return '<div class="dq-chart" role="img" aria-label="XP آخر ٧ أيام">' + days.map(function (d) {
      const v = +x.days[d] || 0;
      return '<div class="dq-col"><span class="dq-val">' + (v ? arDigits(v) : '') + '</span>' +
        '<div class="dq-bar"><i style="height:' + Math.round(v / max * 100) + '%"></i></div>' +
        '<span class="dq-day">' + DAY_SHORT[parseYmd(d).getDay()] + '</span></div>';
    }).join('') + '</div>';
  }

  function renderQuest() {
    ensurePageCSS();
    ensureBatchCSS();
    const tasks = questTasks();
    const done = tasks.filter(function (t) { return t.got >= t.need; }).length;
    const q = questState();
    const claimed = q.chest === q.day;
    const x = xpState();
    const week = xpWeekHTML();
    const rows = tasks.map(function (t) {
      const ok = t.got >= t.need;
      const pct = Math.round(Math.min(1, t.got / t.need) * 100);
      return '<li class="dq-task dq-wide' + (ok ? ' ok' : '') + '">' +
        '<span class="dq-tick" aria-hidden="true">' + (ok ? '✓' : '') + '</span>' +
        '<span class="dq-lbl">' + esc(t.label) + '</span>' +
        '<span class="dq-num" dir="ltr">' + arDigits(t.got) + '/' + arDigits(t.need) + '</span>' +
        '<span class="dq-track"><i style="width:' + pct + '%"></i></span>' +
        '</li>';
    }).join('');

    app.innerHTML = '<div class="wrap" id="questPage">' +
      '<section class="field-head">' +
        '<a class="back" href="#/">→ الرئيسية</a>' +
        '<h1 class="fh-title">مهمة النهارده</h1>' +
        '<p class="fh-sub">تلات مهام صغيرة كل يوم: خطوتين، ٥ أسئلة في أي اختبار، وجلسة تركيز. خلّصهم التلاتة وافتح الصندوق.</p>' +
      '</section>' +
      '<section class="dq-card dq-wide">' +
        '<div class="dq-head"><div><h2 class="dq-title">' + arDigits(done) + ' من ٣ خلصوا</h2>' +
        '<p class="dq-sub">بتتصفّر مع نص الليل المحلي · فاضل ' + fmtLeft(msToMidnight()) + '</p></div>' +
        '<span class="dq-xp" dir="ltr">' + arDigits(x.total) + ' XP</span></div>' +
        '<ul class="dq-list">' + rows + '</ul>' +
        (claimed
          ? '<div class="dq-chest is-done"><b>صندوق النهارده اتفتح ✓</b><span>+' + arDigits(QUEST_XP) + ' XP — ارجع بكرة لصندوق جديد</span></div>'
          : '<button class="dq-chest" type="button" data-quest-claim' + (done === 3 ? '' : ' disabled') + '>' +
            '<span class="dq-chest-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="9.5" width="17" height="11" rx="2"/><path d="M2.5 9.5h19M12 9.5v11"/><path d="M12 9.5C10.6 6.2 8.7 5.1 7.2 5.7 5.6 6.4 6.3 9.5 12 9.5zM12 9.5c1.4-3.3 3.3-4.4 4.8-3.8 1.6.7.9 3.8-4.8 3.8z"/></svg></span>' +
            '<span>' + (done === 3 ? 'افتح الصندوق (+' + arDigits(QUEST_XP) + ' XP)' : 'الصندوق مقفول — كمّل التلاتة') + '</span>' +
            '</button>') +
      '</section>' +
      '<div class="sec-head"><h2>XP آخر ٧ أيام</h2><p>الخبرة بتتجمع من صناديق المهام. بتتحفظ على جهازك وبتتزامن مع حسابك لو سجّلت دخول.</p><div class="rule"></div></div>' +
      week +
      '<div class="sec-head"><h2>إزاي بتتحسب</h2><p>الخطوات من عدّاد نشاطك اليومي، الأسئلة من بوابة اختبار أي مرحلة، وجلسة التركيز من مؤقت بومودورو اللي في صفحة البحث.</p><div class="rule"></div></div>' +
      '<div class="dq-links dq-wide"><a href="#/capsule">كبسولة الزمن</a><a href="#/interview">مقابلة تجريبية</a><a href="#/">ارجع للمسارات</a></div>' +
      '</div>';

    const btn = app.querySelector('[data-quest-claim]');
    if (btn) btn.addEventListener('click', questClaim);
  }

  /* ============================================================
     كبسولة الزمن — محلية بالكامل
     ============================================================ */
  function capsuleList() {
    const a = load(K_CAPSULE, []);
    if (!Array.isArray(a)) return [];
    return a.filter(function (x) { return x && typeof x.text === 'string' && x.id; });
  }
  function capsuleSaveAll(a) { save(K_CAPSULE, a.slice(-12)); }
  function capsuleSnap() {
    let steps = 0, fields = 0;
    D.fields.forEach(function (f) {
      const p = progress[f.id] || {};
      const n = Object.keys(p).filter(function (k) { return p[k]; }).length;
      if (n) { fields += 1; steps += n; }
    });
    return { steps: steps, fields: fields, xp: xpState().total };
  }
  function capDate(ts) {
    const d = new Date(ts);
    return arDigits(d.getDate()) + '/' + arDigits(d.getMonth() + 1) + '/' + arDigits(d.getFullYear());
  }
  function capsuleWrite() {
    const ta = document.getElementById('capText');
    if (!ta) return;
    const text = String(ta.value || '').trim();
    if (text.length < 10) { toast('اكتب رسالة أطول شوية (١٠ حروف على الأقل)'); ta.focus(); return; }
    const now = Date.now();
    const a = capsuleList();
    a.push({
      id: 'c' + now,
      text: text.slice(0, 1200),
      writtenAt: now,
      openAt: now + CAPSULE_DAYS * 86400000,
      opened: false,
      snap: capsuleSnap()
    });
    capsuleSaveAll(a);
    toast('اتقفلت — هتفتح في ' + capDate(now + CAPSULE_DAYS * 86400000));
    renderCapsule();
  }
  function capsuleOpen(id) {
    const a = capsuleList();
    const it = a.filter(function (x) { return x.id === id; })[0];
    if (!it) return;
    if (Date.now() < it.openAt) { toast('لسه مقفولة — استنى معادها'); return; }
    it.opened = true;
    it.openedAt = Date.now();
    capsuleSaveAll(a);
    renderCapsule();
  }
  function capsuleDelete(id) {
    if (!confirm('تمسح الكبسولة دي نهائيًا؟ مفيش رجوع بعد المسح.')) return;
    capsuleSaveAll(capsuleList().filter(function (x) { return x.id !== id; }));
    toast('اتمسحت');
    renderCapsule();
  }

  function renderCapsule() {
    ensurePageCSS();
    ensureBatchCSS();
    const a = capsuleList().sort(function (p, q2) { return (q2.writtenAt || 0) - (p.writtenAt || 0); });
    const now = Date.now();
    const cards = a.map(function (it) {
      const left = Math.ceil((it.openAt - now) / 86400000);
      const canOpen = now >= it.openAt;
      const head = '<div class="cap-top"><span class="cap-pill">' + (it.opened ? 'مفتوحة' : (canOpen ? 'جاهزة تفتح' : 'مقفولة')) + '</span>' +
        '<span class="cap-when">كتبتها <span dir="ltr">' + capDate(it.writtenAt) + '</span></span></div>';
      if (!it.opened && !canOpen) {
        return '<article class="cap-card locked">' + head +
          '<p class="cap-lock"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true" style="vertical-align:-2px"><rect x="4.5" y="10.5" width="15" height="9.5" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg> بتتفتح في <span dir="ltr">' + capDate(it.openAt) + '</span> — فاضل ' + arDigits(left) + ' يوم</p>' +
          '<div class="cap-actions"><button class="btn ghost" type="button" data-cap-del="' + esc(it.id) + '">امسحها</button></div>' +
          '</article>';
      }
      if (!it.opened) {
        return '<article class="cap-card ready">' + head +
          '<p class="cap-lock">الوقت جه — الكبسولة بقت جاهزة.</p>' +
          '<div class="cap-actions"><button class="btn" type="button" data-cap-open="' + esc(it.id) + '">افتح الكبسولة</button>' +
          '<button class="btn ghost" type="button" data-cap-del="' + esc(it.id) + '">امسحها</button></div>' +
          '</article>';
      }
      const s = it.snap || { steps: 0, fields: 0, xp: 0 };
      const cur = capsuleSnap();
      const dSteps = Math.max(0, cur.steps - (+s.steps || 0));
      const dFields = Math.max(0, cur.fields - (+s.fields || 0));
      const dXp = Math.max(0, cur.xp - (+s.xp || 0));
      return '<article class="cap-card open">' + head +
        '<blockquote class="cap-msg">' + esc(it.text).replace(/\n/g, '<br>') + '</blockquote>' +
        '<div class="cap-gain"><span>من ساعتها</span>' +
          '<b dir="ltr">+' + arDigits(dSteps) + '</b><i>خطوة</i>' +
          '<b dir="ltr">+' + arDigits(dFields) + '</b><i>مجال</i>' +
          '<b dir="ltr">+' + arDigits(dXp) + '</b><i>XP</i></div>' +
        '<div class="cap-actions"><button class="btn ghost" type="button" data-cap-del="' + esc(it.id) + '">امسحها</button></div>' +
        '</article>';
    }).join('');

    app.innerHTML = '<div class="wrap" id="capsulePage">' +
      '<section class="field-head">' +
        '<a class="back" href="#/">→ الرئيسية</a>' +
        '<h1 class="fh-title">كبسولة الزمن</h1>' +
        '<p class="fh-sub">اكتب رسالة لنفسك دلوقتي. بتتقفل ٦ شهور ومش هتقدر تفتحها قبل كده — ولما تفتحها هتشوف تاريخ الكتابة وقد إيه كنت بتتقدم.</p>' +
      '</section>' +
      '<section class="cap-write">' +
        '<label class="cap-label" for="capText">رسالتك لنفسك بعد ٦ شهور</label>' +
        '<textarea id="capText" class="cap-ta" maxlength="1200" rows="5" placeholder="أنا دلوقتي… وهدفي إني بعد ٦ شهور أكون…"></textarea>' +
        '<div class="cap-row"><span class="cap-count" id="capCount">٠ / ١٢٠٠</span>' +
        '<button class="btn" type="button" id="capSave">اقفل الكبسولة</button></div>' +
        '<p class="cap-note">محلية على الجهاز ده بس: مفيش سيرفر ومفيش مزامنة، ولو مسحت بيانات المتصفح بتروح معاها.</p>' +
      '</section>' +
      '<div class="sec-head"><h2>' + (a.length ? arDigits(a.length) + ' كبسولة' : 'لسه مفيش كبسولات') + '</h2>' +
      '<p>' + (a.length ? 'الجاهزة بتفتح بزرار، والمقفولة بتفضل مقفولة لحد معادها.' : 'أول كبسولة بتكتبها هتظهر هنا.') + '</p><div class="rule"></div></div>' +
      (a.length ? cards : '<div class="empty">اكتب أول كبسولة فوق — ٦ شهور من دلوقتي هتبقى حاجة تستاهل تقراها.</div>') +
      '</div>';

    const ta = document.getElementById('capText');
    const cnt = document.getElementById('capCount');
    if (ta && cnt) {
      const sync = function () { cnt.textContent = arDigits(String(ta.value.length)) + ' / ١٢٠٠'; };
      ta.addEventListener('input', sync);
      sync();
    }
    const sv = document.getElementById('capSave');
    if (sv) sv.addEventListener('click', capsuleWrite);
    app.querySelectorAll('[data-cap-open]').forEach(function (b) {
      b.addEventListener('click', function () { capsuleOpen(b.getAttribute('data-cap-open')); });
    });
    app.querySelectorAll('[data-cap-del]').forEach(function (b) {
      b.addEventListener('click', function () { capsuleDelete(b.getAttribute('data-cap-del')); });
    });
  }

  /* ============================================================
     المقابلة الذكية — مقابلة تجريبية على مجال خلّصه الزائر
     كل الطلبات بمفتاح Gemini اللي الزائر حاطه بنفسه في ⚙.
     من غير مفتاح: مفيش أي طلب بيتبعت، وبنعرض رسالة + لينك للإعدادات.
     ============================================================ */
  let iv = null;

  function ivPickFields() {
    const out = [];
    D.fields.forEach(function (f) {
      const p = fieldProgress(f);
      if (!p.total || !p.done) return;
      out.push({ f: f, p: p });
    });
    out.sort(function (a, b) { return (b.p.pct - a.p.pct) || (b.p.done - a.p.done); });
    return out;
  }
  function ivErr(e) {
    if (e && e.vhUser) return e.message;
    try { console.warn('[VoltHub interview]', e); } catch (x) {}
    if (e && e.name === 'TypeError') return 'مفيش اتصال بالإنترنت، أو المتصفح منع الطلب.';
    return 'حصلت مشكلة في الاتصال، جرّب تاني.';
  }
  function jsonLoose(txt) {
    let s = String(txt == null ? '' : txt).trim();
    s = s.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
    const a = s.indexOf('{'), b = s.lastIndexOf('}');
    if (a >= 0 && b > a) s = s.slice(a, b + 1);
    try { return JSON.parse(s); } catch (e) { return null; }
  }
  async function ivCall(prompt, maxTokens) {
    const model = (aiCfg.model || AI_MODEL_DEFAULT).trim();
    const url = 'https://generativelanguage.googleapis.com/v1beta/models/'
      + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(aiCfg.key);
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: 'أنت مُحاور توظيف عربي محترف. بتردّ بصيغة JSON بس، من غير أي كلام براه.' }] },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.6, maxOutputTokens: maxTokens || 900, responseMimeType: 'application/json' }
      })
    });
    const data = await res.json().catch(function () { return null; });
    if (!res.ok) throw aiUserError(aiErrMsg(res.status, data));
    const cand = data && data.candidates && data.candidates[0];
    const out = cand && cand.content && cand.content.parts
      ? cand.content.parts.map(function (p) { return p.text || ''; }).join('').trim() : '';
    if (!out) throw aiUserError('الرد جه فاضي، جرّب تاني.');
    return out;
  }
  function ivQPrompt(f) {
    const stages = (f.phases || []).map(function (p) { return p.title; }).slice(0, 8).join(' · ');
    return 'المجال: «' + f.name + '»' + (f.en ? ' (' + f.en + ')' : '') + '.\n'
      + 'مراحل المسار: ' + (stages || 'عام') + '.\n'
      + 'اكتب ٥ أسئلة مقابلة عمل حقيقية للمجال ده، متدرجة من الأسهل للمتقدم، كل سؤال بيقيس مهارة عملية أو فهم مش حفظ.\n'
      + 'الأسئلة بالعربي، وكل سؤال جملة واحدة واضحة.\n'
      + 'رجّع JSON بالشكل ده بالظبط: {"questions":["سؤال ١","سؤال ٢","سؤال ٣","سؤال ٤","سؤال ٥"]}';
  }
  function ivScorePrompt() {
    const q = iv.questions[iv.idx] || '';
    const a = iv.answers[iv.answers.length - 1] || '';
    return 'المجال: «' + iv.name + '».\nالسؤال: ' + q + '\nإجابة المتقدم: ' + a + '\n'
      + 'قيّم الإجابة من ٠ لـ ١٠ (الدقة + العمق + الوضوح)، واكتب ملاحظة قصيرة (سطرين بالكتير) بتقول إيه الناقص وإزاي يحسنها.\n'
      + 'رجّع JSON بالشكل ده بالظبط: {"score":7,"feedback":"ملاحظة قصيرة"}';
  }
  function ivResult() {
    const n = iv.scores.length || 1;
    const sum = iv.scores.reduce(function (a, b) { return a + b; }, 0);
    return Math.round(sum / (n * 10) * 100);
  }
  function ivVerdict(pct) {
    if (pct >= 85) return { t: 'جاهز للمقابلة', d: 'إجاباتك قوية ومترابطة. راجع الأسئلة اللي خدت فيها أقل درجة وحضّر مثال عملي لكل واحدة.' };
    if (pct >= 70) return { t: 'قريب جدًا', d: 'الأساس موجود. اللي ناقص غالبًا أمثلة واقعية وتفاصيل رقمية في الإجابة.' };
    if (pct >= 50) return { t: 'محتاج مراجعة', d: 'فاهم الأساسيات بس الإجابات سطحية. ارجع للمراحل العملية في المسار وجرّب تاني.' };
    return { t: 'لسه بدري', d: 'الإجابات مختصرة أو مش على السؤال. كمّل خطوات المجال الأول وبعدين ارجع للمقابلة.' };
  }

  function ivQuestionHTML() {
    const q = iv.questions[iv.idx];
    const n = iv.questions.length;
    return '<section class="iv-card">' +
      '<div class="iv-top"><span class="iv-pill">سؤال ' + arDigits(iv.idx + 1) + ' من ' + arDigits(n) + '</span>' +
      '<span class="iv-pill ghost">' + esc(iv.name) + '</span></div>' +
      '<div class="iv-bar"><i style="width:' + Math.round(iv.idx / n * 100) + '%"></i></div>' +
      '<p class="iv-q">' + esc(q) + '</p>' +
      '<label class="iv-label" for="ivAns">إجابتك — اكتب زي ما هتتكلم في مقابلة حقيقية</label>' +
      '<textarea id="ivAns" class="iv-ta" rows="6" placeholder="ابدأ بالتعريف بالمشكلة، بعدين اللي عملته، وبعدين النتيجة…"></textarea>' +
      '<div class="iv-row"><span class="iv-hint">الإجابة بتتبعت لمفتاحك بس، ومفيش حاجة بتتحفظ على سيرفر VoltHub.</span>' +
      '<button class="btn" type="button" id="ivSend"' + (iv.busy ? ' disabled' : '') + '>' + (iv.busy ? 'بيقيّم…' : 'ابعت الإجابة') + '</button></div>' +
      '</section>';
  }
  function ivResultHTML() {
    const pct = ivResult();
    const v = ivVerdict(pct);
    const rows = iv.questions.map(function (q, i) {
      const sc = iv.scores[i];
      const fb = iv.feedbacks[i] || '';
      return '<li class="iv-res"><div class="iv-res-top"><b>سؤال ' + arDigits(i + 1) + '</b>' +
        '<span class="iv-score" dir="ltr">' + arDigits(sc == null ? '—' : sc) + '/١٠</span></div>' +
        '<p class="iv-res-q">' + esc(q) + '</p>' +
        (fb ? '<p class="iv-res-fb">' + esc(fb) + '</p>' : '') +
        '</li>';
    }).join('');
    return '<section class="iv-card">' +
      '<div class="iv-top"><span class="iv-pill">النتيجة</span><span class="iv-pill ghost">' + esc(iv.name) + '</span></div>' +
      '<div class="iv-ready"><b dir="ltr">' + arDigits(pct) + '%</b><span>جاهزية للمقابلة</span></div>' +
      '<p class="iv-verdict"><b>' + esc(v.t) + '</b> — ' + esc(v.d) + '</p>' +
      '<ul class="iv-reslist">' + rows + '</ul>' +
      '<div class="iv-row"><button class="btn ghost" type="button" id="ivAgain">مقابلة تانية</button>' +
      '<a class="btn" href="#/">ارجع للمسارات</a></div>' +
      '</section>';
  }
  function ivPickerHTML() {
    const list = ivPickFields();
    const done = list.filter(function (x) { return x.p.pct === 100; });
    const near = list.filter(function (x) { return x.p.pct < 100 && x.p.pct >= 40; });
    const card = function (x) {
      const f = x.f;
      return '<button class="iv-field" type="button" data-iv-start="' + esc(f.id) + '" style="' + fieldVars(f) + '">' +
        '<span class="iv-fi">' + fieldIcon(f) + '</span>' +
        '<span class="iv-fn">' + esc(f.name) + '</span>' +
        '<span class="iv-fp" dir="ltr">' + arDigits(x.p.done) + '/' + arDigits(x.p.total) + ' · ' + arDigits(x.p.pct) + '%</span>' +
        '</button>';
    };
    let body = '';
    if (done.length) body += '<div class="sec-head"><h2>مجالات خلّصتها</h2><p>المقابلة على مجال كامل بتقيس اللي اتعلمته فعلًا.</p><div class="rule"></div></div><div class="iv-grid">' + done.map(card).join('') + '</div>';
    if (near.length) body += '<div class="sec-head"><h2>' + (done.length ? 'قربت تخلص' : 'الأقرب للتخلص') + '</h2><p>تقدر تجرب مقابلة عليها برضه — النتيجة هتكون أصدق لو خلصت المسار.</p><div class="rule"></div></div><div class="iv-grid">' + near.map(card).join('') + '</div>';
    if (!done.length && !near.length) body = '<div class="empty">لسه مفيش مجال فيه تقدم كفاية. ابدأ أي مسار، وخلّص شوية خطوات، وبعدين ارجع هنا.</div>';
    return body;
  }
  function renderInterview() {
    ensurePageCSS();
    ensureBatchCSS();
    const noKey = !aiCfg.key;
    let body = '';
    if (noKey) {
      body = '<section class="iv-note">' +
        '<b>محتاج مفتاح Gemini الأول</b>' +
        '<p>المقابلة بتشتغل بمفتاحك انت (نفس مفتاح المساعد في ⚙) — المفتاح بيتحفظ في المتصفح بس، ومفيش أي طلب بيتبعت قبل ما تحطه.</p>' +
        '<button class="btn" type="button" id="ivSettings">افتح إعدادات المساعد</button>' +
        '</section>';
    } else if (!iv) {
      body = ivPickerHTML();
    } else if (iv.busy) {
      body = '<section class="iv-card"><div class="iv-loading">' + (iv.phase === 'score' ? 'بيقيّم إجابتك…' : 'بيجهّز أسئلة المقابلة…') + '</div></section>';
    } else if (iv.err) {
      body = '<section class="iv-note bad"><b>مش عارف أكمل</b><p>' + esc(iv.err) + '</p>' +
        '<div class="iv-row"><button class="btn" type="button" id="ivRetry">جرّب تاني</button>' +
        '<button class="btn ghost" type="button" id="ivBack">اختار مجال تاني</button></div></section>';
    } else if (iv.done) {
      body = ivResultHTML();
    } else if (iv.questions.length) {
      body = ivQuestionHTML();
    } else {
      body = ivPickerHTML();
    }
    app.innerHTML = '<div class="wrap" id="ivPage">' +
      '<section class="field-head">' +
        '<a class="back" href="#/">→ الرئيسية</a>' +
        '<h1 class="fh-title">مقابلة تجريبية</h1>' +
        '<p class="fh-sub">اختار مجال، والمساعد بيسألك ٥ أسئلة مقابلة حقيقية، بيقيّم كل إجابة، وفي الآخر بيقولك نسبة جاهزيتك.</p>' +
      '</section>' + body + '</div>';

    const s = document.getElementById('ivSettings');
    if (s) s.addEventListener('click', openAISettings);
    const send = document.getElementById('ivSend');
    if (send) send.addEventListener('click', ivSubmit);
    const again = document.getElementById('ivAgain');
    if (again) again.addEventListener('click', function () { iv = null; renderInterview(); });
    const back = document.getElementById('ivBack');
    if (back) back.addEventListener('click', function () { iv = null; renderInterview(); });
    const retry = document.getElementById('ivRetry');
    if (retry) retry.addEventListener('click', function () {
      const f = fieldById(iv.fieldId);
      iv = null;
      if (f) ivStart(f); else renderInterview();
    });
    app.querySelectorAll('[data-iv-start]').forEach(function (b) {
      b.addEventListener('click', function () {
        const f = fieldById(b.getAttribute('data-iv-start'));
        if (f) ivStart(f);
      });
    });
  }

  async function ivStart(f) {
    iv = { fieldId: f.id, name: f.name, questions: [], idx: 0, answers: [], scores: [], feedbacks: [], busy: true, err: '', done: false, phase: 'questions' };
    renderInterview();
    try {
      const out = await ivCall(ivQPrompt(f), 900);
      const j = jsonLoose(out);
      const raw = (j && Array.isArray(j.questions)) ? j.questions : (Array.isArray(j) ? j : []);
      const qs = raw.map(function (x) { return typeof x === 'string' ? x : (x && (x.q || x.question)) || ''; })
        .map(function (x) { return String(x).trim(); })
        .filter(Boolean).slice(0, 5);
      if (!qs.length) throw aiUserError('مقدرتش أطلع أسئلة للمجال ده، جرّب تاني.');
      iv.questions = qs;
      iv.busy = false;
    } catch (e) {
      iv.busy = false;
      iv.err = ivErr(e);
    }
    if (document.getElementById('ivPage')) renderInterview();
  }

  async function ivSubmit() {
    if (!iv || iv.busy || !iv.questions.length) return;
    const ta = document.getElementById('ivAns');
    const ans = String((ta && ta.value) || '').trim();
    if (ans.length < 15) { toast('اكتب إجابة أطول شوية'); if (ta) ta.focus(); return; }
    iv.answers.push(ans.slice(0, 3000));
    iv.busy = true;
    iv.err = '';
    iv.phase = 'score';
    renderInterview();
    try {
      const out = await ivCall(ivScorePrompt(), 500);
      const j = jsonLoose(out) || {};
      let sc = Number(j.score);
      if (!isFinite(sc)) sc = 5;
      sc = Math.max(0, Math.min(10, Math.round(sc)));
      iv.scores.push(sc);
      iv.feedbacks.push(String(j.feedback || '').slice(0, 400));
      iv.idx += 1;
      iv.busy = false;
      iv.phase = 'questions';
      if (iv.idx >= iv.questions.length) iv.done = true;
    } catch (e) {
      iv.busy = false;
      iv.phase = 'questions';
      iv.err = ivErr(e);
    }
    if (document.getElementById('ivPage')) renderInterview();
  }

  /* ---------- ستايل الدفعة (بيتحقن مرة واحدة) ---------- */
  function ensureBatchCSS() {
    if (document.getElementById('vhBatchCSS')) return;
    const st = document.createElement('style');
    st.id = 'vhBatchCSS';
    st.textContent = [
      /* المهمة اليومية */
      '.dq-card{margin:16px 0 4px;padding:16px 16px 14px;border-radius:20px;border:1px solid var(--line);background:linear-gradient(180deg,rgba(124,92,255,.10),rgba(255,255,255,.02));box-shadow:var(--shadow)}',
      '.dq-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:10px}',
      '.dq-title{margin:0;font-size:1.12rem;color:var(--text)}',
      '.dq-sub{margin:4px 0 0;font-size:.8rem;color:var(--muted);line-height:1.6}',
      '.dq-xp{flex:none;font-weight:800;font-size:.85rem;padding:6px 12px;border-radius:999px;color:#0b0e18;background:linear-gradient(180deg,#fff,#c9d4e6)}',
      '.dq-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}',
      '.dq-task{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;border:1px solid var(--line);background:rgba(255,255,255,.03);flex-wrap:wrap}',
      '.dq-task.ok{border-color:rgba(57,229,140,.45);background:rgba(57,229,140,.08)}',
      '.dq-tick{width:22px;height:22px;flex:none;border-radius:50%;display:grid;place-items:center;font-size:.78rem;font-weight:800;border:1px solid var(--line);color:#0b0e18}',
      '.dq-task.ok .dq-tick{background:var(--ok);border-color:var(--ok)}',
      '.dq-lbl{flex:1;min-width:140px;font-size:.88rem;color:var(--text);line-height:1.5}',
      '.dq-num{font-size:.8rem;color:var(--muted);font-weight:700}',
      '.dq-track{flex-basis:100%;height:5px;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden}',
      '.dq-track i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,var(--accent),#39e58c)}',
      '.dq-chest{margin-top:12px;width:100%;display:flex;align-items:center;justify-content:center;gap:10px;padding:14px 16px;border-radius:16px;border:0;font:inherit;font-weight:800;font-size:.95rem;color:#0b0e18;background:linear-gradient(180deg,#ffe9a8,#f5c34a);box-shadow:0 8px 0 #b8862a,0 16px 30px rgba(0,0,0,.35);cursor:pointer;transition:transform .06s ease,box-shadow .06s ease}',
      '.dq-chest:active{transform:translateY(4px);box-shadow:0 4px 0 #b8862a}',
      '.dq-chest:disabled{background:rgba(255,255,255,.06);color:var(--muted);box-shadow:none;cursor:default}',
      '.dq-chest.is-done{margin-top:12px;padding:14px 16px;border-radius:16px;border:1px dashed rgba(57,229,140,.5);background:rgba(57,229,140,.08);display:flex;flex-direction:column;gap:2px;align-items:center;text-align:center}',
      '.dq-chest.is-done b{font-size:.92rem;color:var(--ok)}',
      '.dq-chest.is-done span{font-size:.78rem;color:var(--muted)}',
      '.dq-chest-ic{display:inline-flex;align-items:center}',
      '.dq-links{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}',
      '.dq-links a{font-size:.78rem;font-weight:700;color:var(--muted);text-decoration:none;padding:6px 11px;border-radius:999px;border:1px solid var(--line)}',
      '.dq-links a:hover{color:var(--text);border-color:var(--line-strong)}',
      '.dq-card.dq-wide{padding:20px}',
      '.dq-chart{display:flex;gap:10px;align-items:flex-end;justify-content:space-between;padding:14px 8px;border-radius:18px;border:1px solid var(--line);background:rgba(255,255,255,.02)}',
      '.dq-col{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0}',
      '.dq-bar{width:100%;height:86px;display:flex;align-items:flex-end;border-radius:8px;background:rgba(255,255,255,.03);overflow:hidden;box-shadow:inset 0 1px 0 rgba(255,255,255,.04)}',
      '.dq-bar i{display:block;width:100%;border-radius:8px;background:linear-gradient(180deg,#a78bfa,#6d4bff)}',
      '.dq-val{font-size:.72rem;color:var(--muted);min-height:1em}',
      '.dq-day{font-size:.72rem;color:var(--muted)}',
      /* كبسولة الزمن */
      '.cap-write{padding:18px;border-radius:20px;border:1px solid var(--line);background:linear-gradient(180deg,rgba(0,212,232,.08),rgba(255,255,255,.02));margin-top:6px}',
      '.cap-label{display:block;font-size:.85rem;font-weight:700;color:var(--text);margin-bottom:8px}',
      '.cap-ta{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:14px;border:1px solid var(--line);background:rgba(0,0,0,.25);color:var(--text);font:inherit;font-size:.92rem;line-height:1.8;resize:vertical;min-height:120px}',
      '.cap-ta:focus{outline:none;border-color:var(--accent)}',
      '.cap-row{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:10px;flex-wrap:wrap}',
      '.cap-count{font-size:.78rem;color:var(--muted)}',
      '.cap-note{margin:10px 0 0;font-size:.76rem;color:var(--muted);line-height:1.7}',
      '.cap-card{margin:12px 0;padding:16px;border-radius:18px;border:1px solid var(--line);background:rgba(255,255,255,.03)}',
      '.cap-card.locked{opacity:.92}',
      '.cap-card.ready{border-color:rgba(0,212,232,.45);background:rgba(0,212,232,.07)}',
      '.cap-card.open{border-color:rgba(124,92,255,.4)}',
      '.cap-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px}',
      '.cap-pill{font-size:.72rem;font-weight:800;padding:4px 10px;border-radius:999px;border:1px solid var(--line);color:var(--text);background:rgba(255,255,255,.05)}',
      '.cap-when{font-size:.76rem;color:var(--muted)}',
      '.cap-lock{margin:6px 0 10px;font-size:.86rem;color:var(--muted)}',
      '.cap-msg{margin:10px 0 12px;padding:12px 14px;border-right:3px solid var(--accent);background:rgba(0,0,0,.22);border-radius:12px;font-size:.92rem;line-height:1.9;color:var(--text);white-space:normal}',
      '.cap-gain{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:.82rem;color:var(--muted);padding:10px 12px;border-radius:12px;background:rgba(57,229,140,.08);border:1px solid rgba(57,229,140,.25)}',
      '.cap-gain b{color:var(--ok);font-size:.95rem}',
      '.cap-gain i{font-style:normal;font-size:.76rem;margin-left:2px;margin-right:6px}',
      '.cap-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}',
      /* المقابلة */
      '.iv-note{padding:18px;border-radius:20px;border:1px solid var(--line);background:rgba(255,255,255,.03);margin-top:8px}',
      '.iv-note.bad{border-color:rgba(239,71,111,.45);background:rgba(239,71,111,.08)}',
      '.iv-note b{display:block;font-size:1rem;color:var(--text);margin-bottom:6px}',
      '.iv-note p{margin:0 0 12px;font-size:.86rem;color:var(--muted);line-height:1.8}',
      '.iv-card{padding:18px;border-radius:20px;border:1px solid var(--line);background:linear-gradient(180deg,rgba(124,92,255,.10),rgba(255,255,255,.02));margin-top:8px}',
      '.iv-top{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}',
      '.iv-pill{font-size:.72rem;font-weight:800;padding:4px 10px;border-radius:999px;color:#0b0e18;background:linear-gradient(180deg,#fff,#c9d4e6)}',
      '.iv-pill.ghost{color:var(--muted);background:rgba(255,255,255,.05);border:1px solid var(--line)}',
      '.iv-bar{height:6px;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden;margin-bottom:12px}',
      '.iv-bar i{display:block;height:100%;background:linear-gradient(90deg,#7c5cff,#22d3ee);border-radius:999px}',
      '.iv-q{font-size:1.02rem;line-height:1.9;color:var(--text);margin:0 0 14px;font-weight:700}',
      '.iv-label{display:block;font-size:.8rem;color:var(--muted);margin-bottom:6px}',
      '.iv-ta{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:14px;border:1px solid var(--line);background:rgba(0,0,0,.25);color:var(--text);font:inherit;font-size:.92rem;line-height:1.8;resize:vertical;min-height:130px}',
      '.iv-ta:focus{outline:none;border-color:var(--accent)}',
      '.iv-row{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:12px;flex-wrap:wrap}',
      '.iv-hint{font-size:.74rem;color:var(--muted);line-height:1.6;max-width:52ch}',
      '.iv-loading{padding:26px 10px;text-align:center;font-size:.9rem;color:var(--muted)}',
      '.iv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}',
      '.iv-field{display:flex;align-items:center;gap:10px;padding:12px;border-radius:14px;border:1px solid var(--line);background:rgba(255,255,255,.03);color:var(--text);font:inherit;text-align:right;cursor:pointer}',
      '.iv-field:hover{border-color:var(--line-strong);background:rgba(255,255,255,.06)}',
      '.iv-fi{width:30px;height:30px;flex:none;display:grid;place-items:center;border-radius:9px;background:linear-gradient(158deg,var(--fc28,rgba(124,92,255,.18)),var(--fc10,rgba(124,92,255,.06)) 48%,rgba(10,7,24,.5));border:1px solid var(--fc32,rgba(124,92,255,.3))}',
      '.iv-fi svg{width:19px;height:19px}',
      '.iv-fn{flex:1;font-size:.85rem;font-weight:700;line-height:1.4}',
      '.iv-fp{font-size:.72rem;color:var(--muted);font-weight:700}',
      '.iv-ready{display:flex;align-items:baseline;gap:10px;margin:6px 0 10px}',
      '.iv-ready b{font-size:2.2rem;font-weight:900;background:linear-gradient(180deg,#fff,#c9bfff);-webkit-background-clip:text;background-clip:text;color:transparent}',
      '.iv-ready span{font-size:.82rem;color:var(--muted)}',
      '.iv-verdict{margin:0 0 12px;font-size:.88rem;line-height:1.8;color:var(--muted)}',
      '.iv-verdict b{color:var(--text)}',
      '.iv-reslist{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}',
      '.iv-res{padding:12px 14px;border-radius:14px;border:1px solid var(--line);background:rgba(0,0,0,.18)}',
      '.iv-res-top{display:flex;align-items:center;justify-content:space-between;gap:10px}',
      '.iv-res-top b{font-size:.8rem;color:var(--text)}',
      '.iv-score{font-size:.82rem;font-weight:800;color:var(--ok)}',
      '.iv-res-q{margin:6px 0 4px;font-size:.84rem;line-height:1.7;color:var(--text)}',
      '.iv-res-fb{margin:0;font-size:.8rem;line-height:1.7;color:var(--muted)}',
      '@media(max-width:640px){.dq-card{padding:14px 13px 12px}.iv-card,.cap-write{padding:14px}.dq-bar{height:64px}}'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* كارت المهمة اليومية على الرئيسية — بيتملي بعد الرسم */
  function renderQuestHome() {
    const host = document.getElementById('questHome');
    if (!host) return;
    ensureBatchCSS();
    host.innerHTML = questCardHTML();
    bindQuestCard(host);
  }

  function route() {
    /* السكربتات المؤجلة (امتحانات/ألعاب/برومبتات/مراجع/أدوات…) لسه بتحمّل
       والمسار الحالي محتاجها؟ نستناها بدل ما نرسم صفحة ناقصة. */
    if (window.VHDeferred && !window.VHDeferred.isReady() && window.VHDeferred.routeNeeds(location.hash)) {
      window.VHDeferred.whenReady(function () { route(); });
      return;
    }
    ensurePageCSS();
    ensureFollowCSS();
    const rawAll = location.hash.replace(/^#\/?/, '');
    const _qi = rawAll.indexOf('?');
    const raw = _qi === -1 ? rawAll : rawAll.slice(0, _qi);
    const hashQuery = _qi === -1 ? '' : rawAll.slice(_qi + 1);
    const parts = raw.split('/').filter(Boolean);
    /* صفحة الحساب بتسجّل مستمع على تغيير حالة الدخول (accOff) وبتعيد رسم نفسها
       من جواه. أول ما نسيب مسار #/account لازم المستمع يتشال، وإلا أي تغيير
       حالة في الخلفية (تجديد توكن، مزامنة، رجوع الشبكة) هيرسم صفحة الحساب
       فوق الصفحة اللي المستخدم واقف عليها. */
    if (parts[0] !== 'account' && accOff) { try { accOff(); } catch (e) {} accOff = null; }
    if (parts[0] === 'f' && parts[1]) {
      const _gf = D.fields.find(function (x) { return x.id === parts[1]; });
      if (_gf && _gf.go) { location.hash = _gf.go; return; }
      /* #/f/<id>/stage-N (لينك قديم/قصير) = نفس #/f/<id>/roadmap/stage-N */
      const _shortStage = /^stage-\d+$/.test(parts[2] || '');
      renderField(parts[1], _shortStage ? 'roadmap' : parts[2], _shortStage ? parts[2] : (parts[3] ? decodeURIComponent(parts[3]) : null));
    } else if (parts[0] === 'skill') {
      /* #/skill/<id>?from=<field> — صفحة المهارة «كوكبة» */
      const _mFrom = /(?:^|&)from=([^&]+)/.exec(hashQuery);
      renderSkill(parts[1] ? decodeURIComponent(parts[1]) : '', _mFrom ? decodeURIComponent(_mFrom[1]) : '');
    } else if (parts[0] === 'ref' && window.VOLTHUB_REF) {
      window.VOLTHUB_REF.render(app, parts.slice(1));
    } else if (parts[0] === 'c' && parts[1]) {
      renderCategory(parts[1]);
    } else if (parts[0] === 'prompts') {
      location.replace('#/f/prompt/gen'); return;
    } else if (parts[0] === 'dl' && window.VHL_DL) {
      window.VHL_DL.render(app);
    } else if (parts[0] === 'games' && window.VHL_GAMES) {
      window.VHL_GAMES.render(app);
    } else if (parts[0] === 'anatomy') {
      /* #/anatomy = صفحة التشريح التفاعلي المستقلة (pages/anatomy) */
      location.replace('/pages/anatomy'); return;
    } else if (parts[0] === 'phonics') {
      /* #/phonics = صفحة الفونكس المستقلة (pages/phonics) */
      location.replace('/pages/phonics'); return;
    } else if (parts[0] === 'scales') {
      /* #/scales = صفحة سلالم الكلمات (pages/word-scales) */
      location.replace('/pages/word-scales'); return;
    } else if (parts[0] === 'groups') {
      /* #/groups = صفحة مجموعات كلمات (pages/word-groups) */
      location.replace('/pages/word-groups'); return;
    } else if (parts[0] === 'idioms') {
      /* #/idioms = صفحة تعبيرات الإنجليزي (pages/idioms) */
      location.replace('/pages/idioms'); return;
    } else if (parts[0] === 'professional-emails') {
      /* #/professional-emails = صفحة إيميلات مهنية (pages/professional-emails) */
      location.replace('/pages/professional-emails'); return;
    } else if (parts[0] === 'dialects') {
      /* #/dialects = خريطة اللهجات والمحوّل (pages/dialects) */
      location.replace('/pages/dialects'); return;
    } else if (parts[0] === 'glossary') {
      /* #/glossary = نفس صفحة المسرد المستقلة (pages/glossary) */
      location.replace('/pages/glossary'); return;
    } else if (parts[0] === 'about') {
      renderAbout();
    } else if (parts[0] === 'stats') {
      renderStats();
    } else if (parts[0] === 'suggest' && window.VHL_SUGGEST) {
      window.VHL_SUGGEST.render(app);
    } else if (parts[0] === 'egypt' && window.VHL_EGYPT) {
      /* #/egypt = قسم «استكشف مصر»، و #/egypt/<id> = صفحة أثر */
      window.VHL_EGYPT.render(app, parts);
    } else if (parts[0] === 'plan' && parts[1] === 'p' && parts[2]) {
      /* لينك خطة مشترك: #/plan/p/<field>/<hours>/<date> — معاينة بس */
      renderPlanShare(parts[2], parts[3], parts[4]);
    } else if (parts[0] === 'plan') {
      renderPlan();
    } else if (parts[0] === 'archive') {
      renderArchive();
    } else if (parts[0] === 'quest') {
      renderQuest();
    } else if (parts[0] === 'capsule') {
      renderCapsule();
    } else if (parts[0] === 'interview') {
      renderInterview();
    } else if (parts[0] === 'card' && window.VHIdentity) {
      window.VHIdentity.renderPage(app);
    } else if (parts[0] === 'account') {
      renderAccount();
    } else if (parts[0] === 'favorites') {
      renderFavorites();
    } else if (parts[0] === 'challenges') {
      renderChallenges();
    } else if (parts[0] === 'playbook') {
      renderPlaybook();
    } else if (parts[0] === 'memes') {
      renderMemes();
    } else if (parts[0] === 'quickrefs') {
      renderQuickRefs();
    } else {
      renderHome();
      mountWheelTile();
    }
    applyMetaFor(parts);
    window.scrollTo({ top: 0, behavior: 'auto' });
    /* الماسكوت (voltguide) بيشتغل على خطوات المجال بعد رسمها. لو الصفحة
       اتأخرت في الرسم (سكربتات مؤجلة)، الـpolling بتاعه بيستسلم — فبننده
       عليه هنا بعد كل رسم، وبنمنع التكرار لو الأزرار موجودة أصلاً. */
    if (window.VHVoltGuide && document.querySelectorAll('.step').length && !document.querySelector('.vg-askbtn')) {
      try { window.VHVoltGuide.mount(); } catch (e) {}
    }
  }

  /* نسخ أجزاء الكود/البرومبت بضغطة (زرار «نسخ» جوه كل جزء) */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('.s-part-copy') : null;
    if (!b) return;
    var part = b.closest('.s-part, .pb');
    var pre = part ? part.querySelector('pre') : null;
    var txt = pre ? pre.textContent : '';
    var done = function () {
      b.textContent = 'اتنسخ ✓';
      b.style.color = 'var(--ok)';
      b.style.borderColor = 'rgba(57,229,140,.5)';
      setTimeout(function () { b.textContent = 'نسخ'; b.style.color = ''; b.style.borderColor = ''; }, 1500);
    };
    var fb = function () {
      var ta = document.createElement('textarea');
      ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (err) { toast('مش قادر أنسخ'); }
      document.body.removeChild(ta);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done).catch(fb);
    else fb();
  });


  /* ===================== عجلة الحظ: «تذاكر إيه النهارده؟» =====================
     عجلة SVG/Canvas بتلف فعلًا (تسارع ثم تباطؤ) وتقف على قطاع، وبعدها كارت نتيجة
     فيه اسم المجال + أول مرحلة مش مكتملة + زرار «ابدأ». النتيجة بتتسجل في
     localStorage بتاريخ اليوم عشان تخدم «سلسلة الأيام» بعدين. */
  const K_WHEEL = 'volthub.wheel.history.v1';
  const WHEEL_DEFAULTS = ['programming', 'ai', 'english', 'languages', 'student', 'business', 'cyber', 'data'];
  const WHEEL_COLORS = ['#7c5cff', '#22d3ee', '#f59e0b', '#ef476f', '#39e58c', '#a855f7', '#38bdf8', '#fb7185', '#fbbf24', '#34d399'];

  function wheelFields() {
    const started = Object.keys(progress || {}).filter(function (id) {
      const p = progress[id] || {};
      return Object.keys(p).some(function (k) { return p[k]; });
    });
    const ids = [];
    started.forEach(function (id) { if (D.fields.some(function (f) { return f.id === id; }) && ids.indexOf(id) === -1) ids.push(id); });
    WHEEL_DEFAULTS.forEach(function (id) { if (ids.length < 10 && D.fields.some(function (f) { return f.id === id; }) && ids.indexOf(id) === -1) ids.push(id); });
    if (!ids.length) ids.push('programming');
    return ids.slice(0, 10).map(function (id) { return D.fields.find(function (f) { return f.id === id; }); }).filter(Boolean);
  }

  /* أول مرحلة مش مكتملة في المجال (لو كل المراحل خلصت نرجّع أول مرحلة) */
  function firstOpenPhase(f) {
    for (let i = 0; i < f.phases.length; i++) {
      const ph = f.phases[i];
      const done = ph.steps.every(function (st) { return (progress[f.id] || {})[st.id]; });
      if (!done) return { index: i, phase: ph };
    }
    return { index: 0, phase: f.phases[0] };
  }

  function wheelHistory() {
    try { return JSON.parse(localStorage.getItem(K_WHEEL) || '[]') || []; } catch (e) { return []; }
  }

  function saveWheelPick(fieldId, phaseIndex) {
    const list = wheelHistory();
    const today = new Date().toISOString().slice(0, 10);
    list.push({ date: today, fieldId: fieldId, phaseIndex: phaseIndex, ts: Date.now() });
    try { localStorage.setItem(K_WHEEL, JSON.stringify(list.slice(-400))); } catch (e) {}
  }

  function wheelCSS() {
    if (document.getElementById('vh-wheel-css')) return;
    const st = document.createElement('style');
    st.id = 'vh-wheel-css';
    st.textContent = [
      '.wh-wrap{padding:16px 16px 40px;max-width:460px;margin:0 auto;background:radial-gradient(900px 520px at 50% -6%,#1b2140 0%,#0b0e18 55%,#06070d 100%);min-height:100vh}',
      '.wh-title{font-size:28px;font-weight:800;margin:8px 0 6px;color:#f2f5fb;text-align:center}',
      '.wh-sub{color:#98a3b8;font-size:13.5px;line-height:1.6;margin:0 0 14px;text-align:center}',
      '.wh-stage{position:relative;display:flex;justify-content:center;margin:6px 0 0}',
      '.wh-pointer{position:absolute;top:0;left:50%;transform:translateX(-50%);width:28px;height:42px;background:linear-gradient(180deg,#ffffff,#c9d4e6 55%,#7d8aa4);clip-path:polygon(50% 100%,0 0,100% 0);box-shadow:0 8px 18px rgba(0,0,0,.65);z-index:3}',
      '.wh-canvas{width:100%;max-width:352px;height:auto;display:block}',
      '.wh-btn{display:block;width:100%;max-width:352px;margin:18px auto 0;padding:16px 18px;border-radius:16px;border:0;font:inherit;font-weight:800;font-size:18px;color:#0b0e18;background:linear-gradient(180deg,#ffffff,#c9d4e6);box-shadow:0 10px 0 #6f7c96,0 18px 40px rgba(0,0,0,.55);cursor:pointer;transition:transform .06s ease,box-shadow .06s ease}',
      '.wh-btn:active{transform:translateY(5px);box-shadow:0 5px 0 #6f7c96,0 10px 24px rgba(0,0,0,.5)}',
      '.wh-btn:disabled{opacity:.75;cursor:default}',
      '.wh-card{margin:20px auto 0;max-width:430px;border-radius:20px;padding:16px 16px 18px;background:linear-gradient(180deg,#1a2136,#111726);border:1px solid rgba(255,255,255,.14);box-shadow:0 22px 50px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.18)}',
      '.wh-row{display:flex;gap:8px;align-items:center}',
      '.wh-pill{font-size:11.5px;font-weight:700;padding:5px 10px;border-radius:999px;color:#cfd8ea;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06)}',
      '.wh-name{font-size:21px;font-weight:800;color:#fff;margin:10px 0 2px}',
      '.wh-meta{font-size:13.5px;color:rgba(255,255,255,.72);margin:3px 0}',
      '.wh-go{display:inline-block;margin-top:14px;padding:12px 20px;border-radius:14px;font-weight:800;font-size:15px;text-decoration:none;color:#0b0e18;background:linear-gradient(180deg,#ffffff,#c9d4e6);box-shadow:0 6px 0 #6f7c96}',
      '.wh-hist{margin-top:16px;font-size:12.5px;color:rgba(255,255,255,.5);text-align:center}'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* أيقونة صغيرة لكل نوع مجال — بترسم على الكانفس مش صورة */
  function whIcon(ctx, kind, x, y, sz, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = sz * 0.14; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const h = sz / 2;
    if (kind === 'code') { ctx.beginPath(); ctx.moveTo(-h*0.3,-h*0.7); ctx.lineTo(-h*0.95,0); ctx.lineTo(-h*0.3,h*0.7); ctx.moveTo(h*0.3,-h*0.7); ctx.lineTo(h*0.95,0); ctx.lineTo(h*0.3,h*0.7); ctx.stroke(); }
    else if (kind === 'brain') { ctx.beginPath(); ctx.arc(0,0,h*0.75,0,Math.PI*2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0,-h*0.75); ctx.lineTo(0,h*0.75); ctx.stroke(); }
    else if (kind === 'globe') { ctx.beginPath(); ctx.arc(0,0,h*0.8,0,Math.PI*2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-h*0.8,0); ctx.lineTo(h*0.8,0); ctx.moveTo(0,-h*0.8); ctx.quadraticCurveTo(h*0.55,0,0,h*0.8); ctx.stroke(); }
    else if (kind === 'chat') { ctx.beginPath(); ctx.rect(-h*0.85,-h*0.7,h*1.7,h*1.05); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-h*0.4,h*0.35); ctx.lineTo(-h*0.75,h*0.85); ctx.lineTo(-h*0.05,h*0.35); ctx.closePath(); ctx.fill(); }
    else if (kind === 'book') { ctx.beginPath(); ctx.rect(-h*0.9,-h*0.75,h*0.8,h*1.5); ctx.rect(h*0.1,-h*0.75,h*0.8,h*1.5); ctx.stroke(); }
    else if (kind === 'case') { ctx.beginPath(); ctx.rect(-h*0.9,-h*0.35,h*1.8,h*1.1); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-h*0.35,-h*0.35); ctx.lineTo(-h*0.35,-h*0.8); ctx.lineTo(h*0.35,-h*0.8); ctx.lineTo(h*0.35,-h*0.35); ctx.stroke(); }
    else if (kind === 'shield') { ctx.beginPath(); ctx.moveTo(0,-h*0.9); ctx.lineTo(h*0.85,-h*0.55); ctx.lineTo(h*0.85,h*0.1); ctx.quadraticCurveTo(h*0.85,h*0.75,0,h*0.95); ctx.quadraticCurveTo(-h*0.85,h*0.75,-h*0.85,h*0.1); ctx.lineTo(-h*0.85,-h*0.55); ctx.closePath(); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(-h*0.7,h*0.7); ctx.lineTo(-h*0.7,-h*0.1); ctx.moveTo(0,h*0.7); ctx.lineTo(0,-h*0.85); ctx.moveTo(h*0.7,h*0.7); ctx.lineTo(h*0.7,h*0.25); ctx.stroke(); }
    ctx.restore();
  }

  const WH_ICON = { programming: 'code', ai: 'brain', english: 'globe', languages: 'chat', student: 'book', business: 'case', cyber: 'shield', data: 'chart' };

  /* عجلة على مرحلتين: لفة مجال → لفة مرحلة جوه المجال اللي وقع، ونفس حساب الزاوية */
  function renderWheel() {
    wheelCSS();
    app.innerHTML = '<div class="wh-wrap">' +
      '<h1 class="wh-title">تذاكر إيه النهارده؟</h1>' +
      '<p class="wh-sub" id="whStep">المرحلة ١ من ٢ — اختار المجال</p>' +
      '<div class="wh-stage"><div class="wh-pointer"></div><canvas class="wh-canvas" id="whCanvas" width="704" height="704" aria-label="عجلة المجالات والمراحل"></canvas></div>' +
      '<button class="wh-btn" id="whSpin" type="button">لُف العجلة</button>' +
      '<button class="wh-btn wh-btn-alt" id="whReset" type="button" style="display:none">غيّر المجال</button>' +
      '<div id="whResult"></div>' +
      '<p class="wh-hist" id="whHist"></p>' +
      '</div>';

    const cv = document.getElementById('whCanvas');
    const ctx = cv.getContext('2d');
    const C = cv.width / 2;
    const RIM_OUT = C - 10, RIM_IN = C - 34, SEG_R = RIM_IN - 8;
    const SEG_COLORS = ['#6d5bff', '#3aa7ff', '#4fd18b', '#ff8a5b', '#b06bff', '#3ad0d8', '#ff6b8a', '#ffc94f', '#8f7bff', '#5fd0a8'];
    let sectors = wheelFields().map(function (f) { return { id: f.id, name: f.name, icon: WH_ICON[f.id] || 'chart', ref: f }; });
    let mode = 'field';
    let pickedField = null;
    let rot = -Math.PI / 2;
    let scale = 1;
    let busy = false;

    function seg() { return (Math.PI * 2) / sectors.length; }

    function rimGradient() {
      const g = ctx.createLinearGradient(-RIM_OUT, -RIM_OUT, RIM_OUT, RIM_OUT);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#dfe7f5');
      g.addColorStop(0.62, '#9aa7bf'); g.addColorStop(1, '#5f6b83');
      return g;
    }

    function draw() {
      const n = sectors.length;
      const sg = seg();
      ctx.clearRect(0, 0, cv.width, cv.height);
      /* ظل أرضي */
      ctx.save();
      ctx.translate(C, C + RIM_OUT * 0.92); ctx.scale(1, 0.16);
      const sh = ctx.createRadialGradient(0, 0, RIM_OUT * 0.2, 0, 0, RIM_OUT * 0.95);
      sh.addColorStop(0, 'rgba(0,0,0,.75)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sh; ctx.beginPath(); ctx.arc(0, 0, RIM_OUT * 0.95, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(C, C); ctx.scale(scale, scale);

      /* الريم المعدني */
      ctx.beginPath(); ctx.arc(0, 0, RIM_OUT, 0, Math.PI * 2); ctx.fillStyle = rimGradient(); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, RIM_IN + 8, 0, Math.PI * 2); ctx.fillStyle = 'rgba(10,14,24,.85)'; ctx.fill();

      /* القطاعات (اللي بتلف) */
      ctx.save(); ctx.rotate(rot);
      for (let i = 0; i < n; i++) {
        const a0 = i * sg, a1 = a0 + sg;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, SEG_R, a0, a1); ctx.closePath();
        ctx.fillStyle = SEG_COLORS[i % SEG_COLORS.length]; ctx.fill();
        ctx.strokeStyle = 'rgba(10,14,24,.45)'; ctx.lineWidth = 3; ctx.stroke();
      }
      ctx.restore();

      /* الأسماء والأيقونات (ثابتة الاتجاه) */
      for (let i = 0; i < n; i++) {
        const mid = rot + i * sg + sg / 2;
        const tx = Math.cos(mid) * SEG_R * 0.64, ty = Math.sin(mid) * SEG_R * 0.64;
        const name = sectors[i].name;
        let lines = [name];
        if (name.length > 9 && name.indexOf(' ') > 0) {
          const parts = name.split(' ');
          let best = 1, bestd = 999;
          for (let k = 1; k < parts.length; k++) {
            const a = parts.slice(0, k).join(' '), b = parts.slice(k).join(' ');
            const d = Math.abs(a.length - b.length);
            if (d < bestd) { bestd = d; best = k; }
          }
          lines = [parts.slice(0, best).join(' '), parts.slice(best).join(' ')];
        }
        let fs = n > 8 ? 23 : 26;
        if (lines.length === 2) fs = Math.max(16, fs - 5);
        else if (name.length > 9) fs -= 4;
        ctx.fillStyle = '#0a0f1a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '800 ' + fs + 'px system-ui, -apple-system, "Segoe UI", sans-serif';
        lines.forEach(function (ln, k) { ctx.fillText(ln, tx, ty + (k - (lines.length - 1) / 2) * (fs + 3)); });
        const icx = Math.cos(mid) * (SEG_R - 26), icy = Math.sin(mid) * (SEG_R - 26);
        whIcon(ctx, sectors[i].icon, icx, icy, n > 8 ? 22 : 26, 'rgba(10,15,26,.9)');
      }

      /* لمعان زجاجي */
      const gl = ctx.createLinearGradient(0, -SEG_R, 0, SEG_R * 0.2);
      gl.addColorStop(0, 'rgba(255,255,255,.42)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.beginPath(); ctx.arc(0, 0, SEG_R, Math.PI * 1.06, Math.PI * 1.94); ctx.lineTo(0, 0); ctx.closePath();
      ctx.fillStyle = gl; ctx.fill();

      /* الصرة */
      ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.fillStyle = '#0b0f17'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#eef3ff'; ctx.font = '900 24px system-ui, -apple-system, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('VoltHub', 0, 2);
      ctx.restore();
    }

    /* تحويل العجلة لمجموعة قطاعات جديدة بأنيميشن تصغير/تكبير بسيط */
    function morphTo(next, done) {
      const dur = 420, t0 = performance.now();
      (function step(now) {
        const t = Math.min(1, (now - t0) / dur);
        scale = 1 - 0.16 * Math.sin(Math.PI * t);
        if (t >= 0.5 && sectors !== next) { sectors = next; rot = -Math.PI / 2; }
        draw();
        if (t < 1) { requestAnimationFrame(step); return; }
        scale = 1; draw(); if (done) done();
      })(performance.now());
    }

    function spin(onStop) {
      if (busy) return;
      busy = true;
      const btn = document.getElementById('whSpin');
      btn.disabled = true;
      const n = sectors.length, sg = seg();
      const idx = Math.floor(Math.random() * n);
      const target = -Math.PI / 2 - (idx * sg + sg / 2);
      const turns = 5 + Math.floor(Math.random() * 3);
      const from = rot;
      let to = target;
      while (to > from) to -= Math.PI * 2;
      to -= Math.PI * 2 * turns;
      const dur = 4200, t0 = performance.now();
      (function frame(now) {
        const t = Math.min(1, (now - t0) / dur);
        const e = 1 - Math.pow(1 - t, 3);
        rot = from + (to - from) * e;
        draw();
        if (t < 1) { requestAnimationFrame(frame); return; }
        rot = target; draw();
        busy = false; btn.disabled = false;
        onStop(sectors[idx], idx);
      })(performance.now());
    }

    function showFieldPick(sec) {
      pickedField = sec.ref;
      document.getElementById('whStep').textContent = 'المرحلة ٢ من ٢ — اختار المرحلة جوه ' + pickedField.name;
      const box = document.getElementById('whResult');
      box.innerHTML = '<div class="wh-card">' +
        '<div class="wh-row"><span class="wh-pill">المجال</span><span class="wh-pill">' + pickedField.phases.length + ' مراحل</span></div>' +
        '<div class="wh-name">' + pickedField.name + '</div>' +
        '<div class="wh-meta">العجلة بتتحول لمراحل المجال — دوس «لُف تاني» وهي تختار المرحلة</div>' +
        '</div>';
      const btn = document.getElementById('whSpin');
      btn.textContent = 'لُف تاني';
      document.getElementById('whReset').style.display = 'block';
      const phases = pickedField.phases.slice(0, 10);
      const next = phases.map(function (ph, i) {
        return { id: pickedField.id + ':' + i, name: ph.title, icon: 'book', ref: ph, phaseIndex: i };
      });
      setTimeout(function () {
        morphTo(next);
      }, 620);
    }

    function showPhasePick(sec) {
      const f = pickedField;
      const ph = sec.ref;
      const idx = sec.phaseIndex;
      document.getElementById('whStep').textContent = 'خلصت — دي نتيجتك';
      document.getElementById('whResult').innerHTML = '<div class="wh-card">' +
        '<div class="wh-row"><span class="wh-pill">' + f.name + '</span><span class="wh-pill">' + ph.steps.length + ' خطوات</span></div>' +
        '<div class="wh-name">' + ph.title + '</div>' +
        '<div class="wh-meta">المرحلة الجاهزة في ' + f.name + '</div>' +
        '<div class="wh-meta">جلسة واحدة تكفي للبداية</div>' +
        '<a class="wh-go" href="#/f/' + f.id + '/roadmap">ابدأ ▶</a>' +
        '</div>';
      saveWheelPick(f.id, idx);
      const today = new Date().toISOString().slice(0, 10);
      const mine = wheelHistory().filter(function (h) { return h.date === today; });
      document.getElementById('whHist').textContent = 'سجل النهارده: ' + mine.length + ' نتيجة · آخر نتيجة: ' + f.name + ' — ' + ph.title;
    }

    document.getElementById('whSpin').addEventListener('click', function () {
      if (busy) return;
      if (mode === 'field') {
        spin(function (sec) { mode = 'phase'; showFieldPick(sec); });
      } else {
        spin(showPhasePick);
      }
    });

    document.getElementById('whReset').addEventListener('click', function () {
      if (busy) return;
      mode = 'field'; pickedField = null;
      document.getElementById('whStep').textContent = 'المرحلة ١ من ٢ — اختار المجال';
      document.getElementById('whSpin').textContent = 'لُف العجلة';
      document.getElementById('whReset').style.display = 'none';
      document.getElementById('whResult').innerHTML = '';
      document.getElementById('whHist').textContent = '';
      const next = wheelFields().map(function (f) { return { id: f.id, name: f.name, icon: WH_ICON[f.id] || 'chart', ref: f }; });
      morphTo(next);
    });

    draw();
  }

  /* مدخل العجلة في الرئيسية */
  function mountWheelTile() {
    const host = document.getElementById('app');
    if (!host || document.getElementById('whTile')) return;
    const wrap = document.createElement('section');
    wrap.id = 'whTile';
    wrap.style.cssText = 'margin:22px 16px;padding:18px;border-radius:18px;background:linear-gradient(140deg,rgba(124,92,255,.25),rgba(34,211,238,.12));border:1px solid rgba(124,92,255,.45)';
    wrap.innerHTML = '<h2 style="margin:0 0 6px;font-size:19px">تذاكر إيه النهارده؟</h2>' +
      '<p style="margin:0 0 12px;font-size:14px;color:var(--muted,#9aa4b2)">عجلة بتختار لك مجال ومرحلة جاهزة — ومفيش تفكير زيادة.</p>' +
      '<a href="#/wheel" style="display:inline-block;padding:11px 16px;border-radius:12px;background:#7c5cff;color:#fff;font-weight:700;text-decoration:none">لف العجلة</a>';
    host.appendChild(wrap);
  }


  /* ============ الناف بار (ديسمبر ٢٠٢٦) ============
     شريط سفلي عايم + شيت قائمة على الموبايل، rail بالعرض،
     وdrawer من اليمين على الديسكتوب. الحالة كلها من الـhash. */
  function vhNavActive(key) {
    const h = location.hash || '#/';
    const path = (location.pathname || '').replace(/\/+$/, '');
    const has = (p) => h === p || h.indexOf(p + '/') === 0;
    switch (key) {
      case 'home': return h === '' || h === '#' || h === '#/' || h === '#/home';
      case 'career': return /career/.test(path);
      case 'tools': return /all$/.test(path);
      case 'editor': return /playground/.test(path);
      case 'certs': return /request/.test(path);
      case 'games': return has('#/games');
      case 'account': return has('#/account');
      default: return has('#/' + key);
    }
  }

  function vhNavMark() {
    document.querySelectorAll('[data-nav]').forEach((el) => {
      const on = vhNavActive(el.getAttribute('data-nav'));
      el.classList.toggle('is-on', on);
      if (on) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    });
  }

  function vhNavInit() {
    const menu = document.getElementById('vhMenu');
    const scrim = document.getElementById('vhScrim');
    const btnTop = document.getElementById('vhMenuBtn');
    const btnTab = document.getElementById('vhTabMenu');
    const closeBtn = document.getElementById('vhMenuClose');
    if (!menu || !scrim) return;
    const root = document.documentElement;
    let lastFocus = null;

    const isOpen = () => menu.classList.contains('is-on');

    function setOpen(on) {
      if (on === isOpen()) return;
      if (on) lastFocus = document.activeElement;
      menu.classList.toggle('is-on', on);
      scrim.classList.toggle('is-on', on);
      root.classList.toggle('vhx-menu-open', on);
      [btnTop, btnTab].forEach((b) => { if (b) b.setAttribute('aria-expanded', on ? 'true' : 'false'); });
      if (on) {
        setTimeout(() => { menu.focus({ preventScroll: true }); }, 90);
      } else if (lastFocus && lastFocus.focus) {
        lastFocus.focus({ preventScroll: true });
      }
    }

    [btnTop, btnTab].forEach((b) => {
      if (!b) return;
      b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); setOpen(!isOpen()); });
    });
    if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));
    scrim.addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) setOpen(false); });
    menu.querySelectorAll('a[href]').forEach((a) => a.addEventListener('click', () => setOpen(false)));

    /* البحث اللي جوه الدرج بقى بيتمسك من sxInit (نفس لوحة بحث البار) */

    const inst = document.getElementById('vhInstall');
    if (inst) inst.addEventListener('click', () => { setOpen(false); doInstall(); });
    const st = document.getElementById('vhSettings');
    if (st) st.addEventListener('click', () => { setOpen(false); openAISettings(); });

    window.addEventListener('hashchange', vhNavMark);
    vhNavMark();
  }

  /* ============================================================
     وقت المذاكرة — عدّاد حقيقي (سجل الشهادة بيقرا منه)
     ------------------------------------------------------------
     «ساعات المذاكرة» اللي بتظهر على الشهادة لازم تكون مسجّلة فعلاً، مش رقم
     بيتكتب. فالعدّاد ده بيجمع الثواني اللي المتعلم قاعدها على صفحة مجال،
     بشرط إن التاب مفتوح وظاهر وفيه نشاط في آخر ٣ دقايق (عشان متحسبش
     صفحة سايبة مفتوحة). بيتخزن في volthub.study.v1:
       { total: ثواني, days: {'YYYY-MM-DD': ثواني}, fields: {fid: ثواني}, updated }
     محلي على الجهاز عن قصد (زي عدّاد البومودورو): الدمج بين الأجهزة بيخسّر
     وقت، وأسوأ من إن الرقم يبقى أقل إنه يبقى أكبر من الحقيقي.
     ============================================================ */
  const K_STUDY = 'volthub.study.v1';
  const STUDY_TICK_MS = 15000;
  const STUDY_IDLE_MS = 3 * 60 * 1000;
  const STUDY_MAX_DAY_SECONDS = 12 * 3600;
  const STUDY_DAYS_KEEP = 400;
  let studyData = load(K_STUDY, null);
  if (!studyData || typeof studyData !== 'object') studyData = {};
  if (typeof studyData.total !== 'number' || !isFinite(studyData.total)) studyData.total = 0;
  if (!studyData.days || typeof studyData.days !== 'object') studyData.days = {};
  if (!studyData.fields || typeof studyData.fields !== 'object') studyData.fields = {};
  let studyLastTouch = Date.now();
  let studyDirty = 0;

  function studyDayKey(d) {
    const x = d || new Date();
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  }
  function studyCurrentField() {
    const m = String(location.hash || '').match(/^#\/f\/([A-Za-z0-9_-]+)/);
    return m ? m[1] : '';
  }
  function studyCommit() {
    if (studyDirty <= 0) return;
    studyData.updated = Date.now();
    const keys = Object.keys(studyData.days).sort();
    while (keys.length > STUDY_DAYS_KEEP) { delete studyData.days[keys.shift()]; }
    save(K_STUDY, studyData);
    studyDirty = 0;
  }
  function studyTick() {
    try {
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - studyLastTouch > STUDY_IDLE_MS) return;
      const fid = studyCurrentField();
      if (!fid) return;
      const dk = studyDayKey();
      const used = Number(studyData.days[dk]) || 0;
      if (used >= STUDY_MAX_DAY_SECONDS) return;
      const add = Math.min(STUDY_TICK_MS / 1000, STUDY_MAX_DAY_SECONDS - used);
      studyData.total = (Number(studyData.total) || 0) + add;
      studyData.days[dk] = used + add;
      studyData.fields[fid] = (Number(studyData.fields[fid]) || 0) + add;
      studyDirty += add;
      studyCommit();  /* بنحفظ كل تِك (١٥ ثانية) — الكتابة صغيرة وأرخص من ضياع وقت */
    } catch (e) {}
  }
  function studyTouch() { studyLastTouch = Date.now(); }
  ['pointerdown', 'keydown', 'scroll', 'touchstart', 'wheel'].forEach((ev) => {
    document.addEventListener(ev, studyTouch, { passive: true });
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') studyTouch();
    else studyCommit();
  });
  window.addEventListener('beforeunload', studyCommit);
  window.addEventListener('pagehide', studyCommit);
  setInterval(studyTick, STUDY_TICK_MS);
  studyTick();

  /* ============================================================
     صفحة المهارة — «كوكبة» (٢١ ديسمبر ٢٠٢٦)
     ------------------------------------------------------------
     تصميم B اللي عمرو اختاره: المهارة في المركز، والمجالات اللي بتعلّمها
     حوالينها في حلقة. كل دايرة بتوري مكان المهارة في مسار المجال
     (م٤/٥ + شريط)، ودايرة «انت هنا» للمجال اللي الزائر جاي منه.

     • البيانات في assets/skills.json (٢٧٣ مهارة مولّدة من عناوين المراحل
       والخطوات). مش بتتحمّل مع الرئيسية — بتتجيب أول ما حد يحتاجها، وبتفضل
       في الذاكرة بعد كده.
     • الزحمة: الحلقة بتشيل ٨ عقد بالكتير. فوق كده آخر عقدة بتبقى «+N»
       وبتفتح قايمة بالباقي، بدل ما العقد تركب على بعض (API Design ٩ مجالات).
     • كل عقدة بتفتح مسار المجال على المرحلة نفسها (stage-N).
     ============================================================ */
  const SK_URL = 'assets/skills.json';
  const SK_RING_MAX = 8;
  const SK = {
    status: 'idle', error: '', data: null,
    byId: Object.create(null), byPhase: Object.create(null), byField: Object.create(null),
    queue: []
  };

  function skNum(n) {
    return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
  }

  /* صيغة العدد بالعربي: واحد / اتنين / ٣–١٠ / ١١+ */
  function skPlural(n, one, two, few, many) {
    const v = Number(n) || 0;
    if (v === 1) return one;
    if (v === 2) return two;
    if (v >= 3 && v <= 10) return skNum(v) + ' ' + few;
    return skNum(v) + ' ' + many;
  }
  const skFieldsWord = function (n) { return skPlural(n, 'مجال واحد', 'مجالين', 'مجالات', 'مجال'); };
  const skFieldsShort = function (n) { return skPlural(n, 'مجال واحد', 'مجالين', 'مجالات', 'مجال'); };
  const skPhasesWord = function (n) { return skPlural(n, 'مرحلة واحدة', 'مرحلتين', 'مراحل', 'مرحلة'); };

  /* فهرس واحد بيتعمل مرة واحدة: مهارة بالـid، مهارات كل مرحلة، مهارات كل مجال */
  function skIndex(data) {
    const byId = Object.create(null), byPhase = Object.create(null), byField = Object.create(null);
    (data.skills || []).forEach(function (s) {
      if (!s || !s.id) return;
      byId[s.id] = s;
      const seenField = Object.create(null);
      (s.taught_in || []).forEach(function (t) {
        if (!t || !t.field) return;
        const pk = t.field + '|' + t.phase_index;
        if (!byPhase[pk]) byPhase[pk] = [];
        if (byPhase[pk].indexOf(s.id) === -1) byPhase[pk].push(s.id);
        if (!seenField[t.field]) { seenField[t.field] = 1; (byField[t.field] || (byField[t.field] = [])).push(s.id); }
      });
    });
    SK.byId = byId; SK.byPhase = byPhase; SK.byField = byField;
  }

  function skFlush() {
    const q = SK.queue;
    SK.queue = [];
    q.forEach(function (fn) { try { fn(SK.status === 'ready' ? null : new Error(SK.error)); } catch (e) {} });
  }

  function skLoad(cb) {
    if (SK.status === 'ready') { if (cb) cb(null); return; }
    if (cb) SK.queue.push(cb);
    if (SK.status === 'loading') return;
    SK.status = 'loading';
    SK.error = '';
    fetch(SK_URL, { credentials: 'same-origin' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) { skIndex(j); SK.data = j; SK.status = 'ready'; skFlush(); })
      .catch(function (e) { SK.status = 'failed'; SK.error = (e && e.message) || 'مش قادر أحمّل بيانات المهارات'; skFlush(); });
  }

  function vkRetry() {
    if (SK.status === 'failed') { SK.status = 'idle'; SK.error = ''; }
  }

  const SK_KINDS = { language: 'لغة برمجة', concept: 'مفهوم', tool: 'أداة', practice: 'تطبيق عملي' };
  const skKind = function (k) { return SK_KINDS[k] || 'مهارة'; };

  function skFieldName(id, fallback) {
    const f = fieldById(id);
    return (f && f.name) || fallback || id;
  }

  /* مكان المهارة جوه مجال: بنفضّل المرحلة اللي بتتعلّم فيها كأساس (core)،
     ولو مفيش بناخد أول مرحلة بتذكرها */
  function skEntryFor(skill, fid) {
    const list = (skill.taught_in || []).filter(function (t) { return t && t.field === fid; });
    if (!list.length) return null;
    for (let i = 0; i < list.length; i++) if (list[i].depth === 'core') return list[i];
    return list[0];
  }

  function skFieldProgressPct(fid) {
    const f = fieldById(fid);
    if (!f) return 0;
    const steps = allSteps(f);
    if (!steps.length) return 0;
    const done = steps.filter(function (s) { return progress[fid] && progress[fid][s.id]; }).length;
    return Math.round(done / steps.length * 100);
  }

  function skFieldHref(fid, phaseIndex) {
    const pi = Math.max(0, (phaseIndex || 1) - 1);
    return '#/f/' + fid + '/roadmap/stage-' + pi;
  }

  /* ---------- عقدة مجال في الحلقة ---------- */
  function skNodeHTML(skill, fid, entry, fromField) {
    const name = skFieldName(fid, entry.field_name);
    const pct = Math.max(2, Math.min(100, Number(entry.position_pct) || 0));
    const mine = skFieldProgressPct(fid);
    const here = fromField && fromField === fid;
    const pos = '<i>م</i><bdi dir="ltr">' + skNum(entry.phase_index) + '/' + skNum(entry.field_total_phases || '?') + '</bdi>';
    return '<a class="vk-node' + (here ? ' is-here' : '') + '" href="' + skFieldHref(fid, entry.phase_index) + '"'
      + ' data-f="' + esc(fid) + '" title="' + esc(name + ' — المهارة في المرحلة ' + entry.phase_index + ' من ' + (entry.field_total_phases || '؟') + (entry.phase ? ' (' + entry.phase + ')' : '')) + '">'
      + (here ? '<span class="vkn-here">انت هنا</span>' : '')
      + '<span class="vkn-name">' + esc(name) + '</span>'
      + '<span class="vkn-pos">' + pos + '</span>'
      + '<span class="vkn-bar"><b style="width:' + pct + '%"></b>' + (mine > 0 ? '<u style="right:' + Math.min(100, mine) + '%" title="تقدمك في المجال ' + mine + '%"></u>' : '') + '</span>'
      + '</a>';
  }

  function skRowHTML(skill, fid, entry, fromField) {
    const name = skFieldName(fid, entry.field_name);
    const pct = Math.max(2, Math.min(100, Number(entry.position_pct) || 0));
    const here = fromField && fromField === fid;
    return '<a class="vk-row' + (here ? ' is-here' : '') + '" href="' + skFieldHref(fid, entry.phase_index) + '">'
      + '<span class="vkr-name">' + esc(name) + (here ? ' <i>انت هنا</i>' : '') + '</span>'
      + '<span class="vkr-pos"><i>م</i><bdi dir="ltr">' + skNum(entry.phase_index) + '/' + skNum(entry.field_total_phases || '?') + '</bdi></span>'
      + '<span class="vkr-bar"><b style="width:' + pct + '%"></b></span>'
      + '</a>';
  }

  /* ترتيب العقد: المجال اللي جاي منه الأول (عشان «انت هنا» يبان من غير تدوير)،
     وبعده الأقرب في المسار الأول */
  function vkRingNodes(skill, fromField) {
    const seen = Object.create(null);
    let list = [];
    (skill.taught_in || []).forEach(function (t) {
      const fid = t && t.field;
      if (!fid || seen[fid]) return;
      const entry = skEntryFor(skill, fid);
      if (!entry) return;
      seen[fid] = 1;
      list.push({ fid: fid, entry: entry });
    });
    list.sort(function (a, b) { return (Number(a.entry.position_pct) || 0) - (Number(b.entry.position_pct) || 0); });
    if (fromField) {
      const i = list.map(function (n) { return n.fid; }).indexOf(fromField);
      if (i > 0) list.unshift(list.splice(i, 1)[0]);
    }
    return list;
  }

  /* ---------- الحلقة: توزيع العقد بالمليمتر على دايرة ----------
     بنحسب المكان بالـJS مش بالـCSS، عشان الخطوط اللي بين العقد والمركز تطلع
     مضبوطة، ولأن الحلقة بتتغيّر مع عرض الشاشة. إعادة الحساب على أي resize. */
  function skLayout(ring) {
    if (!ring) return;
    const nodes = Array.prototype.slice.call(ring.querySelectorAll('.vk-node'));
    const w = ring.clientWidth, h = ring.clientHeight;
    if (!w || !h || !nodes.length) return;
    const n = nodes.length;
    const nodeW = nodes[0].offsetWidth || 88;
    const nodeH = nodes[0].offsetHeight || 62;
    const R = Math.max(24, Math.min(w, h) / 2 - Math.max(nodeW, nodeH) / 2 - 2);
    const cx = w / 2, cy = h / 2;
    const core = ring.querySelector('.vk-core');
    const coreR = core ? Math.min(core.offsetWidth, core.offsetHeight) / 2 : 0;
    const lines = [];
    nodes.forEach(function (el, i) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI / n);
      const x = cx + R * Math.cos(a);
      const y = cy + R * Math.sin(a);
      el.style.left = x.toFixed(1) + 'px';
      el.style.top = y.toFixed(1) + 'px';
      el.style.setProperty('--vk-delay', (i * 45) + 'ms');
      const dx = x - cx, dy = y - cy;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      const x1 = cx + dx / len * (coreR + 4);
      const y1 = cy + dy / len * (coreR + 4);
      const x2 = x - dx / len * (nodeH / 2 + 4);
      const y2 = y - dy / len * (nodeH / 2 + 4);
      lines.push('<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '"/>');
      lines.push('<circle cx="' + x2.toFixed(1) + '" cy="' + y2.toFixed(1) + '" r="1.6"/>');
    });
    const svg = ring.querySelector('.vk-lines');
    if (svg) {
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      svg.innerHTML = lines.join('');
    }
    ring.classList.add('is-laid');
  }

  function skWatchRing(ring) {
    skLayout(ring);
    /* الخطوط بتتحسب بعد ما خط Cairo يتحمّل — قبله أبعاد العقد بتتغيّر */
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { skLayout(ring); });
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(function () { skLayout(ring); });
      ro.observe(ring);
    } else {
      window.addEventListener('resize', function () { skLayout(ring); });
    }
  }

  /* ---------- أقصر طريق: stepper أفقي ---------- */
  function skPathHTML(skill) {
    const sp = skill.shortest_path;
    if (!sp || !sp.route || !sp.route.length) return '';
    const steps = sp.route.map(function (r, i) {
      return '<a class="vk-step' + (r.is_target ? ' is-target' : '') + '" href="' + skFieldHref(sp.field, r.phase_index) + '">'
        + '<span class="vks-n">' + skNum(i + 1) + '</span>'
        + '<span class="vks-t">' + esc(r.title || '') + '</span>'
        + (r.is_target ? '<span class="vks-b">هنا المهارة</span>' : '')
        + '</a>';
    }).join('<span class="vks-arrow" aria-hidden="true">←</span>');
    const total = skNum(sp.phases_total || sp.route.length);
    const before = skNum(sp.phases_before || 0);
    return '<section class="vk-block">'
      + '<div class="vk-block-h"><h2>أقصر طريق</h2>'
      + '<a class="vk-block-a" href="#/f/' + esc(sp.field) + '/roadmap">افتح مسار «' + esc(skFieldName(sp.field, sp.field_name)) + '» ←</a></div>'
      + '<p class="vk-block-p">أقرب مسار بيوصّلك للمهارة: <b>' + esc(skFieldName(sp.field, sp.field_name)) + '</b> — المهارة في المرحلة ' + skNum(sp.route.length ? sp.route[sp.route.length - 1].phase_index : 1) + ' من ' + total
      + (Number(sp.phases_before) > 0 ? '، وقبلها ' + before + ' مراحل أساس' : '، ومن غير مراحل زيادة قبلها') + '.</p>'
      + '<div class="vk-steps">' + steps + '</div></section>';
  }

  function skChipsHTML(title, ids) {
    const list = (ids || []).map(function (id) { return SK.byId[id]; }).filter(Boolean);
    if (!list.length) return '';
    return '<section class="vk-block">'
      + '<div class="vk-block-h"><h2>' + title + '</h2></div>'
      + '<div class="vk-chips">' + list.map(function (s) {
        return '<a class="vk-chip" href="#/skill/' + esc(s.id) + '">' + esc(s.name)
          + (s.fields_count > 1 ? '<i>' + skFieldsShort(s.fields_count) + '</i>' : '') + '</a>';
      }).join('') + '</div></section>';
  }

  /* ---------- الصفحة نفسها ---------- */
  function skPageHTML(skill, fromField) {
    const nodes = vkRingNodes(skill, fromField);
    let ringNodes = nodes, extraNodes = [];
    if (nodes.length > SK_RING_MAX) {
      ringNodes = nodes.slice(0, SK_RING_MAX - 1);
      extraNodes = nodes.slice(SK_RING_MAX - 1);
    }
    const nFields = nodes.length;
    const fromName = fromField ? skFieldName(fromField) : '';
    const kind = skKind(skill.kind);

    const nodeHTML = ringNodes.map(function (n) { return skNodeHTML(skill, n.fid, n.entry, fromField); }).join('')
      + (extraNodes.length
        ? '<button class="vk-node vk-node-more" type="button" id="vkMore" aria-expanded="false" aria-controls="vkExtra">'
          + '<span class="vkn-name">+' + skNum(extraNodes.length) + '</span>'
          + '<span class="vkn-pos">مجالات تانية</span>'
          + '</button>'
        : '');

    const extraHTML = extraNodes.length
      ? '<div class="vk-extra" id="vkExtra" hidden>'
        + '<div class="vk-extra-h">' + skNum(extraNodes.length) + ' مجالات تانية بتعلّم «' + esc(skill.name) + '»</div>'
        + extraNodes.map(function (n) { return skRowHTML(skill, n.fid, n.entry, fromField); }).join('')
        + '</div>'
      : '';

    const aliases = (skill.aliases || []).filter(function (a) { return a && a !== skill.name; }).slice(0, 4);

    return '<div class="wrap vk-wrap">'
      + vhSkillHead(skill, fromField)

      + '<header class="vk-head">'
      + '<span class="vk-kicker">' + kind + (skill.group ? ' · ' + esc(skill.group) : '') + '</span>'
      + '<h1 class="vk-title">' + esc(skill.name) + '</h1>'
      + '<p class="vk-sub">' + esc(skill.ar || skill.name_en || skill.name) + ' — '
      + 'بتتدرّس في ' + skFieldsWord(nFields)
      + (skill.phases_count ? ' · ' + skPhasesWord(skill.phases_count) + ' بتذكرها' : '') + '</p>'
      + (aliases.length ? '<div class="vk-alias">' + aliases.map(function (a) { return '<span>' + esc(a) + '</span>'; }).join('') + '</div>' : '')
      + '</header>'

      + '<section class="vk-ring-card">'
      + '<div class="vk-ring" id="vkRing">'
      + '<svg class="vk-lines" aria-hidden="true" focusable="false"></svg>'
      + '<div class="vk-core">'
      + '<span class="vkc-k">' + kind + '</span>'
      + '<b class="vkc-name">' + esc(skill.name) + '</b>'
      + '<span class="vkc-n">' + skFieldsWord(nFields) + '</span>'
      + '</div>'
      + nodeHTML
      + '</div>'
      + '<p class="vk-ring-hint">كل دايرة مجال بيتعلّم فيه المهارة — والرقم مكانها في مساره. دوس على أي دايرة تروح للمرحلة نفسها.</p>'
      + extraHTML
      + '</section>'

      + skPathHTML(skill)
      + skChipsHTML('المهارات المرتبطة', skill.related)
      + skChipsHTML('بتتبني على', skill.prereq)
      + '<p class="vk-note">المهارات مستخرجة من عناوين المراحل والخطوات في المسارات، فـ«مكانها» هو أول مرحلة بتشرحها في كل مجال.</p>'
      + '<div class="vk-more"><a href="#/skill">كل المهارات في دليل المهارات ←</a></div>'
      + '</div>';
  }

  /* ---------- الرسائل: تحميل · مش موجودة · الشبكة وقعت ---------- */
  function skLoadingHTML() {
    return '<div class="wrap vk-wrap"><div class="vk-state"><div class="vk-spin" aria-hidden="true"></div>'
      + '<b>بنجهّز الكوكبة…</b><span>بنحمّل بيانات المهارات</span></div></div>';
  }

  function skErrorHTML(msg) {
    return '<div class="wrap vk-wrap"><div class="vk-state is-bad">'
      + '<b>مش قادر أحمّل بيانات المهارات</b>'
      + '<span>' + esc(msg || '') + '</span>'
      + '<p>الملف assets/skills.json لازم يكون موجود جنب الصفحة. جرّب تاني، ولو المشكلة فضلت ارجع للرئيسية.</p>'
      + '<div class="vk-state-btns"><button class="vk-btn" type="button" id="vkRetry">جرّب تاني</button>'
      + '<a class="vk-btn ghost" href="#/">الرئيسية</a></div></div></div>';
  }

  function skNotFoundHTML(id) {
    const top = (SK.data && SK.data.skills ? SK.data.skills.slice() : [])
      .sort(function (a, b) { return (b.fields_count || 0) - (a.fields_count || 0); }).slice(0, 8);
    return '<div class="wrap vk-wrap"><div class="vk-state">'
      + '<b>المهارة «' + esc(id) + '» مش موجودة</b>'
      + '<span>يمكن اللينك قديم أو فيه غلطة في الاسم. دي أشهر المهارات:</span>'
      + '<div class="vk-chips vk-chips-c">' + top.map(function (s) {
        return '<a class="vk-chip" href="#/skill/' + esc(s.id) + '">' + esc(s.name) + '<i>' + skFieldsShort(s.fields_count || 0) + '</i></a>';
      }).join('') + '</div>'
      + '<div class="vk-state-btns"><a class="vk-btn" href="#/skill">كل المهارات</a>'
      + '<a class="vk-btn ghost" href="#/">الرئيسية</a></div></div></div>';
  }

  function skBindPage(skill, fromField) {
    const ring = document.getElementById('vkRing');
    if (ring) skWatchRing(ring);
    /* الستيبر أفقى وبيتسحب — بنزوّد على مرحلة الهدف عشان تبان من غير سحب،
       في RTL اتجاه scrollLeft بيختلف بين المتصفحات فبنجرّب الاتجاهين */
    const box = document.querySelector('.vk-steps');
    const target = box ? box.querySelector('.vk-step.is-target') : null;
    if (box && target && box.scrollWidth - box.clientWidth > 8) {
      const boxR = box.getBoundingClientRect();
      const tR = target.getBoundingClientRect();
      if (tR.left < boxR.left || tR.right > boxR.right) {
        const d = tR.right > boxR.right ? (tR.right - boxR.right) : (tR.left - boxR.left);
        const start = box.scrollLeft;
        box.scrollLeft += d;
        if (Math.abs(box.scrollLeft - start) < 2) box.scrollLeft -= 2 * d;
      }
    }
    const more = document.getElementById('vkMore');
    const extra = document.getElementById('vkExtra');
    if (more && extra) {
      more.addEventListener('click', function () {
        const open = extra.hidden;
        extra.hidden = !open;
        more.setAttribute('aria-expanded', open ? 'true' : 'false');
        more.classList.toggle('is-open', open);
        if (open) {
          const first = extra.querySelector('a');
          if (first && first.focus) { try { first.focus({ preventScroll: true }); } catch (e) {} }
        }
      });
    }
    /* عنوان الصفحة والوصف بيتظبطوا بعد ما البيانات توصل */
    try {
      const n = (vkRingNodes(skill, fromField) || []).length;
      document.title = skill.name + ' — مهارة في VoltHub';
      const d = document.querySelector('meta[name="description"]');
      if (d) d.setAttribute('content', (skill.ar || skill.name) + ' — المهارة دي بتتدرّس في ' + n + ' مجالات على VoltHub، ومعاها أقصر طريق ليها والمهارات المرتبطة.');
    } catch (e) {}
  }

  /* ---------- الراوتر بينادي هنا ---------- */
  /* ---------- الخبز (breadcrumb) — مصدر واحد لصفحة المجال وصفحة المهارة ----------
     مسار واحد واضح فوق الصفحة (كل المجالات › التصنيف › المجال › الصفحة)، وسطر
     «رجوع» واحد بس تحته بيرجّع للمستوى اللي فوق مباشرة — بدل تلات لينكات رجوع
     جنب بعض بيرجعوا لنفس المكان بأسماء مختلفة. */
  function ensureCrumbCSS() {
    if (document.getElementById('vhCrumbCSS')) return;
    const st = document.createElement('style');
    st.id = 'vhCrumbCSS';
    st.textContent = [
      '.vh-crumbs{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 10px;font-size:.78rem;line-height:1.7;color:var(--muted-2)}',
      '.vh-crumbs a{color:var(--muted);text-decoration:none;padding:2px 0;border-bottom:1px solid transparent}',
      '.vh-crumbs a:hover,.vh-crumbs a:focus-visible{color:var(--accent-2);border-bottom-color:rgba(0,212,232,.55);outline:none}',
      '.vh-crumbs .sep{opacity:.5;font-size:.72rem}',
      '.vh-crumbs .cur{color:var(--text);font-weight:800;max-width:24ch;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.vh-crumb-back{display:inline-flex;align-items:center;gap:6px;margin:0 0 14px;font-size:.8rem;font-weight:800;color:var(--accent-2);text-decoration:none;padding:6px 13px;border-radius:999px;border:1px solid rgba(0,212,232,.34);background:rgba(0,212,232,.10)}',
      '.vh-crumb-back:hover,.vh-crumb-back:focus-visible{background:rgba(0,212,232,.20);color:#fff;outline:none}',
      '@media(max-width:640px){.vh-crumbs{font-size:.72rem;gap:4px;margin-bottom:8px}.vh-crumb-back{font-size:.76rem;padding:5px 11px;margin-bottom:12px}}'
    ].join('');
    document.head.appendChild(st);
  }

  /* parts: [{label, href}] — آخر واحد بيتعرض نص (الصفحة اللي انت فيها) */
  function vhCrumbs(parts) {
    ensureCrumbCSS();
    const list = parts.filter(function (p) { return p && p.label; });
    const html = list.map(function (p, i) {
      const last = i === list.length - 1;
      if (last || !p.href) return '<span class="cur"' + (last ? ' aria-current="page"' : '') + '>' + esc(p.label) + '</span>';
      return '<a href="' + esc(p.href) + '">' + esc(p.label) + '</a>';
    });
    return '<nav class="vh-crumbs" aria-label="مسار التنقل">' + html.join('<span class="sep" aria-hidden="true">‹</span>') + '</nav>';
  }

  function vhCrumbBack(href, name) {
    ensureCrumbCSS();
    return '<a class="vh-crumb-back" href="' + esc(href) + '">→ رجوع لـ«' + esc(name) + '»</a>';
  }

  /* رأس صفحة المجال/المرحلة: خبز + سطر رجوع واحد للمستوى اللي فوق */
  function vhFieldHead(f, stepId) {
    const cat = catOf(f.id);
    const parent = parentFieldOf(f.id);
    const mStage = /^stage-(\d+)$/.exec(stepId || '');
    const phase = (mStage && f.phases) ? f.phases[Number(mStage[1])] : null;
    const parts = [{ label: 'كل المجالات', href: '#/' }];
    if (cat) parts.push({ label: cat.name, href: '#/c/' + cat.id });
    if (parent) parts.push({ label: parent.name, href: '#/f/' + parent.id + '/roadmap' });
    parts.push({ label: f.name, href: phase ? '#/f/' + f.id + '/roadmap' : '' });
    if (phase && phase.title) parts.push({ label: phase.title });
    if (phase) return vhCrumbs(parts) + vhCrumbBack('#/f/' + f.id + '/roadmap', f.name);
    if (parent) return vhCrumbs(parts) + vhCrumbBack('#/f/' + parent.id + '/roadmap', parent.name);
    if (cat) return vhCrumbs(parts) + vhCrumbBack('#/c/' + cat.id, cat.name);
    return vhCrumbs(parts);
  }

  /* رأس صفحة المهارة: خبز + سطر رجوع واحد للمجال اللي الزائر جاي منه */
  function vhSkillHead(skill, fromField) {
    const f = fromField ? fieldById(fromField) : null;
    const cat = f ? catOf(f.id) : null;
    const parts = [{ label: 'كل المجالات', href: '#/' }];
    if (cat) parts.push({ label: cat.name, href: '#/c/' + cat.id });
    if (f) parts.push({ label: f.name, href: '#/f/' + f.id + '/roadmap' });
    parts.push({ label: skill.name });
    return vhCrumbs(parts) + (f ? vhCrumbBack('#/f/' + f.id + '/roadmap', f.name) : '');
  }

  function renderSkill(skillId, fromField) {
    if (!skillId) { renderSkillIndex(); return; }
    ensureSkillCSS();
    app.innerHTML = skLoadingHTML();
    skLoad(function (err) {
      /* لو الزائر مشي لصفحة تانية وهو مستني، مانرسمش فوقها */
      if (String(location.hash || '').indexOf('#/skill') !== 0) return;
      if (err) {
        app.innerHTML = skErrorHTML(err.message);
        const b = document.getElementById('vkRetry');
        if (b) b.addEventListener('click', function () { vkRetry(); renderSkill(skillId, fromField); });
        return;
      }
      const skill = SK.byId[skillId];
      if (!skill) { app.innerHTML = skNotFoundHTML(skillId); return; }
      app.innerHTML = skPageHTML(skill, fromField);
      skBindPage(skill, fromField);
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
  }

  /* ---------- #/skill — دليل المهارات ---------- */
  function renderSkillIndex() {
    ensureSkillCSS();
    app.innerHTML = '<div class="wrap vk-wrap">'
      + vhCrumbs([{ label: 'كل المجالات', href: '#/' }, { label: 'دليل المهارات' }])
      + '<header class="vk-head"><span class="vk-kicker">دليل المهارات</span>'
      + '<h1 class="vk-title">كل المهارات</h1>'
      + '<p class="vk-sub" id="vkCount">بنجهّز القايمة…</p></header>'
      + '<div class="vk-search"><input id="vkSearch" type="search" placeholder="دوّر على مهارة… (Python، SQL، Docker)" autocomplete="off" aria-label="بحث في المهارات"></div>'
      + '<div id="vkList" class="vk-list"></div></div>';
    const listEl = document.getElementById('vkList');
    const countEl = document.getElementById('vkCount');
    const input = document.getElementById('vkSearch');
    skLoad(function (err) {
      if (String(location.hash || '').indexOf('#/skill') !== 0) return;
      if (err) { app.innerHTML = skErrorHTML(err.message); const b = document.getElementById('vkRetry'); if (b) b.addEventListener('click', function () { vkRetry(); renderSkillIndex(); }); return; }
      const all = (SK.data.skills || []).slice().sort(function (a, b) { return (b.fields_count || 0) - (a.fields_count || 0) || a.name.localeCompare(b.name); });
      const paint = function () {
        const q = String(input.value || '').trim();
        const hit = !q ? all : VHNorm.filter(all, q, function (s) {
          return [s.name, s.name_en, s.ar].concat(s.aliases || []).join(' ');
        }).items;
        countEl.textContent = q
          ? skNum(hit.length) + ' نتيجة من ' + skNum(all.length) + ' مهارة'
          : skNum(all.length) + ' مهارة في ' + skNum((SK.data.stats && SK.data.stats.fields_with_skills) || 0) + ' مجال';
        const show = hit.slice(0, 90);
        listEl.innerHTML = show.length
          ? show.map(function (s) {
            return '<a class="vk-row" href="#/skill/' + esc(s.id) + '">'
              + '<span class="vkr-name">' + esc(s.name) + '<em>' + esc(s.ar || '') + '</em></span>'
              + '<span class="vkr-pos">' + skFieldsShort(s.fields_count || 1) + '</span>'
              + '</a>';
          }).join('') + (hit.length > show.length ? '<p class="vk-note">بتعرض ' + skNum(show.length) + ' من ' + skNum(hit.length) + ' — اكتب في البحث تضيّق.</p>' : '')
          : '<p class="vk-note">مفيش مهارة بالاسم ده. جرّب كلمة تانية.</p>';
      };
      paint();
      input.addEventListener('input', paint);
      try { input.focus({ preventScroll: true }); } catch (e) {}
    });
  }

  /* ---------- سطر المهارة جوه صفحة المرحلة ----------
     المرحلة بتحتاج تعرف: المهارة دي بتتعلّم فين كمان. البيانات بتتجيب بعد
     أول رسم (مش مع تحميل الصفحة)، ولو الملف مش موجود السطر بيفضل مخفي. */
  function skPhaseLineHTML(fid, pi) {
    const ids = (SK.byPhase[fid + '|' + pi] || []);
    if (!ids.length) return '';
    const list = ids.map(function (id) { return SK.byId[id]; }).filter(Boolean);
    if (!list.length) return '';
    if (list.length === 1) {
      const s = list[0];
      const others = Math.max(0, (s.fields_count || 1) - 1);
      const otherTxt = others === 0 ? '' : others === 1 ? 'مجال واحد تاني' : others === 2 ? 'مجالين تانيين' : (others >= 3 && others <= 10 ? skNum(others) + ' مجالات تانية' : skNum(others) + ' مجال تاني');
      return '<span class="phsl-t">المهارة <b>' + esc(s.name) + '</b> '
        + (others > 0 ? 'موجودة كمان في <b>' + otherTxt + '</b>' : 'مش موجودة في مجال تاني لحد دلوقتي')
        + '</span><a class="phsl-a" href="#/skill/' + esc(s.id) + '?from=' + esc(fid) + '">شوف الكوكبة ←</a>';
    }
    return '<span class="phsl-t">مهارات المرحلة دي بتتكرر في مجالات تانية:</span>'
      + list.slice(0, 4).map(function (s) {
        const others = Math.max(0, (s.fields_count || 1) - 1);
        return '<a class="phsl-chip" href="#/skill/' + esc(s.id) + '?from=' + esc(fid) + '">' + esc(s.name)
          + (others > 0 ? '<i>+' + skFieldsShort(others) + '</i>' : '') + '</a>';
      }).join('');
  }

  function mountPhaseSkills(root, f) {
    const slots = root ? root.querySelectorAll('[data-phskills]') : [];
    if (!slots.length) return;
    ensureSkillCSS();
    let filled = false;
    const fill = function () {
      if (filled) return;
      filled = true;
      if (SK.status !== 'ready') return;
      Array.prototype.forEach.call(slots, function (slot) {
        const parts = String(slot.getAttribute('data-phskills') || '').split(':');
        const html = skPhaseLineHTML(parts[0], parts[1]);
        if (!html) return;
        slot.innerHTML = html;
        slot.hidden = false;
      });
    };
    /* بعد الرسم، وبعد ما الصفحة تبقى ظاهرة — مش بنأخّر تحميل أي حاجة تانية */
    setTimeout(function () { skLoad(function () { fill(); }); }, 250);
  }

  /* ---------- ستايل الصفحة ---------- */
  function ensureSkillCSS() {
    if (document.getElementById('vkCSS')) return;
    const st = document.createElement('style');
    st.id = 'vkCSS';
    st.textContent = [
      '.vk-wrap{padding-top:8px;padding-bottom:56px;max-width:100%}',
      '.vk-top{display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin:0 0 6px}',
      '.vk-top .back{margin:0}',
      '.vk-head{text-align:center;margin:6px auto 14px;max-width:720px}',
      '.vk-kicker{display:inline-block;font-size:.72rem;font-weight:800;letter-spacing:.4px;padding:4px 11px;border-radius:999px;color:#d8ccff;background:rgba(124,58,237,.22);border:1px solid rgba(167,139,250,.38)}',
      '.vk-title{margin:10px 0 6px;font-size:clamp(1.55rem,4.6vw,2.5rem);font-weight:900;line-height:1.25;background:linear-gradient(180deg,#ffffff,#c9bfff);-webkit-background-clip:text;background-clip:text;color:transparent}',
      '.vk-sub{margin:0;font-size:.88rem;line-height:1.8;color:var(--muted)}',
      '.vk-alias{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:8px}',
      '.vk-alias span{font-size:.72rem;padding:3px 9px;border-radius:999px;color:var(--muted);border:1px solid var(--line);background:rgba(255,255,255,.04);font-family:var(--font-mono)}',
      '.vk-ring-card{position:relative;margin:6px auto 0;padding:14px 12px 12px;border-radius:26px;border:1px solid rgba(167,139,250,.26);background:linear-gradient(180deg,rgba(255,255,255,.055),rgba(255,255,255,.015)),radial-gradient(120% 90% at 50% 42%,rgba(124,58,237,.26),rgba(0,212,232,.06) 55%,rgba(6,4,15,.30));box-shadow:0 24px 60px -34px rgba(0,0,0,.95),inset 0 1px 0 rgba(255,255,255,.10);max-width:600px;margin-left:auto;margin-right:auto}',
      '.vk-ring{position:relative;width:min(100%,520px);aspect-ratio:1/1;margin:0 auto;--vk-core:clamp(118px,38%,182px)}',
      '.vk-lines{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}',
      '.vk-lines line{stroke:rgba(167,139,250,.34);stroke-width:1;stroke-dasharray:3 5}',
      '.vk-lines circle{fill:rgba(0,212,232,.55)}',
      '.vk-core{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:var(--vk-core);height:var(--vk-core);border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:12px;text-align:center;box-sizing:border-box;background:radial-gradient(circle at 50% 26%,rgba(167,139,250,.42),rgba(0,212,232,.16) 58%,rgba(9,7,26,.94));border:1px solid rgba(167,139,250,.55);box-shadow:0 0 44px rgba(124,58,237,.45),inset 0 1px 0 rgba(255,255,255,.28);z-index:2}',
      '.vkc-k{font-size:.6rem;font-weight:800;color:#c9bcff;letter-spacing:.3px}',
      '.vkc-name{font-size:clamp(.86rem,2.9vw,1.05rem);font-weight:900;line-height:1.35;color:#fff;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}',
      '.vkc-n{font-size:.66rem;color:var(--muted);font-weight:700}',
      '.vk-node{position:absolute;left:0;top:0;transform:translate(-50%,-50%);width:clamp(78px,23%,112px);box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:3px;padding:7px 6px 6px;border-radius:14px;text-decoration:none;color:var(--text);background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);-webkit-backdrop-filter:blur(12px) saturate(140%);backdrop-filter:blur(12px) saturate(140%);font:inherit;cursor:pointer;z-index:3;animation:vkNodeIn .46s both;animation-delay:var(--vk-delay,0ms);transition:border-color .2s,background .2s,box-shadow .2s}',
      '.vk-node:hover,.vk-node:focus-visible{border-color:rgba(0,212,232,.7);background:rgba(0,212,232,.12);outline:none;box-shadow:0 10px 26px -12px rgba(0,212,232,.7)}',
      '.vkn-name{font-size:.72rem;font-weight:800;line-height:1.3;text-align:center;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;max-width:100%}',
      '.vkn-pos{font-size:.64rem;font-weight:700;color:var(--muted);font-family:var(--font-mono);display:inline-flex;flex-direction:row;gap:2px;align-items:baseline;direction:rtl}',
      '.vkn-pos i,.vkr-pos i{font-style:normal}',
      '.vkn-pos bdi,.vkr-pos bdi{font-style:normal}',
      '.vkn-bar{position:relative;display:block;width:100%;height:3px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden}',
      '.vkn-bar b{position:absolute;top:0;bottom:0;right:0;border-radius:99px;background:linear-gradient(to left,#00d4e8,#a78bfa)}',
      '.vkn-bar u{position:absolute;top:-1px;bottom:-1px;width:2px;background:#4ade80;border-radius:2px}',
      '.vk-node.is-here{border-color:#a78bfa;background:rgba(124,58,237,.28);box-shadow:0 0 0 2px rgba(167,139,250,.22),0 12px 30px -14px rgba(124,58,237,.9)}',
      '.vkn-here{position:absolute;top:-9px;left:50%;transform:translateX(-50%);font-size:.52rem;font-weight:900;white-space:nowrap;padding:1px 7px;border-radius:999px;color:#160a33;background:linear-gradient(180deg,#e9e2ff,#a78bfa)}',
      '.vk-node-more{background:rgba(255,255,255,.03);border-style:dashed;border-color:rgba(167,139,250,.55);color:#d8ccff}',
      '.vk-node-more .vkn-name{font-size:.95rem;font-weight:900;line-height:1}',
      '.vk-node-more.is-open{background:rgba(124,58,237,.22)}',
      '.vk-ring-hint{margin:10px auto 0;max-width:46ch;text-align:center;font-size:.72rem;line-height:1.8;color:var(--muted-2)}',
      '.vk-extra{margin:12px auto 2px;max-width:520px;padding:10px 12px 6px;border-radius:16px;border:1px solid rgba(167,139,250,.28);background:rgba(124,58,237,.10)}',
      '.vk-extra[hidden]{display:none!important}',
      '.vk-extra-h{font-size:.74rem;font-weight:800;color:#d8ccff;margin:0 2px 8px}',
      '.vk-row{display:grid;grid-template-columns:1fr auto;gap:5px 10px;align-items:center;padding:9px 11px;border-radius:12px;text-decoration:none;color:var(--text);border:1px solid var(--line);background:rgba(255,255,255,.03);margin-bottom:6px}',
      '.vk-row:hover{border-color:var(--line-strong);background:rgba(255,255,255,.06)}',
      '.vkr-name{font-size:.8rem;font-weight:700;line-height:1.4}',
      '.vkr-name i{font-style:normal;font-size:.62rem;font-weight:800;color:#160a33;background:#a78bfa;padding:1px 6px;border-radius:999px;margin-right:4px}',
      '.vkr-name em{font-style:normal;font-size:.68rem;color:var(--muted-2);margin-right:6px}',
      '.vkr-pos{font-size:.68rem;font-weight:700;color:var(--muted);font-family:var(--font-mono);display:inline-flex;gap:2px;direction:rtl}',
      '.vkr-bar{grid-column:1/-1;height:3px;border-radius:99px;background:rgba(255,255,255,.10);position:relative;overflow:hidden}',
      '.vkr-bar b{position:absolute;top:0;bottom:0;right:0;background:linear-gradient(to left,#00d4e8,#a78bfa);border-radius:99px}',
      '.vk-row.is-here{border-color:rgba(167,139,250,.55);background:rgba(124,58,237,.16)}',
      '.vk-block{max-width:720px;margin:22px auto 0}',
      '.vk-block-h{display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:8px}',
      '.vk-block-h h2{margin:0;font-size:1rem;font-weight:900;color:var(--text)}',
      '.vk-block-a{font-size:.74rem;font-weight:700;color:var(--accent-2);text-decoration:none}',
      '.vk-block-p{margin:0 0 10px;font-size:.8rem;line-height:1.85;color:var(--muted)}',
      '.vk-block-p b{color:var(--text)}',
      '.vk-steps{display:flex;align-items:stretch;gap:6px;overflow-x:auto;padding:2px 2px 10px;scrollbar-width:thin}',
      '.vk-step{flex:0 0 auto;min-width:118px;max-width:176px;display:flex;flex-direction:column;gap:4px;padding:10px 11px;border-radius:14px;text-decoration:none;color:var(--text);border:1px solid var(--line);background:rgba(255,255,255,.035)}',
      '.vk-step:hover{border-color:var(--line-strong);background:rgba(255,255,255,.07)}',
      '.vk-step.is-target{border-color:rgba(0,212,232,.55);background:rgba(0,212,232,.10);box-shadow:0 0 0 1px rgba(0,212,232,.18)}',
      '.vks-n{width:20px;height:20px;display:grid;place-items:center;border-radius:7px;font-size:.64rem;font-weight:900;color:#0b0a18;background:linear-gradient(180deg,#fff,#c9d4e6)}',
      '.vks-t{font-size:.76rem;font-weight:700;line-height:1.5}',
      '.vks-b{font-size:.6rem;font-weight:800;color:#7ff0ff}',
      '.vks-arrow{align-self:center;color:var(--muted-2);font-size:.85rem}',
      '.vk-chips{display:flex;flex-wrap:wrap;gap:8px}',
      '.vk-chip{display:inline-flex;align-items:center;gap:6px;font-size:.78rem;font-weight:700;padding:7px 12px;border-radius:999px;text-decoration:none;color:var(--text);border:1px solid var(--line);background:rgba(255,255,255,.04)}',
      '.vk-chip:hover{border-color:rgba(0,212,232,.55);background:rgba(0,212,232,.10)}',
      '.vk-chip i{font-style:normal;font-size:.64rem;color:var(--muted);font-weight:700}',
      '.vk-chips-c{justify-content:center;margin:12px 0}',
      '.vk-note{max-width:720px;margin:20px auto 0;font-size:.72rem;line-height:1.8;color:var(--muted-2);text-align:center}',
      '.vk-more{margin:14px auto 0;max-width:720px;text-align:center}',
      '.vk-more a{display:inline-flex;align-items:center;gap:6px;font-size:.82rem;font-weight:800;color:var(--accent-2);text-decoration:none;padding:8px 16px;border-radius:999px;border:1px solid var(--line);background:rgba(255,255,255,.04)}',
      '.vk-more a:hover,.vk-more a:focus-visible{border-color:rgba(0,212,232,.55);background:rgba(0,212,232,.10);outline:none}',
      '.vk-search{max-width:560px;margin:0 auto 14px}',
      '.vk-search input{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:14px;border:1px solid var(--line);background:rgba(0,0,0,.28);color:var(--text);font:inherit;font-size:.9rem}',
      '.vk-search input:focus{outline:none;border-color:var(--accent)}',
      '.vk-list{max-width:620px;margin:0 auto}',
      '.vk-state{max-width:520px;margin:40px auto;padding:26px 20px;border-radius:22px;border:1px solid var(--line);background:rgba(255,255,255,.04);display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}',
      '.vk-state b{font-size:1rem;color:var(--text)}',
      '.vk-state span{font-size:.82rem;color:var(--muted);line-height:1.8}',
      '.vk-state p{margin:6px 0 0;font-size:.78rem;color:var(--muted-2);line-height:1.8}',
      '.vk-state.is-bad{border-color:rgba(239,71,111,.4);background:rgba(239,71,111,.07)}',
      '.vk-state-btns{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:12px}',
      '.vk-btn{display:inline-flex;align-items:center;justify-content:center;padding:10px 18px;border-radius:12px;border:0;font:inherit;font-size:.82rem;font-weight:800;text-decoration:none;color:#0b0a18;background:linear-gradient(180deg,#fff,#c9d4e6);cursor:pointer}',
      '.vk-btn.ghost{color:var(--text);background:rgba(255,255,255,.07);border:1px solid var(--line)}',
      '.vk-spin{width:26px;height:26px;border-radius:50%;border:2px solid rgba(167,139,250,.3);border-top-color:#a78bfa;animation:vkSpin .8s linear infinite}',
      '@keyframes vkSpin{to{transform:rotate(360deg)}}',
      '@keyframes vkNodeIn{from{opacity:0;transform:translate(-50%,-50%) scale(.82)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}',
      '.ph-skill-line{margin:8px 2px 12px;padding:9px 12px;border-radius:13px;border:1px dashed rgba(167,139,250,.42);background:rgba(124,58,237,.10);display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:.78rem;line-height:1.7;color:var(--muted)}',
      '.ph-skill-line[hidden]{display:none!important}',
      '.phsl-t b{color:var(--text)}',
      '.phsl-a{font-size:.76rem;font-weight:800;color:#c4b5fd;text-decoration:none;white-space:nowrap}',
      '.phsl-a:hover{color:#fff}',
      '.phsl-chip{display:inline-flex;align-items:center;gap:5px;font-size:.72rem;font-weight:700;padding:4px 9px;border-radius:999px;text-decoration:none;color:var(--text);border:1px solid rgba(167,139,250,.35);background:rgba(124,58,237,.16)}',
      '.phsl-chip:hover{border-color:rgba(167,139,250,.7)}',
      '.phsl-chip i{font-style:normal;font-size:.62rem;color:var(--muted);font-weight:700}',
      '@media(max-width:520px){.vk-ring-card{padding:12px 8px 10px;border-radius:20px}.vk-node{width:clamp(74px,22%,94px);padding:6px 5px 5px;border-radius:12px}.vkn-name{font-size:.66rem}.vkn-pos{font-size:.58rem}.vk-head{margin-bottom:10px}.vk-block{margin-top:18px}.vk-step{min-width:104px}}',
      '@media(prefers-reduced-motion:reduce){.vk-node{animation:none}.vk-spin{animation:none}}'
    ].join('\n');
    document.head.appendChild(st);
  }

  window.addEventListener('hashchange', route);
  window.addEventListener('hashchange', function () { setTimeout(updateFollowBadge, 0); });
  loadCyberTools();
  loadCyberAssets();

  document.addEventListener('DOMContentLoaded', () => {
    sxInit();
    (function addQuickNav() {
      /* الروابط دي بقت جوه منيو «المزيد» في الشريط؛ لو المنيو مش موجودة
         (نسخة قديمة من index.html) بنرجع نحطها في الشريط نفسه. */
      const more = document.getElementById('navMore');
      const nav = document.querySelector('.topbar-nav');
      if (!more && !nav) return;
      if (document.getElementById('navQR')) return;
      const host = more || nav;
      const plan = host.querySelector('a[href="#/plan"]');
      const a = document.createElement('a');
      a.id = 'navQR'; a.href = '#/quickrefs'; a.textContent = 'مراجع سريعة';
      host.insertBefore(a, plan || null);
      const am = document.createElement('a');
      am.id = 'navMemes'; am.href = '#/memes'; am.textContent = 'ميمز المبرمجين';
      host.insertBefore(am, plan || null);
    })();
    ensurePWAHead();
    if (window.VHAuth) { try { VHAuth.init(); } catch (e) {} }
    registerSW();
    buildMoreMenu();
    vhNavInit();
    buildAIFab();
    route();
    /* تابع مجال: الشارة بتتحدّث بدري، والمقارنة بعد أول رسم (idle) */
    updateFollowBadge();
    scheduleFollowCheck();
    /* وضع التركيز: لو المستخدم قفل الصفحة وهو جواه، بيرجع لنفس الخطوة */
    setTimeout(function () { try { sxFocusRestore(false); } catch (e) {} }, 220);
  });

  /* شغّل الإنترو (مرة واحدة، بيحترم reduce-motion) */
  try { vhIntroOnce(); } catch (e) {}
})();

/* ===== كمّل بـ… — شبكة اقتراح المجالات اللي بعدها (ديسمبر ٢٠٢٦) ===== */
(function () {
  'use strict';
  var CAT = {"computerbasics": "tech", "programming": "tech", "algs": "tech", "langs": "tech", "mobile": "tech", "backend": "tech", "databases": "tech", "nextjs": "tech", "laravel": "tech", "apidesign": "tech", "sysdesign": "tech", "devops": "tech", "opensource": "tech", "cyber": "tech", "bugbounty": "tech", "networks": "tech", "os": "tech", "ctf": "tech", "ai": "tech", "ml": "tech", "data": "tech", "prompt": "tech", "claude": "tech", "aidev": "tech", "automation": "tech", "seo": "tech", "vibe": "tech", "cloud": "tech", "qa": "tech", "iot": "tech", "blockchain": "tech", "print3d": "tech", "raspberry": "tech", "phonerepair": "tech", "drones": "tech", "engineer": "trades", "doctor": "trades", "law": "trades", "teacher": "trades", "aviation": "trades", "tailoring": "trades", "farmer": "trades", "plumber": "trades", "carpenter": "trades", "merchant": "trades", "employee": "trades", "fitpro": "trades", "electrician": "trades", "psychology": "trades", "solar": "trades", "automech": "trades", "hvac": "trades", "hospitality": "trades", "beauty": "trades", "welding": "trades", "hse": "trades", "graphic": "creative", "visual": "creative", "uiux": "creative", "photography": "creative", "motion": "creative", "editing": "creative", "photoedit": "creative", "drawing": "creative", "art3d": "creative", "music": "creative", "writing": "creative", "interior": "creative", "fashion": "creative", "student": "study", "business": "study", "marketing": "study", "freelance": "study", "softskills": "study", "languages": "study", "dialects": "study", "linkedin": "study", "office": "study", "accounting": "study", "pm": "study", "sales": "study", "product": "study", "science": "study", "admissions": "study", "hr": "study", "translation": "study", "ecommerce": "study", "crm": "study", "logistics": "study", "games": "fun", "anime": "fun", "cooking": "fun", "fitness": "fun", "sport": "fun", "skills": "fun", "islam": "islam"};
  var CURATED = {
    computerbasics: ['programming', 'networks', 'cyber'],
    programming: ['algs', 'backend', 'opensource'],
    langs: ['programming', 'backend', 'mobile'],
    algs: ['sysdesign', 'bugbounty', 'programming'],
    backend: ['databases', 'apidesign', 'devops'],
    databases: ['backend', 'sysdesign', 'devops'],
    devops: ['networks', 'cyber', 'sysdesign'],
    networks: ['cyber', 'devops', 'os'],
    cyber: ['bugbounty', 'networks', 'os'],
    bugbounty: ['cyber', 'webdev', 'apidesign'],
    sysdesign: ['backend', 'devops', 'databases'],
    webdev: ['programming', 'nextjs', 'apidesign'],
    nextjs: ['backend', 'apidesign', 'devops'],
    ai: ['aidev', 'ml', 'data'],
    ml: ['data', 'aidev', 'ai'],
    data: ['ml', 'aidev', 'python'],
    aidev: ['ai', 'apidesign', 'nextjs'],
    graphic: ['motion', 'uiux', 'photoedit'],
    motion: ['graphic', 'video', 'art3d'],
    photoedit: ['graphic', 'video', 'motion'],
    cooking: ['beauty', 'business', 'nutrition'],
    business: ['pm', 'marketing', 'finance'],
    pm: ['business', 'sysdesign', 'marketing'],
    'med-family': ['med-internal', 'med-surg', 'nutrition'],
    'med-internal': ['med-surg', 'med-anes-er', 'med-family'],
    engineer: ['eng-civil', 'eng-mech', 'eng-elec']
  };
  function arNum(n){ return String(n).replace(/[0-9]/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function build(f) {
    var out = [], seen = {};
    seen[f.id] = 1;
    (CURATED[f.id] || []).forEach(function (id) { if (!seen[id]) { seen[id] = 1; out.push(id); } });
    var cat = CAT[f.id];
    if (cat) {
      (window.VOLTHUB_DATA.fields || []).forEach(function (g) {
        if (out.length >= 4) return;
        if (g.id === f.id || g.soon || seen[g.id]) return;
        if (CAT[g.id] === cat) { seen[g.id] = 1; out.push(g.id); }
      });
    }
    return out.slice(0, 4).map(function (id) {
      return window.VOLTHUB_DATA.fields.filter(function (g) { return g.id === id; })[0];
    }).filter(Boolean);
  }
  function paint() {
    var m = location.hash.match(/^#\/f\/([A-Za-z0-9_-]+)/);
    if (!m) return;
    var f = (window.VOLTHUB_DATA.fields || []).filter(function (g) { return g.id === m[1]; })[0];
    if (!f) return;
    var app = document.getElementById('app');
    if (!app || document.getElementById('vhNext')) return;
    var list = build(f);
    if (!list.length) return;
    var box = document.createElement('section');
    box.id = 'vhNext';
    box.className = 'vh-next';
    box.innerHTML = '<h3 class="vn-title">كمّل بـ…</h3>' +
      '<p class="vn-sub">مجالات بتكمّل بعض — اللي بيخلص «' + f.name + '» بيلاقي نفسه محتاجهم.</p>' +
      '<div class="vn-grid">' + list.map(function (g) {
        var n = (g.phases || []).length;
        return '<a class="vn-card" href="#/f/' + g.id + '/roadmap">' +
          '<b>' + g.name + '</b>' +
          '<i>' + (g.en || '') + '</i>' +
          '<span>' + (g.tagline || '') + '</span>' +
          '<em>' + arNum(n) + ' مرحلة</em>' +
          '</a>';
      }).join('') + '</div>';
    app.appendChild(box);
  }

  /* ---------- favicon / أيقونة التطبيق: نفس السلكة الكروم على مربع كحلي ---------- */
  (function vhFavicon() {
    if (document.querySelector('link[data-vh-fav]') || document.querySelector('link[rel="icon"]')) return;
    const add = function (rel, href, extra) {
      const l = document.createElement('link');
      l.rel = rel;
      l.href = href;
      l.setAttribute('data-vh-fav', '1');
      if (extra) Object.keys(extra).forEach(function (k) { l.setAttribute(k, extra[k]); });
      document.head.appendChild(l);
    };
    add('icon', 'icons/favicon.svg', { type: 'image/svg+xml' });
    add('icon', 'icons/favicon-32.png', { type: 'image/png', sizes: '32x32' });
    add('apple-touch-icon', 'icons/favicon-180.png', { sizes: '180x180' });
  })();
  window.addEventListener('hashchange', function () { setTimeout(paint, 60); });
  window.addEventListener('load', function () { setTimeout(paint, 200); });
})();
/* ============================================================
   مركز الإشعارات — جرس + عدّاد + مركز (٢١ ديسمبر ٢٠٢٦ · تحديث ٢٧ ديسمبر)
   ------------------------------------------------------------
   • المصادر (تلاتة، وبيتجمعوا في قايمة واحدة):
     ١) إشعارات الأدمن اليدوية — جدول push_notifications في Supabase.
     ٢) فيد «جديد في فولتهب» — ملف assets/updates.json في الريبو، سطر لكل
        تحديث. بيتقرا من الشبكة على طول (زي cyber-news.json)، فإضافة سطر
        بتوصل للناس من غير أي حاجة من الأدمن ومن غير نسخة جديدة من الموقع.
     ٣) تنبيهات محلية من تقدم المستخدم نفسه (خطة النهاردة · مرحلة واقفة).
   • البانل: تابين — «الإشعارات» و«الشارات».
     الإشعارات: شرائح تصنيف بعدّادات (الكل · تحديثات المنصة · محتوى جديد ·
     فرص وأخبار · تذكيرات · شهادات · الإدارة)، والقايمة متجمّعة باليوم
     (النهاردة · امبارح · آخر ٧ أيام · أقدم)، وكل إشعار معاه زرار فعله
     (افتح) بيروح للصفحة اللي بتخصه. اللي لسه مقروءش عليه شارة «جديد».
     الشارات: مركز شارات من تقدمك الحقيقي (VHIdentity) — المستوى والخبرة
     والستريك، شاراتك، واللي على الطريق بخط تقدم لكل واحدة.
   • المقروء محفوظ على الجهاز في volthub.notifications.v1 بمفتاح لكل إشعار
     (ومنها الفيد)، فمفيش كتابة على السيرفر.
   • الكود ده قسم جوه app.js (قاعدة أمرو: app.js ملف واحد منظم بأقسام)،
     ومش بيلزمه ملف CSS جديد: الستايل بيتحقن من هنا في
     <style id="vh-notif-css"> بنفس هوية VoltHub.
   ============================================================ */
(function () {
  'use strict';

  var CFG = window.VOLTHUB_SB || {};
  var SB_URL = String(CFG.url || '').replace(/\/+$/, '');
  var SB_KEY = CFG.anonKey || '';
  var TABLE = 'push_notifications';
  var SESSION_KEY = 'volthub.auth.v1';
  var K_NOTIF = 'volthub.notifications.v1';
  var K_PLAN = 'volthub.plan.v1';
  var K_DATES = 'volthub.roadmaps.dates.v1';
  var K_PROGRESS = 'volthub.roadmaps.progress.v1';
  var FEED_URL = 'assets/updates.json';
  var LIMIT = 60;
  var REFRESH_MS = 60000;

  /* ---------- أدوات صغيرة ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var p = JSON.parse(raw);
      if (p && typeof p === 'object' && p.__volthub === 2) p = p.data;
      return p == null ? fallback : p;
    } catch (e) { return fallback; }
  }
  function writeJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch (e) { return false; }
  }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function ymd(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function dayStart(ts) { var d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); }

  /* ---------- الحالة ---------- */
  var store = readJSON(K_NOTIF, null);
  if (!store || typeof store !== 'object' || Array.isArray(store)) store = {};
  store.seen = (store.seen && typeof store.seen === 'object' && !Array.isArray(store.seen)) ? store.seen : {};
  store.cache = Array.isArray(store.cache) ? store.cache : [];
  store.fetched = +store.fetched || 0;
  store.mode = store.mode === 'server' ? 'server' : 'local';
  store.feed = Array.isArray(store.feed) ? store.feed : [];
  store.feedAt = +store.feedAt || 0;
  store.feedMode = store.feedMode === 'server' ? 'server' : 'local';

  var open = false;
  var busy = false;
  var lastError = 0;
  var feedError = 0;
  var tab = 'feed';       /* feed | badges */
  var cat = 'all';        /* تصنيف مختار */

  /* ---------- الأنواع والتصنيفات ---------- */
  var TYPES = {
    update: { label: 'تحديثات المنصة', tone: 'cyan', icon: 'spark' },
    admin: { label: 'رسالة من الإدارة', tone: 'violet', icon: 'mail' },
    content: { label: 'محتوى جديد', tone: 'violet', icon: 'layers' },
    news: { label: 'فرص وأخبار', tone: 'amber', icon: 'star' },
    plan: { label: 'خطة', tone: 'rose', icon: 'cal' },
    cert: { label: 'شهادة', tone: 'green', icon: 'award' },
    stalled: { label: 'تذكير', tone: 'rose', icon: 'pause' },
    other: { label: 'إشعار', tone: 'cyan', icon: 'bell' }
  };
  /* شرائح الفلترة بالترتيب. كل شريحة بتجمع أكتر من نوع لو لازم. */
  var CATS = [
    { id: 'all', label: 'الكل', types: null },
    { id: 'update', label: 'تحديثات المنصة', types: ['update'] },
    { id: 'content', label: 'محتوى جديد', types: ['content'] },
    { id: 'news', label: 'فرص وأخبار', types: ['news'] },
    { id: 'plan', label: 'تذكيرات', types: ['plan', 'stalled'] },
    { id: 'cert', label: 'شهادات', types: ['cert'] },
    { id: 'admin', label: 'الإدارة', types: ['admin'] }
  ];
  var ALIASES = {
    update: ['update', 'feature', 'release', 'changelog', 'whatsnew', 'whats_new', 'platform', 'tool', 'fix'],
    admin: ['admin', 'announcement', 'broadcast', 'notice', 'system_message'],
    content: ['content', 'new_content', 'newcontent', 'field', 'roadmap', 'stage', 'step', 'course', 'material'],
    news: ['news', 'opportunity', 'opportunities', 'job', 'jobs', 'event', 'events', 'report', 'cyber', 'grant'],
    plan: ['plan', 'daily', 'today', 'schedule', 'reminder', 'streak'],
    cert: ['cert', 'certificate', 'certificate_approved', 'cert_approved', 'approval', 'approved'],
    stalled: ['stalled', 'idle', 'inactive', 'stuck', 'followup', 'follow_up', 'paused']
  };
  function typeOf(raw) {
    var s = String(raw == null ? '' : raw).toLowerCase().replace(/[\s\-]+/g, '_');
    if (!s) return 'other';
    var k;
    for (k in ALIASES) { if (ALIASES[k].indexOf(s) !== -1) return k; }
    for (k in ALIASES) { if (s.indexOf(k) !== -1) return k; }
    return 'other';
  }
  function catOf(n) {
    var t = n && n.type;
    for (var i = 0; i < CATS.length; i++) {
      var c = CATS[i];
      if (c.types && c.types.indexOf(t) !== -1) return c.id;
    }
    return 'other';
  }

  /* ---------- تطبيع صف السيرفر ---------- */
  function pick(row, names) {
    for (var i = 0; i < names.length; i++) {
      var v = row[names[i]];
      if (v !== undefined && v !== null && String(v).trim() !== '') return v;
    }
    return '';
  }
  function normRow(row, uid) {
    if (!row || typeof row !== 'object') return null;
    var id = String(pick(row, ['id', 'notification_id', 'uuid', 'key', 'code']) || '');
    if (!id) return null;
    var owner = String(pick(row, ['user_id', 'uid', 'recipient', 'recipient_id', 'to_user']) || '');
    /* إشعار مربوط بمستخدم تاني مايتعرضش؛ الإشعار العام (من غير user_id) بيتعرض للكل */
    if (owner && owner !== uid) return null;
    var when = pick(row, ['created_at', 'inserted_at', 'sent_at', 'ts', 'time', 'date', 'published_at']);
    var ts = when ? Date.parse(when) : NaN;
    if (!isFinite(ts)) ts = 0;
    return {
      id: id,
      type: typeOf(pick(row, ['type', 'kind', 'category', 'topic', 'channel'])),
      title: String(pick(row, ['title', 'heading', 'subject', 'name']) || 'إشعار'),
      body: String(pick(row, ['body', 'message', 'text', 'desc', 'description', 'content', 'detail']) || ''),
      url: String(pick(row, ['url', 'link', 'href', 'path', 'target']) || ''),
      ts: ts,
      src: 'admin',
      local: false
    };
  }

  /* ---------- تطبيع سطر الفيد ---------- */
  function normFeed(e) {
    if (!e || typeof e !== 'object') return null;
    var id = String(e.id || e.v || e.version || '').trim();
    if (!id) return null;
    var ts = Date.parse(e.date || e.ts || e.at || '') || 0;
    var kind = String(e.kind || e.type || '').toLowerCase();
    var type;
    if (kind === 'content' || kind === 'course' || kind === 'stage' || kind === 'field') type = 'content';
    else if (kind === 'news' || kind === 'opportunity') type = 'news';
    else if (kind === 'cert' || kind === 'certificate') type = 'cert';
    else if (kind === 'update' || kind === 'feature' || kind === 'tool' || kind === 'fix') type = 'update';
    else type = typeOf(kind);
    return {
      id: 'feed:' + id,
      type: type,
      title: String(e.title || e.name || 'تحديث جديد'),
      body: String(e.body || e.desc || e.text || ''),
      url: String(e.url || e.link || ''),
      ts: ts,
      src: 'feed',
      local: false
    };
  }
  function feedFetch() {
    if (!navigator.onLine) return Promise.reject(new Error('offline'));
    return fetch(FEED_URL, { cache: 'no-store', credentials: 'same-origin' }).then(function (r) {
      if (!r.ok) { var e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
      return r.json();
    }).then(function (data) {
      var raw = Array.isArray(data) ? data : (data && Array.isArray(data.updates) ? data.updates : []);
      var out = [];
      raw.forEach(function (e) { var n = normFeed(e); if (n) out.push(n); });
      out.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
      return out.slice(0, 40);
    });
  }

  /* ---------- إشعارات محلية من حالة المستخدم ---------- */
  function fields() { return (window.VOLTHUB_DATA && window.VOLTHUB_DATA.fields) || []; }
  function fieldById(id) {
    var list = fields();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function planItem() {
    var plan = readJSON(K_PLAN, null);
    if (!plan || !plan.fieldId || !Array.isArray(plan.days)) return null;
    var today = ymd(new Date());
    var day = null;
    for (var i = 0; i < plan.days.length; i++) if (plan.days[i] && plan.days[i].date === today) { day = plan.days[i]; break; }
    if (!day || !Array.isArray(day.steps) || !day.steps.length) return null;
    var prog = readJSON(K_PROGRESS, {}) || {};
    var mine = prog[plan.fieldId] || {};
    var left = day.steps.filter(function (s) { return s && s.stepId && !mine[s.stepId]; });
    if (!left.length) return null;
    var mins = left.reduce(function (n, s) { return n + (+s.minutes || 0); }, 0);
    var f = fieldById(plan.fieldId);
    var n = left.length;
    var stepsTxt = n === 1 ? 'خطوة واحدة' : n === 2 ? 'خطوتين' : (n <= 10 ? n + ' خطوات' : n + ' خطوة');
    return {
      id: 'local:plan:' + today + ':' + plan.fieldId,
      type: 'plan',
      title: 'خطة النهاردة',
      body: stepsTxt + ' في مسار ' + (f ? f.name : plan.fieldId) + (mins ? ' · حوالي ' + mins + ' دقيقة' : ''),
      url: '#/plan',
      ts: Date.now(),
      src: 'local',
      local: true
    };
  }
  function stalledItems() {
    var dates = readJSON(K_DATES, {}) || {};
    var prog = readJSON(K_PROGRESS, {}) || {};
    var phases = dates.phases || {};
    var out = [];
    Object.keys(phases).forEach(function (fid) {
      var f = fieldById(fid);
      if (!f || !Array.isArray(f.phases)) return;
      var mine = prog[fid] || {};
      Object.keys(phases[fid] || {}).forEach(function (idx) {
        var rec = phases[fid][idx] || {};
        if (!rec.started_at || rec.finished_at) return;
        var days = Math.floor((Date.now() - rec.started_at) / 86400000);
        if (days < 7) return;
        var ph = f.phases[+idx];
        if (!ph) return;
        var steps = ph.steps || [];
        var done = steps.filter(function (s) { return mine[s.id]; }).length;
        if (steps.length && done === steps.length) return;
        out.push({
          id: 'local:stalled:' + fid + ':' + idx + ':' + new Date(rec.started_at).toISOString().slice(0, 10),
          type: 'stalled',
          title: 'مرحلة واقفة من ' + days + ' يوم',
          body: '«' + (ph.title || 'مرحلة') + '» في مسار ' + f.name + (steps.length ? ' · ' + done + '/' + steps.length + ' خطوة' : ''),
          url: '#/f/' + fid + '/roadmap',
          ts: rec.started_at,
          src: 'local',
          local: true,
          days: days
        });
      });
    });
    out.sort(function (a, b) { return b.days - a.days; });
    return out.slice(0, 2);
  }
  function localItems() {
    var list = [];
    try { var p = planItem(); if (p) list.push(p); } catch (e) {}
    try { list = list.concat(stalledItems()); } catch (e) {}
    return list;
  }
  function allItems() {
    var list = (store.cache || []).concat(store.feed || []).concat(localItems());
    list.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    return list.slice(0, LIMIT);
  }
  function filtered(list) {
    if (cat === 'all') return list;
    return list.filter(function (n) { return catOf(n) === cat; });
  }
  function countIn(list, id) {
    if (id === 'all') return list.length;
    return list.filter(function (n) { return catOf(n) === id; }).length;
  }
  function unread(list) {
    return (list || allItems()).filter(function (n) { return n && n.id && !store.seen[n.id]; }).length;
  }

  /* ---------- السيرفر ---------- */
  function session() {
    try {
      var s = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
      return s && s.access_token ? s : null;
    } catch (e) { return null; }
  }
  function uid() {
    var s = session();
    return (s && s.user && s.user.id) ? s.user.id : '';
  }
  function sbFetch() {
    if (!SB_URL || !SB_KEY) return Promise.reject(new Error('no-config'));
    if (!navigator.onLine) return Promise.reject(new Error('offline'));
    var s = session();
    var token = (s && s.access_token) ? s.access_token : SB_KEY;
    var url = SB_URL + '/rest/v1/' + TABLE + '?select=*&order=created_at.desc&limit=' + LIMIT;
    return fetch(url, {
      headers: { apikey: SB_KEY, Authorization: 'Bearer ' + token, Accept: 'application/json' },
      cache: 'no-store'
    }).then(function (r) {
      if (!r.ok) { var e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
      return r.json();
    }).then(function (data) {
      if (Array.isArray(data)) return data;
      if (data && Array.isArray(data.rows)) return data.rows;
      return [];
    });
  }
  function refresh(force) {
    if (busy) return Promise.resolve();
    var now = Date.now();
    if (!force && now - store.fetched < REFRESH_MS) { paint(); return Promise.resolve(); }
    busy = true; lastError = 0; feedError = 0; paint();

    /* الأدمن */
    var adminP = sbFetch().then(function (rows) {
      var me = uid();
      var list = [];
      rows.forEach(function (row) { var n = normRow(row, me); if (n) list.push(n); });
      list.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
      store.cache = list.slice(0, LIMIT);
      store.fetched = Date.now();
      store.mode = 'server';
    }).catch(function (e) {
      lastError = (e && e.status) || 0;
      store.mode = 'local';
    });

    /* فيد «جديد في فولتهب» */
    var feedP = feedFetch().then(function (list) {
      store.feed = list;
      store.feedAt = Date.now();
      store.feedMode = 'server';
    }).catch(function (e) {
      feedError = (e && e.status) || -1;
      store.feedMode = 'local';
    });

    return Promise.all([adminP, feedP]).then(function () {
      busy = false;
      writeJSON(K_NOTIF, store);   /* بنفتكر آخر وضع عشان البانل يفضل ثابت بعد الريفريش */
      paint();
    });
  }

  /* ---------- أيقونات (نفس ستايل أيقونات الهيدر: خط 1.7) ---------- */
  var P = {
    bell: '<path d="M12 4.2a5.4 5.4 0 0 0-5.4 5.4c0 4.2-1.6 5.6-1.6 5.6h14s-1.6-1.4-1.6-5.6A5.4 5.4 0 0 0 12 4.2z"/><path d="M10 18.4a2.2 2.2 0 0 0 4 0"/>',
    layers: '<path d="M12 3.8 4.4 8 12 12.2 19.6 8z"/><path d="M4.4 12.4 12 16.6l7.6-4.2M4.4 16.6 12 20.8l7.6-4.2"/>',
    spark: '<path d="M12 3.8l1.9 5.1 5.1 1.9-5.1 1.9L12 17.8l-1.9-5.1L5 10.8l5.1-1.9z"/><path d="M18.4 16.4l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
    cal: '<rect x="3.8" y="5.4" width="16.4" height="15" rx="3"/><path d="M8.2 3.4v3.6M15.8 3.4v3.6M3.8 10.2h16.4"/><path d="M8.4 14.4h2M13.6 14.4h2"/>',
    award: '<circle cx="12" cy="9.4" r="4.6"/><path d="M8.6 13.4 7.2 20.6l4.8-2.2 4.8 2.2-1.4-7.2"/>',
    pause: '<circle cx="12" cy="12" r="8.2"/><path d="M10.2 9.4v5.2M13.8 9.4v5.2"/>',
    mail: '<rect x="3.6" y="5.8" width="16.8" height="12.4" rx="3"/><path d="M4.2 7.4 12 13l7.8-5.6"/>',
    check: '<path d="M5 12.6l4.4 4.2L19 6.6"/>',
    x: '<path d="M6.4 6.4l11.2 11.2M17.6 6.4 6.4 17.6"/>',
    star: '<path d="M12 3.6l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9-5.3-2.9-5.3 2.9 1.1-5.9L3.5 9.8l5.9-.8z"/>',
    flame: '<path d="M12 3.6c3.2 3.1 5.4 5.6 5.4 8.6a5.4 5.4 0 1 1-10.8 0c0-1.6.7-2.9 1.9-4.2.4 1 1 1.7 1.8 2 .1-2.2.6-4.3 1.7-6.4z"/>',
    medal: '<circle cx="12" cy="9.6" r="4.4"/><path d="M8.8 13.4 7.4 20.4l4.6-2.1 4.6 2.1-1.4-7"/>',
    bolt: '<path d="M13 2.8 5.6 13.2h5L10.4 21l7.4-10.4h-5z"/>',
    arrow: '<path d="M19 12H6.4M11.6 6.4 6 12l5.6 5.6"/>'
  };
  function svg(name, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[name] || P.bell) + '</svg>';
  }

  /* ---------- الوقت ---------- */
  function relTime(ts) {
    if (!ts) return '';
    var diff = Date.now() - ts;
    if (diff < 0) diff = 0;
    var m = Math.floor(diff / 60000);
    if (m < 1) return 'الآن';
    if (m < 60) return 'من ' + m + ' دقيقة';
    var h = Math.floor(m / 60);
    if (h < 24) return 'من ' + h + ' ساعة';
    var d = Math.floor(h / 24);
    if (d === 1) return 'امبارح';
    if (d < 7) return 'من ' + d + ' أيام';
    var dt = new Date(ts);
    return dt.getDate() + '/' + (dt.getMonth() + 1) + '/' + String(dt.getFullYear()).slice(2);
  }
  function fullTime(ts) {
    if (!ts) return '';
    var d = new Date(ts);
    return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear() + ' · ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function bucketOf(ts) {
    if (!ts) return 'older';
    var today = dayStart(Date.now());
    var d = dayStart(ts);
    if (d >= today) return 'today';
    if (d >= today - 86400000) return 'yesterday';
    if (d >= today - 6 * 86400000) return 'week';
    return 'older';
  }
  var BUCKETS = [
    { id: 'today', label: 'النهاردة' },
    { id: 'yesterday', label: 'امبارح' },
    { id: 'week', label: 'آخر ٧ أيام' },
    { id: 'older', label: 'أقدم' }
  ];

  /* ---------- الـDOM ---------- */
  var bell = null, panel = null, listEl = null, subEl = null, footEl = null, allBtn = null,
      tabsEl = null, chipsEl = null;

  function css() {
    if (document.getElementById('vh-notif-css')) return;
    var st = document.createElement('style');
    st.id = 'vh-notif-css';
    st.textContent = [
      '.vhx-bell{position:relative;flex:0 0 auto;width:38px;height:38px;display:grid;place-items:center;',
      'border-radius:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.10);',
      'color:#e9e4ff;cursor:pointer;padding:0;transition:background .16s,border-color .16s,color .16s}',
      '.vhx-bell:hover{background:rgba(124,58,237,.28);border-color:rgba(167,139,250,.5);color:#fff}',
      '.vhx-bell[aria-expanded="true"]{background:rgba(124,58,237,.42);border-color:rgba(167,139,250,.6);color:#fff}',
      '.vhx-bell svg{width:19px;height:19px}',
      '.vhx-bell-badge{position:absolute;top:-5px;inset-inline-end:-5px;min-width:18px;height:18px;padding:0 5px;',
      'border-radius:9px;background:linear-gradient(145deg,#f43f5e,#a21caf);color:#fff;font-size:10.5px;font-weight:800;',
      'line-height:18px;text-align:center;font-family:var(--font-ar,"Cairo",sans-serif);',
      'box-shadow:0 8px 18px -8px rgba(244,63,94,.95),inset 0 1px 0 rgba(255,255,255,.35)}',
      '.vhx-bell-badge[hidden]{display:none}',
      '.vhx-bell.has-unread::after{content:"";position:absolute;inset:-2px;border-radius:14px;',
      'border:1px solid rgba(244,63,94,.45);animation:vhnPing 2.6s ease-out infinite;pointer-events:none}',
      '@keyframes vhnPing{0%{opacity:.85;transform:scale(.92)}70%{opacity:0;transform:scale(1.16)}100%{opacity:0}}',
      '.vhn-panel{position:fixed;z-index:140;width:min(430px,calc(100vw - 20px));max-height:min(80vh,660px);',
      'display:flex;flex-direction:column;overflow:hidden;border-radius:20px;border:1px solid rgba(255,255,255,.14);',
      'background:linear-gradient(180deg,rgba(24,17,56,.97),rgba(11,8,30,.99));color:var(--text,#f2f0ff);',
      'box-shadow:0 44px 90px -34px rgba(0,0,0,.96),inset 0 1px 0 rgba(255,255,255,.12);',
      'backdrop-filter:blur(22px) saturate(140%);-webkit-backdrop-filter:blur(22px) saturate(140%);',
      'font-family:var(--font-ar,"Cairo",sans-serif);direction:rtl;text-align:start;',
      'transform-origin:top center;animation:vhnIn .16s ease-out}',
      '@keyframes vhnIn{from{opacity:0;transform:translateY(-6px) scale(.985)}to{opacity:1;transform:none}}',
      '.vhn-panel[hidden]{display:none}',
      '.vhn-head{display:flex;align-items:center;justify-content:space-between;gap:10px;',
      'padding:14px 16px 10px}',
      '.vhn-head b{font-size:15px;font-weight:800;color:#fff;display:block;line-height:1.3}',
      '.vhn-sub{display:block;font-size:11px;color:#a49ccb;margin-top:3px;font-weight:600}',
      '.vhn-all{flex:0 0 auto;height:30px;padding:0 11px;border-radius:999px;cursor:pointer;',
      'border:1px solid rgba(0,212,232,.35);background:rgba(0,212,232,.12);color:#7ff0ff;',
      'font-family:inherit;font-size:11.5px;font-weight:800;display:inline-flex;align-items:center;gap:5px}',
      '.vhn-all:hover{background:rgba(0,212,232,.22);color:#fff}',
      '.vhn-all:disabled{opacity:.42;cursor:default}',
      '.vhn-all svg{width:13px;height:13px}',
      '.vhn-head-btns{display:flex;align-items:center;gap:6px;flex:0 0 auto}',
      '.vhn-x{display:none;width:30px;height:30px;border-radius:999px;place-items:center;cursor:pointer;',
      'border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:#cfcae8;padding:0}',
      '.vhn-x:hover{background:rgba(255,255,255,.1);color:#fff}',
      '.vhn-x svg{width:13px;height:13px}',
      /* التابات */
      '.vhn-tabs{display:flex;gap:6px;padding:0 14px 10px}',
      '.vhn-tab{flex:1 1 0;min-width:0;height:34px;display:inline-flex;align-items:center;justify-content:center;gap:6px;',
      'border-radius:11px;cursor:pointer;border:1px solid rgba(255,255,255,.10);background:rgba(255,255,255,.04);',
      'color:#bdb6de;font-family:inherit;font-size:12px;font-weight:800;transition:background .15s,color .15s,border-color .15s}',
      '.vhn-tab:hover{background:rgba(255,255,255,.08);color:#fff}',
      '.vhn-tab.is-on{background:linear-gradient(145deg,rgba(124,58,237,.55),rgba(0,212,232,.18));',
      'border-color:rgba(167,139,250,.55);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.16)}',
      '.vhn-tab b{font-family:var(--font-mono,"JetBrains Mono",monospace);font-size:10.5px;font-weight:800;',
      'padding:1px 6px;border-radius:99px;background:rgba(255,255,255,.14);color:#fff;line-height:1.5}',
      '.vhn-tab.is-on b{background:rgba(0,0,0,.28)}',
      /* شرائح التصنيف */
      '.vhn-chips{display:flex;gap:6px;padding:0 14px 10px;overflow-x:auto;scrollbar-width:none;',
      'border-bottom:1px solid rgba(255,255,255,.08)}',
      '.vhn-chips::-webkit-scrollbar{display:none}',
      '.vhn-chips[hidden]{display:none}',
      '.vhn-chip{flex:0 0 auto;height:28px;padding:0 10px;border-radius:999px;cursor:pointer;white-space:nowrap;',
      'border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);color:#bdb6de;',
      'font-family:inherit;font-size:11.5px;font-weight:700;display:inline-flex;align-items:center;gap:5px}',
      '.vhn-chip:hover{background:rgba(255,255,255,.09);color:#fff}',
      '.vhn-chip.is-on{background:rgba(0,212,232,.16);border-color:rgba(0,212,232,.45);color:#9ff2ff}',
      '.vhn-chip b{font-family:var(--font-mono,"JetBrains Mono",monospace);font-size:10px;font-weight:800;',
      'padding:0 5px;border-radius:99px;background:rgba(255,255,255,.10);color:inherit;line-height:15px}',
      '.vhn-chip.is-on b{background:rgba(0,212,232,.22)}',
      '.vhn-chip[data-empty="1"]{opacity:.42}',
      /* القايمة */
      '.vhn-list{overflow-y:auto;overscroll-behavior:contain;padding:8px 8px 10px;display:flex;flex-direction:column;gap:2px;',
      'scrollbar-width:thin;scrollbar-color:rgba(167,139,250,.45) transparent}',
      '.vhn-list::-webkit-scrollbar{width:6px}',
      '.vhn-list::-webkit-scrollbar-thumb{background:rgba(167,139,250,.42);border-radius:99px}',
      '.vhn-list::-webkit-scrollbar-track{background:transparent}',
      '.vhn-day{display:flex;align-items:center;gap:8px;padding:10px 8px 4px;font-size:10.5px;font-weight:800;color:#8b84b8}',
      '.vhn-day::after{content:"";flex:1 1 auto;height:1px;background:linear-gradient(90deg,rgba(255,255,255,.10),transparent)}',
      '.vhn-item{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:start;width:100%;',
      'text-align:start;padding:10px 10px 11px;border-radius:14px;border:1px solid transparent;background:none;',
      'color:inherit;font-family:inherit;cursor:pointer}',
      '.vhn-item:hover{background:rgba(255,255,255,.055);border-color:rgba(255,255,255,.08)}',
      '.vhn-item.is-unread{background:rgba(124,58,237,.13);border-color:rgba(167,139,250,.22)}',
      '.vhn-item.is-unread:hover{background:rgba(124,58,237,.2)}',
      '.vhn-ico{width:32px;height:32px;border-radius:11px;display:grid;place-items:center;flex:0 0 auto;',
      'border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#dcd6ff}',
      '.vhn-ico svg{width:16px;height:16px}',
      '.vhn-t-cyan{color:#7ff0ff;border-color:rgba(0,212,232,.34);background:rgba(0,212,232,.12)}',
      '.vhn-t-amber{color:#ffd27a;border-color:rgba(251,191,36,.34);background:rgba(251,191,36,.12)}',
      '.vhn-t-violet{color:#c9b8ff;border-color:rgba(167,139,250,.38);background:rgba(124,58,237,.18)}',
      '.vhn-t-green{color:#7ff0b0;border-color:rgba(74,222,128,.34);background:rgba(74,222,128,.12)}',
      '.vhn-t-rose{color:#ff9db1;border-color:rgba(244,63,94,.34);background:rgba(244,63,94,.12)}',
      '.vhn-tx{min-width:0;display:block}',
      '.vhn-tx b{display:flex;align-items:flex-start;gap:6px;font-size:12.8px;font-weight:800;color:#fff;line-height:1.5}',
      '.vhn-tx b>span{min-width:0;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}',
      '.vhn-new{flex:0 0 auto;margin-top:2px;font-size:9.5px;font-weight:800;padding:1px 6px;border-radius:99px;',
      'background:linear-gradient(145deg,#00d4e8,#7c3aed);color:#04121a;letter-spacing:.2px}',
      '.vhn-tx i{display:block;font-style:normal;font-size:11.6px;color:#b9b2dc;line-height:1.6;margin-top:2px;',
      'display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
      '.vhn-tx em{display:flex;align-items:center;gap:6px;font-style:normal;font-size:10.5px;color:#8b84b8;margin-top:5px;font-weight:700}',
      '.vhn-tx em .vhn-cat{color:#a79ff0}',
      '.vhn-dot{width:8px;height:8px;border-radius:50%;margin-top:6px;background:transparent;flex:0 0 auto}',
      '.vhn-item.is-unread .vhn-dot{background:#00d4e8;box-shadow:0 0 10px rgba(0,212,232,.9)}',
      '.vhn-go{display:inline-flex;align-items:center;gap:3px;align-self:center;flex:0 0 auto;',
      'font-size:10.5px;font-weight:800;color:#7ff0ff;padding:4px 8px;border-radius:999px;',
      'border:1px solid rgba(0,212,232,.28);background:rgba(0,212,232,.08)}',
      '.vhn-go svg{width:12px;height:12px}',
      '.vhn-item:hover .vhn-go{background:rgba(0,212,232,.2);color:#fff;border-color:rgba(0,212,232,.5)}',
      '.vhn-item.no-go .vhn-go{display:none}',
      '.vhn-empty{padding:34px 22px 30px;text-align:center}',
      '.vhn-empty-ico{width:52px;height:52px;border-radius:18px;display:grid;place-items:center;margin:0 auto 12px;',
      'color:#c9b8ff;border:1px solid rgba(167,139,250,.32);background:rgba(124,58,237,.16)}',
      '.vhn-empty-ico svg{width:24px;height:24px}',
      '.vhn-empty b{display:block;font-size:13.5px;color:#fff;font-weight:800}',
      '.vhn-empty p{margin:6px 0 0;font-size:11.8px;line-height:1.8;color:#a49ccb}',
      '.vhn-foot{display:flex;align-items:center;gap:6px;padding:9px 14px;border-top:1px solid rgba(255,255,255,.08);',
      'font-size:10.5px;color:#8b84b8;font-weight:700;background:rgba(255,255,255,.02)}',
      '.vhn-foot .vhn-live{width:6px;height:6px;border-radius:50%;background:#4ade80;box-shadow:0 0 8px rgba(74,222,128,.9)}',
      '.vhn-foot .vhn-off{width:6px;height:6px;border-radius:50%;background:#fbbf24;box-shadow:0 0 8px rgba(251,191,36,.8)}',
      '.vhn-skel{height:56px;border-radius:14px;background:linear-gradient(90deg,rgba(255,255,255,.04),rgba(255,255,255,.09),rgba(255,255,255,.04));',
      'background-size:200% 100%;animation:vhnShine 1.1s linear infinite;margin:4px}',
      '@keyframes vhnShine{from{background-position:200% 0}to{background-position:-200% 0}}',
      /* مركز الشارات */
      '.vhn-bsum{display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:center;',
      'margin:4px 6px 10px;padding:12px;border-radius:16px;border:1px solid rgba(167,139,250,.24);',
      'background:linear-gradient(145deg,rgba(124,58,237,.20),rgba(0,212,232,.07))}',
      '.vhn-bsum-l{text-align:center;flex:0 0 auto}',
      '.vhn-bsum-l span{display:block;font-size:9px;font-weight:800;color:#a49ccb;letter-spacing:.6px}',
      '.vhn-bsum-l b{display:block;font-family:var(--font-mono,"JetBrains Mono",monospace);font-size:18px;color:#fff;line-height:1.3}',
      '.vhn-bsum-x b{display:block;font-size:11.5px;color:#fff;font-weight:800}',
      '.vhn-bsum-x i{display:block;font-style:normal;font-size:10px;color:#a49ccb;margin-top:1px;direction:ltr;text-align:start}',
      '.vhn-prog{height:6px;border-radius:99px;background:rgba(255,255,255,.10);margin-top:6px;overflow:hidden}',
      '.vhn-prog i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#00d4e8,#a78bfa)}',
      '.vhn-bsec{display:flex;align-items:center;gap:8px;padding:10px 8px 6px;font-size:11.5px;font-weight:800;color:#fff}',
      '.vhn-bsec span{font-family:var(--font-mono,"JetBrains Mono",monospace);font-size:10px;font-weight:800;',
      'padding:1px 6px;border-radius:99px;background:rgba(255,255,255,.10);color:#bdb6de}',
      '.vhn-bgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:0 6px}',
      '.vhn-bcard{display:grid;grid-template-columns:auto 1fr;gap:8px;align-items:center;text-align:start;',
      'padding:10px;border-radius:14px;cursor:pointer;font-family:inherit;',
      'border:1px solid rgba(167,139,250,.26);background:rgba(124,58,237,.14);color:inherit}',
      '.vhn-bcard:hover{background:rgba(124,58,237,.24);border-color:rgba(167,139,250,.5)}',
      '.vhn-bic{width:30px;height:30px;border-radius:10px;display:grid;place-items:center;flex:0 0 auto;',
      'border:1px solid rgba(0,212,232,.34);background:rgba(0,212,232,.12);color:#7ff0ff}',
      '.vhn-bic svg{width:15px;height:15px}',
      '.vhn-bcard b{display:block;font-size:11.8px;color:#fff;font-weight:800;line-height:1.4}',
      '.vhn-bcard i{display:block;font-style:normal;font-size:10px;color:#a49ccb;margin-top:1px;',
      'white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.vhn-goal{display:grid;grid-template-columns:1fr auto;gap:4px 10px;align-items:center;',
      'margin:0 6px 8px;padding:10px 12px;border-radius:14px;border:1px solid rgba(255,255,255,.10);',
      'background:rgba(255,255,255,.04);cursor:pointer;font-family:inherit;color:inherit;text-align:start;width:calc(100% - 12px)}',
      '.vhn-goal:hover{background:rgba(255,255,255,.08)}',
      '.vhn-goal b{font-size:11.8px;color:#fff;font-weight:800}',
      '.vhn-goal i{font-style:normal;font-size:10px;color:#a49ccb;justify-self:end;direction:ltr}',
      '.vhn-goal .vhn-prog{grid-column:1 / -1;margin-top:2px}',
      '.vhn-bempty{margin:0 6px;padding:16px 14px;border-radius:14px;border:1px dashed rgba(255,255,255,.16);',
      'font-size:11.5px;line-height:1.8;color:#a49ccb;text-align:center}',
      '.vhn-bnote{margin:10px 8px 4px;font-size:10.5px;line-height:1.7;color:#8b84b8}',
      '@media (min-width:641px){.vhn-chips{flex-wrap:wrap;overflow:visible}}',
      '@media (max-width:640px){.vhx-bell{width:34px;height:34px;border-radius:11px}.vhx-bell svg{width:17px;height:17px}',
      '.vhn-panel{left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));width:auto;max-height:80vh;',
      'border-radius:22px;transform-origin:bottom center}.vhn-x{display:inline-flex}',
      '.vhn-go span{display:none}.vhn-bgrid{grid-template-columns:1fr 1fr}}',
      '.vhn-push{display:flex;align-items:center;gap:8px;justify-content:space-between;padding:9px 12px;border-top:1px solid rgba(255,255,255,.07);background:rgba(124,58,237,.1)}',
      '.vhn-push[hidden]{display:none}',
      '.vhn-push-tx{font-size:11.2px;line-height:1.6;color:#cfc9ec;font-weight:600}',
      '.vhn-pushbtn{flex:0 0 auto;height:30px;padding:0 12px;border-radius:999px;cursor:pointer;border:1px solid rgba(0,212,232,.45);background:rgba(0,212,232,.16);color:#9ff2ff;font:800 11.5px var(--font-ar,"Cairo",sans-serif)}',
      '.vhn-pushbtn:hover{background:rgba(0,212,232,.26);color:#fff}',
      '.vhn-pushbtn.off{border-color:rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#cfc9ec}',
      '.vhn-pushbtn:disabled{opacity:.5;cursor:progress}',
      '@media (prefers-reduced-motion:reduce){.vhx-bell.has-unread::after{animation:none}.vhn-panel{animation:none}.vhn-skel{animation:none}}'
    ].join('');
    document.head.appendChild(st);
  }

  /* ---------- الرسم ---------- */
  function paintBadge(n) {
    if (!bell) return;
    var badge = bell.querySelector('.vhx-bell-badge');
    if (!badge) return;
    if (n > 0) {
      badge.textContent = n > 99 ? '99+' : String(n);
      badge.hidden = false;
      bell.classList.add('has-unread');
    } else {
      badge.hidden = true;
      bell.classList.remove('has-unread');
    }
    bell.setAttribute('aria-label', n > 0 ? ('الإشعارات — ' + n + ' غير مقروءة') : 'الإشعارات');
    bell.setAttribute('title', n > 0 ? ('الإشعارات (' + n + ')') : 'الإشعارات');
  }

  function itemHTML(n) {
    var t = TYPES[n.type] || TYPES.other;
    var seen = !!store.seen[n.id];
    var ico = t.icon || 'layers';
    return '<button class="vhn-item' + (seen ? '' : ' is-unread') + (n.url ? '' : ' no-go') + '" type="button" data-id="' + esc(n.id) + '"' +
      (n.url ? ' data-url="' + esc(n.url) + '"' : '') + ' title="' + esc(fullTime(n.ts)) + '">' +
      '<span class="vhn-ico vhn-t-' + t.tone + '">' + svg(ico) + '</span>' +
      '<span class="vhn-tx"><b>' + (seen ? '' : '<em class="vhn-new">جديد</em>') +
        '<span>' + esc(n.title) + '</span></b>' +
      (n.body ? '<i>' + esc(n.body) + '</i>' : '') +
      '<em><span class="vhn-cat">' + esc(t.label) + '</span>' +
        (n.ts ? '<span>·</span><span>' + esc(relTime(n.ts)) + '</span>' : '') +
        '</em></span>' +
      '<span class="vhn-go"><span>' + (n.type === 'plan' ? 'كمّل' : n.type === 'stalled' ? 'رجّعها' : 'افتح') + '</span>' + svg('arrow') + '</span>' +
      '</button>';
  }

  function listHTML(list) {
    if (!list.length) {
      if (cat !== 'all') {
        return '<div class="vhn-empty"><span class="vhn-empty-ico">' + svg('layers') + '</span>' +
          '<b>مفيش حاجة في التصنيف ده</b>' +
          '<p>جرّب «الكل» — ممكن الجديد يكون في تصنيف تاني.</p></div>';
      }
      return '<div class="vhn-empty"><span class="vhn-empty-ico">' + svg('bell') + '</span>' +
        '<b>مفيش إشعارات لسه</b>' +
        '<p>لما ينزل جديد في فولتهب، أو يبقى فيه خطة النهاردة، أو شهادة اتوافقت — هتلاقيه هنا.</p></div>';
    }
    var out = '', last = '';
    for (var i = 0; i < list.length; i++) {
      var b = bucketOf(list[i].ts);
      if (b !== last) {
        for (var j = 0; j < BUCKETS.length; j++) {
          if (BUCKETS[j].id === b) { out += '<div class="vhn-day">' + BUCKETS[j].label + '</div>'; break; }
        }
        last = b;
      }
      out += itemHTML(list[i]);
    }
    return out;
  }

  /* ---------- مركز الشارات ---------- */
  function badgeIcon(name) {
    var map = { flame: 'flame', medal: 'medal', star: 'star', bolt: 'bolt', award: 'award', spark: 'spark' };
    return map[name] || 'star';
  }
  function progHTML(pct) {
    var p = Math.max(0, Math.min(100, Math.round(+pct || 0)));
    return '<span class="vhn-prog"><i style="width:' + p + '%"></i></span>';
  }
  function identityStats() {
    try {
      var I = window.VHIdentity;
      return (I && typeof I.stats === 'function') ? I.stats() : null;
    } catch (e) { return null; }
  }
  function nextGoals(s) {
    var out = [];
    var road = '#/';
    if (s.streak < 7) out.push({ t: 'ستريك ٧ أيام', d: 'شارة الستريك الصغيرة', p: s.streak, n: 7, href: '#/plan' });
    else if (s.streak < 30) out.push({ t: 'ستريك ٣٠ يوم', d: 'شارة الستريك الكبيرة', p: s.streak, n: 30, href: '#/plan' });
    if (s.steps < 100) out.push({ t: '١٠٠ خطوة مخلّصة', d: 'أول شارة خطوات', p: s.steps, n: 100, href: road });
    else if (s.steps < 500) out.push({ t: '٥٠٠ خطوة مخلّصة', d: 'شارة الخطوات الكبيرة', p: s.steps, n: 500, href: road });
    var earned = s.badges || [];
    var hasExam = earned.some(function (b) { return b && (b.id === 'exams' || String(b.id).indexOf('fieldexam:') === 0); });
    if (!hasExam) out.push({ t: 'أول امتحان مرحلة', d: 'بعد ما تخلّص خطوات المرحلة', p: 0, n: 0, href: road });
    return out.slice(0, 3);
  }
  function badgesHTML() {
    var s = identityStats();
    if (!s) {
      return '<div class="vhn-empty"><span class="vhn-empty-ico">' + svg('award') + '</span>' +
        '<b>الشارات هتظهر هنا</b>' +
        '<p>مركز الشارات بيقرا تقدمك من المسارات والامتحانات والتحديات.</p></div>';
    }
    var earned = Array.isArray(s.badges) ? s.badges : [];
    var html = '';
    html += '<div class="vhn-bsum">' +
      '<div class="vhn-bsum-l"><span>LEVEL</span><b>' + esc(s.level) + '</b></div>' +
      '<div class="vhn-bsum-x"><b>' + esc(s.xp) + ' XP · ' + esc(s.rankAr || '') + '</b>' +
        '<i>' + esc(s.xpInto) + ' / ' + esc(s.xpNeed) + ' للمستوى اللي بعده</i>' + progHTML(s.xpPct) + '</div>' +
      '<div class="vhn-bsum-l"><span>ستريك</span><b>' + esc(s.streak) + '</b></div>' +
      '</div>';

    html += '<div class="vhn-bsec">شاراتك <span>' + earned.length + '</span></div>';
    if (!earned.length) {
      html += '<div class="vhn-bempty">لسه مفيش شارات. أول واحدة قريبة — شوف «على الطريق» تحت.</div>';
    } else {
      html += '<div class="vhn-bgrid">' + earned.map(function (b) {
        return '<button class="vhn-bcard" type="button" data-href="' + esc(b.href || '#/challenges') + '">' +
          '<span class="vhn-bic">' + svg(badgeIcon(b.icon)) + '</span>' +
          '<span><b>' + esc(b.ar) + '</b><i>' + esc(b.sub || '') + '</i></span></button>';
      }).join('') + '</div>';
    }

    var next = nextGoals(s);
    html += '<div class="vhn-bsec">على الطريق <span>' + next.length + '</span></div>';
    html += next.map(function (g) {
      var pct = g.n ? (g.p / g.n) * 100 : 0;
      return '<button class="vhn-goal" type="button" data-href="' + esc(g.href) + '">' +
        '<b>' + esc(g.t) + '</b>' +
        '<i>' + (g.n ? (g.p + ' / ' + g.n) : 'لسه ما بدأتش') + '</i>' +
        progHTML(pct) + '</button>';
    }).join('');

    html += '<div class="vhn-bnote">الشارات بتتحسب من تقدمك الحقيقي — مش بتتاخد بضغطة. اضغط على أي شارة تروح لصفحتها.</div>';
    return html;
  }

  /* ---------- رسم البانل ---------- */
  function paintPanel(list) {
    if (!panel) return;
    var n = unread(list);
    var feedTab = panel.querySelector('[data-tab="feed"]');
    var badgeTab = panel.querySelector('[data-tab="badges"]');
    var s = identityStats();
    if (feedTab) {
      feedTab.classList.toggle('is-on', tab === 'feed');
      feedTab.setAttribute('aria-selected', tab === 'feed' ? 'true' : 'false');
      var fb = feedTab.querySelector('b');
      if (fb) { fb.textContent = n > 99 ? '99+' : String(n); fb.hidden = n === 0; }
    }
    if (badgeTab) {
      badgeTab.classList.toggle('is-on', tab === 'badges');
      badgeTab.setAttribute('aria-selected', tab === 'badges' ? 'true' : 'false');
      var bb = badgeTab.querySelector('b');
      if (bb) { bb.textContent = String(s && s.badges ? s.badges.length : 0); }
    }
    if (subEl) {
      subEl.textContent = tab === 'badges'
        ? (s ? (s.badges.length + ' شارة · المستوى ' + s.level) : '')
        : (n > 0 ? (n + ' غير مقروءة من ' + list.length) : (list.length ? 'كله مقروء' : ''));
    }
    if (allBtn) {
      var showAll = tab === 'feed';
      allBtn.style.display = showAll && list.length ? '' : 'none';
      allBtn.disabled = n === 0;
    }
    if (chipsEl) {
      chipsEl.hidden = tab !== 'feed';
      if (tab === 'feed') {
        chipsEl.innerHTML = CATS.map(function (c) {
          var k = countIn(list, c.id);
          return '<button class="vhn-chip' + (cat === c.id ? ' is-on' : '') + '" type="button" data-cat="' + c.id + '"' +
            (k || c.id === 'all' ? '' : ' data-empty="1"') + '>' + esc(c.label) + '<b>' + k + '</b></button>';
        }).join('');
      }
    }
    if (listEl) {
      if (tab === 'badges') {
        listEl.innerHTML = badgesHTML();
      } else if (busy && !list.length) {
        listEl.innerHTML = '<div class="vhn-skel"></div><div class="vhn-skel"></div><div class="vhn-skel"></div>';
      } else {
        listEl.innerHTML = listHTML(filtered(list));
      }
    }
    if (footEl) {
      var txt, cls;
      if (busy) { txt = 'بيحدّث…'; cls = 'vhn-off'; }
      else if (store.mode === 'server' || store.feedMode === 'server') {
        txt = 'متزامن' + (store.feedAt ? ' · آخر تحديث ' + relTime(store.feedAt) : '') +
          (feedError === 404 ? ' · الفيد مش موجود على السيرفر' : '');
        cls = (store.mode === 'server' && store.feedMode === 'server') ? 'vhn-live' : 'vhn-off';
      }
      else if (!session()) { txt = 'قايمة محلية · سجّل دخول عشان إشعاراتك تتزامن'; cls = 'vhn-off'; }
      else if (!navigator.onLine) { txt = 'مفيش نت · بتشوف آخر إشعارات محفوظة على جهازك'; cls = 'vhn-off'; }
      else if (lastError === 404) { txt = 'قايمة محلية · جدول الإشعارات لسه مش متظبط'; cls = 'vhn-off'; }
      else { txt = 'قايمة محلية · مش قادر أوصل للسيرفر دلوقتي'; cls = 'vhn-off'; }
      footEl.innerHTML = '<span class="' + cls + '"></span><span>' + esc(txt) + '</span>';
    }
  }

  /* ---------- إشعارات المتصفح (Web Push) ---------- */
  var pushEl = null;

  /* المجالات اللي المستخدم بيتابعها — بتتبعت مع الاشتراك عشان
     الإشعار يوصله حسب اهتمامه، مش لكل حاجة. */
  function followedFields() {
    var f = readJSON('volthub.roadmaps.follows.v1', {}) || {};
    try { return Object.keys(f).slice(0, 40); } catch (e) { return []; }
  }

  function paintPush() {
    if (!pushEl) return;
    var VP = window.VHPush;
    if (!VP || !VP.supported || !VP.supported()) { pushEl.hidden = true; return; }
    if (VP.needsInstall && VP.needsInstall()) {
      pushEl.hidden = false;
      pushEl.innerHTML = '<span class="vhn-push-tx">عشان الإشعارات تشتغل على الآيفون، ضيف الموقع على الشاشة الأول.</span>';
      return;
    }
    VP.status().then(function (st) {
      if (!st || !st.supported) { pushEl.hidden = true; return; }
      pushEl.hidden = false;
      if (st.subscribed) {
        pushEl.innerHTML = '<span class="vhn-push-tx">إشعارات المتصفح شغالة على الجهاز ده</span>' +
          '<button class="vhn-pushbtn off" type="button" data-push="off">اقفلها</button>';
        return;
      }
      if (st.permission === 'denied') {
        pushEl.innerHTML = '<span class="vhn-push-tx">المتصفح رافض الإشعارات — فعّلها من إعدادات الموقع في المتصفح.</span>';
        return;
      }
      pushEl.innerHTML = '<span class="vhn-push-tx">عايز إشعار على جهازك لما ينزل جديد؟</span>' +
        '<button class="vhn-pushbtn" type="button" data-push="on">شغّل الإشعارات</button>';
    }).catch(function () { pushEl.hidden = true; });
  }

  function pushClick(e) {
    var b = e.target.closest ? e.target.closest('[data-push]') : null;
    if (!b || !window.VHPush) return;
    e.stopPropagation();
    var on = b.getAttribute('data-push') === 'on';
    b.disabled = true;
    var p = on ? window.VHPush.enable(followedFields()) : window.VHPush.disable();
    p.then(function () { paintPush(); }).catch(function (err) {
      var c = err && err.message;
      pushEl.hidden = false;
      if (c === 'ios_install_first') pushEl.innerHTML = '<span class="vhn-push-tx">ضيف الموقع على الشاشة الأول، وبعدها شغّل الإشعارات.</span>';
      else if (c === 'denied') pushEl.innerHTML = '<span class="vhn-push-tx">المتصفح رفض الإشعارات.</span>';
      else pushEl.innerHTML = '<span class="vhn-push-tx">ماحصلش — جرّب تاني.</span>';
    });
  }

  function paint() {
    var list = allItems();
    paintBadge(unread(list));
    if (open) paintPanel(list);
  }

  /* ---------- الفتح والقفل ---------- */
  function place() {
    if (!panel || !bell) return;
    var r = bell.getBoundingClientRect();
    var vw = window.innerWidth;
    if (vw <= 640) { panel.style.top = 'auto'; panel.style.left = '8px'; panel.style.right = '8px'; return; }
    var w = panel.offsetWidth || 430;
    /* البانل بيطلع من ناحية الجرس (طرفه الأيمن عند طرف الجرس الأيمن)،
       ولو مفيش مساحة على اليمين بيمتد لبرّه من ناحية الشمال. */
    var left = Math.round(r.right - w);
    if (left < 12) left = Math.round(r.left - 8);
    left = Math.max(12, Math.min(left, vw - w - 12));
    panel.style.left = left + 'px';
    panel.style.right = 'auto';
    panel.style.top = Math.round(r.bottom + 10) + 'px';
  }

  function openPanel() {
    if (!panel || open) return;
    open = true;
    panel.hidden = false;
    bell.setAttribute('aria-expanded', 'true');
    paintPanel(allItems());
    place();
    try { panel.focus({ preventScroll: true }); } catch (e) {}
    paintPush();
    refresh(false);
  }
  function closePanel() {
    if (!panel || !open) return;
    open = false;
    panel.hidden = true;
    bell.setAttribute('aria-expanded', 'false');
    try { bell.focus({ preventScroll: true }); } catch (e) {}
  }
  function togglePanel() { open ? closePanel() : openPanel(); }

  function markSeen(id) {
    if (!id) return;
    store.seen[id] = Date.now();
    writeJSON(K_NOTIF, store);
    paint();
  }
  function markAll() {
    var list = allItems();
    var t = Date.now();
    list.forEach(function (n) { if (n && n.id) store.seen[n.id] = t; });
    writeJSON(K_NOTIF, store);
    paint();
  }
  function follow(url) {
    if (!url) return;
    if (/^https?:\/\//i.test(url)) { window.open(url, '_blank', 'noopener'); return; }
    if (url.charAt(0) === '#') { location.hash = url; return; }
    location.href = url;
  }

  /* ---------- التركيب ---------- */
  function buildPanel() {
    panel = document.createElement('div');
    panel.className = 'vhn-panel';
    panel.id = 'vhnPanel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'مركز الإشعارات');
    panel.setAttribute('tabindex', '-1');
    panel.hidden = true;
    panel.innerHTML =
      '<div class="vhn-head"><div class="vhn-head-t"><b>مركز الإشعارات</b><span class="vhn-sub"></span></div>' +
      '<div class="vhn-head-btns"><button class="vhn-all" type="button">' + svg('check') + '<span>علّم الكل مقروء</span></button>' +
      '<button class="vhn-x" type="button" aria-label="إغلاق">' + svg('x') + '</button></div></div>' +
      '<div class="vhn-tabs" role="tablist">' +
        '<button class="vhn-tab is-on" type="button" role="tab" data-tab="feed" aria-selected="true">الإشعارات <b hidden>0</b></button>' +
        '<button class="vhn-tab" type="button" role="tab" data-tab="badges" aria-selected="false">الشارات <b>0</b></button>' +
      '</div>' +
      '<div class="vhn-chips"></div>' +
      '<div class="vhn-list"></div><div class="vhn-push" hidden></div><div class="vhn-foot"></div>';
    document.body.appendChild(panel);
    listEl = panel.querySelector('.vhn-list');
    subEl = panel.querySelector('.vhn-sub');
    footEl = panel.querySelector('.vhn-foot');
    allBtn = panel.querySelector('.vhn-all');
    pushEl = panel.querySelector('.vhn-push');
    tabsEl = panel.querySelector('.vhn-tabs');
    chipsEl = panel.querySelector('.vhn-chips');
    if (pushEl) pushEl.addEventListener('click', pushClick);

    allBtn.addEventListener('click', function (e) { e.stopPropagation(); markAll(); });
    var xBtn = panel.querySelector('.vhn-x');
    if (xBtn) xBtn.addEventListener('click', function (e) { e.stopPropagation(); closePanel(); });

    tabsEl.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-tab]') : null;
      if (!b) return;
      var t = b.getAttribute('data-tab');
      if (t === tab) return;
      tab = t;
      if (listEl) listEl.scrollTop = 0;
      paintPanel(allItems());
    });

    chipsEl.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-cat]') : null;
      if (!b) return;
      var c = b.getAttribute('data-cat');
      if (c === cat) return;
      cat = c;
      if (listEl) listEl.scrollTop = 0;
      paintPanel(allItems());
    });

    listEl.addEventListener('click', function (e) {
      /* الشارات: كل واحدة بتروح لصفحتها */
      var card = e.target.closest ? e.target.closest('[data-href]') : null;
      if (card) {
        closePanel();
        follow(card.getAttribute('data-href'));
        return;
      }
      var it = e.target.closest ? e.target.closest('.vhn-item') : null;
      if (!it) return;
      var id = it.getAttribute('data-id');
      var url = it.getAttribute('data-url');
      markSeen(id);
      closePanel();
      follow(url);
    });
    document.addEventListener('pointerdown', function (e) {
      if (!open) return;
      if (panel.contains(e.target) || bell.contains(e.target)) return;
      closePanel();
    }, true);
    document.addEventListener('keydown', function (e) {
      if (open && (e.key === 'Escape' || e.key === 'Esc')) { e.stopPropagation(); closePanel(); }
    });
    window.addEventListener('resize', function () { if (open) place(); });
    window.addEventListener('scroll', function () { if (open) place(); }, { passive: true });
    window.addEventListener('online', function () { refresh(true); });
  }

  function buildBell(nav) {
    bell = document.createElement('button');
    bell.className = 'vhx-bell';
    bell.type = 'button';
    bell.setAttribute('aria-haspopup', 'dialog');
    bell.setAttribute('aria-expanded', 'false');
    bell.setAttribute('aria-controls', 'vhnPanel');
    bell.setAttribute('aria-label', 'الإشعارات');
    bell.setAttribute('title', 'الإشعارات');
    bell.innerHTML = svg('bell') + '<span class="vhx-bell-badge" hidden>0</span>';
    var anchor = nav.querySelector('.vhx-menu-btn');
    if (anchor) nav.insertBefore(bell, anchor); else nav.appendChild(bell);
    bell.addEventListener('click', function (e) { e.stopPropagation(); togglePanel(); });
  }

  function mount() {
    var nav = document.querySelector('.vhx-nav-in');
    if (!nav) return;
    if (document.querySelector('.vhx-bell')) { paint(); return; }   /* مركّب خلاص */
    css();
    buildBell(nav);
    buildPanel();
    paint();
    paintPush();
    refresh(false);
    var A = window.VHAuth;
    if (A && A.onChange) {
      try { A.onChange(function () { refresh(true); }); } catch (e) {}
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();

  /* للاختبار والاستخدام من الكونسول */
  window.VHNotify = {
    open: openPanel,
    close: closePanel,
    refresh: function () { return refresh(true); },
    count: function () { return unread(allItems()); },
    items: allItems,
    feed: function () { return (store.feed || []).slice(); },
    tab: function (t) { if (t === 'feed' || t === 'badges') { tab = t; paintPanel(allItems()); } return tab; },
    filter: function (c) { if (c) { cat = c; paintPanel(allItems()); } return cat; }
  };
})();
