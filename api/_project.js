// VoltHub — POST /api/project
// تسليم مشروع على شهادة: السيرفر بيقرا اللينك (ريبو GitHub أو موقع شغّال)
// وبيرجّع «ملف» المشروع، والتقييم بيتعمل في المتصفح بمفتاح Gemini بتاع صاحبه،
// وبعدين بيتحفظ هنا على صف الشهادة في عمود projects.
//
//   {action:'dossier', url}                      → {ok, url, title, kind, fingerprint, text}
//   {action:'save', code, url, title, kind,       → {ok, projects:[...]}
//    fingerprint, ai:{does,quality,note,model}}   (محتاج توكن جلسة صاحب الشهادة)
//
// الأخطاء كلها JSON بالشكل اللي js/cert-record.js بيعرفه:
//   400 bad_url / bad_json / unknown_action · 401 sign_in_required · 403 not_owner
//   404 not_found / repo_not_found · 405 method_not_allowed · 409 duplicate_project /
//   projects_full / record_inactive · 429 rate_limited · 502 site_unreachable /
//   not_a_page / empty_page / lookup_failed / save_failed · 503 server_not_configured

const crypto = require('crypto');
const net = require('net');
const dns = require('dns').promises;
const L = require('./_lib');

const MAX_BODY = 8 * 1024;          // جسم الطلب صغير: لينك وتقييم
const MAX_HTML = 400 * 1024;        // سقف القراءة من أي لينك
const MAX_TEXT = 6000;              // اللي بيتبعت للـAI
const FETCH_TIMEOUT = 9000;
const MAX_REDIRECTS = 3;

/* ---------- قراءة جسم الطلب ---------- */
function readBody(req) {
  return new Promise(function (resolve, reject) {
    let size = 0;
    const chunks = [];
    req.on('data', function (c) {
      size += c.length;
      if (size > MAX_BODY) { reject(new Error('too_large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', function () {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw.trim()) return resolve({});
      try { resolve(JSON.parse(raw)); } catch (e) { reject(new Error('bad_json')); }
    });
    req.on('error', reject);
  });
}

/* ---------- حماية من SSRF ----------
   السيرفر بيفتح أي لينك يقوله المستخدم، فلازم نتأكد إن اللينك ده موقع
   على النت مش حاجة جوّانا (localhost، شبكة داخلية، ميتاداتا السيرفر). */
function isPrivateIp(ip) {
  if (net.isIPv4(ip)) {
    const p = ip.split('.').map(Number);
    if (p[0] === 0 || p[0] === 10 || p[0] === 127) return true;
    if (p[0] === 169 && p[1] === 254) return true;
    if (p[0] === 192 && p[1] === 168) return true;
    if (p[0] === 172 && p[1] >= 16 && p[1] <= 31) return true;
    if (p[0] === 100 && p[1] >= 64 && p[1] <= 127) return true;
    return false;
  }
  const s = String(ip || '').toLowerCase();
  if (s === '::1' || s === '::' || s === '0:0:0:0:0:0:0:1') return true;
  if (s.startsWith('::ffff:')) return isPrivateIp(s.slice(7));
  if (s.startsWith('fc') || s.startsWith('fd') || s.startsWith('fe80')) return true;
  return false;
}

async function publicUrl(raw, shapeOnly) {
  let u;
  try { u = new URL(String(raw || '').trim()); } catch (e) { throw new Error('bad_url'); }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new Error('bad_url');
  if (u.username || u.password) throw new Error('bad_url');
  const host = u.hostname.toLowerCase();
  if (!host || host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) throw new Error('bad_url');
  if (host === 'metadata.google.internal' || host === '169.254.169.254') throw new Error('bad_url');
  if (shapeOnly) return u;
  let addrs = [];
  if (net.isIP(host)) {
    addrs = [host];
  } else {
    try { addrs = (await dns.lookup(host, { all: true })).map(function (a) { return a.address; }); }
    catch (e) { throw new Error('site_unreachable'); }
  }
  if (!addrs.length) throw new Error('site_unreachable');
  for (const a of addrs) if (isPrivateIp(a)) throw new Error('bad_url');
  return u;
}

/* ---------- جلب الصفحة بسقف وسقف وقت، مع فحص كل تحويلة ---------- */
async function fetchText(rawUrl, opts) {
  opts = opts || {};
  let u = await publicUrl(rawUrl);
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const ctrl = new AbortController();
    const timer = setTimeout(function () { ctrl.abort(); }, opts.timeout || FETCH_TIMEOUT);
    let r;
    try {
      r = await fetch(u.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: ctrl.signal,
        headers: {
          'user-agent': 'VoltHub-CertBot/1.0 (+https://volt-hub-tau.vercel.app)',
          accept: opts.accept || 'text/html,application/xhtml+xml',
          'accept-language': 'ar,en;q=0.8'
        }
      });
    } catch (e) {
      clearTimeout(timer);
      throw new Error('site_unreachable');
    }
    clearTimeout(timer);

    if (r.status >= 300 && r.status < 400) {
      const loc = r.headers.get('location');
      if (!loc) throw new Error('site_unreachable');
      try { u = await publicUrl(new URL(loc, u).toString()); } catch (e) { throw new Error('bad_url'); }
      continue;
    }
    if (r.status === 404 || r.status === 410) throw new Error('not_a_page');
    if (!r.ok) throw new Error('site_unreachable');

    const ct = String(r.headers.get('content-type') || '').toLowerCase();
    if (opts.wantHtml && ct && !/text\/html|application\/xhtml/.test(ct)) throw new Error('not_a_page');

    let text = '';
    try {
      const buf = await r.arrayBuffer();
      text = Buffer.from(buf.slice(0, MAX_HTML)).toString('utf8');
    } catch (e) { throw new Error('site_unreachable'); }
    return { status: r.status, contentType: ct, text: text, url: u.toString() };
  }
  throw new Error('site_unreachable');
}

/* ---------- HTML → نص ---------- */
function decodeEntities(s) {
  return String(s)
    .replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>').replace(/&quot;/gi, '"').replace(/&#39;/g, "'")
    .replace(/&#x27;/gi, "'").replace(/&#(\d+);/g, function (m, d) {
      const n = parseInt(d, 10);
      return n > 31 && n < 65536 ? String.fromCharCode(n) : ' ';
    });
}

function htmlToText(html) {
  return decodeEntities(String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function pageTitle(html) {
  const m = /<title[^>]*>([\s\S]{0,300}?)<\/title>/i.exec(String(html || ''));
  return m ? decodeEntities(m[1]).replace(/\s+/g, ' ').trim() : '';
}
function metaDescription(html) {
  const m = /<meta[^>]+name=["']description["'][^>]*content=["']([\s\S]{0,400}?)["']/i.exec(String(html || '')) ||
    /<meta[^>]+content=["']([\s\S]{0,400}?)["'][^>]*name=["']description["']/i.exec(String(html || ''));
  return m ? decodeEntities(m[1]).replace(/\s+/g, ' ').trim() : '';
}

function fingerprintOf(parts) {
  return crypto.createHash('sha256').update(parts.join('\u0001')).digest('hex').slice(0, 32);
}

/* ---------- GitHub ---------- */
function githubRepo(u) {
  if (!/(^|\.)github\.com$/i.test(u.hostname)) return null;
  const seg = u.pathname.split('/').filter(Boolean);
  if (seg.length < 2) return null;
  const owner = seg[0], repo = seg[1].replace(/\.git$/i, '');
  if (!/^[A-Za-z0-9_.-]{1,40}$/.test(owner) || !/^[A-Za-z0-9_.-]{1,80}$/.test(repo)) return null;
  return { owner: owner, repo: repo };
}

async function githubDossier(gh, originalUrl) {
  let info = null;
  let apiStatus = 0;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(function () { ctrl.abort(); }, FETCH_TIMEOUT);
    const r = await fetch('https://api.github.com/repos/' + gh.owner + '/' + gh.repo, {
      signal: ctrl.signal,
      headers: {
        accept: 'application/vnd.github+json',
        'user-agent': 'VoltHub-CertBot/1.0',
        'x-github-api-version': '2022-11-28'
      }
    });
    clearTimeout(t);
    apiStatus = r.status;
    if (r.status === 404) throw new Error('repo_not_found');
    if (r.ok) info = await r.json().catch(function () { return null; });
  } catch (e) {
    if (e && e.message === 'repo_not_found') throw e;
    info = null;
  }

  // GitHub API بيرفض كتير من نفس الـIP (60/ساعة) — بنكمل من صفحة الريبو نفسها
  if (!info) {
    const page = await fetchText('https://github.com/' + gh.owner + '/' + gh.repo, { wantHtml: true });
    const title = pageTitle(page.text) || (gh.owner + '/' + gh.repo);
    if (/page not found/i.test(title) || page.status === 404) throw new Error('repo_not_found');
    const text = htmlToText(page.text).slice(0, MAX_TEXT);
    if (text.length < 120) throw new Error('empty_page');
    return {
      url: originalUrl,
      title: (gh.owner + '/' + gh.repo),
      kind: 'github',
      fingerprint: fingerprintOf(['github', gh.owner, gh.repo, text.slice(0, 1500)]),
      text: 'ريبو GitHub: ' + gh.owner + '/' + gh.repo + '\n' +
        'العنوان: ' + title + '\n' +
        'وصف الصفحة: ' + (metaDescription(page.text) || '—') + '\n' +
        'نص الصفحة: ' + text
    };
  }

  let readme = '';
  try {
    const ctrl = new AbortController();
    const t = setTimeout(function () { ctrl.abort(); }, FETCH_TIMEOUT);
    const r = await fetch('https://raw.githubusercontent.com/' + gh.owner + '/' + gh.repo + '/HEAD/README.md', {
      signal: ctrl.signal, headers: { 'user-agent': 'VoltHub-CertBot/1.0' }
    });
    clearTimeout(t);
    if (r.ok) readme = (await r.text()).slice(0, 4000);
  } catch (e) { /* من غير README برضه بنقدر نقيّم */ }

  const topics = Array.isArray(info.topics) ? info.topics.slice(0, 12).join(', ') : '';
  const text = [
    'ريبو GitHub: ' + (info.full_name || (gh.owner + '/' + gh.repo)),
    'الوصف: ' + (info.description || '—'),
    'اللغة: ' + (info.language || '—'),
    'المواضيع: ' + (topics || '—'),
    'نجوم: ' + (info.stargazers_count || 0) + ' · فوركات: ' + (info.forks_count || 0),
    'آخر تحديث: ' + (info.pushed_at || info.updated_at || '—'),
    'الرابط: ' + (info.html_url || originalUrl),
    readme ? '\n--- README ---\n' + readme : ''
  ].join('\n').slice(0, MAX_TEXT);

  return {
    url: originalUrl,
    title: info.full_name || (gh.owner + '/' + gh.repo),
    kind: 'github',
    fingerprint: fingerprintOf(['github', String(info.id || ''), gh.owner, gh.repo, text.slice(0, 1500)]),
    text: text
  };
}

/* ---------- موقع شغّال ---------- */
async function siteDossier(originalUrl) {
  const page = await fetchText(originalUrl, { wantHtml: true });
  const title = pageTitle(page.text);
  const desc = metaDescription(page.text);
  const body = htmlToText(page.text).slice(0, MAX_TEXT);
  if (!body || body.length < 120) throw new Error('empty_page');
  let host = '';
  try { host = new URL(page.url).hostname.replace(/^www\./, ''); } catch (e) { host = ''; }
  return {
    url: originalUrl,
    title: (title || host || originalUrl).slice(0, 140),
    kind: 'site',
    fingerprint: fingerprintOf(['site', page.url, title, body.slice(0, 1500)]),
    text: [
      'موقع شغّال: ' + (host || page.url),
      'العنوان: ' + (title || '—'),
      'وصف الصفحة: ' + (desc || '—'),
      'الرابط النهائي: ' + page.url,
      '\n--- نص الصفحة ---\n' + body
    ].join('\n').slice(0, MAX_TEXT)
  };
}

async function dossier(rawUrl) {
  const u = await publicUrl(rawUrl);
  const gh = githubRepo(u);
  if (gh) return githubDossier(gh, u.toString());
  return siteDossier(u.toString());
}

/* ---------- حفظ المشروع ---------- */
const normCode = (function () {
  return function (raw) {
    const up = String(raw == null ? '' : raw).toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!/^[A-Z0-9]{6,12}$/.test(up)) return '';
    return up.length === 8 ? up.slice(0, 4) + '-' + up.slice(4) : up;
  };
})();

function sameUrl(a, b) {
  const norm = function (v) {
    try { return new URL(String(v)).toString().replace(/\/+$/, '').toLowerCase(); }
    catch (e) { return String(v || '').trim().toLowerCase(); }
  };
  return norm(a) === norm(b);
}

async function saveProject(req, res, body) {
  if (!L.dbReady()) return L.send(res, 503, { ok: false, error: 'server_not_configured' });

  const token = L.bearer(req);
  if (!token) return L.send(res, 401, { ok: false, error: 'sign_in_required' });
  const user = await L.userFromToken(token);
  if (!user) return L.send(res, 401, { ok: false, error: 'sign_in_required' });

  const code = normCode(body.code);
  if (!code) return L.send(res, 400, { ok: false, error: 'bad_code' });

  const found = await L.sb('certificates?select=*&code=eq.' + encodeURIComponent(code) + '&limit=1');
  if (!found.ok) return L.send(res, 502, { ok: false, error: 'lookup_failed', status: found.status });
  const row = (Array.isArray(found.data) && found.data[0]) || null;
  if (!row) return L.send(res, 404, { ok: false, error: 'not_found' });

  // الملكية: الشهادة مربوطة بإيميل، والمستخدم لازم يكون هو نفسه
  const owner = String(row.holder_email || '').toLowerCase();
  if (!owner || owner !== user.email) return L.send(res, 403, { ok: false, error: 'not_owner' });

  if (String(row.status || 'active') !== 'active') {
    return L.send(res, 409, { ok: false, error: 'record_inactive' });
  }

  const existing = L.sanitizeProjects(Array.isArray(row.projects) ? row.projects : []);
  if (existing.length >= L.MAX_PROJECTS) return L.send(res, 409, { ok: false, error: 'projects_full' });

  // اللينك اتقري خلاص في خطوة dossier، فمش محتاجين DNS تاني هنا: فحص الشكل بس
  let projectUrl;
  try { projectUrl = (await publicUrl(body.url, true)).toString(); }
  catch (e) { return L.send(res, 400, { ok: false, error: 'bad_url' }); }

  const ai = (body.ai && typeof body.ai === 'object') ? body.ai : {};
  if (!String(ai.does || '').trim()) return L.send(res, 400, { ok: false, error: 'bad_ai' });

  const fp = L.clean(body.fingerprint, 32);
  const dup = existing.some(function (p) {
    return sameUrl(p.url, projectUrl) || (!!fp && p.fingerprint === fp);
  });
  if (dup) return L.send(res, 409, { ok: false, error: 'duplicate_project' });

  const project = L.sanitizeProject({
    id: crypto.randomUUID(),
    url: projectUrl,
    title: body.title,
    kind: body.kind === 'github' ? 'github' : (body.kind === 'site' ? 'site' : 'link'),
    submitted_at: new Date().toISOString(),
    fingerprint: fp,
    ai: ai
  });
  if (!project) return L.send(res, 400, { ok: false, error: 'bad_url' });

  const next = existing.concat([project]);
  const out = await L.sb('certificates?code=eq.' + encodeURIComponent(code), {
    method: 'PATCH', body: { projects: next }
  });
  if (!out.ok) {
    // العمود نفسه لسه مش موجود في Supabase: لازم يتنفّذ docs/sql-certificate-record.sql
    if (out.status === 400 || out.status === 404) {
      return L.send(res, 500, { ok: false, error: 'projects_column_missing' });
    }
    return L.send(res, 502, { ok: false, error: 'save_failed', status: out.status });
  }

  return L.send(res, 200, { ok: true, code: code, projects: next });
}

/* ---------- الراوتر ---------- */
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('allow', 'POST');
    return L.send(res, 405, { ok: false, error: 'method_not_allowed' });
  }

  const ip = L.clientIp(req);
  let body;
  try {
    body = await readBody(req);
  } catch (e) {
    return L.send(res, 400, { ok: false, error: e.message === 'too_large' ? 'too_large' : 'bad_json' });
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return L.send(res, 400, { ok: false, error: 'bad_json' });
  }

  const action = String(body.action || '').trim();

  if (action === 'dossier') {
    // قراءة اللينكات هي الجزء اللي ممكن يتعمل عليه سبام، فسقفه أقل
    const rl = L.rateLimit('project:read:' + ip, 20, 10 * 60 * 1000, 4000);
    if (!rl.ok) {
      res.setHeader('retry-after', String(rl.retryAfter || 60));
      return L.send(res, 429, { ok: false, error: 'rate_limited', retry_after: rl.retryAfter });
    }
    try {
      const d = await dossier(body.url);
      return L.send(res, 200, { ok: true, url: d.url, title: d.title, kind: d.kind, fingerprint: d.fingerprint, text: d.text });
    } catch (e) {
      const code = (e && e.message) || 'site_unreachable';
      const known = ['bad_url', 'repo_not_found', 'site_unreachable', 'not_a_page', 'empty_page'];
      const out = known.indexOf(code) === -1 ? 'site_unreachable' : code;
      return L.send(res, out === 'bad_url' ? 400 : (out === 'repo_not_found' ? 404 : 502), { ok: false, error: out });
    }
  }

  if (action === 'save') {
    const rl = L.rateLimit('project:save:' + ip, 30, 60 * 60 * 1000, 1500);
    if (!rl.ok) {
      res.setHeader('retry-after', String(rl.retryAfter || 60));
      return L.send(res, 429, { ok: false, error: 'rate_limited', retry_after: rl.retryAfter });
    }
    return saveProject(req, res, body);
  }

  return L.send(res, 400, { ok: false, error: 'unknown_action', allowed: ['dossier', 'save'] });
};
