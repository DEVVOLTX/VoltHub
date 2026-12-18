// VoltHub — GET /api/stats
// بيرجّع رقم واحد بس: عدد الشهادات الصادرة من جدول certificates.
// مفيش أي بيانات شخصية، ولا أسماء، ولا تفاصيل عن أي حد.
// الرد بيتكاش على الـedge ساعة، فسوبابيز بيتسأل مرة في الساعة على الأكثر.

const L = require('./_lib');

const CACHE = 'public, s-maxage=3600, stale-while-revalidate=86400';

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', CACHE);
  res.end(JSON.stringify(body));
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('allow', 'GET');
    return json(res, 405, { ok: false, error: 'method_not_allowed' });
  }
  if (!L.dbReady()) return json(res, 503, { ok: false, error: 'server_not_configured' });

  try {
    const r = await fetch(L.SUPABASE_URL + '/rest/v1/certificates?select=code&limit=1', {
      headers: {
        apikey: L.SERVICE_KEY,
        Authorization: 'Bearer ' + L.SERVICE_KEY,
        Prefer: 'count=exact',
        Range: '0-0'
      }
    });
    if (!r.ok) return json(res, 502, { ok: false, error: 'lookup_failed' });

    const cr = String(r.headers.get('content-range') || '');
    const total = parseInt(cr.split('/')[1], 10);
    return json(res, 200, { ok: true, certificates: Number.isFinite(total) ? total : 0 });
  } catch (e) {
    return json(res, 502, { ok: false, error: 'lookup_failed' });
  }
};
