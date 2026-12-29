/* =========================================================================
   VoltHub — التشريح 3D: منطقة الرقبة
   الميشات بتتحمّل طبقة طبقة من data/layer-<id>.glb.
   three.js r128 + GLTFLoader محليين. مفيش CDN.
   ========================================================================= */
(function () {
  'use strict';

  var T = window.THREE;
  var stage = document.getElementById('viewport');
  var canvas = document.getElementById('gl');
  if (!T) {
    stage.insertAdjacentHTML('beforeend', '<div class="stage-fallback">المتصفح مش شغّل WebGL — الموديل مش هيظهر.</div>');
    return;
  }

  var params = new URLSearchParams(location.search);
  var STILL = params.has('still');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------- data */
  var LAYERS = [
    { id: 'skeleton', name: 'الهيكل العظمي', color: '#e9edff', on: true },
    { id: 'muscles',  name: 'العضلات',        color: '#e05a80', on: true },
    { id: 'organs',   name: 'الأعضاء الداخلية', color: '#f2994a', on: false },
    { id: 'nerves',   name: 'الجهاز العصبي',  color: '#f5d34a', on: true },
    { id: 'arteries', name: 'الشرايين',       color: '#ff3d5f', on: false },
    { id: 'veins',    name: 'الأوردة',        color: '#4f8bff', on: false }
  ];
  var LCOL = {};
  LAYERS.forEach(function (l) { LCOL[l.id] = l.color; });

  /* ------------------------------------------- مجموعات العضلات */
  var MGROUPS = [
    { id: 'all',       name: 'كل العضلات' },
    { id: 'anterior',  name: 'أمامية' },
    { id: 'posterior', name: 'خلفية' },
    { id: 'lateral',   name: 'جانبية' }
  ];
  var MGROUP_OF = {
    /* أمامية: عضلات قدامية وعميقة وعضلات فوق وتحت اللامية والبلعوم */
    long_cap:'anterior', long_colli:'anterior', rect_ant:'anterior',
    digastric:'anterior', stylohyoid:'anterior', mylohyoid:'anterior', geniohyoid:'anterior',
    genioglossus:'anterior', hyoglossus:'anterior',
    omohyoid:'anterior', sternohyoid:'anterior', sternothyroid:'anterior', thyrohyoid:'anterior',
    const_sup:'anterior', const_mid:'anterior', const_inf:'anterior',
    /* خلفية: سطحية وعميقة وأسفل القذالي */
    trap:'posterior', splenius_cap:'posterior', splenius_cer:'posterior',
    semi_cap:'posterior', semi_cer:'posterior', longiss_cap:'posterior', longiss_cer:'posterior',
    iliocost_cer:'posterior', rcp_major:'posterior', rcp_minor:'posterior',
    obl_sup:'posterior', obl_inf:'posterior', rot_cerv:'posterior', intersp_cerv:'posterior',
    /* جانبية: قدامية جانبية والمائلة والأخمعية */
    scm:'lateral', platysma:'lateral', lev_scap:'lateral',
    scal_ant:'lateral', scal_med:'lateral', scal_post:'lateral',
    rect_lat:'lateral', intertrans_cerv:'lateral', stylopharyngeus:'lateral'
  };
  /* الخلفية متقسّمة كمان لسطحية وعميقة — ده اللي بيمنع شكل «القماش المطبق» */
  var MDEPTH_OF = {
    trap:'superficial', splenius_cap:'superficial', splenius_cer:'superficial',
    semi_cap:'deep', semi_cer:'deep', longiss_cap:'deep', longiss_cer:'deep',
    iliocost_cer:'deep', rcp_major:'deep', rcp_minor:'deep',
    obl_sup:'deep', obl_inf:'deep', rot_cerv:'deep', intersp_cerv:'deep'
  };
  var MDEPTHS = [
    { id: 'all',         name: 'كل الخلفية' },
    { id: 'superficial', name: 'سطحية' },
    { id: 'deep',        name: 'عميقة' }
  ];
  var DEF_GROUP = 'posterior', DEF_DEPTH = 'all';
  var muscleGroup = DEF_GROUP;
  var muscleDepth = DEF_DEPTH;
  function partVisible(p) {
    var g = GROUPS[p.layer];
    if (!g || !g.visible) return false;
    if (p.layer !== 'muscles') return true;
    if (muscleGroup !== 'all' && MGROUP_OF[p.id] !== muscleGroup) return false;
    if (muscleGroup === 'posterior' && muscleDepth !== 'all' && MDEPTH_OF[p.id] !== muscleDepth) return false;
    return true;
  }

  var PARTS = window.VH_PARTS || [];
  var REGION = window.VH_REGION || { min: [-18, -16, -26], max: [18, 16, 26] };
  var byId = {};
  PARTS.forEach(function (p) { p.meshes = []; byId[p.id] = p; });

  var RULER_IDS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 't1'];
  var LEVELS = RULER_IDS.filter(function (id) { return byId[id]; }).map(function (id) {
    return { id: id === 't1' ? 'T1' : id.toUpperCase(), y: byId[id].c[1] };
  });

  /* --------------------------------------------------------------- scene */
  var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  if ('outputEncoding' in renderer) renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;

  var scene = new T.Scene();
  var camera = new T.PerspectiveCamera(32, 1, 0.1, 400);
  var rig = new T.Group();
  var model = new T.Group();
  rig.add(model); scene.add(rig);

  /* environment: PMREM built from three's procedural room, no external HDR */
  if (T.RoomEnvironment && T.PMREMGenerator) {
    var pmrem = new T.PMREMGenerator(renderer);
    pmrem.compileCubemapShader();
    var envRT = pmrem.fromScene(new T.RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();
  }
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.74;

  scene.add(new T.HemisphereLight(0x9d8cff, 0x0a0618, 0.12));
  var key = new T.DirectionalLight(0xfff4e6, 1.35); key.position.set(4.5, 7, 8); scene.add(key);
  var fill2 = new T.DirectionalLight(0xbfa9ff, 0.22); fill2.position.set(-7, 1, 4); scene.add(fill2);
  var rim = new T.DirectionalLight(0x8b5cf6, 0.35); rim.position.set(-5.5, 2.5, -6); scene.add(rim);
  var fill = new T.DirectionalLight(0x8a7bff, 0.16); fill.position.set(4.5, -3.5, -2.5); scene.add(fill);

  var PALETTE = {
    bone:     { color: '#d9cbaa', rough: 0.90, metal: 0.0 },
    disc:     { color: '#9fb0cd', rough: 0.78, metal: 0.0 },
    muscles:  { color: '#8d3b34', rough: 0.62, metal: 0.02, coat: 0.10 },
    organs:   { color: '#c4835a', rough: 0.58, metal: 0.0 },
    nerves:   { color: '#d8bd5c', rough: 0.48, metal: 0.0 },
    arteries: { color: '#c0333c', rough: 0.40, metal: 0.0 },
    veins:    { color: '#5668cc', rough: 0.40, metal: 0.0 }
  };
  /* قبة الجمجمة: عظام مش في قايمة الـ104، بتترسم كسياق للشكل بس (مش قابلة للاختيار) */
  var CONTEXT_MAT = new T.MeshStandardMaterial({ color: new T.Color('#cfc09f'), roughness: 0.93, metalness: 0.0 });
  CONTEXT_MAT.envMapIntensity = 0.05;

  function paletteFor(p) {
    if (p.layer === 'skeleton') return (p.id.charAt(0) === 'd') ? PALETTE.disc : PALETTE.bone;
    return PALETTE[p.layer] || PALETTE.bone;
  }
  function addRim(m) {
    m.userData.uRim = { value: 0 };
    m.onBeforeCompile = function (shader) {
      shader.uniforms.uRim = m.userData.uRim;
      shader.fragmentShader = 'uniform float uRim;\n' + shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n' +
        '  float rimF = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.2);\n' +
        '  totalEmissiveRadiance += vec3(0.62, 0.48, 1.0) * rimF * uRim;'
      );
    };
    m.needsUpdate = true;
  }
  function partMat(p) {
    var pal = paletteFor(p);
    var m;
    if (pal.coat) {
      m = new T.MeshPhysicalMaterial({ color: new T.Color(pal.color), roughness: pal.rough, metalness: pal.metal });
      m.clearcoat = pal.coat; m.clearcoatRoughness = 0.55;
    } else {
      m = new T.MeshStandardMaterial({ color: new T.Color(pal.color), roughness: pal.rough, metalness: pal.metal });
    }
    if (p.layer === 'muscles') { var j = 0.72 + 0.20 * ((PARTS.indexOf(p) * 37 % 11) / 10); m.color.multiplyScalar(j); }
    m.envMapIntensity = p.layer === 'muscles' ? 0.10 : (p.layer === 'skeleton' ? 0.06 : 0.50);
    if (p.layer === 'nerves' || p.layer === 'veins' || p.layer === 'arteries') m.side = T.DoubleSide;
    if (p.layer === 'nerves') { m.transparent = true; m.opacity = 0.82; m.depthWrite = true; }
    addRim(m);
    return m;
  }
  PARTS.forEach(function (p) { p.mat = partMat(p); });

  /* ------------------------------------------------------- contact shadow */
  var shadowMesh = null;
  function makeShadowTexture() {
    var c = document.createElement('canvas'); c.width = c.height = 256;
    var g = c.getContext('2d');
    var grd = g.createRadialGradient(128, 128, 6, 128, 128, 126);
    grd.addColorStop(0, 'rgba(0,0,0,0.62)');
    grd.addColorStop(0.45, 'rgba(0,0,0,0.28)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
    var t = new T.CanvasTexture(c);
    if ('encoding' in t) t.encoding = T.sRGBEncoding;
    return t;
  }
  shadowMesh = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({ map: makeShadowTexture(), transparent: true, depthWrite: false, opacity: 0.9 })
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.renderOrder = -1;
  scene.add(shadowMesh);

  function placeShadow() {
    if (!shadowMesh) return;
    var d = Math.max(viewSize.x, viewSize.z) * 1.35;
    shadowMesh.scale.set(d, d, 1);
    shadowMesh.position.set(viewCentre.x, viewCentre.y - viewSize.y / 2 - 0.15, viewCentre.z);
  }

  /* --------------------------------------------------------- layer groups */
  var GROUPS = {};
  LAYERS.forEach(function (l) {
    var g = new T.Group(); g.name = l.id; g.visible = l.on; model.add(g); GROUPS[l.id] = g;
  });

  /* ------------------------------------------------------------ picking */
  var pickables = [];
  var ray = new T.Raycaster();
  var ndc = new T.Vector2();

  /* الأعصاب اللي بتطلع بره حدود الرقبة (فروع الضفيرة) بتتقص عند الصندوق ده */
  var NERVE_BOX = new T.Box3(new T.Vector3(-7.5, -9.5, -12.0), new T.Vector3(7.5, 15.0, 5.5));
  function trimToBox(mesh) {
    var g = mesh.geometry, idx = g.index, pos = g.attributes.position;
    if (!idx || !pos) return;
    var keep = [];
    var a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), m = new T.Vector3();
    for (var i = 0; i < idx.count; i += 3) {
      var i0 = idx.getX(i), i1 = idx.getX(i + 1), i2 = idx.getX(i + 2);
      a.fromBufferAttribute(pos, i0); b.fromBufferAttribute(pos, i1); c.fromBufferAttribute(pos, i2);
      m.copy(a).add(b).add(c).multiplyScalar(1 / 3);
      if (NERVE_BOX.containsPoint(m)) keep.push(i0, i1, i2);
    }
    g.setIndex(keep);
  }

  /* ------------------------------------------------------------- loading */
  var loader = new T.GLTFLoader();
  var loaded = {}, loading = {};
  var loadNote = document.getElementById('loadNote');

  function setNote(txt) {
    if (!loadNote) return;
    loadNote.textContent = txt || '';
    loadNote.classList.toggle('on', !!txt);
  }

  function loadLayer(id, cb) {
    if (loaded[id]) { if (cb) cb(); return; }
    if (loading[id]) { loading[id].push(cb); return; }
    loading[id] = cb ? [cb] : [];
    if (loadNote) setNote('بيحمّل ' + layerName(id) + '…');
    loader.load('/pages/anatomy3d/data/layer-' + id + '.glb', function (gltf) {
      var group = GROUPS[id];
      gltf.scene.traverse(function (o) {
        if (!o.isMesh) return;
        var p = byId[o.name];
        if (!p) {
          if (o.name.indexOf('cran_') === 0) {
            var cm = new T.Mesh(o.geometry, CONTEXT_MAT);
            cm.userData.context = true;
            cm.renderOrder = -1;
            group.add(cm);
          }
          return;
        }
        var mesh = new T.Mesh(o.geometry, p.mat);
        if (p.layer === 'nerves') trimToBox(mesh);
        mesh.userData.partId = p.id;
        p.meshes.push(mesh);
        group.add(mesh);
        mesh.visible = partVisible(p);
        pickables.push(mesh);
      });
      loaded[id] = true;
      var cbs = loading[id]; delete loading[id];
      if (loadNote) setNote('');
      cbs.forEach(function (f) { if (f) f(); });
    }, undefined, function () {
      delete loading[id];
      if (loadNote) setNote('الطبقة «' + layerName(id) + '» مش اتحمّلت');
    });
  }

  function ensureLayer(id, cb) { if (GROUPS[id].visible) loadLayer(id, cb); else if (cb) cb(); }

  /* --------------------------------------------------------- region fit */
  var viewSize = new T.Vector3(1, 1, 1);
  var viewCentre = new T.Vector3(0, 0, 0);

  /* قبة الجمجمة (جبهي · جداري · وتدي) في نفس إحداثيات parts.js — عشان الكادر ياخدها */
  var EXTRA_FIT = { min: [-7.6, 4.8, 6.6], max: [7.5, 20.9, 26.2] };
  var FIT_SKIP = { n_br_post: 1, n_br_lat: 1, n_br_med: 1, n_med: 1, n_uln: 1, n_rad: 1, n_ax: 1, n_supraclav: 1, n_cn11: 1 };
  function computeView() {
    var mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    PARTS.forEach(function (p) {
      if (!partVisible(p) || FIT_SKIP[p.id]) return;
      var b = p.b;
      for (var i = 0; i < 3; i++) { if (b[i] < mn[i]) mn[i] = b[i]; if (b[i + 3] > mx[i]) mx[i] = b[i + 3]; }
    });
    if (mn[0] > mx[0]) { mn = REGION.min.slice(); mx = REGION.max.slice(); }
    if (GROUPS.skeleton && GROUPS.skeleton.visible) {
      for (var i = 0; i < 3; i++) {
        if (EXTRA_FIT.min[i] < mn[i]) mn[i] = EXTRA_FIT.min[i];
        if (EXTRA_FIT.max[i] > mx[i]) mx[i] = EXTRA_FIT.max[i];
      }
    }
    viewSize.set(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]);
    viewCentre.set((mx[0] + mn[0]) / 2, (mx[1] + mn[1]) / 2, (mx[2] + mn[2]) / 2);
  }

  var yaw = Math.PI - 0.78, pitch = 0.02;
  var targetYaw = null, zoom = 1, baseDist = 30;
  var backView = true;

  function fit() {
    var w = stage.clientWidth, h = stage.clientHeight;
    if (typeof stage.clientHeight === 'number' && stage.firstElementChild && stage.firstElementChild.clientHeight) h = stage.firstElementChild.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    var vFov = camera.fov * Math.PI / 180;
    var narrow = w < 520;
    var halfH = viewSize.y / 2 * (narrow ? 1.20 : 1.34);
    var halfW = (narrow ? (viewSize.x + viewSize.z) / 2 * 0.88 : Math.max(viewSize.x, viewSize.z * 0.8) / 2 * 1.10);
    var dV = halfH / Math.tan(vFov / 2);
    var hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
    var dH = halfW / Math.tan(hFov / 2);
    baseDist = Math.max(dV, dH) * 1.02;
    camera.updateProjectionMatrix();
  }
  var liftY = 0.7;
  function applyCamera() {
    var dist = baseDist / zoom;
    liftY = 2 * dist * Math.tan(camera.fov * Math.PI / 360) * 0.06;
    var ty = viewCentre.y - liftY;
    camera.position.set(0, ty, dist);
    camera.lookAt(0, ty, 0);
  }
  function resize() {
    var w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    computeView(); fit(); applyCamera(); placeShadow();
  }
  if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
  window.addEventListener('resize', resize);
  computeView();
  resize();

  /* --------------------------------------------------------------- layers */
  var rowsEl = document.getElementById('layerRows');
  var cntEl = document.getElementById('layerCount');
  var muscleRowEl = null, muscleGrpEl = null, muscleDepthEl = null;
  LAYERS.forEach(function (l) {
    var row = document.createElement('label');
    row.className = 'lrow' + (l.on ? ' on' : '');
    row.style.setProperty('--c', l.color);
    row.innerHTML = '<input type="checkbox"' + (l.on ? ' checked' : '') + '>' +
      '<span class="dot"></span><span class="nm">' + l.name + '</span><span class="sw"></span>';
    row.querySelector('input').addEventListener('change', function (e) {
      GROUPS[l.id].visible = e.target.checked;
      row.classList.toggle('on', e.target.checked);
      if (muscleGrpEl && l.id === 'muscles') muscleGrpEl.hidden = !e.target.checked;
      if (muscleDepthEl && l.id === 'muscles') muscleDepthEl.hidden = !(e.target.checked && muscleGroup === 'posterior');
      if (e.target.checked) loadLayer(l.id, l.id === 'muscles' ? function () { setMuscleGroup(muscleGroup); } : undefined);
      if (!e.target.checked && selected && selected.layer === l.id) select(null);
      updateCount(); refit();
    });
    rowsEl.appendChild(row);
    if (l.id === 'muscles') {
      var mg = document.createElement('div');
      mg.className = 'mgrp'; mg.id = 'mgrp';
      mg.hidden = !l.on;
      MGROUPS.forEach(function (g) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'mchip' + (g.id === muscleGroup ? ' on' : '');
        b.setAttribute('data-g', g.id); b.textContent = g.name;
        b.setAttribute('aria-pressed', String(g.id === muscleGroup));
        b.addEventListener('click', function () { setMuscleGroup(g.id); });
        mg.appendChild(b);
      });
      rowsEl.appendChild(mg);
      muscleRowEl = row; muscleGrpEl = mg;

      var md = document.createElement('div');
      md.className = 'mgrp sub'; md.id = 'mgdepth';
      md.hidden = !(l.on && muscleGroup === 'posterior');
      MDEPTHS.forEach(function (g) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'mchip' + (g.id === muscleDepth ? ' on' : '');
        b.setAttribute('data-d', g.id); b.textContent = g.name;
        b.setAttribute('aria-pressed', String(g.id === muscleDepth));
        b.addEventListener('click', function () { setMuscleDepth(g.id); });
        md.appendChild(b);
      });
      rowsEl.appendChild(md);
      muscleDepthEl = md;
    }
  });

  function setMuscleGroup(id) {
    muscleGroup = id;
    /* الخلفية بتبدأ بالطبقة العميقة، لأن السطحية لوحدها شريحة واحدة */
    if (id === 'posterior') { if (muscleDepth === 'all') muscleDepth = 'deep'; }
    else if (muscleDepth !== 'all') { muscleDepth = 'all'; }
    if (muscleDepthEl) {
      muscleDepthEl.hidden = !(id === 'posterior' && GROUPS.muscles.visible);
      Array.prototype.forEach.call(muscleDepthEl.children, function (b) {
        var on = b.getAttribute('data-d') === muscleDepth;
        b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
      });
    }
    if (muscleGrpEl) {
      Array.prototype.forEach.call(muscleGrpEl.children, function (b) {
        var on = b.getAttribute('data-g') === id;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
      });
    }
    applyMuscleVis();
    if (selected && selected.layer === 'muscles' && !partVisible(selected)) select(null);
    /* الزاوية اللي بتقرأ أحسن لكل مجموعة */
    if (id === 'anterior') { backView = false; if (backBtn) backBtn.setAttribute('aria-pressed', 'false'); targetYaw = 0.78; }
    else if (id === 'posterior') { backView = true; if (backBtn) backBtn.setAttribute('aria-pressed', 'true'); targetYaw = Math.PI - 0.78; }
    refit();
  }
  function applyMuscleVis() {
    PARTS.forEach(function (p) {
      if (p.layer !== 'muscles') return;
      var vis = partVisible(p);
      p.meshes.forEach(function (m) { m.visible = vis; });
    });
  }
  function setMuscleDepth(id) {
    muscleDepth = id;
    if (muscleDepthEl) {
      Array.prototype.forEach.call(muscleDepthEl.children, function (b) {
        var on = b.getAttribute('data-d') === id;
        b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
      });
    }
    applyMuscleVis();
    if (selected && selected.layer === 'muscles' && !partVisible(selected)) select(null);
    refit();
  }
  function refit() { computeView(); fit(); applyCamera(); placeShadow(); }
  function updateCount() {
    var vis = LAYERS.filter(function (l) { return GROUPS[l.id].visible; }).length;
    cntEl.innerHTML = '<b>' + vis + '</b> من ' + LAYERS.length + ' أنظمة ظاهرة';
  }

  /* ------------------------------------------------------------ view mode */
  var backBtn = document.getElementById('backBtn');
  backBtn.addEventListener('click', function () {
    backView = !backView;
    backBtn.setAttribute('aria-pressed', String(backView));
    targetYaw = backView ? Math.PI - 0.78 : 0.78;
  });

  /* ------------------------------------------------------------- controls */
  var spin = !STILL && !reduce;
  var spinBtn = document.querySelector('[data-act="spin"]');
  spinBtn.setAttribute('aria-pressed', String(spin));
  document.querySelectorAll('.ctrls button').forEach(function (b) {
    b.addEventListener('click', function () {
      var act = b.getAttribute('data-act');
      if (act === 'in') { zoom = Math.min(1.9, zoom * 1.16); applyCamera(); }
      if (act === 'out') { zoom = Math.max(0.55, zoom / 1.16); applyCamera(); }
      if (act === 'reset') {
        zoom = 1; yaw = Math.PI - 0.78; pitch = 0.02; targetYaw = null;
        backView = true; backBtn.setAttribute('aria-pressed', 'true');
        applyCamera();
      }
      if (act === 'spin') { spin = !spin; spinBtn.setAttribute('aria-pressed', String(spin)); }
      if (act === 'full') {
        if (!document.fullscreenElement) { if (stage.requestFullscreen) stage.requestFullscreen(); }
        else if (document.exitFullscreen) document.exitFullscreen();
      }
    });
  });

  /* -------------------------------------------------------------- ruler */
  var rulerEl = document.getElementById('ruler');
  var rulerItems = {};
  LEVELS.forEach(function (lv) {
    var el = document.createElement('i');
    el.textContent = lv.id;
    rulerEl.appendChild(el);
    rulerItems[lv.id] = el;
  });

  /* ------------------------------------------------------------ selection */
  var selected = null;
  var hovered = null;

  function paint(p) {
    if (!p) return;
    var u = p.mat.userData.uRim;
    if (p === selected) { if (u) u.value = 0.85; p.mat.emissive.setHex(0x140d2e); p.mat.emissiveIntensity = 0.22; }
    else if (p === hovered) { if (u) u.value = 0.45; p.mat.emissive.setHex(0x120c26); p.mat.emissiveIntensity = 0.25; }
    else { if (u) u.value = 0; p.mat.emissive.setHex(0x000000); p.mat.emissiveIntensity = 0; }
  }

  var chipDot = document.querySelector('.sel-chip .d');
  var chipText = document.querySelector('.sel-chip .t');
  var chipNum = document.querySelector('.sel-chip .n');
  var cardEl = document.getElementById('selCard');
  var listEl = document.getElementById('plist');

  function select(id) {
    if (selected) paint(selected);
    var prev = selected;
    selected = id ? byId[id] : null;
    if (prev) paint(prev);
    if (selected) paint(selected);
    renderSel();
  }

  function renderSel() {
    var idx = selected ? PARTS.indexOf(selected) + 1 : 0;
    if (selected) {
      chipDot.style.background = LCOL[selected.layer];
      chipDot.style.boxShadow = '0 0 10px ' + LCOL[selected.layer];
      chipText.textContent = selected.ar;
      chipNum.textContent = 'جزء ' + idx + ' من ' + PARTS.length;
    } else {
      chipDot.style.background = 'var(--accent-2)';
      chipDot.style.boxShadow = '0 0 10px rgba(167,139,250,.9)';
      chipText.textContent = 'منطقة الرقبة (C1 – T1)';
      chipNum.textContent = '— من ' + PARTS.length;
    }
    if (selected) {
      cardEl.innerHTML =
        '<div class="card-h"><b>الجزء المحدد</b><span>' + idx + ' / ' + PARTS.length + '</span></div>' +
        '<span class="k" style="--kc:' + LCOL[selected.layer] + '"><i></i>' + layerName(selected.layer) + '</span>' +
        '<h3>' + selected.ar + '</h3>' +
        '<div class="en">' + selected.en + '</div>' +
        '<p class="fn">' + selected.fn + '</p>' +
        '<div class="meta"><span>المستوى: ' + levelLabel(selected) + '</span>' +
        '<span>الترتيب: ' + idx + ' من ' + PARTS.length + '</span></div>';
    } else {
      cardEl.innerHTML = '<div class="card-h"><b>الجزء المحدد</b><span>0 / ' + PARTS.length + '</span></div>' +
        '<h3 style="font-size:.92rem">دوس على أي جزء في الموديل</h3>' +
        '<p class="fn" style="margin-top:6px">أو اختار من قايمة القطع تحت. الجزء بيتحدد من أي زاوية الموديل واقف عليها.</p>';
    }
    Array.prototype.forEach.call(listEl.children, function (row) {
      row.classList.toggle('cur', !!selected && row.dataset.id === selected.id);
    });
    LEVELS.forEach(function (lv) {
      rulerItems[lv.id].classList.toggle('cur', !!selected && selected.id.toLowerCase() === lv.id.toLowerCase());
    });
  }
  function layerName(id) {
    for (var i = 0; i < LAYERS.length; i++) if (LAYERS[i].id === id) return LAYERS[i].name;
    return '';
  }
  function levelLabel(p) {
    var m = /^(c[1-7]|t1)$/.exec(p.id);
    if (m) return m[1].toUpperCase();
    if (/^d/.test(p.id)) return p.en.replace('Intervertebral disc ', '').replace(' · ', ' ');
    if (p.id === 'n_roots') return 'C5 – T1';
    if (p.id === 'n_spinal') return 'C1 – C8';
    if (p.layer === 'nerves') return 'الضفيرة العضدية';
    return '—';
  }

  PARTS.forEach(function (p, i) {
    var row = document.createElement('button');
    row.className = 'prow';
    row.dataset.id = p.id;
    row.style.setProperty('--c', LCOL[p.layer]);
    row.innerHTML = '<span class="d"></span><span class="n">' + p.ar + '</span><span class="i">' + (i + 1) + '</span>';
    row.addEventListener('click', function () {
      if (!GROUPS[p.layer].visible) {
        GROUPS[p.layer].visible = true;
        var cbs = rowsEl.querySelectorAll('input');
        var li = LAYERS.map(function (l) { return l.id; }).indexOf(p.layer);
        if (cbs[li]) { cbs[li].checked = true; cbs[li].closest('.lrow').classList.add('on'); }
        loadLayer(p.layer);
        updateCount();
      }
      select(p.id);
    });
    listEl.appendChild(row);
  });

  /* --------------------------------------------------------- picking etc */
  function pickAt(clientX, clientY) {
    var r = canvas.getBoundingClientRect();
    ndc.x = ((clientX - r.left) / r.width) * 2 - 1;
    ndc.y = -((clientY - r.top) / r.height) * 2 + 1;
    ray.setFromCamera(ndc, camera);
    var hits = ray.intersectObjects(pickables, false);
    for (var i = 0; i < hits.length; i++) {
      var p = byId[hits[i].object.userData.partId];
      if (p && partVisible(p)) return p;
    }
    return null;
  }

  var pts = {}, lastPinch = 0, moved = 0;

  canvas.addEventListener('pointerdown', function (e) {
    canvas.setPointerCapture(e.pointerId);
    pts[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (Object.keys(pts).length === 1) moved = 0;
  });
  canvas.addEventListener('pointermove', function (e) {
    var p = pts[e.pointerId];
    if (!p) {
      var hv = pickAt(e.clientX, e.clientY);
      if (hv !== hovered) { var old = hovered; hovered = hv; if (old) paint(old); if (hv) paint(hv); canvas.style.cursor = hv ? 'pointer' : 'grab'; }
      return;
    }
    var dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    var ids = Object.keys(pts);
    if (ids.length >= 2) {
      var a = pts[ids[0]], b = pts[ids[1]];
      var d = Math.hypot(a.x - b.x, a.y - b.y);
      if (lastPinch) { zoom = Math.min(1.9, Math.max(0.55, zoom * (d / lastPinch))); applyCamera(); }
      lastPinch = d;
      return;
    }
    moved += Math.abs(dx) + Math.abs(dy);
    yaw += dx * 0.006;
    pitch = Math.max(-0.45, Math.min(0.45, pitch + dy * 0.004));
    targetYaw = null;
    canvas.classList.add('grabbing');
  });
  function endPointer(e) {
    var had = pts[e.pointerId];
    delete pts[e.pointerId];
    if (Object.keys(pts).length < 2) lastPinch = 0;
    canvas.classList.remove('grabbing');
    if (had && moved < 9) {
      var hit = pickAt(e.clientX, e.clientY);
      select(hit ? hit.id : null);
    }
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', function (e) { delete pts[e.pointerId]; lastPinch = 0; canvas.classList.remove('grabbing'); });

  canvas.addEventListener('wheel', function (e) {
    e.preventDefault();
    zoom = Math.min(1.9, Math.max(0.55, zoom * (e.deltaY > 0 ? 0.93 : 1.075)));
    applyCamera();
  }, { passive: false });

  /* ------------------------------------------------------------ panel UI */
  var panel = document.getElementById('panel');
  var fab = document.getElementById('layersFab');
  var back = document.getElementById('sheetBack');
  function setSheet(open) {
    panel.classList.toggle('open', open);
    back.classList.toggle('on', open);
    fab.setAttribute('aria-expanded', String(open));
  }
  fab.addEventListener('click', function () { setSheet(!panel.classList.contains('open')); });
  back.addEventListener('click', function () { setSheet(false); });

  var defaults = LAYERS.map(function (l) { return l.on; });
  document.getElementById('resetLayers').addEventListener('click', function () {
    var inputs = rowsEl.querySelectorAll('input');
    LAYERS.forEach(function (l, i) {
      inputs[i].checked = defaults[i];
      GROUPS[l.id].visible = defaults[i];
      inputs[i].closest('.lrow').classList.toggle('on', defaults[i]);
      if (defaults[i]) loadLayer(l.id);
    });
    if (muscleGrpEl) muscleGrpEl.hidden = !GROUPS.muscles.visible;
    muscleDepth = DEF_DEPTH;
    setMuscleGroup(DEF_GROUP);
    updateCount(); refit();
    if (selected && !GROUPS[selected.layer].visible) select(null);
  });

  /* ---------------------------------------------------------------- loop */
  function frame() {
    if (spin && !Object.keys(pts).length) yaw += 0.0022;
    if (targetYaw !== null) {
      yaw += (targetYaw - yaw) * 0.14;
      if (Math.abs(targetYaw - yaw) < 0.004) { yaw = targetYaw; targetYaw = null; }
    }
    rig.rotation.y = yaw;
    rig.rotation.x = pitch;

    var rect = stage.getBoundingClientRect();
    LEVELS.forEach(function (lv) {
      var v = model.localToWorld(new T.Vector3(0, lv.y, 0)).project(camera);
      var el = rulerItems[lv.id];
      el.style.top = ((-v.y * 0.5 + 0.5) * rect.height) + 'px';
      el.style.left = '30px';
      el.style.opacity = v.z < 1 ? '1' : '0';
    });

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------- kickoff */
  LAYERS.forEach(function (l) { if (l.on) loadLayer(l.id); });
  updateCount();
  select(null);
  requestAnimationFrame(frame);
})();
