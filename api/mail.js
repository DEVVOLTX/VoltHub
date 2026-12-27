// VoltHub — POST /api/mail  (محمي بـx-issue-key = CERT_ISSUE_SECRET)
// بيبعت صورة الشهادة على إيميل المتعلّم عبر Gmail SMTP.
// الصورة بتترسم في المتصفح على صفحة الأدمن وبتوصل هنا base64، فالسيرفر مش بيرسم حاجة.
//
// الجسم:
// { request_id?, to, holder_name, unit_name, code, image }   image = data URL أو base64 PNG
// الرد:
// { ok:true, message_id, accepted:[...] }
// { ok:false, error:'mail_not_configured', missing:[...] }
// { ok:false, error:'send_failed', provider:'...' }   ← نص خطأ المزوّد زي ما هو

const L = require('./_lib');
const nodemailer = require('nodemailer');

const GMAIL_USER = process.env.GMAIL_USER || '';
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD || '';
const FROM_NAME = process.env.GMAIL_FROM_NAME || 'VoltHub';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// الصورة بقت JPEG (~200KB base64)، فـ 2MB هامش كبير وبرضه تحت سقف Vercel 4.5MB
const MAX_IMAGE_B64 = 2 * 1024 * 1024;
// QR لوحده PNG صغير جدًا (~13KB)، 512KB هامش واسع
const MAX_QR_B64 = 512 * 1024;

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('allow', 'POST');
    return L.send(res, 405, { ok: false, error: 'method_not_allowed' });
  }
  if (!L.authed(req)) return L.send(res, 401, { ok: false, error: 'unauthorized' });

  if (!GMAIL_USER || !GMAIL_APP_PASSWORD) {
    const missing = [];
    if (!GMAIL_USER) missing.push('GMAIL_USER');
    if (!GMAIL_APP_PASSWORD) missing.push('GMAIL_APP_PASSWORD');
    return L.send(res, 503, {
      ok: false,
      error: 'mail_not_configured',
      missing: missing,
      hint: 'ضيف المتغيرين دول في Vercel → Settings → Environment Variables، والباسورد هو App Password من حساب جوجل مش باسورد الحساب.'
    });
  }

  const ip = L.clientIp(req);
  const rl = L.rateLimit('mail:' + ip, 30, 60 * 60 * 1000, 3000);
  if (!rl.ok) {
    res.setHeader('retry-after', String(rl.retryAfter || 60));
    return L.send(res, 429, { ok: false, error: 'rate_limited', retry_after: rl.retryAfter });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = null; }
  }
  if (!body || typeof body !== 'object') return L.send(res, 400, { ok: false, error: 'bad_json' });

  const to = L.clean(body.to, 160);
  const holder_name = L.clean(body.holder_name, 120);
  const unit_name = L.clean(body.unit_name, 160);
  const code = L.clean(body.code, 24).toUpperCase();
  const request_id = L.clean(body.request_id, 40) || null;

  if (!EMAIL.test(to)) return L.send(res, 400, { ok: false, error: 'bad_email' });
  if (!code) return L.send(res, 400, { ok: false, error: 'code_required' });
  if (!holder_name || !unit_name) return L.send(res, 400, { ok: false, error: 'missing_fields' });

  let image = String(body.image || '');
  const comma = image.indexOf(',');
  if (image.slice(0, 5) === 'data:' && comma !== -1) image = image.slice(comma + 1);
  if (!image) return L.send(res, 400, { ok: false, error: 'image_required' });
  if (image.length > MAX_IMAGE_B64) {
    return L.send(res, 413, { ok: false, error: 'image_too_large', bytes: image.length, max: MAX_IMAGE_B64 });
  }
  if (!/^[A-Za-z0-9+/=\s]+$/.test(image.slice(0, 200))) {
    return L.send(res, 400, { ok: false, error: 'image_not_base64' });
  }
  // نفس البايتس بتتبعت مرتين: نسخة inline بتتعرض جوه الإيميل، ونسخة مرفق عادي للتحميل
  const imgBuf = Buffer.from(image, 'base64');

  // QR لوحده (اختياري): لو الأدمن بعته بيتبعت كصورة inline تانية بكود مختلف
  let qr = String(body.qr_image || '');
  const qcomma = qr.indexOf(',');
  if (qr.slice(0, 5) === 'data:' && qcomma !== -1) qr = qr.slice(qcomma + 1);
  let qrBuf = null;
  if (qr) {
    if (qr.length > MAX_QR_B64) {
      return L.send(res, 413, { ok: false, error: 'qr_too_large', bytes: qr.length, max: MAX_QR_B64 });
    }
    if (!/^[A-Za-z0-9+/=\s]+$/.test(qr.slice(0, 200))) {
      return L.send(res, 400, { ok: false, error: 'qr_not_base64' });
    }
    qrBuf = Buffer.from(qr, 'base64');
  }

  const verify_url = L.SITE + '/v/' + code;
  /* تاريخ الإصدار: اللي جاي من صفحة الأدمن لو اتبعت، وإلا النهارده (الإيميل
     بيتبعت وقت الموافقة، فالنهارده هو يوم الإصدار في الحالة العادية). */
  const issued_on = /^\d{4}-\d{2}-\d{2}$/.test(String(body.issued_on || ''))
    ? String(body.issued_on)
    : new Date().toISOString().slice(0, 10);
  /* لينك «أضفها على LinkedIn» — نفس الدالة اللي السيرفر بيبعتها في
     /api/cert (L.linkedInUrl)، فاللي في الإيميل هو اللي في صفحة التحقق بالظبط. */
  const linkedin_url = L.linkedInUrl({
    code: code,
    unit_name: unit_name,
    issued_on: issued_on,
    verify_url: verify_url
  });
  const subject = 'شهادة إتمام ' + unit_name + ' من VoltHub';
  const text =
    'أهلاً ' + holder_name + '،\n\n' +
    'شهادة إتمام ' + unit_name + ' جاهزة. الصورة مرفقة مع الإيميل ده.\n\n' +
    'كود الشهادة: ' + code + '\n' +
    'لينك التحقق: ' + verify_url + '\n' +
    'أضف الشهادة على LinkedIn: ' + linkedin_url + '\n\n' +
    'أي حد يقدر يتأكد من الشهادة من اللينك ده.\n' +
    'VoltHub';
  const html =
    '<div dir="rtl" style="font-family:Segoe UI,Tahoma,Arial,sans-serif;font-size:16px;line-height:1.9;color:#12222a">' +
    '<p>أهلاً <b>' + escapeHtml(holder_name) + '</b>،</p>' +
    '<p>شهادة إتمام <b>' + escapeHtml(unit_name) + '</b> جاهزة، والصورة مرفقة مع الإيميل ده.</p>' +
    '<p style="font-family:ui-monospace,Consolas,monospace;direction:ltr;text-align:right;font-size:15px">' +
    escapeHtml(code) + '</p>' +
    '<p style="margin:18px 0"><img src="cid:cert@volthub" alt="شهادة إتمام" width="540" style="max-width:100%;height:auto;display:block;border:0;border-radius:14px"></p>' +
    (qrBuf
      ? '<p style="margin:22px 0 8px;font-size:14px;color:#12222a;text-align:center">امسح الكود للتحقق</p>' +
        '<p style="margin:0 0 10px;text-align:center"><img src="cid:qr@volthub" alt="كود QR للتحقق" width="200" style="width:200px;max-width:60%;height:auto;display:inline-block;border:0;border-radius:10px;background:#ffffff"></p>'
      : '') +
    '<p><a href="' + escapeHtml(verify_url) + '" style="color:#0a7d8c">اتأكد من الشهادة من هنا</a><br>' +
    '<span style="font-size:13px;color:#5a7078;direction:ltr;display:inline-block">' + escapeHtml(verify_url) + '</span></p>' +
    '<p style="margin:22px 0 8px"><a href="' + escapeHtml(linkedin_url) + '" style="display:inline-block;background:#0a66c2;color:#ffffff;font-weight:700;font-size:15px;text-decoration:none;padding:12px 22px;border-radius:10px">أضف الشهادة على LinkedIn</a></p>' +
    '<p style="margin:0 0 14px;font-size:12px;color:#5a7078;line-height:1.8">الزرار بيفتح فورم لينكدإن الرسمي «Add to Profile» ومعاه اسم الشهادة والجهة وتاريخ الإصدار ولينك التحقق — بتراجعه وتضغط حفظ.</p>' +
    '<p style="font-size:13px;color:#5a7078">الملف المرفق صورة الشهادة كاملة، فيها كود QR بيوصل لنفس صفحة التحقق.</p>' +
    '<p style="font-size:13px;color:#5a7078">VoltHub</p>' +
    '</div>';

  let transporter;
  try {
    transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD }
    });
  } catch (e) {
    return L.send(res, 500, { ok: false, error: 'transport_failed', provider: String(e && e.message || e) });
  }

  try {
    const info = await transporter.sendMail({
      from: '"' + FROM_NAME + '" <' + GMAIL_USER + '>',
      to: to,
      subject: subject,
      text: text,
      html: html,
      attachments: [
        {
          filename: code + '.jpg',
          content: imgBuf,
          contentType: 'image/jpeg',
          contentDisposition: 'attachment'
        },
        {
          // اسم مختلف عن المرفق: نفس الاسم كان بيتكرر وجيميل بيلخبط الصورتين
          filename: code + '-cert.jpg',
          cid: 'cert@volthub',
          content: imgBuf,
          contentType: 'image/jpeg',
          contentDisposition: 'inline'
        }
      ].concat(qrBuf ? [{
        filename: code + '-qr.png',
        cid: 'qr@volthub',
        content: qrBuf,
        contentType: 'image/png',
        contentDisposition: 'inline'
      }] : [])
    });

    // تسجيل وقت الإرسال على الطلب (اختياري، ومش بيوقف الرد لو فشل)
    if (request_id) {
      try {
        await L.sb('certificate_requests?id=eq.' + encodeURIComponent(request_id), {
          method: 'PATCH', body: { emailed_at: new Date().toISOString() }
        });
      } catch (e) { /* مش مشكلة */ }
    }

    return L.send(res, 200, {
      ok: true,
      message_id: info.messageId || null,
      accepted: info.accepted || [],
      rejected: info.rejected || []
    });
  } catch (e) {
    // نص خطأ جوجل زي ما هو، عشان يبان السبب الحقيقي (حد يومي، App Password غلط، إلخ)
    const provider = (e && e.response) ? String(e.response) : String(e && e.message || e);
    return L.send(res, 502, {
      ok: false,
      error: 'send_failed',
      provider: provider.slice(0, 600),
      code: e && e.code ? String(e.code) : null
    });
  }
};

function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
  });
}
