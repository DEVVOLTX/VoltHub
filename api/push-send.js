// VoltHub — /api/push-send
// بيبعت إشعار Web Push للأجهزة المسجلة.
//
// محمي بمفتاح سري واحد: هيدر x-push-key (أو Authorization: Bearer <المفتاح>).
// المفتاح هو PUSH_SEND_SECRET في Vercel، ومحدش بيشوفه غير السيرفر
// والـGitHub Action (اللي بيقراه من GitHub Secrets).
//
// POST /api/push-send
// {
//   "audience": "all" | "field" | "user",   ← افتراضي all
//   "field": "cyber",                        ← لو audience = field
//   "user_id": "uuid",                       ← لو audience = user
//   "kind": "daily" | "content" | "opportunity" | "certificate" | "stuck",
//   "title": "…", "body": "…", "url": "/#/plan",   ← اختياري، ليهم نص جاهز
//   "dedupeKey": "daily-2026-12-21",         ← اختياري، بيمنع التكرار
//   "dryRun": true                           ← اختياري، بيعدّ بس من غير إرسال
// }
// بيرجّع أعداد بس: { ok, targeted, sent, removed, failed }
//
// GET /api/push-send  (للـcron) = نفس إشعار «خطة النهاردة» مرة واحدة في اليوم.

const L = require('./_lib');
const P = require('./_push');

const SECRET = process.env.PUSH_SEND_SECRET || '';

// قوة السر: أقل طول ٢٤ حرف، ومش قيمة تجريبية معروفة.
// سر ضعيف = أي حد يخمّنه يبعت push لكل الأجهزة المسجلة.
const MIN_SECRET = 24;
function secretOk() {
  const s = String(SECRET || '');
  if (s.length < MIN_SECRET) return false;
  if (/^(change|test|demo|secret|password|admin|volthub|example)/i.test(s)) return false;
  if (/^(.{1,4})\1+$/.test(s)) return false;
  return true;
}
const KINDS = ['daily', 'content', 'opportunity', 'certificate', 'stuck', 'general'];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

function authed(req) {
  if (!SECRET) return false;
  const key = String(req.headers['x-push-key'] || '');
  if (key && L.safeEqual(key, SECRET)) return true;
  const m = String(req.headers['authorization'] || '').match(/^Bearer\s+(.+)$/i);
  return !!(m && L.safeEqual(m[1].trim(), SECRET));
}

module.exports = async function handler(req, res) {
  if (!SECRET) return L.send(res, 503, { ok: false, error: 'server_not_configured' });
  if (!secretOk()) return L.send(res, 503, { ok: false, error: 'weak_secret', min: MIN_SECRET });
  // سقف لكل IP: مفتاح مسرّب مايتحولش لمدفع سبام على كل الأجهزة
  const rl = L.rateLimit('pushsend:' + L.clientIp(req), 30, 60 * 1000, 0);
  if (!rl.ok) {
    res.setHeader('retry-after', String(rl.retryAfter || 30));
    return L.send(res, 429, { ok: false, error: 'rate_limited', retry_after: rl.retryAfter });
  }
  if (!authed(req)) return L.send(res, 401, { ok: false, error: 'unauthorized' });
  if (!P.ready()) return L.send(res, 503, { ok: false, error: 'push_not_configured' });

  // GET = الـcron اليومي: مرة واحدة في اليوم لكل جهاز (الـdedupe بيمنع التكرار)
  if (req.method === 'GET') {
    const out = await P.send({ kind: 'daily', audience: 'all', dedupeKey: 'daily-' + L.todayInCairo() });
    return L.send(res, out.ok ? 200 : 502, out);
  }

  if (req.method !== 'POST') {
    res.setHeader('allow', 'GET, POST');
    return L.send(res, 405, { ok: false, error: 'method_not_allowed' });
  }

  let body;
  try { body = await readJson(req); }
  catch (e) { return L.send(res, 400, { ok: false, error: 'bad_json' }); }

  const audience = ['all', 'field', 'user'].indexOf(body.audience) !== -1 ? body.audience : 'all';
  const kind = KINDS.indexOf(body.kind) !== -1 ? body.kind : 'general';
  const field = typeof body.field === 'string' && /^[a-z0-9-]{1,40}$/i.test(body.field) ? body.field : '';
  const userId = typeof body.user_id === 'string' && UUID_RE.test(body.user_id) ? body.user_id : '';
  const dedupeKey = typeof body.dedupeKey === 'string' && /^[A-Za-z0-9:_-]{1,80}$/.test(body.dedupeKey) ? body.dedupeKey : '';

  if (audience === 'field' && !field) return L.send(res, 400, { ok: false, error: 'field_required' });
  if (audience === 'user' && !userId) return L.send(res, 400, { ok: false, error: 'user_id_required' });

  const out = await P.send({
    audience: audience,
    field: field,
    user_id: userId,
    kind: kind,
    title: typeof body.title === 'string' ? L.plain(body.title, 120) : '',
    body: typeof body.body === 'string' ? L.plain(body.body, 600) : '',
    url: typeof body.url === 'string' ? body.url : '',
    tag: typeof body.tag === 'string' ? body.tag : '',
    dedupeKey: dedupeKey,
    dryRun: body.dryRun === true
  });

  return L.send(res, out.ok ? 200 : 502, out);
};
