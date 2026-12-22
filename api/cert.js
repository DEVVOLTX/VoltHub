// VoltHub — /api/cert
// دالة واحدة بتخدم السجل والمشاريع.
// ليه: Vercel على خطة Hobby بيسمح بـ١٢ دالة بس في الـdeployment الواحد
// (الملفات اللي بتبدأ بـ_ مش بتتحسب دالة). الكود الحقيقي في _record.js
// و _project.js، والدالة دي بس بتوجّه الطلب.
//
//   GET  /api/cert?r=record&code=XXXX-XXXX   → سجل الشهادة
//   POST /api/cert?r=project                 → قراءة مشروع / حفظ تقييمه

const L = require('./_lib');
const record = require('./_record');
const project = require('./_project');

module.exports = async function handler(req, res) {
  let r = '';
  try { r = String(new URL(req.url, 'http://x').searchParams.get('r') || '').toLowerCase(); } catch (e) { r = ''; }
  if (r === 'record') return record(req, res);
  if (r === 'project') return project(req, res);
  res.setHeader('allow', 'GET, POST');
  return L.send(res, 400, { ok: false, error: 'unknown_route', allowed: ['record', 'project'] });
};
