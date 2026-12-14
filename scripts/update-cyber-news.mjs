#!/usr/bin/env node
/**
 * VoltHub — تحديث تلقائي لملف «آخر الثغرات والأخبار».
 *
 * بيقرا assets/cyber-news.json، بيجيب الجديد من CISA KEV + NVD API 2.0،
 * بيدمج الجديد بس (من غير مسح ولا تكرار)، وبيكتب الملف تاني بنفس الـschema.
 *
 * من غير أي dependency خارجية ومن غير أي مفتاح AI.
 * الملف الوحيد اللي بيتكتب: assets/cyber-news.json
 *
 * الاستخدام:  node scripts/update-cyber-news.mjs
 *
 * متغيرات اختيارية (كلها ليها قيمة افتراضية):
 *   CYBER_NEWS_FILE   مسار الملف (افتراضي: assets/cyber-news.json)
 *   NVD_API_KEY       مفتاح NVD (بيخلّي الطلبات أسرع؛ لو مش موجود السكربت بيمشي بالrate limit العادي)
 *   NVD_WINDOW_HOURS  قد إيه لفوق نبص في NVD بالساعات (افتراضي 48)
 *   MIN_SCORE         أقل درجة CVSS نقبلها من NVD (افتراضي 7)
 *   MAX_ITEMS         أقصى عدد عناصر في الملف (افتراضي 40)
 *   MAX_NEW_KEV       أقصى عناصر جديدة من KEV في التشغيلة الواحدة (افتراضي 6)
 *   MAX_NEW_NVD       أقصى عناصر جديدة من NVD في التشغيلة الواحدة (افتراضي 8)
 *   SORT_ORDER        importance (افتراضي) | date | keep
 *   DRY_RUN=1         يطبع النتيجة من غير ما يكتب الملف
 */

import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

/* ------------------------------- الإعدادات ------------------------------- */

const KEV_URL =
  'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json';
const NVD_API = 'https://services.nvd.nist.gov/rest/json/cves/2.0';

const FILE = path.resolve(process.env.CYBER_NEWS_FILE || 'assets/cyber-news.json');
const NVD_API_KEY = (process.env.NVD_API_KEY || '').trim();
const NVD_WINDOW_HOURS = intEnv('NVD_WINDOW_HOURS', 48);
const MIN_SCORE = numEnv('MIN_SCORE', 7);
const MAX_ITEMS = intEnv('MAX_ITEMS', 40);
const MAX_NEW_KEV = intEnv('MAX_NEW_KEV', 6);
const MAX_NEW_NVD = intEnv('MAX_NEW_NVD', 8);
const SORT_ORDER = (process.env.SORT_ORDER || 'importance').trim();
const DRY_RUN = process.env.DRY_RUN === '1';
const EN_MAX = 520; // أقصى طول للوصف الإنجليزي المقتبس

function intEnv(name, fallback) {
  const v = parseInt(process.env[name] || '', 10);
  return Number.isFinite(v) && v > 0 ? v : fallback;
}
function numEnv(name, fallback) {
  const v = parseFloat(process.env[name] || '');
  return Number.isFinite(v) ? v : fallback;
}

/* -------------------------------- أدوات -------------------------------- */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log('[cyber-news]', ...a);

function clip(text, max) {
  const s = String(text == null ? '' : text)
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/`/g, "'"); // الباك تيك هي علامة العرض LTR في الموقع، فبنشيلها من النص الإنجليزي
  return s.length > max ? s.slice(0, max - 1).trimEnd() + '…' : s;
}

const sevOf = (score) =>
  typeof score === 'number' ? (score >= 7 ? 'عالي' : score >= 4 ? 'متوسط' : 'منخفض') : null;

const todayUTC = () => new Date().toISOString().slice(0, 10);
const dayOf = (iso) => {
  const m = /^(\d{4}-\d{2}-\d{2})/.exec(String(iso || ''));
  return m ? m[1] : '';
};

async function fetchJson(url, { tries = 4, backoff = 8000, label = url } = {}) {
  let lastErr;
  for (let i = 1; i <= tries; i++) {
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'VoltHub-cyber-news/1.0 (+https://volt-hub-tau.vercel.app)',
          Accept: 'application/json',
          ...(NVD_API_KEY && url.startsWith(NVD_API) ? { apiKey: NVD_API_KEY } : {}),
        },
        signal: AbortSignal.timeout(120000),
      });
      if (res.status === 403 || res.status === 429 || res.status >= 500) {
        throw new Error(`HTTP ${res.status}`);
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      lastErr = err;
      log(`محاولة ${i}/${tries} فشلت على ${label}: ${err.message}`);
      if (i < tries) await sleep(backoff * i);
    }
  }
  throw lastErr;
}

/* ------------------------------ قراءة الملف ------------------------------ */

function readExisting(raw) {
  const data = JSON.parse(raw);
  if (!data || !Array.isArray(data.items)) throw new Error('الملف مش فيه items[]');
  return data;
}

/** كل أرقام الـCVE الموجودة في الملف (بما فيها العناصر اللي فيها أكتر من CVE) */
function knownCves(data) {
  const set = new Set();
  for (const it of data.items) {
    const found = String(it.cve || '').toUpperCase().match(/CVE-\d{4}-\d{4,}/g) || [];
    for (const c of found) set.add(c);
  }
  return set;
}

/* -------------------------------- NVD -------------------------------- */

const CVSS_KEYS = ['cvssMetricV31', 'cvssMetricV40', 'cvssMetricV30', 'cvssMetricV2'];

/** درجة CVSS الرسمية: بنفضّل الـPrimary، وبعده v3.1 ثم v4.0 ثم v3.0 ثم v2 */
function cvssOf(cve) {
  const metrics = cve.metrics || {};
  const all = [];
  for (const key of CVSS_KEYS) {
    const arr = metrics[key];
    if (!Array.isArray(arr)) continue;
    for (const m of arr) {
      const d = m.cvssData || {};
      const score = Number(d.baseScore);
      if (!Number.isFinite(score)) continue;
      all.push({ key, type: m.type, score, severity: d.baseSeverity || '' });
    }
  }
  if (!all.length) return null;
  const primary = all.filter((x) => x.type === 'Primary');
  const pool = primary.length ? primary : all;
  pool.sort((a, b) => CVSS_KEYS.indexOf(a.key) - CVSS_KEYS.indexOf(b.key));
  return { score: pool[0].score, severity: pool[0].severity };
}

const BRANDS = {
  microsoft: 'Microsoft', apache: 'Apache', google: 'Google', cisco: 'Cisco',
  fortinet: 'Fortinet', linux: 'Linux', apple: 'Apple', adobe: 'Adobe',
  oracle: 'Oracle', ibm: 'IBM', vmware: 'VMware', atlassian: 'Atlassian',
  jetbrains: 'JetBrains', zoom: 'Zoom', wordpress: 'WordPress', drupal: 'Drupal',
  sap: 'SAP', samsung: 'Samsung', huawei: 'Huawei', sonicwall: 'SonicWall',
  ivanti: 'Ivanti', citrix: 'Citrix', progress: 'Progress', f5: 'F5',
  paloaltonetworks: 'Palo Alto Networks', palo_alto_networks: 'Palo Alto Networks',
  meta: 'Meta', facebook: 'Facebook', whatsapp: 'WhatsApp', netgear: 'NETGEAR',
  dlink: 'D-Link', d_link: 'D-Link', zyxel: 'Zyxel', trendmicro: 'Trend Micro',
  trend_micro: 'Trend Micro', kaseya: 'Kaseya', connectwise: 'ConnectWise',
  solarwinds: 'SolarWinds', nvidia: 'NVIDIA', intel: 'Intel', amd: 'AMD',
  redhat: 'Red Hat', red_hat: 'Red Hat', canonical: 'Canonical', debian: 'Debian',
  github: 'GitHub', gitlab: 'GitLab', docker: 'Docker', kubernetes: 'Kubernetes',
  python: 'Python', nodejs: 'Node.js', nginx: 'NGINX', openssl: 'OpenSSL',
  jquery: 'jQuery', chrome: 'Chrome', android: 'Android', windows: 'Windows',
  exchange: 'Exchange', sharepoint: 'SharePoint', mozilla: 'Mozilla',
  qnap: 'QNAP', synology: 'Synology', totolink: 'TOTOLINK', tp_link: 'TP-Link',
  tplink: 'TP-Link', linksys: 'Linksys', asus: 'ASUS', draytek: 'DrayTek',
  lxc: 'LXC', incus: 'Incus', nasa: 'NASA', blackvue: 'BlackVue', wavlink: 'WAVLINK',
  tenda: 'Tenda', acronis: 'Acronis', pingidentity: 'Ping Identity',
  pingidentitycorporation: 'Ping Identity', netapp: 'NetApp', dell: 'Dell',
  hp: 'HP', hpe: 'HPE', lenovo: 'Lenovo', siemens: 'Siemens', schneider: 'Schneider',
  rockwellautomation: 'Rockwell Automation', moxa: 'Moxa', honeywell: 'Honeywell',
  gitlab: 'GitLab', atlassian: 'Atlassian', servicenow: 'ServiceNow',
  salesforce: 'Salesforce', zimbra: 'Zimbra', roundcube: 'Roundcube',
  glpi: 'GLPI', owncloud: 'ownCloud', nextcloud: 'Nextcloud', joomla: 'Joomla',
  magento: 'Magento', shopware: 'Shopware', prestashop: 'PrestaShop',
  wpex: 'WPEX', elementor: 'Elementor', woocommerce: 'WooCommerce',
};

function pretty(slug) {
  const key = String(slug || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  if (BRANDS[key]) return BRANDS[key];
  return String(slug || '')
    .replace(/[_-]+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((w) => (w.length <= 2 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)))
    .join(' ');
}

/** اسم المنتج من بيانات الـCVE: بنفضّل affected[] (أنضف)، وبعدها الـCPE */
function productsOf(cve) {
  const cands = [];
  for (const a of cve.affected || []) {
    for (const d of a.affectedData || []) {
      const v = String(d.vendor || '').trim();
      const p = String(d.product || '').trim();
      if (!p || p === '*' || p === '-') continue;
      cands.push({ vendor: v, product: p });
    }
  }
  if (!cands.length) {
    for (const cfg of cve.configurations || []) {
      for (const node of cfg.nodes || []) {
        for (const m of node.cpeMatch || []) {
          if (m.vulnerable === false) continue;
          const parts = String(m.criteria || '').split(':');
          if (parts.length < 5) continue;
          const v = parts[3], p = parts[4];
          if (!p || p === '*' || p === '-') continue;
          cands.push({ vendor: v, product: p });
        }
      }
    }
  }
  const uniq = [];
  const seen = new Set();
  for (const c of cands) {
    const vendor = pretty(c.vendor);
    const prod = pretty(c.product);
    if (!prod) continue;
    // «Acronis Acronis Backup» → «Acronis Backup»
    const label = prod.toLowerCase().startsWith(vendor.toLowerCase() + ' ')
      ? prod
      : [vendor, prod].filter(Boolean).join(' ');
    const k = label.toLowerCase();
    if (!label || seen.has(k)) continue;
    seen.add(k);
    uniq.push({ label, vendor });
  }
  return uniq;
}

/** نطاقات النسخ المتأثرة لو موجودة (زي: 1.8.0 before 1.13.0) */
function versionsOf(cve) {
  const out = [];
  for (const a of cve.affected || []) {
    for (const d of a.affectedData || []) {
      for (const v of d.versions || []) {
        if (v.status && v.status !== 'affected') continue;
        const from = String(v.version || '');
        const openStart = !from || from === '0' || from === '*';
        if (v.lessThan) out.push(openStart ? `قبل ${v.lessThan}` : `${from} قبل ${v.lessThan}`);
        else if (v.lessThanOrEqual)
          out.push(openStart ? `لحد ${v.lessThanOrEqual}` : `${from} لحد ${v.lessThanOrEqual}`);
        else if (from && !openStart) out.push(from);
      }
    }
  }
  return [...new Set(out)].slice(0, 3);
}

function cweOf(cve) {
  const list = [];
  for (const w of cve.weaknesses || []) {
    for (const d of w.description || []) {
      const v = String(d.value || '');
      if (/^CWE-\d+$/.test(v)) list.push(v);
    }
  }
  return [...new Set(list)].slice(0, 2);
}

function englishDesc(cve) {
  const d = (cve.descriptions || []).find((x) => x.lang === 'en');
  return clip(d ? d.value : '', EN_MAX);
}

function nvdItem(cve, knownExploited) {
  const id = cve.id;
  const cvss = cvssOf(cve);
  const score = cvss ? cvss.score : null;
  if (typeof score === 'number' && score < MIN_SCORE) return null;

  const products = productsOf(cve);
  const versions = versionsOf(cve);
  const product = products[0]?.label || 'منتج مش محدد';
  const sev = sevOf(score);
  const sevWord = sev === 'عالي' ? 'حرجة' : sev === 'متوسط' ? 'متوسطة' : 'خطيرة';
  const cwes = cweOf(cve);
  const desc = englishDesc(cve);
  const vendors = [...new Set(products.map((p) => p.vendor).filter(Boolean))].slice(0, 2);

  const labels = products.map((p) => p.label);
  const affectedParts = [];
  if (labels.length) {
    const shown = labels.slice(0, 3).map((l) => '`' + l + '`').join(' و');
    affectedParts.push(
      `المنتجات اللي في بيانات الثغرة: ${shown}` + (labels.length > 3 ? ' وغيرها.' : '.')
    );
  }
  if (versions.length) affectedParts.push(`النسخ المتأثرة: ${versions.map((v) => '`' + v + '`').join(' و')}.`);
  affectedParts.push('راجع صفحة الثغرة عشان تشوف التفاصيل الكاملة.');

  return {
    date: dayOf(cve.published),
    severity: sev || 'عالي',
    score: typeof score === 'number' ? score : null,
    cve: id,
    product,
    title:
      (knownExploited ? 'ثغرة مستغلة فعليًا في ' : `ثغرة ${sevWord} في `) + product,
    problem:
      `NVD سجلتها بدرجة ${score == null ? 'من غير درجة' : score + ' من 10'}` +
      (cvss && cvss.severity ? ` (${cvss.severity})` : '') +
      (cwes.length ? `، نوع المشكلة: ${cwes.map((c) => '`' + c + '`').join(' و')}` : '') +
      `. الوصف الرسمي: \`${desc}\``,
    affected: affectedParts.join(' '),
    action:
      `دوّر على تحديث ${vendors.join(' / ') || 'المورّد'} الرسمي ونزّله أول ما ينزل. ` +
      'لحد ساعتها قلّل تعرّض الخدمة للإنترنت، وقفل المسارات اللي مش محتاجها، وراقب السجلات.',
    source_name: `NVD — ${id}`,
    source_url: `https://nvd.nist.gov/vuln/detail/${id}`,
  };
}

/* -------------------------------- KEV -------------------------------- */

/* CISA بتكرر نفس الجملة العامة في أغلب العناصر — مش محتاجة تتحط إنجليزي كل مرة */
const BOILERPLATE_ACTION = /^apply (mitigations|updates) (in accordance with vendor instructions|per vendor instructions)/i;

function actionLine(required) {
  const text = String(required || '').trim();
  if (!text) return 'ولو مفيش تحديث لسه، اعتمد على الحل المؤقت اللي بيحدده المورّد.';
  if (BOILERPLATE_ACTION.test(text) || text.length > 260) {
    return 'لو مفيش تحديث لسه، اعتمد على الحل المؤقت اللي بيحدده المورّد، وراجع التحذير الرسمي قبل ما تعتمد عليه.';
  }
  return `المطلوب رسميًا من CISA: \`${clip(text, 200)}\`.`;
}

function kevItem(v, score) {
  const vendor = String(v.vendorProject || '').trim();
  const product = String(v.product || '').trim();
  const full = product && product !== 'Multiple Products' ? `${vendor} ${product}` : vendor;
  const ransom = String(v.knownRansomwareCampaignUse || '').toLowerCase() === 'known';
  const due = v.dueDate ? ` (CISA حددت آخر ميعاد للجهات الفيدرالية: ${v.dueDate})` : '';
  const sev = sevOf(score) || 'عالي';

  return {
    date: dayOf(v.dateAdded),
    severity: sev,
    score: typeof score === 'number' ? score : null,
    cve: v.cveID,
    product: full,
    title: `${full}: ثغرة بتتستغل فعلًا في الهجوم`,
    problem:
      `CISA ضافت \`${v.cveID}\` لكتالوج الثغرات المستغلة فعلًا (KEV)` +
      (ransom ? '، والثغرة مستخدمة في حملات فدية معروفة' : '') +
      `. الوصف الرسمي: \`${clip(v.shortDescription, EN_MAX)}\``,
    affected:
      `أي جهاز أو خدمة شغّالة بـ${full}` +
      (v.cwes && v.cwes.length ? ` (المشكلة من نوع ${v.cwes.map((c) => '`' + c + '`').join(' و')})` : '') +
      '. النسخ المتأثرة بالتحديد موجودة في تحذير المورّد الرسمي.',
    action:
      `نزّل تحديث ${vendor || 'المورّد'} الرسمي${due}. ${actionLine(v.requiredAction)}` +
      (ransom
        ? ' وافترض إن الجهاز ممكن يكون متاخد بالفعل: دوّر على آثار دخول، مش بس نزّل الباتش.'
        : ''),
    source_name: `CISA KEV — ${v.cveID}`,
    source_url: `https://nvd.nist.gov/vuln/detail/${v.cveID}`,
  };
}

/* ------------------------------- الترتيب ------------------------------- */

function sortItems(items, kevSet) {
  if (SORT_ORDER === 'keep') return items;
  const copy = items.slice();
  const scoreOf = (it) => (typeof it.score === 'number' ? it.score : -1);
  if (SORT_ORDER === 'date') {
    copy.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    return copy;
  }
  // importance: المستغل فعلًا فوق، وبعده الأعلى درجة، وبعده الأحدث
  copy.sort((a, b) => {
    const ka = kevSet.has(String(a.cve || '').toUpperCase().match(/CVE-\d{4}-\d{4,}/)?.[0] || '') ? 1 : 0;
    const kb = kevSet.has(String(b.cve || '').toUpperCase().match(/CVE-\d{4}-\d{4,}/)?.[0] || '') ? 1 : 0;
    if (ka !== kb) return kb - ka;
    const d = scoreOf(b) - scoreOf(a);
    if (d !== 0) return d;
    return String(b.date || '').localeCompare(String(a.date || ''));
  });
  return copy;
}

/* --------------------------------- main --------------------------------- */

async function main() {
  log(`الملف: ${FILE}`);
  const raw = await readFile(FILE, 'utf8');
  const data = readExisting(raw);
  const known = knownCves(data);
  log(`عناصر موجودة: ${data.items.length} · CVE معروفة: ${known.size}`);

  /* 1) CISA KEV */
  let kevList = [];
  try {
    const kev = await fetchJson(KEV_URL, { label: 'CISA KEV' });
    kevList = Array.isArray(kev.vulnerabilities) ? kev.vulnerabilities : [];
    log(`KEV: ${kevList.length} ثغرة في الكتالوج (آخر تحديث ${kev.dateReleased || '؟'})`);
  } catch (err) {
    log(`تحذير: KEV مش راضي يرد (${err.message}) — هنكمل بـNVD بس`);
  }

  const kevSet = new Set(kevList.map((v) => String(v.cveID || '').toUpperCase()));
  const newKev = kevList
    .filter((v) => v.cveID && !known.has(String(v.cveID).toUpperCase()))
    .sort((a, b) => String(b.dateAdded || '').localeCompare(String(a.dateAdded || '')))
    .slice(0, MAX_NEW_KEV);
  log(`KEV جديد: ${newKev.length}${newKev.length ? ' — ' + newKev.map((v) => v.cveID).join(', ') : ''}`);

  /* 2) NVD: آخر 24-48 ساعة، CVSS >= MIN_SCORE */
  const now = new Date();
  const from = new Date(now.getTime() - NVD_WINDOW_HOURS * 3600 * 1000);
  const stamp = (d) => d.toISOString().replace(/\.\d{3}Z$/, '.000');
  const range = `pubStartDate=${stamp(from)}&pubEndDate=${stamp(now)}`;
  const nvdPause = NVD_API_KEY ? 900 : 6500;

  const nvdById = new Map();
  let nvdOk = 0;
  for (const sev of ['CRITICAL', 'HIGH']) {
    try {
      const url = `${NVD_API}?${range}&cvssV3Severity=${sev}&noRejected&resultsPerPage=2000`;
      const res = await fetchJson(url, { label: `NVD ${sev}`, tries: 3, backoff: 5000 });
      const vulns = res.vulnerabilities || [];
      nvdOk++;
      log(`NVD ${sev}: ${vulns.length} ثغرة في آخر ${NVD_WINDOW_HOURS} ساعة`);
      for (const v of vulns) {
        const cve = v.cve || {};
        if (!cve.id || cve.vulnStatus === 'Rejected') continue;
        if (!nvdById.has(cve.id)) nvdById.set(cve.id, cve);
      }
    } catch (err) {
      log(`تحذير: NVD ${sev} مش راضي يرد (${err.message})`);
    }
    if (sev === 'CRITICAL') await sleep(nvdPause);
  }
  if (!nvdOk) log('تحذير: NVD مش متاح خالص في التشغيلة دي — هنكمل باللي إيدينا');

  const candidates = [...nvdById.values()]
    .filter((cve) => {
      if (known.has(String(cve.id).toUpperCase())) return false;
      const cv = cvssOf(cve);
      return cv && cv.score >= MIN_SCORE;
    })
    .sort((a, b) => {
      const sa = cvssOf(a)?.score ?? 0;
      const sb = cvssOf(b)?.score ?? 0;
      if (sb !== sa) return sb - sa;
      return String(b.published || '').localeCompare(String(a.published || ''));
    })
    .slice(0, MAX_NEW_NVD);
  log(`NVD جديد (CVSS >= ${MIN_SCORE}): ${candidates.length}`);

  /* 3) درجات CVSS للـKEV الجديد اللي مش جوه نتايج NVD */
  const scoreCache = new Map();
  for (const cve of nvdById.values()) {
    const cv = cvssOf(cve);
    if (cv) scoreCache.set(cve.id.toUpperCase(), cv.score);
  }
  let lookups = 0;
  for (const v of newKev) {
    const id = String(v.cveID).toUpperCase();
    if (scoreCache.has(id)) continue;
    if (lookups >= 5) break;
    try {
      const res = await fetchJson(`${NVD_API}?cveId=${id}`, { label: `NVD ${id}`, tries: 2, backoff: 3000 });
      const cve = (res.vulnerabilities || [])[0]?.cve;
      const cv = cve ? cvssOf(cve) : null;
      if (cv) scoreCache.set(id, cv.score);
      lookups++;
      await sleep(nvdPause);
    } catch (err) {
      log(`تحذير: مفيش درجة لـ${id} (${err.message}) — هيتسجل من غير score`);
      lookups++;
    }
  }

  /* 4) بناء العناصر الجديدة */
  const added = [];
  for (const v of newKev) {
    added.push(kevItem(v, scoreCache.get(String(v.cveID).toUpperCase())));
  }
  for (const cve of candidates) {
    const it = nvdItem(cve, kevSet.has(String(cve.id).toUpperCase()));
    if (it) added.push(it);
  }

  if (!added.length) {
    log('مفيش جديد — الملف زي ما هو');
    console.log('NEW_KEV=0 NEW_NVD=0 TOTAL=' + data.items.length + ' CHANGED=no');
    return;
  }

  /* 5) الدمج: القديم زي ما هو + الجديد، من غير تكرار */
  const seen = new Set(known);
  const fresh = [];
  for (const it of added) {
    const key = String(it.cve).toUpperCase();
    if (seen.has(key)) continue;
    seen.add(key);
    fresh.push(it);
  }

  let items = data.items.concat(fresh);
  items = sortItems(items, kevSet);
  if (items.length > MAX_ITEMS) {
    const dropped = items.length - MAX_ITEMS;
    items = items.slice(0, MAX_ITEMS);
    log(`قصّينا ${dropped} عنصر قديم عشان السقف ${MAX_ITEMS}`);
  }

  const next = {
    ...data,
    updated: todayUTC(),
    source: ensureSources(data.source),
    items,
  };
  // نخلي سطر الشرح في _schema متوافق مع السقف الفعلي
  if (next._schema && typeof next._schema.items === 'string') {
    next._schema = {
      ...next._schema,
      items: next._schema.items.replace(/(من\s*\d+\s*لـ\s*)\d+/, `$1${MAX_ITEMS}`),
    };
  }
  const out = JSON.stringify(next, null, 2) + '\n';

  if (out === raw) {
    log('الناتج مطابق للملف — مفيش تغيير');
    console.log('NEW_KEV=0 NEW_NVD=0 TOTAL=' + items.length + ' CHANGED=no');
    return;
  }

  if (DRY_RUN) {
    log('DRY_RUN: الملف مش هيتكتب');
  } else {
    await writeFile(FILE, out, 'utf8');
    log(`اتكتب: ${items.length} عنصر · +${fresh.length} جديد`);
  }
  console.log(
    `NEW_KEV=${newKev.length} NEW_NVD=${candidates.length} TOTAL=${items.length} CHANGED=yes`
  );
}

function ensureSources(source) {
  const parts = String(source || '')
    .split('+')
    .map((s) => s.trim())
    .filter(Boolean);
  for (const need of ['CISA KEV', 'NVD']) {
    if (!parts.some((p) => p.toLowerCase() === need.toLowerCase())) parts.push(need);
  }
  return parts.join(' + ');
}

main().catch((err) => {
  console.error('[cyber-news] فشل:', err);
  process.exit(1);
});
