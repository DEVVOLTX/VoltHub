/* ============================================================
   VoltHub — مدينتي (لعبة بناء مدينة 3D)
   كل الرسم في engine.js، والملف ده منطق اللعبة: الرصيد، السكان،
   السعادة، المستويات، الحفظ، والشريط اللي تحت.
   ============================================================ */

import { CityWorld } from './engine.js';
import { CFG, CATS, BUILDINGS, BY_ID, LEVELS } from './data.js';

const SAVE_KEY = 'volthub.city.v1';

/* ---------- أيقونات (SVG، مفيش إيموجي) ---------- */
const CAT_ICONS = {
  res: '<path d="M4 11l8-6 8 6v9H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M10 20v-5h4v5" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  com: '<path d="M4 9h16l-1.4 11H5.4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 9V6a3 3 0 0 1 6 0v3" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  srv: '<path d="M12 4v16M4 12h16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".55"/>',
  dec: '<path d="M12 21c4 0 7-3 7-7 0-5-7-11-7-11S5 9 5 14c0 4 3 7 7 7z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 21v-6" fill="none" stroke="currentColor" stroke-width="1.7"/>'
};
const CAT_COLOR = { res: '#f2d9a8', com: '#8fd3f4', srv: '#9ae6b4', dec: '#a9d47a' };

/* مكعب أيزومتريك صغير لكل مبنى — بيرسم ارتفاعه ومساحته */
function cubeSVG(b, size) {
  size = size || 34;
  const col = CAT_COLOR[b.cat] || '#e8e2d8';
  const w = Math.max(0.6, b.w), d = Math.max(0.6, b.d), h = Math.max(0.35, Math.min(b.h, 12) * 0.55);
  const c = Math.cos(Math.PI / 6), s = 0.5;
  const P = (x, y, z) => [(x - z) * c, (x + z) * s - y];
  const pts = [
    P(0, h, 0), P(w, h, 0), P(w, h, d), P(0, h, d),
    P(w, 0, 0), P(w, 0, d), P(0, 0, d)
  ];
  let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
  pts.forEach(p => { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); });
  const pad = 2.5, sc = (size - pad * 2) / Math.max(maxX - minX, maxY - minY);
  const ox = pad - minX * sc, oy = pad - minY * sc;
  const f = (p) => (ox + p[0] * sc).toFixed(2) + ',' + (oy + p[1] * sc).toFixed(2);
  const top = [P(0, h, 0), P(w, h, 0), P(w, h, d), P(0, h, d)].map(f).join(' ');
  const right = [P(w, h, 0), P(w, 0, 0), P(w, 0, d), P(w, h, d)].map(f).join(' ');
  const left = [P(0, h, d), P(w, h, d), P(w, 0, d), P(0, 0, d)].map(f).join(' ');
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true">' +
    '<polygon points="' + left + '" fill="' + col + '" opacity=".55"/>' +
    '<polygon points="' + right + '" fill="' + col + '" opacity=".78"/>' +
    '<polygon points="' + top + '" fill="' + col + '"/>' +
    '</svg>';
}

/* ---------- عناصر ---------- */
const $ = (id) => document.getElementById(id);
const canvas = $('gl');
const catsEl = $('cats');
const itemsEl = $('items');
const toastEl = $('toast');

let world, S, saveTimer = 0, tickTimer = 0;

const fmt = (n) => Math.round(n).toLocaleString('en-US');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- الحالة ---------- */
function freshState() {
  return { money: CFG.startMoney, tick: 7, level: 0, paused: false, earned: 0 };
}

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw);
    if (!d || d.v !== 1) return null;
    return d;
  } catch (e) { return null; }
}

function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        v: 1, money: S.money, tick: S.tick, level: S.level, world: world.serialize()
      }));
    } catch (e) {}
  }, 350);
}

/* ---------- الحسابات ---------- */
function stats() {
  let pop = 0, inc = 0, up = 0, svc = 0, count = 0;
  world.buildings.forEach(b => {
    if (!b) return;
    count++;
    pop += b.type.pop || 0;
    inc += b.type.inc || 0;
    up += b.type.up || 0;
    svc += b.type.svc || 0;
  });
  const need = pop * 0.06;
  const cover = need <= 0 ? 1 : Math.min(1, svc / need);
  const happy = pop === 0 ? 60 : Math.round(45 + cover * 50);
  const night = world.time < 0.24 || world.time > 0.82;
  const income = Math.round(inc * (0.55 + happy / 100 * 0.75) * (night ? 1.12 : 1)) - up;
  let lvl = 0;
  for (let i = 0; i < LEVELS.length; i++) if (pop >= LEVELS[i].pop) lvl = LEVELS[i].lvl;
  return { pop, inc, up, svc, happy, income, count, lvl, night, cover };
}

function refreshHUD() {
  const st = stats();
  $('pMoney').textContent = fmt(S.money);
  $('pPop').textContent = fmt(st.pop);
  $('pHappy').textContent = st.happy + '%';
  $('pLevel').textContent = LEVELS[Math.min(LEVELS.length - 1, st.lvl)].name;
  const hp = $('pHappyPill');
  hp.classList.toggle('good', st.happy >= 80);
  hp.classList.toggle('warn', st.happy >= 60 && st.happy < 80);
  hp.classList.toggle('bad', st.happy < 60);
  renderItems();
}

function toast(msg, kind) {
  toastEl.className = 'ct-toast show' + (kind ? ' ' + kind : '');
  toastEl.firstElementChild.textContent = msg;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { toastEl.className = 'ct-toast' + (kind ? ' ' + kind : ''); }, 1900);
}

/* ---------- الشريط ---------- */
let curCat = 'res';
let curType = null;
let rot = 0;
let erase = false;

function renderCats() {
  catsEl.innerHTML = CATS.map(c =>
    '<button type="button" class="ct-tab' + (c.id === curCat ? ' on' : '') + '" data-cat="' + c.id + '">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true">' + CAT_ICONS[c.id] + '</svg>' + c.name +
    '</button>').join('');
}

function renderItems() {
  const st = stats();
  const list = BUILDINGS.filter(b => b.cat === curCat);
  itemsEl.innerHTML = list.map(b => {
    const locked = b.lvl > S.level;
    return '<button type="button" class="ct-item' + (curType === b.id && !erase ? ' on' : '') + (locked ? ' locked' : '') + '" data-type="' + b.id + '">' +
      cubeSVG(b) +
      '<b>' + b.name + '</b>' +
      (locked ? '<span class="lk">مستوى ' + (b.lvl + 1) + '</span>' : '<small>' + fmt(b.cost) + '</small>') +
    '</button>';
  }).join('');
}

function pickType(id) {
  const b = BY_ID[id];
  if (!b) return;
  if (b.lvl > S.level) {
    toast('المبنى ده بيفتح في المستوى ' + (b.lvl + 1) + ' — كمّل سكان الأول', 'bad');
    return;
  }
  erase = false;
  $('bDel').classList.remove('on');
  curType = (curType === id) ? null : id;
  world.setMode('build');
  world.setGhost(curType, rot);
  renderItems();
}

/* ---------- اللعب ---------- */
function place(cell) {
  if (!cell || !curType) return;
  const b = BY_ID[curType];
  if (!world.canPlace(curType, cell.x, cell.z, rot)) {
    toast('المكان ده مشغول', 'bad');
    return;
  }
  if (S.money < b.cost) {
    toast('الرصيد مش كفاية — محتاج ' + fmt(b.cost - S.money) + ' كمان', 'bad');
    return;
  }
  const put = world.add(curType, cell.x, cell.z, rot);
  if (!put) { toast('المدينة وصلت أقصى عدد مباني', 'bad'); return; }
  S.money -= b.cost;
  world.flash(cell.x, cell.z, put.w, put.d, Math.max(0.6, b.h));
  const before = S.level;
  refreshHUD();
  const after = stats().lvl;
  if (after > before) {
    S.level = after;
    toast('المستوى الجديد: ' + LEVELS[Math.min(LEVELS.length - 1, after)].name, 'good');
    renderItems();
  }
  save();
}

function eraseAt(cell) {
  if (!cell) return;
  const b = world.buildingAt(cell.x, cell.z);
  if (!b) return;
  const back = Math.round(b.type.cost * CFG.refund);
  world.removeAt(cell.x, cell.z);
  S.money += back;
  toast('اتهدم · رجعلك ' + fmt(back));
  refreshHUD();
  save();
}

function tick() {
  if (S.paused) return;
  S.tick = (S.tick + 1) % 24;
  const st = stats();
  S.money = Math.max(0, S.money + st.income);
  S.earned += Math.max(0, st.income);
  world.setTime(S.tick / 24);
  if (st.pop > 0) {
    const nextLvl = LEVELS[Math.min(LEVELS.length - 1, S.level + 1)];
    if (S.level < LEVELS.length - 1 && st.pop >= nextLvl.pop) {
      S.level = nextLvl.lvl;
      toast('المستوى الجديد: ' + nextLvl.name, 'good');
      renderItems();
    }
  }
  refreshHUD();
  save();
}

/* ---------- التشغيل ---------- */
function boot() {
  world = new CityWorld(canvas, { mode: 'game', grid: CFG.grid });

  const saved = loadSave();
  S = saved ? { money: saved.money, tick: saved.tick || 7, level: saved.level || 0, paused: false, earned: 0 } : freshState();
  if (saved && saved.world) world.load(saved.world);
  world.setTime(S.tick / 24);

  world.onTap = (cell) => {
    if (!cell) return;
    if (erase) eraseAt(cell); else place(cell);
  };
  world.onHover = () => {};

  renderCats();
  refreshHUD();

  /* لو في مدينة محفوظة، نعرضها ورا شاشة البداية */
  world.render();
  if (saved && world.buildings.length) {
    $('startBtn').textContent = 'كمّل مدينتك';
    $('wipeBtn').hidden = false;
  }

  catsEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    curCat = b.getAttribute('data-cat');
    curType = null;
    world.setGhost(null);
    renderCats();
    renderItems();
  });

  itemsEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-type]');
    if (b) pickType(b.getAttribute('data-type'));
  });

  $('bRot').addEventListener('click', () => {
    rot = (rot + 1) % 2;
    world.setGhost(curType, rot);
    toast('اتلف');
  });

  $('bDel').addEventListener('click', () => {
    erase = !erase;
    $('bDel').classList.toggle('on', erase);
    if (erase) { curType = null; world.setGhost(null); world.setMode('erase'); }
    else world.setMode('build');
    renderItems();
  });

  $('bPause').addEventListener('click', () => {
    S.paused = !S.paused;
    $('bPause').classList.toggle('on', S.paused);
    $('pausePath').setAttribute('d', S.paused
      ? 'M8 5l11 7-11 7z'
      : 'M9 5v14M15 5v14');
    toast(S.paused ? 'الوقت واقف' : 'الوقت ماشي');
  });

  $('bView').addEventListener('click', () => {
    const top = !$('bView').classList.contains('on');
    $('bView').classList.toggle('on', top);
    world.setView(top ? 'top' : 'iso');
  });

  $('bNew').addEventListener('click', () => {
    if (!confirm('تبدأ مدينة جديدة؟ اللي اتبني كله هيتمسح.')) return;
    world.clear();
    S = freshState();
    world.setTime(S.tick / 24);
    curType = null;
    world.setGhost(null);
    refreshHUD();
    save();
    toast('أرض فاضية — ابدأ');
  });

  $('startBtn').addEventListener('click', () => {
    $('menu').hidden = true;
    world.start();
    clearInterval(tickTimer);
    tickTimer = setInterval(tick, CFG.tickMs);
    if (!world.buildings.length) toast('اختار مبنى من تحت، وبعدين دوس على الأرض');
  });

  $('wipeBtn').addEventListener('click', () => {
    if (!confirm('نمسح المدينة المحفوظة ونبدأ من الأول؟')) return;
    world.clear();
    S = freshState();
    $('menu').hidden = true;
    world.start();
    clearInterval(tickTimer);
    tickTimer = setInterval(tick, CFG.tickMs);
    refreshHUD();
    save();
  });

  document.addEventListener('keydown', (e) => {
    if ($('menu').hidden === false) return;
    const k = e.key.toLowerCase();
    if (k === 'r') { rot = (rot + 1) % 2; world.setGhost(curType, rot); }
    else if (k === 'x') $('bDel').click();
    else if (k === 'escape') { curType = null; erase = false; $('bDel').classList.remove('on'); world.setGhost(null); world.setMode('build'); renderItems(); }
  });

  /* مقبض صغير للتجربة والتصوير (بيتحط في الكونسول) */
  window.__city = {
    world: () => world,
    state: () => S,
    setTime: (t) => { S.tick = Math.round(t * 24) % 24; world.setTime(S.tick / 24); }
  };

  let rz = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => world.resize(), 120);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { world.stop(); } else if ($('menu').hidden) { world.start(); }
  });
}

boot();
