/* ============================================================
   VoltHub — holo.js
   «هولو كول»: مشهد مكالمة ثلاثية الأبعاد جوه المتصفح.
   طاولة متوهجة، مشاركين بشكل هولوغرافي حوالين الطاولة، كاميرا
   بتلف حواليهم، وكود كل جزء من المشهد جاهز للنسخ.

   المكتبتين محليين في libs/ (الـCSP بيمنع أي CDN):
     libs/three.module.js  (Three.js r160)
     libs/gsap.min.js      (GSAP 3.12)
   three بيتحمّل بـimport() وقت الحاجة بس، عشان الصفحة ماتتقلش.

   التحميل: بعد tools.js (وقبل app.js). بيسجّل نفسه في
   window.VOLTHUB_TOOLS من غير ما نلمس tools.js.
   ============================================================ */
(function () {
  'use strict';

  var T = window.VOLTHUB_TOOLS;
  if (!T || !T.meta || typeof T.mount !== 'function') return;
  var prevMount = T.mount;

  /* مسار الملف ده نفسه — منه بنعرف مكان libs/ سواء الصفحة في الجذر أو في pages/ */
  var SELF = (document.currentScript && document.currentScript.src) || '';
  var BASE = SELF ? new URL('../', SELF).href : '/';

  /* ============================================================
     ١) تحميل المكتبتين مرة واحدة
     ============================================================ */
  var libsP = null;
  function loadLibs() {
    if (libsP) return libsP;
    var g = window.gsap ? Promise.resolve(window.gsap) : new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = BASE + 'libs/gsap.min.js';
      s.async = true;
      s.onload = function () { res(window.gsap); };
      s.onerror = function () { rej(new Error('gsap')); };
      document.head.appendChild(s);
    });
    var t = import(BASE + 'libs/three.module.js');
    libsP = Promise.all([g, t]).then(function (a) {
      if (!a[0]) throw new Error('gsap');
      return { gsap: a[0], THREE: a[1] };
    });
    return libsP;
  }

  /* ============================================================
     ٢) بيانات المشاركين والثيمات
     ============================================================ */
  var PEOPLE = [
    { n: 'مايا شاكر', r: 'قائدة المنتج' },
    { n: 'كريم فؤاد', r: 'مطور واجهات' },
    { n: 'نور الدين', r: 'تصميم حركي' },
    { n: 'سلمى عادل', r: 'تحليل بيانات' },
    { n: 'زياد مرسي', r: 'مهندس سحابة' },
    { n: 'هبة سمير', r: 'أبحاث المستخدم' },
    { n: 'طارق ياسين', r: 'جودة واختبار' },
    { n: 'ليلى حسن', r: 'إدارة المشروع' }
  ];
  var ACCENTS = { cyan: 0x22d3ee, violet: 0xa78bfa, mint: 0x34d399 };
  var SPEAK = 0x34d399;

  var ICON = {
    mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>',
    micoff: '<svg viewBox="0 0 24 24"><path d="M9 5.5A3 3 0 0 1 15 6v4M9 9v2a3 3 0 0 0 4.6 2.5M5.5 11.5a6.5 6.5 0 0 0 10.2 5.4M12 18v3M4 4l16 16"/></svg>',
    cam: '<svg viewBox="0 0 24 24"><rect x="3" y="6.5" width="12" height="11" rx="2.6"/><path d="M15 10.6l6-3.1v9l-6-3.1"/></svg>',
    share: '<svg viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="12" rx="2.4"/><path d="M8.5 20h7M12 16.5V20M8 10.5l4-3.6 4 3.6M12 7v6"/></svg>',
    add: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    end: '<svg viewBox="0 0 24 24"><path d="M4 14.4c4.9-4.6 11.1-4.6 16 0l-2.1 2.4c-1 .9-2.3.7-3-.5-.5-.9-.9-1.4-1.4-1.7-1.6-.9-3.4-.9-5 0-.5.3-.9.8-1.4 1.7-.7 1.2-2 1.4-3 .5z"/></svg>'
  };

  /* ============================================================
     ٣) الشيدر بتاع الهولو جرام
     الخدعة: fresnel (كل ما تنظر لطرف الشكل بيلمع) + خطوط مسح
     بتتحرك لفوق + تلاشي ناحية الآخر.
     ============================================================ */
  var VS = [
    'varying vec3 vN;',
    'varying vec3 vV;',
    'varying vec3 vP;',
    'void main() {',
    '  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
    '  vP = position;',
    '  vN = normalize(normalMatrix * normal);',
    '  vV = normalize(-mv.xyz);',
    '  gl_Position = projectionMatrix * mv;',
    '}'
  ].join('\n');

  var FS = [
    'uniform vec3  uColor;',
    'uniform float uTime;',
    'uniform float uScan;',   /* ١ = خطوط المسح شغالة */
    'uniform float uOpacity;',
    'varying vec3 vN;',
    'varying vec3 vV;',
    'varying vec3 vP;',
    'void main() {',
    '  float rim  = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);',
    '  float scan = 0.72 + 0.28 * sin(vP.y * 34.0 - uTime * 2.2);',
    '  float grad = smoothstep(-0.65, 0.85, vP.y);',
    '  float a = (0.17 + rim * 0.92) * mix(1.0, scan, uScan) * grad * uOpacity;',
    '  gl_FragColor = vec4(uColor * (0.55 + rim * 1.6), a);',
    '}'
  ].join('\n');

  /* ============================================================
     ٤) المشهد نفسه
     ============================================================ */
  function createScene(THREE, gsap, host, opt) {
    var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var st = {
      count: opt.count || 5,
      speaker: 0,
      accent: opt.accent || 'cyan',
      scan: true,
      particles: true,
      labels: true,
      auto: !reduce,
      speed: 1,
      playing: true,
      ended: false
    };
    var muted = {};

    /* ---- الحجم ---- */
    function W() { return Math.max(160, host.clientWidth || 480); }
    function H() { return Math.max(120, host.clientHeight || 300); }

    var renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W(), H(), false);
    renderer.setClearColor(0x04060f, 1);
    if ('outputColorSpace' in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = 'hc-canvas';
    host.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x04060f, 0.052);

    var camera = new THREE.PerspectiveCamera(38, W() / H(), 0.1, 120);
    var rig = { az: 0.7, pol: 1.10, dist: 11.2, ty: 1.1, bob: 0 };
    var orb = { v: 0 };

    function updateCamera() {
      var r = Math.sin(rig.pol) * rig.dist;
      camera.position.set(
        Math.sin(rig.az + orb.v) * r,
        Math.cos(rig.pol) * rig.dist + rig.bob,
        Math.cos(rig.az + orb.v) * r
      );
      camera.lookAt(0, rig.ty, 0);
    }

    /* ---- إضاءة ---- */
    scene.add(new THREE.AmbientLight(0x33507a, 1.1));
    var l1 = new THREE.PointLight(0x22d3ee, 26, 22, 2); l1.position.set(0, 3.4, 0); scene.add(l1);
    var l2 = new THREE.PointLight(0xa78bfa, 14, 26, 2); l2.position.set(-4.5, 2.2, -3.5); scene.add(l2);
    var l3 = new THREE.PointLight(0x22d3ee, 9, 24, 2); l3.position.set(4.5, 1.8, 3.5); scene.add(l3);

    /* ---- خريطة توهج دائرية (كانفس) ---- */
    function glowTex() {
      var c = document.createElement('canvas');
      c.width = c.height = 256;
      var g = c.getContext('2d');
      var gr = g.createRadialGradient(128, 128, 2, 128, 128, 126);
      gr.addColorStop(0, 'rgba(255,255,255,1)');
      gr.addColorStop(0.28, 'rgba(196,246,255,.62)');
      gr.addColorStop(0.62, 'rgba(80,170,235,.20)');
      gr.addColorStop(1, 'rgba(20,60,120,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, 256, 256);
      var t = new THREE.CanvasTexture(c);
      if ('colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace;
      return t;
    }
    var GLOW = glowTex();

    /* ---- الأرضية + شبكة ---- */
    var grid = new THREE.GridHelper(34, 34, 0x24406b, 0x101c30);
    grid.position.y = -0.06;
    grid.material.transparent = true;
    grid.material.opacity = 0.34;
    scene.add(grid);

    /* ---- الطاولة ---- */
    var table = new THREE.Group();
    scene.add(table);

    var disc = new THREE.Mesh(
      new THREE.CylinderGeometry(3.0, 3.08, 0.14, 72),
      new THREE.MeshStandardMaterial({ color: 0x0a1424, metalness: 0.9, roughness: 0.32, emissive: 0x06202e, emissiveIntensity: 0.9 })
    );
    table.add(disc);

    /* قلب الطاولة المتوهج */
    var coreGlow = new THREE.Mesh(
      new THREE.CircleGeometry(2.92, 64),
      new THREE.MeshBasicMaterial({ map: GLOW, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.9 })
    );
    coreGlow.rotation.x = -Math.PI / 2;
    coreGlow.position.y = 0.085;
    table.add(coreGlow);

    /* حلقة النور على الحرف */
    var rim = new THREE.Mesh(
      new THREE.TorusGeometry(3.02, 0.022, 8, 140),
      new THREE.MeshBasicMaterial({ color: ACCENTS[st.accent], transparent: true, blending: THREE.AdditiveBlending, opacity: 0.85 })
    );
    rim.rotation.x = -Math.PI / 2;
    rim.position.y = 0.09;
    table.add(rim);

    /* حلقات داخلية بتلف */
    var rings = [];
    [1.05, 1.85, 2.6].forEach(function (r, i) {
      var m = new THREE.Mesh(
        new THREE.RingGeometry(r, r + 0.012, 96),
        new THREE.MeshBasicMaterial({ color: ACCENTS[st.accent], transparent: true, blending: THREE.AdditiveBlending, opacity: 0.30 - i * 0.06, side: THREE.DoubleSide })
      );
      m.rotation.x = -Math.PI / 2;
      m.position.y = 0.092;
      table.add(m);
      rings.push(m);
    });

    /* ---- المشاركين ---- */
    var figures = [];
    var RADIUS = 2.28;

    function labelTex(person, active) {
      var c = document.createElement('canvas');
      c.width = 384; c.height = 96;
      var g = c.getContext('2d');
      var pad = 14, h = 52, y = 22;
      g.font = '700 30px Cairo, system-ui, sans-serif';
      var w = Math.min(352, g.measureText(person.n).width + (active ? 74 : 52));
      var x = (384 - w) / 2;
      /* الكبسولة */
      g.beginPath();
      var r = h / 2;
      g.moveTo(x + r, y);
      g.lineTo(x + w - r, y);
      g.quadraticCurveTo(x + w, y, x + w, y + r);
      g.lineTo(x + w, y + h - r);
      g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      g.lineTo(x + r, y + h);
      g.quadraticCurveTo(x, y + h, x, y + h - r);
      g.lineTo(x, y + r);
      g.quadraticCurveTo(x, y, x + r, y);
      g.closePath();
      g.fillStyle = active ? 'rgba(6,40,32,.92)' : 'rgba(8,16,32,.86)';
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = active ? 'rgba(52,211,153,.95)' : 'rgba(120,180,230,.45)';
      g.stroke();
      /* النقطة */
      g.beginPath();
      g.arc(x + 22, y + h / 2, 6.5, 0, Math.PI * 2);
      g.fillStyle = active ? '#34d399' : '#7dd3fc';
      g.fill();
      /* الاسم */
      g.fillStyle = active ? '#d1fae5' : '#dbeafe';
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.font = '700 27px Cairo, system-ui, sans-serif';
      g.fillText(person.n, x + 38, y + h / 2 + 1);
      var t = new THREE.CanvasTexture(c);
      if ('colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 2;
      return t;
    }

    function makeFigure(i) {
      var person = PEOPLE[i % PEOPLE.length];
      var grp = new THREE.Group();
      grp.visible = false;

      var mat = new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(ACCENTS[st.accent]) },
          uTime: { value: 0 },
          uScan: { value: 1 },
          uOpacity: { value: 1 }
        },
        vertexShader: VS,
        fragmentShader: FS,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide
      });

      var body = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.40, 1.16, 30, 1, true), mat);
      body.position.y = 0.72;
      body.userData.idx = i;
      grp.add(body);

      var head = new THREE.Mesh(new THREE.SphereGeometry(0.235, 26, 18), mat);
      head.position.y = 1.52;
      head.userData.idx = i;
      grp.add(head);

      /* حلقة على الطاولة تحت كل مشارك */
      var ring = new THREE.Mesh(
        new THREE.RingGeometry(0.40, 0.52, 40),
        new THREE.MeshBasicMaterial({ color: ACCENTS[st.accent], transparent: true, blending: THREE.AdditiveBlending, opacity: 0.45, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.096;
      grp.add(ring);

      /* الاسم */
      var tex = labelTex(person, false);
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false }));
      sp.scale.set(1.72, 0.43, 1);
      sp.position.y = 2.02;
      sp.renderOrder = 10;
      grp.add(sp);

      return { grp: grp, mat: mat, body: body, head: head, ring: ring, sprite: sp, tex: tex, person: person, i: i, scale: 1 };
    }

    for (var i = 0; i < PEOPLE.length; i++) {
      var fg = makeFigure(i);
      scene.add(fg.grp);
      figures.push(fg);
    }

    /* ---- جزيئات عايمة ---- */
    var pGeo = new THREE.BufferGeometry();
    var PN = 260;
    var pos = new Float32Array(PN * 3);
    for (var p = 0; p < PN; p++) {
      var a = Math.random() * Math.PI * 2;
      var rr = 0.6 + Math.random() * 3.0;
      pos[p * 3] = Math.cos(a) * rr;
      pos[p * 3 + 1] = 0.2 + Math.random() * 3.2;
      pos[p * 3 + 2] = Math.sin(a) * rr;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var dust = new THREE.Points(pGeo, new THREE.PointsMaterial({
      color: 0x9be8ff, size: 0.035, transparent: true, opacity: 0.75,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true
    }));
    scene.add(dust);

    /* ============================================================
       التوزيع على الدايرة + التمييز
       ============================================================ */
    function layout() {
      var n = st.count;
      for (var k = 0; k < figures.length; k++) {
        var f = figures[k];
        var on = k < n;
        f.grp.visible = on;
        if (!on) continue;
        var ang = (k / n) * Math.PI * 2 + Math.PI / n;
        f.grp.position.set(Math.sin(ang) * RADIUS, 0, Math.cos(ang) * RADIUS);
        f.grp.rotation.y = ang;
        f.ang = ang;
      }
      if (st.speaker >= n) st.speaker = 0;
      paintSpeaker();
    }

    function paintSpeaker() {
      for (var k = 0; k < figures.length; k++) {
        var f = figures[k];
        if (!f.grp.visible) continue;
        var on = k === st.speaker;
        var target = on ? SPEAK : ACCENTS[st.accent];
        gsap.to(f.mat.uniforms.uColor.value, { r: new THREE.Color(target).r, g: new THREE.Color(target).g, b: new THREE.Color(target).b, duration: 0.45, ease: 'power2.out' });
        gsap.to(f.ring.material, { opacity: on ? 1 : 0.4, duration: 0.35 });
        f.ring.material.color.setHex(target);
        f.sprite.material.map.dispose();
        f.tex = labelTex(f.person, on);
        f.sprite.material.map = f.tex;
        f.sprite.material.needsUpdate = true;
        gsap.to(f.grp.scale, { x: on ? 1.07 : 1, y: on ? 1.07 : 1, z: on ? 1.07 : 1, duration: 0.4, ease: 'back.out(2)' });
      }
    }

    function setSpeaker(k) {
      if (k === st.speaker) return;
      st.speaker = k;
      paintSpeaker();
    }
    function nextSpeaker() { setSpeaker((st.speaker + 1) % st.count); }

    /* ============================================================
       الحركة: GSAP بيلف الكاميرا + تنفّس + دخول
       ============================================================ */
    var orbitTl = gsap.to(orb, { v: Math.PI * 2, duration: 36, ease: 'none', repeat: -1 });
    var bobTl = gsap.to(rig, { bob: 0.26, duration: 5.2, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    var coreTl = gsap.to(coreGlow.material, { opacity: 0.62, duration: 3.4, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    var dustTl = gsap.to(dust.material, { opacity: 0.4, duration: 4.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });

    if (!st.auto) { orbitTl.pause(); }
    if (reduce) { bobTl.pause(); coreTl.pause(); dustTl.pause(); }
    orbitTl.timeScale(st.speed);

    /* دخول: الكاميرا بتقرب + المشاركين بيطلعوا واحد ورا التاني */
    function entrance() {
      if (reduce) { layout(); return; }
      layout();
      var startDist = rig.dist;
      rig.dist = startDist + 6;
      gsap.to(rig, { dist: startDist, duration: 1.7, ease: 'power3.out' });
      var vis = figures.filter(function (f) { return f.grp.visible; });
      gsap.from(vis.map(function (f) { return f.grp.scale; }), {
        x: 0.01, y: 0.01, z: 0.01, duration: 0.85, ease: 'back.out(1.6)', stagger: 0.09, delay: 0.25
      });
      gsap.from(vis.map(function (f) { return f.mat.uniforms.uOpacity; }), {
        value: 0, duration: 0.7, stagger: 0.09, delay: 0.25
      });
    }
    entrance();

    /* ============================================================
       التفاعل: سحب / زوم / ضغط على مشارك
       ============================================================ */
    var drag = { on: false, x: 0, y: 0, moved: 0 };
    var el = renderer.domElement;

    function down(e) {
      drag.on = true; drag.x = e.clientX; drag.y = e.clientY; drag.moved = 0;
      el.classList.add('hc-drag');
      if (el.setPointerCapture) { try { el.setPointerCapture(e.pointerId); } catch (er) {} }
    }
    function move(e) {
      if (!drag.on) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.x = e.clientX; drag.y = e.clientY;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      rig.az -= dx * 0.0065;
      rig.pol = Math.max(0.42, Math.min(1.34, rig.pol + dy * 0.0042));
    }
    function up(e) {
      if (!drag.on) return;
      drag.on = false;
      el.classList.remove('hc-drag');
      if (drag.moved < 7) pick(e);
    }
    function wheel(e) {
      e.preventDefault();
      rig.dist = Math.max(5.0, Math.min(15, rig.dist + (e.deltaY > 0 ? 0.5 : -0.5)));
    }

    var ray = new THREE.Raycaster();
    var ndc = new THREE.Vector2();
    function pick(e) {
      var r = el.getBoundingClientRect();
      ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      ray.setFromCamera(ndc, camera);
      var hit = ray.intersectObjects(figures.filter(function (f) { return f.grp.visible; }).map(function (f) { return f.grp; }), true)[0];
      if (hit) {
        var idx = hit.object.userData.idx;
        if (typeof idx === 'number') setSpeaker(idx);
      }
    }

    if (window.PointerEvent) {
      el.addEventListener('pointerdown', down);
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
    } else {
      el.addEventListener('mousedown', down);
      window.addEventListener('mousemove', move);
      window.addEventListener('mouseup', up);
    }
    el.addEventListener('wheel', wheel, { passive: false });

    /* ============================================================
       الحلقة
       ============================================================ */
    var clock = new THREE.Clock();
    var raf = 0;
    var dead = false;

    function resize() {
      if (dead) return;
      var w = W(), h = H();
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    var ro = null;
    if (window.ResizeObserver) { ro = new ResizeObserver(resize); ro.observe(host); }
    window.addEventListener('resize', resize);

    function tick() {
      raf = requestAnimationFrame(tick);
      if (dead) return;
      if (!host.isConnected) { dispose(); return; }
      var t = clock.getElapsedTime();
      if (st.playing && !st.ended) {
        for (var k = 0; k < figures.length; k++) {
          var f = figures[k];
          if (f.grp.visible) f.mat.uniforms.uTime.value = t;
        }
        rings[0].rotation.z = t * 0.08;
        rings[1].rotation.z = -t * 0.05;
        rings[2].rotation.z = t * 0.03;
        dust.rotation.y = t * 0.035;
        coreGlow.rotation.z = t * 0.04;
        updateCamera();
        renderer.render(scene, camera);
      } else if (!st.ended) {
        updateCamera();
        renderer.render(scene, camera);
      }
    }
    updateCamera();
    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);

    function dispose() {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(raf);
      try { orbitTl.kill(); bobTl.kill(); coreTl.kill(); dustTl.kill(); gsap.killTweensOf([rig, orb]); } catch (e) {}
      if (ro) ro.disconnect();
      window.removeEventListener('resize', resize);
      scene.traverse(function (o) {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          var ms = Array.isArray(o.material) ? o.material : [o.material];
          ms.forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); });
        }
      });
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
    }

    /* ============================================================
       الواجهة البرمجية
       ============================================================ */
    return {
      state: st,
      setCount: function (n) { st.count = Math.max(3, Math.min(PEOPLE.length, n)); layout(); },
      setSpeaker: setSpeaker,
      nextSpeaker: nextSpeaker,
      setAccent: function (name) {
        if (!ACCENTS[name]) return;
        st.accent = name;
        rim.material.color.setHex(ACCENTS[name]);
        rings.forEach(function (m) { m.material.color.setHex(ACCENTS[name]); });
        paintSpeaker();
      },
      setScan: function (on) {
        st.scan = !!on;
        figures.forEach(function (f) { f.mat.uniforms.uScan.value = on ? 1 : 0; });
      },
      setParticles: function (on) { st.particles = !!on; dust.visible = !!on; },
      setLabels: function (on) { st.labels = !!on; figures.forEach(function (f) { f.sprite.visible = !!on; }); },
      setAuto: function (on) { st.auto = !!on; if (on) orbitTl.play(); else orbitTl.pause(); },
      setSpeed: function (v) { st.speed = v; orbitTl.timeScale(v); },
      setPlaying: function (on) { st.playing = !!on; },
      isPlaying: function () { return st.playing; },
      reset: function () {
        gsap.to(rig, { az: 0.7, pol: 1.10, dist: 11.2, duration: 0.9, ease: 'power2.out' });
        gsap.to(orb, { v: 0, duration: 0.9, ease: 'power2.out' });
      },
      endCall: function (on) {
        st.ended = !!on;
        var vis = figures.filter(function (f) { return f.grp.visible; });
        if (on) {
          gsap.to(vis.map(function (f) { return f.mat.uniforms.uOpacity; }), { value: 0, duration: 0.6, stagger: 0.05 });
          gsap.to(coreGlow.material, { opacity: 0.05, duration: 0.8 });
          gsap.to(rim.material, { opacity: 0.15, duration: 0.8 });
          gsap.to(dust.material, { opacity: 0.08, duration: 0.8 });
        } else {
          gsap.to(vis.map(function (f) { return f.mat.uniforms.uOpacity; }), { value: 1, duration: 0.6, stagger: 0.05 });
          gsap.to(coreGlow.material, { opacity: 0.9, duration: 0.8 });
          gsap.to(rim.material, { opacity: 0.85, duration: 0.8 });
          gsap.to(dust.material, { opacity: 0.75, duration: 0.8 });
        }
        updateCamera();
        renderer.render(scene, camera);
      },
      snapshot: function () {
        updateCamera();
        renderer.render(scene, camera);
        return renderer.domElement.toDataURL('image/png');
      },
      dispose: dispose
    };
  }

  /* ============================================================
     ٥) كود كل جزء — اللي بيتعرض في البانل واللي بيتنسخ
     ============================================================ */
  var CODE = {
    scene: {
      name: 'scene.js',
      t: 'المشهد والكاميرا',
      c: [
        "import * as THREE from './three.module.js';",
        '',
        'const scene    = new THREE.Scene();',
        'scene.fog      = new THREE.FogExp2(0x04060f, 0.052);',
        '',
        'const camera   = new THREE.PerspectiveCamera(38, w / h, 0.1, 120);',
        'const renderer = new THREE.WebGLRenderer({ antialias: true });',
        'renderer.setPixelRatio(Math.min(devicePixelRatio, 2));',
        'renderer.setSize(w, h, false);',
        'host.appendChild(renderer.domElement);',
        '',
        '/* the camera orbits on a sphere around the table:',
        '   pol = angle from the top, az = horizontal angle */',
        'const rig = { az: 0.7, pol: 1.10, dist: 11.2, ty: 1.1 };',
        '',
        'function updateCamera() {',
        '  const r = Math.sin(rig.pol) * rig.dist;',
        '  camera.position.set(',
        '    Math.sin(rig.az) * r,',
        '    Math.cos(rig.pol) * rig.dist,',
        '    Math.cos(rig.az) * r',
        '  );',
        '  camera.lookAt(0, rig.ty, 0);   // always looking at the table',
        '}',
        '',
        'function loop() {',
        '  requestAnimationFrame(loop);',
        '  updateCamera();',
        '  renderer.render(scene, camera);',
        '}',
        'loop();'
      ].join('\n')
    },
    table: {
      name: 'table.js',
      t: 'الطاولة المتوهجة',
      c: [
        '/* the disc: a thin cylinder + a glowing core + rings */',
        'const disc = new THREE.Mesh(',
        '  new THREE.CylinderGeometry(3.0, 3.08, 0.14, 72),',
        '  new THREE.MeshStandardMaterial({',
        '    color: 0x0a1424, metalness: 0.9, roughness: 0.32,',
        '    emissive: 0x06202e, emissiveIntensity: 0.9',
        '  })',
        ');',
        'scene.add(disc);',
        '',
        '/* table core: a glow drawn on a canvas, on a circle,',
        '   with AdditiveBlending so light adds up instead of covering */',
        'const glowTex = (() => {',
        '  const c = document.createElement("canvas");',
        '  c.width = c.height = 256;',
        '  const g = c.getContext("2d");',
        '  const gr = g.createRadialGradient(128, 128, 2, 128, 128, 126);',
        '  gr.addColorStop(0,    "rgba(255,255,255,1)");',
        '  gr.addColorStop(0.28, "rgba(196,246,255,.62)");',
        '  gr.addColorStop(0.62, "rgba(80,170,235,.20)");',
        '  gr.addColorStop(1,    "rgba(20,60,120,0)");',
        '  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);',
        '  return new THREE.CanvasTexture(c);',
        '})();',
        '',
        'const core = new THREE.Mesh(',
        '  new THREE.CircleGeometry(2.92, 64),',
        '  new THREE.MeshBasicMaterial({',
        '    map: glowTex, transparent: true,',
        '    blending: THREE.AdditiveBlending, depthWrite: false',
        '  })',
        ');',
        'core.rotation.x = -Math.PI / 2;   // lying flat on the table',
        'core.position.y = 0.085;',
        'scene.add(core);',
        '',
        '/* the table edge: a thin glowing torus */',
        'const rim = new THREE.Mesh(',
        '  new THREE.TorusGeometry(3.02, 0.022, 8, 140),',
        '  new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true })',
        ');',
        'rim.rotation.x = -Math.PI / 2;',
        'scene.add(rim);'
      ].join('\n')
    },
    people: {
      name: 'people.js',
      t: 'توزيع المشاركين',
      c: [
        '/* the ring: every participant sits at (i / n) * 2π */',
        'const R = 2.28;',
        'people.forEach((p, i) => {',
        '  const a = (i / people.length) * Math.PI * 2 + Math.PI / people.length;',
        '  p.group.position.set(Math.sin(a) * R, 0, Math.cos(a) * R);',
        '  p.group.rotation.y = a;          // faces the table',
        '});',
        '',
        '/* body: an open-ended cylinder so it reads as a beam */',
        'const body = new THREE.Mesh(',
        '  new THREE.CylinderGeometry(0.30, 0.40, 1.16, 30, 1, true),',
        '  holoMaterial',
        ');',
        'body.position.y = 0.72;',
        '',
        '/* head is a sphere, plus a ring on the table under each one */',
        'const head = new THREE.Mesh(new THREE.SphereGeometry(0.235, 26, 18), holoMaterial);',
        'head.position.y = 1.52;',
        '',
        'const ring = new THREE.Mesh(',
        '  new THREE.RingGeometry(0.40, 0.52, 40),',
        '  new THREE.MeshBasicMaterial({',
        '    color: 0x22d3ee, transparent: true,',
        '    blending: THREE.AdditiveBlending, side: THREE.DoubleSide',
        '  })',
        ');',
        'ring.rotation.x = -Math.PI / 2;',
        'ring.position.y = 0.096;',
        '',
        '/* name: text drawn on a canvas -> a Sprite that faces the camera */',
        'const tex = new THREE.CanvasTexture(nameCanvas(p.name));',
        'const label = new THREE.Sprite(new THREE.SpriteMaterial({',
        '  map: tex, transparent: true, depthTest: false, depthWrite: false',
        '}));',
        'label.scale.set(1.72, 0.43, 1);',
        'label.position.y = 2.02;',
        'label.renderOrder = 10;'
      ].join('\n')
    },
    shader: {
      name: 'holo.glsl',
      t: 'شيدر الهولو جرام',
      c: [
        '// vertex: pass the surface normal and the view direction down',
        'varying vec3 vN; varying vec3 vV; varying vec3 vP;',
        'void main() {',
        '  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
        '  vP = position;',
        '  vN = normalize(normalMatrix * normal);',
        '  vV = normalize(-mv.xyz);',
        '  gl_Position = projectionMatrix * mv;',
        '}',
        '',
        '// fragment: glowing rim + scanlines + fade towards the top',
        'uniform vec3  uColor;',
        'uniform float uTime;',
        'uniform float uScan;',
        'uniform float uOpacity;',
        'varying vec3 vN; varying vec3 vV; varying vec3 vP;',
        'void main() {',
        '  // 1) fresnel: the more the surface tilts away, the brighter it gets',
        '  float rim  = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);',
        '',
        '  // 2) scanlines moving upwards over time',
        '  float scan = 0.72 + 0.28 * sin(vP.y * 34.0 - uTime * 2.2);',
        '',
        '  // 3) fade: transparent at the bottom, solid at the top',
        '  float grad = smoothstep(-0.65, 0.85, vP.y);',
        '',
        '  float a = (0.17 + rim * 0.92) * mix(1.0, scan, uScan) * grad * uOpacity;',
        '  gl_FragColor = vec4(uColor * (0.55 + rim * 1.6), a);',
        '}',
        '',
        '// the material: additive blending, no depth writes',
        'const holoMaterial = new THREE.ShaderMaterial({',
        '  uniforms: {',
        '    uColor:   { value: new THREE.Color(0x22d3ee) },',
        '    uTime:    { value: 0 },',
        '    uScan:    { value: 1 },',
        '    uOpacity: { value: 1 }',
        '  },',
        '  vertexShader, fragmentShader,',
        '  transparent: true, depthWrite: false,',
        '  blending: THREE.AdditiveBlending, side: THREE.DoubleSide',
        '});'
      ].join('\n')
    },
    motion: {
      name: 'motion.js',
      t: 'الكاميرا و GSAP',
      c: [
        "import gsap from './gsap.min.js';",
        '',
        '/* 1) continuous orbit: tween one number, read it every frame */',
        'const orb = { v: 0 };',
        'const orbit = gsap.to(orb, {',
        '  v: Math.PI * 2, duration: 36, ease: "none", repeat: -1',
        '});',
        '// camera az = rig.az + orb.v  (dragging changes rig.az)',
        '',
        '/* 2) breathing: the camera height goes up and down */',
        'gsap.to(rig, { bob: 0.26, duration: 5.2, yoyo: true, repeat: -1, ease: "sine.inOut" });',
        '',
        '/* 3) entrance: the camera dollies in, figures pop in staggered */',
        'rig.dist += 6;',
        'gsap.to(rig, { dist: 11.2, duration: 1.7, ease: "power3.out" });',
        'gsap.from(bodies.map(f => f.scale), {',
        '  x: 0.01, y: 0.01, z: 0.01,',
        '  duration: 0.85, ease: "back.out(1.6)", stagger: 0.09, delay: 0.25',
        '});',
        '',
        '/* 4) speaker: colour tweened to green + ring grows */',
        'gsap.to(mat.uniforms.uColor.value, {',
        '  r: green.r, g: green.g, b: green.b, duration: 0.45, ease: "power2.out"',
        '});',
        '',
        '/* 5) respect reduced motion */',
        'if (matchMedia("(prefers-reduced-motion: reduce)").matches) orbit.pause();',
        '',
        '/* 6) pause while dragging or when off-screen */',
        'el.addEventListener("pointerdown", () => orbit.pause());',
        'el.addEventListener("pointerup",   () => orbit.resume());'
      ].join('\n')
    }
  };

  /* تلوين خفيف للكود: بنمرّ على النص مرة واحدة بقاعدة واحدة، عشان
     الوسوم اللي بنحقنها ماتتعالجش تاني (ده اللي بيكسر التلوين العادي). */
  function hi(src) {
    var e = String(src).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; });
    return e.replace(
      /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('[^'\n]*'|"[^"\n]*")|\b(import|from|const|let|var|function|return|new|if|else|for|while|class|this|true|false)\b|\b(0x[0-9a-fA-F]+|\d+\.?\d*)\b/g,
      function (m, cm, str, kw, num) {
        if (cm) return '<span class="c">' + cm + '</span>';
        if (str) return '<span class="s">' + str + '</span>';
        if (kw) return '<span class="k">' + kw + '</span>';
        if (num) return '<span class="n">' + num + '</span>';
        return m;
      }
    );
  }

  /* ============================================================
     ٦) واجهة الأداة
     ============================================================ */
  function mountHolo(root) {
    var wrap = document.createElement('div');
    wrap.className = 'hc';
    wrap.innerHTML = [
      '<div class="hc-head">',
      '  <span class="hc-title">هولو كول <span class="hc-badge">THREE.JS · GSAP</span></span>',
      '  <span class="hc-spacer"></span>',
      '  <button type="button" class="hc-btn" data-a="pause">إيقاف الحركة</button>',
      '  <button type="button" class="hc-btn hc-btn-acc" data-a="png">صوّر PNG</button>',
      '</div>',
      '<p class="hc-hint">مكالمة ثلاثية الأبعاد شغالة بجد: اسحب على المشهد تلف الكاميرا، عجلة الماوس بتقرّب، واضغط على أي مشارك يبقى هو المتكلم. الكود تحت مقسّم أجزاء وكل جزء بيتنسخ لوحده.</p>',

      '<div class="hc-call">',
      '  <div class="hc-stage">',
      '    <div class="hc-bar"><span class="hc-live"><i class="hc-dot"></i>LIVE</span><span class="hc-room">غرفة هولو · قطاع ٧</span><span class="hc-online" data-online>٥ متصل</span></div>',
      '    <div class="hc-drag-hint">اسحب = لف الكاميرا<br>عجلة = زوم<br>اضغط على مشارك</div>',
      '    <div class="hc-ctl">',
      '      <button type="button" class="hc-cc" data-cc="mic" aria-pressed="false" title="كتم المايك">' + ICON.mic + '</button>',
      '      <button type="button" class="hc-cc" data-cc="cam" aria-pressed="false" title="الكاميرا">' + ICON.cam + '</button>',
      '      <button type="button" class="hc-cc" data-cc="share" aria-pressed="false" title="مشاركة الشاشة">' + ICON.share + '</button>',
      '      <button type="button" class="hc-cc" data-cc="add" title="ضيف مشارك">' + ICON.add + '</button>',
      '      <button type="button" class="hc-cc hc-end" data-cc="end" title="اقفل المكالمة">' + ICON.end + '</button>',
      '    </div>',
      '    <div class="hc-over" data-over><div><b>المكالمة اتقفلت</b><button type="button" class="hc-btn hc-btn-acc" data-a="rejoin">ارجع للمكالمة</button></div></div>',
      '  </div>',
      '  <div class="hc-side">',
      '    <div class="hc-side-h">المشاركين <b data-cnt>٥</b></div>',
      '    <div data-rows style="display:contents"></div>',
      '  </div>',
      '</div>',

      '<div class="hc-panel">',
      '  <div class="hc-f"><label>عدد المشاركين <span data-v="count">٥</span></label><input type="range" min="3" max="8" step="1" value="5" data-f="count"></div>',
      '  <div class="hc-f"><label>سرعة دوران الكاميرا <span data-v="speed">١×</span></label><input type="range" min="0" max="2.5" step="0.1" value="1" data-f="speed"></div>',
      '  <div class="hc-toggles">',
      '    <button type="button" class="hc-tog" data-t="auto" aria-pressed="true">دوران تلقائي</button>',
      '    <button type="button" class="hc-tog" data-t="scan" aria-pressed="true">خطوط المسح</button>',
      '    <button type="button" class="hc-tog" data-t="particles" aria-pressed="true">جزيئات</button>',
      '    <button type="button" class="hc-tog" data-t="labels" aria-pressed="true">الأسماء</button>',
      '  </div>',
      '  <div class="hc-colors">',
      '    <span>اللون</span>',
      '    <button type="button" class="hc-sw" data-t="cyan" aria-pressed="true" title="سماوي" aria-label="سماوي" style="--c:#22d3ee"></button>',
      '    <button type="button" class="hc-sw" data-t="violet" aria-pressed="false" title="بنفسجي" aria-label="بنفسجي" style="--c:#a78bfa"></button>',
      '    <button type="button" class="hc-sw" data-t="mint" aria-pressed="false" title="أخضر" aria-label="أخضر" style="--c:#34d399"></button>',
      '  </div>',
      '  <div class="hc-actions">',
      '    <button type="button" class="hc-btn" data-a="next">المتحدث اللي بعده</button>',
      '    <button type="button" class="hc-btn" data-a="reset">رجّع الكاميرا</button>',
      '    <button type="button" class="hc-btn" data-a="open">افتح المشهد في تاب لوحده</button>',
      '  </div>',
      '</div>',

      '<div class="hc-code">',
      '  <div class="hc-code-h"><b>الكود</b><span data-tabs style="display:contents"></span><button type="button" class="hc-btn hc-copy" data-a="copy">نسخ الكود</button></div>',
      '  <pre class="hc-pre" data-pre dir="ltr"></pre>',
      '  <div class="hc-foot" data-foot></div>',
      '</div>'
    ].join('');

    root.appendChild(wrap);

    var stage = wrap.querySelector('.hc-stage');
    var rowsBox = wrap.querySelector('[data-rows]');
    var pre = wrap.querySelector('[data-pre]');
    var foot = wrap.querySelector('[data-foot]');
    var tabsBox = wrap.querySelector('[data-tabs]');
    var online = wrap.querySelector('[data-online]');
    var cntEl = wrap.querySelector('[data-cnt]');
    var over = wrap.querySelector('[data-over]');
    var msg = document.createElement('div');
    msg.className = 'hc-hint';
    msg.style.margin = '0';
    msg.textContent = 'بنجهّز المشهد…';
    stage.appendChild(msg);

    var S = null;           /* نسخة المشهد */
    var cur = 'scene';

    /* ---- تبويبات الكود ---- */
    var order = ['scene', 'table', 'people', 'shader', 'motion'];
    order.forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'hc-tab' + (k === cur ? ' on' : '');
      b.textContent = CODE[k].t;
      b.addEventListener('click', function () { cur = k; paintCode(); });
      tabsBox.appendChild(b);
    });

    function paintCode() {
      pre.innerHTML = hi(CODE[cur].c);
      foot.textContent = 'الملف: ' + CODE[cur].name + ' — ده نفس الكود اللي شغّال في المشهد فوق، من غير أي تبسيط.';
      tabsBox.querySelectorAll('.hc-tab').forEach(function (b, i) { b.classList.toggle('on', order[i] === cur); });
    }
    paintCode();

    /* ---- صفوف المشاركين ---- */
    var rowEls = [];
    PEOPLE.forEach(function (p, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'hc-row';
      b.innerHTML = '<span class="hc-av">' + p.n.charAt(0) + '</span>' +
        '<span class="hc-nm"><b>' + p.n + '</b><i>' + p.r + '</i></span>' +
        '<span class="hc-mic">' + ICON.mic + '</span>';
      b.addEventListener('click', function () {
        if (!S) return;
        S.setSpeaker(i);
        syncRows();
      });
      rowsBox.appendChild(b);
      rowEls.push(b);
    });

    function syncRows() {
      if (!S) return;
      var n = S.state.count;
      rowEls.forEach(function (b, i) {
        b.style.display = i < n ? '' : 'none';
        b.classList.toggle('on', i === S.state.speaker);
      });
      online.textContent = toAr(n) + ' متصل';
      cntEl.textContent = toAr(n);
      wrap.querySelector('[data-v="count"]').textContent = toAr(n);
    }
    function toAr(n) {
      return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
    }

    /* ---- الأزرار ---- */
    function bind(a, fn) {
      wrap.querySelectorAll('[data-a="' + a + '"]').forEach(function (b) { b.addEventListener('click', fn); });
    }

    bind('pause', function (ev) {
      if (!S) return;
      var on = !S.isPlaying();
      S.setPlaying(on);
      ev.currentTarget.textContent = on ? 'إيقاف الحركة' : 'تشغيل الحركة';
    });
    bind('png', function () {
      if (!S) return;
      try {
        var url = S.snapshot();
        var a = document.createElement('a');
        a.href = url;
        a.download = 'volthub-holo-call.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
      } catch (e) {}
    });
    bind('next', function () { if (S) { S.nextSpeaker(); syncRows(); } });
    bind('reset', function () { if (S) S.reset(); });
    bind('rejoin', function () {
      if (!S) return;
      S.endCall(false);
      over.classList.remove('show');
    });
    bind('open', function () {
      /* المشهد لوحده في تاب جديد — نفس الأداة بس مليان الشاشة */
      var u = new URL(BASE + 'pages/tools-frame.html');
      u.searchParams.set('id', 'holocall');
      u.searchParams.set('big', '1');
      window.open(u.href, '_blank', 'noopener');
    });
    bind('copy', function (ev) {
      var txt = CODE[cur].c;
      var b = ev.currentTarget;
      function done(ok) {
        b.textContent = ok ? 'اتنسخ ✓' : 'مقدرتش أنسخ';
        setTimeout(function () { b.textContent = 'نسخ الكود'; }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { done(false); });
      } else {
        var ta = document.createElement('textarea');
        ta.value = txt;
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) {}
        ta.remove();
        done(ok);
      }
    });

    /* ---- شرائح ---- */
    wrap.querySelectorAll('[data-f]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        if (!S) return;
        var v = parseFloat(inp.value);
        if (inp.getAttribute('data-f') === 'count') {
          S.setCount(Math.round(v));
          syncRows();
        } else {
          S.setSpeed(v);
          wrap.querySelector('[data-v="speed"]').textContent = (Math.round(v * 10) / 10).toString().replace('.', '٫') + '×';
        }
      });
    });

    /* ---- توجلز ---- */
    wrap.querySelectorAll('[data-t]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!S) return;
        var k = b.getAttribute('data-t');
        var on = b.getAttribute('aria-pressed') !== 'true';
        if (k === 'cyan' || k === 'violet' || k === 'mint') {
          S.setAccent(k);
          ['cyan', 'violet', 'mint'].forEach(function (c) {
            wrap.querySelector('[data-t="' + c + '"]').setAttribute('aria-pressed', String(c === k));
          });
          return;
        }
        b.setAttribute('aria-pressed', String(on));
        if (k === 'auto') S.setAuto(on);
        if (k === 'scan') S.setScan(on);
        if (k === 'particles') S.setParticles(on);
        if (k === 'labels') S.setLabels(on);
      });
    });

    /* ---- أزرار شريط المكالمة ---- */
    wrap.querySelectorAll('[data-cc]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!S) return;
        var k = b.getAttribute('data-cc');
        if (k === 'end') {
          S.endCall(true);
          over.classList.add('show');
          return;
        }
        if (k === 'add') {
          if (S.state.count < 8) {
            S.setCount(S.state.count + 1);
            wrap.querySelector('[data-f="count"]').value = S.state.count;
            syncRows();
          }
          return;
        }
        var on = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', String(on));
        if (k === 'mic') {
          b.innerHTML = on ? ICON.micoff : ICON.mic;
          rowEls[S.state.speaker].classList.toggle('muted', on);
        }
      });
    });

    /* ---- تشغيل المشهد ---- */
    loadLibs().then(function (libs) {
      if (!wrap.isConnected) return;
      msg.remove();
      S = createScene(libs.THREE, libs.gsap, stage, { count: 5, accent: 'cyan' });
      S.setCount(5);
      syncRows();
      /* تلميح التبويب الكبير */
      if (new URLSearchParams(location.search).get('big') === '1') {
        var extra = document.createElement('p');
        extra.className = 'hc-hint';
        extra.textContent = 'وضع العرض: اسحب على المشهد تلف الكاميرا، وعجلة الماوس بتقرّب وتبعّد.';
        wrap.insertBefore(extra, wrap.querySelector('.hc-call'));
      }
    }).catch(function () {
      msg.textContent = 'مش قادر أحمّل مكتبة three.js من libs/ — اتأكد إن الملفات اترفعت مع الموقع.';
    });
  }

  /* ============================================================
     ٧) التسجيل في المنصة
     ============================================================ */
  T.meta.holocall = {
    title: 'هولو كول — مكالمة 3D',
    icon: '📡',
    desc: 'مشهد مكالمة هولوغرافية بـ Three.js و GSAP: طاولة متوهجة، مشاركين، كاميرا بتلف، وكود كل جزء جاهز للنسخ'
  };

  T.mount = function (id, root) {
    if (id === 'holocall') { mountHolo(root); return true; }
    return prevMount.call(T, id, root);
  };

  /* الأداة تنضم لمجال «البرمجة» كمان (زي أي أداة في المسار) */
  try {
    var D = window.VOLTHUB_DATA || {};
    (D.fields || []).forEach(function (f) {
      if (!f || f.id !== 'programming') return;
      f.tools = f.tools || [];
      if (f.tools.indexOf('holocall') === -1) f.tools.push('holocall');
    });
  } catch (e) {}

  /* للمنصة/الاختبار: نفس المشهد من برّه */
  window.VoltHubHolo = { createScene: createScene, code: CODE };
})();
