// VoltHub — POST /api/issue  (محمي بـx-issue-key = CERT_ISSUE_SECRET)
// إصدار شهادة مباشرة من غير طلب. /api/admin بينادي نفس المنطق لما يوافق على طلب،
// وده بيفضل موجود لو حبيت تصدر شهادة بإيدك من سطر أوامر.
//
//   curl -X POST https://volt-hub-tau.vercel.app/api/issue \
//     -H "x-issue-key: $CERT_ISSUE_SECRET" -H "content-type: application/json" \
//     -d '{"holder_name":"عمرو عصام","unit_name":"بايثون","unit_type":"language","issued_on":"2026-12-02"}'

const L = require('./_lib');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('allow', 'POST');
    return L.send(res, 405, { ok: false, error: 'method_not_allowed' });
  }
  if (!L.configured()) return L.send(res, 503, { ok: false, error: 'server_not_configured' });
  if (!L.authed(req)) return L.send(res, 401, { ok: false, error: 'unauthorized' });

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = null; }
  }
  if (!body || typeof body !== 'object') return L.send(res, 400, { ok: false, error: 'bad_json' });

  const holder_name = L.clean(body.holder_name, 120);
  const unit_name = L.clean(body.unit_name, 160);
  const unit_type = L.clean(body.unit_type, 20).toLowerCase();
  const issued_on = L.clean(body.issued_on, 10) || L.todayInCairo();
  const holder_email = L.clean(body.holder_email, 160).toLowerCase();

  if (!holder_name) return L.send(res, 400, { ok: false, error: 'holder_name_required' });
  if (!unit_name) return L.send(res, 400, { ok: false, error: 'unit_name_required' });
  if (L.TYPES.indexOf(unit_type) === -1) return L.send(res, 400, { ok: false, error: 'unit_type_invalid', allowed: L.TYPES });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(issued_on)) {
    return L.send(res, 400, { ok: false, error: 'issued_on_invalid', expected: 'YYYY-MM-DD' });
  }

  const issued = await L.issueCertificate({
    holder_name,
    holder_latin: L.clean(body.holder_latin, 120) || null,
    unit_name,
    unit_type,
    unit_sub: L.clean(body.unit_sub, 200) || null,
    issued_on,
    /* اختياري: إيميل صاحب الشهادة — بيربط الشهادة بحسابه عشان يضيف مشاريع */
    holder_email: holder_email || null
  });
  if (!issued.ok) {
    return L.send(res, 502, {
      ok: false, error: 'insert_failed',
      status: issued.error ? issued.error.status : null,
      detail: issued.error ? String(issued.error.text || '').slice(0, 300) : 'code_collision'
    });
  }
  return L.send(res, 200, {
    ok: true,
    code: issued.code,
    verify_url: L.SITE + '/v/' + issued.code,
    certificate: issued.row
  });
};
