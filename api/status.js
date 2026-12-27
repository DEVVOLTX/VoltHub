// VoltHub — GET /api/status?id=<request uuid>
// المتعلّم بيسأل عن حالة طلبه. مفيش حسابات، فالـid نفسه (uuid عشوائي) هو المفتاح.
// بيرجّع الحالة والكود بس، مفيش أي بيانات تانية عن الطابور.

const L = require('./_lib');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('allow', 'GET');
    return L.send(res, 405, { ok: false, error: 'method_not_allowed' });
  }
  if (!L.dbReady()) return L.send(res, 503, { ok: false, error: 'server_not_configured' });

  const ip = L.clientIp(req);
  const rl = L.rateLimit('status:' + ip, 120, 60 * 60 * 1000, 0);
  if (!rl.ok) {
    res.setHeader('retry-after', String(rl.retryAfter || 60));
    return L.send(res, 429, { ok: false, error: 'rate_limited', retry_after: rl.retryAfter });
  }

  const url = new URL(req.url, 'http://x');
  const id = String(url.searchParams.get('id') || '').trim();
  if (!UUID.test(id)) return L.send(res, 400, { ok: false, error: 'bad_id' });

  const out = await L.sb('certificate_requests?select=status,code,unit_name,unit_type,created_at,reviewed_at,admin_note' +
    '&id=eq.' + encodeURIComponent(id) + '&limit=1');
  if (!out.ok) return L.send(res, 502, { ok: false, error: 'lookup_failed', status: out.status });

  const row = (Array.isArray(out.data) && out.data[0]) || null;
  if (!row) return L.send(res, 404, { ok: false, error: 'not_found' });

  return L.send(res, 200, {
    ok: true,
    status: row.status,
    code: row.code || null,
    verify_url: row.code ? L.SITE + '/v/' + row.code : null,
    /* لينك «أضفها على LinkedIn» جاهز من السيرفر — نفس الدالة اللي
       /api/cert بيستخدمها، فصفحة الطلب مش محتاجة تبنيه بنفسها. */
    linkedin_url: row.code
      ? L.linkedInUrl({
          code: row.code,
          unit_name: row.unit_name,
          issued_on: String(row.reviewed_at || row.created_at || '').slice(0, 10),
          verify_url: L.SITE + '/v/' + row.code
        })
      : null,
    unit_name: row.unit_name,
    unit_type: row.unit_type,
    created_at: row.created_at,
    reviewed_at: row.reviewed_at,
    // ملاحظة الأدمن بتظهر للمتعلّم في حالة الرفض بس
    admin_note: row.status === 'rejected' ? (row.admin_note || null) : null
  });
};
