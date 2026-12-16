// VoltHub — /api/suggest
// لوحة الاقتراحات العامة + الإرسال + التصويت.
//
// GET  /api/suggest?sort=new|top&limit=60
//      بيرجّع الاقتراحات المنشورة بس (status = open أو done) مع عدد التصويتات،
//      ومتوسط التقييم. مفيش أي قراءة مباشرة من المتصفح على الجدول.
//
// POST /api/suggest { action:'create', message, rating, kind?, page?, client_id? }
//      بيكتب اقتراح جديد بحالة pending (مستني المراجعة) وبيرجّع { id, status }.
//      الاقتراح اللي لسه في المراجعة مبيظهرش لحد غير صاحبه (العميل بيحتفظ بيه عنده).
//
// POST /api/suggest { action:'vote', suggestion_id, voter_id }
//      تصويت واحد لكل جهاز لكل اقتراح (unique في قاعدة البيانات).
//
// لو Supabase مش متظبط، بيرجّع 503 وده بيرجّع للعميل وضعه الآمن:
// الاقتراح بيتحفظ على جهاز المستخدم ويتبعت لوحده بعدين.

const crypto = require('crypto');
const L = require('./_lib');

const KINDS = ['problem', 'idea', 'content'];
const MIN_LEN = 3;
const MAX_LEN = 1200;
const PUBLISHED = ['open', 'done'];
const IP_SALT = process.env.SUGGEST_IP_SALT || 'volthub-suggest-v1';

function ipHash(ip) {
  return crypto.createHash('sha256').update(IP_SALT + '|' + String(ip || '')).digest('hex').slice(0, 32);
}
function num(v) { const n = Number(v); return isFinite(n) ? n : 0; }
function safeId(v) { return /^[0-9a-f-]{36}$/i.test(String(v || '')) ? String(v) : ''; }
function safeVoter(v) { return String(v || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 48); }

async function list(sort, limit) {
  const rows = await L.sb('suggestions?select=id,message,rating,kind,created_at,status' +
    '&status=in.(open,done)&order=created_at.desc&limit=' + limit);
  if (!rows.ok || !Array.isArray(rows.data)) return { ok: false, error: 'read_failed', status: rows.status };

  const ids = rows.data.map(r => r.id).filter(Boolean);
  const counts = {};
  if (ids.length) {
    const vs = await L.sb('suggestion_votes?select=suggestion_id&suggestion_id=in.(' + ids.join(',') + ')');
    if (vs.ok && Array.isArray(vs.data)) {
      vs.data.forEach(v => { counts[v.suggestion_id] = (counts[v.suggestion_id] || 0) + 1; });
    }
  }

  const items = rows.data.map(r => ({
    id: r.id,
    message: r.message,
    rating: r.rating == null ? null : Number(r.rating),
    kind: r.kind || null,
    created_at: r.created_at,
    status: r.status,
    votes: counts[r.id] || 0
  }));

  if (sort === 'top') items.sort((a, b) => (b.votes - a.votes) || (new Date(b.created_at) - new Date(a.created_at)));
  else items.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  const rated = items.filter(i => i.rating);
  const stats = {
    published: items.length,
    rated: rated.length,
    avg_rating: rated.length ? Math.round((rated.reduce((a, i) => a + i.rating, 0) / rated.length) * 10) / 10 : null,
    done: items.filter(i => i.status === 'done').length,
    votes: items.reduce((a, i) => a + i.votes, 0)
  };
  return { ok: true, items: items, stats: stats };
}

module.exports = async function handler(req, res) {
  const url = String(req.url || '');
  const qs = url.indexOf('?') >= 0 ? new URLSearchParams(url.slice(url.indexOf('?') + 1)) : new URLSearchParams();

  if (req.method === 'GET') {
    if (!L.dbReady()) return L.send(res, 503, { ok: false, error: 'server_not_configured', items: [], stats: null });
    const sort = qs.get('sort') === 'top' ? 'top' : 'new';
    let limit = parseInt(qs.get('limit'), 10);
    if (!isFinite(limit) || limit < 1) limit = 60;
    limit = Math.min(limit, 100);
    const out = await list(sort, limit);
    if (!out.ok) return L.send(res, 502, { ok: false, error: out.error });
    // كاش دقيقة على الحافة: اللوحة عامة ومبتتغيرش كل ثانية
    res.setHeader('cache-control', 'public, max-age=30, s-maxage=60, stale-while-revalidate=120');
    return L.send(res, 200, out);
  }

  if (req.method !== 'POST') {
    res.setHeader('allow', 'GET, POST');
    return L.send(res, 405, { ok: false, error: 'method_not_allowed' });
  }
  if (!L.dbReady()) return L.send(res, 503, { ok: false, error: 'server_not_configured' });

  const origin = String(req.headers.origin || '');
  const host = String(req.headers.host || '');
  const okOrigin = !origin || origin === L.SITE || (host && (origin === 'https://' + host || origin === 'http://' + host));
  if (!okOrigin) return L.send(res, 403, { ok: false, error: 'origin_not_allowed' });

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = null; }
  }
  if (!body || typeof body !== 'object') return L.send(res, 400, { ok: false, error: 'bad_json' });

  const action = L.clean(body.action, 12) || 'create';
  const ip = L.clientIp(req);

  /* ---------- تصويت ---------- */
  if (action === 'vote') {
    const rl = L.rateLimit('sugvote:' + ip, 120, 60 * 60 * 1000, 150);
    if (!rl.ok) {
      res.setHeader('retry-after', String(rl.retryAfter || 30));
      return L.send(res, 429, { ok: false, error: 'rate_limited', retry_after: rl.retryAfter });
    }
    const suggestionId = safeId(body.suggestion_id);
    const voterId = safeVoter(body.voter_id);
    if (!suggestionId) return L.send(res, 400, { ok: false, error: 'suggestion_id_invalid' });
    if (voterId.length < 6) return L.send(res, 400, { ok: false, error: 'voter_id_invalid' });

    const target = await L.sb('suggestions?select=id,status&id=eq.' + encodeURIComponent(suggestionId) + '&limit=1');
    if (!target.ok || !Array.isArray(target.data) || !target.data.length) {
      return L.send(res, 404, { ok: false, error: 'not_found' });
    }
    if (PUBLISHED.indexOf(target.data[0].status) === -1) {
      return L.send(res, 409, { ok: false, error: 'not_published' });
    }

    const ins = await L.sb('suggestion_votes', { method: 'POST', prefer: 'return=minimal', body: { suggestion_id: suggestionId, voter_id: voterId } });
    if (!ins.ok && ins.status !== 409) {
      return L.send(res, 502, { ok: false, error: 'vote_failed', status: ins.status });
    }
    const after = await L.sb('suggestion_votes?select=suggestion_id&suggestion_id=eq.' + encodeURIComponent(suggestionId));
    const votes = after.ok && Array.isArray(after.data) ? after.data.length : null;
    return L.send(res, 200, { ok: true, id: suggestionId, votes: votes, duplicate: !ins.ok });
  }

  /* ---------- اقتراح جديد ---------- */
  const rl = L.rateLimit('sug:' + ip, 6, 60 * 60 * 1000, 15 * 1000);
  if (!rl.ok) {
    res.setHeader('retry-after', String(rl.retryAfter || 60));
    return L.send(res, 429, { ok: false, error: 'rate_limited', retry_after: rl.retryAfter });
  }

  const message = L.clean(body.message, MAX_LEN + 40);
  if (message.length < MIN_LEN) return L.send(res, 400, { ok: false, error: 'message_required' });
  if (message.length > MAX_LEN) return L.send(res, 400, { ok: false, error: 'message_too_long' });

  let rating = null;
  if (body.rating !== undefined && body.rating !== null && body.rating !== '') {
    const n = Number(body.rating);
    if (!isFinite(n) || Math.round(n) !== n || n < 1 || n > 5) return L.send(res, 400, { ok: false, error: 'rating_invalid' });
    rating = Math.round(n);
  }

  const kind = body.kind ? L.clean(body.kind, 20).toLowerCase() : null;
  if (kind && KINDS.indexOf(kind) === -1) return L.send(res, 400, { ok: false, error: 'kind_invalid', allowed: KINDS });

  const page = L.clean(body.page, 120) || null;
  const clientId = L.clean(body.client_id, 60) || null;
  const ua = L.clean(req.headers['user-agent'] || '', 220) || null;

  if (clientId) {
    const dup = await L.sb('suggestions?select=id,status&client_id=eq.' + encodeURIComponent(clientId) + '&limit=1');
    if (dup.ok && Array.isArray(dup.data) && dup.data.length) {
      return L.send(res, 200, { ok: true, id: dup.data[0].id, status: dup.data[0].status, duplicate: true });
    }
  }

  const row = {
    message: message.slice(0, MAX_LEN),
    rating: rating,
    kind: kind,
    page: page,
    client_id: clientId,
    user_agent: ua,
    ip_hash: ipHash(ip),
    status: 'pending' /* لازم موافقة قبل النشر — مفيش سبام على لوحة عامة */
  };

  const out = await L.sb('suggestions', { method: 'POST', body: row });
  if (!out.ok && out.status === 409) return L.send(res, 200, { ok: true, id: null, status: 'pending', duplicate: true });
  if (!out.ok) return L.send(res, 502, { ok: false, error: 'insert_failed', status: out.status });
  const created = (Array.isArray(out.data) && out.data[0]) || null;
  return L.send(res, 200, { ok: true, id: created ? created.id : null, status: 'pending' });
};
