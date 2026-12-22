/* ============================================================
   VoltHub — سجل الشهادة (النسخة الكاملة)
   ------------------------------------------------------------
   • بيقرا السجل من /api/cert?r=record (سيرفر) — مفيش قراءة من المتصفح.
   • بيرسم: ساعات المذاكرة، نتيجة كل امتحان مرحلة، المشاريع، وتقييم الـAI.
   • تسليم مشروع: السيرفر بيجيب ملف المشروع (GitHub أو موقع شغّال)،
     والتقييم بيتعمل بمفتاح Gemini بتاع الزائر (نفس مفتاح المساعد)،
     وبعدين التقييم بيتحفظ في السجل على السيرفر.
   • من غير مفتاح أو من غير نت: رسالة واضحة ومفيش أي إرسال.

   الملف ده مستقل، بيستخدمه pages/verify.html وصفحة الحساب في app.js.
   ============================================================ */
(function () {
  'use strict';

  /* دالة واحدة على السيرفر (Vercel Hobby: ١٢ دالة بس) — الراوتر في api/cert.js */
  var API_RECORD = '/api/cert?r=record';
  var API_PROJECT = '/api/cert?r=project';
  var K_SESSION = 'volthub.auth.v1';
  var K_AI = 'volthub.ai.settings.v1';
  var K_MINE = 'volthub.certs.mine.v1';
  var AI_DEFAULT_MODEL = 'gemini-3.8-flash';
  var AI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/';

  var MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

  /* ---------- أدوات ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function arDigits(n) {
    return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
  }
  function fmtDateAr(iso) {
    var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return '';
    return arDigits(parseInt(m[3], 10)) + ' ' + MONTHS_AR[parseInt(m[2], 10) - 1] + ' ' + arDigits(m[1]);
  }
  function fmtShortDate(iso) {
    var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return '';
    return arDigits(parseInt(m[3], 10)) + '/' + arDigits(parseInt(m[2], 10));
  }
  function hoursText(sec) {
    var s = Math.max(0, Math.round(Number(sec) || 0));
    if (s < 60) return { big: arDigits(s), unit: 'ثانية' };
    var mins = Math.round(s / 60);
    if (mins < 60) return { big: arDigits(mins), unit: 'دقيقة' };
    var h = Math.floor(mins / 60);
    var rest = mins % 60;
    if (rest < 5) return { big: arDigits(h), unit: h === 1 ? 'ساعة' : 'ساعات' };
    return { big: arDigits(h) + ':' + (rest < 10 ? '0' : '') + arDigits(rest), unit: 'ساعة' };
  }
  function readLS(key) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return null;
      var p = JSON.parse(raw);
      if (p && typeof p === 'object' && p.__volthub === 2) return p.data;
      return p;
    } catch (e) { return null; }
  }
  function writeLS(key, val) {
    try { localStorage.setItem(key, JSON.stringify({ __volthub: 2, t: Date.now(), data: val })); return true; }
    catch (e) { return false; }
  }

  /* ---------- الجلسة والمفتاح ---------- */
  function session() {
    var s = readLS(K_SESSION);
    if (!s || !s.access_token) return null;
    var email = (s.user && s.user.email) || s.email || '';
    return { token: s.access_token, email: String(email || '').toLowerCase() };
  }
  function aiSettings() {
    var c = readLS(K_AI) || {};
    return { key: String(c.key || '').trim(), model: String(c.model || AI_DEFAULT_MODEL).trim() };
  }
  function online() {
    try { return navigator.onLine !== false; } catch (e) { return true; }
  }

  /* ---------- السجل من السيرفر ---------- */
  function fetchRecord(code) {
    var s = session();
    var url = API_RECORD + (API_RECORD.indexOf('?') === -1 ? '?' : '&') + 'code=' + encodeURIComponent(String(code || ''));
    var headers = { accept: 'application/json' };
    if (s && s.token) headers.authorization = 'Bearer ' + s.token;
    return fetch(url, { headers: headers, cache: 'no-store' })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, json: j }; });
      })
      .then(function (res) {
        if (res.status === 200 && res.json && res.json.ok) return res.json;
        var e = (res.json && res.json.error) || 'lookup_failed';
        var err = new Error(e);
        err.code = e;
        err.status = res.status;
        throw err;
      });
  }

  /* ---------- لينكدإن ---------- */
  /* زرار «أضف للبروفايل» الرسمي: startTask=CERTIFICATION_NAME + بيانات الشهادة.
     الاسم والجهة والسنة والشهر والرابط والكود — كلهم من السجل نفسه. */
  function linkedInUrl(rec) {
    if (!rec) return '';
    var d = String(rec.issued_on || '').match(/^(\d{4})-(\d{2})/);
    var year = d ? d[1] : String(new Date().getFullYear());
    var month = d ? String(parseInt(d[2], 10)) : String(new Date().getMonth() + 1);
    var unit = (rec.unit && rec.unit.name) || '';
    var stage = rec.stage && rec.stage.index && rec.stage.total
      ? ' — المرحلة ' + arDigits(rec.stage.index) + ' من ' + arDigits(rec.stage.total)
      : '';
    var params = [
      'startTask=CERTIFICATION_NAME',
      'name=' + encodeURIComponent(unit + stage),
      'organizationName=' + encodeURIComponent('VoltHub'),
      'issueYear=' + encodeURIComponent(year),
      'issueMonth=' + encodeURIComponent(month),
      'certUrl=' + encodeURIComponent(rec.verify_url || ''),
      'certId=' + encodeURIComponent(rec.code || '')
    ];
    return 'https://www.linkedin.com/profile/add?' + params.join('&');
  }

  /* ---------- إحصاءات السجل ---------- */
  function stats(rec) {
    var exams = (rec && rec.exams) || [];
    var passed = exams.filter(function (e) { return e && e.passed; }).length;
    var sum = 0, n = 0;
    exams.forEach(function (e) {
      if (e && typeof e.percent === 'number') { sum += e.percent; n++; }
    });
    return {
      exams: exams.length,
      passed: passed,
      avg: n ? Math.round(sum / n) : 0,
      projects: (rec && rec.projects ? rec.projects.length : 0)
    };
  }

  /* ---------- ستايل ---------- */
  var CSS = [
    '.vhr{--vp:#a78bfa;--vc:#22d3ee;margin:26px 0 0;font-family:"Cairo","Noto Sans Arabic",sans-serif;color:#ece8ff}',
    '.vhr *{box-sizing:border-box}',
    '.vhr-h{display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:0 0 4px}',
    '.vhr-h h2{margin:0;font-size:19px;font-weight:900;color:#f4f1ff}',
    '.vhr-h .tag{font-size:11px;font-weight:800;color:#bda9ff;background:rgba(139,92,246,.14);border:1px solid rgba(167,139,250,.3);padding:4px 10px;border-radius:99px}',
    '.vhr-sub{margin:6px 0 16px;font-size:12.5px;line-height:1.8;color:#a79dcf}',
    '.vhr-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:9px;margin-bottom:18px}',
    '.vhr-stat{padding:12px 10px;border-radius:16px;background:linear-gradient(165deg,rgba(255,255,255,.07),rgba(255,255,255,.02));border:1px solid rgba(255,255,255,.1);text-align:center;min-width:0}',
    '.vhr-stat b{display:block;font-size:20px;font-weight:900;color:#f6f2ff;line-height:1.2;letter-spacing:-.01em}',
    '.vhr-stat b i{font-style:normal;font-size:11px;color:#a79dcf;font-weight:700;margin-inline-start:3px}',
    '.vhr-stat span{display:block;margin-top:4px;font-size:10.5px;color:#9a90c0;font-weight:700}',
    '.vhr-sec{margin-top:20px}',
    '.vhr-sec-t{display:flex;align-items:center;gap:8px;font-size:14.5px;font-weight:900;color:#e6dcff;margin:0 0 10px}',
    '.vhr-sec-t .n{font-size:11px;font-weight:800;color:#0b0826;background:linear-gradient(135deg,#a78bfa,#22d3ee);padding:2px 8px;border-radius:99px}',
    '.vhr-exams{display:grid;gap:8px}',
    '.vhr-exam{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;padding:11px 13px;border-radius:14px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.08)}',
    '.vhr-exam .t{min-width:0}',
    '.vhr-exam .t b{display:block;font-size:13.5px;font-weight:800;color:#f2f0ff;overflow-wrap:anywhere}',
    '.vhr-exam .t span{display:block;margin-top:3px;font-size:11px;color:#9a90c0;font-weight:700}',
    '.vhr-exam .sc{text-align:center;min-width:74px}',
    '.vhr-exam .sc b{display:block;font-size:15px;font-weight:900;color:#d6ffe6;direction:ltr}',
    '.vhr-exam .sc .pct{font-size:11px;font-weight:800;color:#8ce0a8}',
    '.vhr-exam .sc .pct.bad{color:#ffb3b3}',
    '.vhr-exam .vhr-bar{grid-column:1 / -1;display:block;width:100%;height:6px;min-height:6px;border-radius:99px;background:rgba(255,255,255,.09);overflow:hidden;position:static;max-width:none;margin:2px 0 0;padding:0}',
    '.vhr-exam .vhr-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#6d28d9,#a78bfa);box-shadow:0 0 12px rgba(139,92,246,.7)}',
    '.vhr-exam .vhr-bar i.bad{background:linear-gradient(90deg,#7f1d1d,#f87171);box-shadow:none}',
    '.vhr-proj{padding:14px 15px;border-radius:18px;background:linear-gradient(165deg,rgba(34,211,238,.07),rgba(255,255,255,.02));border:1px solid rgba(34,211,238,.22);margin-bottom:10px}',
    '.vhr-proj-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}',
    '.vhr-proj-top a{font-size:14px;font-weight:900;color:#eafcff;text-decoration:none;overflow-wrap:anywhere;min-width:0}',
    '.vhr-proj-top a:hover{color:#a78bfa;text-decoration:underline}',
    '.vhr-kind{font-size:10px;font-weight:800;letter-spacing:.06em;padding:3px 8px;border-radius:99px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);color:#b9b2dc;direction:ltr}',
    '.vhr-q{font-size:11px;font-weight:900;padding:3px 9px;border-radius:99px;background:rgba(74,222,128,.14);border:1px solid rgba(74,222,128,.34);color:#9df3b8;direction:ltr}',
    '.vhr-q.mid{background:rgba(250,204,21,.12);border-color:rgba(250,204,21,.32);color:#ffe08a}',
    '.vhr-q.low{background:rgba(248,113,113,.13);border-color:rgba(248,113,113,.32);color:#ffb3b3}',
    '.vhr-proj dl{margin:0;display:grid;gap:7px}',
    '.vhr-proj dt{font-size:10.5px;font-weight:800;color:#9a90c0;letter-spacing:.03em}',
    '.vhr-proj dd{margin:1px 0 0;font-size:12.5px;line-height:1.8;color:#ded9f6}',
    '.vhr-proj-foot{margin-top:9px;padding-top:8px;border-top:1px dashed rgba(255,255,255,.12);display:flex;gap:10px;flex-wrap:wrap;font-size:10.5px;color:#8f86b8;font-weight:700}',
    '.vhr-proj-foot code{font-family:"JetBrains Mono",ui-monospace,monospace;direction:ltr;font-size:10px;color:#a79dcf}',
    '.vhr-empty{padding:18px 16px;border-radius:16px;border:1px dashed rgba(167,139,250,.32);background:rgba(139,92,246,.06);font-size:12.5px;line-height:1.9;color:#b6a9dd}',
    '.vhr-empty b{color:#e6dcff;display:block;margin-bottom:4px;font-size:13px}',
    '.vhr-form{margin-top:12px;padding:15px;border-radius:18px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1)}',
    '.vhr-form label{display:block;font-size:12px;font-weight:800;color:#d9d2f2;margin-bottom:7px}',
    '.vhr-form .row{display:flex;gap:8px;flex-wrap:wrap}',
    '.vhr-form input{flex:1 1 220px;min-width:0;background:rgba(255,255,255,.06);border:1px solid rgba(167,139,250,.32);border-radius:13px;color:#f2f0ff;padding:12px 13px;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:12.5px;direction:ltr}',
    '.vhr-form input:focus{outline:none;border-color:rgba(167,139,250,.75);box-shadow:0 0 0 3px rgba(139,92,246,.18)}',
    '.vhr-btn{font-family:"Cairo",sans-serif;font-weight:900;font-size:13.5px;color:#fff;background:linear-gradient(135deg,#8b5cf6,#6d28d9);border:1px solid rgba(167,139,250,.5);padding:12px 18px;border-radius:13px;cursor:pointer;transition:filter .15s ease,transform .15s ease;white-space:nowrap}',
    '.vhr-btn:hover:not([disabled]){filter:brightness(1.08);transform:translateY(-1px)}',
    '.vhr-btn[disabled]{opacity:.6;cursor:default}',
    '.vhr-btn.ghost{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.16);color:#ece8ff}',
    '.vhr-btn.cy{background:linear-gradient(135deg,#22d3ee,#0891b2);border-color:rgba(34,211,238,.5)}',
    '.vhr-hint{margin:9px 2px 0;font-size:11px;line-height:1.8;color:#9a90c0}',
    '.vhr-msg{margin-top:10px;font-size:12px;line-height:1.8;border-radius:12px;padding:10px 12px;display:none}',
    '.vhr-msg.on{display:block}',
    '.vhr-msg.bad{background:rgba(248,113,113,.12);border:1px solid rgba(248,113,113,.32);color:#ffc9c9}',
    '.vhr-msg.good{background:rgba(74,222,128,.12);border:1px solid rgba(74,222,128,.3);color:#c7f9d6}',
    '.vhr-msg.info{background:rgba(139,92,246,.12);border:1px solid rgba(167,139,250,.3);color:#ded4ff}',
    '.vhr-msg a{color:#a78bfa;font-weight:900}',
    '.vhr-prev{margin-top:12px;padding:14px;border-radius:16px;background:linear-gradient(165deg,rgba(139,92,246,.13),rgba(34,211,238,.05));border:1px solid rgba(167,139,250,.3)}',
    '.vhr-prev .cap{font-size:10.5px;font-weight:800;color:#bda9ff;margin-bottom:8px;letter-spacing:.04em}',
    '.vhr-prev dl{margin:0;display:grid;gap:7px}',
    '.vhr-prev dd{margin:1px 0 0;font-size:12.5px;line-height:1.8;color:#e8e2ff}',
    '.vhr-prev .acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}',
    '.vhr-spin{display:inline-block;width:12px;height:12px;border:2px solid rgba(255,255,255,.35);border-top-color:#fff;border-radius:50%;animation:vhspin .7s linear infinite;vertical-align:-2px;margin-inline-end:6px}',
    '@keyframes vhspin{to{transform:rotate(360deg)}}',
    '.vhr-mine{display:grid;gap:8px}',
    '.vhr-mine .item{display:flex;align-items:stretch;gap:8px}',
    '.vhr-mine a.main{flex:1;min-width:0;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 13px;border-radius:14px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.09);text-decoration:none;color:#ece8ff;font-size:13px;font-weight:800}',
    '.vhr-mine a.main:hover{border-color:rgba(167,139,250,.5);background:rgba(139,92,246,.1)}',
    '.vhr-mine .meta{display:flex;align-items:center;gap:8px;direction:ltr}',
    '.vhr-mine .code{font-family:JetBrains Mono,monospace;font-size:10.5px;color:#9a90c0}',
    '.vhr-mine .go{flex:0 0 auto;font-size:10.5px;font-weight:800;color:#c4b5fd}',
    '.vhr-mine a.rec{flex:0 0 auto;display:flex;align-items:center;padding:0 12px;border-radius:14px;border:1px solid rgba(255,255,255,.09);color:#9a90c0;font-size:11.5px;font-weight:700;text-decoration:none}',
    '.vhr-mine a.rec:hover{border-color:rgba(167,139,250,.45);color:#ece8ff}',
    '.vhr-mine .st{font-size:10.5px;font-weight:800;color:#8ce0a8}',
    '.vhr-mine .st.off{color:#ffb3b3}',
    '@media (max-width:560px){.vhr-stats{grid-template-columns:repeat(2,1fr)}.vhr-form .row{flex-direction:column}.vhr-form input{flex:0 0 auto}.vhr-form input,.vhr-btn{width:100%}}',
    '@media (prefers-reduced-motion:reduce){.vhr-spin{animation:none}}'
  ].join('\n');

  function injectCSS() {
    if (document.getElementById('vhr-css')) return;
    var st = document.createElement('style');
    st.id = 'vhr-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ---------- رسم أقسام السجل ---------- */
  function examRow(e) {
    var pct = typeof e.percent === 'number' ? e.percent : (e.total ? Math.round((e.score / e.total) * 100) : 0);
    var ok = !!e.passed;
    var when = e.at ? fmtShortDate(e.at) : '';
    return '<div class="vhr-exam">' +
      '<div class="t"><b>' + esc(e.stage_title || ('المرحلة ' + arDigits(e.stage_index))) + '</b>' +
      '<span>' + (when ? 'اتسجّل ' + when : 'مسجّل في السجل') + '</span></div>' +
      '<div class="sc"><b>' + arDigits(e.score) + '/' + arDigits(e.total) + '</b>' +
      '<span class="pct' + (ok ? '' : ' bad') + '">' + arDigits(pct) + '% · ' + (ok ? 'ناجح' : 'مش ناجح') + '</span></div>' +
      '<div class="vhr-bar"><i class="' + (ok ? '' : 'bad') + '" style="width:' + Math.max(2, Math.min(100, pct)) + '%"></i></div>' +
      '</div>';
  }

  function qualityClass(q) {
    if (q >= 8) return '';
    if (q >= 5) return 'mid';
    return 'low';
  }

  function projectCard(p) {
    var ai = p.ai || {};
    var kindTxt = p.kind === 'github' ? 'GitHub' : (p.kind === 'site' ? 'موقع' : 'لينك');
    var host = '';
    try { host = new URL(p.url).hostname.replace(/^www\./, ''); } catch (e) { host = p.url; }
    return '<article class="vhr-proj">' +
      '<div class="vhr-proj-top">' +
      '<a href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer nofollow">' + esc(p.title || host) + ' ↗</a>' +
      '<span class="vhr-kind">' + esc(kindTxt) + '</span>' +
      (ai.quality ? '<span class="vhr-q ' + qualityClass(ai.quality) + '">جودة ' + arDigits(ai.quality) + '/١٠</span>' : '') +
      '</div>' +
      '<dl>' +
      (ai.does ? '<div><dt>بيعمل إيه</dt><dd>' + esc(ai.does) + '</dd></div>' : '') +
      (ai.note ? '<div><dt>ملاحظة التقييم</dt><dd>' + esc(ai.note) + '</dd></div>' : '') +
      '</dl>' +
      '<div class="vhr-proj-foot">' +
      '<span>اتسلّم ' + esc(fmtDateAr(p.submitted_at) || fmtShortDate(p.submitted_at)) + '</span>' +
      (ai.model ? '<span>اتقيّم بـ' + esc(ai.model) + '</span>' : '') +
      (p.fingerprint ? '<code>basmah:' + esc(String(p.fingerprint).slice(0, 10)) + '</code>' : '') +
      '</div>' +
      '</article>';
  }

  function recordHTML(rec, opts) {
    opts = opts || {};
    var s = stats(rec);
    var hours = hoursText(rec.study ? rec.study.seconds : 0);
    var exams = (rec.exams || []).slice().sort(function (a, b) { return (a.stage_index || 0) - (b.stage_index || 0); });
    var projects = rec.projects || [];

    var statsHTML = '<div class="vhr-stats">' +
      '<div class="vhr-stat"><b>' + esc(hours.big) + '<i>' + esc(hours.unit) + '</i></b><span>وقت مذاكرة مسجّل</span></div>' +
      '<div class="vhr-stat"><b>' + arDigits(s.passed) + '<i>/' + arDigits(s.exams) + '</i></b><span>امتحانات مراحل ناجحة</span></div>' +
      '<div class="vhr-stat"><b>' + (s.exams ? arDigits(s.avg) + '<i>%</i>' : '—') + '</b><span>متوسط النتايج</span></div>' +
      '<div class="vhr-stat"><b>' + arDigits(s.projects) + '</b><span>مشاريع مسلّمة</span></div>' +
      '</div>';

    var examsHTML = exams.length
      ? '<div class="vhr-exams">' + exams.map(examRow).join('') + '</div>'
      : '<div class="vhr-empty"><b>مفيش نتايج امتحانات مسجّلة على الشهادة دي</b>' +
        'الشهادة دي اتصدرت قبل ما السجل يتوسّع، أو الامتحانات اتعملت على جهاز تاني. من هنا ورايح كل امتحان مرحلة بينجح بيتسجل أوتوماتيك وقت طلب الشهادة.</div>';

    var projectsHTML = projects.length
      ? projects.slice().sort(function (a, b) { return String(b.submitted_at || '').localeCompare(String(a.submitted_at || '')); }).map(projectCard).join('')
      : '<div class="vhr-empty" id="vhrProjEmpty"><b>مفيش مشاريع مسلّمة لسه</b>' +
        (rec.owner && rec.owner.bound
          ? 'صاحب الشهادة يقدر يضيف لينك مشروع (GitHub أو موقع شغّال) والـAI يقيّمه ويتحفظ هنا.'
          : 'الشهادة دي اتطلبت من غير إيميل، فمفيش حساب مربوط بيها يضيف مشاريع.') + '</div>';

    return '<section class="vhr" data-code="' + esc(rec.code || '') + '">' +
      '<div class="vhr-h"><h2>سجل التعلّم</h2><span class="tag">' + (rec.integrity === 'mismatch' ? 'السجل متعدّل' : 'بيانات من السيرفر') + '</span></div>' +
      '<p class="vhr-sub">الأرقام دي جاية من تقدّم صاحب الشهادة على VoltHub وقت الإصدار، ومحفوظة مع الشهادة نفسها — مش مكتوبة بالإيد.</p>' +
      statsHTML +
      '<div class="vhr-sec"><div class="vhr-sec-t">نتايج امتحانات المراحل' + (exams.length ? '<span class="n">' + arDigits(exams.length) + '</span>' : '') + '</div>' + examsHTML + '</div>' +
      '<div class="vhr-sec"><div class="vhr-sec-t">المشاريع وتقييم الـAI' + (projects.length ? '<span class="n">' + arDigits(projects.length) + '</span>' : '') + '</div>' +
      '<div id="vhrProjects">' + projectsHTML + '</div>' +
      '<div id="vhrFormSlot"></div></div>' +
      '</section>';
  }

  /* ---------- التقييم بالـAI ---------- */
  function aiPrompt(rec, dossier) {
    var unit = (rec.unit && rec.unit.name) || '';
    return 'انت بتقيّم مشروع عملي مقدَّم ضمن شهادة إتمام على منصة تعليمية.\n' +
      'المجال/المرحلة: «' + unit + '».\n' +
      'بيانات المشروع اللي تحت اتقريت من السيرفر من الرابط اللي صاحبه سلّمه — اعتمد عليها بس.\n\n' +
      '--- بيانات المشروع ---\n' + dossier + '\n--- نهاية البيانات ---\n\n' +
      'قيّم بموضوعية ومن غير مبالغة، وارجع JSON بالشكل ده بالظبط:\n' +
      '{"does":"إيه اللي المشروع بيعمله فعلاً في سطرين بالكتير، من البيانات اللي فوق بس",' +
      '"quality":7,' +
      '"note":"ملاحظة قصيرة (سطر واحد) بأهم حاجة تتحسن"}\n' +
      'quality رقم من ١ لـ١٠ لجودة التنفيذ (اكتمال + تنظيم + وضوح الفكرة). لو البيانات مش كفاية تحكم، خلي الدرجة متوسطة واكتب في الملاحظة إن محتاج تشوف المشروع نفسه.';
  }

  function jsonLoose(txt) {
    var s = String(txt == null ? '' : txt).trim();
    s = s.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
    var a = s.indexOf('{'), b = s.lastIndexOf('}');
    if (a >= 0 && b > a) s = s.slice(a, b + 1);
    try { return JSON.parse(s); } catch (e) { return null; }
  }

  function aiErr(status, data) {
    var msg = (data && data.error && (data.error.message || data.error.status)) || '';
    if (status === 400 && /API key not valid/i.test(msg)) return 'مفتاح Gemini مش صحيح. افتح إعدادات المساعد وحطّه تاني.';
    if (status === 403) return 'المفتاح ده مش مسموح له يستخدم الموديل ده. جرّب موديل تاني من الإعدادات.';
    if (status === 429) return 'وصلت لحد الطلبات المسموح بيها على مفتاحك دلوقتي. استنى شوية وجرّب تاني.';
    if (status === 404) return 'الموديل مش موجود على مفتاحك. اختار موديل تاني من إعدادات المساعد.';
    return 'Gemini رجّع خطأ (' + status + '). جرّب تاني بعد شوية.';
  }

  function geminiEvaluate(rec, dossier) {
    var cfg = aiSettings();
    var url = AI_ENDPOINT + encodeURIComponent(cfg.model) + ':generateContent?key=' + encodeURIComponent(cfg.key);
    return fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: 'أنت مقيّم مشاريع تقنية عربي. بتردّ بصيغة JSON بس، من غير أي كلام براه.' }] },
        contents: [{ role: 'user', parts: [{ text: aiPrompt(rec, dossier) }] }],
        generationConfig: { temperature: 0.3, maxOutputTokens: 700, responseMimeType: 'application/json' }
      })
    }).then(function (r) {
      return r.json().catch(function () { return null; }).then(function (data) {
        if (!r.ok) throw new Error(aiErr(r.status, data));
        var cand = data && data.candidates && data.candidates[0];
        var out = (cand && cand.content && cand.content.parts)
          ? cand.content.parts.map(function (p) { return p.text || ''; }).join('').trim() : '';
        var j = jsonLoose(out);
        if (!j) throw new Error('الرد جه مش مفهوم، جرّب تقييم تاني.');
        var q = Math.round(Number(j.quality));
        if (!isFinite(q) || q < 1 || q > 10) q = 5;
        return {
          does: String(j.does || '').slice(0, 400),
          quality: q,
          note: String(j.note || '').slice(0, 400),
          model: cfg.model
        };
      });
    });
  }

  /* ---------- فورم تسليم مشروع ---------- */
  function bindForm(slot, rec, opts) {
    opts = opts || {};
    if (!slot) return;
    var s = session();
    if (!s || !s.token) {
      slot.innerHTML = '<div class="vhr-msg info on">عشان تضيف مشروع على الشهادة دي، سجّل دخول بحسابك الأول. ' +
        '<a href="/#/account">الحساب من هنا</a> — لازم يكون نفس الإيميل اللي اتطلبت بيه الشهادة.</div>';
      return;
    }
    if (!rec.owner || !rec.owner.bound) {
      slot.innerHTML = '<div class="vhr-msg info on">الشهادة دي اتطلبت من غير إيميل، فمفيش حساب مربوط بيها. اطلب شهادة جديدة بإيميلك عشان تقدر تضيف مشاريع.</div>';
      return;
    }
    if (rec.viewer && rec.viewer.signed_in && rec.viewer.is_owner === false) {
      slot.innerHTML = '<div class="vhr-msg info on">انت مسجّل دخول بحساب تاني. المشاريع بتتضاف من حساب صاحب الشهادة بس.</div>';
      return;
    }

    slot.innerHTML = '<form class="vhr-form" id="vhrForm" autocomplete="off" novalidate>' +
      '<label for="vhrUrl">لينك المشروع — ريبو GitHub أو موقع شغّال</label>' +
      '<div class="row"><input id="vhrUrl" type="url" dir="ltr" placeholder="https://github.com/username/project" aria-label="لينك المشروع">' +
      '<button class="vhr-btn" type="submit" id="vhrGo">قيّم المشروع بالـAI</button></div>' +
      '<p class="vhr-hint">السيرفر بيقرا المشروع الأول، والتقييم بيتعمل بمفتاح Gemini بتاعك (نفس مفتاح المساعد). من غير مفتاح مفيش أي طلب بيتبعت.</p>' +
      '<div class="vhr-msg" id="vhrMsg"></div>' +
      '<div id="vhrPrev"></div>' +
      '</form>';

    var form = slot.querySelector('#vhrForm');
    var input = slot.querySelector('#vhrUrl');
    var go = slot.querySelector('#vhrGo');
    var msg = slot.querySelector('#vhrMsg');
    var prev = slot.querySelector('#vhrPrev');

    function say(kind, html) {
      msg.className = 'vhr-msg on ' + kind;
      msg.innerHTML = html;
    }
    function clearMsg() { msg.className = 'vhr-msg'; msg.innerHTML = ''; }
    function busy(on, label) {
      go.disabled = !!on;
      go.innerHTML = on ? '<span class="vhr-spin"></span>' + label : 'قيّم المشروع بالـAI';
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearMsg();
      prev.innerHTML = '';
      var url = String(input.value || '').trim();
      if (!/^https?:\/\/[^\s]+\.[^\s]+/i.test(url)) {
        say('bad', 'اكتب لينك كامل يبدأ بـ <span dir="ltr">https://</span> — زي لينك الريبو أو الموقع.');
        input.focus();
        return;
      }
      var cfg = aiSettings();
      if (!cfg.key) {
        say('bad', 'مفيش مفتاح Gemini محفوظ على الجهاز ده. التقييم بيستخدم مفتاحك انت — افتح الموقع ودوس ⚙ إعدادات المساعد، حط المفتاح، وارجع هنا. مفيش أي حاجة اتبعتت.');
        return;
      }
      if (!online()) {
        say('bad', 'مفيش اتصال بالنت دلوقتي. جرّب لما النت يرجع — مفيش أي حاجة اتبعتت.');
        return;
      }

      busy(true, 'بنجيب المشروع…');
      fetch(API_PROJECT, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action: 'dossier', url: url })
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, json: j }; });
      }).then(function (res) {
        if (res.status !== 200 || !res.json || !res.json.ok) {
          var code = (res.json && res.json.error) || '';
          if (res.status === 429) throw new Error('طلبات كتير على المشاريع في وقت قصير. استنى شوية وجرّب تاني.');
          if (code === 'repo_not_found') throw new Error('الريبو مش موجود أو خاص. تأكد إن اللينك مفتوح للعامة.');
          if (code === 'site_unreachable' || code === 'not_a_page') throw new Error('مش قادر أفتح اللينك ده. اتأكد إن الموقع شغّال ومتاح للعامة.');
          if (code === 'empty_page') throw new Error('الصفحة دي مفيهاش محتوى يتقيّم. جرّب لينك المشروع نفسه مش لينك فرعي.');
          if (code === 'bad_url') throw new Error('اللينك مش مقبول. لازم يبدأ بـ https:// ويكون موقع عام.');
          throw new Error('مش قادر أقرا المشروع من اللينك ده. جرّب تاني أو استخدم لينك تاني.');
        }
        var d = res.json;
        busy(true, 'الـAI بيقيّم…');
        return geminiEvaluate(rec, d.text).then(function (ai) {
          prev.innerHTML = '<div class="vhr-prev">' +
            '<div class="cap">تقييم مبدئي — لسه متحفظش</div>' +
            '<dl>' +
            '<div><dt>المشروع</dt><dd>' + esc(d.title || url) + ' <span class="vhr-kind">' + esc(d.kind === 'github' ? 'GitHub' : 'موقع') + '</span></dd></div>' +
            '<div><dt>بيعمل إيه</dt><dd>' + esc(ai.does) + '</dd></div>' +
            '<div><dt>الجودة</dt><dd>' + arDigits(ai.quality) + '/١٠</dd></div>' +
            '<div><dt>ملاحظة</dt><dd>' + esc(ai.note) + '</dd></div>' +
            '</dl>' +
            '<div class="acts">' +
            '<button class="vhr-btn cy" type="button" id="vhrSave">احفظ التقييم في السجل</button>' +
            '<button class="vhr-btn ghost" type="button" id="vhrAgain">قيّم تاني</button>' +
            '</div></div>';

          var saveBtn = prev.querySelector('#vhrSave');
          prev.querySelector('#vhrAgain').addEventListener('click', function () { prev.innerHTML = ''; clearMsg(); });

          saveBtn.addEventListener('click', function () {
            saveBtn.disabled = true;
            saveBtn.innerHTML = '<span class="vhr-spin"></span>بنحفظ…';
            fetch(API_PROJECT, {
              method: 'POST',
              headers: { 'content-type': 'application/json', authorization: 'Bearer ' + s.token },
              body: JSON.stringify({
                action: 'save',
                code: rec.code,
                url: d.url || url,
                title: d.title,
                kind: d.kind,
                fingerprint: d.fingerprint,
                ai: ai
              })
            }).then(function (r) {
              return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, json: j }; });
            }).then(function (out) {
              if (out.status !== 200 || !out.json || !out.json.ok) {
                var c = (out.json && out.json.error) || '';
                if (c === 'not_owner') throw new Error('الحساب ده مش صاحب الشهادة. سجّل دخول بنفس الإيميل اللي اتطلبت بيه.');
                if (c === 'sign_in_required') throw new Error('الجلسة انتهت. سجّل دخول تاني من صفحة الحساب.');
                if (c === 'duplicate_project') throw new Error('المشروع ده متسجل بالفعل على الشهادة.');
                if (c === 'projects_full') throw new Error('وصلت لحد المشاريع المسموح بيها على الشهادة دي (٨).');
                if (c === 'record_inactive') throw new Error('الشهادة دي موقوفة، مفيش إضافات عليها.');
                throw new Error('الحفظ مرجّعش. جرّب تاني.');
              }
              var box = document.getElementById('vhrProjects');
              if (box) {
                var list = (out.json.projects || []).slice().reverse().map(projectCard).join('');
                box.innerHTML = list;
              }
              prev.innerHTML = '';
              input.value = '';
              say('good', 'اتحفظ في السجل ✓ — التقييم ده بقى ظاهر لأي حد يفتح الشهادة.');
              if (opts.onSaved) { try { opts.onSaved(out.json); } catch (e) {} }
            }).catch(function (err) {
              saveBtn.disabled = false;
              saveBtn.textContent = 'احفظ التقييم في السجل';
              say('bad', esc(err.message || 'حصلت مشكلة في الحفظ.'));
            });
          });
        });
      }).catch(function (err) {
        var m = err && err.message ? err.message : '';
        if (!m) m = (err && err.name === 'TypeError') ? 'مفيش اتصال بالإنترنت، أو المتصفح منع الطلب.' : 'حصلت مشكلة، جرّب تاني.';
        say('bad', esc(m));
      }).then(function () { busy(false); });
    });
  }

  /* ---------- نقطة الدخول لصفحة الشهادة ---------- */
  function mount(box, rec, opts) {
    opts = opts || {};
    injectCSS();
    box.innerHTML = recordHTML(rec, opts);
    bindForm(box.querySelector('#vhrFormSlot'), rec, opts);
    return box;
  }

  /* ---------- شهاداتي (صفحة الحساب) ---------- */
  function mine() {
    var list = readLS(K_MINE);
    return Array.isArray(list) ? list : [];
  }
  function remember(cert) {
    if (!cert || !cert.code) return;
    var list = mine().filter(function (x) { return x.code !== cert.code; });
    list.unshift({ code: cert.code, unit: cert.unit || '', at: new Date().toISOString() });
    writeLS(K_MINE, list.slice(0, 30));
  }
  function forget(code) {
    writeLS(K_MINE, mine().filter(function (x) { return x.code !== code; }));
  }

  function mountMine(box, opts) {
    opts = opts || {};
    injectCSS();
    box.innerHTML = '<div class="vhr">' +
      '<div class="vhr-h"><h2>شهاداتي ومشاريعي</h2></div>' +
      '<p class="vhr-sub">الشهادات اللي اتطلبت من الجهاز ده. افتح أي شهادة تشوفها أو تطبعها، و«السجل» فيه مشاريعك وتقييم الـAI.</p>' +
      '<div class="vhr-mine" id="vhrMineList"></div>' +
      '<form class="vhr-form" id="vhrAddCode" autocomplete="off" novalidate>' +
      '<label for="vhrCode">عندك كود شهادة؟ اكتبه هنا عشان يتحفظ مع شهاداتك</label>' +
      '<div class="row"><input id="vhrCode" type="text" dir="ltr" placeholder="YEEZ-D7F6" aria-label="كود الشهادة">' +
      '<button class="vhr-btn ghost" type="submit">ضيف الكود</button></div>' +
      '<div class="vhr-msg" id="vhrCodeMsg"></div>' +
      '</form></div>';

    var listEl = box.querySelector('#vhrMineList');
    var msg = box.querySelector('#vhrCodeMsg');

    function say(kind, html) { msg.className = 'vhr-msg on ' + kind; msg.innerHTML = html; }
    function drawList() {
      var items = mine();
      if (!items.length) {
        listEl.innerHTML = '<div class="vhr-empty"><b>مفيش شهادات محفوظة على الجهاز ده</b>' +
          'أول ما تتوافق على شهادة، الكود بيظهر في صفحة الطلب وبيتحفظ هنا لوحده. أو اكتب الكود تحت.</div>';
        return;
      }
      listEl.innerHTML = items.map(function (it) {
        return '<div class="item" data-code="' + esc(it.code) + '">' +
          '<a class="main" href="/pages/certificate?code=' + encodeURIComponent(it.code) + '">' +
          '<span><b style="display:block">' + esc(it.unit || it.code) + '</b>' +
          '<span class="meta"><span class="code">' + esc(it.code) + '</span>' +
          '<span class="st" data-st="' + esc(it.code) + '"></span></span></span>' +
          '<span class="go">افتح الشهادة ←</span></a>' +
          '<a class="rec" href="/v/' + encodeURIComponent(it.code) + '" title="سجل التعلّم والمشاريع">السجل</a></div>';
      }).join('');

      items.forEach(function (it) {
        fetchRecord(it.code).then(function (rec) {
          var el = listEl.querySelector('[data-st="' + it.code + '"]');
          if (!el) return;
          var n = (rec.projects || []).length;
          var label = rec.status === 'active'
            ? (n ? arDigits(n) + ' مشروع' : 'مفيش مشاريع')
            : 'موقوفة';
          el.textContent = label;
          if (rec.status !== 'active') el.className = 'st off';
        }).catch(function () {
          /* السجل مش متاح دلوقتي: مش بنحط علامة حمرا على كل شهادة، الشهادة نفسها شغالة */
          var el = listEl.querySelector('[data-st="' + it.code + '"]');
          if (el) el.textContent = '';
        });
      });
    }

    box.querySelector('#vhrAddCode').addEventListener('submit', function (e) {
      e.preventDefault();
      var input = box.querySelector('#vhrCode');
      var code = String(input.value || '').toUpperCase().replace(/[^A-Z0-9-]/g, '');
      if (code.length < 6) { say('bad', 'الكود شكله ناقص — زي <span dir="ltr">YEEZ-D7F6</span>.'); return; }
      say('info', 'بنتأكد من الكود…');
      fetchRecord(code).then(function (rec) {
        remember({ code: rec.code, unit: (rec.unit && rec.unit.name) || '' });
        input.value = '';
        say('good', 'الكود اتضاف: ' + esc((rec.holder && rec.holder.name) || '') + ' — ' + esc((rec.unit && rec.unit.name) || ''));
        drawList();
      }).catch(function () {
        say('bad', 'الكود ده مش موجود في سجل VoltHub.');
      });
    });

    drawList();
  }

  window.VHRecord = {
    fetchRecord: fetchRecord,
    linkedInUrl: linkedInUrl,
    stats: stats,
    hoursText: hoursText,
    recordHTML: recordHTML,
    mount: mount,
    mountMine: mountMine,
    remember: remember,
    forget: forget,
    mine: mine,
    session: session,
    aiSettings: aiSettings,
    injectCSS: injectCSS
  };
})();
