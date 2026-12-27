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

/* ============================================================
   سجل الشهادة — نفس البيانات اللي صفحة /verify/<code> بتعرضها
   ============================================================ */

const MAX_EXAMS = 80;
const MAX_PROJECTS = 8;

function intIn(v, min, max, dflt) {
  const n = Number(v);
  if (!isFinite(n)) return dflt || 0;
  return Math.min(max, Math.max(min, Math.round(n)));
}
function isoOrNull(v) {
  if (!v) return null;
  const t = Date.parse(v);
  return isFinite(t) ? new Date(t).toISOString() : null;
}

/* اللقطة اللي المتصفح بيبعتها مع طلب الشهادة: ساعات المذاكرة من عدّاد
   المنصة، ونتيجة كل امتحان مرحلة. السيرفر بينضّفها وبيحدد النسبة بنفسه
   (مش بيثق في نسبة جاهزة)، وبيحط سقف على العدد والمدى. */
function sanitizeRecordSnapshot(raw) {
  const out = {
    study_seconds: 0, exams: [], steps_done: 0,
    stages_done: 0, stages_total: 0, field_id: null
  };
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  out.study_seconds = intIn(raw.study_seconds, 0, 60 * 60 * 24 * 365 * 5, 0);
  out.steps_done = intIn(raw.steps_done, 0, 20000, 0);
  out.stages_done = intIn(raw.stages_done, 0, 500, 0);
  out.stages_total = intIn(raw.stages_total, 0, 500, 0);
  out.field_id = raw.field_id ? String(raw.field_id).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60) || null : null;
  const list = Array.isArray(raw.exams) ? raw.exams.slice(0, MAX_EXAMS) : [];
  out.exams = list.map(function (e) {
    if (!e || typeof e !== 'object') return null;
    const total = intIn(e.total, 1, 200, 0);
    if (!total) return null;
    const score = intIn(e.score, 0, total, 0);
    const title = clean(e.stage_title, 120);
    if (!title) return null;
    return {
      stage_index: intIn(e.stage_index, 0, 500, 0),
      stage_title: title,
      score: score,
      total: total,
      percent: Math.round((score / total) * 100),
      passed: !!e.passed,
      at: isoOrNull(e.at)
    };
  }).filter(Boolean);
  return out;
}

/* بصمة السجل: HMAC على بيانات الشهادة الأساسية. بتتحسب وقت الإصدار،
   وبتتقارن كل مرة الصفحة تفتح — لو حد عدّل صف في قاعدة البيانات من برّه،
   الصفحة بتقول «السجل متعدّل» بدل ما تعرض بيانات مفيش عليها ضمان. */
function recordHash(row) {
  const r = row || {};
  const parts = [
    String(r.code || ''), String(r.holder_name || ''), String(r.holder_latin || ''),
    String(r.unit_name || ''), String(r.unit_type || ''), String(r.unit_sub || ''),
    String(r.issued_on || ''), String(r.field_id || ''), String(r.stage_index || ''),
    String(r.stages_total || ''), String(r.study_seconds || 0),
    JSON.stringify(r.exam_results || [])
  ];
  return crypto.createHmac('sha256', ISSUE_SECRET || 'volt-not-configured').update(parts.join('\u0001')).digest('hex');
}

function sanitizeProject(p) {
  if (!p || typeof p !== 'object') return null;
  const ai = (p.ai && typeof p.ai === 'object') ? p.ai : {};
  const url = String(p.url || '').slice(0, 500);
  if (!/^https?:\/\//i.test(url)) return null;
  return {
    id: String(p.id || '').slice(0, 40),
    url: url,
    title: clean(p.title, 140),
    kind: clean(p.kind, 20) || 'link',
    submitted_at: isoOrNull(p.submitted_at) || new Date().toISOString(),
    ai: {
      does: clean(ai.does, 400),
      quality: intIn(ai.quality, 1, 10, 0),
      note: clean(ai.note, 400),
      model: clean(ai.model, 60)
    },
    fingerprint: clean(p.fingerprint, 32)
  };
}

function sanitizeProjects(list) {
  if (!Array.isArray(list)) return [];
  return list.map(sanitizeProject).filter(Boolean).slice(0, MAX_PROJECTS);
}

/* زرار «أضفها على LinkedIn»: لينك فورم Add to Profile الرسمي بتاع لينكدإن
   (https://addtoprofile.linkedin.com) بيتعبّى بالاسم والجهة والشهر والسنة
   ولينك التحقق وكود الشهادة. المكان الوحيد اللي بيتبني فيه اللينك ده هو هنا،
   فالإيميل وصفحة التحقق وصفحة الشهادة كلهم بياخدوا نفس اللينك بالظبط.
   organizationName مش organizationId: VoltHub لسه مالوش صفحة على لينكدإن،
   ولينكدإن بيرفض الاتنين مع بعض. */
function linkedInUrl(f) {
  const x = f || {};
  const code = String(x.code || '').toUpperCase().trim();
  if (!code) return '';
  const unit = String(x.unit_name || '').trim();
  const idx = intIn(x.stage_index, 0, 500, 0);
  const tot = intIn(x.stages_total, 0, 500, 0);
  const name = unit + (idx && tot ? ' — المرحلة ' + idx + ' من ' + tot : '');
  const m = String(x.issued_on || '').match(/^(\d{4})-(\d{2})/);
  const now = new Date();
  const year = m ? Number(m[1]) : now.getUTCFullYear();
  const month = m ? Math.min(12, Math.max(1, Number(m[2]))) : now.getUTCMonth() + 1;
  const certUrl = String(x.verify_url || (SITE + '/v/' + code));
  const params = [
    'startTask=CERTIFICATION_NAME',
    'name=' + encodeURIComponent(name),
    'organizationName=' + encodeURIComponent('VoltHub'),
    'issueYear=' + year,
    'issueMonth=' + month,
    'certUrl=' + encodeURIComponent(certUrl),
    'certId=' + encodeURIComponent(code)
  ];
  return 'https://www.linkedin.com/profile/add?' + params.join('&');
}

/* الشكل العام اللي بيرجع للصفحة. مفيش إيميل ولا أي بيانات خاصة هنا. */
function publicRecord(row) {
  const r = row || {};
  const storedHash = String(r.record_hash || '');
  const fresh = recordHash(r);
  let integrity = 'legacy';
  if (storedHash) integrity = safeEqual(storedHash, fresh) ? 'ok' : 'mismatch';
  const seconds = intIn(r.study_seconds, 0, 60 * 60 * 24 * 365 * 5, 0);
  return {
    ok: true,
    code: String(r.code || ''),
    verify_url: SITE + '/v/' + String(r.code || ''),
    holder: { name: String(r.holder_name || ''), latin: String(r.holder_latin || '') },
    unit: { name: String(r.unit_name || ''), type: String(r.unit_type || ''), sub: String(r.unit_sub || '') },
    field: { id: String(r.field_id || '') },
    stage: { index: intIn(r.stage_index, 0, 500, 0), total: intIn(r.stages_total, 0, 500, 0) },
    issued_on: String(r.issued_on || ''),
    status: String(r.status || 'active'),
    study: { seconds: seconds, hours: Math.round((seconds / 3600) * 10) / 10 },
    exams: Array.isArray(r.exam_results) ? r.exam_results.slice(0, MAX_EXAMS) : [],
    projects: sanitizeProjects(r.projects),
    owner: { bound: !!r.holder_email },
    integrity: integrity,
    fingerprint: fresh.slice(0, 16).toUpperCase(),
    linkedin_url: linkedInUrl({
      code: r.code,
      unit_name: r.unit_name,
      stage_index: r.stage_index,
      stages_total: r.stages_total,
      issued_on: r.issued_on,
      verify_url: SITE + '/v/' + String(r.code || '')
    })
  };
}

/* توكن جلسة Supabase → المستخدم بتاعه. بيستخدم في تحديد مين صاحب الشهادة
   قبل ما يضيف مشروع، وفي إن الصفحة تعرف تعرض فورم الإضافة ولا لأ. */
async function userFromToken(token) {
  if (!token || !SUPABASE_URL) return null;
  try {
    const r = await fetch(SUPABASE_URL + '/auth/v1/user', {
      headers: { apikey: SERVICE_KEY, Authorization: 'Bearer ' + String(token).slice(0, 2000) }
    });
    if (!r.ok) return null;
    const u = await r.json().catch(function () { return null; });
    if (!u || !u.email) return null;
    return { id: u.id || '', email: String(u.email).toLowerCase().slice(0, 160) };
  } catch (e) { return null; }
}

function bearer(req) {
  const h = String((req && req.headers && req.headers.authorization) || '');
  const m = h.match(/^Bearer\s+(.+)$/i);
  return m ? m[1].trim() : '';
}

// بيصدر شهادة في جدول certificates وبيرجّع الكود
// field_id / stage_index / stages_total: بتتخزن لو الطلب معاه بيانات المسار،
// عشان زرار «اعمل زي فلان» في صفحة التحقق يودي على نفس المجال. لو الأعمدة دي
// لسه مش متضافة في Supabase، الإصدار بيكمل من غيرها (الشهادة ما تقفش).
// نفس الكلام على أعمدة السجل: study_seconds / exam_results / holder_email /
// projects / status / record_hash — لو مش موجودة، الشهادة بتتصدر عادية.
async function issueCertificate(fields) {
  let lastError = null;
  const extra = {
    field_id: fields.field_id ? String(fields.field_id).slice(0, 60) : null,
    stage_index: fields.stage_index ? Number(fields.stage_index) : null,
    stages_total: fields.stages_total ? Number(fields.stages_total) : null
  };
  let withExtra = !!(extra.field_id || extra.stage_index);
  const snap = (fields.record && typeof fields.record === 'object') ? fields.record : null;
  /* الإيميل لوحده كفاية إننا نكتب أعمدة السجل: الشهادة اللي مربوطة بحساب
     لازم يبقى فيها holder_email حتى لو مفيش لقطة تقدّم معاها. */
  const wantEmail = !!fields.holder_email;
  const rec = (snap || wantEmail) ? {
    study_seconds: snap ? intIn(snap.study_seconds, 0, 60 * 60 * 24 * 365 * 5, 0) : 0,
    exam_results: (snap && Array.isArray(snap.exams)) ? snap.exams.slice(0, MAX_EXAMS) : [],
    holder_email: wantEmail ? String(fields.holder_email).toLowerCase().slice(0, 160) : null,
    status: 'active',
    projects: []
  } : null;
  let withRecord = !!(rec && (rec.study_seconds || rec.exam_results.length || rec.holder_email));

  for (let attempt = 0; attempt < 6; attempt++) {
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
    if (withRecord) {
      row.study_seconds = rec.study_seconds;
      row.exam_results = rec.exam_results;
      row.holder_email = rec.holder_email;
      row.projects = rec.projects;
      row.status = rec.status;
      row.record_hash = recordHash(row);
    }
    const out = await sb('certificates', { method: 'POST', body: row });
    if (out.ok) {
      return { ok: true, code, row: (Array.isArray(out.data) && out.data[0]) ? out.data[0] : row };
    }
    // الأعمدة الجديدة لسه مش موجودة؟ نعيد من غيرها بدل ما الموافقة تفشل
    if (withRecord && out.status === 400 && /study_seconds|exam_results|holder_email|projects|status|record_hash|column/i.test(String(out.text || ''))) {
      withRecord = false;
      attempt--;
      continue;
    }
    if (withExtra && out.status === 400 && /field_id|stage_index|stages_total|column/i.test(String(out.text || ''))) {
      withExtra = false;
      attempt--;
      continue;
    }
    if (out.status !== 409) { lastError = out; break; }
  }
  return { ok: false, error: lastError };
}

/* ============================================================
   إضافات ٢١ ديسمبر ٢٠٢٦ — الرسايل، سجل التدقيق، وقوة المفاتيح
   ------------------------------------------------------------
   الحاجات اللي تحت دي مش بتغيّر أي حاجة فوق: نفس التوقيعات ونفس
   السلوك، وبس بتزوّد أدوات جديدة بتستخدمها api/admin.js والرسايل.
   ============================================================ */

/* مفتاح الإدارة لازم يكون طويل ومش قيمة تجريبية. لو قصير، السيرفر
   بيقولها في الرد بدل ما يشتغل بمفتاح سهل التخمين. */
const MIN_SECRET_LEN = 24;
function strongSecret(v) {
  const s = String(v || '');
  if (s.length < MIN_SECRET_LEN) return false;
  if (/^(change|test|demo|secret|password|admin|volthub|example)/i.test(s)) return false;
  if (/^(.{1,4})\1+$/.test(s)) return false;              /* aaaaaaaa… أو 12341234… */
  if (/^[a-z0-9]+$/i.test(s) && !/\d/.test(s) && s.length < 40) return false;
  return true;
}
function secretStatus() {
  if (!ISSUE_SECRET) return { ok: false, reason: 'missing', min: MIN_SECRET_LEN };
  if (!strongSecret(ISSUE_SECRET)) return { ok: false, reason: 'weak', min: MIN_SECRET_LEN, length: ISSUE_SECRET.length };
  return { ok: true, length: ISSUE_SECRET.length };
}

/* نص جاهز للعرض: بيشيل أي HTML وأي حروف تحكّم، وبيقصّر.
   ده اللي بيتخزن في جدول الإشعارات — مش بنخزّن HTML خالص. */
function plain(v, max) {
  if (v == null) return '';
  let s = String(v);
  s = s.replace(/<[^>]*>/g, ' ');                 /* أي تاج HTML */
  s = s.replace(/[<>]/g, '');                     /* أي قوس اتساب لوحده */
  s = s.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028\u2029]/g, ' ');
  s = s.replace(/[ \t]{2,}/g, ' ');
  return s.trim().slice(0, max || 300);
}

/* سجل تدقيق ثابت في قاعدة البيانات (مش console.log اللي بيضيع).
   بيتكتب بعد كل تعديل إداري ناجح: مين عمل إيه على إيه، وامتى.
   الآيبي بيتخزن مشفّر (hash) — كفاية نعرف إنه نفس الجهاز، من غير ما نحفظه. */
async function audit(action, target, detail, ip) {
  try {
    const ipHash = ip ? crypto.createHash('sha256').update('vh-audit|' + String(ip)).digest('hex').slice(0, 24) : null;
    await sb('admin_audit', {
      method: 'POST',
      prefer: 'return=minimal',
      body: {
        action: clean(action, 40),
        target: clean(target, 80) || null,
        detail: (detail && typeof detail === 'object') ? detail : {},
        ip_hash: ipHash
      }
    });
  } catch (e) { /* لو الجدول لسه مش موجود، التدقيق مايوقفش العملية */ }
}

/* ============================================================
   إشعارات جوه الموقع — نفس الجدول اللي مركز الإشعارات بيقرأ منه
   ============================================================ */

const NOTICE_TITLE_MAX = 120;
const NOTICE_BODY_MAX = 600;
const NOTICE_TYPES = ['admin', 'content', 'news', 'plan', 'cert', 'stalled', 'other'];

/* الشكل اللي بيتخزن: عنوان قصير، نص نضيف، ولينك داخلي بس.
   أي لينك برّه الموقع بيترمي — الإشعار مش هيودي حد على موقع تاني. */
function sanitizeNotice(input) {
  const src = (input && typeof input === 'object') ? input : {};
  const title = plain(src.title, NOTICE_TITLE_MAX);
  const body = plain(src.body, NOTICE_BODY_MAX);
  let url = String(src.url == null ? '' : src.url).trim().slice(0, 200);
  url = url.replace(/[\u0000-\u001f\u007f"'`\\]/g, '');
  if (url && url.charAt(0) !== '/') url = '';      /* داخلي بس */
  if (url.indexOf('//') === 0) url = '';
  let type = String(src.type == null ? 'admin' : src.type).toLowerCase();
  if (NOTICE_TYPES.indexOf(type) === -1) type = 'admin';
  return { title: title, body: body, url: url, type: type };
}

/* بصمة الرسالة: بتمنع نفس الرسالة تتبعت مرتين بالغلط في دقايق.
   نفس العنوان + نفس النص + نفس الجمهور = نفس البصمة. */
function noticeFingerprint(n, audience, target) {
  const parts = [String(audience || 'all'), String(target || ''), String(n.title || ''), String(n.body || ''), String(n.url || '')];
  return crypto.createHash('sha256').update(parts.join('\u0001')).digest('hex').slice(0, 40);
}

/* كتابة الرسالة في جدول الإشعارات. بترجع الصف أو خطأ مفهوم. */
async function notifyInsert(row) {
  return sb('push_notifications', { method: 'POST', body: row });
}

/* إيميل أو uuid → user_id.
   الإيميل بيتحوّل لـuuid من Supabase Admin API (مفتاح السيرفر)، لأن
   جدول الإشعارات بيتقرا من المتصفح: مينفعش نحط إيميل فيه.
   الكاش ٥ دقايق عشان مش هنلف على كل المستخدمين مع كل رسالة. */
const userCache = new Map();
async function resolveUser(handle) {
  const v = String(handle == null ? '' : handle).trim();
  if (!v) return null;
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)) return v;
  if (v.indexOf('@') === -1) return null;
  const email = v.toLowerCase().slice(0, 160);
  const hit = userCache.get(email);
  if (hit && Date.now() - hit.at < 5 * 60 * 1000) return hit.id;
  if (!SUPABASE_URL || !SERVICE_KEY) return null;
  for (let page = 1; page <= 10; page++) {
    let r;
    try {
      r = await fetch(SUPABASE_URL + '/auth/v1/admin/users?page=' + page + '&per_page=200', {
        headers: { apikey: SERVICE_KEY, Authorization: 'Bearer ' + SERVICE_KEY }
      });
    } catch (e) { return null; }
    if (!r.ok) return null;
    const j = await r.json().catch(function () { return null; });
    const list = (j && (j.users || (Array.isArray(j) ? j : null))) || [];
    if (!list.length) return null;
    for (let i = 0; i < list.length; i++) {
      const u = list[i];
      if (u && u.id && String(u.email || '').toLowerCase() === email) {
        if (userCache.size > 500) userCache.clear();
        userCache.set(email, { id: u.id, at: Date.now() });
        return u.id;
      }
    }
    if (list.length < 200) return null;
  }
  return null;
}

module.exports = {
  SUPABASE_URL, SERVICE_KEY, ISSUE_SECRET, SITE, TYPES,
  dbReady, configured, send, clean, todayInCairo, randomCode, safeEqual,
  authed, clientIp, rateLimit, sb, issueCertificate,
  MAX_EXAMS, MAX_PROJECTS, intIn, isoOrNull,
  sanitizeRecordSnapshot, recordHash, sanitizeProject, sanitizeProjects,
  publicRecord, userFromToken, bearer, linkedInUrl,
  MIN_SECRET_LEN, strongSecret, secretStatus, plain, audit,
  NOTICE_TITLE_MAX, NOTICE_BODY_MAX, NOTICE_TYPES, sanitizeNotice,
  noticeFingerprint, notifyInsert, resolveUser
};
