// VoltHub — GET /api/record?code=XXXX-XXXX
// السجل الكامل لشهادة واحدة: البيانات الأساسية + وقت المذاكرة + نتايج الامتحانات
// + المشاريع وتقييم الـAI + البصمة. ده اللي صفحة /v/<code> وصفحة «شهاداتي» بيقروا منه.
//
// ليه السيرفر مش المتصفح: جدول certificates مقفول على anon (شوف
// docs/sql-certificate-record.sql سطر ١٠)، فالقراءة بتحصل بمفتاح السيرفر هنا.
// الرد بيرجّع نفس شكل L.publicRecord — مفيش إيميل ولا أي بيانات خاصة جواه.

const L = require('./_lib');

// الكود المخزّن ٨ حروف والشرطة بعد الرابع (randomCode في _lib.js).
// بنقبل اللي المستخدم بيكتبه بأي شكل: حروف صغيرة، من غير شرطة، بمسافات.
const CODE_CHARS = /^[A-Z0-9]{6,12}$/;

function normCode(raw) {
  const up = String(raw == null ? '' : raw).toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!CODE_CHARS.test(up)) return '';
  if (up.length === 8) return up.slice(0, 4) + '-' + up.slice(4);
  return up;
}

// الشكل القديم بيتخزن زي ما هو، فبنجرّب الشكلين قبل ما نقول مش موجود
async function findRow(code) {
  const first = await L.sb('certificates?select=*&code=eq.' + encodeURIComponent(code) + '&limit=1');
  if (!first.ok) return first;
  const row = (Array.isArray(first.data) && first.data[0]) || null;
  if (row) return { ok: true, row: row };
  const bare = code.replace(/-/g, '');
  if (bare === code) return { ok: true, row: null };
  const second = await L.sb('certificates?select=*&code=eq.' + encodeURIComponent(bare) + '&limit=1');
  if (!second.ok) return second;
  return { ok: true, row: (Array.isArray(second.data) && second.data[0]) || null };
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('allow', 'GET');
    return L.send(res, 405, { ok: false, error: 'method_not_allowed' });
  }
  if (!L.dbReady()) return L.send(res, 503, { ok: false, error: 'server_not_configured' });

  const ip = L.clientIp(req);
  const rl = L.rateLimit('record:' + ip, 240, 60 * 60 * 1000, 0);
  if (!rl.ok) {
    res.setHeader('retry-after', String(rl.retryAfter || 60));
    return L.send(res, 429, { ok: false, error: 'rate_limited', retry_after: rl.retryAfter });
  }

  const url = new URL(req.url, 'http://x');
  const code = normCode(url.searchParams.get('code'));
  if (!code) return L.send(res, 400, { ok: false, error: 'bad_code' });

  let out;
  try {
    out = await findRow(code);
  } catch (e) {
    return L.send(res, 502, { ok: false, error: 'lookup_failed' });
  }
  if (!out.ok) return L.send(res, 502, { ok: false, error: 'lookup_failed', status: out.status });

  const row = out.row;
  // كود مش موجود: 404 برسالة مفهومة، مش 500 ولا صفحة بيضا
  if (!row) return L.send(res, 404, { ok: false, error: 'not_found', code: code });

  const body = L.publicRecord(row);

  // لو CERT_ISSUE_SECRET مش متظبط على السيرفر، البصمة المحسوبة دلوقتي مش هتطابق
  // أي بصمة قديمة — وده هيخلي كل شهادة تقول «السجل متعدّل» وهي سليمة.
  // في الحالة دي بنتعامل معاها كسجل قديم (legacy) بدل ما نطلق إنذار غلط.
  if (!L.ISSUE_SECRET && body.integrity === 'mismatch') body.integrity = 'legacy';

  // مين باصص: صاحب الشهادة ولا زائر؟ بيتحدد من توكن الجلسة لو موجود.
  // الفورم في js/cert-record.js بيعتمد على viewer.is_owner عشان يعرض
  // «أضف مشروع» لصاحب الشهادة بس.
  body.viewer = { signed_in: false, is_owner: false };
  const token = L.bearer(req);
  if (token) {
    const user = await L.userFromToken(token);
    if (user) {
      const owner = String(row.holder_email || '').toLowerCase();
      body.viewer = { signed_in: true, is_owner: !!owner && owner === user.email };
    }
  }

  return L.send(res, 200, body);
};
