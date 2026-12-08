import * as THREE from 'three';
/* VoltHub — عالم المكعبات (لعبة أصلية، three.js محلي) */
const W = 96, D = 96, H = 40, CS = 16, SEA = 9;
const SAVE = 'volthub.blockworld.v1';
const AIR = 0;
/* 1 عشب 2 تراب 3 حجر 4 خشب 5 ورق 6 رمل 7 ألواح 8 زجاج 9 طوب 10 ثلج */
const TYPES = {
  1: { n: 'عشب', c: [0x5fae3c, 0x4f9a32], top: 0x6cc24a },
  2: { n: 'تراب', c: [0x8a5a35, 0x7c4f2e] },
  3: { n: 'حجر', c: [0x8d8f96, 0x7f8189] },
  4: { n: 'خشب', c: [0x6b4a2a, 0x5e4125], top: 0x9c7a4a },
  5: { n: 'ورق', c: [0x2f8f3a, 0x287c32], alpha: false },
  6: { n: 'رمل', c: [0xdcc88a, 0xd1bd7d] },
  7: { n: 'ألواح', c: [0xc6954f, 0xb98945] },
  8: { n: 'زجاج', c: [0x9fe8ff, 0x9fe8ff], glass: true },
  9: { n: 'طوب', c: [0xb5523b, 0xa44a35] },
  10: { n: 'نيون', c: [0x00d4e8, 0x00bcd0], glow: true }
};
const HOT = [1, 2, 3, 4, 7, 9, 8, 10];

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
  return Math.max(2, Math.min(H - 8, Math.floor(5 + n * 16)));
}
function generate() {
  blocks.fill(0);
  for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) {
    const h = height(x, z);
    for (let y = 0; y <= h; y++) {
      let t = 3;
      if (y === h) t = h <= SEA ? 6 : (h > 19 ? 10 : 1);
      else if (y > h - 3) t = h <= SEA ? 6 : 2;
      set(x, y, z, t);
    }
    /* أشجار */
    if (h > SEA + 1 && h < 18 && hash(x * 7, z * 13) > 0.985 && Math.hypot(x - W / 2, z - D / 2) > 9 && x > 3 && z > 3 && x < W - 4 && z < D - 4) {
      const th = 4 + Math.floor(hash(x, z) * 2);
      for (let y = 1; y <= th; y++) set(x, h + y, z, 4);
      for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = th - 1; dy <= th + 1; dy++) {
        if (Math.abs(dx) + Math.abs(dz) + (dy - th + 1) > 4) continue;
        if (get(x + dx, h + dy, z + dz) === AIR) set(x + dx, h + dy, z + dz, 5);
      }
      set(x, h + th + 2, z, 5);
    }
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

/* ---------- three ---------- */
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
const scene = new THREE.Scene();
const SKY = 0x8fd0ff;
scene.background = new THREE.Color(SKY);
scene.fog = new THREE.Fog(SKY, 30, 78);
const camera = new THREE.PerspectiveCamera(72, 1, 0.1, 200);
camera.rotation.order = 'YXZ';
const mat = new THREE.MeshBasicMaterial({ vertexColors: true });
const glassMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.45, depthWrite: false });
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
function build(cx, cz) {
  const key = cx + ',' + cz;
  const old = chunks.get(key);
  if (old) { for (const m of old) { scene.remove(m); m.geometry.dispose(); } }
  const out = [{ p: [], c: [], i: [], glass: false }, { p: [], c: [], i: [], glass: true }];
  for (let y = 0; y < H; y++) for (let z = cz * CS; z < cz * CS + CS; z++) for (let x = cx * CS; x < cx * CS + CS; x++) {
    const t = blocks[idx(x, y, z)];
    if (!t) continue;
    const T = TYPES[t];
    const o = out[T.glass ? 1 : 0];
    for (let f = 0; f < 6; f++) {
      const F = FACES[f];
      const n = get(x + F.d[0], y + F.d[1], z + F.d[2]);
      if (n && (T.glass || !TYPES[n].glass)) continue;
      const base = (f === 2 && T.top) ? T.top : T.c[(x + y + z) & 1];
      col.setHex(base);
      const j = 0.92 + hash(x * 31 + f, y * 17 + z * 3) * 0.16;
      const sh = F.s * j * (T.glow ? 1.25 : 1);
      const bi = o.p.length / 3;
      for (const v of F.v) {
        o.p.push(x + v[0], y + v[1], z + v[2]);
        o.c.push(Math.min(1, col.r * sh), Math.min(1, col.g * sh), Math.min(1, col.b * sh));
      }
      o.i.push(bi, bi + 1, bi + 2, bi, bi + 2, bi + 3);
    }
  }
  const meshes = [];
  for (const o of out) {
    if (!o.i.length) continue;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3));
    g.setIndex(o.i);
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, o.glass ? glassMat : mat);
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

/* ماء بسيط: مستوى شفاف */
const water = new THREE.Mesh(new THREE.PlaneGeometry(W * 3, D * 3), new THREE.MeshBasicMaterial({ color: 0x2b8cff, transparent: true, opacity: 0.55 }));
water.rotation.x = -Math.PI / 2; water.position.set(W / 2, SEA + 0.85, D / 2); scene.add(water);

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
function step(dt) {
  const k = keys;
  let fx = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0) + joy.x, fz = (k.KeyS ? 1 : 0) - (k.KeyW ? 1 : 0) + joy.y;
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
  let nx = P.x + P.vx * dt; if (!collides(nx, P.y, P.z)) P.x = nx; else P.vx = 0;
  let nz = P.z + P.vz * dt; if (!collides(P.x, P.y, nz)) P.z = nz; else P.vz = 0;
  let ny = P.y + P.vy * dt;
  if (!collides(P.x, ny, P.z)) { P.y = ny; P.ground = false; }
  else { if (P.vy < 0) P.ground = true; P.vy = 0; }
  if (P.y < -10) { P.y = height(Math.floor(W / 2), Math.floor(D / 2)) + 3; P.x = W / 2 + .5; P.z = D / 2 + .5; P.vy = 0; }
  P.x = Math.max(0.5, Math.min(W - 0.5, P.x)); P.z = Math.max(0.5, Math.min(D - 0.5, P.z));
}

/* ---------- تحكم ---------- */
const keys = {}; let jumpHeld = false; const joy = { x: 0, y: 0 };
let sel = 0, playing = false;
const menu = document.getElementById('menu');
const touchUI = matchMedia('(hover:none)').matches || 'ontouchstart' in window;
if (touchUI) document.getElementById('touch').hidden = false;
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.code === 'KeyF') P.fly = !P.fly;
  if (e.code.startsWith('Digit')) { const n = +e.code.slice(5) - 1; if (n >= 0 && n < HOT.length) pick(n); }
  if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('wheel', e => { if (!playing) return; pick((sel + (e.deltaY > 0 ? 1 : HOT.length - 1)) % HOT.length); }, { passive: true });
function look(dx, dy, s) { P.yaw -= dx * s; P.pitch = Math.max(-1.55, Math.min(1.55, P.pitch - dy * s)); }
addEventListener('mousemove', e => { if (document.pointerLockElement === canvas) look(e.movementX, e.movementY, 0.0024); });
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('mousedown', e => {
  if (touchUI) return;
  if (document.pointerLockElement !== canvas) { if (playing) canvas.requestPointerLock && canvas.requestPointerLock(); return; }
  if (e.button === 0) doBreak(); else if (e.button === 2) doPlace();
});
document.addEventListener('pointerlockchange', () => { if (!touchUI && document.pointerLockElement !== canvas && playing) { playing = false; menu.classList.remove('hide'); document.getElementById('play').textContent = 'كمّل'; } });
document.getElementById('play').addEventListener('click', () => {
  menu.classList.add('hide'); playing = true; last = performance.now();
  if (!touchUI && canvas.requestPointerLock) canvas.requestPointerLock();
});
document.getElementById('reset').addEventListener('click', () => {
  if (!confirm('تمسح كل اللي بنيته وتبدأ عالم جديد؟')) return;
  try { localStorage.removeItem(SAVE); } catch (e) {}
  edits.clear(); generate(); buildAll();
  P.x = W / 2 + .5; P.z = D / 2 + .5; P.y = height(Math.floor(P.x), Math.floor(P.z)) + 3; P.vy = 0;
});
/* موبايل */
const stick = document.getElementById('stick'), knob = document.getElementById('knob');
let stickId = null, lookId = null, lx = 0, ly = 0;
stick.addEventListener('pointerdown', e => { stickId = e.pointerId; stick.setPointerCapture(e.pointerId); moveStick(e); });
stick.addEventListener('pointermove', e => { if (e.pointerId === stickId) moveStick(e); });
const endStick = e => { if (e.pointerId === stickId) { stickId = null; joy.x = joy.y = 0; knob.style.left = knob.style.top = '36px'; } };
stick.addEventListener('pointerup', endStick); stick.addEventListener('pointercancel', endStick);
function moveStick(e) {
  const r = stick.getBoundingClientRect();
  let dx = (e.clientX - r.left - 60) / 50, dy = (e.clientY - r.top - 60) / 50;
  const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
  joy.x = dx; joy.y = dy; knob.style.left = 36 + dx * 36 + 'px'; knob.style.top = 36 + dy * 36 + 'px';
}
canvas.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; lookId = e.pointerId; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => { if (e.pointerId === lookId) { look(e.clientX - lx, e.clientY - ly, 0.006); lx = e.clientX; ly = e.clientY; } });
const endLook = e => { if (e.pointerId === lookId) lookId = null; };
canvas.addEventListener('pointerup', endLook); canvas.addEventListener('pointercancel', endLook);
const bind = (id, fn, hold) => { const b = document.getElementById(id); b.addEventListener('pointerdown', e => { e.preventDefault(); fn(true); }); if (hold) { b.addEventListener('pointerup', () => fn(false)); b.addEventListener('pointerleave', () => fn(false)); } };
bind('bJump', v => { jumpHeld = v; }, true);
bind('bBreak', v => { if (v) doBreak(); });
bind('bPlace', v => { if (v) doPlace(); });
bind('bFly', v => { if (v) P.fly = !P.fly; });

/* ---------- هوتبار ---------- */
const hb = document.getElementById('hotbar');
function hex(n) { return '#' + n.toString(16).padStart(6, '0'); }
HOT.forEach((t, i) => {
  const d = document.createElement('div'); d.className = 'slot'; d.dataset.i = i;
  const T = TYPES[t]; d.style.background = 'linear-gradient(180deg,' + hex(T.top || T.c[0]) + ',' + hex(T.c[1]) + ')';
  d.innerHTML = '<i>' + (i + 1) + '</i>' + T.n;
  d.addEventListener('pointerdown', e => { e.stopPropagation(); pick(i); });
  hb.appendChild(d);
});
function pick(i) { sel = i; [...hb.children].forEach((c, j) => c.classList.toggle('on', j === i)); }
pick(0);

/* ---------- رايكاست ---------- */
function ray() {
  const dir = new THREE.Vector3(0, 0, -1).applyEuler(camera.rotation);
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
function doBreak() { const r = ray(); if (r && r.y > 0) edit(r.x, r.y, r.z, AIR); }
function doPlace() {
  const r = ray(); if (!r) return;
  /* مايتحطش جوه اللاعب */
  const x0 = P.x - RW, x1 = P.x + RW, z0 = P.z - RW, z1 = P.z + RW, y0 = P.y, y1 = P.y + PH;
  if (r.px + 1 > x0 && r.px < x1 && r.pz + 1 > z0 && r.pz < z1 && r.py + 1 > y0 && r.py < y1) return;
  if (get(r.px, r.py, r.pz) !== AIR) return;
  edit(r.px, r.py, r.pz, HOT[sel]);
}

/* ---------- حلقة ---------- */
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
let last = performance.now(), posEl = document.getElementById('pos'), fr = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (playing) step(dt);
  camera.position.set(P.x, P.y + EYE, P.z);
  camera.rotation.set(P.pitch, P.yaw, 0);
  const r = playing ? ray() : null;
  if (r) { hl.visible = true; hl.position.set(r.x + .5, r.y + .5, r.z + .5); } else hl.visible = false;
  if (++fr % 15 === 0) posEl.textContent = 'X ' + Math.floor(P.x) + '  Y ' + Math.floor(P.y) + '  Z ' + Math.floor(P.z) + (P.fly ? '  ✈' : '');
  renderer.render(scene, camera);
}
requestAnimationFrame(frame);
window.__bw = { P, get, edit, ray, doBreak, doPlace, pick, edits, setPlaying: v => { playing = v; } };
