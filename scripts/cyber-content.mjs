#!/usr/bin/env node
/**
 * VoltHub — تحديث الفرص والكورسات والكتب والملاحظات بالذكاء الاصطناعي.
 *
 * الفكرة: Gemini بيقترح عناصر جديدة، وبعد كده خطوة تحقق إلزامية:
 * كل لينك بيتفتح فعليًا (GET) وأي لينك بيرجع خطأ أو صفحة مش مطابقة بيتشال
 * قبل ما الملف يتكتب. لو فضل أقل من الحد الأدنى من العناصر المتحققة،
 * الملف مبيتكتبش خالص.
 *
 * المفاتيح بتتقرا من البيئة (GitHub Secrets) ومش بتتكتب في أي ملف:
 *   GEMINI_API_KEY   لو مش موجود: السكربت بيعدّي بهدوء من غير ما يفشل.
 *
 * متغيرات اختيارية:
 *   GEMINI_MODEL              (افتراضي gemini-4-hydrogen)
 *   AI_MIN_DAYS_BETWEEN_RUNS  (افتراضي 3) — أقل مدة بين تحديثين لنفس الملف
 *   AI_MAX_NEW                (افتراضي 3) — أقصى عناصر جديدة لكل ملف في التشغيلة
 *   AI_MIN_NEW                (افتراضي 3) — أقل عدد متحقق مطلوب عشان نكتب الملف
 *   AI_CAP_OPPS / AI_CAP_COURSES / AI_CAP_BOOKS / AI_CAP_NOTES  سقف كل ملف
 *   AI_FIXTURE                مسار JSON فيه اقتراحات جاهزة بدل نداء الموديل (للاختبار)
 *   DRY_RUN=1                 يطبع النتيجة من غير ما يكتب الملفات
 *
 * بيلمس بس: assets/cyber-opportunities.json · cyber-courses.json ·
 *            cyber-books.json · cyber-notes.json
 */

import { readFile, writeFile, appendFile } from 'node:fs/promises';
import path from 'node:path';

const API_ROOT = 'https://generativelanguage.googleapis.com/v1beta/models';
const KEY = (process.env.GEMINI_API_KEY || '').trim();
const MODEL = (process.env.GEMINI_MODEL || 'gemini-4-hydrogen').trim();
const MIN_DAYS = intEnv('AI_MIN_DAYS_BETWEEN_RUNS', 3);
const MAX_NEW = intEnv('AI_MAX_NEW', 3);
const MIN_NEW = intEnv('AI_MIN_NEW', 3);
const FIXTURE = (process.env.AI_FIXTURE || '').trim();
const DRY_RUN = process.env.DRY_RUN === '1';
const TODAY = new Date().toISOString().slice(0, 10);

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) ' +
  'Chrome/131.0 Safari/537.36 VoltHubLinkCheck/1.0';

function intEnv(name, fallback) {
  const v = parseInt(process.env[name] || '', 10);
  return Number.isFinite(v) && v > 0 ? v : fallback;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log('[cyber-content]', ...a);
/* ملاحظات بتظهر في صفحة الـAction (مش بتفشّل التشغيلة، بس مش بتختفي في اللوج) */
const STEP_SUMMARY = process.env.GITHUB_STEP_SUMMARY || '';
const marks = [];
const mark = (msg) => {
  marks.push(String(msg));
  console.log('::warning::' + msg);
};
async function writeSummary(lines) {
  if (!STEP_SUMMARY) return;
  const body = [
    '## تحديث محتوى AI (فرص · كورسات · كتب · ملاحظات)',
    '',
    `- GEMINI_API_KEY: ${KEY ? 'موجود' : 'مش موجود'}`,
    ...lines,
  ].join('\n');
  try {
    await appendFile(STEP_SUMMARY, body + '\n', 'utf8');
  } catch {
    /* مفيش داعي نفشّل التشغيلة عشان سطر ملخص */
  }
}
const clean = (v, max = 400) =>
  String(v == null ? '' : v)
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);

/* ------------------------- وصف الملفات الأربعة ------------------------- */

const S = (type, extra = {}) => ({ type, ...extra });

const TARGETS = [
  {
    key: 'opportunities',
    file: 'assets/cyber-opportunities.json',
    arrayKey: 'opportunities',
    cap: intEnv('AI_CAP_OPPS', 25),
    nameField: 'title',
    urlFields: ['apply_url'],
    brief:
      'فرص أمن سيبراني حقيقية ومفتوحة للطلبة والمبتدئين في مصر والعالم: تدريبات، منح، مسابقات، مكافآت ثغرات، وتعلّم مجاني',
    schema: S('OBJECT', {
      properties: {
        title: S('STRING', { description: 'اسم الفرصة' }),
        org: S('STRING', { description: 'الجهة اللي بتقدمها' }),
        kind: S('STRING', { description: 'واحد من: تدريب | منحة | مسابقة | مكافآت ثغرات | تعلّم مجاني' }),
        mode: S('STRING', { description: 'واحد من: أونلاين | حضوري · مصر | هجين' }),
        desc: S('STRING', { description: 'سطرين بالعربي: الفرصة دي بتديك إيه' }),
        who: S('STRING', { description: 'سطر واحد: مين ينفع يقدم' }),
        status: S('STRING', { description: 'حالة التقديم بكلام واضح، مثال: مفتوح طول السنة' }),
        deadline: S('STRING', { description: 'آخر ميعاد YYYY-MM-DD، أو فاضي لو مفيش ميعاد ثابت', nullable: true }),
        apply_url: S('STRING', { description: 'لينك التقديم أو الصفحة الرسمية' }),
        source_name: S('STRING', { description: 'اسم المصدر اللي بيتعرض على اللينك' }),
      },
      required: ['title', 'org', 'kind', 'mode', 'desc', 'who', 'status', 'apply_url', 'source_name'],
    }),
    normalize(it) {
      const kindOk = ['تدريب', 'منحة', 'مسابقة', 'مكافآت ثغرات', 'تعلّم مجاني'];
      const modeOk = ['أونلاين', 'حضوري · مصر', 'هجين'];
      const kind = kindOk.includes(clean(it.kind)) ? clean(it.kind) : 'تدريب';
      const mode = modeOk.includes(clean(it.mode)) ? clean(it.mode) : 'أونلاين';
      const dl = /^\d{4}-\d{2}-\d{2}$/.test(clean(it.deadline)) ? clean(it.deadline) : null;
      return {
        title: clean(it.title, 120),
        org: clean(it.org, 120),
        kind,
        mode,
        desc: clean(it.desc, 420),
        who: clean(it.who, 200),
        status: clean(it.status, 90),
        deadline: dl,
        apply_url: clean(it.apply_url, 400),
        source_name: clean(it.source_name, 90),
      };
    },
    valid(it) {
      return it.title && it.apply_url && it.desc;
    },
  },
  {
    key: 'courses',
    file: 'assets/cyber-courses.json',
    arrayKey: 'courses',
    cap: intEnv('AI_CAP_COURSES', 40),
    nameField: 'name',
    urlFields: ['url'],
    brief: 'كورسات أمن سيبراني حقيقية بمحتوى مجاني أو فيه نسخة مجانية واضحة (الأساسيات، الويب، الشبكات، الاختراق، الدفاع)',
    schema: S('OBJECT', {
      properties: {
        name: S('STRING', { description: 'اسم الكورس زي ما هو على المصدر' }),
        provider: S('STRING', { description: 'الجهة اللي بتقدمه' }),
        url: S('STRING', { description: 'لينك الكورس الرسمي' }),
        price: S('STRING', { description: 'واحد من: مجاني | مدفوع · شهادة | مدفوع · بعضه مجاني' }),
        cert: S('BOOLEAN', { description: 'true لو فيه شهادة أو بادج' }),
        note: S('STRING', { description: 'سطرين بالعربي: الكورس بيديك إيه' }),
        group: S('STRING', { description: 'عنوان المجموعة اللي بيتعرض تحتها' }),
      },
      required: ['name', 'provider', 'url', 'price', 'cert', 'note', 'group'],
    }),
    normalize(it) {
      const priceOk = ['مجاني', 'مدفوع · شهادة', 'مدفوع · بعضه مجاني'];
      return {
        name: clean(it.name, 140),
        provider: clean(it.provider, 90),
        url: clean(it.url, 400),
        price: priceOk.includes(clean(it.price)) ? clean(it.price) : 'مجاني',
        cert: it.cert === true,
        note: clean(it.note, 420),
        group: clean(it.group, 60) || 'مضاف حديثًا',
      };
    },
    valid(it) {
      return it.name && it.url && it.note;
    },
  },
  {
    key: 'books',
    file: 'assets/cyber-books.json',
    arrayKey: 'books',
    cap: intEnv('AI_CAP_BOOKS', 40),
    nameField: 'title',
    urlFields: ['url'],
    brief: 'كتب ومراجع أمن سيبراني حقيقية، ويفضَّل اللي متاح مجانًا بشكل قانوني من موقع المؤلف أو الناشر أو جهة رسمية',
    schema: S('OBJECT', {
      properties: {
        title: S('STRING', { description: 'عنوان الكتاب زي ما هو' }),
        author: S('STRING', { description: 'المؤلف أو الجهة' }),
        url: S('STRING', { description: 'لينك صفحة الكتاب أو القراءة' }),
        note: S('STRING', { description: 'سطرين بالعربي: الكتاب بيديك إيه' }),
        free: S('BOOLEAN', { description: 'true لو النص متاح مجانًا بشكل قانوني' }),
      },
      required: ['title', 'author', 'url', 'note', 'free'],
    }),
    normalize(it) {
      return {
        title: clean(it.title, 160),
        author: clean(it.author, 120),
        url: clean(it.url, 400),
        note: clean(it.note, 420),
        free: it.free !== false,
      };
    },
    valid(it) {
      return it.title && it.url && it.note;
    },
  },
  {
    key: 'notes',
    file: 'assets/cyber-notes.json',
    arrayKey: 'notes',
    cap: intEnv('AI_CAP_NOTES', 150),
    nameField: 'text',
    urlFields: ['url'],
    brief: 'نصائح عملية قصيرة للمبتدئ في الأمن السيبراني، بنبرة مصرية مباشرة، ومبنية على مصادر حقيقية (OWASP، NIST، CISA، تحذيرات المورّدين)',
    schema: S('OBJECT', {
      properties: {
        text: S('STRING', { description: 'نصيحة من سطر لسطرين بالعربي المصري' }),
        source: S('STRING', { description: 'اسم المصدر (اختياري)' }),
        url: S('STRING', { description: 'لينك المصدر (اختياري، لازم يفتح)' }),
      },
      required: ['text'],
    }),
    normalize(it) {
      const out = { text: clean(it.text, 300) };
      if (clean(it.source)) out.source = clean(it.source, 90);
      if (clean(it.url)) out.url = clean(it.url, 400);
      return out;
    },
    valid(it) {
      return it.text && it.text.length >= 25;
    },
  },
  {
    key: 'tools',
    file: 'assets/cyber-tools.json',
    arrayKey: 'tools',
    cap: intEnv('AI_CAP_TOOLS', 12),
    nameField: 'title',
    urlFields: [],
    linksField: 'links',
    prepend: true,
    brief:
      'أدوات أمن سيبراني حقيقية ومفتوحة المصدر أو مجانية (ماسحات، تحليل، مراقبة، جنائيات، OSINT، تأمين سحابة)، وكل أداة ليها مستودع أو صفحة رسمية',
    schema: S('OBJECT', {
      properties: {
        title: S('STRING', { description: 'اسم الأداة زي ما هو' }),
        time: S('STRING', { description: 'سطر قصير: أداة جديدة أو أداة معروفة' }),
        desc: S('STRING', { description: 'سطرين بالعربي: الأداة بتعمل إيه ومين يستخدمها' }),
        lines: S('ARRAY', {
          items: S('STRING'),
          description: '٣ سطور عربية قصيرة: بتشتغل إزاي، أهم أمر أو استخدام، وتحذير الاستخدام المسؤول',
        }),
        links: S('ARRAY', {
          items: S('OBJECT', {
            properties: {
              name: S('STRING', { description: 'اسم اللينك زي ما بيتعرض' }),
              url: S('STRING', { description: 'لينك المستودع أو الصفحة الرسمية' }),
            },
            required: ['name', 'url'],
          }),
        }),
      },
      required: ['title', 'time', 'desc', 'lines', 'links'],
    }),
    normalize(it) {
      const links = (Array.isArray(it.links) ? it.links : [])
        .map((l) => ({
          name: clean(l && l.name, 60) || 'اللينك الرسمي',
          url: clean(l && l.url, 400),
        }))
        .filter((l) => /^https?:\/\//i.test(l.url))
        .slice(0, 2);
      const lines = (Array.isArray(it.lines) ? it.lines : [])
        .map((x) => clean(x, 220))
        .filter(Boolean)
        .slice(0, 3);
      return {
        title: clean(it.title, 90),
        time: clean(it.time, 60) || 'أداة',
        desc: clean(it.desc, 420),
        lines,
        links,
      };
    },
    valid(it) {
      return Boolean(it.title && it.desc && it.links.length);
    },
  },
];

/* ------------------------------ أدوات نصية ------------------------------ */

/* بنحوّل HTML لنص عادي عشان نقارن كلمات وبس — مفيش أي تنقية ومفيش أي عرض،
   فمش بنستخدم regex على الوسوم: بنمشي على النص بالحرف وبنقفّل الوسوم المفتوحة. */
function dropTagBlock(src, tag) {
  const lower = src.toLowerCase();
  const open = '<' + tag;
  const close = '</' + tag;
  let out = '';
  let i = 0;
  while (i < src.length) {
    const a = lower.indexOf(open, i);
    if (a === -1) {
      out += src.slice(i);
      break;
    }
    out += src.slice(i, a);
    const b = lower.indexOf(close, a);
    if (b === -1) {
      out += src.slice(a);
      break;
    }
    const gt = lower.indexOf('>', b);
    i = gt === -1 ? src.length : gt + 1;
    out += ' ';
  }
  return out;
}

function stripTags(html) {
  let text = String(html || '');
  text = dropTagBlock(text, 'script');
  text = dropTagBlock(text, 'style');
  let out = '';
  let inTag = false;
  for (const ch of text) {
    if (ch === '<') {
      inTag = true;
      out += ' ';
    } else if (ch === '>') {
      inTag = false;
      out += ' ';
    } else if (!inTag) {
      out += ch;
    }
  }
  return out
    .split('&nbsp;').join(' ')
    .split('&amp;').join('&')
    .split('&#39;').join("'")
    .split('&quot;').join('"')
    .replace(/\s+/g, ' ')
    .trim();
}

/* عنوان الصفحة: نفس الفكرة، بحث بسيط في النص بدل regex على الوسوم */
function extractTitle(html) {
  const src = String(html || '');
  const lower = src.toLowerCase();
  const a = lower.indexOf('<title');
  if (a === -1) return '';
  const gt = lower.indexOf('>', a);
  if (gt === -1) return '';
  const b = lower.indexOf('</title', gt);
  if (b === -1) return '';
  return src.slice(gt + 1, b).replace(/\s+/g, ' ').trim();
}

function normUrl(raw) {
  try {
    const u = new URL(String(raw).trim());
    u.hash = '';
    for (const p of [...u.searchParams.keys()]) {
      if (/^(utm_|ref|source|fbclid|gclid)/i.test(p)) u.searchParams.delete(p);
    }
    let s = u.toString().replace(/\/+$/, '');
    return s.toLowerCase();
  } catch {
    return String(raw || '').trim().toLowerCase();
  }
}

const normText = (s) =>
  String(s || '')
    .replace(/[\u064B-\u0652]/g, '') // تشكيل
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .toLowerCase();

/* ------------------------------ التحقق من اللينكات ------------------------------ */

const SHORTENERS = new Set([
  'bit.ly', 't.co', 'tinyurl.com', 'goo.gl', 'linktr.ee', 'cutt.ly', 'rb.gy',
  'shorturl.at', 'is.gd', 'ow.ly', 'lnkd.in', 'buff.ly', 'rebrand.ly',
]);

/** بيرجع {ok, reason, status, finalUrl, body} */
async function checkUrl(rawUrl) {
  let u;
  try {
    u = new URL(String(rawUrl || '').trim());
  } catch {
    return { ok: false, reason: 'لينك مش صالح' };
  }
  if (!/^https?:$/.test(u.protocol)) return { ok: false, reason: 'مش http/https' };
  if (SHORTENERS.has(u.hostname.replace(/^www\./, ''))) {
    return { ok: false, reason: 'لينك مختصر' };
  }

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(u.href, {
        redirect: 'follow',
        headers: {
          'User-Agent': UA,
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9,ar;q=0.8',
        },
        signal: AbortSignal.timeout(25000),
      });
      if (res.status >= 200 && res.status < 300) {
        const body = (await res.text()).slice(0, 400000);
        return { ok: true, status: res.status, finalUrl: res.url, body };
      }
      if ([401, 403, 405, 429].includes(res.status) && attempt === 1) {
        await sleep(2000);
        continue;
      }
      return { ok: false, status: res.status, reason: `HTTP ${res.status}` };
    } catch (err) {
      if (attempt === 2) return { ok: false, reason: `فشل الاتصال (${err.message})` };
      await sleep(2000);
    }
  }
  return { ok: false, reason: 'فشل غير معروف' };
}

/** فحص إن الصفحة فعلًا بتتكلم عن نفس العنصر (مش redirect لصفحة رئيسية ولا صفحة حجب) */
const ERROR_TITLE =
  /404|not\s*found|access\s*denied|forbidden|just\s*a\s*moment|attention\s*required|checkpoint|blocked|unavailable|page\s*(does\s*not|doesn.t)\s*exist|error/i;

function pageMatches(body, nameText) {
  const html = String(body || '');
  const title = extractTitle(html);
  const text = stripTags(html).toLowerCase();

  if (ERROR_TITLE.test(title)) {
    return { ok: false, reason: `عنوان الصفحة صفحة خطأ: ${title.slice(0, 80)}` };
  }
  if (!title && text.length < 500) {
    return { ok: false, reason: 'صفحة فاضية أو محجوبة' };
  }

  const tokens = (String(nameText || '').toLowerCase().match(/[a-z0-9]{4,}/g) || []).slice(0, 8);
  if (tokens.length < 2) return { ok: true, weak: true }; // الاسم عربي — بنتأكد من الحالة بس

  const hay = (title + ' ' + text).toLowerCase();
  const hits = tokens.filter((t) => hay.includes(t)).length;
  const need = tokens.length <= 2 ? 1 : Math.max(2, Math.ceil(tokens.length * 0.34));
  if (hits < need) {
    return { ok: false, reason: `الصفحة مش عن نفس الموضوع (${hits}/${tokens.length} كلمة متطابقة)` };
  }
  return { ok: true, weak: text.length < 800 };
}

/* ------------------------------ نداء الموديل ------------------------------ */

const SYSTEM_PROMPT = `انت بتجهز محتوى موقع تعليمي مصري اسمه VoltHub، قسم الأمن السيبراني.
قواعدك:
- عربي مصري بسيط ومباشر، من غير مبالغة تسويقية ومن غير كلام حشو.
- متألفش أي حقيقة. لو مش متأكد من اسم أو لينك أو ميعاد، متحطوش.
- كل لينك لازم يكون صفحة حقيقية موجودة فعلًا، ويفضَّل الصفحة الرسمية للمصدر نفسه.
- ممنوع لينكات مختصرة (bit.ly وأخواتها) أو لينكات بحث أو لينكات تحويل.
- ممنوع تكرر حاجة موجودة أصلًا في القائمة اللي هتوصلك.
- لو مش لاقي عناصر كفاية متأكد منها، رجّع أقل، مش تخترع.`;

function promptFor(target, existingNames, need) {
  return `التاريخ النهارده: ${TODAY}.

المطلوب: ${target.brief}.

رجّع بالظبط ${need} عناصر جديدة (أو أقل لو مش متأكد من ${need}).
متحطش أي عنصر موجود بالفعل في القائمة دي:
${existingNames.map((n) => '- ' + n).join('\n') || '- (القائمة فاضية)'}

شكل الرد JSON بالمفاتيح دي بالظبط:
${JSON.stringify(Object.keys(target.schema.properties), null, 0)}

مهم: أي لينك هتحطه لازم تكون متأكد إنه بيفتح وبيوصل للصفحة الصح.`;
}

async function callGemini(target, existingNames, need) {
  const body = {
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: [{ role: 'user', parts: [{ text: promptFor(target, existingNames, need) }] }],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: S('OBJECT', {
        properties: { items: S('ARRAY', { items: target.schema }) },
        required: ['items'],
      }),
      temperature: 0.4,
      maxOutputTokens: 4096,
    },
  };

  const send = (payload) =>
    fetch(`${API_ROOT}/${MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(120000),
    });

  let res = await send(body);
  if (res.status === 400) {
    const peek = await res.clone().text();
    if (!/schema|Invalid JSON payload/i.test(peek)) {
      throw new Error(`Gemini HTTP 400: ${clean(peek, 300)}`);
    }
    // لو الموديل رفض responseSchema، بنجرّب تاني من غيرها (بنطلب JSON في البرومبت أصلًا)
    log(`${target.key}: الموديل رفض الـresponseSchema — بنجرّب من غيرها`);
    const relaxed = {
      ...body,
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: body.generationConfig.temperature,
        maxOutputTokens: body.generationConfig.maxOutputTokens,
      },
    };
    res = await send(relaxed);
  }
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`Gemini HTTP ${res.status}: ${clean(t, 300)}`);
  }
  const json = await res.json();
  const text = (json.candidates?.[0]?.content?.parts || [])
    .map((p) => p.text || '')
    .join('');
  return parseJsonLoose(text).items || [];
}

function parseJsonLoose(text) {
  const raw = String(text || '').trim();
  const tries = [
    raw,
    raw.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim(),
    raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1),
  ];
  for (const t of tries) {
    try {
      const v = JSON.parse(t);
      if (v && Array.isArray(v.items)) return v;
      if (Array.isArray(v)) return { items: v };
    } catch {
      /* جرّب اللي بعده */
    }
  }
  throw new Error('رد الموديل مش JSON مفهوم');
}

/* ------------------------------ التشغيل ------------------------------ */

function daysSince(iso) {
  const t = Date.parse(String(iso || '') + 'T00:00:00Z');
  if (!Number.isFinite(t)) return 999;
  return Math.floor((Date.parse(TODAY + 'T00:00:00Z') - t) / 86400000);
}

/* كل لينكات العنصر: حقول بسيطة + لينكات جوه links[] (زي ملف الأدوات) */
function allUrls(target, it) {
  const out = [];
  for (const f of target.urlFields || []) if (it[f]) out.push(normUrl(it[f]));
  if (target.linksField) {
    for (const l of Array.isArray(it[target.linksField]) ? it[target.linksField] : []) {
      if (l && l.url) out.push(normUrl(l.url));
    }
  }
  return out.filter(Boolean);
}

/* أماكن اللينكات في العنصر — عشان الفحص يقدر يصلّح اللينك بعد التحويلات */
function linkSlots(target, it) {
  const slots = [];
  for (const f of target.urlFields || []) {
    if (it[f]) slots.push({ get: () => it[f], set: (v) => { it[f] = v; } });
  }
  if (target.linksField) {
    for (const l of Array.isArray(it[target.linksField]) ? it[target.linksField] : []) {
      if (l && l.url) slots.push({ get: () => l.url, set: (v) => { l.url = v; } });
    }
  }
  return slots;
}

async function processTarget(target, proposals) {
  const raw = await readFile(target.file, 'utf8');
  const data = JSON.parse(raw);
  const list = Array.isArray(data[target.arrayKey]) ? data[target.arrayKey] : [];
  const label = `${target.key}`;

  const age = daysSince(data.updated);
  if (age < MIN_DAYS) {
    log(`${label}: آخر تحديث ${data.updated} (من ${age} يوم) — مش دوره النهارده`);
    return { changed: false };
  }
  const room = target.cap - list.length;
  if (room < MIN_NEW) {
    log(`${label}: وصل للسقف (${list.length}/${target.cap}) — مفيش إضافة`);
    mark(`${label}: وصل للسقف (${list.length}/${target.cap}) — لازم سقف أكبر أو عناصر أقل`);
    return { changed: false };
  }
  const need = Math.min(MAX_NEW, room);

  /* 1) الاقتراحات */
  let proposed = proposals;
  if (!proposed) {
    if (!KEY) {
      log(`${label}: مفيش GEMINI_API_KEY — بنعدّي`);
      mark(`${label}: مفيش GEMINI_API_KEY — الملف مش بيتحدّث`);
      return { changed: false, skipped: true };
    }
    try {
      proposed = await callGemini(
        target,
        list.map((it) => clean(it[target.nameField], 90)).filter(Boolean),
        need
      );
    } catch (err) {
      log(`${label}: نداء الموديل فشل (${err.message}) — بنعدّي من غير ما نفشل الـAction`);
      mark(`${label}: نداء الموديل فشل — ${clean(err.message, 160)}`);
      return { changed: false };
    }
  }
  if (!Array.isArray(proposed) || !proposed.length) {
    log(`${label}: الموديل رجّع صفر عناصر`);
    mark(`${label}: الموديل رجّع صفر عناصر`);
    return { changed: false };
  }

  /* 2) تنظيف + منع التكرار */
  const seenUrls = new Set(list.flatMap((it) => allUrls(target, it)));
  const seenNames = new Set(list.map((it) => normText(it[target.nameField])).filter(Boolean));

  const candidates = [];
  for (const raw of proposed.slice(0, need)) {
    let it;
    try {
      it = target.normalize(raw || {});
    } catch {
      continue;
    }
    if (!target.valid(it)) continue;
    const name = normText(it[target.nameField]);
    if (name && seenNames.has(name)) {
      log(`${label}: مكرر بالاسم — ${clean(it[target.nameField], 60)}`);
      continue;
    }
    const urls = allUrls(target, it);
    if (urls.some((u) => seenUrls.has(u))) {
      log(`${label}: مكرر باللينك — ${clean(it[target.nameField], 60)}`);
      continue;
    }
    if (name) seenNames.add(name);
    urls.forEach((u) => seenUrls.add(u));
    candidates.push(it);
  }

  /* 3) التحقق الإلزامي من كل لينك */
  const verified = [];
  for (const it of candidates) {
    const slots = linkSlots(target, it);
    let allOk = true;
    for (const slot of slots) {
      const url = slot.get();
      const res = await checkUrl(url);
      if (!res.ok) {
        log(`${label}: ✗ ${clean(it[target.nameField], 60)} — ${url} (${res.reason})`);
        allOk = false;
        break;
      }
      const match = pageMatches(res.body, it[target.nameField]);
      if (!match.ok) {
        log(`${label}: ✗ ${clean(it[target.nameField], 60)} — ${match.reason} (${url})`);
        allOk = false;
        break;
      }
      log(
        `${label}: ✓ ${clean(it[target.nameField], 60)} — ${res.status}` +
          (match.weak ? ' (صفحة JS، اتأكدنا من الحالة بس)' : '')
      );
      slot.set(res.finalUrl || url);
      await sleep(600);
    }
    if (allOk) verified.push(it);
  }

  if (verified.length < MIN_NEW) {
    log(`${label}: متحقق ${verified.length} من ${MIN_NEW} — الملف مش هيتكتب`);
    mark(`${label}: اترفض ${candidates.length - verified.length} من ${candidates.length} في فحص اللينكات — متحقق ${verified.length} من ${MIN_NEW}`);
    return { changed: false, verified: verified.length };
  }

  /* 4) الكتابة */
  data[target.arrayKey] = target.prepend ? verified.concat(list) : list.concat(verified);
  data.updated = TODAY;
  const out = JSON.stringify(data, null, 2) + '\n';
  if (out === raw) {
    log(`${label}: مفيش تغيير فعلي`);
    return { changed: false };
  }
  if (DRY_RUN) {
    log(`${label}: DRY_RUN — كان هيتكتب +${verified.length}`);
  } else {
    await writeFile(target.file, out, 'utf8');
    log(`${label}: اتكتب +${verified.length} (${list.length} → ${data[target.arrayKey].length})`);
  }
  return { changed: true, added: verified.length };
}

async function main() {
  if (!KEY && !FIXTURE) {
    log('مفيش GEMINI_API_KEY — بنعدّي الفرص والكورسات والكتب والملاحظات. الثغرات بس اللي هتتحدّث.');
    mark('مفيش GEMINI_API_KEY في سيكرتس الريبو — الفرص والكورسات والكتب والملاحظات مش بتتحدّث خالص');
    await writeSummary(['- النتيجة: التشغيلة اتخطّت بالكامل']);
    console.log('AI=skipped (no key)');
    return;
  }

  let fixture = null;
  if (FIXTURE) {
    fixture = JSON.parse(await readFile(FIXTURE, 'utf8'));
    log(`بنستخدم اقتراحات جاهزة من ${FIXTURE} بدل نداء الموديل`);
  }

  let changed = 0;
  const summary = [];
  for (const target of TARGETS) {
    try {
      const res = await processTarget(target, fixture ? fixture[target.key] : null);
      if (res.changed) changed++;
      summary.push(`${target.key}=${res.added ? '+' + res.added : res.skipped ? 'skip' : '0'}`);
    } catch (err) {
      log(`${target.key}: خطأ (${err.message}) — بنكمل`);
      summary.push(`${target.key}=err`);
    }
  }
  await writeSummary(summary.map((x) => '- ' + x).concat(marks.map((m) => '- ⚠️ ' + m)));
  console.log(`AI=${changed ? 'changed' : 'none'} ${summary.join(' ')}`);
}

main().catch((err) => {
  console.error('[cyber-content] فشل:', err);
  process.exit(1);
});
