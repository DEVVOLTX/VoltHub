// VoltHub — POST /api/suggest-mod
// مراجعة الاقتراحات: قايمة اللي مستني، والنشر، وتحويل الحالة لـ«اتنفّذ ✅».
// محمي بنفس مفتاح الإدارة بتاع الشهادات: هيدر x-issue-key = CERT_ISSUE_SECRET.
// من غير المفتاح ده مفيش أي قراءة ولا تعديل — حتى لو حد عرف الرابط.
//
// الجسم:
// { action:'list', status:'pending'|'open'|'done'|'all' }
// { action:'set',  id:'uuid', status:'open'|'done'|'pending' }
// الرد: { ok:true, items:[...] } أو { ok:true, id, status }

const L = require('./_lib');

const STATUSES = ['pending', 'open', 'done'];

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('allow', 'POST');
    return L.send(res, 405, { ok: false, error: 'method_not_allowed' });
  }
  if (!L.ISSUE_SECRET) return L.send(res, 503, { ok: false, error: 'admin_key_not_configured' });
  if (!L.authed(req)) return L.send(res, 401, { ok: false, error: 'unauthorized' });
  if (!L.dbReady()) return L.send(res, 503, { ok: false, error: 'server_not_configured' });

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = null; }
  }
  if (!body || typeof body !== 'object') return L.send(res, 400, { ok: false, error: 'bad_json' });

  const action = L.clean(body.action, 12) || 'list';

  async function rowsFor(status) {
    const filter = (status && status !== 'all') ? ('&status=eq.' + encodeURIComponent(status)) : '';
    const out = await L.sb('suggestions?select=id,message,rating,kind,created_at,status,page,user_agent&order=created_at.desc&limit=100' + filter);
    if (!out.ok || !Array.isArray(out.data)) return { ok: false, error: 'read_failed' };
    const ids = out.data.map(r => r.id);
    const counts = {};
    if (ids.length) {
      const vs = await L.sb('suggestion_votes?select=suggestion_id&suggestion_id=in.(' + ids.join(',') + ')');
      if (vs.ok && Array.isArray(vs.data)) vs.data.forEach(v => { counts[v.suggestion_id] = (counts[v.suggestion_id] || 0) + 1; });
    }
    return { ok: true, items: out.data.map(r => Object.assign({}, r, { votes: counts[r.id] || 0 })) };
  }

  if (action === 'list') {
    const status = L.clean(body.status, 12) || 'pending';
    const out = await rowsFor(status);
    if (!out.ok) return L.send(res, 502, { ok: false, error: out.error });
    return L.send(res, 200, out);
  }

  if (action === 'set') {
    const id = /^[0-9a-f-]{36}$/i.test(String(body.id || '')) ? String(body.id) : '';
    const status = L.clean(body.status, 12);
    if (!id) return L.send(res, 400, { ok: false, error: 'id_invalid' });
    if (STATUSES.indexOf(status) === -1) return L.send(res, 400, { ok: false, error: 'status_invalid', allowed: STATUSES });

    const upd = await L.sb('suggestions?id=eq.' + encodeURIComponent(id), { method: 'PATCH', body: { status: status } });
    if (!upd.ok) return L.send(res, 502, { ok: false, error: 'update_failed', status: upd.status });
    const row = (Array.isArray(upd.data) && upd.data[0]) || null;
    return L.send(res, 200, { ok: true, id: id, status: row ? row.status : status });
  }

  return L.send(res, 400, { ok: false, error: 'action_invalid', allowed: ['list', 'set'] });
};
