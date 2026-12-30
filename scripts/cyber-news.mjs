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
 *   MAX_ITEMS         سقف اختياري لعدد العناصر (افتراضي 0 = مفيش سقف ومفيش حذف خالص)
 *   MAX_NEW_KEV       أقصى عناصر جديدة من KEV في التشغيلة الواحدة (افتراضي 6)
 *   MAX_NEW_NVD       أقصى عناصر جديدة من NVD في التشغيلة الواحدة (افتراضي 8)
 *   SORT_ORDER        importance (افتراضي: درجة CVSS تنازلي ← KEV ← الأحدث)
 *                     | kev (المستغل فعلًا فوق الأول) | date | keep
 *   CYBER_NEWS_PINNED أكواد CVE تتحط فوق القايمة بالترتيب (مفصولة بفاصلة)
 *   RESCORE=1         يراجع درجة CVSS لكل عنصر موجود من NVD ويصححها
 *   MAX_SCORE_LOOKUPS أقصى استعلامات درجات في التشغيلة (افتراضي 10)
 *   DRY_RUN=1         يطبع النتيجة من غير ما يكتب الملف
 *   BACKFILL=1        وضع الملء التاريخي: بيضيف كتالوج KEV كله وبيكمّل السنين الناقصة من NVD
 *   BACKFILL_YEARS    السنين اللي يتعمل لها ملء من NVD (افتراضي 2020 لحد السنة الحالية)
 *   MIN_PER_YEAR      أقل عدد عناصر مقبول في السنة قبل ما نلجأ لـNVD (افتراضي 25)
 *   NVD_PER_YEAR      أقصى عدد ثغرات تتضاف لكل سنة في الملء (افتراضي 60)
 */

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

/* ------------------------------- الإعدادات ------------------------------- */

const KEV_URL =
  'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json';
const NVD_API = 'https://services.nvd.nist.gov/rest/json/cves/2.0';

const FILE = path.resolve(process.env.CYBER_NEWS_FILE || 'assets/cyber-news.json');
const NVD_API_KEY = (process.env.NVD_API_KEY || '').trim();
const NVD_WINDOW_HOURS = intEnv('NVD_WINDOW_HOURS', 48);
const MIN_SCORE = numEnv('MIN_SCORE', 7);
const MAX_ITEMS = intEnv('MAX_ITEMS', 0); // 0 = مفيش سقف: مفيش عنصر بيتمسح
const MAX_NEW_KEV = intEnv('MAX_NEW_KEV', 6);
const MAX_NEW_NVD = intEnv('MAX_NEW_NVD', 8);
const SORT_ORDER = (process.env.SORT_ORDER || 'importance').trim();
/* KEV أحدث من كده بيعتبر «حديث» ويقعد فوق الأرشيف */
const RECENT_KEV_DAYS = intEnv('RECENT_KEV_DAYS', 30);
/* الأخبار اليدوية أحدث من كده بتقعد فوق الثغرات */
const EDITORIAL_DAYS = intEnv('EDITORIAL_DAYS', 14);
const PINNED = (process.env.CYBER_NEWS_PINNED || '')
  .split(',')
  .map((x) => x.trim().toUpperCase())
  .filter(Boolean);
const RESCORE = process.env.RESCORE === '1';
const DRY_RUN = process.env.DRY_RUN === '1';
const BACKFILL = process.env.BACKFILL === '1';
const BACKFILL_YEARS = (process.env.BACKFILL_YEARS || '')
  .split(',')
  .map((x) => parseInt(x.trim(), 10))
  .filter((y) => Number.isFinite(y) && y >= 1999);
const MIN_PER_YEAR = intEnv('MIN_PER_YEAR', 25);
const NVD_PER_YEAR = intEnv('NVD_PER_YEAR', 60);
const EN_MAX = 520; // أقصى طول للوصف الإنجليزي المقتبس

function intEnv(name, fallback) {
  const v = parseInt(process.env[name] || '', 10);
  return Number.isFinite(v) && v >= 0 ? v : fallback; // 0 مسموح (يعني اقفل الإضافة)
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

/* كاش لردود NVD: الطلب الواحد بياخد وقت، والملء التاريخي بيكمّل من حيث وقف
   لو التشغيلة اتقطعت. الكاش محلي بس (مش بيتكتب في الريبو). */
const NVD_CACHE_DIR = path.resolve(process.env.NVD_CACHE_DIR || '.cache/nvd');

async function fetchNvdCached(url, opts) {
  const file = path.join(NVD_CACHE_DIR, createHash('sha1').update(url).digest('hex') + '.json');
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch {}
  const data = await fetchJson(url, opts);
  try {
    await mkdir(NVD_CACHE_DIR, { recursive: true });
    await writeFile(file, JSON.stringify(data), 'utf8');
  } catch {}
  return data;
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

/** درجة CVSS الرسمية.
 *  القاعدة: CVSS 3.1 الأول (Primary قبل Secondary)، وبعده 4.0، وبعده 3.0، وبعده 2.0.
 *  السبب: بعض السجلات بتحط 4.0 كـPrimary بدرجة أقل من 3.1، وده بيطلّع ثغرة
 *  متستغلة بدرجة «متوسط» وهي في الحقيقة CRITICAL. */
const CVSS_ORDER = ['cvssMetricV31', 'cvssMetricV40', 'cvssMetricV30', 'cvssMetricV2'];

function cvssOf(cve) {
  const metrics = cve.metrics || {};
  for (const key of CVSS_ORDER) {
    const arr = metrics[key];
    if (!Array.isArray(arr) || !arr.length) continue;
    const primary = arr.filter((m) => m.type === 'Primary');
    const pool = primary.length ? primary : arr;
    for (const m of pool) {
      const d = m.cvssData || {};
      const score = Number(d.baseScore);
      if (Number.isFinite(score)) {
        return { score, severity: d.baseSeverity || '', version: key.replace('cvssMetric', '') };
      }
    }
  }
  return null;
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
    // قيم NVD الفاضية (n/a و unknown) مش أسماء منتجات
    if (/^(n\/?a|na|none|unknown|null|-|\?)$/i.test(prod)) continue;
    if (/^(n\/?a|na|none|unknown|null|-|\?)$/i.test(vendor)) continue;
    // «Acronis Acronis Backup» → «Acronis Backup»
    const pl = prod.toLowerCase();
    const vl = vendor.toLowerCase();
    const label = pl === vl || pl.startsWith(vl + ' ') ? prod : [vendor, prod].filter(Boolean).join(' ');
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

/* قاموس أنواع الثغرات: كود CWE ← سطر عربي قصير. مفيش أي إنجليزي في الكارت. */
const CWE_AR = {
  'CWE-20': 'تحقق إدخال ناقص',
  'CWE-22': 'خروج من المسار (Path Traversal)',
  'CWE-74': 'حقن عام',
  'CWE-77': 'حقن أوامر',
  'CWE-78': 'حقن أوامر نظام',
  'CWE-79': 'حقن سكربت في الصفحة (XSS)',
  'CWE-89': 'حقن SQL',
  'CWE-94': 'تنفيذ كود',
  'CWE-116': 'ترميز مخرجات غلط',
  'CWE-119': 'كتابة خارج حدود المخزن',
  'CWE-121': 'تجاوز مخزن على الـstack',
  'CWE-122': 'تجاوز مخزن على الـheap',
  'CWE-125': 'قراءة خارج حدود المخزن',
  'CWE-190': 'تجاوز عددي',
  'CWE-200': 'كشف بيانات',
  'CWE-269': 'إدارة صلاحيات غلط',
  'CWE-284': 'تحكم وصول غلط',
  'CWE-287': 'ضعف في المصادقة',
  'CWE-295': 'تحقق شهادة غلط',
  'CWE-306': 'غياب المصادقة',
  'CWE-319': 'نقل بيانات بدون تشفير',
  'CWE-327': 'تشفير ضعيف',
  'CWE-330': 'أرقام عشوائية ضعيفة',
  'CWE-352': 'تزوير طلب (CSRF)',
  'CWE-400': 'استهلاك موارد غير محدود',
  'CWE-416': 'استخدام بعد التحرير',
  'CWE-427': 'تحميل كود من مسار غير آمن',
  'CWE-434': 'رفع ملفات خطرة',
  'CWE-444': 'تهريب طلبات HTTP',
  'CWE-476': 'مؤشر فاضي (NULL)',
  'CWE-502': 'فك تسلسل بيانات غير موثوق',
  'CWE-522': 'بيانات دخول محمية بشكل ضعيف',
  'CWE-532': 'بيانات حساسة في اللوجات',
  'CWE-601': 'تحويل مفتوح',
  'CWE-611': 'قراءة ملفات خارجية (XXE)',
  'CWE-640': 'استرجاع كلمة سر غير آمن',
  'CWE-668': 'تعرّض مورد',
  'CWE-732': 'صلاحيات ملفات غلط',
  'CWE-787': 'كتابة خارج الحدود',
  'CWE-798': 'كلمات سر مضمّنة في الكود',
  'CWE-843': 'خلط أنواع (Type Confusion)',
  'CWE-862': 'غياب التحقق من الصلاحية',
  'CWE-863': 'تحقق صلاحية غلط',
  'CWE-908': 'استخدام قيمة غير مهيّأة',
  'CWE-918': 'تزوير طلب من السيرفر (SSRF)',
  'CWE-1321': 'تلويث prototype',
  'CWE-1333': 'تعبير نمطي بطيء (ReDoS)',
  'CWE-NVD-NOINFO': 'نوع المشكلة مش محدد في السجل',
  'CWE-NVD-OTHER': 'نوع المشكلة مش محدد في السجل',
};

const cweArOne = (code) => CWE_AR[String(code || '').trim().toUpperCase()] || 'ثغرة برمجية';

/** سطر عربي قصير لنوع المشكلة من أكواد CWE — من غير أي إنجليزي */
function cweArabic(codes) {
  const list = (Array.isArray(codes) ? codes : [])
  .map((c) => cweArOne(c))
  .filter((v) => v && v !== 'ثغرة برمجية');
  const uniq = [...new Set(list)].slice(0, 2);
  return uniq.length ? uniq.join(' و ') : 'ثغرة برمجية';
}

function nvdItem(cve, knownExploited, compact) {
  const id = cve.id;
  const cvss = cvssOf(cve);
  const score = cvss ? cvss.score : null;
  if (typeof score === 'number' && score < MIN_SCORE) return null;

  const products = productsOf(cve);
  const versions = versionsOf(cve);
  const product = products[0]?.label || '';
  const sev = sevOf(score);
  const sevWord = sev === 'عالي' ? 'حرجة' : sev === 'متوسط' ? 'متوسطة' : 'خطيرة';
  const cwes = cweOf(cve);
  const kindAr = cweArabic(cwes);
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
  kind: 'vuln',
  product,
  title: product
  ? (knownExploited ? 'ثغرة مستغلة فعليًا في ' : `ثغرة ${sevWord} في `) + product
  : `ثغرة ${sevWord} — التفاصيل في صفحة الثغرة`,
  problem:
  `NVD سجلتها بدرجة ${score == null ? 'من غير درجة' : score + ' من 10'}` +
  (cvss && cvss.severity ? ` (${cvss.severity})` : '') +
  `، نوع المشكلة: ${kindAr}.` +
  (product ? ` بتضرب ${product} تحديدًا،` : '') +
  ' والتفاصيل الكاملة على صفحة الثغرة.',
  affected: compact
  ? (labels.length ? `المنتجات المتأثرة: ${labels.slice(0, 2).map((l) => '`' + l + '`').join(' و')}.` : '')
  : affectedParts.join(' '),
  action: compact
  ? `نزّل تحديث ${vendors.join(' / ') || 'المورّد'} الرسمي.`
  : `دوّر على تحديث ${vendors.join(' / ') || 'المورّد'} الرسمي ونزّله أول ما ينزل. ` +
  'لحد ساعتها قلّل تعرّض الخدمة للإنترنت، وقفل المسارات اللي مش محتاجها، وراقب السجلات.',
  source_name: `NVD — ${id}`,
  source_url: `https://nvd.nist.gov/vuln/detail/${id}`,
  };
}

/* -------------------------------- KEV -------------------------------- */

/* CISA بتكرر نفس الجملة العامة في أغلب العناصر — مش محتاجة تتحط إنجليزي كل مرة */
const BOILERPLATE_ACTION = /^apply (mitigations|updates) (in accordance with vendor instructions|per vendor instructions)/i;

function actionLine() {
  return 'اعتمد على تحديث المورّد أو الحل المؤقت اللي بيحدده، وراجع التحذير الرسمي قبل ما تعتمد عليه.';
}

function kevItem(v, score, compact) {
  const vendor = String(v.vendorProject || '').trim();
  const product = String(v.product || '').trim();
  const full = product && product !== 'Multiple Products' ? `${vendor} ${product}` : vendor;
  const ransom = String(v.knownRansomwareCampaignUse || '').toLowerCase() === 'known';
  const due = v.dueDate ? ` (CISA حددت آخر ميعاد للجهات الفيدرالية: ${v.dueDate})` : '';
  const sev = sevOf(score) || 'عالي';
  const kindAr = cweArabic((v.cwes || []).map((c) => String(c)));

  return {
  date: dayOf(v.dateAdded),
  severity: sev,
  score: typeof score === 'number' ? score : null,
  cve: v.cveID,
  kind: 'vuln',
  product: full,
  title: `${full}: ثغرة بتتستغل فعلًا في الهجوم`,
  problem:
  `CISA ضافت \`${v.cveID}\` لكتالوج الثغرات المستغلة فعلًا (KEV)` +
  (ransom ? '، والثغرة مستخدمة في حملات فدية معروفة' : '') +
  `، نوع المشكلة: ${kindAr}.` +
  ' التفاصيل الكاملة في تحذير المورّد وصفحة الثغرة.',
  affected: compact
  ? `أي جهاز أو خدمة شغّالة بـ${full}.`
  : `أي جهاز أو خدمة شغّالة بـ${full}. النسخ المتأثرة بالتحديد موجودة في تحذير المورّد الرسمي.`,
  action: compact
  ? `نزّل تحديث ${vendor || 'المورّد'} الرسمي${due}.`
  : `نزّل تحديث ${vendor || 'المورّد'} الرسمي${due}. ${actionLine()}` +
  (ransom
  ? ' وافترض إن الجهاز ممكن يكون متاخد بالفعل: دوّر على آثار دخول، مش بس نزّل الباتش.'
  : ''),
  source_name: `CISA KEV — ${v.cveID}`,
  source_url: `https://nvd.nist.gov/vuln/detail/${v.cveID}`,
  };
}

/* ------------------------------- الترتيب ------------------------------- */

const cvesOf = (it) => String(it.cve || '').toUpperCase().match(/CVE-\d{4}-\d{4,}/g) || [];
const scoreOf = (it) => (typeof it.score === 'number' ? it.score : -1);

/** 0 = مثبَّت بإيدنا · 1 = KEV (مستغل فعلًا) · 2 = تحريري · 3 = NVD لوحده */
function tierOf(it, kevSet) {
  const cves = cvesOf(it);
  if (cves.some((c) => PINNED.includes(c))) return 0;
  if (cves.some((c) => kevSet.has(c))) return 1;
  if (/^CISA KEV/i.test(String(it.source_name || ''))) return 1;
  if (/^NVD\b/i.test(String(it.source_name || ''))) return 3;
  return 2;
}

/** ترتيب الأهمية: 0 مثبّت · 1 خبر يدوي جديد · 2 KEV حديث · 3 NVD/يدوي قديم · 4 أرشيف KEV */
function rankOf(it, kevSet) {
  const cves = cvesOf(it);
  if (cves.some((c) => PINNED.includes(c))) return 0;
  const src = String(it.source_name || '');
  const isKev = cves.some((c) => kevSet.has(c)) || /^CISA KEV/i.test(src);
  const isNvd = /^NVD\b/i.test(src);
  const t = Date.parse(String(it.date || '') + 'T00:00:00Z');
  const days = Number.isFinite(t) ? Math.floor((Date.parse(todayUTC() + 'T00:00:00Z') - t) / 86400000) : 9999;
  if (it.manual === true || !cves.length) return days <= EDITORIAL_DAYS ? 1 : 3;
  if (isKev) return days <= RECENT_KEV_DAYS ? 2 : 4;
  return isNvd ? 3 : 3;
}

function sortItems(items, kevSet) {
  if (SORT_ORDER === 'keep') return items;
  const copy = items.slice();
  const byDate = (a, b) => String(b.date || '').localeCompare(String(a.date || ''));
  const byScore = (a, b) => scoreOf(b) - scoreOf(a);
  if (SORT_ORDER === 'date') {
  copy.sort((a, b) => byDate(a, b) || byScore(a, b));
  return copy;
  }
  const byTier = (a, b) => tierOf(a, kevSet) - tierOf(b, kevSet);
  if (SORT_ORDER === 'kev') {
  copy.sort((a, b) => byTier(a, b) || byScore(a, b) || byDate(a, b));
  return copy;
  }
  /* importance (افتراضي): مثبّت ← خبر يدوي جديد ← KEV حديث ← NVD/يدوي قديم ← أرشيف KEV */
  copy.sort((a, b) => {
  const ra = rankOf(a, kevSet);
  const rb = rankOf(b, kevSet);
  if (ra !== rb) return ra - rb;
  if (ra === 0) {
  const ia = PINNED.findIndex((p) => cvesOf(a).includes(p));
  const ib = PINNED.findIndex((p) => cvesOf(b).includes(p));
  if (ia !== ib) return ia - ib;
  }
  if (ra === 1 || ra === 2 || ra === 4) return byDate(a, b) || byScore(a, b);
  return byScore(a, b) || byDate(a, b);
  });
  return copy;
}

/** عدد العناصر في كل سنة — الواجهة بتستخدمها في فلتر السنين */
function yearsOf(items) {
  const m = new Map();
  for (const it of items) {
    const y = dayOf(it.date).slice(0, 4);
    if (!/^\d{4}$/.test(y)) continue;
    m.set(y, (m.get(y) || 0) + 1);
  }
  return [...m.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([year, count]) => ({ year: Number(year), count }));
}

/* ------------------- تنضيف النص العربي وتوحيد القصة ------------------- */

/* أي مقطع بين باك تيك طويل (وصف إنجليزي) بيتشال من الكارت — اللينك بيحمل التفاصيل */
function stripEnglishClause(text) {
  let s = String(text == null ? '' : text);
  s = s.replace(/`[^`]{60,}`/g, ' ');
  s = s.replace(/الوصف الرسمي:\s*/g, ' ');
  s = s.replace(/المطلوب رسميًا من CISA:\s*/g, ' ');
  s = s.replace(/\s{2,}/g, ' ').replace(/\s+([.،])/g, '$1').trim();
  return s;
}

/* لو فضل جوه النص مقطع إنجليزي طويل (مش بين باك تيك) بنشيله */
const EN_PARA = /[A-Za-z][A-Za-z0-9 ,.;:'"()/_-]{70,}/;

function sanitizeItem(it) {
  const out = { ...it };
  for (const f of ['problem', 'affected', 'action', 'title']) {
  if (typeof out[f] !== 'string') continue;
  let s = stripEnglishClause(out[f]);
  if (EN_PARA.test(s)) s = s.replace(EN_PARA, ' ').replace(/\s{2,}/g, ' ').trim();
  s = s.replace(/`(CWE-[0-9A-Za-z-]+)`/g, (m, c) => cweArOne(c));
  s = s.replace(/\bCWE-[0-9A-Za-z-]+\b/g, (c) => cweArOne(c));
  out[f] = s;
  }
  if (typeof out.problem === 'string' && !/[\u0600-\u06FF]/.test(out.problem)) {
  out.problem = `ثغرة في ${out.product || 'المنتج'}، التفاصيل الكاملة في صفحة الثغرة.`;
  }
  return out;
}

/* ------------------------- توحيد القصة (مش كل CVE) ------------------------- */

const normTxt = (s) => String(s == null ? '' : s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/* مفتاح القصة: نفس المنتج + نفس نوع المشكلة + نفس اليوم + نفس الخطورة = كارت واحد.
  KEV مش داخل التوحيد: كل CVE في الكتالوج إدخال رسمي مستقل. */
function storyKey(it) {
  if (it.manual === true) return '';
  if (!/^NVD\b/i.test(String(it.source_name || ''))) return '';
  const cwe = (String(it.problem || '').match(/CWE-[0-9A-Za-z-]+/g) || [])
  .map((c) => c.toUpperCase())
  .sort()
  .join(',');
  return [normTxt(it.product), cwe, String(it.date || ''), String(it.severity || '')].join('|');
}

/* نحتفظ بالأعلى خطورة، وبعدها الأحدث، وبعدها أحدث رقم CVE */
function pickBetter(a, b) {
  const sa = scoreOf(a);
  const sb = scoreOf(b);
  if (sa !== sb) return sb > sa ? b : a;
  const da = String(a.date || '');
  const db = String(b.date || '');
  if (da !== db) return db > da ? b : a;
  return String(b.cve || '') > String(a.cve || '') ? b : a;
}

function dedupeStories(items) {
  const at = new Map();
  const out = [];
  for (const it of items) {
  const k = storyKey(it);
  if (!k) { out.push(it); continue; }
  const i = at.get(k);
  if (i === undefined) { at.set(k, out.length); out.push(it); continue; }
  out[i] = pickBetter(out[i], it);
  }
  return out;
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
    const kev = BACKFILL
      ? await fetchNvdCached(KEV_URL, { label: 'CISA KEV' })
      : await fetchJson(KEV_URL, { label: 'CISA KEV' });
    kevList = Array.isArray(kev.vulnerabilities) ? kev.vulnerabilities : [];
    log(`KEV: ${kevList.length} ثغرة في الكتالوج (آخر تحديث ${kev.dateReleased || '؟'})`);
  } catch (err) {
    log(`تحذير: KEV مش راضي يرد (${err.message}) — هنكمل بـNVD بس`);
  }

  const kevSet = new Set(kevList.map((v) => String(v.cveID || '').toUpperCase()));
  const newKev = kevList
    .filter((v) => v.cveID && !known.has(String(v.cveID).toUpperCase()))
    .sort((a, b) => String(b.dateAdded || '').localeCompare(String(a.dateAdded || '')))
    .slice(0, BACKFILL ? kevList.length : MAX_NEW_KEV);
  log(`KEV جديد: ${newKev.length}${newKev.length ? ' — ' + newKev.slice(0, 8).map((v) => v.cveID).join(', ') + (newKev.length > 8 ? ' …' : '') : ''}`);

  /* 2) NVD: آخر 24-48 ساعة، CVSS >= MIN_SCORE */
  const now = new Date();
  const from = new Date(now.getTime() - NVD_WINDOW_HOURS * 3600 * 1000);
  const stamp = (d) => d.toISOString().replace(/\.\d{3}Z$/, '.000');
  const range = `pubStartDate=${stamp(from)}&pubEndDate=${stamp(now)}`;
  const nvdPause = NVD_API_KEY ? 900 : 6500;

  const nvdById = new Map();
  let nvdOk = 0;
  for (const sev of BACKFILL ? [] : ['CRITICAL', 'HIGH']) {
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

  /* 2b) BACKFILL: كمّل السنين اللي الأرشيف فيها ناقص، من NVD.
     ده بيتشغّل بإيد بأمر واحد (BACKFILL=1 node scripts/cyber-news.mjs)، مش في الـAction اليومي. */
  const extraNvd = [];
  if (BACKFILL) {
    /* عدد العناصر اللي هتبقى في كل سنة بعد ما KEV كله يتضاف — مش الموجود دلوقتي بس،
       عشان مانجيبش من NVD سنة KEV مغطيها أصلًا */
    const perYear = new Map();
    const bump = (d) => {
      const y = dayOf(d).slice(0, 4);
      if (y) perYear.set(y, (perYear.get(y) || 0) + 1);
    };
    for (const it of data.items) bump(it.date);
    for (const v of newKev) bump(v.dateAdded);
    const nowYear = new Date().getUTCFullYear();
    const wantYears = BACKFILL_YEARS.length
      ? BACKFILL_YEARS
      : Array.from({ length: Math.max(1, nowYear - 2019) }, (_, i) => 2020 + i);
    const bfPause = NVD_API_KEY ? 900 : 6500;
    for (const y of wantYears) {
      const have = perYear.get(String(y)) || 0;
      if (have >= MIN_PER_YEAR) {
        log(`سنة ${y}: فيها ${have} عنصر — مش محتاجة ملء`);
        continue;
      }
      const found = new Map();
      for (const sev of ['CRITICAL', 'HIGH']) {
        if (sev === 'HIGH' && found.size >= 20) break;
        for (let d = 0; d < 366; d += 120) {
          const a = new Date(Date.UTC(y, 0, 1 + d));
          const b = new Date(Date.UTC(y, 0, 1 + Math.min(d + 119, 366)));
          const url = `${NVD_API}?pubStartDate=${stamp(a)}&pubEndDate=${stamp(b)}&cvssV3Severity=${sev}&noRejected&resultsPerPage=2000`;
          try {
            const res = await fetchNvdCached(url, { label: `NVD ${y} ${sev}`, tries: 2, backoff: 6000 });
            for (const v of res.vulnerabilities || []) {
              const cve = v.cve || {};
              if (!cve.id || cve.vulnStatus === 'Rejected') continue;
              if (!String(cve.id).startsWith(`CVE-${y}-`)) continue;
              if (known.has(String(cve.id).toUpperCase())) continue;
              const cv = cvssOf(cve);
              if (!cv || cv.score < MIN_SCORE) continue;
              if (!found.has(cve.id)) found.set(cve.id, cve);
            }
            log(`NVD ${y} ${sev} (${a.toISOString().slice(0, 10)} → ${b.toISOString().slice(0, 10)}): ${found.size} مرشح`);
          } catch (err) {
            log(`تحذير: NVD ${y} ${sev} فشل (${err.message}) — هنكمّل`);
          }
          await sleep(bfPause);
        }
      }
      const pick = [...found.values()]
        .sort(
          (a, b) =>
            (cvssOf(b)?.score ?? 0) - (cvssOf(a)?.score ?? 0) ||
            String(b.published || '').localeCompare(String(a.published || ''))
        )
        .slice(0, NVD_PER_YEAR);
      for (const cve of pick) {
        const it = nvdItem(cve, kevSet.has(String(cve.id).toUpperCase()), true);
        if (it) extraNvd.push(it);
      }
      log(`سنة ${y}: اتضاف ${pick.length} من NVD`);
    }
  }

  /* 3) درجات CVSS للـKEV الجديد اللي مش جوه نتايج NVD */
  const scoreCache = new Map();
  for (const cve of nvdById.values()) {
    const cv = cvssOf(cve);
    if (cv) scoreCache.set(cve.id.toUpperCase(), cv.score);
  }
  const MAX_LOOKUPS = BACKFILL ? 0 : intEnv('MAX_SCORE_LOOKUPS', RESCORE ? 40 : 10);
  let lookups = 0;

  async function lookupScore(id) {
    if (lookups >= MAX_LOOKUPS) return undefined; // وصلنا السقف، مش خطأ
    lookups++;
    try {
      const res = await fetchJson(`${NVD_API}?cveId=${id}`, {
        label: `NVD ${id}`,
        tries: 2,
        backoff: 3000,
      });
      const cve = (res.vulnerabilities || [])[0]?.cve;
      await sleep(nvdPause);
      return cve ? cvssOf(cve) : null;
    } catch (err) {
      log(`تحذير: استعلام ${id} فشل (${err.message})`);
      await sleep(nvdPause);
      return null;
    }
  }

  for (const v of newKev) {
    const id = String(v.cveID).toUpperCase();
    if (scoreCache.has(id)) continue;
    const cv = await lookupScore(id);
    if (cv) scoreCache.set(id, cv.score);
    else if (cv === null) log(`تحذير: مفيش درجة لـ${id} في NVD — هيتسجل من غير score`);
  }

  /* 4) بناء العناصر الجديدة */
  const added = [];
  for (const v of newKev) {
    added.push(kevItem(v, scoreCache.get(String(v.cveID).toUpperCase()), BACKFILL));
  }
  for (const cve of candidates) {
    const it = nvdItem(cve, kevSet.has(String(cve.id).toUpperCase()));
    if (it) added.push(it);
  }
  for (const it of extraNvd) added.push(it);

  /* 4b) تكميل/تصحيح درجة CVSS للعناصر الموجودة:
     - أي عنصر معاه CVE واحد ودرجته فاضية بنجيبها من NVD (لو متاحة).
     - مع RESCORE=1 بنراجع درجة كل عنصر موجود ونصححها.
     بنعدّل العنصر في مكانه، ومبنحذفش ومبنضيفش. */
  let fixed = 0;
  // الأقل درجة الأول (واللي من غير درجة قبلهم)، عشان لو السقف قصّر نكون صلّحنا الأهم
  const rescoreQueue = data.items
    .map((it, idx) => ({ it, idx }))
    .filter(({ it }) => cvesOf(it).length === 1 && it.manual !== true)
    .sort((a, b) => scoreOf(a.it) - scoreOf(b.it));
  for (const { it } of rescoreQueue) {
    const ids = cvesOf(it);
    const id = ids[0];
    const missing = typeof it.score !== 'number';
    if (!missing && !RESCORE) continue;
    // لو الثغرة جوه نتايج NVD اللي جبناها في التشغيلة دي، بناخد الدرجة من غير استعلام زيادة
    let cv;
    if (scoreCache.has(id)) {
      const batchScore = scoreCache.get(id);
      if (batchScore === it.score) continue; // مطابقة، مفيش حاجة تتعمل
      cv = { score: batchScore, version: 'من دفعة NVD' };
    } else {
      cv = await lookupScore(id);
    }
    if (cv === undefined) {
      if (!BACKFILL) log(`وصلنا سقف الاستعلامات (${MAX_LOOKUPS}) — الباقي في التشغيلة الجاية`);
      break;
    }
    if (!cv) {
      if (missing) log(`مفيش درجة لـ${id} في NVD — سايبينه فاضي`);
      continue;
    }
    if (missing || cv.score !== it.score) {
      log(`تصحيح ${id}: ${it.score == null ? 'فاضي' : it.score} → ${cv.score} (${cv.version})`);
      it.score = cv.score;
      it.severity = sevOf(cv.score) || it.severity;
      fixed++;
    }
  }
  if (fixed) log(`تصحّحت ${fixed} درجة`);

  /* 5) الدمج: القديم زي ما هو + الجديد، من غير تكرار (بـCVE أو بلينك المصدر) */
  const seenCve = new Set(known);
  const seenUrl = new Set(
    data.items.map((it) => String(it.source_url || '').trim()).filter(Boolean)
  );
  const fresh = [];
  for (const it of added) {
    const key = String(it.cve || '').toUpperCase();
    const url = String(it.source_url || '').trim();
    if (key && seenCve.has(key)) continue;
    if (url && seenUrl.has(url)) continue;
    if (key) seenCve.add(key);
    if (url) seenUrl.add(url);
    fresh.push(it);
  }

  /* مفيش حذف: كل العناصر القديمة بتفضل بتاريخها، والجديد بيتضاف معاها */
  const merged = data.items.concat(fresh);
  const uniq = dedupeStories(merged);
  if (uniq.length !== merged.length) {
    log(`اتشال ${merged.length - uniq.length} كارت مكرر (نفس المنتج ونفس نوع المشكلة في نفس اليوم)`);
  }
  let items = sortItems(uniq.map(sanitizeItem), kevSet);
  if (MAX_ITEMS > 0 && items.length > MAX_ITEMS) {
    const keep = items.filter((it) => rankOf(it, kevSet) <= 2);
    const rest = items.filter((it) => rankOf(it, kevSet) > 2);
    const room = Math.max(0, MAX_ITEMS - keep.length);
    const before = items.length;
    items = sortItems(keep.concat(rest.slice(0, room)), kevSet);
    log(`قصّينا ${before - items.length} من الأرشيف عشان السقف ${MAX_ITEMS} (المثبّت وأحدث KEV واليدوي محميين)`);
  }
  const orderChanged = JSON.stringify(items) !== JSON.stringify(data.items);
  if (!fresh.length && !fixed && !orderChanged) {
    log('مفيش جديد ومفيش تصحيح ولا تغيير في الترتيب — الملف زي ما هو');
    console.log('NEW_KEV=0 NEW_NVD=0 TOTAL=' + data.items.length + ' CHANGED=no');
    return;
  }
  if (!fresh.length) log('مفيش عناصر جديدة — التغيير في الترتيب أو الدرجات بس');

  const next = {
    ...data,
    updated: fresh.length ? todayUTC() : data.updated,
    source: ensureSources(data.source),
    years: yearsOf(items),
    items,
  };
  // شرح الـschema بيتحدّث مع الشكل الجديد (أرشيف كامل + فلتر سنين)
  if (next._schema && typeof next._schema === 'object') {
    next._schema = {
      ...next._schema,
      items: 'كل الثغرات والأخبار المحفوظة، الأحدث الأول. مفيش سقف ومفيش حذف: أي عنصر بيتضاف بيفضل في الملف بتاريخه',
      years: 'مصفوفة [{year, count}] بعدد عناصر كل سنة، الأحدث أولاً — الواجهة بتستخدمها في فلتر السنين',
      'items[].kind': 'vuln (ثغرة بـCVE) أو news (خبر من غير CVE)',
      'items[].manual': 'true للعناصر المضافة بإيدنا — السكربت بيمررها زي ما هي ومبيعدّلهاش',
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
