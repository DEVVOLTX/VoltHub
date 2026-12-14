// VoltHub — /api/admin  (محمي بـx-issue-key = CERT_ISSUE_SECRET)
// GET  /api/admin?status=pending|approved|rejected|all   → قائمة الطلبات
// POST /api/admin  { id, action:'approve'|'reject'|'edit', ... }
//   approve → يصدر كود في certificates ويحفظه على الطلب
//   reject  → status rejected + admin_note
//   edit    → يعدّل اسم صاحب الشهادة أو اسم الوحدة قبل الموافقة

const L = require('./_lib');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// عدّاد محاولات المفتاح الغلط لكل IP (في الذاكرة: بيتصفّر لما الـinstance يتغيّر، فهو مطب سرعة مش حيطة)
const BAD_KEY_MAX = 10;
const BAD_KEY_WINDOW_MS = 60 * 60 * 1000;
const badKeys = new Map();

function badKeyState(ip) {
  const now = Date.now();
  let e = badKeys.get(ip);
  if (!e || now - e.first > BAD_KEY_WINDOW_MS) { e = { first: now, n: 0 }; badKeys.delete(ip); }
  return e;
}
function badKeyBlocked(ip) {
  const e = badKeys.get(ip);
  if (!e) return 0;
  const left = BAD_KEY_WINDOW_MS - (Date.now() - e.first);
  if (left <= 0) { badKeys.delete(ip); return 0; }
  return e.n >= BAD_KEY_MAX ? Math.ceil(left / 1000) : 0;
}
function badKeyHit(ip) {
  const e = badKeyState(ip);
  e.n += 1;
  badKeys.set(ip, e);
  if (badKeys.size > 5000) {
    const now = Date.now();
    badKeys.forEach(function (v, k) { if (now - v.first > BAD_KEY_WINDOW_MS) badKeys.delete(k); });
  }
}

// سطر لوج واحد لكل تعديل ناجح: وقت، نوع الإجراء، ورقم الطلب (من غير أي أسماء أو إيميلات)
function audit(action, requestId) {
  try { console.log(JSON.stringify({ ts: new Date().toISOString(), action: action, request_id: requestId })); } catch (e) {}
}

async function one(id) {
  const out = await L.sb('certificate_requests?select=*&id=eq.' + encodeURIComponent(id) + '&limit=1');
  if (!out.ok) return { error: 'lookup_failed', status: out.status };
  const row = (Array.isArray(out.data) && out.data[0]) || null;
  if (!row) return { error: 'not_found' };
  return { row };
}

async function patch(id, fields) {
  return L.sb('certificate_requests?id=eq.' + encodeURIComponent(id), { method: 'PATCH', body: fields });
}

// هدف «اعمل زي فلان»: المجال ورقم المرحلة بييجوا من الـevidence اللي المتصفح بعته،
// ورقم المرحلة الإجمالي من نص unit_sub ("... · المرحلة 2 من 19").
function evidenceOf(row) {
  const ev = row && row.evidence && typeof row.evidence === 'object' ? row.evidence : {};
  return ev;
}
function targetField(row) {
  const ev = evidenceOf(row);
  const id = ev.track && ev.track.id ? String(ev.track.id) : '';
  return id ? id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60) : null;
}
function targetStage(row) {
  const ev = evidenceOf(row);
  const idx = ev.stage && ev.stage.index ? Number(ev.stage.index) : 0;
  if (idx > 0 && idx < 1000) return idx;
  const m = String(row && row.unit_sub || '').match(/المرحلة\s*(\d+)\s*من\s*(\d+)/);
  return m ? Number(m[1]) : null;
}
function targetStages(row) {
  const m = String(row && row.unit_sub || '').match(/المرحلة\s*(\d+)\s*من\s*(\d+)/);
  return m ? Number(m[2]) : null;
}

module.exports = async function handler(req, res) {
  if (!L.configured()) return L.send(res, 503, { ok: false, error: 'server_not_configured' });
  const ip = L.clientIp(req);
  const wait = badKeyBlocked(ip);
  if (wait) {
    res.setHeader('retry-after', String(wait));
    return L.send(res, 429, { ok: false, error: 'rate_limited', retry_after: wait });
  }
  if (!L.authed(req)) {
    badKeyHit(ip);
    return L.send(res, 401, { ok: false, error: 'unauthorized' });
  }

  if (req.method === 'GET') {
    const url = new URL(req.url, 'http://x');
    const status = String(url.searchParams.get('status') || 'pending');
    const filter = ['pending', 'approved', 'rejected'].indexOf(status) === -1 ? '' : '&status=eq.' + status;
    const out = await L.sb('certificate_requests?select=*&order=created_at.desc&limit=100' + filter);
    if (!out.ok) return L.send(res, 502, { ok: false, error: 'list_failed', status: out.status });
    return L.send(res, 200, { ok: true, requests: Array.isArray(out.data) ? out.data : [] });
  }

  if (req.method !== 'POST') {
    res.setHeader('allow', 'GET, POST');
    return L.send(res, 405, { ok: false, error: 'method_not_allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = null; }
  }
  if (!body || typeof body !== 'object') return L.send(res, 400, { ok: false, error: 'bad_json' });

  const id = String(body.id || '').trim();
  if (!UUID.test(id)) return L.send(res, 400, { ok: false, error: 'bad_id' });

  const action = String(body.action || '').trim();
  const found = await one(id);
  if (found.error) return L.send(res, found.error === 'not_found' ? 404 : 502, { ok: false, error: found.error });
  const row = found.row;

  if (action === 'edit') {
    const fields = {};
    if (body.holder_name !== undefined) fields.holder_name = L.clean(body.holder_name, 120);
    if (body.holder_latin !== undefined) fields.holder_latin = L.clean(body.holder_latin, 120) || null;
    if (body.unit_name !== undefined) fields.unit_name = L.clean(body.unit_name, 160);
    if (body.unit_sub !== undefined) fields.unit_sub = L.clean(body.unit_sub, 200) || null;
    if (body.email !== undefined) fields.email = L.clean(body.email, 160) || null;
    if (body.unit_type !== undefined) {
      const t = L.clean(body.unit_type, 20).toLowerCase();
      if (L.TYPES.indexOf(t) === -1) return L.send(res, 400, { ok: false, error: 'unit_type_invalid', allowed: L.TYPES });
      fields.unit_type = t;
    }
    if (fields.holder_name !== undefined && fields.holder_name.length < 2) {
      return L.send(res, 400, { ok: false, error: 'holder_name_required' });
    }
    if (!Object.keys(fields).length) return L.send(res, 400, { ok: false, error: 'nothing_to_edit' });
    const out = await patch(id, fields);
    if (!out.ok) return L.send(res, 502, { ok: false, error: 'update_failed', status: out.status });
    audit('edit', id);
    return L.send(res, 200, { ok: true, request: (Array.isArray(out.data) && out.data[0]) || null });
  }

  if (action === 'reject') {
    if (row.status === 'approved') return L.send(res, 409, { ok: false, error: 'already_approved', code: row.code });
    const out = await patch(id, {
      status: 'rejected',
      admin_note: L.clean(body.admin_note, 500) || null,
      reviewed_at: new Date().toISOString()
    });
    if (!out.ok) return L.send(res, 502, { ok: false, error: 'update_failed', status: out.status });
    audit('reject', id);
    return L.send(res, 200, { ok: true, request: (Array.isArray(out.data) && out.data[0]) || null });
  }

  if (action === 'approve') {
    if (row.status === 'approved') {
      return L.send(res, 200, { ok: true, already: true, code: row.code, request: row });
    }
    const issued = await L.issueCertificate({
      holder_name: row.holder_name,
      holder_latin: row.holder_latin,
      unit_name: row.unit_name,
      unit_type: row.unit_type,
      unit_sub: row.unit_sub,
      issued_on: L.todayInCairo(),
      field_id: targetField(row),
      stage_index: targetStage(row),
      stages_total: targetStages(row)
    });
    if (!issued.ok) {
      return L.send(res, 502, {
        ok: false, error: 'issue_failed',
        status: issued.error ? issued.error.status : null,
        detail: issued.error ? String(issued.error.text || '').slice(0, 300) : null
      });
    }
    audit('approve', id);
    const out = await patch(id, {
      status: 'approved',
      code: issued.code,
      reviewed_at: new Date().toISOString()
    });
    if (!out.ok) {
      // الشهادة اتصدرت فعلاً والكود ده صالح — بس الطلب ما اتحدّثش.
      return L.send(res, 502, {
        ok: false, error: 'request_update_failed',
        code: issued.code,
        verify_url: L.SITE + '/v/' + issued.code,
        status: out.status
      });
    }
    return L.send(res, 200, {
      ok: true,
      code: issued.code,
      verify_url: L.SITE + '/v/' + issued.code,
      request: (Array.isArray(out.data) && out.data[0]) || null
    });
  }

  return L.send(res, 400, { ok: false, error: 'unknown_action', allowed: ['approve', 'reject', 'edit'] });
};
