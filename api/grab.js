// VoltHub — /api/grab
// بيجيب صفحة من النت (على السيرفر، مش من المتصفح) وبيطلّع منها لينكات
// الميديا: m3u8 / mpd / mp4 / m4a / mp3 / webm / mov / zip / iso.
// المتصفح لوحده مش قادر يعمل ده لأن أغلب المواقع بتمنع القراءة عبر CORS.
//
// GET  /api/grab?url=https://example.com/page
// POST /api/grab   { "url": "https://example.com/page" }
//
// أمان (الملف ده proxy عام لو اتساب مفتوح، فكل باب مقفول):
// • الوجهة: http/https بس. الفحص الحقيقي بيحصل على IP الاتصال نفسه —
//   دالة lookup مخصوصة بترفض أي عنوان داخلي لحظة الاتصال، وده اللي
//   بيمنع DNS rebinding (دومين بريء بيحوّل لـ127.0.0.1). الفحص بيتكرر
//   على كل hop من الـredirect وعلى كل HEAD كمان.
// • حدود: 3 redirects، 3 ميجا HTML، 8 ثواني، وHTML بس.
// • سوء الاستخدام: الطلب لازم ييجي من صفحات الموقع نفسه (Origin/Referer)،
//   وفيه rate limit بسيط لكل IP.
//
// لو اتغيّر أي حاجة هنا، اتأكد إن الرد لسه بنفس الشكل:
// { ok, page:{url,title,bytes}, count, links:[{url,name,kind,size}] }

const http = require('http');
const https = require('https');
const dns = require('dns');
const net = require('net');

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36';
const MAX_HTML = 3 * 1024 * 1024;
const TIMEOUT = 8000;
const HEAD_TIMEOUT = 1500;
const MAX_REDIRECTS = 3;
const MAX_LINKS = 40;
const HEAD_LIMIT = 10;
const RATE_WINDOW = 10 * 60 * 1000;
const RATE_MAX = 20;

const EXT = ['m3u8', 'mpd', 'mp4', 'm4a', 'mp3', 'webm', 'mov', 'zip', 'iso', 'rar', '7z'];
const EXT_RE = EXT.join('|');

/* ---------- ردود ---------- */
function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store, max-age=0');
  res.setHeader('x-content-type-options', 'nosniff');
  res.end(JSON.stringify(body));
}
function fail(res, status, error, message) {
  send(res, status, { ok: false, error: error, message: message });
}

/* ---------- فحص العناوين ---------- */
function isBlockedIp(ip) {
  if (!ip) return true;
  const v = String(ip).trim().toLowerCase();
  if (net.isIPv4(v)) {
    const p = v.split('.').map(Number);
    if (p[0] === 0 || p[0] === 10 || p[0] === 127) return true;
    if (p[0] === 169 && p[1] === 254) return true;               // link-local + 169.254.169.254
    if (p[0] === 172 && p[1] >= 16 && p[1] <= 31) return true;
    if (p[0] === 192 && p[1] === 168) return true;
    if (p[0] === 100 && p[1] >= 64 && p[1] <= 127) return true;  // CGNAT
    if (p[0] === 192 && p[1] === 0 && p[2] === 0) return true;   // 192.0.0.0/24
    if (p[0] === 198 && (p[1] === 18 || p[1] === 19)) return true;
    if (p[0] >= 224) return true;                                // multicast + reserved
    return false;
  }
  if (net.isIPv6(v)) {
    if (v === '::1' || v === '::') return true;
    if (/^fe[89ab][0-9a-f]:/.test(v)) return true;               // link-local fe80::/10
    if (/^f[cd][0-9a-f]{2}:/.test(v)) return true;               // unique local
    const mapped = /^::ffff:(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})$/.exec(v);
    if (mapped) return isBlockedIp(mapped[1]);
    if (/^::ffff:/.test(v)) return true;
    return false;
  }
  return true;   // مش IP مفهوم = ارفض
}

/* الفحص اللي بيفرق: بيتنادى وقت الاتصال الفعلي، على العنوان اللي
   السوكت هيتصل بيه، مش على الدومين قبل الـDNS. */
function guardedLookup(hostname, options, cb) {
  const opts = Object.assign({}, options, { all: true, verbatim: true });
  dns.lookup(hostname, opts, function (err, addrs) {
    if (err) return cb(err);
    const list = (addrs || []).filter(function (a) { return a && !isBlockedIp(a.address); });
    if (!list.length) {
      const e = new Error('blocked_host');
      e.code = 'EBLOCKEDHOST';
      return cb(e);
    }
    if (options && options.all) return cb(null, list);
    return cb(null, list[0].address, list[0].family);
  });
}

function blockedHostLiteral(host) {
  const h = String(host || '').toLowerCase().replace(/\.$/, '').replace(/^\[|\]$/g, '');
  if (!h) return true;
  if (h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local') ||
      h.endsWith('.internal') || h.endsWith('.home.arpa')) return true;
  if (net.isIP(h)) return isBlockedIp(h);
  return false;
}

function checkUrl(raw) {
  let u;
  try { u = new URL(String(raw || '').trim()); } catch (e) { return { err: 'bad_url' }; }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return { err: 'bad_scheme' };
  if (u.username || u.password) return { err: 'bad_url' };
  if (blockedHostLiteral(u.hostname)) return { err: 'blocked_host' };
  u.hash = '';
  return { url: u };
}

/* ---------- طلب محروس ---------- */
function safeRequest(u, opts) {
  return new Promise(function (resolve, reject) {
    const mod = u.protocol === 'https:' ? https : http;
    const req = mod.request({
      protocol: u.protocol,
      hostname: u.hostname,
      port: u.port || (u.protocol === 'https:' ? 443 : 80),
      path: (u.pathname || '/') + (u.search || ''),
      method: opts.method || 'GET',
      headers: opts.headers || {},
      lookup: guardedLookup,
      servername: u.protocol === 'https:' ? u.hostname : undefined,
      agent: false
    }, function (res) {
      resolve({ res: res, req: req });
    });
    req.setTimeout(opts.timeout || TIMEOUT, function () {
      req.destroy(new Error('timeout'));
    });
    req.on('error', reject);
    req.end();
  });
}

async function fetchPage(start, hops) {
  hops = hops || 0;
  if (hops > MAX_REDIRECTS) throw new Error('too_many_redirects');
  const r = await safeRequest(start, {
    timeout: TIMEOUT,
    headers: {
      'user-agent': UA,
      'accept': 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.5',
      'accept-language': 'ar,en;q=0.8'
    }
  });
  const res = r.res;

  if (res.statusCode >= 300 && res.statusCode < 400) {
    res.resume();
    const loc = res.headers.location;
    if (!loc) throw new Error('bad_redirect');
    const next = checkUrl(new URL(loc, start).href);
    if (next.err) throw new Error(next.err);
    return fetchPage(next.url, hops + 1);
  }
  if (res.statusCode < 200 || res.statusCode >= 300) {
    res.resume();
    throw new Error('http_' + res.statusCode);
  }

  const ctype = String(res.headers['content-type'] || '').toLowerCase();
  if (ctype && !/text\/html|application\/xhtml\+xml/.test(ctype)) {
    res.destroy();
    throw new Error('not_html');
  }
  const clen = parseInt(res.headers['content-length'] || '0', 10);
  if (clen && clen > MAX_HTML) {
    res.destroy();
    throw new Error('too_big');
  }

  const chunks = [];
  let total = 0;
  await new Promise(function (resolve, reject) {
    res.on('data', function (c) {
      total += c.length;
      if (total > MAX_HTML) { res.destroy(); return reject(new Error('too_big')); }
      chunks.push(c);
    });
    res.on('end', resolve);
    res.on('error', reject);
    res.on('aborted', function () { reject(new Error('aborted')); });
  });

  return { html: Buffer.concat(chunks).toString('utf8'), finalUrl: start.href };
}

/* ---------- استخراج اللينكات ---------- */
function pageTitle(html) {
  const m = /<title[^>]*>([\s\S]{0,200}?)<\/title>/i.exec(html);
  return m ? m[1].replace(/\s+/g, ' ').trim() : '';
}

function collect(html, base) {
  const norm = html
    .replace(/\\\//g, '/')
    .replace(/&amp;/gi, '&')
    .replace(/&#x2f;/gi, '/')
    .replace(/&#47;/g, '/')
    .replace(/&quot;/gi, '"');

  const out = [];
  const seen = new Set();

  function push(raw) {
    if (!raw) return;
    let s = String(raw).trim().replace(/^['"]|['"]$/g, '');
    if (!s || s.length > 2000) return;
    if (/^(data|blob|javascript|mailto|about|file):/i.test(s)) return;
    let abs;
    try { abs = new URL(s, base); } catch (e) { return; }
    if (abs.protocol !== 'http:' && abs.protocol !== 'https:') return;
    abs.hash = '';
    const href = abs.href;
    if (seen.has(href)) return;
    if (!new RegExp('\\.(' + EXT_RE + ')(\\?|$)', 'i').test(abs.pathname + abs.search)) return;
    seen.add(href);
    out.push(href);
  }

  const absRe = new RegExp('https?://[^\\s"\'<>()\\\\]+\\.(?:' + EXT_RE + ')(?:\\?[^\\s"\'<>()\\\\]*)?', 'gi');
  let m;
  while ((m = absRe.exec(norm)) !== null) push(m[0]);

  const relRe = new RegExp('["\'(]([^"\'()\\s<>]+\\.(?:' + EXT_RE + ')(?:\\?[^"\'()\\s<>]*)?)["\')]', 'gi');
  while ((m = relRe.exec(norm)) !== null) push(m[1]);

  return out.slice(0, MAX_LINKS);
}

function kindOf(url) {
  if (/\.(m3u8|mpd)(\?|$)/i.test(url)) return 'hls';
  return 'file';
}

async function headSize(url) {
  let u;
  try { u = new URL(url); } catch (e) { return null; }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
  if (blockedHostLiteral(u.hostname)) return null;

  try {
    const r = await safeRequest(u, { method: 'HEAD', timeout: HEAD_TIMEOUT, headers: { 'user-agent': UA } });
    r.res.resume();
    const len = parseInt(r.res.headers['content-length'] || '0', 10);
    if (len > 0 && r.res.statusCode < 400) return len;
  } catch (e) { /* بنكمل بـRange */ }

  try {
    const r = await safeRequest(u, {
      method: 'GET',
      timeout: HEAD_TIMEOUT,
      headers: { 'user-agent': UA, 'range': 'bytes=0-0' }
    });
    const cr = r.res.headers['content-range'];
    const mm = cr ? /\/(\d+)$/.exec(cr) : null;
    r.res.destroy();
    return mm ? parseInt(mm[1], 10) : null;
  } catch (e) {
    return null;
  }
}

/* ---------- حدود الاستخدام ---------- */
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter(function (t) { return now - t < RATE_WINDOW; });
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 4000) {
    for (const entry of hits) {
      if (!entry[1].some(function (t) { return now - t < RATE_WINDOW; })) hits.delete(entry[0]);
    }
  }
  return arr.length > RATE_MAX;
}

function clientIp(req) {
  const xf = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return xf || (req.socket && req.socket.remoteAddress) || 'unknown';
}

/* الطلب لازم ييجي من صفحة الموقع نفسه — ده اللي بيمنع حد يستخدم
   الـendpoint كـproxy عام من بره. */
function sameSite(req) {
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').toLowerCase();
  const src = String(req.headers.origin || req.headers.referer || '');
  if (!host || !src) return false;
  try {
    const o = new URL(src);
    return o.host.toLowerCase() === host;
  } catch (e) {
    return false;
  }
}

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('allow', 'GET,POST,OPTIONS');
    return res.end();
  }
  if (req.method !== 'GET' && req.method !== 'POST') return fail(res, 405, 'method', 'الطريقة دي مش مدعومة.');

  if (!sameSite(req)) {
    return fail(res, 403, 'forbidden', 'اللاقط بيشتغل من صفحات الموقع بس.');
  }
  if (rateLimited(clientIp(req))) {
    return fail(res, 429, 'rate_limited', 'طلبات كتير في وقت قصير — استنى شوية وجرّب تاني.');
  }

  let raw = '';
  if (req.method === 'GET') {
    let u;
    try { u = new URL(req.url, 'http://x.local'); } catch (e) { return fail(res, 400, 'bad_url', 'اللينك مش مفهوم.'); }
    raw = u.searchParams.get('url') || '';
  } else {
    let body = '';
    try {
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 4000) break;
      }
    } catch (e) {}
    try { raw = (JSON.parse(body || '{}') || {}).url || ''; } catch (e) { raw = ''; }
  }

  const chk = checkUrl(raw);
  if (chk.err === 'bad_url' || !raw) return fail(res, 400, 'bad_url', 'اكتب لينك صفحة كامل يبدأ بـ http أو https.');
  if (chk.err === 'bad_scheme') return fail(res, 400, 'bad_scheme', 'اللينك لازم يكون http أو https.');
  if (chk.err === 'blocked_host') return fail(res, 400, 'blocked_host', 'العنوان ده داخلي ومش مسموح.');

  let page;
  try {
    page = await fetchPage(chk.url);
  } catch (e) {
    const msg = String(e && (e.code === 'EBLOCKEDHOST' ? 'blocked_host' : e.message) || e);
    if (msg === 'blocked_host') return fail(res, 400, 'blocked_host', 'العنوان ده داخلي ومش مسموح.');
    if (msg === 'too_big') return fail(res, 413, 'too_big', 'الصفحة أكبر من 3 ميجا — جرّب لينك صفحة تانية.');
    if (msg === 'too_many_redirects') return fail(res, 502, 'redirects', 'الصفحة بتحوّل لمكان تاني كتير.');
    if (msg === 'not_html') return fail(res, 415, 'not_html', 'اللينك ده ملف مش صفحة. حمّله من تاب التنزيلات مباشرة.');
    if (msg === 'timeout') return fail(res, 504, 'timeout', 'الصفحة اتأخرت أكتر من 8 ثواني.');
    if (/^http_/.test(msg)) return fail(res, 502, 'http', 'الصفحة رجّعت ' + msg.replace('http_', '') + ' — ممكن تكون محتاجة تسجيل دخول أو مش موجودة.');
    return fail(res, 502, 'fetch_failed', 'مش عارف أفتح الصفحة دي من السيرفر.');
  }

  const links = collect(page.html, page.finalUrl).map(function (u) {
    let name = u;
    try { name = decodeURIComponent((u.split('/').pop() || '').split('?')[0]) || u; } catch (e) {}
    return { url: u, name: name, kind: kindOf(u), size: null };
  });

  await Promise.all(links.slice(0, HEAD_LIMIT).map(async function (l) {
    l.size = await headSize(l.url);
  }));

  return send(res, 200, {
    ok: true,
    page: { url: page.finalUrl, title: pageTitle(page.html), bytes: page.html.length },
    count: links.length,
    links: links
  });
};
