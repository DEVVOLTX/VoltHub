// VoltHub — POST /api/request
// المتعلّم بيطلب شهادته من غير أي مفتاح في المتصفح. السيرفر بيتحقق من البيانات
// ويكتب صف واحد في certificate_requests بحالة pending، وبيرجّع الـid.
// الشهادة نفسها مش بتتصدر هنا: الإصدار بيحصل لما الأدمن يوافق.
//
// الجسم:
// { holder_name, holder_latin?, unit_name, unit_type, unit_sub?, evidence? }
// الرد:
// { ok:true, id:"uuid", status:"pending", duplicate?:true }

const L = require('./_lib');

// حقول الـevidence المسموح بيها. أي حاجة تانية بتتشال.
const EVIDENCE_KEYS = ['source', 'track', 'stage', 'steps', 'local', 'client', 'note'];
const MAX_EVIDENCE_BYTES = 8000;

function sanitizeEvidence(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out = {};
  EVIDENCE_KEYS.forEach(function (k) {
    if (raw[k] === undefined) return;
    out[k] = raw[k];
  });
  // السيرفر بيعيد كتابة الحقول اللي بتقول إن البيانات موثوقة: عمرها ما هتكون موثوقة
  out.trusted = false;
  out.source = L.clean(out.source || 'volthub-local-plan', 60);
  out.received_at = new Date().toISOString();
  let json = '';
  try { json = JSON.stringify(out); } catch (e) { return { trusted: false, received_at: out.received_at }; }
  if (json.length > MAX_EVIDENCE_BYTES) {
    return { trusted: false, source: out.source, received_at: out.received_at, note: 'evidence_too_large_trimmed' };
  }
  return out;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('allow', 'POST');
    return L.send(res, 405, { ok: false, error: 'method_not_allowed' });
  }
  if (!L.dbReady()) return L.send(res, 503, { ok: false, error: 'server_not_configured' });

  // 1) نفس الموقع بس: لو الطلب جاي من صفحة تانية، ارفضه
  const origin = String(req.headers.origin || '');
  const host = String(req.headers.host || '');
  const okOrigin = !origin || origin === L.SITE || (host && (origin === 'https://' + host || origin === 'http://' + host));
  if (!okOrigin) return L.send(res, 403, { ok: false, error: 'origin_not_allowed' });

  // 2) حد أقصى لكل IP: 4 طلبات في الساعة، وبين كل طلب وطلب 45 ثانية
  const ip = L.clientIp(req);
  const rl = L.rateLimit('req:' + ip, 4, 60 * 60 * 1000, 45 * 1000);
  if (!rl.ok) {
    res.setHeader('retry-after', String(rl.retryAfter || 60));
    return L.send(res, 429, { ok: false, error: 'rate_limited', retry_after: rl.retryAfter });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = null; }
  }
  if (!body || typeof body !== 'object') return L.send(res, 400, { ok: false, error: 'bad_json' });

  const holder_name = L.clean(body.holder_name, 120);
  const holder_latin = L.clean(body.holder_latin, 120) || null;
  const unit_name = L.clean(body.unit_name, 160);
  const unit_type = L.clean(body.unit_type, 20).toLowerCase();
  const unit_sub = L.clean(body.unit_sub, 200) || null;

  if (holder_name.length < 2) return L.send(res, 400, { ok: false, error: 'holder_name_required' });
  if (!unit_name) return L.send(res, 400, { ok: false, error: 'unit_name_required' });
  if (L.TYPES.indexOf(unit_type) === -1) return L.send(res, 400, { ok: false, error: 'unit_type_invalid', allowed: L.TYPES });

  // 3) لو نفس الاسم ونفس الوحدة اتبعتوا في آخر ١٠ دقايق، رجّع الطلب الموجود
  //    بدل ما نكدّس صفوف مكررة في الطابور
  const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const dup = await L.sb('certificate_requests?select=id,created_at&status=eq.pending' +
    '&holder_name=eq.' + encodeURIComponent(holder_name) +
    '&unit_name=eq.' + encodeURIComponent(unit_name) +
    '&created_at=gte.' + encodeURIComponent(since) + '&limit=1');
  if (dup.ok && Array.isArray(dup.data) && dup.data.length) {
    return L.send(res, 200, { ok: true, id: dup.data[0].id, status: 'pending', duplicate: true });
  }

  // 4) سقف للطابور نفسه: لو فيه أكتر من ٢٥٠ طلب مستني، وقّف الاستقبال
  //    لحد ما يراجع، بدل ما يتدفن تحت السبام
  const pend = await L.sb('certificate_requests?select=id&status=eq.pending&limit=251', { prefer: 'count=exact' });
  if (pend.ok && Array.isArray(pend.data) && pend.data.length > 250) {
    return L.send(res, 429, { ok: false, error: 'queue_full' });
  }

  const row = {
    holder_name,
    holder_latin,
    unit_name,
    unit_type,
    unit_sub,
    evidence: sanitizeEvidence(body.evidence),
    status: 'pending'
  };

  const out = await L.sb('certificate_requests', { method: 'POST', body: row });
  if (!out.ok) {
    return L.send(res, 502, { ok: false, error: 'insert_failed', status: out.status });
  }
  const created = (Array.isArray(out.data) && out.data[0]) || null;
  return L.send(res, 200, { ok: true, id: created ? created.id : null, status: 'pending' });
};
