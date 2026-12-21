// VoltHub — /api/push-subscribe
// تسجيل جهاز المتصفح في إشعارات الويب، وتحديثه، وإلغاء التسجيل.
//
// POST /api/push-subscribe
//   { subscription: { endpoint, keys: { p256dh, auth } },
//     fields?: ["cyber", "python"],   ← المجالات اللي بيتابعها (اختياري)
//     access_token?: "<Supabase access token>" }  ← لو داخل بحساب
//   بيرفع الجهاز أو بيحدّثه (upsert على الـendpoint).
//   بيرجّع { ok, fields, linked } — ومبيّرجّعش أي مفتاح تاني.
//
// DELETE /api/push-subscribe  { endpoint }
//   بيشيل الجهاز خالص.
//
// الـservice role key بيفضل على السيرفر. المتصفح بيشوف endpoint و keys بس.

const L = require('./_lib');

const MAX_FIELDS = 40;
const FIELD_RE = /^[A-Za-z0-9_-]{1,60}$/;

// عناوين خدمات الـpush المعروفة (كروم/أندرويد، فايرفوكس، سفاري، إيدج).
// بنرفض أي endpoint برّه القايمة دي عشان السيرفر ما يتحولش لآلة بتضرب طلبات
// على أي عنوان حد يختاره (SSRF).
const HOSTS = [
  'fcm.googleapis.com',
  'android.googleapis.com',
  'updates.push.services.mozilla.com',
  'push.services.mozilla.com',
  'web.push.apple.com'
];
const HOST_SUFFIX = ['.notify.windows.com', '.push.apple.com', '.push.services.mozilla.com'];

function readJson(req) {
  return new Promise(function (resolve, reject) {
    let size = 0;
    const chunks = [];
    req.on('data', function (c) {
      size += c.length;
      if (size > 16384) { reject(new Error('too_large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', function () {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); }
      catch (e) { reject(e); }
    });
    req.on('error', reject);
  });
}

function parseEndpoint(v) {
  if (typeof v !== 'string' || v.length < 20 || v.length > 1024) return null;
  let u;
  try { u = new URL(v); } catch (e) { return null; }
  if (u.protocol !== 'https:') return null;
  const host = u.hostname.toLowerCase();
  const known = HOSTS.indexOf(host) !== -1 || HOST_SUFFIX.some(function (s) { return host.slice(-s.length) === s; });
  if (!known) return null;
  return u.href;
}

// base64url نضيف وبالطول الصح: p256dh = 65 بايت، auth = 16 بايت
function b64url(v, bytes) {
  if (typeof v !== 'string' || v.length > 400) return null;
  if (!/^[A-Za-z0-9_-]+={0,2}$/.test(v)) return null;
  const s = v.replace(/=+$/, '');
  if (s.length % 4 === 1) return null;
  const n = Math.floor(s.length * 3 / 4);
  if (n !== bytes) return null;
  return s;
}

// بيتأكد إن التوكن بتاع مستخدم حقيقي، ويرجّع الـuser id أو null.
// (مستخدم مش داخل بحساب = مسجّل كضيف، وده مسموح.)
async function userIdFromToken(token) {
  if (typeof token !== 'string' || token.length < 20 || token.length > 4096) return null;
  try {
    const r = await fetch(L.SUPABASE_URL + '/auth/v1/user', {
      headers: { apikey: L.SERVICE_KEY, Authorization: 'Bearer ' + token }
    });
    if (!r.ok) return null;
    const u = await r.json();
    return (u && typeof u.id === 'string' && /^[0-9a-f-]{36}$/i.test(u.id)) ? u.id : null;
  } catch (e) { return null; }
}

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  if (!L.dbReady()) return L.send(res, 503, { ok: false, error: 'server_not_configured' });

  const rl = L.rateLimit('push-sub:' + L.clientIp(req), 40, 60000, 0);
  if (!rl.ok) {
    res.setHeader('retry-after', String(rl.retryAfter || 30));
    return L.send(res, 429, { ok: false, error: 'too_many_requests' });
  }

  let body;
  try { body = await readJson(req); }
  catch (e) { return L.send(res, 400, { ok: false, error: 'bad_json' }); }

  if (req.method === 'POST') {
    const sub = (body && body.subscription) || body || {};
    const endpoint = parseEndpoint(sub.endpoint);
    const keys = sub.keys || {};
    const p256dh = b64url(keys.p256dh, 65);
    const auth = b64url(keys.auth, 16);
    if (!endpoint || !p256dh || !auth) return L.send(res, 400, { ok: false, error: 'invalid_subscription' });

    const fields = Array.isArray(body.fields)
      ? body.fields.filter(function (f) { return typeof f === 'string' && FIELD_RE.test(f); }).slice(0, MAX_FIELDS)
      : [];

    const userId = body.access_token ? await userIdFromToken(body.access_token) : null;

    const row = {
      endpoint: endpoint,
      p256dh: p256dh,
      auth: auth,
      fields: fields,
      user_id: userId,
      lang: 'ar',
      ua: L.clean(req.headers['user-agent'] || '', 180) || null,
      updated_at: new Date().toISOString()
    };

    const out = await L.sb('push_subscriptions?on_conflict=endpoint', {
      method: 'POST',
      body: row,
      prefer: 'resolution=merge-duplicates,return=minimal'
    });
    if (!out.ok) return L.send(res, 502, { ok: false, error: 'save_failed' });

    return L.send(res, 200, { ok: true, fields: fields.length, linked: !!userId });
  }

  if (req.method === 'DELETE') {
    const endpoint = parseEndpoint((body && body.endpoint) || (body && body.subscription && body.subscription.endpoint));
    if (!endpoint) return L.send(res, 400, { ok: false, error: 'invalid_endpoint' });

    const out = await L.sb('push_subscriptions?endpoint=eq.' + encodeURIComponent(endpoint), {
      method: 'DELETE', prefer: 'return=minimal'
    });
    if (!out.ok) return L.send(res, 502, { ok: false, error: 'delete_failed' });
    return L.send(res, 200, { ok: true, removed: true });
  }

  res.setHeader('allow', 'POST, DELETE');
  return L.send(res, 405, { ok: false, error: 'method_not_allowed' });
};
