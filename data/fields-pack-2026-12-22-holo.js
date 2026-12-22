/* ============================================================
   VoltHub، حزمة ٢٢ ديسمبر ٢٠٢٦ — «هولو كول»
   ------------------------------------------------------------
   الملف ده بيشتغل لوحده بعد data.js وبعد باقي الحزم، وبيعمل
   حاجة واحدة: مرحلة جديدة في آخر مجال «البرمجة» بتعلّم
   Three.js و GSAP عن طريق بناء مشهد المكالمة الهولوغرافية اللي
   في أداة «هولو كول» (js/holo.js).

   ليه آخر المسار؟ عشان ترقيم المراحل القديمة مايتحركش (أمر
   صريح من صاحب المنصة): المرحلة بتتضاف بـconcat في الآخر،
   فأي مرحلة موجودة بتفضل بنفس رقمها.

   القواعد الثابتة:
   - ids الخطوات بالشكل programming:x<رقم المرحلة>:<رقم الخطوة>.
   - المكتبتين محليين في libs/ (three.module.js و gsap.min.js)
     لأن الـCSP بيمنع أي سكربت من CDN.
   - كل كود في المرحلة ده كود شغّال، ومنسوخ من الأداة نفسها.
   - اختبار المرحلة ٥ أسئلة في data/exams.js (بنفس عنوان المرحلة).
   ============================================================ */
(function () {
  'use strict';

  var D = window.VOLTHUB_DATA;
  if (!D || !D.fields) return;

  var FIELD = 'programming';
  var PHASE_TITLE = 'هولو كول: مكالمة ثلاثية الأبعاد بـ Three.js و GSAP';

  /* ---------- stamp: نفس فكرة باقي الحزم ---------- */
  function stamp(fieldId, phases, startIndex, prefix) {
    (phases || []).forEach(function (ph, i) {
      var pi = startIndex + i;
      (ph.steps || []).forEach(function (st, si) {
        st.id = fieldId + ':' + prefix + pi + ':' + si;
        st.fieldId = fieldId;
        st.phaseTitle = ph.title;
        st.phaseIndex = pi;
        st.order = pi * 100 + si;
      });
    });
  }

  var PHASE = {
    title: PHASE_TITLE,
    note: 'المكالمة اللي شفتها في الفيديو مش فيديو: مشهد ثلاثي الأبعاد بيتولد في المتصفح بـ Three.js، وحركة الكاميرا والدخول بـ GSAP. في المرحلة دي بنبنيه جزء جزء، وكل جزء كوده جنبه جاهز للنسخ — وفي الآخر الأداة نفسها شغالة في «كل الأدوات» تحت اسم «هولو كول».',
    steps: [

      /* ============================================================
         ١) أول مشهد
         ============================================================ */
      {
        title: 'أول مشهد: كاميرا وإضاءة وحلقة رسم',
        desc: 'أي مشهد Three.js تلات حاجات بس: scene (العالم)، camera (العين)، renderer (اللي بيرسم). من غيرهم مفيش حاجة. الخطوة دي بتخليك تشوف مكعب بيلف، ودي نفس الهيكل اللي المشهد الكبير كله مبني عليه.',
        time: 'يومين',
        tags: ['three.js', 'أساسيات'],
        links: [
          { name: 'Three.js Manual، الأساسيات', url: 'https://threejs.org/manual/#en/fundamentals' },
          { name: 'Three.js Docs، WebGLRenderer', url: 'https://threejs.org/docs/#api/en/renderers/WebGLRenderer' },
          { name: 'MDN، WebGL من الصفر', url: 'https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/Tutorial' }
        ],
        explain: {
          lines: [
            'الـscene صندوق فاضي. بتحط فيه أobjects (مجسمات) وإضاءة. الـcamera هي العين اللي بتشوف منها. الـrenderer هو اللي بيحوّل كل ده لصورة على كانفس.',
            'الرسم مش بيحصل لوحده: لازم تنده renderer.render(scene, camera) كل فريم. requestAnimationFrame بيديك ~٦٠ فريم في الثانية، وبيديك الوقت الحالي عشان تحسب بيه الحركة.',
            'الكاميرا PerspectiveCamera بتاخد زاوية الرؤية (fov) والنسبة (aspect). لو النسبة غلط، الدواير بتطلع بيضاوية — عشان كده بنحدّثها مع أي تغيير في حجم الشاشة.',
            'pixelRatio: على موبايل فيه ٣ بكسل لكل بكسل منطقي، الرسم بيبقى ٩ أضعاف الشغل. بنحطه min(devicePixelRatio, 2) — فرق مش باين بالعين، وتوفير كبير في البطارية.'
          ],
          ex: {
            label: 'أقل مشهد ممكن',
            code: [
              "import * as THREE from './three.module.js';",
              '',
              'const scene = new THREE.Scene();',
              'const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);',
              'camera.position.z = 3;',
              '',
              'const renderer = new THREE.WebGLRenderer({ antialias: true });',
              'renderer.setPixelRatio(Math.min(devicePixelRatio, 2));',
              'renderer.setSize(w, h, false);',
              'host.appendChild(renderer.domElement);',
              '',
              'const box = new THREE.Mesh(',
              '  new THREE.BoxGeometry(1, 1, 1),',
              '  new THREE.MeshStandardMaterial({ color: 0x7c3aed })',
              ');',
              'scene.add(box);',
              'scene.add(new THREE.AmbientLight(0xffffff, 1));',
              '',
              'function loop(t) {',
              '  requestAnimationFrame(loop);',
              '  box.rotation.y = t * 0.001;',
              '  renderer.render(scene, camera);',
              '}',
              'requestAnimationFrame(loop);'
            ].join('\n'),
            note: 'ده مشهد كامل شغّال في ~٢٠ سطر. المشهد بتاع المكالمة هو نفسه بالظبط، بس فيه مجسمات أكتر ومواد أغرب.'
          }
        },
        parts: [
          {
            title: 'الهيكل: العالم والعين والرسم',
            dir: 'ltr',
            code: [
              'const scene = new THREE.Scene();',
              'scene.fog = new THREE.FogExp2(0x04060f, 0.052);  // fog swallows the distance',
              '',
              'const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 120);',
              '',
              'const renderer = new THREE.WebGLRenderer({ antialias: true });',
              'renderer.setPixelRatio(Math.min(devicePixelRatio, 2));',
              'renderer.setSize(w, h, false);',
              'renderer.setClearColor(0x04060f, 1);',
              'host.appendChild(renderer.domElement);'
            ].join('\n'),
            note: 'الضباب (FogExp2) هو اللي بيدي إحساس العمق: الشبكة والأرضية بيتلاشوا في آخر المشهد بدل ما تتقطع فجأة.'
          },
          {
            title: 'الكاميرا على كرة: pol و az',
            dir: 'ltr',
            code: [
              'const rig = { az: 0.7, pol: 1.04, dist: 8.8, ty: 0.95 };',
              '',
              'function updateCamera() {',
              '  const r = Math.sin(rig.pol) * rig.dist;   // horizontal distance',
              '  camera.position.set(',
              '    Math.sin(rig.az) * r,',
              '    Math.cos(rig.pol) * rig.dist,           // height',
              '    Math.cos(rig.az) * r',
              '  );',
              '  camera.lookAt(0, rig.ty, 0);              // always looking at the table',
              '}'
            ].join('\n'),
            note: 'بدل ما تحسب إحداثيات x وy وz بإيدك، خزّن زاويتين ومسافة. أي حركة كاميرا بعد كده بقت تغيير في رقم واحد (az).'
          },
          {
            title: 'الرسم مع تغيير حجم الشاشة',
            dir: 'ltr',
            code: [
              'function resize() {',
              '  const w = host.clientWidth, h = host.clientHeight;',
              '  renderer.setSize(w, h, false);',
              '  camera.aspect = w / h;',
              '  camera.updateProjectionMatrix();   // without it the aspect never updates',
              '}',
              'new ResizeObserver(resize).observe(host);',
              '',
              'function tick() {',
              '  requestAnimationFrame(tick);',
              '  updateCamera();',
              '  renderer.render(scene, camera);',
              '}',
              'requestAnimationFrame(tick);'
            ].join('\n'),
            note: 'ResizeObserver بيراقب الصندوق نفسه مش الشاشة — مهم لأن الأداة بتفتح في شيت متغيّر الحجم جوه الصفحة.'
          }
        ]
      },

      /* ============================================================
         ٢) الطاولة
         ============================================================ */
      {
        title: 'الطاولة المتوهجة: هندسة، إضاءة، ومزج إضافي',
        desc: 'الطاولة هي اللي بتخلي المشهد يبان «هولو»: قرص غامق معدني، جوّاه نور أبيض-سماوي، وحلقة على الحرف. السر كله في نوع المادة والـblending.',
        time: '٣ أيام',
        tags: ['three.js', 'مواد'],
        links: [
          { name: 'Three.js Docs، MeshStandardMaterial', url: 'https://threejs.org/docs/#api/en/materials/MeshStandardMaterial' },
          { name: 'Three.js Docs، AdditiveBlending', url: 'https://threejs.org/docs/#api/en/materials/MeshBasicMaterial' },
          { name: 'Three.js Examples، sprites وpoints', url: 'https://threejs.org/examples/' }
        ],
        explain: {
          lines: [
            'MeshStandardMaterial بيحسب إضاءة واقعية (metalness و roughness). القرص معدني ناعم، فبيعكس النور اللي فوقه وبيبان زي زجاج داكن.',
            'القلب المتوهج مش مجسم: دايرة نايمة على الطاولة، وعليها صورة توهج مرسومة بالكانفس (radial gradient). الشكل ده أخف بكتير من أي شيدر.',
            'AdditiveBlending معناه: لون الطبقة بيتجمع على اللي تحتها بدل ما يغطيه. ده اللي بيدي إحساس النور الحقيقي — وتراكب طبقتين بيبقى ألمع، مش أغمق.',
            'المادة الشفافة لازم depthWrite: false، وإلا الطبقات بتكتب في الـz-buffer فبتقطع بعضها وتطلع حواف سودة.'
          ],
          ex: {
            label: 'التوهج ببليندينج إضافي',
            code: [
              'const core = new THREE.Mesh(',
              '  new THREE.CircleGeometry(2.92, 64),',
              '  new THREE.MeshBasicMaterial({',
              '    map: glowTex,                 // a radial gradient drawn on a canvas',
              '    transparent: true,',
              '    blending: THREE.AdditiveBlending,',
              '    depthWrite: false',
              '  })',
              ');',
              'core.rotation.x = -Math.PI / 2;    // lying flat on the table',
              'core.position.y = 0.085;',
              'scene.add(core);'
            ].join('\n'),
            note: 'جرب تشيل AdditiveBlending: هتلاقي النور بقى بقعة رمادية. ده الفرق بين «مضاء» و«مضيء».'
          }
        },
        parts: [
          {
            title: 'القرص المعدني',
            dir: 'ltr',
            code: [
              'const disc = new THREE.Mesh(',
              '  new THREE.CylinderGeometry(3.0, 3.08, 0.14, 72),',
              '  new THREE.MeshStandardMaterial({',
              '    color: 0x0a1424,',
              '    metalness: 0.9,',
              '    roughness: 0.32,',
              '    emissive: 0x06202e,',
              '    emissiveIntensity: 0.9',
              '  })',
              ');',
              'scene.add(disc);'
            ].join('\n'),
            note: '72 ضلع في الأسطوانة عشان الحرف يبان دايرة ناعمة مش مضلع. الزيادة دي رخيصة (مجسم واحد) وفرقها كبير.'
          },
          {
            title: 'صورة التوهج (كانفس، مفيش ملفات)',
            dir: 'ltr',
            code: [
              'function glowTex() {',
              '  const c = document.createElement("canvas");',
              '  c.width = c.height = 256;',
              '  const g = c.getContext("2d");',
              '  const gr = g.createRadialGradient(128, 128, 2, 128, 128, 126);',
              '  gr.addColorStop(0,    "rgba(255,255,255,1)");',
              '  gr.addColorStop(0.28, "rgba(196,246,255,.62)");',
              '  gr.addColorStop(0.62, "rgba(80,170,235,.20)");',
              '  gr.addColorStop(1,    "rgba(20,60,120,0)");',
              '  g.fillStyle = gr;',
              '  g.fillRect(0, 0, 256, 256);',
              '  return new THREE.CanvasTexture(c);',
              '}'
            ].join('\n'),
            note: 'أي صورة في Three.js ممكن تتبني بالكانفس. كده المشهد مالوش أي ملف خارجي، وبيشتغل أوفلاين.'
          },
          {
            title: 'حلقات الطاولة',
            dir: 'ltr',
            code: [
              '// the table edge',
              'const rim = new THREE.Mesh(',
              '  new THREE.TorusGeometry(3.02, 0.022, 8, 140),',
              '  new THREE.MeshBasicMaterial({',
              '    color: 0x22d3ee, transparent: true,',
              '    blending: THREE.AdditiveBlending, opacity: 0.85',
              '  })',
              ');',
              'rim.rotation.x = -Math.PI / 2;',
              'rim.position.y = 0.09;',
              '',
              '// inner rings spinning at different speeds',
              '[1.05, 1.85, 2.6].forEach((r, i) => {',
              '  const m = new THREE.Mesh(',
              '    new THREE.RingGeometry(r, r + 0.012, 96),',
              '    new THREE.MeshBasicMaterial({',
              '      color: 0x22d3ee, transparent: true,',
              '      blending: THREE.AdditiveBlending,',
              '      side: THREE.DoubleSide, opacity: 0.30 - i * 0.06',
              '    })',
              '  );',
              '  m.rotation.x = -Math.PI / 2;',
              '  m.position.y = 0.092;',
              '  scene.add(m);',
              '});'
            ].join('\n'),
            note: 'RingGeometry بترسم حلقة مسطحة (مش دايرة مليانة). side: DoubleSide عشان تبان من تحت لو الكاميرا نزلت.'
          }
        ]
      },

      /* ============================================================
         ٣) المشاركين
         ============================================================ */
      {
        title: 'المشاركين على دايرة: مثلثات وأسماء بـSprite',
        desc: 'المشاركين قاعدين على دايرة حوالين الطاولة. مكان كل واحد = زاوية. الاسم فوقه مش مجسم: Sprite بيبص على الكاميرا دايمًا عشان يفضل مقروء.',
        time: '٣ أيام',
        tags: ['three.js', 'رياضيات'],
        links: [
          { name: 'Three.js Docs، Sprite', url: 'https://threejs.org/docs/#api/en/objects/Sprite' },
          { name: 'Three.js Docs، CanvasTexture', url: 'https://threejs.org/docs/#api/en/textures/CanvasTexture' },
          { name: 'MDN، Canvas 2D', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial' }
        ],
        explain: {
          lines: [
            'مكان كل مشارك بيتحسب بالجيب والجيب التمام: الإحداثي الأفقي = جا الزاوية × نصف القطر، والعمق = جتا الزاوية × نصف القطر. الزاوية بين كل واحد واللي بعده = ٣٦٠ ÷ عدد المشاركين: ستة مشاركين؟ كل ٦٠ درجة.',
            'بنضيف π ÷ n كإزاحة عشان مفيش حد يقف قصاد الكاميرا بالظبط في أول لقطة — التوزيع يبقى متساوي على الجانبين.',
            'كل مشارك Group: الجسم والرأس والحلقة والاسم. تحريك المجموعة كلها مرة واحدة أسهل بكتير من تحريك أربع مجسمات.',
            'rotation.y = a بيخلي المشارك يبص على مركز الطاولة (لو جسمه متعرّف إنه بيبص على z الموجب). الأسماء Sprite، فمهما لفّيت الكاميرا بتفضل مقروءة.'
          ],
          ex: {
            label: 'التوزيع على الدايرة',
            code: [
              'const R = 2.28;',
              'const n = people.length;',
              '',
              'people.forEach((p, i) => {',
              '  const a = (i / n) * Math.PI * 2 + Math.PI / n;',
              '  p.group.position.set(Math.sin(a) * R, 0, Math.cos(a) * R);',
              '  p.group.rotation.y = a;   // faces the table',
              '});'
            ].join('\n'),
            note: 'لو شلت الإزاحة (Math.PI / n) هتلاقي أول مشارك واقف في نص الكادر بالظبط وسادد المشهد.'
          }
        },
        parts: [
          {
            title: 'جسم المشارك: أسطوانة مفتوحة + رأس',
            dir: 'ltr',
            code: [
              'const mat = new THREE.ShaderMaterial({',
              '  uniforms: {',
              '    uColor:   { value: new THREE.Color(0x22d3ee) },',
              '    uTime:    { value: 0 },',
              '    uScan:    { value: 1 },',
              '    uOpacity: { value: 1 }',
              '  },',
              '  vertexShader, fragmentShader,',
              '  transparent: true,',
              '  depthWrite: false,',
              '  blending: THREE.AdditiveBlending,',
              '  side: THREE.DoubleSide',
              '});',
              '',
              '// open-ended: no caps top or bottom, so it reads as a beam not a box',
              'const body = new THREE.Mesh(',
              '  new THREE.CylinderGeometry(0.30, 0.40, 1.16, 30, 1, true),',
              '  mat',
              ');',
              'body.position.y = 0.72;',
              '',
              'const head = new THREE.Mesh(new THREE.SphereGeometry(0.235, 26, 18), mat);',
              'head.position.y = 1.52;'
            ].join('\n'),
            note: 'آخر بارامتر في CylinderGeometry هو openEnded. true = من غير أغطية، وده اللي بيخلي الشكل «شعاع» مش «علبة».'
          },
          {
            title: 'الاسم: كانفس → Sprite',
            dir: 'ltr',
            code: [
              'function labelTex(person, active) {',
              '  const c = document.createElement("canvas");',
              '  c.width = 384; c.height = 96;',
              '  const g = c.getContext("2d");',
              '',
              '  g.font = "700 27px Cairo, system-ui, sans-serif";',
              '  const w = g.measureText(person.n).width + (active ? 74 : 52);',
              '  const x = (384 - w) / 2, y = 22, h = 52, r = h / 2;',
              '',
              '  // a pill with rounded corners',
              '  g.beginPath();',
              '  g.moveTo(x + r, y);',
              '  g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);',
              '  g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);',
              '  g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);',
              '  g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);',
              '  g.closePath();',
              '  g.fillStyle = active ? "rgba(6,40,32,.92)" : "rgba(8,16,32,.86)";',
              '  g.fill();',
              '  g.strokeStyle = active ? "rgba(52,211,153,.95)" : "rgba(120,180,230,.45)";',
              '  g.lineWidth = 3;',
              '  g.stroke();',
              '',
              '  g.fillStyle = active ? "#d1fae5" : "#dbeafe";',
              '  g.textBaseline = "middle";',
              '  g.fillText(person.n, x + 38, y + h / 2 + 1);',
              '',
              '  return new THREE.CanvasTexture(c);',
              '}',
              '',
              'const label = new THREE.Sprite(new THREE.SpriteMaterial({',
              '  map: labelTex(person, false),',
              '  transparent: true, depthTest: false, depthWrite: false',
              '}));',
              'label.scale.set(1.72, 0.43, 1);',
              'label.position.y = 2.02;',
              'label.renderOrder = 10;'
            ].join('\n'),
            note: 'العربي بيتشكّل صح في Canvas عادي. depthTest: false بيخلي الاسم يظهر فوق أي حاجة قدامه — مقصود، عشان مايتخباش ورا مشارك تاني.'
          },
          {
            title: 'حلقة تحت كل مشارك',
            dir: 'ltr',
            code: [
              'const ring = new THREE.Mesh(',
              '  new THREE.RingGeometry(0.40, 0.52, 40),',
              '  new THREE.MeshBasicMaterial({',
              '    color: 0x22d3ee, transparent: true, opacity: 0.45,',
              '    blending: THREE.AdditiveBlending, side: THREE.DoubleSide',
              '  })',
              ');',
              'ring.rotation.x = -Math.PI / 2;   // lying flat on the table',
              'ring.position.y = 0.096;'
            ].join('\n'),
            note: 'y = 0.096 بالظبط فوق سطح الطاولة (0.085) — أي فرق أكبر بتطلع الحلقة عايمة أو بتتشعبك مع السطح.'
          }
        ]
      },

      /* ============================================================
         ٤) الشيدر
         ============================================================ */
      {
        title: 'شيدر الهولو جرام: fresnel وخطوط مسح',
        desc: 'الشكل الأزرق الشفاف اللي بيلف حوالين المشاركين مش صورة ولا مادة جاهزة: شيدر صغير بيعمل حاجتين — بيلمع على الحواف، وبيقطّع نفسه بخطوط بتتحرك لفوق.',
        time: 'أسبوع',
        tags: ['glsl', 'شيدرز'],
        links: [
          { name: 'The Book of Shaders (مرجع الشيدرز)', url: 'https://thebookofshaders.com/' },
          { name: 'Three.js Docs، ShaderMaterial', url: 'https://threejs.org/docs/#api/en/materials/ShaderMaterial' },
          { name: 'Three.js Examples، webgl_shader', url: 'https://threejs.org/examples/#webgl_shader' }
        ],
        explain: {
          lines: [
            'الشيدر نوعين: vertex (بيتحسب لكل رأس) وfragment (لكل بكسل). الـvertex هنا بيبعت للفراجمنت ٣ حاجات: اتجاه السطح vN، اتجاه الكاميرا vV، ومكان البكسل vP.',
            'اللمعان على الحواف اسمه fresnel، وفكرته بسيطة: قيس قد إيه السطح مايل عن نظر الكاميرا. السطح اللي قصادك مباشرة بيدي صفر، واللي مايل بيدي ١ — فبنلمّع الحواف بس، وده بالظبط شكل الزجاج والهولو.',
            'خطوط المسح: دالة الجيب على ارتفاع الجسم بتعمل تدرج متكرر، ووقت الشيدر بيتحرك كل فريم فالنمط بيطلع لفوق. الرقم ٣٤ في سطر الحساب هو عدد الخطوط، و2.2 هي السرعة — جرب تغيّرهم.',
            'الشفافية مش رقم ثابت: الجزء الأساسي زائد اللمعان، مضروبين في نمط الخطوط وفي تدرج ارتفاع. التدرج ده هو اللي بيخلي الجسم يتلاشى من تحت ويوضح لفوق — زي شعاع مش مربوط بالأرض.',
            'ألوان الشيدر مش بتتأثر بالإضاءة — ده مقصود: الهولو مش بيتظلل، هو مصدر نور.'
          ],
          ex: {
            label: 'الفراجمنت شيدر كامل',
            code: [
              'uniform vec3  uColor;',
              'uniform float uTime;',
              'uniform float uScan;',
              'uniform float uOpacity;',
              'varying vec3 vN; varying vec3 vV; varying vec3 vP;',
              '',
              'void main() {',
              '  float rim  = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);',
              '  float scan = 0.55 + 0.45 * sin(vP.y * 42.0 - uTime * 2.6);',
              '  float grad = smoothstep(-0.65, 0.85, vP.y);',
              '  float a = (0.10 + rim * 0.95) * mix(1.0, scan, uScan) * grad * uOpacity;',
              '  gl_FragColor = vec4(uColor * (0.55 + rim * 1.6), a);',
              '}'
            ].join('\n'),
            note: 'غيّر 2.2 في pow: رقم صغير = لمعان واسع على نص الجسم، رقم كبير = خط رفيع على الحرف بس.'
          }
        },
        parts: [
          {
            title: 'الفيرتكس: تمرير اتجاه السطح والنظر',
            dir: 'ltr',
            code: [
              'varying vec3 vN;',
              'varying vec3 vV;',
              'varying vec3 vP;',
              '',
              'void main() {',
              '  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
              '  vP = position;',
              '  vN = normalize(normalMatrix * normal);',
              '  vV = normalize(-mv.xyz);',
              '  gl_Position = projectionMatrix * mv;',
              '}'
            ].join('\n'),
            note: 'normalMatrix بتحوّل الـnormal لمساحة الكاميرا. من غير normalize() الإضاءة بتطلع غلط على المجسمات المتقاسة.'
          },
          {
            title: 'ليه additive + depthWrite:false',
            dir: 'ltr',
            code: [
              '// a transparent material that writes depth makes layers cut each other',
              'const mat = new THREE.ShaderMaterial({',
              '  vertexShader, fragmentShader,',
              '  transparent: true,',
              '  depthWrite: false,          // do not write to the z-buffer',
              '  blending: THREE.AdditiveBlending,',
              '  side: THREE.DoubleSide      // the cylinder is open: visible from inside and out',
              '});'
            ].join('\n'),
            note: 'دي أكتر حاجة بتوقع الناس: شكل شفاف بحواف سودة أو مربعة = depthWrite لسه true.'
          },
          {
            title: 'تحديث الوقت كل فريم',
            dir: 'ltr',
            code: [
              'const clock = new THREE.Clock();',
              '',
              'function tick() {',
              '  requestAnimationFrame(tick);',
              '  const t = clock.getElapsedTime();',
              '  figures.forEach(f => {',
              '    if (f.grp.visible) f.mat.uniforms.uTime.value = t;',
              '  });',
              '  renderer.render(scene, camera);',
              '}'
            ].join('\n'),
            note: 'uTime مش بيتحدّث لوحده. لو نسيت السطر ده الشيدر هيبان ثابت تمامًا — وده أشهر «الكود مش شغال» في الشيدرز.'
          }
        ]
      },

      /* ============================================================
         ٥) GSAP
         ============================================================ */
      {
        title: 'GSAP: كاميرا بتلف ودخول بالتتابع',
        desc: 'الحركة في المشهد مش بحسابات يدوية كل فريم: GSAP بيلف رقم، والكاميرا بتقرا الرقم ده. نفس الفكرة بتعمل الدوران والتنفّس ودخول المشاركين واحد ورا التاني.',
        time: '٣ أيام',
        tags: ['gsap', 'أنيميشن'],
        links: [
          { name: 'GSAP Docs، to()', url: 'https://gsap.com/docs/v3/GSAP/gsap.to()' },
          { name: 'GSAP Docs، Timeline', url: 'https://gsap.com/docs/v3/GSAP/Timeline/' },
          { name: 'GSAP Docs، stagger', url: 'https://gsap.com/docs/v3/GSAP/gsap.from()' }
        ],
        explain: {
          lines: [
            'GSAP بيحرّك أرقام في كائنات عادية، مش خصائص CSS بس: بنطلب منه يلف قيمة واحدة من صفر لـ٢π بلا نهاية، والكاميرا بتحسب مكانها من مجموع زاوية السحب وزاوية الدوران.',
            'الفصل ده مهم: السحب بالماوس بيغيّر rig.az، والدوران التلقائي بيغيّر orb.v. الاتنين بيشتغلوا مع بعض من غير ما يلغوا بعض.',
            'timeScale(2) بيخلي كل حاجة أسرع مرتين، وtimeScale(0) بيوقف. ده أرخص من إنك تعمل نسخة تانية من الأنيميشن لكل سرعة.',
            'stagger: 0.09 بيدي كل عنصر في المصفوفة تأخير بسيط عن اللي قبله — الفرق بين «كلهم طلعوا» و«دخلوا واحد ورا التاني».',
            'yoyo + repeat: -1 = روح وارجع للأبد. وease بيحدد شكل الحركة: sine.inOut هادي، back.out بيرتد شوية في الآخر.'
          ],
          ex: {
            label: 'الدوران + التنفّس + الدخول',
            code: [
              'const orb = { v: 0 };',
              'const orbit = gsap.to(orb, { v: Math.PI * 2, duration: 36, ease: "none", repeat: -1 });',
              '',
              'gsap.to(rig, { bob: 0.26, duration: 5.2, yoyo: true, repeat: -1, ease: "sine.inOut" });',
              '',
              'gsap.to(rig, { dist: 8.8, duration: 1.7, ease: "power3.out" });   // the camera dollies in',
              'gsap.from(bodies.map(f => f.scale), {',
              '  x: 0.01, y: 0.01, z: 0.01,',
              '  duration: 0.85, ease: "back.out(1.6)", stagger: 0.09, delay: 0.25',
              '});',
              '',
              'orbit.timeScale(1.4);   // the whole speed comes from one number'
            ].join('\n'),
            note: 'gsap.from معناه: ابدأ من القيم دي وارجع للقيمة الأصلية. مش محتاج تحفظ القيمة الأصلية بنفسك.'
          }
        },
        parts: [
          {
            title: 'الكاميرا = rig + orb',
            dir: 'ltr',
            code: [
              'const rig = { az: 0.7, pol: 1.04, dist: 8.8, ty: 0.95, bob: 0 };',
              'const orb = { v: 0 };',
              '',
              'function updateCamera() {',
              '  const a = rig.az + orb.v;               // drag + auto orbit',
              '  const r = Math.sin(rig.pol) * rig.dist;',
              '  camera.position.set(',
              '    Math.sin(a) * r,',
              '    Math.cos(rig.pol) * rig.dist + rig.bob,',
              '    Math.cos(a) * r',
              '  );',
              '  camera.lookAt(0, rig.ty, 0);',
              '}'
            ].join('\n'),
            note: 'لو حرّكت rig.az بـGSAP مباشرة، أول ما تسحب بالماوس الأنيميشن هيرجع يكتب فوق السحب وتبقى الحركة بتتنطط.'
          },
          {
            title: 'السحب والزوم من غير ما يخربوا الدوران',
            dir: 'ltr',
            code: [
              'const drag = { on: false, x: 0, y: 0, moved: 0 };',
              '',
              'el.addEventListener("pointerdown", e => {',
              '  drag.on = true; drag.x = e.clientX; drag.y = e.clientY; drag.moved = 0;',
              '  orbit.pause();                       // the auto orbit waits',
              '});',
              '',
              'el.addEventListener("pointermove", e => {',
              '  if (!drag.on) return;',
              '  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;',
              '  drag.x = e.clientX; drag.y = e.clientY;',
              '  drag.moved += Math.abs(dx) + Math.abs(dy);',
              '  rig.az -= dx * 0.0065;',
              '  rig.pol = Math.max(0.42, Math.min(1.34, rig.pol + dy * 0.0042));',
              '});',
              '',
              'el.addEventListener("pointerup", () => { drag.on = false; orbit.resume(); });',
              '',
              'el.addEventListener("wheel", e => {',
              '  e.preventDefault();',
              '  rig.dist = Math.max(5, Math.min(15, rig.dist + (e.deltaY > 0 ? 0.5 : -0.5)));',
              '}, { passive: false });'
            ].join('\n'),
            note: 'clamp على pol (0.42 → 1.34) بيمنع الكاميرا إنها تعدّي فوق الطاولة أو تنزل تحت الأرضية.'
          },
          {
            title: 'احترام تقليل الحركة',
            dir: 'ltr',
            code: [
              'const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;',
              '',
              'const orbit = gsap.to(orb, { v: Math.PI * 2, duration: 36, ease: "none", repeat: -1 });',
              'if (reduce) orbit.pause();     // we pause it, we do not delete it',
              '',
              '// and on entrance:',
              'if (reduce) { layout(); } else { entrance(); }'
            ].join('\n'),
            note: 'ده مش اختيار جمالي: ناس كتير بيتعبوا من الحركة المستمرة، ونظام التشغيل بيقولك إنهم طالبين تقليلها.'
          }
        ]
      },

      /* ============================================================
         ٦) اللمسات الأخيرة
         ============================================================ */
      {
        title: 'اللمسات الأخيرة: أداء، اختيار بالماوس، ولقطة PNG',
        desc: 'المشهد شغال، بس لسه محتاج يتصرف صح: ماياكلش بطارية وهو مش ظاهر، يعرف إيدك اختارت مين، ويطلع صورة لو حبيت. دي الحاجات اللي بتفرّق بين «ديمو» و«أداة».',
        time: '٣ أيام',
        tags: ['three.js', 'أداء'],
        links: [
          { name: 'Three.js Docs، Raycaster', url: 'https://threejs.org/docs/#api/en/core/Raycaster' },
          { name: 'MDN، IntersectionObserver', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API' },
          { name: 'أداة «هولو كول» جوه VoltHub', url: '#/f/programming/tools/holocall' }
        ],
        explain: {
          lines: [
            'الاختيار بالماوس: نقطة الماوس بتتحوّل لإحداثيات الجهاز من سالب واحد لموجب واحد، وبعدين بيتطلق شعاع من الكاميرا. أول مجسم بيقابله الشعاع هو اللي اتضغط عليه — نفس فكرة الضغط على مشارك في المشهد.',
            'الأداء: رسم ٦٠ فريم في الثانية على شاشة مش ظاهرة شغل ضايع. بنوقف الرسم لما التاب يتقفل أو الأداة تخرج من الشاشة.',
            'الصورة: كانفس WebGL بيتقرا بـtoDataURL بس لو preserveDrawingBuffer: true، وإلا الصورة بتطلع سودة لأن المتصفح بيفضي البافر بعد الرسم.',
            'التنظيف: كل مجسم ومادة بتاخد ذاكرة على كرت الشاشة. لما الأداة تتقفل لازم dispose() — وإلا كل فتح وقفل بيسيب وراه ذاكرة مش مستردة.'
          ],
          ex: {
            label: 'الاختيار بالماوس',
            code: [
              'const ray = new THREE.Raycaster();',
              'const ndc = new THREE.Vector2();',
              '',
              'function pick(e) {',
              '  const r = el.getBoundingClientRect();',
              '  ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1;',
              '  ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;',
              '  ray.setFromCamera(ndc, camera);',
              '',
              '  const hit = ray.intersectObjects(visibleGroups, true)[0];',
              '  if (hit) setSpeaker(hit.object.userData.idx);',
              '}'
            ].join('\n'),
            note: 'لاحظ إن y بالسالب: إحداثيات الماوس بتبدأ من فوق، وإحداثيات الشيدر من تحت.'
          }
        },
        parts: [
          {
            title: 'ما ترسمش وإنت مش ظاهر',
            dir: 'ltr',
            code: [
              'let visible = true;',
              '',
              'new IntersectionObserver(([e]) => {',
              '  visible = e.isIntersecting;',
              '}, { threshold: 0.05 }).observe(host);',
              '',
              'function tick() {',
              '  requestAnimationFrame(tick);',
              '  if (!visible || document.hidden) return;   // no drawing',
              '  renderer.render(scene, camera);',
              '}'
            ].join('\n'),
            note: 'الأداة بتفتح في شيت جوه الصفحة، فـIntersectionObserver بيقولك بدقة امتى الشيت اتقفل.'
          },
          {
            title: 'لقطة PNG',
            dir: 'ltr',
            code: [
              'const renderer = new THREE.WebGLRenderer({',
              '  antialias: true,',
              '  preserveDrawingBuffer: true    // without it toDataURL returns a black image',
              '});',
              '',
              'function snapshot() {',
              '  updateCamera();',
              '  renderer.render(scene, camera);',
              '  return renderer.domElement.toDataURL("image/png");',
              '}',
              '',
              'const a = document.createElement("a");',
              'a.href = snapshot();',
              'a.download = "volthub-holo-call.png";',
              'a.click();'
            ].join('\n'),
            note: 'preserveDrawingBuffer بياخد شوية أداء. لو مش محتاج لقطات، شيله.'
          },
          {
            title: 'تنظيف الذاكرة',
            dir: 'ltr',
            code: [
              'function dispose() {',
              '  cancelAnimationFrame(raf);',
              '  gsap.killTweensOf([rig, orb]);',
              '  scene.traverse(o => {',
              '    if (o.geometry) o.geometry.dispose();',
              '    if (o.material) {',
              '      const ms = Array.isArray(o.material) ? o.material : [o.material];',
              '      ms.forEach(m => { if (m.map) m.map.dispose(); m.dispose(); });',
              '    }',
              '  });',
              '  renderer.dispose();',
              '}'
            ].join('\n'),
            note: 'ثلاثة حاجات بتتنسي: textures (m.map)، والأنيميشنز الشغالة، والـrAF. أي واحدة تتنسي بتفضل بتاكل في الذاكرة.'
          },
          {
            title: 'اختبر نفسك',
            dir: 'ltr',
            code: [
              '// 1) open the tool: every figure should sit 2.28 from the centre',
              '// 2) click a figure: its colour turns green and the label follows',
              '// 3) drop the count to 3: the ring recalculates every 120 degrees',
              '// 4) remove depthWrite:false from the holo material: edges break up',
              '// 5) hide the tab and watch the GPU: drawing must stop'
            ].join('\n'),
            note: 'ده تشيك ليست تجربه بنفسك: ١) افتح الأداة — كل مشارك على مسافة ٢٫٢٨ من المركز. ٢) اضغط على مشارك — لونه يبقى أخضر واسمه يتلوّن. ٣) قلّل العدد لـ٣ — التوزيع يعيد حساب نفسه كل ١٢٠°. ٤) شيل depthWrite:false من مادة الهولو — الحواف تبان متقطعة. ٥) اقفل التاب وشوف الـGPU — الرسم المفروض يقف. لو كل دي شغالة، تبقى فهمت المشهد مش نسخته، والامتحان تحت بيقيس ده.'
          }
        ]
      }
    ]
  };

  var f = null;
  for (var i = 0; i < D.fields.length; i++) {
    if (D.fields[i] && D.fields[i].id === FIELD) { f = D.fields[i]; break; }
  }
  if (!f) return;

  /* مفيش تكرار: لو المرحلة موجودة أصلًا، منضيفهاش تاني */
  var exists = (f.phases || []).some(function (p) { return p && p.title === PHASE_TITLE; });
  if (!exists) {
    var start = (f.phases || []).length;
    stamp(FIELD, [PHASE], start, 'x');
    f.phases = (f.phases || []).concat([PHASE]);
  }

  /* الأداة تظهر في تاب «أدوات» جوه نفس المجال */
  f.tools = f.tools || [];
  if (f.tools.indexOf('holocall') === -1) f.tools.push('holocall');
})();
