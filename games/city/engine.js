/* ============================================================
   VoltHub — محرّك المدينة 3D (مشترك)
   نفس المحرّك بيشغّل اللعبة (games/city/index.html) وأداة
   التخطيط (pages/city-plan.html).

   قواعد الأداء (موبايل ضعيف الأول):
   - كل مباني المدينة بتترسم في ٥ مجموعات InstancedMesh بس،
     يعني عدد نداءات الرسم ثابت مهما زادت المباني.
   - مفيش ظلال حقيقية (shadow map) — ظل ناعم مرسوم تحت كل مبنى.
   - مفيش رسم غير لما في حاجة اتغيرت (on-demand) في وضع التخطيط.
   - three.js محلي جوه الفولدر، مش من CDN.
   ============================================================ */

import * as THREE from './three.module.js';
import { CFG, TONES, BY_ID, SKY } from './data.js';

const CAP = { body: 2600, win: 1800, cyl: 620, sph: 620, shadow: 280 };

/* ---------- أدوات صغيرة ---------- */
function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function mixHex(a, b, t) {
  const A = hex2rgb(a), B = hex2rgb(b);
  const c = A.map((v, i) => Math.round(v + (B[i] - v) * t));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
}
function shade(h, k) {
  const c = hex2rgb(h).map(v => Math.max(0, Math.min(255, Math.round(v * k))));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
}
/* عشوائية ثابتة لكل بلوكة — الشكل ما يتغيّرش بين الزيارات */
function hash(x, z) {
  let h = (x * 374761393 + z * 668265263) ^ 0x5bf03635;
  h = (h ^ (h >> 13)) * 1274126177;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

/* ---------- نسيج الأرض ---------- */
function groundTexture(grid) {
  const S = 512, cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const g = cv.getContext('2d');
  g.fillStyle = '#b3aa9b'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 4200; i++) {
    const v = 150 + Math.random() * 70 | 0;
    g.fillStyle = 'rgba(' + v + ',' + (v - 6) + ',' + (v - 18) + ',.5)';
    g.fillRect(Math.random() * S, Math.random() * S, 2, 2);
  }
  const step = S / grid;
  g.strokeStyle = 'rgba(110,102,90,.28)'; g.lineWidth = 1.4;
  for (let i = 0; i <= grid; i++) {
    const p = Math.round(i * step) + 0.5;
    g.beginPath(); g.moveTo(p, 0); g.lineTo(p, S); g.stroke();
    g.beginPath(); g.moveTo(0, p); g.lineTo(S, p); g.stroke();
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function shadowTexture() {
  const S = 128, cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const g = cv.getContext('2d');
  const gr = g.createRadialGradient(S / 2, S / 2, 2, S / 2, S / 2, S / 2);
  gr.addColorStop(0, 'rgba(30,24,18,.62)');
  gr.addColorStop(0.55, 'rgba(30,24,18,.26)');
  gr.addColorStop(1, 'rgba(30,24,18,0)');
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function skyTexture(top, bottom) {
  const cv = document.createElement('canvas');
  cv.width = 4; cv.height = 256;
  const g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, top); gr.addColorStop(1, bottom);
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ============================================================
   توليد قطع المبنى
   كل قطعة: k = نوع الوعاء (body / win / cyl / sph)،
             s = [عرض، ارتفاع، عمق]، p = [x، y، z]، c = لون
   ============================================================ */
function partsFor(b, C) {
  const W = b.w * C, D = b.d * C;
  const P = [];
  const tone = TONES[0];
  const add = (k, s, p, c) => P.push({ k: k, s: s, p: p, c: c });

  const body = (w, h, d, y, c) => add('body', [w, h, d], [0, y + h / 2, 0], c);
  const win = (w, h, d, y, z, c) => add('win', [w, h, d], [0, y, z || 0], c);
  const roof = (w, d, y, c) => add('body', [w, 0.18, d], [0, y + 0.09, 0], c);

  /* شرايط شبابيك أفقية على واجهة المبنى */
  function bands(w, d, y0, y1, n, c) {
    const step = (y1 - y0) / n;
    for (let i = 0; i < n; i++) {
      /* الشريط بيلف حوالين المبنى: أوسع وأعمق بشعرة عشان يبان على الأربع واجهات */
      win(w * 1.006, step * 0.34, d * 1.006, y0 + step * (i + 0.64), 0, c);
    }
  }

  switch (b.style) {
    case 'house': {
      const h = b.h;
      body(W * 0.84, h, D * 0.8, 0, tone[0]);
      roof(W * 0.92, D * 0.88, h, tone[2]);
      win(W * 0.46, 0.55, D * 0.02, h * 0.62, D * 0.405, '#5d7695');
      add('body', [0.16, 0.62, 0.16], [W * 0.28, h + 0.4, D * 0.24], tone[2]);
      add('body', [W * 0.94, 0.16, D * 0.92], [0, 0.08, 0], '#b9b0a2');
      break;
    }
    case 'row': {
      const n = 3, seg = W / n;
      for (let i = 0; i < n; i++) {
        const hh = b.h * (0.82 + hash(i, 7) * 0.35);
        const x = -W / 2 + seg * (i + 0.5);
        add('body', [seg * 0.97, hh, D * 0.8], [x, hh / 2, 0], i % 2 ? tone[1] : tone[0]);
        add('body', [seg * 0.99, 0.16, D * 0.86], [x, hh + 0.08, 0], tone[2]);
        add('win', [seg * 0.5, 0.5, D * 0.02], [x, hh * 0.6, D * 0.405], '#5d7695');
      }
      add('body', [W * 0.98, 0.14, D * 0.9], [0, 0.07, 0], '#b9b0a2');
      break;
    }
    case 'apt': {
      const h = b.h;
      body(W * 0.86, h, D * 0.82, 0, tone[0]);
      bands(W * 0.86, D * 0.82, 0.5, h - 0.3, 4, '#5a7191');
      roof(W * 0.94, D * 0.9, h, tone[2]);
      add('body', [0.42, 0.3, 0.42], [W * 0.2, h + 0.33, D * 0.16], '#9c9488');
      add('body', [W * 0.2, 0.34, D * 0.2], [-W * 0.24, h + 0.35, -D * 0.2], '#b3aa9c');
      break;
    }
    case 'villa': {
      const h = b.h;
      body(W * 0.62, h, D * 0.5, 0, tone[0]);
      roof(W * 0.68, D * 0.56, h, tone[2]);
      body(W * 0.26, h * 0.55, D * 0.34, 0, tone[1]);
      add('body', [W * 0.62, 0.16, D * 0.62], [0, 0.08, 0], '#a9c79a');
      win(W * 0.3, 0.7, D * 0.02, h * 0.55, D * 0.23, '#5d7695');
      for (let i = 0; i < 2; i++) add('sph', [0.9, 0.9, 0.9], [W * 0.3, 0.62, -D * 0.28 + i * 1.2], '#6f9a5c');
      break;
    }
    case 'tower': {
      const h = b.h;
      body(W * 0.8, h, D * 0.8, 0, tone[4]);
      bands(W * 0.8, D * 0.8, 0.6, h - 0.5, 7, '#4d6485');
      roof(W * 0.88, D * 0.88, h, tone[2]);
      add('body', [0.12, 1.5, 0.12], [0, h + 0.85, 0], '#8e8678');
      add('sph', [0.26, 0.26, 0.26], [0, h + 1.7, 0], '#e0a94a');
      break;
    }
    case 'shop': {
      const h = b.h;
      body(W * 0.86, h, D * 0.8, 0, tone[0]);
      add('body', [W * 0.94, 0.14, D * 0.88], [0, h * 0.74, 0], '#c8663f');
      win(W * 0.7, h * 0.4, D * 0.02, h * 0.36, D * 0.405, '#5d7695');
      add('win', [W * 0.56, 0.34, 0.06], [0, h * 0.74 + 0.22, D * 0.43], '#f2c14e');
      roof(W * 0.92, D * 0.86, h, tone[2]);
      break;
    }
    case 'office': {
      const h = b.h;
      body(W * 0.84, h, D * 0.84, 0, tone[4]);
      add('body', [W * 0.3, h * 0.94, D * 0.04], [W * 0.16, h * 0.47, D * 0.44], '#4d6b82');
      bands(W * 0.84, D * 0.84, 0.5, h - 0.4, 5, '#52698a');
      roof(W * 0.92, D * 0.92, h, tone[2]);
      add('body', [0.1, 1.1, 0.1], [W * 0.24, h + 0.6, -D * 0.2], '#8e8678');
      break;
    }
    case 'mall': {
      const h = b.h;
      body(W * 0.94, h, D * 0.9, 0, tone[0]);
      add('body', [W * 0.62, 0.16, D * 0.5], [0, h + 0.1, 0], '#7fa7bd');
      add('body', [W * 0.34, 0.3, D * 0.16], [0, h * 0.5, D * 0.5], '#c8663f');
      win(W * 0.5, h * 0.34, D * 0.02, h * 0.4, D * 0.455, '#5d7695');
      roof(W * 0.97, D * 0.94, h, tone[2]);
      break;
    }
    case 'hq': {
      const h = b.h;
      body(W * 0.78, h, D * 0.78, 0, '#dfe4e6');
      add('body', [W * 0.28, h * 0.98, D * 0.28], [W * 0.26, h * 0.49, D * 0.26], '#4d6b82');
      bands(W * 0.78, D * 0.78, 0.6, h - 0.6, 10, '#4a6182');
      roof(W * 0.86, D * 0.86, h, '#aab3b7');
      add('cyl', [0.1, 2.4, 0.1], [0, h + 1.2, 0], '#9aa2a6');
      break;
    }
    case 'school': {
      const h = b.h;
      body(W * 0.94, h, D * 0.56, 0, tone[1]);
      bands(W * 0.94, D * 0.56, 0.6, h - 0.4, 2, '#5a7191');
      roof(W * 0.97, D * 0.6, h, tone[2]);
      add('body', [W * 0.24, 0.9, D * 0.16], [0, 0.45, D * 0.34], '#c8663f');
      add('body', [W * 0.5, 0.16, D * 0.34], [0, 0.08, -D * 0.36], '#a9c79a');
      break;
    }
    case 'clinic': {
      const h = b.h;
      body(W * 0.84, h, D * 0.8, 0, '#eef1ee');
      bands(W * 0.84, D * 0.8, 0.5, h - 0.3, 2, '#5a7191');
      roof(W * 0.92, D * 0.88, h, '#d8dcd6');
      add('body', [W * 0.3, 0.1, 0.1], [0, h + 0.24, 0], '#cf5b4a');
      add('body', [0.1, 0.3, 0.1], [0, h + 0.24, 0], '#cf5b4a');
      break;
    }
    case 'hospital': {
      const h = b.h;
      body(W * 0.95, h, D * 0.68, 0, '#eef1ee');
      bands(W * 0.95, D * 0.68, 0.6, h - 0.4, 3, '#5a7191');
      roof(W * 0.98, D * 0.72, h, '#d8dcd6');
      add('body', [W * 0.26, 0.12, 0.12], [0, h + 0.26, 0], '#cf5b4a');
      add('body', [0.12, 0.26, 0.12], [0, h + 0.26, 0], '#cf5b4a');
      add('body', [W * 0.2, 0.9, D * 0.1], [-W * 0.26, 0.45, D * 0.32], '#c8663f');
      break;
    }
    case 'mosque': {
      const h = b.h;
      body(W * 0.8, h * 0.72, D * 0.8, 0, '#efe9dd');
      add('sph', [W * 0.54, W * 0.46, W * 0.54], [0, h * 0.72 + 0.04, 0], '#d9cdb4');
      add('cyl', [0.18, h * 1.15, 0.18], [W * 0.4, h * 0.58, D * 0.4], '#efe9dd');
      add('sph', [0.22, 0.26, 0.22], [W * 0.4, h * 1.18, D * 0.4], '#cfc2a6');
      win(W * 0.34, 0.55, D * 0.02, h * 0.3, D * 0.405, '#5d7695');
      break;
    }
    case 'road': {
      add('body', [W * 0.98, 0.08, D * 0.98], [0, 0.04, 0], '#4a4a4d');
      add('body', [W * 0.5, 0.02, 0.1], [0, 0.09, 0], '#d9d3c4');
      break;
    }
    case 'plaza': {
      add('body', [W * 0.98, 0.07, D * 0.98], [0, 0.035, 0], '#bdb5a6');
      break;
    }
    case 'park': {
      add('body', [W * 0.98, 0.07, D * 0.98], [0, 0.035, 0], '#8fae6e');
      for (let i = 0; i < 4; i++) {
        const x = -W * 0.28 + (i % 2) * W * 0.56, z = -D * 0.28 + (i > 1 ? D * 0.56 : 0);
        add('cyl', [0.1, 0.7, 0.1], [x, 0.42, z], '#6b5236');
        add('sph', [1.1, 0.95, 1.1], [x, 1.15, z], i % 2 ? '#5d8a4c' : '#6f9a5c');
      }
      break;
    }
    case 'tree': {
      add('cyl', [0.12, 0.9, 0.12], [0, 0.52, 0], '#6b5236');
      add('sph', [1.25, 1.15, 1.25], [0, 1.55, 0], '#5d8a4c');
      add('sph', [0.8, 0.8, 0.8], [0.22, 2.05, 0.16], '#6f9a5c');
      break;
    }
    case 'fountain': {
      add('cyl', [W * 0.5, 0.3, W * 0.5], [0, 0.15, 0], '#c3bbac');
      add('cyl', [W * 0.38, 0.06, W * 0.38], [0, 0.32, 0], '#7fb6cf');
      add('cyl', [0.12, 0.6, 0.12], [0, 0.6, 0], '#c3bbac');
      break;
    }
    case 'tank': {
      for (let i = 0; i < 4; i++) {
        const x = (i % 2 ? 1 : -1) * W * 0.2, z = (i > 1 ? 1 : -1) * D * 0.2;
        add('cyl', [0.08, 2.4, 0.08], [x, 1.2, z], '#8a8377');
      }
      add('cyl', [W * 0.46, 1.5, W * 0.46], [0, 3.2, 0], '#b8ad99');
      add('cyl', [W * 0.5, 0.12, W * 0.5], [0, 4.0, 0], '#9c9384');
      break;
    }
    case 'antenna': {
      add('body', [0.1, b.h, 0.1], [0, b.h / 2, 0], '#9aa2a6');
      for (let i = 0; i < 3; i++) {
        const y = b.h * (0.55 + i * 0.15), s = W * (0.34 - i * 0.08);
        add('body', [s, 0.05, 0.05], [0, y, 0], '#b4bbc0');
      }
      add('sph', [0.16, 0.16, 0.16], [0, b.h + 0.1, 0], '#cf5b4a');
      break;
    }
    default: {
      body(W * 0.7, b.h, D * 0.7, 0, tone[0]);
      roof(W * 0.74, D * 0.74, b.h, tone[2]);
    }
  }
  return P;
}

/* ============================================================
   المحرّك
   ============================================================ */
export class CityWorld {
  constructor(canvas, opts) {
    opts = opts || {};
    this.canvas = canvas;
    this.grid = opts.grid || CFG.grid;
    this.cell = CFG.cell;
    this.mode = opts.mode || 'game';
    this.reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    this.lowPower = !!opts.lowPower;

    this.buildings = [];
    this.cells = new Map();
    this.zones = new Map();
    this.time = 0.35;
    this.onTap = null;
    this.onHover = null;
    this.onChange = null;
    this.ghostType = null;
    this.ghostRot = 0;
    this.mode2 = 'build';           // build | erase | zone
    this.zoneId = null;
    this.hover = null;
    this._dirty = true;
    this._autoFit = true;
    this._running = false;
    this._raf = 0;

    this._initScene();
    this._initInput();
    this.resize();
    this.fitCamera();
    /* الكانفس بيراقب مقاسه بنفسه — مش مستنيين window.resize بس */
    if (typeof ResizeObserver === 'function') {
      this._ro = new ResizeObserver(() => this.resize());
      this._ro.observe(canvas);
    }
  }

  /* ---------- المشهد ---------- */
  _initScene() {
    const half = (this.grid * this.cell) / 2;
    this.half = half;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: !this.lowPower,
      powerPreference: 'high-performance',
      alpha: false
    });
    this.renderer.setPixelRatio(this._dpr());

    this.scene = new THREE.Scene();
    this.scene.background = skyTexture('#cfd8e4', '#efe6d6');

    this.camera = new THREE.PerspectiveCamera(34, 1, 1, 600);

    this.cam = { yaw: Math.PI * 0.25, pitch: 0.72, dist: half * 3.05, tx: 0, ty: 0, tz: 0 };
    this.camTarget = { yaw: this.cam.yaw, pitch: this.cam.pitch, dist: this.cam.dist, tx: 0, ty: 0, tz: 0 };

    /* إضاءة */
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x8a7f6e, 0.8);
    this.sun = new THREE.DirectionalLight(0xfff2dd, 1.05);
    this.sun.position.set(-40, 70, 30);
    this.amb = new THREE.AmbientLight(0xfff6ea, 0.18);
    this.scene.add(this.hemi, this.sun, this.amb);

    /* الأرض */
    const gtex = groundTexture(this.grid);
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(this.grid * this.cell, this.grid * this.cell),
      new THREE.MeshLambertMaterial({ map: gtex })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    this.ground = ground;
    this.scene.add(ground);

    /* حد الأرض */
    const edge = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(this.grid * this.cell, 0.5, this.grid * this.cell)),
      new THREE.LineBasicMaterial({ color: 0x8d8577, transparent: true, opacity: 0.55 })
    );
    edge.position.y = 0.25;
    this.scene.add(edge);

    /* الأرضية اللي بنعمل عليها raycast (أوسع من الأرض عشان السحب) */
    this.picker = new THREE.Mesh(
      new THREE.PlaneGeometry(this.grid * this.cell * 4, this.grid * this.cell * 4),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.picker.rotation.x = -Math.PI / 2;
    this.scene.add(this.picker);

    /* مجموعات Instanced */
    const lam = () => new THREE.MeshLambertMaterial({ color: 0xffffff });
    const box = new THREE.BoxGeometry(1, 1, 1);
    const cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 10, 1);
    const sph = new THREE.SphereGeometry(0.5, 10, 8);
    this.winMat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x000000 });

    this.pool = {
      body: this._mkPool(box, lam(), CAP.body),
      win: this._mkPool(box, this.winMat, CAP.win),
      cyl: this._mkPool(cyl, lam(), CAP.cyl),
      sph: this._mkPool(sph, lam(), CAP.sph)
    };
    this.pool.body.name = 'body'; this.pool.win.name = 'win';

    /* ظل ناعم */
    const shMat = new THREE.MeshBasicMaterial({
      map: shadowTexture(), transparent: true, depthWrite: false, opacity: 0.5
    });
    this.shadow = this._mkPool(new THREE.PlaneGeometry(1, 1), shMat, CAP.shadow);
    this.shadow.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    /* مناطق التخطيط */
    this.zoneMesh = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.34, depthWrite: false }),
      this.grid * this.grid
    );
    this.zoneMesh.rotation.x = 0;
    this.zoneMesh.frustumCulled = false;
    this.zoneMesh.count = 0;
    this.scene.add(this.zoneMesh);

    /* شبح البناء */
    this.ghostMat = new THREE.MeshBasicMaterial({
      color: 0xf2a13c, transparent: true, opacity: 0.32, depthWrite: false
    });
    this.ghost = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), this.ghostMat);
    this.ghostEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)),
      new THREE.LineBasicMaterial({ color: 0xf2a13c, transparent: true, opacity: 0.95 })
    );
    this.ghost.add(this.ghostEdges);
    this.ghost.visible = false;
    this.scene.add(this.ghost);

    /* وميض عنبر لما مبنى بيتحط */
    this.flashMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshBasicMaterial({ color: 0xf2a13c, transparent: true, opacity: 0, depthWrite: false })
    );
    this.flashMesh.visible = false;
    this.scene.add(this.flashMesh);

    this._m4 = new THREE.Matrix4();
    this._q = new THREE.Quaternion();
    this._v3 = new THREE.Vector3();
    this._sv = new THREE.Vector3();
    this._ax = new THREE.Vector3(1, 0, 0);
    this._anims = [];
    this._col = new THREE.Color();
    this._ray = new THREE.Raycaster();
    this._ndc = new THREE.Vector2();

    this.setTime(0.35);
    this._updateCamera(true);
  }

  _dpr() {
    const d = window.devicePixelRatio || 1;
    return this.lowPower ? Math.min(d, 1) : Math.min(d, 1.75);
  }

  _mkPool(geo, mat, cap) {
    const m = new THREE.InstancedMesh(geo, mat, cap);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false;
    m.count = 0;
    const white = new THREE.Color(0xffffff);
    for (let i = 0; i < cap; i++) m.setColorAt(i, white);
    this.scene.add(m);
    return m;
  }

  /* ---------- وقت اليوم ---------- */
  setTime(t) {
    this.time = Math.max(0, Math.min(1, t));
    let a = SKY[0], b = SKY[1];
    for (let i = 0; i < SKY.length - 1; i++) {
      if (this.time >= SKY[i].t && this.time <= SKY[i + 1].t) { a = SKY[i]; b = SKY[i + 1]; break; }
    }
    const k = (this.time - a.t) / Math.max(0.0001, (b.t - a.t));
    const top = mixHex(a.top, b.top, k), bot = mixHex(a.bottom, b.bottom, k);
    if (this._skyTop !== top || this._skyBot !== bot) {
      this._skyTop = top; this._skyBot = bot;
      if (this.scene.background && this.scene.background.dispose) this.scene.background.dispose();
      this.scene.background = skyTexture(top, bot);
    }
    const sunI = a.sun + (b.sun - a.sun) * k;
    const ambI = a.amb + (b.amb - a.amb) * k;
    const hemiI = a.hemi + (b.hemi - a.hemi) * k;
    const glow = a.glow + (b.glow - a.glow) * k;

    this.sun.intensity = sunI;
    this.amb.intensity = ambI * 0.5;
    this.hemi.intensity = hemiI;
    const ang = Math.PI * (0.15 + this.time * 0.9);
    this.sun.position.set(Math.cos(ang) * 70, Math.sin(ang) * 70 + 8, 34);
    this.winMat.emissive.setHex(glow > 0.15 ? 0xffb257 : 0x000000);
    this.winMat.emissiveIntensity = glow * 1.35;
    this.shadow.material.opacity = 0.18 + (1 - glow) * 0.34;
    this.invalidate();
  }

  /* ---------- كاميرا ---------- */
  _updateCamera(instant) {
    const c = this.cam, t = this.camTarget;
    const k = instant ? 1 : 0.18;
    c.yaw += (t.yaw - c.yaw) * k;
    c.pitch += (t.pitch - c.pitch) * k;
    c.dist += (t.dist - c.dist) * k;
    c.tx += (t.tx - c.tx) * k;
    c.ty += (t.ty - c.ty) * k;
    c.tz += (t.tz - c.tz) * k;

    const r = c.dist * Math.cos(c.pitch);
    this.camera.position.set(
      c.tx + r * Math.sin(c.yaw),
      c.ty + c.dist * Math.sin(c.pitch),
      c.tz + r * Math.cos(c.yaw)
    );
    this.camera.lookAt(c.tx, c.ty, c.tz);
    const moving = Math.abs(t.yaw - c.yaw) + Math.abs(t.pitch - c.pitch) +
      Math.abs(t.dist - c.dist) + Math.abs(t.tx - c.tx) + Math.abs(t.tz - c.tz) > 0.0015;
    return moving;
  }

  orbit(dx, dy) {
    this.camTarget.yaw -= dx * 0.007;
    this.camTarget.pitch = Math.max(0.22, Math.min(1.32, this.camTarget.pitch + dy * 0.006));
    this.invalidate();
  }
  zoom(f) {
    this._autoFit = false;
    this.camTarget.dist = Math.max(9, Math.min(this.half * 6, this.camTarget.dist * f));
    this.invalidate();
  }
  pan(dx, dy) {
    this._autoFit = false;
    const s = this.camTarget.dist * 0.0016;
    const cosY = Math.cos(this.camTarget.yaw), sinY = Math.sin(this.camTarget.yaw);
    this.camTarget.tx -= (dx * cosY - dy * sinY) * s;
    this.camTarget.tz -= (dx * sinY + dy * cosY) * s;
    const lim = this.half * 1.3;
    this.camTarget.tx = Math.max(-lim, Math.min(lim, this.camTarget.tx));
    this.camTarget.tz = Math.max(-lim, Math.min(lim, this.camTarget.tz));
    this.invalidate();
  }
  /* بيظبط المسافة بحيث الأرض كلها تبان في الكادر على أي مقاس شاشة،
     وبيوسّطها رأسيًا — بنسقط أركان الأرض على الشاشة ونظبط بالحساب. */
  fitCamera(pad) {
    /* الشاشة الطولية: نرفع الكاميرا شوية عشان الأرض تبان أطول */
    if (this.camera.aspect < 0.9 && this.camTarget.pitch < 0.8 && this._autoFit) {
      this.camTarget.pitch = 0.88;
    }
    pad = pad || 0.9;
    const c = this.camTarget;
    const corners = [[-this.half, 0, -this.half], [this.half, 0, -this.half],
                     [this.half, 0, this.half], [-this.half, 0, this.half]];
    const v = new THREE.Vector3();
    const extent = () => {
      let mx = 0.001, my = 0.001, minY = 1e9, maxY = -1e9;
      corners.forEach(p => {
        v.set(p[0], p[1], p[2]).project(this.camera);
        mx = Math.max(mx, Math.abs(v.x));
        my = Math.max(my, Math.abs(v.y));
        minY = Math.min(minY, v.y);
        maxY = Math.max(maxY, v.y);
      });
      return { mx: mx, my: my, mid: (minY + maxY) / 2 };
    };
    c.dist = 100; c.tx = 0; c.tz = 0; c.ty = 0;
    this._updateCamera(true);
    const e0 = extent();
    c.dist = Math.max(16, 100 * Math.max(e0.mx, e0.my) / pad);
    this._updateCamera(true);
    /* تلات خطوات كفاية لوسطنة الكادر */
    for (let i = 0; i < 3; i++) {
      const a = extent();
      if (Math.abs(a.mid) < 0.004) break;
      const t0 = c.ty;
      c.ty = t0 + 2;
      this._updateCamera(true);
      const b = extent();
      const slope = (b.mid - a.mid) / 2;
      if (Math.abs(slope) < 1e-7) { c.ty = t0; break; }
      c.ty = t0 - a.mid / slope;
      this._updateCamera(true);
    }
    this.invalidate();
  }

  setView(kind) {
    if (kind === 'top') { this.camTarget.pitch = 1.3; this.camTarget.dist = this.half * 3.5; }
    else { this.camTarget.pitch = 0.72; this.camTarget.dist = this.half * 3.05; }
    this.camTarget.yaw = Math.PI * 0.25;
    this.camTarget.tx = this.camTarget.tz = 0;
    this._autoFit = true;
    this.fitCamera();
  }
  rotateView(dir) {
    this.camTarget.yaw += dir * Math.PI / 4;
    this.invalidate();
  }

  /* ---------- الإدخال ---------- */
  _initInput() {
    const el = this.canvas;
    const pts = new Map();
    let down = null, moved = 0, pinch = 0, panMode = false;

    const pos = (e) => ({ x: e.clientX, y: e.clientY });

    el.addEventListener('pointerdown', (e) => {
      el.setPointerCapture && el.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, pos(e));
      if (pts.size === 1) { down = pos(e); moved = 0; panMode = (e.button === 2) || e.shiftKey; }
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        pinch = Math.hypot(a.x - b.x, a.y - b.y);
      }
    });

    el.addEventListener('pointermove', (e) => {
      const p = pos(e);
      if (!pts.has(e.pointerId)) { this._hoverAt(p.x, p.y); return; }
      const prev = pts.get(e.pointerId);
      pts.set(e.pointerId, p);
      const dx = p.x - prev.x, dy = p.y - prev.y;
      moved += Math.abs(dx) + Math.abs(dy);
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch) this.zoom(pinch / Math.max(1, d));
        pinch = d;
        this.pan((a.x + b.x) / 2 - p.x, (a.y + b.y) / 2 - p.y);
      } else if (pts.size === 1) {
        if (panMode) this.pan(dx, dy); else this.orbit(dx, dy);
      }
    });

    const end = (e) => {
      const had = pts.size;
      pts.delete(e.pointerId);
      if (had === 1 && down && moved < 7 && e.button !== 2) {
        const rect = el.getBoundingClientRect();
        this._tapAt(down.x, down.y, rect);
      }
      if (pts.size === 0) { down = null; pinch = 0; panMode = false; }
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', (e) => { pts.delete(e.pointerId); down = null; pinch = 0; });
    el.addEventListener('pointerleave', () => { this._hoverAt(-1, -1); });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.zoom(e.deltaY > 0 ? 1.08 : 0.93);
    }, { passive: false });
  }

  _cellAt(cx, cy) {
    const rect = this.canvas.getBoundingClientRect();
    this._ndc.x = ((cx - rect.left) / rect.width) * 2 - 1;
    this._ndc.y = -((cy - rect.top) / rect.height) * 2 + 1;
    this._ray.setFromCamera(this._ndc, this.camera);
    const hit = this._ray.intersectObject(this.picker, false)[0];
    if (!hit) return null;
    const gx = Math.floor((hit.point.x + this.half) / this.cell);
    const gz = Math.floor((hit.point.z + this.half) / this.cell);
    if (gx < 0 || gz < 0 || gx >= this.grid || gz >= this.grid) return null;
    return { x: gx, z: gz };
  }

  _hoverAt(cx, cy) {
    const c = (cx < 0) ? null : this._cellAt(cx, cy);
    this.hover = c;
    this._placeGhost();
    if (this.onHover) this.onHover(c);
    this.invalidate();
  }

  _tapAt(cx, cy, rect) {
    const c = this._cellAt(cx, cy);
    if (this.onTap) this.onTap(c);
  }

  /* ---------- الشبح ---------- */
  setGhost(typeId, rot) {
    this.ghostType = typeId || null;
    this.ghostRot = rot || 0;
    this._placeGhost();
    this.invalidate();
  }
  setMode(mode, zoneId) {
    this.mode2 = mode || 'build';
    this.zoneId = zoneId || null;
    this._placeGhost();
    this.invalidate();
  }

  _placeGhost() {
    const g = this.ghost;
    if (this.mode2 === 'erase') {
      g.visible = !!this.hover;
      this.ghostMat.color.setHex(0xef5350);
      this.ghostEdges.material.color.setHex(0xef5350);
      if (this.hover) {
        const b = this.buildingAt(this.hover.x, this.hover.z);
        const w = b ? b.type.w : 1, d = b ? b.type.d : 1;
        g.position.set(this._cx(b ? b.cx : this.hover.x, w), 0.1, this._cz(b ? b.cz : this.hover.z, d));
        g.scale.set(w * this.cell * 0.98, 0.2, d * this.cell * 0.98);
      }
      return;
    }
    if (this.mode2 === 'zone' || !this.ghostType || !this.hover) { g.visible = false; return; }
    const t = BY_ID[this.ghostType];
    if (!t) { g.visible = false; return; }
    const rot = ((this.ghostRot % 2) + 2) % 2;
    const w = rot ? t.d : t.w, d = rot ? t.w : t.d;
    const h = Math.max(0.25, t.h);
    g.visible = true;
    this.ghostMat.color.setHex(this._free(this.ghostType, this.hover.x, this.hover.z, this.ghostRot) ? 0x4fc3f7 : 0xef5350);
    this.ghostEdges.material.color.setHex(this._free(this.ghostType, this.hover.x, this.hover.z, this.ghostRot) ? 0x4fc3f7 : 0xef5350);
    g.position.set(this._cx(this.hover.x, w), h / 2, this._cz(this.hover.z, d));
    g.scale.set(w * this.cell * 0.94, h, d * this.cell * 0.94);
  }

  _cx(cx, w) { return -this.half + cx * this.cell + (w * this.cell) / 2; }
  _cz(cz, d) { return -this.half + cz * this.cell + (d * this.cell) / 2; }

  /* ---------- بيانات المباني ---------- */
  buildingAt(x, z) {
    const key = x + ',' + z;
    const id = this.cells.get(key);
    return id ? this.buildings[id] : null;
  }

  _free(typeId, cx, cz, rot) {
    const t = BY_ID[typeId];
    if (!t) return false;
    const r = ((rot % 2) + 2) % 2;
    const w = r ? t.d : t.w, d = r ? t.w : t.d;
    if (cx + w > this.grid || cz + d > this.grid) return false;
    for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) {
      if (this.cells.has((cx + i) + ',' + (cz + j))) return false;
    }
    return true;
  }
  canPlace(typeId, cx, cz, rot) { return this._free(typeId, cx, cz, rot); }

  add(typeId, cx, cz, rot) {
    const t = BY_ID[typeId];
    if (!t || !this._free(typeId, cx, cz, rot)) return null;
    if (this.buildings.length >= CFG.maxBuildings) return null;
    const r = ((rot % 2) + 2) % 2;
    const w = r ? t.d : t.w, d = r ? t.w : t.d;
    const id = this.buildings.length;
    const b = { id: id, typeId: typeId, type: t, cx: cx, cz: cz, rot: r, w: w, d: d, born: performance.now() };
    this.buildings.push(b);
    for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) this.cells.set((cx + i) + ',' + (cz + j), id);
    this.rebuild();
    if (this.onChange) this.onChange();
    return b;
  }

  removeAt(cx, cz) {
    const b = this.buildingAt(cx, cz);
    if (!b) return null;
    this.buildings[b.id] = null;
    for (let i = 0; i < b.w; i++) for (let j = 0; j < b.d; j++) this.cells.delete((b.cx + i) + ',' + (b.cz + j));
    /* نضغط القايمة ونعيد الترقيم عشان الأرقام تفضل متسلسلة */
    const keep = this.buildings.filter(Boolean);
    this.buildings = [];
    this.cells.clear();
    keep.forEach(k => {
      k.id = this.buildings.length;
      this.buildings.push(k);
      for (let i = 0; i < k.w; i++) for (let j = 0; j < k.d; j++) this.cells.set((k.cx + i) + ',' + (k.cz + j), k.id);
    });
    this.rebuild();
    if (this.onChange) this.onChange();
    return b;
  }

  setZone(cx, cz, zoneId) {
    if (cx < 0 || cz < 0 || cx >= this.grid || cz >= this.grid) return;
    const key = cx + ',' + cz;
    if (zoneId) this.zones.set(key, zoneId); else this.zones.delete(key);
    this.rebuildZones();
    if (this.onChange) this.onChange();
  }

  clear() {
    this.buildings = [];
    this.cells.clear();
    this.zones.clear();
    this.rebuild();
    this.rebuildZones();
    if (this.onChange) this.onChange();
  }

  /* ---------- إعادة بناء الرسم ---------- */
  rebuild() {
    const C = this.cell;
    const n = { body: 0, win: 0, cyl: 0, sph: 0 };
    const sh = this.shadow;
    let shN = 0;
    const m = this._m4, q = this._q, col = this._col, sv = this._sv, pv = this._v3;

    for (let i = 0; i < this.buildings.length; i++) {
      const b = this.buildings[i];
      if (!b) continue;
      const tone = TONES[((b.cx * 5 + b.cz * 3) % TONES.length + TONES.length) % TONES.length];
      const parts = partsFor(b.type, C);
      const px = this._cx(b.cx, b.w), pz = this._cz(b.cz, b.d);
      const jitter = 0.94 + hash(b.cz + 3, b.cx + 5) * 0.1;

      for (let k = 0; k < parts.length; k++) {
        const p = parts[k];
        const pool = this.pool[p.k];
        const idx = n[p.k];
        if (idx >= pool.instanceMatrix.count) continue;
        m.compose(
          pv.set(px + p.p[0], p.p[1], pz + p.p[2]),
          q.identity(),
          sv.set(p.s[0], p.s[1], p.s[2])
        );
        pool.setMatrixAt(idx, m);
        col.set(p.c);
        col.multiplyScalar(jitter);
        pool.setColorAt(idx, col);
        n[p.k] = idx + 1;
      }

      if (shN < sh.instanceMatrix.count) {
        m.compose(
          pv.set(px + 0.35, 0.03, pz + 0.45),
          q.setFromAxisAngle(this._ax, -Math.PI / 2),
          sv.set(b.w * C * 1.7, b.d * C * 1.7, 1)
        );
        sh.setMatrixAt(shN++, m);
        q.identity();
      }
    }

    for (const k in this.pool) {
      const p = this.pool[k];
      p.count = n[k];
      p.instanceMatrix.needsUpdate = true;
      if (p.instanceColor) p.instanceColor.needsUpdate = true;
    }
    sh.count = shN;
    sh.instanceMatrix.needsUpdate = true;
    this.invalidate();
  }

  rebuildZones() {
    const C = this.cell;
    let i = 0;
    const m = this._m4, q = this._q, col = this._col, sv = this._sv, pv = this._v3;
    const colors = { 'z-res': 0x5cb8f0, 'z-com': 0xf0a45c, 'z-srv': 0x7ee0a8, 'z-grn': 0x9ad46a };
    for (const [key, zid] of this.zones) {
      const [cx, cz] = key.split(',').map(Number);
      m.compose(
        pv.set(this._cx(cx, 1), 0.06, this._cz(cz, 1)),
        q.setFromAxisAngle(this._ax, -Math.PI / 2),
        sv.set(C * 0.96, C * 0.96, 1)
      );
      this.zoneMesh.setMatrixAt(i, m);
      col.set(colors[zid] || 0xffffff);
      this.zoneMesh.setColorAt(i, col);
      i++;
    }
    this.zoneMesh.count = i;
    this.zoneMesh.instanceMatrix.needsUpdate = true;
    if (this.zoneMesh.instanceColor) this.zoneMesh.instanceColor.needsUpdate = true;
    this.invalidate();
  }

  /* ---------- الحفظ ---------- */
  serialize() {
    return {
      v: 1,
      grid: this.grid,
      buildings: this.buildings.filter(Boolean).map(b => [b.typeId, b.cx, b.cz, b.rot]),
      zones: [...this.zones.entries()]
    };
  }
  load(data) {
    if (!data) return;
    this.buildings = [];
    this.cells.clear();
    this.zones.clear();
    (data.buildings || []).forEach(row => {
      const t = BY_ID[row[0]];
      if (!t) return;
      const b = this.add(row[0], row[1], row[2], row[3] || 0);
      if (b) b.born = 0;
    });
    (data.zones || []).forEach(([k, v]) => this.zones.set(k, v));
    this.rebuildZones();
  }

  /* ---------- الرسم (على الطلب) ---------- */
  invalidate() { this._dirty = true; this._ensureLoop(); }

  _ensureLoop() {
    if (this._raf) return;
    const loop = () => {
      this._raf = 0;
      const moving = this._updateCamera(false);
      const anim = this._stepAnims();
      if (this._dirty || moving || anim) { this._dirty = false; this.render(); }
      if (this._continuous || this._dirty || moving || this._anims.length) this._ensureLoop();
    };
    this._raf = requestAnimationFrame(loop);
  }

  start() { this._continuous = true; this._ensureLoop(); }
  stop() { this._continuous = false; if (this._raf) { cancelAnimationFrame(this._raf); this._raf = 0; } }

  _stepAnims() {
    if (!this._anims.length) return false;
    const now = performance.now();
    let alive = 0;
    for (const a of this._anims) {
      const k = Math.min(1, (now - a.t0) / a.dur);
      const e = 1 - Math.pow(1 - k, 3);
      this.flashMesh.position.set(a.x, a.h * 0.5, a.z);
      this.flashMesh.scale.set(a.w * (1 + e * 0.06), a.h * (1 + e * 0.04), a.d * (1 + e * 0.06));
      this.flashMesh.material.opacity = 0.42 * (1 - k);
      this.flashMesh.visible = k < 1;
      if (k < 1) alive++;
    }
    this._anims = this._anims.filter(a => (now - a.t0) < a.dur);
    if (!this._anims.length) this.flashMesh.visible = false;
    return alive > 0;
  }

  /* وميض عنبر في مكان المبنى اللي اتحط */
  flash(cx, cz, w, d, h) {
    this._anims = [{ x: this._cx(cx, w), z: this._cz(cz, d), w: w * this.cell, d: d * this.cell, h: Math.max(0.5, h), t0: performance.now(), dur: 520 }];
    this._ensureLoop();
  }

  render() {
    if (!this.renderer) return;
    this._updateCamera(false);
    this.renderer.render(this.scene, this.camera);
  }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (!w || !h) return;
    this.renderer.setPixelRatio(this._dpr());
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (this._autoFit) this.fitCamera();
    this.invalidate();
  }

  /* ---------- تصدير صورة ---------- */
  capture(scale) {
    const old = this.renderer.getPixelRatio();
    const size = this.renderer.getSize(new THREE.Vector2());
    this.renderer.setPixelRatio((scale || 2) * Math.min(2, this._dpr()));
    this.renderer.setSize(size.x, size.y, false);
    this.renderer.render(this.scene, this.camera);
    const url = this.canvas.toDataURL('image/png');
    this.renderer.setPixelRatio(old);
    this.renderer.setSize(size.x, size.y, false);
    this.render();
    return url;
  }

  dispose() {
    this.stop();
    if (this._ro) this._ro.disconnect();
    this.scene.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (Array.isArray(o.material)) o.material.forEach(m => m.dispose());
        else o.material.dispose();
      }
    });
    this.renderer.dispose();
  }
}
