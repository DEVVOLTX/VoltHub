/* VoltHub — شهادة A4 (بالعرض): بتملا الشهادة من بيانات السجل وبتظبط المقاس.
   البيانات بتيجي من js/cert.js (نفس مصدر صفحة /cert)، والـQR بيتولد محليًا. */
(function () {
  'use strict';

  /* أسماء المجالات بالإنجليزي — بالمفتاح اللي في VoltCert.fieldIndex */
  var FIELD_EN = {
    programming: 'Programming', cyber: 'Cybersecurity', ai: 'Artificial Intelligence',
    networks: 'Computer Networks', vibe: 'Vibe Coding', ml: 'Machine Learning',
    ctf: 'CTF Competitions', backend: 'Backend Development', apidesign: 'API Design',
    sysdesign: 'System Design', devops: 'DevOps', seo: 'SEO',
    engineer: 'The Engineer', doctor: 'The Doctor', farmer: 'The Farmer',
    employee: 'The Employee', student: 'The Student', plumber: 'The Plumber',
    carpenter: 'The Carpenter', merchant: 'The Merchant',
    'eng-civil': 'Civil Engineering', 'eng-mech': 'Mechanical Engineering',
    'eng-elec': 'Electrical Engineering', 'eng-chem': 'Chemical Engineering',
    'eng-arch': 'Architecture', 'eng-ind': 'Industrial Engineering',
    'eng-mecha': 'Mechatronics & Robotics', 'eng-aero': 'Aerospace Engineering',
    'eng-petr': 'Petroleum & Mining Engineering', 'eng-env': 'Environmental & Water Engineering',
    'eng-bio': 'Biomedical Engineering', 'eng-mat': 'Materials Engineering & Welding',
    'med-internal': 'Internal Medicine', 'med-surg': 'General Surgery', 'med-peds': 'Pediatrics',
    'med-obgyn': 'Obstetrics & Gynecology', 'med-ortho': 'Orthopedics',
    'med-eye-ent': 'Ophthalmology & ENT', 'med-neuro-psych': 'Neurology & Psychiatry',
    'med-derm': 'Dermatology & Aesthetics', 'med-rad-path': 'Radiology, Labs & Pathology',
    'med-anes-er': 'Anesthesia, ICU & Emergency', 'med-family': 'Family Medicine & Public Health',
    'med-allied': 'Allied Health', fitness: 'Fitness & Training', graphic: 'Graphic Design',
    motion: 'Motion Graphics', editing: 'Video Editing', photoedit: 'Photo & Video Editing',
    drawing: 'Drawing & Coloring', cooking: 'Cooking', business: 'Business Administration',
    islam: 'Islamic Studies', games: 'Video Games', anime: 'Anime & Manga', art3d: '2D & 3D Art',
    music: 'Music Production', office: 'Office & Productivity', sport: 'Sports',
    skills: 'Life Skills', languages: 'Human Languages', law: 'Law & Legal Practice',
    photography: 'Photography & Videography', marketing: 'Digital Marketing & Entrepreneurship',
    writing: 'Writing & Journalism', aviation: 'Aviation & Piloting',
    tailoring: 'Tailoring & Fashion', fitpro: 'Fitness Coaching & Nutrition',
    langs: 'Programming Languages', uiux: 'UI/UX Design', data: 'Data Analysis',
    freelance: 'Freelancing', softskills: 'Soft Skills', automation: 'Automation',
    teacher: 'Teaching', prompt: 'Prompt Engineering', visual: 'Visual Design',
    algs: 'Algorithms & Data Structures', mobile: 'Mobile Development',
    os: 'Operating System Basics', bugbounty: 'Bug Bounty', opensource: 'Open Source',
    nextjs: 'Next.js', laravel: 'Laravel', aidev: 'AI in Development', linkedin: 'LinkedIn',
    claude: 'Claude', german: 'German', spanish: 'Spanish', computerbasics: 'Computer Basics',
    dialects: 'Arabic Dialects', english: 'English', crm: 'CRM Systems', cloud: 'Cloud Computing',
    qa: 'Software Testing', accounting: 'Accounting & Finance', pm: 'Project Management',
    electrician: 'Electrical Work', sales: 'Sales & Customer Service',
    product: 'Digital Product Management', iot: 'IoT & Embedded Systems',
    psychology: 'Psychology', science: 'Science & Math',
    admissions: 'University Admissions & Research', hr: 'Human Resources',
    translation: 'Translation', ecommerce: 'E-Commerce', solar: 'Renewable Energy',
    automech: 'Auto Mechanics & Maintenance', hvac: 'HVAC & Refrigeration',
    interior: 'Interior Design', hospitality: 'Tourism & Hospitality',
    fashion: 'Fashion Design', beauty: 'Barbering & Beauty', welding: 'Welding & Metalwork',
    hse: 'Occupational Health & Safety', blockchain: 'Blockchain & Smart Contracts',
    logistics: 'Logistics & Supply Chain', 'med-dentistry': 'Dentistry',
    'med-physio': 'Physiotherapy', 'med-vet': 'Veterinary Medicine',
    print3d: '3D Printing', raspberry: 'Raspberry Pi & Edge AI',
    phonerepair: 'Phone & Laptop Repair', drones: 'Drones', databases: 'Databases'
  };

  /* أسماء وحدات شائعة بالإنجليزي (اللغات وأسماء إنجليزي أصلًا) */
  var UNIT_EN = {
    'بايثون': 'Python', 'جافا سكريبت': 'JavaScript', 'جافاسكريبت': 'JavaScript',
    'تايب سكريبت': 'TypeScript', 'سي شارب': 'C#', 'سي بلس بلس': 'C++',
    'البرمجة': 'Programming', 'الأمن السيبراني': 'Cybersecurity',
    'المسار كامل': 'Full Track'
  };

  function txt(id, val) {
    var el = document.getElementById(id);
    if (el) el.textContent = val == null ? '' : String(val);
    return el;
  }

  function isLatin(s) { return /[A-Za-z]/.test(s) && !/[\u0600-\u06FF]/.test(s); }

  /* رقم التحقق: VH-CERT-YYYYMMDD-XXXXXX. لو الكود نفسه بالشكل ده بيظهر زي ما هو،
     وإلا بنبنيه من تاريخ الإصدار + الكود، والكود الحقيقي بيظهر في اللينك والـQR. */
  function verifyId(rec) {
    var code = String(rec.id || rec.code || '').toUpperCase().replace(/[^A-Z0-9-]/g, '');
    if (/^VH-CERT-\d{8}-[A-Z0-9]{4,8}$/.test(code)) return code;
    var d = String(rec.iso || '').replace(/[^0-9]/g, '').slice(0, 8);
    var tail = code.replace(/-/g, '').slice(0, 6) || '000000';
    return 'VH-CERT-' + (d || '00000000') + '-' + tail;
  }

  function unitEn(rec) {
    var d = window.VoltCert.describe(rec);
    var unit = String(rec.unit || '');
    if (isLatin(unit)) return unit;
    var direct = UNIT_EN[unit.trim()];
    if (direct) return direct;
    var base = FIELD_EN[d.fieldId] || '';
    if (!base) {
      var hit = window.VoltCert.resolveField(d.field);
      if (hit) base = FIELD_EN[hit[0]] || '';
    }
    if (!base) base = 'VoltHub Track';
    var stage = d.index && d.total ? 'Stage ' + d.index + ' of ' + d.total : '';
    if (String(rec.type) === 'stage') return stage ? base + ' — ' + stage : base;
    if (String(rec.type) === 'track') return base + ' — Full Track';
    if (String(rec.type) === 'field') return base + ' — Full Field';
    return base;
  }

  function fill(rec) {
    if (!rec) return;
    var V = window.VoltCert;
    var d = V.describe(rec);

    txt('holder', rec.name);
    txt('holderLat', rec.latin || '');
    txt('unitAr', rec.unit);
    txt('unitEn', unitEn(rec));
    txt('unitSub', rec.sub || '');

    var iso = rec.iso || '';
    txt('dateEn', rec.date || V.fmtDate(iso));
    txt('dateAr', rec.dateAr || V.fmtDateAr(iso));

    txt('verifId', verifyId(rec));
    var url = rec.verifyUrl || V.verifyUrl(rec.id);
    txt('verifUrl', String(url).replace(/^https?:\/\//, ''));
    var qrEl = document.getElementById('qr');
    if (qrEl) qrEl.innerHTML = V.qrSvg(url, 96, '#14102b', '#ffffff');

    var lat = document.getElementById('holderLat');
    if (lat && !rec.latin) lat.style.display = 'none';

    var name = document.getElementById('holder');
    if (name && String(rec.name || '').length > 26) name.style.fontSize = '27pt';

    document.title = V.titleOf(rec) + ' — VoltHub';
  }

  /* الأسماء والمجالات الطويلة: بنصغّر الخط لحد ما كل حاجة تدخل جوه الورقة */
  function autoFitText() {
    var name = document.getElementById('holder');
    var bandAr = document.getElementById('unitAr');
    var bandEn = document.getElementById('unitEn');
    var foot = document.querySelector('.vh-foot');
    var legal = document.querySelector('.vh-legal');
    if (!foot || !legal) return;
    if (name) name.style.fontSize = '';
    if (bandAr) bandAr.style.fontSize = '';
    if (bandEn) bandEn.style.fontSize = '';
    function spills() {
      /* 1.6mm تقريبًا فاصل أمان بين آخر عنصر والشريط الصغير تحت الإطار */
      return foot.getBoundingClientRect().bottom > legal.getBoundingClientRect().top - 6;
    }
    var s;
    for (s = 30; s >= 20 && spills(); s -= 1) { if (name) name.style.fontSize = s + 'pt'; }
    for (s = 20; s >= 14 && spills(); s -= 1) { if (bandAr) bandAr.style.fontSize = s + 'pt'; }
    for (s = 10; s >= 8 && spills(); s -= 1) { if (bandEn) bandEn.style.fontSize = s + 'pt'; }
  }

  /* ---------- المقاس: الورقة بتصغر على الشاشة وبتفضل A4 في الطباعة ---------- */
  var fitEl = document.getElementById('fit');
  var sheet = document.getElementById('sheet');
  function fit() {
    if (!sheet || !fitEl) return;
    fitEl.classList.remove('is-fitted');
    sheet.style.transform = 'none';
    autoFitText();
    var w = sheet.offsetWidth || 1123;
    var h = sheet.offsetHeight || 794;
    var avail = fitEl.clientWidth || document.documentElement.clientWidth;
    var s = Math.min(1, avail / w);
    fitEl.classList.add('is-fitted');
    sheet.style.transform = 'translateX(-50%) scale(' + s + ')';
    fitEl.style.height = Math.round(h * s) + 'px';
  }

  var printBtn = document.getElementById('printBtn');
  if (printBtn) printBtn.addEventListener('click', function () { window.print(); });

  /* تنزيل الشهادة كصورة PNG من نفس الورقة اللي على الشاشة (js/cert-a4-png.js) */
  var pngBtn = document.getElementById('pngBtn');
  if (pngBtn) pngBtn.addEventListener('click', function () {
    var label = pngBtn.textContent;
    if (!window.VoltCertA4 || !window.VoltCertA4.downloadPNG) { window.print(); return; }
    pngBtn.disabled = true;
    pngBtn.textContent = 'بنجهّز الصورة…';
    window.VoltCertA4.downloadPNG(2.6, 'volthub-certificate-' + (code || 'sample') + '.png')
      .then(function () { pngBtn.textContent = 'اتنزلت ✓'; })
      .catch(function () { pngBtn.textContent = 'حصلت مشكلة'; })
      .then(function () {
        setTimeout(function () { pngBtn.disabled = false; pngBtn.textContent = label; }, 2200);
      });
  });

  window.addEventListener('resize', fit);
  window.addEventListener('beforeprint', function () { sheet.style.transform = 'none'; fitEl.style.height = 'auto'; });
  window.addEventListener('afterprint', fit);

  /* ---------- البيانات: كود من اللينك، وإلا النموذج المكتوب في الصفحة ---------- */
  var SAMPLE = {
    id: 'K7M4Q9',
    name: 'أحمد محمود فتحي',
    latin: 'AHMED MAHMOUD FATHY',
    type: 'stage',
    unit: 'أمن تطبيقات الويب',
    sub: 'مسار الأمن السيبراني · المرحلة 3 من 5',
    date: '22 Dec 2026',
    dateAr: '22 ديسمبر 2026',
    iso: '2026-12-22',
    fieldId: 'cyber',
    stageIndex: 3,
    stagesTotal: 5
  };

  var params = new URLSearchParams(location.search);
  /* جوه صفحة التحقق (/v/CODE): الشهادة بس، من غير شريط الأدوات */
  if (params.get('embed') === '1') document.body.classList.add('vh-embed');
  var code = V_normalize(params.get('code') || (location.hash || '').replace(/^#/, ''));
  function V_normalize(c) {
    return window.VoltCert ? window.VoltCert.normalizeCode(c) : String(c || '').toUpperCase().replace(/[^A-Z0-9-]/g, '');
  }

  /* الشهادة الحقيقية: بنخفي كلام المعاينة */
  function markReal(rec) {
    document.body.classList.add('is-real');
    var note = document.querySelector('.vh-cp-note');
    var hint = document.querySelector('.vh-cp-hint');
    if (note) note.hidden = true;
    if (hint) hint.hidden = true;
    var t = document.getElementById('titleText');
    if (t) t.textContent = 'شهادة إتمام VoltHub · ' + (rec.unit || '');
    var sub = document.getElementById('subText');
    if (sub) sub.textContent = 'اضغط اطبع / احفظ PDF — نفس الشكل بالظبط على الورق.';
    wireActions(rec);
  }

  /* زرارين بيظهروا بس لما تكون الشهادة حقيقية (مش نموذج المعاينة):
     «أضفها على LinkedIn» و«صفحة التحقق». اللينك الأول هو فورم لينكدإن الرسمي
     اللي js/cert.js بيبنيه من بيانات الشهادة نفسها. */
  function wireActions(rec) {
    if (!rec) return;
    var li = document.getElementById('liBtn');
    var url = rec.linkedin_url || (window.VoltCert && window.VoltCert.linkedInUrl ? window.VoltCert.linkedInUrl(rec) : '');
    if (li && url) { li.href = url; li.hidden = false; }
    var vb = document.getElementById('verifyBtn');
    if (vb) {
      vb.href = rec.verifyUrl || (window.VoltCert ? window.VoltCert.verifyUrl(rec.id) : '/v/' + encodeURIComponent(rec.id || ''));
      vb.hidden = false;
    }
  }

  /* السجل اللي صفحة التحقق (/v/CODE) جابته من السيرفر — بناخده من sessionStorage
     بدل ما نعمل طلب تاني لنفس الشهادة. لو مش موجود أو قديم، بنقرا عادي. */
  function handoff(wantCode) {
    try {
      var raw = sessionStorage.getItem('volthub.cert.handoff.v1');
      if (!raw) return null;
      var h = JSON.parse(raw);
      if (!h || !h.r || !h.at) return null;
      if (Date.now() - Number(h.at) > 5 * 60 * 1000) return null;
      if (String(h.code || '').toUpperCase() !== String(wantCode || '').toUpperCase()) return null;
      return h.r;
    } catch (e) { return null; }
  }

  /* الكود مش موجود: مبنعرضش شهادة نموذج باسم حد تاني — بنقول الحقيقة وبنعرض البدائل */
  function showMissing() {
    var stage = document.querySelector('.vh-cp-stage');
    var note = document.querySelector('.vh-cp-note');
    var hint = document.querySelector('.vh-cp-hint');
    if (hint) hint.hidden = true;
    if (note) note.hidden = true;
    var pb = document.getElementById('printBtn');
    if (pb) pb.hidden = true;
    var sub = document.getElementById('subText');
    if (sub) sub.textContent = 'مفيش شهادة بالكود ده، فمفيش حاجة تتطبع.';
    if (!stage) return;
    stage.innerHTML =
      '<div class="vh-cp-miss">' +
        '<b>الكود <span dir="ltr">' + code + '</span> مش مسجّل في سجل شهادات VoltHub</b>' +
        '<p>اتأكد من الكود زي ما هو مكتوب على الشهادة. لو الكود صح والشهادة لسه جديدة، جرّب تحدّث الصفحة بعد شوية.</p>' +
        '<div class="vh-cp-miss-row">' +
          '<a class="vh-cp-btn primary" href="/pages/certificate?code=' + encodeURIComponent(code) + '">جرّب تاني</a>' +
          '<a class="vh-cp-btn" href="/v/' + encodeURIComponent(code) + '">صفحة التحقق</a>' +
          '<a class="vh-cp-btn" href="/pages/request">اطلب شهادتك</a>' +
        '</div>' +
      '</div>';
  }

  fill(SAMPLE);
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  if (code && window.VoltCert) {
    var pre = handoff(code);
    var recPre = pre ? window.VoltCert.fromRecord(pre) : null;
    if (recPre) {
      /* الصفحة اتفتحت من /v/CODE: السجل جاهز، مفيش طلب شبكة تاني */
      fill(recPre);
      fit();
      markReal(recPre);
    } else {
      window.VoltCert.lookupAsync(code, function (rec) {
        if (rec) { fill(rec); fit(); markReal(rec); }
        else { showMissing(); }
      });
    }
  }

  window.VoltCertA4 = { fill: fill, fit: fit, verifyId: verifyId, unitEn: unitEn, FIELD_EN: FIELD_EN };
})();
