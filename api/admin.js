// VoltHub — /api/admin  (محمي بـx-issue-key = CERT_ISSUE_SECRET)
//
// GET  /api/admin?status=pending|approved|rejected|all[&q=بحث]
//      قايمة الطلبات. q بيدوّر في الاسم واسم الوحدة والكود والإيميل.
// GET  /api/admin?stats=1
//      أرقام سريعة: مستني / موافَق / مرفوض / موقوف / النهاردة / إجمالي الشهادات.
// GET  /api/admin?messages=1
//      آخر الرسايل اللي اتبعتت للمستخدمين.
//
// POST /api/admin  { id, action:'approve'|'reject'|'edit'|'status', ... }
//   approve → يصدر كود في certificates ويحفظه على الطلب
//   reject  → status rejected + admin_note
//   edit    → يعدّل اسم صاحب الشهادة أو اسم الوحدة قبل الموافقة
//   status  → { code, value:'revoked'|'active' } يوقف شهادة أو يرجّعها
//
// POST /api/admin  { action:'message', title, body, url?, audience:'all'|'user', user?, push? }
//   يكتب رسالة في جدول push_notifications (مركز الإشعارات بيقرا منه)
//   وبيبعت push اختياري. audience='user' بيقبل إيميل أو uuid.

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
function audit(action, requestId, detail) {
  try { console.log(JSON.stringify({ ts: new Date().toISOString(), action: action, request_id: requestId })); } catch (e) {}
  // وسجل ثابت في قاعدة البيانات (لو جدول admin_audit موجود — راجع docs/sql-admin-messages.sql)
  L.audit(action, requestId, detail || {});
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

// البحث: بنشيل أي حرف بيكسر صيغة PostgREST (فاصلة، قوس، نجمة)
function safeQuery(v) {
  return String(v == null ? '' : v).replace(/[,()*%\\"']/g, ' ').trim().slice(0, 60);
}

/* ---------- أرقام سريعة ---------- */
async function stats() {
  const out = { pending: 0, approved: 0, rejected: 0, revoked: 0, issued_today: 0, certificates: 0, messages: 0 };
  const reqs = await L.sb('certificate_requests?select=id,status,created_at&order=created_at.desc&limit=1000');
  if (reqs.ok && Array.isArray(reqs.data)) {
    reqs.data.forEach(function (r) {
      if (r.status === 'pending') out.pending++;
      else if (r.status === 'approved') out.approved++;
      else if (r.status === 'rejected') out.rejected++;
    });
  }
  const certs = await L.sb('certificates?select=code,status,issued_on&limit=2000');
  if (certs.ok && Array.isArray(certs.data)) {
    out.certificates = certs.data.length;
    const today = L.todayInCairo();
    certs.data.forEach(function (c) {
      if (c.status === 'revoked') out.revoked++;
      if (c.issued_on === today) out.issued_today++;
    });
  }
  const msgs = await L.sb('push_notifications?select=id&limit=500');
  if (msgs.ok && Array.isArray(msgs.data)) out.messages = msgs.data.length;
  return out;
}

/* ---------- الرسايل ---------- */
async function listMessages() {
  const out = await L.sb('push_notifications?select=id,title,body,url,type,user_id,created_at&order=created_at.desc&limit=30');
  if (!out.ok) return { ok: false, error: 'read_failed', status: out.status };
  return { ok: true, messages: Array.isArray(out.data) ? out.data : [] };
}

// بتبعت push للأجهزة المسجلة. لو الكيت مش متظبط (VAPID مش في env)
// أو المكتبة مش موجودة، الرسالة بتفضل في مركز الإشعارات وبس — مش خطأ.
async function pushFor(notice, audience, userId) {
  let P;
  try { P = require('./_push'); } catch (e) { return { ok: false, error: 'push_not_available' }; }
  if (!P || !P.ready || !P.ready()) return { ok: false, error: 'push_not_configured' };
  try {
    const res = await P.send({
      audience: audience === 'user' ? 'user' : 'all',
      user_id: userId || '',
      kind: 'general',
      title: notice.title,
      body: notice.body,
      url: notice.url || '/',
      tag: 'vh-admin'
    });
    return res && res.ok ? { ok: true, sent: res.sent || 0, targeted: res.targeted || 0, removed: res.removed || 0 } : { ok: false, error: (res && res.error) || 'push_failed' };
  } catch (e) {
    return { ok: false, error: 'push_failed' };
  }
}

async function sendMessage(body, ip) {
  const notice = L.sanitizeNotice(body);
  if (notice.title.length < 3) return { status: 400, body: { ok: false, error: 'title_required', min: 3, max: L.NOTICE_TITLE_MAX } };
  if (notice.body.length < 3) return { status: 400, body: { ok: false, error: 'body_required', min: 3, max: L.NOTICE_BODY_MAX } };

  const audience = String(body.audience || 'all').toLowerCase() === 'user' ? 'user' : 'all';
  let userId = null;
  if (audience === 'user') {
    userId = await L.resolveUser(body.user);
    if (!userId) return { status: 400, body: { ok: false, error: 'user_not_found', hint: 'اكتب إيميل حساب مسجّل، أو الـuuid بتاعه.' } };
  }

  // نفس الرسالة لنفس الجمهور في آخر ٥ دقايق = نفس الرسالة، مش نسخة تانية
  const fp = L.noticeFingerprint(notice, audience, userId || '');
  const since = new Date(Date.now() - 5 * 60 * 1000).toISOString();
  const dup = await L.sb('push_notifications?select=id,created_at&fingerprint=eq.' + encodeURIComponent(fp) +
    '&created_at=gte.' + encodeURIComponent(since) + '&limit=1');
  if (dup.ok && Array.isArray(dup.data) && dup.data.length) {
    return { status: 200, body: { ok: true, duplicate: true, id: dup.data[0].id, audience: audience } };
  }

  const row = {
    title: notice.title,
    body: notice.body,
    url: notice.url,
    type: notice.type,
    source: 'admin',
    user_id: userId,
    fingerprint: fp
  };
  const ins = await L.notifyInsert(row);
  if (!ins.ok) {
    // لو الأعمدة الإضافية (fingerprint/source) لسه مش موجودة، بنكتب الأساسي
    if (ins.status === 400 && /fingerprint|source|column/i.test(String(ins.text || ''))) {
      const slim = { title: row.title, body: row.body, url: row.url, type: row.type, user_id: row.user_id };
      const retry = await L.notifyInsert(slim);
      if (!retry.ok) return { status: 502, body: { ok: false, error: 'insert_failed', status: retry.status, detail: String(retry.text || '').slice(0, 200) } };
      const created2 = (Array.isArray(retry.data) && retry.data[0]) || null;
      audit('message', created2 ? created2.id : null, { audience: audience, push: false });
      return { status: 200, body: { ok: true, id: created2 ? created2.id : null, audience: audience, push: { ok: false, error: 'columns_missing' } } };
    }
    return { status: 502, body: { ok: false, error: 'insert_failed', status: ins.status, detail: String(ins.text || '').slice(0, 200) } };
  }
  const created = (Array.isArray(ins.data) && ins.data[0]) || null;

  let push = { ok: false, error: 'skipped' };
  if (body.push !== false) push = await pushFor(notice, audience, userId);

  audit('message', created ? created.id : null, { audience: audience, push: push.ok ? (push.sent || 0) : push.error });
  return {
    status: 200,
    body: {
      ok: true,
      id: created ? created.id : null,
      audience: audience,
      title: notice.title,
      body: notice.body,
      url: notice.url,
      push: push
    }
  };
}

module.exports = async function handler(req, res) {
  if (!L.configured()) return L.send(res, 503, { ok: false, error: 'server_not_configured' });

  // تحذير واضح لو المفتاح قصير: السيرفر بيشتغل، بس بنقولها في كل رد إداري
  const secret = L.secretStatus();

  const ip = L.clientIp(req);
  // القفل بيتطبّق على المحاولات الغلط بس: مفتاح صح مايتقفلش بسبب
  // حد تاني (أو انت) خمّن غلط ١٠ مرات من نفس الآيبي.
  if (!L.authed(req)) {
    const wait = badKeyBlocked(ip);
    if (wait) {
      res.setHeader('retry-after', String(wait));
      return L.send(res, 429, { ok: false, error: 'rate_limited', retry_after: wait });
    }
    badKeyHit(ip);
    return L.send(res, 401, { ok: false, error: 'unauthorized' });
  }

  // سقف عام على كل طلبات الإدارة (المفتاح صح) عشان أي سكربت غلط مايغرقش القاعدة
  const rl = L.rateLimit('adm:' + ip, 240, 60 * 1000, 0);
  if (!rl.ok) {
    res.setHeader('retry-after', String(rl.retryAfter || 30));
    return L.send(res, 429, { ok: false, error: 'rate_limited', retry_after: rl.retryAfter });
  }

  if (req.method === 'GET') {
    const url = new URL(req.url, 'http://x');
    if (url.searchParams.get('stats')) {
      const s = await stats();
      return L.send(res, 200, { ok: true, stats: s, secret: secret });
    }
    if (url.searchParams.get('messages')) {
      const m = await listMessages();
      if (!m.ok) return L.send(res, 502, { ok: false, error: m.error, status: m.status });
      return L.send(res, 200, { ok: true, messages: m.messages, secret: secret });
    }

    const status = String(url.searchParams.get('status') || 'pending');
    const filter = ['pending', 'approved', 'rejected'].indexOf(status) === -1 ? '' : '&status=eq.' + status;
    const q = safeQuery(url.searchParams.get('q'));
    let search = '';
    if (q) {
      const like = '*' + q + '*';
      search = '&or=(holder_name.ilike.' + like + ',holder_latin.ilike.' + like +
        ',unit_name.ilike.' + like + ',code.ilike.' + like + ',email.ilike.' + like + ')';
    }
    const out = await L.sb('certificate_requests?select=*&order=created_at.desc&limit=100' + filter + search);
    if (!out.ok) return L.send(res, 502, { ok: false, error: 'list_failed', status: out.status });
    const rows = Array.isArray(out.data) ? out.data : [];

    // حالة الشهادة لكل طلب موافَق عليه (سارية / موقوفة) — عشان القايمة تقول الحقيقة
    const codes = rows.map(function (r) { return r.code; }).filter(Boolean);
    if (codes.length) {
      const cs = await L.sb('certificates?select=code,status&code=in.(' + codes.map(encodeURIComponent).join(',') + ')');
      if (cs.ok && Array.isArray(cs.data)) {
        const map = {};
        cs.data.forEach(function (c) { map[c.code] = c.status; });
        rows.forEach(function (r) { if (r.code) r.cert_status = map[r.code] || null; });
      }
    }
    return L.send(res, 200, { ok: true, requests: rows, secret: secret });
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

  const action = String(body.action || '').trim();

  /* ---------- رسالة للمستخدمين ---------- */
  if (action === 'message') {
    const out = await sendMessage(body, ip);
    return L.send(res, out.status, out.body);
  }

  // مسح مشروع من سجل شهادة: للتنضيف بعد التجربة، أو لو مشروع اتسلّم بالغلط
  if (action === 'project-remove') {
    const code = String(body.code || '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 24);
    const pid = String(body.project_id || '').trim().slice(0, 60);
    if (!code || !pid) return L.send(res, 400, { ok: false, error: 'bad_params' });
    const cur = await L.sb('certificates?select=code,projects&code=eq.' + encodeURIComponent(code) + '&limit=1');
    if (!cur.ok) return L.send(res, 502, { ok: false, error: 'lookup_failed', status: cur.status });
    const row = (Array.isArray(cur.data) && cur.data[0]) || null;
    if (!row) return L.send(res, 404, { ok: false, error: 'not_found' });
    const list = L.sanitizeProjects(Array.isArray(row.projects) ? row.projects : []);
    const next = list.filter(function (p) { return p.id !== pid; });
    if (next.length === list.length) return L.send(res, 404, { ok: false, error: 'project_not_found' });
    const out = await L.sb('certificates?code=eq.' + encodeURIComponent(code), { method: 'PATCH', body: { projects: next } });
    if (!out.ok) return L.send(res, 502, { ok: false, error: 'update_failed', status: out.status });
    audit('project:remove', code, { project_id: pid });
    return L.send(res, 200, { ok: true, code: code, projects: next });
  }

  const id = String(body.id || '').trim();
  if (!UUID.test(id)) return L.send(res, 400, { ok: false, error: 'bad_id' });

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
    audit('edit', id, { fields: Object.keys(fields) });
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
      stages_total: targetStages(row),
      // السجل: ساعات المذاكرة + نتايج الامتحانات اللي اتسجلت وقت الطلب،
      // والإيميل اللي بيربط الشهادة بحساب صاحبها (عشان يضيف مشاريع بعدين)
      record: row.record_snapshot && typeof row.record_snapshot === 'object' ? row.record_snapshot : null,
      holder_email: row.email || (row.evidence && row.evidence.email) || null
    });
    if (!issued.ok) {
      return L.send(res, 502, {
        ok: false, error: 'issue_failed',
        status: issued.error ? issued.error.status : null,
        detail: issued.error ? String(issued.error.text || '').slice(0, 300) : null
      });
    }
    audit('approve', id, { code: issued.code });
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

    // إشعار لصاحب الشهادة (لو عنده حساب) — بيظهر في مركز الإشعارات على أجهزته
    try {
      const uid = row.email ? await L.resolveUser(row.email) : null;
      if (uid) {
        const notice = L.sanitizeNotice({
          title: 'شهادتك جاهزة 🎓',
          body: 'اتوافقت على شهادة «' + (row.unit_name || '') + '». الكود: ' + issued.code,
          url: '/v/' + issued.code,
          type: 'cert'
        });
        await L.notifyInsert({
          title: notice.title, body: notice.body, url: notice.url, type: notice.type,
          source: 'admin', user_id: uid,
          fingerprint: L.noticeFingerprint(notice, 'user', uid)
        });
      }
    } catch (e) { /* الإشعار مايوقفش الموافقة */ }

    return L.send(res, 200, {
      ok: true,
      code: issued.code,
      verify_url: L.SITE + '/v/' + issued.code,
      request: (Array.isArray(out.data) && out.data[0]) || null
    });
  }

  // إيقاف شهادة أو رجوعها: بيتكتب في عمود status وبيبان على صفحة التحقق
  if (action === 'status') {
    const code = String(body.code || '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 24);
    const next = String(body.value || '').trim() === 'revoked' ? 'revoked' : 'active';
    if (!code) return L.send(res, 400, { ok: false, error: 'bad_code' });
    const out = await L.sb('certificates?code=eq.' + encodeURIComponent(code), {
      method: 'PATCH', body: { status: next }
    });
    if (!out.ok) return L.send(res, 502, { ok: false, error: 'update_failed', status: out.status });
    audit('status:' + next, code);
    return L.send(res, 200, { ok: true, code: code, status: next });
  }

  return L.send(res, 400, { ok: false, error: 'unknown_action', allowed: ['approve', 'reject', 'edit', 'status', 'message', 'project-remove'] });
};
