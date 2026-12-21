// VoltHub — قلب إشعارات الـWeb Push (مش route، الملف بيبدأ بـ_)
// المسؤول عن: قراءة الأجهزة المسجلة، منع التكرار، وبعت الإشعار نفسه.
// بيستخدمه api/push-send.js، وينفع أي endpoint تاني يستخدمه
// (مثال: api/admin.js لما يوافق على شهادة → sendToUser).
//
// المتغيرات المطلوبة في Vercel:
//   VAPID_PUBLIC_KEY   — المفتاح العام
//   VAPID_PRIVATE_KEY  — المفتاح الخاص (سري، مبيظهرش في المتصفح أبدًا)
//   VAPID_SUBJECT      — اختياري، افتراضي mailto:volthub.eg@gmail.com

const webpush = require('web-push');
const L = require('./_lib');

const PUBLIC = process.env.VAPID_PUBLIC_KEY || '';
const PRIVATE = process.env.VAPID_PRIVATE_KEY || '';
const SUBJECT = process.env.VAPID_SUBJECT || 'mailto:volthub.eg@gmail.com';

const PAGE = 500;        // كام جهاز في الصفحة الواحدة
const MAX_ROWS = 20000;  // سقف أمان
const CONCURRENCY = 20;  // كام إشعار بيتبعتوا في نفس اللحظة
const MAX_FAILS = 8;     // بعد كده الجهاز بيتشال

let inited = false;

function ready() { return !!(PUBLIC && PRIVATE && L.dbReady()); }

function init() {
  if (!inited) {
    webpush.setVapidDetails(SUBJECT, PUBLIC, PRIVATE);
    inited = true;
  }
}

// بيقرا الأجهزة المسجلة. where مثال: '&user_id=eq.<uuid>'
async function loadSubs(where) {
  const rows = [];
  for (let offset = 0; offset < MAX_ROWS; offset += PAGE) {
    const q = 'push_subscriptions?select=endpoint,p256dh,auth,user_id,fields,fail_count' +
      '&order=created_at.asc&limit=' + PAGE + '&offset=' + offset + (where || '');
    const r = await L.sb(q);
    if (!r.ok || !Array.isArray(r.data)) return { ok: false, rows: rows };
    rows.push.apply(rows, r.data);
    if (r.data.length < PAGE) break;
  }
  return { ok: true, rows: rows };
}

function hasField(row, field) {
  if (!Array.isArray(row.fields)) return false;
  return row.fields.indexOf(field) !== -1;
}

// منع التكرار: بنحجز (المفتاح + الجهاز) في push_log قبل الإرسال.
// اللي اتحجز قبل كده مبيتبعتلهوش تاني، فلو الـcron اشتغل مرتين مفيش زعيق مكرر.
// لو جدول push_log مش موجود، بنكمل من غيره بدل ما الإرسال يقف.
async function claim(rows, dedupeKey, kind) {
  if (!dedupeKey || !rows.length) return rows;
  const payload = rows.map(function (r) {
    return { dedupe_key: dedupeKey, endpoint: r.endpoint, kind: kind || null };
  });
  const r = await L.sb('push_log?on_conflict=dedupe_key,endpoint', {
    method: 'POST',
    body: payload,
    prefer: 'resolution=ignore-duplicates,return=representation'
  });
  if (!r.ok || !Array.isArray(r.data)) return rows;
  const fresh = new Set(r.data.map(function (x) { return x.endpoint; }));
  return rows.filter(function (x) { return fresh.has(x.endpoint); });
}

async function dropEndpoints(list) {
  let removed = 0;
  for (let i = 0; i < list.length; i += 20) {
    const chunk = list.slice(i, i + 20);
    await Promise.all(chunk.map(function (ep) {
      return L.sb('push_subscriptions?endpoint=eq.' + encodeURIComponent(ep), {
        method: 'DELETE', prefer: 'return=minimal'
      }).then(function (r) { if (r.ok) removed++; });
    }));
  }
  return removed;
}

// بيبعت لصفوف جاهزة. بيرجع العدادات بس — مفيش أي endpoint بيرجع للعميل.
async function deliver(rows, payload) {
  init();
  const body = JSON.stringify(payload);
  const dead = [];
  const dying = [];
  const failed = [];
  const failedEndpoints = [];
  let sent = 0;
  let idx = 0;

  async function worker() {
    while (idx < rows.length) {
      const row = rows[idx++];
      try {
        await webpush.sendNotification(
          { endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } },
          body,
          { TTL: 86400, urgency: 'normal' }
        );
        sent++;
      } catch (e) {
        const code = (e && e.statusCode) || 0;
        // 404/410 = المتصفح شال الاشتراك بنفسه. 401/403 = مشكلة مفاتيح (مش ذنب الجهاز).
        if (code === 404 || code === 410) {
          dead.push(row.endpoint);
        } else if (code === 401 || code === 403) {
          failed.push(code);
          failedEndpoints.push(row.endpoint);
        } else {
          const fails = Number(row.fail_count || 0) + 1;
          if (fails >= MAX_FAILS) dying.push(row.endpoint);
          else { failed.push(code); failedEndpoints.push(row.endpoint); }
        }
      }
    }
  }

  const workers = [];
  for (let i = 0; i < Math.min(CONCURRENCY, rows.length); i++) workers.push(worker());
  await Promise.all(workers);

  const gone = dead.concat(dying);
  if (gone.length) await dropEndpoints(gone);

  return {
    sent: sent,
    removed: gone.length,
    failed: failed.length,
    failedEndpoints: failedEndpoints,
    authError: failed.indexOf(401) !== -1 || failed.indexOf(403) !== -1
  };
}

// لو الإرسال فشل لجهاز (مش لأنه اتشال)، بنرجّع حجزه في push_log عشان
// المحاولة الجاية توصله. من غير كده أول تجربة بمفتاح غلط بتحرق إشعار اليوم كله.
async function unclaim(dedupeKey, list) {
  if (!dedupeKey || !list || !list.length) return;
  for (let i = 0; i < list.length; i += 20) {
    await Promise.all(list.slice(i, i + 20).map(function (ep) {
      return L.sb('push_log?dedupe_key=eq.' + encodeURIComponent(dedupeKey) +
        '&endpoint=eq.' + encodeURIComponent(ep), { method: 'DELETE', prefer: 'return=minimal' })
        .catch(function () {});
    }));
  }
}

// النص الجاهز لكل نوع إشعار. لو العميل بعت title/body بنستخدمهم بدلهم.
function preset(kind, field) {
  switch (kind) {
    case 'daily':
      return {
        title: 'خطة النهاردة ⚡',
        body: 'افتح VoltHub وشوف مهام النهاردة — ٥ دقايق وتبدأ.',
        url: '/#/plan',
        tag: 'vh-daily'
      };
    case 'content':
      return {
        title: 'محتوى جديد على VoltHub ⚡',
        body: 'فيه مراحل ودروس جديدة اتضافت. تعالى شوف.',
        url: field ? '/#/f/' + field + '/roadmap' : '/',
        tag: 'vh-content'
      };
    case 'opportunity':
      return {
        title: 'فرصة جديدة 🚀',
        body: 'فيه فرصة أو كورس جديد في صفحة الفرص.',
        url: field ? '/#/f/' + field + '/opportunities' : '/',
        tag: 'vh-opps'
      };
    case 'certificate':
      return {
        title: 'شهادتك جاهزة 🎓',
        body: 'اتوافقت على طلب الشهادة. افتح حسابك وشوفها.',
        url: '/#/account',
        tag: 'vh-cert'
      };
    case 'stuck':
      return {
        title: 'كمّل من حيث ما وقفت',
        body: 'مرحلتك مستنياك — ١٠ دقايق بس النهاردة.',
        url: '/#/plan',
        tag: 'vh-stuck'
      };
    default:
      return { title: 'VoltHub', body: 'فيه جديد على VoltHub.', url: '/', tag: 'vh' };
  }
}

// send — الواجهة اللي بيستخدمها أي endpoint
// opts: { audience:'all'|'field'|'user', field, user_id, kind, title, body, url, tag, dedupeKey, dryRun }
async function send(opts) {
  opts = opts || {};
  const kind = String(opts.kind || '').slice(0, 20);
  const base = preset(kind, opts.field);

  // النص بيتمدّد من هنا كمان: تنظيف حروف التحكّم، وحد أقصى، من غير أي HTML.
  const title = L.plain(opts.title || base.title, 90);
  const text = L.plain(opts.body || base.body, 300);
  let url = String(opts.url || base.url);
  if (url.charAt(0) !== '/') url = base.url; // مفيش لينكات لمواقع تانية من الإشعار
  const tag = String(opts.tag || base.tag).slice(0, 40);

  let where = '';
  if (opts.audience === 'user' && opts.user_id) where = '&user_id=eq.' + encodeURIComponent(opts.user_id);
  const loaded = await loadSubs(where);
  if (!loaded.ok) return { ok: false, error: 'read_failed' };

  let rows = loaded.rows;
  if (opts.audience === 'field' && opts.field) {
    rows = rows.filter(function (r) { return hasField(r, opts.field); });
  }

  const payload = { title: title, body: text, url: url, tag: tag, kind: kind || 'general', ts: Date.now() };

  if (opts.dryRun) return { ok: true, dryRun: true, targeted: rows.length, payload: payload };

  if (!rows.length) return { ok: true, targeted: 0, sent: 0, removed: 0, failed: 0 };

  rows = await claim(rows, opts.dedupeKey, kind);
  let out;
  try {
    init();
    out = await deliver(rows, payload);
  } catch (e) {
    await unclaim(opts.dedupeKey, rows.map(function (r) { return r.endpoint; }));
    return { ok: false, error: 'send_failed' };
  }
  if (out.failedEndpoints && out.failedEndpoints.length) {
    await unclaim(opts.dedupeKey, out.failedEndpoints);
  }
  return {
    ok: true,
    targeted: rows.length,
    sent: out.sent,
    removed: out.removed,
    failed: out.failed,
    authError: out.authError
  };
}

function sendToUser(userId, opts) {
  return send(Object.assign({}, opts, { audience: 'user', user_id: userId }));
}

module.exports = { ready: ready, send: send, sendToUser: sendToUser, preset: preset };
