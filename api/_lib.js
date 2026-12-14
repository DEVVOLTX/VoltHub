// VoltHub — helpers مشتركة بين الـAPI endpoints (مش route، الملف بيبدأ بـ_)
const crypto = require('crypto');

const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const ISSUE_SECRET = process.env.CERT_ISSUE_SECRET || '';
const SITE = (process.env.SITE_URL || 'https://volt-hub-tau.vercel.app').replace(/\/+$/, '');

const TYPES = ['language', 'stage', 'track', 'field'];
// من غير I و L و O و 0 و 1 عشان الكود ما يتلخبطش لما حد ينقله بالإيد
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function dbReady() { return !!(SUPABASE_URL && SERVICE_KEY); }
function configured() { return dbReady() && !!ISSUE_SECRET; }

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify(body));
}

function clean(v, max) {
  if (v == null) return '';
  return String(v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max || 200);
}

function todayInCairo() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(new Date());
}

function randomCode() {
  const bytes = crypto.randomBytes(8);
  let out = '';
  for (let i = 0; i < 8; i++) {
    if (i === 4) out += '-';
    out += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return out;
}

function safeEqual(a, b) {
  const A = Buffer.from(String(a || ''), 'utf8');
  const B = Buffer.from(String(b || ''), 'utf8');
  if (A.length !== B.length || A.length === 0) return false;
  return crypto.timingSafeEqual(A, B);
}

// مفتاح الإدارة هو نفسه CERT_ISSUE_SECRET، وبييجي في هيدر x-issue-key
function authed(req) {
  if (!ISSUE_SECRET) return false;
  return safeEqual(req.headers['x-issue-key'] || '', ISSUE_SECRET);
}

function clientIp(req) {
  const xf = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return xf || String(req.headers['x-real-ip'] || '') || 'unknown';
}

// rate limit بسيط في الذاكرة. على Vercel كل instance ليه ذاكرته،
// فهو حاجز مش جدار: بيرفع تكلفة السبام بس مش بيمنعه ١٠٠٪.
const buckets = new Map();
function rateLimit(key, max, windowMs, minGapMs) {
  const now = Date.now();
  const arr = (buckets.get(key) || []).filter(t => now - t < windowMs);
  if (minGapMs && arr.length && now - arr[arr.length - 1] < minGapMs) {
    buckets.set(key, arr);
    return { ok: false, retryAfter: Math.ceil((minGapMs - (now - arr[arr.length - 1])) / 1000) };
  }
  if (arr.length >= max) {
    buckets.set(key, arr);
    return { ok: false, retryAfter: Math.ceil((windowMs - (now - arr[0])) / 1000) };
  }
  arr.push(now);
  buckets.set(key, arr);
  if (buckets.size > 5000) buckets.clear();
  return { ok: true };
}

async function sb(path, opts) {
  opts = opts || {};
  const headers = {
    apikey: SERVICE_KEY,
    Authorization: 'Bearer ' + SERVICE_KEY,
    'content-type': 'application/json',
    Prefer: opts.prefer || 'return=representation'
  };
  const r = await fetch(SUPABASE_URL + '/rest/v1/' + path, {
    method: opts.method || 'GET',
    headers,
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body)
  });
  const text = await r.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
  return { ok: r.ok, status: r.status, data: data, text: text };
}

// بيصدر شهادة في جدول certificates وبيرجّع الكود
// field_id / stage_index / stages_total: بتتخزن لو الطلب معاه بيانات المسار،
// عشان زرار «اعمل زي فلان» في صفحة التحقق يودي على نفس المجال. لو الأعمدة دي
// لسه مش متضافة في Supabase، الإصدار بيكمل من غيرها (الشهادة ما تقفش).
async function issueCertificate(fields) {
  let lastError = null;
  const extra = {
    field_id: fields.field_id ? String(fields.field_id).slice(0, 60) : null,
    stage_index: fields.stage_index ? Number(fields.stage_index) : null,
    stages_total: fields.stages_total ? Number(fields.stages_total) : null
  };
  let withExtra = !!(extra.field_id || extra.stage_index);
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = randomCode();
    const row = {
      code,
      holder_name: fields.holder_name,
      holder_latin: fields.holder_latin || null,
      unit_name: fields.unit_name,
      unit_type: fields.unit_type,
      unit_sub: fields.unit_sub || null,
      issued_on: fields.issued_on || todayInCairo()
    };
    if (withExtra) {
      row.field_id = extra.field_id;
      row.stage_index = extra.stage_index;
      row.stages_total = extra.stages_total;
    }
    const out = await sb('certificates', { method: 'POST', body: row });
    if (out.ok) {
      return { ok: true, code, row: (Array.isArray(out.data) && out.data[0]) ? out.data[0] : row };
    }
    // الأعمدة الجديدة لسه مش موجودة؟ نعيد من غيرها بدل ما الموافقة تفشل
    if (withExtra && out.status === 400 && /field_id|stage_index|stages_total|column/i.test(String(out.text || ''))) {
      withExtra = false;
      attempt--;
      continue;
    }
    if (out.status !== 409) { lastError = out; break; }
  }
  return { ok: false, error: lastError };
}

module.exports = {
  SUPABASE_URL, SERVICE_KEY, ISSUE_SECRET, SITE, TYPES,
  dbReady, configured, send, clean, todayInCairo, randomCode, safeEqual,
  authed, clientIp, rateLimit, sb, issueCertificate
};
