/* ============================================================
   VoltHub — tools-extra.js
   أدوات زيادة: حاسبة قوانين الفيزياء، الأرقام العلمية والبادئات،
   حاسبة pH، JSON ← TypeScript، معاينة Markdown، مولّد slug،
   تصغير HTML/CSS/JS، قص وتدوير صورة.

   كلها client-side، صفر مكتبات خارجية.
   ============================================================ */
(function () {
  'use strict';

  var T = window.VOLTHUB_TOOLS;
  if (!T || !T.meta || typeof T.mount !== 'function') return;

  function el(html) {
    var t = document.createElement('template');
    t.innerHTML = String(html).trim();
    return t.content.firstElementChild;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function num(v) { var n = parseFloat(String(v).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })); return isFinite(n) ? n : NaN; }
  function nice(n) {
    if (!isFinite(n)) return '—';
    var a = Math.abs(n);
    if (a !== 0 && (a < 0.001 || a >= 1e7)) return n.toExponential(3).replace('e', ' × 10^');
    return String(Math.round(n * 1e6) / 1e6);
  }

  var toastTimer = null;
  function toast(msg) {
    var t = document.querySelector('.ft-toast');
    if (!t) { t = document.createElement('div'); t.className = 'ft-toast'; document.body.appendChild(t); }
    t.textContent = msg;
    requestAnimationFrame(function () { t.classList.add('on'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('on'); }, 2200);
  }

  function ensureCSS() {
    if (document.getElementById('ftCSS')) return;
    var css = '' +
      '.ft{display:grid;gap:12px;font-family:inherit}' +
      '.ft-card{background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.1);border-radius:14px;padding:12px}' +
      '.ft-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}' +
      '.ft-lab{font-size:.78rem;opacity:.75;margin-bottom:6px;display:block}' +
      '.ft-in,.ft-sel{font:inherit;font-size:.85rem;padding:9px 12px;border-radius:11px;border:1px solid rgba(255,255,255,.16);background:rgba(0,0,0,.28);color:inherit;min-width:0}' +
      '.ft-in{width:100%}' +
      '.ft-ta{width:100%;min-height:150px;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.82rem;line-height:1.7;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:rgba(0,0,0,.3);color:inherit;resize:vertical}' +
      '.ft-btn{font:inherit;font-size:.86rem;font-weight:700;padding:10px 18px;border-radius:12px;border:0;cursor:pointer;background:linear-gradient(135deg,#7c3aed,#a855f7);color:#fff}' +
      '.ft-btn.ghost{background:transparent;border:1px solid rgba(255,255,255,.2);color:inherit;font-weight:600}' +
      '.ft-btn.sm{font-size:.78rem;padding:7px 12px}' +
      '.ft-msg{font-size:.8rem;line-height:1.7;padding:9px 12px;border-radius:11px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1)}' +
      '.ft-msg.err{background:rgba(255,80,80,.1);border-color:rgba(255,80,80,.3);color:#ffb4b4}' +
      '.ft-msg.ok{background:rgba(60,220,140,.1);border-color:rgba(60,220,140,.3);color:#8ef0bd}' +
      '.ft-toast{position:fixed;inset-inline:0;bottom:22px;margin:auto;width:max-content;max-width:88vw;background:#1b1230;color:#fff;border:1px solid rgba(168,85,247,.5);padding:10px 18px;border-radius:99px;font-size:.82rem;opacity:0;transform:translateY(8px);transition:.22s;pointer-events:none;z-index:9999}' +
      '.ft-toast.on{opacity:1;transform:none}' +
      '.ft-big{font-size:1.5rem;font-weight:800;letter-spacing:-.5px}' +
      '.ft-kv{display:flex;justify-content:space-between;font-size:.82rem;padding:5px 0;border-bottom:1px solid rgba(255,255,255,.07)}' +
      '.ft-hint{font-size:.74rem;opacity:.62;line-height:1.7}' +
      '.ft-grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
      '.ft-pre{white-space:pre-wrap;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.78rem;line-height:1.6;background:rgba(0,0,0,.32);border:1px solid rgba(255,255,255,.1);border-radius:11px;padding:11px;max-height:340px;overflow:auto;direction:ltr;text-align:left}' +
      '.ft-md{line-height:1.85;font-size:.9rem}' +
      '.ft-md h1,.ft-md h2,.ft-md h3{margin:.7em 0 .35em;line-height:1.35}' +
      '.ft-md h1{font-size:1.3rem}.ft-md h2{font-size:1.12rem}.ft-md h3{font-size:1rem}' +
      '.ft-md code{background:rgba(168,85,247,.16);padding:1px 5px;border-radius:5px;font-family:ui-monospace,monospace;font-size:.85em;direction:ltr;display:inline-block}' +
      '.ft-md pre{background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.1);border-radius:10px;padding:10px;overflow:auto;direction:ltr;text-align:left}' +
      '.ft-md pre code{background:none;padding:0;display:block}' +
      '.ft-md blockquote{margin:.6em 0;padding:.2em 12px;border-inline-start:3px solid rgba(168,85,247,.6);opacity:.85}' +
      '.ft-md ul,.ft-md ol{padding-inline-start:22px;margin:.4em 0}' +
      '.ft-md a{color:#c084fc}' +
      '.ft-md hr{border:0;border-top:1px solid rgba(255,255,255,.14);margin:1em 0}';
    var st = document.createElement('style');
    st.id = 'ftCSS';
    st.textContent = css;
    document.head.appendChild(st);
  }
  function shell(root, inner) {
    ensureCSS();
    root.appendChild(el('<div class="ft">' + inner + '</div>'));
    return root.querySelector('.ft');
  }
  function fail(box, e) {
    var m = box.querySelector('.ft-msg.err') || el('<div class="ft-msg err"></div>');
    m.textContent = (e && e.message) ? e.message : String(e);
    box.insertBefore(m, box.firstChild);
  }

  /* ============================================================
     ١) حاسبة قوانين الفيزياء   (id: physcalc)
     ============================================================ */
  var LAWS = {
    speed: { name: 'السرعة المتوسطة', f: 'v = d ÷ t', vars: [['d', 'المسافة', 'م'], ['t', 'الزمن', 'ث']], out: ['v', 'السرعة', 'م/ث'], calc: function (v) { return v.d / v.t; } },
    accel: { name: 'العجلة', f: 'a = (v − u) ÷ t', vars: [['v', 'السرعة النهائية', 'م/ث'], ['u', 'السرعة الابتدائية', 'م/ث'], ['t', 'الزمن', 'ث']], out: ['a', 'العجلة', 'م/ث²'], calc: function (v) { return (v.v - v.u) / v.t; } },
    force: { name: 'قانون نيوتن الثاني', f: 'F = m × a', vars: [['m', 'الكتلة', 'كجم'], ['a', 'العجلة', 'م/ث²']], out: ['F', 'القوة', 'نيوتن'], calc: function (v) { return v.m * v.a; } },
    weight: { name: 'الوزن', f: 'W = m × g', vars: [['m', 'الكتلة', 'كجم'], ['g', 'عجلة الجاذبية', 'م/ث²']], out: ['W', 'الوزن', 'نيوتن'], calc: function (v) { return v.m * v.g; }, defaults: { g: 9.8 } },
    ke: { name: 'طاقة الحركة', f: 'KE = ½ × m × v²', vars: [['m', 'الكتلة', 'كجم'], ['v', 'السرعة', 'م/ث']], out: ['KE', 'طاقة الحركة', 'جول'], calc: function (v) { return 0.5 * v.m * v.v * v.v; } },
    pe: { name: 'طاقة الوضع', f: 'PE = m × g × h', vars: [['m', 'الكتلة', 'كجم'], ['g', 'عجلة الجاذبية', 'م/ث²'], ['h', 'الارتفاع', 'م']], out: ['PE', 'طاقة الوضع', 'جول'], calc: function (v) { return v.m * v.g * v.h; }, defaults: { g: 9.8 } },
    power: { name: 'القدرة', f: 'P = W ÷ t', vars: [['W', 'الشغل', 'جول'], ['t', 'الزمن', 'ث']], out: ['P', 'القدرة', 'وات'], calc: function (v) { return v.W / v.t; } },
    ohm: { name: 'قانون أوم', f: 'V = I × R', vars: [['I', 'شدة التيار', 'أمبير'], ['R', 'المقاومة', 'أوم']], out: ['V', 'فرق الجهد', 'فولت'], calc: function (v) { return v.I * v.R; } },
    elecpower: { name: 'القدرة الكهربية', f: 'P = V × I', vars: [['V', 'فرق الجهد', 'فولت'], ['I', 'شدة التيار', 'أمبير']], out: ['P', 'القدرة', 'وات'], calc: function (v) { return v.V * v.I; } },
    density: { name: 'الكثافة', f: 'ρ = m ÷ V', vars: [['m', 'الكتلة', 'كجم'], ['V', 'الحجم', 'م³']], out: ['ρ', 'الكثافة', 'كجم/م³'], calc: function (v) { return v.m / v.V; } },
    heat: { name: 'كمية الحرارة', f: 'Q = m × c × ΔT', vars: [['m', 'الكتلة', 'كجم'], ['c', 'الحرارة النوعية', 'جول/كجم·°م'], ['dT', 'فرق الحرارة', '°م']], out: ['Q', 'كمية الحرارة', 'جول'], calc: function (v) { return v.m * v.c * v.dT; }, defaults: { c: 4200 } },
    wave: { name: 'سرعة الموجة', f: 'v = f × λ', vars: [['f', 'التردد', 'هرتز'], ['L', 'الطول الموجي', 'م']], out: ['v', 'سرعة الموجة', 'م/ث'], calc: function (v) { return v.f * v.L; } },
    pendulum: { name: 'البندول البسيط', f: 'T = 2π√(L ÷ g)', vars: [['L', 'طول البندول', 'م'], ['g', 'عجلة الجاذبية', 'م/ث²']], out: ['T', 'الزمن الدوري', 'ث'], calc: function (v) { return 2 * Math.PI * Math.sqrt(v.L / v.g); }, defaults: { g: 9.8 } },
    pressure: { name: 'الضغط', f: 'P = F ÷ A', vars: [['F', 'القوة', 'نيوتن'], ['A', 'المساحة', 'م²']], out: ['P', 'الضغط', 'باسكال'], calc: function (v) { return v.F / v.A; } }
  };

  function physcalcTool(root) {
    var opts = Object.keys(LAWS).map(function (k) { return '<option value="' + k + '">' + LAWS[k].name + '</option>'; }).join('');
    var box = shell(root,
      '<div class="ft-card"><label class="ft-lab">القانون</label><select class="ft-sel" data-law style="width:100%">' + opts + '</select></div>' +
      '<div class="ft-card" data-inputs></div>' +
      '<div class="ft-card" data-out></div>' +
      '<p class="ft-hint">الوحدات لازم تكون متوافقة: المسافة بالمتر، الزمن بالثانية، الكتلة بالكيلوجرام. الحاسبة للتعلم والمراجعة.</p>'
    );
    var sel = box.querySelector('[data-law]');
    var ins = box.querySelector('[data-inputs]');
    var out = box.querySelector('[data-out]');

    function draw() {
      var law = LAWS[sel.value];
      ins.innerHTML = '<div class="ft-grid2">' + law.vars.map(function (v) {
        var def = law.defaults && law.defaults[v[0]] != null ? law.defaults[v[0]] : '';
        return '<div><label class="ft-lab">' + esc(v[1]) + ' (' + esc(v[2]) + ')</label>' +
          '<input class="ft-in" type="number" step="any" inputmode="decimal" data-var="' + v[0] + '" value="' + def + '"></div>';
      }).join('') + '</div>';
      out.innerHTML = '<div class="ft-big" data-res>—</div><div class="ft-hint" data-form></div>';
      ins.querySelectorAll('[data-var]').forEach(function (i) { i.addEventListener('input', calc); });
      calc();
    }
    function calc() {
      var law = LAWS[sel.value];
      var vals = {}, missing = false;
      law.vars.forEach(function (v) {
        var input = ins.querySelector('[data-var="' + v[0] + '"]');
        var n = num(input.value);
        if (!isFinite(n)) { missing = true; return; }
        vals[v[0]] = n;
      });
      var resEl = out.querySelector('[data-res]');
      var fEl = out.querySelector('[data-form]');
      fEl.textContent = law.f;
      if (missing) { resEl.textContent = '—'; return; }
      var bad = law.vars.filter(function (v) { return v[2] === 'ث' || v[2] === 'م' || v[2] === 'كجم' || v[2] === 'م²' || v[2] === 'م³'; })
        .filter(function (v) { return vals[v[0]] === 0; });
      if (bad.length) { resEl.innerHTML = '<span style="color:#ffb4b4;font-size:.95rem">مينفعش ' + esc(bad[0][1]) + ' يكون صفر</span>'; return; }
      var r = law.calc(vals);
      if (!isFinite(r)) { resEl.textContent = '—'; return; }
      resEl.innerHTML = nice(r) + ' <small style="font-size:.7rem;opacity:.7">' + esc(law.out[2]) + '</small>';
    }
    sel.addEventListener('change', draw);
    draw();
  }

  /* ============================================================
     ٢) الأرقام العلمية والبادئات   (id: scinot)
     ============================================================ */
  var PREFIX = [
    ['T', 'تيرا', 1e12], ['G', 'جيجا', 1e9], ['M', 'ميجا', 1e6], ['k', 'كيلو', 1e3],
    ['', 'الأساس', 1], ['m', 'ملي', 1e-3], ['µ', 'ميكرو', 1e-6], ['n', 'نانو', 1e-9], ['p', 'بيكو', 1e-12]
  ];

  function scinotTool(root) {
    var box = shell(root,
      '<div class="ft-card"><label class="ft-lab">رقم عادي أو صيغة علمية (مثال: 0.00042 أو 4.2e-4)</label>' +
      '<input class="ft-in" data-in placeholder="0.00042" inputmode="decimal"></div>' +
      '<div class="ft-card" data-out></div>' +
      '<div class="ft-card"><label class="ft-lab">تحويل بادئات الوحدة (اختياري)</label>' +
      '<div class="ft-row"><input class="ft-in" data-val placeholder="القيمة" style="max-width:130px">' +
      '<select class="ft-sel" data-from></select><span class="ft-hint">→</span><select class="ft-sel" data-to></select></div>' +
      '<div class="ft-big" data-pref style="margin-top:10px">—</div></div>' +
      '<p class="ft-hint">الصيغة العلمية هنا بالشكل اللي بيستخدم في المدارس: 4.2 × 10⁻⁴.</p>'
    );
    var input = box.querySelector('[data-in]');
    var out = box.querySelector('[data-out]');
    var vIn = box.querySelector('[data-val]');
    var from = box.querySelector('[data-from]');
    var to = box.querySelector('[data-to]');
    var prefOut = box.querySelector('[data-pref]');

    var popts = PREFIX.map(function (p) { return '<option value="' + p[2] + '">' + (p[0] ? p[0] + ' — ' : '') + p[1] + '</option>'; }).join('');
    from.innerHTML = popts; to.innerHTML = popts;
    from.value = '1'; to.value = '1e-3';

    function sup(n) {
      var map = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
      return String(n).split('').map(function (c) { return map[c] || c; }).join('');
    }
    function sci(x) {
      if (x === 0) return '0';
      var e = Math.floor(Math.log10(Math.abs(x)));
      var m = x / Math.pow(10, e);
      if (Math.abs(m) >= 10) { m /= 10; e += 1; }
      if (Math.abs(m) < 1) { m *= 10; e -= 1; }
      return (Math.round(m * 1e4) / 1e4) + ' × 10' + sup(e);
    }
    function calc() {
      var x = num(input.value);
      if (!isFinite(x)) { out.innerHTML = '<div class="ft-hint">اكتب رقم.</div>'; return; }
      out.innerHTML =
        '<div class="ft-kv"><span>صيغة علمية</span><b>' + sci(x) + '</b></div>' +
        '<div class="ft-kv"><span>بصيغة الحاسبة</span><b>' + x.toExponential(4) + '</b></div>' +
        '<div class="ft-kv"><span>بالفاصلة</span><b>' + x.toLocaleString('en-US', { maximumFractionDigits: 12 }) + '</b></div>' +
        '<div class="ft-kv"><span>أُس العشرة</span><b>' + (x === 0 ? '—' : '10' + sup(Math.floor(Math.log10(Math.abs(x))))) + '</b></div>';
    }
    function pref() {
      var v = num(vIn.value);
      if (!isFinite(v)) { prefOut.textContent = '—'; return; }
      var base = v * parseFloat(from.value);
      var res = base / parseFloat(to.value);
      prefOut.textContent = nice(res);
    }
    input.addEventListener('input', calc);
    vIn.addEventListener('input', pref);
    from.addEventListener('change', pref);
    to.addEventListener('change', pref);
    calc(); pref();
  }

  /* ============================================================
     ٣) حاسبة pH   (id: phcalc)
     ============================================================ */
  function phcalcTool(root) {
    var box = shell(root,
      '<div class="ft-card"><label class="ft-lab">عندك إيه؟</label>' +
      '<select class="ft-sel" data-kind style="width:100%">' +
      '<option value="ph">أس هيدروجيني pH</option>' +
      '<option value="poh">أس هيدروكسيد pOH</option>' +
      '<option value="h">تركيز [H⁺] بالمولار</option>' +
      '<option value="oh">تركيز [OH⁻] بالمولار</option>' +
      '</select></div>' +
      '<div class="ft-card"><label class="ft-lab" data-lab>القيمة</label><input class="ft-in" data-val placeholder="3" inputmode="decimal"></div>' +
      '<div class="ft-card" data-out></div>' +
      '<p class="ft-hint">عند ٢٥°م: pH + pOH = 14، و[H⁺] × [OH⁻] = 10⁻¹⁴. الحساب تقديري للتعلم.</p>'
    );
    var kind = box.querySelector('[data-kind]');
    var val = box.querySelector('[data-val]');
    var lab = box.querySelector('[data-lab]');
    var out = box.querySelector('[data-out]');
    var LABELS = { ph: 'قيمة pH (من 0 لـ14)', poh: 'قيمة pOH', h: 'تركيز [H⁺] (مولار)', oh: 'تركيز [OH⁻] (مولار)' };

    function calc() {
      var v = num(val.value);
      if (!isFinite(v) || v <= 0 && (kind.value === 'h' || kind.value === 'oh')) { out.innerHTML = '<div class="ft-hint">اكتب قيمة أكبر من صفر.</div>'; return; }
      var pH, pOH, H, OH;
      if (kind.value === 'ph') { pH = v; H = Math.pow(10, -pH); OH = 1e-14 / H; pOH = 14 - pH; }
      else if (kind.value === 'poh') { pOH = v; OH = Math.pow(10, -pOH); H = 1e-14 / OH; pH = 14 - pOH; }
      else if (kind.value === 'h') { H = v; pH = -Math.log10(H); OH = 1e-14 / H; pOH = 14 - pH; }
      else { OH = v; pOH = -Math.log10(OH); H = 1e-14 / OH; pH = 14 - pOH; }
      var nature = pH < 7 ? 'حمضي' : pH > 7 ? 'قاعدي' : 'متعادل';
      var color = pH < 7 ? '#ff9b9b' : pH > 7 ? '#8ef0bd' : '#c9c9d6';
      out.innerHTML =
        '<div class="ft-big" style="color:' + color + '">pH = ' + (Math.round(pH * 100) / 100) + ' <small style="font-size:.75rem;opacity:.75">' + nature + '</small></div>' +
        '<div class="ft-kv"><span>pOH</span><b>' + (Math.round(pOH * 100) / 100) + '</b></div>' +
        '<div class="ft-kv"><span>[H⁺]</span><b>' + H.toExponential(3) + ' مولار</b></div>' +
        '<div class="ft-kv"><span>[OH⁻]</span><b>' + OH.toExponential(3) + ' مولار</b></div>';
    }
    kind.addEventListener('change', function () { lab.textContent = LABELS[kind.value]; calc(); });
    val.addEventListener('input', calc);
    lab.textContent = LABELS.ph;
    calc();
  }

  /* ============================================================
     ٤) JSON ← TypeScript   (id: json2ts)
     ============================================================ */
  function tsType(v, name, out, seen) {
    if (v === null) return 'null';
    if (Array.isArray(v)) {
      if (!v.length) return 'unknown[]';
      var types = v.map(function (x) { return tsType(x, name, out, seen); });
      var uniq = types.filter(function (t, i) { return types.indexOf(t) === i; });
      return '(' + uniq.join(' | ') + ')[]';
    }
    if (typeof v === 'object') {
      var iface = name;
      var body = Object.keys(v).map(function (k) {
        var safe = /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
        return '  ' + safe + ': ' + tsType(v[k], name + '_' + k.replace(/[^A-Za-z0-9]/g, ''), out, seen) + ';';
      }).join('\n');
      if (!seen[iface]) { seen[iface] = true; out.push('export interface ' + iface + ' {\n' + body + '\n}'); }
      return iface;
    }
    if (typeof v === 'number') return Number.isInteger(v) ? 'number' : 'number';
    if (typeof v === 'boolean') return 'boolean';
    return 'string';
  }

  function json2tsTool(root) {
    var box = shell(root,
      '<textarea class="ft-ta" data-in placeholder=\'{"id":1,"name":"VoltHub","tags":["a","b"],"owner":{"email":"x@y.z"}}\'></textarea>' +
      '<div class="ft-row"><input class="ft-in" data-root value="Root" placeholder="اسم الـ interface" style="max-width:180px">' +
      '<button class="ft-btn" data-go>حوّل</button><button class="ft-btn ghost" data-copy>انسخ</button></div>' +
      '<pre class="ft-pre" data-out></pre>'
    );
    var ta = box.querySelector('[data-in]');
    var out = box.querySelector('[data-out]');
    box.querySelector('[data-go]').addEventListener('click', function () {
      out.textContent = '';
      try {
        var data = JSON.parse(ta.value);
        var ifaces = [];
        var rootName = (box.querySelector('[data-root]').value || 'Root').replace(/[^A-Za-z0-9_]/g, '') || 'Root';
        var t = tsType(data, rootName, ifaces, {});
        out.textContent = ifaces.reverse().join('\n\n') + '\n\nexport type ' + rootName + 'Type = ' + t + ';';
      } catch (e) { out.textContent = '// JSON مش صالح: ' + e.message; }
    });
    box.querySelector('[data-copy]').addEventListener('click', function () {
      if (!out.textContent) return toast('مفيش ناتج');
      navigator.clipboard.writeText(out.textContent).then(function () { toast('اتنسخ'); }, function () { toast('اختار النص وانسخه'); });
    });
  }
  /* ============================================================
     ٥) معاينة Markdown   (id: mdview)
     ============================================================ */
  function mdToHtml(src) {
    var lines = String(src).replace(/\r/g, '').split('\n');
    var html = [], inCode = false, listType = null;
    function closeList() { if (listType) { html.push('</' + listType + '>'); listType = null; } }
    function inline(t) {
      return esc(t)
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/(^|\W)\*([^*]+)\*/g, '$1<em>$2</em>')
        .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    }
    lines.forEach(function (raw) {
      var line = raw.replace(/\s+$/, '');
      if (/^```/.test(line)) { closeList(); html.push(inCode ? '</code></pre>' : '<pre><code>'); inCode = !inCode; return; }
      if (inCode) { html.push(esc(raw) + '\n'); return; }
      if (/^\s*$/.test(line)) { closeList(); return; }
      if (/^######\s/.test(line)) { closeList(); html.push('<h3>' + inline(line.slice(7)) + '</h3>'); return; }
      if (/^###\s/.test(line)) { closeList(); html.push('<h3>' + inline(line.slice(4)) + '</h3>'); return; }
      if (/^##\s/.test(line)) { closeList(); html.push('<h2>' + inline(line.slice(3)) + '</h2>'); return; }
      if (/^#\s/.test(line)) { closeList(); html.push('<h1>' + inline(line.slice(2)) + '</h1>'); return; }
      if (/^>\s?/.test(line)) { closeList(); html.push('<blockquote>' + inline(line.replace(/^>\s?/, '')) + '</blockquote>'); return; }
      if (/^(-{3,}|\*{3,})$/.test(line.trim())) { closeList(); html.push('<hr>'); return; }
      var ul = line.match(/^\s*[-*+]\s+(.*)$/);
      var ol = line.match(/^\s*\d+[.)]\s+(.*)$/);
      if (ul || ol) {
        var want = ul ? 'ul' : 'ol';
        if (listType !== want) { closeList(); html.push('<' + want + '>'); listType = want; }
        html.push('<li>' + inline((ul || ol)[1]) + '</li>');
        return;
      }
      closeList();
      html.push('<p>' + inline(line) + '</p>');
    });
    closeList();
    if (inCode) html.push('</code></pre>');
    return html.join('\n');
  }

  function mdviewTool(root) {
    var box = shell(root,
      '<textarea class="ft-ta" data-in placeholder="# عنوان&#10;&#10;نص فيه **عريض** و`كود` و[لينك](https://example.com)&#10;&#10;- نقطة&#10;- نقطة تانية"></textarea>' +
      '<div class="ft-row"><button class="ft-btn sm" data-html>نزّل HTML</button><button class="ft-btn ghost sm" data-copy>انسخ HTML</button><span class="ft-hint" data-stat></span></div>' +
      '<div class="ft-card ft-md" data-out></div>'
    );
    var ta = box.querySelector('[data-in]');
    var out = box.querySelector('[data-out]');
    var stat = box.querySelector('[data-stat]');
    var last = '';

    function render() {
      last = mdToHtml(ta.value);
      out.innerHTML = last || '<p class="ft-hint">اكتب في الخانة فوق وهتشوف المعاينة هنا.</p>';
      var words = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0;
      stat.textContent = words ? words + ' كلمة' : '';
    }
    ta.addEventListener('input', render);
    box.querySelector('[data-copy]').addEventListener('click', function () {
      navigator.clipboard.writeText(last).then(function () { toast('اتنسخ'); }, function () { toast('اختار وانسخ'); });
    });
    box.querySelector('[data-html]').addEventListener('click', function () {
      var page = '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>Markdown</title>' +
        '<style>body{font-family:system-ui,Tahoma,sans-serif;line-height:1.8;max-width:760px;margin:40px auto;padding:0 18px;color:#1b1b25}code{background:#f0eaff;padding:2px 6px;border-radius:5px}pre{background:#f6f4ff;padding:14px;border-radius:10px;overflow:auto}blockquote{border-inline-start:4px solid #a855f7;margin:0;padding-inline-start:14px;color:#555}</style>' +
        '<body>' + last + '</body></html>';
      var url = URL.createObjectURL(new Blob([page], { type: 'text/html;charset=utf-8' }));
      var a = document.createElement('a');
      a.href = url; a.download = 'volthub-note.html';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
    });
    render();
  }

  /* ============================================================
     ٦) مولّد slug   (id: slug)
     ============================================================ */
  var AR2LAT = { 'ا': 'a', 'أ': 'a', 'إ': 'e', 'آ': 'a', 'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'g', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z', 'ع': 'a', 'غ': 'gh', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'و': 'w', 'ي': 'y', 'ى': 'a', 'ة': 'a', 'ء': '', 'ئ': 'e', 'ؤ': 'o' };

  function slugTool(root) {
    var box = shell(root,
      '<div class="ft-card"><label class="ft-lab">العنوان</label><input class="ft-in" data-in placeholder="إزاي تبني وكيلك الذكي على واتساب"></div>' +
      '<div class="ft-row"><label class="ft-hint"><input type="checkbox" data-ar> سيب العربي زي ما هو</label>' +
      '<label class="ft-hint"><input type="checkbox" data-date> زوّد التاريخ</label>' +
      '<button class="ft-btn sm" data-copy>انسخ</button></div>' +
      '<div class="ft-card"><div class="ft-big" data-out style="direction:ltr;text-align:left;font-size:1rem">—</div></div>' +
      '<p class="ft-hint">بينفع للينك مقال أو اسم ملف. المسافات بتبقى شرطة، والعلامات بتتشال.</p>'
    );
    var input = box.querySelector('[data-in]');
    var out = box.querySelector('[data-out]');
    function make() {
      var s = input.value.trim();
      if (!s) { out.textContent = '—'; return; }
      var keepAr = box.querySelector('[data-ar]').checked;
      s = s.replace(/[\u064B-\u0652\u0670\u0640]/g, '');
      if (!keepAr) {
        s = s.split('').map(function (c) { return AR2LAT[c] != null ? AR2LAT[c] : c; }).join('');
      }
      s = s.toLowerCase()
        .replace(/[^a-z0-9\u0600-\u06FF\s-]/g, ' ')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
      if (box.querySelector('[data-date]').checked) {
        var d = new Date();
        s += '-' + d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
      }
      out.textContent = s || '—';
    }
    input.addEventListener('input', make);
    box.querySelectorAll('input[type=checkbox]').forEach(function (c) { c.addEventListener('change', make); });
    box.querySelector('[data-copy]').addEventListener('click', function () {
      if (!out.textContent || out.textContent === '—') return;
      navigator.clipboard.writeText(out.textContent).then(function () { toast('اتنسخ'); });
    });
    make();
  }

  /* ============================================================
     ٧) تصغير HTML/CSS/JS   (id: minify)
     ============================================================ */
  function minCss(s) {
    return s.replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\s+/g, ' ')
      .replace(/\s*([{}:;,>])\s*/g, '$1')
      .replace(/;}/g, '}')
      .trim();
  }
  function minHtml(s) {
    return s.replace(/<!--(?!\[if)[\s\S]*?-->/g, '')
      .replace(/>\s+</g, '><')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }
  function minJs(s) {
    var out = '', i = 0, n = s.length;
    while (i < n) {
      var c = s[i], d = s[i + 1];
      if (c === '"' || c === "'" || c === '`') {
        var q = c, j = i + 1;
        while (j < n) { if (s[j] === '\\') { j += 2; continue; } if (s[j] === q) { j++; break; } j++; }
        out += s.slice(i, j); i = j; continue;
      }
      if (c === '/' && d === '/') { var e = s.indexOf('\n', i); i = e < 0 ? n : e; continue; }
      if (c === '/' && d === '*') { var e2 = s.indexOf('*/', i + 2); i = e2 < 0 ? n : e2 + 2; continue; }
      if (/\s/.test(c)) {
        var k = i; while (k < n && /\s/.test(s[k])) k++;
        var prev = out.charAt(out.length - 1), next = s[k] || '';
        if (/[\w$)\]]/.test(prev) && /[\w$(]/.test(next)) out += ' ';
        i = k; continue;
      }
      out += c; i++;
    }
    return out.replace(/\s*([{};,()])\s*/g, function (m, p) { return p === '(' || p === ')' ? p : p; }).trim();
  }

  function minifyTool(root) {
    var box = shell(root,
      '<div class="ft-row"><select class="ft-sel" data-kind><option value="auto">اكتشف النوع</option><option value="html">HTML</option><option value="css">CSS</option><option value="js">JS</option></select>' +
      '<button class="ft-btn sm" data-go>صغّر</button><button class="ft-btn ghost sm" data-copy>انسخ</button><span class="ft-hint" data-stat></span></div>' +
      '<textarea class="ft-ta" data-in placeholder="الصق الكود هنا"></textarea>' +
      '<pre class="ft-pre" data-out></pre>' +
      '<p class="ft-hint">التصغير آمن للنصوص (مش بيلغي تعليق جوه نص). بيشيل المسافات والتعليقات بس — مش بيغيّر أسماء متغيرات، فلو الكود مش متأكد منه جرّبه بعد التصغير.</p>'
    );
    var ta = box.querySelector('[data-in]');
    var out = box.querySelector('[data-out]');
    var stat = box.querySelector('[data-stat]');
    box.querySelector('[data-go]').addEventListener('click', function () {
      var s = ta.value;
      if (!s.trim()) { out.textContent = ''; stat.textContent = ''; return; }
      var kind = box.querySelector('[data-kind]').value;
      if (kind === 'auto') {
        if (/<[a-z!][\s\S]*>/i.test(s) && /<\/[a-z]/i.test(s)) kind = 'html';
        else if (/[{}]/.test(s) && /:[^:]/.test(s) && !/\bfunction\b|=>/.test(s)) kind = 'css';
        else kind = 'js';
      }
      var res;
      try {
        res = kind === 'html' ? minHtml(s) : kind === 'css' ? minCss(s) : minJs(s);
      } catch (e) { out.textContent = '// مش قادر أصغّر: ' + e.message; return; }
      out.textContent = res;
      var before = new Blob([s]).size, after = new Blob([res]).size;
      var pct = before ? Math.round((1 - after / before) * 100) : 0;
      stat.textContent = kind.toUpperCase() + ' · ' + before + ' → ' + after + ' بايت (' + pct + '٪ أصغر)';
    });
    box.querySelector('[data-copy]').addEventListener('click', function () {
      if (!out.textContent) return toast('مفيش ناتج');
      navigator.clipboard.writeText(out.textContent).then(function () { toast('اتنسخ'); });
    });
  }

  /* ============================================================
     ٨) قص وتدوير صورة   (id: imgcrop)
     ============================================================ */
  function imgcropTool(root) {
    var box = shell(root,
      '<div class="ft-card"><label class="ft-lab">اختار صورة</label><input class="ft-in" type="file" accept="image/*" data-in></div>' +
      '<div class="ft-card"><div class="ft-row">' +
      '<select class="ft-sel" data-ratio><option value="free">زي ما هي</option><option value="1">مربع 1:1</option><option value="0.8">4:5</option><option value="1.7778">16:9</option><option value="0.75">3:4</option></select>' +
      '<select class="ft-sel" data-size><option value="0">مقاسها الأصلي</option><option value="1080">1080px</option><option value="800">800px</option><option value="512">512px</option></select>' +
      '<select class="ft-sel" data-fmt><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select>' +
      '<button class="ft-btn ghost sm" data-rot>لف 90°</button>' +
      '<button class="ft-btn sm" data-go disabled>نزّل الصورة</button></div></div>' +
      '<div class="ft-card" data-prev style="text-align:center"></div>' +
      '<p class="ft-hint">القص من النص (center crop). الصورة بتتعالج على جهازك.</p>'
    );
    var input = box.querySelector('[data-in]');
    var prev = box.querySelector('[data-prev]');
    var go = box.querySelector('[data-go]');
    var img = null, rot = 0, name = 'image';

    function draw() {
      if (!img) { prev.innerHTML = ''; go.disabled = true; return; }
      var ratio = parseFloat(box.querySelector('[data-ratio]').value) || 0;
      var w = img.naturalWidth, h = img.naturalHeight;
      var cw = w, ch = h;
      if (ratio) {
        if (w / h > ratio) cw = Math.round(h * ratio); else ch = Math.round(w / ratio);
      }
      var maxW = +box.querySelector('[data-size]').value || 0;
      var scale = maxW ? Math.min(1, maxW / cw) : 1;
      var canvas = document.createElement('canvas');
      canvas.width = Math.round(cw * scale);
      canvas.height = Math.round(ch * scale);
      var ctx = canvas.getContext('2d');
      if (box.querySelector('[data-fmt]').value === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(rot * Math.PI / 180);
      var dw = (rot % 180 ? ch : cw) * scale, dh = (rot % 180 ? cw : ch) * scale;
      ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();
      prev.innerHTML = '';
      prev.appendChild(canvas);
      canvas.style.maxWidth = '100%';
      canvas.style.borderRadius = '10px';
      prev.appendChild(el('<div class="ft-hint" style="margin-top:8px">' + canvas.width + ' × ' + canvas.height + ' بكسل</div>'));
      go.disabled = false;
      go.onclick = function () {
        var fmt = box.querySelector('[data-fmt]').value;
        canvas.toBlob(function (blob) {
          if (!blob) return toast('مش قادر أطلع الصورة');
          var a = document.createElement('a');
          var url = URL.createObjectURL(blob);
          a.href = url;
          a.download = name.replace(/\.[^.]+$/, '') + (fmt === 'image/png' ? '-crop.png' : '-crop.jpg');
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
        }, fmt, 0.92);
      };
    }
    input.addEventListener('change', function () {
      var f = input.files && input.files[0];
      if (!f) return;
      name = f.name || 'image';
      var url = URL.createObjectURL(f);
      var im = new Image();
      im.onload = function () { img = im; rot = 0; draw(); URL.revokeObjectURL(url); };
      im.onerror = function () { toast('الملف ده مش صورة مقروءة'); };
      im.src = url;
    });
    box.querySelectorAll('select').forEach(function (s) { s.addEventListener('change', draw); });
    box.querySelector('[data-rot]').addEventListener('click', function () { rot = (rot + 90) % 360; draw(); });
  }

  /* ============================================================
     التسجيل
     ============================================================ */
  var TOOLS = {
    physcalc: physcalcTool,
    scinot: scinotTool,
    phcalc: phcalcTool,
    json2ts: json2tsTool,
    mdview: mdviewTool,
    slug: slugTool,
    minify: minifyTool,
    imgcrop: imgcropTool
  };
  var META = {
    physcalc: { title: 'حاسبة قوانين الفيزياء', icon: '🧪', desc: '١٤ قانون من المنهج: سرعة وعجلة وقوة وطاقة وقدرة وأوم وبندول، بالوحدات' },
    scinot: { title: 'الأرقام العلمية والبادئات', icon: '🔬', desc: 'حوّل بين الصيغة العلمية والرقم العادي، وبين كيلو وملي وميكرو' },
    phcalc: { title: 'حاسبة pH', icon: '⚗️', desc: 'من pH أو pOH أو تركيز أيون: احسب الباقي واعرف حمضي ولا قاعدي' },
    json2ts: { title: 'JSON ← TypeScript', icon: '🧬', desc: 'الصق JSON وطلّع interfaces جاهزة للـTypeScript' },
    mdview: { title: 'معاينة Markdown', icon: '📝', desc: 'اكتب Markdown وشوف المعاينة، ونزّلها صفحة HTML جاهزة' },
    slug: { title: 'مولّد Slug', icon: '🔗', desc: 'عنوان عربي → لينك أو اسم ملف نضيف بالإنجليزي أو بالعربي' },
    minify: { title: 'تصغير HTML/CSS/JS', icon: '🗜️', desc: 'شيل المسافات والتعليقات وشوف الفرق في الحجم بالبايت' },
    imgcrop: { title: 'قص وتدوير صورة', icon: '✂️', desc: 'قص مربع أو 4:5 أو 16:9، لف 90°، ونزّل بمقاس تختاره' }
  };

  Object.keys(META).forEach(function (id) { T.meta[id] = META[id]; });

  var origMount = T.mount;
  T.mount = function (id, root) {
    if (TOOLS[id]) {
      try { TOOLS[id](root); }
      catch (e) { root.innerHTML = '<div class="ft-msg err">الأداة وقعت وهي بتفتح: ' + esc(e && e.message ? e.message : e) + '</div>'; }
      return true;
    }
    return origMount(id, root);
  };

  window.VOLTHUB_EXTRA_TOOLS = Object.keys(TOOLS);
})();
