/* ============================================================
   VoltHub — مدينتي · بيانات المباني
   كل الأرقام هنا: المساحة (بالبلكانة)، التكلفة، السكان، الدخل،
   الإيجار الشهري (صيانة)، وفتح المبنى على مستوى كام.

   الملف ده بيانات بس — مفيش أي رسم أو منطق. المحرّك (engine.js)
   هو اللي بيحوّل كل مبنى لمجموعة قطع (body / win / prop).
   ============================================================ */

export const CFG = {
  cell: 2,            // وحدات العالم للبلكانة الواحدة
  grid: 12,           // ١٢ × ١٢ بلكانة = ٢٤ × ٢٤ وحدة
  startMoney: 24000,
  tickMs: 2600,       // كل تِك = ساعة في اللعبة
  refund: 0.5,        // نسبة اللي بيرجع لما تهدم
  maxBuildings: 220
};

/* ألوان الحي: كريمي ورخامي وطوب — قريبة من المرجع، مش بنفسجي */
export const TONES = [
  ['#f2ece1', '#e4dbcb', '#cfc4b2'], // كريمي
  ['#efe9e3', '#dfd7cf', '#c6bdb3'], // رخامي
  ['#c98a5e', '#b4734a', '#8e5738'], // طوب
  ['#e8e2d8', '#d6cec2', '#b7ad9f'], // جيري
  ['#dfe4e6', '#c9d0d3', '#aab3b7'], // أسمنتي
  ['#d9c9a8', '#c4b08c', '#a4906e']  // رملي
];

export const CATS = [
  { id: 'res', name: 'سكني' },
  { id: 'com', name: 'تجاري' },
  { id: 'srv', name: 'خدمي' },
  { id: 'dec', name: 'طرق وزينة' }
];

/* style = شكل المبنى عند الرسم، pop = سكان، inc = دخل كل تِك، up = صيانة كل تِك */
export const BUILDINGS = [
  /* ---------- سكني ---------- */
  { id: 'house',   cat: 'res', name: 'بيت',         en: 'House',       w: 1, d: 1, h: 2.4, cost: 900,   pop: 6,  inc: 5,   up: 0, lvl: 0, style: 'house' },
  { id: 'row',     cat: 'res', name: 'بيوت متلاصقة', en: 'Row Houses',  w: 2, d: 1, h: 2.8, cost: 1700,  pop: 14, inc: 11,  up: 0, lvl: 0, style: 'row' },
  { id: 'apt',     cat: 'res', name: 'عمارة',       en: 'Apartment',   w: 1, d: 1, h: 5.6, cost: 3400,  pop: 28, inc: 22,  up: 0, lvl: 0, style: 'apt' },
  { id: 'villa',   cat: 'res', name: 'فيلا',        en: 'Villa',       w: 2, d: 2, h: 3.4, cost: 5400,  pop: 10, inc: 26,  up: 0, lvl: 2, style: 'villa' },
  { id: 'tower',   cat: 'res', name: 'برج سكني',    en: 'Residential Tower', w: 1, d: 1, h: 9.2, cost: 9200, pop: 74, inc: 62, up: 0, lvl: 4, style: 'tower' },

  /* ---------- تجاري ---------- */
  { id: 'shop',    cat: 'com', name: 'محل',         en: 'Shop',        w: 1, d: 1, h: 2.6, cost: 1400, pop: 0, inc: 26,  up: 0, lvl: 0, style: 'shop' },
  { id: 'office',  cat: 'com', name: 'مبنى إداري',  en: 'Office',      w: 1, d: 1, h: 6.4, cost: 5200, pop: 0, inc: 62,  up: 0, lvl: 1, style: 'office' },
  { id: 'mall',    cat: 'com', name: 'مول',         en: 'Mall',        w: 2, d: 2, h: 4.2, cost: 12000, pop: 0, inc: 140, up: 0, lvl: 3, style: 'mall' },
  { id: 'hq',      cat: 'com', name: 'برج أعمال',   en: 'Business Tower', w: 1, d: 1, h: 12.4, cost: 18000, pop: 0, inc: 225, up: 0, lvl: 5, style: 'hq' },

  /* ---------- خدمي ---------- */
  { id: 'school',  cat: 'srv', name: 'مدرسة',       en: 'School',      w: 2, d: 2, h: 3.8, cost: 6000,  pop: 0, inc: 0, up: 14, lvl: 1, style: 'school',   svc: 18 },
  { id: 'clinic',  cat: 'srv', name: 'عيادة',       en: 'Clinic',      w: 1, d: 1, h: 3.2, cost: 3600,  pop: 0, inc: 0, up: 8,  lvl: 0, style: 'clinic',   svc: 9 },
  { id: 'hospital',cat: 'srv', name: 'مستشفى',      en: 'Hospital',    w: 2, d: 2, h: 5.4, cost: 14000, pop: 0, inc: 0, up: 34, lvl: 3, style: 'hospital', svc: 40 },
  { id: 'mosque',  cat: 'srv', name: 'مسجد',        en: 'Mosque',      w: 1, d: 1, h: 4.4, cost: 4200,  pop: 0, inc: 0, up: 6,  lvl: 0, style: 'mosque',   svc: 8 },

  /* ---------- طرق وزينة ---------- */
  { id: 'road',    cat: 'dec', name: 'طريق',        en: 'Road',        w: 1, d: 1, h: 0.1, cost: 70,    pop: 0, inc: 0, up: 0, lvl: 0, style: 'road' },
  { id: 'plaza',   cat: 'dec', name: 'رصيف',        en: 'Pavement',    w: 1, d: 1, h: 0.1, cost: 90,    pop: 0, inc: 0, up: 0, lvl: 0, style: 'plaza' },
  { id: 'park',    cat: 'dec', name: 'حديقة',       en: 'Park',        w: 2, d: 2, h: 0.1, cost: 760,   pop: 0, inc: 0, up: 2,  lvl: 0, style: 'park',    svc: 12 },
  { id: 'tree',    cat: 'dec', name: 'شجرة',        en: 'Tree',        w: 1, d: 1, h: 2.2, cost: 130,   pop: 0, inc: 0, up: 0, lvl: 0, style: 'tree' },
  { id: 'fountain',cat: 'dec', name: 'نافورة',      en: 'Fountain',    w: 1, d: 1, h: 1.0, cost: 950,   pop: 0, inc: 0, up: 3,  lvl: 1, style: 'fountain', svc: 6 },
  { id: 'tank',    cat: 'dec', name: 'خزان مياه',   en: 'Water Tower', w: 1, d: 1, h: 4.6, cost: 1200,  pop: 0, inc: 0, up: 2,  lvl: 1, style: 'tank',     svc: 4 },
  { id: 'antenna', cat: 'dec', name: 'برج إرسال',   en: 'Antenna',     w: 1, d: 1, h: 6.2, cost: 1700,  pop: 0, inc: 0, up: 3,  lvl: 2, style: 'antenna',  svc: 3 }
];

export const BY_ID = {};
BUILDINGS.forEach(b => { BY_ID[b.id] = b; });

/* ---------- مستويات المدينة: كل مستوى بيفتح مباني ---------- */
export const LEVELS = [
  { lvl: 0, pop: 0,   name: 'حي صغير' },
  { lvl: 1, pop: 45,  name: 'شارع' },
  { lvl: 2, pop: 110, name: 'حي' },
  { lvl: 3, pop: 220, name: 'مدينة صغيرة' },
  { lvl: 4, pop: 380, name: 'مدينة' },
  { lvl: 5, pop: 620, name: 'مدينة كبيرة' },
  { lvl: 6, pop: 900, name: 'عاصمة' }
];

/* ---------- ساعات اليوم: اللون والضوء ---------- */
export const SKY = [
  { t: 0.0,  name: 'ليل',   top: '#0a1024', bottom: '#1b2340', sun: 0.2,  amb: 0.42, hemi: 0.4,  glow: 1.0,  fog: '#141b33' },
  { t: 0.22, name: 'فجر',   top: '#3a3552', bottom: '#c9a07a', sun: 0.55, amb: 0.7,  hemi: 0.7,  glow: 0.5,  fog: '#8d7f86' },
  { t: 0.35, name: 'نهار',  top: '#cfd8e4', bottom: '#efe6d6', sun: 1.25, amb: 0.85, hemi: 1.0,  glow: 0.0,  fog: '#e4dccd' },
  { t: 0.6,  name: 'نهار',  top: '#c8d3e2', bottom: '#f2e7d4', sun: 1.2,  amb: 0.85, hemi: 1.0,  glow: 0.0,  fog: '#e6ddcc' },
  { t: 0.78, name: 'غروب',  top: '#8f6a6f', bottom: '#f3b482', sun: 0.8,  amb: 0.7,  hemi: 0.8,  glow: 0.45, fog: '#c69a83' },
  { t: 0.9,  name: 'مغرب',  top: '#2b2b4d', bottom: '#7d5a6a', sun: 0.35, amb: 0.6,  hemi: 0.6,  glow: 0.9,  fog: '#4a4258' },
  { t: 1.0,  name: 'ليل',   top: '#0a1024', bottom: '#1b2340', sun: 0.2,  amb: 0.42, hemi: 0.4,  glow: 1.0,  fog: '#141b33' }
];

/* ---------- مناطق التخطيط (أداة التصميم بس) ---------- */
export const ZONES = [
  { id: 'z-res', name: 'سكني',   color: '#5cb8f0' },
  { id: 'z-com', name: 'تجاري',  color: '#f0a45c' },
  { id: 'z-srv', name: 'خدمي',   color: '#7ee0a8' },
  { id: 'z-grn', name: 'مساحات خضراء', color: '#9ad46a' }
];
