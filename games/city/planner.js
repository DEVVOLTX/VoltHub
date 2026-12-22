/* ============================================================
   VoltHub — مخطّط المدينة 3D (أداة التخطيط)
   نفس محرّك اللعبة بالظبط، بس من غير فلوس ولا سكان: بتحط مباني
   ومناطق على أرض، تسمّي المشروع، وتصدّر صورة PNG جاهزة للعرض.

   بيتحمّل في مكانين:
   - شيت «كل الأدوات» (js/tools-city.js بينده mount)
   - صفحة كاملة (pages/city-plan.html)
   ============================================================ */

import { CityWorld } from '/games/city/engine.js';
import { CFG, CATS, BUILDINGS, BY_ID, ZONES } from '/games/city/data.js';

const SAVE_KEY = 'volthub.cityplan.v1';

const CAT_ICONS = {
  res: '<path d="M4 11l8-6 8 6v9H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M10 20v-5h4v5" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  com: '<path d="M4 9h16l-1.4 11H5.4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 9V6a3 3 0 0 1 6 0v3" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  srv: '<path d="M12 4v16M4 12h16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".55"/>',
  dec: '<path d="M12 21c4 0 7-3 7-7 0-5-7-11-7-11S5 9 5 14c0 4 3 7 7 7z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 21v-6" fill="none" stroke="currentColor" stroke-width="1.7"/>'
};
const CAT_COLOR = { res: '#f2d9a8', com: '#8fd3f4', srv: '#9ae6b4', dec: '#a9d47a' };

const ICO = {
  rot: '<path d="M4 9a8 8 0 0 1 14-2.5M20 15A8 8 0 0 1 6 17.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M18 3v4h-4M6 21v-4h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  del: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  top: '<path d="M12 3l9 5-9 5-9-5 9-5zM3 12l9 5 9-5M3 16l9 5 9-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  zin: '<circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 16l4 4M11 8v6M8 11h6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  zout: '<circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 16l4 4M8 11h6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  png: '<path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  save: '<path d="M5 4h11l3 3v13H5z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M9 4v5h6V4M8 20v-6h8v6" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  load: '<path d="M4 7h6l2 2h8v10H4z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  full: '<path d="M4 9V4h5M20 15v5h-5M15 4h5v5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
};
const svg = (d, w) => '<svg viewBox="0 0 24 24" width="' + (w || 15) + '" height="' + (w || 15) + '" aria-hidden="true">' + d + '</svg>';

function cubeSVG(b, size) {
  size = size || 34;
  const col = CAT_COLOR[b.cat] || '#e8e2d8';
  const w = Math.max(0.6, b.w), d = Math.max(0.6, b.d), h = Math.max(0.35, Math.min(b.h, 12) * 0.55);
  const c = Math.cos(Math.PI / 6), s = 0.5;
  const P = (x, y, z) => [(x - z) * c, (x + z) * s - y];
  const pts = [P(0, h, 0), P(w, h, 0), P(w, h, d), P(0, h, d), P(w, 0, 0), P(w, 0, d), P(0, 0, d)];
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
    '<polygon points="' + top + '" fill="' + col + '"/></svg>';
}

/* ============================================================
   تركيب الأداة
   ============================================================ */
export function mount(root, opts) {
  opts = opts || {};
  const full = !!opts.full;
  const state = { cat: 'res', type: null, mode: 'build', rot: 0, zone: ZONES[0].id, name: '' };
  let world = null;

  root.innerHTML =
    '<div class="ct-plan' + (full ? ' is-full' : '') + '">' +
      '<div class="ct-plan-stage" id="ctStage">' +
        '<canvas id="ctGl"></canvas>' +
        '<div class="ct-side">' +
          '<button class="ct-ib" data-act="rot" title="لف المبنى">' + svg(ICO.rot, 19) + '</button>' +
          '<button class="ct-ib danger" data-act="erase" title="هدم">' + svg(ICO.del, 19) + '</button>' +
          '<button class="ct-ib" data-act="top" title="منظور علوي">' + svg(ICO.top, 19) + '</button>' +
          '<button class="ct-ib" data-act="zin" title="تقرّب">' + svg(ICO.zin, 19) + '</button>' +
          '<button class="ct-ib" data-act="zout" title="تبعّد">' + svg(ICO.zout, 19) + '</button>' +
        '</div>' +
        '<div class="ct-hint" id="ctHint">اسحب بالماوس تدوّر · عجلة الماوس تقرّب · دوس على الأرض تحط المبنى</div>' +
      '</div>' +

      '<div class="ct-row">' +

          '<button class="ct-b prim" data-act="png">' + svg(ICO.png) + ' تصدير صورة PNG</button>' +
          '<button class="ct-b" data-act="save">' + svg(ICO.save) + ' حفظ</button>' +
          '<button class="ct-b" data-act="load">' + svg(ICO.load) + ' تحميل</button>' +
          '<button class="ct-b" data-act="clear">' + svg(ICO.trash) + ' مسح الكل</button>' +
          (full ? '' : '<a class="ct-b" href="/pages/city-plan.html" target="_blank" rel="noopener">' + svg(ICO.full) + ' صفحة كاملة</a>') +
        '</div>' +

      '<div class="ct-plan-grid">' +
        '<div>' +
          '<p class="ct-lab">اسم المشروع (بيظهر في الصورة)</p>' +
          '<input class="ct-in" id="ctName" maxlength="60" placeholder="مثال: حيّ النور — مخطط سكني">' +
        '</div>' +
        '<div>' +
          '<p class="ct-lab">المباني</p>' +
          '<div class="ct-cats" id="ctCats"></div>' +
          '<div class="ct-items" id="ctItems"></div>' +
        '</div>' +
        '<div class="ct-pair">' +
          '<div>' +
            '<p class="ct-lab">مناطق التخطيط (لوّن الأرض)</p>' +
            '<div class="ct-zoneb" id="ctZones"></div>' +
          '</div>' +
          '<div>' +
            '<p class="ct-lab">وقت اليوم</p>' +
            '<div class="ct-row" id="ctTime">' +
              '<button class="ct-b" data-t="0.4">نهار</button>' +
              '<button class="ct-b" data-t="0.76">غروب</button>' +
              '<button class="ct-b" data-t="0.95">ليل</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<p class="ct-stat" id="ctStat"></p>' +
      '</div>' +
    '</div>';

  const $ = (id) => root.querySelector('#' + id);
  const canvas = $('ctGl');
  const stage = $('ctStage');

  world = new CityWorld(canvas, { mode: 'plan', grid: CFG.grid });
  world.setTime(0.4);

  /* ---------- استرجاع ---------- */
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && d.world) { world.load(d.world); state.name = d.name || ''; $('ctName').value = state.name; }
    }
  } catch (e) {}

  /* ---------- رسم الشريط ---------- */
  function renderCats() {
    $('ctCats').innerHTML = CATS.map(c =>
      '<button type="button" class="ct-tab' + (c.id === state.cat ? ' on' : '') + '" data-cat="' + c.id + '">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true">' + CAT_ICONS[c.id] + '</svg>' + c.name + '</button>').join('');
  }
  function renderItems() {
    $('ctItems').innerHTML = BUILDINGS.filter(b => b.cat === state.cat).map(b =>
      '<button type="button" class="ct-item' + (state.type === b.id && state.mode === 'build' ? ' on' : '') + '" data-type="' + b.id + '">' +
      cubeSVG(b) + '<b>' + b.name + '</b><small>' + b.w + '×' + b.d + '</small></button>').join('');
  }
  function renderZones() {
    $('ctZones').innerHTML = ZONES.map(z =>
      '<button type="button" class="ct-b' + (state.mode === 'zone' && state.zone === z.id ? ' on' : '') +
      '" data-zone="' + z.id + '" style="color:' + z.color + '"><i style="background:' + z.color + '"></i>' +
      '<span style="color:#e6e0ff">' + z.name + '</span></button>').join('') +
      '<button type="button" class="ct-b" data-zone="none">مسح اللون</button>';
  }
  function updateStat() {
    const n = world.buildings.filter(Boolean).length;
    $('ctStat').innerHTML = 'المباني: <b>' + n + '</b> · المناطق: <b>' + world.zones.size + '</b> بلكانة · الأرض: <b>' +
      CFG.grid + '×' + CFG.grid + '</b> بلكانة';
  }

  renderCats(); renderItems(); renderZones(); updateStat();

  /* ---------- أحداث ---------- */
  function selectType(id) {
    state.type = (state.type === id && state.mode === 'build') ? null : id;
    state.mode = 'build';
    world.setMode('build');
    world.setGhost(state.type, state.rot);
    root.querySelector('[data-act="erase"]').classList.remove('on');
    renderItems(); renderZones();
  }
  function setErase(on) {
    state.mode = on ? 'erase' : 'build';
    world.setMode(state.mode);
    root.querySelector('[data-act="erase"]').classList.toggle('on', on);
    if (on) { state.type = null; world.setGhost(null); }
    renderItems();
  }
  function setZone(id) {
    state.mode = 'zone';
    state.type = null;
    world.setMode('zone');
    world.setGhost(null);
    state.zone = id === 'none' ? null : id;
    renderZones();
  }

  $('ctCats').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    state.cat = b.getAttribute('data-cat');
    state.type = null;
    world.setGhost(null);
    renderCats(); renderItems();
  });
  $('ctItems').addEventListener('click', (e) => {
    const b = e.target.closest('[data-type]');
    if (b) selectType(b.getAttribute('data-type'));
  });
  $('ctZones').addEventListener('click', (e) => {
    const b = e.target.closest('[data-zone]');
    if (b) setZone(b.getAttribute('data-zone'));
  });
  $('ctTime').addEventListener('click', (e) => {
    const b = e.target.closest('[data-t]');
    if (!b) return;
    Array.prototype.forEach.call($('ctTime').children, c => c.classList.toggle('on', c === b));
    world.setTime(parseFloat(b.getAttribute('data-t')));
  });
  $('ctName').addEventListener('input', (e) => { state.name = e.target.value; });

  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const act = b.getAttribute('data-act');
    if (act === 'rot') { state.rot = (state.rot + 1) % 2; world.setGhost(state.type, state.rot); }
    else if (act === 'erase') setErase(!(state.mode === 'erase'));
    else if (act === 'top') {
      const on = !b.classList.contains('on');
      b.classList.toggle('on', on);
      world.setView(on ? 'top' : 'iso');
    }
    else if (act === 'zin') world.zoom(0.82);
    else if (act === 'zout') world.zoom(1.22);
    else if (act === 'png') exportPNG();
    else if (act === 'save') saveNow(true);
    else if (act === 'load') {
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) { hint('مفيش مشروع محفوظ لسه'); return; }
        const d = JSON.parse(raw);
        world.load(d.world);
        state.name = d.name || '';
        $('ctName').value = state.name;
        if (d.time != null) world.setTime(d.time);
        updateStat();
        hint('رجعنا المشروع المحفوظ');
      } catch (err) { hint('الملف المحفوظ فيه مشكلة'); }
    }
    else if (act === 'clear') {
      if (!confirm('نمسح كل المباني والمناطق؟')) return;
      world.clear();
      updateStat();
    }
  });

  world.onTap = (cell) => {
    if (!cell) return;
    if (state.mode === 'erase') {
      const b = world.buildingAt(cell.x, cell.z);
      if (b) { world.removeAt(cell.x, cell.z); updateStat(); }
      return;
    }
    if (state.mode === 'zone') {
      const key = cell.x + ',' + cell.z;
      const cur = world.zones.get(key);
      world.setZone(cell.x, cell.z, state.zone && cur === state.zone ? null : state.zone);
      updateStat();
      return;
    }
    if (!state.type) { hint('اختار مبنى الأول من القايمة تحت'); return; }
    if (!world.canPlace(state.type, cell.x, cell.z, state.rot)) { hint('المكان ده مشغول'); return; }
    const b = world.add(state.type, cell.x, cell.z, state.rot);
    if (b) { world.flash(cell.x, cell.z, b.w, b.d, Math.max(0.6, b.type.h)); updateStat(); }
  };

  let hintT = 0;
  function hint(msg) {
    const h = $('ctHint');
    h.textContent = msg;
    clearTimeout(hintT);
    hintT = setTimeout(() => {
      h.textContent = 'اسحب بالماوس تدوّر · عجلة الماوس تقرّب · دوس على الأرض تحط المبنى';
    }, 2200);
  }

  /* ---------- الحفظ ---------- */
  let saveT = 0;
  function saveNow(loud) {
    clearTimeout(saveT);
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        v: 1, name: state.name, time: world.time, world: world.serialize()
      }));
      if (loud) hint('اتحفظ على جهازك');
    } catch (e) { if (loud) hint('مش قادر أحفظ — مساحة الجهاز مليانة'); }
  }
  world.onChange = () => { updateStat(); clearTimeout(saveT); saveT = setTimeout(saveNow, 900); };

  /* ---------- تصدير صورة ---------- */
  function exportPNG() {
    const url = world.capture(2);
    const img = new Image();
    img.onload = () => {
      const pad = Math.round(img.width * 0.03);
      const head = Math.round(img.width * 0.11);
      const foot = Math.round(img.width * 0.055);
      const cv = document.createElement('canvas');
      cv.width = img.width;
      cv.height = img.height + head + foot;
      const g = cv.getContext('2d');
      g.fillStyle = '#f3ede2'; g.fillRect(0, 0, cv.width, cv.height);
      g.drawImage(img, 0, head);
      /* ترويسة — كل نص لوحده عشان العربي والإنجليزي ميخربطوش */
      g.textBaseline = 'middle';
      g.direction = 'rtl';
      g.textAlign = 'right';
      g.fillStyle = '#1a1630';
      g.font = '700 ' + Math.round(head * 0.4) + 'px Cairo, Tahoma, sans-serif';
      g.fillText(state.name || 'مخطط مدينة', cv.width - pad, head * 0.4);
      g.fillStyle = '#6b6480';
      g.font = '600 ' + Math.round(head * 0.19) + 'px Cairo, Tahoma, sans-serif';
      g.fillText(world.buildings.filter(Boolean).length + ' مبنى · مخطط مدينة 3D', cv.width - pad, head * 0.74);
      g.direction = 'ltr';
      g.textAlign = 'left';
      g.fillStyle = '#7c3aed';
      g.font = '800 ' + Math.round(head * 0.2) + 'px Cairo, Tahoma, sans-serif';
      g.fillText('VoltHub', pad, head * 0.4);
      g.fillStyle = '#8b8398';
      g.font = '600 ' + Math.round(head * 0.16) + 'px Cairo, Tahoma, sans-serif';
      g.fillText('Design by A. Essam', pad, head * 0.72);
      /* تذييل */
      g.fillStyle = '#e6ddcd';
      g.fillRect(0, cv.height - foot, cv.width, foot);
      g.fillStyle = '#6b6480';
      g.textAlign = 'center';
      g.font = '600 ' + Math.round(foot * 0.34) + 'px Cairo, Tahoma, sans-serif';
      g.fillText('اتعمل بمخطّط المدينة 3D على VoltHub · volt-hub-tau.vercel.app', cv.width / 2, cv.height - foot / 2);
      cv.toBlob((blob) => {
        if (!blob) { hint('مش قادر أطلع الصورة'); return; }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.download = (state.name ? state.name.replace(/[\\/:*?"<>|]/g, '-') : 'city-plan') + '.png';
        a.href = url;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        hint('الصورة نزلت');
      }, 'image/png');
    };
    img.src = url;
  }

  /* ---------- المقاس ---------- */
  const ro = new ResizeObserver(() => world.resize());
  ro.observe(stage);
  setTimeout(() => world.resize(), 60);

  document.addEventListener('keydown', (e) => {
    if (!root.contains(document.activeElement) && document.activeElement !== document.body) return;
    const k = e.key.toLowerCase();
    if (k === 'r') { state.rot = (state.rot + 1) % 2; world.setGhost(state.type, state.rot); }
    if (k === 'escape') { state.type = null; world.setGhost(null); renderItems(); }
  });

  return {
    world: () => world,
    destroy: () => { ro.disconnect(); world.dispose(); }
  };
}
