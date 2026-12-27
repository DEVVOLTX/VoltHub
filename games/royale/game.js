import * as THREE from 'three';
/* VoltHub — فولت رويال (لعبة أصلية، three.js محلي) */
const R_ISLAND = 105, NB = 11;
const rnd = (a, b) => a + Math.random() * (b - a);
const NAMES = ['صقر', 'نمر', 'برق', 'ظل', 'فهد', 'رعد', 'كوبرا', 'شبح', 'عاصفة', 'ذئب', 'نسر', 'فارس'];
const gh = (x, z) => {
  const e = Math.max(0, Math.hypot(x, z) - 88) / 17;
  return 2.2 * Math.sin(x * .05) + 2 * Math.cos(z * .045) + 1.2 * Math.sin((x + z) * .09) + 3 - e * e * 9;
};

/* ---------- three ---------- */
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
const scene = new THREE.Scene();
const SKY = 0x9bd6ff;
scene.background = new THREE.Color(SKY);
scene.fog = new THREE.Fog(SKY, 45, 150);
const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 300);
camera.rotation.order = 'YXZ';
scene.add(camera);
scene.add(new THREE.AmbientLight(0xffffff, 0.75));
const sun = new THREE.DirectionalLight(0xfff2d0, 1.0); sun.position.set(60, 90, 30); scene.add(sun);

/* أرض */
{
  const g = new THREE.PlaneGeometry(240, 240, 120, 120); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, cols = [];
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), h = gh(x, z); p.setY(i, h);
    const n = (Math.sin(x * 1.7) * Math.cos(z * 1.3) + 1) * 0.5;
    if (h < 0.4) c.setHex(0xd9c88a); else c.setRGB(0.30 + n * 0.08, 0.62 + n * 0.1, 0.24 + n * 0.05);
    cols.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.computeVertexNormals();
  scene.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })));
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshBasicMaterial({ color: 0x2b8cff }));
  sea.rotation.x = -Math.PI / 2; sea.position.y = -1.1; scene.add(sea);
}

/* عوائق: مباني + شجر */
const boxes = [];
function addBox(x, z, w, d, h, color, extra) {
  const base = gh(x, z) - 0.4, b = { x, z, w, d, base, top: base + h, hx: w / 2, hz: d / 2 };
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h + 0.4, d), new THREE.MeshLambertMaterial({ color }));
  m.position.set(x, base + (h - 0.4) / 2 + 0.2 + 0.2, z); m.position.y = base + h / 2; m.scale.y = 1; scene.add(m);
  if (extra) { const t = new THREE.Mesh(new THREE.BoxGeometry(w + .3, .35, d + .3), new THREE.MeshLambertMaterial({ color: extra })); t.position.set(x, base + h + .17, z); scene.add(t); b.top += .35; }
  boxes.push(b); return b;
}
function freeSpot(minR, maxR, clear) {
  for (let i = 0; i < 40; i++) {
    const a = rnd(0, 6.283), r = rnd(minR, maxR), x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (boxes.every(b => Math.hypot(b.x - x, b.z - z) > clear)) return [x, z];
  }
  return [0, 0];
}
for (let i = 0; i < 16; i++) {
  const [x, z] = freeSpot(0, 85, 18);
  const w = rnd(7, 12), d = rnd(7, 12), h = rnd(3.2, 5.5);
  addBox(x, z, w, d, h, [0x8d8f96, 0xb5523b, 0xc6954f, 0x7f8189][i % 4], 0x2a2250);
  /* سلم/سنده: بلوك صغير جنب المبنى عشان تنط عليه */
  addBox(x + w / 2 + 1.6, z, 2.4, 2.4, 1.2, 0x6b4a2a);
}
for (let i = 0; i < 80; i++) {
  const [x, z] = freeSpot(0, 98, 6); if (Math.hypot(x, z) > 98) continue;
  const tb = addBox(x, z, 0.8, 0.8, 6, 0x6b4a2a);
  const f = new THREE.Mesh(new THREE.ConeGeometry(3, 6, 7), new THREE.MeshLambertMaterial({ color: 0x2f8f3a }));
  f.position.set(x, tb.base + 7, z); scene.add(f);
}
/* مفيش حاجة تفضل في السطح بتاع الشجر: الشجرة بتتعامل كجذع بس */
for (const b of boxes) if (b.w < 1) b.top = b.base + 6;

/* ---------- لاعبون ---------- */
const WEAPONS = {
  pistol: { n: 'مسدس', dmg: 22, rate: 0.36, pel: 1, spread: 0.006, auto: false },
  rifle: { n: 'رشاش', dmg: 13, rate: 0.11, pel: 1, spread: 0.02, auto: true },
  shotgun: { n: 'شوتجن', dmg: 10, rate: 0.85, pel: 7, spread: 0.075, auto: false }
};
const ORDER = ['pistol', 'rifle', 'shotgun'];
const P = { isP: true, name: 'أنت', x: 0, y: 0, z: 0, vy: 0, hp: 100, alive: true, kills: 0, yaw: 0, pitch: 0, ground: true, own: { pistol: true, rifle: false, shotgun: false }, ammo: { pistol: Infinity, rifle: 0, shotgun: 0 }, cur: 'pistol', cd: 0 };
const bots = [];
const botMat = c => new THREE.MeshLambertMaterial({ color: c });
function makeBot(i) {
  const col = new THREE.Color().setHSL(i / NB, 0.6, 0.5);
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 1.15, 10), botMat(col)); body.position.y = 0.6; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), botMat(0xf0c8a0)); head.position.y = 1.5; g.add(head);
  const gun = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.7), botMat(0x222222)); gun.position.set(0.32, 1.0, -0.4); g.add(gun);
  scene.add(g);
  return { isP: false, name: NAMES[i % NAMES.length] + '-' + (i + 1), g, x: 0, y: 0, z: 0, vy: 0, hp: 100, alive: true, kills: 0, yaw: 0, ground: true, cd: rnd(0.5, 1.5), goal: null, tgt: null, los: false, losT: 0, strafe: Math.random() < 0.5 ? 1 : -1, stT: 0, stuck: 0, aim: rnd(0.8, 1.3) };
}
for (let i = 0; i < NB; i++) bots.push(makeBot(i));
const all = () => [P, ...bots];

function groundAt(e, x, z) {
  let g = gh(x, z);
  for (const b of boxes) if (Math.abs(x - b.x) < b.hx + 0.3 && Math.abs(z - b.z) < b.hz + 0.3 && e.y >= b.top - 0.5) g = Math.max(g, b.top);
  return g;
}
function blocked(e, x, z) {
  const r = 0.4;
  for (const b of boxes) if (Math.abs(x - b.x) < b.hx + r && Math.abs(z - b.z) < b.hz + r && e.y < b.top - 0.5) return true;
  return Math.hypot(x, z) > R_ISLAND - 3;
}
function move(e, dx, dz, dt) {
  const nx = e.x + dx * dt, nz = e.z + dz * dt; let moved = false;
  if (!blocked(e, nx, e.z)) { e.x = nx; moved = true; }
  if (!blocked(e, e.x, nz)) { e.z = nz; moved = true; }
  return moved;
}
function physics(e, dt) {
  const g = groundAt(e, e.x, e.z);
  e.vy -= 24 * dt;
  e.y += e.vy * dt;
  if (e.y <= g) { e.y = g; e.vy = 0; e.ground = true; } else if (e.y > g + 0.05) e.ground = false;
}

/* ---------- صناديق ---------- */
const crates = [];
const crateGeo = new THREE.BoxGeometry(0.9, 0.9, 0.9);
const CTYPES = [['rifle', 0x00d4e8], ['shotgun', 0xff9d2e], ['heal', 0x4ade80], ['ammo', 0xa78bfa]];
function spawnCrates() {
  for (const c of crates) scene.remove(c.m); crates.length = 0;
  for (let i = 0; i < 32; i++) {
    const [x, z] = freeSpot(0, 95, 4);
    const t = CTYPES[i < 8 ? 0 : i < 14 ? 1 : i < 24 ? 2 : 3];
    const m = new THREE.Mesh(crateGeo, new THREE.MeshBasicMaterial({ color: t[1] }));
    m.position.set(x, gh(x, z) + 0.8, z);
    const halo = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 14, 8, 1, true), new THREE.MeshBasicMaterial({ color: t[1], transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
    halo.position.y = 7 - 0.8; m.add(halo); scene.add(m);
    crates.push({ m, x, z, type: t[0], on: true });
  }
}

/* ---------- زون ---------- */
const STAGES = [{ r: 95, wait: 18, shrink: 0 }, { r: 62, wait: 20, shrink: 18 }, { r: 38, wait: 15, shrink: 15 }, { r: 18, wait: 12, shrink: 12 }, { r: 4, wait: 8, shrink: 10 }];
const Z = { cx: 0, cz: 0, r: 95, tcx: 0, tcz: 0, tr: 95, sr: 95, scx: 0, scz: 0, i: 0, phase: 'wait', t: 18 };
const zoneMesh = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 60, 48, 1, true), new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }));
zoneMesh.position.y = 20; scene.add(zoneMesh);
function zoneReset() { Object.assign(Z, { cx: 0, cz: 0, r: 105, tcx: 0, tcz: 0, tr: 95, sr: 105, scx: 0, scz: 0, i: 0, phase: 'wait', t: 18 }); }
function nextStage() {
  const s = STAGES[Z.i + 1]; if (!s) return false;
  Z.i++; const a = rnd(0, 6.283), off = Math.max(0, Z.r - s.r) * rnd(0.2, 0.9);
  Z.tcx = Z.cx + Math.cos(a) * off; Z.tcz = Z.cz + Math.sin(a) * off; Z.tr = s.r; Z.phase = 'wait'; Z.t = s.wait; return true;
}
function zoneStep(dt) {
  Z.t -= dt;
  if (Z.phase === 'wait') { if (Z.t <= 0) { Z.phase = 'shrink'; Z.t = STAGES[Z.i].shrink || 1; Z.sr = Z.r; Z.scx = Z.cx; Z.scz = Z.cz; } }
  else {
    const k = 1 - Math.max(0, Z.t) / (STAGES[Z.i].shrink || 1);
    Z.r = Z.sr + (Z.tr - Z.sr) * k; Z.cx = Z.scx + (Z.tcx - Z.scx) * k; Z.cz = Z.scz + (Z.tcz - Z.scz) * k;
    if (Z.t <= 0) { Z.r = Z.tr; Z.cx = Z.tcx; Z.cz = Z.tcz; if (!nextStage()) { Z.phase = 'final'; Z.t = 0; } }
  }
  zoneMesh.scale.set(Z.r, 1, Z.r); zoneMesh.position.x = Z.cx; zoneMesh.position.z = Z.cz;
  const dmg = 2.5 + Z.i * 2.2;
  for (const e of all()) if (e.alive && Math.hypot(e.x - Z.cx, e.z - Z.cz) > Z.r) hurt(e, dmg * dt, null, true);
}

/* ---------- ضرب ---------- */
const feedEl = document.getElementById('feed');
function feed(t) { const d = document.createElement('div'); d.textContent = t; feedEl.appendChild(d); while (feedEl.children.length > 5) feedEl.firstChild.remove(); setTimeout(() => d.remove(), 5000); }
function hurt(e, dmg, by, silent) {
  if (!e.alive) return;
  e.hp -= dmg;
  if (e.isP && !silent) flash('hit'); else if (e.isP) flash('zone');
  if (e.hp <= 0) {
    e.hp = 0; e.alive = false;
    if (by) { by.kills++; feed(by.name + ' قضى على ' + e.name); } else feed(e.name + ' خرج برّه الدايرة');
    if (!e.isP) { e.g.rotation.x = -Math.PI / 2; e.g.position.y = e.y + 0.3; setTimeout(() => { e.g.visible = false; }, 2500); }
    if (e.isP) endGame(false);
    else if (aliveCount() <= 1 && P.alive) endGame(true);
  }
}
function aliveCount() { return all().filter(e => e.alive).length; }
const rayBox = (o, d, b, max) => {
  let t0 = 0, t1 = max;
  const mn = [b.x - b.hx, b.base, b.z - b.hz], mx = [b.x + b.hx, b.top, b.z + b.hz], oo = [o.x, o.y, o.z], dd = [d.x, d.y, d.z];
  for (let i = 0; i < 3; i++) {
    if (Math.abs(dd[i]) < 1e-8) { if (oo[i] < mn[i] || oo[i] > mx[i]) return Infinity; continue; }
    let a = (mn[i] - oo[i]) / dd[i], c = (mx[i] - oo[i]) / dd[i]; if (a > c) { const s = a; a = c; c = s; }
    t0 = Math.max(t0, a); t1 = Math.min(t1, c); if (t0 > t1) return Infinity;
  }
  return t0;
};
function raySphere(o, d, cx, cy, cz, r) {
  const ox = o.x - cx, oy = o.y - cy, oz = o.z - cz, b = ox * d.x + oy * d.y + oz * d.z, c = ox * ox + oy * oy + oz * oz - r * r, h = b * b - c;
  if (h < 0) return Infinity; const t = -b - Math.sqrt(h); return t > 0 ? t : Infinity;
}
function wallDist(o, d, max) { let t = max; for (const b of boxes) { const k = rayBox(o, d, b, t); if (k < t) t = k; } return t; }
const tracers = [];
function tracer(a, b, col) {
  const g = new THREE.BufferGeometry().setFromPoints([a, b]);
  const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: col })); scene.add(l); tracers.push({ l, t: 0.07 });
}
function fire(e, o, dir0, W, dmgMul, aimSpread) {
  for (let k = 0; k < W.pel; k++) {
    const sp = (aimSpread != null ? aimSpread : W.spread);
    const d = new THREE.Vector3(dir0.x + rnd(-sp, sp), dir0.y + rnd(-sp, sp), dir0.z + rnd(-sp, sp)).normalize();
    let best = wallDist(o, d, 120), hit = null, head = false;
    for (const t of all()) {
      if (t === e || !t.alive) continue;
      const th = raySphere(o, d, t.x, t.y + 0.95, t.z, 0.62), hd = raySphere(o, d, t.x, t.y + 1.5, t.z, 0.3);
      const h = Math.min(th, hd); if (h < best) { best = h; hit = t; head = hd < th; }
    }
    if (hit) hurt(hit, W.dmg * dmgMul * (head ? 1.6 : 1), e);
    if (k === 0 || W.pel > 1 && k < 3) tracer(new THREE.Vector3(o.x + d.x * 0.6, o.y + d.y * 0.6 - 0.12, o.z + d.z * 0.6), new THREE.Vector3(o.x + d.x * Math.min(best, 90), o.y + d.y * Math.min(best, 90), o.z + d.z * Math.min(best, 90)), e.isP ? 0x00d4e8 : 0xffb84d);
  }
}

/* ---------- بوتات ---------- */
function botThink(b, dt) {
  b.cd -= dt; b.losT -= dt; b.stT -= dt;
  const eye = { x: b.x, y: b.y + 1.5, z: b.z };
  if (b.losT <= 0) {
    b.losT = 0.3; let best = 45, tg = null;
    for (const t of all()) {
      if (t === b || !t.alive) continue;
      const dx = t.x - b.x, dz = t.z - b.z, dist = Math.hypot(dx, dz); if (dist > best) continue;
      const dy = (t.y + 1.2) - eye.y, L = Math.hypot(dx, dy, dz), d = { x: dx / L, y: dy / L, z: dz / L };
      if (wallDist(eye, d, L) >= L - 0.5) { best = dist; tg = t; }
    }
    b.tgt = tg;
  }
  const t = b.tgt && b.tgt.alive ? b.tgt : null;
  let vx = 0, vz = 0;
  const outside = Math.hypot(b.x - Z.tcx, b.z - Z.tcz) > Z.tr - 6 || Math.hypot(b.x - Z.cx, b.z - Z.cz) > Z.r - 6;
  if (t) {
    const dx = t.x - b.x, dz = t.z - b.z, dist = Math.hypot(dx, dz);
    b.yaw = Math.atan2(-dx, -dz);
    if (b.stT <= 0) { b.strafe = -b.strafe; b.stT = rnd(0.8, 2); }
    const f = dist > 20 ? 1 : dist < 9 ? -0.6 : 0;
    vx = (dx / dist) * f * 3.2 + (-dz / dist) * b.strafe * 2.4; vz = (dz / dist) * f * 3.2 + (dx / dist) * b.strafe * 2.4;
    if (b.cd <= 0) {
      b.cd = rnd(0.45, 0.95) * b.aim;
      const dy = (t.y + 1.15) - eye.y, L = Math.hypot(dx, dy, dz);
      fire(b, eye, { x: dx / L, y: dy / L, z: dz / L }, { dmg: t.isP ? 8 : 10, pel: 1, spread: 0 }, 1, 0.025 + dist * 0.0022);
    }
  } else {
    if (outside) b.goal = { x: Z.tcx + rnd(-8, 8), z: Z.tcz + rnd(-8, 8) };
    if (!b.goal || Math.hypot(b.goal.x - b.x, b.goal.z - b.z) < 3) {
      let c = null, cd = 40; for (const k of crates) if (k.on) { const d = Math.hypot(k.x - b.x, k.z - b.z); if (d < cd) { cd = d; c = k; } }
      b.goal = c ? { x: c.x, z: c.z } : { x: Z.cx + rnd(-Z.r * .7, Z.r * .7), z: Z.cz + rnd(-Z.r * .7, Z.r * .7) };
    }
    const dx = b.goal.x - b.x, dz = b.goal.z - b.z, L = Math.hypot(dx, dz) || 1;
    vx = dx / L * 4.2; vz = dz / L * 4.2; b.yaw = Math.atan2(-dx, -dz);
  }
  const moved = move(b, vx, vz, dt);
  if (!moved && (vx || vz)) { b.stuck += dt; if (b.ground) b.vy = 8; if (b.stuck > 1.2) { b.goal = null; b.stuck = 0; b.strafe = -b.strafe; } } else b.stuck = 0;
  physics(b, dt);
  for (const k of crates) if (k.on && Math.abs(k.x - b.x) < 1.8 && Math.abs(k.z - b.z) < 1.8) { if (k.type === 'heal') { b.hp = Math.min(100, b.hp + 40); } if (k.type === 'heal' || Math.random() < 0.5) { k.on = false; k.m.visible = false; } }
  b.g.position.set(b.x, b.y, b.z); b.g.rotation.y = b.yaw;
}

/* ---------- لاعب ---------- */
const keys = {}; const joy = { x: 0, y: 0 }; let jumpHeld = false, firing = false, playing = false, over = false;
const touchUI = matchMedia('(hover:none)').matches || 'ontouchstart' in window;
const menu = document.getElementById('menu');
if (touchUI) document.getElementById('touch').hidden = false;
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.code === 'Digit1') swap('pistol'); if (e.code === 'Digit2') swap('rifle'); if (e.code === 'Digit3') swap('shotgun');
  if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
});
addEventListener('keyup', e => { keys[e.code] = false; });
function swap(w) { if (P.own[w] && (P.ammo[w] > 0)) { P.cur = w; hudGun(); } }
function swapNext() { let i = ORDER.indexOf(P.cur); for (let k = 1; k <= 3; k++) { const w = ORDER[(i + k) % 3]; if (P.own[w] && P.ammo[w] > 0) { P.cur = w; break; } } hudGun(); }
function look(dx, dy, s) { P.yaw -= dx * s; P.pitch = Math.max(-1.45, Math.min(1.45, P.pitch - dy * s)); }
addEventListener('mousemove', e => { if (document.pointerLockElement === canvas) look(e.movementX, e.movementY, 0.0022); });
canvas.addEventListener('mousedown', e => { if (touchUI) return; if (document.pointerLockElement !== canvas) { if (playing) canvas.requestPointerLock(); return; } if (e.button === 0) firing = true; });
addEventListener('mouseup', e => { if (e.button === 0) firing = false; });
canvas.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('pointerlockchange', () => { if (!touchUI && document.pointerLockElement !== canvas && playing && !over) { playing = false; firing = false; showMenu('وقفة', 'VOLT ROYALE', 'اللعبة واقفة. كمّل من مكانك.', null, 'كمّل'); } });
const stick = document.getElementById('stick'), knob = document.getElementById('knob');
let stickId = null, lookId = null, lx = 0, ly = 0;
stick.addEventListener('pointerdown', e => { stickId = e.pointerId; stick.setPointerCapture(e.pointerId); moveStick(e); });
stick.addEventListener('pointermove', e => { if (e.pointerId === stickId) moveStick(e); });
const endStick = e => { if (e.pointerId === stickId) { stickId = null; joy.x = joy.y = 0; knob.style.left = knob.style.top = '36px'; } };
stick.addEventListener('pointerup', endStick); stick.addEventListener('pointercancel', endStick);
function moveStick(e) { const r = stick.getBoundingClientRect(); let dx = (e.clientX - r.left - 60) / 50, dy = (e.clientY - r.top - 60) / 50; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } joy.x = dx; joy.y = dy; knob.style.left = 36 + dx * 36 + 'px'; knob.style.top = 36 + dy * 36 + 'px'; }
canvas.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; lookId = e.pointerId; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => { if (e.pointerId === lookId) { look(e.clientX - lx, e.clientY - ly, 0.006); lx = e.clientX; ly = e.clientY; } });
const endLook = e => { if (e.pointerId === lookId) lookId = null; };
canvas.addEventListener('pointerup', endLook); canvas.addEventListener('pointercancel', endLook);
const bind = (id, fn) => { const b = document.getElementById(id); b.addEventListener('pointerdown', e => { e.preventDefault(); fn(true); }); b.addEventListener('pointerup', () => fn(false)); b.addEventListener('pointerleave', () => fn(false)); };
bind('bFire', v => { firing = v; }); bind('bJump', v => { jumpHeld = v; }); bind('bSwap', v => { if (v) swapNext(); });

const el = id => document.getElementById(id);

/* ---------- سجل اللاعب ----------
   بيتحفظ على الجهاز، ولو اللاعب داخل بحساب بيترفع مع باقي نتايج
   الألعاب عن طريق js/game-save.js. */
const K_STATS = 'volthub.royale.stats.v1';
let STATS = (() => {
  try {
    const o = JSON.parse(localStorage.getItem(K_STATS) || 'null');
    if (!o || typeof o !== 'object') return { m: 0, w: 0, bp: 0, bk: 0, tk: 0 };
    return { m: +o.m || 0, w: +o.w || 0, bp: +o.bp || 0, bk: +o.bk || 0, tk: +o.tk || 0 };
  } catch (e) { return { m: 0, w: 0, bp: 0, bk: 0, tk: 0 }; }
})();
function saveStats() { try { localStorage.setItem(K_STATS, JSON.stringify(STATS)); } catch (e) {} }
function recordMatch(place) {
  STATS.m += 1;
  if (place === 1) STATS.w += 1;
  if (!STATS.bp || place < STATS.bp) STATS.bp = place;
  if (P.kills > STATS.bk) STATS.bk = P.kills;
  STATS.tk += P.kills;
  saveStats();
}
function recordLine() {
  if (!STATS.m) return '';
  return 'أحسن مركز: #' + (STATS.bp || '-') + ' · انتصارات: ' + STATS.w + ' · ماتشات: ' + STATS.m;
}
try { if (STATS.m) { const r = el('result'); r.hidden = false; r.textContent = recordLine(); } } catch (e) {}
function hudGun() { const W = WEAPONS[P.cur]; el('gname').textContent = W.n; el('gammo').textContent = P.ammo[P.cur] === Infinity ? '∞' : P.ammo[P.cur]; }
function flash(k) { const v = el('vig'); v.className = k === 'zone' ? 'zone' : ''; v.style.opacity = k === 'zone' ? '0.5' : '0.9'; clearTimeout(flash.t); flash.t = setTimeout(() => { v.style.opacity = '0'; }, 180); }
const viewmodel = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 0.4), new THREE.MeshLambertMaterial({ color: 0x23203a }));
viewmodel.position.set(0.24, -0.22, -0.5); camera.add(viewmodel);
const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffe27a })); muzzle.position.set(0, 0, -0.34); muzzle.visible = false; viewmodel.add(muzzle);

function playerStep(dt) {
  if (!P.alive) return;
  const k = keys;
  let fx = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0) + joy.x, fz = (k.KeyS ? 1 : 0) - (k.KeyW ? 1 : 0) + joy.y;
  const len = Math.hypot(fx, fz); if (len > 1) { fx /= len; fz /= len; }
  const sp = k.ShiftLeft ? 8.2 : 6, sy = Math.sin(P.yaw), cy = Math.cos(P.yaw);
  P.vx = (P.vx || 0) + ((fx * cy + fz * sy) * sp - (P.vx || 0)) * Math.min(1, dt * 12);
  P.vz = (P.vz || 0) + ((-fx * sy + fz * cy) * sp - (P.vz || 0)) * Math.min(1, dt * 12);
  move(P, P.vx, P.vz, dt);
  if ((k.Space || jumpHeld) && P.ground) { P.vy = 8.5; P.ground = false; }
  physics(P, dt);
  /* ضرب */
  P.cd -= dt;
  const W = WEAPONS[P.cur];
  if (firing && P.cd <= 0 && P.ammo[P.cur] > 0) {
    P.cd = W.rate; if (!W.auto) firing = touchUI ? firing : false;
    const d = new THREE.Vector3(0, 0, -1).applyEuler(camera.rotation);
    fire(P, { x: P.x, y: P.y + 1.6, z: P.z }, d, W, 1);
    if (P.ammo[P.cur] !== Infinity) { P.ammo[P.cur]--; if (P.ammo[P.cur] <= 0) { P.cur = 'pistol'; } }
    hudGun(); muzzle.visible = true; setTimeout(() => { muzzle.visible = false; }, 50);
    P.kick = 0.05;
  }
  for (const c of crates) if (c.on && Math.hypot(c.x - P.x, c.z - P.z) < 2.2) {
    c.on = false; c.m.visible = false;
    if (c.type === 'rifle') { P.own.rifle = true; P.ammo.rifle += 60; P.cur = 'rifle'; feed('أخدت رشاش +٦٠ طلقة'); }
    else if (c.type === 'shotgun') { P.own.shotgun = true; P.ammo.shotgun += 12; P.cur = 'shotgun'; feed('أخدت شوتجن +١٢ طلقة'); }
    else if (c.type === 'heal') { P.hp = Math.min(100, P.hp + 50); feed('علاج +٥٠'); }
    else { if (P.own.rifle) P.ammo.rifle += 30; if (P.own.shotgun) P.ammo.shotgun += 6; feed('ذخيرة'); }
    hudGun();
  }
}

/* ---------- واجهة ---------- */
const mini = el('mini').getContext('2d');
function drawMini() {
  const S = 120, k = S / 230, c = mini, ox = S / 2, oy = S / 2;
  c.clearRect(0, 0, S, S); c.save(); c.beginPath(); c.arc(ox, oy, S / 2, 0, 7); c.clip();
  c.fillStyle = '#2b8cff55'; c.fillRect(0, 0, S, S);
  c.fillStyle = '#3d7a3099'; c.beginPath(); c.arc(ox, oy, R_ISLAND * k, 0, 7); c.fill();
  c.strokeStyle = '#a855f7'; c.lineWidth = 2; c.beginPath(); c.arc(ox + Z.cx * k, oy + Z.cz * k, Z.r * k, 0, 7); c.stroke();
  c.strokeStyle = '#fff'; c.lineWidth = 1; c.beginPath(); c.arc(ox + Z.tcx * k, oy + Z.tcz * k, Z.tr * k, 0, 7); c.stroke();
  for (const b of bots) if (b.alive && Math.hypot(b.x - P.x, b.z - P.z) < 40) { c.fillStyle = '#ff5470'; c.fillRect(ox + b.x * k - 1.5, oy + b.z * k - 1.5, 3, 3); }
  c.translate(ox + P.x * k, oy + P.z * k); c.rotate(-P.yaw); c.fillStyle = '#00d4e8'; c.beginPath(); c.moveTo(0, -5); c.lineTo(4, 4); c.lineTo(-4, 4); c.closePath(); c.fill();
  c.restore();
}
let hudT = 0;
function hud(dt) {
  hudT -= dt; if (hudT > 0) return; hudT = 0.1;
  el('alive').textContent = aliveCount(); el('kills').textContent = P.kills;
  el('hpbar').style.width = P.hp + '%'; el('hptxt').textContent = Math.ceil(P.hp);
  const zl = Z.phase === 'wait' ? 'الدايرة بتضيق بعد' : Z.phase === 'shrink' ? 'بتضيق دلوقتي' : 'الدايرة الأخيرة';
  el('zlabel').textContent = zl; el('ztime').textContent = Z.phase === 'final' ? '--' : Math.max(0, Math.ceil(Z.t)) + 'ث';
  el('zonepill').classList.toggle('warn', Z.phase === 'shrink');
  drawMini();
}
function showMenu(title, sub, text, result, btn) {
  el('mtitle').textContent = title; el('msub').textContent = sub; el('mtext').textContent = text;
  const r = el('result'); if (result) { r.hidden = false; r.textContent = result; } else r.hidden = true;
  el('play').textContent = btn; menu.classList.remove('hide');
}
function endGame(win) {
  over = true; playing = false; firing = false;
  if (document.exitPointerLock) document.exitPointerLock();
  const place = win ? 1 : aliveCount() + 1;
  recordMatch(place);
  const line = 'المركز #' + place + ' · إقصاءات: ' + P.kills + (recordLine() ? ' · ' + recordLine() : '');
  setTimeout(() => showMenu(win ? 'فزت! 🏆' : 'خلصت الجولة', win ? 'VICTORY' : 'ELIMINATED', win ? 'آخر واحد واقف على الجزيرة.' : 'اتقضي عليك. جرّب تاني وخلّي بالك من الدايرة.', line, 'العب تاني'), win ? 400 : 900);
}
function reset() {
  over = false; zoneReset(); spawnCrates(); feedEl.innerHTML = '';
  Object.assign(P, { hp: 100, alive: true, kills: 0, own: { pistol: true, rifle: false, shotgun: false }, ammo: { pistol: Infinity, rifle: 0, shotgun: 0 }, cur: 'pistol', vx: 0, vz: 0, vy: 0, cd: 0 });
  const place = (e, a, r) => { e.x = Math.cos(a) * r; e.z = Math.sin(a) * r; e.y = gh(e.x, e.z) + 0.2; e.vy = 0; e.alive = true; e.hp = 100; e.kills = 0; e.goal = null; e.tgt = null; };
  const a0 = rnd(0, 6.283); place(P, a0, 78); P.yaw = Math.atan2(P.x, P.z); P.pitch = -0.1;
  bots.forEach((b, i) => { place(b, a0 + (i + 1) * (6.283 / (NB + 1)) + rnd(-.15, .15), rnd(60, 88)); b.g.visible = true; b.g.rotation.set(0, 0, 0); });
  hudGun();
}
el('play').addEventListener('click', () => {
  if (over || !P.alive) reset();
  menu.classList.add('hide'); playing = true; last = performance.now();
  if (!touchUI && canvas.requestPointerLock) canvas.requestPointerLock();
});

/* ---------- حلقة ---------- */
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
let last = performance.now(), spin = 0;
reset();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  spin += dt;
  for (const c of crates) if (c.on) c.m.rotation.y = spin * 1.5;
  for (let i = tracers.length - 1; i >= 0; i--) { const t = tracers[i]; t.t -= dt; if (t.t <= 0) { scene.remove(t.l); t.l.geometry.dispose(); tracers.splice(i, 1); } }
  if (playing) { playerStep(dt); for (const b of bots) if (b.alive) botThink(b, dt); zoneStep(dt); }
  else for (const b of bots) if (b.alive) b.g.position.set(b.x, b.y, b.z);
  const kick = P.kick || 0; P.kick = kick * 0.8;
  camera.position.set(P.x, P.y + 1.6, P.z); camera.rotation.set(P.pitch + kick, P.yaw, 0);
  viewmodel.position.z = -0.5 + kick * 2;
  hud(dt);
  renderer.render(scene, camera);
}
requestAnimationFrame(frame);
window.__br = { P, bots, Z, crates, boxes, setPlaying: v => { playing = v; }, fire: () => { firing = true; }, aliveCount, hurt, reset };
