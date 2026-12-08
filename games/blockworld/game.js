import * as THREE from 'three';
/* VoltHub — عالم المكعبات (لعبة أصلية، three.js محلي) */
const W = 96, D = 96, H = 40, CS = 16, SEA = 9;
let SAVE = 'volthub.blockworld.v1';
const SAVE_FREE = SAVE, SAVE_SURV = 'volthub.blockworld.surv.v1', SAVE_STATE = 'volthub.blockworld.surv.state.v1';
let MODE = 'free'; /* free | surv */
const AIR = 0;
/* 1 عشب 2 تراب 3 حجر 4 خشب 5 ورق 6 رمل 7 ألواح 8 زجاج 9 طوب 10 نيون 11 ثلج 12 ترابيزة 24 طاولة سحر */
const TYPES = {
  1: { n: 'عشب', t: [0, 1, 2] },
  2: { n: 'تراب', t: [2, 2, 2] },
  3: { n: 'حجر', t: [3, 3, 3] },
  4: { n: 'خشب', t: [5, 4, 5] },
  5: { n: 'ورق', t: [6, 6, 6] },
  6: { n: 'رمل', t: [7, 7, 7] },
  7: { n: 'ألواح', t: [8, 8, 8] },
  8: { n: 'زجاج', t: [9, 9, 9], glass: true },
  9: { n: 'طوب', t: [10, 10, 10] },
  10: { n: 'نيون', t: [11, 11, 11], glow: true },
  11: { n: 'ثلج', t: [12, 13, 2] },
  12: { n: 'ترابيزة', t: [14, 15, 8] },
  13: { n: 'خشب أبيض', t: [22, 21, 22] },
  14: { n: 'خام حديد', t: [23, 23, 23] },
  15: { n: 'خام نحاس', t: [24, 24, 24] },
  16: { n: 'خام دهب', t: [25, 25, 25] },
  17: { n: 'خام ردستون', t: [26, 26, 26] },
  18: { n: 'خام لازورد', t: [27, 27, 27] },
  19: { n: 'خام زمرد', t: [28, 28, 28] },
  20: { n: 'خام ألماس', t: [29, 29, 29] },
  21: { n: 'زلط', t: [30, 30, 30] },
  22: { n: 'طين', t: [31, 31, 31] },
  23: { n: 'صوف', t: [32, 32, 32] },
  24: { n: 'طاولة سحر', t: [33, 34, 34] }
};
/* أدوات (مش بتتحط): 20 فأس خشب، 21 سيف خشب، 22 فأس حجر، 23 سيف حجر، 30 تفاحة */
const KIND_N = { pick: 'معول', axe: 'فأس', sword: 'سيف', shovel: 'مجرفة', hoe: 'معزقة' };
const TIER_N = ['', 'خشب', 'حجر', 'حديد', 'ألماس'];
const TIER_C = ['', '#b07a42', '#8d8d96', '#dfe4ec', '#7ef0f5'];
const TIER_SPD = [1, 1.7, 3.2, 5.4, 8.5];
const TIER_DMG = { sword: [0, 4, 5, 6, 9], axe: [0, 3, 4, 5, 7], pick: [0, 2, 3, 4, 6], shovel: [0, 1.5, 2, 2.5, 4], hoe: [0, 1, 1.5, 2, 3] };
const DUR_TOOL = [0, 60, 130, 260, 900];
const DUR_ARM = [0, 90, 190, 380];
const TOOLS = {};
['pick', 'axe', 'sword', 'shovel', 'hoe'].forEach((k, i) => { for (let t = 1; t <= 4; t++) TOOLS[40 + (t - 1) * 5 + i] = { k, tier: t }; });
const ITEMS = {};
for (const id in TOOLS) ITEMS[id] = KIND_N[TOOLS[id].k] + ' ' + TIER_N[TOOLS[id].tier];
ITEMS[30] = 'تفاحة'; ITEMS[31] = 'عصاية'; ITEMS[35] = 'حديد';
ITEMS[32] = 'زمرد'; ITEMS[33] = 'ألماس'; ITEMS[34] = 'لازورد'; ITEMS[36] = 'نحاس'; ITEMS[37] = 'دهب'; ITEMS[38] = 'ردستون';
const ARM_SLOT = ['خوذة', 'درع', 'بنطلون', 'جزمة'];
const ARM_MAT = ['', 'نحاس', 'حديد', 'ألماس'];
const ARM_PTS = [0, 2, 4, 7];
const ARMOUR = {};
for (let t = 1; t <= 3; t++) for (let s = 0; s < 4; s++) { const id = 60 + (t - 1) * 4 + s; ARMOUR[id] = { s, t, p: ARM_PTS[t], n: ARM_SLOT[s] + ' ' + ARM_MAT[t] }; ITEMS[id] = ARMOUR[id].n; }
const iconCache = {};
function iconFor(t) {
  if (iconCache[t]) return iconCache[t];
  const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  const P = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x * 2, y * 2, w * 2, h * 2); };
  const tl = TOOLS[t];
  if (tl) {
    const head = TIER_C[tl.tier], wood = '#7a5230';
    for (let i = 0; i < 7; i++) P(9 - i, 6 + i, 1, 1, wood);
    if (tl.k === 'pick') { P(2, 2, 11, 2, head); P(2, 4, 2, 3, head); P(11, 4, 2, 3, head); }
    if (tl.k === 'axe') { P(8, 2, 6, 5, head); P(6, 3, 2, 3, head); }
    if (tl.k === 'sword') { for (let i = 0; i < 8; i++) P(4 + i, 11 - i, 2, 1, head); P(3, 9, 5, 1, wood); P(2, 12, 2, 2, wood); }
    if (tl.k === 'shovel') { P(8, 2, 5, 5, head); P(7, 7, 7, 1, wood); }
    if (tl.k === 'hoe') { P(6, 2, 8, 2, head); P(6, 4, 2, 2, head); }
  } else if (t === 31) { for (let i = 0; i < 8; i++) P(5 + i, 10 - i, 1, 1, '#8a5f33'); }
  else if (t === 35 || t === 36 || t === 37) {
    const c = t === 35 ? ['#c9d2e0', '#eef3fa'] : t === 36 ? ['#c8702e', '#f0a05a'] : ['#e0b020', '#ffe07a'];
    P(4, 8, 9, 5, c[0]); P(5, 9, 7, 2, c[1]);
  }
  else if (t === 32 || t === 33 || t === 34) {
    const c = t === 32 ? '#2fbf71' : t === 33 ? '#7ef0f5' : '#3b6ce8';
    P(6, 4, 4, 2, c); P(5, 6, 6, 3, c); P(4, 9, 8, 2, c); P(6, 11, 4, 2, c);
  }
  else if (t === 38) { P(4, 10, 8, 3, '#e03a3a'); P(6, 7, 2, 3, '#ff6a6a'); P(10, 8, 2, 2, '#ff6a6a'); }
  else if (ARMOUR[t]) {
    const a = ARMOUR[t], c = TIER_C[a.t], d = 'rgba(0,0,0,.45)';
    if (a.s === 0) { P(4, 4, 8, 3, c); P(3, 7, 2, 5, c); P(11, 7, 2, 5, c); P(5, 7, 6, 2, d); }
    if (a.s === 1) { P(4, 4, 8, 2, c); P(3, 6, 10, 7, c); P(6, 7, 4, 4, d); }
    if (a.s === 2) { P(4, 3, 8, 3, c); P(4, 6, 3, 8, c); P(9, 6, 3, 8, c); P(7, 7, 2, 5, d); }
    if (a.s === 3) { P(3, 8, 4, 5, c); P(9, 8, 4, 5, c); P(3, 12, 4, 2, d); P(9, 12, 4, 2, d); }
  }
  else if (t === 30) { g.fillStyle = '#d33a3a'; g.beginPath(); g.arc(16, 20, 8, 0, 7); g.fill(); g.fillStyle = '#5b3a1c'; g.fillRect(15, 6, 2, 5); g.fillStyle = '#6bbf3f'; g.fillRect(17, 7, 6, 4); }
  return (iconCache[t] = c.toDataURL());
}
const HARD = { 1: 0.6, 2: 0.5, 3: 2.6, 4: 1.5, 5: 0.25, 6: 0.5, 7: 1.4, 8: 0.35, 9: 2.4, 10: 1.0, 11: 0.4, 12: 1.4, 13: 1.4, 14: 3.4, 15: 3.6, 16: 3.8, 17: 3.4, 18: 3.4, 19: 3.8, 20: 4.6, 21: 0.7, 22: 0.6, 23: 0.8, 24: 3.4 };
const DROP = { 1: 2, 3: 3, 14: 35, 15: 36, 16: 37, 17: 38, 18: 34, 19: 32, 20: 33 }; /* العشب بيدّي تراب */
const ORE_REQ = { 14: 2, 15: 2, 16: 3, 17: 3, 18: 3, 19: 3, 20: 4 };
const rh = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
const ORE_BAND = [[15, 8, 26, 0.030], [14, 4, 22, 0.020], [18, 3, 18, 0.010], [17, 1, 15, 0.012], [16, 2, 13, 0.009], [19, 1, 12, 0.006], [20, 1, 10, 0.005]];
/* خبرة لكل بلوك بيتكسر */
const XP_BLK = { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 9: 1, 11: 1, 13: 1, 14: 2, 15: 2, 16: 3, 17: 3, 18: 3, 19: 5, 20: 7, 21: 1, 22: 1, 24: 2 };
const HOT = [1, 2, 3, 4, 6, 7, 9, 8, 10];

/* ---------- عالم ---------- */
const blocks = new Uint8Array(W * D * H);
const idx = (x, y, z) => (y * D + z) * W + x;
const inB = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < W && y < H && z < D;
const get = (x, y, z) => (inB(x, y, z) ? blocks[idx(x, y, z)] : (y < 0 ? 3 : AIR));
const set = (x, y, z, t) => { if (inB(x, y, z)) blocks[idx(x, y, z)] = t; };
function hash(x, y) { let h = x * 374761393 + y * 668265263; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function height(x, z) {
  const n = vnoise(x / 28, z / 28) * 0.6 + vnoise(x / 11, z / 11) * 0.3 + vnoise(x / 5, z / 5) * 0.1;
  let h = 5 + n * 16;
  /* الجزيرة بتهبط تحت مستوى البحر عند الحواف، فالشط بيروح للميّة */
  const e = Math.min(x, z, W - 1 - x, D - 1 - z);
  const edge = Math.max(0, Math.min(1, (e - 1) / 10));
  h = (SEA - 3) + (h - (SEA - 3)) * (0.06 + 0.94 * edge);
  return Math.max(2, Math.min(H - 8, Math.floor(h)));
}
function treeAt(x, z, h) {
  /* بلوط أو بياض */
  const birch = hash(x * 3 + 7, z * 5 + 11) > 0.58;
  const log = birch ? 13 : 4;
  const th = (birch ? 5 : 4) + Math.floor(hash(x + 3, z + 9) * 3);
  for (let y = 1; y <= th; y++) set(x, h + y, z, log);
  /* تاج أكثف على تلات طبقات */
  for (let dy = th - 2; dy <= th + 1; dy++) {
    const r = dy <= th - 1 ? 2 : 1;
    for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
      if (r === 2 && Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
      if (dy === th + 1 && Math.abs(dx) + Math.abs(dz) > 1) continue;
      if (hash(x + dx * 7 + dy * 3, z + dz * 11) < 0.1) continue;
      if (get(x + dx, h + dy, z + dz) === AIR) set(x + dx, h + dy, z + dz, 5);
    }
  }
  if (birch) set(x, h + th + 2, z, 5);
}
const treeSpots = [];
function treeNear(x, z) {
  for (const s of treeSpots) if (Math.abs(s[0] - x) <= 4 && Math.abs(s[1] - z) <= 4) return true;
  return false;
}
function generate() {
  blocks.fill(0); treeSpots.length = 0;
  for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) {
    const h = height(x, z);
    const beach = h <= SEA + 1;
    for (let y = 0; y <= h; y++) {
      let t = 3;
      if (y === h) t = beach ? 6 : (h > 19 ? 11 : 1);
      if (y === h && beach && hash(x * 5 + 3, z * 11 + 7) > 0.74) t = 22;
      else if (y > h - 3) t = beach ? 6 : 2;
      else if (h <= SEA + 3 && y > h - 5) t = 6;
      if (t === 3 && y < h - 3 && y > 1) {
        for (let bi = 0; bi < ORE_BAND.length; bi++) {
          const b = ORE_BAND[bi];
          if (y >= b[1] && y <= b[2] && rh(x + b[0] * 17.3, z * 1.7 + y * 3.1 + b[0] * 5.7) < b[3]) { t = b[0]; break; }
        }
        if (t === 3 && y > h - 6 && hash(x * 13 + z * 29, y * 7 + 3) > 0.94) t = 21;
      }
      set(x, y, z, t);
    }
    /* أشجار */
    if (h > SEA + 1 && h < 18 && hash(x * 7, z * 13) > 0.982 && Math.hypot(x - W / 2, z - D / 2) > 9 && x > 3 && z > 3 && x < W - 4 && z < D - 4 && !treeNear(x, z)) { treeAt(x, z, h); treeSpots.push([x, z]); }
  }
}
function loadEdits() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE) || 'null');
    if (!s || s.v !== 1) return;
    for (const e of s.e) set(e[0], e[1], e[2], e[3]);
    return s;
  } catch (e) {}
}
const edits = new Map();
function seedEdits() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE) || 'null');
    if (s && s.v === 1) s.e.forEach(e => edits.set(e[0] + ',' + e[1] + ',' + e[2], e));
  } catch (e) {}
}
let saveT = 0;
function saveSoon() { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(SAVE, JSON.stringify({ v: 1, e: [...edits.values()] })); } catch (e) {} }, 600); }

generate(); seedEdits(); loadEdits();
function plantTree(x, z) { const h = height(x, z); if (h > SEA + 1) treeAt(x, z, h); }
function loadWorld(mode) {
  MODE = mode; SAVE = mode === 'surv' ? SAVE_SURV : SAVE_FREE;
  clearDrops(); edits.clear(); generate();
  if (mode === 'surv') [[8, 6], [-9, 3], [4, -10], [-5, -9], [11, -4]].forEach(o => plantTree(W / 2 + o[0], D / 2 + o[1]));
  seedEdits(); loadEdits();
}


/* ---------- تكستشرات (بتتولّد بالكود، بكسل 16×16، من غير ملفات) ---------- */
const TS = 16, AT = 8;
const atlasCv = document.createElement('canvas'); atlasCv.width = atlasCv.height = TS * AT;
const actx = atlasCv.getContext('2d');
function tile(i, fn) {
  const ox = (i % AT) * TS, oy = Math.floor(i / AT) * TS;
  const img = actx.createImageData(TS, TS);
  for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
    const c = fn(x, y, hash(x + i * 31, y * 7 + i), hash(x * 3 + i * 5, y + 90 + i));
    const k = (y * TS + x) * 4; img.data[k] = c[0]; img.data[k + 1] = c[1]; img.data[k + 2] = c[2]; img.data[k + 3] = c[3] == null ? 255 : c[3];
  }
  actx.putImageData(img, ox, oy);
}
const mix = (c, m) => [c[0] * m, c[1] * m, c[2] * m];
const dirtC = (n) => mix([138, 92, 56], 0.85 + n * 0.3);
const stoneC = (n) => mix([128, 130, 138], 0.8 + n * 0.35);
tile(0, (x, y, n) => mix([96, 176, 62], 0.82 + n * 0.36));
tile(1, (x, y, n, m) => y < 3 + (m > 0.6 ? 1 : 0) ? mix([96, 176, 62], 0.82 + n * 0.36) : dirtC(n));
tile(2, (x, y, n) => dirtC(n));
tile(3, (x, y, n, m) => (m > 0.9 ? mix([80, 82, 90], 1) : stoneC(n)));
tile(4, (x, y, n) => mix([107, 74, 42], (x % 4 === 0 ? 0.75 : 1) * (0.9 + n * 0.2)));
tile(5, (x, y, n) => { const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)); return mix(d > 6 ? [90, 62, 34] : ((d | 0) % 2 ? [168, 130, 78] : [140, 104, 60]), 0.92 + n * 0.16); });
tile(6, (x, y, n, m) => m > 0.78 ? [30, 80, 38] : mix([52, 150, 62], 0.7 + n * 0.5));
tile(7, (x, y, n) => mix([222, 204, 140], 0.88 + n * 0.2));
tile(8, (x, y, n) => { const l = y % 4 === 3; return mix(l ? [120, 80, 40] : [198, 149, 79], 0.9 + n * 0.2); });
tile(9, (x, y) => { const e = x === 0 || y === 0 || x === 15 || y === 15; const g = (x + y === 5 || x + y === 6 || x + y === 11); return e ? [230, 250, 255, 255] : g ? [255, 255, 255, 150] : [160, 232, 255, 70]; });
tile(10, (x, y, n) => { const row = (y / 4) | 0, mort = y % 4 === 3 || (x + (row % 2 ? 4 : 0)) % 8 === 7; return mort ? mix([190, 190, 185], 0.9 + n * 0.1) : mix([176, 82, 58], 0.85 + n * 0.3); });
tile(11, (x, y, n) => { const e = x === 0 || y === 0 || x === 15 || y === 15 || x === 8 || y === 8; return e ? [160, 255, 255] : mix([0, 212, 232], 0.85 + n * 0.25); });
tile(12, (x, y, n) => mix([240, 246, 255], 0.9 + n * 0.1));
tile(13, (x, y, n, m) => y < 4 + (m > 0.6 ? 1 : 0) ? mix([240, 246, 255], 0.9 + n * 0.1) : dirtC(n));
tile(14, (x, y, n) => { const l = x === 0 || y === 0 || x === 15 || y === 15 || x === 7 || y === 7 || x === 8 || y === 8; return l ? [90, 58, 30] : mix([198, 149, 79], 0.9 + n * 0.2); });
tile(15, (x, y, n) => { const wood = mix([198, 149, 79], 0.9 + n * 0.2); if (y < 3) return [90, 58, 30]; if ((x > 2 && x < 6 && y > 5 && y < 13) || (x > 9 && x < 13 && y > 5 && y < 11)) return [60, 62, 70]; return wood; });
const CLEAR = [0, 0, 0, 0];
/* زهرة حمرا (١٦) */
tile(16, (x, y) => {
  if ((x === 7 || x === 8) && y >= 7) return [58, 122, 48];
  if ((x === 5 && y === 10) || (x === 10 && y === 11)) return [58, 122, 48];
  const d = Math.hypot(x - 7.5, (y - 4) * 1.15);
  if (d < 3.2) return d < 1.5 ? [250, 214, 88] : [206, 34, 40];
  return CLEAR;
});
/* زهرة صفرا (١٧) */
tile(17, (x, y) => {
  if ((x === 7 || x === 8) && y >= 7) return [58, 122, 48];
  if ((x === 5 && y === 11) || (x === 10 && y === 10)) return [58, 122, 48];
  const d = Math.hypot(x - 7.5, (y - 4) * 1.15);
  if (d < 3.2) return d < 1.5 ? [176, 122, 24] : [244, 208, 52];
  return CLEAR;
});
/* نجيل طويل (١٨) */
tile(18, (x, y) => {
  const b = (x === 2 && y > 6) || (x === 4 && y > 3) || (x === 6 && y > 7) || (x === 8 && y > 2) || (x === 10 && y > 5) || (x === 12 && y > 4) || (x === 13 && y > 8) || (x === 7 && y > 9);
  if (!b) return CLEAR;
  const t = y / 15;
  return [Math.round(74 + t * 66), Math.round(136 + t * 74), Math.round(48 + t * 44)];
});
/* نجيل قصير (١٩) */
tile(19, (x, y) => {
  const b = (x === 4 && y > 9) || (x === 6 && y > 8) || (x === 8 && y > 10) || (x === 10 && y > 9) || (x === 12 && y > 11);
  if (!b) return CLEAR;
  const t = y / 15;
  return [Math.round(80 + t * 56), Math.round(142 + t * 62), Math.round(52 + t * 38)];
});
/* زهرة زرقا (٢٠) */
tile(20, (x, y) => {
  if ((x === 7 || x === 8) && y >= 8) return [58, 122, 48];
  const d = Math.hypot(x - 7.5, (y - 5) * 1.2);
  if (d < 2.4) return d < 1.1 ? [240, 236, 190] : [86, 110, 226];
  return CLEAR;
});
/* جذع بياض (٢١) */
tile(21, (x, y, nn, m) => {
  const band = y % 8 === 0;
  if (m > 0.84 || (m > 0.7 && (x + y) % 5 === 0)) return mix([64, 58, 52], 0.9 + nn * 0.3);
  return mix([226, 222, 206], (band ? 0.9 : 1) * (0.93 + nn * 0.14));
});
/* قمة البياض (٢٢) */
tile(22, (x, y, nn) => {
  const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
  return mix(d > 6.5 ? [188, 182, 166] : ((d | 0) % 2 ? [232, 228, 214] : [212, 206, 190]), 0.95 + nn * 0.1);
});
/* خام حديد (٢٣) */
tile(23, (x, y, n, m) => {
  const ore = (Math.hypot(x - 4, y - 4) < 2.3) || (Math.hypot(x - 11, y - 6) < 2) || (Math.hypot(x - 6, y - 11) < 2.1) || (Math.hypot(x - 12, y - 12) < 1.6);
  return ore ? mix([206, 160, 116], 0.85 + n * 0.3) : stoneC(n);
});
/* خام نحاس (٢٤) */
tile(24, (x, y, n, m) => { const o = (Math.hypot(x - 4, y - 4) < 2.2) || (Math.hypot(x - 11, y - 7) < 2.1) || (Math.hypot(x - 6, y - 12) < 1.9) || (Math.hypot(x - 12, y - 12) < 1.5); return o ? mix([206, 120, 62], 0.85 + n * 0.3) : stoneC(n); });
/* خام دهب (٢٥) */
tile(25, (x, y, n) => { const o = (Math.hypot(x - 4, y - 5) < 2.2) || (Math.hypot(x - 11, y - 4) < 1.9) || (Math.hypot(x - 7, y - 11) < 2.2) || (Math.hypot(x - 12, y - 12) < 1.5); return o ? mix([240, 200, 60], 0.85 + n * 0.3) : stoneC(n); });
/* خام ردستون (٢٦) */
tile(26, (x, y, n) => { const o = (Math.hypot(x - 3, y - 5) < 1.9) || (Math.hypot(x - 10, y - 3) < 1.8) || (Math.hypot(x - 6, y - 11) < 2.1) || (Math.hypot(x - 12, y - 9) < 1.8); return o ? mix([200, 40, 44], 0.85 + n * 0.35) : stoneC(n); });
/* خام لازورد (٢٧) */
tile(27, (x, y, n) => { const o = (Math.hypot(x - 5, y - 4) < 2) || (Math.hypot(x - 11, y - 6) < 1.9) || (Math.hypot(x - 5, y - 11) < 1.8) || (Math.hypot(x - 12, y - 12) < 1.6); return o ? mix([56, 96, 220], 0.85 + n * 0.3) : stoneC(n); });
/* خام زمرد (٢٨) */
tile(28, (x, y, n) => { const o = (Math.hypot(x - 5, y - 5) < 1.9) || (Math.hypot(x - 11, y - 9) < 1.8) || (Math.hypot(x - 8, y - 12) < 1.5); return o ? mix([48, 190, 110], 0.85 + n * 0.3) : stoneC(n); });
/* خام ألماس (٢٩) */
tile(29, (x, y, n) => { const o = (Math.hypot(x - 5, y - 4) < 1.9) || (Math.hypot(x - 11, y - 8) < 1.9) || (Math.hypot(x - 7, y - 12) < 1.5); return o ? mix([120, 240, 245], 0.85 + n * 0.25) : stoneC(n); });
/* زلط (٣٠) */
tile(30, (x, y, n, m) => { const p = ((x + y) % 5 === 0) || m > 0.86; return mix(p ? [128, 126, 120] : [150, 148, 142], 0.8 + n * 0.4); });
/* طين (٣١) */
tile(31, (x, y, n) => mix([158, 158, 172], 0.9 + n * 0.18));
/* صوف (٣٢) */
tile(32, (x, y, n, m) => { const k = (x % 3 === 0 && y % 3 === 1) || m > 0.9; return mix(k ? [226, 226, 232] : [244, 244, 250], 0.94 + n * 0.1); });
/* طاولة سحر: الوش (٣٣) */
tile(33, (x, y, n, m) => {
  const rim = x === 0 || y === 0 || x === 15 || y === 15;
  if (rim) return mix([62, 48, 104], 0.9 + n * 0.2);
  const dot = (Math.hypot(x - 4.5, y - 4.5) < 1.35) || (Math.hypot(x - 11.5, y - 5) < 1.15) || (Math.hypot(x - 7, y - 11.5) < 1.25);
  return dot ? mix([92, 152, 250], 0.9 + n * 0.25) : mix([40, 32, 68], 0.86 + m * 0.28);
});
/* طاولة سحر: الجنب (٣٤) */
tile(34, (x, y, n, m) => {
  if (y < 3) return mix([66, 50, 106], 0.9 + n * 0.2);
  if (y > 12) return mix([30, 24, 48], 0.9 + n * 0.2);
  const rune = (x % 5 === 2 && y % 4 === 1) || (x === 7 && y > 4 && y < 12) || (x === 9 && y > 5 && y < 11);
  return rune ? mix([0, 200, 232], 0.85 + m * 0.3) : mix([46, 36, 76], 0.88 + n * 0.24);
});
const atlasTex = new THREE.CanvasTexture(atlasCv);
atlasTex.magFilter = THREE.NearestFilter; atlasTex.minFilter = THREE.NearestFilter; atlasTex.generateMipmaps = false;
atlasTex.colorSpace = THREE.SRGBColorSpace;
function tileUV(i) { const u0 = (i % AT) / AT, v1 = 1 - Math.floor(i / AT) / AT, e = 0.002; return [u0 + e, v1 - 1 / AT + e, u0 + 1 / AT - e, v1 - e]; }
function tileURL(i) { const c = document.createElement('canvas'); c.width = c.height = TS; c.getContext('2d').drawImage(atlasCv, (i % AT) * TS, Math.floor(i / AT) * TS, TS, TS, 0, 0, TS, TS); return c.toDataURL(); }

/* ---------- three ---------- */
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, matchMedia('(hover:none)').matches ? 1.25 : 1.5));
const scene = new THREE.Scene();
const SKY = 0x8fd0ff;
scene.background = new THREE.Color(SKY);
scene.fog = new THREE.Fog(SKY, 30, 78);
const camera = new THREE.PerspectiveCamera(72, 1, 0.1, 200);
camera.rotation.order = 'YXZ';
const mat = new THREE.MeshBasicMaterial({ vertexColors: true, map: atlasTex });
const dropMat = new THREE.MeshBasicMaterial({ map: atlasTex });
const glassMat = new THREE.MeshBasicMaterial({ vertexColors: true, map: atlasTex, transparent: true, depthWrite: false });
const plantMat = new THREE.MeshBasicMaterial({ vertexColors: true, map: atlasTex, alphaTest: 0.5, side: THREE.DoubleSide });
/* تكستشر الميّة: تموّجات بتتكرر من غير لحام */
const waterTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d');
  const img = g.createImageData(32, 32);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const a = Math.sin(x * 2 * Math.PI / 32), b = Math.sin(y * 4 * Math.PI / 32), d = Math.sin((x + y) * 2 * Math.PI / 32);
    const v = 0.9 + 0.055 * a * b + 0.045 * d, k = (y * 32 + x) * 4;
    img.data[k] = 210 * v; img.data[k + 1] = 240 * v; img.data[k + 2] = 250 * v; img.data[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const waterMat = new THREE.MeshBasicMaterial({ vertexColors: true, map: waterTex, transparent: true, opacity: 0.86, depthWrite: false });
const seaTex = waterTex.clone(); seaTex.needsUpdate = true; seaTex.repeat.set(12, 12);
const seaMat = new THREE.MeshBasicMaterial({ map: seaTex, color: 0x2a6fc4, transparent: true, opacity: 0.95, depthWrite: false });
const chunks = new Map();
const FACES = [
  { d: [1, 0, 0], s: 0.82, v: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]] },
  { d: [-1, 0, 0], s: 0.82, v: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]] },
  { d: [0, 1, 0], s: 1.0, v: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]] },
  { d: [0, -1, 0], s: 0.55, v: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
  { d: [0, 0, 1], s: 0.7, v: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] },
  { d: [0, 0, -1], s: 0.7, v: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]] }
];
const col = new THREE.Color();
const PLANT_H = { 16: 0.72, 17: 0.8, 18: 0.9, 19: 0.55, 20: 0.6 };
function plantAt(x, z) {
  const h = hash(x * 13 + 5, z * 17 + 3);
  if (h > 0.9) return 18;    /* نجيل طويل */
  if (h > 0.8) return 19;    /* نجيل قصير */
  if (h > 0.775) return 16;  /* زهرة حمرا */
  if (h > 0.755) return 17;  /* زهرة صفرا */
  if (h > 0.745) return 20;  /* زهرة زرقا */
  return 0;
}
function build(cx, cz) {
  const key = cx + ',' + cz;
  const old = chunks.get(key);
  if (old) { for (const m of old) { scene.remove(m); m.geometry.dispose(); } }
  const out = [{ p: [], c: [], u: [], i: [], glass: false }, { p: [], c: [], u: [], i: [], glass: true }, { p: [], c: [], u: [], i: [], glass: false }, { p: [], c: [], u: [], i: [], glass: false }];
  for (let y = 0; y < H; y++) for (let z = cz * CS; z < cz * CS + CS; z++) for (let x = cx * CS; x < cx * CS + CS; x++) {
    const t = blocks[idx(x, y, z)];
    if (!t) continue;
    const T = TYPES[t];
    const o = out[T.glass ? 1 : 0];
    for (let f = 0; f < 6; f++) {
      const F = FACES[f];
      const n = get(x + F.d[0], y + F.d[1], z + F.d[2]);
      if (n && (T.glass || !TYPES[n].glass)) continue;
      const uv = tileUV(T.t[f === 2 ? 0 : f === 3 ? 2 : 1]);
      const j = 0.97 + hash(x * 31 + f, y * 17 + z * 3) * 0.06;
      const sh = Math.min(1, F.s * j * (T.glow ? 1.25 : 1));
      const bi = o.p.length / 3;
      for (let q = 0; q < 4; q++) {
        const v = F.v[q];
        o.p.push(x + v[0], y + v[1], z + v[2]);
        o.c.push(sh, sh, sh);
        o.u.push(q === 0 || q === 3 ? uv[0] : uv[2], q < 2 ? uv[1] : uv[3]);
      }
      o.i.push(bi, bi + 1, bi + 2, bi, bi + 2, bi + 3);
    }
  }
  /* نباتات وميّة: لكل عمود */
  const pl = out[2], wt = out[3];
  for (let z = cz * CS; z < cz * CS + CS; z++) for (let x = cx * CS; x < cx * CS + CS; x++) {
    let hy = H - 1;
    while (hy > 0 && blocks[idx(x, hy, z)] === AIR) hy--;
    const top = blocks[idx(x, hy, z)];
    if (hy < SEA) {
      /* لون الميّة حسب العمق */
      const dp = Math.min(1, (SEA - hy - 1) / 4);
      const cr = 0.36 - 0.28 * dp, cg = 0.66 - 0.3 * dp, cb = 0.8 - 0.12 * dp;
      const wy = SEA + 0.85, b0 = wt.p.length / 3;
      wt.p.push(x, wy, z, x + 1, wy, z, x + 1, wy, z + 1, x, wy, z + 1);
      for (let q = 0; q < 4; q++) wt.c.push(cr, cg, cb);
      wt.u.push(x / 6, z / 6, (x + 1) / 6, z / 6, (x + 1) / 6, (z + 1) / 6, x / 6, (z + 1) / 6);
      wt.i.push(b0, b0 + 1, b0 + 2, b0, b0 + 2, b0 + 3);
    } else if (top === 1 && get(x, hy + 1, z) === AIR) {
      const pt = plantAt(x, z);
      if (!pt) continue;
      const hh = PLANT_H[pt], j = hash(x * 5 + 1, z * 9 + 7);
      const ox = x + 0.5 + (j - 0.5) * 0.34, oz = z + 0.5 + (hash(z * 5 + 2, x * 9 + 4) - 0.5) * 0.34;
      const uv = tileUV(pt), sh = 0.9 + j * 0.16, w2 = 0.44, b0 = pl.p.length / 3;
      for (let sd = 0; sd < 2; sd++) {
        const a = sd ? Math.PI / 2 : 0, dx = Math.cos(a) * w2, dz = Math.sin(a) * w2, q0 = b0 + sd * 4;
        pl.p.push(ox - dx, hy + 1, oz - dz, ox + dx, hy + 1, oz + dz, ox + dx, hy + 1 + hh, oz + dz, ox - dx, hy + 1 + hh, oz - dz);
        for (let q = 0; q < 4; q++) pl.c.push(sh, sh, sh);
        pl.u.push(uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]);
        pl.i.push(q0, q0 + 1, q0 + 2, q0, q0 + 2, q0 + 3);
      }
    }
  }
  const meshes = [];
  for (let i = 0; i < out.length; i++) {
    const o = out[i];
    if (!o.i.length) continue;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(o.u, 2));
    g.setIndex(o.i);
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, i === 1 ? glassMat : i === 2 ? plantMat : i === 3 ? waterMat : mat);
    if (i >= 2) m.renderOrder = i === 2 ? 2 : 1;
    scene.add(m); meshes.push(m);
  }
  chunks.set(key, meshes);
}
const NCX = W / CS, NCZ = D / CS;
function buildAll() { for (let cx = 0; cx < NCX; cx++) for (let cz = 0; cz < NCZ; cz++) build(cx, cz); }
function dirty(x, z) {
  const cx = Math.floor(x / CS), cz = Math.floor(z / CS);
  build(cx, cz);
  const lx = x - cx * CS, lz = z - cz * CS;
  if (lx === 0 && cx > 0) build(cx - 1, cz);
  if (lx === CS - 1 && cx < NCX - 1) build(cx + 1, cz);
  if (lz === 0 && cz > 0) build(cx, cz - 1);
  if (lz === CS - 1 && cz < NCZ - 1) build(cx, cz + 1);
}
buildAll();

/* بحر بعيد حوالين الجزيرة: بيكمّل الميّة لحد الأفق */
const SEA_Y = SEA + 0.83, SB = 260;
function seaStrip(w, d, x, z) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), seaMat);
  m.rotation.x = -Math.PI / 2; m.position.set(x, SEA_Y, z); m.renderOrder = 1; scene.add(m);
}
seaStrip(SB, D + SB * 2, -SB / 2, D / 2);
seaStrip(SB, D + SB * 2, W + SB / 2, D / 2);
seaStrip(W, SB, W / 2, -SB / 2);
seaStrip(W, SB, W / 2, D + SB / 2);

/* سما متدرّجة */
const skyTex = (() => {
  const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, 64);
  grd.addColorStop(0, '#cfe4ff'); grd.addColorStop(0.55, '#e8f4ff'); grd.addColorStop(1, '#ffffff');
  g.fillStyle = grd; g.fillRect(0, 0, 4, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, depthWrite: false, fog: false });
const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(150, 24, 16), skyMat);
skyMesh.renderOrder = -2; scene.add(skyMesh);

/* نجوم بالليل */
const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 1.7, transparent: true, opacity: 0, depthWrite: false, fog: false });
(function () {
  const N = 460, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const u = Math.random() * 6.283, v = 0.04 + Math.random() * 0.62, r = 138;
    const y = Math.cos(v * Math.PI) * r, rr = Math.sin(v * Math.PI) * r;
    pos[i * 3] = Math.cos(u) * rr; pos[i * 3 + 1] = Math.abs(y) + 4; pos[i * 3 + 2] = Math.sin(u) * rr;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(g, starMat));
})();

/* سحاب مكعّب */
const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false, fog: false });
const clouds = (() => {
  const CELL = 10, N = 26, y = 50, TH = 4, pos = [], idx = []; let k = 0;
  const ox = W / 2 - N * CELL / 2, oz = D / 2 - N * CELL / 2;
  const on = (i, j) => {
    if (i < 0 || j < 0 || i >= N || j >= N) return false;
    return (vnoise(i * 0.24, j * 0.24) * 0.62 + vnoise(i * 0.52 + 40, j * 0.52 + 80) * 0.38) >= 0.56;
  };
  const quad = (a, b, c, d) => { pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2]); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); k += 4; };
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    if (!on(i, j)) continue;
    const x0 = ox + i * CELL, x1 = x0 + CELL, z0 = oz + j * CELL, z1 = z0 + CELL, y0 = y, y1 = y + TH;
    quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
    quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
    if (!on(i - 1, j)) quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    if (!on(i + 1, j)) quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
    if (!on(i, j - 1)) quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    if (!on(i, j + 1)) quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, cloudMat); m.renderOrder = -1; scene.add(m); return m;
})();

/* ---------- إيد اللاعب والبلوك اللي في إيده ---------- */
const handScene = new THREE.Scene();
const handCam = new THREE.PerspectiveCamera(72, 1, 0.01, 4);
const handRoot = new THREE.Group(); handScene.add(handRoot);
const armMat = new THREE.MeshBasicMaterial({ color: 0xd6a06a });
const sleeveMat = new THREE.MeshBasicMaterial({ color: 0x22202c });
const armMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.5), armMat);
armMesh.position.set(0, 0, 0.3); handRoot.add(armMesh);
const sleeveMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.26), sleeveMat);
sleeveMesh.position.set(0, 0, 0.52); handRoot.add(sleeveMesh);
const handBlockMat = new THREE.MeshBasicMaterial({ map: atlasTex });
const handBlock = new THREE.Mesh(new THREE.BufferGeometry(), handBlockMat);
handBlock.position.set(0, 0.02, -0.14); handRoot.add(handBlock);
function blockCubeGeo(t) {
  const T = TYPES[t], pos = [], uv = [], idx = []; let k = 0;
  for (let f = 0; f < 6; f++) {
    const F = FACES[f], u = tileUV(T.t[f === 2 ? 0 : f === 3 ? 2 : 1]);
    for (let q = 0; q < 4; q++) {
      const v = F.v[q];
      pos.push((v[0] - 0.5) * 0.32, (v[1] - 0.5) * 0.32, (v[2] - 0.5) * 0.32);
      uv.push(q === 0 || q === 3 ? u[0] : u[2], q < 2 ? u[1] : u[3]);
    }
    idx.push(k, k + 1, k + 2, k, k + 2, k + 3); k += 4;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); return g;
}
let handType = -1, swing = 0, bobT = 0;
function handSwing() { swing = 1; }
function syncHand() {
  const t = (MODE === 'free' ? HOT[sel] : SLOTS[sel]) || 0;
  if (t === handType) return;
  handType = t;
  handBlock.geometry.dispose();
  const bt = TYPES[t] ? t : 0;
  handBlock.geometry = blockCubeGeo(bt || 1);
  handBlock.visible = !!bt;
}

/* مؤشر الهدف */
const hl = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.002, 1.002, 1.002)), new THREE.LineBasicMaterial({ color: 0x000000 }));
hl.visible = false; scene.add(hl);

/* ---------- لاعب ---------- */
const P = { x: W / 2 + .5, y: 0, z: D / 2 + .5, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: -0.15, ground: false, fly: false };
P.y = height(Math.floor(P.x), Math.floor(P.z)) + 3;
const RW = 0.3, PH = 1.8, EYE = 1.62;
function solid(x, y, z) { const t = get(Math.floor(x), Math.floor(y), Math.floor(z)); return t !== AIR; }
function collides(px, py, pz) {
  for (let dx = -RW; dx <= RW; dx += RW) for (let dz = -RW; dz <= RW; dz += RW) for (let dy = 0.01; dy <= PH; dy += 0.8) if (solid(px + dx, py + dy, pz + dz)) return true;
  if (solid(px - RW, py + PH - 0.01, pz - RW) || solid(px + RW, py + PH - 0.01, pz + RW)) return true;
  return false;
}
let stepAcc = 0, wasGround = true, lastVy = 0;
function step(dt) {
  const k = keys;
  let fx = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + joy.x;
  let fz = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0) + joy.y;
  const len = Math.hypot(fx, fz); if (len > 1) { fx /= len; fz /= len; }
  const sp = P.fly ? 9 : 4.6;
  const sy = Math.sin(P.yaw), cy = Math.cos(P.yaw);
  const tx = (fx * cy + fz * sy) * sp, tz = (-fx * sy + fz * cy) * sp;
  P.vx += (tx - P.vx) * Math.min(1, dt * 12); P.vz += (tz - P.vz) * Math.min(1, dt * 12);
  if (P.fly) {
    const up = (k.Space || jumpHeld ? 1 : 0) - (k.ShiftLeft ? 1 : 0);
    P.vy += (up * 8 - P.vy) * Math.min(1, dt * 10);
  } else {
    P.vy -= 26 * dt; if (P.vy < -40) P.vy = -40;
    if ((k.Space || jumpHeld) && P.ground) { P.vy = 8.2; P.ground = false; }
  }
  stepAcc += Math.hypot(P.vx, P.vz) * dt * (P.ground && !P.fly ? 1 : 0);
  if (stepAcc > 2.1) { stepAcc = 0; SND.step(); }
  if (P.ground && !wasGround && lastVy < -9) SND.land();
  wasGround = P.ground; lastVy = P.vy;
  let nx = P.x + P.vx * dt; if (!collides(nx, P.y, P.z)) P.x = nx; else P.vx = 0;
  let nz = P.z + P.vz * dt; if (!collides(P.x, P.y, nz)) P.z = nz; else P.vz = 0;
  let ny = P.y + P.vy * dt;
  if (!collides(P.x, ny, P.z)) { P.y = ny; P.ground = false; }
  else { if (P.vy < 0) P.ground = true; P.vy = 0; }
  if (P.y < -10) { P.y = height(Math.floor(W / 2), Math.floor(D / 2)) + 3; P.x = W / 2 + .5; P.z = D / 2 + .5; P.vy = 0; }
  P.x = Math.max(0.5, Math.min(W - 0.5, P.x)); P.z = Math.max(0.5, Math.min(D - 0.5, P.z));
}


/* ---------- صوت (WebAudio متولّد بالكود، من غير ملفات) ---------- */
const SND = (() => {
  let ac = null, master = null, amb = null, muted = localStorage.getItem('volthub.blockworld.mute') === '1';
  let sfxV = 0.8, musV = 0.55;
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = ac.createGain(); master.gain.value = muted ? 0 : sfxV; master.connect(ac.destination);
    startAmbient();
  }
  function noiseBuf(d) { const b = ac.createBuffer(1, Math.max(1, ac.sampleRate * d | 0), ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; return b; }
  function burst(freq, q, dur, vol, type) {
    if (!ac || muted) return;
    const s = ac.createBufferSource(); s.buffer = noiseBuf(dur);
    const f = ac.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    const g = ac.createGain(); g.gain.setValueAtTime(vol, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start();
  }
  function tone(freq, dur, vol, type, slide) {
    if (!ac || muted) return;
    const o = ac.createOscillator(); o.type = type || 'sine'; o.frequency.setValueAtTime(freq, ac.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, ac.currentTime + dur);
    const g = ac.createGain(); g.gain.setValueAtTime(vol, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.connect(g); g.connect(master); o.start(); o.stop(ac.currentTime + dur);
  }
  function startAmbient() {
    /* بساط هادي: تلات نغمات منخفضة بتتحرك ببطء + هوا خفيف */
    amb = ac.createGain(); amb.gain.value = 0.12 * musV; amb.connect(master);
    [110, 164.8, 220.5].forEach((f, i) => {
      const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 0.05 + i * 0.03; lg.gain.value = 0.5; l.connect(lg);
      const g = ac.createGain(); g.gain.value = 0.5; lg.connect(g.gain); o.connect(g); g.connect(amb); o.start(); l.start();
    });
    const w = ac.createBufferSource(); w.buffer = noiseBuf(4); w.loop = true;
    const wf = ac.createBiquadFilter(); wf.type = 'lowpass'; wf.frequency.value = 380;
    const wg = ac.createGain(); wg.gain.value = 0.35; w.connect(wf); wf.connect(wg); wg.connect(amb); w.start();
  }
  return {
    init,
    get muted() { return muted; },
    toggle() { muted = !muted; localStorage.setItem('volthub.blockworld.mute', muted ? '1' : '0'); if (master) master.gain.value = muted ? 0 : sfxV; return muted; },
    setSfx(v) { sfxV = Math.max(0, Math.min(1, v)); if (master) master.gain.value = muted ? 0 : sfxV; },
    setMusic(v) { musV = Math.max(0, Math.min(1, v)); if (amb) amb.gain.value = 0.12 * musV; },
    brk() { burst(900, 0.8, 0.16, 0.5); tone(140, 0.1, 0.25, 'triangle', 60); },
    place() { tone(200, 0.09, 0.35, 'square', 120); burst(1800, 1.2, 0.05, 0.12); },
    step() { burst(260 + Math.random() * 120, 0.9, 0.07, 0.16, 'lowpass'); },
    land() { burst(180, 0.7, 0.14, 0.3, 'lowpass'); },
    pick() { tone(660, 0.08, 0.2, 'sine', 990); },
    hurt() { tone(160, 0.2, 0.4, 'sawtooth', 70); },
    ping() { tone(520, 0.12, 0.25, 'triangle', 780); }
  };
})();

/* ---------- تحكم ---------- */
const keys = {}; let jumpHeld = false; const joy = { x: 0, y: 0 };
let sel = 0, playing = false;
const menu = document.getElementById('menu');
const touchUI = matchMedia('(pointer:coarse)').matches && !matchMedia('(hover:hover)').matches;
if (touchUI) document.getElementById('touch').hidden = false;
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.code === 'KeyF') P.fly = !P.fly;
  if (e.code.startsWith('Digit')) { const n = +e.code.slice(5) - 1; if (n >= 0 && n < hb.children.length) pick(n); }
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
});
addEventListener('keyup', e => { keys[e.code] = false; });
const muteBtn = document.getElementById('mute');
const syncMute = () => { muteBtn.textContent = ''; muteBtn.style.backgroundImage = 'url(' + pxIcon(SND.muted ? 'mute' : 'sound') + ')'; };
syncMute();
muteBtn.addEventListener('pointerdown', e => { e.stopPropagation(); SND.init(); SND.toggle(); syncMute(); });
addEventListener('keydown', e => { if (e.code === 'KeyM') { SND.init(); SND.toggle(); syncMute(); } });
addEventListener('wheel', e => { if (!playing) return; const n = hb.children.length; pick((sel + (e.deltaY > 0 ? 1 : n - 1)) % n); }, { passive: true });
function look(dx, dy, s) { const k = s * (SET.sens / 100); P.yaw -= dx * k; P.pitch = Math.max(-1.55, Math.min(1.55, P.pitch - dy * k)); }
addEventListener('mousemove', e => { if (document.pointerLockElement === canvas) look(e.movementX, e.movementY, 0.0024); });
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('mousedown', e => {
  if (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) return;
  if (document.pointerLockElement !== canvas) { if (playing && canvas.requestPointerLock) canvas.requestPointerLock(); return; }
  if (e.button === 0) leftDown(); else if (e.button === 2) doPlace();
});
addEventListener('mouseup', e => { if (e.button === 0) leftUp(); });
document.addEventListener('pointerlockchange', () => { if (!touchUI && document.pointerLockElement !== canvas && playing && !invOpen && !panelOpen) { playing = false; menu.classList.remove('hide'); document.getElementById(MODE === 'surv' ? 'playSurv' : 'play').textContent = 'كمّل'; } });
let started = false;
const MT0 = document.getElementById('mtext').textContent;
function startGame(mode) {
  SND.init(); document.getElementById('mtitle').textContent = 'عالم المكعبات'; document.getElementById('mtext').textContent = MT0;
  if (!started || mode !== MODE) { loadWorld(mode); buildAll(); setupMode(); started = true; }
  menu.classList.add('hide'); playing = true; last = performance.now();
  if (!touchUI && canvas.requestPointerLock) canvas.requestPointerLock();
}
document.getElementById('play').addEventListener('click', () => startGame('free'));
document.getElementById('playSurv').addEventListener('click', () => startGame('surv'));
document.getElementById('reset').addEventListener('click', () => {
  if (!confirm('تمسح كل اللي بنيته وتبدأ عالم جديد؟')) return;
  try { localStorage.removeItem(SAVE); } catch (e) {}
  if (MODE === 'surv') { try { localStorage.removeItem(SAVE_STATE); } catch (e) {} }
  loadWorld(MODE); buildAll(); setupMode();
  P.x = W / 2 + .5; P.z = D / 2 + .5; P.y = height(Math.floor(P.x), Math.floor(P.z)) + 3; P.vy = 0;
});
/* موبايل */
const stick = document.getElementById('stick'), knob = document.getElementById('knob');
let stickId = null, lookId = null, lx = 0, ly = 0;
stick.addEventListener('pointerdown', e => { stickId = e.pointerId; stick.setPointerCapture(e.pointerId); moveStick(e); });
stick.addEventListener('pointermove', e => { if (e.pointerId === stickId) moveStick(e); });
const endStick = e => { if (e.pointerId === stickId) { stickId = null; joy.x = joy.y = 0; const R = stick.getBoundingClientRect().width / 2; knob.style.left = knob.style.top = (R - 27) + 'px'; } };
stick.addEventListener('pointerup', endStick); stick.addEventListener('pointercancel', endStick);
function moveStick(e) {
  const r = stick.getBoundingClientRect();
  const R = r.width / 2, K = R - 27;
  let dx = (e.clientX - r.left - R) / (R * 0.78), dy = (e.clientY - r.top - R) / (R * 0.78);
  const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
  joy.x = dx; joy.y = dy;
  knob.style.left = (R - 27 + dx * K) + 'px'; knob.style.top = (R - 27 + dy * K) + 'px';
}
canvas.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; const tw = document.getElementById('touch'); if (tw.hidden) tw.hidden = false; lookId = e.pointerId; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => { if (e.pointerId === lookId) { look(e.clientX - lx, e.clientY - ly, 0.006); lx = e.clientX; ly = e.clientY; } });
const endLook = e => { if (e.pointerId === lookId) lookId = null; };
canvas.addEventListener('pointerup', endLook); canvas.addEventListener('pointercancel', endLook);
const bind = (id, fn, hold) => { const b = document.getElementById(id); b.addEventListener('pointerdown', e => { e.preventDefault(); fn(true); }); if (hold) { b.addEventListener('pointerup', () => fn(false)); b.addEventListener('pointerleave', () => fn(false)); } };
bind('bJump', v => { jumpHeld = v; }, true);
bind('bBreak', v => { if (v) leftDown(); else leftUp(); }, true);
bind('bCraft', v => { if (v) toggleCraft(); });
bind('bPlace', v => { if (v) doPlace(); });
bind('bFly', v => { if (v) P.fly = !P.fly; });

/* ---------- هوتبار ---------- */
const hb = document.getElementById('hotbar');
function hex(n) { return '#' + n.toString(16).padStart(6, '0'); }
let SLOTS = HOT.slice();
const hbName = document.getElementById('hbname');
function renderHotbar() {
  hb.innerHTML = '';
  const n = MODE === 'surv' ? 9 : HOT.length;
  for (let i = 0; i < n; i++) {
    const t = SLOTS[i], d = document.createElement('div'); d.className = 'slot'; d.dataset.i = i;
    if (t) {
      d.style.backgroundImage = 'url(' + (TYPES[t] ? tileURL(TYPES[t].t[1]) : iconFor(t)) + ')';
      if (MODE === 'surv') { const e = document.createElement('em'); e.textContent = inv[t] || 0; d.appendChild(e); }
    }
    d.addEventListener('pointerdown', e => { e.stopPropagation(); pick(i); });
    hb.appendChild(d);
  }
  pick(Math.min(sel, n - 1));
}
function pick(i) {
  sel = i; [...hb.children].forEach((c, j) => c.classList.toggle('on', j === i));
  const t = SLOTS[i];
  if (hbName) { hbName.textContent = t ? (TYPES[t] ? TYPES[t].n : (ITEMS[t] || '')) : ''; hbName.style.opacity = t ? 1 : 0; }
  if (typeof updGear === 'function') updGear();
}
const inv = {};
function selType() { return SLOTS[sel] || 0; }
renderHotbar();

/* ---------- رايكاست ---------- */
function aimDir() { return new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(P.pitch, P.yaw, 0)); }
function ray() {
  const dir = aimDir();
  const o = new THREE.Vector3(P.x, P.y + EYE, P.z);
  let x = Math.floor(o.x), y = Math.floor(o.y), z = Math.floor(o.z);
  const sx = Math.sign(dir.x), sy = Math.sign(dir.y), sz = Math.sign(dir.z);
  const tdx = Math.abs(1 / (dir.x || 1e-9)), tdy = Math.abs(1 / (dir.y || 1e-9)), tdz = Math.abs(1 / (dir.z || 1e-9));
  let tx = (sx > 0 ? x + 1 - o.x : o.x - x) * tdx, ty = (sy > 0 ? y + 1 - o.y : o.y - y) * tdy, tz = (sz > 0 ? z + 1 - o.z : o.z - z) * tdz;
  let px = x, py = y, pz = z, t = 0;
  while (t < 6) {
    if (get(x, y, z)) return { x, y, z, px, py, pz };
    px = x; py = y; pz = z;
    if (tx < ty && tx < tz) { x += sx; t = tx; tx += tdx; } else if (ty < tz) { y += sy; t = ty; ty += tdy; } else { z += sz; t = tz; tz += tdz; }
  }
  return null;
}
function edit(x, y, z, t) {
  if (!inB(x, y, z)) return;
  set(x, y, z, t); edits.set(x + ',' + y + ',' + z, [x, y, z, t]); saveSoon(); dirty(x, z);
}
function doBreak() { const r = ray(); if (r && r.y > 0) { edit(r.x, r.y, r.z, AIR); SND.brk(); handSwing(); } }
function leftDown() { if (MODE === 'surv') { mining = true; mineKey = ''; mineT = 0; if (hitEnemy()) mineSkip = 0.35; } else doBreak(); }
function leftUp() { mining = false; mineKey = ''; mineT = 0; mineBar(0); }
/* ---------- تلميح سريع في شريط الاسم ---------- */
let hintTo = 0;
function hint(msg) {
  if (!hbName) return;
  hbName.textContent = msg; hbName.style.opacity = 1;
  clearTimeout(hintTo); hintTo = setTimeout(() => { hintTo = 0; pick(sel); }, 1500);
}

/* ---------- قطع بتقع على الأرض وتنجذب للاعب ---------- */
const drops = [];
function spawnDrop(t, x, y, z, vis) {
  const vt = TYPES[vis] ? vis : (TYPES[t] ? t : 0);
  if (!vt || MODE !== 'surv') { give(t, 1); return; }
  if (drops.length > 60) { give(t, 1); return; }
  let gy = y;
  for (let i = 0; i < 6 && !get(x, gy - 1, z) && gy > 1; i++) gy--;
  const m = new THREE.Mesh(blockCubeGeo(vt), dropMat);
  m.scale.setScalar(0.85);
  m.position.set(x + 0.5, y + 0.62, z + 0.5);
  m.rotation.set(0.25, Math.random() * 6.28, 0.15);
  scene.add(m);
  drops.push({ m, t, vy: 2.6, vx: (Math.random() - 0.5) * 0.7, vz: (Math.random() - 0.5) * 0.7, age: 0, rest: false, home: false, baseY: gy + 0.15 });
}
function clearDrops() { for (const d of drops) scene.remove(d.m); drops.length = 0; }
function updateDrops(dt) {
  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i], m = d.m;
    d.age += dt;
    const dx = P.x - m.position.x, dy = (P.y + 0.6) - m.position.y, dz = P.z - m.position.z;
    const dist = Math.hypot(dx, dy, dz) || 1;
    if (d.age > 0.22 && dist < 2.8) d.home = true;
    if (d.home) {
      const sp = Math.min(11, 3 + (2.8 - Math.min(2.8, dist)) * 4.5);
      m.position.x += (dx / dist) * sp * dt;
      m.position.y += (dy / dist) * sp * dt;
      m.position.z += (dz / dist) * sp * dt;
      if (dist < 0.6) { give(d.t, 1); scene.remove(m); drops.splice(i, 1); SND.pick(); continue; }
    } else if (!d.rest) {
      d.vy -= 24 * dt;
      m.position.y += d.vy * dt;
      m.position.x += d.vx * dt; m.position.z += d.vz * dt;
      if (m.position.y <= d.baseY) { m.position.y = d.baseY; d.rest = true; }
    } else {
      m.position.y = d.baseY + Math.sin(d.age * 2.6) * 0.035;
    }
    m.rotation.y += dt * 2.4;
  }
}
function doPlace() {
  const r = ray(); if (!r) return;
  /* مايتحطش جوه اللاعب */
  const x0 = P.x - RW, x1 = P.x + RW, z0 = P.z - RW, z1 = P.z + RW, y0 = P.y, y1 = P.y + PH;
  if (r.px + 1 > x0 && r.px < x1 && r.pz + 1 > z0 && r.pz < z1 && r.py + 1 > y0 && r.py < y1) return;
  if (get(r.px, r.py, r.pz) !== AIR) return;
  if (MODE === 'surv') {
    const t = selType();
    if (!TYPES[t]) { hint('اختار بلوك من الشريط تحت'); return; }
    if (!(inv[t] > 0)) { hint('مفيش ' + nm(t) + ' في شنطتك'); return; }
    inv[t]--; edit(r.px, r.py, r.pz, t); SND.place(); handSwing(); refreshInv(); return;
  }
  const ht = HOT[sel];
  if (!TYPES[ht]) return;
  edit(r.px, r.py, r.pz, ht); SND.place(); handSwing();
}


/* ============ البقاء ============ */
const $ = id => document.getElementById(id);
let mining = false, mineKey = '', mineT = 0, mineSkip = 0, hp = 20, tod = 0.08, dayN = 1, hurtT = 0, regenT = 0, saveTS = 0, atkCd = 0;
const enemies = [];
const ENEMY_CAP = 4;
function activeItem() { return SLOTS[sel] || 0; }
function toolLevel() { const t = TOOLS[activeItem()]; return t ? t.tier : 0; }
function swordDmg() { const id = activeItem(), t = TOOLS[id], s = (ench[id] && ench[id].sharp) || 0; if (!t) return 2 + s; return (TIER_DMG[t.k][t.tier] || 2) + s; }
const BCLASS = { 1: 'shovel', 2: 'shovel', 6: 'shovel', 11: 'shovel', 21: 'shovel', 22: 'shovel', 3: 'pick', 9: 'pick', 10: 'pick', 14: 'pick', 15: 'pick', 16: 'pick', 17: 'pick', 18: 'pick', 19: 'pick', 20: 'pick', 4: 'axe', 5: 'axe', 7: 'axe', 12: 'axe', 13: 'axe', 24: 'pick' };
function mineSpeed(bt) {
  const id = activeItem(), t = TOOLS[id]; if (!t) return 1;
  const mul = 1 + 0.2 * ((ench[id] && ench[id].spd) || 0);
  const cls = BCLASS[bt];
  if (cls && t.k === cls) return TIER_SPD[t.tier] * mul;
  if (t.k === 'pick' && (bt === 3 || bt === 9 || bt === 14)) return 0.7 * mul;
  return mul;
}
function setupMode() {
  const surv = MODE === 'surv';
  $('survhud').hidden = !surv; $('bCraft').hidden = !surv; $('clock').hidden = !surv;
  { const be = $('bEnch'); if (be) be.hidden = !surv; }
  if (typeof updGear === 'function') updGear();
  document.body.classList.toggle('surv', surv);
  for (const e of enemies) scene.remove(e.g); enemies.length = 0;
  for (const k in inv) delete inv[k];
  xp = 0; xpLvl = 0; for (const k in ench) delete ench[k];
  hp = 20; tod = 0.08; dayN = 1; mineBar(0); closeCraft();
  if (surv) {
    try { const st = JSON.parse(localStorage.getItem(SAVE_STATE) || 'null'); if (st) { const old = st.inv || {}; for (const o in old) { const m = { 20: 41, 21: 42, 22: 46, 23: 47 }[o]; const k = m || o; inv[k] = (inv[k] || 0) + old[o]; } hp = st.hp || 20; tod = st.tod || 0.08; dayN = st.day || 1; if (st.p) { P.x = st.p[0]; P.y = st.p[1]; P.z = st.p[2]; } if (st.d) for (const k in st.d) dura[k] = st.d[k]; if (st.a) armour = st.a.slice(0, 4); if (st.x) { xp = st.x[0] || 0; xpLvl = st.x[1] || 0; if (xp >= xpNeed(xpLvl)) xp = Math.max(0, xpNeed(xpLvl) - 1); } if (st.en) for (const k in st.en) ench[k] = st.en[k]; } } catch (e) {}
    if (!(P.y > 0) || !st0()) { P.x = W / 2 + .5; P.z = D / 2 + .5; P.y = height(Math.floor(P.x), Math.floor(P.z)) + 3; }
    applyLight(true);
  } else { applyLight(false); }
  P.vx = P.vy = P.vz = 0; P.fly = false;
  if (!surv && collides(P.x, P.y, P.z)) { P.x = W / 2 + .5; P.z = D / 2 + .5; P.y = height(Math.floor(P.x), Math.floor(P.z)) + 3; }
  rebuildSlots(); drawHearts(); updClock(); drawXp();
}
function st0() { try { return !!localStorage.getItem(SAVE_STATE); } catch (e) { return false; } }
function saveState() { if (MODE !== 'surv') return; try { localStorage.setItem(SAVE_STATE, JSON.stringify({ inv, hp, tod, day: dayN, p: [P.x, P.y, P.z], d: dura, a: armour, x: [xp, xpLvl], en: ench })); } catch (e) {} }
function rebuildSlots() {
  if (MODE !== 'surv') { SLOTS = HOT.slice(); renderHotbar(); return; }
  const cur = SLOTS[sel];
  SLOTS = Object.keys(TYPES).map(Number).concat(Object.keys(TOOLS).map(Number)).concat(Object.keys(ARMOUR).map(Number)).filter(t => inv[t] > 0).slice(0, 9);
  const ni = SLOTS.indexOf(cur); if (ni >= 0) sel = ni;
  renderHotbar(); renderCraft();
}
function refreshInv() { rebuildSlots(); }
function give(t, n) { inv[t] = (inv[t] || 0) + n; refreshInv(); SND.pick(); }
const HEART_PX = ['..##.##..', '.#######.', '.#######.', '.#######.', '..#####..', '...###...', '....#....'];
function heartURL(kind) {
  const c = document.createElement('canvas'); c.width = 9; c.height = 9; const g = c.getContext('2d');
  const at = (x, y) => (HEART_PX[y] || '')[x] === '#';
  for (let y = 0; y < 7; y++) for (let x = 0; x < 9; x++) {
    if (!at(x, y)) continue;
    const empty = kind === 'e' || (kind === 'h' && x > 3);
    const edge = !at(x - 1, y) || !at(x + 1, y) || !at(x, y - 1) || !at(x, y + 1);
    g.fillStyle = edge ? (empty ? '#141420' : '#3a0810') : (empty ? '#3a3a46' : '#ee3344');
    g.fillRect(x, y + 1, 1, 1);
  }
  return c.toDataURL();
}
const HEART_IMG = { f: heartURL('f'), h: heartURL('h'), e: heartURL('e') };
function drawHearts() {
  const h = $('hearts'); let o = '';
  for (let i = 0; i < 10; i++) {
    const v = hp - i * 2;
    o += '<b style="background-image:url(' + HEART_IMG[v >= 2 ? 'f' : v >= 1 ? 'h' : 'e'] + ')"></b>';
  }
  h.innerHTML = o;
}
let clockTxt = '';
function updClock() {
  const s = Math.sin(tod * 6.2832), hf = (tod * 24 + 6) % 24;
  const hh = String(Math.floor(hf)).padStart(2, '0'), mm = String(Math.floor((hf % 1) * 60)).padStart(2, '0');
  const txt = (s > -0.05 ? 'sun' : 'moon') + '|' + dayN + '|' + hh + ':' + mm;
  if (txt === clockTxt) return; clockTxt = txt;
  $('clock').innerHTML = '<i class="pxi" data-i="' + (s > -0.05 ? 'sun' : 'moon') + '"></i> اليوم ' + dayN + ' <b>' + hh + ':' + mm + '</b>';
  const ic = $('clock').querySelector('.pxi'); if (ic) ic.style.backgroundImage = 'url(' + pxIcon(ic.dataset.i) + ')';
}
function mineBar(v) { $('minebar').style.width = (v * 100) + '%'; $('minewrap').style.opacity = v > 0 ? 1 : 0; }

/* إضاءة + سما */
const SKY_DAY = new THREE.Color(0x8fd0ff), SKY_NIGHT = new THREE.Color(0x070a22), SKY_DUSK = new THREE.Color(0xff9a5a), tmpC = new THREE.Color();
function brightness() { const s = Math.sin(tod * 6.2832); return Math.max(0.28, Math.min(1, 0.28 + 0.72 * Math.max(0, Math.min(1, (s + 0.2) / 0.55)))); }
let lastB = -1;
function applyLight(on) {
  const b = on ? brightness() : 1;
  if (Math.abs(b - lastB) < 0.004 && on) return; lastB = b;
  const s = Math.sin(tod * 6.2832);
  tmpC.copy(SKY_NIGHT).lerp(SKY_DAY, on ? (b - 0.28) / 0.72 : 1);
  if (on && Math.abs(s) < 0.3) tmpC.lerp(SKY_DUSK, (1 - Math.abs(s) / 0.3) * 0.45);
  scene.background.copy(tmpC); scene.fog.color.copy(tmpC);
  mat.color.setRGB(b * (0.9 + 0.1 * b), b * (0.92 + 0.08 * b), b * (0.8 + 0.2 * b));
  glassMat.color.copy(mat.color); plantMat.color.copy(mat.color);
  skyMat.color.copy(tmpC).lerp(new THREE.Color(0xffffff), 0.5);
  cloudMat.color.setRGB(0.86 * b + 0.14, 0.9 * b + 0.1, b);
  cloudMat.opacity = 0.5 + 0.42 * b;
  starMat.opacity = Math.max(0, 0.85 - b * 1.2);
  waterMat.color.setRGB(0.8 * b + 0.16, 0.88 * b + 0.1, 0.96 * b + 0.04);
  seaMat.color.setRGB(0.08 * b + 0.02, 0.36 * b + 0.04, 0.68 * b + 0.06);
  handBlockMat.color.setScalar(0.28 + 0.72 * b);
  dropMat.color.copy(mat.color);
  armMat.color.setHex(0xd6a06a).multiplyScalar(0.3 + 0.7 * b);
  sleeveMat.color.setHex(0x22202c).multiplyScalar(0.3 + 0.7 * b);
}
function isNight() { return Math.sin(tod * 6.2832) < -0.12; }

/* وحوش */
const ZM = c => new THREE.MeshBasicMaterial({ color: c });
function makeZombie() {
  const g = new THREE.Group();
  const add = (w, h, d, x, y, z, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), ZM(c)); m.position.set(x, y, z); g.add(m); return m; };
  add(0.28, 0.75, 0.28, -0.15, 0.38, 0, 0x2a3a8a); add(0.28, 0.75, 0.28, 0.15, 0.38, 0, 0x2a3a8a);
  add(0.6, 0.75, 0.32, 0, 1.12, 0, 0x2f7f7f);
  add(0.24, 0.7, 0.24, -0.42, 1.2, -0.3, 0x4a9a4a).rotation.x = -1.2; add(0.24, 0.7, 0.24, 0.42, 1.2, -0.3, 0x4a9a4a).rotation.x = -1.2;
  add(0.5, 0.5, 0.5, 0, 1.75, 0, 0x4a9a4a);
  const eye = (x) => add(0.1, 0.08, 0.02, x, 1.8, -0.26, 0xff2a2a); eye(-0.12); eye(0.12);
  scene.add(g); return g;
}
function spawnEnemy() {
  if (enemies.length >= ENEMY_CAP) return;
  for (let i = 0; i < 12; i++) {
    const a = Math.random() * 6.283, d = 16 + Math.random() * 14, x = Math.floor(P.x + Math.cos(a) * d), z = Math.floor(P.z + Math.sin(a) * d);
    if (x < 2 || z < 2 || x > W - 3 || z > D - 3) continue;
    let y = H - 1; while (y > 0 && !get(x, y - 1, z)) y--;
    if (get(x, y, z) || get(x, y + 1, z) || get(x, y - 1, z) === 0) continue;
    const e = { g: makeZombie(), x: x + .5, y, z: z + .5, vx: 0, vy: 0, vz: 0, hp: 10, cd: 0.6, burn: 8 + Math.random() * 8, hit: 0 };
    e.g.position.set(e.x, e.y, e.z); enemies.push(e); return;
  }
}
function killEnemy(e, loot) { scene.remove(e.g); e.g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); const i = enemies.indexOf(e); if (i >= 0) enemies.splice(i, 1); if (loot) { give(Math.random() < 0.5 ? 2 : 6, 1); addXp(5); } }
function ecollide(x, y, z) { for (let dx = -0.3; dx <= 0.3; dx += 0.3) for (let dz = -0.3; dz <= 0.3; dz += 0.3) for (let dy = 0.05; dy <= 1.8; dy += 0.85) if (solid(x + dx, y + dy, z + dz)) return true; return false; }
function hitEnemy() {
  const dir = new THREE.Vector3(0, 0, -1).applyEuler(camera.rotation);
  const o = { x: P.x, y: P.y + EYE, z: P.z }; let best = null, bt = 3.6;
  for (const e of enemies) {
    const cx = e.x, cy = e.y + 1.0, cz = e.z, ox = o.x - cx, oy = o.y - cy, oz = o.z - cz;
    const b = ox * dir.x + oy * dir.y + oz * dir.z, c = ox * ox + oy * oy + oz * oz - 0.85 * 0.85, h = b * b - c;
    if (h < 0) continue; const t = -b - Math.sqrt(h); if (t > 0 && t < bt) { bt = t; best = e; }
  }
  if (!best) return false;
  const r = ray(); if (r) { const bd = Math.hypot(r.x + .5 - o.x, r.y + .5 - o.y, r.z + .5 - o.z); if (bd < bt - 0.6) return false; }
  if (atkCd > 0) return true;
  atkCd = 0.4; best.hp -= swordDmg(); best.hit = 0.25;
  { const aw = activeItem(); if (TOOLS[aw]) useDur(aw, 1); }
  const dx = best.x - P.x, dz = best.z - P.z, L = Math.hypot(dx, dz) || 1; best.vx = dx / L * 6; best.vz = dz / L * 6; best.vy = 4;
  SND.brk(); handSwing(); if (best.hp <= 0) killEnemy(best, true);
  return true;
}
const dura = {};
let armour = [0, 0, 0, 0];
/* ============ الخبرة والمستويات ============ */
let xp = 0, xpLvl = 0;
const ench = {}; /* نوع القطعة → { prot, dur, sharp, spd, fort } */
function xpNeed(l) { return 7 + l * 3; }
function drawXp() {
  const bar = $('xpbar'), num = $('xplvl');
  if (bar) bar.style.width = Math.min(100, (xp / xpNeed(xpLvl)) * 100) + '%';
  if (num) num.textContent = xpLvl;
}
function addXp(n) {
  if (MODE !== 'surv' || !n) return;
  xp += n;
  let up = false;
  while (xp >= xpNeed(xpLvl)) { xp -= xpNeed(xpLvl); xpLvl++; up = true; }
  if (up) { SND.pick(); hint('مستوى ' + xpLvl + '!'); if (panelOpen === 'ench') renderEnch(); }
  drawXp();
}
function maxDur(id) { const e = (ench[id] && ench[id].dur) ? 1 + 0.25 * ench[id].dur : 1; const t = TOOLS[id]; if (t) return Math.round(DUR_TOOL[t.tier] * e); const a = ARMOUR[id]; if (a) return Math.round(DUR_ARM[a.t] * e); return 0; }
function durOf(id) { if (!(id in dura)) dura[id] = maxDur(id); return dura[id]; }
function armourPts() { let p = 0; for (const id of armour) if (id) p += ARMOUR[id].p; return p; }
function protPts() { let p = 0; for (const id of armour) if (id && ench[id] && ench[id].prot) p += ench[id].prot; return p; }
function updGear() {
  const Q = id => document.getElementById(id);
  const g = Q('gear'); if (!g) return;
  g.hidden = MODE !== 'surv';
  if (MODE !== 'surv') return;
  const row = Q('armrow'); if (!row) return;
  let o = '';
  for (let i = 0; i < 4; i++) {
    const id = armour[i];
    if (!id) { o += '<div class="arm"><i></i><b>-</b></div>'; continue; }
    const p = Math.max(0, Math.round(durOf(id) / maxDur(id) * 100));
    o += '<div class="arm' + (p < 25 ? ' low' : '') + '" title="' + nm(id) + '"><i style="background-image:url(' + iconFor(id) + ')"></i><b>' + p + '%</b></div>';
  }
  row.innerHTML = o;
  const w = Q('durwrap'), a = activeItem();
  if (w && a && TOOLS[a]) {
    const p = Math.max(0, Math.round(durOf(a) / maxDur(a) * 100));
    w.classList.add('on');
    const bar = Q('durbar');
    bar.style.width = p + '%';
    bar.style.background = p > 50 ? '#3ddc84' : p > 20 ? '#ffc94a' : '#ff5b5b';
    Q('durnum').textContent = nm(a) + ' · ' + p + '%';
  } else if (w) w.classList.remove('on');
}
function useDur(id, n) {
  if (!TOOLS[id]) return;
  const m = maxDur(id); dura[id] = durOf(id) - n;
  if (dura[id] <= 0) {
    if (inv[id] > 0) { inv[id]--; if (inv[id] <= 0) delete inv[id]; }
    dura[id] = m;
    SND.brk(); hint(nm(id) + ' اتكسر — اعمل واحد جديد');
    rebuildSlots(); renderInv();
  }
  updGear();
}
function wearArmour() {
  for (let i = 0; i < 4; i++) {
    const id = armour[i]; if (!id) continue;
    dura[id] = durOf(id) - 1;
    if (dura[id] <= 0) { armour[i] = 0; dura[id] = maxDur(id); hint(nm(id) + ' اتكسر واتشال'); }
  }
  updGear();
}
function damage(n) {
  if (hp <= 0) return;
  const red = Math.min(0.8, armourPts() * 0.028 + protPts() * 0.04);
  const real = Math.max(1, Math.round(n * (1 - red)));
  if (armourPts() > 0) wearArmour();
  hp = Math.max(0, hp - real); hurtT = 0.25; regenT = 0; SND.hurt(); drawHearts();
  const v = $('vig'); v.style.opacity = 0.9; setTimeout(() => { v.style.opacity = 0; }, 220);
  if (hp <= 0) die();
}
function die() {
  playing = false; mining = false; if (document.exitPointerLock) document.exitPointerLock();
  hp = 20; drawHearts();
  P.x = W / 2 + .5; P.z = D / 2 + .5; P.y = height(Math.floor(P.x), Math.floor(P.z)) + 3; P.vy = 0;
  for (const e of enemies.slice()) killEnemy(e, false);
  tod = 0.08; dayN++; saveState();
  $('mtitle').textContent = 'ماتّ!'; $('mtext').textContent = 'رجعت من أول العالم وشنطتك زي ما هي. اليوم الجديد بدأ.';
  document.getElementById('playSurv').textContent = 'كمّل'; menu.classList.remove('hide');
}

function survStep(dt) {
  atkCd -= dt; mineSkip -= dt;
  /* وقت */
  tod += dt / 300; if (tod >= 1) { tod -= 1; dayN++; }
  applyLight(true);
  if ((fr & 15) === 0) updClock();
  /* وحوش */
  if (isNight() && Math.random() < dt * 0.3) spawnEnemy();
  for (const e of enemies.slice()) {
    if (!isNight()) { e.burn -= dt; if (e.burn <= 0) { killEnemy(e, false); continue; } }
    const dx = P.x - e.x, dz = P.z - e.z, dist = Math.hypot(dx, dz);
    if (dist > 60) { killEnemy(e, false); continue; }
    e.cd -= dt; e.hit -= dt;
    const sp = dist < 28 && e.hit <= 0 ? 2.7 : 0, tvx = dist > 0.9 ? dx / dist * sp : 0, tvz = dist > 0.9 ? dz / dist * sp : 0;
    e.vx += (tvx - e.vx) * Math.min(1, dt * (e.hit > 0 ? 2 : 8)); e.vz += (tvz - e.vz) * Math.min(1, dt * (e.hit > 0 ? 2 : 8));
    const nx = e.x + e.vx * dt, nz = e.z + e.vz * dt; let blockedH = false;
    if (!ecollide(nx, e.y, e.z)) e.x = nx; else blockedH = true;
    if (!ecollide(e.x, e.y, nz)) e.z = nz; else blockedH = true;
    e.vy -= 24 * dt; const ny = e.y + e.vy * dt;
    if (!ecollide(e.x, ny, e.z)) { e.y = ny; e.gnd = false; } else { if (e.vy < 0) e.gnd = true; e.vy = 0; }
    if (blockedH && e.gnd) { e.vy = 7.5; e.gnd = false; }
    if (e.y < -5) { killEnemy(e, false); continue; }
    if (dist < 1.25 && Math.abs(P.y - e.y) < 1.6 && e.cd <= 0) { e.cd = 1.2; damage(2); P.vx += dx / (dist || 1) * 0; }
    e.g.position.set(e.x, e.y, e.z); e.g.rotation.y = Math.atan2(-dx, -dz) + Math.PI;
  }
  /* تعدين */
  if (mining && mineSkip <= 0 && !(enemies.length && hitEnemy())) {
    const r = ray();
    if (r && r.y > 0) {
      const key = r.x + ',' + r.y + ',' + r.z, t = get(r.x, r.y, r.z);
      if (key !== mineKey) { mineKey = key; mineT = 0; }
      const sp = mineSpeed(t);
      mineT += dt * sp;
      const need = HARD[t] || 1; mineBar(Math.min(1, mineT / need));
      if ((fr & 7) === 0) SND.step();
      if (mineT >= need) {
        const req = ORE_REQ[t] || 0, lvl = toolLevel();
        edit(r.x, r.y, r.z, AIR); SND.brk(); handSwing(); mineT = 0; mineKey = ''; mineBar(0);
        if (req && lvl < req) hint('محتاج ' + KIND_N.pick + ' ' + TIER_N[req] + ' عشان تاخد ' + nm(t));
        else {
          spawnDrop(DROP[t] || t, r.x, r.y, r.z, t);
          const fa = activeItem(), fl = (ench[fa] && ench[fa].fort) || 0;
          if (fl && DROP[t]) for (let i = 0; i < fl; i++) if (Math.random() < 0.35) spawnDrop(DROP[t], r.x, r.y, r.z, t);
        }
        if (t === 5 && Math.random() < 0.18) give(30, 1);
        addXp(XP_BLK[t] || 0);
        const aw = activeItem(); if (TOOLS[aw]) useDur(aw, 1);
      }
    } else { mineKey = ''; mineT = 0; mineBar(0); }
  }
  /* تعافي */
  regenT += dt; if (hp < 20 && regenT > 8) { regenT = 6.5; hp = Math.min(20, hp + 1); drawHearts(); }
  /* وقوع */
  if (P.ground && !survWasG && survLastVy < -14) damage(Math.round((-survLastVy - 13) * 0.8));
  survWasG = P.ground; survLastVy = P.vy;
  saveTS += dt; if (saveTS > 4) { saveTS = 0; saveState(); }
}
let survWasG = true, survLastVy = 0;

/* ---------- الشنطة وشبكة التصنيع ---------- */
const RECIPES = [
  { n: 'ألواح ×٤', out: [7, 4], s: { 4: 1 } },
  { n: 'عصاية ×٤', out: [31, 4], s: { 7: 2 } },
  { n: 'زجاج ×٢', out: [8, 2], s: { 6: 2 } },
  { n: 'طوب ×٢', out: [9, 2], s: { 3: 2, 2: 1 } },
  { n: 'نيون', out: [10, 1], s: { 8: 1, 3: 1 } },
  { n: 'ترابيزة تصنيع', out: [12, 1], p: ['AA', 'AA'], k: { A: 7 } },
  { n: 'معول خشب', out: [40, 1], p: ['AAA', '.B.', '.B.'], k: { A: 7, B: 31 }, table: true },
  { n: 'فأس خشب', out: [41, 1], p: ['AA', 'AB', '.B'], k: { A: 7, B: 31 }, table: true },
  { n: 'سيف خشب', out: [42, 1], p: ['A', 'A', 'B'], k: { A: 7, B: 31 }, table: true },
  { n: 'مجرفة خشب', out: [43, 1], p: ['A', 'B', 'B'], k: { A: 7, B: 31 }, table: true },
  { n: 'معزقة خشب', out: [44, 1], p: ['AA', '.B', '.B'], k: { A: 7, B: 31 }, table: true },
  { n: 'معول حجر', out: [45, 1], p: ['AAA', '.B.', '.B.'], k: { A: 3, B: 31 }, table: true },
  { n: 'فأس حجر', out: [46, 1], p: ['AA', 'AB', '.B'], k: { A: 3, B: 31 }, table: true },
  { n: 'سيف حجر', out: [47, 1], p: ['A', 'A', 'B'], k: { A: 3, B: 31 }, table: true },
  { n: 'مجرفة حجر', out: [48, 1], p: ['A', 'B', 'B'], k: { A: 3, B: 31 }, table: true },
  { n: 'معزقة حجر', out: [49, 1], p: ['AA', '.B', '.B'], k: { A: 3, B: 31 }, table: true },
  { n: 'معول حديد', out: [50, 1], p: ['AAA', '.B.', '.B.'], k: { A: 35, B: 31 }, table: true },
  { n: 'فأس حديد', out: [51, 1], p: ['AA', 'AB', '.B'], k: { A: 35, B: 31 }, table: true },
  { n: 'سيف حديد', out: [52, 1], p: ['A', 'A', 'B'], k: { A: 35, B: 31 }, table: true },
  { n: 'مجرفة حديد', out: [53, 1], p: ['A', 'B', 'B'], k: { A: 35, B: 31 }, table: true },
  { n: 'معزقة حديد', out: [54, 1], p: ['AA', '.B', '.B'], k: { A: 35, B: 31 }, table: true },
  { n: 'معول ألماس', out: [55, 1], p: ['AAA', '.B.', '.B.'], k: { A: 33, B: 31 }, table: true },
  { n: 'فأس ألماس', out: [56, 1], p: ['AA', 'AB', '.B'], k: { A: 33, B: 31 }, table: true },
  { n: 'سيف ألماس', out: [57, 1], p: ['A', 'A', 'B'], k: { A: 33, B: 31 }, table: true },
  { n: 'مجرفة ألماس', out: [58, 1], p: ['A', 'B', 'B'], k: { A: 33, B: 31 }, table: true },
  { n: 'معزقة ألماس', out: [59, 1], p: ['AA', '.B', '.B'], k: { A: 33, B: 31 }, table: true },
  { n: 'صوف ×٤', out: [23, 4], s: { 5: 4 } },
  { n: 'زلط ×٢', out: [21, 2], s: { 3: 1, 2: 1 } },
  { n: 'طين ×٢', out: [22, 2], s: { 2: 2, 6: 2 } },
  { n: 'طاولة سحر', out: [24, 1], p: ['LLL', 'SSS'], k: { L: 34, S: 3 }, table: true }
];
/* دروع: خوذة/درع/بنطلون/جزمة لكل مادة */
[[36, 1], [35, 2], [33, 3]].forEach(([mat, tier]) => {
  const b = 60 + (tier - 1) * 4;
  RECIPES.push(
    { n: 'خوذة ' + ARM_MAT[tier], out: [b, 1], p: ['AAA', 'A.A'], k: { A: mat }, table: true },
    { n: 'درع ' + ARM_MAT[tier], out: [b + 1, 1], p: ['A.A', 'AAA', 'AAA'], k: { A: mat }, table: true },
    { n: 'بنطلون ' + ARM_MAT[tier], out: [b + 2, 1], p: ['AAA', 'A.A', 'A.A'], k: { A: mat }, table: true },
    { n: 'جزمة ' + ARM_MAT[tier], out: [b + 3, 1], p: ['A.A', 'A.A'], k: { A: mat }, table: true }
  );
});
const nm = t => (TYPES[t] ? TYPES[t].n : ITEMS[t] || '');
function nearTable() { const x = Math.floor(P.x), y = Math.floor(P.y), z = Math.floor(P.z); for (let dx = -5; dx <= 5; dx++) for (let dy = -3; dy <= 3; dy++) for (let dz = -5; dz <= 5; dz++) if (get(x + dx, y + dy, z + dz) === 12) return true; return false; }
let GRID = new Array(9).fill(null), HAND = null, invOpen = false;
function matchRecipe() {
  const g = GRID.map(x => x ? x.t : 0), filled = g.filter(Boolean).length;
  if (!filled) return null;
  for (const r of RECIPES) {
    if (!r.p) continue;
    const H2 = r.p.length, W2 = r.p[0].length;
    for (let oy = 0; oy + H2 <= 3; oy++) for (let ox = 0; ox + W2 <= 3; ox++) {
      let ok = true, used = 0;
      for (let y = 0; y < 3 && ok; y++) for (let x = 0; x < 3; x++) {
        let want = 0; const cy = y - oy, cx = x - ox;
        if (cy >= 0 && cy < H2 && cx >= 0 && cx < W2) { const ch = r.p[cy][cx]; want = (ch === '.' || ch === ' ') ? 0 : (r.k[ch] || 0); }
        if (want) used++;
        if ((g[y * 3 + x] || 0) !== want) { ok = false; break; }
      }
      if (ok && used === filled) return r;
    }
  }
  for (const r of RECIPES) {
    if (!r.s) continue;
    const cnt = {}; for (const t of g) if (t) cnt[t] = (cnt[t] || 0) + 1;
    const keys = Object.keys(r.s).map(Number);
    if (keys.length === Object.keys(cnt).length && keys.every(k => cnt[k] === r.s[k])) return r;
  }
  return null;
}
function slotEl(t, n, cls) {
  const d = document.createElement('div'); d.className = 'islot' + (cls ? ' ' + cls : '');
  if (t) {
    d.style.backgroundImage = 'url(' + (TYPES[t] ? tileURL(TYPES[t].t[1]) : iconFor(t)) + ')';
    if (n > 1) { const e = document.createElement('em'); e.textContent = n; d.appendChild(e); }
    d.title = nm(t);
  }
  return d;
}
function putBack(x) { if (x) inv[x.t] = (inv[x.t] || 0) + x.n; }
function clickInv(t) {
  if (ARMOUR[t] && !HAND) {
    const s = ARMOUR[t].s, old = armour[s];
    inv[t]--; if (inv[t] <= 0) delete inv[t];
    armour[s] = t; durOf(t);
    if (old) { inv[old] = (inv[old] || 0) + 1; }
    SND.pick(); rebuildSlots(); renderInv(); updGear(); return;
  }
  if (!HAND) { const n = Math.min(64, inv[t] || 0); if (n <= 0) return; HAND = { t, n }; inv[t] -= n; if (inv[t] <= 0) delete inv[t]; }
  else if (HAND.t === t) { inv[t] = (inv[t] || 0) + HAND.n; HAND = null; }
  else return;
  SND.pick(); rebuildSlots(); renderInv();
}
function clickGrid(i) {
  const g = GRID[i];
  if (!HAND) { if (g) { HAND = g; GRID[i] = null; } }
  else if (!g) { GRID[i] = { t: HAND.t, n: 1 }; if (--HAND.n <= 0) HAND = null; }
  else if (g.t === HAND.t) { g.n++; if (--HAND.n <= 0) HAND = null; }
  else { GRID[i] = HAND; HAND = g; }
  SND.pick(); renderInv();
}
function doCraft(r, nt) {
  if (!r || (r.table && !nt)) return;
  for (let i = 0; i < 9; i++) { const g = GRID[i]; if (g) { g.n--; if (g.n <= 0) GRID[i] = null; } }
  give(r.out[0], r.out[1]); renderInv();
}
function renderInv() {
  if (!invOpen) return;
  const nt = nearTable();
  $('craftnote').textContent = nt ? 'ترابيزة التصنيع قريبة ✓' : 'أدوات الشغل محتاجة ترابيزة تصنيع جنبك';
  const c3 = $('craft3'); c3.innerHTML = '';
  for (let i = 0; i < 9; i++) {
    const g = GRID[i], d = slotEl(g ? g.t : 0, g ? g.n : 0);
    d.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); clickGrid(i); });
    c3.appendChild(d);
  }
  const r = matchRecipe(), out = $('cout');
  out.innerHTML = ''; out.style.backgroundImage = ''; out.classList.remove('on');
  if (r && (!r.table || nt)) {
    const d = slotEl(r.out[0], r.out[1]);
    out.style.backgroundImage = d.style.backgroundImage;
    if (r.out[1] > 1) { const e = document.createElement('em'); e.textContent = r.out[1]; out.appendChild(e); }
    out.classList.add('on');
  }
  out.onpointerdown = ev => { ev.preventDefault(); ev.stopPropagation(); doCraft(r, nt); };
  const ar = $('iarm');
  if (ar) {
    ar.innerHTML = '';
    for (let i = 0; i < 4; i++) {
      const id = armour[i], d = slotEl(id || 0, 0, id ? 'on' : '');
      if (id) { const e = document.createElement('em'); e.textContent = Math.max(0, Math.round(durOf(id) / maxDur(id) * 100)) + '%'; d.appendChild(e); }
      d.title = id ? nm(id) : ARM_SLOT[i] + ' (فاضي)';
      bindTip(d, id);
      d.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); if (!armour[i]) return; const id2 = armour[i]; armour[i] = 0; inv[id2] = (inv[id2] || 0) + 1; SND.pick(); rebuildSlots(); renderInv(); updGear(); });
      ar.appendChild(d);
    }
  }
  const gr = $('igrid'); gr.innerHTML = '';
  const items = Object.keys(inv).map(Number).filter(t => inv[t] > 0);
  let shown = 0;
  for (const t of items) {
    if (shown++ >= 27) break;
    const d = slotEl(t, inv[t]);
    d.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); clickInv(t); });
    bindTip(d, t);
    gr.appendChild(d);
  }
  for (let i = shown; i < 27; i++) gr.appendChild(slotEl(0, 0));
  const hr = $('ihot'); hr.innerHTML = '';
  for (let i = 0; i < 9; i++) {
    const t = SLOTS[i];
    const d = slotEl(t, t ? (inv[t] || 0) : 0, i === sel ? 'on' : '');
    d.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); pick(i); renderInv(); });
    bindTip(d, t);
    hr.appendChild(d);
  }
  const pw = $('ipalwrap'), pal = $('ipal');
  pw.hidden = MODE === 'surv';
  if (MODE !== 'surv') {
    pal.innerHTML = '';
    for (const t of Object.keys(TYPES).map(Number)) {
      const d = slotEl(t, 0, HOT[sel] === t ? 'on' : '');
      d.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); HOT[sel] = t; SLOTS = HOT.slice(); renderHotbar(); renderInv(); });
      pal.appendChild(d);
    }
  }
  const hd = slotEl(HAND ? HAND.t : 0, HAND ? HAND.n : 0, 'hand');
  const cur = $('ihand'); cur.innerHTML = ''; cur.appendChild(hd);
  hd.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); if (!HAND) return; putBack(HAND); HAND = null; SND.pick(); rebuildSlots(); renderInv(); });
}

/* ================= طاولة السحر ================= */
const ENCH = {
  prot: { n: 'حماية', max: 4, base: 2, on: id => !!ARMOUR[id] },
  dur: { n: 'متانة', max: 3, base: 2, on: id => !!TOOLS[id] || !!ARMOUR[id] },
  sharp: { n: 'حدّة', max: 5, base: 1, on: id => { const t = TOOLS[id]; return !!t && (t.k === 'sword' || t.k === 'axe'); } },
  spd: { n: 'سرعة تعدين', max: 5, base: 1, on: id => { const t = TOOLS[id]; return !!t && t.k !== 'sword'; } },
  fort: { n: 'غلّة', max: 3, base: 3, on: id => { const t = TOOLS[id]; return !!t && (t.k === 'pick' || t.k === 'axe' || t.k === 'shovel'); } }
};
const ENCH_KEYS = ['prot', 'dur', 'sharp', 'spd', 'fort'];
const ROMAN = ['', '١', '٢', '٣', '٤', '٥'];
let eSel = 0, eOffers = [], eKey = '';
function nearEnch() { const x = Math.floor(P.x), y = Math.floor(P.y), z = Math.floor(P.z); for (let dx = -5; dx <= 5; dx++) for (let dy = -3; dy <= 3; dy++) for (let dz = -5; dz <= 5; dz++) if (get(x + dx, y + dy, z + dz) === 24) return true; return false; }
function enchName(id) {
  const e = ench[id]; if (!e) return '';
  const out = [];
  for (const k of ENCH_KEYS) if (e[k]) out.push(ENCH[k].n + ' ' + ROMAN[e[k]]);
  return out.join(' · ');
}
function rollOffers(id) {
  const cur = ench[id] || {};
  const pool = ENCH_KEYS.filter(k => ENCH[k].on(id) && (cur[k] || 0) < ENCH[k].max);
  const out = [];
  for (let i = 0; i < 3 && pool.length; i++) {
    const k = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
    const minL = Math.max(1, (cur[k] || 0) + 1), lv = minL + Math.floor(Math.random() * (ENCH[k].max - minL + 1));
    out.push({ k, lv, cl: ENCH[k].base * lv, cp: Math.max(1, Math.ceil(lv / 2)) });
  }
  return out;
}
function applyEnch(o) {
  const id = eSel; if (!id || !ENCH[o.k]) return;
  if (xpLvl < o.cl) { hint('محتاج مستوى ' + o.cl); return; }
  if ((inv[34] || 0) < o.cp) { hint('محتاج ' + o.cp + ' لازورد'); return; }
  xpLvl -= o.cl;
  if (xp >= xpNeed(xpLvl)) xp = Math.max(0, xpNeed(xpLvl) - 1);
  inv[34] = (inv[34] || 0) - o.cp; if (inv[34] <= 0) delete inv[34];
  const mBefore = maxDur(id);
  ench[id] = ench[id] || {};
  ench[id][o.k] = Math.max(ench[id][o.k] || 0, o.lv);
  const mAfter = maxDur(id);
  if (mAfter > mBefore && (id in dura)) dura[id] = Math.min(mAfter, dura[id] + (mAfter - mBefore));
  SND.pick(); drawXp(); refreshInv(); saveState();
  hint(nm(id) + ': ' + ENCH[o.k].n + ' ' + ROMAN[o.lv]);
  eKey = ''; renderEnch();
}
function renderEnch() {
  if (panelOpen !== 'ench') return;
  const ids = Object.keys(inv).map(Number).filter(t => inv[t] > 0 && (TOOLS[t] || ARMOUR[t]));
  if (ids.indexOf(eSel) < 0) { eSel = ids[0] || 0; eKey = ''; }
  const pk = $('epick'); pk.innerHTML = '';
  if (!ids.length) pk.innerHTML = '<div class="eempty">مفيش أدوات ولا دروع في الشنطة</div>';
  for (const t of ids) {
    const d = slotEl(t, 0, t === eSel ? 'on' : '');
    d.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); eSel = t; eKey = ''; renderEnch(); });
    bindTip(d, t);
    pk.appendChild(d);
  }
  $('eitem').style.backgroundImage = eSel ? 'url(' + tileURLc(eSel) + ')' : '';
  $('eitemName').textContent = eSel ? nm(eSel) : '—';
  $('eitemEnch').textContent = (eSel && enchName(eSel)) || 'من غير سحر';
  $('expbar2').style.width = Math.min(100, (xp / xpNeed(xpLvl)) * 100) + '%';
  $('exptxt').innerHTML = '<span>المستوى ' + xpLvl + '</span><span>' + xp + ' / ' + xpNeed(xpLvl) + '</span>';
  $('lapisIc').style.backgroundImage = 'url(' + iconFor(34) + ')';
  $('lapisN').textContent = inv[34] || 0;
  const box = $('eoffers'); box.innerHTML = '';
  if (!eSel) { box.innerHTML = '<div class="eempty">اختار قطعة الأول</div>'; $('enote').textContent = ''; return; }
  if (eKey !== String(eSel)) { eKey = String(eSel); eOffers = rollOffers(eSel); }
  if (!eOffers.length) box.innerHTML = '<div class="eempty">القطعة دي مليانة سحر — مفيش عروض جديدة</div>';
  for (const o of eOffers) {
    const okL = xpLvl >= o.cl, okP = (inv[34] || 0) >= o.cp, ok = okL && okP;
    const row = document.createElement('button');
    row.className = 'eoffer' + (ok ? '' : ' off');
    row.innerHTML = '<b>' + ENCH[o.k].n + ' ' + ROMAN[o.lv] + '</b><em>مستوى ' + o.cl + ' · ' + o.cp + ' لازورد</em>';
    row.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); if (!ok) { hint(!okL ? 'محتاج مستوى ' + o.cl : 'محتاج ' + o.cp + ' لازورد'); return; } applyEnch(o); });
    box.appendChild(row);
  }
  $('enote').textContent = nearEnch() ? 'جنب الطاولة ✓ · السحر بيتخزن على نوع القطعة' : 'بعدت عن الطاولة — لازم تقف جنبها';
}
function openEnch() {
  if (MODE !== 'surv') { hint('طاولة السحر في وضع البقاء بس'); return; }
  if (!nearEnch()) { hint('لازم تقف جنب طاولة سحر'); return; }
  openPanel('ench');
}
/* ---------- تلميح القطعة ---------- */
let tipT = 0, tipEl = null;
function tipHTML(id) {
  if (!id) return '';
  const e = ench[id];
  let h = '<b>' + nm(id) + '</b>';
  const lines = [];
  for (const k of ENCH_KEYS) if (e && e[k]) lines.push(ENCH[k].n + ' ' + ROMAN[e[k]]);
  if (lines.length) h += '<em>' + lines.join('<br>') + '</em>';
  const m = maxDur(id);
  if (m) h += '<u>العمر: ' + Math.max(0, Math.round(durOf(id) / m * 100)) + '%</u>';
  return h;
}
function showTip(el, id) {
  if (!id) return;
  tipEl = tipEl || $('tip');
  if (!tipEl) return;
  tipEl.innerHTML = tipHTML(id);
  tipEl.hidden = false;
  const r = el.getBoundingClientRect(), w = tipEl.offsetWidth, hh = tipEl.offsetHeight;
  let x = r.left + r.width / 2 - w / 2, y = r.top - hh - 8;
  if (y < 8) y = r.bottom + 8;
  tipEl.style.left = Math.max(8, Math.min(innerWidth - w - 8, x)) + 'px';
  tipEl.style.top = y + 'px';
  clearTimeout(tipT); tipT = setTimeout(hideTip, 2600);
}
function hideTip() { if (tipEl) tipEl.hidden = true; }
function bindTip(el, id) {
  if (!id) return;
  el.addEventListener('pointerenter', () => showTip(el, id));
  el.addEventListener('pointerleave', hideTip);
}

/* ---------- أيقونات بيكسل مرسومة في الصفحة (مش إيموجي) ---------- */
function pxIcon(name) {
  const PIC = (pxIcon.c = pxIcon.c || {});
  if (PIC[name]) return PIC[name];
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const W = '#eef4ff', D = '#0a0910';
  const P = (x, y, w, h, col) => { g.fillStyle = col || W; g.fillRect(x * 2, y * 2, w * 2, h * 2); };
  if (name === 'up') { P(7, 3, 2, 2); P(5, 5, 2, 2); P(9, 5, 2, 2); P(3, 7, 2, 2); P(11, 7, 2, 2); P(7, 7, 2, 8); }
  if (name === 'pick') {
    P(2, 2, 12, 2, '#dfe4ec'); P(2, 4, 2, 3, '#dfe4ec'); P(12, 4, 2, 3, '#dfe4ec');
    for (let i = 0; i < 5; i++) P(8 - i, 6 + i, 2, 2, '#b07a42');
  }
  if (name === 'cube') {
    P(6, 2, 4, 1, '#7ee6f5'); P(4, 3, 8, 1, '#7ee6f5'); P(2, 4, 12, 2, '#7ee6f5');
    P(2, 6, 6, 8, '#3f8f9c'); P(8, 6, 6, 8, '#00b6c9');
    P(2, 14, 12, 1, D);
  }
  if (name === 'fly') { P(7, 1, 2, 13, W); P(2, 5, 12, 2, W); P(5, 12, 6, 2, W); P(3, 5, 2, 2, '#9fd8ff'); P(11, 5, 2, 2, '#9fd8ff'); }
  if (name === 'hammer') {
    P(2, 2, 9, 5, '#dfe4ec'); P(2, 7, 9, 1, '#9aa3b5');
    for (let i = 0; i < 5; i++) P(9 - i, 8 + i, 2, 2, '#b07a42');
  }
  if (name === 'bag') {
    P(4, 4, 8, 2, '#7ee6f5'); P(3, 6, 10, 8, '#00b6c9'); P(6, 2, 4, 2, '#7ee6f5');
    P(5, 8, 6, 1, D); P(7, 10, 2, 3, D);
  }
  if (name === 'back') { P(3, 7, 10, 2, W); P(10, 5, 2, 2, W); P(12, 7, 2, 2, W); P(10, 9, 2, 2, W); }
  if (name === 'close') { for (let i = 0; i < 8; i++) { P(4 + i, 4 + i, 1, 1, W); P(11 - i, 4 + i, 1, 1, W); } }
  if (name === 'sun') { P(6, 3, 4, 4, '#ffd24a'); P(4, 4, 2, 2, '#ffd24a'); P(10, 4, 2, 2, '#ffd24a'); P(7, 1, 2, 2, '#ffd24a'); P(7, 8, 2, 2, '#ffd24a'); P(1, 7, 2, 2, '#ffd24a'); P(13, 7, 2, 2, '#ffd24a'); P(3, 10, 2, 2, '#ffd24a'); P(11, 10, 2, 2, '#ffd24a'); }
  if (name === 'moon') { P(6, 2, 5, 3, '#dfe6f5'); P(4, 4, 3, 6, '#dfe6f5'); P(6, 9, 5, 3, '#dfe6f5'); P(9, 4, 3, 5, '#0d1220'); }
  if (name === 'person') { P(6, 2, 4, 4, W); P(5, 7, 6, 6, W); P(3, 7, 2, 5, W); P(11, 7, 2, 5, W); P(5, 13, 2, 2, W); P(9, 13, 2, 2, W); }
  if (name === 'sound') { P(2, 6, 2, 4, W); P(4, 4, 2, 8, W); P(7, 6, 1, 4, W); P(9, 4, 1, 8, W); }
  if (name === 'mute') { P(2, 6, 2, 4, W); P(4, 4, 2, 8, W); for (let i = 0; i < 5; i++) { P(8 + i, 5 + i, 1, 1, '#ff7a8a'); P(12 - i, 5 + i, 1, 1, '#ff7a8a'); } }
  if (name === 'ench') { P(2, 11, 12, 2, '#8b6fd6'); P(3, 13, 10, 2, '#5a4794'); P(4, 7, 8, 4, '#c9a15e'); P(5, 6, 6, 1, '#ffd24a'); P(10, 2, 2, 2, '#7ee6f5'); P(3, 3, 1, 1, '#7ee6f5'); P(12, 5, 1, 1, '#a78bfa'); }
  return (PIC[name] = c.toDataURL());
}
const ICON_BTN = { bJump: 'up', bBreak: 'pick', bPlace: 'cube', bFly: 'fly', bCraft: 'bag', iclose: 'close', bEnch: 'ench' };
function paintIcons() {
  for (const id in ICON_BTN) { const el = $(id); if (el) { el.textContent = ''; el.style.backgroundImage = 'url(' + pxIcon(ICON_BTN[id]) + ')'; } }
  document.querySelectorAll('.pxi').forEach(el => { el.style.backgroundImage = 'url(' + pxIcon(el.dataset.i) + ')'; });
  if (typeof syncMute === 'function') syncMute();
}
function renderCraft() { if (invOpen) renderInv(); }
addEventListener('beforeunload', saveState); document.addEventListener('visibilitychange', () => { if (document.hidden) saveState(); });
function toggleCraft() { invOpen ? closeCraft() : openCraft(); }
function openCraft() { if (panelOpen) closePanels(true); invOpen = true; mining = false; renderInv(); $('inv').hidden = false; if (document.exitPointerLock && !touchUI) document.exitPointerLock(); }
function closeCraft() {
  if (HAND) { putBack(HAND); HAND = null; }
  for (let i = 0; i < 9; i++) if (GRID[i]) { putBack(GRID[i]); GRID[i] = null; }
  const was = invOpen; invOpen = false; $('inv').hidden = true; rebuildSlots(); if (typeof hideTip === 'function') hideTip();
  if (was && playing && !touchUI && canvas.requestPointerLock) canvas.requestPointerLock();
}
addEventListener('keydown', e => { if (e.code === 'KeyE' && playing) { toggleCraft(); } });
addEventListener('keydown', e => { if (e.code === 'KeyF' && MODE === 'surv' && playing && inv[30] > 0 && hp < 20) { inv[30]--; if (inv[30] <= 0) delete inv[30]; hp = Math.min(20, hp + 6); drawHearts(); SND.pick(); rebuildSlots(); } });
document.addEventListener('pointerlockchange', () => { if (invOpen && document.pointerLockElement !== canvas) { /* الشنطة مفتوحة */ } });
$('iclose').addEventListener('pointerdown', e => { e.preventDefault(); closeCraft(); });

/* ---------- حلقة ---------- */
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  handCam.aspect = w / h; handCam.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();
let last = performance.now(), posEl = document.getElementById('pos'), fr = 0;
const fpsEl = document.getElementById('fps');
if (/[?&]fps/.test(location.search)) fpsEl.hidden = false;
const PERF = { frames: 0, t0: performance.now(), fps: 0, worst: 0 };
function perf(now, dt) {
  PERF.frames++; PERF.worst = Math.max(PERF.worst, dt * 1000);
  if (now - PERF.t0 >= 1000) { PERF.fps = PERF.frames * 1000 / (now - PERF.t0); PERF.frames = 0; PERF.t0 = now; if (!fpsEl.hidden) fpsEl.textContent = PERF.fps.toFixed(0) + ' fps · ' + (PERF.calls || 0) + ' calls · ' + ((PERF.tris || 0) / 1000).toFixed(0) + 'k tris · worst ' + PERF.worst.toFixed(0) + 'ms'; PERF.worst = 0; }
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const tt = now / 1000;
  perf(now, dt);
  if (playing) { step(dt); if (MODE === 'surv') survStep(dt); }
  if (drops.length) updateDrops(dt);
  applyCamera();
  updateChar(dt);
  skyMesh.position.copy(camera.position);
  waterTex.offset.x = (tt * 0.02) % 1; waterTex.offset.y = (tt * 0.013) % 1;
  seaTex.offset.x = waterTex.offset.x; seaTex.offset.y = waterTex.offset.y;
  clouds.position.x = Math.sin(tt * 0.01) * 26; clouds.position.z = Math.cos(tt * 0.008) * 18;
  /* الإيد: تمايل مع المشي وضربة عند الكسر/البناء */
  syncHand();
  const walking = playing && P.ground && (Math.abs(P.vx) + Math.abs(P.vz) > 0.6);
  bobT += dt * (walking ? 7 : 0);
  swing = Math.max(0, swing - dt * 4.6);
  const sw = Math.sin(swing * Math.PI);
  handRoot.position.set(0.55 - sw * 0.05, -0.46 + Math.sin(bobT) * 0.012 + sw * 0.05, -0.95 + sw * 0.09);
  handRoot.rotation.set(0.28 + sw * 0.8, -0.5, 0.22);
  const r = playing ? ray() : null;
  if (r) { hl.visible = true; hl.position.set(r.x + .5, r.y + .5, r.z + .5); } else hl.visible = false;
  updLook(r);
  if (++fr % 15 === 0) posEl.textContent = 'X ' + Math.floor(P.x) + '  Y ' + Math.floor(P.y) + '  Z ' + Math.floor(P.z) + (P.fly ? '  طيران' : '');
  renderer.render(scene, camera);
  PERF.calls = renderer.info.render.calls; PERF.tris = renderer.info.render.triangles;
  if (playing && SET.cam === 0) { renderer.autoClear = false; renderer.clearDepth(); renderer.render(handScene, handCam); PERF.handCalls = renderer.info.render.calls; renderer.autoClear = true; }
}
requestAnimationFrame(frame);

/* ================= الإعدادات ================= */
const SET_KEY = 'volthub.blockworld.set.v1';
const SET = Object.assign({ sfx: 80, mus: 55, sens: 100, qual: 1, cam: 0 }, (() => { try { return JSON.parse(localStorage.getItem(SET_KEY) || '{}'); } catch (e) { return {}; } })());
function saveSet() { try { localStorage.setItem(SET_KEY, JSON.stringify(SET)); } catch (e) {} }
const QUAL_FOG = [[16, 44], [30, 78], [40, 112]];
const CAM_N = ['أول', 'تالت', 'قدام'];
let panelOpen = '';
function applySet(quiet) {
  SND.setSfx(SET.sfx / 100); SND.setMusic(SET.mus / 100);
  if (scene.fog) { scene.fog.near = QUAL_FOG[SET.qual][0]; scene.fog.far = QUAL_FOG[SET.qual][1]; }
  const dpr = window.devicePixelRatio || 1;
  const pr = SET.qual === 0 ? 1 : SET.qual === 1 ? Math.min(1.5, dpr) : Math.min(2, dpr);
  renderer.setPixelRatio(pr); resize();
  const cn = $('camN'); if (cn) cn.textContent = SET.cam + 1;
  if (!quiet) saveSet();
}

/* ================= موديل اللاعب ================= */
/* أوجه السكن في تخطيط 64×64 */
const SKF = {
  head: { r: [0, 8], l: [16, 8], t: [8, 0], b: [16, 0], f: [8, 8], k: [24, 8], w: 8, h: 8 },
  body: { r: [16, 20], l: [28, 20], t: [20, 16], b: [28, 16], f: [20, 20], k: [32, 20], w: 8, h: 12 },
  armR: { r: [40, 20], l: [48, 20], t: [44, 16], b: [48, 16], f: [44, 20], k: [52, 20], w: 4, h: 12 },
  armL: { r: [32, 52], l: [40, 52], t: [36, 48], b: [40, 48], f: [36, 52], k: [44, 52], w: 4, h: 12 },
  legR: { r: [0, 20], l: [8, 20], t: [4, 16], b: [8, 16], f: [4, 20], k: [12, 20], w: 4, h: 12 },
  legL: { r: [16, 52], l: [24, 52], t: [20, 48], b: [24, 48], f: [20, 52], k: [28, 52], w: 4, h: 12 }
};
let skinCv = null;
function faceMat(cv, r, w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.drawImage(cv, r[0], r[1], w, h, 0, 0, w, h);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map: t });
}
function partMats(cv, part) {
  const d = SKF[part];
  return [faceMat(cv, d.r, d.w, d.h), faceMat(cv, d.l, d.w, d.h), faceMat(cv, d.t, d.w, d.h), faceMat(cv, d.b, d.w, d.h), faceMat(cv, d.k, d.w, d.h), faceMat(cv, d.f, d.w, d.h)];
}
function partM(cv, part, color) {
  return cv ? partMats(cv, part) : new THREE.MeshBasicMaterial({ color: new THREE.Color(color) });
}
function buildChar(colors, cv) {
  const g = new THREE.Group();
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.52), partM(cv, 'head', colors.head)); head.position.y = 1.62;
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.64, 0.3), partM(cv, 'body', colors.body)); body.position.y = 1.04;
  const armG = new THREE.BoxGeometry(0.17, 0.6, 0.17); armG.translate(0, -0.3, 0);
  const armL = new THREE.Mesh(armG, partM(cv, 'armL', colors.arms)); armL.position.set(-0.34, 1.32, 0);
  const armR = new THREE.Mesh(armG, partM(cv, 'armR', colors.arms)); armR.position.set(0.34, 1.32, 0);
  const legG = new THREE.BoxGeometry(0.2, 0.72, 0.2); legG.translate(0, -0.36, 0);
  const legL = new THREE.Mesh(legG, partM(cv, 'legL', colors.legs)); legL.position.set(-0.13, 0.72, 0);
  const legR = new THREE.Mesh(legG, partM(cv, 'legR', colors.legs)); legR.position.set(0.13, 0.72, 0);
  const eG = new THREE.BoxGeometry(0.1, 0.1, 0.02), eM = new THREE.MeshBasicMaterial({ color: 0x191826 });
  const e1 = new THREE.Mesh(eG, eM); e1.position.set(-0.12, 1.68, -0.27);
  const e2 = new THREE.Mesh(eG, eM); e2.position.set(0.12, 1.68, -0.27);
  e1.visible = e2.visible = !cv;
  g.add(head, body, armL, armR, legL, legR, e1, e2);
  g.userData = { head, body, armL, armR, legL, legR, e1, e2, colors, cv };
  return g;
}
const playerModel = buildChar({ head: '#e9b98d', body: '#00b6c9', arms: '#e9b98d', legs: '#3a3752' }, null);
playerModel.visible = false; scene.add(playerModel);
let walkT = 0;
function applySkinTo(g, colors, cv) {
  const u = g.userData;
  const set = (m, part, c) => {
    if (Array.isArray(m.material)) m.material.forEach(x => { if (x.map) x.map.dispose(); x.dispose(); });
    else m.material.dispose();
    m.material = partM(cv, part, c);
  };
  set(u.head, 'head', colors.head); set(u.body, 'body', colors.body);
  set(u.armL, 'armL', colors.arms); set(u.armR, 'armR', colors.arms);
  set(u.legL, 'legL', colors.legs); set(u.legR, 'legR', colors.legs);
  if (u.e1) u.e1.visible = u.e2.visible = !cv;
  u.colors = colors; u.cv = cv;
}
function updateChar(dt) {
  const show = SET.cam !== 0 && playing;
  playerModel.visible = show;
  if (!show) return;
  playerModel.position.set(P.x, P.y, P.z);
  playerModel.rotation.y = P.yaw;
  const sp = Math.hypot(P.vx, P.vz);
  walkT += dt * (sp > 0.7 ? 8 : 0);
  const sw = Math.sin(walkT) * Math.min(1, sp / 4) * 0.75;
  const u = playerModel.userData;
  u.armL.rotation.x = sw; u.armR.rotation.x = -sw;
  u.legL.rotation.x = -sw; u.legR.rotation.x = sw;
}
function applyCamera() {
  const eyeY = P.y + EYE;
  if (SET.cam === 0) { camera.position.set(P.x, eyeY, P.z); camera.rotation.set(P.pitch, P.yaw, 0); return; }
  const d = aimDir();
  let dist = SET.cam === 1 ? 4.6 : 3.3;
  const pt = new THREE.Vector3();
  if (SET.cam === 1) {
    pt.set(P.x, eyeY + 0.4, P.z).addScaledVector(d, -dist);
    for (let i = 0; i < 7 && get(Math.floor(pt.x), Math.floor(pt.y), Math.floor(pt.z)); i++) { dist -= 0.45; pt.set(P.x, eyeY + 0.4, P.z).addScaledVector(d, -dist); }
    camera.position.copy(pt);
    camera.lookAt(P.x, eyeY - 0.3, P.z);
  } else {
    pt.set(P.x, eyeY, P.z).addScaledVector(d, dist);
    for (let i = 0; i < 7 && get(Math.floor(pt.x), Math.floor(pt.y), Math.floor(pt.z)); i++) { dist -= 0.45; pt.set(P.x, eyeY, P.z).addScaledVector(d, dist); }
    camera.position.copy(pt);
    camera.lookAt(P.x, eyeY - 0.1, P.z);
  }
}

/* ================= السكنات ================= */
const SKIN_KEY = 'volthub.blockworld.skins.v1';
const SKIN_ART = [
  { n: 'كلاسيك', skin: '#e9b98d', hair: '#3a2a1e', shirt: '#00b6c9', shirt2: '#0b9fb0', pants: '#3a3752', shoe: '#1f1b2e' },
  { n: 'نيون', skin: '#f2f6ff', hair: '#00e5ff', shirt: '#00e5ff', shirt2: '#007c8c', pants: '#123a44', shoe: '#0a2530' },
  { n: 'ليل', skin: '#c9c2e8', hair: '#15112b', shirt: '#2b2350', shirt2: '#3b2f66', pants: '#15112b', shoe: '#0b0817' },
  { n: 'رمل', skin: '#f0d3a8', hair: '#6b4a2a', shirt: '#c9a15e', shirt2: '#a9834a', pants: '#8a6a3c', shoe: '#4a3720' },
  { n: 'نار', skin: '#ffd7a8', hair: '#8a2a10', shirt: '#ff6b3d', shirt2: '#c8431f', pants: '#5a1f12', shoe: '#2e0f08' },
  { n: 'زمرد', skin: '#dff3e4', hair: '#1f6b3f', shirt: '#2fbf71', shirt2: '#1d8a52', pants: '#123a28', shoe: '#0a2118' }
];
function makeSkinCv(p) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  R(0, 0, 32, 16, p.hair);
  R(0, 8, 32, 8, p.hair);
  R(8, 8, 8, 8, p.skin);
  R(10, 11, 1, 1, '#1a1526'); R(13, 11, 1, 1, '#1a1526');
  R(11, 14, 2, 1, '#8a4a3a');
  R(16, 16, 24, 16, p.shirt);
  R(20, 20, 8, 12, p.shirt);
  R(20, 23, 8, 2, p.shirt2);
  R(16, 24, 4, 12, p.shirt); R(28, 24, 4, 12, p.shirt);
  R(40, 16, 16, 16, p.skin);
  R(44, 20, 4, 12, p.skin);
  R(44, 20, 4, 3, p.shirt);
  R(32, 48, 16, 16, p.skin);
  R(36, 52, 4, 12, p.skin);
  R(36, 52, 4, 3, p.shirt);
  R(0, 16, 16, 16, p.pants);
  R(4, 20, 4, 12, p.pants);
  R(4, 28, 4, 4, p.shoe);
  R(16, 48, 16, 16, p.pants);
  R(20, 52, 4, 12, p.pants);
  R(20, 60, 4, 4, p.shoe);
  return c;
}
const skinCache = {};
function presetCv(i) { return skinCache[i] || (skinCache[i] = makeSkinCv(SKIN_ART[i])); }
function skinThumb(cv) {
  const c = document.createElement('canvas'); c.width = 40; c.height = 58;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.drawImage(cv, 8, 8, 8, 8, 4, 2, 32, 32);
  g.drawImage(cv, 20, 20, 8, 12, 4, 36, 32, 20);
  return c.toDataURL();
}
const SKIN_PRESETS = SKIN_ART.map(a => ({ n: a.n, c: { head: a.skin, body: a.shirt, arms: a.skin, legs: a.pants } }));
function skinLoad() {
  let o = null;
  try { o = JSON.parse(localStorage.getItem(SKIN_KEY) || 'null'); } catch (e) {}
  return Object.assign({ list: [], active: -1, cur: Object.assign({}, SKIN_PRESETS[0].c), img: '' }, o || {});
}
let SK = skinLoad();
function skinSave() { try { localStorage.setItem(SKIN_KEY, JSON.stringify(SK)); } catch (e) {} }
let skinTex = null;
function skinCanvasFromImage(im) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const h = im.height === 32 ? 32 : 64;
  g.drawImage(im, 0, 0, im.width, im.height, 0, 0, 64, h);
  if (h === 32) {
    const mir = (sx, sy, w, hh, dx, dy) => { g.save(); g.translate(dx + w, dy); g.scale(-1, 1); g.drawImage(c, sx, sy, w, hh, 0, 0, w, hh); g.restore(); };
    mir(44, 16, 16, 16, 32, 48);
    mir(4, 16, 16, 16, 16, 48);
  }
  return c;
}
function skinTexture(cb) {
  if (!SK.img) { skinCv = null; cb && cb(); return; }
  const im = new Image();
  im.onload = () => { skinCv = skinCanvasFromImage(im); cb && cb(); };
  im.onerror = () => { skinCv = null; cb && cb(); };
  im.src = SK.img;
}
function applySkin() {
  skinTexture(() => {
    applySkinTo(playerModel, SK.cur, skinCv);
    if (pvChar) applySkinTo(pvChar, SK.cur, skinCv);
    renderPreview();
  });
}

/* معاينة 3D صغيرة */
let pvR = null, pvScene = null, pvCam = null, pvChar = null;
function initPreview() {
  const cv = $('skprev'); if (!cv) return;
  if (!pvR) {
    pvR = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    pvR.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    pvScene = new THREE.Scene();
    pvCam = new THREE.PerspectiveCamera(34, 150 / 190, 0.1, 30);
    pvCam.position.set(0, 1.02, 4.35); pvCam.lookAt(0, 0.92, 0);
    pvChar = buildChar(SK.cur, skinCv);
    pvChar.rotation.y = Math.PI + 0.42;
    pvScene.add(pvChar);
  }
  pvR.setSize(150, 190, false);
  renderPreview();
}
function renderPreview() { if (pvR && pvScene) pvR.render(pvScene, pvCam); }

/* ================= منيو البناء (كتاب) ================= */
const BK_CAT = [
  { id: 'blocks', n: 'بلوكات', ok: t => !!TYPES[t] },
  { id: 'tools', n: 'أدوات', ok: t => !!TOOLS[t] },
  { id: 'armour', n: 'دروع', ok: t => !!ARMOUR[t] },
  { id: 'mats', n: 'خامات', ok: t => !TYPES[t] && !TOOLS[t] && !ARMOUR[t] }
];
let bkCat = 'blocks', bkSel = -1;
function bkNeed(r) {
  const c = {};
  if (r.s) { for (const k in r.s) c[k] = (c[k] || 0) + r.s[k]; }
  if (r.p) for (const row of r.p) for (const ch of row) { const t = r.k[ch]; if (t) c[t] = (c[t] || 0) + 1; }
  return c;
}
function bkList() {
  const cat = BK_CAT.find(c => c.id === bkCat) || BK_CAT[0];
  return RECIPES.filter(r => cat.ok(r.out[0]));
}
function renderBook() {
  const tabs = $('bkTabs');
  tabs.innerHTML = '';
  BK_CAT.forEach(c => {
    const b = document.createElement('button');
    b.className = 'bktab' + (c.id === bkCat ? ' on' : '');
    b.textContent = c.n;
    b.onclick = () => { bkCat = c.id; bkSel = -1; renderBook(); };
    tabs.appendChild(b);
  });
  const list = bkList();
  if (bkSel < 0 || bkSel >= list.length) bkSel = list.length ? 0 : -1;
  const box = $('bkList'); box.innerHTML = '';
  list.forEach((r, i) => {
    const d = document.createElement('button');
    d.className = 'bkitem' + (i === bkSel ? ' on' : '');
    d.style.backgroundImage = 'url(' + tileURLc(r.out[0]) + ')';
    d.title = r.n;
    d.onclick = () => { bkSel = i; renderBook(); };
    box.appendChild(d);
  });
  const r = list[bkSel];
  $('bkIcon').style.backgroundImage = r ? 'url(' + tileURLc(r.out[0]) + ')' : '';
  $('bkName').textContent = r ? (r.n || nm(r.out[0])) : 'مفيش وصفات هنا';
  $('bkDesc').textContent = r ? (TYPES[r.out[0]] ? 'بلوك للبناء' : TOOLS[r.out[0]] ? KIND_N[TOOLS[r.out[0]].k] + ' ' + TIER_N[TOOLS[r.out[0]].tier] : ARMOUR[r.out[0]] ? ARMOUR[r.out[0]].n : 'خامة') : '';
  const req = $('bkReq'); req.innerHTML = '';
  let can = true;
  if (r) {
    const need = bkNeed(r);
    for (const k in need) {
      const t = +k, have = inv[t] || 0, ok = have >= need[k];
      if (!ok) can = false;
      const d = document.createElement('div');
      d.className = 'bkrow' + (ok ? ' ok' : '');
      d.innerHTML = '<i style="background-image:url(' + tileURLc(t) + ')"></i><b>' + nm(t) + '</b><em>' + have + ' / ' + need[k] + '</em>';
      req.appendChild(d);
    }
    if (!Object.keys(need).length) req.innerHTML = '<div class="bkrow ok"><b>مفيش مواد مطلوبة</b></div>';
  }
  $('bkQuick').disabled = !r || !can || MODE !== 'surv';
  $('bkHot').disabled = !r || !TYPES[r.out[0]] || MODE === 'surv';
}
function bkQuick() {
  const list = bkList(), r = list[bkSel];
  if (!r || MODE !== 'surv') return;
  const need = bkNeed(r);
  for (const k in need) if ((inv[k] || 0) < need[k]) { hint('مفيش ' + nm(+k) + ' كفاية'); return; }
  for (const k in need) { inv[k] -= need[k]; if (inv[k] <= 0) delete inv[k]; }
  give(r.out[0], r.out[1]);
  SND.pick(); renderBook(); renderInv();
}
function bkHot() {
  const list = bkList(), r = list[bkSel];
  if (!r || !TYPES[r.out[0]]) return;
  HOT[sel] = r.out[0]; SLOTS = HOT.slice(); renderHotbar(); renderInv();
  hint('اتحط في الشريط');
}

/* ================= اللوحات ================= */
function openPanel(id) {
  if (panelOpen === id) { closePanels(); return; }
  closePanels(true);
  if (invOpen) closeCraft();
  panelOpen = id; $(id).hidden = false;
  if (id === 'set') syncSetUI();
  if (id === 'book') renderBook();
  if (id === 'skin') { initPreview(); syncSkinUI(); applySkin(); }
  if (id === 'ench') { eKey = ''; renderEnch(); }
  if (document.exitPointerLock && !touchUI) document.exitPointerLock();
}
function closePanels(silent) {
  if (typeof hideTip === 'function') hideTip();
  if (!panelOpen) return;
  const was = panelOpen; $(was).hidden = true; panelOpen = '';
  if (!silent && was && playing && !touchUI && canvas.requestPointerLock) canvas.requestPointerLock();
}
function syncSetUI() {
  if (!$('sSfx')) return;
  $('sSfx').value = SET.sfx; $('sSfxV').textContent = SET.sfx;
  $('sMus').value = SET.mus; $('sMusV').textContent = SET.mus;
  $('sSens').value = SET.sens; $('sSensV').textContent = SET.sens;
  [...$('sQual').children].forEach(b => b.classList.toggle('on', +b.dataset.q === SET.qual));
  [...$('sCam').children].forEach(b => b.classList.toggle('on', +b.dataset.c === SET.cam));
}
function syncSkinUI() {
  if (!$('cHead')) return;
  $('cHead').value = SK.cur.head; $('cBody').value = SK.cur.body;
  $('cArms').value = SK.cur.arms; $('cLegs').value = SK.cur.legs;
  const box = $('skpresets'); box.innerHTML = '';
  SKIN_PRESETS.forEach((p, i) => {
    const b = document.createElement('button'); b.className = 'pres'; b.title = p.n;
    b.innerHTML = '<i class="thumb" style="background-image:url(' + skinThumb(presetCv(i)) + ')"></i><em>' + p.n + '</em>';
    b.onclick = () => { SK.cur = Object.assign({}, p.c); SK.img = presetCv(i).toDataURL('image/png'); skinSave(); syncSkinUI(); applySkin(); hint('اتلبس: ' + p.n); };
    box.appendChild(b);
  });
  const lst = $('skList'); lst.innerHTML = '';
  if (!SK.list.length) lst.innerHTML = '<div class="empty">لسه محفظتش سكن</div>';
  SK.list.forEach((s, i) => {
    const row = document.createElement('div'); row.className = 'skrow' + (i === SK.active ? ' on' : '');
    row.innerHTML = '<b>' + s.name + '</b>';
    const use = document.createElement('button'); use.textContent = i === SK.active ? 'مستخدم' : 'استخدم';
    use.onclick = () => { SK.active = i; SK.cur = Object.assign({}, s.c); SK.img = s.img || ''; skinSave(); syncSkinUI(); applySkin(); };
    const ren = document.createElement('button'); ren.textContent = 'تسمية';
    ren.onclick = () => { const v = prompt('اسم السكن', s.name); if (v && v.trim()) { s.name = v.trim().slice(0, 16); skinSave(); syncSkinUI(); } };
    const del = document.createElement('button'); del.textContent = 'حذف';
    del.onclick = () => { SK.list.splice(i, 1); if (SK.active === i) SK.active = -1; else if (SK.active > i) SK.active--; skinSave(); syncSkinUI(); };
    row.appendChild(use); row.appendChild(ren); row.appendChild(del);
    lst.appendChild(row);
  });
}

/* ================= اسم اللي بصّ عليه ================= */
const TURL = {};
function tileURLc(t) { return TURL[t] || (TURL[t] = TYPES[t] ? tileURL(TYPES[t].t[1]) : iconFor(t)); }
let lookTxt = '';
function updLook(r) {
  const el = $('look'); if (!el) return;
  const t = r ? get(r.x, r.y, r.z) : 0;
  let html = '';
  if (t && TYPES[t]) html = '<i style="background-image:url(' + tileURLc(t) + ')"></i><b>' + TYPES[t].n + '</b>';
  else { const h = (MODE === 'surv' ? SLOTS[sel] : HOT[sel]) || 0; if (h) html = '<i style="background-image:url(' + tileURLc(h) + ')"></i><b>' + nm(h) + '</b>'; }
  if (html === lookTxt) return;
  lookTxt = html;
  if (!html) { el.hidden = true; return; }
  el.hidden = false; el.innerHTML = html;
}

/* ================= الميني ماب ================= */
const MMAP_C = { 1: '#4fae3a', 2: '#7a5230', 3: '#8d9099', 4: '#6b4a2a', 5: '#3f8f36', 6: '#e2cf8c', 7: '#c9a15e', 8: '#9fdcf0', 9: '#a8543c', 10: '#00d4e8', 11: '#eef4ff', 12: '#c9a15e', 13: '#e6e2d2', 14: '#b08a6a', 24: '#6a3fd4' };
let mmT = 0;
function drawMinimap() {
  const cv = $('mmap'); if (!cv) return;
  const g = cv.getContext('2d'), S = cv.width, R = S / 2, RAD = 22, px = (R - 4) / RAD;
  g.clearRect(0, 0, S, S);
  g.save(); g.beginPath(); g.arc(R, R, R - 3, 0, 7); g.clip();
  g.fillStyle = '#0b1220'; g.fillRect(0, 0, S, S);
  const cx = Math.floor(P.x), cz = Math.floor(P.z), y0 = Math.min(H - 1, Math.floor(P.y) + 10);
  for (let dz = -RAD; dz <= RAD; dz++) for (let dx = -RAD; dx <= RAD; dx++) {
    const bx = cx + dx, bz = cz + dz;
    if (bx < 0 || bz < 0 || bx >= W || bz >= D) continue;
    let y = y0; while (y > 0 && !get(bx, y, bz)) y--;
    const t = get(bx, y, bz);
    if (!t) continue;
    const under = y < SEA;
    g.fillStyle = under ? '#2f6fa8' : (MMAP_C[t] || '#666');
    g.fillRect(R + dx * px - px / 2, R + dz * px - px / 2, px + 0.6, px + 0.6);
  }
  /* اللاعب */
  g.save(); g.translate(R, R); g.rotate(-P.yaw);
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, -5.5); g.lineTo(4, 4); g.lineTo(0, 2); g.lineTo(-4, 4); g.closePath(); g.fill();
  g.restore();
  /* الوحوش */
  if (typeof enemies !== 'undefined') for (const e of enemies) {
    const dx = (e.mesh.position.x - P.x) / 1, dz = (e.mesh.position.z - P.z) / 1;
    if (Math.hypot(dx, dz) > RAD) continue;
    g.fillStyle = '#ff4d5e'; g.fillRect(R + dx * px - 1.5, R + dz * px - 1.5, 3, 3);
  }
  g.restore();
  g.strokeStyle = 'rgba(0,212,232,.7)'; g.lineWidth = 3; g.beginPath(); g.arc(R, R, R - 3, 0, 7); g.stroke();
  g.fillStyle = '#ffc94a'; g.fillRect(R - 1, 3, 2, 4);
}

paintIcons();
/* ربط أزرار الإعدادات والسكن */
(function wire() {
  const on = (id, ev, fn) => { const el = $(id); if (el) el.addEventListener(ev, fn); };
  on('sSfx', 'input', e => { SET.sfx = +e.target.value; $('sSfxV').textContent = SET.sfx; SND.setSfx(SET.sfx / 100); saveSet(); });
  on('sMus', 'input', e => { SET.mus = +e.target.value; $('sMusV').textContent = SET.mus; SND.setMusic(SET.mus / 100); saveSet(); });
  on('sSens', 'input', e => { SET.sens = +e.target.value; $('sSensV').textContent = SET.sens; saveSet(); });
  [...$('sQual').children].forEach(b => b.onclick = () => { SET.qual = +b.dataset.q; saveSet(); applySet(); syncSetUI(); });
  [...$('sCam').children].forEach(b => b.onclick = () => { SET.cam = +b.dataset.c; saveSet(); applySet(); syncSetUI(); });
  on('openSkin', 'click', () => openPanel('skin'));
  on('setBtn', 'click', () => openPanel('set'));
  on('bookBtn', 'click', () => openPanel('book'));
  on('bkQuick', 'click', bkQuick);
  on('bkHot', 'click', bkHot);
  on('bSet', 'pointerdown', e => { e.preventDefault(); e.stopPropagation(); openPanel('set'); });
  on('bCam', 'pointerdown', e => { e.preventDefault(); e.stopPropagation(); cycleCam(); });
  on('bEnch', 'pointerdown', e => { e.preventDefault(); e.stopPropagation(); openEnch(); });
  document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); closePanels(); }));
  ['cHead', 'cBody', 'cArms', 'cLegs'].forEach((id, i) => on(id, 'input', e => {
    const k = ['head', 'body', 'arms', 'legs'][i]; SK.cur[k] = e.target.value; SK.img = ''; skinSave(); applySkin();
  }));
  on('skFile', 'change', e => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const fr = new FileReader();
    fr.onload = () => {
      const im = new Image();
      im.onload = () => {
        const c = skinCanvasFromImage(im);
        SK.img = c.toDataURL('image/png'); skinSave(); applySkin();
        hint(im.height === 32 ? 'سكن 64×32 قديم — اتظبط' : 'السكن اتظبط على الموديل');
      };
      im.src = fr.result;
    };
    fr.readAsDataURL(f);
  });
  on('skClear', 'click', () => { SK.img = ''; skinSave(); applySkin(); });
  on('skSave', 'click', () => {
    const nm2 = ($('skName').value || '').trim() || ('سكن ' + (SK.list.length + 1));
    SK.list.push({ name: nm2.slice(0, 16), c: Object.assign({}, SK.cur), img: SK.img });
    SK.active = SK.list.length - 1; $('skName').value = ''; skinSave(); syncSkinUI(); hint('اتحفظ: ' + nm2);
  });
  on('mmap', 'pointerdown', e => { e.preventDefault(); e.stopPropagation(); });
})();
function cycleCam() { SET.cam = (SET.cam + 1) % 3; saveSet(); applySet(); hint('المنظور: ' + CAM_N[SET.cam]); }
addEventListener('keydown', e => {
  if (e.code === 'KeyV' && playing && !invOpen && !panelOpen) { cycleCam(); }
  if (e.code === 'KeyO' && playing) { openPanel('set'); }
  if (e.code === 'KeyB' && playing) { openPanel('book'); }
  if (e.code === 'KeyT' && playing && !invOpen && !panelOpen) { openEnch(); }
  if (e.code === 'Escape' && panelOpen) { closePanels(); }
});
applySkin();
skinTexture(() => applySkinTo(playerModel, SK.cur, skinTex));
setInterval(() => {
  const c = $('mmap'); if (!c) return;
  if (playing) drawMinimap(); else { const g2 = c.getContext('2d'); g2.clearRect(0, 0, c.width, c.height); }
}, 420);
applySet(true);
window.__bw = { mat, plantMat, glassMat, skyMat, get lastB() { return lastB; }, handScene, handCam, handRoot, handBlock, armMesh, handBlockMat, get playing() { return playing; }, leftDown, leftUp, toggleCraft, survStep, enemies, inv, give, spawnEnemy, damage, startGame, get hp() { return hp; }, set tod(v) { tod = v; }, get tod() { return tod; }, loadWorld, setupMode, craft: renderCraft, mineSpeed, swordDmg, matchRecipe, iconFor, get SLOTS() { return SLOTS; }, get dura() { return dura; }, openBook: () => openPanel('book'), renderBook, get armour() { return armour; }, get mining() { return mining; }, SET, SK, openPanel, closePanels, cycleCam, applySet, drawMinimap, playerModel, SKIN_PRESETS, skinSave, get skinCv() { return skinCv; }, makeSkinCv, presetCv, skinCanvasFromImage, syncSkinUI, applySkin, drops, spawnDrop, get touchUI() { return touchUI; }, get GRID() { return GRID; }, get HAND() { return HAND; }, MODE: () => MODE, PERF, renderer, SND, build, buildAll, P, get, edit, ray, doBreak, doPlace, pick, edits, setPlaying: v => { playing = v; }, addXp, get xp() { return xp; }, set xp(v) { xp = v; }, get xpLvl() { return xpLvl; }, set xpLvl(v) { xpLvl = v; }, ench, openEnch, renderEnch, applyEnch, nearEnch, ENCH, get eSel() { return eSel; }, get eOffers() { return eOffers; }, rollOffers, enchName, xpNeed, drawXp, killEnemy, saveState, maxDur, durOf, protPts, armour, tipHTML, get tipShown() { const t = document.getElementById('tip'); return t ? !t.hidden : false; } };
