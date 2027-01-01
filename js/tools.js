/* ============================================================
   VoltHub Roadmaps — tools.js
   كل أدوات الموقع في ملف واحد، مرتبة بالأقسام.

   الترتيب هنا مش شكل بس: الدوال المساعدة المشتركة لازم تكون
   معرّفة الأول (قسم 1) لأن كل الأقسام اللي بعدها بتستخدمها،
   وسجل الأدوات (META + BUILDERS) في الآخر عشان يقرا من كل
   الأقسام مرة واحدة. الملف بيتحمّل من تاج واحد في الصفحة
   (index.html و all.html) قبل app.js.

   كل أداة بتاخد عنصر فاضي (root) وتبني نفسها جوّاه.
   مفيش أي مكتبات خارجية.
   ============================================================ */

(function () {
  'use strict';

  /* ============================================================
     1) أدوات مساعدة مشتركة — core
     الدوال اللي أكتر من قسم بيستخدمها: بناء العناصر، التنسيق، التحقق، النسخ، والحروف. لازم تتعرف قبل أي قسم تحت.
     ============================================================ */
  const el = (html) => {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  };
  const fmt = (n) => {
    if (!isFinite(n)) return '—';
    const r = Math.round(n * 1e8) / 1e8;
    return r.toLocaleString('en-US', { maximumFractionDigits: 8 });
  };
  /* تقريب لخانتين عشريتين — للنسب والنتايج اللي بتطلع كسور طويلة */
  const fmt2 = (n) => fmt(Math.round(n * 100) / 100);
  const DAY = 86400000;
  const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const parse = (v) => v ? new Date(v + 'T00:00:00') : null;
  const NOTE = (t) => `<p class="hint" style="color:var(--warn,#f5b942)">⚠️ ${t}</p>`;
  const num = (v) => { const x = parseFloat(v); return isFinite(x) ? x : NaN; };
  function linkList(root, list, noteText) {
    root.appendChild(el(`<div>
      <ul style="list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:8px">${list.map(s => `
        <li><a href="${s[1]}" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:none;display:block;padding:10px 12px;border:1px solid var(--line,#2a2a33);border-radius:10px">
          <b dir="ltr" style="display:block;text-align:right">${s[0]} ↗</b><span style="font-size:12.5px;opacity:.8">${s[2]}</span></a></li>`).join('')}
      </ul>
      ${NOTE(noteText)}
    </div>`));
  }
  const AR_RE = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
  const cErr = (m) => { throw new Error(m); };
  const cBytes = (s) => Array.from(new TextEncoder().encode(s));
  const cFromBytes = (b) => {
    try { return new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(b)); }
    catch (e) { throw new Error('القيمة دي مش نص UTF-8 صالح'); }
  };
  const cTok = (s) => s.trim().split(/[\s,]+/).filter(Boolean);
  const cPad = (n, base, len) => n.toString(base).padStart(len, '0');
  const cLetters = (s) => s.toUpperCase().replace(/[^A-Z]/g, '');
  const cWords = (s) => s.trim().split(/\s+/).filter(Boolean);
  const LATIN_MSG = 'الشفرة دي بتشتغل مع الحروف الإنجليزية بس، والنص فيه حروف عربية';
  const cLatin = (fn) => (s, P) => { if (AR_RE.test(s)) cErr(LATIN_MSG); return fn(s, P); };
  function cParse(s, re, base, len, name) {
    let t = cTok(s);
    if (t.length === 1 && t[0].length > len) {
      if (t[0].length % len) cErr('مش ' + name + ' صح');
      t = t[0].match(new RegExp('.{' + len + '}', 'g'));
    }
    if (!t.length || !t.every(x => re.test(x))) cErr('مش ' + name + ' صح');
    const b = t.map(x => parseInt(x, base));
    if (b.some(x => x > 255)) cErr('مش ' + name + ' صح');
    return cFromBytes(b);
  }
  const nv = (r, s) => parseFloat(r.querySelector(s).value);
  const bind = (root, fn) => { root.querySelectorAll('input,select,textarea').forEach(x => { x.addEventListener('input', fn); x.addEventListener('change', fn); }); fn(); };
  const escH = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function hsl2hex(h, s, l) {
    h = ((h % 360) + 360) % 360; s = Math.max(0, Math.min(100, s)) / 100; l = Math.max(0, Math.min(100, l)) / 100;
    const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
    let r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; } else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; } else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
    const p = (v) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
    return '#' + p(r) + p(g) + p(b);
  }
  const escT = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ARD = '٠١٢٣٤٥٦٧٨٩';
  const toArD = (s) => String(s).replace(/[0-9]/g, d => ARD[+d]);

  /* 1) حاسبة الدرجات */
  const enc = new TextEncoder();
  const dec = new TextDecoder();

  /* 1) AES بكلمة سر */

  /* ============================================================
     2) أدوات المطوّر — dev
     الشفرات والترميز (Base64، Morse، قيصر، Vigenère، Bacon) والهاشات (MD5/SHA) وJSON وCSV وJWT وUnix time وregex وكلمات السر، ومعاها الحاسبات العامة (حاسبة، محوّل وحدات، نسبة، تواريخ، subnet).
     ============================================================ */
  function calculator(root) {
    root.appendChild(el(`
      <div class="calc">
        <div class="calc-display">
          <div class="expr"></div>
          <div class="val">0</div>
        </div>
        <div class="calc-keys">
          <button class="key fn" data-k="C">C</button>
          <button class="key fn" data-k="DEL">⌫</button>
          <button class="key op" data-k="(">(</button>
          <button class="key op" data-k=")">)</button>
          <button class="key" data-k="7">7</button>
          <button class="key" data-k="8">8</button>
          <button class="key" data-k="9">9</button>
          <button class="key op" data-k="/">÷</button>
          <button class="key" data-k="4">4</button>
          <button class="key" data-k="5">5</button>
          <button class="key" data-k="6">6</button>
          <button class="key op" data-k="*">×</button>
          <button class="key" data-k="1">1</button>
          <button class="key" data-k="2">2</button>
          <button class="key" data-k="3">3</button>
          <button class="key op" data-k="-">−</button>
          <button class="key" data-k="0">0</button>
          <button class="key" data-k=".">.</button>
          <button class="key op" data-k="%">%</button>
          <button class="key op" data-k="+">+</button>
          <button class="key eq" data-k="=" style="grid-column:span 4">=</button>
        </div>
      </div>`));

    const exprEl = root.querySelector('.expr');
    const valEl = root.querySelector('.val');
    let expr = '';

    function paint() {
      exprEl.textContent = expr || ' ';
      const r = evaluate(expr);
      valEl.textContent = r === null ? '0' : r;
      valEl.classList.toggle('err', r === 'خطأ');
    }
    function press(k) {
      if (k === 'C') { expr = ''; paint(); return; }
      if (k === 'DEL') { expr = expr.slice(0, -1); paint(); return; }
      if (k === '=') {
        const r = evaluate(expr);
        if (r !== null && r !== 'خطأ') { expr = String(r).replace(/,/g, ''); paint(); }
        return;
      }
      expr += k;
      paint();
    }
    root.querySelectorAll('.key').forEach(b => b.addEventListener('click', () => press(b.dataset.k)));
    root.addEventListener('keydown', (e) => {
      const k = e.key;
      if (/^[0-9+\-*/().%]$/.test(k)) { press(k); e.preventDefault(); }
      else if (k === 'Enter') { press('='); e.preventDefault(); }
      else if (k === 'Backspace') { press('DEL'); e.preventDefault(); }
      else if (k === 'Escape') { press('C'); e.preventDefault(); }
    });
    root.tabIndex = 0;
    paint();

    function evaluate(src) {
      if (!src) return null;
      let s = src.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
      s = s.replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');
      if (!/^[0-9+\-*/().\s]+$/.test(s)) return 'خطأ';
      try {
        const out = Function('"use strict";return (' + s + ')')();
        if (typeof out !== 'number' || !isFinite(out)) return 'خطأ';
        return fmt(out);
      } catch (e) { return 'خطأ'; }
    }
  }
  const UNITS = {
    'الطول': { 'متر': 1, 'كيلومتر': 1000, 'سنتيمتر': 0.01, 'مليمتر': 0.001, 'ميل': 1609.344, 'ياردة': 0.9144, 'قدم': 0.3048, 'بوصة': 0.0254 },
    'الوزن': { 'كيلوجرام': 1, 'جرام': 0.001, 'طن': 1000, 'رطل': 0.45359237, 'أونصة': 0.028349523125 },
    'المساحة': { 'متر مربع': 1, 'كيلومتر مربع': 1e6, 'سنتيمتر مربع': 1e-4, 'هكتار': 10000, 'فدان': 4046.8564224, 'قدم مربع': 0.09290304 },
    'الحجم': { 'لتر': 1, 'مليلتر': 0.001, 'متر مكعب': 1000, 'جالون (أمريكي)': 3.785411784 },
    'البيانات': { 'بايت': 1, 'كيلوبايت': 1024, 'ميجابايت': 1048576, 'جيجابايت': 1073741824, 'تيرابايت': 1099511627776 },
    'السرعة': { 'متر/ثانية': 1, 'كم/ساعة': 0.2777777778, 'ميل/ساعة': 0.44704 },
    'الوقت': { 'ثانية': 1, 'دقيقة': 60, 'ساعة': 3600, 'يوم': 86400, 'أسبوع': 604800 },
    'الحرارة': { 'مئوية °C': 'C', 'فهرنهايت °F': 'F', 'كلفن K': 'K' }
  };
  function converter(root) {
    const cats = Object.keys(UNITS);
    root.appendChild(el(`
      <div>
        <div class="field-row">
          <select class="inp cat">${cats.map(c => `<option>${c}</option>`).join('')}</select>
        </div>
        <div class="field-row">
          <input class="inp val" type="number" inputmode="decimal" value="1" aria-label="القيمة">
        </div>
        <div class="field-row">
          <select class="inp from"></select>
          <button class="btn ghost swap" title="اعكس">⇄</button>
          <select class="inp to"></select>
        </div>
        <div class="out">—</div>
      </div>`));

    const cat = root.querySelector('.cat');
    const from = root.querySelector('.from');
    const to = root.querySelector('.to');
    const val = root.querySelector('.val');
    const out = root.querySelector('.out');

    function fillUnits() {
      const units = Object.keys(UNITS[cat.value]);
      const opts = units.map(u => `<option>${u}</option>`).join('');
      from.innerHTML = opts;
      to.innerHTML = opts;
      from.selectedIndex = 0;
      to.selectedIndex = Math.min(1, units.length - 1);
      calc();
    }
    function calc() {
      const v = parseFloat(val.value);
      if (!isFinite(v)) { out.textContent = '—'; return; }
      const table = UNITS[cat.value];
      const a = table[from.value], b = table[to.value];
      let res;
      if (a === 'C' || a === 'F' || a === 'K') {
        const c = a === 'C' ? v : a === 'F' ? (v - 32) * 5 / 9 : v - 273.15;
        res = b === 'C' ? c : b === 'F' ? c * 9 / 5 + 32 : c + 273.15;
      } else {
        res = v * a / b;
      }
      out.innerHTML = `${fmt(res)} <small>${to.value}</small>`;
    }
    cat.addEventListener('change', fillUnits);
    [from, to, val].forEach(x => x.addEventListener('input', calc));
    from.addEventListener('change', calc);
    to.addEventListener('change', calc);
    root.querySelector('.swap').addEventListener('click', () => {
      const i = from.selectedIndex; from.selectedIndex = to.selectedIndex; to.selectedIndex = i; calc();
    });
    fillUnits();
  }
  function percentage(root) {
    root.appendChild(el(`
      <div>
        <div class="field-row">
          <select class="inp mode">
            <option value="of">كام % من رقم؟</option>
            <option value="is">رقم يمثّل كام % من رقم؟</option>
            <option value="chg">نسبة التغيّر من رقم لرقم</option>
          </select>
        </div>
        <div class="field-row">
          <input class="inp a" type="number" inputmode="decimal" placeholder="X" aria-label="الرقم الأول">
          <input class="inp b" type="number" inputmode="decimal" placeholder="Y" aria-label="الرقم التاني">
        </div>
        <div class="out">—</div>
        <p class="hint"></p>
      </div>`));

    const mode = root.querySelector('.mode');
    const a = root.querySelector('.a');
    const b = root.querySelector('.b');
    const out = root.querySelector('.out');
    const hint = root.querySelector('.hint');

    function calc() {
      const x = parseFloat(a.value), y = parseFloat(b.value);
      if (!isFinite(x) || !isFinite(y)) { out.textContent = '—'; hint.textContent = ''; return; }
      if (mode.value === 'of') {
        out.innerHTML = `${fmt2(x * y / 100)} <small>${x}% من ${y}</small>`;
        hint.textContent = `${x} ÷ 100 × ${y}`;
      } else if (mode.value === 'is') {
        if (y === 0) { out.innerHTML = '<span class="err">مينفعش تقسم على صفر</span>'; hint.textContent = ''; return; }
        out.innerHTML = `${fmt2(x / y * 100)}% <small>${x} من ${y}</small>`;
        hint.textContent = `${x} ÷ ${y} × 100`;
      } else {
        if (x === 0) { out.innerHTML = '<span class="err">الرقم الأول مينفعش يكون صفر</span>'; hint.textContent = ''; return; }
        const ch = (y - x) / x * 100;
        const sign = ch > 0 ? 'زيادة' : ch < 0 ? 'نقصان' : 'ثبات';
        out.innerHTML = `${fmt2(Math.abs(ch))}% <small>${sign}</small>`;
        hint.textContent = `(${y} − ${x}) ÷ ${x} × 100`;
      }
    }
    [mode, a, b].forEach(x => x.addEventListener('input', calc));
    mode.addEventListener('change', calc);
    calc();
  }
  function datetime(root) {
    const today = iso(new Date());
    root.appendChild(el(`
      <div>
        <div class="field-row">
          <select class="inp mode">
            <option value="diff">الفرق بين تاريخين</option>
            <option value="add">إضافة / طرح أيام</option>
            <option value="age">حساب العمر</option>
          </select>
        </div>
        <div class="field-row">
          <input class="inp d1" type="date" value="${today}" aria-label="تاريخ أول">
          <input class="inp d2" type="date" value="${today}" aria-label="تاريخ تاني">
        </div>
        <div class="field-row add-row" style="display:none">
          <input class="inp n" type="number" value="30" aria-label="عدد الأيام">
          <select class="inp sign"><option value="1">بعد</option><option value="-1">قبل</option></select>
        </div>
        <div class="out">—</div>
        <p class="hint"></p>
      </div>`));

    const mode = root.querySelector('.mode');
    const d1 = root.querySelector('.d1');
    const d2 = root.querySelector('.d2');
    const n = root.querySelector('.n');
    const sign = root.querySelector('.sign');
    const addRow = root.querySelector('.add-row');
    const out = root.querySelector('.out');
    const hint = root.querySelector('.hint');

    function calc() {
      const a = parse(d1.value), b = parse(d2.value);
      if (mode.value === 'diff') {
        if (!a || !b) { out.textContent = '—'; return; }
        const days = Math.round((b - a) / DAY);
        const weeks = Math.floor(Math.abs(days) / 7);
        out.innerHTML = `${fmt(Math.abs(days))} يوم <small>${weeks} أسبوع · ${Math.abs(days) % 7} يوم</small>`;
        hint.textContent = days === 0 ? 'نفس اليوم' : days > 0 ? 'التاريخ التاني بعد الأول' : 'التاريخ التاني قبل الأول';
      } else if (mode.value === 'add') {
        if (!a) { out.textContent = '—'; return; }
        const k = parseInt(n.value || '0', 10) * parseInt(sign.value, 10);
        const r = new Date(a.getTime() + k * DAY);
        const dow = r.toLocaleDateString('ar-EG', { weekday: 'long' });
        out.innerHTML = `${iso(r)} <small>${dow}</small>`;
        hint.textContent = `${sign.value === '1' ? 'بعد' : 'قبل'} ${Math.abs(k)} يوم من ${d1.value}`;
      } else {
        if (!a) { out.textContent = '—'; return; }
        const now = new Date();
        let years = now.getFullYear() - a.getFullYear();
        let months = now.getMonth() - a.getMonth();
        if (now.getDate() < a.getDate()) months--;
        if (months < 0) { years--; months += 12; }
        const days = Math.floor((now - a) / DAY);
        out.innerHTML = `${years} سنة و ${months} شهر <small>${fmt(days)} يوم</small>`;
        hint.textContent = 'محسوب من تاريخ الميلاد لحد النهارده';
      }
    }
    mode.addEventListener('change', () => {
      addRow.style.display = mode.value === 'add' ? 'flex' : 'none';
      calc();
    });
    [d1, d2, n, sign].forEach(x => x.addEventListener('input', calc));
    sign.addEventListener('change', calc);
    calc();
  }
  function ipToInt(ip) {
    const p = String(ip).trim().split('.');
    if (p.length !== 4) return null;
    let n = 0;
    for (const s of p) {
      if (!/^\d{1,3}$/.test(s)) return null;
      const v = parseInt(s, 10);
      if (v > 255) return null;
      n = n * 256 + v;
    }
    return n >>> 0;
  }
  function intToIp(n) {
    return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
  }
  function subnet(root) {
    root.appendChild(el(`
      <div>
        <div class="field-row">
          <input class="inp ip" value="192.168.1.10" placeholder="192.168.1.10" aria-label="IP" style="flex:2">
          <input class="inp pre" type="number" min="0" max="32" value="24" aria-label="CIDR" style="flex:1">
        </div>
        <div class="out" style="line-height:2">—</div>
      </div>`));
    const ip = root.querySelector('.ip');
    const pre = root.querySelector('.pre');
    const out = root.querySelector('.out');

    function calc() {
      const addr = ipToInt(ip.value);
      const p = Math.max(0, Math.min(32, parseInt(pre.value, 10)));
      if (addr === null || isNaN(p)) { out.innerHTML = '<span class="err">اكتب IP صح زي 192.168.1.10</span>'; return; }
      const mask = p === 0 ? 0 : (0xFFFFFFFF << (32 - p)) >>> 0;
      const net = (addr & mask) >>> 0;
      const bcast = (net | (~mask >>> 0)) >>> 0;
      const total = Math.pow(2, 32 - p);
      const usable = p >= 31 ? (p === 32 ? 1 : 2) : total - 2;
      const first = p >= 31 ? net : net + 1;
      const last = p >= 31 ? bcast : bcast - 1;
      const priv = (net >>> 24) === 10 ||
        ((net >>> 24) === 172 && ((net >>> 16) & 255) >= 16 && ((net >>> 16) & 255) <= 31) ||
        ((net >>> 24) === 192 && ((net >>> 16) & 255) === 168);
      out.innerHTML = `
        <div>الشبكة: <b>${intToIp(net)}/${p}</b></div>
        <div>القناع: <b>${intToIp(mask)}</b> · Wildcard: <b>${intToIp(~mask >>> 0)}</b></div>
        <div>المدى: <b>${intToIp(first)}</b> → <b>${intToIp(last)}</b></div>
        <div>البث: <b>${intToIp(bcast)}</b></div>
        <div>أجهزة متاحة: <b>${usable.toLocaleString('en-US')}</b> · إجمالي: <b>${total.toLocaleString('en-US')}</b></div>
        <div><small>${priv ? 'عنوان خاص (داخلي)' : 'عنوان عام'} · ${addr >= net && addr <= bcast ? 'الـ IP جوه الشبكة دي' : 'الـ IP برة الشبكة دي'}</small></div>`;
    }
    ip.addEventListener('input', calc);
    pre.addEventListener('input', calc);
    calc();
  }
  function jsonTool(root) {
    root.appendChild(el(`
      <div>
        <textarea class="inp" style="width:100%;min-height:120px;font-family:'JetBrains Mono',monospace;font-size:12.5px;direction:ltr;text-align:left" placeholder='{"name":"VoltHub","ok":true}' aria-label="JSON"></textarea>
        <div class="field-row" style="margin-top:8px">
          <button class="btn fmt">نسّق</button>
          <button class="btn ghost min">صغّر</button>
          <button class="btn ghost clr">مسح</button>
        </div>
        <div class="out" style="max-height:220px;overflow:auto;direction:ltr;text-align:left;white-space:pre-wrap;font-size:12px">—</div>
      </div>`));
    const ta = root.querySelector('textarea');
    const out = root.querySelector('.out');
    const run = (minify) => {
      if (!ta.value.trim()) { out.textContent = '—'; return; }
      try {
        const obj = JSON.parse(ta.value);
        out.textContent = JSON.stringify(obj, null, minify ? 0 : 2);
        out.classList.remove('err');
      } catch (e) {
        out.textContent = 'خطأ: ' + e.message;
        out.classList.add('err');
      }
    };
    root.querySelector('.fmt').addEventListener('click', () => run(false));
    root.querySelector('.min').addEventListener('click', () => run(true));
    root.querySelector('.clr').addEventListener('click', () => { ta.value = ''; out.textContent = '—'; });
  }
  const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  function b32Enc(bytes) {
    const bits = bytes.map(b => cPad(b, 2, 8)).join('');
    let out = '';
    for (let i = 0; i < bits.length; i += 5) out += B32[parseInt(bits.slice(i, i + 5).padEnd(5, '0'), 2)];
    while (out.length % 8) out += '=';
    return out;
  }
  function b32Dec(s) {
    const c = s.replace(/\s+/g, '').toUpperCase().replace(/=+$/, '');
    if (!c || !/^[A-Z2-7]+$/.test(c)) cErr('مش Base32 صح');
    const bits = c.split('').map(ch => cPad(B32.indexOf(ch), 2, 5)).join('');
    const bytes = [];
    for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
    return cFromBytes(bytes);
  }
  function b64Enc(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.slice(i, i + 0x8000));
    return btoa(bin);
  }
  function b64Dec(s) {
    const c = s.replace(/\s+/g, '');
    if (!c || !/^[A-Za-z0-9+/]*={0,2}$/.test(c) || c.length % 4 !== 0) cErr('مش Base64 صح');
    const bin = atob(c);
    const b = [];
    for (let i = 0; i < bin.length; i++) b.push(bin.charCodeAt(i));
    return cFromBytes(b);
  }
  const HTML_NAMES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', copy: '©', reg: '®' };
  function htmlEnc(s) {
    return Array.from(s).map(ch => {
      if (ch === '&') return '&amp;';
      if (ch === '<') return '&lt;';
      if (ch === '>') return '&gt;';
      if (ch === '"') return '&quot;';
      if (ch === "'") return '&#39;';
      const cp = ch.codePointAt(0);
      return cp > 127 ? '&#x' + cp.toString(16).toUpperCase() + ';' : ch;
    }).join('');
  }
  function htmlDec(s) {
    let n = 0;
    const r = s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, g) => {
      let v;
      if (g[0] === '#') {
        const cp = g[1] === 'x' || g[1] === 'X' ? parseInt(g.slice(2), 16) : parseInt(g.slice(1), 10);
        try { v = String.fromCodePoint(cp); } catch (e) { return m; }
      } else v = HTML_NAMES[g.toLowerCase()];
      if (v === undefined) return m;
      n++; return v;
    });
    return r;
  }
  function uniEnc(s) { return s.split('').map(c => '\\u' + cPad(c.charCodeAt(0), 16, 4)).join(''); }
  function uniDec(s) {
    let n = 0;
    const r = s.replace(/\\u\{([0-9a-f]+)\}|\\u([0-9a-f]{4})/gi, (m, a, b) => {
      n++;
      try { return String.fromCodePoint(parseInt(a || b, 16)); } catch (e) { return m; }
    });
    if (!n) cErr('مفيش \\uXXXX في القيمة دي');
    return r;
  }
  const ASCII_LBL = { 32: 'SP', 10: 'LF', 13: 'CR', 9: 'TAB' };
  function asciiEnc(s) {
    return Array.from(s).map(ch => {
      const cp = ch.codePointAt(0);
      const lbl = ASCII_LBL[cp] || (cp < 32 || cp === 127 ? 'CTRL' : ch);
      return lbl + '\t' + cp + '\t0x' + cp.toString(16).toUpperCase().padStart(2, '0') + '\t' + cPad(cp, 2, 8);
    }).join('\n');
  }
  function asciiDec(s) {
    const lines = s.split('\n').map(l => l.trim()).filter(Boolean);
    const cps = lines.map(l => { const t = l.split(/\s+/); const n = parseInt(t[1], 10); return isFinite(n) ? n : NaN; });
    if (!cps.length || cps.some(isNaN)) cErr('مش جدول ASCII صح (كل سطر: حرف ثم رقمه)');
    try { return String.fromCodePoint.apply(null, cps); } catch (e) { cErr('رقم مش صالح'); }
  }
  const MORSE = {
    A:'.-', B:'-...', C:'-.-.', D:'-..', E:'.', F:'..-.', G:'--.', H:'....', I:'..', J:'.---',
    K:'-.-', L:'.-..', M:'--', N:'-.', O:'---', P:'.--.', Q:'--.-', R:'.-.', S:'...', T:'-',
    U:'..-', V:'...-', W:'.--', X:'-..-', Y:'-.--', Z:'--..',
    '1':'.----','2':'..---','3':'...--','4':'....-','5':'.....','6':'-....','7':'--...','8':'---..','9':'----.','0':'-----',
    '.':'.-.-.-', ',':'--..--', '?':'..--..', '!':'-.-.--', '/':'-..-.', '(':'-.--.', ')':'-.--.-', '&':'.-...',
    ':':'---...', ';':'-.-.-.', '=':'-...-', '+':'.-.-.', '-':'-....-', '_':'..--.-', '"':'.-..-.', '$':'...-..-', '@':'.--.-.', "'":'.----.'
  };
  const MORSE_REV = {};
  Object.keys(MORSE).forEach(k => { MORSE_REV[MORSE[k]] = k; });
  const morseEnc = cLatin((s) => {
    const m = cWords(s).map(w => Array.from(w.toUpperCase()).map(ch => MORSE[ch] || '').filter(Boolean).join(' ')).filter(Boolean).join(' / ');
    if (!m) cErr('مفيش حروف في النص ليها مقابل في مورس');
    return m;
  });
  function morseDec(s) {
    const out = [];
    s.trim().split(/\s*\/\s*|\s{3,}/).forEach(w => {
      const chars = cWords(w).map(t => { const ch = MORSE_REV[t]; if (!ch) cErr('رمز مورس مش معروف: ' + t); return ch; });
      if (chars.length) out.push(chars.join(''));
    });
    if (!out.length) cErr('مفيش مورس صالح في القيمة دي');
    return out.join(' ');
  }
  function cShift(s, n) {
    n = ((n % 26) + 26) % 26;
    return s.replace(/[a-z]/gi, (ch) => {
      const base = ch <= 'Z' ? 65 : 97;
      return String.fromCharCode((ch.charCodeAt(0) - base + n) % 26 + base);
    });
  }
  const atbash = (s) => s.replace(/[a-z]/gi, (ch) => {
    const base = ch <= 'Z' ? 65 : 97;
    return String.fromCharCode(base + 25 - (ch.charCodeAt(0) - base));
  });
  function vig(s, key, dec) {
    const k = cLetters(key);
    if (!k) cErr('اكتب مفتاح (حروف إنجليزية) في خانة مفتاح Vigenère');
    let j = 0;
    return s.replace(/[a-z]/gi, (ch) => {
      const base = ch <= 'Z' ? 65 : 97;
      const sh = k.charCodeAt(j++ % k.length) - 65;
      return String.fromCharCode((ch.charCodeAt(0) - base + (dec ? 26 - sh : sh)) % 26 + base);
    });
  }
  function railOrder(n, rails) {
    const idx = [];
    let r = 0, d = 1;
    for (let i = 0; i < n; i++) {
      idx.push(r);
      if (rails > 1) { if (r === 0) d = 1; else if (r === rails - 1) d = -1; r += d; }
    }
    const order = [];
    for (let k = 0; k < rails; k++) idx.forEach((v, i) => { if (v === k) order.push(i); });
    return order;
  }
  function railEnc(s, rails) {
    const ch = Array.from(s);
    return railOrder(ch.length, rails).map(i => ch[i]).join('');
  }
  function railDec(s, rails) {
    const ch = Array.from(s);
    const order = railOrder(ch.length, rails);
    const res = new Array(ch.length);
    order.forEach((pos, k) => { res[pos] = ch[k]; });
    return res.join('');
  }
  function pfSquare(key) {
    const seen = [];
    (cLetters(key).replace(/J/g, 'I') + 'ABCDEFGHIKLMNOPQRSTUVWXYZ').split('').forEach(c => { if (seen.indexOf(c) < 0) seen.push(c); });
    return seen;
  }
  function pfPair(a, b, sq, dec) {
    const ia = sq.indexOf(a), ib = sq.indexOf(b);
    const ra = Math.floor(ia / 5), ca = ia % 5, rb = Math.floor(ib / 5), cb = ib % 5;
    const d = dec ? 4 : 1;
    if (ra === rb) return sq[ra * 5 + (ca + d) % 5] + sq[rb * 5 + (cb + d) % 5];
    if (ca === cb) return sq[((ra + d) % 5) * 5 + ca] + sq[((rb + d) % 5) * 5 + cb];
    return sq[ra * 5 + cb] + sq[rb * 5 + ca];
  }
  const pfEnc = cLatin((s, P) => {
    const sq = pfSquare(P.pkey());
    const l = cLetters(s).replace(/J/g, 'I');
    if (!l) cErr('مفيش حروف إنجليزية في النص');
    const pairs = [];
    let i = 0;
    while (i < l.length) {
      const a = l[i], b = l[i + 1];
      if (b === undefined || a === b) { pairs.push(pfPair(a, a === 'X' ? 'Q' : 'X', sq, false)); i++; }
      else { pairs.push(pfPair(a, b, sq, false)); i += 2; }
    }
    return pairs.join(' ');
  });
  function pfDec(s, P) {
    const sq = pfSquare(P.pkey());
    const l = cLetters(s).replace(/J/g, 'I');
    if (!l || l.length % 2) cErr('مش Playfair صح (لازم عدد زوجي من الحروف)');
    let o = '';
    for (let i = 0; i < l.length; i += 2) o += pfPair(l[i], l[i + 1], sq, true);
    return o;
  }
  const baconEnc = cLatin((s) => {
    const r = cWords(s).map(w => cLetters(w).split('').map(c => cPad(A.indexOf(c), 2, 5).replace(/0/g, 'A').replace(/1/g, 'B')).join(' ')).filter(Boolean).join(' / ');
    if (!r) cErr('مفيش حروف إنجليزية في النص');
    return r;
  });
  function baconDec(s) {
    const out = s.trim().split(/\s*\/\s*/).map(w => {
      let t = cWords(w);
      if (t.length === 1 && t[0].length > 5 && t[0].length % 5 === 0) t = t[0].match(/.{5}/g);
      return t.map(x => { if (!/^[ABab]{5}$/.test(x)) cErr('مش Bacon صح'); const n = parseInt(x.toUpperCase().replace(/A/g, '0').replace(/B/g, '1'), 2); if (n > 25) cErr('مش Bacon صح'); return A[n]; }).join('');
    }).filter(Boolean);
    if (!out.length) cErr('مش Bacon صح');
    return out.join(' ');
  }
  const A1 = cLatin((s) => {
    const r = cWords(s).map(w => cLetters(w).split('').map(c => A.indexOf(c) + 1).join(' ')).filter(Boolean).join(' / ');
    if (!r) cErr('مفيش حروف إنجليزية في النص');
    return r;
  });
  function a1Dec(s) {
    const out = s.trim().split(/\s*\/\s*/).map(w => cTok(w).map(x => { const n = +x; if (!/^\d+$/.test(x) || n < 1 || n > 26) cErr('مش A1Z26 صح'); return A[n - 1]; }).join('')).filter(Boolean);
    if (!out.length) cErr('مش A1Z26 صح');
    return out.join(' ');
  }
  const PB = 'ABCDEFGHIKLMNOPQRSTUVWXYZ';
  const polyEnc = cLatin((s) => {
    const r = cWords(s).map(w => cLetters(w).replace(/J/g, 'I').split('').map(c => { const i = PB.indexOf(c); return (Math.floor(i / 5) + 1) + '' + (i % 5 + 1); }).join(' ')).filter(Boolean).join(' / ');
    if (!r) cErr('مفيش حروف إنجليزية في النص');
    return r;
  });
  function polyDec(s) {
    const out = s.trim().split(/\s*\/\s*/).map(w => cTok(w).map(x => { if (!/^[1-5]{2}$/.test(x)) cErr('مش Polybius صح'); return PB[(x[0] - 1) * 5 + (+x[1] - 1)]; }).join('')).filter(Boolean);
    if (!out.length) cErr('مش Polybius صح');
    return out.join(' ');
  }
  const TP = 'ABCDEFGHIJLMNOPQRSTUVWXYZ';
  const tapEnc = cLatin((s) => {
    const r = cWords(s).map(w => cLetters(w).replace(/K/g, 'C').split('').map(c => { const i = TP.indexOf(c); return '.'.repeat(Math.floor(i / 5) + 1) + ' ' + '.'.repeat(i % 5 + 1); }).join(' | ')).filter(Boolean).join(' / ');
    if (!r) cErr('مفيش حروف إنجليزية في النص');
    return r;
  });
  function tapDec(s) {
    const out = s.trim().split(/\s*\/\s*/).map(w => w.split(/\s*\|\s*/).filter(x => x.trim()).map(l => {
      const t = cWords(l);
      if (t.length !== 2 || !t.every(x => /^\.{1,5}$/.test(x))) cErr('مش Tap code صح');
      return TP[(t[0].length - 1) * 5 + t[1].length - 1];
    }).join('')).filter(Boolean);
    if (!out.length) cErr('مش Tap code صح');
    return out.join(' ');
  }
  const NATO = ['Alfa','Bravo','Charlie','Delta','Echo','Foxtrot','Golf','Hotel','India','Juliett','Kilo','Lima','Mike','November','Oscar','Papa','Quebec','Romeo','Sierra','Tango','Uniform','Victor','Whiskey','Xray','Yankee','Zulu'];
  const NATO_D = ['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine'];
  const natoEnc = cLatin((s) => {
    const r = cWords(s).map(w => Array.from(w.toUpperCase()).map(c => /[A-Z]/.test(c) ? NATO[A.indexOf(c)] : /[0-9]/.test(c) ? NATO_D[+c] : '').filter(Boolean).join(' ')).filter(Boolean).join(' / ');
    if (!r) cErr('مفيش حروف أو أرقام إنجليزية في النص');
    return r;
  });
  function natoDec(s) {
    const map = {};
    NATO.forEach((w, i) => { map[w.toLowerCase()] = A[i]; });
    map.alpha = 'A'; map.juliet = 'J';
    NATO_D.forEach((w, i) => { map[w.toLowerCase()] = String(i); });
    const out = s.trim().split(/\s*\/\s*/).map(w => cWords(w).map(x => { const v = map[x.toLowerCase()]; if (v === undefined) cErr('كلمة مش من NATO: ' + x); return v; }).join('')).filter(Boolean);
    if (!out.length) cErr('مش NATO صح');
    return out.join(' ');
  }
  const hex32 = (n) => cPad(n >>> 0, 16, 8);
  function hashPad(bytes, le) {
    const b = bytes.slice();
    b.push(0x80);
    while (b.length % 64 !== 56) b.push(0);
    const bl = bytes.length * 8, hi = Math.floor(bl / 4294967296), lo = bl >>> 0;
    const w = le ? [lo, hi] : [hi, lo];
    w.forEach(x => { for (let i = 0; i < 4; i++) b.push(le ? (x >>> (8 * i)) & 255 : (x >>> (24 - 8 * i)) & 255); });
    return b;
  }
  function md5(bytes) {
    const K = [], S = [7,12,17,22,5,9,14,20,4,11,16,23,6,10,15,21];
    for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0;
    const b = hashPad(bytes, true);
    let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
    for (let o = 0; o < b.length; o += 64) {
      const M = [];
      for (let i = 0; i < 16; i++) M[i] = b[o + 4 * i] | (b[o + 4 * i + 1] << 8) | (b[o + 4 * i + 2] << 16) | (b[o + 4 * i + 3] << 24);
      let a = a0, bb = b0, c = c0, d = d0;
      for (let i = 0; i < 64; i++) {
        let f, g;
        if (i < 16) { f = (bb & c) | (~bb & d); g = i; }
        else if (i < 32) { f = (d & bb) | (~d & c); g = (5 * i + 1) % 16; }
        else if (i < 48) { f = bb ^ c ^ d; g = (3 * i + 5) % 16; }
        else { f = c ^ (bb | ~d); g = (7 * i) % 16; }
        f = (f + a + K[i] + M[g]) >>> 0;
        const s = S[(i >> 4) * 4 + (i % 4)];
        a = d; d = c; c = bb;
        bb = (bb + ((f << s) | (f >>> (32 - s)))) >>> 0;
      }
      a0 = (a0 + a) >>> 0; b0 = (b0 + bb) >>> 0; c0 = (c0 + c) >>> 0; d0 = (d0 + d) >>> 0;
    }
    return [a0, b0, c0, d0].map(x => { let h = ''; for (let i = 0; i < 4; i++) h += cPad((x >>> (8 * i)) & 255, 16, 2); return h; }).join('');
  }
  const rotl = (x, n) => (x << n) | (x >>> (32 - n));
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));
  function sha1(bytes) {
    const b = hashPad(bytes, false);
    let h0 = 0x67452301, h1 = 0xEFCDAB89, h2 = 0x98BADCFE, h3 = 0x10325476, h4 = 0xC3D2E1F0;
    for (let o = 0; o < b.length; o += 64) {
      const w = [];
      for (let i = 0; i < 16; i++) w[i] = (b[o + 4 * i] << 24) | (b[o + 4 * i + 1] << 16) | (b[o + 4 * i + 2] << 8) | b[o + 4 * i + 3];
      for (let i = 16; i < 80; i++) w[i] = rotl(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
      let a = h0, bb = h1, c = h2, d = h3, e = h4;
      for (let i = 0; i < 80; i++) {
        let f, k;
        if (i < 20) { f = (bb & c) | (~bb & d); k = 0x5A827999; }
        else if (i < 40) { f = bb ^ c ^ d; k = 0x6ED9EBA1; }
        else if (i < 60) { f = (bb & c) | (bb & d) | (c & d); k = 0x8F1BBCDC; }
        else { f = bb ^ c ^ d; k = 0xCA62C1D6; }
        const t = (rotl(a, 5) + f + e + k + w[i]) >>> 0;
        e = d; d = c; c = rotl(bb, 30) >>> 0; bb = a; a = t;
      }
      h0 = (h0 + a) >>> 0; h1 = (h1 + bb) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0; h4 = (h4 + e) >>> 0;
    }
    return [h0, h1, h2, h3, h4].map(hex32).join('');
  }
  const SHA_PRIMES = (() => { const p = []; for (let n = 2; p.length < 64; n++) if (p.every(q => n % q)) p.push(n); return p; })();
  const SHA_K = SHA_PRIMES.map(p => Math.floor((Math.pow(p, 1 / 3) % 1) * 4294967296) >>> 0);
  const SHA_H = SHA_PRIMES.slice(0, 8).map(p => Math.floor((Math.sqrt(p) % 1) * 4294967296) >>> 0);
  function sha256(bytes) {
    const b = hashPad(bytes, false);
    const H = SHA_H.slice();
    for (let o = 0; o < b.length; o += 64) {
      const w = [];
      for (let i = 0; i < 16; i++) w[i] = (b[o + 4 * i] << 24) | (b[o + 4 * i + 1] << 16) | (b[o + 4 * i + 2] << 8) | b[o + 4 * i + 3];
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let [a, bb, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + SHA_K[i] + w[i]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const mj = (a & bb) ^ (a & c) ^ (bb & c);
        const t2 = (S0 + mj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = bb; bb = a; a = (t1 + t2) >>> 0;
      }
      [a, bb, c, d, e, f, g, h].forEach((v, i) => { H[i] = (H[i] + v) >>> 0; });
    }
    return H.map(hex32).join('');
  }
  const CFMT = [
    { id: 'binary', g: 'enc', name: 'Binary', ar: 'ثنائي', ltr: 1, enc: (s) => cBytes(s).map(b => cPad(b, 2, 8)).join(' '), dec: (s) => cParse(s, /^[01]{1,8}$/, 2, 8, 'Binary') },
    { id: 'octal', g: 'enc', name: 'Octal', ar: 'ثُماني', ltr: 1, enc: (s) => cBytes(s).map(b => cPad(b, 8, 3)).join(' '), dec: (s) => cParse(s, /^[0-7]{1,3}$/, 8, 3, 'Octal') },
    { id: 'decimal', g: 'enc', name: 'Decimal', ar: 'بايتات عشرية', ltr: 1, enc: (s) => cBytes(s).join(' '), dec: (s) => cParse(s, /^\d{1,3}$/, 10, 1e9, 'Decimal') },
    { id: 'hex', g: 'enc', name: 'Hex', ar: 'ست عشري', ltr: 1, enc: (s) => cBytes(s).map(b => cPad(b, 16, 2)).join(' '), dec: (s) => cParse(s.replace(/0x/gi, ''), /^[0-9a-fA-F]{1,2}$/, 16, 2, 'Hex') },
    { id: 'ascii', g: 'enc', name: 'ASCII table', ar: 'جدول: حرف، عشري، Hex، Binary', ltr: 1, enc: asciiEnc, dec: asciiDec },
    { id: 'base32', g: 'enc', name: 'Base32', ar: '', ltr: 1, enc: (s) => b32Enc(cBytes(s)), dec: b32Dec },
    { id: 'base64', g: 'enc', name: 'Base64', ar: '', ltr: 1, enc: (s) => b64Enc(cBytes(s)), dec: b64Dec },
    { id: 'url', g: 'enc', name: 'URL', ar: 'ترميز الروابط', ltr: 1, enc: (s) => encodeURIComponent(s), dec: (s) => { try { return decodeURIComponent(s); } catch (e) { throw new Error('مش ترميز URL صح'); } } },
    { id: 'unicode', g: 'enc', name: 'Unicode', ar: '\\uXXXX', ltr: 1, enc: uniEnc, dec: uniDec },
    { id: 'html', g: 'enc', name: 'HTML entities', ar: '', ltr: 1, enc: htmlEnc, dec: htmlDec },
    { id: 'caesar', g: 'cip', name: 'Caesar', ar: 'قيصر', part: 1, enc: (s, P) => cShift(s, P.shift()), dec: (s, P) => cShift(s, -P.shift()) },
    { id: 'rot13', g: 'cip', name: 'ROT13', ar: '', part: 1, enc: (s) => cShift(s, 13), dec: (s) => cShift(s, 13) },
    { id: 'atbash', g: 'cip', name: 'Atbash', ar: '', part: 1, enc: atbash, dec: atbash },
    { id: 'vigenere', g: 'cip', name: 'Vigenère', ar: 'بمفتاح', part: 1, enc: (s, P) => vig(s, P.vkey(), false), dec: (s, P) => vig(s, P.vkey(), true) },
    { id: 'playfair', g: 'cip', name: 'Playfair', ar: 'بمفتاح (J=I)', ltr: 1, enc: pfEnc, dec: pfDec },
    { id: 'rail', g: 'cip', name: 'Rail Fence', ar: 'سور السكة', enc: (s, P) => railEnc(s, P.rails()), dec: (s, P) => railDec(s, P.rails()) },
    { id: 'bacon', g: 'cip', name: 'Bacon', ar: '', ltr: 1, enc: baconEnc, dec: baconDec },
    { id: 'a1z26', g: 'cip', name: 'A1Z26', ar: 'رقم لكل حرف', ltr: 1, enc: A1, dec: a1Dec },
    { id: 'polybius', g: 'cip', name: 'Polybius', ar: 'مربع (J=I)', ltr: 1, enc: polyEnc, dec: polyDec },
    { id: 'morse', g: 'cip', name: 'Morse', ar: 'مورس', ltr: 1, enc: morseEnc, dec: morseDec },
    { id: 'tap', g: 'cip', name: 'Tap code', ar: '(K=C)', ltr: 1, enc: tapEnc, dec: tapDec },
    { id: 'nato', g: 'cip', name: 'NATO', ar: 'الأبجدية الصوتية', ltr: 1, enc: natoEnc, dec: natoDec },
    { id: 'md5', g: 'hash', name: 'MD5', ar: 'اتجاه واحد', ltr: 1, enc: (s) => md5(cBytes(s)) },
    { id: 'sha1', g: 'hash', name: 'SHA-1', ar: 'اتجاه واحد', ltr: 1, enc: (s) => sha1(cBytes(s)) },
    { id: 'sha256', g: 'hash', name: 'SHA-256', ar: 'اتجاه واحد', ltr: 1, enc: (s) => sha256(cBytes(s)) }
  ];
  const C_GROUPS = [['enc', 'ترميز'], ['cip', 'شفرات'], ['hash', 'هاش'], ['dec', 'فك']];
  function cAuto(s) {
    const t = s.trim();
    if (!t) cErr('الخانة فاضية');
    const by = (id) => CFMT.filter(f => f.id === id)[0];
    const tries = [];
    if (/^[.\-\/\s]+$/.test(t) && /[.\-]/.test(t)) tries.push('morse');
    if (/^[01\s,]+$/.test(t)) tries.push('binary');
    if (/\\u/i.test(t)) tries.push('unicode');
    if (/&(#\d+|#x[0-9a-f]+|[a-z]+);/i.test(t)) tries.push('html');
    if (/%[0-9a-f]{2}/i.test(t)) tries.push('url');
    if (/^[\d\s,]+$/.test(t)) tries.push('decimal');
    if (/^(0x)?[0-9a-f\s]+$/i.test(t)) tries.push('hex');
    if (/^[A-Z2-7\s]+=*$/i.test(t) && t.replace(/\s+/g, '').replace(/=+$/, '').length >= 8) tries.push('base32');
    if (/^[A-Za-z0-9+\/=\s]+$/.test(t)) tries.push('base64');
    for (const id of tries) {
      try { const f = by(id); return { fmt: f.name, text: f.dec(t, {}) }; } catch (e) {}
    }
    cErr('مش قادر أعرف الصيغة تلقائي، اختارها من القايمة');
  }
  function cCopy(txt, btn) {
    const old = btn.dataset.lbl || btn.textContent;
    btn.dataset.lbl = old;
    const done = () => {
      btn.textContent = 'اتنسخ ✓';
      btn.classList.add('copied');
      setTimeout(() => { btn.textContent = old; btn.classList.remove('copied'); }, 1200);
    };
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = txt;
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {}
      document.body.removeChild(ta);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fallback);
    else fallback();
  }
  function cipherTool(root) {
    root.appendChild(el(`
      <div class="ciph">
        <textarea class="inp ciph-in" rows="2" placeholder="اكتب أو الصق أي نص هنا… مثال: Amr أو كلمة بالعربي" aria-label="النص"></textarea>
        <div class="ciph-params">
          <label><span>إزاحة قيصر</span><input class="inp p-shift" type="number" min="1" max="25" value="3" inputmode="numeric"></label>
          <label><span>عدد Rails</span><input class="inp p-rails" type="number" min="2" max="12" value="3" inputmode="numeric"></label>
          <label><span>مفتاح Vigenère</span><input class="inp p-vkey" type="text" value="KEY" dir="ltr" autocomplete="off"></label>
          <label><span>مفتاح Playfair</span><input class="inp p-pkey" type="text" value="KEYWORD" dir="ltr" autocomplete="off"></label>
        </div>
        <div class="ciph-tabs" role="tablist">${C_GROUPS.map((g, i) => `<button type="button" class="ciph-tab${i ? '' : ' on'}" data-g="${g[0]}">${g[1]}</button>`).join('')}</div>
        <div class="ciph-panel" data-p="enc"></div>
        <div class="ciph-panel" data-p="cip" hidden></div>
        <div class="ciph-panel" data-p="hash" hidden></div>
        <div class="ciph-panel" data-p="dec" hidden>
          <textarea class="inp ciph-dec-in" rows="3" dir="ltr" placeholder="الصق القيمة المشفرة هنا…" aria-label="القيمة المشفرة"></textarea>
          <div class="field-row" style="margin-top:8px">
            <select class="inp ciph-dec-fmt" aria-label="الصيغة"></select>
          </div>
          <div class="out ciph-dec-out" dir="auto">—</div>
          <div class="field-row" style="margin-top:8px"><button type="button" class="btn ghost ciph-copy ciph-dec-copy" disabled>نسخ</button></div>
          <p class="hint">الفك بيستخدم نفس الإزاحة والمفاتيح اللي فوق. الاكتشاف التلقائي بيشتغل مع: Binary، Hex، Decimal، Base32، Base64، Morse، URL، Unicode، HTML.</p>
        </div>
        <p class="hint ciph-foot">كل حاجة بتتحول على جهازك بس، مفيش أي حاجة بتتبعت لسيرفر. الترميزات بتشتغل على بايتات UTF-8 فبتستحمل العربي. الشفرات اللاتينية (Playfair، Bacon، Polybius، NATO، Morse، Tap، A1Z26) للإنجليزي بس. الهاش اتجاه واحد ومش بيتفك.</p>
      </div>`));

    const inEl = root.querySelector('.ciph-in');
    const num = (sel, lo, hi, d) => () => { const n = parseInt(root.querySelector(sel).value, 10); return isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };
    const P = {
      shift: num('.p-shift', 1, 25, 3),
      rails: num('.p-rails', 2, 12, 3),
      vkey: () => root.querySelector('.p-vkey').value,
      pkey: () => root.querySelector('.p-pkey').value
    };

    const rows = [];
    CFMT.forEach(f => {
      const panel = root.querySelector(`[data-p="${f.g}"]`);
      const row = el(`<div class="ciph-row">
        <div class="cr-head">
          <span class="cr-name"><b dir="ltr">${f.name}</b>${f.ar ? ' <i>' + f.ar + '</i>' : ''}</span>
          <button class="btn ghost ciph-copy" type="button" disabled>نسخ</button>
        </div>
        <div class="ciph-val empty" dir="${f.ltr ? 'ltr' : 'auto'}">—</div>
      </div>`);
      panel.appendChild(row);
      const r = { f, val: row.querySelector('.ciph-val'), btn: row.querySelector('.ciph-copy') };
      r.btn.addEventListener('click', () => { if (r.val.dataset.v) cCopy(r.val.dataset.v, r.btn); });
      rows.push(r);
    });
    function update() {
      const s = inEl.value;
      rows.forEach(r => {
        delete r.val.dataset.v;
        r.btn.disabled = true;
        r.val.classList.add('empty');
        if (!s) { r.val.textContent = '—'; return; }
        try {
          const v = r.f.enc(s, P);
          r.val.textContent = v;
          r.val.dataset.v = v;
          r.val.classList.remove('empty');
          r.btn.disabled = false;
        } catch (e) { r.val.textContent = e.message; }
      });
    }

    const tabs = root.querySelectorAll('.ciph-tab');
    tabs.forEach(t => t.addEventListener('click', () => {
      tabs.forEach(x => x.classList.toggle('on', x === t));
      root.querySelectorAll('.ciph-panel').forEach(p => { p.hidden = p.dataset.p !== t.dataset.g; });
    }));

    const decIn = root.querySelector('.ciph-dec-in');
    const decFmt = root.querySelector('.ciph-dec-fmt');
    const decOut = root.querySelector('.ciph-dec-out');
    const decCopy = root.querySelector('.ciph-dec-copy');
    decFmt.innerHTML = '<option value="auto">اكتشاف تلقائي</option>' +
      [['enc', 'ترميز'], ['cip', 'شفرات']].map(g => `<optgroup label="${g[1]}">${CFMT.filter(f => f.g === g[0] && f.dec).map(f => `<option value="${f.id}">${f.name}</option>`).join('')}</optgroup>`).join('');
    function runDec() {
      const s = decIn.value;
      delete decOut.dataset.v;
      decCopy.disabled = true;
      decOut.classList.remove('err');
      if (!s.trim()) { decOut.textContent = '—'; return; }
      try {
        let res, det = '';
        if (decFmt.value === 'auto') { const d = cAuto(s); res = d.text; det = d.fmt; }
        else res = CFMT.filter(f => f.id === decFmt.value)[0].dec(s, P);
        decOut.textContent = res;
        decOut.dataset.v = res;
        decCopy.disabled = false;
        if (det) { const sm = document.createElement('small'); sm.textContent = 'اتعرفت كـ ' + det; decOut.appendChild(sm); }
      } catch (e) { decOut.textContent = e.message; decOut.classList.add('err'); }
    }
    decIn.addEventListener('input', runDec);
    decFmt.addEventListener('change', runDec);
    decCopy.addEventListener('click', () => { if (decOut.dataset.v) cCopy(decOut.dataset.v, decCopy); });

    inEl.addEventListener('input', update);
    root.querySelectorAll('.ciph-params input').forEach(i => i.addEventListener('input', () => { update(); runDec(); }));
    update();
  }
  function pwgen(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp len" type="number" min="8" max="128" value="16" aria-label="الطول"></div>
      <div class="field-row">
        <label><input type="checkbox" class="lo" checked> a-z</label>
        <label><input type="checkbox" class="up" checked> A-Z</label>
        <label><input type="checkbox" class="dg" checked> 0-9</label>
        <label><input type="checkbox" class="sy" checked> رموز</label>
      </div>
      <div class="out" style="direction:ltr;word-break:break-all">—</div>
      <div class="field-row"><button class="btn gen">ولّد</button> <button class="btn ghost cp">انسخ</button></div>
      <p class="hint"></p></div>`));
    const q = (s) => root.querySelector(s);
    function gen() {
      let pool = '';
      if (q('.lo').checked) pool += 'abcdefghijklmnopqrstuvwxyz';
      if (q('.up').checked) pool += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      if (q('.dg').checked) pool += '0123456789';
      if (q('.sy').checked) pool += '!@#$%^&*()-_=+[]{};:,.?';
      const n = Math.min(128, Math.max(8, parseInt(q('.len').value) || 16));
      if (!pool) { q('.out').textContent = 'اختار نوع حروف واحد على الأقل'; return; }
      const lim = Math.floor(4294967296 / pool.length) * pool.length;
      const arr = new Uint32Array(1); let s = '';
      while (s.length < n) { crypto.getRandomValues(arr); if (arr[0] < lim) s += pool[arr[0] % pool.length]; }
      q('.out').textContent = s;
      q('.hint').textContent = 'الإنتروبي ≈ ' + (n * Math.log2(pool.length)).toFixed(0) + ' بت. بتتولّد في المتصفح ومبتتبعتش لأي مكان.';
    }
    q('.gen').addEventListener('click', gen);
    q('.cp').addEventListener('click', () => { if (navigator.clipboard) navigator.clipboard.writeText(q('.out').textContent); });
    gen();
  }
  function pwstrength(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp pw" type="text" dir="ltr" placeholder="اكتب الباسورد للتجربة" autocomplete="off"></div>
      <div class="out">—</div><p class="hint"></p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const p = q('.pw').value;
      if (!p) { q('.out').textContent = '—'; q('.hint').textContent = 'بيتحسب في المتصفح بس. متكتبش باسورد حقيقي بتستخدمه.'; return; }
      let pool = 0;
      if (/[a-z]/.test(p)) pool += 26; if (/[A-Z]/.test(p)) pool += 26; if (/[0-9]/.test(p)) pool += 10; if (/[^A-Za-z0-9]/.test(p)) pool += 32;
      const bits = p.length * Math.log2(pool);
      const lvl = bits < 40 ? 'ضعيف' : bits < 60 ? 'متوسط' : bits < 80 ? 'قوي' : 'قوي جدًا';
      q('.out').innerHTML = `${lvl} <small>≈ ${bits.toFixed(0)} بت</small>`;
      q('.hint').textContent = `الطول ${p.length} × log2(${pool}). ده تقدير للحد الأقصى لو الباسورد عشوائي. الكلمات الشائعة وأنماط الكيبورد أضعف من كده بكتير.`;
    });
  }
  function regexTool(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp re" dir="ltr" placeholder="النمط مثلاً \\d+"><input class="inp fl" dir="ltr" value="g" style="max-width:80px" aria-label="flags"></div>
      <div class="field-row"><textarea class="inp tx" dir="ltr" rows="4" placeholder="النص للتجربة"></textarea></div>
      <div class="out">—</div><p class="hint"></p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const src = q('.re').value, txt = q('.tx').value;
      if (!src) { q('.out').textContent = '—'; q('.hint').textContent = ''; return; }
      let r;
      try { r = new RegExp(src, q('.fl').value.replace(/[^dgimsuy]/g, '')); } catch (e) { q('.out').innerHTML = '<span class="err">' + escH(e.message) + '</span>'; q('.hint').textContent = ''; return; }
      const ms = []; let m; const g = r.global;
      if (g) { r.lastIndex = 0; while ((m = r.exec(txt)) && ms.length < 200) { ms.push(m); if (m[0] === '') r.lastIndex++; } }
      else { m = r.exec(txt); if (m) ms.push(m); }
      q('.out').innerHTML = ms.length + ' <small>تطابق</small>';
      q('.hint').innerHTML = ms.slice(0, 20).map(x => '<code dir="ltr">' + escH(x[0]) + '</code> @' + x.index + (x.length > 1 ? ' [' + x.slice(1).map(v => escH(v)).join(', ') + ']' : '')).join('<br>');
    });
  }
  function jwt(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><textarea class="inp tk" rows="3" placeholder="الصق التوكن هنا (header.payload.signature)" aria-label="التوكن"></textarea></div>
      <div class="out">—</div>
      <p class="hint">الأداة بتفك الهيدر والـpayload محليًا في المتصفح. مش بترسل التوكن لأي مكان ومش بتخزّنه — اقفل الصفحة يختفي.</p></div>`));
    const q = (s) => root.querySelector(s);
    const b64u = (s) => {
      s = s.replace(/-/g, '+').replace(/_/g, '/');
      while (s.length % 4) s += '=';
      const bin = atob(s);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder('utf-8').decode(bytes);
    };
    function calc() {
      const raw = q('.tk').value.trim();
      if (!raw) { q('.out').innerHTML = '—'; return; }
      const parts = raw.split('.');
      if (parts.length < 2) { q('.out').innerHTML = '<span class="err">ده مش JWT — لازم يكون ٣ أجزاء مفصولة بنقطة</span>'; return; }
      let head, body;
      try { head = JSON.parse(b64u(parts[0])); } catch (e) { q('.out').innerHTML = '<span class="err">الهيدر مش JSON صالح</span>'; return; }
      try { body = JSON.parse(b64u(parts[1])); } catch (e) { q('.out').innerHTML = '<span class="err">الـpayload مش JSON صالح</span>'; return; }
      let html = '<b>الهيدر</b><pre dir="ltr" style="text-align:left;white-space:pre-wrap">' + escT(JSON.stringify(head, null, 2)) + '</pre>';
      html += '<b>الـpayload</b><pre dir="ltr" style="text-align:left;white-space:pre-wrap">' + escT(JSON.stringify(body, null, 2)) + '</pre>';
      if (typeof body.exp === 'number') {
        const d = new Date(body.exp * 1000);
        const diff = body.exp * 1000 - Date.now();
        const st = diff > 0 ? '<b>شغال</b> — فاضل ' + fmt(Math.round(diff / 60000)) + ' دقيقة' : '<span class="err">منتهي</span> من ' + fmt(Math.round(-diff / 60000)) + ' دقيقة';
        html += '<b>exp:</b> ' + escT(d.toLocaleString('ar-EG')) + ' · ' + st;
      }
      if (typeof body.iat === 'number') html += '<br><b>iat:</b> ' + escT(new Date(body.iat * 1000).toLocaleString('ar-EG'));
      html += '<br><small>التوقيع مش بيتفحص — ده محتاج المفتاح السري على السيرفر.</small>';
      q('.out').innerHTML = html;
    }
    q('.tk').addEventListener('input', calc);
    calc();
  }

  /* 5) Unix timestamp ↔ تاريخ */
  function unixtime(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp ts" type="number" step="1" placeholder="Unix timestamp (ثواني أو مللي)" aria-label="Unix timestamp"></div>
      <div class="field-row"><input class="inp dt" type="datetime-local" aria-label="تاريخ ووقت"></div>
      <div class="out">—</div>
      <p class="hint">الفرق بين ثواني ومللي بيتحدد من طول الرقم (١٣ رقم = مللي). الأداة بتفترض إن السيرفر بتاعك UTC.</p></div>`));
    const q = (s) => root.querySelector(s);
    function fromTs() {
      let v = parseFloat(q('.ts').value);
      if (!isFinite(v)) { q('.out').textContent = '—'; return; }
      if (String(Math.trunc(Math.abs(v))).length >= 13) v = v / 1000;
      const d = new Date(v * 1000);
      if (isNaN(d.getTime())) { q('.out').innerHTML = '<span class="err">رقم مش صالح</span>'; return; }
      q('.dt').value = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      q('.out').innerHTML = '<b>' + escT(d.toLocaleString('ar-EG')) + '</b><br><small>UTC: ' + escT(d.toISOString()) + ' · ثواني: ' + fmt(v) + '</small>';
    }
    function fromDate() {
      const v = q('.dt').value;
      if (!v) { q('.out').textContent = '—'; return; }
      const d = new Date(v);
      if (isNaN(d.getTime())) { q('.out').innerHTML = '<span class="err">تاريخ مش صالح</span>'; return; }
      const s = Math.floor(d.getTime() / 1000);
      q('.ts').value = s;
      q('.out').innerHTML = '<b>' + fmt(s) + '</b> ثانية<br><small>مللي: ' + fmt(s * 1000) + ' · UTC: ' + escT(d.toISOString()) + '</small>';
    }
    q('.ts').addEventListener('input', fromTs);
    q('.dt').addEventListener('change', fromDate);
    q('.ts').value = Math.floor(Date.now() / 1000);
    fromTs();
  }

  /* 6) مقارنة نصين */
  function textdiff(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><textarea class="inp a" rows="4" placeholder="النص القديم" aria-label="النص القديم"></textarea></div>
      <div class="field-row"><textarea class="inp b" rows="4" placeholder="النص الجديد" aria-label="النص الجديد"></textarea></div>
      <div class="out" dir="ltr" style="text-align:left"></div>
      <p class="hint">مقارنة على مستوى السطر: الأحمر اتشال، الأخضر اتضاف، والرمادي زي ما هو.</p></div>`));
    const q = (s) => root.querySelector(s);
    function lcs(x, y) {
      const n = x.length, m = y.length;
      const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
      for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = x[i] === y[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      const out = [];
      let i = 0, j = 0;
      while (i < n && j < m) {
        if (x[i] === y[j]) { out.push(['=', x[i]]); i++; j++; }
        else if (dp[i + 1][j] >= dp[i][j + 1]) { out.push(['-', x[i]]); i++; }
        else { out.push(['+', y[j]]); j++; }
      }
      while (i < n) { out.push(['-', x[i]]); i++; }
      while (j < m) { out.push(['+', y[j]]); j++; }
      return out;
    }
    function calc() {
      const A = q('.a').value.replace(/\r/g, '').split('\n');
      const B = q('.b').value.replace(/\r/g, '').split('\n');
      if (!q('.a').value && !q('.b').value) { q('.out').innerHTML = ''; return; }
      const d = lcs(A, B);
      let add = 0, del = 0;
      const html = d.map(([k, line]) => {
        if (k === '+') add++;
        if (k === '-') del++;
        const color = k === '+' ? '#22c55e' : k === '-' ? '#ef4444' : 'inherit';
        const bg = k === '+' ? 'rgba(34,197,94,.12)' : k === '-' ? 'rgba(239,68,68,.12)' : 'transparent';
        return '<div style="color:' + color + ';background:' + bg + ';padding:2px 6px;white-space:pre-wrap;border-radius:4px"><b>' + k + '</b> ' + escT(line) + '</div>';
      }).join('');
      q('.out').innerHTML = '<div style="margin-bottom:6px"><small>' + fmt(add) + ' سطر مضاف · ' + fmt(del) + ' سطر محذوف</small></div>' + html;
    }
    bind(root, calc);
  }

  /* 7) JSON ↔ CSV */
  function jsoncsv(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><select class="inp dir"><option value="j2c">JSON → CSV</option><option value="c2j">CSV → JSON</option></select></div>
      <div class="field-row"><textarea class="inp src" rows="5" dir="ltr" placeholder='[{"name":"Ali","age":20}]' aria-label="المدخل"></textarea></div>
      <div class="field-row"><button class="btn cp" type="button">انسخ الناتج</button></div>
      <div class="out" dir="ltr" style="text-align:left;white-space:pre-wrap"></div>
      <p class="hint">JSON→CSV بيشتغل مع مصفوفة كائنات (المفاتيح بتبقى الأعمدة). CSV→JSON بيرجّع مصفوفة كائنات، والأرقام بتتحول أرقام.</p></div>`));
    const q = (s) => root.querySelector(s);
    let last = '';
    const cell = (v) => {
      const s = v === null || v === undefined ? '' : String(v);
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    function calc() {
      const src = q('.src').value.trim();
      if (!src) { q('.out').textContent = ''; return; }
      try {
        if (q('.dir').value === 'j2c') {
          const data = JSON.parse(src);
          const arr = Array.isArray(data) ? data : [data];
          if (!arr.length) throw new Error('المصفوفة فاضية');
          const keys = [];
          arr.forEach(o => Object.keys(o || {}).forEach(k => { if (keys.indexOf(k) === -1) keys.push(k); }));
          last = [keys.map(cell).join(',')].concat(arr.map(o => keys.map(k => cell(o && o[k])).join(','))).join('\n');
        } else {
          const rows = [];
          let cur = '', row = [], inQ = false;
          for (let i = 0; i < src.length; i++) {
            const c = src[i];
            if (inQ) {
              if (c === '"' && src[i + 1] === '"') { cur += '"'; i++; }
              else if (c === '"') inQ = false;
              else cur += c;
            } else if (c === '"') inQ = true;
            else if (c === ',') { row.push(cur); cur = ''; }
            else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
            else if (c !== '\r') cur += c;
          }
          row.push(cur); rows.push(row);
          const head = rows.shift() || [];
          const objs = rows.filter(r => r.some(x => x !== '')).map(r => {
            const o = {};
            head.forEach((h, i) => {
              const v = r[i] === undefined ? '' : r[i];
              o[h] = v !== '' && isFinite(Number(v)) && String(Number(v)) === v ? Number(v) : v;
            });
            return o;
          });
          last = JSON.stringify(objs, null, 2);
        }
        q('.out').textContent = last;
      } catch (e) {
        last = '';
        q('.out').innerHTML = '<span class="err">مش قادر يحوّل: ' + escT(e.message || String(e)) + '</span>';
      }
    }
    q('.cp').addEventListener('click', () => {
      if (!last) return;
      navigator.clipboard.writeText(last).then(() => { q('.cp').textContent = 'اتنسخ ✓'; setTimeout(() => { q('.cp').textContent = 'انسخ الناتج'; }, 1200); }).catch(() => {});
    });
    q('.src').addEventListener('input', calc);
    q('.dir').addEventListener('change', calc);
    calc();
  }

  /* 8) شرح cron */
  function cronexplain(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp cx" dir="ltr" placeholder="*/15 9-17 * * 1-5" aria-label="تعبير cron"></div>
      <div class="field-row"><button class="btn ghost ex1" type="button">مثال: كل ربع ساعة في وقت الشغل</button></div>
      <div class="out">—</div>
      <p class="hint">خمس خانات بالترتيب: الدقيقة (0-59) · الساعة (0-23) · يوم الشهر (1-31) · الشهر (1-12) · يوم الأسبوع (0-6 والأحد = 0).</p></div>`));
    const q = (s) => root.querySelector(s);
    const NAMES = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    function parseField(f, min, max) {
      const out = new Set();
      f.split(',').forEach(part => {
        let step = 1, base = part;
        const slash = part.split('/');
        if (slash.length === 2) { base = slash[0]; step = parseInt(slash[1], 10); }
        if (base === '*' || base === '') { for (let i = min; i <= max; i += step) out.add(i); return; }
        const range = base.split('-');
        if (range.length === 2) {
          const a = parseInt(range[0], 10), b = parseInt(range[1], 10);
          if (!isFinite(a) || !isFinite(b)) throw new Error('مدى مش صالح: ' + base);
          for (let i = a; i <= b; i += step) out.add(i);
        } else {
          const v = parseInt(base, 10);
          if (!isFinite(v)) throw new Error('قيمة مش صالحة: ' + base);
          if (step > 1) { for (let i = v; i <= max; i += step) out.add(i); } else out.add(v);
        }
      });
      return Array.from(out).sort((a, b) => a - b);
    }
    function explain(parts) {
      const [mi, ho, dom, mo, dow] = parts;
      const bits = [];
      if (mi === '*' && ho === '*') bits.push('كل دقيقة');
      else if (ho === '*') bits.push('كل ساعة عند الدقيقة ' + mi.split(',').join(' و'));
      else if (mi === '*') bits.push('كل دقيقة خلال الساعة ' + ho);
      else bits.push('عند الدقيقة ' + mi + ' والساعة ' + ho);
      if (dom !== '*') bits.push('يوم ' + dom + ' من الشهر');
      if (mo !== '*') bits.push('في شهور: ' + mo.split(',').map(m => MONTHS[(parseInt(m, 10) - 1 + 12) % 12] || m).join(', '));
      if (dow !== '*') bits.push('أيام: ' + dow.split(',').map(d => NAMES[parseInt(d, 10) % 7] || d).join(', '));
      return bits.join(' · ');
    }
    function nextRuns(parts, count) {
      const [mi, ho, dom, mo, dow] = parts;
      const mins = parseField(mi, 0, 59), hours = parseField(ho, 0, 23), doms = parseField(dom, 1, 31), mos = parseField(mo, 1, 12), dows = parseField(dow, 0, 6);
      const res = [];
      const d = new Date();
      d.setSeconds(0, 0);
      d.setMinutes(d.getMinutes() + 1);
      for (let guard = 0; guard < 366 * 24 * 60 && res.length < count; guard++) {
        if (mos.indexOf(d.getMonth() + 1) !== -1 && doms.indexOf(d.getDate()) !== -1 && dows.indexOf(d.getDay()) !== -1 && hours.indexOf(d.getHours()) !== -1 && mins.indexOf(d.getMinutes()) !== -1) res.push(new Date(d.getTime()));
        d.setMinutes(d.getMinutes() + 1);
      }
      return res;
    }
    function calc() {
      const raw = q('.cx').value.trim().replace(/\s+/g, ' ');
      if (!raw) { q('.out').innerHTML = '—'; return; }
      const parts = raw.split(' ');
      if (parts.length !== 5) { q('.out').innerHTML = '<span class="err">لازم ٥ خانات بالظبط — انت كتبت ' + parts.length + '</span>'; return; }
      try {
        let html = '<b>' + escT(explain(parts)) + '</b>';
        const runs = nextRuns(parts, 5);
        html += runs.length
          ? '<br><small>الجلسات الجاية:</small><br>' + runs.map(r => '• ' + escT(r.toLocaleString('ar-EG', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))).join('<br>')
          : '<br><span class="err">مفيش جلسة في السنة الجاية — راجع التعبير</span>';
        q('.out').innerHTML = html;
      } catch (e) {
        q('.out').innerHTML = '<span class="err">' + escT(e.message || String(e)) + '</span>';
      }
    }
    q('.cx').addEventListener('input', calc);
    q('.ex1').addEventListener('click', () => { q('.cx').value = '*/15 9-17 * * 1-5'; calc(); });
    calc();
  }

  /* 9) تفقيط */
  function digits(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><textarea class="inp src" rows="4" placeholder="١٢٣ أو 123" aria-label="النص"></textarea></div>
      <div class="field-row"><button class="btn ghost ar2" type="button">للأرقام العربية</button><button class="btn ghost en2" type="button">للأرقام الإنجليزية</button></div>
      <div class="out" style="white-space:pre-wrap">—</div>
      <p class="hint">بيحوّل في الاتجاهين في نفس الوقت: ٠١٢٣٤٥٦٧٨٩ ↔ 0123456789.</p></div>`));
    const q = (s) => root.querySelector(s);
    const toEn = (s) => s.replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
    const toAr = (s) => s.replace(/[0-9]/g, d => ARD[+d]);
    function calc() {
      const v = q('.src').value;
      if (!v) { q('.out').textContent = '—'; return; }
      q('.out').innerHTML = '<b>إنجليزي:</b> <span dir="ltr">' + escT(toEn(v)) + '</span><br><b>عربي:</b> ' + escT(toAr(v));
    }
    q('.ar2').addEventListener('click', () => { q('.src').value = toAr(q('.src').value); calc(); });
    q('.en2').addEventListener('click', () => { q('.src').value = toEn(q('.src').value); calc(); });
    q('.src').addEventListener('input', calc);
    calc();
  }

  /* 12) استهلاك البنزين */
  const b64 = (buf) => btoa(String.fromCharCode.apply(null, new Uint8Array(buf)));
  const unb64 = (s) => { const bin = atob(s); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };
  function aesenc(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp pw" type="password" placeholder="كلمة السر" aria-label="كلمة السر"></div>
      <div class="field-row"><textarea class="inp msg" rows="3" placeholder="النص" aria-label="النص"></textarea></div>
      <div class="field-row"><button class="btn enc" type="button">تشفير</button><button class="btn ghost dec" type="button">فك التشفير</button></div>
      <div class="out" dir="ltr" style="text-align:left;white-space:pre-wrap;word-break:break-all">—</div>
      <p class="hint">AES-GCM 256 ومفتاح مشتق من كلمة السر بـPBKDF2-SHA256 (١٠٠ ألف دورة) وملح عشوائي. كله في المتصفح — كلمة السر مش بتتبعت ولا بتتخزن.</p></div>`));
    const q = (s) => root.querySelector(s);
    async function key(salt) {
      const base = await crypto.subtle.importKey('raw', enc.encode(q('.pw').value), 'PBKDF2', false, ['deriveKey']);
      return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    }
    q('.enc').addEventListener('click', async () => {
      try {
        const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
        const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(salt), enc.encode(q('.msg').value));
        q('.out').textContent = b64(salt) + '.' + b64(iv) + '.' + b64(ct);
      } catch (e) { q('.out').textContent = 'مش قادر يشفّر: ' + e.message; }
    });
    q('.dec').addEventListener('click', async () => {
      try {
        const p = q('.msg').value.trim().split('.');
        if (p.length !== 3) { q('.out').textContent = 'الصق الناتج كامل (٣ أجزاء مفصولة بنقطة)'; return; }
        const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(p[1]) }, await key(unb64(p[0])), unb64(p[2]));
        q('.out').textContent = dec.decode(pt);
      } catch (e) { q('.out').textContent = 'فشل الفك — كلمة السر غلط أو النص متغيّر'; }
    });
  }

  /* 2) مفاتيح RSA وECDSA */
  function keygen(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><select class="inp kind"><option value="rsa">RSA 2048 (تشفير وتوقيع)</option><option value="ecdsa">ECDSA P-256 (توقيع)</option></select></div>
      <div class="field-row"><button class="btn gen" type="button">ولّد المفاتيح</button><button class="btn ghost cp" type="button">انسخ</button></div>
      <div class="out" dir="ltr" style="text-align:left;white-space:pre-wrap;font-size:11px;max-height:320px;overflow:auto">—</div>
      <p class="hint">التوليد في المتصفح بـWebCrypto. المفاتيح بتظهر هنا بس — لو قفلت الصفحة تختفي. المفتاح الخاص مينفعش يتبعت لحد.</p></div>`));
    const q = (s) => root.querySelector(s);
    let last = '';
    const pem = (buf, label) => {
      const b = b64(buf).replace(/(.{64})/g, '$1\n').trim();
      return '-----BEGIN ' + label + '-----\n' + b + '\n-----END ' + label + '-----';
    };
    q('.gen').addEventListener('click', async () => {
      q('.out').textContent = 'بيولّد…';
      try {
        if (q('.kind').value === 'rsa') {
          const kp = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
          last = pem(await crypto.subtle.exportKey('spki', kp.publicKey), 'PUBLIC KEY') + '\n\n' + pem(await crypto.subtle.exportKey('pkcs8', kp.privateKey), 'PRIVATE KEY');
        } else {
          const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
          last = pem(await crypto.subtle.exportKey('spki', kp.publicKey), 'PUBLIC KEY') + '\n\n' + pem(await crypto.subtle.exportKey('pkcs8', kp.privateKey), 'PRIVATE KEY');
        }
        q('.out').textContent = last;
      } catch (e) { q('.out').textContent = 'فشل التوليد: ' + e.message; }
    });
    q('.cp').addEventListener('click', () => { if (last) navigator.clipboard.writeText(last).then(() => { q('.cp').textContent = 'اتنسخ ✓'; setTimeout(() => { q('.cp').textContent = 'انسخ'; }, 1200); }).catch(() => {}); });
  }

  /* 3) UUID و ULID */
  function uuidgen(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><button class="btn g1" type="button">UUID v4 جديد</button><button class="btn ghost g2" type="button">ULID جديد</button></div>
      <div class="out" dir="ltr" style="text-align:left;font-size:15px">—</div>
      <p class="hint">UUID v4 عشوائي بالكامل. ULID: ٤٨ بت وقت (ملي ثانية) + ٨٠ بت عشوائي، وبيترتب زمنيًا — مفيد كمفتاح أساس في قواعد البيانات.</p></div>`));
    const q = (s) => root.querySelector(s);
    const CROCK = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
    function ulid() {
      let t = Date.now(), ts = '';
      for (let i = 0; i < 10; i++) { ts = CROCK[t % 32] + ts; t = Math.floor(t / 32); }
      const r = crypto.getRandomValues(new Uint8Array(16));
      let out = ts;
      for (let i = 0; i < 16; i++) out += CROCK[r[i] % 32];
      return out;
    }
    q('.g1').addEventListener('click', () => { q('.out').textContent = crypto.randomUUID ? crypto.randomUUID() : 'المتصفح مش بيدعم randomUUID'; });
    q('.g2').addEventListener('click', () => { q('.out').textContent = ulid(); });
    q('.g1').click();
  }

  /* 4) هاشات و CRC32 */
  function hashes(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><textarea class="inp src" rows="3" placeholder="النص" aria-label="النص"></textarea></div>
      <div class="field-row"><input class="inp key" placeholder="مفتاح HMAC (اختياري)" aria-label="مفتاح HMAC"></div>
      <div class="out" dir="ltr" style="text-align:left;white-space:pre-wrap;word-break:break-all;font-size:12px">—</div>
      <p class="hint">SHA-256 وSHA-512 بـWebCrypto، وHMAC-SHA256 لو دخلت مفتاح، وCRC32 (فحص تكامل مش تشفير).</p></div>`));
    const q = (s) => root.querySelector(s);
    const hex = (buf) => Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    let table = null;
    function crc32(str) {
      if (!table) { table = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; table[n] = c >>> 0; } }
      const bytes = enc.encode(str);
      let crc = 0xFFFFFFFF;
      for (let i = 0; i < bytes.length; i++) crc = (crc >>> 8) ^ table[(crc ^ bytes[i]) & 0xFF];
      return ((crc ^ 0xFFFFFFFF) >>> 0).toString(16).padStart(8, '0');
    }
    async function calc() {
      const v = q('.src').value;
      if (!v) { q('.out').textContent = '—'; return; }
      const data = enc.encode(v);
      const s256 = await crypto.subtle.digest('SHA-256', data);
      const s512 = await crypto.subtle.digest('SHA-512', data);
      let html = 'SHA-256: ' + hex(s256) + '\nSHA-512: ' + hex(s512) + '\nCRC32: ' + crc32(v);
      const k = q('.key').value;
      if (k) {
        const key = await crypto.subtle.importKey('raw', enc.encode(k), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
        html += '\nHMAC-SHA256: ' + hex(await crypto.subtle.sign('HMAC', key, data));
      }
      q('.out').textContent = html;
    }
    bind(root, calc);
  }

  /* 5) curl ↔ fetch */
  function curl2fetch(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><textarea class="inp src" rows="5" dir="ltr" placeholder="curl -X POST https://api.example.com -H 'Content-Type: application/json' -d '{\\"a\\":1}'" aria-label="أمر curl"></textarea></div>
      <div class="out" dir="ltr" style="text-align:left;white-space:pre-wrap;font-size:12px">—</div>
      <p class="hint">بيدعم -X و-H و-d/--data و--data-raw و-u (Basic auth) و-b (كوكيز). الأسطر المتعددة بـ\\ في الآخر بتتجمع.</p></div>`));
    const q = (s) => root.querySelector(s);
    function tokenize(cmd) {
      const out = [];
      let cur = '', q2 = null, i = 0;
      cmd = cmd.replace(/\\\r?\n/g, ' ');
      while (i < cmd.length) {
        const c = cmd[i];
        if (q2) {
          if (c === q2) { q2 = null; i++; }
          else if (c === '\\' && q2 === '"') { cur += cmd[i + 1] || ''; i += 2; }
          else { cur += c; i++; }
        } else if (c === '"' || c === "'") { q2 = c; i++; }
        else if (/\s/.test(c)) { if (cur) { out.push(cur); cur = ''; } i++; }
        else { cur += c; i++; }
      }
      if (cur) out.push(cur);
      return out;
    }
    function calc() {
      const raw = q('.src').value.trim();
      if (!raw) { q('.out').textContent = '—'; return; }
      const t = tokenize(raw);
      if (t[0] !== 'curl') { q('.out').innerHTML = '<span class="err">لازم يبدأ بـ curl</span>'; return; }
      let url = '', method = '', headers = [], data = null, auth = null, cookies = null;
      for (let i = 1; i < t.length; i++) {
        const a = t[i];
        if (a === '-X' || a === '--request') method = t[++i];
        else if (a === '-H' || a === '--header') headers.push(t[++i]);
        else if (a === '-d' || a === '--data' || a === '--data-raw' || a === '--data-binary') data = t[++i];
        else if (a === '-u' || a === '--user') auth = t[++i];
        else if (a === '-b' || a === '--cookie') cookies = t[++i];
        else if (a === '-I' || a === '--head') method = 'HEAD';
        else if (a.startsWith('-')) { /* تجاهل أعلام مش مؤثرة */ }
        else url = a;
      }
      if (!url) { q('.out').innerHTML = '<span class="err">مفيش رابط في الأمر</span>'; return; }
      if (!method) method = data ? 'POST' : 'GET';
      let code = 'const res = await fetch(' + JSON.stringify(url) + ', {\n  method: ' + JSON.stringify(method) + ',';
      const h = headers.slice();
      if (auth) h.push('Authorization: Basic ' + btoa(auth));
      if (cookies) h.push('Cookie: ' + cookies);
      if (h.length) {
        code += '\n  headers: {\n' + h.map(x => {
          const k = x.indexOf(':');
          return '    ' + JSON.stringify(x.slice(0, k).trim()) + ': ' + JSON.stringify(x.slice(k + 1).trim());
        }).join(',\n') + '\n  },';
      }
      if (data) code += '\n  body: ' + JSON.stringify(data) + ',';
      code += '\n});\nconst data = await res.json();';
      q('.out').textContent = code;
    }
    q('.src').addEventListener('input', calc);
    calc();
  }

  /* 6) محلّل User-Agent */
  function uaparse(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><textarea class="inp src" rows="3" dir="ltr" placeholder="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0 Safari/537.36" aria-label="User agent"></textarea></div>
      <div class="field-row"><button class="btn ghost mine" type="button">استخدم UA بتاع المتصفح ده</button></div>
      <div class="out">—</div>
      <p class="hint">تحليل بالأنماط المعروفة — النتيجة تقريبية لأن المتصفحات بتزوّد وتقلل من التفاصيل عمدًا.</p></div>`));
    const q = (s) => root.querySelector(s);
    function calc() {
      const ua = q('.src').value.trim();
      if (!ua) { q('.out').textContent = '—'; return; }
      let browser = 'غير معروف', os = 'غير معروف', device = 'كمبيوتر';
      const B = [[/Edg\//, 'Edge'], [/OPR\/|Opera/, 'Opera'], [/SamsungBrowser/, 'Samsung Internet'], [/Firefox\//, 'Firefox'], [/Chrome\//, 'Chrome'], [/Safari\//, 'Safari'], [/curl\//, 'curl'], [/python-requests/, 'python-requests']];
      for (const [re, n] of B) if (re.test(ua)) { browser = n; break; }
      if (/Windows NT 10/.test(ua)) os = 'Windows 10/11';
      else if (/Windows NT/.test(ua)) os = 'Windows';
      else if (/Android/.test(ua)) os = 'Android';
      else if (/iPhone|iPad|iPod/.test(ua)) os = 'iOS';
      else if (/Mac OS X/.test(ua)) os = 'macOS';
      else if (/Linux/.test(ua)) os = 'Linux';
      if (/iPhone/.test(ua)) device = 'آيفون';
      else if (/iPad/.test(ua)) device = 'آيباد';
      else if (/Android/.test(ua)) device = /Mobile/.test(ua) ? 'موبايل أندرويد' : 'تابلت أندرويد';
      else if (/Mobile/.test(ua)) device = 'موبايل';
      const v = (ua.match(/(?:Chrome|Firefox|Version|Edg|OPR)\/([\d.]+)/) || [])[1] || '';
      let html = 'المتصفح: <b>' + escT(browser) + (v ? ' ' + escT(v) : '') + '</b><br>النظام: <b>' + escT(os) + '</b><br>الجهاز: <b>' + escT(device) + '</b>';
      if (/bot|crawler|spider/i.test(ua)) html += '<br><small>ده يبان بوت/زاحف.</small>';
      q('.out').innerHTML = html;
    }
    q('.mine').addEventListener('click', () => { q('.src').value = navigator.userAgent; calc(); });
    q('.src').addEventListener('input', calc);
    q('.src').value = navigator.userAgent;
    calc();
  }

  /* 7) gitignore و README */
  function gitignore(root) {
    root.appendChild(el(`<div>
      <div class="field-row">
        <label><input type="checkbox" class="k" value="node" checked> Node</label>
        <label><input type="checkbox" class="k" value="python"> Python</label>
        <label><input type="checkbox" class="k" value="mac"> macOS</label>
        <label><input type="checkbox" class="k" value="win"> Windows</label>
        <label><input type="checkbox" class="k" value="vsc"> VS Code</label>
      </div>
      <div class="field-row"><input class="inp name" placeholder="اسم المشروع" aria-label="اسم المشروع"><input class="inp desc" placeholder="وصف قصير" aria-label="الوصف"></div>
      <div class="out" dir="ltr" style="text-align:left;white-space:pre-wrap;font-size:12px">—</div>
      <p class="hint">بيطلع لك .gitignore جاهز + README.md بالماركداون. انسخ اللي تحتاج.</p></div>`));
    const q = (s) => root.querySelector(s);
    const SETS = {
      node: 'node_modules/\ndist/\n.env\nnpm-debug.log*\n.DS_Store',
      python: '__pycache__/\n*.pyc\n.venv/\nvenv/\n.env',
      mac: '.DS_Store\n.AppleDouble\n.LSOverride',
      win: 'Thumbs.db\nehthumbs.db\nDesktop.ini',
      vsc: '.vscode/\n*.code-workspace'
    };
    function calc() {
      const on = Array.from(root.querySelectorAll('.k')).filter(c => c.checked).map(c => c.value);
      const gi = on.map(k => '# ' + k + '\n' + SETS[k]).join('\n\n');
      const nm = q('.name').value.trim() || 'المشروع';
      const ds = q('.desc').value.trim() || 'وصف قصير للمشروع.';
      const readme = '# ' + nm + '\n\n' + ds + '\n\n## التشغيل\n\n```bash\n# خطوات التشغيل\n```\n\n## الملفات\n\n- `src/` الكود\n- `docs/` التوثيق\n';
      q('.out').textContent = '/* .gitignore */\n' + (gi || '(اختار لغة)') + '\n\n/* README.md */\n' + readme;
    }
    bind(root, calc);
  }

  /* 8) px ↔ rem */
  function sqlgen(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp tbl" value="users" placeholder="اسم الجدول" aria-label="اسم الجدول"></div>
      <div class="field-row"><textarea class="inp cols" rows="4" placeholder="id:INTEGER:pk&#10;name:TEXT:notnull&#10;email:TEXT:unique&#10;created_at:TIMESTAMP" aria-label="الأعمدة"></textarea></div>
      <div class="out" dir="ltr" style="text-align:left;white-space:pre-wrap;font-size:12px">—</div>
      <p class="hint">كل سطر عمود: الاسم:النوع:قيد اختياري (pk / notnull / unique). بيطلع CREATE TABLE + مثال INSERT.</p></div>`));
    const q = (s) => root.querySelector(s);
    function calc() {
      const t = (q('.tbl').value || 'table1').replace(/[^\w]/g, '');
      const lines = q('.cols').value.split('\n').map(s => s.trim()).filter(Boolean);
      if (!lines.length) { q('.out').textContent = '—'; return; }
      const defs = [], names = [], vals = [];
      lines.forEach((l, i) => {
        const p = l.split(':').map(s => s.trim());
        const n = (p[0] || 'col' + i).replace(/[^\w]/g, '_');
        const ty = (p[1] || 'TEXT').toUpperCase();
        const c = (p[2] || '').toLowerCase();
        names.push(n);
        vals.push(ty.includes('INT') || ty.includes('NUM') || ty.includes('DEC') ? String(i + 1) : "'sample'");
        let d = '  ' + n + ' ' + ty;
        if (c.includes('pk')) d += ' PRIMARY KEY';
        if (c.includes('notnull')) d += ' NOT NULL';
        if (c.includes('unique')) d += ' UNIQUE';
        defs.push(d);
      });
      q('.out').textContent = 'CREATE TABLE ' + t + ' (\n' + defs.join(',\n') + '\n);\n\nINSERT INTO ' + t + ' (' + names.join(', ') + ')\nVALUES (' + vals.join(', ') + ');';
    }
    bind(root, calc);
  }

  /* 2) بيانات وهمية عربي */
  function mockdata(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp n" type="number" min="1" max="500" value="10" aria-label="العدد"><select class="inp f"><option value="json">JSON</option><option value="csv">CSV</option></select></div>
      <div class="field-row"><button class="btn gen" type="button">ولّد</button><button class="btn ghost cp" type="button">انسخ</button></div>
      <div class="out" dir="ltr" style="text-align:left;white-space:pre-wrap;font-size:12px;max-height:340px;overflow:auto">—</div>
      <p class="hint">أسماء وأرقام مصرية بصيغة واقعية للاختبار بس — مش بيانات أشخاص حقيقيين.</p>
      <div class="cards" style="margin-top:18px;border-top:1px solid rgba(255,255,255,.1);padding-top:14px">
        <h4 style="margin:0 0 6px;font-size:14px">بطاقات اختبار جاهزة</h4>
        <p class="hint" style="margin:0 0 10px">دي أرقام الاختبار الرسمية المنشورة من Stripe، للاستخدام في بيئة الاختبار بس. مش بطاقات حقيقية، ومش بتشتغل في أي مكان بيخصم فلوس فعليًا. تاريخ الانتهاء والـCVV أي قيم تجريبية.</p>
        <table dir="ltr" style="width:100%;border-collapse:collapse;font-size:12.5px;text-align:left">
          <thead><tr><th style="padding:4px 6px">Card number</th><th style="padding:4px 6px">Brand</th><th style="padding:4px 6px">Exp</th><th style="padding:4px 6px">CVV</th></tr></thead>
          <tbody>
            <tr><td style="padding:4px 6px">4242 4242 4242 4242</td><td>Visa</td><td>12/34</td><td>123</td></tr>
            <tr><td style="padding:4px 6px">4000 0566 5566 5556</td><td>Visa (3D Secure)</td><td>12/34</td><td>123</td></tr>
            <tr><td style="padding:4px 6px">5555 5555 5555 4444</td><td>Mastercard</td><td>12/34</td><td>123</td></tr>
            <tr><td style="padding:4px 6px">5200 8282 8282 8210</td><td>Mastercard (debit)</td><td>12/34</td><td>123</td></tr>
            <tr><td style="padding:4px 6px">3782 822463 10005</td><td>American Express</td><td>12/34</td><td>1234</td></tr>
            <tr><td style="padding:4px 6px">4000 0000 0000 0002</td><td>Visa (مرفوضة)</td><td>12/34</td><td>123</td></tr>
          </tbody>
        </table>
      </div></div>`));
    const q = (s) => root.querySelector(s);
    const FN = ['أحمد', 'محمد', 'محمود', 'مصطفى', 'كريم', 'عمر', 'يوسف', 'حسن', 'إبراهيم', 'خالد', 'سارة', 'مريم', 'نور', 'هبة', 'دعاء', 'ياسمين', 'منة', 'أمنية', 'فاطمة', 'رنا'];
    const LN = ['السيد', 'عبد الله', 'الشريف', 'محمود', 'فؤاد', 'حسنين', 'الجندي', 'النجار', 'صابر', 'شعبان', 'الطحاوي', 'سليمان', 'مرسي', 'عوض'];
    const CITY = ['القاهرة', 'الجيزة', 'الإسكندرية', 'الدقهلية', 'الشرقية', 'أسيوط', 'طنطا', 'المنصورة'];
    const PRE = ['010', '011', '012', '015'];
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const digits = (n) => Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join('');
    let last = '';
    function gen() {
      const n = Math.min(500, Math.max(1, parseInt(q('.n').value, 10) || 10));
      const rows = [];
      for (let i = 0; i < n; i++) {
        const f = pick(FN), l = pick(LN);
        const user = 'user' + digits(4);
        rows.push({ id: i + 1, name: f + ' ' + l, email: user + '@example.com', phone: pick(PRE) + digits(8), city: pick(CITY), joined: '2025-' + String(1 + Math.floor(Math.random() * 12)).padStart(2, '0') + '-' + String(1 + Math.floor(Math.random() * 28)).padStart(2, '0') });
      }
      if (q('.f').value === 'json') last = JSON.stringify(rows, null, 2);
      else {
        const keys = Object.keys(rows[0]);
        last = keys.join(',') + '\n' + rows.map(r => keys.map(k => r[k]).join(',')).join('\n');
      }
      q('.out').textContent = last;
    }
    q('.gen').addEventListener('click', gen);
    q('.cp').addEventListener('click', () => { if (last) navigator.clipboard.writeText(last).then(() => { q('.cp').textContent = 'اتنسخ ✓'; setTimeout(() => { q('.cp').textContent = 'انسخ'; }, 1200); }).catch(() => {}); });
    gen();
  }

  /* 3) صورة → base64 */
  function pwastarter(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp nm" value="تطبيقي" placeholder="اسم التطبيق" aria-label="الاسم"><input class="inp sn" value="app" placeholder="الاسم القصير" aria-label="الاسم القصير"></div>
      <div class="field-row"><input class="inp bg" type="color" value="#0b1226" aria-label="الخلفية"><input class="inp th" type="color" value="#5b8cff" aria-label="لون السمة"></div>
      <div class="out" dir="ltr" style="text-align:left;white-space:pre-wrap;font-size:12px;max-height:360px;overflow:auto">—</div>
      <p class="hint">ملف manifest + service worker بسيط (كاش للأصول الثابتة). محتاج HTTPS أو localhost عشان يشتغل.</p></div>`));
    const q = (s) => root.querySelector(s);
    function calc() {
      const nm = q('.nm').value || 'App', sn = (q('.sn').value || 'app').replace(/[^\w-]/g, '');
      const manifest = JSON.stringify({
        name: nm, short_name: sn, start_url: './', display: 'standalone', background_color: q('.bg').value, theme_color: q('.th').value,
        icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }]
      }, null, 2);
      const sw = "const CACHE = '" + sn + "-v1';\nconst ASSETS = ['./', './index.html'];\nself.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())));\nself.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))));\nself.addEventListener('fetch', e => {\n  if (e.request.method !== 'GET') return;\n  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {\n    const copy = res.clone();\n    caches.open(CACHE).then(c => c.put(e.request, copy));\n    return res;\n  }).catch(() => caches.match('./index.html'))));\n});\nself.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.openWindow('./')); });";
      q('.out').textContent = '/* manifest.json */\n' + manifest + '\n\n/* sw.js */\n' + sw + '\n\n/* index.html */\n<link rel="manifest" href="manifest.json">\n<script>if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");</script>';
    }
    bind(root, calc);
  }

  /* 6) ظلال CSS */
  function citytime(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><select class="inp from"></select><input class="inp t" type="time" value="09:00" aria-label="الوقت"></div>
      <div class="field-row"><select class="inp to"></select></div>
      <div class="out">—</div>
      <p class="hint">بيعتمد على قاعدة بيانات المناطق الزمنية في المتصفح، فبيحسب فروق التوقيت الصيفي تلقائيًا.</p></div>`));
    const q = (s) => root.querySelector(s);
    const ZONES = [['Africa/Cairo', 'القاهرة'], ['Asia/Riyadh', 'الرياض'], ['Asia/Dubai', 'دبي'], ['Asia/Kuwait', 'الكويت'], ['Asia/Amman', 'عمّان'], ['Africa/Casablanca', 'الدار البيضاء'], ['Europe/London', 'لندن'], ['Europe/Paris', 'باريس'], ['Europe/Berlin', 'برلين'], ['Europe/Istanbul', 'إسطنبول'], ['America/New_York', 'نيويورك'], ['America/Chicago', 'شيكاغو'], ['America/Los_Angeles', 'لوس أنجلوس'], ['Asia/Kolkata', 'دلهي'], ['Asia/Karachi', 'كراتشي'], ['Asia/Tokyo', 'طوكيو'], ['Asia/Shanghai', 'شنغهاي'], ['Australia/Sydney', 'سيدني'], ['UTC', 'UTC']];
    ZONES.forEach(([z, n], i) => {
      q('.from').appendChild(el('<option value="' + z + '"' + (i === 0 ? ' selected' : '') + '>' + n + '</option>'));
      q('.to').appendChild(el('<option value="' + z + '"' + (z === 'Asia/Riyadh' ? ' selected' : '') + '>' + n + '</option>'));
    });
    function calc() {
      const v = q('.t').value || '09:00';
      const [h, mi] = v.split(':').map(Number);
      const now = new Date();
      const base = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), h, mi));
      const f = (z) => new Intl.DateTimeFormat('en-GB', { timeZone: z, hour: '2-digit', minute: '2-digit', hour12: false }).format(base);
      const d = (z) => new Intl.DateTimeFormat('en-GB', { timeZone: z, weekday: 'short', day: '2-digit', month: 'short' }).format(base);
      const off = (z) => {
        const p = new Intl.DateTimeFormat('en-US', { timeZone: z, timeZoneName: 'shortOffset' }).formatToParts(base).find(x => x.type === 'timeZoneName');
        return p ? p.value : '';
      };
      const zf = q('.from').value, zt = q('.to').value;
      const nf = q('.from').selectedOptions[0].textContent, nt = q('.to').selectedOptions[0].textContent;
      q('.out').innerHTML = '<b>' + escT(f(zf)) + '</b> في ' + escT(nf) + ' <small>(' + escT(off(zf)) + ' · ' + escT(d(zf)) + ')</small><br>= <b>' + escT(f(zt)) + '</b> في ' + escT(nt) + ' <small>(' + escT(off(zt)) + ' · ' + escT(d(zt)) + ')</small>';
    }
    bind(root, calc);
  }

  /* 12) قرعة عشوائية */
  function linkcheck(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><button class="btn run" type="button">افحص اللينكات</button><input class="inp srch" placeholder="بحث في النتائج" aria-label="بحث"></div>
      <div class="field-row"><select class="inp flt"><option value="all">الكل</option><option value="ok">شغال</option><option value="bad">مكسور</option><option value="ext">خارجي</option></select></div>
      <div class="out sum">مستني ما تدوس «افحص اللينكات».</div>
      <div class="out res" style="margin-top:10px;max-height:380px;overflow:auto"></div>
      <p class="hint">بيجمع اللينكات من بيانات الموقع (الملفات والقنوات) وبيجرّب كل لينك من نفس الأصل. اللينكات الخارجية مش بتتفحص لأن المتصفح بيمنع قراءة الرد من دومين تاني. الفحص بيبدأ لما تدوس الزرار — مش تلقائي.</p></div>`));
    const q = (s) => root.querySelector(s);
    let rows = [];
    function collect() {
      const out = new Set();
      const walk = (o, depth) => {
        if (!o || depth > 8) return;
        if (typeof o === 'string') { if (/^(https?:)?\/\//.test(o) || /\.(pdf|png|jpg|webp|svg|html)$/i.test(o)) out.add(o); return; }
        if (Array.isArray(o)) { o.forEach(x => walk(x, depth + 1)); return; }
        if (typeof o === 'object') { Object.keys(o).forEach(k => { if (k === 'u' || k === 'url' || k === 'href' || k === 'src') { if (typeof o[k] === 'string') out.add(o[k]); } else walk(o[k], depth + 1); }); }
      };
      try { walk((window.VOLTHUB_DATA || {}).fields || [], 0); } catch (e) { }
      return Array.from(out);
    }
    function paint() {
      const term = q('.srch').value.trim().toLowerCase(), f = q('.flt').value;
      const shown = rows.filter(r => (f === 'all' || r.state === f) && (!term || r.url.toLowerCase().indexOf(term) >= 0));
      const okN = rows.filter(r => r.state === 'ok').length, badN = rows.filter(r => r.state === 'bad').length, extN = rows.filter(r => r.state === 'ext').length;
      q('.sum').innerHTML = 'الإجمالي: <b>' + rows.length + '</b> · شغال <b>' + okN + '</b> · مكسور <b style="color:' + (badN ? '#ff6b6b' : 'inherit') + '">' + badN + '</b> · خارجي <b>' + extN + '</b>';
      q('.res').innerHTML = shown.slice(0, 300).map(r => '<div style="display:flex;gap:8px;justify-content:space-between;padding:5px 0;border-bottom:1px solid rgba(255,255,255,.07);font-size:12.5px"><span style="word-break:break-all">' + escT(r.url) + '</span><span style="white-space:nowrap;color:' + (r.state === 'ok' ? '#4ade80' : r.state === 'bad' ? '#ff6b6b' : 'rgba(255,255,255,.5)') + '">' + (r.state === 'ok' ? 'شغال' : r.state === 'bad' ? 'مكسور' : 'خارجي') + (r.code ? ' ' + r.code : '') + '</span></div>').join('') || '<div style="opacity:.6;font-size:13px">مفيش نتائج مطابقة.</div>';
    }
    q('.run').addEventListener('click', async () => {
      const urls = collect();
      rows = [];
      q('.sum').textContent = 'بيفحص ' + urls.length + ' لينك…';
      q('.res').innerHTML = '';
      for (const u of urls) {
        const abs = new URL(u, location.href);
        if (abs.origin !== location.origin) { rows.push({ url: u, state: 'ext' }); continue; }
        try {
          const res = await fetch(abs.href, { method: 'GET', cache: 'no-store' });
          rows.push({ url: u, state: res.ok ? 'ok' : 'bad', code: res.status });
        } catch (e) { rows.push({ url: u, state: 'bad', code: 'فشل' }); }
        if (rows.length % 5 === 0) paint();
      }
      paint();
    });
    q('.srch').addEventListener('input', paint);
    q('.flt').addEventListener('change', paint);
  }
  function netspeed(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><select class="inp src"><option value="og-image.png">صورة الصفحة (og-image.png)</option><option value="data.js">ملف البيانات (data.js)</option></select>
        <input class="inp mb" type="number" step="1" value="3" min="1" max="20" aria-label="عدد المحاولات"></div>
      <div class="field-row"><button class="btn run" type="button">ابدأ القياس</button></div>
      <div class="out">—</div>
      <p class="hint">القياس تقريبي: بينزّل نفس الملف من نفس السيرفر عدة مرات ويحسب المتوسط. النتيجة بتتأثر بالسيرفر وكاش المتصفح والجهاز، ومش بتساوي سرعة خطك الحقيقية. لو الملف صغير الرقم بيطلع متقلب.</p></div>`));
    const q = (s) => root.querySelector(s);
    q('.run').addEventListener('click', async () => {
      const file = q('.src').value, tries = Math.min(20, Math.max(1, parseInt(q('.mb').value, 10) || 3));
      const speeds = [], sizes = [];
      q('.out').textContent = 'بيجرّب…';
      for (let i = 0; i < tries; i++) {
        const url = new URL(file, location.href).href + '?t=' + Date.now() + '-' + i;
        const t0 = performance.now();
        try {
          const res = await fetch(url, { cache: 'no-store' });
          const buf = await res.arrayBuffer();
          const dt = (performance.now() - t0) / 1000;
          sizes.push(buf.byteLength);
          if (dt > 0.001) speeds.push(buf.byteLength * 8 / dt / 1000000);
        } catch (e) { q('.out').textContent = 'فشل التنزيل — اتأكد إن الملف موجود على نفس السيرفر.'; return; }
      }
      if (!speeds.length) { q('.out').textContent = 'مفيش قياس.'; return; }
      const avg = speeds.reduce((a, b) => a + b, 0) / speeds.length;
      const best = Math.max.apply(null, speeds);
      const mb = (sizes.reduce((a, b) => a + b, 0) / sizes.length) / 1024 / 1024;
      q('.out').innerHTML = 'متوسط السرعة: <b>' + avg.toFixed(2) + ' ميجابت/ث</b><br>أعلى محاولة: ' + best.toFixed(2) + ' ميجابت/ث<br><small>' + tries + ' محاولات · حجم الملف ' + mb.toFixed(2) + ' ميجابايت · القياس تقريبي</small>';
    });
  }

  /* ============================================================
     3) أدوات الفلوس — finance
     التقسيط والمرتبات والزكاة والذهب، الفاتورة وهامش الربح ونقطة التعادل، الميزانية الشهرية وتقسيم الفاتورة، والعملات.
     ============================================================ */
  function marketing(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp sp" type="number" step="any" placeholder="الإنفاق"><input class="inp rv" type="number" step="any" placeholder="الإيراد"></div>
      <div class="field-row"><input class="inp im" type="number" step="any" placeholder="مرات الظهور"><input class="inp ck" type="number" step="any" placeholder="النقرات"></div>
      <div class="field-row"><input class="inp cv" type="number" step="any" placeholder="عدد العملاء/التحويلات"></div>
      <div class="out">—</div>
      <p class="hint">ROI = (الإيراد − الإنفاق) ÷ الإنفاق · ROAS = الإيراد ÷ الإنفاق · CTR = النقرات ÷ الظهور · CPC = الإنفاق ÷ النقرات · CAC = الإنفاق ÷ العملاء الجدد.</p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const sp = nv(root, '.sp'), rv = nv(root, '.rv'), im = nv(root, '.im'), ck = nv(root, '.ck'), cv = nv(root, '.cv'); const L = [];
      if (sp > 0 && isFinite(rv)) { L.push('ROI ' + fmt((rv - sp) / sp * 100) + '%'); L.push('ROAS ' + fmt(rv / sp)); }
      if (im > 0 && isFinite(ck)) L.push('CTR ' + fmt(ck / im * 100) + '%');
      if (sp > 0 && ck > 0) L.push('CPC ' + fmt(sp / ck));
      if (sp > 0 && cv > 0) L.push('CAC ' + fmt(sp / cv));
      if (ck > 0 && cv >= 0) L.push('معدل التحويل ' + fmt(cv / ck * 100) + '%');
      q('.out').innerHTML = L.length ? L.join('<br>') : '—';
    });
  }
  function zakat(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp g" type="number" step="any" placeholder="سعر جرام الذهب عيار ٢٤ (بالجنيه)"></div>
      <div class="field-row"><input class="inp goldg" type="number" step="any" placeholder="وزن الذهب بالجرام"><select class="inp karat"><option value="24">عيار ٢٤</option><option value="22">عيار ٢٢</option><option value="21" selected>عيار ٢١</option><option value="18">عيار ١٨</option><option value="14">عيار ١٤</option></select></div>
      <div class="field-row"><input class="inp silver" type="number" step="any" placeholder="قيمة الفضة"></div>
      <div class="field-row"><input class="inp cash" type="number" step="any" placeholder="كاش وحسابات بنكية"></div>
      <div class="field-row"><input class="inp stocks" type="number" step="any" placeholder="أسهم وصناديق"></div>
      <div class="field-row"><input class="inp re" type="number" step="any" placeholder="عقارات معروضة للبيع"></div>
      <div class="field-row"><input class="inp trade" type="number" step="any" placeholder="بضاعة تجارة"></div>
      <div class="field-row"><input class="inp owed" type="number" step="any" placeholder="ديون ليك عند الناس"><input class="inp debt" type="number" step="any" placeholder="ديون عليك حالّة"></div>
      <div class="out">—</div>
      <p class="hint">النصاب ٨٥ جرام من الذهب، وبيتحسب بسعر جرام عيار ٢٤ (الذهب بعيار أقل بيتحوّل لمكافئه: الوزن × العيار ÷ ٢٤). المقدار ٢٫٥٪ لو المال بلغ النصاب وحال عليه الحول الهجري. الحاسبة تقديرية للتعلم مش فتوى — للحالات التفصيلية ارجع لدار الإفتاء أو الأزهر.</p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const g = nv(root, '.g'); const v = (s) => nv(root, s) || 0;
      if (!(g > 0)) { q('.out').textContent = '—'; return; }
      const goldEq = v('.goldg') * (parseFloat(q('.karat').value) / 24);
      const goldVal = goldEq * g;
      const assets = goldVal + v('.silver') + v('.cash') + v('.stocks') + v('.re') + v('.trade') + v('.owed');
      const net = assets - v('.debt');
      const nisab = 85 * g;
      const rows = 'الذهب: ' + fmt(goldVal) + ' · الفضة: ' + fmt(v('.silver')) + ' · كاش: ' + fmt(v('.cash')) + ' · أسهم: ' + fmt(v('.stocks')) + ' · عقارات: ' + fmt(v('.re')) + ' · بضاعة: ' + fmt(v('.trade')) + ' · ديون ليك: ' + fmt(v('.owed')) + ' · ديون عليك: ' + fmt(v('.debt'));
      if (net >= nisab) {
        q('.out').innerHTML = 'الزكاة: <b>' + fmt(Math.round(net * 0.025 * 100) / 100) + '</b><br><small>الوعاء الزكوي ' + fmt(net) + ' · النصاب ' + fmt(nisab) + ' (٨٥ جم × ' + fmt(g) + ')</small><br><small style="opacity:.7">' + rows + '</small>';
      } else {
        q('.out').innerHTML = 'تحت النصاب — مفيش زكاة<br><small>الوعاء ' + fmt(net) + ' أقل من النصاب ' + fmt(nisab) + '</small><br><small style="opacity:.7">' + rows + '</small>';
      }
    });
  }
  function breakeven(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp fx" type="number" step="any" placeholder="التكاليف الثابتة (إيجار، مرتبات...)"></div>
      <div class="field-row"><input class="inp pr" type="number" step="any" placeholder="سعر بيع الوحدة"><input class="inp vc" type="number" step="any" placeholder="تكلفة الوحدة المتغيرة"></div>
      <div class="out">—</div>
      <p class="hint">نقطة التعادل = التكاليف الثابتة ÷ (سعر البيع − التكلفة المتغيرة). قبل النقطة دي بتخسر، وبعدها بتكسب.</p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const f = nv(root, '.fx'), p = nv(root, '.pr'), v = nv(root, '.vc');
      if (!(f >= 0) || !(p > 0) || !(v >= 0)) { q('.out').textContent = '—'; return; }
      if (p <= v) { q('.out').innerHTML = '<span class="err">سعر البيع لازم يكون أكبر من تكلفة الوحدة، وإلا مستحيل تغطي التكاليف</span>'; return; }
      const u = f / (p - v);
      q('.out').innerHTML = 'نقطة التعادل: <b>' + fmt(Math.ceil(u)) + '</b> وحدة (' + fmt(u) + ' بالظبط)<br>بإيراد ' + fmt(u * p) + ' · كل وحدة بعد كده بتكسب ' + fmt(p - v);
    });
  }
  function margin(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp c" type="number" step="any" placeholder="التكلفة"><input class="inp p" type="number" step="any" placeholder="سعر البيع"></div>
      <div class="out">—</div>
      <p class="hint">هامش الربح = الربح ÷ سعر البيع · نسبة الزيادة (Markup) = الربح ÷ التكلفة. الاتنين بيوصفوا نفس الربح بطريقتين مختلفتين.</p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const c = nv(root, '.c'), p = nv(root, '.p');
      if (!(c >= 0) || !(p > 0)) { q('.out').textContent = '—'; return; }
      const pr = p - c;
      q('.out').innerHTML = 'الربح: <b>' + fmt(pr) + '</b><br>هامش الربح: ' + fmt2(pr / p * 100) + '% · نسبة الزيادة على التكلفة: ' + (c > 0 ? fmt2(pr / c * 100) + '%' : '∞');
    });
  }
  function loan(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp p" type="number" step="any" placeholder="مبلغ التمويل بالجنيه"><input class="inp r" type="number" step="any" placeholder="الفائدة السنوية %"></div>
      <div class="field-row"><input class="inp n" type="number" step="any" placeholder="المدة بالشهور"></div>
      <div class="out">—</div>
      <div class="out tbl" style="margin-top:10px;overflow:auto;max-height:340px"></div>
      <p class="hint">القسط الشهري ثابت بالمعادلة القياسية: القسط = المبلغ × ق × (١+ق)^ن ÷ ((١+ق)^ن − ١)، و ق = الفائدة الشهرية. الجدول بيقسّم كل قسط لأصل وفايدة والمتبقي بعد كل شهر. البنوك ممكن تضيف رسوم إدارية أو تأمين — راجع عقد البنك، والأرقام هنا تقديرية.</p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const p = nv(root, '.p'), ra = nv(root, '.r'), n = nv(root, '.n');
      if (!(p > 0) || !(ra >= 0) || !(n > 0) || n > 600) { q('.out').textContent = '—'; q('.tbl').innerHTML = ''; return; }
      const r = ra / 100 / 12;
      let pmt;
      if (r === 0) pmt = p / n; else { const f = Math.pow(1 + r, n); pmt = p * r * f / (f - 1); }
      const tot = pmt * n;
      q('.out').innerHTML = 'القسط الشهري: <b>' + fmt(Math.round(pmt * 100) / 100) + ' جنيه</b><br>إجمالي المدفوع: <b>' + fmt(Math.round(tot * 100) / 100) + '</b> · إجمالي الفوايد: <b>' + fmt(Math.round((tot - p) * 100) / 100) + '</b>';
      let bal = p, rows = '';
      for (let m = 1; m <= n; m++) {
        const it = bal * r;
        let pr = pmt - it;
        if (m === n) pr = bal;
        bal = Math.max(0, bal - pr);
        rows += '<tr><td>' + m + '</td><td>' + fmt(Math.round(pr * 100) / 100) + '</td><td>' + fmt(Math.round(it * 100) / 100) + '</td><td>' + fmt(Math.round(bal * 100) / 100) + '</td></tr>';
      }
      q('.tbl').innerHTML = '<table class="minitbl" dir="rtl" style="width:100%;border-collapse:collapse;font-size:12.5px"><thead><tr><th>الشهر</th><th>أصل</th><th>فايدة</th><th>المتبقي</th></tr></thead><tbody>' + rows + '</tbody></table>';
    });
  }
  function savings(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp t" type="number" step="any" placeholder="المبلغ المستهدف"><input class="inp c" type="number" step="any" placeholder="المتوفر حاليًا"></div>
      <div class="field-row"><input class="inp m" type="number" step="any" placeholder="التوفير الشهري"><input class="inp i" type="number" step="any" placeholder="فايدة سنوية % (اختياري)"></div>
      <div class="out">—</div>
      <p class="hint">الفايدة لو دخلتها بتتحسب شهريًا على الرصيد (فايدة سنوية ÷ ١٢). لو التوفير الشهري أقل من الفايدة الشهرية المطلوبة للوصول، الحاسبة هتقولك إن الهدف مش هيوصل بالمعدل ده. النتيجة تقديرية.</p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const t = nv(root, '.t'), cur = nv(root, '.c') || 0, m = nv(root, '.m'), ia = nv(root, '.i') || 0;
      if (!(t > 0) || !(m > 0)) { q('.out').textContent = '—'; return; }
      if (cur >= t) { q('.out').innerHTML = 'إنت وصلت للهدف بالفعل — المتوفر <b>' + fmt(cur) + '</b> والهدف ' + fmt(t); return; }
      const r = ia / 100 / 12;
      let months;
      if (r === 0) months = Math.ceil((t - cur) / m);
      else {
        if (m <= cur * r) { q('.out').innerHTML = 'بالمعدل ده الرصيد مش بيوصل للهدف — الفايدة الشهرية أقل من الاحتياج. زوّد التوفير الشهري.'; return; }
        months = Math.ceil(Math.log((t * r + m) / (cur * r + m)) / Math.log(1 + r));
      }
      const d = new Date(); d.setMonth(d.getMonth() + months);
      const when = new Intl.DateTimeFormat('ar-EG', { month: 'long', year: 'numeric' }).format(d);
      const paid = m * months;
      q('.out').innerHTML = 'هتوصل بعد <b>' + months + ' شهر</b> — حوالي <b>' + escT(when) + '</b><br>هتكون حوّشت <b>' + fmt(paid) + '</b>' + (r ? ' + فوايد تقديرية' : '') + '<br><small>المتبقي على الهدف دلوقتي: ' + fmt(t - cur) + '</small>';
    });
  }
  function currency(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp f" placeholder="من (مثلاً: جنيه)" value="جنيه"><input class="inp t" placeholder="إلى (مثلاً: دولار)" value="دولار"></div>
      <div class="field-row"><input class="inp amt" type="number" step="any" placeholder="المبلغ"><input class="inp rate" type="number" step="any" placeholder="سعر الوحدة"></div>
      <div class="out">—</div>
      <p class="hint">اكتب سعر الصرف بنفسك: «السعر» يعني وحدة واحدة من عملة «إلى» بتساوي كام من عملة «من» (مثال: لو الدولار بـ٥٠ جنيه، اكتب ٥٠). الأسعار بتتغير طول اليوم — خد السعر الرسمي من موقع البنك المركزي أو بنكك قبل أي قرار مالي.</p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const a = nv(root, '.amt'), r = nv(root, '.rate'), f = q('.f').value.trim() || 'الأولى', t = q('.t').value.trim() || 'التانية';
      if (!(a >= 0) || !(r > 0) || !q('.amt').value) { q('.out').textContent = '—'; return; }
      q('.out').innerHTML = fmt(a) + ' ' + escH(f) + ' = <b>' + fmt(a / r) + '</b> ' + escH(t) + '<br>' + fmt(a) + ' ' + escH(t) + ' = <b>' + fmt(a * r) + '</b> ' + escH(f);
    });
  }
  function elecbill(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp kwh" type="number" step="any" placeholder="الاستهلاك بالكيلوواط/ساعة" aria-label="الاستهلاك"></div>
      <div class="rows"></div>
      <div class="field-row"><button class="btn ghost add" type="button">+ شريحة</button></div>
      <div class="out">—</div>
      <p class="hint">الشرائح والأسعار هنا افتراضية وقابلة للتعديل — الشرائح بتتغير بقرارات رسمية، فأكّد الأرقام من فاتورتك أو من الموقع الرسمي قبل ما تعتمد عليها. الحساب تصاعدي: كل شريحة بتحاسب على الجزء اللي جواها بس.</p></div>`));
    const q = (s) => root.querySelector(s);
    const DEF = [[0, 50, 0.68], [51, 100, 0.78], [101, 200, 0.95], [201, 350, 1.35], [351, 650, 1.6], [651, 1000, 1.75], [1001, 99999, 2.1]];
    function row(v) {
      const d = el(`<div class="field-row"><input class="inp from" type="number" value="${v[0]}"><input class="inp to" type="number" value="${v[1]}"><input class="inp pr" type="number" step="any" value="${v[2]}"></div>`);
      d.querySelectorAll('input').forEach(x => x.addEventListener('input', calc));
      q('.rows').appendChild(d);
    }
    function calc() {
      const k = parseFloat(q('.kwh').value);
      if (!isFinite(k) || k < 0) { q('.out').textContent = '—'; return; }
      let total = 0;
      const lines = [];
      q('.rows').querySelectorAll('.field-row').forEach(r => {
        const f = parseFloat(r.querySelector('.from').value), t = parseFloat(r.querySelector('.to').value), p = parseFloat(r.querySelector('.pr').value);
        if (!isFinite(f) || !isFinite(t) || !isFinite(p)) return;
        const units = Math.max(0, Math.min(k, t) - f + (k > f ? 1 : 0));
        const use = Math.min(Math.max(0, k - (f - 1)), t - f + 1);
        if (use > 0) { total += use * p; lines.push(fmt(use) + ' ك.و.س × ' + fmt(p) + ' = ' + fmt(use * p)); }
      });
      q('.out').innerHTML = 'الإجمالي التقديري: <b>' + fmt(total) + '</b><br><small>' + lines.join('<br>') + '</small>';
    }
    q('.add').addEventListener('click', () => row([0, 100, 1]));
    bind(root, calc);
    DEF.forEach(row);
    calc();
  }

  /* 13) تقسيم الفاتورة */
  function splitbill(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp tot" type="number" step="any" placeholder="إجمالي الفاتورة" aria-label="الإجمالي"><input class="inp n" type="number" min="1" step="1" value="4" placeholder="عدد الأفراد" aria-label="عدد الأفراد"></div>
      <div class="field-row"><input class="inp tip" type="number" step="any" value="12" placeholder="خدمة %" aria-label="الخدمة"><input class="inp extra" type="number" step="any" placeholder="إضافات (توصيل/ضريبة)" aria-label="إضافات"></div>
      <div class="out">—</div>
      <p class="hint">بيوزّع بالتساوي. لو فيه فرد دافع أكتر، اقسمه يدويًا بعد كده.</p></div>`));
    const q = (s) => root.querySelector(s);
    function calc() {
      const t = parseFloat(q('.tot').value), n = parseInt(q('.n').value, 10), tip = parseFloat(q('.tip').value) || 0, ex = parseFloat(q('.extra').value) || 0;
      if (!isFinite(t) || t < 0 || !isFinite(n) || n < 1) { q('.out').textContent = '—'; return; }
      const tipV = t * tip / 100;
      const total = t + tipV + ex;
      q('.out').innerHTML = 'الإجمالي: <b>' + fmt(total) + '</b><br>نصيب الفرد: <b>' + fmt(total / n) + '</b><br><small>خدمة ' + fmt(tipV) + ' + إضافات ' + fmt(ex) + '</small>';
    }
    bind(root, calc);
  }

  /* 14) وحدات مصرية */
  function egunits(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp v" type="number" step="any" placeholder="القيمة" aria-label="القيمة">
        <select class="inp u"><option value="feddan">فدان</option><option value="qirat">قيراط</option><option value="sahm">سهم</option><option value="m2">متر مربع</option></select>
      </div>
      <div class="out">—</div>
      <p class="hint">١ فدان = ٢٤ قيراط = ٥٧٦ سهم = ٤٢٠٠.٨٣ م². الكيلة وحدة حجوم/أوزان إقليمية ومش موحّدة — سيبناها بره الحساب.</p></div>`));
    const q = (s) => root.querySelector(s);
    const M2 = { feddan: 4200.83, qirat: 175.03, sahm: 7.29, m2: 1 };
    function calc() {
      const v = parseFloat(q('.v').value);
      if (!isFinite(v)) { q('.out').textContent = '—'; return; }
      const m2 = v * M2[q('.u').value];
      q('.out').innerHTML = '<b>' + fmt(m2) + '</b> م²<br><small>' + fmt(m2 / M2.feddan) + ' فدان · ' + fmt(m2 / M2.qirat) + ' قيراط · ' + fmt(m2 / M2.sahm) + ' سهم</small>';
    }
    bind(root, calc);
  }

  /* 1) مولّد SQL من جدول */
  function lottery(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><select class="inp k"><option value="names">أسماء</option><option value="nums">أرقام</option></select><input class="inp cnt" type="number" min="1" value="1" aria-label="عدد الفائزين"></div>
      <div class="field-row"><textarea class="inp src" rows="4" placeholder="كل اسم في سطر — أو 1-50 للأرقام" aria-label="المدخلات">1-50</textarea></div>
      <div class="field-row"><button class="btn draw" type="button">اسحب</button></div>
      <div class="out">—</div>
      <p class="hint">السحب بـcrypto عشان يبقى عشوائي فعلاً. الاختيار من غير تكرار.</p></div>`));
    const q = (s) => root.querySelector(s);
    q('.k').addEventListener('change', () => { q('.src').value = q('.k').value === 'nums' ? '1-50' : ''; });
    q('.draw').addEventListener('click', () => {
      const cnt = Math.max(1, parseInt(q('.cnt').value, 10) || 1);
      let pool = [];
      if (q('.k').value === 'nums') {
        const m = q('.src').value.trim().match(/^(\d+)\s*-\s*(\d+)$/);
        if (!m) { q('.out').textContent = 'اكتب المدى بصيغة 1-50'; return; }
        let a = parseInt(m[1], 10), b = parseInt(m[2], 10);
        if (a > b) { const t = a; a = b; b = t; }
        if (b - a > 100000) { q('.out').textContent = 'المدى كبير جدًا'; return; }
        for (let i = a; i <= b; i++) pool.push(String(i));
      } else {
        pool = q('.src').value.split('\n').map(s => s.trim()).filter(Boolean);
      }
      if (!pool.length) { q('.out').textContent = 'مفيش مدخلات'; return; }
      if (cnt > pool.length) { q('.out').textContent = 'عدد الفائزين أكبر من عدد المدخلات'; return; }
      const picked = [];
      const used = new Set();
      while (picked.length < cnt) {
        const r = crypto.getRandomValues(new Uint32Array(1))[0] % pool.length;
        if (used.has(r)) continue;
        used.add(r);
        picked.push(pool[r]);
      }
      q('.out').innerHTML = 'النتيجة: <b>' + picked.map(escT).join(' · ') + '</b>';
    });
  }

  /* 15) المرتب بيكفي لحد امتى */
  function salarycalc(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp sal" type="number" step="any" placeholder="المرتب الشهري" aria-label="المرتب"></div>
      <div class="field-row"><input class="inp fix" type="number" step="any" placeholder="المصاريف الثابتة (إيجار، فواتير، أقساط)" aria-label="المصاريف الثابتة"></div>
      <div class="field-row"><input class="inp daily" type="number" step="any" placeholder="مصروف يومي متغير (اختياري)" aria-label="مصروف يومي"></div>
      <div class="field-row"><label style="font-size:13px;opacity:.75">تاريخ القبض <input class="inp pay" type="date" aria-label="تاريخ القبض"></label></div>
      <div class="out">—</div>
      <p class="hint">بيحسب الفايض بعد الثابت، ويقسمه على المصروف اليومي عشان يقولك المرتب يكفي كام يوم ومن أنهي تاريخ يبدأ العجز. الأرقام تقديرية على أساس مصروف يومي ثابت.</p></div>`));
    const q = (s) => root.querySelector(s);
    function calc() {
      const sal = parseFloat(q('.sal').value), fix = parseFloat(q('.fix').value) || 0, daily = parseFloat(q('.daily').value) || 0;
      if (!isFinite(sal) || sal <= 0) { q('.out').textContent = '—'; return; }
      const left = sal - fix;
      if (left <= 0) {
        q('.out').innerHTML = 'المصاريف الثابتة <b>' + fmt(fix) + '</b> أكبر من أو تساوي المرتب — مفيش فايض. الفرق: <b>' + fmt(left) + '</b>';
        return;
      }
      let html = 'الفايض بعد الثابت: <b>' + fmt(left) + '</b>';
      if (daily > 0) {
        const days = Math.floor(left / daily);
        const rem = left - days * daily;
        html += '<br>يكفي <b>' + days + ' يوم</b> بمصروف ' + fmt(daily) + ' في اليوم';
        const pay = q('.pay').value;
        if (pay) {
          const d = new Date(pay + 'T00:00:00');
          if (!isNaN(d)) {
            const end = new Date(d.getTime() + days * 86400000);
            const f = new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long' }).format(end);
            html += '<br>آخر يوم يغطيه: <b>' + f + '</b>';
          }
        }
        html += '<br><small>باقي بعد آخر يوم كامل: ' + fmt(rem) + '</small>';
      } else {
        html += '<br><small>حدّد مصروف يومي عشان تعرف المرتب يكفي كام يوم.</small>';
      }
      q('.out').innerHTML = html;
    }
    bind(root, calc);
  }
  function flatbudget(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp tot" type="number" step="any" placeholder="الميزانية الكلية بالجنيه" aria-label="الميزانية"></div>
      <div class="rows"></div>
      <div class="out">—</div>
      <p class="hint">النسب دي نقطة بداية قابلة للتعديل بالكامل — عدّلها على حسب أولوياتك. لازم مجموع النسب يوصل ١٠٠٪ عشان التوزيع يظبط.</p></div>`));
    const q = (s) => root.querySelector(s);
    const DEF = [['تشطيب', 30], ['عفش', 25], ['أجهزة', 20], ['مطبخ', 10], ['مفروشات', 10], ['متنوع', 5]];
    function calc() {
      const tot = parseFloat(q('.tot').value);
      const rows = Array.from(q('.rows').querySelectorAll('.field-row'));
      let pct = 0, lines = [];
      rows.forEach(r => {
        const name = r.querySelector('.nm').value || 'بند';
        const p = parseFloat(r.querySelector('.pc').value) || 0;
        pct += p;
        lines.push(escT(name) + ': <b>' + (isFinite(tot) ? fmt(tot * p / 100) : '—') + '</b> <small>(' + fmt(p) + '%)</small>');
      });
      let head = '';
      if (!isFinite(tot) || tot <= 0) head = 'اكتب الميزانية عشان يطلع المبلغ لكل بند.';
      else if (Math.abs(pct - 100) > 0.01) head = '<span style="color:#ffb020">مجموع النسب ' + fmt(pct) + '% — لازم ١٠٠٪ (' + (pct > 100 ? 'زيادة ' : 'ناقص ') + fmt(Math.abs(100 - pct)) + ' نقطة)</span>';
      else head = 'الميزانية موزّعة بالكامل ✓';
      q('.out').innerHTML = head + '<br>' + lines.join('<br>');
    }
    DEF.forEach(([n, p]) => {
      const d = el(`<div class="field-row"><input class="inp nm" value="${n}" aria-label="البند"><input class="inp pc" type="number" step="any" value="${p}" aria-label="النسبة"><span style="font-size:13px;opacity:.6">%</span></div>`);
      d.querySelectorAll('input').forEach(x => x.addEventListener('input', calc));
      q('.rows').appendChild(d);
    });
    bind(root, calc);
  }
  function goldprice(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp g24" type="number" step="any" placeholder="سعر جرام عيار ٢٤ (اللي إنت شايفه)"><input class="inp w" type="number" step="any" placeholder="الوزن بالجرام"></div>
      <div class="field-row"><select class="inp k"><option value="24">عيار ٢٤</option><option value="22">عيار ٢٢</option><option value="21" selected>عيار ٢١</option><option value="18">عيار ١٨</option><option value="14">عيار ١٤</option></select>
        <input class="inp mk" type="number" step="any" placeholder="المصنعية لكل جرام"><select class="inp mk2"><option value="egp">جنيه/جرام</option><option value="pct">%</option></select></div>
      <div class="field-row"><input class="inp stamp" type="number" step="any" placeholder="الدمغة (اختياري)"></div>
      <div class="out">—</div>
      <p class="hint">السعر النهائي تقديري ومبني على سعر الجرام اللي إنت كتبته — الأداة مش بتجيب أسعار لحظية. العيار بيتحوّل من عيار ٢٤: سعر الجرام = سعر ٢٤ × العيار ÷ ٢٤. المصنعية والدمغة بيتضافوا بعد سعر الذهب.</p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const g24 = parseFloat(q('.g24').value), w = parseFloat(q('.w').value);
      const karat = parseFloat(q('.k').value), mk = parseFloat(q('.mk').value) || 0, stamp = parseFloat(q('.stamp').value) || 0;
      if (!(g24 > 0) || !(w > 0)) { q('.out').textContent = '—'; return; }
      const gram = g24 * karat / 24;
      const gold = gram * w;
      const making = q('.mk2').value === 'pct' ? gold * mk / 100 : mk * w;
      const total = gold + making + stamp;
      q('.out').innerHTML = 'سعر الجرام عيار ' + karat + ': <b>' + fmt(Math.round(gram * 100) / 100) + '</b><br>سعر الذهب: ' + fmt(Math.round(gold * 100) / 100) + '<br>المصنعية: ' + fmt(Math.round(making * 100) / 100) + (stamp ? '<br>الدمغة: ' + fmt(stamp) : '') + '<br>الإجمالي التقديري: <b>' + fmt(Math.round(total * 100) / 100) + '</b>';
    });
  }
  function tripcost(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp from" placeholder="من (المدينة)"><input class="inp to" placeholder="إلى (المدينة)"></div>
      <div class="field-row"><input class="inp km" type="number" step="any" placeholder="المسافة بالكم"><input class="inp n" type="number" min="1" step="1" value="1" placeholder="عدد الأفراد"></div>
      <div class="field-row"><input class="inp cons" type="number" step="any" value="8" placeholder="استهلاك العربية لتر/١٠٠كم"><input class="inp pr" type="number" step="any" placeholder="سعر اللتر"></div>
      <div class="field-row"><input class="inp toll" type="number" step="any" placeholder="رسوم طرق/كارتات"><input class="inp food" type="number" step="any" placeholder="أكل للفرد"><input class="inp other" type="number" step="any" placeholder="مصاريف أخرى"></div>
      <div class="out">—</div>
      <p class="hint">كل الأرقام اللي إنت بتدخلها (المسافة، استهلاك عربيتك، سعر اللتر الحالي، الرسوم) — الأداة مش بتجيب أي أسعار لحظية. الأكل بيتحسب للفرد الواحد مرة واحدة؛ لو هترجع في نفس اليوم ضاعف المسافة.</p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const km = parseFloat(q('.km').value), n = Math.max(1, parseInt(q('.n').value, 10) || 1);
      const cons = parseFloat(q('.cons').value) || 0, pr = parseFloat(q('.pr').value) || 0;
      const toll = parseFloat(q('.toll').value) || 0, food = parseFloat(q('.food').value) || 0, other = parseFloat(q('.other').value) || 0;
      if (!(km > 0)) { q('.out').textContent = '—'; return; }
      const liters = km / 100 * cons;
      const fuel = liters * pr;
      const foodTot = food * n;
      const total = fuel + toll + foodTot + other;
      const from = q('.from').value.trim(), to = q('.to').value.trim();
      const head = from || to ? escT(from || '؟') + ' → ' + escT(to || '؟') + '<br>' : '';
      q('.out').innerHTML = head + 'البنزين: <b>' + fmt(Math.round(fuel * 100) / 100) + '</b> <small>(' + fmt(Math.round(liters * 10) / 10) + ' لتر)</small><br>الطرق/الكارتات: ' + fmt(toll) + '<br>الأكل: ' + fmt(foodTot) + ' <small>(' + fmt(food) + ' × ' + n + ')</small><br>أخرى: ' + fmt(other) + '<br>الإجمالي: <b>' + fmt(Math.round(total * 100) / 100) + '</b><br>نصيب الفرد: <b>' + fmt(Math.round(total / n * 100) / 100) + '</b>';
    });
  }
  function salarynet(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp g" type="number" step="any" placeholder="المرتب الإجمالي الشهري (جنيه)" aria-label="المرتب الإجمالي"></div>
      <div class="field-row"><label style="font-size:13px;opacity:.85"><input type="checkbox" class="ex" checked> خصم الإعفاء الشخصي (٢٠٠٠٠ جنيه/سنة)</label></div>
      <div class="out">—</div>
      <div class="out brk" style="margin-top:10px;font-size:12.5px;opacity:.85"></div>
      <p class="hint">الشرائح: قانون الضريبة على الدخل ٩١ لسنة ٢٠٠٥ المعدّل بالقانون ٧ لسنة ٢٠٢٤ — ٠٪ حتى ٤٠ ألف، ١٠٪ حتى ٥٥ ألف، ١٥٪ حتى ٧٠ ألف، ٢٠٪ حتى ٢٠٠ ألف، ٢٢٫٥٪ حتى ٤٠٠ ألف، ٢٥٪ حتى ١٫٢ مليون، ٢٧٫٥٪ على الزيادة. الإعفاء الشخصي ٢٠٠٠٠ جنيه سنويًا، وبيتطبق على الجزء اللي جوه كل شريحة بس. التأمينات: اشتراك الموظف ١١٪ على الأجر التأميني، والحد الأدنى ٢٧٠٠ جنيه والأقصى ١٦٧٠٠ جنيه شهريًا (الهيئة القومية للتأمين الاجتماعي، من ١ يناير ٢٠٢٦). النتيجة تقديرية: بتفترض ١٢ شهر بنفس المرتب ومفيش بدلات معفاة أو حوافز أو اشتراكات إضافية — الأرقام بتتغير بقانون، راجع مفردات مرتبك.</p></div>`));
    const q = (s) => root.querySelector(s);
    const BR = [[0, 40000, 0], [40000, 55000, 0.10], [55000, 70000, 0.15], [70000, 200000, 0.20], [200000, 400000, 0.225], [400000, 1200000, 0.25], [1200000, Infinity, 0.275]];
    bind(root, () => {
      const gross = parseFloat(q('.g').value);
      if (!(gross > 0)) { q('.out').textContent = '—'; q('.brk').innerHTML = ''; return; }
      const MINW = 2700, MAXW = 16700, EMP = 0.11;
      const insurable = Math.min(Math.max(gross, MINW), MAXW);
      const ins = insurable * EMP;
      const annualNet = (gross - ins) * 12;
      const useEx = q('.ex').checked && annualNet <= 600000;
      const taxable = Math.max(0, Math.round((annualNet - (useEx ? 20000 : 0)) / 10) * 10);
      let tax = 0, rows = [];
      for (const [lo, hi, rate] of BR) {
        if (taxable <= lo) break;
        const part = Math.min(taxable, hi) - lo;
        if (part > 0) { tax += part * rate; if (rate) rows.push(fmt(part) + ' × ' + (rate * 100) + '% = ' + fmt(Math.round(part * rate))); }
      }
      const monthlyTax = tax / 12;
      const net = gross - ins - monthlyTax;
      q('.out').innerHTML = 'الصافي الشهري: <b>' + fmt(Math.round(net * 100) / 100) + '</b><br>التأمينات (١١٪): ' + fmt(Math.round(ins * 100) / 100) + ' <small>على أجر تأميني ' + fmt(insurable) + '</small><br>ضريبة المرتبات: ' + fmt(Math.round(monthlyTax * 100) / 100) + ' شهريًا <small>(' + fmt(Math.round(tax)) + ' سنويًا)</small>';
      q('.brk').innerHTML = 'الوعاء السنوي الخاضع: ' + fmt(taxable) + (useEx ? '' : (q('.ex').checked ? ' (الإعفاء مش مطبّق: الدخل أعلى من ٦٠٠ ألف)' : ' (من غير إعفاء شخصي)')) + '<br><small>' + (rows.join(' · ') || 'جوه الشريحة المعفاة') + '</small>';
    });
  }
  function invoice(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp me" placeholder="اسمك أو اسم النشاط" aria-label="اسمك"><input class="inp cl" placeholder="اسم العميل" aria-label="العميل"></div>
      <div class="field-row"><input class="inp no" placeholder="رقم الفاتورة" aria-label="رقم الفاتورة"><input class="inp dt" type="date" aria-label="التاريخ"><select class="inp cur"><option value="جنيه">جنيه</option><option value="دولار">دولار</option><option value="يورو">يورو</option><option value="ريال">ريال</option></select></div>
      <div class="rows"></div>
      <div class="field-row"><button class="btn ghost add" type="button">+ بند</button><input class="inp tax" type="number" step="any" placeholder="ضريبة % (اختياري)"></div>
      <div class="out">—</div>
      <div class="field-row"><button class="btn pr" type="button">طباعة / حفظ PDF</button></div>
      <p class="hint">الفاتورة بتتطبع من المتصفح: في نافذة الطباعة اختار «حفظ كـ PDF» عشان تنزّلها كملف وتبعتها للعميل. كل الأرقام اللي إنت بتكتبها، مفيش أي حساب تلقائي غير المجموع والضريبة.</p></div>`));
    const q = (s) => root.querySelector(s);
    function row(n, p) {
      const d = el(`<div class="field-row"><input class="inp nm" value="${n || ''}" placeholder="الخدمة"><input class="inp qty" type="number" step="any" value="1" placeholder="الكمية"><input class="inp pr2" type="number" step="any" value="${p || ''}" placeholder="السعر"></div>`);
      d.querySelectorAll('input').forEach(x => x.addEventListener('input', calc));
      q('.rows').appendChild(d);
    }
    function total() {
      let sub = 0;
      q('.rows').querySelectorAll('.field-row').forEach(r => {
        const qty = parseFloat(r.querySelector('.qty').value) || 0, p = parseFloat(r.querySelector('.pr2').value) || 0;
        sub += qty * p;
      });
      const tax = (parseFloat(q('.tax').value) || 0) / 100 * sub;
      return { sub, tax, tot: sub + tax };
    }
    function calc() {
      const t = total(), cur = q('.cur').value;
      q('.out').innerHTML = 'المجموع: <b>' + fmt(Math.round(t.sub * 100) / 100) + ' ' + cur + '</b>' + (t.tax ? '<br>الضريبة: ' + fmt(Math.round(t.tax * 100) / 100) : '') + '<br>الإجمالي: <b>' + fmt(Math.round(t.tot * 100) / 100) + ' ' + cur + '</b>';
    }
    q('.add').addEventListener('click', () => { row('', ''); calc(); });
    q('.pr').addEventListener('click', () => {
      const t = total(), cur = q('.cur').value;
      const items = [];
      q('.rows').querySelectorAll('.field-row').forEach(r => {
        const nm = r.querySelector('.nm').value.trim(), qty = parseFloat(r.querySelector('.qty').value) || 0, p = parseFloat(r.querySelector('.pr2').value) || 0;
        if (nm || p) items.push('<tr><td>' + escT(nm || '—') + '</td><td>' + qty + '</td><td>' + fmt(p) + '</td><td>' + fmt(Math.round(qty * p * 100) / 100) + '</td></tr>');
      });
      const html = '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>فاتورة ' + escT(q('.no').value) + '</title><style>'
        + 'body{font-family:Tahoma,system-ui,sans-serif;padding:40px;color:#111}'
        + 'h1{font-size:22px;margin:0 0 4px}.meta{color:#555;font-size:13px;margin-bottom:24px}'
        + 'table{width:100%;border-collapse:collapse;margin:18px 0;font-size:14px}'
        + 'th,td{border-bottom:1px solid #ddd;padding:9px 6px;text-align:right}th{background:#f5f5f5}'
        + '.tot{font-size:16px;font-weight:700;text-align:left;margin-top:10px}'
        + 'footer{margin-top:36px;font-size:12px;color:#777;border-top:1px solid #eee;padding-top:12px}'
        + '@media print{body{padding:0}}'
        + '</style></head><body><h1>' + escT(q('.me').value || 'فاتورة') + '</h1>'
        + '<div class="meta">فاتورة رقم ' + escT(q('.no').value || '—') + ' · ' + escT(q('.dt').value || '') + (q('.cl').value ? ' · العميل: ' + escT(q('.cl').value) : '') + '</div>'
        + '<table><thead><tr><th>الخدمة</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr></thead><tbody>' + items.join('') + '</tbody></table>'
        + '<div class="tot">المجموع: ' + fmt(Math.round(t.sub * 100) / 100) + ' ' + cur + '</div>'
        + (t.tax ? '<div class="tot">الضريبة: ' + fmt(Math.round(t.tax * 100) / 100) + ' ' + cur + '</div>' : '')
        + '<div class="tot">الإجمالي: ' + fmt(Math.round(t.tot * 100) / 100) + ' ' + cur + '</div>'
        + '<footer>شكرًا لتعاملكم.</footer></body></html>';
      const w = window.open('', '_blank');
      if (!w) { q('.out').innerHTML += '<br><span style="color:#ffb020">المتصفح منع فتح نافذة الطباعة — اسمح بالنوافذ المنبثقة للموقع وجرب تاني.</span>'; return; }
      w.document.write(html);
      w.document.close();
      w.focus();
      setTimeout(() => { try { w.print(); } catch (e) { } }, 400);
    });
    bind(root, calc);
    row('تصميم هوية بصرية', 5000);
    row('', '');
    calc();
  }
  function pricing(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp cost" type="number" step="any" placeholder="سعر الشراء" aria-label="سعر الشراء"><input class="inp ship" type="number" step="any" placeholder="الشحن للعميل" aria-label="الشحن"></div>
      <div class="field-row"><input class="inp comm" type="number" step="any" placeholder="عمولة المنصة %" aria-label="العمولة"><input class="inp marg" type="number" step="any" placeholder="هامش الربح المطلوب %" aria-label="هامش الربح"></div>
      <div class="field-row"><input class="inp other" type="number" step="any" placeholder="مصاريف تانية (تغليف/إعلانات)" aria-label="مصاريف أخرى"></div>
      <div class="out">—</div>
      <p class="hint">العمولة وهامش الربح الاتنين بيتخصموا من <b>سعر البيع</b> مش من التكلفة — عشان كده الحساب: سعر البيع = (التكلفة + الشحن + مصاريف تانية) ÷ (١ − العمولة − الهامش). لو مجموع العمولة والهامش قرب ١٠٠٪ السعر بيطير. كل الأرقام اللي إنت بتدخلها.</p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const cost = parseFloat(q('.cost').value) || 0, ship = parseFloat(q('.ship').value) || 0, other = parseFloat(q('.other').value) || 0;
      const c = (parseFloat(q('.comm').value) || 0) / 100, m = (parseFloat(q('.marg').value) || 0) / 100;
      const fixed = cost + ship + other;
      if (!(fixed > 0)) { q('.out').textContent = '—'; return; }
      if (c + m >= 1) { q('.out').innerHTML = '<span style="color:#ff6b6b">العمولة + الهامش لازم يكونوا أقل من ١٠٠٪ — غير كده مفيش سعر بيع يحققهم.</span>'; return; }
      const price = fixed / (1 - c - m);
      const commV = price * c, profit = price - fixed - commV;
      q('.out').innerHTML = 'سعر البيع المقترح: <b>' + fmt(Math.round(price * 100) / 100) + '</b><br>العمولة: ' + fmt(Math.round(commV * 100) / 100) + ' · الربح: <b>' + fmt(Math.round(profit * 100) / 100) + '</b><br>الربح كنسبة من سعر البيع: <b>' + fmt(Math.round(profit / price * 1000) / 10) + '%</b><br><small>التكلفة الكلية قبل البيع: ' + fmt(fixed) + '</small>';
    });
  }
  function fuelmonth(root) {
    root.appendChild(el(`<div>
      <div class="field-row">
        <input class="inp km" type="number" step="any" placeholder="مشوارك في اليوم (كم)" aria-label="مسافة اليوم">
        <input class="inp extra" type="number" step="any" placeholder="مشاوير زيادة في اليوم (اختياري)" aria-label="مشاوير زيادة">
      </div>
      <div class="field-row">
        <input class="inp days" type="number" step="any" placeholder="أيام السواقة في الشهر" aria-label="أيام السواقة">
        <input class="inp cons" type="number" step="any" placeholder="استهلاك العربية (لتر لكل ١٠٠ كم)" aria-label="الاستهلاك">
        <input class="inp pr" type="number" step="any" placeholder="سعر اللتر (جنيه)" aria-label="سعر اللتر">
      </div>
      <div class="out">—</div>
      <p class="hint">كل الأرقام من عندك: المسافة اللي بتمشيها في اليوم (روح ورجوع تحسبها كاملة)، وعدد أيام السواقة، واستهلاك عربيتك باللتر لكل ١٠٠ كم، وسعر اللتر النهاردة. مفيش سعر بنزين مدمج في الأداة لأن الأسعار بتتغير — إنت اللي بتكتبه. لو مش عارف استهلاك عربيتك، استخدم أداة «حاسبة استهلاك البنزين» الأول (تنك لتنك) وحط الناتج هنا.</p></div>`));
    const q = (s) => root.querySelector(s);
    function calc() {
      const km = parseFloat(q('.km').value), extra = parseFloat(q('.extra').value), days = parseFloat(q('.days').value),
        cons = parseFloat(q('.cons').value), pr = parseFloat(q('.pr').value);
      if (!isFinite(km) || km <= 0 || !isFinite(days) || days <= 0 || !isFinite(cons) || cons <= 0) { q('.out').textContent = '—'; return; }
      const kmDay = km + (isFinite(extra) && extra > 0 ? extra : 0);
      const kmMonth = kmDay * days;
      const ltMonth = kmMonth * cons / 100;
      let html = 'بتقطع <b>' + fmt(kmMonth) + '</b> كم في الشهر<br>وبتحرق <b>' + fmt(ltMonth) + '</b> لتر';
      if (isFinite(pr) && pr > 0) {
        const costMonth = ltMonth * pr, costYear = costMonth * 12, costDay = kmDay * cons / 100 * pr;
        html += '<br>مصروف البنزين في الشهر: <b>' + fmt(costMonth) + '</b> جنيه<br>' +
          '<small>في السنة: ' + fmt(costYear) + ' جنيه — في اليوم: ' + fmt(costDay) + ' جنيه — كل ١٠٠ كم: ' + fmt(cons * pr) + ' جنيه</small>';
      } else {
        html += '<br><small>اكتب سعر اللتر عشان يطلع المصروف بالجنيه.</small>';
      }
      q('.out').innerHTML = html;
    }
    bind(root, calc); calc();
  }
  function million(root) {
    root.appendChild(el(`<div>
      <div class="field-row">
        <input class="inp mo" type="number" step="any" placeholder="بتحوش كام في الشهر؟" aria-label="المبلغ الشهري">
        <select class="inp cur" aria-label="العملة"><option value="1000000">مليون جنيه</option><option value="1000000-usd">مليون دولار</option><option value="custom">هدف تاني</option></select>
      </div>
      <div class="field-row custom" hidden><input class="inp tgt" type="number" step="any" placeholder="الهدف بالجنيه" aria-label="الهدف"></div>
      <div class="field-row"><input class="inp rate" type="number" step="any" placeholder="عائد سنوي % (اختياري)" aria-label="العائد السنوي"></div>
      <div class="out">—</div>
      <p class="hint">كل الأرقام من عندك. «مليون دولار» هنا معناه إنك بتحوش <b>بالدولار</b> وبتوصل لمليون دولار — مش تحويل بأسعار النهاردة، فمتخلطش جنيه بدولار في نفس الحساب. العائد السنوي اختياري: لو كتبته بنحسب فايدة مركّبة شهريًا على الرصيد، ولو سيبته فاضي بنحسب جمع بسيط من غير فايدة. الحساب تقديري وبيفترض إنك بتحوش نفس المبلغ كل شهر.</p></div>`));
    const q = (s) => root.querySelector(s);
    function calc() {
      const mo = parseFloat(q('.mo').value);
      const curSel = q('.cur').value;
      const isUsd = curSel === '1000000-usd';
      let target = curSel === 'custom' ? parseFloat(q('.tgt').value) : 1000000;
      const rate = parseFloat(q('.rate').value);
      q('.custom').style.display = (curSel === 'custom') ? 'flex' : 'none';
      if (!isFinite(mo) || mo <= 0 || !isFinite(target) || target <= 0) { q('.out').textContent = '—'; return; }
      if (curSel === 'custom' && !isFinite(parseFloat(q('.tgt').value))) { q('.out').textContent = 'اكتب مبلغ الهدف.'; return; }
      const r = (isFinite(rate) && rate > 0) ? rate / 100 / 12 : 0;
      let n;
      if (r === 0) n = target / mo;
      else n = Math.log(1 + target * r / mo) / Math.log(1 + r);
      const months = Math.ceil(n);
      const yrs = Math.floor(months / 12), rem = months % 12;
      const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + months);
      let when = '';
      try { when = new Intl.DateTimeFormat('ar-EG', { month: 'long', year: 'numeric' }).format(d); } catch (e) { when = d.getFullYear() + ''; }
      const unit = isUsd ? 'دولار' : 'جنيه';
      const dur = (yrs > 0 ? yrs + ' سنة' + (rem ? ' و' + rem + ' شهر' : '') : rem + ' شهر');
      let joke;
      if (months <= 24) joke = 'قريب جدًا — إنت مش بتحوش، إنت بتجمع بسرعة.';
      else if (months <= 120) joke = 'خطة محترمة: ' + dur + ' وتبقى مليونير بال' + unit + '.';
      else if (months <= 360) joke = 'مشوار طويل بس مضمون لو كملت: ' + dur + '.';
      else if (months <= 1200) joke = 'لسه بدري… ' + dur + ' — جرّب تزوّد المبلغ الشهري شوية وشوف الفرق.';
      else joke = 'الحقيقة المرة: بالمبلغ ده محتاج ' + dur + '. زوّد الحوش أو ارفع الهدف — أو استمتع بالرحلة.';
      q('.out').innerHTML = 'هتوصل لمليون ' + unit + ' بعد <b>' + dur + '</b><br>' +
        '<small>يعني حوالي <b>' + when + '</b> — بافتراض إنك بتحوش ' + fmt(mo) + ' ' + unit + ' كل شهر' +
        (r > 0 ? ' بعائد ' + fmt(rate) + '% سنويًا' : ' من غير أي فايدة') + '.</small><br>' + joke;
    }
    bind(root, calc); calc();
  }
  function appliance(root) {
    root.appendChild(el(`<div>
      <div class="field-row">
        <input class="inp w" type="number" step="any" placeholder="قدرة الجهاز (وات)" aria-label="القدرة بالوات">
        <input class="inp h" type="number" step="any" placeholder="عدد ساعات التشغيل في المرة" aria-label="الساعات">
      </div>
      <div class="field-row">
        <input class="inp times" type="number" step="any" placeholder="كام مرة في الشهر؟" aria-label="المرات في الشهر">
        <input class="inp pr" type="number" step="any" placeholder="سعر الكيلووات/ساعة (جنيه)" aria-label="سعر الكيلووات">
      </div>
      <div class="out">—</div>
      <p class="hint">القدرة بالوات مكتوبة على لافتة الجهاز (أو في الكتالوج) — لو مكتوبة بالكيلووات اضربها في ١٠٠٠. <b>سعر الكيلووات إنت اللي بتكتبه</b> لأنه في مصر بيدخل ضمن شرائح الاستهلاك وبيتغير بقرارات، فالسعر الصح هو اللي في فاتورتك (اقسم إجمالي الفاتورة على عدد الكيلووات فيها لو مش عارفه). الحساب تقديري: مبيحسبش وضع الاستعداد ولا سخونة الموتور.</p></div>`));
    const q = (s) => root.querySelector(s);
    function calc() {
      const w = parseFloat(q('.w').value), h = parseFloat(q('.h').value), t = parseFloat(q('.times').value), pr = parseFloat(q('.pr').value);
      if (!isFinite(w) || w <= 0 || !isFinite(h) || h <= 0 || !isFinite(t) || t <= 0) { q('.out').textContent = '—'; return; }
      const kwhUse = w * h / 1000;
      const kwhMonth = kwhUse * t;
      let html = 'المرة الواحدة: <b>' + fmt(kwhUse) + '</b> كيلووات/ساعة<br>في الشهر: <b>' + fmt(kwhMonth) + '</b> كيلووات/ساعة';
      if (isFinite(pr) && pr > 0) {
        html += '<br>تكلفة الشهر: <b>' + fmt(kwhMonth * pr) + '</b> جنيه<br><small>في السنة: ' + fmt(kwhMonth * 12 * pr) + ' جنيه — كل مرة تشغيل: ' + fmt(kwhUse * pr) + ' جنيه</small>';
      } else {
        html += '<br><small>اكتب سعر الكيلووات عشان يطلع المصروف بالجنيه.</small>';
      }
      q('.out').innerHTML = html;
    }
    bind(root, calc); calc();
  }
  function walletfee(root) {
    root.appendChild(el(`<div>
      <div class="field-row">
        <select class="inp svc" aria-label="الخدمة">
          <option value="ip">انستا باي (تحويل بنكي)</option>
          <option value="vf">فودافون كاش → محفظة فودافون كاش</option>
          <option value="vfo">فودافون كاش → محفظة شبكة تانية</option>
          <option value="custom">عمولة بتحددها بنفسك</option>
        </select>
        <input class="inp amt" type="number" step="any" placeholder="المبلغ اللي بتبعته (جنيه)" aria-label="المبلغ">
      </div>
      <div class="field-row mode">
        <label><input type="radio" name="wfm" value="add" checked> العمولة زيادة على المبلغ</label>
        <label><input type="radio" name="wfm" value="sub"> العمولة بتتخصم من المبلغ</label>
      </div>
      <div class="field-row cst" hidden>
        <input class="inp pc" type="number" step="any" placeholder="النسبة %" aria-label="النسبة">
        <input class="inp mn" type="number" step="any" placeholder="حد أدنى (جنيه)" aria-label="الحد الأدنى">
        <input class="inp mx" type="number" step="any" placeholder="حد أقصى (جنيه)" aria-label="الحد الأقصى">
      </div>
      <div class="out">—</div>
      <p class="hint"><b>العمولات دي بتتغير بقرارات — راجع التطبيق قبل أي تحويل.</b> الأرقام الجاهزة هنا من صفحات رسمية: انستا باي ٠.١٪ بحد أدنى ٥٠ قرش وأقصى ٢٠ جنيه (instapay.eg، سارية من ١ أبريل ٢٠٢٥)؛ فودافون كاش ١ جنيه لمحفظة فودافون و٠.٥٪ بحد أدنى ١ جنيه للمحافظ التانية (vodafone.com.eg). <b>ملاحظة على فودافون:</b> صفحة «رسوم تحويل الأموال» الرسمية بتقول الحد الأقصى ١٠ جنيه، وصفحة «تحويل الأموال» على نفس الموقع لسه بتقول ١٥ جنيه — فالأداة بتستخدم ١٠ وبتنبّهك، وأنت اللي تأكد من التطبيق. وبرضه: أول تحويل كل شهر مجاني عند فودافون للعمليات أقل من ٢,٠٠٠ جنيه (مش محسوب هنا). لو عمولتك مختلفة اختار «بتحددها بنفسك».</p></div>`));
    const q = (s) => root.querySelector(s);
    const PRESETS = {
      ip: { pc: 0.1, mn: 0.5, mx: 20, label: 'انستا باي' },
      vf: { flat: 1, label: 'فودافون كاش لمحفظة فودافون' },
      vfo: { pc: 0.5, mn: 1, mx: 10, label: 'فودافون كاش لمحفظة تانية' }
    };
    function calc() {
      const svc = q('.svc').value;
      const amt = parseFloat(q('.amt').value);
      q('.cst').style.display = (svc === 'custom') ? 'flex' : 'none';
      if (!isFinite(amt) || amt <= 0) { q('.out').textContent = '—'; return; }
      let fee, label;
      if (svc === 'custom') {
        const pc = parseFloat(q('.pc').value), mn = parseFloat(q('.mn').value), mx = parseFloat(q('.mx').value);
        if (!isFinite(pc)) { q('.out').textContent = 'اكتب نسبة العمولة (أو صفر لو مفيش).'; return; }
        fee = amt * pc / 100;
        if (isFinite(mn) && fee < mn) fee = mn;
        if (isFinite(mx) && fee > mx) fee = mx;
        label = 'عمولتك';
      } else {
        const P = PRESETS[svc];
        label = P.label;
        if (P.flat !== undefined) fee = P.flat;
        else {
          fee = amt * P.pc / 100;
          if (fee < P.mn) fee = P.mn;
          if (fee > P.mx) fee = P.mx;
        }
      }
      const sub = root.querySelector('input[name="wfm"]:checked').value === 'sub';
      let gets, total, note;
      if (sub) { gets = Math.max(0, amt - fee); total = amt; note = 'العمولة اتخصمت من المبلغ اللي بعته.'; }
      else { gets = amt; total = amt + fee; note = 'العمولة زيادة على المبلغ، فهتتدفع منك فوقه.'; }
      q('.out').innerHTML = label + ' على <b>' + fmt(amt) + '</b> جنيه:<br>' +
        'العمولة: <b>' + fmt(fee) + '</b> جنيه<br>' +
        'هيوصله: <b>' + fmt(gets) + '</b> جنيه<br>' +
        'الإجمالي المخصوم منك: <b>' + fmt(total) + '</b> جنيه<br>' +
        '<small>' + note + '</small>';
    }
    bind(root, calc);
    root.querySelectorAll('input[name="wfm"]').forEach(r => r.addEventListener('change', calc));
    calc();
  }
  function vat(root) {
    root.appendChild(el(`<div>
      <div class="field-row">
        <input class="inp amt" type="number" step="any" placeholder="المبلغ (جنيه)" aria-label="المبلغ">
        <input class="inp rate" type="number" step="any" placeholder="نسبة الضريبة %" aria-label="نسبة الضريبة">
      </div>
      <div class="field-row">
        <select class="inp mode" aria-label="نوع المبلغ">
          <option value="ex">المبلغ قبل الضريبة</option>
          <option value="inc">المبلغ شامل الضريبة</option>
        </select>
      </div>
      <div class="out">—</div>
      <p class="hint"><b>مفيش نسبة مدمجة في الأداة</b> — نسب ضريبة القيمة المضافة بتختلف حسب نوع السلعة أو الخدمة وبتتغير بقرارات، فاكتب النسبة اللي في فاتورتك أو اللي اتفقت عليها. الحساب تقديري ومبيمثلش فتوى ضريبية؛ للحساب الرسمي ارجع لمحاسبك أو مصلحة الضرائب.</p></div>`));
    const q = (s) => root.querySelector(s);
    function calc() {
      const amt = parseFloat(q('.amt').value), rate = parseFloat(q('.rate').value);
      if (!isFinite(amt) || amt <= 0) { q('.out').textContent = '—'; return; }
      if (!isFinite(rate) || rate < 0) { q('.out').textContent = 'اكتب نسبة الضريبة (اكتب ٠ لو مفيش ضريبة).'; return; }
      const inc = q('.mode').value === 'inc';
      let net, tax, gross;
      if (inc) { gross = amt; net = amt / (1 + rate / 100); tax = gross - net; }
      else { net = amt; tax = net * rate / 100; gross = net + tax; }
      const r2 = (x) => Math.round(x * 100) / 100;
      q('.out').innerHTML = 'الصافي قبل الضريبة: <b>' + fmt(r2(net)) + '</b> جنيه<br>' +
        'الضريبة (' + fmt(rate) + '%): <b>' + fmt(r2(tax)) + '</b> جنيه<br>' +
        'الإجمالي شامل الضريبة: <b>' + fmt(r2(gross)) + '</b> جنيه';
    }
    bind(root, calc); calc();
  }
  function unitprice(root) {
    root.appendChild(el(`<div>
      <div class="field-row">
        <input class="inp pa" type="number" step="any" placeholder="سعر المنتج أ" aria-label="سعر أ">
        <input class="inp qa" type="number" step="any" placeholder="الوزن/الحجم/العدد" aria-label="كمية أ">
        <select class="inp ua" aria-label="وحدة أ"><option value="kg">كجم</option><option value="g">جرام</option><option value="l">لتر</option><option value="ml">مللي</option><option value="pc">قطعة</option><option value="m">متر</option></select>
      </div>
      <div class="field-row">
        <input class="inp pb" type="number" step="any" placeholder="سعر المنتج ب" aria-label="سعر ب">
        <input class="inp qb" type="number" step="any" placeholder="الوزن/الحجم/العدد" aria-label="كمية ب">
        <select class="inp ub" aria-label="وحدة ب"><option value="kg">كجم</option><option value="g">جرام</option><option value="l">لتر</option><option value="ml">مللي</option><option value="pc">قطعة</option><option value="m">متر</option></select>
      </div>
      <div class="out">—</div>
      <p class="hint">الأداة بتحوّل الاتنين لنفس الوحدة الأساسية (كجم أو لتر أو قطعة أو متر) وبعدين تقارن سعر الوحدة. الأرقام كلها من عندك — الأسعار مش متحقَّقة من أي متجر. الحساب تقديري ومبيحسبش العروض زي «٢ بسعر ١» أو فرق الجودة.</p></div>`));
    const q = (s) => root.querySelector(s);
    const toBase = (v, u) => u === 'g' ? v / 1000 : u === 'ml' ? v / 1000 : v;
    const baseName = (u) => (u === 'kg' || u === 'g') ? 'كجم' : (u === 'l' || u === 'ml') ? 'لتر' : (u === 'pc') ? 'قطعة' : 'متر';
    function calc() {
      const pa = parseFloat(q('.pa').value), qa = parseFloat(q('.qa').value);
      const pb = parseFloat(q('.pb').value), qb = parseFloat(q('.qb').value);
      const ua = q('.ua').value, ub = q('.ub').value;
      if (!(pa > 0) || !(qa > 0) || !(pb > 0) || !(qb > 0)) { q('.out').textContent = '—'; return; }
      const na = toBase(qa, ua), nb = toBase(qb, ub);
      const ca = pa / na, cb = pb / nb;
      const fam = (u) => (u === 'kg' || u === 'g') ? 'mass' : (u === 'l' || u === 'ml') ? 'vol' : u;
      let warn = '';
      if (fam(ua) !== fam(ub)) warn = '<br><span style="color:#ffb020">الوحدتين مش من نفس النوع (' + baseName(ua) + ' مقابل ' + baseName(ub) + ') — المقارنة دي مش منطقية.</span>';
      const diff = Math.abs(ca - cb) / Math.max(ca, cb) * 100;
      const cheaper = ca < cb ? 'أ' : cb < ca ? 'ب' : 'الاتنين';
      let verdict = cheaper === 'الاتنين' ? 'سعر الوحدة زي بعض بالظبط.' : 'المنتج <b>' + cheaper + '</b> أوفر — سعر وحدته أقل بـ <b>' + fmt(Math.round(diff * 10) / 10) + '%</b>.';
      q('.out').innerHTML = 'المنتج أ: <b>' + fmt(Math.round(ca * 1000) / 1000) + '</b> جنيه / ' + baseName(ua) + '<br>' +
        'المنتج ب: <b>' + fmt(Math.round(cb * 1000) / 1000) + '</b> جنيه / ' + baseName(ub) + '<br>' + verdict + warn;
    }
    bind(root, calc); calc();
  }
  function bizcard(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp nm" placeholder="الاسم" aria-label="الاسم"><input class="inp role" placeholder="المسمى أو المجال" aria-label="المسمى"></div>
      <div class="field-row"><input class="inp ph" placeholder="التليفون" aria-label="التليفون"><input class="inp em" placeholder="الإيميل" aria-label="الإيميل"></div>
      <div class="field-row"><input class="inp lnk" placeholder="لينك (موقع أو حساب)" aria-label="اللينك"></div>
      <div class="field-row"><label style="font-size:13px;opacity:.8">لوجو (اختياري) <input class="inp logo" type="file" accept="image/*"></label></div>
      <div class="out card" style="background:#fff;color:#111;border-radius:14px;padding:18px;max-width:420px;margin:12px auto;text-align:right"></div>
      <div class="field-row"><button class="btn pr" type="button">طباعة / حفظ PDF</button></div>
      <p class="hint">الكارت بيتطبع من المتصفح على مقاس ٨٥×٥٥ مم (مقاس الكارت القياسي) — في نافذة الطباعة اختار «حفظ كـ PDF» أو اطبع على ورق كارت. اللوجو بيتحفظ في المتصفح بس ومش بيتبعت لأي مكان. كل البيانات اللي إنت بتكتبها.</p></div>`));
    const q = (s) => root.querySelector(s);
    let logo = '';
    const esc = (t) => escT(t || '');
    function draw() {
      const nm = q('.nm').value.trim(), role = q('.role').value.trim(), ph = q('.ph').value.trim(), em = q('.em').value.trim(), lnk = q('.lnk').value.trim();
      q('.card').innerHTML = '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">' +
        '<div><div style="font-size:19px;font-weight:700">' + (esc(nm) || 'اسمك') + '</div>' +
        '<div style="font-size:12.5px;color:#666;margin-top:2px">' + (esc(role) || 'المسمى أو المجال') + '</div></div>' +
        (logo ? '<img src="' + logo + '" alt="" style="max-height:46px;max-width:90px;object-fit:contain">' : '') + '</div>' +
        '<div style="margin-top:14px;font-size:12.5px;line-height:1.9;direction:ltr;text-align:left">' +
        (ph ? '<div>' + esc(ph) + '</div>' : '') + (em ? '<div>' + esc(em) + '</div>' : '') + (lnk ? '<div>' + esc(lnk) + '</div>' : '') + '</div>';
    }
    q('.logo').addEventListener('change', function () {
      const f = this.files && this.files[0];
      if (!f) { logo = ''; draw(); return; }
      const rd = new FileReader();
      rd.onload = function () { logo = String(rd.result || ''); draw(); };
      rd.readAsDataURL(f);
    });
    bind(root, draw); draw();
    q('.pr').addEventListener('click', () => {
      const nm = q('.nm').value.trim(), role = q('.role').value.trim(), ph = q('.ph').value.trim(), em = q('.em').value.trim(), lnk = q('.lnk').value.trim();
      const html = '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>بزنس كارد</title><style>'
        + '@page{size:85mm 55mm;margin:0}'
        + 'body{margin:0;font-family:Tahoma,system-ui,sans-serif;color:#111}'
        + '.card{width:85mm;height:55mm;box-sizing:border-box;padding:7mm;display:flex;flex-direction:column;justify-content:space-between}'
        + '.top{display:flex;justify-content:space-between;align-items:flex-start;gap:4mm}'
        + '.nm{font-size:14pt;font-weight:700}.role{font-size:8.5pt;color:#666;margin-top:1mm}'
        + '.info{font-size:8.5pt;line-height:1.8;direction:ltr;text-align:left}'
        + 'img{max-height:12mm;max-width:22mm;object-fit:contain}'
        + '@media print{body{margin:0}}'
        + '</style></head><body><div class="card"><div class="top"><div><div class="nm">' + esc(nm || 'اسمك') + '</div><div class="role">' + esc(role) + '</div></div>'
        + (logo ? '<img src="' + logo + '" alt="">' : '') + '</div>'
        + '<div class="info">' + (ph ? '<div>' + esc(ph) + '</div>' : '') + (em ? '<div>' + esc(em) + '</div>' : '') + (lnk ? '<div>' + esc(lnk) + '</div>' : '') + '</div></div></body></html>';
      const w = window.open('', '_blank');
      if (!w) { q('.out').innerHTML += '<br><span style="color:#ffb020">المتصفح منع نافذة الطباعة — اسمح بالنوافذ المنبثقة وجرب تاني.</span>'; return; }
      w.document.write(html); w.document.close(); w.focus();
      setTimeout(() => { try { w.print(); } catch (e) { } }, 350);
    });
  }
  function salaryworth(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp sal" type="number" step="any" placeholder="مرتبك بالجنيه" aria-label="المرتب"></div>
      <div class="field-row">
        <input class="inp usd" type="number" step="any" placeholder="سعر الدولار بالجنيه" aria-label="سعر الدولار">
        <input class="inp gold" type="number" step="any" placeholder="سعر جرام الذهب عيار ٢٤" aria-label="سعر الجرام">
        <input class="inp meat" type="number" step="any" placeholder="سعر كيلو اللحمة" aria-label="سعر الكيلو">
      </div>
      <div class="out">—</div>
      <p class="hint">إنت اللي بتكتب المعدلات (الدولار، جرام الذهب، كيلو اللحمة) — الأداة مش بتجيب أسعار لحظية، والأرقام دي بتتغير كل يوم، فخدها من مصدرك (البنك أو السوق) وكتبها هنا. نفس طريقة أداة تحويل العملة وأداة سعر الدهب في الموقع. النتيجة تقديرية للترفيه والمقارنة، مش نصيحة مالية.</p></div>`));
    const q = (s) => root.querySelector(s);
    function calc() {
      const sal = parseFloat(q('.sal').value);
      const usd = parseFloat(q('.usd').value), gold = parseFloat(q('.gold').value), meat = parseFloat(q('.meat').value);
      if (!(sal > 0)) { q('.out').textContent = '—'; return; }
      const r2 = (x) => Math.round(x * 100) / 100;
      const parts = [];
      if (usd > 0) parts.push('بالدولار: <b>' + fmt(r2(sal / usd)) + '</b> دولار');
      if (gold > 0) {
        const g24 = sal / gold, g21 = sal / (gold * 21 / 24);
        parts.push('بالدهب: <b>' + fmt(r2(g24)) + '</b> جرام عيار ٢٤ (أو ' + fmt(r2(g21)) + ' جرام عيار ٢١)');
      }
      if (meat > 0) parts.push('باللحمة: <b>' + fmt(r2(sal / meat)) + '</b> كيلو');
      if (!parts.length) { q('.out').innerHTML = 'اكتب على الأقل سعر واحد (الدولار أو الجرام أو الكيلو).'; return; }
      const rates = [];
      if (usd > 0) rates.push('الدولار = ' + fmt(usd) + ' جنيه');
      if (gold > 0) rates.push('جرام ٢٤ = ' + fmt(gold) + ' جنيه');
      if (meat > 0) rates.push('كيلو اللحمة = ' + fmt(meat) + ' جنيه');
      q('.out').innerHTML = 'مرتبك <b>' + fmt(sal) + '</b> جنيه:<br>' + parts.join('<br>') +
        '<br><small style="opacity:.75">بالمعدلات اللي كتبتها: ' + rates.join(' · ') + '</small>';
    }
    bind(root, calc); calc();
  }

  /* ============================================================
     4) أدوات المذاكرة — education
     GPA والدرجات والحضور والوزن النسبي، جدول مذاكرة وبومودورو ومؤقت امتحان، وفلاش كاردز وكويز المدرسة.
     ============================================================ */
  const SCH_TERMS = [
["تعريف الدولة", "وحدة سياسية ليها حيز جغرافي وشعب وسلطة منظمة وسيادة", "تاريخ — وحدة ١"],
["أركان الدولة الأربعة", "الشعب، الحيز الجغرافي، السلطة، السيادة", "تاريخ — وحدة ١"],
["الشعب في الدولة", "مصدر السلطات (المادة ٤)", "تاريخ — وحدة ١"],
["الحيز الجغرافي للدولة", "اليابس + مياه إقليمية ١٢ ميل + المجال الجوي", "تاريخ — وحدة ١"],
["سلطات الدولة الثلاث", "تشريعية وتنفيذية وقضائية", "تاريخ — وحدة ١"],
["السيادة نوعان", "داخلية وخارجية", "تاريخ — وحدة ١"],
["العامل الحاسم في بناء الدولة المصرية", "الحكومة المركزية بعد توحيد القطرين على يد مينا", "تاريخ — وحدة ١"],
["مقومات قيام الدولة المصرية", "الموقع والحدود الطبيعية، النيل والموارد، التجانس البشري، الحكومة المركزية، القوة العسكرية، الحفاظ على الهوية", "تاريخ — وحدة ١"],
["عاصمة الهكسوس", "أواريس", "تاريخ — وحدة ١"],
["طرد الهكسوس اتم على مراحل بقيادة", "سقنن رع ثم كامس ثم أحمس، مع دور الملكة إياح حتب", "تاريخ — وحدة ١"],
["الفرس احتلوا مصر سنة وقائد", "٥٢٥ ق.م بقيادة قمبيز الثاني", "تاريخ — وحدة ١"],
["الإسكندر الأكبر دخل مصر", "٣٣٢ ق.م دون مقاومة", "تاريخ — وحدة ١"],
["البطالمة حكموا بعد", "٣٢٣ ق.م، وجاء بعدهم الرومان بعد معركة أكتيوم", "تاريخ — وحدة ١"],
["«عصر الشهداء» ارتبط بعهد", "الإمبراطور دقلديانوس", "تاريخ — وحدة ١"],
["القاعدة العامة لاحتلال مصر", "ضعف داخلي + موقع متميز يغري القوى الخارجية", "تاريخ — وحدة ١"],
["الفتح العربي لمصر", "٦٤١م، وبُني مسجد عمرو في الفسطاط", "تاريخ — وحدة ١"],
["الدول المستقلة عن الخلافة في مصر", "الطولونية والإخشيدية", "تاريخ — وحدة ١"],
["الفاطميون أسسوا", "القاهرة والأزهر", "تاريخ — وحدة ١"],
["اللي صدوا الصليبيين والمغول", "الأيوبيون والمماليك", "تاريخ — وحدة ١"],
["مصر ولاية عثمانية سنة", "١٥١٧م، وسماها العثمانيون «درة التاج»", "تاريخ — وحدة ١"],
["مؤرخا العصر الوسيط في مصر", "المقريزي وابن إياس", "تاريخ — وحدة ١"],
["عواصم مصر الإسلامية بالترتيب", "الفسطاط ثم القطائع ثم القاهرة", "تاريخ — وحدة ١"],
["محمد علي حكم سنة ومشروعه", "١٨٠٥م: جيش وإدارة مركزية وصناعة وبعثات، واتضرب بمعاهدة لندن ١٨٤٠", "تاريخ — وحدة ١"],
["الخديو إسماعيل", "لقب الخديو ١٨٦٧، وافتتاح قناة السويس ١٨٦٩", "تاريخ — وحدة ١"],
["القطن اتسمى", "الذهب الأبيض", "تاريخ — وحدة ١"],
["شامبليون فك رموز حجر رشيد سنة", "١٨٢٢", "تاريخ — وحدة ٢"],
["بلطة ليمان (اتفاقية التجارة) سنة", "١٨٣٨", "تاريخ — وحدة ٢"],
["معاهدة لندن ١٨٤٠", "انسحاب محمد علي من الشام وتقليص الجيش لـ ١٨ ألف", "تاريخ — وحدة ٢"],
["المراقبة الثنائية على مالية مصر", "١٨٧٦ (إنجلترا وفرنسا)", "تاريخ — وحدة ٢"],
["معركة التل الكبير والاحتلال البريطاني", "١٨٨٢", "تاريخ — وحدة ٢"],
["سياسة بريطانيا في مصر", "احتلال غير مباشر: سيطرة سياسية، تفكيك الجيش، محاكم مختلطة، قطن، تقليص التعليم", "تاريخ — وحدة ٢"],
["وثيقة الشرقاوي سنة", "١٧٩٥", "تاريخ — وحدة ٢"],
["رواد النهضة الثلاثة", "الطهطاوي (الألسن)، الأفغاني (العمل السياسي)، محمد عبده (تجديد الفكر)", "تاريخ — وحدة ٢"],
["شعار الثورة العرابية", "مصر للمصريين", "تاريخ — وحدة ٢"],
["مصطفى كامل", "جريدة اللواء، حادثة دنشواي، تأسيس الحزب الوطني", "تاريخ — وحدة ٢"],
["محمد فريد", "رفض مد امتياز قناة السويس، ودعم النقابات", "تاريخ — وحدة ٢"],
["ثورة ١٩١٩", "بقيادة سعد زغلول والوفد، وجسدت الوحدة الوطنية (الهلال مع الصليب)", "تاريخ — وحدة ٢"],
["تصريح ٢٨ فبراير ١٩٢٢ ودستور ١٩٢٣", "من نتائج ثورة ١٩١٩", "تاريخ — وحدة ٢"],
["رائدتا الحركة النسائية في ١٩١٩", "هدى شعراوي وصفية زغلول", "تاريخ — وحدة ٢"],
["عوامل ثورة يوليو ١٩٥٢", "أزمة حزبية، ٤ فبراير ١٩٤٢، نكبة ١٩٤٨، احتكار النصف في المئة، التهميش، ضعف التنمية", "تاريخ — وحدة ٢"],
["مقدمات ثورة يوليو", "إلغاء معاهدة ١٩٣٦، نادي الضباط، الإسماعيلية ٢٥ يناير، حريق القاهرة ٢٦ يناير ١٩٥٢", "تاريخ — وحدة ٢"],
["الملك فاروق تنازل عن العرش", "٢٦ يوليو ١٩٥٢", "تاريخ — وحدة ٢"],
["نتائج ثورة يوليو", "الإصلاح الزراعي، مجانية التعليم، الجلاء ١٩٥٤، تأميم القناة ١٩٥٦", "تاريخ — وحدة ٢"],
["حروب الجيل الرابع هدفها", "احتلال العقول (الوعي)", "تاريخ — وحدة ٢"],
["أدوات الاستعمار الجديد", "إعلام مضلل، فقاعات معلوماتية، استقطاب الشباب، قيادات وهمية، تشويه التاريخ، استهداف القيم، الإرهاب", "تاريخ — وحدة ٢"],
["حماية الهوية الوطنية", "الأسرة، الأزهر والكنيسة، المدارس، الإعلام الوطني", "تاريخ — وحدة ٢"],
["عدد دروس العربي تانية بكالوريا", "١٨ درس في ٦ وحدات (٣ لكل ترم)", "عربي — منهج"],
["درجة العربي في المجموع", "١٠٠ درجة من ٦٠٠، مادة مشتركة لكل المسارات", "عربي — منهج"],
["شكل امتحان العربي", "نصه اختيار من متعدد ونصه مقالي، من كتاب الوزارة حصرًا", "عربي — منهج"],
["شرط دخول امتحان الفرصة الأولى", "تحقيق ٦٠٪ من التقييمات الأسبوعية والشهرية", "عربي — منهج"],
["الوحدات الست بالترتيب", "العلم والضمير — سلطان الكلمة الرقمية — الإنسان وكرامته — بناء الوعي — فن التفاوض والقيادة — الثقافة أسلوب حياة", "عربي — منهج"],
["كل وحدة فيها", "نصان نثريان ونص شعري", "عربي — منهج"],
["النصوص الشعرية الستة", "العلم نور — أثر الكلمة وحفظ اللسان — يا أخي الإنسان — أهواك يا وطني — دعوة إلى السلام — غربة وحنين", "عربي — منهج"],
["أقسام النحو الثمانية", "الأسماء الخمسة (+ تابع + تطبيق)، الممنوع من الصرف (+ تابع + تطبيق)، النعت والبدل، العطف", "عربي — منهج"],
["الأسماء الخمسة", "أب، أخ، حم، فو، ذو", "عربي — نحو"],
["علامات إعراب الأسماء الخمسة", "تُرفع بالواو، تُنصب بالألف، تُجر بالياء", "عربي — نحو"],
["شرط إعراب الأسماء الخمسة بالحروف", "تكون مضافة لغير ياء المتكلم", "عربي — نحو"],
["الممنوع من الصرف", "اسم مُنع من التنوين ويُجر بالفتحة بدل الكسرة (غير المضاف وغير المعرف بأل)", "عربي — نحو"],
["أسباب منع من الصرف", "صيغة منتهى الجموع، التأنيث، العدل، الألف والنون الزائدتان، العلمية مع العجمة أو التنوين أو التركيب المزجي", "عربي — نحو"],
["مثال صيغة منتهى الجموع", "مساجد، مصابيح، فواكه", "عربي — نحو"],
["مثال ألف ونون زائدتان في علم", "عثمان، رمضان", "عربي — نحو"],
["متى يُجر الممنوع من الصرف بالكسرة؟", "عند الإضافة أو التعريف بأل", "عربي — نحو"],
["النعت يتبع المنعوت في", "التذكير والتأنيث، الإفراد والتثنية والجمع، النكرة والمعرفة، الإعراب", "عربي — نحو"],
["البدل يتبع المبدل منه في", "الإعراب فقط", "عربي — نحو"],
["أنواع البدل", "بدل كل من كل، بدل بعض من كل، بدل الاشتمال", "عربي — نحو"],
["حروف العطف", "الواو، الفاء، حتى، أو، أم، لا، بل، لكن", "عربي — نحو"],
["الفرق بين الواو والفاء في العطف", "الواو: مشاركة بلا ترتيب — الفاء: ترتيب وتعقيب", "عربي — نحو"],
["«حتى» في العطف", "تفيد الغاية وتعطف على ما قبلها", "عربي — نحو"],
["«حكاية الغريب» لمن؟", "جمال الغيطاني", "عربي — قصة"],
["«عودة الروح» لمن؟", "توفيق الحكيم", "عربي — قصة"],
["«كفاح طيبة» لمن؟", "نجيب محفوظ", "عربي — قصة"],
["«الأرض» لمن؟", "عبد الرحمن الشرقاوي", "عربي — قصة"],
["«شمس وليل» لمن؟", "محمود تيمور", "عربي — قصة"],
["«العَبَرات» لمن؟", "مصطفى لطفي المنفلوطي", "عربي — قصة"],
["«وا إسلاماه» لمن؟", "علي أحمد باكثير", "عربي — قصة"],
["«عبقرية عمر» لمن؟", "عباس محمود العقاد", "عربي — قصة"],
["«رجل تحت الصفر» لمن؟", "مصطفى محمود", "عربي — قصة"],
["«صح النوم» لمن؟", "يحيى حقي", "عربي — قصة"],
["منهج الإنجليزي متكون من", "١٠ وحدات مبنية على ١٠ مفاهيم، ٢٠ قسم، ٤٠ موضوع، و٥ مراجعات (A–E)", "إنجليزي — منهج"],
["كل وحدة إنجليزي بتفتح بـ", "سؤال مفتوح اسمه Driving Inquiry Question", "إنجليزي — منهج"],
["كتاب الإنجليزي معتمد من", "International Baccalaureate (IB)", "إنجليزي — منهج"],
["نموذج JRE+", "Justification — Reasoning — Evidence — Reflect and Act", "إنجليزي — منهج"],
["Justification في JRE+", "تبدأ بمشكلة أو سؤال حقيقي وتكوّن موقف مبدئي", "إنجليزي — منهج"],
["Reasoning في JRE+", "تحلل معلومات من مصادر متعددة وتقارن وجهات النظر", "إنجليزي — منهج"],
["Evidence في JRE+", "تدعم كل ادعاء بدليل من نص أو بحث أو بيانات", "إنجليزي — منهج"],
["Reflect and Act في JRE+", "تراجع تفكيرك وتربطه بتطبيق واقعي", "إنجليزي — منهج"],
["Unit 1", "Living Well in a Complex World (مفهوم Well-being)", "إنجليزي — وحدات"],
["Unit 2", "Leisure Time (مفهوم Experiences)", "إنجليزي — وحدات"],
["Unit 3", "Echoes of the Past (مفهوم Identity)", "إنجليزي — وحدات"],
["Unit 4", "The Power of Choice (مفهوم Consumption and Choice)", "إنجليزي — وحدات"],
["Unit 5", "The Greenhouse Effect (مفهوم Sharing the Planet)", "إنجليزي — وحدات"],
["Unit 6", "The Space We Share (مفهوم A World for All)", "إنجليزي — وحدات"],
["Unit 7", "Discovering Your Passion (مفهوم Passion & Purpose)", "إنجليزي — وحدات"],
["Unit 8", "Pathways to Progress (مفهوم Identity Across Time)", "إنجليزي — وحدات"],
["Unit 9", "Circles of Belonging (مفهوم Belonging & Well-being)", "إنجليزي — وحدات"],
["Unit 10", "Behind the Buy (مفهوم Invisible Consumption)", "إنجليزي — وحدات"],
["المهارات الأربعة في التقييم", "Reading وListening وSpeaking وWriting", "إنجليزي — منهج"],
["منهج البرمجة والذكاء الاصطناعي", "٢٣ درس في ٧ فصول، ١٧٢ صفحة، والكتاب متاح عربي وإنجليزي بنفس ترقيم الدروس", "برمجة وAI — منهج"],
["وضع مادة البرمجة والذكاء الاصطناعي", "اختيارية في مسار الهندسة وعلوم الحاسب بدل الكيمياء، بـ ١٠٠ درجة من ٦٠٠", "برمجة وAI — منهج"],
["شكل امتحان البرمجة", "نصه اختيار من متعدد ونصه مقالي، والأسئلة من كتاب الوزارة حصرًا", "برمجة وAI — منهج"],
["فصول الترم الأول في البرمجة", "الفصول ١ لـ ٤: تكنولوجيا المعلومات والمجتمع، الأمن السيبراني، تطبيقات الويب، تصميم الويب والوسائط", "برمجة وAI — منهج"],
["فصول الترم الثاني في البرمجة", "الفصول ٥ لـ ٧: جمع البيانات وتنقيتها، التحليل والتواصل، التعلم الآلي والذكاء الاصطناعي", "برمجة وAI — منهج"],
["الفصل ١: تكنولوجيا المعلومات والمجتمع", "تطور تكنولوجيا المعلومات والتحول الاجتماعي، كيف يعمل الذكاء الاصطناعي، الذكاء الاصطناعي في الحياة اليومية والصناعة، القضايا الأخلاقية", "برمجة وAI — فصول"],
["الفصل ٢: الأمن السيبراني", "تقنيات التشفير والمصادقة، تصميم أمن الشبكات، الاستجابة للحوادث وإدارة المخاطر", "برمجة وAI — فصول"],
["الفصل ٣: تطبيقات الويب", "البنية العامة لتطبيقات الويب، طرق الاتصال، أساسيات تكنولوجيا الواجهة الأمامية", "برمجة وAI — فصول"],
["الفصل ٤: تصميم الويب والوسائط", "أنواع الوسائط وخصائصها، تصميم المعلومات وتجربة المستخدم، أساليب تقييم المواقع، التحسين التكراري", "برمجة وAI — فصول"],
["الفصل ٥: جمع البيانات وتنقيتها", "طرق جمع البيانات، تنقية البيانات وتحويلها، البيانات المفتوحة وواجهات برمجة التطبيقات APIs", "برمجة وAI — فصول"],
["الفصل ٦: التحليل والتواصل", "الاستدلال الإحصائي، تحليل الانحدار وتقييمه، تمثيل البيانات المرئي والتواصل", "برمجة وAI — فصول"],
["الفصل ٧: التعلم الآلي والذكاء الاصطناعي", "أساسيات التعلم الآلي، الشبكات العصبية والتعلم العميق، نماذج اللغة الكبيرة LLM والذكاء التوليدي", "برمجة وAI — فصول"],
["وضع مادة الثقافة المالية", "مقررة على كل مسارات البكالوريا لكنها لا تدخل المجموع: حصتان أسبوعيًا، ٥٠ ساعة دراسية، ١٠٠ درجة", "ثقافة مالية — منهج"],
["منصة QUREO", "المحتوى التدريبي التفاعلي للمادة بالتعاون مع SPRIX اليابانية؛ المدارس تلزم الطلبة بإتمام فصولها قبل امتحان الفرصة الأولى", "ثقافة مالية — منهج"],
["الزكاة والتمويل الإسلامي في الكتاب", "مادتها في الكتاب معتمدة من الأزهر الشريف", "ثقافة مالية — منهج"],
["عدد فصول كتاب الثقافة المالية", "٦ فصول من أساسيات النقود والتمويل حتى الذكاء الاصطناعي والتمويل", "ثقافة مالية — منهج"],
["الفصل ١: أساسيات النقود والتمويل", "دور النقود، دور التمويل في المجتمع، البنية الأساسية للاقتصاد، فهم الزكاة", "ثقافة مالية — فصول"],
["الفصل ٢: أساسيات الأعمال والاقتصاد", "ما المنشأة؟، عمليات الأعمال والاقتصاد، الدخل والنفقات والسلوك الاقتصادي", "ثقافة مالية — فصول"],
["الفصل ٣: المالية الشخصية والائتمان واتخاذ القرار", "الموازنة وتخصيص الموارد، الادخار والاستقرار والتخطيط للمستقبل، العقود والشروط والمسئولية المالية", "ثقافة مالية — فصول"],
["الفصل ٤: ريادة الأعمال", "ما ريادة الأعمال؟، نماذج العمل وهياكل الإيراد، التكاليف والأرباح وإعادة الاستثمار — توسّع: أنشئ خطة عمل", "ثقافة مالية — فصول"],
["الفصل ٥: أساسيات الاستثمار وإدارة الثروة", "ما الاستثمار؟، ما الأسهم؟، التنويع وتقييم الشركة — توسّع: استثمر في شركتك", "ثقافة مالية — فصول"],
["الفصل ٦: الذكاء الاصطناعي والتمويل ومستقبل الأعمال", "شركات الذكاء الاصطناعي ونماذج عملها، أثر الذكاء الاصطناعي والوعي به وحدود أدواته ومسئولية الإنسان عنها", "ثقافة مالية — فصول"],
["منهج الفيزياء: عدد الدروس", "٤٥ درس في ٣٢٨ صفحة", "فيزياء — منهج"],
["الفيزياء في تانية بكالوريا اختيارية بدل؟", "الرياضيات (في مسار الطب وعلوم الحياة)، وبـ ١٠٠ من ٦٠٠", "فيزياء — منهج"],
["أول درس في الجزء الأول", "متجهات السرعة والسرعة النسبية (ص٢)", "فيزياء — ميكانيكا"],
["كمية التحرك", "الكتلة × السرعة", "فيزياء — ميكانيكا"],
["الدفع", "القوة × الزمن = التغير في كمية التحرك", "فيزياء — ميكانيكا"],
["عزم القوة", "القوة × ذراع العزم", "فيزياء — ميكانيكا"],
["شرط الاتزان الدوراني", "مجموع العزوم حوالين أي نقطة = صفر", "فيزياء — ميكانيكا"],
["سرعة الموجة", "التردد × الطول الموجي", "فيزياء — موجات"],
["الزمن الدوري والتردد", "الزمن الدوري = ١ ÷ التردد", "فيزياء — موجات"],
["تأثير دوبلر درس في فصل؟", "الحركة الاهتزازية والموجات (الجزء الأول، ص١٢٨)", "فيزياء — موجات"],
["معادلة الغاز المثالي", "PV = nRT (والحرارة بالكلفن)", "فيزياء — غازات وحرارة"],
["قانون بويل", "عند ثبوت الحرارة: P١V١ = P٢V٢", "فيزياء — غازات وحرارة"],
["قانون كولوم", "القوة تتناسب طرديًا مع حاصل ضرب الشحنتين وعكسيًا مع مربع المسافة", "فيزياء — كهرباء"],
["قانون كيرشوف الأول", "مجموع التيارات الداخلة للنقطة = مجموع الخارجة (حفظ الشحنة)", "فيزياء — كهرباء"],
["قانون كيرشوف التاني", "المجموع الجبري لفروق الجهد في مسار مغلق = صفر (حفظ الطاقة)", "فيزياء — كهرباء"],
["قاعدة فاراداي", "القوة الدافعة المستحثة تتناسب مع معدل تغير الفيض المغناطيسي", "فيزياء — مغناطيسية"],
["طاقة الفوتون", "E = hf (ثابت بلانك × التردد)", "فيزياء — الطبيعة الكمية"],
["طول موجة دي برولي", "λ = h/p (ثابت بلانك ÷ كمية التحرك)", "فيزياء — الطبيعة الكمية"],
["منهج الكيمياء: عدد الدروس", "٥٢ درس في ٤ فصول و٢٩٤ صفحة", "كيمياء — منهج"],
["الكيمياء في تانية بكالوريا اختيارية بدل؟", "البرمجة والذكاء الاصطناعي (في مسار الهندسة وعلوم الحاسب)، وبـ ١٠٠ من ٦٠٠", "كيمياء — منهج"],
["أول درس في كتاب الكيمياء الجزء الأول", "تغيرات الحالة (ص١)", "كيمياء — منهج"],
["الفصل الأول في الكيمياء", "حالات المادة (١٣ درس)", "كيمياء — منهج"],
["الفصل الثاني في الكيمياء", "التغيُّر والاتزان في المادة (١٣ درس)", "كيمياء — منهج"],
["الفصل الثالث في الكيمياء", "المواد غير العضوية (١١ درس، الجزء الثاني)", "كيمياء — منهج"],
["الفصل الرابع في الكيمياء", "المركبات العضوية (١٥ درس، الجزء الثاني)", "كيمياء — منهج"]
  ];
  function schoolcards(root) {
    const cats = ['الكل'].concat(SCH_TERMS.map(x => x[2]).filter((c, k, arr) => arr.indexOf(c) === k));
    root.appendChild(el(`<div>
      <div class="field-row"><select class="inp sc-cat" aria-label="القسم">${cats.map(c => `<option value="${c}">${c}${c === 'الكل' ? ' (' + SCH_TERMS.length + ')' : ' (' + SCH_TERMS.filter(x => x[2] === c).length + ')'}</option>`).join('')}</select></div>
      <div class="out sc" style="cursor:pointer;min-height:96px;display:flex;align-items:center;justify-content:center;text-align:center;flex-direction:column" tabindex="0" role="button" aria-label="كارت — اضغط لقلبه"></div>
      <p class="hint sc-n"></p>
      <div class="field-row">
        <button class="btn ghost prev">السابق</button>
        <button class="btn flip">اقلب</button>
        <button class="btn ghost next">التالي</button>
        <button class="btn ghost shuf">ترتيب عشوائي</button>
      </div>
      ${NOTE('كروت للحفظ والمراجعة على منهج البكالوريا. المحتوى متطابق مع مراجعات كتاب الوزارة، والكتاب هو المرجع النهائي.')}
    </div>`));
    let list = [], i = 0, back = false;
    const card = root.querySelector('.sc'), n = root.querySelector('.sc-n'), sel = root.querySelector('.sc-cat');
    const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    function pick() { list = SCH_TERMS.filter(x => sel.value === 'الكل' || x[2] === sel.value); i = 0; back = false; show(); }
    function show() {
      const t = list[i];
      card.innerHTML = back ? `<span style="font-size:15px">${esc(t[1])}</span>` : `<small style="opacity:.6;margin-bottom:6px">${esc(t[2])}</small><span dir="auto" style="font-size:17px;font-weight:600">${esc(t[0])}</span>`;
      n.textContent = `${i + 1} / ${list.length} · ${back ? 'الإجابة' : 'اضغط لقلب الكارت'}`;
    }
    const go = (dd) => { i = (i + dd + list.length) % list.length; back = false; show(); };
    const flip = () => { back = !back; show(); };
    sel.addEventListener('change', pick);
    card.addEventListener('click', flip);
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
    root.querySelector('.flip').addEventListener('click', flip);
    root.querySelector('.next').addEventListener('click', () => go(1));
    root.querySelector('.prev').addEventListener('click', () => go(-1));
    root.querySelector('.shuf').addEventListener('click', () => {
      for (let k = list.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [list[k], list[j]] = [list[j], list[k]]; }
      i = 0; back = false; show();
    });
    pick();
  }
  const SCH_QUIZ = [
["I really enjoy ___ novels in the evening.", ["reading", "to read", "read", "to reading"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["She doesn't mind ___ her notes with the class.", ["sharing", "to share", "share", "to sharing"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["They decided ___ a new website for the project.", ["to build", "building", "build", "to building"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["He avoided ___ the same mistake again.", ["making", "to make", "make", "to making"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["We are looking forward to ___ you next week.", ["seeing", "see", "to see", "saw"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["Mona suggested ___ a short break.", ["taking", "to take", "take", "to taking"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["The doctor recommended ___ more water.", ["drinking", "to drink", "drink", "to drinking"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["I would prefer ___ at home tonight.", ["to stay", "staying", "stay", "to staying"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["It started ___ heavily after sunset.", ["raining or to rain (both are correct)", "raining only", "to rain only", "rain"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["Please remember ___ the door before you leave.", ["to lock", "locking", "lock", "to locking"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["I clearly remember ___ the door, so do not worry.", ["locking", "to lock", "lock", "to locking"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["He forgot ___ his homework, so the teacher was upset.", ["to bring", "bringing", "bring", "to bringing"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["I will never forget ___ the Nile for the first time.", ["seeing", "to see", "see", "to seeing"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["Stop ___ and listen to the instructions.", ["talking", "to talk", "talk", "to talking"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["On the way home, she stopped ___ some bread.", ["to buy", "buying", "buy", "to buying"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["He tried ___ the problem for an hour but could not.", ["to solve", "solving", "solve", "to solving"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["If the laptop is slow, try ___ it off and on again.", ["turning", "to turn", "turn", "to turning"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["I regret ___ that film; it was a waste of time.", ["watching", "to watch", "watch", "to watching"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["We regret ___ you that the trip has been cancelled.", ["to inform", "informing", "inform", "to informing"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["She went on ___ for another two hours.", ["working", "to work", "work", "to working"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["After finishing the report, he went on ___ the emails.", ["to answer", "answering", "answer", "to answering"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["This job means ___ with numbers every day.", ["working", "to work", "work", "to working"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["I did not mean ___ your feelings.", ["to hurt", "hurting", "hurt", "to hurting"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["The manager insisted ___ the report on Monday.", ["on receiving", "to receive", "receive", "to receiving"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["The manager insisted that she ___ present at the meeting.", ["should be", "is", "was", "being"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["You had better ___ a doctor about that pain.", ["see", "to see", "seeing", "saw"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["He is used to ___ up early every day.", ["getting", "get", "to get", "got"], 0, "إنجليزي — جرامر (V-ing و to + inf)"],
["مين اللي وحّد القطرين وقامت بيه الحكومة المركزية (العامل الحاسم في بناء الدولة)؟", ["مينا", "أحمس", "رمسيس الثاني", "أخناتون"], 0, "تاريخ — وحدة ١"],
["عاصمة الهكسوس في مصر كانت؟", ["طيبة", "أواريس", "منف", "الفسطاط"], 1, "تاريخ — وحدة ١"],
["الترتيب الصحيح لقادة طرد الهكسوس؟", ["كامس ثم سقنن رع ثم أحمس", "سقنن رع ثم كامس ثم أحمس", "أحمس ثم كامس ثم سقنن رع", "سقنن رع ثم أحمس ثم كامس"], 1, "تاريخ — وحدة ١"],
["الفرس احتلوا مصر بقيادة قمبيز الثاني سنة؟", ["٣٣٢ ق.م", "٥٢٥ ق.م", "٦٤١م", "١٥١٧م"], 1, "تاريخ — وحدة ١"],
["الإسكندر الأكبر دخل مصر سنة ٣٣٢ ق.م إزاي؟", ["بعد معركة كبيرة", "دون مقاومة", "بمعاهدة سلام", "عن طريق البحر فقط"], 1, "تاريخ — وحدة ١"],
["«عصر الشهداء» ارتبط بعهد الإمبراطور؟", ["دقلديانوس", "أغسطس", "نيرون", "قسطنطين"], 0, "تاريخ — وحدة ١"],
["الفتح العربي لمصر كان سنة؟", ["٦٤١م", "٧١٠م", "٨٦٨م", "٩٦٩م"], 0, "تاريخ — وحدة ١"],
["اللي أسسوا القاهرة والأزهر؟", ["الأيوبيون", "المماليك", "الفاطميون", "العثمانيون"], 2, "تاريخ — وحدة ١"],
["مصر بقت ولاية عثمانية سنة؟", ["١٥١٧م", "١٧٩٨م", "١٨٠٥م", "١٨٨٢م"], 0, "تاريخ — وحدة ١"],
["لقب «الخديو» اتمنح لإسماعيل سنة؟", ["١٨٦٧", "١٨٦٩", "١٨٧٦", "١٨٨٢"], 0, "تاريخ — وحدة ١"],
["قناة السويس اتافتتحت سنة؟", ["١٨٥٩", "١٨٦٩", "١٨٧٩", "١٨٨٢"], 1, "تاريخ — وحدة ١"],
["مشروع محمد علي اتضرب بشكل حاسم بمعاهدة؟", ["بلطة ليمان ١٨٣٨", "لندن ١٨٤٠", "العريش ١٨٠٠", "كوتاهية ١٨٣٣"], 1, "تاريخ — وحدة ١"],
["شامبليون فك رموز حجر رشيد سنة؟", ["١٧٩٨", "١٨٢٢", "١٨٤٠", "١٨٦٩"], 1, "تاريخ — وحدة ٢"],
["اتفاقية بلطة ليمان كانت سنة؟", ["١٨٣٨", "١٨٤٠", "١٨٧٦", "١٨٨٢"], 0, "تاريخ — وحدة ٢"],
["المراقبة الثنائية على المالية المصرية فُرضت سنة؟", ["١٨٦٩", "١٨٧٦", "١٨٨٢", "١٩١٤"], 1, "تاريخ — وحدة ٢"],
["معركة التل الكبير ودخول الاحتلال البريطاني كانا سنة؟", ["١٨٧٦", "١٨٨٢", "١٩١٩", "١٩٥٢"], 1, "تاريخ — وحدة ٢"],
["رائد الترجمة ومدرسة الألسن؟", ["جمال الدين الأفغاني", "رفاعة الطهطاوي", "محمد عبده", "قاسم أمين"], 1, "تاريخ — وحدة ٢"],
["صاحب جريدة اللواء ومؤسس الحزب الوطني بعد حادثة دنشواي؟", ["محمد فريد", "مصطفى كامل", "سعد زغلول", "أحمد عرابي"], 1, "تاريخ — وحدة ٢"],
["اللي رفض مد امتياز قناة السويس ودعم النقابات؟", ["محمد فريد", "مصطفى كامل", "سعد زغلول", "الطهطاوي"], 0, "تاريخ — وحدة ٢"],
["قائد ثورة ١٩١٩؟", ["مصطفى كامل", "محمد فريد", "سعد زغلول", "أحمد عرابي"], 2, "تاريخ — وحدة ٢"],
["دستور ١٩٢٣ جه بعد؟", ["تصريح ٢٨ فبراير ١٩٢٢", "ثورة يوليو ١٩٥٢", "الاحتلال ١٨٨٢", "حادثة دنشواي"], 0, "تاريخ — وحدة ٢"],
["حريق القاهرة من مقدمات ثورة يوليو وكان في؟", ["٢٥ يناير ١٩٥٢", "٢٦ يناير ١٩٥٢", "٢٣ يوليو ١٩٥٢", "٤ فبراير ١٩٤٢"], 1, "تاريخ — وحدة ٢"],
["الجلاء اتم سنة وتأميم قناة السويس سنة؟", ["١٩٥٢ و١٩٥٤", "١٩٥٤ و١٩٥٦", "١٩٥٦ و١٩٥٨", "١٩٥٢ و١٩٥٦"], 1, "تاريخ — وحدة ٢"],
["حروب الجيل الرابع بتستهدف أساسًا؟", ["الأرض والموانئ", "الوعي والعقول", "الموارد الطبيعية", "قناة السويس"], 1, "تاريخ — وحدة ٢"],
["كام درس في منهج العربي تانية بكالوريا؟", ["١٢", "١٨", "٢٤", "٦"], 1, "عربي — منهج"],
["امتحان العربي شكله إيه؟", ["كله اختيار من متعدد", "نصه اختيار من متعدد ونصه مقالي", "كله مقالي", "شفوي فقط"], 1, "عربي — منهج"],
["العربي بيدخل المجموع بـ؟", ["٥٠ من ٦٠٠", "١٠٠ من ٦٠٠", "١٥٠ من ٦٠٠", "مش بيدخل"], 1, "عربي — منهج"],
["الوحدة التانية في العربي عنوانها؟", ["العلم والضمير", "الإنسان وكرامته", "سلطان الكلمة الرقمية", "بناء الوعي"], 2, "عربي — منهج"],
["كل وحدة في العربي فيها كام نص شعري؟", ["واحد", "اتنين", "تلاتة", "مفيش"], 0, "عربي — منهج"],
["شرط دخول امتحان الفرصة الأولى؟", ["٥٠٪ من التقييمات", "٦٠٪ من التقييمات الأسبوعية والشهرية", "٧٥٪ حضور", "مفيش شرط"], 1, "عربي — منهج"],
["مؤلف «حكاية الغريب»؟", ["نجيب محفوظ", "جمال الغيطاني", "يحيى حقي", "العقاد"], 1, "عربي — قصة"],
["«الأرض» لمن؟", ["عبد الرحمن الشرقاوي", "محمود تيمور", "توفيق الحكيم", "باكثير"], 0, "عربي — قصة"],
["«وا إسلاماه» لمن؟", ["المنفلوطي", "العقاد", "علي أحمد باكثير", "مصطفى محمود"], 2, "عربي — قصة"],
["«صح النوم» لمن؟", ["يحيى حقي", "جمال الغيطاني", "نجيب محفوظ", "محمود تيمور"], 0, "عربي — قصة"],
["«رجل تحت الصفر» لمن؟", ["توفيق الحكيم", "مصطفى محمود", "العقاد", "الشرقاوي"], 1, "عربي — قصة"],
["الأسماء الخمسة تُرفع بـ؟", ["الألف", "الواو", "الياء", "الضمة"], 1, "عربي — نحو"],
["الأسماء الخمسة تُنصب بـ؟", ["الألف", "الواو", "الياء", "الفتحة"], 0, "عربي — نحو"],
["الأسماء الخمسة تُجر بـ؟", ["الكسرة", "الألف", "الياء", "الواو"], 2, "عربي — نحو"],
["شرط إعراب الأسماء الخمسة بالحروف؟", ["تكون معرفة", "تكون مضافة لغير ياء المتكلم", "تكون جمع", "تكون منوّنة"], 1, "عربي — نحو"],
["الممنوع من الصرف يُجر بـ؟", ["الكسرة", "الفتحة", "الياء", "التنوين"], 1, "عربي — نحو"],
["أي سبب من أسباب المنع من الصرف؟", ["صيغة منتهى الجموع", "الإضافة", "التعريف بأل", "التثنية"], 0, "عربي — نحو"],
["البدل يتبع المبدل منه في؟", ["الإعراب فقط", "كل حاجة", "النكرة والمعرفة فقط", "التذكير والتأنيث فقط"], 0, "عربي — نحو"],
["حرف العطف اللي بيفيد الترتيب والتعقيب؟", ["الواو", "الفاء", "أو", "لكن"], 1, "عربي — نحو"],
["منهج الإنجليزي تانية بكالوريا فيه كام وحدة؟", ["٦", "٨", "١٠", "١٢"], 2, "إنجليزي — منهج"],
["كل وحدة بتفتح بـ؟", ["اختبار قصير", "Driving Inquiry Question", "قصة", "قاعدة نحوية"], 1, "إنجليزي — منهج"],
["ترتيب مراحل JRE+ الصح؟", ["Reasoning ثم Justification", "Justification ثم Reasoning ثم Evidence ثم Reflect and Act", "Evidence أولًا", "Reflect ثم Act ثم Evidence"], 1, "إنجليزي — منهج"],
["مرحلة Evidence معناها؟", ["تكوين موقف مبدئي", "تحليل مصادر متعددة", "دعم كل ادعاء بدليل", "مراجعة التفكير"], 2, "إنجليزي — منهج"],
["Unit 3 عنوانها؟", ["Leisure Time", "Echoes of the Past", "The Power of Choice", "Behind the Buy"], 1, "إنجليزي — وحدات"],
["Unit 5 مفهومها؟", ["Well-being", "Identity", "Sharing the Planet", "Experiences"], 2, "إنجليزي — وحدات"],
["Unit 8 بتتكلم عن؟", ["الطاقة المتجددة", "المسارات المهنية والتعليم الفني", "الأزياء السريعة", "المتاحف"], 1, "إنجليزي — وحدات"],
["Unit 10 «Behind the Buy» مفهومها؟", ["Invisible Consumption", "A World for All", "Belonging & Well-being", "Passion & Purpose"], 0, "إنجليزي — وحدات"],
["كتاب الإنجليزي معتمد من أنهي جهة؟", ["Cambridge", "International Baccalaureate", "Oxford", "ETS"], 1, "إنجليزي — منهج"],
["كام مراجعة Consolidation في السنة؟", ["٣", "٤", "٥", "١٠"], 2, "إنجليزي — منهج"],
["كام درس في منهج البرمجة والذكاء الاصطناعي؟", ["٢٣", "١٨", "٢٤", "١٠"], 0, "برمجة وAI — منهج"],
["البرمجة والذكاء الاصطناعي في مسار الهندسة وعلوم الحاسب مادة؟", ["إجبارية", "اختيارية بديل الكيمياء", "مش بتحسب في المجموع", "اختيارية بديل الفيزياء"], 1, "برمجة وAI — منهج"],
["الفصل الأول من منهج البرمجة بيتكلم عن إيه؟", ["الأمن السيبراني", "تكنولوجيا المعلومات والمجتمع", "تطبيقات الويب", "التعلم الآلي"], 1, "برمجة وAI — فصول"],
["من موضوعات فصل الأمن السيبراني؟", ["تقنيات التشفير والمصادقة", "تصميم المعلومات وتجربة المستخدم", "تحليل الانحدار", "نماذج اللغة الكبيرة"], 0, "برمجة وAI — فصول"],
["«البيانات المفتوحة وواجهات برمجة التطبيقات APIs» بتنتمي لأنهي فصل؟", ["الرابع", "الخامس", "السادس", "السابع"], 1, "برمجة وAI — فصول"],
["الاستدلال الإحصائي وتحليل الانحدار بيتدرسوا في فصل؟", ["الخامس", "السادس", "السابع", "الأول"], 1, "برمجة وAI — فصول"],
["نماذج اللغة الكبيرة (LLM) والذكاء الاصطناعي التوليدي جزء من؟", ["الفصل الأول", "الفصل الرابع", "الفصل السابع", "الفصل الثالث"], 2, "برمجة وAI — فصول"],
["امتحان البرمجة والذكاء الاصطناعي أسئلته منين؟", ["من كتاب الوزارة حصرًا", "من المنصات الإلكترونية", "من مصادر مفتوحة", "من امتحانات سنين فاتت"], 0, "برمجة وAI — منهج"],
["الثقافة المالية بتدخل المجموع الكلي؟", ["أيوه بـ ١٠٠ درجة", "لأ، مادة مقررة من غير ما تدخل المجموع", "أيوه بـ ٥٠ درجة", "لأ وهي اختيارية"], 1, "ثقافة مالية — منهج"],
["كام فصل في كتاب الثقافة المالية الرسمي؟", ["٤", "٥", "٦", "١٠"], 2, "ثقافة مالية — منهج"],
["الفصل الأول في الثقافة المالية بيتكلم عن؟", ["ريادة الأعمال", "أساسيات النقود والتمويل", "الاستثمار وإدارة الثروة", "المالية الشخصية"], 1, "ثقافة مالية — فصول"],
["«الموازنة وتخصيص الموارد» درس في فصل؟", ["الأول", "التاني", "التالت", "الرابع"], 2, "ثقافة مالية — فصول"],
["«التنويع وتقييم الشركة» جزء من فصل؟", ["ريادة الأعمال", "أساسيات الاستثمار وإدارة الثروة", "أساسيات الأعمال والاقتصاد", "الذكاء الاصطناعي والتمويل"], 1, "ثقافة مالية — فصول"],
["مادة الزكاة والتمويل الإسلامي في الكتاب معتمدة من؟", ["الأزهر الشريف", "وزارة المالية", "البنك المركزي", "هيئة الاستثمار"], 0, "ثقافة مالية — منهج"],
["المنصة التدريبية الرسمية لمادة الثقافة المالية اسمها؟", ["TOMAS", "QUREO", "مدرستي", "Edmodo"], 1, "ثقافة مالية — منهج"],
["«نماذج العمل وهياكل الإيراد» موضوع في فصل؟", ["المالية الشخصية", "ريادة الأعمال", "الاستثمار وإدارة الثروة", "النقود والتمويل"], 1, "ثقافة مالية — فصول"],
["كام درس في منهج الفيزياء تانية بكالوريا؟", ["٣٢", "٤٥", "٥٦", "٦٩"], 1, "فيزياء — منهج"],
["الفيزياء في مسار الطب وعلوم الحياة اختيارية بدل؟", ["الكيمياء", "الأحياء", "الرياضيات", "الجيولوجيا"], 2, "فيزياء — منهج"],
["كمية التحرك تساوي؟", ["الكتلة × السرعة", "القوة × الزمن", "الكتلة × العجلة", "الشغل ÷ الزمن"], 0, "فيزياء — ميكانيكا"],
["الدفع يساوي؟", ["الطاقة × الزمن", "التغير في كمية التحرك", "الكتلة × السرعة", "القوة ÷ الكتلة"], 1, "فيزياء — ميكانيكا"],
["عزم القوة يساوي؟", ["القوة × ذراع العزم", "القوة ÷ ذراع العزم", "الكتلة × السرعة", "القوة × الزمن"], 0, "فيزياء — ميكانيكا"],
["سرعة الموجة تساوي؟", ["التردد ÷ الطول الموجي", "التردد × الطول الموجي", "الطول الموجي ÷ التردد", "الزمن الدوري × التردد"], 1, "فيزياء — موجات"],
["الزمن الدوري = ؟", ["التردد", "١ ÷ التردد", "التردد²", "الطول الموجي × ٢"], 1, "فيزياء — موجات"],
["درجة الحرارة في قوانين الغازات بتتحط بوحدة؟", ["سيلسيوس", "فهرنهايت", "كلفن", "أي وحدة"], 2, "فيزياء — غازات وحرارة"],
["معادلة الحالة للغاز المثالي؟", ["PV = nRT", "P = mV", "V = IR", "F = ma"], 0, "فيزياء — غازات وحرارة"],
["القوة بين شحنتين نقطيتين بتتناسب مع المسافة؟", ["طرديًا", "عكسيًا مع المسافة", "عكسيًا مع مربع المسافة", "مش بتتأثر"], 2, "فيزياء — كهرباء"],
["قانون كيرشوف الأول مبني على حفظ؟", ["الطاقة", "الشحنة", "كمية التحرك", "الكتلة"], 1, "فيزياء — كهرباء"],
["قانون كيرشوف التاني مبني على حفظ؟", ["الشحنة", "الطاقة", "الكتلة", "السرعة"], 1, "فيزياء — كهرباء"],
["طاقة الفوتون تساوي؟", ["h ÷ f", "hf", "h + f", "f ÷ h"], 1, "فيزياء — الطبيعة الكمية"],
["درس «الأشعة السينية» في أي فصل؟", ["المغناطيسية والحث", "الكهرباء الساكنة", "الطبيعة الكمية للضوء والمادة", "الغازات والحرارة"], 2, "فيزياء — منهج"],
["كام درس في منهج الكيمياء تانية بكالوريا؟", ["٢٣", "٣٢", "٥٢", "٤٥"], 2, "كيمياء — منهج"],
["الكيمياء اختيارية في أي مسار؟", ["الطب وعلوم الحياة", "الهندسة وعلوم الحاسب", "الأدب", "كل المسارات"], 1, "كيمياء — منهج"],
["الكيمياء اختيارية بدل أي مادة؟", ["الفيزياء", "الرياضيات", "البرمجة والذكاء الاصطناعي", "الأحياء"], 2, "كيمياء — منهج"],
["فصل «المركبات العضوية» في أي جزء؟", ["الأول", "التاني", "الاتنين", "مش في الكتاب"], 1, "كيمياء — منهج"],
["«مبدأ لوشاتيليه» درس في فصل؟", ["حالات المادة", "التغيُّر والاتزان في المادة", "المواد غير العضوية", "المركبات العضوية"], 1, "كيمياء — منهج"]
  ];
  function schoolquiz(root) {
    const subs = ['الكل'].concat(SCH_QUIZ.map(x => x[3]).filter((c, k, arr) => arr.indexOf(c) === k));
    root.appendChild(el(`<div>
      <div class="field-row"><select class="inp sqsub" aria-label="الموضوع">${subs.map(c => `<option value="${c}">${c} (${c === 'الكل' ? SCH_QUIZ.length : SCH_QUIZ.filter(x => x[3] === c).length})</option>`).join('')}</select></div>
      <p class="hint sqn"></p>
      <div class="out sqq" style="text-align:right;font-size:16px"></div>
      <div class="sqopts" style="display:flex;flex-direction:column;gap:8px;margin:10px 0"></div>
      <p class="hint sqf" aria-live="polite"></p>
      <div class="field-row"><button class="btn sqnext" hidden>السؤال التالي</button><button class="btn ghost sqrestart">ابدأ من الأول</button></div>
      ${NOTE('أسئلة مراجعة على منهج البكالوريا. لو في اختلاف، كتاب الوزارة هو المرجع.')}
    </div>`));
    const q = (s) => root.querySelector(s);
    let list, i, score;
    const shuffle = (a) => { for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
    function start() {
      const pool = SCH_QUIZ.map((x, k) => k).filter(k => q('.sqsub').value === 'الكل' || SCH_QUIZ[k][3] === q('.sqsub').value);
      list = shuffle(pool).slice(0, 10); i = 0; score = 0; render();
    }
    function render() {
      q('.sqnext').hidden = true; q('.sqf').textContent = '';
      if (i >= list.length) {
        q('.sqn').textContent = 'خلصت الكويز';
        q('.sqq').innerHTML = `${score} / ${list.length} <small>${score >= 8 ? 'ممتاز 🔥' : score >= 5 ? 'كويس، راجع اللي غلطت فيه' : 'كمّل مراجعة وجرب تاني'}</small>`;
        q('.sqopts').innerHTML = ''; return;
      }
      const it = SCH_QUIZ[list[i]];
      const opts = shuffle(it[1].map((o, k) => [o, k === it[2]]));
      q('.sqn').textContent = `سؤال ${i + 1} من ${list.length} · ${it[3]}`;
      q('.sqq').textContent = it[0];
      q('.sqopts').innerHTML = '';
      opts.forEach((o, k) => {
        const b = document.createElement('button');
        b.className = 'btn ghost'; b.style.textAlign = 'right'; b.textContent = o[0];
        b.addEventListener('click', () => {
          if (q('.sqopts').dataset.done === String(i)) return;
          q('.sqopts').dataset.done = String(i);
          if (o[1]) score++;
          q('.sqf').textContent = o[1] ? '✅ صح' : '❌ غلط. الصح: ' + it[1][it[2]];
          [...q('.sqopts').children].forEach((c, j) => { if (opts[j][1]) c.style.borderColor = '#3ddc84'; else if (j === k) c.style.borderColor = '#ff5d5d'; });
          q('.sqnext').hidden = false;
        });
        q('.sqopts').appendChild(b);
      });
    }
    q('.sqnext').addEventListener('click', () => { i++; render(); });
    q('.sqrestart').addEventListener('click', () => { q('.sqopts').dataset.done = ''; start(); });
    q('.sqsub').addEventListener('change', () => { q('.sqopts').dataset.done = ''; start(); });
    start();
  }
  function vocab(root) {
    const KEY = 'volthub_vocab_v1', INT = [0, 1, 2, 4, 8, 16];
    let db; try { db = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { db = []; }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { } };
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp w" placeholder="الكلمة"><input class="inp m" placeholder="المعنى أو جملة مثال"><button class="btn add">إضافة</button></div>
      <div class="out card">—</div>
      <div class="field-row"><button class="btn ghost show">اظهر الإجابة</button> <button class="btn ok" hidden>عرفتها</button> <button class="btn ghost no" hidden>نسيتها</button></div>
      <p class="hint"></p></div>`));
    const q = (s) => root.querySelector(s);
    const today = () => Math.floor(Date.now() / 86400000);
    let cur = null;
    function next() {
      const due = db.filter(c => c.due <= today());
      cur = due.length ? due[0] : null;
      q('.ok').hidden = q('.no').hidden = true; q('.show').hidden = false;
      q('.card').textContent = cur ? cur.w : (db.length ? 'مفيش كلمات مستحقة النهارده 👌' : 'أضف كلمات الأول');
      q('.hint').textContent = `${db.length} كلمة · ${due.length} مستحقة. الصناديق 1 إلى 5 بفواصل 1 و2 و4 و8 و16 يوم (نظام Leitner). الكلمات بتتحفظ في متصفحك بس.`;
    }
    q('.add').addEventListener('click', () => { const w = q('.w').value.trim(), m = q('.m').value.trim(); if (!w || !m) return; db.push({ w, m, box: 1, due: today() }); save(); q('.w').value = q('.m').value = ''; next(); });
    q('.show').addEventListener('click', () => { if (!cur) return; q('.card').innerHTML = escH(cur.w) + '<br><small>' + escH(cur.m) + '</small>'; q('.ok').hidden = q('.no').hidden = false; q('.show').hidden = true; });
    q('.ok').addEventListener('click', () => { cur.box = Math.min(5, cur.box + 1); cur.due = today() + INT[cur.box]; save(); next(); });
    q('.no').addEventListener('click', () => { cur.box = 1; cur.due = today() + 1; save(); next(); });
    next();
  }
  function wordcount(root) {
    root.appendChild(el(`<div><div class="field-row"><textarea class="inp tx" rows="6" placeholder="الصق النص هنا"></textarea></div>
      <div class="out">—</div><p class="hint">وقت القراءة بافتراض 200 كلمة في الدقيقة (تقدير).</p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const t = q('.tx').value, w = (t.trim().match(/\S+/g) || []).length;
      const s = (t.match(/[^.!?؟…]+[.!?؟…]+/g) || (t.trim() ? [t] : [])).length;
      q('.out').innerHTML = `${w} <small>كلمة · ${t.length} حرف · ${t.replace(/\s/g, '').length} من غير مسافات · ${s} جملة · ≈ ${Math.max(w ? 1 : 0, Math.round(w / 200))} دقيقة قراءة</small>`;
    });
  }
  function gpa(root) {
    const PTS = { 'A': 4, 'A-': 3.7, 'B+': 3.3, 'B': 3, 'B-': 2.7, 'C+': 2.3, 'C': 2, 'C-': 1.7, 'D+': 1.3, 'D': 1, 'F': 0 };
    root.appendChild(el(`<div>
      <div class="rows"></div>
      <div class="field-row"><button class="btn ghost add" type="button">+ مادة</button></div>
      <div class="field-row"><input class="inp pg" type="number" step="any" placeholder="المعدل السابق (اختياري)"><input class="inp ph" type="number" step="any" placeholder="ساعاته (اختياري)"></div>
      <div class="out">—</div>
      <p class="hint">السلم المستخدم 4.0: A=4 · A−=3.7 · B+=3.3 · B=3 · B−=2.7 · C+=2.3 · C=2 · C−=1.7 · D+=1.3 · D=1 · F=0. نظام جامعتك ممكن يختلف — راجع دليل الكلية.</p></div>`));
    const q = (s) => root.querySelector(s);
    const grades = Object.keys(PTS).map(g => `<option>${g}</option>`).join('');
    function row() {
      const d = el(`<div class="field-row"><input class="inp nm" placeholder="المادة (اختياري)"><input class="inp hr" type="number" step="any" min="0" placeholder="الساعات"><select class="inp gr">${grades}</select></div>`);
      d.querySelectorAll('input,select').forEach(x => { x.addEventListener('input', calc); x.addEventListener('change', calc); });
      q('.rows').appendChild(d);
    }
    function calc() {
      let tp = 0, th = 0;
      q('.rows').querySelectorAll('.field-row').forEach(r => {
        const h = parseFloat(r.querySelector('.hr').value), g = r.querySelector('.gr').value;
        if (h > 0) { tp += h * PTS[g]; th += h; }
      });
      const pg = parseFloat(q('.pg').value), ph = parseFloat(q('.ph').value);
      let term = '';
      if (th > 0) term = 'معدل الترم: <b>' + fmt(tp / th) + '</b> من 4.0 (' + fmt(th) + ' ساعة)';
      if (pg >= 0 && ph > 0 && isFinite(pg) && th > 0) term += '<br>التراكمي مع السابق: <b>' + fmt((tp + pg * ph) / (th + ph)) + '</b> من 4.0';
      q('.out').innerHTML = term || '—';
    }
    q('.add').addEventListener('click', row);
    bind(root, calc); row(); row(); row(); calc();
  }
  function pomodoro(root) {
    root.appendChild(el(`<div style="text-align:center">
      <div class="out big disp" style="font-size:44px;direction:ltr">25:00</div>
      <div class="field-row" style="justify-content:center"><button class="btn st">ابدأ</button> <button class="btn ghost rs">إعادة</button></div>
      <div class="field-row" style="justify-content:center"><button class="btn ghost md" data-m="25" type="button">شغل ٢٥</button><button class="btn ghost md" data-m="5" type="button">راحة ٥</button><button class="btn ghost md" data-m="15" type="button">راحة طويلة ١٥</button></div>
      <div class="out rounds">٠ جولة مكتملة</div>
      <p class="hint">تقنية بومودورو: ٢٥ دقيقة تركيز، ٥ دقائق راحة، وبعد ٤ جولات راحة طويلة ١٥-٣٠ دقيقة.</p></div>`));
    const q = (s) => root.querySelector(s);
    let total = 25 * 60, left = total, tmr = null, endAt = 0, rounds = 0;
    const arDigits = (s) => String(s).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
    function draw() { const m = Math.floor(left / 60), s = left % 60; q('.disp').textContent = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'); q('.rounds').textContent = arDigits(rounds) + ' جولة مكتملة'; }
    function beep() { try { const c = new (window.AudioContext || window.webkitAudioContext)(); const o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.value = 880; g.gain.setValueAtTime(0.15, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.7); o.start(); o.stop(c.currentTime + 0.7); } catch (e) { } }
    q('.st').addEventListener('click', () => {
      if (tmr) { clearInterval(tmr); tmr = null; left = Math.max(0, Math.round((endAt - Date.now()) / 1000)); q('.st').textContent = 'كمّل'; return; }
      endAt = Date.now() + left * 1000;
      tmr = setInterval(() => {
        left = Math.max(0, Math.round((endAt - Date.now()) / 1000)); draw();
        if (left <= 0) { clearInterval(tmr); tmr = null; q('.st').textContent = 'ابدأ'; rounds++; beep(); draw(); }
      }, 250);
      q('.st').textContent = 'وقفة';
    });
    q('.rs').addEventListener('click', () => { if (tmr) clearInterval(tmr); tmr = null; left = total; q('.st').textContent = 'ابدأ'; draw(); });
    root.querySelectorAll('.md').forEach(b => b.addEventListener('click', () => { total = parseInt(b.getAttribute('data-m')) * 60; if (tmr) clearInterval(tmr); tmr = null; left = total; q('.st').textContent = 'ابدأ'; draw(); }));
    draw();
  }
  function studyplan(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp sj" placeholder="المواد مفصولة بفواصل: فيزياء، كيمياء، عربي"></div>
      <div class="field-row"><input class="inp dy" type="number" min="1" placeholder="عدد الأيام"><input class="inp hr" type="number" min="1" step="any" placeholder="ساعات المذاكرة في اليوم"></div>
      <div class="out">—</div>
      <p class="hint">التوزيع بالتساوي بين المواد على الأيام، وكل يوم مادة أو اتنين بالتناوب. عدّل الجدول على ظروفك — المهم تلتزم بساعات اليوم.</p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const subs = q('.sj').value.split(/[،,]/).map(x => x.trim()).filter(Boolean);
      const days = parseInt(q('.dy').value), hrs = parseFloat(q('.hr').value);
      if (!subs.length || !(days > 0) || !(hrs > 0)) { q('.out').textContent = '—'; return; }
      const perDay = Math.min(subs.length, 2), sessH = hrs / perDay;
      let html = '', idx = 0;
      for (let d = 1; d <= days; d++) {
        const todays = [];
        for (let k = 0; k < perDay; k++) { todays.push(subs[idx % subs.length]); idx++; }
        html += '<b>يوم ' + d + ':</b> ' + todays.map(s => escH(s) + ' (' + fmt(sessH) + ' س)').join(' + ') + '<br>';
      }
      const rounds = (days * perDay) / subs.length;
      html += '<br>كل مادة هتتذاكر ≈ ' + fmt(rounds) + ' مرة · إجمالي ' + fmt(days * hrs) + ' ساعة على ' + days + ' يوم';
      q('.out').innerHTML = html;
    });
  }
  function notes(root) {
    const N = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    root.appendChild(el(`<div>
      <div class="field-row"><select class="inp nt">${N.map((n, i) => `<option value="${i}"${n === 'A' ? ' selected' : ''}>${n}</option>`).join('')}</select><select class="inp oc">${[1, 2, 3, 4, 5, 6, 7].map(o => `<option${o === 4 ? ' selected' : ''}>${o}</option>`).join('')}</select></div>
      <div class="field-row"><input class="inp fq" type="number" step="any" placeholder="أو اكتب تردد هرتز"></div>
      <div class="out">—</div>
      <p class="hint">الضبط القياسي A4 = 440 هرتز (MIDI 69). التردد = 440 × 2^((رقم MIDI − 69) ÷ 12) — السلم المعتدل متساوي النغمات.</p></div>`));
    const q = (s) => root.querySelector(s);
    function fromNote() {
      const m = (parseInt(q('.oc').value) + 1) * 12 + parseInt(q('.nt').value);
      const f = 440 * Math.pow(2, (m - 69) / 12);
      q('.out').innerHTML = N[parseInt(q('.nt').value)] + q('.oc').value + ' = MIDI <b>' + m + '</b> · التردد <b dir="ltr">' + fmt(Math.round(f * 100) / 100) + ' Hz</b>';
    }
    function fromFreq() {
      const f = parseFloat(q('.fq').value);
      if (!(f > 0)) { q('.out').textContent = '—'; return; }
      const m = Math.round(69 + 12 * Math.log2(f / 440));
      const name = N[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);
      const exact = 440 * Math.pow(2, (m - 69) / 12);
      const cents = Math.round(1200 * Math.log2(f / exact));
      q('.out').innerHTML = fmt(f) + ' Hz ≈ أقرب نوتة <b>' + name + '</b> (MIDI ' + m + '، ' + fmt(Math.round(exact * 100) / 100) + ' Hz' + (cents ? '، ' + (cents > 0 ? '+' : '') + cents + ' سنت' : '') + ')';
    }
    q('.nt').addEventListener('change', () => { q('.fq').value = ''; fromNote(); });
    q('.oc').addEventListener('change', () => { q('.fq').value = ''; fromNote(); });
    q('.fq').addEventListener('input', () => { if (q('.fq').value) fromFreq(); });
    fromNote();
  }
  function gradecalc(root) {
    root.appendChild(el(`<div>
      <div class="field-row">
        <input class="inp tot" type="number" step="any" value="100" placeholder="الدرجة النهائية" aria-label="الدرجة النهائية">
        <input class="inp tg" type="number" step="any" value="60" placeholder="النسبة المستهدفة %" aria-label="النسبة المستهدفة">
      </div>
      <div class="rows"></div>
      <div class="field-row"><button class="btn ghost add" type="button">+ تقييم خلصته</button></div>
      <div class="out">—</div>
      <p class="hint">اكتب كل تقييم خلصته: الدرجة، من كام، ووزنه في المادة. الأداة تحسب اللي جمعته وتقولك محتاج كام في الباقي عشان توصل للنسبة اللي انت عايزها.</p></div>`));
    const q = (s) => root.querySelector(s);
    function row(v) {
      const d = el(`<div class="field-row"><input class="inp sc" type="number" step="any" placeholder="الدرجة" value="${v ? v[0] : ''}"><input class="inp of" type="number" step="any" placeholder="من كام" value="${v ? v[1] : '100'}"><input class="inp wt" type="number" step="any" placeholder="الوزن %" value="${v ? v[2] : ''}"></div>`);
      d.querySelectorAll('input').forEach(x => x.addEventListener('input', calc));
      q('.rows').appendChild(d);
    }
    function calc() {
      const tot = parseFloat(q('.tot').value), tg = parseFloat(q('.tg').value);
      let earned = 0, usedW = 0, bad = false;
      q('.rows').querySelectorAll('.field-row').forEach(r => {
        const sc = parseFloat(r.querySelector('.sc').value), of = parseFloat(r.querySelector('.of').value), wt = parseFloat(r.querySelector('.wt').value);
        if (!isFinite(sc) || !isFinite(of) || !isFinite(wt) || of <= 0) return;
        if (wt <= 0) return;
        earned += (sc / of) * wt; usedW += wt;
        if (sc > of) bad = true;
      });
      if (!isFinite(tot) || tot <= 0) { q('.out').textContent = '—'; return; }
      const left = 100 - usedW;
      const cur = earned / 100 * tot;
      let html = '<b>' + fmt(cur) + '</b> من ' + fmt(tot) + ' — يعني <b>' + fmt(earned) + '%</b> من المادة';
      html += '<br><small>خلصت ' + fmt(usedW) + '% من الوزن، فاضل ' + fmt(left) + '%</small>';
      if (!isFinite(tg)) { q('.out').innerHTML = html; return; }
      if (left <= 0.0001) {
        html += '<br>' + (earned >= tg ? '<b>وصلت للنسبة اللي عايزها</b>' : '<span class="err">الوزن كله خلص والنسبة أقل من هدفك</span>');
      } else {
        const needPct = (tg - earned) / left * 100;
        const needMarks = needPct / 100 * tot;
        if (needPct <= 0) html += '<br><b>كفاية ' + fmt(0) + ' في الامتحان الجاي</b> — هدفك اتأمّن';
        else if (needPct > 100) html += '<br><span class="err">هدفك مش ممكن بالوزن الباقي (محتاج ' + fmt(needPct) + '% من الباقي)</span>';
        else html += '<br>محتاج <b>' + fmt(needMarks) + '</b> من ' + fmt(tot) + ' في الامتحان الجاي (يعني ' + fmt(needPct) + '% من الوزن الباقي)';
      }
      if (bad) html += '<br><small>فيه تقييم درجته أكبر من "من كام" — راجع الأرقام.</small>';
      q('.out').innerHTML = html;
    }
    q('.add').addEventListener('click', () => row());
    bind(root, calc); row(); row(); calc();
  }

  /* 2) نسبة الحضور والغياب */
  function attendance(root) {
    root.appendChild(el(`<div>
      <div class="field-row">
        <input class="inp total" type="number" step="any" placeholder="عدد المحاضرات في المقرر" aria-label="عدد المحاضرات">
        <input class="inp abs" type="number" step="any" placeholder="غيابك الحالي" aria-label="غيابك الحالي">
      </div>
      <div class="field-row">
        <input class="inp lim" type="number" step="any" value="25" placeholder="الحد المسموح للغياب %" aria-label="الحد المسموح">
      </div>
      <div class="out">—</div>
      <p class="hint">الحد المسموح بيختلف من جامعة لتانية — ٢٥٪ شائع في الجامعات المصرية. راجع لائحة كليتك.</p></div>`));
    const q = (s) => root.querySelector(s);
    function calc() {
      const t = parseFloat(q('.total').value), a = parseFloat(q('.abs').value), lim = parseFloat(q('.lim').value);
      if (!isFinite(t) || t <= 0 || !isFinite(a) || !isFinite(lim)) { q('.out').textContent = '—'; return; }
      const allowed = Math.floor(t * lim / 100);
      const left = allowed - a;
      const pct = Math.round((t - a) / t * 1000) / 10;
      let html = 'حضورك <b>' + fmt(pct) + '%</b> · غيابك <b>' + fmt(a) + '</b> من ' + fmt(t);
      html += '<br><small>الحد المسموح: ' + fmt(allowed) + ' غياب (' + fmt(lim) + '%)</small>';
      if (left > 0) html += '<br>فاضل لك <b>' + fmt(left) + '</b> غياب قبل ما توصل للحد';
      else if (left === 0) html += '<br><span class="err">انت على الحد بالظبط — أي غياب جديد يعدّيه</span>';
      else html += '<br><span class="err">عدّيت الحد بـ ' + fmt(-left) + ' غياب</span>';
      q('.out').innerHTML = html;
    }
    bind(root, calc); calc();
  }

  /* 3) الوزن النسبي */
  function weighted(root) {
    root.appendChild(el(`<div>
      <div class="rows"></div>
      <div class="field-row"><button class="btn ghost add" type="button">+ سطر</button></div>
      <div class="out">—</div>
      <p class="hint">لكل سطر: الدرجة، من كام، والوزن بالنسبة المئوية. الأداة تحسب الدرجة الموزونة لكل سطر والمجموع من ١٠٠.</p></div>`));
    const q = (s) => root.querySelector(s);
    function row() {
      const d = el(`<div class="field-row"><input class="inp sc" type="number" step="any" placeholder="الدرجة"><input class="inp of" type="number" step="any" placeholder="من كام" value="100"><input class="inp wt" type="number" step="any" placeholder="الوزن %"><span class="out2" style="min-width:88px"></span></div>`);
      d.querySelectorAll('input').forEach(x => x.addEventListener('input', calc));
      q('.rows').appendChild(d);
    }
    function calc() {
      let sum = 0, w = 0, lines = [];
      q('.rows').querySelectorAll('.field-row').forEach(r => {
        const sc = parseFloat(r.querySelector('.sc').value), of = parseFloat(r.querySelector('.of').value), wt = parseFloat(r.querySelector('.wt').value);
        const o = r.querySelector('.out2');
        if (!isFinite(sc) || !isFinite(of) || !isFinite(wt) || of <= 0) { o.textContent = ''; return; }
        const v = sc / of * wt;
        o.textContent = fmt(v);
        sum += v; w += wt;
      });
      q('.out').innerHTML = w > 0
        ? 'المجموع الموزون: <b>' + fmt(sum) + '</b> من ١٠٠ <small>(مجموع الأوزان ' + fmt(w) + '%)</small>'
        : '—';
    }
    q('.add').addEventListener('click', row);
    bind(root, calc); row(); row(); calc();
  }

  /* 4) فاكّ JWT */
  function studytime(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp hrs" type="number" step="any" value="4" aria-label="ساعات متاحة"><input class="inp days" type="number" step="1" value="5" aria-label="عدد الأيام"></div>
      <div class="field-row"><textarea class="inp subs" rows="4" placeholder="رياضيات:3&#10;فيزياء:2&#10;عربي:1" aria-label="المواد والأوزان"></textarea></div>
      <div class="out">—</div>
      <p class="hint">كل سطر مادة:الوزن (الوزن = صعوبتها أو أهميتها). التوزيع بيتم على كل الأيام بالتساوي.</p></div>`));
    const q = (s) => root.querySelector(s);
    function calc() {
      const hrs = parseFloat(q('.hrs').value) || 0, days = Math.max(1, parseInt(q('.days').value, 10) || 1);
      const subs = q('.subs').value.split('\n').map(s => s.trim()).filter(Boolean).map(s => {
        const p = s.split(/[:：]/);
        return { n: (p[0] || '').trim(), w: parseFloat(p[1]) || 1 };
      }).filter(s => s.n);
      if (!subs.length || hrs <= 0) { q('.out').textContent = '—'; return; }
      const totW = subs.reduce((a, s) => a + s.w, 0);
      const totalMin = hrs * 60 * days;
      let rows = subs.map(s => {
        const m = totalMin * s.w / totW;
        return escT(s.n) + ': <b>' + fmt(m / days) + ' دقيقة/يوم</b> <small>(' + fmt(m) + ' دقيقة في ' + days + ' أيام)</small>';
      });
      q('.out').innerHTML = 'إجمالي الوقت: <b>' + fmt(totalMin / 60) + ' ساعة</b> على ' + days + ' أيام<br>' + rows.join('<br>');
    }
    bind(root, calc);
  }

  /* 10) مؤقت امتحان */
  function examtimer(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp m" type="number" min="0" max="300" value="60" aria-label="دقائق"><input class="inp s" type="number" min="0" max="59" value="0" aria-label="ثواني"></div>
      <div class="field-row"><button class="btn go" type="button">ابدأ</button><button class="btn ghost pause" type="button">إيقاف مؤقت</button><button class="btn ghost rst" type="button">تصفير</button></div>
      <div class="out"><div class="clock" dir="ltr" style="text-align:center;font-size:42px;font-weight:800;font-variant-numeric:tabular-nums">00:00</div></div>
      <p class="hint">العداد بيكمل في التبويب ده بس. لو قفلت الصفحة يرجع من الأول.</p></div>`));
    const q = (s) => root.querySelector(s);
    let left = 3600, iv = null, running = false;
    const paint = () => {
      const m = Math.floor(Math.abs(left) / 60), s = Math.abs(left) % 60;
      q('.clock').textContent = (left < 0 ? '+' : '') + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
      q('.clock').style.color = left < 0 ? '#ff6b6b' : (left < 300 ? '#ffb020' : '');
    };
    const reset = () => { clearInterval(iv); iv = null; running = false; left = (parseInt(q('.m').value, 10) || 0) * 60 + (parseInt(q('.s').value, 10) || 0); paint(); };
    q('.go').addEventListener('click', () => {
      if (running) return;
      if (left <= 0) reset();
      running = true;
      iv = setInterval(() => { left--; paint(); }, 1000);
    });
    q('.pause').addEventListener('click', () => { clearInterval(iv); iv = null; running = false; });
    q('.rst').addEventListener('click', reset);
    q('.m').addEventListener('input', () => { if (!running) reset(); });
    q('.s').addEventListener('input', () => { if (!running) reset(); });
    reset();
  }

  /* 11) الوقت بين المدن */
  function thanaweya(root) {
    root.appendChild(el(`<div>
      <div class="rows"></div>
      <div class="field-row"><button class="btn ghost add" type="button">+ مادة</button><button class="btn ghost rst" type="button">رجّع القائمة الافتراضية</button></div>
      <div class="out">—</div>
      <p class="hint">كل مادة ليها درجة نهائية قابلة للتعديل (١٠٠ أو ٥٠ أو غيرها)، والمجموع الكلي بيتحسب من مجموع الدرجات النهائية اللي إنت كتبتها — ظبّطها على نظام سنتك. النسبة = مجموعك ÷ المجموع الكلي. مفيش أي أرقام تنسيق في الأداة دي.</p></div>`));
    const q = (s) => root.querySelector(s);
    const DEF = [['لغة عربية', 80], ['لغة أولى', 50], ['لغة تانية', 40], ['رياضيات', 60], ['فيزياء', 60], ['كيمياء', 60], ['أحياء', 60]];
    function row(n, mx, got) {
      const d = el(`<div class="field-row"><input class="inp nm" value="${n}" aria-label="المادة"><input class="inp got" type="number" step="any" placeholder="درجتك" value="${got == null ? '' : got}" aria-label="الدرجة"><input class="inp mx" type="number" step="any" value="${mx}" aria-label="النهائية"></div>`);
      d.querySelectorAll('input').forEach(x => x.addEventListener('input', calc));
      q('.rows').appendChild(d);
    }
    function calc() {
      let got = 0, mx = 0, filled = 0;
      q('.rows').querySelectorAll('.field-row').forEach(r => {
        const g = parseFloat(r.querySelector('.got').value), m = parseFloat(r.querySelector('.mx').value);
        if (isFinite(m) && m > 0) mx += m;
        if (isFinite(g)) { got += g; filled++; }
      });
      if (!mx) { q('.out').textContent = '—'; return; }
      const pct = got / mx * 100;
      q('.out').innerHTML = 'مجموعك: <b>' + fmt(got) + '</b> من <b>' + fmt(mx) + '</b><br>النسبة: <b>' + fmt(Math.round(pct * 100) / 100) + '%</b>' + (filled ? '' : '<br><small>لسه مفيش درجات متسجلة.</small>');
    }
    q('.add').addEventListener('click', () => { row('', 100, ''); calc(); });
    q('.rst').addEventListener('click', () => { q('.rows').innerHTML = ''; DEF.forEach(([n, m]) => row(n, m, '')); calc(); });
    bind(root, calc);
    DEF.forEach(([n, m]) => row(n, m, ''));
    calc();
  }
  function mcq(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><textarea class="inp src" rows="6" placeholder="الصق الملخص أو النص هنا" aria-label="النص"></textarea></div>
      <div class="field-row"><input class="inp n" type="number" min="3" max="20" value="10" aria-label="عدد الأسئلة"><button class="btn gen" type="button">ولّد الأسئلة</button><button class="btn ghost show" type="button">أظهر الإجابات</button></div>
      <div class="out">—</div>
      <p class="hint">دي أسئلة «تكملة فراغ» مولّدة آليًا من نصّك بقواعد بسيطة (جمل فيها رقم أو تعريف أو مصطلح)، والمشوّشات بتتاخد من كلمات نفس النص. مفيش ذكاء اصطناعي هنا — الأسئلة محتاجة مراجعة قبل الاستخدام، ومش بديل عن موديل لغوي.</p></div>`));
    const q = (s) => root.querySelector(s);
    const STOP = new Set(['في', 'من', 'على', 'عن', 'إلى', 'الى', 'التي', 'الذي', 'الذين', 'هو', 'هي', 'هم', 'كان', 'كانت', 'يكون', 'مع', 'هذا', 'هذه', 'ذلك', 'تلك', 'كل', 'بعض', 'بين', 'بعد', 'قبل', 'عند', 'حتى', 'لكن', 'أو', 'او', 'ثم', 'قد', 'لا', 'ما', 'أن', 'إن', 'كما', 'بها', 'به', 'لها', 'له', 'فيه', 'فيها', 'و', 'the', 'and', 'of', 'to', 'in', 'is', 'are', 'was', 'that', 'this', 'for', 'with', 'as', 'by', 'on', 'it']);
    const words = (s) => s.replace(/[.,،؛:!?؟"«»()\[\]]/g, ' ').split(/\s+/).filter(Boolean);
    const clean = (s) => s.replace(/\s+/g, ' ').trim();
    function sentences(text) {
      return text.split(/(?<=[.!?؟؛])\s+|\n+/).map(clean).filter(s => s.split(/\s+/).length >= 5);
    }
    function shuffle(a) {
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    }
    let questions = [], shown = false;
    function build(text, want) {
      const sents = sentences(text);
      if (!sents.length) return [];
      const allWords = words(text).filter(w => w.length > 2 && !STOP.has(w));
      const allNums = Array.from(new Set((text.match(/\d+(?:[.,]\d+)?/g) || [])));
      const out = [];
      const used = new Set();
      for (const s of sents) {
        if (out.length >= want) break;
        const key = s.slice(0, 40);
        if (used.has(key)) continue;
        // 1) فراغ على رقم
        const numMatch = s.match(/\d+(?:[.,]\d+)?/);
        if (numMatch) {
          const ans = numMatch[0];
          let dist = allNums.filter(x => x !== ans);
          if (dist.length < 3) {
            const v = parseFloat(ans.replace(',', '.'));
            dist = dist.concat([String(Math.round(v + 1)), String(Math.round(v * 2)), String(Math.max(1, Math.round(v / 2)))]);
          }
          dist = shuffle(dist.filter(x => x !== ans)).slice(0, 3);
          if (dist.length === 3) {
            out.push({ q: 'أكمل الفراغ: ' + s.replace(ans, '____'), a: ans, opts: shuffle([ans].concat(dist)) });
            used.add(key);
            continue;
          }
        }
        // 2) فراغ على أطول كلمة (مصطلح/اسم)
        const ws = words(s).filter(w => w.length >= 4 && !STOP.has(w) && !/^\d+$/.test(w));
        if (ws.length) {
          ws.sort((a, b) => b.length - a.length);
          const ans = ws[0];
          const dist = shuffle(allWords.filter(w => w !== ans && Math.abs(w.length - ans.length) <= 4 && w !== ws[1])).slice(0, 3);
          if (dist.length === 3) {
            out.push({ q: 'أكمل الفراغ: ' + s.replace(ans, '____'), a: ans, opts: shuffle([ans].concat(dist)) });
            used.add(key);
          }
        }
      }
      return out;
    }
    function render() {
      if (!questions.length) { q('.out').textContent = 'النص قصير أو مش فيه جمل كفاية — الصق فقرة أو أكتر.'; return; }
      q('.out').innerHTML = questions.map((x, i) => '<div style="margin:0 0 14px;padding-bottom:10px;border-bottom:1px solid rgba(255,255,255,.08)"><b>' + (i + 1) + '. ' + escT(x.q) + '</b><div style="margin-top:6px">' + x.opts.map((o, j) => '<div style="font-size:13.5px;padding:2px 0">' + (shown && o === x.a ? '✅ ' : (String.fromCharCode(0x0623 + 0)) && '') + '<span class="opt" data-i="' + i + '" data-o="' + j + '" style="cursor:pointer' + (shown && o === x.a ? ';color:#4ade80;font-weight:700' : '') + '">' + ['أ', 'ب', 'ج', 'د'][j] + ') ' + escT(o) + '</span></div>').join('') + '</div></div>').join('');
    }
    q('.gen').addEventListener('click', () => {
      const text = q('.src').value;
      const want = Math.min(20, Math.max(3, parseInt(q('.n').value, 10) || 10));
      questions = build(text, want);
      shown = false;
      render();
    });
    q('.show').addEventListener('click', () => { shown = !shown; render(); });
    q('.src').addEventListener('input', () => { q('.out').textContent = '—'; });
  }
  function whoquiz(root) {
    root.appendChild(el(`<div>
      <div class="modebar field-row"><button class="btn mk" type="button">إنشاء لعبة</button><button class="btn ghost pl" type="button">العب لعبة من لينك</button></div>
      <div class="maker">
        <div class="rows"></div>
        <div class="field-row"><button class="btn ghost add" type="button">+ سؤال</button><button class="btn gen" type="button">اعمل اللينك</button></div>
        <div class="out lnk">—</div>
      </div>
      <div class="player" hidden><div class="out play">—</div></div>
      <p class="hint"><b>إزاي بتشتغل:</b> الأسئلة والإجابات بتتكوّد جوه اللينك نفسه (مش على سيرفر)، وصاحبك يفتح اللينك ويجاوب ويطلع سكوره على جهازه. <b>إنت مش هتشوف سكورات الناس تلقائيًا</b> — مفيش باك-إند بيجمعها؛ اللاعب بيضغط «انسخ نتيجتي» ويبعتهالك. لو حبيت تجمع النتايج تلقائيًا محتاج خدمة خارجية أو سيرفر.</p></div>`));
    const q = (s) => root.querySelector(s);
    const enc = (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const dec = (s) => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))));
    function row(qq, opts, correct) {
      const d = el(`<div class="qrow" style="border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:10px;margin:8px 0">
        <div class="field-row"><input class="inp qtext" placeholder="السؤال" value="${qq || ''}" aria-label="السؤال"></div>
        <div class="field-row">${[0, 1, 2, 3].map(i => '<input class="inp o' + i + '" placeholder="اختيار ' + (i + 1) + '" value="' + ((opts && opts[i]) || '') + '"><input type="radio" name="c' + Math.random().toString(36).slice(2) + '" class="cor" data-i="' + i + '"' + (correct === i ? ' checked' : '') + '>' + ['أ', 'ب', 'ج', 'د'][i]).join('')}</div>
      </div>`);
      q('.rows').appendChild(d);
    }
    function collect() {
      const out = [];
      q('.rows').querySelectorAll('.qrow').forEach(r => {
        const t = r.querySelector('.qtext').value.trim();
        const opts = [0, 1, 2, 3].map(i => r.querySelector('.o' + i).value.trim());
        const radios = r.querySelectorAll('.cor');
        let cor = 0;
        radios.forEach((x, i) => { if (x.checked) cor = i; });
        if (t && opts.filter(Boolean).length >= 2) out.push({ q: t, o: opts.filter(Boolean), a: Math.min(cor, opts.filter(Boolean).length - 1) });
      });
      return out;
    }
    q('.add').addEventListener('click', () => row('', ['', '', '', ''], 0));
    q('.gen').addEventListener('click', () => {
      const qs = collect();
      if (qs.length < 1) { q('.lnk').textContent = 'اكتب سؤال واحد على الأقل مع اختيارين.'; return; }
      const data = enc({ q: qs });
      const url = location.href.split(/[?#]/)[0] + '?quiz=' + data;
      q('.lnk').innerHTML = 'اللينك جاهز (انسخه وابعته):<br><textarea class="inp lk" rows="3" readonly style="font-size:11px;margin-top:6px">' + escT(url) + '</textarea><div style="margin-top:6px"><button class="btn ghost cp" type="button">انسخ اللينك</button></div><small style="opacity:.6">اللينك بيحتوي كل الأسئلة — كل ما تزوّد أسئلة، اللينك يطول.</small>';
      const c = q('.cp');
      c.addEventListener('click', () => { navigator.clipboard.writeText(url).then(() => { c.textContent = 'اتنسخ ✓'; }).catch(() => { }); });
    });
    function play(data) {
      q('.maker').hidden = true; q('.player').hidden = false;
      let answers = new Array(data.q.length).fill(-1);
      q('.play').innerHTML = '<div style="font-size:15px;margin-bottom:10px">جاوب على ' + data.q.length + ' سؤال وشوف سكورك 👇</div>' + data.q.map((item, i) => '<div style="margin:0 0 14px"><b>' + (i + 1) + '. ' + escT(item.q) + '</b><div style="margin-top:6px">' + item.o.map((o, j) => '<label style="display:block;font-size:13.5px;padding:3px 0;cursor:pointer"><input type="radio" name="qq' + i + '" data-i="' + i + '" data-j="' + j + '"> ' + ['أ', 'ب', 'ج', 'د'][j] + ') ' + escT(o) + '</label>').join('') + '</div></div>').join('') + '<button class="btn res" type="button">شوف نتيجتي</button><div class="sc" style="margin-top:12px"></div>';
      q('.play').addEventListener('change', (e) => {
        const t = e.target;
        if (t && t.dataset && t.dataset.i != null) answers[+t.dataset.i] = +t.dataset.j;
      });
      q('.res').addEventListener('click', () => {
        let score = 0;
        data.q.forEach((item, i) => { if (answers[i] === item.a) score++; });
        const pct = Math.round(score / data.q.length * 100);
        const msg = 'أنا جبت ' + score + ' من ' + data.q.length + ' (' + pct + '%) في لعبة «مين يعرفني أكتر؟»';
        q('.sc').innerHTML = '<div style="font-size:20px;font-weight:800">' + score + ' / ' + data.q.length + ' (' + pct + '%)</div><div style="margin-top:8px"><button class="btn ghost cps" type="button">انسخ نتيجتي</button></div><small style="opacity:.65">ابعت النتيجة لصاحب اللعبة بنفسك — هو مش هيشوفها تلقائيًا.</small>';
        const b = q('.cps');
        b.addEventListener('click', () => { navigator.clipboard.writeText(msg).then(() => { b.textContent = 'اتنسخت ✓'; }).catch(() => { }); });
      });
    }
    q('.pl').addEventListener('click', () => {
      const raw = new URLSearchParams(location.search).get('quiz');
      if (!raw) { q('.play').hidden = false; q('.play').innerHTML = 'مفيش لعبة في اللينك ده. صاحب اللعبة لازم يبعتلك اللينك اللي طلع من الأداة.'; return; }
      try { play(dec(raw)); } catch (e) { q('.play').hidden = false; q('.play').textContent = 'اللينك مش سليم.'; }
    });
    row('إيه أكتر حاجة بحبها؟', ['القهوة', 'النوم', 'السفر', 'الأكل'], 2);
    row('', ['', '', '', ''], 0);
    const raw = new URLSearchParams(location.search).get('quiz');
    if (raw) { try { play(dec(raw)); } catch (e) { } }
  }

  /* ============================================================
     5) الأدوات الطبية (للتعلم) — medical
     حاسبات إكلينيكية ومراجع تحاليل وBMI وسعرات ومياه، فلاش كاردز طبية وكويز، ومواقع تشريح ومحاكاة.
     ============================================================ */
  function bmi(root) {
    root.appendChild(el(`<div>
      <div class="field-row">
        <input class="inp w" type="number" inputmode="decimal" placeholder="الوزن (كجم)" aria-label="الوزن بالكيلو">
        <input class="inp h" type="number" inputmode="decimal" placeholder="الطول (سم)" aria-label="الطول بالسنتيمتر">
      </div>
      <div class="out">—</div><p class="hint">BMI = الوزن ÷ (الطول بالمتر)²</p>
      ${NOTE('للتعلم وفهم المعادلة فقط. تصنيف منظمة الصحة للبالغين، ومش بيشخّص حالتك. للأطفال والرياضيين والحوامل الحساب مختلف. اسأل دكتور.')}
    </div>`));
    const w = root.querySelector('.w'), h = root.querySelector('.h'), out = root.querySelector('.out');
    function calc() {
      const kg = num(w.value), cm = num(h.value);
      if (!(kg > 0) || !(cm > 0)) { out.textContent = '—'; return; }
      const v = kg / Math.pow(cm / 100, 2);
      const cat = v < 18.5 ? 'أقل من الطبيعي (under 18.5)' : v < 25 ? 'في النطاق الطبيعي (18.5–24.9)' : v < 30 ? 'زيادة وزن (25–29.9)' : 'سمنة (30 أو أكتر)';
      out.innerHTML = `${fmt(Math.round(v * 10) / 10)} <small>${cat}</small>`;
    }
    [w, h].forEach(x => x.addEventListener('input', calc));
  }
  /* --- 5.4 حاسبة السعرات والماكروز ---
     الحرقة بمعادلة Mifflin-St Jeor، وبعدها هدف سعرات (تثبيت / تنشيف / تضخيم)
     وتقسيم بروتين وكارب ودهون بالجرام من نسبة من السعرات (٤ و٤ و٩ سعرة لكل جرام). */
  const CM_PRESETS = {
    balanced: { p: 25, c: 45, f: 30 },
    high: { p: 35, c: 40, f: 25 },
    low: { p: 30, c: 20, f: 50 }
  };
  const CM_GOALS = {
    hold: { pct: 0 },
    cut: { pct: -0.15 },
    bulk: { pct: 0.10 }
  };
  function cmCSS() {
    if (document.getElementById('cmCSS')) return;
    const st = document.createElement('style');
    st.id = 'cmCSS';
    st.textContent = [
      '.cm-lbl{font-size:11.5px;color:var(--muted-2);margin:13px 0 6px;font-weight:700}',
      '.cm-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}',
      '.cm-f{display:flex;flex-direction:column;gap:4px;min-width:0}',
      '.cm-f>span{font-size:10.5px;color:var(--muted-2)}',
      '.cm-f.wide{grid-column:1/-1}',
      '.cm-f .inp{width:100%;flex:none}',
      '.cm-hint{line-height:1.9;overflow-wrap:anywhere}',
      '.cm-eq{font-family:var(--font-mono);font-size:11.5px;color:var(--muted-2);background:#061014;border:1px solid var(--line);border-radius:9px;padding:7px 10px;margin:11px 0 0;text-align:center;overflow-x:auto;white-space:nowrap}',
      '.cm-goals,.cm-nums{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}',
      '.cm-goal{background:#081014;border:1px solid var(--line);border-radius:11px;padding:9px 6px;color:var(--muted);font-family:inherit;font-size:12.5px;font-weight:700;cursor:pointer;text-align:center;line-height:1.35;transition:border-color .15s,background .15s,color .15s}',
      '.cm-goal small{display:block;font-size:10.5px;font-weight:400;color:var(--muted-2);margin-top:3px}',
      '.cm-goal:hover{border-color:var(--line-strong);color:var(--text)}',
      '.cm-goal.on{border-color:var(--line-strong);background:rgba(0,212,232,.13);color:var(--accent-2)}',
      '.cm-goal.on small{color:var(--muted)}',
      '.cm-hero{margin:12px 0 2px;padding:13px 12px 11px;border:1px solid var(--line-strong);border-radius:14px;background:radial-gradient(120% 130% at 50% 0,rgba(0,212,232,.10),rgba(6,16,20,.9));text-align:center}',
      '.cm-kcal{font-family:var(--font-mono);font-size:36px;font-weight:700;color:var(--accent-2);line-height:1.1;letter-spacing:-.5px}',
      '.cm-hero-u{font-size:12.5px;color:var(--muted)}',
      '.cm-hero-sub{font-size:11.5px;color:var(--muted-2);margin-top:6px;line-height:1.8}',
      '.cm-hero-sub b{color:var(--muted);font-weight:600}',
      '.cm-presets{display:flex;gap:6px;flex-wrap:wrap}',
      '.cm-pre{flex:1 1 30%;min-width:92px;background:transparent;border:1px solid var(--line);border-radius:10px;color:var(--muted);font-family:inherit;font-size:12px;font-weight:700;padding:7px 4px;cursor:pointer;line-height:1.35;transition:border-color .15s,background .15s,color .15s}',
      '.cm-pre small{display:block;font-size:10px;font-weight:400;color:var(--muted-2);margin-top:2px;font-family:var(--font-mono);direction:ltr}',
      '.cm-pre:hover{border-color:var(--line-strong);color:var(--text)}',
      '.cm-pre.on{border-color:var(--line-strong);background:rgba(0,212,232,.13);color:var(--accent-2)}',
      '.cm-pre.on small{color:var(--muted)}',
      '.cm-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:9px}',
      '.cm-card{border:1px solid var(--line);border-radius:12px;background:#061014;padding:10px 7px;text-align:center;min-width:0}',
      '.cm-card[data-m="p"]{border-color:rgba(0,212,232,.30)}',
      '.cm-card .cm-k{display:block;font-size:11.5px;color:var(--muted)}',
      '.cm-card .cm-g{display:block;font-family:var(--font-mono);font-size:19px;color:var(--text);line-height:1.3;margin:2px 0 1px;white-space:nowrap}',
      '.cm-card .cm-g i{font-style:normal;font-size:10.5px;color:var(--muted-2);font-family:var(--font-ar)}',
      '.cm-card .cm-meta{display:block;font-size:10.5px;color:var(--muted-2)}',
      '.cm-card .cm-perkg{display:block;font-size:10.5px;color:var(--accent);margin-top:3px;font-family:var(--font-mono);direction:ltr}',
      '.cm-check{font-size:11.5px;line-height:1.85;margin:9px 0 0;color:var(--muted);word-break:break-word}',
      '.cm-check.ok{color:var(--ok)}',
      '.cm-check.bad{color:#ff9a9a}',
      '.cm-pk{font-size:11.5px;line-height:1.85;margin:5px 0 0;color:var(--muted-2)}',
      '.cm-warn{font-size:11.5px;line-height:1.85;margin:6px 0 0;color:#ffb648}',
      '.cm-nums{margin-top:2px}',
      '.cm-nums label{display:flex;flex-direction:column;gap:4px;min-width:0}',
      '.cm-nums span{font-size:10.5px;color:var(--muted-2)}',
      '.cm-nums .inp{width:100%;flex:none;text-align:center;font-family:var(--font-mono);font-size:13px;padding:7px 4px}',
      '.cm-sum{font-size:11px;color:var(--muted-2);margin:6px 0 0}',
      '.cm-sum.bad{color:#ff9a9a}',
      '@media (max-width:430px){.cm-kcal{font-size:31px}.cm-card{padding:9px 5px}.cm-card .cm-g{font-size:16.5px}.cm-card .cm-k{font-size:11px}.cm-goal{font-size:11.5px;padding:8px 4px}.cm-pre{font-size:11.5px}}'
    ].join('');
    document.head.appendChild(st);
  }
  function calories(root) {
    cmCSS();
    root.appendChild(el(`<div>
      <div class="cm-form">
        <label class="cm-f"><span>النوع</span><select class="inp sex" aria-label="النوع"><option value="m">ذكر</option><option value="f">أنثى</option></select></label>
        <label class="cm-f"><span>السن (سنة)</span><input class="inp age" type="number" inputmode="numeric" placeholder="مثال: 25" aria-label="السن"></label>
        <label class="cm-f"><span>الوزن (كجم)</span><input class="inp w" type="number" inputmode="decimal" placeholder="مثال: 78" aria-label="الوزن"></label>
        <label class="cm-f"><span>الطول (سم)</span><input class="inp h" type="number" inputmode="decimal" placeholder="مثال: 178" aria-label="الطول"></label>
        <label class="cm-f wide"><span>النشاط اليومي</span><select class="inp act" aria-label="النشاط">
          <option value="1.2">قليل الحركة (قعدة أغلب اليوم)</option>
          <option value="1.375">نشاط خفيف (تمرين ١–٣ أيام)</option>
          <option value="1.55">نشاط متوسط (٣–٥ أيام)</option>
          <option value="1.725">نشاط عالي (٦–٧ أيام)</option>
          <option value="1.9">نشاط شديد جدًا</option>
        </select></label>
      </div>

      <p class="cm-lbl">هدفك</p>
      <div class="cm-goals" role="group" aria-label="هدف السعرات">
        <button type="button" class="cm-goal" data-goal="hold" aria-pressed="false">تثبيت الوزن<small>سعراتك = حرقتك</small></button>
        <button type="button" class="cm-goal" data-goal="cut" aria-pressed="false">تنشيف<small>−15% من الحرقة</small></button>
        <button type="button" class="cm-goal" data-goal="bulk" aria-pressed="false">تضخيم<small>+10% من الحرقة</small></button>
      </div>

      <div class="cm-hero">
        <div><span class="cm-kcal">—</span> <span class="cm-hero-u">سعرة في اليوم</span></div>
        <div class="cm-hero-sub">املا الوزن والطول والسن الأول</div>
      </div>

      <p class="cm-lbl">تقسيم الماكروز</p>
      <div class="cm-presets" role="group" aria-label="تقسيم الماكروز">
        <button type="button" class="cm-pre" data-preset="balanced" aria-pressed="true">متوازن<small>25 / 45 / 30</small></button>
        <button type="button" class="cm-pre" data-preset="high" aria-pressed="false">عالي البروتين<small>35 / 40 / 25</small></button>
        <button type="button" class="cm-pre" data-preset="low" aria-pressed="false">منخفض الكارب<small>30 / 20 / 50</small></button>
      </div>

      <div class="cm-cards">
        <div class="cm-card" data-m="p"><span class="cm-k">بروتين</span><b class="cm-g">—</b><span class="cm-meta">—</span><span class="cm-perkg"></span></div>
        <div class="cm-card" data-m="c"><span class="cm-k">كارب</span><b class="cm-g">—</b><span class="cm-meta">—</span><span class="cm-perkg"></span></div>
        <div class="cm-card" data-m="f"><span class="cm-k">دهون</span><b class="cm-g">—</b><span class="cm-meta">—</span><span class="cm-perkg"></span></div>
      </div>

      <p class="cm-check" hidden></p>
      <p class="cm-pk" hidden></p>
      <p class="cm-warn" hidden>الهدف أقل من 1,200 سعرة في اليوم. دايت قليل جدًا كده محتاج متابعة من أخصائي تغذية، والأرقام هنا تقديرية.</p>

      <p class="cm-lbl">النسب % (تقدر تعدّلها بنفسك)</p>
      <div class="cm-nums">
        <label><span>بروتين %</span><input class="inp cm-in" data-in="p" type="number" inputmode="numeric" min="0" max="100" step="1" value="25" aria-label="نسبة البروتين"></label>
        <label><span>كارب %</span><input class="inp cm-in" data-in="c" type="number" inputmode="numeric" min="0" max="100" step="1" value="45" aria-label="نسبة الكارب"></label>
        <label><span>دهون %</span><input class="inp cm-in" data-in="f" type="number" inputmode="numeric" min="0" max="100" step="1" value="30" aria-label="نسبة الدهون"></label>
      </div>
      <p class="cm-sum">المجموع 100%</p>

      <div class="cm-eq" dir="ltr">BMR = 10 × kg + 6.25 × cm − 5 × age</div>
      <p class="hint cm-hint">وبعد كده +5 لو ذكر أو −161 لو أنثى، والنتيجة × معامل النشاط = حرقتك اليومية. وكل جرام بروتين أو كارب = 4 سعرة، وكل جرام دهون = 9 سعرة.</p>
      ${NOTE('تقدير تعليمي مش نصيحة طبية ولا خطة غذائية. الأرقام تقريبية وبتتغير من جسم لجسم. لو عندك حالة صحية (سكر، ضغط، كلى، قلب، حمل) أو سنك تحت 18، راجع طبيب أو أخصائي تغذية قبل ما تعتمد عليها.')}
    </div>`));

    const q = (s) => root.querySelector(s);
    const state = { goal: 'hold', preset: 'balanced', pct: { p: 25, c: 45, f: 30 } };
    const setCards = (p, c, f, target, kg) => {
      const fill = (m, grams, pct) => {
        const card = q('.cm-card[data-m="' + m + '"]');
        card.querySelector('.cm-g').innerHTML = '<span dir="ltr">' + fmt(grams) + '</span> <i>جم</i>';
        card.querySelector('.cm-meta').innerHTML = '<span dir="ltr">' + fmt(pct) + '%</span> · <span dir="ltr">' + fmt(Math.round(grams * (m === 'f' ? 9 : 4))) + '</span> سعرة';
      };
      fill('p', p, state.pct.p);
      fill('c', c, state.pct.c);
      fill('f', f, state.pct.f);
      const perKg = kg > 0 ? p / kg : 0;
      q('.cm-card[data-m="p"] .cm-perkg').textContent = perKg ? perKg.toFixed(1) + ' جم/كجم' : '';
    };

    function calc() {
      const a = num(q('.age').value), kg = num(q('.w').value), cm = num(q('.h').value);
      const heroN = q('.cm-kcal'), heroSub = q('.cm-hero-sub'), check = q('.cm-check'), pkLine = q('.cm-pk');
      const sum = state.pct.p + state.pct.c + state.pct.f;
      const sumEl = q('.cm-sum');
      sumEl.textContent = 'المجموع ' + fmt(sum) + '%' + (Math.abs(sum - 100) > 0.01 ? ' — لازم يساوي 100%' : '');
      sumEl.classList.toggle('bad', Math.abs(sum - 100) > 0.01);

      if (!(a > 0) || !(kg > 0) || !(cm > 0)) {
        heroN.textContent = '—';
        heroSub.textContent = 'املا الوزن والطول والسن الأول';
        root.querySelectorAll('.cm-card').forEach(c => {
          c.querySelector('.cm-g').textContent = '—';
          c.querySelector('.cm-meta').textContent = '—';
          c.querySelector('.cm-perkg').textContent = '';
        });
        check.hidden = true; pkLine.hidden = true;
        q('.cm-warn').hidden = true;
        return;
      }

      const bmr = 10 * kg + 6.25 * cm - 5 * a + (q('.sex').value === 'm' ? 5 : -161);
      const tdee = Math.round(bmr * num(q('.act').value));
      const g = CM_GOALS[state.goal];
      const target = Math.round(tdee * (1 + g.pct));
      const diff = target - tdee;

      heroN.textContent = fmt(target);
      const diffTxt = diff === 0
        ? '<b>سعراتك = حرقتك اليومية</b>'
        : '<b dir="ltr">' + (diff > 0 ? '+' : '−') + fmt(Math.abs(diff)) + '</b> سعرة (' + (diff > 0 ? '+' : '−') + Math.abs(Math.round(g.pct * 100)) + '% من الحرقة)';
      let sub = 'حرقك في الراحة <b dir="ltr">' + fmt(Math.round(bmr)) + '</b> · بحركة يومك <b dir="ltr">' + fmt(tdee) + '</b> سعرة<br>' + diffTxt;
      if (diff !== 0) {
        const kgWeek = Math.abs(diff) * 7 / 7700;
        sub += ' · يعني حوالي <b dir="ltr">' + kgWeek.toFixed(1) + '</b> كجم ' + (diff < 0 ? 'نزول' : 'زيادة') + ' في الأسبوع (تقدير)';
      }
      heroSub.innerHTML = sub;

      const pG = Math.round(target * state.pct.p / 100 / 4);
      const cG = Math.round(target * state.pct.c / 100 / 4);
      const fG = Math.round(target * state.pct.f / 100 / 9);
      setCards(pG, cG, fG, target, kg);

      const fromMacros = pG * 4 + cG * 4 + fG * 9;
      const d = fromMacros - target;
      const inTol = Math.abs(sum - 100) <= 0.01 && Math.abs(d) <= 12;
      check.hidden = false;
      check.className = 'cm-check ' + (inTol ? 'ok' : 'bad');
      check.innerHTML = Math.abs(sum - 100) > 0.01
        ? 'النسب مجموعها <span dir="ltr">' + fmt(sum) + '%</span> مش 100%، فمجموع الماكروز <span dir="ltr">' + fmt(fromMacros) + '</span> سعرة والهدف <span dir="ltr">' + fmt(target) + '</span> سعرة.'
        : '<span dir="ltr">4×' + fmt(pG) + ' + 4×' + fmt(cG) + ' + 9×' + fmt(fG) + ' = ' + fmt(fromMacros) + '</span> سعرة · الهدف <span dir="ltr">' + fmt(target) + '</span> سعرة ' + (inTol ? '✓ مطابق' : '✗ فرق ' + fmt(d));

      const perKg = pG / kg;
      const pr = Math.round(perKg * 10) / 10;
      const lo = Math.round(kg * 1.6), hi = Math.round(kg * 2.2), minGen = Math.round(kg * 0.8);
      let verdict;
      if (pr < 0.8) verdict = 'أقل من الحد الأدنى العام (0.8 جم/كجم)';
      else if (pr < 1.6) verdict = 'معقول لو مش بتتمرن، وأقل من مدى التمرين (1.6–2.2 جم/كجم)';
      else if (pr <= 2.2) verdict = 'داخل مدى التمرين المعتاد (1.6–2.2 جم/كجم)';
      else if (pr <= 3) verdict = 'أعلى من المدى المعتاد، وشايع عند اللي بيتمرنوا بجد';
      else verdict = 'عالية جدًا، وغالب الناس مش محتاجينها';
      pkLine.hidden = false;
      pkLine.innerHTML = 'بروتينك <span dir="ltr">' + perKg.toFixed(1) + '</span> جم لكل كجم من وزنك — ' + verdict + '. المدى للتمرين عند وزنك <span dir="ltr">' + fmt(lo) + '–' + fmt(hi) + '</span> جم، والحد العام <span dir="ltr">' + fmt(minGen) + '</span> جم.';
      q('.cm-warn').hidden = target >= 1200;
    }

    root.querySelectorAll('[data-goal]').forEach(b => b.addEventListener('click', () => {
      state.goal = b.getAttribute('data-goal');
      root.querySelectorAll('[data-goal]').forEach(x => {
        const on = x === b;
        x.classList.toggle('on', on);
        x.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      calc();
    }));

    root.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => {
      state.preset = b.getAttribute('data-preset');
      state.pct = Object.assign({}, CM_PRESETS[state.preset]);
      root.querySelectorAll('[data-preset]').forEach(x => {
        const on = x === b;
        x.classList.toggle('on', on);
        x.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      root.querySelectorAll('.cm-in').forEach(i => { i.value = state.pct[i.getAttribute('data-in')]; });
      calc();
    }));

    root.querySelectorAll('.cm-in').forEach(i => i.addEventListener('input', () => {
      const k = i.getAttribute('data-in');
      const v = num(i.value);
      state.pct[k] = isFinite(v) ? Math.max(0, Math.min(100, v)) : 0;
      state.preset = null;
      root.querySelectorAll('[data-preset]').forEach(x => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
      calc();
    }));

    root.querySelectorAll('input,select').forEach(x => { x.addEventListener('input', calc); x.addEventListener('change', calc); });
    root.querySelector('[data-goal="hold"]').classList.add('on');
    root.querySelector('[data-goal="hold"]').setAttribute('aria-pressed', 'true');
    root.querySelector('[data-preset="balanced"]').classList.add('on');
    calc();
  }
  function water(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp w" type="number" inputmode="decimal" placeholder="الوزن (كجم)" aria-label="الوزن"></div>
      <div class="out">—</div><p class="hint">قاعدة تقريبية مشهورة: حوالي ٣٠–٣٥ مل لكل كجم. الاحتياج الفعلي بيتغير مع الحر والمجهود والأكل.</p>
      ${NOTE('تقدير تعليمي عام لشخص سليم. لو عندك مرض في الكلى أو القلب أو أي حالة، الدكتور هو اللي يحدد كمية السوائل.')}
    </div>`));
    const w = root.querySelector('.w'), out = root.querySelector('.out');
    w.addEventListener('input', () => {
      const kg = num(w.value);
      if (!(kg > 0)) { out.textContent = '—'; return; }
      const lo = kg * 30 / 1000, hi = kg * 35 / 1000;
      out.innerHTML = `<span dir="ltr">${lo.toFixed(1)} – ${hi.toFixed(1)}</span> <small>لتر في اليوم (كل السوائل، تقدير)</small>`;
    });
  }
  const LABS = {
    'سكر (Glucose)': { a: 'mg/dL', b: 'mmol/L', f: 1 / 18.016 },
    'كوليسترول كلي / LDL / HDL': { a: 'mg/dL', b: 'mmol/L', f: 0.02586 },
    'دهون ثلاثية (Triglycerides)': { a: 'mg/dL', b: 'mmol/L', f: 0.01129 },
    'كرياتينين (Creatinine)': { a: 'mg/dL', b: 'µmol/L', f: 88.4 },
    'هيموجلوبين (Hemoglobin)': { a: 'g/dL', b: 'g/L', f: 10 },
    'كالسيوم (Calcium)': { a: 'mg/dL', b: 'mmol/L', f: 0.2495 },
    'بيليروبين (Bilirubin)': { a: 'mg/dL', b: 'µmol/L', f: 17.1 },
    'حمض اليوريك (Uric acid)': { a: 'mg/dL', b: 'µmol/L', f: 59.48 },
    'يوريا النيتروجين BUN إلى يوريا': { a: 'mg/dL (BUN)', b: 'mmol/L (Urea)', f: 0.357 }
  };
  function labs(root) {
    const names = Object.keys(LABS);
    root.appendChild(el(`<div>
      <div class="field-row"><select class="inp t" aria-label="التحليل">${names.map(n => `<option>${n}</option>`).join('')}</select></div>
      <div class="field-row">
        <input class="inp v" type="number" inputmode="decimal" placeholder="القيمة" aria-label="القيمة">
        <select class="inp d" dir="ltr" style="flex:1 1 100%" aria-label="الاتجاه"></select>
      </div>
      <div class="out">—</div>
      ${NOTE('تحويل وحدات حسابي بس، مش تفسير للنتيجة. هل النتيجة طبيعية ولا لأ بيحدده الدكتور حسب المعمل والحالة.')}
    </div>`));
    const t = root.querySelector('.t'), v = root.querySelector('.v'), d = root.querySelector('.d'), out = root.querySelector('.out');
    function fill() {
      const L = LABS[t.value];
      d.innerHTML = `<option value="ab">${L.a} → ${L.b}</option><option value="ba">${L.b} → ${L.a}</option>`;
      calc();
    }
    function calc() {
      const x = num(v.value), L = LABS[t.value];
      if (!isFinite(x)) { out.textContent = '—'; return; }
      const ab = d.value === 'ab';
      const r = ab ? x * L.f : x / L.f;
      out.innerHTML = `${fmt(Math.round(r * 1000) / 1000)} <small>${ab ? L.b : L.a}</small>`;
    }
    t.addEventListener('change', fill); d.addEventListener('change', calc); v.addEventListener('input', calc);
    fill();
  }
  const TERMS = [["-itis", "التهاب (مثل arthritis = التهاب المفاصل)", "مصطلحات"], ["-ectomy", "استئصال بالجراحة (appendectomy)", "مصطلحات"], ["-emia", "في الدم (anemia = نقص في الدم)", "مصطلحات"], ["-ology", "علم دراسة (cardiology)", "مصطلحات"], ["-osis", "حالة غير طبيعية أو مرض (fibrosis)", "مصطلحات"], ["-oma", "ورم (lipoma)", "مصطلحات"], ["-pathy", "مرض أو اضطراب (neuropathy)", "مصطلحات"], ["-plasty", "إصلاح أو ترميم بالجراحة (rhinoplasty)", "مصطلحات"], ["-scopy", "فحص بالمنظار أو الرؤية (endoscopy)", "مصطلحات"], ["-ostomy", "عمل فتحة جراحية (colostomy)", "مصطلحات"], ["-otomy", "شق جراحي (laparotomy)", "مصطلحات"], ["-algia", "ألم (neuralgia)", "مصطلحات"], ["-penia", "نقص (leukopenia = نقص كرات الدم البيضاء)", "مصطلحات"], ["-uria", "في البول (hematuria)", "مصطلحات"], ["-rrhea", "تدفق أو سيلان (diarrhea)", "مصطلحات"], ["-megaly", "تضخم (hepatomegaly)", "مصطلحات"], ["hyper-", "زيادة أو فوق (hypertension)", "مصطلحات"], ["hypo-", "نقص أو تحت (hypoglycemia)", "مصطلحات"], ["brady-", "بطء (bradycardia)", "مصطلحات"], ["tachy-", "سرعة (tachycardia)", "مصطلحات"], ["cardio-", "القلب", "مصطلحات"], ["hepato-", "الكبد", "مصطلحات"], ["nephro-", "الكلى", "مصطلحات"], ["neuro-", "الأعصاب", "مصطلحات"], ["gastro-", "المعدة", "مصطلحات"], ["pulmo- / pneumo-", "الرئة", "مصطلحات"], ["osteo-", "العظم", "مصطلحات"], ["arthro-", "المفصل", "مصطلحات"], ["derma-", "الجلد", "مصطلحات"], ["hemo- / hemato-", "الدم", "مصطلحات"], ["cephal-", "الرأس", "مصطلحات"], ["ophthalmo-", "العين", "مصطلحات"], ["oto-", "الأذن", "مصطلحات"], ["rhino-", "الأنف", "مصطلحات"], ["cyto-", "الخلية", "مصطلحات"], ["myo-", "العضلة", "مصطلحات"], ["dys-", "صعوبة أو اضطراب (dyspnea = صعوبة التنفس)", "مصطلحات"], ["a- / an-", "بدون أو نقص (anemia)", "مصطلحات"], ["anti-", "ضد", "مصطلحات"], ["poly-", "كتير (polyuria)", "مصطلحات"], ["dia-", "خلال أو عبر", "مصطلحات"], ["inter-", "بين", "مصطلحات"], ["intra-", "جوه", "مصطلحات"], ["sub-", "تحت", "مصطلحات"], ["peri-", "حوالين", "مصطلحات"], ["epi-", "فوق أو على", "مصطلحات"], ["-algia / -dynia", "ألم (neuralgia = ألم عصبي)", "مصطلحات"], ["-rrhagia", "نزيف غزير (menorrhagia)", "مصطلحات"], ["-lysis", "تحلل أو تكسير (hemolysis)", "مصطلحات"], ["-tomy", "فتح جراحي (laparotomy)", "مصطلحات"], ["-graphy", "تصوير أو تسجيل (angiography)", "مصطلحات"], ["-gram", "الصورة أو السجل الناتج (electrocardiogram)", "مصطلحات"], ["-pnea", "تنفس (dyspnea = ضيق نفس)", "مصطلحات"], ["-plegia", "شلل (hemiplegia = شلل نصفي)", "مصطلحات"], ["-paresis", "ضعف عضلي جزئي (hemiparesis)", "مصطلحات"], ["-sclerosis", "تصلب (atherosclerosis)", "مصطلحات"], ["-stasis", "توقف أو ثبات (hemostasis = وقف النزيف)", "مصطلحات"], ["-trophy", "تغذية أو نمو (hypertrophy = زيادة حجم الخلايا)", "مصطلحات"], ["-genesis", "تكوين (pathogenesis)", "مصطلحات"], ["-phobia", "خوف مرضي (claustrophobia)", "مصطلحات"], ["-cele", "فتق أو انتفاخ (hydrocele)", "مصطلحات"], ["-centesis", "بزل أو سحب سائل بإبرة (paracentesis)", "مصطلحات"], ["-pexy", "تثبيت جراحي (orchiopexy)", "مصطلحات"], ["-rrhaphy", "خياطة جراحية (herniorrhaphy)", "مصطلحات"], ["-lith", "حصوة (cholelithiasis = حصوات المرارة)", "مصطلحات"], ["-itis vs -osis", "itis التهاب، وosis حالة غير طبيعية أو تليف أو زيادة مزمنة", "مصطلحات"], ["oligo-", "قلة (oliguria = قلة البول)", "مصطلحات"], ["hemi-", "نصف (hemiplegia)", "مصطلحات"], ["inter- / intra-", "inter بين، intra جوه (intravenous = داخل الوريد)", "مصطلحات"], ["sub- / supra-", "sub تحت، supra فوق (subcutaneous = تحت الجلد)", "مصطلحات"], ["endo- / exo-", "endo جوه، exo بره", "مصطلحات"], ["neo-", "جديد (neoplasm = نسيج جديد، ورم)", "مصطلحات"], ["cardi(o)-", "القلب", "مصطلحات"], ["hepat(o)-", "الكبد", "مصطلحات"], ["nephr(o)- / ren(o)-", "الكلى", "مصطلحات"], ["gastr(o)-", "المعدة", "مصطلحات"], ["enter(o)-", "الأمعاء", "مصطلحات"], ["neur(o)-", "الأعصاب", "مصطلحات"], ["cephal(o)-", "الرأس", "مصطلحات"], ["derm(a)- / cutane(o)-", "الجلد", "مصطلحات"], ["arthr(o)-", "المفصل", "مصطلحات"], ["my(o)-", "العضلة", "مصطلحات"], ["hem(o)- / -emia", "الدم", "مصطلحات"], ["cyt(o)- / -cyte", "الخلية", "مصطلحات"], ["oste vs arth", "osteo عظم، arthro مفصل. osteoarthritis التهاب المفصل التنكسي", "مصطلحات"], ["ophthalm(o)-", "العين", "مصطلحات"], ["ot(o)-", "الأذن (otitis media = التهاب الأذن الوسطى)", "مصطلحات"], ["rhin(o)-", "الأنف", "مصطلحات"], ["cyst(o)-", "المثانة أو كيس (cystitis = التهاب المثانة)", "مصطلحات"], ["colp(o)- / vagin(o)-", "المهبل", "مصطلحات"], ["hyster(o)- / uter(o)-", "الرحم", "مصطلحات"], ["mast(o)- / mamm(o)-", "الثدي", "مصطلحات"], ["ischemia", "نقص التروية الدموية للنسيج", "مصطلحات"], ["infarction", "موت نسيج نتيجة انقطاع الدم عنه (myocardial infarction)", "مصطلحات"], ["edema", "تجمع سوائل في الأنسجة (وذمة)", "مصطلحات"], ["hypoxia", "نقص الأكسجين في الأنسجة", "مصطلحات"], ["cyanosis", "زرقة الجلد من نقص الأكسجين", "مصطلحات"], ["jaundice", "اصفرار الجلد والعين من زيادة البيليروبين", "مصطلحات"], ["pallor", "شحوب", "مصطلحات"], ["erythema", "احمرار الجلد", "مصطلحات"], ["dyspnea", "ضيق أو صعوبة في التنفس", "مصطلحات"], ["syncope", "إغماء", "مصطلحات"], ["vertigo", "دوار بإحساس إن الدنيا بتلف", "مصطلحات"], ["hematemesis", "قيء دم", "مصطلحات"], ["melena", "براز أسود قطراني (نزيف علوي بالجهاز الهضمي)", "مصطلحات"], ["hematochezia", "دم أحمر طازج في البراز", "مصطلحات"], ["hemoptysis", "كحة بدم", "مصطلحات"], ["dysuria", "ألم أو حرقان عند التبول", "مصطلحات"], ["nocturia", "التبول الليلي المتكرر", "مصطلحات"], ["dysphagia", "صعوبة البلع", "مصطلحات"], ["odynophagia", "ألم عند البلع", "مصطلحات"], ["ascites", "تجمع سوائل في تجويف البطن", "مصطلحات"], ["tremor", "رعشة", "مصطلحات"], ["ataxia", "اختلال التوازن والتناسق في الحركة", "مصطلحات"], ["aphasia", "اضطراب في الكلام أو فهم اللغة", "مصطلحات"], ["benign vs malignant", "benign حميد (مش بينتشر)، malignant خبيث (بيغزو وينتشر)", "مصطلحات"], ["metastasis", "انتشار الورم لأعضاء بعيدة", "مصطلحات"], ["prognosis", "توقع مسار المرض ونتيجته", "مصطلحات"], ["etiology", "سبب المرض", "مصطلحات"], ["acute vs chronic", "acute حاد وسريع، chronic مزمن وطويل", "مصطلحات"], ["sign vs symptom", "symptom اللي المريض بيحس بيه، sign اللي الدكتور يلاحظه", "مصطلحات"], ["idiopathic", "مجهول السبب", "مصطلحات"], ["iatrogenic", "ناتج عن علاج أو تدخل طبي", "مصطلحات"], ["prophylaxis", "وقاية من المرض قبل حدوثه", "مصطلحات"], ["NPO", "ممنوع أكل وشرب (nil per os)", "مصطلحات"], ["PRN", "عند الحاجة (pro re nata)", "مصطلحات"], ["عدد عظام الجسم عند البالغ", "206 عظمة", "تشريح"], ["أطول عظمة في الجسم", "عظمة الفخذ (femur)", "تشريح"], ["أصغر عظمة في الجسم", "الركاب (stapes) في الأذن الوسطى", "تشريح"], ["عظام الأذن الوسطى الثلاثة", "المطرقة malleus والسندان incus والركاب stapes", "تشريح"], ["عظام الجمجمة", "8 عظام للقحف (cranium) و14 عظمة للوجه", "تشريح"], ["فقرات العمود الفقري", "7 رقبية، 12 صدرية، 5 قطنية، 5 عجزية ملتحمة، و4 عصعصية تقريبًا", "تشريح"], ["عظمتا الساعد", "الكعبرة radius والزند ulna", "تشريح"], ["عظمتا الساق", "القصبة tibia (الأكبر) والشظية fibula", "تشريح"], ["عظام رسغ اليد", "8 عظام رسغية (carpals)", "تشريح"], ["عظمة الترقوة (clavicle)", "بتوصل القفص الصدري بالكتف، وبتكسر كتير بعد السقوط على الكتف", "تشريح"], ["عدد أزواج الضلوع", "12 زوج: 7 حقيقية و3 كاذبة و2 عائمة", "تشريح"], ["حجرات القلب", "أذينان (atria) وبطينان (ventricles)", "تشريح"], ["الصمام بين الأذين الأيمن والبطين الأيمن", "الصمام ثلاثي الشرفات (tricuspid)", "تشريح"], ["الصمام بين الأذين الأيسر والبطين الأيسر", "الصمام التاجي ثنائي الشرفات (mitral)", "تشريح"], ["الصمام الأورطي", "بين البطين الأيسر والأورطي (aorta)", "تشريح"], ["الشرايين التاجية", "بتغذي عضلة القلب، وبتخرج من جذر الأورطي", "تشريح"], ["الشرايين التي تحمل دم غير مؤكسج", "الشريان الرئوي (pulmonary artery)", "تشريح"], ["الأوردة التي تحمل دم مؤكسج", "الأوردة الرئوية (pulmonary veins)", "تشريح"], ["عدد فصوص الرئة اليمنى واليسرى", "اليمنى 3 فصوص، اليسرى فصان بسبب مكان القلب", "تشريح"], ["العضلة الرئيسية للتنفس", "الحجاب الحاجز (diaphragm)", "تشريح"], ["القصبة الهوائية (trachea)", "أنبوب غضروفي من الحنجرة لحد الانقسام لشعبتين", "تشريح"], ["أجزاء الأمعاء الدقيقة", "الاثني عشر duodenum ثم الصائم jejunum ثم اللفائفي ileum", "تشريح"], ["أجزاء الأمعاء الغليظة", "الأعور والقولون الصاعد والعرضي والنازل والسيني ثم المستقيم", "تشريح"], ["الأعضاء المصمتة في البطن", "الكبد والطحال والبنكرياس والكلى", "تشريح"], ["مكان الكبد", "الربع العلوي الأيمن من البطن", "تشريح"], ["مكان الطحال", "الجزء العلوي الأيسر من البطن", "تشريح"], ["وظيفة المرارة", "تخزين وتركيز العصارة الصفراوية", "تشريح"], ["مكان الزائدة الدودية", "متصلة بالأعور في الجهة اليمنى السفلية", "تشريح"], ["الكلى (kidneys)", "خلف الغشاء البريتوني، ووحدتها الوظيفية النيفرون (nephron)", "تشريح"], ["الحالب (ureter)", "بينقل البول من الكلية للمثانة", "تشريح"], ["الإحليل (urethra)", "ينقل البول من المثانة للخارج", "تشريح"], ["فصوص المخ", "الجبهي والجداري والصدغي والقفوي", "تشريح"], ["وظيفة الفص الجبهي", "التخطيط والقرار والحركة الإرادية والكلام الحركي", "تشريح"], ["وظيفة الفص القفوي", "الرؤية", "تشريح"], ["المخيخ (cerebellum)", "التوازن وتناسق الحركة", "تشريح"], ["جذع المخ (brainstem)", "المخ المتوسط والجسر والنخاع المستطيل، وفيه مراكز التنفس والقلب", "تشريح"], ["عدد أزواج الأعصاب القحفية", "12 زوج", "تشريح"], ["العصب القحفي الأول", "العصب الشمي (olfactory)", "تشريح"], ["العصب القحفي الثاني", "العصب البصري (optic)", "تشريح"], ["العصب القحفي العاشر", "العصب الحائر (vagus)، من أهم أعصاب الجهاز نظير الودي", "تشريح"], ["عدد أزواج الأعصاب الشوكية", "31 زوج", "تشريح"], ["الغدة النخامية (pituitary)", "تحت المخ، وبتتحكم في معظم الغدد الصماء", "تشريح"], ["الغدة الدرقية", "أمام الرقبة، وبتفرز هرمونات الأيض", "تشريح"], ["الغدة الكظرية (adrenal)", "فوق الكلى، قشرة (كورتيزول) ونخاع (أدرينالين)", "تشريح"], ["البنكرياس", "غدة صماء (إنسولين وجلوكاجون) وغدة قنوية (إنزيمات هضم)", "تشريح"], ["عدسة العين (lens)", "بتركز الضوء على الشبكية (retina)", "تشريح"], ["القرنية (cornea)", "الطبقة الشفافة الأمامية للعين", "تشريح"], ["الأذن الداخلية", "القوقعة cochlea للسمع والقنوات الهلالية للتوازن", "تشريح"], ["الجلد: الطبقات", "البشرة epidermis ثم الأدمة dermis ثم تحت الجلد hypodermis", "تشريح"], ["المفصل الزلالي (synovial)", "مفصل متحرك بكبسولة وسائل زلالي، زي الركبة والكتف", "تشريح"], ["الأربطة والأوتار", "الرباط بيوصل عظم بعظم، والوتر بيوصل عضلة بعظم", "تشريح"], ["العضلة ذات الرأسين العضدية (biceps)", "بتثني الكوع", "تشريح"], ["العضلة ذات الثلاث رؤوس (triceps)", "بتفرد الكوع", "تشريح"], ["وتر أخيل (Achilles)", "أقوى وتر، بيوصل عضلة السمانة بعظمة العقب", "تشريح"], ["الغدد اللمفاوية", "عقد بتفلتر السائل اللمفاوي وبتشارك في المناعة", "تشريح"], ["الطحال (spleen)", "بيفلتر الدم ويتخلص من كرات الدم الهرمة ويشارك في المناعة", "تشريح"], ["الغدة الصعترية (thymus)", "بتنضّج الخلايا التائية T وبتصغر مع السن", "تشريح"], ["حجم الدم تقريبًا عند البالغ", "حوالي 5 لتر", "فسيولوجي"], ["وظيفة كرات الدم الحمراء", "نقل الأكسجين بواسطة الهيموجلوبين", "فسيولوجي"], ["وظيفة كرات الدم البيضاء", "الدفاع عن الجسم ضد العدوى", "فسيولوجي"], ["وظيفة الصفائح الدموية", "تكوين سدادة وبدء التجلط لوقف النزيف", "فسيولوجي"], ["أين تتكون خلايا الدم عند البالغ", "النخاع العظمي (bone marrow)", "فسيولوجي"], ["عمر كرية الدم الحمراء", "حوالي 120 يوم", "فسيولوجي"], ["الإريثروبويتين (EPO)", "هرمون من الكلى بينبه تكوين كرات الدم الحمراء", "فسيولوجي"], ["مصدر الإشارة الكهربية للقلب", "العقدة الجيبية الأذينية (SA node)", "فسيولوجي"], ["معدل ضربات القلب الطبيعي للبالغ", "60 إلى 100 نبضة في الدقيقة", "فسيولوجي"], ["Cardiac output", "حجم الضخة × معدل القلب، وحوالي 5 لتر في الدقيقة في الراحة", "فسيولوجي"], ["Stroke volume", "كمية الدم اللي البطين بيضخها في الضربة الواحدة", "فسيولوجي"], ["الصوت الأول للقلب S1", "قفل الصمامين التاجي وثلاثي الشرفات في بداية الانقباض", "فسيولوجي"], ["الصوت الثاني للقلب S2", "قفل الصمام الأورطي والرئوي في بداية الانبساط", "فسيولوجي"], ["Systole و diastole", "systole انقباض البطين، diastole انبساطه وامتلاؤه", "فسيولوجي"], ["منظم ضغط الدم السريع", "منعكس مستقبلات الضغط (baroreceptors) والجهاز العصبي اللاإرادي", "فسيولوجي"], ["نظام الرينين أنجيوتنسين ألدوستيرون", "بيرفع الضغط بتضييق الأوعية واحتباس الصوديوم والماء", "فسيولوجي"], ["حجم التنفس الطبيعي (tidal volume)", "حوالي 500 مل للبالغ في الراحة", "فسيولوجي"], ["معدل التنفس الطبيعي للبالغ", "12 إلى 20 نفس في الدقيقة", "فسيولوجي"], ["منظم التنفس الأساسي", "مراكز في جذع المخ، وبتتأثر بمستوى ثاني أكسيد الكربون", "فسيولوجي"], ["تبادل الغازات في الرئة", "بيحصل في الحويصلات الهوائية (alveoli) بالانتشار", "فسيولوجي"], ["منحنى تفكك الأكسجين مع الهيموجلوبين", "شكل S، والانحراف يمين معناه إن الهيموجلوبين يسيب الأكسجين أسهل", "فسيولوجي"], ["معدل الترشيح الكلوي الطبيعي (GFR)", "حوالي 90 إلى 120 مل في الدقيقة", "فسيولوجي"], ["وظيفة الألدوستيرون", "بيزود امتصاص الصوديوم وبيطرد البوتاسيوم في الكلى", "فسيولوجي"], ["وظيفة هرمون ADH", "بيزود امتصاص الماء في الكلى فيقلل كمية البول", "فسيولوجي"], ["هرمون الإنسولين", "بيخفض سكر الدم بدخول الجلوكوز للخلايا", "فسيولوجي"], ["هرمون الجلوكاجون", "بيرفع سكر الدم بتكسير الجليكوجين في الكبد", "فسيولوجي"], ["هرمون الكورتيزول", "هرمون الإجهاد من الكظرية، بيرفع السكر ويكبح الالتهاب", "فسيولوجي"], ["هرمونات الغدة الدرقية T3 وT4", "بتنظم معدل الأيض", "فسيولوجي"], ["هرمون النمو GH", "من النخامية الأمامية، بينشط النمو والأيض", "فسيولوجي"], ["هرمون الأوكسيتوسين", "بيسبب انقباض الرحم وإدرار اللبن", "فسيولوجي"], ["وظيفة الصفراء (bile)", "مساعدة هضم وامتصاص الدهون", "فسيولوجي"], ["وظيفة الأميليز", "هضم النشويات", "فسيولوجي"], ["وظيفة الليباز", "هضم الدهون", "فسيولوجي"], ["وظيفة البيبسين", "هضم البروتين في المعدة", "فسيولوجي"], ["وظيفة حمض المعدة HCl", "هضم البروتين وقتل الجراثيم", "فسيولوجي"], ["أين يحصل معظم امتصاص الغذاء", "الأمعاء الدقيقة", "فسيولوجي"], ["وظائف الكبد", "تصنيع بروتينات وعوامل تجلط، تخزين الجليكوجين، إزالة السموم، وتكوين الصفراء", "فسيولوجي"], ["الجهاز العصبي الودي (sympathetic)", "استجابة \"اهرب أو قاتل\": زيادة النبض والضغط وتوسيع الحدقة", "فسيولوجي"], ["الجهاز نظير الودي (parasympathetic)", "\"الراحة والهضم\": بطء النبض وزيادة الهضم", "فسيولوجي"], ["الناقل العصبي عند الوصلة العصبية العضلية", "الأسيتيل كولين (acetylcholine)", "فسيولوجي"], ["الناقل العصبي الناقص في باركنسون", "الدوبامين (dopamine)", "فسيولوجي"], ["الميالين (myelin)", "غلاف عازل حوالين الليف العصبي بيسرّع التوصيل", "فسيولوجي"], ["حرارة الجسم الطبيعية", "حوالي 36.5 إلى 37.5 درجة مئوية", "فسيولوجي"], ["منظم حرارة الجسم", "منطقة تحت المهاد (hypothalamus)", "فسيولوجي"], ["وظيفة الجلد", "حماية، وتنظيم الحرارة، وإحساس، وتصنيع فيتامين د", "فسيولوجي"], ["أيون انقباض العضلة", "الكالسيوم (Ca2+)", "فسيولوجي"], ["مصدر طاقة الخلية الأساسي", "ATP، وبيتصنع أغلبه في الميتوكوندريا", "فسيولوجي"], ["وظيفة الجهاز اللمفاوي", "إرجاع السوائل للدم والمناعة وامتصاص الدهون من الأمعاء", "فسيولوجي"], ["Beta-lactams (البنسلينات والسيفالوسبورينات)", "مضادات حيوية بتمنع بناء جدار الخلية البكتيرية. الحساسية للبنسلين مهمة قبل أي وصف", "أدوية"], ["Macrolides (مثل azithromycin)", "مضادات حيوية بتثبط تصنيع البروتين في البكتيريا (ريبوسوم 50S)", "أدوية"], ["Fluoroquinolones (مثل ciprofloxacin)", "مضادات حيوية بتثبط إنزيم DNA gyrase، ومعروف عنها التهاب الأوتار", "أدوية"], ["Aminoglycosides (مثل gentamicin)", "مضادات حيوية ليها سمية على الكلى والأذن", "أدوية"], ["Tetracyclines (مثل doxycycline)", "مضادات حيوية بتثبط ريبوسوم 30S، وبتتجنب في الحمل والأطفال الصغار", "أدوية"], ["Antibiotics vs antivirals", "المضاد الحيوي بيعالج البكتيريا بس، مش الفيروسات زي الإنفلونزا والبرد", "أدوية"], ["Paracetamol (acetaminophen)", "خافض حرارة ومسكن. الزيادة الكبيرة تضر الكبد", "أدوية"], ["NSAIDs (مثل ibuprofen)", "مسكنات ومضادات التهاب بتثبط COX، وممكن تسبب قرحة وتضر الكلى", "أدوية"], ["Aspirin", "بيمنع تجمع الصفائح بشكل دائم، وبيستخدم في الوقاية من الجلطات", "أدوية"], ["Opioids (مثل morphine)", "مسكنات قوية، آثارها: تثبيط تنفس وإمساك وإدمان", "أدوية"], ["ACE inhibitors (مثل enalapril)", "بتخفض الضغط، وعرضها الجانبي المعروف الكحة الجافة", "أدوية"], ["ARBs (مثل losartan)", "بتخفض الضغط، شبه ACE inhibitors لكن من غير الكحة غالبًا", "أدوية"], ["Beta-blockers (مثل bisoprolol)", "بتبطئ القلب وتخفض الضغط. بتتجنب في الربو الشديد", "أدوية"], ["Calcium channel blockers (مثل amlodipine)", "بتوسع الشرايين وبتخفض الضغط، وعرضها وذمة الكاحل", "أدوية"], ["Thiazide diuretics", "مدرات بول بتخفض الضغط، وممكن تقلل البوتاسيوم والصوديوم", "أدوية"], ["Loop diuretics (مثل furosemide)", "مدرات قوية تستخدم في فشل القلب والوذمة", "أدوية"], ["Statins (مثل atorvastatin)", "بتخفض الكوليسترول بتثبيط إنزيم HMG-CoA reductase", "أدوية"], ["Warfarin", "مضاد تجلط بالفم، ويتابع بتحليل INR، وبيتأثر بفيتامين K والأكل", "أدوية"], ["Heparin", "مضاد تجلط بالحقن بيتابع بتحليل aPTT", "أدوية"], ["Metformin", "دواء السكر الأول في النوع الثاني، بيقلل إنتاج الجلوكوز من الكبد", "أدوية"], ["Sulfonylureas (مثل gliclazide)", "بتنشط البنكرياس لإفراز الإنسولين، وخطرها هبوط السكر", "أدوية"], ["Insulin", "هرمون لازم في النوع الأول، وخطره الأهم هبوط السكر", "أدوية"], ["SGLT2 inhibitors", "بتخلي الكلى تطرد الجلوكوز في البول", "أدوية"], ["Proton pump inhibitors (مثل omeprazole)", "بتقلل حمض المعدة بشكل قوي، وتستخدم في الارتجاع والقرحة", "أدوية"], ["Antacids", "بتعادل حمض المعدة بشكل سريع ومؤقت", "أدوية"], ["Salbutamol", "موسع شعب سريع المفعول لنوبة الربو", "أدوية"], ["Inhaled corticosteroids", "بتقلل التهاب الشعب في الربو للوقاية", "أدوية"], ["Antihistamines", "بتعالج الحساسية بحجب مستقبلات الهستامين، والقديمة منها بتسبب نعاس", "أدوية"], ["Corticosteroids (مثل prednisolone)", "مضادات التهاب قوية، والاستخدام الطويل ليه أعراض: هشاشة عظام وسكر وضغط", "أدوية"], ["SSRIs (مثل sertraline)", "مضادات اكتئاب بتزود السيروتونين، وبتاخد أسابيع لتبان", "أدوية"], ["Benzodiazepines (مثل diazepam)", "مهدئات بتعمل اعتماد، وبتتوقف تدريجيًا", "أدوية"], ["Antipsychotics", "بتعالج الذهان بحجب الدوبامين، وبعضها بيزود الوزن والسكر", "أدوية"], ["Levodopa", "بيتحول لدوبامين في المخ، وبيستخدم في باركنسون", "أدوية"], ["Antiepileptics", "بتقلل نوبات الصرع بتقليل النشاط الكهربي الزائد للخلايا العصبية", "أدوية"], ["Levothyroxine", "بديل هرمون الدرقية في قصور الغدة الدرقية", "أدوية"], ["Oral contraceptives", "بتمنع التبويض، ولها مخاطر زي الجلطات عند بعض النساء", "أدوية"], ["Vaccines", "بتدرب الجهاز المناعي من غير ما تسبب المرض نفسه", "أدوية"], ["Antifungals (مثل fluconazole)", "بتعالج الفطريات بتثبيط تصنيع الإرجوستيرول", "أدوية"], ["Antimalarials", "بتعالج الملاريا، والاختيار بيعتمد على نوع الطفيل والمنطقة", "أدوية"], ["Antiplatelets (مثل clopidogrel)", "بتمنع التصاق الصفائح، وبتقلل خطر الجلطات الشريانية", "أدوية"], ["Antidote: paracetamol", "N-acetylcysteine (NAC) لعلاج التسمم بالباراسيتامول", "أدوية"], ["Antidote: opioids", "naloxone بيعكس تأثير الأفيونات", "أدوية"], ["Antidote: warfarin", "فيتامين K وبلازما أو مركبات عوامل التجلط في النزيف الشديد", "أدوية"], ["Antidote: heparin", "protamine sulfate", "أدوية"], ["Antidote: benzodiazepines", "flumazenil", "أدوية"], ["Therapeutic window", "المدى بين الجرعة الفعالة والجرعة السامة. الضيق منه يحتاج متابعة", "أدوية"], ["Half-life", "الوقت اللي بيقل فيه تركيز الدواء في الدم للنصف", "أدوية"], ["First-pass metabolism", "الدواء المأخوذ بالفم بيتأيض في الكبد قبل ما يوصل للدم، فبيقل تأثيره", "أدوية"], ["Adverse drug reaction vs side effect", "الأثر الجانبي متوقع ومعروف، والتفاعل الضار أوسع ويشمل الحساسية والسمية", "أدوية"], ["Drug allergy", "رد فعل مناعي لدواء، وأخطره الصدمة التحسسية (anaphylaxis)", "أدوية"], ["Triad of diabetes symptoms", "كثرة التبول والعطش والجوع، مع نزول وزن في النوع الأول", "أمراض"], ["DKA", "حموضة كيتونية سكرية: سكر عالي وكيتونات وحموضة، وغالبًا في النوع الأول", "أمراض"], ["Hypoglycemia", "هبوط سكر الدم: رعشة وعرق وجوع وتشوش، ويحتاج علاج سريع", "أمراض"], ["Hypertension definition", "ارتفاع الضغط المزمن، وبتتحدد بقياسات متكررة حسب الإرشادات", "أمراض"], ["Myocardial infarction", "جلطة القلب: انسداد شريان تاجي، ألم صدر ضاغط وعرق وضيق نفس", "أمراض"], ["Angina", "ألم صدر من نقص مؤقت لتروية القلب، وبيزيد بالمجهود", "أمراض"], ["Heart failure", "القلب مش بيضخ كفاية: ضيق نفس وتورم الساقين وإرهاق", "أمراض"], ["Atrial fibrillation", "عدم انتظام نبض من الأذينين، وخطره جلطات وسكتة", "أمراض"], ["Stroke", "سكتة دماغية: ضعف مفاجئ بجانب واحد أو اضطراب كلام أو رؤية", "أمراض"], ["FAST في السكتة", "Face وجه مائل، Arm ذراع ضعيفة، Speech كلام، Time وقت يستلزم طوارئ فورًا", "أمراض"], ["Deep vein thrombosis", "جلطة في أوردة الساق: تورم وألم وسخونة في ساق واحدة", "أمراض"], ["Pulmonary embolism", "جلطة في الشريان الرئوي: ضيق نفس مفاجئ وألم صدر عند التنفس", "أمراض"], ["Asthma", "التهاب مزمن بالشعب مع نوبات صفير وضيق نفس بتتحسن بموسع الشعب", "أمراض"], ["COPD", "انسداد رئوي مزمن، أغلب سببه التدخين", "أمراض"], ["Pneumonia", "التهاب رئوي: حمى وكحة وبلغم وضيق نفس", "أمراض"], ["Tuberculosis", "عدوى بكتيرية رئوية غالبًا: كحة مزمنة وعرق ليلي ونزول وزن", "أمراض"], ["Pneumothorax", "هواء في الحيز الجنبي: ألم مفاجئ وضيق نفس وهبوط صوت التنفس", "أمراض"], ["Peptic ulcer", "قرحة المعدة أو الاثني عشر، من H. pylori أو مسكنات NSAIDs", "أمراض"], ["GERD", "ارتجاع المريء: حرقان بالصدر وطعم حمضي", "أمراض"], ["Appendicitis", "التهاب الزائدة: ألم يبدأ حول السرة وينتقل للجهة اليمنى السفلية", "أمراض"], ["Cholecystitis", "التهاب المرارة، غالبًا بحصوات: ألم أعلى يمين البطن مع حمى", "أمراض"], ["Cirrhosis", "تليف الكبد المزمن: استسقاء وصفرة ودوالي المريء", "أمراض"], ["Hepatitis B and C", "التهاب كبدي فيروسي ممكن يتحول لمزمن ويسبب تليف وسرطان", "أمراض"], ["Hepatitis A", "عدوى فيروسية بتنتقل بالأكل والمياه الملوثة، وبتشفى غالبًا", "أمراض"], ["Crohn vs ulcerative colitis", "كرون ممكن يصيب أي جزء من الهضمي بعمق الجدار، والقولون التقرحي القولون بس والطبقة السطحية", "أمراض"], ["IBS", "متلازمة القولون العصبي: ألم وتغير في الإخراج من غير سبب عضوي واضح", "أمراض"], ["Celiac disease", "حساسية للجلوتين بتتلف الأمعاء الدقيقة", "أمراض"], ["Urinary tract infection", "التهاب المسالك: حرقان وتكرار تبول، وممكن يوصل للكلى", "أمراض"], ["Kidney stones", "حصوات الكلى: ألم مغص شديد من الخاصرة للأربية ودم في البول", "أمراض"], ["Chronic kidney disease", "تدهور تدريجي في وظيفة الكلى أكتر من 3 شهور، وأشهر أسبابه السكر والضغط", "أمراض"], ["Nephrotic syndrome", "زلال كتير في البول وانخفاض الزلال في الدم ووذمة", "أمراض"], ["Hypothyroidism", "قصور الدرقية: تعب وبرودة وزيادة وزن وإمساك", "أمراض"], ["Hyperthyroidism", "زيادة نشاط الدرقية: نزول وزن وخفقان وعرق وعصبية", "أمراض"], ["Cushing syndrome", "زيادة الكورتيزول: وجه مستدير وسمنة جذع وخطوط حمراء بالبطن", "أمراض"], ["Addison disease", "قصور الغدة الكظرية: إرهاق وهبوط ضغط وتصبغ جلدي", "أمراض"], ["Iron-deficiency anemia", "أنيميا من نقص الحديد، كرات صغيرة وباهتة (microcytic hypochromic)", "أمراض"], ["Vitamin B12 deficiency anemia", "كرات كبيرة (macrocytic) وممكن تسبب أعراض عصبية", "أمراض"], ["Sickle cell disease", "مرض وراثي بيخلي كرات الدم منجلية فتسد الأوعية وتسبب أزمات ألم", "أمراض"], ["Thalassemia", "مرض وراثي بيقلل تصنيع سلاسل الهيموجلوبين", "أمراض"], ["Leukemia", "سرطان خلايا الدم البيضاء في النخاع العظمي", "أمراض"], ["Lymphoma", "سرطان الجهاز اللمفاوي، من أعراضه تضخم عقد وعرق ليلي ونزول وزن", "أمراض"], ["Rheumatoid arthritis", "مرض مناعي ذاتي بيصيب مفاصل صغيرة متماثلة مع تيبس صباحي طويل", "أمراض"], ["Osteoarthritis", "تآكل غضروف المفصل مع السن، وألم بيزيد بالحركة", "أمراض"], ["Gout", "ألم مفصلي حاد (غالبًا إصبع القدم الكبير) من ترسب بللورات اليوريك", "أمراض"], ["SLE (الذئبة)", "مرض مناعي ذاتي متعدد الأجهزة، منه طفح الفراشة على الوجه", "أمراض"], ["Osteoporosis", "هشاشة عظام بتزود خطر الكسور، وأكتر عند النساء بعد انقطاع الطمث", "أمراض"], ["Epilepsy", "نوبات متكررة من نشاط كهربي مفرط في المخ", "أمراض"], ["Migraine", "صداع نابض غالبًا بجانب واحد مع غثيان وحساسية للضوء", "أمراض"], ["Meningitis", "التهاب أغشية المخ: صداع وحمى وتيبس رقبة", "أمراض"], ["Parkinson disease", "رعشة راحة وبطء حركة وتيبس من نقص الدوبامين", "أمراض"], ["Multiple sclerosis", "مرض مناعي بيتلف الميالين في الجهاز العصبي المركزي", "أمراض"], ["Alzheimer disease", "أشهر أسباب الخرف: فقدان ذاكرة تدريجي وتراجع الوظائف", "أمراض"], ["Depression", "مزاج منخفض وفقدان اهتمام أسبوعين أو أكتر مع تأثير على الحياة", "أمراض"], ["Schizophrenia", "اضطراب ذهاني: هلاوس وضلالات وتفكك في التفكير", "أمراض"], ["Preeclampsia", "ارتفاع ضغط وزلال بالبول بعد الأسبوع 20 من الحمل", "أمراض"], ["Gestational diabetes", "سكر يظهر أول مرة أثناء الحمل", "أمراض"], ["Ectopic pregnancy", "حمل خارج الرحم، غالبًا بقناة فالوب، وبيسبب ألم ونزيف وطوارئ", "أمراض"], ["Polycystic ovary syndrome", "اضطراب دورة وزيادة هرمونات ذكورية ومقاومة إنسولين", "أمراض"], ["Benign prostatic hyperplasia", "تضخم البروستاتا الحميد: ضعف تدفق البول وتكرار التبول", "أمراض"], ["Cataract", "عتامة عدسة العين وتدهور الرؤية تدريجيًا", "أمراض"], ["Glaucoma", "ضغط عين عالي بيضر العصب البصري، وبيبدأ بفقد المجال الجانبي", "أمراض"], ["Otitis media", "التهاب الأذن الوسطى: ألم وحمى، شائع في الأطفال", "أمراض"], ["Eczema", "التهاب جلدي مزمن بحكة وجفاف واحمرار", "أمراض"], ["Psoriasis", "مرض مناعي جلدي بلويحات حمراء بقشور فضية", "أمراض"], ["Melanoma", "سرطان الخلايا الصبغية بالجلد، أخطر سرطانات الجلد (ABCDE)", "أمراض"], ["Anaphylaxis", "رد فعل تحسسي شديد: هبوط ضغط وصفير وتورم، طوارئ فورية", "أمراض"], ["Sepsis", "استجابة جسم خطيرة لعدوى ممكن تسبب فشل أعضاء", "أمراض"], ["Gram-positive vs Gram-negative", "الموجبة بتصبغ بنفسجي بجدار سميك، والسالبة وردي بجدار رفيع وغشاء خارجي", "ميكروبيولوجي"], ["Staphylococcus aureus", "كروية عنقودية، سبب خراريج وتسمم غذائي، ومنها نوع مقاوم MRSA", "ميكروبيولوجي"], ["Streptococcus pyogenes", "سبب التهاب اللوز واللوزتين، ومضاعفاته الحمى الروماتيزمية", "ميكروبيولوجي"], ["Streptococcus pneumoniae", "أشهر سبب للالتهاب الرئوي المكتسب من المجتمع", "ميكروبيولوجي"], ["Escherichia coli", "أشهر سبب لالتهاب المسالك البولية", "ميكروبيولوجي"], ["Helicobacter pylori", "بكتيريا بتسبب قرحة المعدة وبتتعالج بعدة أدوية مع بعض", "ميكروبيولوجي"], ["Salmonella", "بكتيريا مرتبطة بالتسمم الغذائي والتايفويد", "ميكروبيولوجي"], ["Clostridium difficile", "إسهال بعد مضادات حيوية بسبب اختلال بكتيريا الأمعاء", "ميكروبيولوجي"], ["Mycobacterium tuberculosis", "بكتيريا بطيئة النمو بتتلون بصبغة ZN (acid-fast)", "ميكروبيولوجي"], ["Plasmodium", "طفيل الملاريا، بينتقل بلدغة بعوضة الأنوفيليس", "ميكروبيولوجي"], ["Schistosoma", "طفيل البلهارسيا، بينتقل من مياه ملوثة وبتأثر على الكبد والمثانة", "ميكروبيولوجي"], ["Candida", "فطر بيسبب مونيليا الفم والمهبل، وبيزيد مع المضادات والسكر", "ميكروبيولوجي"], ["HIV", "فيروس بيهاجم خلايا CD4، ويؤدي للإيدز لو ما اتعالجش", "ميكروبيولوجي"], ["Influenza", "فيروس يسبب حمى وآلام جسم وكحة، وفي لقاح سنوي", "ميكروبيولوجي"], ["SARS-CoV-2", "الفيروس المسبب لـ COVID-19", "ميكروبيولوجي"], ["Herpes simplex", "فيروس بيسبب حويصلات بالشفة أو الأعضاء، وبيفضل كامن", "ميكروبيولوجي"], ["Varicella-zoster", "بيسبب الجديري المائي، وبعدين الحزام الناري لو رجع للنشاط", "ميكروبيولوجي"], ["Hepatitis B transmission", "بالدم وسوائل الجسم والأم للجنين، ولها لقاح", "ميكروبيولوجي"], ["Sterilization vs disinfection", "التعقيم بيقتل كل الأحياء بما فيها الجراثيم المتبوغة، والتطهير بيقلل الميكروبات", "ميكروبيولوجي"], ["Antibiotic resistance", "مقاومة البكتيريا للمضاد بسبب الاستخدام الخاطئ أو غير الكامل", "ميكروبيولوجي"], ["Hand hygiene", "أهم وسيلة بسيطة للوقاية من انتقال العدوى بالمستشفى", "ميكروبيولوجي"], ["Normal sodium", "حوالي 135 إلى 145 mmol/L", "تحاليل"], ["Normal potassium", "حوالي 3.5 إلى 5.0 mmol/L", "تحاليل"], ["Hyperkalemia danger", "ارتفاع البوتاسيوم ممكن يسبب اضطراب خطير في نظم القلب", "تحاليل"], ["Normal fasting glucose", "70 إلى 99 mg/dL", "تحاليل"], ["HbA1c", "متوسط السكر خلال حوالي 3 شهور", "تحاليل"], ["Normal creatinine", "حوالي 0.6 إلى 1.3 mg/dL حسب النوع والمعمل", "تحاليل"], ["ALT و AST", "إنزيمات كبد بترتفع مع تلف خلايا الكبد، وALT أخص للكبد", "تحاليل"], ["Bilirubin", "ناتج تكسير الهيموجلوبين، وارتفاعه بيسبب اليرقان", "تحاليل"], ["Albumin", "بروتين الدم الرئيسي من الكبد، بيقل في أمراض الكبد والكلى وسوء التغذية", "تحاليل"], ["INR", "بيقيس تجلط الدم الخارجي ويتابع بيه علاج الوارفارين", "تحاليل"], ["Troponin", "إنزيم بيرتفع في تلف عضلة القلب، وعلامة مهمة لجلطة القلب", "تحاليل"], ["CRP و ESR", "مؤشرات التهاب عامة، مش بتحدد السبب", "تحاليل"], ["Normal hemoglobin", "حوالي 13.5 إلى 17.5 للرجال و12 إلى 15.5 للنساء g/dL", "تحاليل"], ["Leukocytosis", "زيادة كرات الدم البيضاء، شائعة في العدوى", "تحاليل"], ["Thrombocytopenia", "نقص الصفائح الدموية، وبيزود خطر النزيف", "تحاليل"], ["MCV منخفض", "كرات صغيرة (microcytic) زي نقص الحديد والثلاسيميا", "تحاليل"], ["MCV مرتفع", "كرات كبيرة (macrocytic) زي نقص B12 وحمض الفوليك", "تحاليل"], ["TSH مرتفع", "غالبًا قصور في الغدة الدرقية الأولي", "تحاليل"], ["TSH منخفض", "غالبًا زيادة نشاط الدرقية", "تحاليل"], ["Urinalysis: protein", "زلال في البول ممكن يدل على مرض كلوي", "تحاليل"], ["ABG: pH أقل من 7.35", "حموضة (acidosis)", "تحاليل"], ["ABG: pH أعلى من 7.45", "قلوية (alkalosis)", "تحاليل"], ["Metabolic acidosis", "انخفاض HCO3 مع حموضة، زي DKA وفشل الكلى", "تحاليل"], ["Respiratory acidosis", "ارتفاع PaCO2 من ضعف التنفس، زي COPD الشديد", "تحاليل"], ["Primary survey ABCDE", "مجرى الهواء، التنفس، الدورة الدموية، الإعاقة العصبية، والتعرض والفحص الكامل", "إسعاف"], ["ABC في الإسعاف", "Airway مجرى الهواء، Breathing التنفس، Circulation الدورة", "إسعاف"], ["CPR للبالغ", "ضغطات صدر قوية وسريعة بمعدل حوالي 100 إلى 120 في الدقيقة وعمق حوالي 5 إلى 6 سم", "إسعاف"], ["AED", "جهاز بيحلل نظم القلب ويصعق عند الحاجة، وبيتكلم بخطوات صوتية", "إسعاف"], ["Recovery position", "وضع الإفاقة لشخص فاقد الوعي بيتنفس، عشان يحمي المجرى", "إسعاف"], ["نزيف خارجي", "ضغط مباشر على الجرح بقطعة نظيفة ورفع الطرف وطلب إسعاف لو شديد", "إسعاف"], ["الحروق البسيطة", "تبريد بمياه جارية فاترة حوالي 20 دقيقة، من غير ثلج أو معجون", "إسعاف"], ["الاختناق بجسم غريب", "تشجيع الكحة، وبعدين ضربات على الظهر وضغطات بطن (هايمليك) للشخص الواعي", "إسعاف"], ["Shock", "فشل في تروية الأنسجة: هبوط ضغط وبرودة وسرعة نبض، يحتاج طوارئ", "إسعاف"], ["Glasgow Coma Scale", "درجة من 3 إلى 15 بتقيم الوعي حسب العين والكلام والحركة", "إسعاف"], ["Triage", "ترتيب المصابين حسب شدة الحالة وعاجليتها", "إسعاف"], ["لدغة الثعبان", "تهدئة وتثبيت الطرف وإسعاف فورًا، ومن غير شفط أو قطع", "إسعاف"], ["ضربة الشمس", "حرارة عالية جدًا مع تشوش، طوارئ، ويبدأ التبريد فورًا", "إسعاف"], ["الصدمة التحسسية", "طوارئ فورية. الأدرينالين العضلي هو العلاج الأساسي بإشراف طبي", "إسعاف"], ["الكسر المشتبه", "تثبيت الطرف وعدم تحريكه ونقل لطوارئ", "إسعاف"]];
  function flashcards(root) {
    const cats = ['الكل'].concat(TERMS.map(x => x[2]).filter((c, k, arr) => arr.indexOf(c) === k));
    root.appendChild(el(`<div>
      <div class="field-row"><select class="inp fc-cat" aria-label="القسم">${cats.map(c => `<option value="${c}">${c}${c === 'الكل' ? ' (' + TERMS.length + ')' : ' (' + TERMS.filter(x => x[2] === c).length + ')'}</option>`).join('')}</select></div>
      <div class="out fc" style="cursor:pointer;min-height:96px;display:flex;align-items:center;justify-content:center;text-align:center;flex-direction:column" tabindex="0" role="button" aria-label="اقلب الكارت"></div>
      <p class="hint fc-n"></p>
      <div class="field-row">
        <button class="btn ghost prev">السابق</button>
        <button class="btn flip">اقلب</button>
        <button class="btn ghost next">التالي</button>
        <button class="btn ghost shuf">ترتيب عشوائي</button>
      </div>
      ${NOTE('كروت للمراجعة والحفظ: مصطلحات، تشريح، فسيولوجي، أدوية (فئات وليس جرعات)، أمراض، ميكروبيولوجي، تحاليل، إسعاف. للتعلم فقط ومش بديل عن المراجع والدكتور.')}
    </div>`));
    let list = [], i = 0, back = false;
    const card = root.querySelector('.fc'), n = root.querySelector('.fc-n'), sel = root.querySelector('.fc-cat');
    const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    function pick() { list = TERMS.filter(x => sel.value === 'الكل' || x[2] === sel.value); i = 0; back = false; show(); }
    function show() {
      const t = list[i];
      card.innerHTML = back ? `<span style="font-size:15px">${esc(t[1])}</span>` : `<small style="opacity:.6;margin-bottom:6px">${esc(t[2])}</small><span dir="auto" style="font-size:${/^[\x00-\x7F]+$/.test(t[0]) ? 24 : 19}px">${esc(t[0])}</span>`;
      n.textContent = `${i + 1} / ${list.length} · ${back ? 'المعنى' : 'اضغط لقلب الكارت'}`;
    }
    const go = (d) => { i = (i + d + list.length) % list.length; back = false; show(); };
    const flip = () => { back = !back; show(); };
    sel.addEventListener('change', pick);
    card.addEventListener('click', flip);
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
    root.querySelector('.flip').addEventListener('click', flip);
    root.querySelector('.next').addEventListener('click', () => go(1));
    root.querySelector('.prev').addEventListener('click', () => go(-1));
    root.querySelector('.shuf').addEventListener('click', () => {
      for (let k = list.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [list[k], list[j]] = [list[j], list[k]]; }
      i = 0; back = false; show();
    });
    pick();
  }
  const QUIZ = [["إيه معنى اللاحقة -itis؟", ["التهاب", "ورم", "استئصال", "ألم"], 0, "عام"], ["إيه معنى اللاحقة -ectomy؟", ["فحص بالمنظار", "استئصال بالجراحة", "إصلاح", "تضخم"], 1, "عام"], ["إيه معنى -oma؟", ["ورم", "نقص", "ألم", "سيلان"], 0, "عام"], ["bradycardia معناها؟", ["سرعة ضربات القلب", "بطء ضربات القلب", "ألم في القلب", "تضخم القلب"], 1, "عام"], ["hepato- بتشير لإيه؟", ["الكلى", "الرئة", "الكبد", "المعدة"], 2, "عام"], ["nephro- بتشير لإيه؟", ["الكلى", "الأعصاب", "العظم", "الجلد"], 0, "عام"], ["hematuria معناها؟", ["دم في البول", "سكر في الدم", "ألم في الكلى", "نقص كرات الدم"], 0, "عام"], ["-penia معناها؟", ["زيادة", "نقص", "تضخم", "التهاب"], 1, "عام"], ["-megaly معناها؟", ["تضخم", "ألم", "ورم", "شق جراحي"], 0, "عام"], ["dyspnea معناها؟", ["سرعة التنفس", "صعوبة التنفس", "سعال", "توقف القلب"], 1, "عام"], ["أكبر عظمة في جسم الإنسان؟", ["الفخذ (Femur)", "الظنبوب (Tibia)", "العضد (Humerus)", "الحوض"], 0, "عام"], ["كام حجرة في قلب الإنسان؟", ["٢", "٣", "٤", "٦"], 2, "عام"], ["العضو اللي بيتبادل فيه الأكسجين مع الدم؟", ["الكبد", "الحويصلات الهوائية في الرئة", "الطحال", "البنكرياس"], 1, "عام"], ["الخلية العصبية اسمها؟", ["Neuron", "Osteocyte", "Hepatocyte", "Erythrocyte"], 0, "عام"], ["Erythrocytes هي؟", ["كرات الدم الحمراء", "كرات الدم البيضاء", "الصفائح الدموية", "خلايا الكبد"], 0, "عام"], ["الصفائح الدموية (Platelets) وظيفتها الأساسية؟", ["نقل الأكسجين", "تجلط الدم", "مناعة", "هضم"], 1, "عام"], ["الأنسولين بيتفرز من؟", ["الكبد", "البنكرياس", "الغدة الدرقية", "الكلى"], 1, "عام"], ["الكلى وظيفتها الأساسية؟", ["ترشيح الدم وتكوين البول", "تصنيع الصفراء", "تخزين الدم", "إنتاج الأنسولين"], 0, "عام"], ["Anterior معناها؟", ["خلفي", "أمامي", "علوي", "جانبي"], 1, "عام"], ["hypo- معناها؟", ["زيادة", "نقص أو تحت", "بين", "حوالين"], 1, "عام"], ["إيه معنى اللاحقة -penia؟", ["نقص", "زيادة", "التهاب", "ورم"], 0, "مصطلحات"], ["إيه معنى hyper-؟", ["زيادة", "نقص", "بين", "حوالين"], 0, "مصطلحات"], ["إيه معنى brady-؟", ["بطء", "سرعة", "نقص", "ألم"], 0, "مصطلحات"], ["إيه معنى tachy-؟", ["سرعة", "بطء", "تضخم", "ضعف"], 0, "مصطلحات"], ["إيه معنى -megaly؟", ["تضخم", "استئصال", "نزيف", "فحص بالمنظار"], 0, "مصطلحات"], ["إيه معنى -plegia؟", ["شلل", "ضعف جزئي", "ألم", "تصلب"], 0, "مصطلحات"], ["إيه معنى -rrhagia؟", ["نزيف غزير", "سيلان مخاط", "تحلل", "ثقب"], 0, "مصطلحات"], ["إيه معنى -centesis؟", ["بزل بإبرة لسحب سائل", "خياطة", "تثبيت جراحي", "استئصال"], 0, "مصطلحات"], ["إيه معنى -pexy؟", ["تثبيت جراحي", "فتح جراحي", "إصلاح", "فحص"], 0, "مصطلحات"], ["إيه معنى -lysis؟", ["تحلل أو تكسير", "تكوين", "تضخم", "تصلب"], 0, "مصطلحات"], ["إيه معنى -uria؟", ["وجود في البول", "وجود في الدم", "ألم", "نقص"], 0, "مصطلحات"], ["إيه معنى hepat(o)-؟", ["الكبد", "الكلى", "الرئة", "المعدة"], 0, "مصطلحات"], ["إيه معنى nephr(o)-؟", ["الكلى", "الكبد", "القلب", "المثانة"], 0, "مصطلحات"], ["إيه معنى gastr(o)-؟", ["المعدة", "الأمعاء", "الكبد", "المريء"], 0, "مصطلحات"], ["إيه معنى neur(o)-؟", ["الأعصاب", "العضلات", "العظام", "الجلد"], 0, "مصطلحات"], ["إيه معنى myo-؟", ["العضلة", "العظم", "المفصل", "الجلد"], 0, "مصطلحات"], ["إيه معنى arthr(o)-؟", ["المفصل", "العظم", "العضلة", "الوتر"], 0, "مصطلحات"], ["إيه معنى derm(a)-؟", ["الجلد", "الشعر", "الأظافر", "العين"], 0, "مصطلحات"], ["إيه معنى hemat(o)-؟", ["الدم", "البول", "الكبد", "اللمف"], 0, "مصطلحات"], ["إيه معنى ophthalm(o)-؟", ["العين", "الأذن", "الأنف", "الحنجرة"], 0, "مصطلحات"], ["إيه معنى dysphagia؟", ["صعوبة البلع", "ألم البلع", "قيء", "إسهال"], 0, "مصطلحات"], ["إيه معنى hematemesis؟", ["قيء دم", "كحة بدم", "دم في البول", "دم في البراز"], 0, "مصطلحات"], ["إيه معنى hemoptysis؟", ["كحة بدم", "قيء دم", "نزيف أنف", "دم في البول"], 0, "مصطلحات"], ["إيه معنى melena؟", ["براز أسود قطراني", "دم أحمر طازج في البراز", "إسهال مائي", "إمساك"], 0, "مصطلحات"], ["إيه معنى dysuria؟", ["ألم أو حرقان عند التبول", "كثرة التبول", "انعدام البول", "دم في البول"], 0, "مصطلحات"], ["إيه معنى oliguria؟", ["قلة كمية البول", "زيادة كمية البول", "دم في البول", "حرقان بالبول"], 0, "مصطلحات"], ["إيه معنى polyuria؟", ["كثرة كمية البول", "قلة البول", "ألم البول", "بول معتم"], 0, "مصطلحات"], ["إيه معنى syncope؟", ["إغماء", "دوار", "صداع", "تشنج"], 0, "مصطلحات"], ["إيه معنى cyanosis؟", ["زرقة الجلد", "اصفرار", "احمرار", "شحوب"], 0, "مصطلحات"], ["إيه معنى jaundice؟", ["اصفرار الجلد والعين", "زرقة", "شحوب", "احمرار"], 0, "مصطلحات"], ["إيه معنى ascites؟", ["تجمع سوائل في تجويف البطن", "تضخم الكبد", "وذمة الساق", "سوائل بالصدر"], 0, "مصطلحات"], ["إيه معنى idiopathic؟", ["مجهول السبب", "ناتج عن علاج", "وراثي", "معدي"], 0, "مصطلحات"], ["إيه معنى iatrogenic؟", ["ناتج عن تدخل طبي", "مجهول السبب", "وراثي", "مكتسب من العدوى"], 0, "مصطلحات"], ["إيه معنى benign؟", ["حميد", "خبيث", "منتشر", "التهابي"], 0, "مصطلحات"], ["إيه معنى metastasis؟", ["انتشار الورم لأعضاء بعيدة", "نمو الورم محليًا", "اختفاء الورم", "تضخم عقد"], 0, "مصطلحات"], ["إيه الفرق بين sign وsymptom؟", ["sign يلاحظه الدكتور وsymptom يحس بيه المريض", "عكس كده", "مفيش فرق", "sign للأطفال بس"], 0, "مصطلحات"], ["إيه معنى NPO؟", ["ممنوع أكل وشرب", "يؤخذ مرتين", "يؤخذ عند الحاجة", "يؤخذ قبل الأكل"], 0, "مصطلحات"], ["إيه معنى PRN؟", ["عند الحاجة", "يوميًا", "قبل النوم", "مرتين يوميًا"], 0, "مصطلحات"], ["إيه معنى acute؟", ["حاد وسريع البداية", "مزمن", "متكرر", "خفيف"], 0, "مصطلحات"], ["إيه معنى prognosis؟", ["توقع مسار المرض", "سبب المرض", "طريقة العلاج", "أعراض المرض"], 0, "مصطلحات"], ["إيه معنى etiology؟", ["سبب المرض", "توقع النتيجة", "العلاج", "الفحص"], 0, "مصطلحات"], ["إيه معنى prophylaxis؟", ["وقاية قبل حدوث المرض", "علاج بعد المرض", "فحص", "تشخيص"], 0, "مصطلحات"], ["إيه معنى infarction؟", ["موت نسيج من انقطاع الدم", "التهاب", "نزيف", "تضخم"], 0, "مصطلحات"], ["إيه معنى edema؟", ["تجمع سوائل في الأنسجة", "نقص سوائل", "نزيف", "ورم"], 0, "مصطلحات"], ["كام عدد عظام الهيكل العظمي للبالغ؟", ["206", "180", "250", "300"], 0, "تشريح"], ["إيه أطول عظمة في الجسم؟", ["الفخذ", "القصبة", "العضد", "الحوض"], 0, "تشريح"], ["إيه أصغر عظمة في الجسم؟", ["الركاب في الأذن الوسطى", "المطرقة", "عظم اللامي", "عظمة الأصبع"], 0, "تشريح"], ["عظام الأذن الوسطى كام؟", ["3", "2", "4", "5"], 0, "تشريح"], ["عظمتا الساعد؟", ["الكعبرة والزند", "القصبة والشظية", "العضد والترقوة", "الفخذ والرضفة"], 0, "تشريح"], ["عظمتا الساق؟", ["القصبة والشظية", "الكعبرة والزند", "الفخذ والعضد", "الحوض والعجز"], 0, "تشريح"], ["كام عدد الفقرات الرقبية؟", ["7", "5", "12", "9"], 0, "تشريح"], ["كام عدد الفقرات الصدرية؟", ["12", "7", "5", "9"], 0, "تشريح"], ["كام عدد الفقرات القطنية؟", ["5", "7", "12", "4"], 0, "تشريح"], ["كام زوج ضلوع في الجسم؟", ["12", "10", "14", "8"], 0, "تشريح"], ["كام حجرة في القلب؟", ["4", "2", "3", "6"], 0, "تشريح"], ["الصمام بين الأذين والبطين الأيسر؟", ["التاجي (mitral)", "ثلاثي الشرفات", "الأورطي", "الرئوي"], 0, "تشريح"], ["الصمام بين الأذين والبطين الأيمن؟", ["ثلاثي الشرفات", "التاجي", "الأورطي", "الرئوي"], 0, "تشريح"], ["الشريان اللي بيحمل دم غير مؤكسج من القلب؟", ["الشريان الرئوي", "الأورطي", "التاجي", "السباتي"], 0, "تشريح"], ["الأوردة الرئوية بتحمل؟", ["دم مؤكسج للأذين الأيسر", "دم غير مؤكسج للرئة", "دم للكلى", "دم للكبد"], 0, "تشريح"], ["كام فص في الرئة اليمنى؟", ["3", "2", "4", "5"], 0, "تشريح"], ["كام فص في الرئة اليسرى؟", ["2", "3", "4", "1"], 0, "تشريح"], ["العضلة الرئيسية في التنفس؟", ["الحجاب الحاجز", "العضلة الصدرية", "العضلة المائلة", "عضلة البطن"], 0, "تشريح"], ["أجزاء الأمعاء الدقيقة بالترتيب؟", ["اثني عشر ثم صائم ثم لفائفي", "لفائفي ثم صائم ثم اثني عشر", "صائم ثم لفائفي ثم أعور", "أعور ثم صائم ثم اثني عشر"], 0, "تشريح"], ["الكبد بيقع في؟", ["الربع العلوي الأيمن", "الربع العلوي الأيسر", "الربع السفلي الأيمن", "الربع السفلي الأيسر"], 0, "تشريح"], ["الطحال بيقع في؟", ["الجزء العلوي الأيسر", "الجزء العلوي الأيمن", "السفلي الأيمن", "السفلي الأيسر"], 0, "تشريح"], ["الزائدة الدودية متصلة بـ؟", ["الأعور", "المعدة", "الكبد", "الاثني عشر"], 0, "تشريح"], ["الوحدة الوظيفية للكلية؟", ["النيفرون", "الحويصلة", "الخلية العصبية", "الأنبوب الهضمي"], 0, "تشريح"], ["الأنبوب اللي بينقل البول من الكلية للمثانة؟", ["الحالب", "الإحليل", "القناة الصفراوية", "قناة البنكرياس"], 0, "تشريح"], ["فص المخ المسؤول عن الرؤية؟", ["القفوي", "الجبهي", "الجداري", "الصدغي"], 0, "تشريح"], ["فص المخ المسؤول أكتر عن التخطيط والقرار؟", ["الجبهي", "القفوي", "الصدغي", "المخيخ"], 0, "تشريح"], ["جزء المخ المسؤول عن التوازن وتناسق الحركة؟", ["المخيخ", "الفص الجبهي", "الفص القفوي", "النخامية"], 0, "تشريح"], ["عدد الأعصاب القحفية؟", ["12 زوج", "10 أزواج", "31 زوج", "8 أزواج"], 0, "تشريح"], ["العصب القحفي العاشر؟", ["الحائر (vagus)", "البصري", "الشمي", "الوجهي"], 0, "تشريح"], ["عدد أزواج الأعصاب الشوكية؟", ["31", "12", "24", "40"], 0, "تشريح"], ["الغدة اللي بتتحكم في معظم الغدد الصماء؟", ["النخامية", "الدرقية", "الكظرية", "الصنوبرية"], 0, "تشريح"], ["الغدة الكظرية موجودة؟", ["فوق الكلى", "تحت المعدة", "جنب الطحال", "في الرقبة"], 0, "تشريح"], ["الأوتار بتوصل بين؟", ["عضلة وعظمة", "عظمة وعظمة", "عضلتين", "جلد وعظمة"], 0, "تشريح"], ["الأربطة بتوصل بين؟", ["عظمة وعظمة", "عضلة وعظمة", "عضلة وجلد", "وريد وشريان"], 0, "تشريح"], ["القرنية هي؟", ["الطبقة الشفافة الأمامية للعين", "الطبقة الملونة", "الطبقة الحساسة للضوء", "عصب العين"], 0, "تشريح"], ["الشبكية فيها؟", ["المستقبلات الضوئية", "العدسة", "السائل الزجاجي", "القزحية"], 0, "تشريح"], ["القوقعة جزء من؟", ["الأذن الداخلية", "الأذن الوسطى", "الأذن الخارجية", "الأنف"], 0, "تشريح"], ["الغدة الصعترية بتنضّج؟", ["الخلايا التائية", "الخلايا البائية", "الصفائح", "كرات الدم الحمراء"], 0, "تشريح"], ["طبقات الجلد من الخارج للداخل؟", ["بشرة ثم أدمة ثم تحت الجلد", "أدمة ثم بشرة ثم تحت الجلد", "تحت الجلد ثم أدمة ثم بشرة", "بشرة ثم تحت الجلد ثم أدمة"], 0, "تشريح"], ["المرارة وظيفتها؟", ["تخزين وتركيز الصفراء", "تصنيع الصفراء", "هضم البروتين", "تصنيع الإنسولين"], 0, "تشريح"], ["القصبة الهوائية بتتفرع لـ؟", ["شعبتين رئيسيتين", "3 شعب", "حويصلات مباشرة", "شعبة واحدة"], 0, "تشريح"], ["وظيفة كرات الدم الحمراء؟", ["نقل الأكسجين", "الدفاع", "التجلط", "هضم الدهون"], 0, "فسيولوجي"], ["وظيفة الصفائح الدموية؟", ["المساعدة في التجلط", "نقل الأكسجين", "تصنيع الأجسام المضادة", "هضم الغذاء"], 0, "فسيولوجي"], ["عمر كرية الدم الحمراء تقريبًا؟", ["120 يوم", "7 أيام", "30 يوم", "10 سنين"], 0, "فسيولوجي"], ["مكان تصنيع خلايا الدم عند البالغ؟", ["النخاع العظمي", "الطحال", "الكبد", "الكلى"], 0, "فسيولوجي"], ["الهرمون اللي بيحفز تصنيع كرات الدم الحمراء؟", ["الإريثروبويتين", "الإنسولين", "الكورتيزول", "الجلوكاجون"], 0, "فسيولوجي"], ["مكان بدء الإشارة الكهربية للقلب؟", ["العقدة الجيبية الأذينية", "العقدة الأذينية البطينية", "حزمة هيس", "ألياف بركنجي"], 0, "فسيولوجي"], ["معدل النبض الطبيعي للبالغ؟", ["60 إلى 100", "30 إلى 50", "110 إلى 140", "150 أو أكتر"], 0, "فسيولوجي"], ["Cardiac output = ؟", ["حجم الضخة × معدل القلب", "الضغط × الوزن", "معدل القلب ÷ التنفس", "حجم الدم ÷ الوقت"], 0, "فسيولوجي"], ["Systole معناها؟", ["انقباض البطين", "انبساط البطين", "فتح الصمام التاجي", "امتلاء الأذين فقط"], 0, "فسيولوجي"], ["الصوت الأول للقلب سببه؟", ["قفل الصمام التاجي وثلاثي الشرفات", "قفل الصمام الأورطي", "فتح الصمام التاجي", "حركة الدم في الأورطي"], 0, "فسيولوجي"], ["الصوت الثاني للقلب سببه؟", ["قفل الصمام الأورطي والرئوي", "قفل الصمام التاجي", "امتلاء البطين", "انقباض الأذين"], 0, "فسيولوجي"], ["نظام الرينين أنجيوتنسين ألدوستيرون بيعمل إيه؟", ["بيرفع الضغط", "بيخفض الضغط", "بيخفض السكر", "بيرفع الحرارة"], 0, "فسيولوجي"], ["وظيفة ADH؟", ["زيادة امتصاص الماء في الكلى", "زيادة طرح الماء", "رفع السكر", "خفض الكالسيوم"], 0, "فسيولوجي"], ["وظيفة الألدوستيرون؟", ["احتباس الصوديوم وطرد البوتاسيوم", "طرد الصوديوم واحتباس البوتاسيوم", "رفع السكر", "تكسير الدهون"], 0, "فسيولوجي"], ["وظيفة الإنسولين؟", ["خفض سكر الدم", "رفع سكر الدم", "رفع الضغط", "زيادة الحرارة"], 0, "فسيولوجي"], ["وظيفة الجلوكاجون؟", ["رفع سكر الدم", "خفض سكر الدم", "خفض الضغط", "هضم الدهون"], 0, "فسيولوجي"], ["الكورتيزول بيتفرز من؟", ["قشرة الغدة الكظرية", "الغدة الدرقية", "البنكرياس", "المبيض"], 0, "فسيولوجي"], ["هرمونات الدرقية بتنظم؟", ["معدل الأيض", "ضغط الدم فقط", "نمو الشعر فقط", "التبويض فقط"], 0, "فسيولوجي"], ["منطقة المخ اللي بتنظم الحرارة؟", ["تحت المهاد (hypothalamus)", "المخيخ", "الفص القفوي", "النخاع المستطيل"], 0, "فسيولوجي"], ["الناقل العصبي عند الوصلة العصبية العضلية؟", ["الأسيتيل كولين", "الدوبامين", "السيروتونين", "الجابا"], 0, "فسيولوجي"], ["الناقل اللي بيقل في باركنسون؟", ["الدوبامين", "الأسيتيل كولين", "السيروتونين", "الأدرينالين"], 0, "فسيولوجي"], ["الجهاز الودي بيعمل إيه؟", ["يزود النبض والضغط ويجهز للمجهود", "يبطئ القلب ويزود الهضم", "يخفض الحرارة فقط", "ينظم النوم فقط"], 0, "فسيولوجي"], ["الجهاز نظير الودي بيعمل إيه؟", ["يبطئ القلب ويزود الهضم", "يزود النبض", "يوسع الحدقة", "يزود الأدرينالين"], 0, "فسيولوجي"], ["أين يحصل تبادل الغازات في الرئة؟", ["الحويصلات الهوائية", "القصبة", "الشعب الكبيرة", "الجنب"], 0, "فسيولوجي"], ["معدل التنفس الطبيعي للبالغ؟", ["12 إلى 20", "30 إلى 40", "5 إلى 8", "25 إلى 35"], 0, "فسيولوجي"], ["المنظم الأساسي للتنفس؟", ["مركز التنفس في جذع المخ", "الكلى", "المعدة", "الطحال"], 0, "فسيولوجي"], ["معدل الترشيح الكلوي الطبيعي تقريبًا؟", ["90 إلى 120 مل/د", "10 إلى 20", "500 إلى 600", "1 إلى 5"], 0, "فسيولوجي"], ["أين يحصل معظم امتصاص الغذاء؟", ["الأمعاء الدقيقة", "المعدة", "القولون", "المريء"], 0, "فسيولوجي"], ["إنزيم الأميليز بيهضم؟", ["النشويات", "البروتين", "الدهون", "الألياف"], 0, "فسيولوجي"], ["الليباز بيهضم؟", ["الدهون", "النشويات", "البروتين", "السكر"], 0, "فسيولوجي"], ["وظيفة الصفراء؟", ["المساعدة في هضم الدهون", "هضم البروتين", "هضم النشويات", "امتصاص الحديد"], 0, "فسيولوجي"], ["حمض المعدة HCl بيعمل إيه؟", ["يهضم البروتين ويقتل الجراثيم", "يهضم الدهون", "يهضم النشويات", "يعادل الصفراء"], 0, "فسيولوجي"], ["وظيفة الميالين؟", ["تسريع التوصيل العصبي", "تغذية الخلية العصبية", "إفراز الناقلات", "حماية العظام"], 0, "فسيولوجي"], ["مصدر الطاقة الأساسي للخلية؟", ["ATP", "DNA", "RNA", "الكولاجين"], 0, "فسيولوجي"], ["أيون انقباض العضلة؟", ["الكالسيوم", "الصوديوم فقط", "الحديد", "اليود"], 0, "فسيولوجي"], ["وظيفة الجلد الأساسية؟", ["حماية وتنظيم حرارة وإحساس", "هضم", "تصنيع الصفراء", "إفراز الإنسولين"], 0, "فسيولوجي"], ["المضاد الحيوي بيعالج؟", ["البكتيريا", "الفيروسات", "الفطريات فقط", "الحساسية"], 0, "أدوية"], ["البنسلينات بتشتغل إزاي؟", ["بتمنع بناء جدار الخلية البكتيرية", "بتثبط تصنيع الحمض النووي للبشر", "بتقتل الفيروسات", "بتعادل الحمض"], 0, "أدوية"], ["أخطر عرض للحساسية من الدواء؟", ["الصدمة التحسسية anaphylaxis", "الغثيان", "النعاس", "الصداع"], 0, "أدوية"], ["عرض جانبي معروف لمثبطات ACE؟", ["كحة جافة", "إسهال مائي", "زيادة الشهية", "تساقط الأسنان"], 0, "أدوية"], ["الستاتينات بتستخدم لـ؟", ["خفض الكوليسترول", "رفع الضغط", "علاج الصرع", "علاج الحساسية"], 0, "أدوية"], ["الوارفارين بيتابع بتحليل؟", ["INR", "HbA1c", "TSH", "ESR"], 0, "أدوية"], ["الهيبارين بيتابع غالبًا بـ؟", ["aPTT", "INR", "TSH", "CRP"], 0, "أدوية"], ["الميتفورمين بيستخدم في؟", ["السكر النوع الثاني", "الصرع", "الربو", "الضغط فقط"], 0, "أدوية"], ["أخطر عرض للسلفونيل يوريا؟", ["هبوط السكر", "ارتفاع الضغط", "الكحة", "تساقط الشعر"], 0, "أدوية"], ["الأنسولين أخطر أعراضه؟", ["هبوط السكر", "ارتفاع الحرارة", "الكحة", "ارتفاع الضغط"], 0, "أدوية"], ["أوميبرازول بيشتغل إزاي؟", ["بيقلل حمض المعدة", "بيعادل الحمض فقط", "بيزود الإفراز", "بيقتل H. pylori وحده"], 0, "أدوية"], ["السالبيوتامول بيستخدم في؟", ["نوبة الربو", "السكر", "الضغط", "الصرع"], 0, "أدوية"], ["مضادات الهيستامين القديمة غالبًا بتسبب؟", ["نعاس", "زيادة نشاط", "ارتفاع الضغط", "زيادة الشهية فقط"], 0, "أدوية"], ["الاستخدام الطويل للكورتيزون ممكن يسبب؟", ["هشاشة عظام وارتفاع سكر", "زيادة نمو العظام", "هبوط ضغط حاد دائمًا", "فقدان الشهية فقط"], 0, "أدوية"], ["الدواء المضاد للتسمم بالباراسيتامول؟", ["N-acetylcysteine", "Naloxone", "Flumazenil", "Protamine"], 0, "أدوية"], ["مضاد الأفيونات naloxone بيعالج؟", ["جرعة زائدة من الأفيونات", "التسمم بالباراسيتامول", "نزيف الوارفارين", "التسمم بالحديد"], 0, "أدوية"], ["Flumazenil بيعاكس تأثير؟", ["البنزوديازيبينات", "الأفيونات", "الهيبارين", "الوارفارين"], 0, "أدوية"], ["Protamine بيعاكس تأثير؟", ["الهيبارين", "الوارفارين", "الأسبرين", "الإنسولين"], 0, "أدوية"], ["أسبرين بيمنع؟", ["تجمع الصفائح", "تصنيع الكوليسترول", "امتصاص الحديد", "إفراز الصفراء"], 0, "أدوية"], ["أول مرحلة بتأثر على الدواء بالفم قبل وصوله للدم؟", ["الأيض في الكبد (first-pass)", "التبخر", "الترشيح بالكلى فقط", "الامتصاص بالجلد"], 0, "أدوية"], ["العمر النصفي للدواء هو؟", ["الوقت اللي يقل فيه التركيز للنصف", "وقت بدء المفعول", "وقت الامتصاص الكامل", "مدة التخزين"], 0, "أدوية"], ["اللقاحات بتعمل إيه؟", ["بتدرب الجهاز المناعي", "بتقتل البكتيريا مباشرة", "بتعالج المرض الحاد", "بتسكن الألم"], 0, "أدوية"], ["الليفوثيروكسين بيعالج؟", ["قصور الغدة الدرقية", "زيادة الدرقية", "السكر", "الصرع"], 0, "أدوية"], ["حاصرات بيتا بتتجنب في؟", ["الربو الشديد", "الضغط العالي", "فشل القلب المزمن", "الذبحة الصدرية"], 0, "أدوية"], ["مدرات اللوب مثل الفوروسيميد بتستخدم في؟", ["فشل القلب والوذمة", "الصرع", "الربو", "السكر"], 0, "أدوية"], ["الأعراض الكلاسيكية للسكر؟", ["عطش وكثرة تبول وجوع", "كحة وحمى وبلغم", "صداع وغثيان فقط", "ألم مفاصل صباحي"], 0, "أمراض"], ["علامة نقص سكر الدم؟", ["رعشة وعرق وتشوش", "عطش شديد وجفاف", "كحة وبلغم", "حرقان بول"], 0, "أمراض"], ["الألم النمطي لجلطة القلب؟", ["ضاغط خلف القص مع عرق", "حارق بعد الأكل فقط", "ألم بالجانب عند التنفس العميق فقط", "ألم بالساق"], 0, "أمراض"], ["أشهر سبب للرجفان الأذيني الخطر؟", ["جلطات وسكتة", "فقر دم", "حصوات", "التهاب لوزتين"], 0, "أمراض"], ["FAST في السكتة معناها؟", ["وجه وذراع وكلام ووقت", "أكل وصوم وماء وراحة", "حمى وعدوى وتعب وألم", "فحص وعلاج وإسعاف وتحاليل"], 0, "أمراض"], ["جلطة الساق العميقة بتظهر بـ؟", ["تورم وألم في ساق واحدة", "تورم الساقين معًا فقط", "برودة الأصابع فقط", "كحة"], 0, "أمراض"], ["الجلطة الرئوية بتظهر بـ؟", ["ضيق نفس مفاجئ وألم صدر", "ألم بطن فقط", "حرقان بول", "صداع"], 0, "أمراض"], ["الربو بيتميز بـ؟", ["صفير ونوبات تتحسن بموسع الشعب", "ألم صدر ضاغط", "بلغم دموي مزمن", "حمى مع قشعريرة"], 0, "أمراض"], ["أشهر سبب للانسداد الرئوي المزمن؟", ["التدخين", "الحساسية فقط", "التهاب اللوز", "نقص الحديد"], 0, "أمراض"], ["الدرن الرئوي من أعراضه؟", ["كحة مزمنة وعرق ليلي ونزول وزن", "حرقان بول", "قيء فقط", "ألم أذن"], 0, "أمراض"], ["أشهر أسباب قرحة المعدة؟", ["H. pylori والمسكنات NSAIDs", "نقص الحديد", "الإنسولين", "فيتامين C"], 0, "أمراض"], ["ألم الزائدة الدودية بيبدأ وينتقل لـ؟", ["حول السرة ثم الجهة اليمنى السفلية", "أعلى اليسار ثم السرة", "الظهر ثم الكتف", "الصدر ثم الذراع"], 0, "أمراض"], ["تليف الكبد ممكن يسبب؟", ["استسقاء ودوالي المريء", "التهاب أذن", "حصوات الكلى", "ربو"], 0, "أمراض"], ["التهاب الكبد A غالبًا بينتقل؟", ["بالأكل والمياه الملوثة", "بالدم فقط", "بالجنس فقط", "بالهواء بس"], 0, "أمراض"], ["القولون العصبي IBS؟", ["ألم وتغير الإخراج من غير سبب عضوي واضح", "التهاب بالأمعاء مع تقرحات", "سرطان", "عدوى بكتيرية"], 0, "أمراض"], ["حساسية الجلوتين اسمها؟", ["السيلياك", "كرون", "القولون التقرحي", "الجير"], 0, "أمراض"], ["التهاب المسالك البولية بيسببه غالبًا؟", ["E. coli", "Staph فقط", "فيروس", "فطر"], 0, "أمراض"], ["حصوات الكلى بتسبب؟", ["مغص شديد ودم في البول", "حكة", "كحة", "ورم الرقبة"], 0, "أمراض"], ["أكتر أسباب الفشل الكلوي المزمن؟", ["السكر والضغط", "نقص فيتامين د", "الإنفلونزا", "التهاب اللوز"], 0, "أمراض"], ["قصور الغدة الدرقية أعراضه؟", ["تعب وبرودة وزيادة وزن وإمساك", "نزول وزن وخفقان", "جفاف عين فقط", "ألم بطن فقط"], 0, "أمراض"], ["زيادة نشاط الدرقية أعراضه؟", ["نزول وزن وخفقان وعرق", "زيادة وزن وبرودة", "نعاس وإمساك", "تورم الجفون فقط"], 0, "أمراض"], ["أنيميا نقص الحديد كرات الدم فيها؟", ["صغيرة وباهتة", "كبيرة", "عادية", "منجلية"], 0, "أمراض"], ["نقص B12 بيسبب أنيميا؟", ["كرات كبيرة", "كرات صغيرة", "كرات عادية", "لا أنيميا"], 0, "أمراض"], ["مرض الخلايا المنجلية؟", ["مرض وراثي بيشوه شكل كرات الدم", "عدوى", "نقص فيتامين", "مرض مناعي ذاتي مكتسب"], 0, "أمراض"], ["الذئبة الحمراء من علاماتها؟", ["طفح الفراشة على الوجه", "حويصلات الحزام الناري", "تضخم الغدة الدرقية فقط", "صفير بالصدر"], 0, "أمراض"], ["التهاب المفاصل الروماتويدي بيتميز بـ؟", ["تيبس صباحي طويل ومفاصل متماثلة", "ألم بعد المجهود فقط", "حصوات", "أنيميا فقط"], 0, "أمراض"], ["النقرس بيسببه ترسب؟", ["حمض اليوريك", "الكالسيوم", "الكوليسترول", "اللاكتات"], 0, "أمراض"], ["هشاشة العظام بتزود خطر؟", ["الكسور", "الجلطات", "الحساسية", "الصداع"], 0, "أمراض"], ["الصرع هو؟", ["نوبات متكررة من نشاط كهربي زائد بالمخ", "تضخم بالمخ", "نزيف", "عدوى"], 0, "أمراض"], ["الصداع النصفي أعراضه؟", ["صداع نابض مع غثيان وحساسية ضوء", "صداع من الجيوب فقط", "ألم بالرقبة فقط", "فقدان وعي"], 0, "أمراض"], ["التهاب السحايا من علاماته؟", ["صداع وحمى وتيبس رقبة", "حرقان بول", "كحة", "ألم صدر"], 0, "أمراض"], ["مرض باركنسون من علاماته؟", ["رعشة راحة وبطء حركة", "فقدان ذاكرة فقط", "صرع", "نزيف"], 0, "أمراض"], ["المرض اللي بيتلف الميالين في الجهاز العصبي؟", ["التصلب المتعدد", "باركنسون", "الصرع", "السكتة"], 0, "أمراض"], ["تسمم الحمل preeclampsia بيظهر بـ؟", ["ضغط عالي وزلال بالبول بعد الأسبوع 20", "سكر عالي قبل الحمل", "نزيف بعد الولادة", "حمى"], 0, "أمراض"], ["الحمل خارج الرحم غالبًا مكانه؟", ["قناة فالوب", "المبيض فقط", "المهبل", "المثانة"], 0, "أمراض"], ["تضخم البروستاتا الحميد بيسبب؟", ["ضعف تدفق البول وتكرار التبول", "حصوات", "ألم أذن", "كحة"], 0, "أمراض"], ["الجلوكوما بتضر؟", ["العصب البصري", "العدسة فقط", "القرنية فقط", "الجفن"], 0, "أمراض"], ["الصدمة التحسسية علاجها الأساسي؟", ["الأدرينالين العضلي بإشراف طبي", "مضاد حيوي", "مسكن", "شرب مياه"], 0, "أمراض"], ["الإنتان sepsis هو؟", ["استجابة خطيرة لعدوى قد تسبب فشل أعضاء", "زكام عادي", "حساسية", "ارتفاع ضغط"], 0, "أمراض"], ["البكتيريا الموجبة لجرام بتتلون؟", ["بنفسجي", "وردي", "أخضر", "أصفر"], 0, "ميكروبيولوجي"], ["البكتيريا السالبة لجرام بتتلون؟", ["وردي", "بنفسجي", "أزرق", "مش بتتلون"], 0, "ميكروبيولوجي"], ["Staphylococcus aureus شكلها؟", ["كروية عنقودية", "عصوية", "حلزونية", "خيطية"], 0, "ميكروبيولوجي"], ["أشهر سبب لالتهاب رئوي مجتمعي؟", ["Streptococcus pneumoniae", "E. coli", "Candida", "HIV"], 0, "ميكروبيولوجي"], ["أشهر سبب لالتهاب المسالك؟", ["E. coli", "Candida", "Streptococcus pneumoniae", "HIV"], 0, "ميكروبيولوجي"], ["البلهارسيا سببها؟", ["طفيل من مياه ملوثة", "بكتيريا", "فيروس", "فطر"], 0, "ميكروبيولوجي"], ["الملاريا بتنتقل بـ؟", ["بعوضة الأنوفيليس", "الذباب", "الماء الملوث", "الهواء"], 0, "ميكروبيولوجي"], ["الـ HIV بيهاجم؟", ["خلايا CD4", "كرات الدم الحمراء", "الصفائح", "خلايا الكبد فقط"], 0, "ميكروبيولوجي"], ["الجديري المائي سببه؟", ["Varicella-zoster", "Herpes simplex", "HIV", "Influenza"], 0, "ميكروبيولوجي"], ["Candida هو؟", ["فطر", "بكتيريا", "فيروس", "طفيل"], 0, "ميكروبيولوجي"], ["التعقيم بيقتل؟", ["كل الأحياء بما فيها الجراثيم المتبوغة", "بعض الميكروبات فقط", "الفيروسات فقط", "البكتيريا النافعة فقط"], 0, "ميكروبيولوجي"], ["أهم وسيلة لمنع انتقال العدوى بالمستشفى؟", ["غسل الإيدين", "الصيام", "استخدام الصوت", "تقليل الإضاءة"], 0, "ميكروبيولوجي"], ["مقاومة المضادات الحيوية بتزيد بسبب؟", ["الاستخدام الخاطئ أو غير الكامل", "الغسيل الكثير", "النوم", "قلة الأكل"], 0, "ميكروبيولوجي"], ["مدى الصوديوم الطبيعي؟", ["135 إلى 145", "100 إلى 110", "150 إلى 170", "20 إلى 40"], 0, "تحاليل"], ["مدى البوتاسيوم الطبيعي؟", ["3.5 إلى 5.0", "1 إلى 2", "6 إلى 8", "10 إلى 15"], 0, "تحاليل"], ["سكر الصيام الطبيعي؟", ["70 إلى 99 mg/dL", "126 أو أكتر", "40 إلى 50", "150 إلى 200"], 0, "تحاليل"], ["HbA1c بيعكس؟", ["متوسط السكر خلال حوالي 3 شهور", "سكر اليوم فقط", "الكوليسترول", "وظائف الكلى"], 0, "تحاليل"], ["الـ INR بيستخدم لمتابعة؟", ["الوارفارين", "الإنسولين", "المضاد الحيوي", "الستاتين"], 0, "تحاليل"], ["التروبونين بيرتفع في؟", ["تلف عضلة القلب", "مرض الكلى فقط", "السكر فقط", "الدرقية فقط"], 0, "تحاليل"], ["ALT أخص لـ؟", ["الكبد", "القلب", "العظم", "الكلى"], 0, "تحاليل"], ["ارتفاع البيليروبين بيسبب؟", ["اليرقان", "الأنيميا فقط", "الحمى", "الكحة"], 0, "تحاليل"], ["نقص الزلال ممكن يكون في؟", ["أمراض الكبد والكلى وسوء التغذية", "السكر فقط", "الحمى", "الصداع"], 0, "تحاليل"], ["MCV منخفض معناه؟", ["كرات صغيرة", "كرات كبيرة", "كرات متكسرة", "نقص صفائح"], 0, "تحاليل"], ["MCV مرتفع معناه؟", ["كرات كبيرة", "كرات صغيرة", "زيادة صفائح", "زيادة بيضاء"], 0, "تحاليل"], ["TSH مرتفع غالبًا بيدل على؟", ["قصور الدرقية", "زيادة الدرقية", "السكر", "نقص الحديد"], 0, "تحاليل"], ["Leukocytosis معناها؟", ["زيادة كرات الدم البيضاء", "نقص الحمراء", "زيادة الصفائح", "نقص الهيموجلوبين"], 0, "تحاليل"], ["Thrombocytopenia معناها؟", ["نقص الصفائح", "زيادة الصفائح", "نقص الحمراء", "زيادة البيضاء"], 0, "تحاليل"], ["pH أقل من 7.35 في ABG معناه؟", ["حموضة", "قلوية", "طبيعي", "نقص أكسجين فقط"], 0, "تحاليل"], ["DKA بيسبب؟", ["حموضة أيضية", "قلوية أيضية", "قلوية تنفسية", "حموضة تنفسية فقط"], 0, "تحاليل"], ["ارتفاع PaCO2 بيدل على؟", ["حموضة تنفسية", "قلوية تنفسية", "حموضة أيضية", "طبيعي"], 0, "تحاليل"], ["CRP هو؟", ["مؤشر التهاب عام", "مؤشر وظائف كبد", "مؤشر سكر", "مؤشر دهون"], 0, "تحاليل"], ["أول خطوة في تقييم المصاب الأساسي؟", ["ABCDE", "تحاليل الدم", "أشعة", "مسكن"], 0, "إسعاف"], ["ضغطات الصدر في الـ CPR للبالغ معدلها؟", ["100 إلى 120 في الدقيقة", "30 في الدقيقة", "60 في الدقيقة", "200 في الدقيقة"], 0, "إسعاف"], ["عمق الضغطات في الـ CPR للبالغ؟", ["حوالي 5 إلى 6 سم", "1 سم", "سنتيمتر ونص", "10 سم"], 0, "إسعاف"], ["وضع الإفاقة للشخص؟", ["فاقد الوعي ويتنفس", "بيتنفس بصعوبة ومصاب بعظام", "مصاب بنزيف", "فاقد النبض"], 0, "إسعاف"], ["علاج الحروق البسيطة؟", ["تبريد بمياه جارية فاترة حوالي 20 دقيقة", "وضع ثلج مباشر", "وضع معجون الأسنان", "فتح الفقاعات"], 0, "إسعاف"], ["النزيف الخارجي أول خطوة؟", ["ضغط مباشر على الجرح", "رباط ضاغط بعيد عن الجرح", "وضع ثلج", "شرب ماء"], 0, "إسعاف"], ["في الاختناق بجسم غريب لشخص واعٍ؟", ["تشجيع الكحة ثم ضربات ظهر وضغطات بطن", "إعطائه ماء", "ترك الشخص بدون تدخل", "إفاقته بالصفع"], 0, "إسعاف"], ["ضربة الشمس تحتاج؟", ["تبريد فوري وطوارئ", "شرب شاي ساخن", "تغطية بالبطاطين", "ممارسة مجهود"], 0, "إسعاف"], ["لدغة ثعبان؟", ["تثبيت الطرف وإسعاف فوري", "قطع مكان اللدغة", "شفط السم بالفم", "رباط شديد جدًا"], 0, "إسعاف"], ["Glasgow Coma Scale مجموعه من؟", ["3 إلى 15", "0 إلى 10", "1 إلى 20", "5 إلى 25"], 0, "إسعاف"], ["Triage معناها؟", ["ترتيب المصابين حسب شدة الحالة", "تحاليل الدم", "التطهير", "التحويل للعمليات"], 0, "إسعاف"]];
  function quiz(root) {
    const subs = ['الكل'].concat(QUIZ.map(x => x[3]).filter((c, k, arr) => arr.indexOf(c) === k));
    root.appendChild(el(`<div>
      <div class="field-row"><select class="inp qsub" aria-label="الموضوع">${subs.map(c => `<option value="${c}">${c} (${c === 'الكل' ? QUIZ.length : QUIZ.filter(x => x[3] === c).length})</option>`).join('')}</select></div>
      <p class="hint qn"></p>
      <div class="out qq" style="text-align:right;font-size:16px"></div>
      <div class="qopts" style="display:flex;flex-direction:column;gap:8px;margin:10px 0"></div>
      <p class="hint qf" aria-live="polite"></p>
      <div class="field-row"><button class="btn qnext" hidden>السؤال التالي</button><button class="btn ghost qrestart">ابدأ من الأول</button></div>
      ${NOTE('أسئلة مراجعة للتعلم فقط. لو في إجابة مختلفة عن كتابك أو الدكتور، المرجع الرسمي هو الأصح.')}
    </div>`));
    const q = (s) => root.querySelector(s);
    let list, i, score, cur;
    const shuffle = (a) => { for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
    function start() {
      const pool = QUIZ.map((x, k) => k).filter(k => q('.qsub').value === 'الكل' || QUIZ[k][3] === q('.qsub').value);
      list = shuffle(pool).slice(0, 10); i = 0; score = 0; render();
    }
    function render() {
      q('.qnext').hidden = true; q('.qf').textContent = '';
      if (i >= list.length) {
        q('.qn').textContent = 'خلصت الكويز';
        q('.qq').innerHTML = `${score} / ${list.length} <small>${score >= 8 ? 'ممتاز 🔥' : score >= 5 ? 'كويس، راجع اللي غلطت فيه' : 'كمّل مراجعة وجرب تاني'}</small>`;
        q('.qopts').innerHTML = ''; return;
      }
      const it = QUIZ[list[i]];
      const opts = shuffle(it[1].map((o, k) => [o, k === it[2]]));
      q('.qn').textContent = `سؤال ${i + 1} من ${list.length} · ${it[3]}`;
      q('.qq').textContent = it[0];
      q('.qopts').innerHTML = '';
      opts.forEach((o, k) => {
        const b = document.createElement('button');
        b.className = 'btn ghost'; b.style.textAlign = 'right'; b.textContent = o[0];
        b.addEventListener('click', () => {
          if (q('.qopts').dataset.done === String(i)) return;
          q('.qopts').dataset.done = String(i);
          if (o[1]) score++;
          q('.qf').textContent = o[1] ? '✅ صح' : '❌ غلط. الصح: ' + it[1][it[2]];
          [...q('.qopts').children].forEach((c, j) => { if (opts[j][1]) c.style.borderColor = '#3ddc84'; else if (j === k) c.style.borderColor = '#ff5d5d'; });
          q('.qnext').hidden = false;
        });
        q('.qopts').appendChild(b);
      });
    }
    q('.qnext').addEventListener('click', () => { i++; render(); });
    q('.qrestart').addEventListener('click', () => { q('.qopts').dataset.done = ''; start(); });
    q('.qsub').addEventListener('change', () => { q('.qopts').dataset.done = ''; start(); });
    start();
  }
  const SITES = [
    ['تشريح 3D', [
      ['Zygote Body', 'https://www.zygotebody.com/', 'مجسم 3D للجسم تشيل منه طبقات (جلد، عضلات، عظام، أعضاء). مجاني، متصفح بس.'],
      ['BioDigital Human', 'https://www.biodigital.com/', 'تشريح 3D تفاعلي وحالات مرضية. فيه نسخة مجانية محدودة.'],
      ['Visible Body', 'https://www.visiblebody.com/', 'تشريح افتراضي 3D. جزء مجاني ومعظمه باشتراك.'],
      ['Innerbody Human Anatomy Explorer', 'https://www.innerbody.com/htm/body.html', 'رسومات تشريح تفاعلية بالأجهزة، تدوس على الجزء يظهر اسمه. مجاني.'],
      ['BodyParts3D / Anatomography', 'https://lifesciencedb.jp/bp3d/', 'اختار أجزاء من الجسم وشوفها 3D. مجاني، من مشروع بحثي ياباني.']
    ]],
    ['محاكاة وتجارب افتراضية', [
      ['PhET Simulations', 'https://phet.colorado.edu/', 'محاكاة تفاعلية للعلوم (أحياء وكيمياء وفيزياء) من جامعة كولورادو. مجاني.'],
      ['Learn.Genetics (Utah)', 'https://learn.genetics.utah.edu/', 'تجارب ومحاكاة في الجينات والخلية والأعصاب. مجاني.'],
      ['HHMI BioInteractive', 'https://www.biointeractive.org/', 'معامل افتراضية وأنشطة تفاعلية في الأحياء والطب. مجاني.'],
      ['Practical Clinical Skills', 'https://www.practicalclinicalskills.com/', 'تدرب على ECG وسماع القلب والرئة وقياس الضغط. فيه جزء مجاني.'],
      ['ECG Learning Center (Utah)', 'https://ecg.utah.edu/', 'كورس تفاعلي لتخطيط القلب خطوة بخطوة. مجاني.']
    ]],
    ['أعصاب وجزيئات وهستولوجي', [
      ['Neuroscience Online', 'https://nba.uth.tmc.edu/neuroscience/', 'كتاب إلكتروني تفاعلي لعلم الأعصاب من جامعة تكساس. مجاني.'],
      ['RCSB Protein Data Bank', 'https://www.rcsb.org/', 'شوف تركيب البروتينات والجزيئات 3D وحركها بالماوس. مجاني.'],
      ['NIH 3D', 'https://3d.nih.gov/', 'مكتبة نماذج 3D علمية وطبية من المعاهد القومية الأمريكية. مجاني.'],
      ['Histology Guide', 'https://histologyguide.com/', 'ميكروسكوب افتراضي بشرائح حقيقية. مجاني.']
    ]]
  ];
  const SPORTAPP = [
    ['Strava', 'https://www.strava.com/', 'تتبع الجري والدراجة والمشي وتسجيل النشاط'],
    ['Nike Run Club', 'https://www.nike.com/nrc-app', 'تطبيق جري بخطط تدريب وتتبع للمسافة والسرعة'],
    ['Hevy', 'https://www.hevyapp.com/', 'تسجيل تمارين الجيم والمجموعات ومتابعة التقدم'],
    ['MySwimPro', 'https://www.myswimpro.com/', 'خطط تدريب سباحة وتتبع للتمارين في الماء'],
    ['AllTrails', 'https://www.alltrails.com/', 'خرائط مسارات للمشي والجري والرحلات']
  ];
  const SKILLSAPP = [
    ['LCWO', 'https://lcwo.net/', 'تدريب كود مورس أونلاين بتمارين سماع وإرسال'],
    ['Anki', 'https://apps.ankiweb.net/', 'فلاش كاردز بتكرار متباعد للحفظ طويل المدى'],
    ['Organic Maps', 'https://organicmaps.app/', 'خرائط أوفلاين للمشي والتنقل بدون إنترنت'],
    ['Animated Knots', 'https://www.animatedknots.com/', 'تعلم العقد خطوة بخطوة بالحركة'],
    ['Windy', 'https://www.windy.com/', 'خرائط رياح وطقس للرحلات والأنشطة الخارجية']
  ];
  const sportapp = (root) => linkList(root, SPORTAPP, 'اللينكات بتفتح المواقع الرسمية للتطبيقات. القايمة للتعريف بس من غير ترتيب أو تقييم، وبعضها فيه اشتراك مدفوع اختياري.');
  const skillsapp = (root) => linkList(root, SKILLSAPP, 'اللينكات بتفتح المواقع الرسمية للتطبيقات. القايمة للتعريف بس من غير ترتيب أو تقييم، وبعضها فيه اشتراك مدفوع اختياري.');
  function sites(root) {
    root.appendChild(el(`<div>${SITES.map(g => `
      <h4 style="margin:12px 0 6px;font-size:14px">${g[0]}</h4>
      <ul style="list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:8px">${g[1].map(s => `
        <li><a href="${s[1]}" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:none;display:block;padding:10px 12px;border:1px solid var(--line,#2a2a33);border-radius:10px">
          <b dir="ltr" style="display:block;text-align:right">${s[0]} ↗</b><span style="font-size:12.5px;opacity:.8">${s[2]}</span></a></li>`).join('')}
      </ul>`).join('')}
      ${NOTE('مواقع للتعلم والتجربة فقط. بعضها فيه محتوى مدفوع أو نسخة مجانية محدودة، وده مكتوب قدام كل موقع.')}
    </div>`));
  }
  const CLIN = [
    { id: 'bsa', name: 'مساحة سطح الجسم (BSA)',
      f: [['w', 'الوزن (كجم)'], ['h', 'الطول (سم)']],
      hint: 'Mosteller: √(الطول سم × الوزن كجم ÷ 3600). DuBois: 0.007184 × الوزن^0.425 × الطول^0.725.',
      calc: (v) => {
        if (!(v.w > 0 && v.h > 0)) return null;
        const m = Math.sqrt(v.h * v.w / 3600), d = 0.007184 * Math.pow(v.w, 0.425) * Math.pow(v.h, 0.725);
        return `${m.toFixed(2)} <small>م² (Mosteller)</small><br>${d.toFixed(2)} <small>م² (DuBois)</small>`;
      } },
    { id: 'egfr', name: 'معدل الترشيح الكلوي (eGFR)',
      f: [['sex', 'النوع', [['m', 'ذكر'], ['f', 'أنثى']]], ['age', 'السن (سنة، ١٨ فأكتر)'], ['cr', 'كرياتينين (mg/dL)']],
      hint: 'معادلة CKD-EPI 2021 (من غير عامل العرق): 142 × min(Scr/κ,1)^α × max(Scr/κ,1)^−1.200 × 0.9938^السن × 1.012 للأنثى. κ = 0.7 للأنثى و0.9 للذكر. α = −0.241 للأنثى و−0.302 للذكر.',
      note: 'للبالغين بس، وتقدير مش قياس. بيتأثر بالحمل والعضلات الضخمة والأكل. مفيش جرعات هنا.',
      calc: (v) => {
        if (!(v.age >= 18 && v.cr > 0)) return null;
        const fem = v.sex === 'f', k = fem ? 0.7 : 0.9, a = fem ? -0.241 : -0.302, r = v.cr / k;
        const g = 142 * Math.pow(Math.min(r, 1), a) * Math.pow(Math.max(r, 1), -1.2) * Math.pow(0.9938, v.age) * (fem ? 1.012 : 1);
        const st = g >= 90 ? 'G1 (90 أو أكتر)' : g >= 60 ? 'G2 (60–89)' : g >= 45 ? 'G3a (45–59)' : g >= 30 ? 'G3b (30–44)' : g >= 15 ? 'G4 (15–29)' : 'G5 (أقل من 15)';
        return `${Math.round(g)} <small>mL/min/1.73m²</small><br><small>مرحلة الـ GFR: ${st}. تصنيف CKD بيحتاج كمان زلال في البول وتأكيد أكتر من ٣ شهور.</small>`;
      } },
    { id: 'ag', name: 'Anion gap',
      f: [['na', 'Na (mmol/L)'], ['cl', 'Cl (mmol/L)'], ['hco3', 'HCO₃ (mmol/L)']],
      hint: 'Anion gap = Na − (Cl + HCO₃). المعتاد حوالي ٨–١٢ حسب المعمل (من غير البوتاسيوم).',
      note: 'الزلال المنخفض بيقلل القيمة. المدى بيختلف حسب المعمل.',
      calc: (v) => {
        if (![v.na, v.cl, v.hco3].every(x => x > 0)) return null;
        const g = v.na - (v.cl + v.hco3);
        return `${fmt(g)} <small>mmol/L ${g > 12 ? '(أعلى من المعتاد، حموضة بفجوة عالية ممكنة)' : g < 8 ? '(أقل من المعتاد)' : '(في المعتاد)'}</small>`;
      } },
    { id: 'cca', name: 'الكالسيوم المصحح بالزلال',
      f: [['ca', 'الكالسيوم (mg/dL)'], ['alb', 'الزلال (g/dL)']],
      hint: 'الكالسيوم المصحح = الكالسيوم + 0.8 × (4 − الزلال). المعتاد حوالي ٨.٥–١٠.٥ mg/dL.',
      note: 'تقريب. الكالسيوم المتأين هو القياس الأدق.',
      calc: (v) => {
        if (!(v.ca > 0 && v.alb > 0)) return null;
        return `${(v.ca + 0.8 * (4 - v.alb)).toFixed(1)} <small>mg/dL</small>`;
      } },
    { id: 'osm', name: 'الأسمولية المحسوبة',
      f: [['na', 'Na (mmol/L)'], ['glu', 'سكر (mg/dL)'], ['bun', 'BUN (mg/dL)']],
      hint: '2 × Na + السكر ÷ 18 + BUN ÷ 2.8. المعتاد حوالي ٢٧٥–٢٩٥ mOsm/kg.',
      calc: (v) => {
        if (![v.na, v.glu, v.bun].every(x => x >= 0) || !(v.na > 0)) return null;
        return `${Math.round(2 * v.na + v.glu / 18 + v.bun / 2.8)} <small>mOsm/kg</small>`;
      } },
    { id: 'map', name: 'متوسط الضغط الشرياني (MAP)',
      f: [['s', 'الانقباضي (mmHg)'], ['d', 'الانبساطي (mmHg)']],
      hint: 'MAP = (الانقباضي + 2 × الانبساطي) ÷ 3. وضغط النبض = الانقباضي − الانبساطي.',
      calc: (v) => {
        if (!(v.s > 0 && v.d > 0 && v.s > v.d)) return null;
        return `${Math.round((v.s + 2 * v.d) / 3)} <small>mmHg (MAP)</small><br>${fmt(v.s - v.d)} <small>mmHg (ضغط النبض)</small>`;
      } },
    { id: 'ldl', name: 'LDL المحسوب (Friedewald)',
      f: [['tc', 'كوليسترول كلي (mg/dL)'], ['hdl', 'HDL (mg/dL)'], ['tg', 'دهون ثلاثية (mg/dL)']],
      hint: 'LDL = الكلي − HDL − (الدهون الثلاثية ÷ 5). مش دقيق لو الدهون الثلاثية 400 أو أكتر.',
      calc: (v) => {
        if (![v.tc, v.hdl, v.tg].every(x => x > 0)) return null;
        if (v.tg >= 400) return `<small>الدهون الثلاثية 400 أو أكتر: المعادلة مش مناسبة، اطلب LDL مباشر.</small>`;
        return `${Math.round(v.tc - v.hdl - v.tg / 5)} <small>mg/dL</small>`;
      } },
    { id: 'edd', name: 'موعد الولادة المتوقع',
      f: [['lmp', 'أول يوم في آخر دورة', 'date']],
      hint: 'قاعدة Naegele: أول يوم آخر دورة + ٢٨٠ يوم (٤٠ أسبوع)، بافتراض دورة ٢٨ يوم ومنتظمة.',
      note: 'تقدير. الموجات فوق الصوتية المبكرة أدق في تحديد العمر.',
      calc: (v) => {
        if (!v.lmp) return null;
        const p = String(v.lmp).split('-').map(Number), s = Date.UTC(p[0], p[1] - 1, p[2]);
        if (!isFinite(s)) return null;
        const edd = new Date(s + 280 * 864e5), now = new Date(), t = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
        const days = Math.floor((t - s) / 864e5);
        const ga = days >= 0 && days <= 300 ? `<br>${Math.floor(days / 7)} أسبوع و${days % 7} يوم <small>عمر الحمل اليوم</small>` : '';
        return `<span dir="ltr">${edd.toISOString().slice(0, 10)}</span> <small>الموعد المتوقع</small>${ga}`;
      } },
    { id: 'gcs', name: 'مقياس جلاسكو للغيبوبة (GCS)',
      f: [['e', 'فتح العين', [[4, '4 تلقائي'], [3, '3 للصوت'], [2, '2 للألم'], [1, '1 لا']]],
          ['vb', 'الكلام', [[5, '5 موجّه'], [4, '4 مشوش'], [3, '3 كلمات غير مناسبة'], [2, '2 أصوات'], [1, '1 لا']]],
          ['m', 'الحركة', [[6, '6 يطيع الأوامر'], [5, '5 يحدد مكان الألم'], [4, '4 سحب من الألم'], [3, '3 انثناء غير طبيعي'], [2, '2 تمدد غير طبيعي'], [1, '1 لا']]]],
      hint: 'المجموع من ٣ إلى ١٥: ١٣–١٥ خفيف، ٩–١٢ متوسط، ٨ أو أقل شديد.',
      calc: (v) => {
        const s = v.e + v.vb + v.m, c = s >= 13 ? 'خفيف' : s >= 9 ? 'متوسط' : 'شديد';
        return `${s} / 15 <small>(E${v.e} V${v.vb} M${v.m}) ${c}</small>`;
      } },
    { id: 'apgar', name: 'Apgar للمولود',
      f: [['a', 'لون الجلد', [[2, '2 وردي كله'], [1, '1 الأطراف زرقاء'], [0, '0 أزرق أو شاحب']]],
          ['p', 'النبض', [[2, '2 أكتر من 100'], [1, '1 أقل من 100'], [0, '0 مفيش']]],
          ['g', 'رد الفعل للتنبيه', [[2, '2 بكاء/سعال'], [1, '1 تكشير'], [0, '0 مفيش']]],
          ['ac', 'نشاط العضلات', [[2, '2 حركة نشطة'], [1, '1 انثناء خفيف'], [0, '0 مرتخي']]],
          ['r', 'التنفس', [[2, '2 بكاء قوي'], [1, '1 بطيء أو غير منتظم'], [0, '0 مفيش']]]],
      hint: 'بيتسجل في الدقيقة ١ و٥. ٧–١٠ طبيعي، ٤–٦ متوسط، ٣ أو أقل منخفض.',
      calc: (v) => {
        const s = v.a + v.p + v.g + v.ac + v.r;
        return `${s} / 10 <small>${s >= 7 ? 'طبيعي' : s >= 4 ? 'محتاج متابعة' : 'منخفض'}</small>`;
      } },
    { id: 'cha', name: 'CHA₂DS₂-VASc',
      f: [['chf', 'فشل قلب', 'chk'], ['htn', 'ضغط', 'chk'], ['a75', 'السن 75 أو أكتر (+2)', 'chk'], ['dm', 'سكر', 'chk'],
          ['str', 'سكتة أو TIA سابقة (+2)', 'chk'], ['vas', 'مرض شرايين (جلطة قلب سابقة أو PAD)', 'chk'], ['a65', 'السن 65–74', 'chk'], ['fem', 'أنثى', 'chk']],
      hint: 'بيقيّم خطر الجلطة في الرجفان الأذيني. فشل قلب 1، ضغط 1، سن ≥75: 2، سكر 1، سكتة/TIA: 2، شرايين 1، سن 65–74: 1، أنثى 1.',
      note: 'لو اخترت ≥75 ما تختارش 65–74. القرار العلاجي للدكتور.',
      calc: (v) => `${v.chf + v.htn + 2 * v.a75 + v.dm + 2 * v.str + v.vas + v.a65 + v.fem} <small>نقطة (أعلى = خطر أكبر)</small>` },
    { id: 'wells', name: 'Wells score (جلطة رئوية)',
      f: [['d', 'أعراض جلطة في الساق (+3)', 'chk'], ['l', 'الجلطة الرئوية أرجح من أي تشخيص تاني (+3)', 'chk'], ['hr', 'النبض أكتر من 100 (+1.5)', 'chk'],
          ['im', 'تثبيت أو جراحة في آخر ٤ أسابيع (+1.5)', 'chk'], ['pr', 'جلطة وريدية سابقة (+1.5)', 'chk'], ['hm', 'نفث دم (+1)', 'chk'], ['ca', 'سرطان نشط (+1)', 'chk']],
      hint: 'ثلاث مستويات: أقل من 2 احتمال منخفض، 2–6 متوسط، أكتر من 6 عالي. أو مستويين: 4 أو أقل غير مرجح، أكتر من 4 مرجح.',
      note: 'أداة تعليمية لفهم قواعد القرار. مش للتشخيص.',
      calc: (v) => {
        const s = 3 * v.d + 3 * v.l + 1.5 * v.hr + 1.5 * v.im + 1.5 * v.pr + v.hm + v.ca;
        return `${s} <small>${s < 2 ? 'احتمال منخفض' : s <= 6 ? 'احتمال متوسط' : 'احتمال عالي'} | ${s > 4 ? 'مرجح' : 'غير مرجح'}</small>`;
      } }
  ];
  function clincalc(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><select class="inp cc-sel" aria-label="الحاسبة">${CLIN.map((c, i) => `<option value="${i}">${c.name}</option>`).join('')}</select></div>
      <div class="cc-body"></div>
      <div class="out">—</div><p class="hint cc-hint"></p><p class="hint cc-note"></p>
      ${NOTE('للتعلم وفهم المعادلات فقط. مش للتشخيص ولا لتحديد جرعات أو علاج. القرار للدكتور.')}
    </div>`));
    const q = (s) => root.querySelector(s), body = q('.cc-body'), out = q('.out');
    let cur;
    function read() {
      const v = {};
      cur.f.forEach(f => {
        const e = body.querySelector('[data-f="' + f[0] + '"]');
        v[f[0]] = f[2] === 'chk' ? (e.checked ? 1 : 0) : f[2] === 'date' ? e.value : Array.isArray(f[2]) ? (isNaN(parseFloat(e.value)) ? e.value : parseFloat(e.value)) : num(e.value);
      });
      return v;
    }
    function calc() { const r = cur.calc(read()); out.innerHTML = r || '—'; }
    function pick() {
      cur = CLIN[+q('.cc-sel').value];
      body.innerHTML = cur.f.map(f => {
        if (f[2] === 'chk') return `<label class="field-row" style="gap:8px;align-items:center;margin:6px 0"><input type="checkbox" data-f="${f[0]}"> <span>${f[1]}</span></label>`;
        if (f[2] === 'date') return `<div class="field-row"><input class="inp" type="date" data-f="${f[0]}" aria-label="${f[1]}"></div><p class="hint">${f[1]}</p>`;
        if (Array.isArray(f[2])) return `<p class="hint" style="margin:8px 0 0">${f[1]}</p><div class="field-row" style="margin-top:4px"><select class="inp" data-f="${f[0]}" aria-label="${f[1]}">${f[2].map(o => `<option value="${o[0]}">${o[1]}</option>`).join('')}</select></div>`;
        return `<div class="field-row"><input class="inp" type="number" inputmode="decimal" step="any" data-f="${f[0]}" placeholder="${f[1]}" aria-label="${f[1]}"></div>`;
      }).join('');
      q('.cc-hint').textContent = cur.hint || '';
      q('.cc-note').innerHTML = cur.note ? '⚠️ ' + cur.note : '';
      body.querySelectorAll('input,select').forEach(x => { x.addEventListener('input', calc); x.addEventListener('change', calc); });
      calc();
    }
    q('.cc-sel').addEventListener('change', pick);
    pick();
  }
  const REFR = [
    ['الدم (CBC)', [
      ['Hemoglobin ذكر', '13.5–17.5', 'g/dL', '135–175 g/L'], ['Hemoglobin أنثى', '12.0–15.5', 'g/dL', '120–155 g/L'],
      ['Hematocrit ذكر', '41–50', '%', ''], ['Hematocrit أنثى', '36–44', '%', ''],
      ['WBC', '4.5–11', '×10⁹/L', '4,500–11,000 /µL'], ['Platelets', '150–450', '×10⁹/L', ''],
      ['RBC ذكر', '4.7–6.1', '×10¹²/L', ''], ['RBC أنثى', '4.2–5.4', '×10¹²/L', ''],
      ['MCV', '80–100', 'fL', ''], ['MCH', '27–33', 'pg', ''], ['MCHC', '32–36', 'g/dL', ''], ['RDW', '11.5–14.5', '%', '']]],
    ['أملاح وكهارل', [
      ['Sodium (Na)', '135–145', 'mmol/L', ''], ['Potassium (K)', '3.5–5.0', 'mmol/L', ''], ['Chloride (Cl)', '98–106', 'mmol/L', ''],
      ['Bicarbonate (HCO₃)', '22–29', 'mmol/L', ''], ['Calcium', '8.5–10.5', 'mg/dL', '2.1–2.6 mmol/L'],
      ['Magnesium', '1.7–2.2', 'mg/dL', '0.7–0.9 mmol/L'], ['Phosphate', '2.5–4.5', 'mg/dL', '0.8–1.45 mmol/L']]],
    ['الكلى', [
      ['Creatinine ذكر', '0.7–1.3', 'mg/dL', '62–115 µmol/L'], ['Creatinine أنثى', '0.6–1.1', 'mg/dL', '53–97 µmol/L'],
      ['BUN', '7–20', 'mg/dL', 'يوريا 2.5–7.1 mmol/L'], ['Uric acid ذكر', '3.4–7.0', 'mg/dL', '200–420 µmol/L'], ['Uric acid أنثى', '2.4–6.0', 'mg/dL', '140–360 µmol/L']]],
    ['الكبد والبنكرياس', [
      ['ALT', '7–56', 'U/L', 'يختلف حسب المعمل'], ['AST', '10–40', 'U/L', 'يختلف حسب المعمل'], ['ALP', '44–147', 'U/L', 'يختلف حسب المعمل'],
      ['Total bilirubin', '0.1–1.2', 'mg/dL', '2–21 µmol/L'], ['Albumin', '3.5–5.0', 'g/dL', '35–50 g/L'], ['Total protein', '6.0–8.3', 'g/dL', '60–83 g/L'],
      ['Amylase', '30–110', 'U/L', 'يختلف حسب المعمل'], ['Lipase', '0–160', 'U/L', 'يختلف حسب المعمل']]],
    ['السكر', [
      ['Fasting glucose طبيعي', '70–99', 'mg/dL', '3.9–5.5 mmol/L'], ['Fasting glucose ما قبل السكر', '100–125', 'mg/dL', '5.6–6.9 mmol/L'],
      ['Fasting glucose سكر', '126 أو أكتر', 'mg/dL', '7.0 mmol/L أو أكتر'], ['HbA1c طبيعي', 'أقل من 5.7', '%', ''],
      ['HbA1c ما قبل السكر', '5.7–6.4', '%', ''], ['HbA1c سكر', '6.5 أو أكتر', '%', '']]],
    ['الدهون', [
      ['Total cholesterol', 'أقل من 200', 'mg/dL', 'أقل من 5.2 mmol/L'], ['LDL أمثل', 'أقل من 100', 'mg/dL', 'أقل من 2.6 mmol/L'],
      ['HDL ذكر', '40 أو أكتر', 'mg/dL', '1.0 mmol/L أو أكتر'], ['HDL أنثى', '50 أو أكتر', 'mg/dL', '1.3 mmol/L أو أكتر'],
      ['Triglycerides', 'أقل من 150', 'mg/dL', 'أقل من 1.7 mmol/L']]],
    ['الغدة الدرقية', [['TSH', '0.4–4.0', 'mIU/L', 'يختلف حسب المعمل'], ['Free T4', '0.8–1.8', 'ng/dL', '10–23 pmol/L']]],
    ['التجلط', [['PT', '11–13.5', 'sec', ''], ['INR (من غير علاج مسيّل)', '0.8–1.1', '', ''], ['aPTT', '25–35', 'sec', '']]],
    ['غازات الدم الشرياني (ABG)', [
      ['pH', '7.35–7.45', '', ''], ['PaCO₂', '35–45', 'mmHg', ''], ['PaO₂', '80–100', 'mmHg', ''], ['HCO₃', '22–26', 'mmol/L', '']]],
    ['التهاب وحديد وفيتامينات', [
      ['ESR ذكر', 'أقل من 15–20', 'mm/hr', 'يزيد مع السن'], ['ESR أنثى', 'أقل من 20–30', 'mm/hr', 'يزيد مع السن'],
      ['CRP', 'أقل من 10', 'mg/L', 'بيختلف حسب المعمل وطريقة القياس'], ['Ferritin ذكر', '24–336', 'ng/mL', ''], ['Ferritin أنثى', '11–307', 'ng/mL', ''],
      ['Vitamin B12', '200–900', 'pg/mL', ''], ['Vitamin D (25-OH)', '20–50', 'ng/mL', 'بعض المصادر بتعتبر 30 أو أكتر كفاية']]],
    ['العلامات الحيوية للبالغ', [
      ['نبض الراحة', '60–100', 'نبضة/د', ''], ['التنفس', '12–20', 'نفس/د', ''], ['الضغط الطبيعي', 'أقل من 120/80', 'mmHg', ''],
      ['الحرارة', '36.5–37.5', '°C', ''], ['SpO₂', '95 أو أكتر', '%', 'على الهواء العادي']]],
    ['البول', [['pH', '4.5–8', '', ''], ['Specific gravity', '1.005–1.030', '', '']]]
  ];
  function refranges(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp rr-q" type="search" placeholder="ابحث: sodium، كبد، سكر، hemoglobin…" aria-label="بحث"></div>
      <div class="rr-list"></div>
      ${NOTE('قيم تقريبية للبالغين الأصحاء. كل معمل بيحط مداه الخاص وبيتغير مع السن والنوع والحمل والجهاز. اقرأ المدى المكتوب في ورقة نتيجتك، وتفسير النتيجة للدكتور.')}
    </div>`));
    const list = root.querySelector('.rr-list'), qi = root.querySelector('.rr-q');
    const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    function draw() {
      const t = String(qi.value || '').trim();
      let html = '', n = 0;
      REFR.forEach(g => {
        /* تطبيع موحّد + احتياطي ق↔ك + رجوع للحرف (js/search-norm.js) */
        const rows = !t ? g[1] : VHNorm.filter(g[1], t, (r) => g[0] + ' ' + r.join(' ')).items;
        if (!rows.length) return;
        n += rows.length;
        html += `<h4 style="margin:12px 0 6px;font-size:14px">${g[0]}</h4><div style="display:flex;flex-direction:column;gap:6px">${rows.map(r => `
          <div style="padding:8px 12px;border:1px solid var(--line,rgba(255,255,255,.12));border-radius:10px">
            <b dir="ltr" style="display:block;text-align:right">${esc(r[0])}</b>
            <span dir="ltr" style="display:inline-block">${esc(r[1])} ${esc(r[2])}</span>
            ${r[3] ? `<span style="display:block;font-size:12.5px;opacity:.75">${esc(r[3])}</span>` : ''}
          </div>`).join('')}</div>`;
      });
      list.innerHTML = n ? html : '<p class="hint">مفيش نتيجة. جرب كلمة تانية.</p>';
    }
    qi.addEventListener('input', draw);
    draw();
  }

  /* ============================================================
     6) أدوات الصور والميديا — media
     ضغط الصور وWebP، QR وباركود، الألوان والباليت والتباين والتدرجات، CSS وأيقونات SVG، والتعريض.
     ============================================================ */
  function colorTool(root) {
    // أسماء ألوان CSS القياسية (140 اسم + مرادفات gray/grey) — المصدر: htmlcolorcodes.com/color-names متقاطع مع w3schools
    const NAMES = [["IndianRed","#CD5C5C"],["LightCoral","#F08080"],["Salmon","#FA8072"],["DarkSalmon","#E9967A"],["LightSalmon","#FFA07A"],["Crimson","#DC143C"],["Red","#FF0000"],["FireBrick","#B22222"],["DarkRed","#8B0000"],["Pink","#FFC0CB"],["LightPink","#FFB6C1"],["HotPink","#FF69B4"],["DeepPink","#FF1493"],["MediumVioletRed","#C71585"],["PaleVioletRed","#DB7093"],["LightSalmon","#FFA07A"],["Coral","#FF7F50"],["Tomato","#FF6347"],["OrangeRed","#FF4500"],["DarkOrange","#FF8C00"],["Orange","#FFA500"],["Gold","#FFD700"],["Yellow","#FFFF00"],["LightYellow","#FFFFE0"],["LemonChiffon","#FFFACD"],["LightGoldenrodYellow","#FAFAD2"],["PapayaWhip","#FFEFD5"],["Moccasin","#FFE4B5"],["PeachPuff","#FFDAB9"],["PaleGoldenrod","#EEE8AA"],["Khaki","#F0E68C"],["DarkKhaki","#BDB76B"],["Lavender","#E6E6FA"],["Thistle","#D8BFD8"],["Plum","#DDA0DD"],["Violet","#EE82EE"],["Orchid","#DA70D6"],["Fuchsia","#FF00FF"],["Magenta","#FF00FF"],["MediumOrchid","#BA55D3"],["MediumPurple","#9370DB"],["RebeccaPurple","#663399"],["BlueViolet","#8A2BE2"],["DarkViolet","#9400D3"],["DarkOrchid","#9932CC"],["DarkMagenta","#8B008B"],["Purple","#800080"],["Indigo","#4B0082"],["SlateBlue","#6A5ACD"],["DarkSlateBlue","#483D8B"],["MediumSlateBlue","#7B68EE"],["GreenYellow","#ADFF2F"],["Chartreuse","#7FFF00"],["LawnGreen","#7CFC00"],["Lime","#00FF00"],["LimeGreen","#32CD32"],["PaleGreen","#98FB98"],["LightGreen","#90EE90"],["MediumSpringGreen","#00FA9A"],["SpringGreen","#00FF7F"],["MediumSeaGreen","#3CB371"],["SeaGreen","#2E8B57"],["ForestGreen","#228B22"],["Green","#008000"],["DarkGreen","#006400"],["YellowGreen","#9ACD32"],["OliveDrab","#6B8E23"],["Olive","#808000"],["DarkOliveGreen","#556B2F"],["MediumAquamarine","#66CDAA"],["DarkSeaGreen","#8FBC8B"],["LightSeaGreen","#20B2AA"],["DarkCyan","#008B8B"],["Teal","#008080"],["Aqua","#00FFFF"],["Cyan","#00FFFF"],["LightCyan","#E0FFFF"],["PaleTurquoise","#AFEEEE"],["Aquamarine","#7FFFD4"],["Turquoise","#40E0D0"],["MediumTurquoise","#48D1CC"],["DarkTurquoise","#00CED1"],["CadetBlue","#5F9EA0"],["SteelBlue","#4682B4"],["LightSteelBlue","#B0C4DE"],["PowderBlue","#B0E0E6"],["LightBlue","#ADD8E6"],["SkyBlue","#87CEEB"],["LightSkyBlue","#87CEFA"],["DeepSkyBlue","#00BFFF"],["DodgerBlue","#1E90FF"],["CornflowerBlue","#6495ED"],["MediumSlateBlue","#7B68EE"],["RoyalBlue","#4169E1"],["Blue","#0000FF"],["MediumBlue","#0000CD"],["DarkBlue","#00008B"],["Navy","#000080"],["MidnightBlue","#191970"],["Cornsilk","#FFF8DC"],["BlanchedAlmond","#FFEBCD"],["Bisque","#FFE4C4"],["NavajoWhite","#FFDEAD"],["Wheat","#F5DEB3"],["BurlyWood","#DEB887"],["Tan","#D2B48C"],["RosyBrown","#BC8F8F"],["SandyBrown","#F4A460"],["Goldenrod","#DAA520"],["DarkGoldenrod","#B8860B"],["Peru","#CD853F"],["Chocolate","#D2691E"],["SaddleBrown","#8B4513"],["Sienna","#A0522D"],["Brown","#A52A2A"],["Maroon","#800000"],["White","#FFFFFF"],["Snow","#FFFAFA"],["HoneyDew","#F0FFF0"],["MintCream","#F5FFFA"],["Azure","#F0FFFF"],["AliceBlue","#F0F8FF"],["GhostWhite","#F8F8FF"],["WhiteSmoke","#F5F5F5"],["SeaShell","#FFF5EE"],["Beige","#F5F5DC"],["OldLace","#FDF5E6"],["FloralWhite","#FFFAF0"],["Ivory","#FFFFF0"],["AntiqueWhite","#FAEBD7"],["Linen","#FAF0E6"],["LavenderBlush","#FFF0F5"],["MistyRose","#FFE4E1"],["Gainsboro","#DCDCDC"],["LightGray","#D3D3D3"],["Silver","#C0C0C0"],["DarkGray","#A9A9A9"],["Gray","#808080"],["DimGray","#696969"],["LightSlateGray","#778899"],["SlateGray","#708090"],["DarkSlateGray","#2F4F4F"],["Black","#000000"]];
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp hx" dir="ltr" value="#3ddc84" placeholder="#RRGGBB"><input type="color" class="pk" value="#3ddc84" aria-label="لون"></div>
      <div class="out vals" style="direction:ltr;text-align:left"></div>
      <div class="out sw2" style="direction:ltr"></div>
      <p class="hint">التحويل حسب معيار sRGB / CSS Color · CMYK للطباعة (تحويل رياضي مبسط من غير بروفايل ألوان) · الاسم هو أقرب لون من ألوان CSS القياسية. دوس على أي قيمة أو درجة لنسخها.</p></div>`));
    const q = (s) => root.querySelector(s);
    function conv(h) {
      const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(h.trim()); if (!m) return null;
      let x = m[1]; if (x.length === 3) x = x.split('').map(c => c + c).join('');
      const r = parseInt(x.slice(0, 2), 16), g = parseInt(x.slice(2, 4), 16), b = parseInt(x.slice(4, 6), 16);
      const R = r / 255, G = g / 255, B = b / 255, mx = Math.max(R, G, B), mn = Math.min(R, G, B), d = mx - mn;
      let H = 0, S = 0; const L = (mx + mn) / 2;
      if (d) { S = d / (1 - Math.abs(2 * L - 1)); H = mx === R ? ((G - B) / d) % 6 : mx === G ? (B - R) / d + 2 : (R - G) / d + 4; H = Math.round(H * 60); if (H < 0) H += 360; }
      // CMYK: K = 1 - max، والباقي (1 - قناة - K) / (1 - K)
      const K = 1 - mx;
      let C = 0, M = 0, Y = 0;
      if (K < 1) { C = (1 - R - K) / (1 - K); M = (1 - G - K) / (1 - K); Y = (1 - B - K) / (1 - K); }
      return { hex: '#' + x.toLowerCase(), r, g, b, h: H, s: Math.round(S * 100), l: Math.round(L * 100), c: Math.round(C * 100), m: Math.round(M * 100), y: Math.round(Y * 100), k: Math.round(K * 100) };
    }
    function nearest(r, g, b) {
      let best = null, bd = 1e9;
      for (const [n, h] of NAMES) {
        const hr = parseInt(h.slice(1, 3), 16), hg = parseInt(h.slice(3, 5), 16), hb = parseInt(h.slice(5, 7), 16);
        const d = (hr - r) * (hr - r) + (hg - g) * (hg - g) + (hb - b) * (hb - b);
        if (d < bd) { bd = d; best = n; }
      }
      return { name: best, exact: bd === 0 };
    }
    const cp = (v) => { try { navigator.clipboard.writeText(v); } catch (e) { } };
    q('.hx').addEventListener('input', () => { const c = conv(q('.hx').value); if (c) q('.pk').value = c.hex; show(); });
    q('.pk').addEventListener('input', () => { q('.hx').value = q('.pk').value; show(); });
    function row(label, val) { return `<div class="crow" data-v="${val}" style="cursor:pointer;padding:2px 0"><small style="opacity:.7">${label}</small> <b>${val}</b></div>`; }
    function show() {
      const c = conv(q('.hx').value);
      if (!c) { q('.vals').innerHTML = '<span class="err">HEX غير صحيح</span>'; q('.sw2').innerHTML = ''; return; }
      const nm = nearest(c.r, c.g, c.b);
      q('.vals').innerHTML =
        row('HEX', c.hex) + row('RGB', `rgb(${c.r}, ${c.g}, ${c.b})`) +
        row('HSL', `hsl(${c.h}, ${c.s}%, ${c.l}%)`) + row('CMYK', `cmyk(${c.c}%, ${c.m}%, ${c.y}%, ${c.k}%)`) +
        row('الاسم الأقرب', nm.name + (nm.exact ? ' (مطابق تمامًا)' : ''));
      let sw = '';
      for (let l = 90; l >= 10; l -= 10) {
        const hx = hsl2hex(c.h, c.s, l);
        sw += `<span class="swatch" data-v="${hx}" title="${hx}" style="cursor:pointer;display:inline-block;width:32px;height:28px;background:${hx};border-radius:4px;margin:1px"></span>`;
      }
      q('.sw2').innerHTML = '<small style="direction:rtl;display:block">أفتح → أغمق (نفس اللون، إضاءة ٩٠٪ لـ ١٠٪):</small>' + sw;
      root.querySelectorAll('.crow,.swatch').forEach(e => e.addEventListener('click', () => cp(e.getAttribute('data-v'))));
    }
    show();
  }
  function exposure(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp N" type="number" step="any" placeholder="الفتحة f/" value="8"><input class="inp t" dir="ltr" placeholder="الغالق: 1/125 أو 0.5" value="1/125"></div>
      <div class="field-row"><input class="inp iso" type="number" step="any" placeholder="ISO" value="100"></div>
      <div class="out">—</div>
      <p class="hint">EV عند ISO 100 = log₂(N² ÷ t) − log₂(ISO ÷ 100). EV أعلى = مشهد أسطع. لنفس EV: لما تفتح الفتحة نص ستوب لازم تقصّر الغالق بنفس القدر.</p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const N = nv(root, '.N'), iso_ = nv(root, '.iso'); let t = q('.t').value.trim(); let tv;
      if (t.indexOf('/') > 0) { const p = t.split('/'); tv = parseFloat(p[0]) / parseFloat(p[1]); } else tv = parseFloat(t);
      if (!(N > 0) || !(tv > 0) || !(iso_ > 0)) { q('.out').textContent = '—'; return; }
      const ev = Math.log2(N * N / tv) - Math.log2(iso_ / 100);
      q('.out').innerHTML = `EV ${ev.toFixed(1)} <small>(عند ISO ${fmt(iso_)})</small>`;
    });
  }
  var qrcodegen;
  (function (qrcodegen) {
      /*
       * A QR Code symbol, which is a type of two-dimension barcode.
       * Invented by Denso Wave and described in the ISO/IEC 18004 standard.
       * Instances of this class represent an immutable square grid of dark and light cells.
       * The class provides static factory functions to create a QR Code from text or binary data.
       * The class covers the QR Code Model 2 specification, supporting all versions (sizes)
       * from 1 to 40, all 4 error correction levels, and 4 character encoding modes.
       *
       * Ways to create a QR Code object:
       * - High level: Take the payload data and call QrCode.encodeText() or QrCode.encodeBinary().
       * - Mid level: Custom-make the list of segments and call QrCode.encodeSegments().
       * - Low level: Custom-make the array of data codeword bytes (including
       *   segment headers and final padding, excluding error correction codewords),
       *   supply the appropriate version number, and call the QrCode() constructor.
       * (Note that all ways require supplying the desired error correction level.)
       */
      class QrCode {
          /*-- Constructor (low level) and fields --*/
          // Creates a new QR Code with the given version number,
          // error correction level, data codeword bytes, and mask number.
          // This is a low-level API that most users should not use directly.
          // A mid-level API is the encodeSegments() function.
          constructor(
          // The version number of this QR Code, which is between 1 and 40 (inclusive).
          // This determines the size of this barcode.
          version, 
          // The error correction level used in this QR Code.
          errorCorrectionLevel, dataCodewords, msk) {
              this.version = version;
              this.errorCorrectionLevel = errorCorrectionLevel;
              // The modules of this QR Code (false = light, true = dark).
              // Immutable after constructor finishes. Accessed through getModule().
              this.modules = [];
              // Indicates function modules that are not subjected to masking. Discarded when constructor finishes.
              this.isFunction = [];
              // Check scalar arguments
              if (version < QrCode.MIN_VERSION || version > QrCode.MAX_VERSION)
                  throw new RangeError("Version value out of range");
              if (msk < -1 || msk > 7)
                  throw new RangeError("Mask value out of range");
              this.size = version * 4 + 17;
              // Initialize both grids to be size*size arrays of Boolean false
              let row = [];
              for (let i = 0; i < this.size; i++)
                  row.push(false);
              for (let i = 0; i < this.size; i++) {
                  this.modules.push(row.slice()); // Initially all light
                  this.isFunction.push(row.slice());
              }
              // Compute ECC, draw modules
              this.drawFunctionPatterns();
              const allCodewords = this.addEccAndInterleave(dataCodewords);
              this.drawCodewords(allCodewords);
              // Do masking
              if (msk == -1) { // Automatically choose best mask
                  let minPenalty = 1000000000;
                  for (let i = 0; i < 8; i++) {
                      this.applyMask(i);
                      this.drawFormatBits(i);
                      const penalty = this.getPenaltyScore();
                      if (penalty < minPenalty) {
                          msk = i;
                          minPenalty = penalty;
                      }
                      this.applyMask(i); // Undoes the mask due to XOR
                  }
              }
              assert(0 <= msk && msk <= 7);
              this.mask = msk;
              this.applyMask(msk); // Apply the final choice of mask
              this.drawFormatBits(msk); // Overwrite old format bits
              this.isFunction = [];
          }
          /*-- Static factory functions (high level) --*/
          // Returns a QR Code representing the given Unicode text string at the given error correction level.
          // As a conservative upper bound, this function is guaranteed to succeed for strings that have 738 or fewer
          // Unicode code points (not UTF-16 code units) if the low error correction level is used. The smallest possible
          // QR Code version is automatically chosen for the output. The ECC level of the result may be higher than the
          // ecl argument if it can be done without increasing the version.
          static encodeText(text, ecl) {
              const segs = qrcodegen.QrSegment.makeSegments(text);
              return QrCode.encodeSegments(segs, ecl);
          }
          // Returns a QR Code representing the given binary data at the given error correction level.
          // This function always encodes using the binary segment mode, not any text mode. The maximum number of
          // bytes allowed is 2953. The smallest possible QR Code version is automatically chosen for the output.
          // The ECC level of the result may be higher than the ecl argument if it can be done without increasing the version.
          static encodeBinary(data, ecl) {
              const seg = qrcodegen.QrSegment.makeBytes(data);
              return QrCode.encodeSegments([seg], ecl);
          }
          /*-- Static factory functions (mid level) --*/
          // Returns a QR Code representing the given segments with the given encoding parameters.
          // The smallest possible QR Code version within the given range is automatically
          // chosen for the output. Iff boostEcl is true, then the ECC level of the result
          // may be higher than the ecl argument if it can be done without increasing the
          // version. The mask number is either between 0 to 7 (inclusive) to force that
          // mask, or -1 to automatically choose an appropriate mask (which may be slow).
          // This function allows the user to create a custom sequence of segments that switches
          // between modes (such as alphanumeric and byte) to encode text in less space.
          // This is a mid-level API; the high-level API is encodeText() and encodeBinary().
          static encodeSegments(segs, ecl, minVersion = 1, maxVersion = 40, mask = -1, boostEcl = true) {
              if (!(QrCode.MIN_VERSION <= minVersion && minVersion <= maxVersion && maxVersion <= QrCode.MAX_VERSION)
                  || mask < -1 || mask > 7)
                  throw new RangeError("Invalid value");
              // Find the minimal version number to use
              let version;
              let dataUsedBits;
              for (version = minVersion;; version++) {
                  const dataCapacityBits = QrCode.getNumDataCodewords(version, ecl) * 8; // Number of data bits available
                  const usedBits = QrSegment.getTotalBits(segs, version);
                  if (usedBits <= dataCapacityBits) {
                      dataUsedBits = usedBits;
                      break; // This version number is found to be suitable
                  }
                  if (version >= maxVersion) // All versions in the range could not fit the given data
                      throw new RangeError("Data too long");
              }
              // Increase the error correction level while the data still fits in the current version number
              for (const newEcl of [QrCode.Ecc.MEDIUM, QrCode.Ecc.QUARTILE, QrCode.Ecc.HIGH]) { // From low to high
                  if (boostEcl && dataUsedBits <= QrCode.getNumDataCodewords(version, newEcl) * 8)
                      ecl = newEcl;
              }
              // Concatenate all segments to create the data bit string
              let bb = [];
              for (const seg of segs) {
                  appendBits(seg.mode.modeBits, 4, bb);
                  appendBits(seg.numChars, seg.mode.numCharCountBits(version), bb);
                  for (const b of seg.getData())
                      bb.push(b);
              }
              assert(bb.length == dataUsedBits);
              // Add terminator and pad up to a byte if applicable
              const dataCapacityBits = QrCode.getNumDataCodewords(version, ecl) * 8;
              assert(bb.length <= dataCapacityBits);
              appendBits(0, Math.min(4, dataCapacityBits - bb.length), bb);
              appendBits(0, (8 - bb.length % 8) % 8, bb);
              assert(bb.length % 8 == 0);
              // Pad with alternating bytes until data capacity is reached
              for (let padByte = 0xEC; bb.length < dataCapacityBits; padByte ^= 0xEC ^ 0x11)
                  appendBits(padByte, 8, bb);
              // Pack bits into bytes in big endian
              let dataCodewords = [];
              while (dataCodewords.length * 8 < bb.length)
                  dataCodewords.push(0);
              bb.forEach((b, i) => dataCodewords[i >>> 3] |= b << (7 - (i & 7)));
              // Create the QR Code object
              return new QrCode(version, ecl, dataCodewords, mask);
          }
          /*-- Accessor methods --*/
          // Returns the color of the module (pixel) at the given coordinates, which is false
          // for light or true for dark. The top left corner has the coordinates (x=0, y=0).
          // If the given coordinates are out of bounds, then false (light) is returned.
          getModule(x, y) {
              return 0 <= x && x < this.size && 0 <= y && y < this.size && this.modules[y][x];
          }
          /*-- Private helper methods for constructor: Drawing function modules --*/
          // Reads this object's version field, and draws and marks all function modules.
          drawFunctionPatterns() {
              // Draw horizontal and vertical timing patterns
              for (let i = 0; i < this.size; i++) {
                  this.setFunctionModule(6, i, i % 2 == 0);
                  this.setFunctionModule(i, 6, i % 2 == 0);
              }
              // Draw 3 finder patterns (all corners except bottom right; overwrites some timing modules)
              this.drawFinderPattern(3, 3);
              this.drawFinderPattern(this.size - 4, 3);
              this.drawFinderPattern(3, this.size - 4);
              // Draw numerous alignment patterns
              const alignPatPos = this.getAlignmentPatternPositions();
              const numAlign = alignPatPos.length;
              for (let i = 0; i < numAlign; i++) {
                  for (let j = 0; j < numAlign; j++) {
                      // Don't draw on the three finder corners
                      if (!(i == 0 && j == 0 || i == 0 && j == numAlign - 1 || i == numAlign - 1 && j == 0))
                          this.drawAlignmentPattern(alignPatPos[i], alignPatPos[j]);
                  }
              }
              // Draw configuration data
              this.drawFormatBits(0); // Dummy mask value; overwritten later in the constructor
              this.drawVersion();
          }
          // Draws two copies of the format bits (with its own error correction code)
          // based on the given mask and this object's error correction level field.
          drawFormatBits(mask) {
              // Calculate error correction code and pack bits
              const data = this.errorCorrectionLevel.formatBits << 3 | mask; // errCorrLvl is uint2, mask is uint3
              let rem = data;
              for (let i = 0; i < 10; i++)
                  rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
              const bits = (data << 10 | rem) ^ 0x5412; // uint15
              assert(bits >>> 15 == 0);
              // Draw first copy
              for (let i = 0; i <= 5; i++)
                  this.setFunctionModule(8, i, getBit(bits, i));
              this.setFunctionModule(8, 7, getBit(bits, 6));
              this.setFunctionModule(8, 8, getBit(bits, 7));
              this.setFunctionModule(7, 8, getBit(bits, 8));
              for (let i = 9; i < 15; i++)
                  this.setFunctionModule(14 - i, 8, getBit(bits, i));
              // Draw second copy
              for (let i = 0; i < 8; i++)
                  this.setFunctionModule(this.size - 1 - i, 8, getBit(bits, i));
              for (let i = 8; i < 15; i++)
                  this.setFunctionModule(8, this.size - 15 + i, getBit(bits, i));
              this.setFunctionModule(8, this.size - 8, true); // Always dark
          }
          // Draws two copies of the version bits (with its own error correction code),
          // based on this object's version field, iff 7 <= version <= 40.
          drawVersion() {
              if (this.version < 7)
                  return;
              // Calculate error correction code and pack bits
              let rem = this.version; // version is uint6, in the range [7, 40]
              for (let i = 0; i < 12; i++)
                  rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25);
              const bits = this.version << 12 | rem; // uint18
              assert(bits >>> 18 == 0);
              // Draw two copies
              for (let i = 0; i < 18; i++) {
                  const color = getBit(bits, i);
                  const a = this.size - 11 + i % 3;
                  const b = Math.floor(i / 3);
                  this.setFunctionModule(a, b, color);
                  this.setFunctionModule(b, a, color);
              }
          }
          // Draws a 9*9 finder pattern including the border separator,
          // with the center module at (x, y). Modules can be out of bounds.
          drawFinderPattern(x, y) {
              for (let dy = -4; dy <= 4; dy++) {
                  for (let dx = -4; dx <= 4; dx++) {
                      const dist = Math.max(Math.abs(dx), Math.abs(dy)); // Chebyshev/infinity norm
                      const xx = x + dx;
                      const yy = y + dy;
                      if (0 <= xx && xx < this.size && 0 <= yy && yy < this.size)
                          this.setFunctionModule(xx, yy, dist != 2 && dist != 4);
                  }
              }
          }
          // Draws a 5*5 alignment pattern, with the center module
          // at (x, y). All modules must be in bounds.
          drawAlignmentPattern(x, y) {
              for (let dy = -2; dy <= 2; dy++) {
                  for (let dx = -2; dx <= 2; dx++)
                      this.setFunctionModule(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) != 1);
              }
          }
          // Sets the color of a module and marks it as a function module.
          // Only used by the constructor. Coordinates must be in bounds.
          setFunctionModule(x, y, isDark) {
              this.modules[y][x] = isDark;
              this.isFunction[y][x] = true;
          }
          /*-- Private helper methods for constructor: Codewords and masking --*/
          // Returns a new byte string representing the given data with the appropriate error correction
          // codewords appended to it, based on this object's version and error correction level.
          addEccAndInterleave(data) {
              const ver = this.version;
              const ecl = this.errorCorrectionLevel;
              if (data.length != QrCode.getNumDataCodewords(ver, ecl))
                  throw new RangeError("Invalid argument");
              // Calculate parameter numbers
              const numBlocks = QrCode.NUM_ERROR_CORRECTION_BLOCKS[ecl.ordinal][ver];
              const blockEccLen = QrCode.ECC_CODEWORDS_PER_BLOCK[ecl.ordinal][ver];
              const rawCodewords = Math.floor(QrCode.getNumRawDataModules(ver) / 8);
              const numShortBlocks = numBlocks - rawCodewords % numBlocks;
              const shortBlockLen = Math.floor(rawCodewords / numBlocks);
              // Split data into blocks and append ECC to each block
              let blocks = [];
              const rsDiv = QrCode.reedSolomonComputeDivisor(blockEccLen);
              for (let i = 0, k = 0; i < numBlocks; i++) {
                  let dat = data.slice(k, k + shortBlockLen - blockEccLen + (i < numShortBlocks ? 0 : 1));
                  k += dat.length;
                  const ecc = QrCode.reedSolomonComputeRemainder(dat, rsDiv);
                  if (i < numShortBlocks)
                      dat.push(0);
                  blocks.push(dat.concat(ecc));
              }
              // Interleave (not concatenate) the bytes from every block into a single sequence
              let result = [];
              for (let i = 0; i < blocks[0].length; i++) {
                  blocks.forEach((block, j) => {
                      // Skip the padding byte in short blocks
                      if (i != shortBlockLen - blockEccLen || j >= numShortBlocks)
                          result.push(block[i]);
                  });
              }
              assert(result.length == rawCodewords);
              return result;
          }
          // Draws the given sequence of 8-bit codewords (data and error correction) onto the entire
          // data area of this QR Code. Function modules need to be marked off before this is called.
          drawCodewords(data) {
              if (data.length != Math.floor(QrCode.getNumRawDataModules(this.version) / 8))
                  throw new RangeError("Invalid argument");
              let i = 0; // Bit index into the data
              // Do the funny zigzag scan
              for (let right = this.size - 1; right >= 1; right -= 2) { // Index of right column in each column pair
                  if (right == 6)
                      right = 5;
                  for (let vert = 0; vert < this.size; vert++) { // Vertical counter
                      for (let j = 0; j < 2; j++) {
                          const x = right - j; // Actual x coordinate
                          const upward = ((right + 1) & 2) == 0;
                          const y = upward ? this.size - 1 - vert : vert; // Actual y coordinate
                          if (!this.isFunction[y][x] && i < data.length * 8) {
                              this.modules[y][x] = getBit(data[i >>> 3], 7 - (i & 7));
                              i++;
                          }
                          // If this QR Code has any remainder bits (0 to 7), they were assigned as
                          // 0/false/light by the constructor and are left unchanged by this method
                      }
                  }
              }
              assert(i == data.length * 8);
          }
          // XORs the codeword modules in this QR Code with the given mask pattern.
          // The function modules must be marked and the codeword bits must be drawn
          // before masking. Due to the arithmetic of XOR, calling applyMask() with
          // the same mask value a second time will undo the mask. A final well-formed
          // QR Code needs exactly one (not zero, two, etc.) mask applied.
          applyMask(mask) {
              if (mask < 0 || mask > 7)
                  throw new RangeError("Mask value out of range");
              for (let y = 0; y < this.size; y++) {
                  for (let x = 0; x < this.size; x++) {
                      let invert;
                      switch (mask) {
                          case 0:
                              invert = (x + y) % 2 == 0;
                              break;
                          case 1:
                              invert = y % 2 == 0;
                              break;
                          case 2:
                              invert = x % 3 == 0;
                              break;
                          case 3:
                              invert = (x + y) % 3 == 0;
                              break;
                          case 4:
                              invert = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 == 0;
                              break;
                          case 5:
                              invert = x * y % 2 + x * y % 3 == 0;
                              break;
                          case 6:
                              invert = (x * y % 2 + x * y % 3) % 2 == 0;
                              break;
                          case 7:
                              invert = ((x + y) % 2 + x * y % 3) % 2 == 0;
                              break;
                          default: throw new Error("Unreachable");
                      }
                      if (!this.isFunction[y][x] && invert)
                          this.modules[y][x] = !this.modules[y][x];
                  }
              }
          }
          // Calculates and returns the penalty score based on state of this QR Code's current modules.
          // This is used by the automatic mask choice algorithm to find the mask pattern that yields the lowest score.
          getPenaltyScore() {
              let result = 0;
              // Adjacent modules in row having same color, and finder-like patterns
              for (let y = 0; y < this.size; y++) {
                  let runColor = false;
                  let runX = 0;
                  let runHistory = [0, 0, 0, 0, 0, 0, 0];
                  for (let x = 0; x < this.size; x++) {
                      if (this.modules[y][x] == runColor) {
                          runX++;
                          if (runX == 5)
                              result += QrCode.PENALTY_N1;
                          else if (runX > 5)
                              result++;
                      }
                      else {
                          this.finderPenaltyAddHistory(runX, runHistory);
                          if (!runColor)
                              result += this.finderPenaltyCountPatterns(runHistory) * QrCode.PENALTY_N3;
                          runColor = this.modules[y][x];
                          runX = 1;
                      }
                  }
                  result += this.finderPenaltyTerminateAndCount(runColor, runX, runHistory) * QrCode.PENALTY_N3;
              }
              // Adjacent modules in column having same color, and finder-like patterns
              for (let x = 0; x < this.size; x++) {
                  let runColor = false;
                  let runY = 0;
                  let runHistory = [0, 0, 0, 0, 0, 0, 0];
                  for (let y = 0; y < this.size; y++) {
                      if (this.modules[y][x] == runColor) {
                          runY++;
                          if (runY == 5)
                              result += QrCode.PENALTY_N1;
                          else if (runY > 5)
                              result++;
                      }
                      else {
                          this.finderPenaltyAddHistory(runY, runHistory);
                          if (!runColor)
                              result += this.finderPenaltyCountPatterns(runHistory) * QrCode.PENALTY_N3;
                          runColor = this.modules[y][x];
                          runY = 1;
                      }
                  }
                  result += this.finderPenaltyTerminateAndCount(runColor, runY, runHistory) * QrCode.PENALTY_N3;
              }
              // 2*2 blocks of modules having same color
              for (let y = 0; y < this.size - 1; y++) {
                  for (let x = 0; x < this.size - 1; x++) {
                      const color = this.modules[y][x];
                      if (color == this.modules[y][x + 1] &&
                          color == this.modules[y + 1][x] &&
                          color == this.modules[y + 1][x + 1])
                          result += QrCode.PENALTY_N2;
                  }
              }
              // Balance of dark and light modules
              let dark = 0;
              for (const row of this.modules)
                  dark = row.reduce((sum, color) => sum + (color ? 1 : 0), dark);
              const total = this.size * this.size; // Note that size is odd, so dark/total != 1/2
              // Compute the smallest integer k >= 0 such that (45-5k)% <= dark/total <= (55+5k)%
              const k = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1;
              assert(0 <= k && k <= 9);
              result += k * QrCode.PENALTY_N4;
              assert(0 <= result && result <= 2568888); // Non-tight upper bound based on default values of PENALTY_N1, ..., N4
              return result;
          }
          /*-- Private helper functions --*/
          // Returns an ascending list of positions of alignment patterns for this version number.
          // Each position is in the range [0,177), and are used on both the x and y axes.
          // This could be implemented as lookup table of 40 variable-length lists of integers.
          getAlignmentPatternPositions() {
              if (this.version == 1)
                  return [];
              else {
                  const numAlign = Math.floor(this.version / 7) + 2;
                  const step = (this.version == 32) ? 26 :
                      Math.ceil((this.version * 4 + 4) / (numAlign * 2 - 2)) * 2;
                  let result = [6];
                  for (let pos = this.size - 7; result.length < numAlign; pos -= step)
                      result.splice(1, 0, pos);
                  return result;
              }
          }
          // Returns the number of data bits that can be stored in a QR Code of the given version number, after
          // all function modules are excluded. This includes remainder bits, so it might not be a multiple of 8.
          // The result is in the range [208, 29648]. This could be implemented as a 40-entry lookup table.
          static getNumRawDataModules(ver) {
              if (ver < QrCode.MIN_VERSION || ver > QrCode.MAX_VERSION)
                  throw new RangeError("Version number out of range");
              let result = (16 * ver + 128) * ver + 64;
              if (ver >= 2) {
                  const numAlign = Math.floor(ver / 7) + 2;
                  result -= (25 * numAlign - 10) * numAlign - 55;
                  if (ver >= 7)
                      result -= 36;
              }
              assert(208 <= result && result <= 29648);
              return result;
          }
          // Returns the number of 8-bit data (i.e. not error correction) codewords contained in any
          // QR Code of the given version number and error correction level, with remainder bits discarded.
          // This stateless pure function could be implemented as a (40*4)-cell lookup table.
          static getNumDataCodewords(ver, ecl) {
              return Math.floor(QrCode.getNumRawDataModules(ver) / 8) -
                  QrCode.ECC_CODEWORDS_PER_BLOCK[ecl.ordinal][ver] *
                      QrCode.NUM_ERROR_CORRECTION_BLOCKS[ecl.ordinal][ver];
          }
          // Returns a Reed-Solomon ECC generator polynomial for the given degree. This could be
          // implemented as a lookup table over all possible parameter values, instead of as an algorithm.
          static reedSolomonComputeDivisor(degree) {
              if (degree < 1 || degree > 255)
                  throw new RangeError("Degree out of range");
              // Polynomial coefficients are stored from highest to lowest power, excluding the leading term which is always 1.
              // For example the polynomial x^3 + 255x^2 + 8x + 93 is stored as the uint8 array [255, 8, 93].
              let result = [];
              for (let i = 0; i < degree - 1; i++)
                  result.push(0);
              result.push(1); // Start off with the monomial x^0
              // Compute the product polynomial (x - r^0) * (x - r^1) * (x - r^2) * ... * (x - r^{degree-1}),
              // and drop the highest monomial term which is always 1x^degree.
              // Note that r = 0x02, which is a generator element of this field GF(2^8/0x11D).
              let root = 1;
              for (let i = 0; i < degree; i++) {
                  // Multiply the current product by (x - r^i)
                  for (let j = 0; j < result.length; j++) {
                      result[j] = QrCode.reedSolomonMultiply(result[j], root);
                      if (j + 1 < result.length)
                          result[j] ^= result[j + 1];
                  }
                  root = QrCode.reedSolomonMultiply(root, 0x02);
              }
              return result;
          }
          // Returns the Reed-Solomon error correction codeword for the given data and divisor polynomials.
          static reedSolomonComputeRemainder(data, divisor) {
              let result = divisor.map(_ => 0);
              for (const b of data) { // Polynomial division
                  const factor = b ^ result.shift();
                  result.push(0);
                  divisor.forEach((coef, i) => result[i] ^= QrCode.reedSolomonMultiply(coef, factor));
              }
              return result;
          }
          // Returns the product of the two given field elements modulo GF(2^8/0x11D). The arguments and result
          // are unsigned 8-bit integers. This could be implemented as a lookup table of 256*256 entries of uint8.
          static reedSolomonMultiply(x, y) {
              if (x >>> 8 != 0 || y >>> 8 != 0)
                  throw new RangeError("Byte out of range");
              // Russian peasant multiplication
              let z = 0;
              for (let i = 7; i >= 0; i--) {
                  z = (z << 1) ^ ((z >>> 7) * 0x11D);
                  z ^= ((y >>> i) & 1) * x;
              }
              assert(z >>> 8 == 0);
              return z;
          }
          // Can only be called immediately after a light run is added, and
          // returns either 0, 1, or 2. A helper function for getPenaltyScore().
          finderPenaltyCountPatterns(runHistory) {
              const n = runHistory[1];
              assert(n <= this.size * 3);
              const core = n > 0 && runHistory[2] == n && runHistory[3] == n * 3 && runHistory[4] == n && runHistory[5] == n;
              return (core && runHistory[0] >= n * 4 && runHistory[6] >= n ? 1 : 0)
                  + (core && runHistory[6] >= n * 4 && runHistory[0] >= n ? 1 : 0);
          }
          // Must be called at the end of a line (row or column) of modules. A helper function for getPenaltyScore().
          finderPenaltyTerminateAndCount(currentRunColor, currentRunLength, runHistory) {
              if (currentRunColor) { // Terminate dark run
                  this.finderPenaltyAddHistory(currentRunLength, runHistory);
                  currentRunLength = 0;
              }
              currentRunLength += this.size; // Add light border to final run
              this.finderPenaltyAddHistory(currentRunLength, runHistory);
              return this.finderPenaltyCountPatterns(runHistory);
          }
          // Pushes the given value to the front and drops the last value. A helper function for getPenaltyScore().
          finderPenaltyAddHistory(currentRunLength, runHistory) {
              if (runHistory[0] == 0)
                  currentRunLength += this.size; // Add light border to initial run
              runHistory.pop();
              runHistory.unshift(currentRunLength);
          }
      }
      /*-- Constants and tables --*/
      // The minimum version number supported in the QR Code Model 2 standard.
      QrCode.MIN_VERSION = 1;
      // The maximum version number supported in the QR Code Model 2 standard.
      QrCode.MAX_VERSION = 40;
      // For use in getPenaltyScore(), when evaluating which mask is best.
      QrCode.PENALTY_N1 = 3;
      QrCode.PENALTY_N2 = 3;
      QrCode.PENALTY_N3 = 40;
      QrCode.PENALTY_N4 = 10;
      QrCode.ECC_CODEWORDS_PER_BLOCK = [
          // Version: (note that index 0 is for padding, and is set to an illegal value)
          //0,  1,  2,  3,  4,  5,  6,  7,  8,  9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40    Error correction level
          [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
          [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
          [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
          [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30], // High
      ];
      QrCode.NUM_ERROR_CORRECTION_BLOCKS = [
          // Version: (note that index 0 is for padding, and is set to an illegal value)
          //0, 1, 2, 3, 4, 5, 6, 7, 8, 9,10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40    Error correction level
          [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
          [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
          [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
          [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81], // High
      ];
      qrcodegen.QrCode = QrCode;
      // Appends the given number of low-order bits of the given value
      // to the given buffer. Requires 0 <= len <= 31 and 0 <= val < 2^len.
      function appendBits(val, len, bb) {
          if (len < 0 || len > 31 || val >>> len != 0)
              throw new RangeError("Value out of range");
          for (let i = len - 1; i >= 0; i--) // Append bit by bit
              bb.push((val >>> i) & 1);
      }
      // Returns true iff the i'th bit of x is set to 1.
      function getBit(x, i) {
          return ((x >>> i) & 1) != 0;
      }
      // Throws an exception if the given condition is false.
      function assert(cond) {
          if (!cond)
              throw new Error("Assertion error");
      }
      /*
       * A segment of character/binary/control data in a QR Code symbol.
       * Instances of this class are immutable.
       * The mid-level way to create a segment is to take the payload data
       * and call a static factory function such as QrSegment.makeNumeric().
       * The low-level way to create a segment is to custom-make the bit buffer
       * and call the QrSegment() constructor with appropriate values.
       * This segment class imposes no length restrictions, but QR Codes have restrictions.
       * Even in the most favorable conditions, a QR Code can only hold 7089 characters of data.
       * Any segment longer than this is meaningless for the purpose of generating QR Codes.
       */
      class QrSegment {
          /*-- Constructor (low level) and fields --*/
          // Creates a new QR Code segment with the given attributes and data.
          // The character count (numChars) must agree with the mode and the bit buffer length,
          // but the constraint isn't checked. The given bit buffer is cloned and stored.
          constructor(
          // The mode indicator of this segment.
          mode, 
          // The length of this segment's unencoded data. Measured in characters for
          // numeric/alphanumeric/kanji mode, bytes for byte mode, and 0 for ECI mode.
          // Always zero or positive. Not the same as the data's bit length.
          numChars, 
          // The data bits of this segment. Accessed through getData().
          bitData) {
              this.mode = mode;
              this.numChars = numChars;
              this.bitData = bitData;
              if (numChars < 0)
                  throw new RangeError("Invalid argument");
              this.bitData = bitData.slice(); // Make defensive copy
          }
          /*-- Static factory functions (mid level) --*/
          // Returns a segment representing the given binary data encoded in
          // byte mode. All input byte arrays are acceptable. Any text string
          // can be converted to UTF-8 bytes and encoded as a byte mode segment.
          static makeBytes(data) {
              let bb = [];
              for (const b of data)
                  appendBits(b, 8, bb);
              return new QrSegment(QrSegment.Mode.BYTE, data.length, bb);
          }
          // Returns a segment representing the given string of decimal digits encoded in numeric mode.
          static makeNumeric(digits) {
              if (!QrSegment.isNumeric(digits))
                  throw new RangeError("String contains non-numeric characters");
              let bb = [];
              for (let i = 0; i < digits.length;) { // Consume up to 3 digits per iteration
                  const n = Math.min(digits.length - i, 3);
                  appendBits(parseInt(digits.substring(i, i + n), 10), n * 3 + 1, bb);
                  i += n;
              }
              return new QrSegment(QrSegment.Mode.NUMERIC, digits.length, bb);
          }
          // Returns a segment representing the given text string encoded in alphanumeric mode.
          // The characters allowed are: 0 to 9, A to Z (uppercase only), space,
          // dollar, percent, asterisk, plus, hyphen, period, slash, colon.
          static makeAlphanumeric(text) {
              if (!QrSegment.isAlphanumeric(text))
                  throw new RangeError("String contains unencodable characters in alphanumeric mode");
              let bb = [];
              let i;
              for (i = 0; i + 2 <= text.length; i += 2) { // Process groups of 2
                  let temp = QrSegment.ALPHANUMERIC_CHARSET.indexOf(text.charAt(i)) * 45;
                  temp += QrSegment.ALPHANUMERIC_CHARSET.indexOf(text.charAt(i + 1));
                  appendBits(temp, 11, bb);
              }
              if (i < text.length) // 1 character remaining
                  appendBits(QrSegment.ALPHANUMERIC_CHARSET.indexOf(text.charAt(i)), 6, bb);
              return new QrSegment(QrSegment.Mode.ALPHANUMERIC, text.length, bb);
          }
          // Returns a new mutable list of zero or more segments to represent the given Unicode text string.
          // The result may use various segment modes and switch modes to optimize the length of the bit stream.
          static makeSegments(text) {
              // Select the most efficient segment encoding automatically
              if (text == "")
                  return [];
              else if (QrSegment.isNumeric(text))
                  return [QrSegment.makeNumeric(text)];
              else if (QrSegment.isAlphanumeric(text))
                  return [QrSegment.makeAlphanumeric(text)];
              else
                  return [QrSegment.makeBytes(QrSegment.toUtf8ByteArray(text))];
          }
          // Returns a segment representing an Extended Channel Interpretation
          // (ECI) designator with the given assignment value.
          static makeEci(assignVal) {
              let bb = [];
              if (assignVal < 0)
                  throw new RangeError("ECI assignment value out of range");
              else if (assignVal < (1 << 7))
                  appendBits(assignVal, 8, bb);
              else if (assignVal < (1 << 14)) {
                  appendBits(0b10, 2, bb);
                  appendBits(assignVal, 14, bb);
              }
              else if (assignVal < 1000000) {
                  appendBits(0b110, 3, bb);
                  appendBits(assignVal, 21, bb);
              }
              else
                  throw new RangeError("ECI assignment value out of range");
              return new QrSegment(QrSegment.Mode.ECI, 0, bb);
          }
          // Tests whether the given string can be encoded as a segment in numeric mode.
          // A string is encodable iff each character is in the range 0 to 9.
          static isNumeric(text) {
              return QrSegment.NUMERIC_REGEX.test(text);
          }
          // Tests whether the given string can be encoded as a segment in alphanumeric mode.
          // A string is encodable iff each character is in the following set: 0 to 9, A to Z
          // (uppercase only), space, dollar, percent, asterisk, plus, hyphen, period, slash, colon.
          static isAlphanumeric(text) {
              return QrSegment.ALPHANUMERIC_REGEX.test(text);
          }
          /*-- Methods --*/
          // Returns a new copy of the data bits of this segment.
          getData() {
              return this.bitData.slice(); // Make defensive copy
          }
          // (Package-private) Calculates and returns the number of bits needed to encode the given segments at
          // the given version. The result is infinity if a segment has too many characters to fit its length field.
          static getTotalBits(segs, version) {
              let result = 0;
              for (const seg of segs) {
                  const ccbits = seg.mode.numCharCountBits(version);
                  if (seg.numChars >= (1 << ccbits))
                      return Infinity; // The segment's length doesn't fit the field's bit width
                  result += 4 + ccbits + seg.bitData.length;
              }
              return result;
          }
          // Returns a new array of bytes representing the given string encoded in UTF-8.
          static toUtf8ByteArray(str) {
              str = encodeURI(str);
              let result = [];
              for (let i = 0; i < str.length; i++) {
                  if (str.charAt(i) != "%")
                      result.push(str.charCodeAt(i));
                  else {
                      result.push(parseInt(str.substring(i + 1, i + 3), 16));
                      i += 2;
                  }
              }
              return result;
          }
      }
      /*-- Constants --*/
      // Describes precisely all strings that are encodable in numeric mode.
      QrSegment.NUMERIC_REGEX = /^[0-9]*$/;
      // Describes precisely all strings that are encodable in alphanumeric mode.
      QrSegment.ALPHANUMERIC_REGEX = /^[A-Z0-9 $%*+.\/:-]*$/;
      // The set of all legal characters in alphanumeric mode,
      // where each character value maps to the index in the string.
      QrSegment.ALPHANUMERIC_CHARSET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:";
      qrcodegen.QrSegment = QrSegment;
  })(qrcodegen || (qrcodegen = {}));
  (function (qrcodegen) {
      var QrCode;
      (function (QrCode) {
          /*
           * The error correction level in a QR Code symbol. Immutable.
           */
          class Ecc {
              /*-- Constructor and fields --*/
              constructor(
              // In the range 0 to 3 (unsigned 2-bit integer).
              ordinal, 
              // (Package-private) In the range 0 to 3 (unsigned 2-bit integer).
              formatBits) {
                  this.ordinal = ordinal;
                  this.formatBits = formatBits;
              }
          }
          /*-- Constants --*/
          Ecc.LOW = new Ecc(0, 1); // The QR Code can tolerate about  7% erroneous codewords
          Ecc.MEDIUM = new Ecc(1, 0); // The QR Code can tolerate about 15% erroneous codewords
          Ecc.QUARTILE = new Ecc(2, 3); // The QR Code can tolerate about 25% erroneous codewords
          Ecc.HIGH = new Ecc(3, 2); // The QR Code can tolerate about 30% erroneous codewords
          QrCode.Ecc = Ecc;
      })(QrCode = qrcodegen.QrCode || (qrcodegen.QrCode = {}));
  })(qrcodegen || (qrcodegen = {}));
  (function (qrcodegen) {
      var QrSegment;
      (function (QrSegment) {
          /*
           * Describes how a segment's data bits are interpreted. Immutable.
           */
          class Mode {
              /*-- Constructor and fields --*/
              constructor(
              // The mode indicator bits, which is a uint4 value (range 0 to 15).
              modeBits, 
              // Number of character count bits for three different version ranges.
              numBitsCharCount) {
                  this.modeBits = modeBits;
                  this.numBitsCharCount = numBitsCharCount;
              }
              /*-- Method --*/
              // (Package-private) Returns the bit width of the character count field for a segment in
              // this mode in a QR Code at the given version number. The result is in the range [0, 16].
              numCharCountBits(ver) {
                  return this.numBitsCharCount[Math.floor((ver + 7) / 17)];
              }
          }
          /*-- Constants --*/
          Mode.NUMERIC = new Mode(0x1, [10, 12, 14]);
          Mode.ALPHANUMERIC = new Mode(0x2, [9, 11, 13]);
          Mode.BYTE = new Mode(0x4, [8, 16, 16]);
          Mode.KANJI = new Mode(0x8, [8, 10, 12]);
          Mode.ECI = new Mode(0x7, [0, 0, 0]);
          QrSegment.Mode = Mode;
      })(QrSegment = qrcodegen.QrSegment || (qrcodegen.QrSegment = {}));
  })(qrcodegen || (qrcodegen = {}));
  /* نفس المولّد متاح لبقية الموقع (كارت اللاعب/الشارة) من غير ما نكرّره */
  try { window.VHQR = qrcodegen; } catch (e) { }
  
  function qr(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><select class="inp mode"><option value="text">نص أو لينك</option><option value="wifi">شبكة واي فاي</option></select>
        <select class="inp ecc"><option value="MEDIUM" selected>تصحيح أخطاء M</option><option value="LOW">L</option><option value="QUARTILE">Q</option><option value="HIGH">H</option></select></div>
      <div class="txwrap"><div class="field-row"><textarea class="inp tx" rows="3" dir="ltr" placeholder="النص أو اللينك"></textarea></div></div>
      <div class="wifiwrap" hidden>
        <div class="field-row"><input class="inp ssid" placeholder="اسم الشبكة SSID"></div>
        <div class="field-row"><input class="inp pass" placeholder="الباسورد"></div>
        <div class="field-row"><select class="inp enc"><option value="WPA">WPA/WPA2</option><option value="WEP">WEP</option><option value="nopass">مفتوحة</option></select>
          <label style="font-size:13px;opacity:.8"><input type="checkbox" class="hid"> شبكة مخفية</label></div>
      </div>
      <div class="field-row"><label style="font-size:13px;opacity:.8">لون الكود <input class="inp fg" type="color" value="#000000"></label>
        <label style="font-size:13px;opacity:.8">الخلفية <input class="inp bg" type="color" value="#ffffff"></label></div>
      <div class="field-row"><button class="btn gen" type="button">ولّد الكود</button>
        <a class="btn ghost dl" download="qr.png" style="display:none">نزّل PNG</a>
        <a class="btn ghost ds" download="qr.svg" style="display:none">نزّل SVG</a></div>
      <div class="out" style="text-align:center"><canvas class="cv" width="300" height="300" style="max-width:100%;border-radius:8px"></canvas></div>
      <p class="hint">الكود بيتولّد بالكامل في متصفحك — النص والباسورد مبيروحوش لأي سيرفر. QR واي فاي بيدخل الضيف على الشبكة من غير ما تكتب الباسورد. لو حطيت لون غامق على خلفية غامقة ممكن بعض الماسحات متقراهوش.</p></div>`));
    const q = (s) => root.querySelector(s);
    const ECC = { LOW: qrcodegen.QrCode.Ecc.LOW, MEDIUM: qrcodegen.QrCode.Ecc.MEDIUM, QUARTILE: qrcodegen.QrCode.Ecc.QUARTILE, HIGH: qrcodegen.QrCode.Ecc.HIGH };
    const wifiText = () => {
      const e = q('.enc').value;
      const esc = (s) => String(s).replace(/([\\;,":])/g, '\\$1');
      let t = 'WIFI:T:' + e + ';S:' + esc(q('.ssid').value) + ';';
      if (e !== 'nopass') t += 'P:' + esc(q('.pass').value) + ';';
      if (q('.hid').checked) t += 'H:true;';
      return t + ';';
    };
    function gen() {
      const t = q('.mode').value === 'wifi' ? wifiText() : q('.tx').value;
      const cv = q('.cv'), ctx = cv.getContext('2d');
      const fg = q('.fg').value, bg = q('.bg').value;
      ctx.fillStyle = bg; ctx.fillRect(0, 0, cv.width, cv.height);
      q('.dl').style.display = 'none'; q('.ds').style.display = 'none';
      if (!t.trim()) return;
      let code;
      try { code = qrcodegen.QrCode.encodeText(t, ECC[q('.ecc').value] || qrcodegen.QrCode.Ecc.MEDIUM); }
      catch (e) { return; }
      const n = code.size, quiet = 4, cell = Math.floor(cv.width / (n + quiet * 2)), off = Math.floor((cv.width - cell * n) / 2);
      ctx.fillStyle = fg;
      let svg = '';
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (code.getModule(x, y)) { ctx.fillRect(off + x * cell, off + y * cell, cell, cell); svg += 'M' + (x + quiet) + ',' + (y + quiet) + 'h1v1h-1z'; }
      q('.dl').href = cv.toDataURL('image/png'); q('.dl').style.display = '';
      const doc = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (n + quiet * 2) + ' ' + (n + quiet * 2) + '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="' + bg + '"/><path fill="' + fg + '" d="' + svg + '"/></svg>';
      q('.ds').href = 'data:image/svg+xml;base64,' + btoa(doc); q('.ds').style.display = '';
    }
    q('.gen').addEventListener('click', gen);
    q('.tx').addEventListener('input', gen);
    q('.mode').addEventListener('change', () => {
      const w = q('.mode').value === 'wifi';
      q('.wifiwrap').hidden = !w; q('.txwrap').hidden = w; gen();
    });
    root.querySelectorAll('.ssid,.pass,.enc,.hid,.ecc,.fg,.bg').forEach(x => { x.addEventListener('input', gen); x.addEventListener('change', gen); });
  }
  function barcode(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><select class="inp kind"><option value="c128">Code128 (نصوص وأرقام)</option><option value="ean13">EAN-13 (١٢ أو ١٣ رقم)</option></select>
        <input class="inp h" type="number" step="any" value="60" placeholder="ارتفاع الأعمدة" aria-label="الارتفاع"></div>
      <div class="field-row"><input class="inp val" dir="ltr" placeholder="النص أو الرقم" aria-label="القيمة"></div>
      <div class="field-row"><button class="btn gen" type="button">ارسم</button><a class="btn ghost dl" download="barcode.png" style="display:none">نزّل PNG</a></div>
      <div class="out" style="text-align:center;overflow:auto"><canvas class="cv" width="640" height="180" style="max-width:100%;background:#fff;border-radius:8px"></canvas></div>
      <div class="out chk" style="margin-top:8px">—</div>
      <p class="hint">الرسم بالكامل في المتصفح. Code128 بيتحسب بالـchecksum الرسمي (mod 103)، وEAN-13 بيراجع رقم التحقق الأخير ولو كتبت ١٢ رقم بس بيحسبه هو. EAN-13 لازم أرقام بس.</p></div>`));
    const q = (s) => root.querySelector(s);
    const C128 = ["212222","222122","222221","121223","121322","131222","122213","122312","132212","221213","221312","231212","112232","122132","122231","113222","123122","123221","223211","221132","221231","213212","223112","312131","311222","321122","321221","312212","322112","322211","212123","212321","232121","111323","131123","131321","112313","132113","132311","211313","231113","231311","112133","112331","132131","113123","113321","133121","313121","211331","231131","213113","213311","213131","311123","311321","331121","312113","312311","332111","314111","221411","431111","111224","111422","121124","121421","141122","141221","112214","112412","122114","122411","142112","142211","241211","221114","413111","241112","134111","111242","121142","121241","114212","124112","124211","411212","421112","421211","212141","214121","412121","111143","111341","131141","114113","114311","411113","411311","113141","114131","311141","411131","211412","211214","211232","2331112"];
    const EAN_L = ['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'];
    const EAN_G = ['0100111','0110011','0011011','0100001','0011101','0111001','0000101','0010001','0001001','0010111'];
    const EAN_R = ['1110010','1100110','1101100','1000010','1011100','1001110','1010000','1000100','1001000','1110100'];
    const PARITY = ['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];
    const eanCheck = (d) => {
      let sum = 0;
      for (let i = 0; i < d.length; i++) sum += (+d[i]) * (i % 2 === 0 ? 1 : 3);
      return (10 - (sum % 10)) % 10;
    };
    function code128(str) {
      const vals = [];
      for (let i = 0; i < str.length; i++) {
        const c = str.charCodeAt(i);
        if (c < 32 || c > 126) return null;
        vals.push(c - 32);
      }
      const seq = [104].concat(vals);
      let sum = 104;
      for (let i = 0; i < vals.length; i++) sum += vals[i] * (i + 1);
      const check = sum % 103;
      return { modules: seq.concat([check, 106]).map(v => C128[v]).join(''), check };
    }
    function ean13(str) {
      const d = str.replace(/\D/g, '');
      if (d.length === 12) { const cd = eanCheck(d); return { digits: d + cd, cd, added: true }; }
      if (d.length === 13) { const cd = eanCheck(d.slice(0, 12)); return { digits: d, cd, added: false, valid: cd === +d[12] }; }
      return null;
    }
    function draw() {
      const cv = q('.cv'), ctx = cv.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
      q('.dl').style.display = 'none';
      const val = q('.val').value.trim();
      const h = Math.min(140, Math.max(30, parseFloat(q('.h').value) || 60));
      let modules = '', label = '', note = '';
      if (!val) { q('.chk').textContent = '—'; return; }
      if (q('.kind').value === 'c128') {
        const r = code128(val);
        if (!r) { q('.chk').innerHTML = '<span style="color:#ff6b6b">Code128 بيدعم الحروف والأرقام الإنجليزية والرموز من 32 لـ126 بس.</span>'; return; }
        modules = r.modules; label = val;
        note = 'Code128 · checksum = <b>' + r.check + '</b> (mod 103) · ' + (modules.length / 11 | 0) + ' رمز';
      } else {
        const r = ean13(val);
        if (!r) { q('.chk').innerHTML = '<span style="color:#ff6b6b">EAN-13 محتاج ١٢ أو ١٣ رقم.</span>'; return; }
        if (r.valid === false) { q('.chk').innerHTML = '<span style="color:#ff6b6b">رقم التحقق غلط — المفروض يكون ' + r.cd + '.</span>'; return; }
        const d = r.digits, par = PARITY[+d[0]];
        modules = '101';
        for (let i = 1; i <= 6; i++) modules += par[i - 1] === 'L' ? EAN_L[+d[i]] : EAN_G[+d[i]];
        modules += '01010';
        for (let i = 7; i <= 12; i++) modules += EAN_R[+d[i]];
        modules += '101';
        label = d;
        note = 'EAN-13 · رقم التحقق <b>' + r.cd + '</b>' + (r.added ? ' (اتحسب تلقائي)' : ' (مطابق)');
      }
      const quiet = 10, total = modules.length + quiet * 2;
      const mw = Math.max(1, Math.floor((cv.width - 20) / total));
      const x0 = Math.floor((cv.width - mw * total) / 2);
      ctx.fillStyle = '#000';
      for (let i = 0; i < modules.length; i++) if (modules[i] === '1') ctx.fillRect(x0 + (quiet + i) * mw, 12, mw, h);
      ctx.fillStyle = '#000';
      ctx.font = '600 16px system-ui,Tahoma,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, cv.width / 2, 12 + h + 26);
      q('.chk').innerHTML = note;
      q('.dl').href = cv.toDataURL('image/png'); q('.dl').style.display = '';
    }
    q('.gen').addEventListener('click', draw);
    q('.kind').addEventListener('change', draw);
    q('.val').addEventListener('input', draw);
    q('.h').addEventListener('input', draw);
  }
  function hex2rgbArr(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim()); if (!m) return null;
    const x = m[1]; return [parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4, 6), 16)];
  }
  function palette(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp hx" dir="ltr" value="#3ddc84"><input type="color" class="pk" value="#3ddc84"></div>
      <div class="field-row"><select class="inp hm"><option value="comp">تكاملي</option><option value="ana">متجاور</option><option value="tri">مثلثي</option><option value="tetra">رباعي</option><option value="mono">أحادي (درجات نفس اللون)</option></select></div>
      <div class="out sw"></div><p class="hint">تناغمات قياسية من عجلة ألوان HSL. دوس على أي لون لنسخ كوده.</p></div>`));
    const q = (s) => root.querySelector(s);
    function hslOf(hex) { const rgb = hex2rgbArr(hex); if (!rgb) return null; const [r, g, b] = rgb.map(v => v / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let H = 0, S = 0; const L = (mx + mn) / 2; if (d) { S = d / (1 - Math.abs(2 * L - 1)); H = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; H *= 60; if (H < 0) H += 360; } return [H, S * 100, L * 100]; }
    function show() {
      const c = hslOf(q('.hx').value); if (!c) { q('.sw').innerHTML = '<span class="err">HEX غير صحيح</span>'; return; }
      const [H, S, L] = c, mode = q('.hm').value;
      let hues;
      if (mode === 'comp') hues = [H, H, (H + 180) % 360, (H + 180) % 360, H];
      else if (mode === 'ana') hues = [(H + 330) % 360, (H + 345) % 360, H, (H + 15) % 360, (H + 30) % 360];
      else if (mode === 'tri') hues = [H, (H + 120) % 360, (H + 120) % 360, (H + 240) % 360, (H + 240) % 360];
      else if (mode === 'tetra') hues = [H, (H + 90) % 360, (H + 180) % 360, (H + 270) % 360, H];
      else hues = [H, H, H, H, H];
      const lvs = mode === 'mono' ? [25, 40, 55, 70, 85] : [Math.max(20, L - 20), Math.max(30, L - 10), L, Math.min(70, L + 10), Math.min(80, L + 20)];
      const svs = mode === 'mono' ? [S, S, S, S, S] : [S, Math.min(100, S + 10), S, Math.max(0, S - 10), S];
      q('.sw').innerHTML = hues.map((h, i) => {
        const hx = hsl2hex(h, svs[i], lvs[i]);
        return '<span class="swatch" data-h="' + hx + '" style="cursor:pointer;display:inline-block;margin:4px;text-align:center"><span style="display:block;width:60px;height:48px;border-radius:6px;background:' + hx + '"></span><small><code dir="ltr">' + hx + '</code></small></span>';
      }).join('');
      q('.sw').querySelectorAll('.swatch').forEach(s => s.addEventListener('click', () => { try { navigator.clipboard.writeText(s.getAttribute('data-h')); } catch (e) { } }));
    }
    q('.hx').addEventListener('input', () => { if (hex2rgbArr(q('.hx').value)) q('.pk').value = q('.hx').value; show(); });
    q('.pk').addEventListener('input', () => { q('.hx').value = q('.pk').value; show(); });
    q('.hm').addEventListener('change', show);
    show();
  }
  function contrast(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><label>النص: <input class="inp fg" dir="ltr" value="#ffffff" style="max-width:110px"></label><input type="color" class="pf" value="#ffffff"></div>
      <div class="field-row"><label>الخلفية: <input class="inp bg" dir="ltr" value="#0d1b2e" style="max-width:110px"></label><input type="color" class="pb" value="#0d1b2e"></div>
      <div class="out prev" style="padding:10px;border-radius:8px">نص تجريبي على الخلفية</div>
      <div class="out res">—</div>
      <p class="hint">معيار WCAG 2.2: AA يتطلب ٤.٥:١ للنص العادي و٣:١ للنص الكبير. AAA يتطلب ٧:١ و٤.٥:١. النسبة = (الأفتح + ٠.٠٥) ÷ (الأغمق + ٠.٠٥) بالإضاءة النسبية.</p></div>`));
    const q = (s) => root.querySelector(s);
    function lum(rgb) { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]); }
    function show() {
      const f = hex2rgbArr(q('.fg').value), b = hex2rgbArr(q('.bg').value);
      if (!f || !b) { q('.res').textContent = '—'; return; }
      const L1 = Math.max(lum(f), lum(b)), L2 = Math.min(lum(f), lum(b));
      const r = (L1 + 0.05) / (L2 + 0.05), rr = Math.round(r * 100) / 100;
      const pass = (n) => n ? '✓' : '✗';
      q('.prev').style.color = q('.fg').value; q('.prev').style.background = q('.bg').value;
      q('.res').innerHTML = 'النسبة: <b>' + rr + ':1</b><br>AA عادي ' + pass(r >= 4.5) + ' · AA كبير ' + pass(r >= 3) + ' · AAA عادي ' + pass(r >= 7) + ' · AAA كبير ' + pass(r >= 4.5);
    }
    q('.fg').addEventListener('input', () => { if (hex2rgbArr(q('.fg').value)) q('.pf').value = q('.fg').value; show(); });
    q('.bg').addEventListener('input', () => { if (hex2rgbArr(q('.bg').value)) q('.pb').value = q('.bg').value; show(); });
    q('.pf').addEventListener('input', () => { q('.fg').value = q('.pf').value; show(); });
    q('.pb').addEventListener('input', () => { q('.bg').value = q('.pb').value; show(); });
    show();
  }
  function gradient(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input type="color" class="c1" value="#3ddc84"><input type="color" class="c2" value="#0d6efd"><input class="inp an" type="number" value="90" min="0" max="360" style="max-width:90px" aria-label="الزاوية"></div>
      <div class="out gprev" style="height:90px;border-radius:8px"></div>
      <div class="out"><code dir="ltr" class="css"></code></div>
      <div class="field-row"><button class="btn ghost cp" type="button">نسخ الكود</button></div>
      <p class="hint">تدرج خطي linear-gradient جاهز للصق في CSS.</p></div>`));
    const q = (s) => root.querySelector(s);
    function show() {
      const a = parseFloat(q('.an').value) || 0, c1 = q('.c1').value, c2 = q('.c2').value;
      const css = 'background: linear-gradient(' + a + 'deg, ' + c1 + ', ' + c2 + ');';
      q('.gprev').style.background = 'linear-gradient(' + a + 'deg, ' + c1 + ', ' + c2 + ')';
      q('.css').textContent = css;
    }
    q('.cp').addEventListener('click', () => { try { navigator.clipboard.writeText(q('.css').textContent); } catch (e) { } });
    bind(root, show);
  }
  function tuner(root) {
    const S = [['مي كبير E2', 82.41], ['لا A2', 110.00], ['ري D3', 146.83], ['صول G3', 196.00], ['سي B3', 246.94], ['مي صغير E4', 329.63]];
    root.appendChild(el(`<div>
      <div class="field-row" style="flex-wrap:wrap">${S.map((s, i) => `<button class="btn ghost tn" data-i="${i}" type="button" style="margin:3px">${s[0]}<br><small dir="ltr">${s[1]} Hz</small></button>`).join('')}</div>
      <div class="out">دوس على وتر لتسمع نغمته (ثانيتين)</div>
      <p class="hint">الضبط القياسي للجيتار من الأسمك للأرفع: E2 A2 D3 G3 B3 E4 على أساس لا ٤٤٠ هرتز. النغمات مرجعية للضبط بالودن — لو عايز ضبط آلي بالمايك استخدم تطبيق موالفة.</p></div>`));
    const q = (s) => root.querySelector(s);
    let ac = null, cur = null;
    root.querySelectorAll('.tn').forEach(b => b.addEventListener('click', () => {
      try {
        if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
        if (cur) { try { cur.o.stop(); } catch (e) { } cur = null; }
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'triangle'; o.frequency.value = S[parseInt(b.getAttribute('data-i'))][1];
        o.connect(g); g.connect(ac.destination);
        g.gain.setValueAtTime(0.25, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 2);
        o.start(); o.stop(ac.currentTime + 2);
        cur = { o };
        q('.out').textContent = 'بتعزف: ' + b.textContent.split('\n')[0];
      } catch (e) { q('.out').textContent = 'المتصفح رفض الصوت'; }
    }));
  }
  function metronome(root) {
    root.appendChild(el(`<div style="text-align:center">
      <div class="out big" style="font-size:40px"><span class="bpv">120</span> <small>BPM</small></div>
      <div class="field-row"><input class="inp bpm" type="range" min="30" max="240" value="120" style="width:100%"></div>
      <div class="field-row" style="justify-content:center"><button class="btn st">ابدأ</button></div>
      <p class="hint">نبضة كل ضربة. التوقيت بجدولة WebAudio الدقيقة مش setInterval عشان ميهزش.</p></div>`));
    const q = (s) => root.querySelector(s);
    let ac = null, timer = null, nextT = 0;
    q('.bpm').addEventListener('input', () => { q('.bpv').textContent = q('.bpm').value; });
    q('.st').addEventListener('click', () => {
      if (timer) { clearInterval(timer); timer = null; q('.st').textContent = 'ابدأ'; return; }
      try {
        if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
        nextT = ac.currentTime + 0.05;
        timer = setInterval(() => {
          while (nextT < ac.currentTime + 0.12) {
            const o = ac.createOscillator(), g = ac.createGain();
            o.connect(g); g.connect(ac.destination);
            o.frequency.value = 1000;
            g.gain.setValueAtTime(0.2, nextT); g.gain.exponentialRampToValueAtTime(0.001, nextT + 0.08);
            o.start(nextT); o.stop(nextT + 0.08);
            nextT += 60 / parseFloat(q('.bpm').value);
          }
        }, 30);
        q('.st').textContent = 'إيقاف';
      } catch (e) { }
    });
  }
  function imgzip(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp fl" type="file" accept="image/*"></div>
      <div class="field-row"><select class="inp fmt2"><option value="image/jpeg">JPEG</option><option value="image/webp">WebP</option><option value="image/png">PNG</option></select><label>الجودة: <input class="inp ql" type="range" min="10" max="95" value="75"> <span class="qlv">75</span>%</label></div>
      <div class="out">اختار صورة الأول</div>
      <div class="field-row"><a class="btn dl" style="display:none" download="compressed">نزّل الصورة المضغوطة</a></div>
      <p class="hint">بيضغط الصور بس (مش أي نوع ملف) عن طريق إعادة ترميزها في المتصفح — الصورة متتبعتش لأي سيرفر. الجودة الأقل = حجم أصغر وتفاصيل أقل. PNG بدون فقد، فمش هيصغّر قوي.</p></div>`));
    const q = (s) => root.querySelector(s);
    const kb = (n) => fmt(Math.round(n / 1024 * 10) / 10) + ' كيلوبايت';
    q('.ql').addEventListener('input', () => { q('.qlv').textContent = q('.ql').value; });
    function process() {
      const f = q('.fl').files && q('.fl').files[0];
      if (!f) { q('.out').textContent = 'اختار صورة الأول'; return; }
      const img = new Image();
      img.onload = () => {
        const cv = document.createElement('canvas'); cv.width = img.naturalWidth; cv.height = img.naturalHeight;
        const ctx = cv.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.drawImage(img, 0, 0);
        const mime = q('.fmt2').value, ql = parseInt(q('.ql').value) / 100;
        cv.toBlob((b) => {
          if (!b) { q('.out').textContent = 'المتصفح مش بيدعم الصيغة دي'; return; }
          q('.out').innerHTML = 'الأصل: ' + kb(f.size) + ' (' + img.naturalWidth + '×' + img.naturalHeight + ')<br>بعد الضغط: <b>' + kb(b.size) + '</b> (' + (b.size < f.size ? 'وفّرت ' + fmt(Math.round((1 - b.size / f.size) * 100)) + '%' : 'أكبر من الأصل — جرب جودة أقل أو صيغة تانية') + ')';
          const url = URL.createObjectURL(b);
          q('.dl').href = url; q('.dl').style.display = '';
          q('.dl').download = 'compressed.' + (mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg');
          URL.revokeObjectURL(img.src);
        }, mime, ql);
      };
      img.onerror = () => { q('.out').textContent = 'الملف ده مش صورة صالحة'; };
      img.src = URL.createObjectURL(f);
    }
    q('.fl').addEventListener('change', process);
    q('.fmt2').addEventListener('change', process);
    q('.ql').addEventListener('change', process);
  }
  function pxrem(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp px" type="number" step="any" placeholder="بالبكسل" aria-label="px"><input class="inp base" type="number" step="any" value="16" placeholder="حجم الجذر" aria-label="حجم الجذر"></div>
      <div class="out">—</div>
      <p class="hint">الحجم الافتراضي للجذر 16px. في Tailwind: 4 = 1rem = 16px، وكل وحدة 0.25rem.</p></div>`));
    const q = (s) => root.querySelector(s);
    function calc() {
      const px = parseFloat(q('.px').value), base = parseFloat(q('.base').value) || 16;
      if (!isFinite(px)) { q('.out').textContent = '—'; return; }
      const rem = px / base;
      const tw = px / 4;
      let html = '<b>' + fmt(px) + 'px</b> = <b>' + fmt(rem) + 'rem</b>';
      html += '<br><small>Tailwind: ' + (Number.isInteger(tw) ? '<b>' + tw + '</b>' : 'قيمة مخصصة') + (Number.isInteger(tw) ? '' : ' → w-[' + fmt(px) + 'px] أو text-[' + fmt(px) + 'px]') + '</small>';
      q('.out').innerHTML = html;
    }
    bind(root, calc);
  }

  /* 8-ب) مقاسات البانر والأفاتار */
  const BS_L = (s) => '\u2066' + s + '\u2069';
  const BS_SIZES = {
    banner: [
      { id: 'yt', name: 'يوتيوب — بانر القناة', w: 2560, h: 1440, safe: [1546, 423], max: '٦ ميجا', fmt: 'JPG · PNG · GIF · BMP', src: 'https://support.google.com/youtube/answer/10456525',
        note: 'الحد الأدنى ' + BS_L('2048×1152') + '. المنطقة الآمنة ' + BS_L('1546×423') + ' في وسط الصورة — اللي برّاها بيتقص على التلفزيون والموبايل.' },
      { id: 'x', name: 'إكس (تويتر) — هيدر', w: 1500, h: 500, safe: [1500, 380], max: '٥ ميجا', fmt: 'JPG · PNG · GIF', src: 'https://help.x.com/en/managing-your-account/common-issues-when-uploading-profile-photo',
        note: '٦٠ بكسل من فوق وتحت بتتقص على الموبايل، فخلي الكلام في الـ' + BS_L('1500×380') + ' الوسط.' },
      { id: 'li', name: 'لينكدإن — غلاف شخصي', w: 1584, h: 396, safe: [1584, 396], max: '٨ ميجا', fmt: 'PNG · JPG', src: 'https://www.linkedin.com/help/linkedin/answer/a563309',
        note: 'المقاس القديم ' + BS_L('1128×191') + ' بقى تحت الحد الأدنى.' },
      { id: 'lipage', name: 'لينكدإن — غلاف صفحة شركة', w: 1512, h: 256, safe: [1512, 256], max: '٣ ميجا', fmt: 'PNG · JPG', src: 'https://www.linkedin.com/help/linkedin/answer/a568217',
        note: 'أقل من كده بيترفض الرفع.' },
      { id: 'fb', name: 'فيسبوك — غلاف', w: 851, h: 315, safe: [851, 315], max: '١٠٠ كيلو', fmt: 'JPG (sRGB)', src: 'https://www.facebook.com/help/125379114252045',
        note: 'الحد الأدنى ' + BS_L('400×150') + '. على الموبايل بيتقص لنسبة ' + BS_L('2.4:1') + '، والأفاتار بيغطي حوالي ٤٠ بكسل من تحت.' },
      { id: 'dc', name: 'ديسكورد — بانر سيرفر', w: 960, h: 540, safe: [960, 540], max: '٨ ميجا', fmt: 'PNG · JPG · GIF', src: '',
        note: 'مقاس شغّال ومستخدم على نطاق واسع، مش مواصفة معلنة في مركز مساعدة ديسكورد.' },
      { id: 'story', name: 'ستوري / ريلز', w: 1080, h: 1920, safe: [1080, 1420], max: 'حسب المنصة', fmt: 'PNG · JPG', src: '',
        note: 'سيب ٢٥٠ بكسل فوق وتحت برّا الكلام — هناك بتظهر أزرار المنصة.' },
      { id: 'post', name: 'بوست مربع', w: 1080, h: 1080, safe: [1080, 1080], max: 'حسب المنصة', fmt: 'PNG · JPG', src: '',
        note: 'المقاس المربع اللي بيشتغل على إنستجرام ولينكدإن وفيسبوك من غير قص.' }
    ],
    avatar: [
      { id: 'yt', name: 'يوتيوب', w: 800, h: 800, max: '١٥ ميجا', fmt: 'JPG · PNG · GIF · BMP', src: 'https://support.google.com/youtube/answer/10456525',
        note: 'بيتعرض على الشاشة ' + BS_L('98×98') + ' — أي تفصيلة صغيرة بتضيع.' },
      { id: 'x', name: 'إكس (تويتر)', w: 400, h: 400, max: '٢ ميجا', fmt: 'JPG · PNG · GIF', src: 'https://help.x.com/en/managing-your-account/common-issues-when-uploading-profile-photo',
        note: 'بيتقص دايرة، فخلي وشك في النص.' },
      { id: 'li', name: 'لينكدإن', w: 400, h: 400, max: '٨ ميجا', fmt: 'PNG · JPG', src: 'https://www.linkedin.com/help/linkedin/answer/a549049',
        note: 'الحد الأدنى ' + BS_L('400×400') + '، والأفضل ترفع أكبر من كده.' },
      { id: 'fb', name: 'فيسبوك', w: 320, h: 320, max: 'حسب الصيغة', fmt: 'PNG · JPG', src: '',
        note: 'بيتعرض ' + BS_L('176×176') + ' على الكمبيوتر و' + BS_L('196×196') + ' على الموبايل.' },
      { id: 'ig', name: 'إنستجرام', w: 320, h: 320, max: 'حسب الصيغة', fmt: 'PNG · JPG', src: '',
        note: 'بيتعرض ' + BS_L('110×110') + ' جوه البروفايل.' },
      { id: 'tt', name: 'تيك توك', w: 200, h: 200, max: 'حسب الصيغة', fmt: 'PNG · JPG', src: '',
        note: 'مقاس شغّال — المنصة بتضغط أي حاجة أكبر.' },
      { id: 'wa', name: 'واتساب', w: 500, h: 500, max: 'حسب الصيغة', fmt: 'PNG · JPG', src: '',
        note: 'رقم شغّال ومعروف، مش مواصفة معلنة من واتساب.' },
      { id: 'tg', name: 'تيليجرام', w: 640, h: 640, max: 'حسب الصيغة', fmt: 'PNG · JPG', src: '',
        note: 'رقم شغّال ومعروف، مش مواصفة معلنة من تيليجرام.' },
      { id: 'dc', name: 'ديسكورد', w: 512, h: 512, max: '٨ ميجا', fmt: 'PNG · JPG · GIF', src: '',
        note: 'رقم شغّال — ديسكورد بيضغط الصورة لو أكبر.' },
      { id: 'gh', name: 'جيت هاب', w: 460, h: 460, max: 'حسب الصيغة', fmt: 'PNG · JPG', src: '',
        note: 'بيتعرض ' + BS_L('460×460') + ' في صفحة البروفايل.' }
    ]
  };

  function bannersize(root) {
    root.appendChild(el(`<div>
      <div class="field-row">
        <select class="inp mode" aria-label="نوع الصورة"><option value="banner">بانر / غلاف</option><option value="avatar">أفاتار</option></select>
        <select class="inp plat" aria-label="المنصة"></select>
      </div>
      <div class="out">
        <div class="spec"></div>
        <div class="frame" style="margin-top:12px;display:flex;align-items:center;justify-content:center"></div>
        <div style="margin-top:12px"><a class="btn dl" href="#" download style="white-space:nowrap">⬇️ نزّل قالب PNG</a></div>
      </div>
      <p class="hint">المقاسات متأخدة من صفحات المنصات نفسها، واللي منها مش مواصفة معلنة مكتوب جنبه. القالب بينزّل صورة فاضية بالمقاس الحقيقي وعليها خطوط المنطقة الآمنة — تفتحها في فوتوشوب أو كانفا وتشتغل فوقها.</p></div>`));
    const q = (s) => root.querySelector(s);
    let lastMode = null;
    function fillList() {
      const mode = q('.mode').value;
      q('.plat').innerHTML = BS_SIZES[mode].map((p, i) => '<option value="' + i + '">' + p.name + '</option>').join('');
    }
    function calc() {
      const mode = q('.mode').value;
      if (mode !== lastMode) { lastMode = mode; fillList(); }
      const p = BS_SIZES[mode][parseInt(q('.plat').value, 10) || 0];
      if (!p) return;
      const gcd = (a, b) => (b ? gcd(b, a % b) : a);
      const d = gcd(p.w, p.h);
      const ratio = (p.w / d) + ':' + (p.h / d);
      let html = '<b>' + p.name + '</b>';
      html += '<div style="margin-top:6px;font-size:13px;line-height:1.9">';
      html += 'المقاس: <b dir="ltr">' + p.w + '×' + p.h + '</b> بكسل · النسبة ' + ratio + '<br>';
      html += 'أقصى حجم ملف: ' + p.max + ' · الصيغ: ' + p.fmt + '<br>';
      html += p.safe ? 'المنطقة الآمنة: <b dir="ltr">' + p.safe[0] + '×' + p.safe[1] + '</b>' : 'المنطقة الآمنة: دايرة في نص الصورة';
      html += '</div>';
      if (p.note) html += '<div style="margin-top:6px;font-size:12.5px;opacity:.85">' + p.note + '</div>';
      if (p.src) html += '<div style="margin-top:6px;font-size:12px"><a href="' + p.src + '" target="_blank" rel="noopener noreferrer">المصدر الرسمي ↗</a></div>';
      q('.spec').innerHTML = html;
      const safeBox = p.safe
        ? '<div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:' + (p.safe[0] / p.w * 100) + '%;height:' + (p.safe[1] / p.h * 100) + '%;border:1px dashed #5b8cff;border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:11px;color:#9db4ff">المنطقة الآمنة</div>'
        : '<div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:88%;aspect-ratio:1/1;border:1px dashed #5b8cff;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;color:#9db4ff">دايرة الأفاتار</div>';
      q('.frame').innerHTML = '<div style="position:relative;width:100%;max-width:420px;aspect-ratio:' + p.w + '/' + p.h + ';background:#101a33;border:1px solid rgba(255,255,255,.14);border-radius:8px;overflow:hidden">' + safeBox + '</div>';
      const dl = q('.dl');
      dl.onclick = function (e) {
        e.preventDefault();
        const cv = document.createElement('canvas');
        cv.width = p.w; cv.height = p.h;
        const cx = cv.getContext('2d');
        cx.fillStyle = '#0b1226'; cx.fillRect(0, 0, p.w, p.h);
        cx.strokeStyle = 'rgba(255,255,255,.35)';
        cx.lineWidth = Math.max(2, Math.round(p.w / 400));
        cx.strokeRect(0, 0, p.w, p.h);
        cx.strokeStyle = '#5b8cff';
        cx.lineWidth = Math.max(2, Math.round(p.w / 500));
        cx.setLineDash([Math.round(p.w / 40), Math.round(p.w / 70)]);
        if (p.safe) cx.strokeRect((p.w - p.safe[0]) / 2, (p.h - p.safe[1]) / 2, p.safe[0], p.safe[1]);
        else { cx.beginPath(); cx.arc(p.w / 2, p.h / 2, p.w * 0.44, 0, Math.PI * 2); cx.stroke(); }
        cx.setLineDash([]);
        cx.fillStyle = 'rgba(255,255,255,.8)';
        cx.font = '700 ' + Math.round(p.w / 24) + 'px Tahoma, Arial, sans-serif';
        cx.textAlign = 'center';
        cx.fillText(p.w + ' x ' + p.h, p.w / 2, p.h / 2 + Math.round(p.w / 70));
        cv.toBlob(function (b) {
          const u = URL.createObjectURL(b);
          const a = document.createElement('a');
          a.href = u;
          a.download = (mode === 'avatar' ? 'avatar-' : 'banner-') + p.id + '-' + p.w + 'x' + p.h + '.png';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        }, 'image/png');
      };
    }
    bind(root, calc);
  }

  /* 9) أفاتار حرفي */
  function avatarsvg(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp txt" maxlength="3" value="ع" aria-label="الحرف"><input class="inp bg" type="color" value="#5b8cff" aria-label="الخلفية"><input class="inp fg" type="color" value="#ffffff" aria-label="لون الحرف"></div>
      <div class="out"><div class="prev"></div></div>
      <p class="hint">SVG نقي بحجم ١٢٨ — مناسب كأفاتار افتراضي أو صورة مستخدم.</p></div>`));
    const q = (s) => root.querySelector(s);
    function calc() {
      const t = (q('.txt').value || '؟').slice(0, 2);
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="28" fill="' + q('.bg').value + '"/><text x="64" y="64" dy=".35em" text-anchor="middle" font-family="system-ui,Tahoma,sans-serif" font-size="58" font-weight="700" fill="' + q('.fg').value + '">' + t.replace(/[<>&]/g, '') + '</text></svg>';
      const url = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
      q('.prev').innerHTML = '<img src="' + url + '" width="96" height="96" style="border-radius:20px" alt="avatar"><div style="margin-top:8px"><a class="res" download="avatar.svg" href="' + url + '">تحميل SVG</a></div>';
    }
    bind(root, calc);
  }

  /* 10) favicon */
  function favicon(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp emo" maxlength="4" value="⚡" aria-label="إيموجي أو حرف"><input class="inp bg" type="color" value="#0b1226" aria-label="الخلفية"></div>
      <div class="out"><div class="prev"></div><pre dir="ltr" style="text-align:left;white-space:pre-wrap;font-size:11px;margin-top:8px"></pre></div>
      <p class="hint">SVG favicon بيتقرأ في كل المتصفحات الحديثة. الصق الوسم في <head>.</p></div>`));
    const q = (s) => root.querySelector(s);
    function calc() {
      const e = q('.emo').value || '⚡';
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="' + q('.bg').value + '"/><text x="32" y="32" dy=".35em" text-anchor="middle" font-size="36">' + e.replace(/[<>&]/g, '') + '</text></svg>';
      const url = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
      q('.prev').innerHTML = '<img src="' + url + '" width="48" height="48" alt="favicon">';
      q('pre').textContent = '<link rel="icon" type="image/svg+xml" href="' + url + '">';
    }
    bind(root, calc);
  }

  /* 11) نمط خلفية SVG */
  function bgsvg(root) {
    root.appendChild(el(`<div>
      <div class="field-row">
        <select class="inp kind"><option value="grid">شبكة</option><option value="dots">نقط</option><option value="waves">موجات</option></select>
        <input class="inp c1" type="color" value="#1b2a4a" aria-label="لون الخلفية">
        <input class="inp c2" type="color" value="#5b8cff" aria-label="لون النمط">
      </div>
      <div class="out"><div class="prev" style="height:120px;border-radius:12px;border:1px solid rgba(255,255,255,.12)"></div><pre dir="ltr" style="text-align:left;white-space:pre-wrap;font-size:11px;margin-top:8px"></pre></div>
      <p class="hint">SVG صغير كـdata URI — بيتحط في CSS كـbackground-image من غير أي ملف خارجي.</p></div>`));
    const q = (s) => root.querySelector(s);
    function calc() {
      const k = q('.kind').value, c1 = q('.c1').value, c2 = q('.c2').value;
      let svg;
      if (k === 'grid') svg = '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="' + c1 + '"/><path d="M0 0H40M0 0V40" stroke="' + c2 + '" stroke-width="1" opacity=".35"/></svg>';
      else if (k === 'dots') svg = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><rect width="24" height="24" fill="' + c1 + '"/><circle cx="3" cy="3" r="1.6" fill="' + c2 + '" opacity=".6"/></svg>';
      else svg = '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40" viewBox="0 0 120 40"><rect width="120" height="40" fill="' + c1 + '"/><path d="M0 30 Q30 10 60 30 T120 30" fill="none" stroke="' + c2 + '" stroke-width="2" opacity=".7"/></svg>';
      const url = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
      q('.prev').style.backgroundImage = 'url("' + url + '")';
      q('pre').textContent = 'background-image: url("' + url + '");';
    }
    bind(root, calc);
  }

  /* 12) فاتورة الكهرباء */
  function imgbase64(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp f" type="file" accept="image/*" aria-label="صورة"></div>
      <div class="out"><div class="prev"></div><textarea class="inp res" rows="5" dir="ltr" readonly style="margin-top:8px;font-size:11px"></textarea></div>
      <p class="hint">التحويل في المتصفح — الصورة مش بتترفع لأي سيرفر. تحت ١٠ كيلو بايت تعمل data URI مباشرة، فوق كده الأفضل تحوّلها لملف.</p></div>`));
    const q = (s) => root.querySelector(s);
    q('.f').addEventListener('change', () => {
      const file = q('.f').files[0];
      if (!file) return;
      const r = new FileReader();
      r.onload = () => {
        const d = String(r.result);
        q('.res').value = d;
        q('.prev').innerHTML = '<img src="' + d + '" style="max-width:180px;border-radius:10px" alt="preview"><div style="font-size:12px;opacity:.75;margin-top:6px">' + escT(file.name) + ' · ' + fmt(file.size / 1024) + ' ك.ب · base64 ' + fmt(d.length / 1024) + ' ك.ب</div>';
      };
      r.readAsDataURL(file);
    });
  }

  /* 4) ضاغط SVG */
  function svgmin(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><textarea class="inp src" rows="6" dir="ltr" placeholder="<svg>…</svg>" aria-label="SVG"></textarea></div>
      <div class="out"><div class="stat"></div><textarea class="inp res" rows="6" dir="ltr" readonly style="margin-top:8px;font-size:11px"></textarea></div>
      <p class="hint">بيشيل التعليقات ووسوم الميتاداتا والمسافات الزيادة، وبيقرّب الأرقام العشرية. التغيير في الشكل عادة مش محسوس.</p></div>`));
    const q = (s) => root.querySelector(s);
    function calc() {
      const src = q('.src').value;
      if (!src.trim()) { q('.stat').textContent = '—'; q('.res').value = ''; return; }
      let out = src
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/<metadata[\s\S]*?<\/metadata>/gi, '')
        .replace(/<title[\s\S]*?<\/title>/gi, '')
        .replace(/>\s+</g, '><')
        .replace(/\s{2,}/g, ' ')
        .replace(/\s*([{};:,])\s*/g, '$1')
        .replace(/(\d+\.\d{3,})/g, (m) => String(Math.round(parseFloat(m) * 100) / 100))
        .trim();
      q('.res').value = out;
      const a = new Blob([src]).size, b = new Blob([out]).size;
      q('.stat').innerHTML = 'الأصلي <b>' + fmt(a / 1024) + '</b> ك.ب → المضغوط <b>' + fmt(b / 1024) + '</b> ك.ب (' + (a ? fmt((1 - b / a) * 100) : 0) + '% أقل)';
    }
    q('.src').addEventListener('input', calc);
  }

  /* 5) PWA starter */
  function shadowgen(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp x" type="number" value="0" aria-label="x"><input class="inp y" type="number" value="12" aria-label="y"><input class="inp b" type="number" value="30" aria-label="blur"><input class="inp s" type="number" value="-6" aria-label="spread"></div>
      <div class="field-row"><input class="inp c" type="color" value="#000000" aria-label="اللون"><input class="inp a" type="range" min="0" max="100" value="35" aria-label="الشفافية"></div>
      <div class="out"><div class="prev" style="height:110px;display:flex;align-items:center;justify-content:center;background:#0b1226;border-radius:12px"><div class="box" style="width:120px;height:60px;border-radius:12px;background:#16203a"></div></div><pre dir="ltr" style="text-align:left;white-space:pre-wrap;font-size:12px;margin-top:8px"></pre></div>
      <p class="hint">الظل ده هو الأساس اللي بيخلي الكروت تبان طالعة من الصفحة — الشفافية أهم من اللون.</p></div>`));
    const q = (s) => root.querySelector(s);
    function calc() {
      const c = q('.c').value, a = (parseInt(q('.a').value, 10) / 100);
      const rgb = [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)).join(',');
      const css = q('.x').value + 'px ' + q('.y').value + 'px ' + q('.b').value + 'px ' + q('.s').value + 'px rgba(' + rgb + ',' + a + ')';
      q('.box').style.boxShadow = css;
      q('pre').textContent = 'box-shadow: ' + css + ';';
    }
    bind(root, calc);
  }

  /* 7) زجاجي ونيون */
  function glassneon(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp c" type="color" value="#5b8cff" aria-label="اللون"><input class="inp a" type="range" min="0" max="100" value="45" aria-label="قوة التوهج"></div>
      <div class="out"><div class="prev" style="height:150px;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 30% 20%,#1c2b52,#0b1226);border-radius:12px"><div class="card" style="padding:18px 26px;border-radius:16px;color:#fff;font-weight:600">بطاقة زجاجية</div></div><pre dir="ltr" style="text-align:left;white-space:pre-wrap;font-size:12px;margin-top:8px"></pre></div>
      <p class="hint">بيديك شكل الزجاج (backdrop-filter) + توهج نيون، مع بديل احتياطي للمتصفحات اللي مش بتدعم الزجاج.</p></div>`));
    const q = (s) => root.querySelector(s);
    function calc() {
      const c = q('.c').value, a = parseInt(q('.a').value, 10) / 100;
      const glass = 'background: rgba(255,255,255,.07);\nbackdrop-filter: blur(14px) saturate(140%);\n-webkit-backdrop-filter: blur(14px) saturate(140%);\nborder: 1px solid rgba(255,255,255,.14);\nborder-radius: 16px;';
      const neon = 'box-shadow: 0 0 ' + Math.round(24 * a) + 'px rgba(' + [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)).join(',') + ',' + (a).toFixed(2) + '), inset 0 0 1px rgba(255,255,255,.4);\nborder: 1px solid ' + c + ';';
      const el2 = q('.card');
      el2.style.background = 'rgba(255,255,255,.07)';
      el2.style.backdropFilter = 'blur(14px) saturate(140%)';
      el2.style.border = '1px solid rgba(255,255,255,.14)';
      el2.style.boxShadow = '0 0 ' + Math.round(24 * a) + 'px rgba(' + [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)).join(',') + ',' + a.toFixed(2) + ')';
      q('pre').textContent = '/* زجاج */\n' + glass + '\n/* نيون */\n' + neon;
    }
    bind(root, calc);
  }

  /* 8) موجات و blob */
  function blobwave(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><select class="inp k"><option value="blob">شكل عضوي (blob)</option><option value="wave">موجة</option></select><input class="inp c" type="color" value="#5b8cff" aria-label="اللون"></div>
      <div class="field-row"><button class="btn gen" type="button">شكل جديد</button></div>
      <div class="out"><div class="prev" style="height:140px;display:flex;align-items:center;justify-content:center;background:#0b1226;border-radius:12px"></div><pre dir="ltr" style="text-align:left;white-space:pre-wrap;font-size:11px;margin-top:8px;max-height:150px;overflow:auto"></pre></div>
      <p class="hint">SVG بحجم صغير — ينفع خلفية قسم أو شكل زخرفي في التصميم.</p></div>`));
    const q = (s) => root.querySelector(s);
    function calc() {
      const c = q('.c').value;
      let svg;
      if (q('.k').value === 'blob') {
        const p = () => Array.from({ length: 6 }, () => 30 + Math.round(Math.random() * 40));
        const v = p();
        svg = '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><path fill="' + c + '" d="M' + v[0] + ',' + v[1] + ' C' + (v[0] + 60) + ',' + v[2] + ' ' + (140 - v[3]) + ',' + (30 + v[4]) + ' 100,' + v[5] + ' C' + (160 + v[1]) + ',' + (120 + v[0]) + ' ' + (90 + v[2]) + ',180 ' + (60 + v[3]) + ',160 C' + (20 + v[4]) + ',140 10,' + (80 + v[5]) + ' ' + v[0] + ',' + v[1] + ' Z"/></svg>';
      } else {
        const h = 40 + Math.round(Math.random() * 30);
        svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="160" viewBox="0 0 1440 160" preserveAspectRatio="none"><path fill="' + c + '" d="M0,' + h + ' C240,' + (h - 30) + ' 480,' + (h + 30) + ' 720,' + h + ' S1200,' + (h - 40) + ' 1440,' + h + ' L1440,160 L0,160 Z"/></svg>';
      }
      const url = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
      q('.prev').innerHTML = '<img src="' + url + '" style="max-height:120px" alt="shape">';
      q('pre').textContent = svg;
    }
    q('.gen').addEventListener('click', calc);
    q('.k').addEventListener('change', calc);
    q('.c').addEventListener('input', calc);
    calc();
  }

  /* 9) توزيع وقت المذاكرة */
  function imgzip2(root) {
    root.appendChild(el(`<div>
      <div class="drop" style="border:1.5px dashed rgba(255,255,255,.28);border-radius:14px;padding:22px;text-align:center;font-size:14px;opacity:.9">اسحب الصور هنا أو <label style="text-decoration:underline;cursor:pointer">اختار من الجهاز<input class="inp fl" type="file" accept="image/*" multiple hidden></label></div>
      <div class="field-row"><select class="inp fmt2"><option value="image/webp">WebP</option><option value="image/jpeg">JPEG</option><option value="image/png">PNG</option></select>
        <label style="font-size:13px;opacity:.85">الجودة <input class="inp ql" type="range" min="10" max="95" value="75"> <span class="qlv">75</span>%</label>
        <input class="inp maxw" type="number" step="1" placeholder="أقصى عرض (اختياري)"></div>
      <div class="field-row"><button class="btn run" type="button">حوّل</button><a class="btn ghost dlall" style="display:none">نزّل الكل</a></div>
      <div class="out list">مفيش صور لسه.</div>
      <p class="hint">كل حاجة بتحصل في المتصفح — الصور مش بتترفع لأي سيرفر. PNG مش بيقلّ حجمه بالجودة (ضغط بدون فقد)، فلو عايز تحويل كبير استخدم WebP أو JPEG. «نزّل الكل» بينزّلهم واحد واحد.</p></div>`));
    const q = (s) => root.querySelector(s);
    let files = [], done = [];
    q('.ql').addEventListener('input', () => { q('.qlv').textContent = q('.ql').value; });
    const kb = (n) => fmt(Math.round(n / 1024 * 10) / 10) + ' ك.ب';
    const add = (fl) => { files = files.concat(Array.from(fl).filter(f => /^image\//.test(f.type))); render(); };
    const render = () => {
      if (!files.length) { q('.list').textContent = 'مفيش صور لسه.'; return; }
      q('.list').innerHTML = files.map((f, i) => '<div style="display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:13px"><span>' + escT(f.name) + '</span><span style="opacity:.7">' + kb(f.size) + '</span></div>').join('');
    };
    q('.fl').addEventListener('change', () => add(q('.fl').files));
    const drop = q('.drop');
    ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.style.borderColor = '#5b8cff'; }));
    ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.style.borderColor = 'rgba(255,255,255,.28)'; }));
    drop.addEventListener('drop', e => { if (e.dataTransfer && e.dataTransfer.files) add(e.dataTransfer.files); });
    function conv(file, type, quality, maxW) {
      return new Promise((resolve) => {
        const img = new Image();
        const url = URL.createObjectURL(file);
        img.onload = () => {
          let w = img.naturalWidth, h = img.naturalHeight;
          if (maxW > 0 && w > maxW) { h = Math.round(h * maxW / w); w = maxW; }
          const cv = document.createElement('canvas');
          cv.width = w; cv.height = h;
          const ctx = cv.getContext('2d');
          if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); }
          ctx.drawImage(img, 0, 0, w, h);
          URL.revokeObjectURL(url);
          cv.toBlob((b) => resolve(b ? { blob: b, w, h } : null), type, quality);
        };
        img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
        img.src = url;
      });
    }
    q('.run').addEventListener('click', async () => {
      if (!files.length) { q('.list').textContent = 'اختار صور الأول.'; return; }
      const type = q('.fmt2').value, quality = (parseInt(q('.ql').value, 10) || 75) / 100, maxW = parseFloat(q('.maxw').value) || 0;
      q('.list').innerHTML = 'بيحوّل…';
      done = [];
      let totalIn = 0, totalOut = 0, rows = [];
      for (const f of files) {
        const r = await conv(f, type, quality, maxW);
        if (!r) { rows.push('<div style="padding:6px 0;font-size:13px;color:#ff6b6b">' + escT(f.name) + ' — فشل التحويل</div>'); continue; }
        const ext = type === 'image/webp' ? 'webp' : (type === 'image/png' ? 'png' : 'jpg');
        const name = f.name.replace(/\.[^.]+$/, '') + '.' + ext;
        const link = URL.createObjectURL(r.blob);
        done.push({ name, link });
        totalIn += f.size; totalOut += r.blob.size;
        const save = f.size ? Math.round((1 - r.blob.size / f.size) * 100) : 0;
        rows.push('<div style="display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:13px"><span>' + escT(name) + ' <small style="opacity:.6">' + r.w + '×' + r.h + '</small></span><span>' + kb(f.size) + ' → <b>' + kb(r.blob.size) + '</b> <small style="color:' + (save >= 0 ? '#4ade80' : '#ff6b6b') + '">' + (save >= 0 ? '-' + save : '+' + Math.abs(save)) + '%</small></span><a class="btn ghost" style="padding:3px 10px;font-size:12px" download="' + escT(name) + '" href="' + link + '">نزّل</a></div>');
      }
      const save = totalIn ? Math.round((1 - totalOut / totalIn) * 100) : 0;
      q('.list').innerHTML = '<div style="margin-bottom:8px;font-size:13.5px">الإجمالي: ' + kb(totalIn) + ' → <b>' + kb(totalOut) + '</b> · توفير <b>' + save + '%</b></div>' + rows.join('');
      q('.dlall').style.display = done.length ? '' : 'none';
    });
    q('.dlall').addEventListener('click', () => { done.forEach((d, i) => setTimeout(() => { const a = document.createElement('a'); a.href = d.link; a.download = d.name; a.click(); }, i * 400)); });
  }
  function cssgen(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><select class="inp disp"><option value="block">block</option><option value="flex" selected>flex</option><option value="grid">grid</option></select>
        <select class="inp dir2"><option value="row" selected>row</option><option value="column">column</option></select>
        <select class="inp just"><option value="flex-start">start</option><option value="center" selected>center</option><option value="space-between">space-between</option><option value="flex-end">end</option></select>
        <select class="inp aln"><option value="stretch">stretch</option><option value="center" selected>center</option><option value="flex-start">start</option><option value="flex-end">end</option></select></div>
      <div class="field-row"><input class="inp w" type="number" placeholder="العرض px"><input class="inp h" type="number" placeholder="الارتفاع px"><input class="inp gap" type="number" value="12" placeholder="gap"></div>
      <div class="field-row"><input class="inp pad" placeholder="padding (مثال 16 أو 12 20)" value="20"><input class="inp mar" placeholder="margin" value="0"><input class="inp rad" type="number" value="14" placeholder="radius"></div>
      <div class="field-row"><input class="inp bw" type="number" value="1" placeholder="سُمك الحدود"><input class="inp bc" type="color" value="#2a3550" aria-label="لون الحدود"><input class="inp bg" type="color" value="#131a2e" aria-label="الخلفية"><input class="inp fg" type="color" value="#e8eefc" aria-label="لون النص"></div>
      <div class="field-row"><input class="inp fs" type="number" value="16" placeholder="حجم الخط"><select class="inp fw"><option value="400">400</option><option value="500">500</option><option value="600">600</option><option value="700" selected>700</option><option value="800">800</option></select></div>
      <div class="out"><div class="prev" style="padding:26px;border-radius:12px;background:#0b1226;display:flex;justify-content:center"><div class="box" style="min-width:180px;text-align:center">معاينة مباشرة</div></div>
        <pre dir="ltr" style="text-align:left;white-space:pre-wrap;font-size:12px;margin-top:10px;max-height:260px;overflow:auto"></pre></div>
      <p class="hint">كل القيم بتتحول لكود CSS نضيف بالوحدات (px). الصندوق اللي تحت بيتحدث فورًا مع أي تعديل — انسخ الكود وحطه في ملف الستايل.</p></div>`));
    const q = (s) => root.querySelector(s);
    function calc() {
      const v = (s) => q(s).value.trim();
      const px = (s) => (q(s).value === '' ? '' : q(s).value + 'px');
      const lines = [];
      lines.push('display: ' + v('.disp') + ';');
      if (v('.disp') === 'flex') {
        lines.push('flex-direction: ' + v('.dir2') + ';');
        lines.push('justify-content: ' + v('.just') + ';');
        lines.push('align-items: ' + v('.aln') + ';');
      }
      if (v('.gap')) lines.push('gap: ' + px('.gap') + ';');
      if (v('.pad')) lines.push('padding: ' + v('.pad') + (/^\d/.test(v('.pad')) ? 'px' : '') + ';');
      if (v('.mar')) lines.push('margin: ' + v('.mar') + (/^\d/.test(v('.mar')) ? 'px' : '') + ';');
      if (v('.w')) lines.push('width: ' + px('.w') + ';');
      if (v('.h')) lines.push('height: ' + px('.h') + ';');
      if (v('.rad')) lines.push('border-radius: ' + px('.rad') + ';');
      if (v('.bw')) lines.push('border: ' + px('.bw') + ' solid ' + v('.bc') + ';');
      lines.push('background: ' + v('.bg') + ';');
      lines.push('color: ' + v('.fg') + ';');
      lines.push('font-size: ' + px('.fs') + ';');
      lines.push('font-weight: ' + v('.fw') + ';');
      const css = '.card {\n' + lines.map(l => '  ' + l).join('\n') + '\n}';
      q('pre').textContent = css;
      const box = q('.box');
      box.style.display = v('.disp') === 'block' ? 'block' : 'inline-flex';
      box.style.flexDirection = v('.dir2');
      box.style.justifyContent = v('.just');
      box.style.alignItems = v('.aln');
      box.style.gap = v('.gap') ? v('.gap') + 'px' : '';
      box.style.padding = v('.pad') ? v('.pad') + (/^\d/.test(v('.pad')) ? 'px' : '') : '';
      box.style.margin = v('.mar') ? v('.mar') + (/^\d/.test(v('.mar')) ? 'px' : '') : '';
      box.style.width = v('.w') ? v('.w') + 'px' : '';
      box.style.height = v('.h') ? v('.h') + 'px' : '';
      box.style.borderRadius = v('.rad') ? v('.rad') + 'px' : '';
      box.style.border = v('.bw') ? v('.bw') + 'px solid ' + v('.bc') : 'none';
      box.style.background = v('.bg');
      box.style.color = v('.fg');
      box.style.fontSize = v('.fs') ? v('.fs') + 'px' : '';
      box.style.fontWeight = v('.fw');
    }
    bind(root, calc);
  }
  function nameglyph(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp nm" placeholder="اكتب اسمك بالعربي أو بالإنجليزي" aria-label="الاسم"></div>
      <div class="out"></div>
      <p class="hint">تحويل حرفي صوتي للترفيه: الاسم العربي بيتكتب بحروف لاتينية الأول، وبعدين كل صوت بياخد رمز هيروغليفي (يونيكود U+13000) أو مقطع كاتاكانا. ده مش ترجمة أكاديمية ولا طريقة مصرية قديمة معتمدة. رموز الهيروغليفي محتاجة خط فيه دعم للبلوك ده — لو ظهرت مربعات فاضية يبقى الجهاز مش لاقي الخط، والكاتاكانا والنسخة اللاتينية هيظهروا عادي.</p></div>`));
    const q = (s) => root.querySelector(s);
    const AR2LAT = { 'ا': 'a', 'أ': 'a', 'إ': 'i', 'آ': 'aa', 'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'j', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z', 'ع': 'a', 'غ': 'gh', 'ف': 'f', 'ق': 'k', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'و': 'w', 'ي': 'y', 'ى': 'a', 'ة': 'a', 'ء': 'a', 'ئ': 'i', 'ؤ': 'u', 'َ': 'a', 'ُ': 'u', 'ِ': 'i' };
    const HIERO = { a: '𓄿', i: '𓇋', y: '𓏭', u: '𓅱', w: '𓅱', b: '𓃀', p: '𓊪', f: '𓆑', m: '𓅓', n: '𓈖', r: '𓂋', h: '𓉔', s: '𓋴', q: '𓈎', k: '𓎡', g: '𓎼', t: '𓏏', d: '𓂧', z: '𓊃', l: '𓂋', j: '𓆓', e: '𓇋', o: '𓅱', c: '𓎡', v: '𓆑', x: '𓐍' };
    const KANA = { a: 'ア', i: 'イ', u: 'ウ', e: 'エ', o: 'オ', ka: 'カ', ki: 'キ', ku: 'ク', ke: 'ケ', ko: 'コ', ga: 'ガ', gi: 'ギ', gu: 'グ', ge: 'ゲ', go: 'ゴ', sa: 'サ', shi: 'シ', su: 'ス', se: 'セ', so: 'ソ', za: 'ザ', ji: 'ジ', zu: 'ズ', ze: 'ゼ', zo: 'ゾ', ta: 'タ', chi: 'チ', tsu: 'ツ', te: 'テ', to: 'ト', da: 'ダ', de: 'デ', do: 'ド', na: 'ナ', ni: 'ニ', nu: 'ヌ', ne: 'ネ', no: 'ノ', ha: 'ハ', hi: 'ヒ', fu: 'フ', he: 'ヘ', ho: 'ホ', ba: 'バ', bi: 'ビ', bu: 'ブ', be: 'ベ', bo: 'ボ', pa: 'パ', pi: 'ピ', pu: 'プ', pe: 'ペ', po: 'ポ', ma: 'マ', mi: 'ミ', mu: 'ム', me: 'メ', mo: 'モ', ya: 'ヤ', yu: 'ユ', yo: 'ヨ', ra: 'ラ', ri: 'リ', ru: 'ル', re: 'レ', ro: 'ロ', wa: 'ワ', n: 'ン', l: 'ル', k: 'ク', t: 'ト', s: 'ス', m: 'ム', r: 'ル', b: 'ブ', d: 'ド', f: 'フ', g: 'グ', h: 'ハ', j: 'ジ', p: 'プ', v: 'ブ', z: 'ズ' };
    function latin(s) {
      return s.split('').map(c => {
        if (AR2LAT[c]) return AR2LAT[c];
        if (/[a-zA-Z]/.test(c)) return c.toLowerCase();
        if (c === ' ') return ' ';
        return '';
      }).join('').replace(/([a-z])\1+/g, '$1');
    }
    function toKana(lat) {
      const vowels = 'aeiou';
      const s = lat.toLowerCase().replace(/[^a-z ]/g, '');
      const soft = 'mrksnthdbgzpf';
      let out = '', i = 0;
      while (i < s.length) {
        const c = s[i];
        if (c === ' ') { out += ' '; i++; continue; }
        if (vowels.includes(c)) { out += KANA[c] || ''; i++; continue; }
        let base = c, len = 1;
        if (s.substr(i, 2) === 'sh') { base = 'sh'; len = 2; }
        else if (s.substr(i, 2) === 'kh') { base = 'k'; len = 2; }
        else if (s.substr(i, 2) === 'gh') { base = 'g'; len = 2; }
        else if (s.substr(i, 2) === 'th') { base = 's'; len = 2; }
        const nxt = s[i + len] || '';
        const isLast = (i + len) >= s.length;
        let key;
        if (isLast && base === 'w') { i += len; continue; }
        if (vowels.includes(nxt)) key = base + nxt;
        else if (isLast) key = base === 'n' ? 'n' : base + 'u';
        else key = soft.includes(base[0]) ? base + 'u' : base + 'a';
        if (base === 'sh' && key === 'shi') key = 'shi';
        if (base === 'sh' && key !== 'shi') key = 'sh' + (vowels.includes(nxt) ? nxt : 'u');
        if (!KANA[key]) key = base[0] + 'u';
        out += KANA[key] || '';
        i += len + (vowels.includes(nxt) ? 1 : 0);
      }
      return out.replace(/\s+/g, ' ').trim();
    }
    function calc() {
      const raw = q('.nm').value.trim();
      if (!raw) { q('.out').textContent = 'اكتب اسمك الأول.'; return; }
      const lat = latin(raw).trim();
      const hiero = lat.toLowerCase().split('').map(c => c === ' ' ? '  ' : (HIERO[c] || '')).join('');
      const kana = toKana(lat.toLowerCase());
      q('.out').innerHTML = '<div style="font-size:13px;opacity:.7">باللاتيني (تقريبي): ' + escT(lat) + '</div>'
        + '<div style="font-size:40px;margin:8px 0;line-height:1.4">' + hiero + '</div>'
        + '<div style="font-size:13px;opacity:.7">هيروغليفي — كل رمز صوت</div>'
        + '<div style="font-size:30px;margin:10px 0;letter-spacing:.06em">' + escT(kana) + '</div>'
        + '<div style="font-size:13px;opacity:.7">كاتاكانا (تقريبي)</div>';
    }
    bind(root, calc);
  }

  /* ============================================================
     7) أدوات المستندات — docs
     السيرة الذاتية، الإيميل الرسمي، التفقيط، كارت التعريف، تحويل Word، وكارت المعايدة.
     ============================================================ */
  function cvmaker(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp nm" placeholder="الاسم الكامل"><input class="inp tt" placeholder="المسمى (مثلاً: محاسب)"></div>
      <div class="field-row"><input class="inp ph" placeholder="تليفون"><input class="inp em" type="email" placeholder="إيميل"></div>
      <div class="field-row"><textarea class="inp sm" rows="3" placeholder="نبذة قصيرة عنك"></textarea></div>
      <div class="field-row"><textarea class="inp xp" rows="4" placeholder="الخبرات — كل خبرة في سطر: الوظيفة، الشركة، المدة"></textarea></div>
      <div class="field-row"><textarea class="inp ed" rows="3" placeholder="التعليم — كل مؤهل في سطر"></textarea></div>
      <div class="field-row"><input class="inp sk" placeholder="مهارات مفصولة بفواصل"></div>
      <div class="field-row"><button class="btn pr" type="button">اطبع / احفظ PDF</button></div>
      <div class="out cvpv" style="background:#fff;color:#111;padding:16px;border-radius:8px;text-align:right"></div>
      <p class="hint">المعاينة بتتحدث أول بأول. زر الطباعة بيفتح نافذة الطباعة ومنها تقدر تحفظ كـPDF. بياناتك متتبعتش لأي سيرفر.</p></div>`));
    const q = (s) => root.querySelector(s);
    function lines(v) { return v.split('\n').map(x => x.trim()).filter(Boolean).map(x => '<li>' + escH(x) + '</li>').join(''); }
    function show() {
      const nm = q('.nm').value.trim(), sk = q('.sk').value.split(/[،,]/).map(x => x.trim()).filter(Boolean);
      q('.cvpv').innerHTML =
        '<h2 style="margin:0">' + (escH(nm) || 'الاسم') + '</h2>' +
        '<div style="color:#555">' + escH(q('.tt').value.trim()) + '</div>' +
        '<div style="font-size:13px;color:#555">' + [q('.ph').value.trim(), q('.em').value.trim()].filter(Boolean).map(escH).join(' · ') + '</div>' +
        (q('.sm').value.trim() ? '<h3 style="margin:10px 0 4px">نبذة</h3><div>' + escH(q('.sm').value.trim()) + '</div>' : '') +
        (q('.xp').value.trim() ? '<h3 style="margin:10px 0 4px">الخبرات</h3><ul style="margin:0">' + lines(q('.xp').value) + '</ul>' : '') +
        (q('.ed').value.trim() ? '<h3 style="margin:10px 0 4px">التعليم</h3><ul style="margin:0">' + lines(q('.ed').value) + '</ul>' : '') +
        (sk.length ? '<h3 style="margin:10px 0 4px">المهارات</h3><div>' + sk.map(escH).join(' · ') + '</div>' : '');
    }
    q('.pr').addEventListener('click', () => window.print());
    bind(root, show);
  }
  function tafqeet(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp num" type="number" step="any" min="0" placeholder="525" aria-label="الرقم"></div>
      <div class="field-row"><input class="inp cur" placeholder="جنيه" value="جنيه" aria-label="اسم العملة"></div>
      <div class="out">—</div>
      <p class="hint">بيشتغل لحد ٩٩٩ مليون، وبيفصل القروش (الكسور) لو موجودة.</p></div>`));
    const q = (s) => root.querySelector(s);
    const ONES = ['', 'واحد', 'اتنين', 'تلاتة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'تمانية', 'تسعة'];
    const TEENS = ['عشرة', 'حداشر', 'اتناشر', 'تلاتاشر', 'أربعتاشر', 'خمستاشر', 'ستاشر', 'سبعتاشر', 'تمنتاشر', 'تسعتاشر'];
    const TENS = ['', 'عشرة', 'عشرين', 'تلاتين', 'أربعين', 'خمسين', 'ستين', 'سبعين', 'تمانين', 'تسعين'];
    const HUND = ['', 'مية', 'ميتين', 'تلتمية', 'ربعمية', 'خمسمية', 'ستمية', 'سبعمية', 'تمنمية', 'تسعمية'];
    function three(n) {
      const h = Math.floor(n / 100), r = n % 100, t = Math.floor(r / 10), o = r % 10;
      const parts = [];
      if (h) parts.push(HUND[h]);
      if (r >= 10 && r < 20) parts.push(TEENS[r - 10]);
      else if (t > 0 && o > 0) parts.push(ONES[o] + ' و' + TENS[t]);
      else {
        if (t > 0) parts.push(TENS[t]);
        if (o > 0) parts.push(ONES[o]);
      }
      return parts.join(' و');
    }
    function scale(n, one, two, many) {
      if (!n) return '';
      if (n === 1) return one;
      if (n === 2) return two;
      const w = three(n);
      return (n >= 3 && n <= 10 ? w + ' ' + many : w + ' ' + one);
    }
    function words(n) {
      n = Math.floor(n);
      if (n === 0) return 'صفر';
      const parts = [];
      const m = Math.floor(n / 1000000), th = Math.floor((n % 1000000) / 1000), rest = n % 1000;
      if (m) parts.push(scale(m, 'مليون', 'مليونين', 'ملايين'));
      if (th) parts.push(scale(th, 'ألف', 'ألفين', 'آلاف'));
      if (rest) parts.push(three(rest));
      return parts.join(' و');
    }
    function calc() {
      const v = parseFloat(q('.num').value);
      if (!isFinite(v) || v < 0) { q('.out').textContent = '—'; return; }
      const cur = (q('.cur').value || 'جنيه').trim();
      const whole = Math.floor(v);
      const cents = Math.round((v - whole) * 100);
      let txt = words(whole) + ' ' + cur;
      if (cents) txt += ' و' + words(cents) + ' قرش';
      q('.out').innerHTML = '<b>' + escT(txt) + '</b><br><small>' + escT(fmt(v)) + '</small>';
    }
    bind(root, calc); calc();
  }

  /* 10) هجري ↔ ميلادي */
  function formalemail(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><select class="inp kind">
        <option value="leave">طلب إجازة</option><option value="complaint">شكوى</option><option value="confirm">تأكيد موعد</option>
        <option value="inquiry">استفسار</option><option value="job">طلب وظيفة</option><option value="apology">اعتذار</option><option value="thanks">شكر</option></select></div>
      <div class="field-row"><input class="inp to" placeholder="إلى (الاسم أو الجهة)"><input class="inp subj" placeholder="الموضوع"></div>
      <div class="field-row"><textarea class="inp pts" rows="4" placeholder="النقط الأساسية — كل نقطة في سطر" aria-label="النقط"></textarea></div>
      <div class="field-row"><input class="inp me" placeholder="اسمك"></div>
      <div class="out" style="white-space:pre-wrap;text-align:right;font-size:13.5px;max-height:420px;overflow:auto">—</div>
      <div class="field-row"><button class="btn ghost cp" type="button">انسخ</button></div>
      <p class="hint">قوالب مكتوبة يدوي لكل موقف — مش ترجمة آلية. النسخة العربية فصحى والنسخة الإنجليزية رسمية، وكل واحدة صياغتها مستقلة.</p></div>`));
    const q = (s) => root.querySelector(s);
    const T = {
      leave: { ar: ['الموضوع: طلب إجازة', 'تحية طيبة،', 'أتقدم إليكم بطلب إجازة على النحو التالي:', 'وسأحرص على إنهاء ما يخصني من أعمال قبل بدء الإجازة، مع تسليم المهام العاجلة لزميلي في الفريق حتى لا يتأثر سير العمل.', 'ولكم جزيل الشكر والتقدير.'], en: ['Subject: Leave Request', 'Dear {to},', 'I am writing to request leave as follows:', 'I will ensure that my pending work is completed and any urgent tasks are handed over before my leave begins, so that there is no disruption to the team.', 'Thank you for your consideration.'] },
      complaint: { ar: ['الموضوع: شكوى بخصوص', 'تحية طيبة،', 'أود أن ألفت انتباهكم إلى المشكلة التالية:', 'أرجو النظر في الأمر وإفادتي بما يمكن عمله لتصحيح الوضع في أقرب وقت.', 'شاكرًا لكم تعاونكم.'], en: ['Subject: Complaint Regarding', 'Dear {to},', 'I would like to bring the following issue to your attention:', 'I would appreciate your review of the matter and your guidance on how it can be resolved at the earliest convenience.', 'Thank you for your cooperation.'] },
      confirm: { ar: ['الموضوع: تأكيد موعد', 'تحية طيبة،', 'أكتب إليكم لتأكيد الموعد التالي:', 'وسأكون موجودًا في الموعد المذكور، وأرجو إفادتي إن كان هناك ما يجب إحضاره أو أي تغيير في الترتيبات.', 'مع الشكر.'], en: ['Subject: Appointment Confirmation', 'Dear {to},', 'I am writing to confirm the following appointment:', 'I will attend as scheduled and would be grateful if you could let me know whether I should bring anything or whether the arrangements have changed.', 'Kind regards,'] },
      inquiry: { ar: ['الموضوع: استفسار بخصوص', 'تحية طيبة،', 'لدي بعض الاستفسارات حول الموضوع التالي:', 'وأرجو إفادتي بالمعلومات المتاحة لديكن في أقرب وقت ممكن.', 'شاكرًا لكم حسن تعاونكم.'], en: ['Subject: Inquiry Regarding', 'Dear {to},', 'I have a few questions regarding the following matter:', 'I would be grateful if you could provide the available information at your earliest convenience.', 'Thank you for your time.'] },
      job: { ar: ['الموضوع: طلب وظيفة', 'تحية طيبة،', 'أتقدم إليكم بطلب للانضمام إلى فريقكم في الوظيفة التالية، وأرفق لكم ملخصًا عن مؤهلاتي:', 'وأنا على استعداد لتقديم أي مستندات إضافية أو لحضور مقابلة في الوقت الذي يناسبكم.', 'وتفضلوا بقبول فائق الاحترام.'], en: ['Subject: Job Application', 'Dear {to},', 'I am writing to apply for the following position, and I have summarised my relevant qualifications below:', 'I would be glad to provide any further documentation or to attend an interview at your convenience.', 'Yours sincerely,'] },
      apology: { ar: ['الموضوع: اعتذار', 'تحية طيبة،', 'أكتب إليكم للاعتذار عن التالي:', 'وأتحمل مسؤولية ما حدث، وسأتخذ الخطوات اللازمة لتجنب تكراره.', 'شاكرًا لكم تفهمكم.'], en: ['Subject: Apology', 'Dear {to},', 'I am writing to apologise for the following:', 'I take responsibility for what happened and will take the necessary steps to ensure it does not happen again.', 'Thank you for your understanding.'] },
      thanks: { ar: ['الموضوع: شكر وتقدير', 'تحية طيبة،', 'أود أن أعرب لكم عن خالص شكري على:', 'وأقدر لكم هذا الجهد، وأتمنى لكم دوام التوفيق.', 'مع أطيب التحيات.'], en: ['Subject: Thank You', 'Dear {to},', 'I would like to express my sincere thanks for the following:', 'I truly appreciate your effort and wish you every continued success.', 'With best regards,'] }
    };
    function build() {
      const t = T[q('.kind').value], to = q('.to').value.trim() || 'السيد/ة المحترم/ة', subj = q('.subj').value.trim(), me = q('.me').value.trim() || 'الاسم', pts = q('.pts').value.split('\n').map(s => s.trim()).filter(Boolean);
      const bullets = pts.map((p, i) => (i + 1) + '. ' + p).join('\n');
      const ar = [t.ar[0] + (subj ? ' ' + subj : ''), t.ar[1].replace('{to}', to), t.ar[2], bullets, t.ar[3], t.ar[4], '', me].filter(x => x !== undefined).join('\n');
      const en = [t.en[0] + (subj ? ': ' + subj : ''), t.en[1].replace('{to}', to), t.en[2], bullets, t.en[3], t.en[4], '', me].join('\n');
      return '— النسخة العربية —\n' + ar + '\n\n— English version —\n' + en;
    }
    let last = '';
    function upd() { last = build(); q('.out').textContent = last; }
    bind(root, upd);
    q('.cp').addEventListener('click', () => { navigator.clipboard.writeText(last).then(() => { q('.cp').textContent = 'اتنسخ ✓'; setTimeout(() => { q('.cp').textContent = 'انسخ'; }, 1200); }).catch(() => {}); });
  }
  function eidcard(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp nm" value="كل عام وأنتم بخير" placeholder="الاسم أو التهنئة" aria-label="الاسم"></div>
      <div class="field-row"><select class="inp tpl"><option value="crescent">هلال</option><option value="lantern">فانوس</option><option value="pattern">زخرفة إسلامية</option><option value="text">نص بس</option></select>
        <input class="inp c1" type="color" value="#0b1a2e" aria-label="الخلفية"><input class="inp c2" type="color" value="#f0c46a" aria-label="لون الزخرفة"></div>
      <div class="field-row"><button class="btn gen" type="button">ارسم البطاقة</button><a class="btn ghost dl" download="eid-card.png" style="display:none">نزّل PNG</a></div>
      <div class="out" style="text-align:center"><canvas class="cv" width="1080" height="1080" style="width:100%;max-width:420px;border-radius:14px"></canvas></div>
      <p class="hint">البطاقة ١٠٨٠×١٠٨٠ بكسل ومترسومة بالكامل في المتصفح (canvas) — مفيش صور من النت ولا صور أشخاص. الاسم مش بيتبعت لأي سيرفر.</p></div>`));
    const q = (s) => root.querySelector(s);
    function star(ctx, cx, cy, r, n, col) {
      ctx.beginPath();
      for (let i = 0; i < n * 2; i++) {
        const a = Math.PI * i / n - Math.PI / 2;
        const rr = i % 2 ? r * 0.44 : r;
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = col;
      ctx.fill();
    }
    function draw() {
      const cv = q('.cv'), ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
      const c1 = q('.c1').value, c2 = q('.c2').value;
      const tpl = q('.tpl').value;
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, c1);
      g.addColorStop(1, '#050a14');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 0.16;
      for (let i = 0; i < 26; i++) {
        const x = (i * 137) % W, y = (i * 271) % H;
        star(ctx, x, y, 10 + (i % 4) * 5, 4, c2);
      }
      ctx.globalAlpha = 1;
      if (tpl === 'crescent') {
        ctx.save();
        ctx.beginPath();
        ctx.arc(W / 2, 380, 190, 0, Math.PI * 2);
        ctx.fillStyle = c2;
        ctx.fill();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(W / 2 + 90, 340, 170, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.globalCompositeOperation = 'source-over';
      } else if (tpl === 'lantern') {
        ctx.fillStyle = c2;
        ctx.fillRect(W / 2 - 14, 150, 28, 60);
        ctx.beginPath();
        ctx.moveTo(W / 2 - 120, 230);
        ctx.lineTo(W / 2 + 120, 230);
        ctx.lineTo(W / 2 + 90, 300);
        ctx.lineTo(W / 2 - 90, 300);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(W / 2 - 110, 300, 220, 300, 26) : ctx.rect(W / 2 - 110, 300, 220, 300);
        ctx.fill();
        ctx.fillStyle = c1;
        for (let i = 0; i < 4; i++) ctx.fillRect(W / 2 - 70 + i * 45, 340, 6, 220);
        ctx.fillStyle = c2;
        ctx.beginPath();
        ctx.moveTo(W / 2 - 90, 600);
        ctx.lineTo(W / 2 + 90, 600);
        ctx.lineTo(W / 2 + 60, 660);
        ctx.lineTo(W / 2 - 60, 660);
        ctx.closePath();
        ctx.fill();
      } else if (tpl === 'pattern') {
        for (let i = 0; i < 5; i++) {
          for (let j = 0; j < 3; j++) star(ctx, 180 + i * 180, 250 + j * 180, 62, 8, c2);
        }
        ctx.globalAlpha = 0.35;
        ctx.strokeStyle = c2;
        ctx.lineWidth = 2;
        for (let i = 0; i < 8; i++) {
          ctx.beginPath();
          ctx.arc(W / 2, 430, 60 + i * 26, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      const name = (q('.nm').value || 'كل عام وأنتم بخير').trim();
      ctx.direction = 'rtl';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      let size = 96;
      ctx.font = '700 ' + size + 'px Tahoma, system-ui, sans-serif';
      while (ctx.measureText(name).width > W - 160 && size > 40) {
        size -= 4;
        ctx.font = '700 ' + size + 'px Tahoma, system-ui, sans-serif';
      }
      ctx.fillText(name, W / 2, H - 300);
      ctx.font = '500 40px Tahoma, system-ui, sans-serif';
      ctx.fillStyle = c2;
      ctx.fillText('عيد مبارك', W / 2, H - 210);
      q('.dl').href = cv.toDataURL('image/png');
      q('.dl').style.display = '';
    }
    q('.gen').addEventListener('click', draw);
    q('.nm').addEventListener('input', draw);
    q('.tpl').addEventListener('change', draw);
    q('.c1').addEventListener('input', draw);
    q('.c2').addEventListener('input', draw);
    draw();
  }
  function wedding(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp bud" type="number" step="any" placeholder="الميزانية الكلية" aria-label="الميزانية"></div>
      <div class="rows"></div>
      <div class="field-row"><button class="btn ghost add" type="button">+ بند</button></div>
      <div class="out">—</div>
      <p class="hint">إنت اللي بتكتب تكلفة كل بند — الأداة مش بتجيب أي أسعار. البنود الافتراضية نقطة بداية، تقدر تزوّد أو تحذف. التنبيه بيظهر لو مجموع البنود عدّى الميزانية.</p></div>`));
    const q = (s) => root.querySelector(s);
    const DEF = ['قاعة', 'فستان', 'تصوير', 'أكل', 'موسيقى/DJ', 'كوافير', 'ديكور وورد', 'شبكة', 'سفر/عمرة', 'متنوع'];
    function row(n) {
      const d = el(`<div class="field-row"><input class="inp nm" value="${n}" placeholder="البند"><input class="inp pr" type="number" step="any" placeholder="التكلفة"></div>`);
      d.querySelectorAll('input').forEach(x => x.addEventListener('input', calc));
      q('.rows').appendChild(d);
    }
    function calc() {
      const bud = parseFloat(q('.bud').value) || 0;
      let tot = 0, rows = [];
      q('.rows').querySelectorAll('.field-row').forEach(r => {
        const nm = r.querySelector('.nm').value || 'بند', p = parseFloat(r.querySelector('.pr').value) || 0;
        tot += p;
        if (p > 0) rows.push(escT(nm) + ': <b>' + fmt(p) + '</b>' + (bud > 0 ? ' <small>(' + fmt(Math.round(p / bud * 1000) / 10) + '% من الميزانية)</small>' : ''));
      });
      let head = 'الإجمالي: <b>' + fmt(tot) + '</b>';
      if (bud > 0) {
        const diff = bud - tot;
        head += diff >= 0 ? '<br>الفاضل من الميزانية: <b>' + fmt(diff) + '</b>' : '<br><span style="color:#ff6b6b">عدّيت الميزانية بـ' + fmt(Math.abs(diff)) + '</span>';
      } else if (tot > 0) head += '<br><small>اكتب الميزانية عشان تشوف نسبة كل بند.</small>';
      q('.out').innerHTML = head + (rows.length ? '<br><br>' + rows.join('<br>') : '');
    }
    q('.add').addEventListener('click', () => { row(''); calc(); });
    bind(root, calc);
    DEF.forEach(row);
    calc();
  }
  function docxconv(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp fl" type="file" accept=".docx,.pdf" aria-label="الملف"></div>
      <div class="out">اختار ملف .docx أو .pdf.</div>
      <div class="field-row"><a class="btn ghost dlw" style="display:none" download="converted.docx">نزّل كـ Word (.docx)</a><button class="btn pr" type="button" style="display:none">طباعة / حفظ PDF</button></div>
      <p class="hint"><b>تحويل نصّي مش نسخة مطابقة.</b> Word → بيقرا النص من الملف ويوريك هو، وتقدر تطبعه أو تحفظه PDF من نافذة الطباعة. PDF → بيحاول يستخرج النص، وممكن يطلع ناقص أو مشوّه في الملفات الممسوحة ضوئيًا أو اللي خطوطها مضمّنة أو معمول لها تشفير. الجداول والصور والتنسيق المعقّد مش بتتحول. كل حاجة بتحصل في متصفحك — الملف مش بيترفع لأي سيرفر.</p></div>`));
    const q = (s) => root.querySelector(s);
    let currentText = '', currentName = '';
    const unzipFile = async (buf, wantName) => {
      const u8 = new Uint8Array(buf), dv = new DataView(buf);
      let eocd = -1;
      for (let i = u8.length - 22; i >= Math.max(0, u8.length - 66000); i--) { if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; } }
      if (eocd < 0) return null;
      const count = dv.getUint16(eocd + 10, true);
      let off = dv.getUint32(eocd + 16, true);
      for (let n = 0; n < count; n++) {
        if (dv.getUint32(off, true) !== 0x02014b50) return null;
        const method = dv.getUint16(off + 10, true);
        const compSize = dv.getUint32(off + 20, true);
        const nameLen = dv.getUint16(off + 28, true);
        const extraLen = dv.getUint16(off + 30, true);
        const cmtLen = dv.getUint16(off + 32, true);
        const localOff = dv.getUint32(off + 42, true);
        const name = new TextDecoder().decode(u8.subarray(off + 46, off + 46 + nameLen));
        off += 46 + nameLen + extraLen + cmtLen;
        if (name !== wantName) continue;
        const lNameLen = dv.getUint16(localOff + 26, true), lExtraLen = dv.getUint16(localOff + 28, true);
        const start = localOff + 30 + lNameLen + lExtraLen;
        const data = u8.subarray(start, start + compSize);
        if (method === 0) return new TextDecoder().decode(data);
        const ds = new DecompressionStream('deflate-raw');
        const stream = new Blob([data]).stream().pipeThrough(ds);
        return await new Response(stream).text();
      }
      return null;
    };
    const docxText = (xml) => {
      let out = '';
      xml.replace(/<w:p[ >][\s\S]*?<\/w:p>|<w:p\/>/g, (p) => {
        const t = (p.match(/<w:t[^>]*>([\s\S]*?)<\/w:t>/g) || []).map(x => x.replace(/<[^>]+>/g, '')).join('');
        out += t.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"') + '\n';
        return '';
      });
      return out.trim();
    };
    const pdfText = (bytes) => {
      const s = new TextDecoder('latin1').decode(bytes);
      let text = '';
      const chunks = s.match(/BT[\s\S]*?ET/g) || [];
      for (const c of chunks) {
        const parts = c.match(/\((?:[^()\\]|\\.)*\)/g) || [];
        for (const p of parts) {
          const seg = p.slice(1, -1).replace(/\\([()\\])/g, '$1').replace(/\\n/g, '\n');
          text += seg + (/\s$/.test(seg) ? '' : ' ');
        }
        text += '\n';
      }
      return text.replace(/[ \t]{2,}/g, ' ').trim();
    };
    const zip = (files) => {
      const enc2 = new TextEncoder();
      const crcTable = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
      const crc = (b) => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = (c >>> 8) ^ crcTable[(c ^ b[i]) & 0xFF]; return (c ^ 0xFFFFFFFF) >>> 0; };
      const parts = [], central = [];
      let offset = 0;
      files.forEach(f => {
        const nameB = enc2.encode(f.name), dataB = enc2.encode(f.data), c = crc(dataB);
        const lh = new Uint8Array(30 + nameB.length);
        const dv2 = new DataView(lh.buffer);
        dv2.setUint32(0, 0x04034b50, true); dv2.setUint16(4, 20, true); dv2.setUint16(8, 0, true);
        dv2.setUint32(14, c, true); dv2.setUint32(18, dataB.length, true); dv2.setUint32(22, dataB.length, true);
        dv2.setUint16(26, nameB.length, true);
        lh.set(nameB, 30);
        parts.push(lh, dataB);
        const ch = new Uint8Array(46 + nameB.length);
        const cv = new DataView(ch.buffer);
        cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
        cv.setUint32(16, c, true); cv.setUint32(20, dataB.length, true); cv.setUint32(24, dataB.length, true);
        cv.setUint16(28, nameB.length, true); cv.setUint32(42, offset, true);
        ch.set(nameB, 46);
        central.push(ch);
        offset += lh.length + dataB.length;
      });
      const centralSize = central.reduce((a, b) => a + b.length, 0);
      const end = new Uint8Array(22);
      const ev = new DataView(end.buffer);
      ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true);
      ev.setUint32(12, centralSize, true); ev.setUint32(16, offset, true);
      return new Blob(parts.concat(central, [end]), { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    };
    q('.fl').addEventListener('change', async () => {
      const f = q('.fl').files[0];
      if (!f) return;
      currentName = f.name.replace(/\.[^.]+$/, '');
      q('.out').textContent = 'بيقرا…';
      q('.dlw').style.display = 'none'; q('.pr').style.display = 'none';
      try {
        const buf = await f.arrayBuffer();
        let text = '';
        if (/\.docx$/i.test(f.name)) {
          const xml = await unzipFile(buf, 'word/document.xml');
          if (!xml) { q('.out').textContent = 'مش قادر أفتح الملف — اتأكد إنه .docx مش .doc قديم.'; return; }
          text = docxText(xml);
        } else {
          const u8 = new Uint8Array(buf);
          const isPdf = u8[0] === 0x25 && u8[1] === 0x50 && u8[2] === 0x44 && u8[3] === 0x46;
          if (!isPdf) { q('.out').textContent = 'الملف مش PDF سليم.'; return; }
          text = pdfText(u8);
        }
        currentText = text;
        if (!text.trim()) { q('.out').textContent = 'مفيش نص قابل للاستخراج — الملف ممكن يكون صورة ممسوحة أو محمي.'; return; }
        q('.out').innerHTML = '<div style="font-size:12.5px;opacity:.7;margin-bottom:8px">النص المستخرج (' + text.length + ' حرف) — راجعه قبل ما تستخدمه:</div><div style="white-space:pre-wrap;max-height:320px;overflow:auto;font-size:13.5px">' + escT(text.slice(0, 20000)) + '</div>';
        q('.dlw').style.display = ''; q('.pr').style.display = '';
      } catch (e) {
        q('.out').textContent = 'فشل التحويل: ' + e.message;
      }
    });
    q('.dlw').addEventListener('click', () => {
      if (!currentText) return;
      const body = currentText.split(/\n/).map(line => '<w:p><w:r><w:t xml:space="preserve">' + line.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</w:t></w:r></w:p>').join('');
      const files = [
        { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>' },
        { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>' },
        { name: 'word/document.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + body + '</w:body></w:document>' }
      ];
      const url = URL.createObjectURL(zip(files));
      const a = q('.dlw');
      a.href = url;
      a.download = (currentName || 'converted') + '.docx';
    });
    q('.pr').addEventListener('click', () => {
      if (!currentText) return;
      const w = window.open('', '_blank');
      if (!w) { q('.out').innerHTML += '<br><span style="color:#ffb020">المتصفح منع فتح نافذة الطباعة.</span>'; return; }
      w.document.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>' + escT(currentName) + '</title><style>body{font-family:Tahoma,system-ui,sans-serif;padding:36px;line-height:1.9;white-space:pre-wrap;font-size:14px}</style></head><body>' + escT(currentText) + '</body></html>');
      w.document.close();
      setTimeout(() => { try { w.print(); } catch (e) { } }, 400);
    });
  }
  function caption(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><textarea class="inp tp" rows="3" placeholder="الموضوع: مثال — افتتاح محل حلويات في المنصورة" aria-label="الموضوع"></textarea></div>
      <div class="field-row"><select class="inp st"><option value="mix">كل الأساليب</option><option value="ask">سؤال</option><option value="hype">حماسي</option><option value="fun">مضحك</option><option value="direct">مباشر</option><option value="story">قصة قصيرة</option></select><button class="btn gen" type="button">ولّد ٥ كابشنات</button></div>
      <div class="out">—</div>
      <p class="hint">الكابشنات دي من قوالب جاهزة بالعامية المصرية — مفيش موديل لغوي بيكتب. الهاشتاجات بتتولّد من كلمات موضوعك نفسه. عدّل في الصياغة قبل ما تنشر.</p></div>`));
    const q = (s) => root.querySelector(s);
    const STOP = ['في', 'من', 'على', 'عن', 'إلى', 'مع', 'اللي', 'ال', 'و', 'أو', 'كل', 'ده', 'دي', 'هو', 'هي', 'كان', 'بقى'];
    function hashtags(topic) {
      const ws = topic.replace(/[.,،!?؟]/g, ' ').split(/\s+/).filter(w => w.length > 2 && STOP.indexOf(w) < 0);
      const tags = ws.slice(0, 5).map(w => '#' + w.replace(/\s/g, '_'));
      return tags.concat(['#مصر', '#عروض']).join(' ');
    }
    function calc() {
      const topic = q('.tp').value.trim();
      if (!topic) { q('.out').textContent = '—'; return; }
      const short = topic.length > 60 ? topic.slice(0, 57) + '…' : topic;
      const tags = hashtags(topic);
      const T = {
        ask: ['سؤال جدّي: إنت آخر مرة عملت حاجة زي ' + short + ' كانت امتى؟ 🤔', 'مين فيكم جرّب ' + short + '؟ قولّي رأيك بصراحة 👇', 'تفتكروا ' + short + ' فكرة تستاهل ولا إيه؟ 🤷'],
        hype: ['أخيرًا! ' + short + ' 🔥 مستنيين اللحظة دي من زمان', 'النهاردة يوم مختلف ✨ ' + short + ' خلاص بقى واقع', 'مش مصدق إن ' + short + ' خلص خلاص 🚀'],
        fun: ['مفيش حد طلب مني أقول ' + short + '… بس أنا هقول 😂', 'أنا و' + short + ' قصة حب من أول نظرة 💘', 'لو ' + short + ' مكانش حصل، كنت قعدت في البيت 😴'],
        direct: [short + ' — التفاصيل كلها في البوست 📌', 'خلاصة الكلام: ' + short + ' ✅', 'اللي محتاج يعرف عن ' + short + '، دي الخلاصة 👇'],
        story: ['من أسبوع كنت بقول ' + short + ' حلم بعيد… النهاردة بقى حقيقة 💫', 'في الأول كنت خايف من ' + short + '، وبعدين فهمت إن التجربة هي الحل 🌱', 'حد قالي مرة إن ' + short + ' مش هينفع، النهاردة أقول له: بص 💪']
      };
      const order = q('.st').value === 'mix' ? ['ask', 'hype', 'fun', 'direct', 'story'] : [q('.st').value, q('.st').value, q('.st').value, q('.st').value, q('.st').value];
      const out = [];
      order.forEach((k, i) => {
        const pool = T[k];
        out.push('<div style="margin:0 0 12px;padding:10px 12px;border:1px solid rgba(255,255,255,.1);border-radius:10px;font-size:13.5px;white-space:pre-wrap">' + escT(pool[i % pool.length]) + '\n' + escT(tags) + '</div>');
      });
      q('.out').innerHTML = out.join('');
    }
    q('.gen').addEventListener('click', calc);
    q('.st').addEventListener('change', calc);
  }
  function seomap(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><button class="btn t1" type="button">sitemap.xml</button><button class="btn ghost t2" type="button">robots.txt</button></div>
      <div class="tab1">
        <div class="field-row"><input class="inp dom" placeholder="الدومين الأساسي — مثال: https://example.com" dir="ltr" aria-label="الدومين"></div>
        <div class="field-row"><textarea class="inp pages" rows="5" dir="ltr" placeholder="الصفحات — كل لينك في سطر (تقدر تكتب /about أو اللينك كامل)"></textarea></div>
        <div class="field-row">
          <input class="inp lastmod" type="date" aria-label="آخر تعديل">
          <select class="inp freq" aria-label="معدل التغيير"><option value="">بدون changefreq</option><option value="daily">daily</option><option value="weekly">weekly</option><option value="monthly">monthly</option><option value="yearly">yearly</option></select>
          <input class="inp prio" type="number" step="0.1" min="0" max="1" placeholder="أولوية 0.0–1.0" aria-label="الأولوية">
        </div>
        <div class="out sm" dir="ltr" style="text-align:left;white-space:pre-wrap;word-break:break-all;font-family:ui-monospace,monospace;font-size:12px">—</div>
        <div class="field-row"><button class="btn cp1" type="button">انسخ sitemap.xml</button><button class="btn ghost dl1" type="button">حمّل sitemap.xml</button></div>
        <p class="hint">اللينكات لازم تكون <b>كاملة</b> وبنفس الدومين، وملف sitemap.xml بيتحط في <b>جذر الموقع</b> (example.com/sitemap.xml) وبعدين تسجله في Google Search Console. الحد الرسمي ٥٠,٠٠٠ لينك و٥٠ ميجا للملف الواحد. الحروف الخاصة (&amp; و&lt; و&gt;) بتتحول لصيغة XML الصحيحة تلقائيًا. كله في المتصفح — مفيش سيرفر.</p>
      </div>
      <div class="tab2" hidden>
        <div class="field-row"><input class="inp dom2" placeholder="الدومين الأساسي — مثال: https://example.com" dir="ltr" aria-label="الدومين للتوبوت"></div>
        <div class="field-row"><textarea class="inp allow" rows="3" dir="ltr" placeholder="Allow — كل مسار في سطر (اختياري)"></textarea></div>
        <div class="field-row"><textarea class="inp dis" rows="3" dir="ltr" placeholder="Disallow — كل مسار في سطر (مثال: /admin/)"></textarea></div>
        <div class="field-row"><input class="inp cd" type="number" step="any" placeholder="Crawl-delay بالثواني (اختياري)" aria-label="كراول ديلاي"><label style="font-size:13px;opacity:.8"><input type="checkbox" class="sm2"> ضيف سطر Sitemap</label></div>
        <div class="out rb" dir="ltr" style="text-align:left;white-space:pre-wrap;word-break:break-all;font-family:ui-monospace,monospace;font-size:12px">—</div>
        <div class="field-row"><button class="btn cp2" type="button">انسخ robots.txt</button><button class="btn ghost dl2" type="button">حمّل robots.txt</button></div>
        <p class="hint">robots.txt بيتحط في <b>جذر الموقع</b> (example.com/robots.txt)، والمسارات فيه حساسة لحالة الحروف. <b>ملاحظة:</b> Crawl-delay مش كل محركات البحث بتعتمده — جوجل مش بيستخدمه، فمتّكلش عليه لوحده. ولو عايز تمنع صفحة من الفهرسة استخدم وسم noindex كمان، لأن robots.txt بيمنع الزحف مش الفهرسة. كله في المتصفح.</p>
      </div></div>`));
    const q = (s) => root.querySelector(s);
    const escX = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
    const trimSlash = (u) => u.replace(/\/+$/, '');
    function abs(base, p) {
      const b = trimSlash(base.trim());
      let x = p.trim();
      if (!x) return '';
      if (/^https?:\/\//i.test(x)) return x;
      if (x[0] !== '/') x = '/' + x;
      return b + x;
    }
    function buildSite() {
      const base = q('.dom').value.trim();
      const lines = q('.pages').value.split(/\n+/).map(x => x.trim()).filter(Boolean);
      if (!/^https?:\/\/.+/i.test(base)) { q('.sm').textContent = 'اكتب الدومين كامل مع https:// في الأول.'; return ''; }
      if (!lines.length) { q('.sm').textContent = 'ضيف لينك واحد على الأقل.'; return ''; }
      const lm = q('.lastmod').value, fr = q('.freq').value, pr = q('.prio').value;
      let prio = '';
      if (pr !== '' && isFinite(parseFloat(pr))) { const v = Math.max(0, Math.min(1, parseFloat(pr))); prio = v.toFixed(1); }
      const host = base.replace(/^https?:\/\//i, '').replace(/\/.*$/, '').toLowerCase();
      let out = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
      const bad = [];
      lines.forEach(p => {
        const u = abs(base, p);
        if (!u) return;
        const h = u.replace(/^https?:\/\//i, '').replace(/\/.*$/, '').toLowerCase();
        if (h !== host) bad.push(p);
        out += '  <url>\n    <loc>' + escX(u) + '</loc>\n';
        if (lm) out += '    <lastmod>' + escX(lm) + '</lastmod>\n';
        if (fr) out += '    <changefreq>' + escX(fr) + '</changefreq>\n';
        if (prio) out += '    <priority>' + prio + '</priority>\n';
        out += '  </url>\n';
      });
      out += '</urlset>\n';
      q('.sm').textContent = out + (bad.length ? '\n\n// تنبيه: اللينكات دي مش من نفس الدومين ومش هيشتغل في الملف: ' + bad.join(', ') : '');
      return out;
    }
    function buildRobots() {
      const base = q('.dom2').value.trim();
      const allow = q('.allow').value.split(/\n+/).map(x => x.trim()).filter(Boolean);
      const dis = q('.dis').value.split(/\n+/).map(x => x.trim()).filter(Boolean);
      const cd = q('.cd').value;
      let out = 'User-agent: *\n';
      allow.forEach(a => { out += 'Allow: ' + (a[0] === '/' ? a : '/' + a) + '\n'; });
      dis.forEach(d => { out += 'Disallow: ' + (d[0] === '/' ? d : '/' + d) + '\n'; });
      if (!allow.length && !dis.length) out += 'Disallow:\n';
      if (cd !== '' && isFinite(parseFloat(cd))) out += 'Crawl-delay: ' + parseFloat(cd) + '\n';
      if (q('.sm2').checked) {
        out += '\nSitemap: ' + (/^https?:\/\//i.test(base) ? trimSlash(base) : 'https://example.com') + '/sitemap.xml\n';
      }
      q('.rb').textContent = out;
      return out;
    }
    function dl(name, text) {
      const b = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    }
    q('.t1').addEventListener('click', () => { q('.tab1').hidden = false; q('.tab2').hidden = true; });
    q('.t2').addEventListener('click', () => { q('.tab1').hidden = true; q('.tab2').hidden = false; buildRobots(); });
    root.querySelectorAll('.tab1 input, .tab1 textarea, .tab1 select').forEach(x => x.addEventListener('input', buildSite));
    root.querySelectorAll('.tab2 input, .tab2 textarea').forEach(x => x.addEventListener('input', buildRobots));
    q('.cp1').addEventListener('click', () => { const t = buildSite(); if (t) navigator.clipboard && navigator.clipboard.writeText(t); });
    q('.cp2').addEventListener('click', () => { const t = buildRobots(); navigator.clipboard && navigator.clipboard.writeText(t); });
    q('.dl1').addEventListener('click', () => { const t = buildSite(); if (t) dl('sitemap.xml', t); });
    q('.dl2').addEventListener('click', () => dl('robots.txt', buildRobots()));
    buildSite();
  }

  /* ============================================================
     8) الأدوات الإسلامية — islam
     مواقيت الصلاة، عدّاد التسبيح، هجري/ميلادي، وحاسبتا زكاة الفطر ورمضان.
     ============================================================ */
  const PT_CITIES = { 'القاهرة': [30.0444, 31.2357], 'الإسكندرية': [31.2001, 29.9187], 'الجيزة': [30.0131, 31.2089], 'أسوان': [24.0889, 32.8998], 'الأقصر': [25.6872, 32.6396], 'مكة المكرمة': [21.3891, 39.8579], 'المدينة المنورة': [24.4672, 39.6024] };
  const ptRad = (d) => d * Math.PI / 180, ptDeg = (r) => r * 180 / Math.PI;
  const ptSin = (d) => Math.sin(ptRad(d)), ptCos = (d) => Math.cos(ptRad(d)), ptTan = (d) => Math.tan(ptRad(d));
  const ptFix = (a, b) => { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };
  function ptSun(jd) {
    const D = jd - 2451545.0, g = ptFix(357.529 + 0.98560028 * D, 360), q = ptFix(280.459 + 0.98564736 * D, 360);
    const L = ptFix(q + 1.915 * ptSin(g) + 0.020 * ptSin(2 * g), 360), e = 23.439 - 0.00000036 * D;
    const RA = ptFix(ptDeg(Math.atan2(ptCos(e) * ptSin(L), ptCos(L))) / 15, 24);
    return { decl: ptDeg(Math.asin(ptSin(e) * ptSin(L))), eqt: q / 15 - RA };
  }
  function prayerTimes(y, m, d, lat, lng, tz, asrFactor) {
    const jd = Date.UTC(y, m - 1, d) / 86400000 + 2440587.5 - lng / 360;
    const s = ptSun(jd), noon = 12 + tz - lng / 15 - s.eqt;
    const T = (ang, ccw) => { const c = (-ptSin(ang) - ptSin(s.decl) * ptSin(lat)) / (ptCos(s.decl) * ptCos(lat)); if (c < -1 || c > 1) return NaN; return ptDeg(Math.acos(c)) / 15 * (ccw ? -1 : 1); };
    const a = ptDeg(Math.atan(1 / (asrFactor + ptTan(Math.abs(lat - s.decl)))));
    const ca = (ptSin(a) - ptSin(s.decl) * ptSin(lat)) / (ptCos(s.decl) * ptCos(lat));
    return { fajr: noon + T(19.5, true), sunrise: noon + T(0.833, true), dhuhr: noon, asr: noon + ptDeg(Math.acos(ca)) / 15, maghrib: noon + T(0.833, false), isha: noon + T(17.5, false) };
  }
  function prayer(root) {
    const today = iso(new Date());
    root.appendChild(el(`<div>
      <div class="field-row"><select class="inp city">${Object.keys(PT_CITIES).map(c => `<option>${c}</option>`).join('')}<option value="x">إحداثيات يدوية</option></select><input class="inp date" type="date" value="${today}"></div>
      <div class="field-row"><input class="inp lat" type="number" step="any" placeholder="خط العرض" hidden><input class="inp lng" type="number" step="any" placeholder="خط الطول" hidden></div>
      <div class="field-row"><input class="inp tz" type="number" step="0.5" aria-label="فرق التوقيت عن UTC"><select class="inp asr"><option value="1">العصر: مثل الشيء (جمهور)</option><option value="2">العصر: مثلين (حنفي)</option></select></div>
      <div class="out prout" style="line-height:1.9">—</div>
      <p class="hint">طريقة الحساب: الهيئة المصرية العامة للمساحة (الفجر 19.5° والعشاء 17.5°)، بمعادلات praytimes.org. فرق التوقيت متحدد تلقائيًا من جهازك للتاريخ المختار وتقدر تعدّله. النتايج تقديرية بدقة دقايق، ولو فيه فرق قارنها بتقويم الجهة الرسمية في بلدك.</p></div>`));
    const q = (s) => root.querySelector(s);
    const f2 = (h) => { if (!isFinite(h)) return '—'; h = ptFix(h, 24); let H = Math.floor(h), M = Math.round((h - H) * 60); if (M === 60) { H = (H + 1) % 24; M = 0; } const ap = H >= 12 ? 'م' : 'ص'; return String(H % 12 || 12) + ':' + String(M).padStart(2, '0') + ' ' + ap; };
    let tzTouched = false; q('.tz').addEventListener('input', () => { tzTouched = true; });
    function run() {
      const manual = q('.city').value === 'x'; q('.lat').hidden = q('.lng').hidden = !manual;
      const c = manual ? [parseFloat(q('.lat').value), parseFloat(q('.lng').value)] : PT_CITIES[q('.city').value];
      const dt = q('.date').value; if (!dt || !isFinite(c[0]) || !isFinite(c[1])) { q('.prout').textContent = '—'; return; }
      const [y, m, d] = dt.split('-').map(Number);
      if (!tzTouched) q('.tz').value = -new Date(y, m - 1, d, 12).getTimezoneOffset() / 60;
      const tz = parseFloat(q('.tz').value); if (!isFinite(tz)) return;
      const r = prayerTimes(y, m, d, c[0], c[1], tz, parseFloat(q('.asr').value));
      q('.prout').innerHTML = `الفجر ${f2(r.fajr)}<br>الشروق ${f2(r.sunrise)}<br>الظهر ${f2(r.dhuhr)}<br>العصر ${f2(r.asr)}<br>المغرب ${f2(r.maghrib)}<br>العشاء ${f2(r.isha)}`;
    }
    root.querySelectorAll('input,select').forEach(x => { x.addEventListener('input', run); x.addEventListener('change', run); });
    run();
  }
  function tasbih(root) {
    const KEY = 'volthub_tasbih_v1'; let n = parseInt(localStorage.getItem(KEY) || '0') || 0;
    root.appendChild(el(`<div style="text-align:center"><div class="out cn" style="font-size:2.4rem">0</div>
      <div class="field-row" style="justify-content:center"><button class="btn tap" style="min-width:140px;min-height:64px">سبّح</button><button class="btn ghost rs">صفّر</button></div>
      <p class="hint">العدّاد بيتحفظ في متصفحك بس.</p></div>`));
    const q = (s) => root.querySelector(s);
    const show = () => { q('.cn').textContent = n; try { localStorage.setItem(KEY, n); } catch (e) { } };
    q('.tap').addEventListener('click', () => { n++; show(); });
    q('.rs').addEventListener('click', () => { n = 0; show(); });
    show();
  }
  function hijri(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><select class="inp dir"><option value="g2h">ميلادي → هجري</option><option value="h2g">هجري → ميلادي</option></select></div>
      <div class="field-row g"><input class="inp gd" type="date" aria-label="التاريخ الميلادي"></div>
      <div class="field-row h" hidden><input class="inp hy" type="number" placeholder="السنة الهجرية"><input class="inp hm" type="number" min="1" max="12" placeholder="الشهر"><input class="inp hd" type="number" min="1" max="30" placeholder="اليوم"></div>
      <div class="out">—</div>
      <p class="hint">الحساب بـ Intl.DateTimeFormat بتقويم أم القرى (islamic-umalqura) — دقة أعلى من المعادلات التقريبية، والفروق ممكن تكون يوم حسب الرؤية.</p></div>`));
    const q = (s) => root.querySelector(s);
    const fmtH = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' });
    const fmtG = new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });
    function g2h() {
      const v = q('.gd').value;
      if (!v) { q('.out').textContent = '—'; return; }
      const d = new Date(v + 'T12:00:00');
      if (isNaN(d.getTime())) { q('.out').innerHTML = '<span class="err">تاريخ مش صالح</span>'; return; }
      q('.out').innerHTML = '<b>' + escT(fmtH.format(d)) + '</b> هجري<br><small>' + escT(fmtG.format(d)) + ' ميلادي</small>';
    }
    function h2g() {
      const y = parseInt(q('.hy').value, 10), m = parseInt(q('.hm').value, 10), d = parseInt(q('.hd').value, 10);
      if (!isFinite(y) || !isFinite(m) || !isFinite(d)) { q('.out').textContent = '—'; return; }
      // بحث ثنائي على الأيام لحد ما نلاقي اليوم اللي بيوافق التاريخ الهجري
      let lo = Date.UTC(y - 1, 0, 1), hi = Date.UTC(y + 2, 0, 1), found = null;
      const target = [y, m, d].join('-');
      for (let i = 0; i < 60 && lo <= hi; i++) {
        const mid = Math.floor((lo + hi) / 2 / 86400000) * 86400000;
        const dt = new Date(mid);
        const parts = fmtH.formatToParts(dt);
        const gy = parseInt((parts.find(p => p.type === 'year') || {}).value, 10);
        const gm = parts.find(p => p.type === 'month');
        const gd = parseInt((parts.find(p => p.type === 'day') || {}).value, 10);
        const monIdx = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'].indexOf((gm || {}).value) + 1;
        const key = [gy, monIdx || m, gd].join('-');
        const cmp = (gy - y) || ((monIdx || 0) - m) || (gd - d);
        if (key === target || cmp === 0) { found = dt; break; }
        if (cmp < 0) lo = mid + 86400000; else hi = mid - 86400000;
      }
      if (!found) { q('.out').innerHTML = '<span class="err">مش لاقي التاريخ — راجع الأرقام (الشهر ١-١٢ واليوم ١-٣٠)</span>'; return; }
      const g = found.toISOString().slice(0, 10);
      q('.out').innerHTML = '<b>' + escT(fmtG.format(found)) + '</b> ميلادي<br><small dir="ltr">' + g + '</small>';
    }
    q('.dir').addEventListener('change', () => {
      const h = q('.dir').value === 'h2g';
      q('.g').hidden = h; q('.h').hidden = !h;
      h ? h2g() : g2h();
    });
    q('.gd').addEventListener('change', g2h);
    ['.hy', '.hm', '.hd'].forEach(s => q(s).addEventListener('input', h2g));
    q('.gd').value = new Date().toISOString().slice(0, 10);
    g2h();
  }

  /* 11) أرقام عربية ↔ إنجليزية */
  function fitr(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp n" type="number" min="1" step="1" value="1" placeholder="عدد الأفراد" aria-label="عدد الأفراد"><input class="inp p" type="number" step="any" placeholder="سعر الفرد (إنت اللي بتكتبه)" aria-label="سعر الفرد"></div>
      <div class="field-row"><input class="inp f1" type="number" min="0" step="1" value="0" placeholder="أسرة أولى (أفراد)"><input class="inp f2" type="number" min="0" step="1" value="0" placeholder="أسرة تانية (أفراد)"><input class="inp f3" type="number" min="0" step="1" value="0" placeholder="أسرة تالتة (أفراد)"></div>
      <div class="out">—</div>
      <p class="hint">السعر بيتغير كل سنة، فالأداة مش بتفترضه — اكتب سعر الصفار للفرد اللي إنت متأكد منه. لو وزّعت على أسر، عدد أفراد الأسر لازم يساوي عدد الأفراد الكلي. الحاسبة تقديرية وللتعلم، مش فتوى.</p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const n = parseInt(q('.n').value, 10) || 0, p = parseFloat(q('.p').value);
      if (!(n > 0) || !(p > 0)) { q('.out').textContent = '—'; return; }
      const total = n * p;
      const fam = [q('.f1').value, q('.f2').value, q('.f3').value].map(x => parseInt(x, 10) || 0);
      const famSum = fam.reduce((a, b) => a + b, 0);
      let html = 'الإجمالي: <b>' + fmt(Math.round(total * 100) / 100) + '</b> <small>(' + n + ' فرد × ' + fmt(p) + ')</small>';
      if (famSum > 0) {
        if (famSum !== n) html += '<br><span style="color:#ffb020">عدد أفراد الأسر (' + famSum + ') مش مطابق للعدد الكلي (' + n + ')</span>';
        else html += '<br>' + fam.map((c, i) => c ? 'أسرة ' + (i + 1) + ': <b>' + fmt(Math.round(c * p * 100) / 100) + '</b> <small>(' + c + ' فرد)</small>' : '').filter(Boolean).join('<br>');
      }
      q('.out').innerHTML = html;
    });
  }
  function ramadan(root) {
    root.appendChild(el(`<div>
      <div class="out rd">—</div>
      <div class="field-row"><button class="btn ghost rf" type="button">حدّث</button></div>
      <p class="hint">التواريخ محسوبة بتقويم أم القرى عن طريق Intl في المتصفح — مش تاريخ ثابت في الكود، فبتفضل صح كل سنة. ممكن تفرق يوم حسب الرؤية الشرعية في بلدك.</p></div>`));
    const q = (s) => root.querySelector(s);
    const fmtH = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric' });
    const fmtG = new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });
    function hijri(d) {
      const p = {};
      fmtH.formatToParts(d).forEach(x => { p[x.type] = x.value; });
      return { m: parseInt(p.month, 10), d: parseInt(p.day, 10) };
    }
    function find(target) {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      for (let i = 0; i < 420; i++) {
        const d = new Date(start.getTime() + i * 86400000);
        const h = hijri(d);
        if (h.m === target && h.d === 1) return { days: i, date: d };
      }
      return null;
    }
    function calc() {
      const r = find(9), e = find(10);
      const today = hijri(new Date());
      let html = 'تاريخ النهاردة هجريًا: <b>' + today.d + '/' + today.m + '</b><br>';
      if (r) html += 'فاضل على ١ رمضان: <b>' + r.days + ' يوم</b> <small>(' + escT(fmtG.format(r.date)) + ')</small><br>';
      if (e) html += 'فاضل على ١ شوال (العيد): <b>' + e.days + ' يوم</b> <small>(' + escT(fmtG.format(e.date)) + ')</small>';
      if (!r && !e) html += 'مش قادر أحسب — المتصفح مش بيدعم تقويم أم القرى.';
      q('.rd').innerHTML = html;
    }
    q('.rf').addEventListener('click', calc);
    calc();
  }

  /* ============================================================
     9) أدوات متفرقة — misc
     السفر والوقود، المقاسات والقماش وتنسيق الألوان، العدّاد والطبخ والدهون، وأفكار الأسماء والعناوين.
     ============================================================ */
  function ohm(root) {
    root.appendChild(el(`<div>
      <p class="hint">اكتب أي قيمتين من V (فولت) وI (أمبير) وR (أوم) وP (واط) والباقي بيتحسب.</p>
      <div class="field-row"><input class="inp V" type="number" step="any" placeholder="V فولت"><input class="inp I" type="number" step="any" placeholder="I أمبير"></div>
      <div class="field-row"><input class="inp R" type="number" step="any" placeholder="R أوم"><input class="inp P" type="number" step="any" placeholder="P واط"></div>
      <div class="out">—</div>
      <hr>
      <div class="field-row"><input class="inp rs" dir="ltr" placeholder="مقاومات مفصولة بفاصلة: 100, 220, 330"></div>
      <div class="out rout">—</div><p class="hint">V = I·R · P = V·I · توالي: ΣR · توازي: 1/ΣR⁻¹</p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const v = nv(root, '.V'), i = nv(root, '.I'), r = nv(root, '.R'), p = nv(root, '.P');
      const k = [v, i, r, p].map(x => isFinite(x)); const n = k.filter(Boolean).length;
      let V = v, I = i, R = r, P = p, msg = '';
      if (n < 2) msg = '—'; else if (n > 2) msg = 'اكتب قيمتين بس';
      else if (k[0] && k[1]) { R = V / I; P = V * I; }
      else if (k[0] && k[2]) { I = V / R; P = V * I; }
      else if (k[0] && k[3]) { I = P / V; R = V / I; }
      else if (k[1] && k[2]) { V = I * R; P = V * I; }
      else if (k[1] && k[3]) { V = P / I; R = V / I; }
      else { V = Math.sqrt(P * R); I = V / R; }
      q('.out').innerHTML = msg ? msg : `V = ${fmt(V)} فولت · I = ${fmt(I)} أمبير<br>R = ${fmt(R)} أوم · P = ${fmt(P)} واط`;
      const a = q('.rs').value.split(/[,\s]+/).map(parseFloat).filter(x => isFinite(x) && x > 0);
      q('.rout').innerHTML = a.length ? `توالي: ${fmt(a.reduce((s, x) => s + x, 0))} Ω <small>· توازي: ${fmt(1 / a.reduce((s, x) => s + 1 / x, 0))} Ω</small>` : '—';
    });
  }
  function stressTool(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp F" type="number" step="any" placeholder="القوة"><select class="inp fu"><option value="1">N</option><option value="1000">kN</option><option value="9.80665">kgf</option><option value="4.4482216152605">lbf</option></select></div>
      <div class="field-row"><input class="inp A" type="number" step="any" placeholder="المساحة"><select class="inp au"><option value="1">mm²</option><option value="100">cm²</option><option value="1000000">m²</option><option value="645.16">in²</option></select></div>
      <div class="out">—</div>
      <p class="hint">الإجهاد σ = F ÷ A (إجهاد عمودي منتظم). 1 kgf = 9.80665 N بالتعريف · 1 lbf = 4.4482216 N · 1 in = 25.4 mm.</p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const F = nv(root, '.F') * parseFloat(q('.fu').value), A = nv(root, '.A') * parseFloat(q('.au').value);
      if (!isFinite(F) || !isFinite(A) || A <= 0) { q('.out').textContent = '—'; return; }
      const mpa = F / A; // N/mm² = MPa
      q('.out').innerHTML = `${fmt(mpa)} MPa <small>= ${fmt(mpa * 1000)} kPa = ${fmt(mpa * 145.037738)} psi = ${fmt(mpa * 10.1971621)} kgf/cm² = ${fmt(mpa * 10)} bar</small>`;
    });
  }
  function concreteTool(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp L" type="number" step="any" placeholder="الطول (م)"><input class="inp W" type="number" step="any" placeholder="العرض (م)"></div>
      <div class="field-row"><input class="inp H" type="number" step="any" placeholder="السمك أو الارتفاع (م)"><input class="inp w" type="number" step="any" value="5" placeholder="هالك %"></div>
      <div class="out">—</div>
      <p class="hint">المساحة = ط × ع · الحجم = ط × ع × س · الكمية مع الهالك = الحجم × (1 + هالك%). الهالك نسبة تقديرية بتختارها، ومش جزء من المواصفة.</p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const L = nv(root, '.L'), W = nv(root, '.W'), H = nv(root, '.H'), w = nv(root, '.w') || 0;
      if (!isFinite(L) || !isFinite(W)) { q('.out').textContent = '—'; return; }
      const area = L * W; let t = `المساحة ${fmt(area)} م²`;
      if (isFinite(H)) { const v = area * H; t += `<br>الحجم ${fmt(v)} م³ <small>· مع الهالك ${fmt(v * (1 + w / 100))} م³</small>`; }
      q('.out').innerHTML = t;
    });
  }
  /* ============================================================
     حاسبة مقاس السلك والقاطع — wirecalc
     واط ← أمبير ← مقطع السلك ← القاطع على ٢٢٠ فولت أحادي الوجه.
     الأرقام: IEC 60364-5-52 جدول B.52.2 (نحاس، PVC، سلكين محمّلين)
     طريقة B2 مضروبة في ٠.٨٧ (معامل حرارة ٤٠°م من جدول B.52.14، مصر)،
     وطريقة C على ٣٠°م للمكشوف. القواطع: المقاسات القياسية IEC 60898.
     ============================================================ */
  function wirecalc(root) {
    var CABLES = {
      pipe: [[1.5, 14], [2.5, 20], [4, 26], [6, 33], [10, 45], [16, 60]],
      open: [[1.5, 19.5], [2.5, 27], [4, 36], [6, 46], [10, 63], [16, 85]]
    };
    var BRK = [10, 16, 20, 25, 32, 40, 50, 63];
    var USE = { '1.5': 'إضاءة', '2.5': 'برايز عادية', '4': 'تكييف وسخان', '6': 'تكييف ٣ حصان وفرن', '10': 'لوحة فرعية', '16': 'تغذية شقة' };
    root.appendChild(el('<div>' +
      '<p class="hint">واط ← أمبير ← مقطع السلك ← القاطع، على ٢٢٠ فولت أحادي الوجه. الأرقام من جداول IEC 60364-5-52 بعد تعديل حرارة مصر، والشرح الكامل في مجال الكهرباء المنزلية.</p>' +
      '<div class="field-row">' +
        '<input class="inp p" type="number" step="any" inputmode="decimal" placeholder="القدرة (واط)">' +
        '<input class="inp n" type="number" step="any" inputmode="decimal" value="1" aria-label="عدد الأجهزة" placeholder="العدد">' +
      '</div>' +
      '<div class="field-row">' +
        '<select class="inp t" aria-label="نوع الحمل">' +
          '<option value="25">حمل عادي (+٢٥٪)</option>' +
          '<option value="0">بدون هامش</option>' +
          '<option value="100">محرك أو تكييف</option>' +
        '</select>' +
        '<select class="inp m" aria-label="طريقة التمديد">' +
          '<option value="pipe">جوه مواسير في الحيطة</option>' +
          '<option value="open">مكشوف على الحيطة</option>' +
        '</select>' +
      '</div>' +
      '<div class="out">—</div>' +
      '<div class="tbl"></div>' +
      '<p class="hint">الهامش: ٢٥٪ للحمل المستمر (سخان أو فرن أو مكواة)، وبدون هامش للأحمال الصغيرة، والمحرك أو التكييف بياخد ضعف التيار في الحساب عشان تيار البدء. و«جوه مواسير في الحيطة» هو الشائع في شقق مصر.</p>' +
      '<p class="hint">القاعدة: تيار الحمل ≤ أمبير القاطع ≤ قدرة تحمّل السلك. القاطع بيتختار على السلك مش على الجهاز، وقاطع أكبر من السلك بيحمي الجهاز وبيحرق السلك. الأداة بتختار أول مقطع قدرته أكبر من القاطع (مش يساويه) عشان يفضل هامش للمسافة والحرارة، وبتطبّق حد أدنى للتكييف ٤ مم² / ٢٠ أمبير. التكييفات الكبيرة والموتورات: التيار على لوحة بيانات الجهاز هو المرجع. ده دليل تعليمي، والكهربائي المرخّص والكود المحلي هما الكلمة الأخيرة.</p>' +
      '</div>'));
    var q = function (x) { return root.querySelector(x); };

    function tableHTML(method) {
      var rows = CABLES[method].map(function (c) {
        return '<tr><td style="padding:4px 6px">' + fmt(c[0]) + ' مم²</td>' +
          '<td style="padding:4px 6px">' + fmt(c[1]) + ' أمبير</td>' +
          '<td style="padding:4px 6px">' + fmt(Math.round(c[1] * 220)) + ' واط</td>' +
          '<td style="padding:4px 6px">' + (USE[String(c[0])] || '') + '</td></tr>';
      }).join('');
      return '<table dir="rtl" style="width:100%;border-collapse:collapse;font-size:12.5px;margin:6px 0">' +
        '<thead><tr><th style="padding:4px 6px;text-align:right">المقطع</th><th style="padding:4px 6px;text-align:right">بيشيل</th>' +
        '<th style="padding:4px 6px;text-align:right">يساوي واط</th><th style="padding:4px 6px;text-align:right">الاستخدام</th></tr></thead>' +
        '<tbody>' + rows + '</tbody></table>';
    }

    bind(root, function () {
      var method = q('.m').value === 'open' ? 'open' : 'pipe';
      var margin = parseFloat(q('.t').value) || 0;
      var motor = q('.t').value === '100';
      q('.tbl').innerHTML = tableHTML(method);
      var P = nv(root, '.p');
      var n = Math.round(nv(root, '.n') || 1);
      if (n < 1) n = 1;
      if (!isFinite(P) || P <= 0) { q('.out').textContent = '—'; return; }
      var total = P * n;
      var I = total / 220;
      var Id = I * (1 + margin / 100);
      var br = null, k;
      for (k = 0; k < BRK.length; k++) { if (BRK[k] >= Id) { br = BRK[k]; break; } }
      if (br === null) {
        q('.out').innerHTML = '<b>' + fmt2(Id) + ' أمبير</b> أكبر من ٦٣ أمبير: ده حمل كبير (تغذية لوحة أو معدات)، ومحتاج حساب مهندس وتغذية تلاتة فاز.';
        return;
      }
      var floored = false;
      if (motor && br < 20) { br = 20; floored = true; }
      /* السلك لازم يشيل القاطع، ويفضل أعلى منه مش مساوي له */
      var need = br * (motor ? 1.25 : 1);
      var cab = null, c;
      for (k = 0; k < CABLES[method].length; k++) {
        c = CABLES[method][k];
        if (c[1] > need && c[0] >= (motor ? 4 : 0)) { cab = c; break; }
      }
      if (!cab) {
        q('.out').innerHTML = '<b>محتاج أكبر من ١٦ مم²</b> عند قاطع ' + br + ' أمبير: ده شغل مهندس، مش شقة.';
        return;
      }
      var mm = cab[0], cap = cab[1];
      var steps = [], si = 1;
      steps.push(si + ') التيار = ' + fmt(total) + ' واط ÷ 220 = ' + fmt2(I) + ' أمبير'); si++;
      if (margin) { steps.push(si + ') بعد هامش ' + margin + '٪ = ' + fmt2(Id) + ' أمبير'); si++; }
      steps.push(si + ') أصغر قاطع قياسي يغطي التيار = ' + br + ' أمبير'); si++;
      steps.push(si + ') أصغر سلك قدرته أكبر من ' + br + ' أمبير = ' + fmt(mm) + ' مم² (' + fmt(cap) + ' أمبير)'); si++;
      if (floored) steps.push(si + ') الحد الأدنى لدايرة تكييف أو محرك = ٤ مم² / ٢٠ أمبير، والحساب أقل من كده');
      q('.out').innerHTML = '<b>سلك ' + fmt(mm) + ' مم² + قاطع ' + br + ' أمبير</b><br><small>' +
        steps.join('<br>') + '<br>حد القاطع = ' + br + ' × 220 = ' + fmt(br * 220) + ' واط، وده سقف مش رقم تشغّل عليه دايمًا</small>';
    });
  }

  function legaldates(root) {
    const today = iso(new Date());
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp d" type="date" value="${today}"><input class="inp n" type="number" value="30" aria-label="المدة"><select class="inp u"><option value="d">يوم</option><option value="m">شهر</option><option value="y">سنة</option></select></div>
      <div class="field-row"><label><input type="checkbox" class="sk" checked> لو النهاية جت يوم عطلة (جمعة/سبت) رحّلها لأول يوم عمل (أحد)</label></div>
      <div class="out">—</div>
      <p class="hint">بتحسب تاريخ انتهاء المدة من اليوم التالي للبداية (اليوم اللي بيبدأ منه الميعاد مش بيتحسب). أنظمة كتير بتتبع القاعدة دي، بس طريقة الحساب وأيام العطلة بتختلف من قانون لقانون. راجع نص القانون المختص قبل الاعتماد عليها.</p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const d = parse(q('.d').value), n = parseInt(q('.n').value);
      if (!d || !isFinite(n)) { q('.out').textContent = '—'; return; }
      const e = new Date(d); const u = q('.u').value;
      if (u === 'd') e.setDate(e.getDate() + n);
      else { const day = e.getDate(); if (u === 'm') e.setMonth(e.getMonth() + n); else e.setFullYear(e.getFullYear() + n); if (e.getDate() !== day) e.setDate(0); }
      let note = '';
      if (q('.sk').checked) { let moved = 0; while (e.getDay() === 5 || e.getDay() === 6) { e.setDate(e.getDate() + 1); moved++; } if (moved) note = ' (اترحّل ' + moved + ' يوم)'; }
      const days = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
      q('.out').innerHTML = `${iso(e)} <small>${days[e.getDay()]}${note}</small>`;
    });
  }
  function flight(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp d" type="number" step="any" placeholder="المسافة"><select class="inp du"><option value="1">ميل بحري NM</option><option value="0.539957">كم</option><option value="0.868976">ميل قانوني</option></select></div>
      <div class="field-row"><input class="inp s" type="number" step="any" placeholder="السرعة الأرضية"><select class="inp su"><option value="1">عقدة kt</option><option value="0.539957">كم/س</option></select></div>
      <div class="field-row"><input class="inp b" type="number" step="any" placeholder="استهلاك الوقود في الساعة"><input class="inp rs" type="number" step="any" placeholder="احتياطي (دقيقة)" value="45"></div>
      <div class="out">—</div>
      <p class="hint">الزمن = المسافة ÷ السرعة · الوقود = الاستهلاك × الزمن. 1 NM = 1.852 كم بالتعريف · 1 kt = 1 NM/س. الاحتياطي المطلوب بيحدده نظام الطيران في بلدك ونوع الرحلة، فاكتب القيمة الصحيحة. الأداة للتعلم ومش للتخطيط الفعلي للرحلة.</p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const d = nv(root, '.d') * parseFloat(q('.du').value), s = nv(root, '.s') * parseFloat(q('.su').value), b = nv(root, '.b'), rs = nv(root, '.rs') || 0;
      if (!(d >= 0) || !(s > 0)) { q('.out').textContent = '—'; return; }
      const h = d / s, hh = Math.floor(h), mm = Math.round((h - hh) * 60);
      let t = `الزمن ${hh} س ${mm} د`;
      if (b > 0) { const f = b * h, fr = b * rs / 60; t += `<br>وقود الرحلة ${fmt(f)} <small>· الاحتياطي ${fmt(fr)} · الإجمالي ${fmt(f + fr)}</small>`; }
      q('.out').innerHTML = t;
    });
  }


  // https://www.nayuki.io/page/qr-code-generator-library
/*
   * QR Code generator library (compiled from TypeScript)
   *
   * Copyright (c) Project Nayuki. (MIT License)
   * https://www.nayuki.io/page/qr-code-generator-library
   *
   * Permission is hereby granted, free of charge, to any person obtaining a copy of
   * this software and associated documentation files (the "Software"), to deal in
   * the Software without restriction, including without limitation the rights to
   * use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
   * the Software, and to permit persons to whom the Software is furnished to do so,
   * subject to the following conditions:
   * - The above copyright notice and this permission notice shall be included in
   *   all copies or substantial portions of the Software.
   * - The Software is provided "as is", without warranty of any kind, express or
   *   implied, including but not limited to the warranties of merchantability,
   *   fitness for a particular purpose and noninfringement. In no event shall the
   *   authors or copyright holders be liable for any claim, damages or other
   *   liability, whether in an action of contract, tort or otherwise, arising from,
   *   out of or in connection with the Software or the use or other dealings in the
   *   Software.
   */
  "use strict";
  function projectname(root) {
    const PRE = ['نيو', 'سمارت', 'برو', 'فاست', 'جو', 'توب', 'نكست', 'بيك'],
      SUF = ['هاب', 'لاين', 'بوينت', 'زون', 'لاب', 'وركس', 'ستور', 'بلس', 'برو', 'إكس'],
      AR = ['دار', 'بيت', 'عالم', 'منصة', 'ستوديو', 'معمل', 'سوق', 'ركن'];
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp kw" placeholder="كلمة أساسية (مثلاً: قهوة أو تك)"><button class="btn gen" type="button">ولّد</button></div>
      <div class="out">—</div>
      <p class="hint">اقتراحات تلقائية للإلهام بس. قبل ما تعتمد اسم: اتأكد إن الدومين والحسابات فاضية، وإن مفيش علامة تجارية مسجلة بنفس الاسم.</p></div>`));
    const q = (s) => root.querySelector(s);
    function gen() {
      const k = q('.kw').value.trim();
      if (!k) { q('.out').textContent = '—'; return; }
      const K = k[0].toUpperCase() + k.slice(1);
      const out = [];
      for (let i = 0; i < 12; i++) {
        const r = Math.random();
        if (r < 0.4) out.push(PRE[Math.floor(Math.random() * PRE.length)] + ' ' + k);
        else if (r < 0.75) out.push(K + ' ' + SUF[Math.floor(Math.random() * SUF.length)]);
        else out.push(AR[Math.floor(Math.random() * AR.length)] + ' ' + k);
      }
      q('.out').innerHTML = out.map(x => escH(x)).join('<br>');
    }
    q('.gen').addEventListener('click', gen);
    q('.kw').addEventListener('input', gen);
  }
  function titles(root) {
    const T = {
      howto: ['إزاي {x} خطوة بخطوة', 'الدليل الكامل: {x} من الصفر', '{x}: كل اللي محتاج تعرفه قبل ما تبدأ', 'إزاي {x} من غير أخطاء المبتدئين'],
      list: ['١٠ نصايح في {x} متعرفهاش', '٧ أخطاء شائعة في {x} وإزاي تتجنبها', '٥ أدوات هتوفرلك وقت في {x}', 'أهم ٨ أسئلة عن {x} وإجاباتها'],
      q: ['ليه {x} بقى مهم دلوقتي؟', 'هل {x} مناسب ليك؟ جاوب على الأسئلة دي', 'إيه الفرق الحقيقي في {x}؟'],
      vs: ['{x}: المزايا والعيوب بصراحة', '{x} قبل وبعد: تجربة كاملة', 'مقارنة شاملة في {x}: إيه الأفضل ليك؟']
    };
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp tp" placeholder="الموضوع"><select class="inp knd"><option value="howto">خطوات/دليل</option><option value="list">قايمة</option><option value="q">سؤال</option><option value="vs">مقارنة/تجربة</option></select></div>
      <div class="out">—</div>
      <p class="hint">قوالب عناوين جاهزة بيتميليها موضوعك — عدّل الصياغة على جمهورك ونبرتك.</p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const x = q('.tp').value.trim();
      if (!x) { q('.out').textContent = '—'; return; }
      q('.out').innerHTML = T[q('.knd').value].map(t => escH(t.replace('{x}', x))).join('<br>');
    });
  }
  function ideas(root) {
    const A = ['دليل المبتدئ الكامل في {x}', 'أخطاء الناس الجديدة في {x} وإزاي تتجنبها', 'أدوات ومصادر مجانية في {x}', 'قصة نجاح أو تجربة شخصية مع {x}', 'مقارنة بين أشهر اختيارين في {x}', 'أسئلة شائعة عن {x} وإجابات عملية', 'مستقبل {x}: ترندات تستاهل المتابعة', '{x} بميزانية صغيرة: إزاي تبدأ', 'خطوة بخطوة: أول مشروع ليك في {x}', 'خرافات منتشرة عن {x} والحقيقة'];
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp tp" placeholder="المجال أو الموضوع"><button class="btn gen" type="button">أفكار تانية</button></div>
      <div class="out">—</div>
      <p class="hint">زوايا مقالات مقترحة بيتميليها موضوعك. اختار الزاوية اللي تناسب جمهورك وقدرتك على التوثيق.</p></div>`));
    const q = (s) => root.querySelector(s);
    function gen() {
      const x = q('.tp').value.trim();
      if (!x) { q('.out').textContent = '—'; return; }
      q('.out').innerHTML = A.map(t => '• ' + escH(t.replace('{x}', x))).join('<br>');
    }
    q('.gen').addEventListener('click', gen);
    q('.tp').addEventListener('input', gen);
  }
  function sizechart(root) {
    // US, UK, EU, INT, صدر, خصر, وسط (سم) — المصدر: clothingsizechart.com/womens
    const T = [
      [0, 4, 32, 'XXS', 76, 60, 84], [2, 6, 34, 'XS', 80, 64, 88], [4, 8, 36, 'S', 84, 68, 92],
      [6, 10, 38, 'M', 88, 72, 96], [8, 12, 40, 'M', 92, 76, 100], [10, 14, 42, 'L', 96, 80, 104],
      [12, 16, 44, 'L', 100, 84, 108], [14, 18, 46, 'XL', 106, 90, 113], [16, 20, 48, 'XL', 112, 96, 118],
      [18, 22, 50, 'XXL', 118, 102, 123], [20, 24, 52, 'XXL', 124, 108, 128], [22, 26, 54, '3XL', 130, 114, 133]
    ];
    root.appendChild(el(`<div>
      <div class="field-row"><select class="inp sys"><option value="0">US</option><option value="1">UK</option><option value="2">EU</option></select><select class="inp sz"></select></div>
      <div class="field-row"><input class="inp b" type="number" step="any" placeholder="صدر سم"><input class="inp w" type="number" step="any" placeholder="خصر سم"><input class="inp h" type="number" step="any" placeholder="وسط سم"></div>
      <div class="out">—</div>
      <p class="hint">جدول مقاسات حريمي من clothingsizechart.com. مفيش معيار ملزم عالميًا: كل ماركة بتقص مختلف (والماركات الأمريكية أوسع غالبًا)، فقارن دايمًا بجدول المحل نفسه. القياسات دي قياسات الجسم مش القطعة.</p></div>`));
    const q = (s) => root.querySelector(s);
    const szSel = q('.sz');
    function fillSizes() { const i = parseInt(q('.sys').value); szSel.innerHTML = T.map((r, j) => `<option value="${j}">${r[i]}</option>`).join(''); }
    function showRow(r) {
      return 'US <b>' + r[0] + '</b> · UK <b>' + r[1] + '</b> · EU <b>' + r[2] + '</b> · حرفي <b>' + r[3] + '</b><br>صدر ' + r[4] + ' سم · خصر ' + r[5] + ' سم · وسط ' + r[6] + ' سم';
    }
    function calc() {
      const b = parseFloat(q('.b').value), w = parseFloat(q('.w').value), h = parseFloat(q('.h').value);
      if (isFinite(b) || isFinite(w) || isFinite(h)) {
        let best = 0, bd = 1e9;
        T.forEach((r, j) => {
          let d = 0, n = 0;
          if (isFinite(b)) { d += Math.abs(r[4] - b); n++; }
          if (isFinite(w)) { d += Math.abs(r[5] - w); n++; }
          if (isFinite(h)) { d += Math.abs(r[6] - h); n++; }
          if (n && d / n < bd) { bd = d / n; best = j; }
        });
        q('.out').innerHTML = 'أقرب مقاس لقياساتك:<br>' + showRow(T[best]) + (bd > 4 ? '<br><span class="err">قياساتك بين مقاسين أو خارج الجدول — الأفضل تقيس على قطعة مريحة عندك</span>' : '');
        return;
      }
      q('.out').innerHTML = showRow(T[parseInt(szSel.value)]);
    }
    q('.sys').addEventListener('change', () => { fillSizes(); calc(); });
    szSel.addEventListener('change', calc);
    root.querySelectorAll('.b,.w,.h').forEach(x => x.addEventListener('input', calc));
    fillSizes(); calc();
  }
  function fabric(root) {
    // [اسم، [XS..3XL بعرض 150سم], [XS..3XL بعرض 140سم], الطول المفترض] — المصدر: sewsize.com/guides/how-much-fabric
    const S = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];
    const T = [
      ['جيبة قصيرة/مستقيمة', [0.70, 0.70, 0.70, 0.70, 0.70, 0.70, 0.70], [0.70, 0.70, 0.70, 0.70, 0.70, 0.70, 0.70], 'طول الجيبة ٦٠ سم من الوسط'],
      ['جيبة A-line', [0.70, 0.70, 0.70, 0.70, 0.70, 0.70, 0.70], [0.70, 0.70, 0.70, 0.70, 0.70, 0.70, 0.70], 'طول ٦٠ سم من الوسط'],
      ['جيبة كلوش كاملة', [1.60, 1.70, 1.80, 2.00, 2.05, 2.20, 2.30], [1.85, 1.90, 2.00, 2.15, 2.20, 2.30, 2.40], 'طول ٦٠ سم من الوسط'],
      ['جيبة ملفوفة (Wrap)', [0.75, 0.80, 1.20, 1.30, 1.30, 1.30, 1.30], [1.30, 1.30, 1.30, 1.30, 1.30, 1.30, 1.30], 'طول ٦٠ سم من الوسط'],
      ['فستان مستقيم', [1.05, 1.05, 1.05, 1.30, 1.30, 1.30, 1.30], [1.05, 1.05, 1.30, 1.30, 1.30, 1.30, 1.30], 'جيبة ٥٥ سم من الوسط'],
      ['فستان ملفوف (Wrap)', [1.90, 1.95, 2.05, 2.10, 2.25, 2.35, 2.40], [1.90, 2.00, 2.05, 2.35, 2.40, 2.45, 2.80], 'جيبة ٦٠ سم من الوسط'],
      ['فستان قميص', [1.60, 1.70, 1.80, 1.90, 1.90, 1.95, 2.10], [1.80, 1.80, 1.80, 1.95, 2.20, 2.20, 2.20], 'طول ١٠٠ سم'],
      ['سندريه', [1.05, 1.05, 1.05, 1.05, 1.05, 1.05, 1.05], [1.05, 1.05, 1.05, 1.05, 1.05, 1.05, 1.05], 'جيبة ٥٥ سم من الوسط'],
      ['بنطلون', [1.10, 1.10, 1.10, 1.10, 1.45, 1.50, 1.55], [1.10, 1.10, 1.10, 1.50, 1.60, 1.60, 1.90], 'طول ١٠٠ سم من الوسط'],
      ['بنطلون بوسط مرن', [1.10, 1.20, 1.20, 1.50, 1.75, 1.75, 1.75], [1.20, 1.20, 1.55, 1.80, 1.80, 1.80, 1.80], 'طول ١٠٠ سم من الوسط'],
      ['بنطلون بالازو', [2.25, 2.25, 2.25, 2.25, 2.25, 2.25, 2.25], [2.25, 2.25, 2.25, 2.25, 2.25, 2.25, 2.25], 'طول ١٠٥ سم من الوسط'],
      ['شورت', [0.60, 0.60, 0.60, 1.05, 1.05, 1.05, 1.05], [0.60, 0.60, 1.05, 1.05, 1.05, 1.05, 1.05], 'طول ٤٠ سم من الوسط'],
      ['بلوزة أساسية', [0.75, 0.75, 0.75, 0.75, 0.75, 0.75, 0.75], [0.75, 0.75, 0.75, 0.75, 0.75, 0.75, 0.75], 'طول ٢٥ سم'],
      ['قميص حريمي', [1.30, 1.30, 1.30, 1.40, 1.40, 1.40, 1.40], [1.30, 1.30, 1.35, 1.40, 1.40, 1.70, 1.75], 'طول ٦٨ سم'],
      ['تيشيرت', [0.75, 0.75, 0.75, 0.90, 0.95, 0.95, 0.95], [0.75, 0.75, 0.95, 0.95, 0.95, 0.95, 0.95], 'طول ٦٤ سم'],
      ['سويت شيرت', [1.25, 1.25, 1.25, 1.35, 1.35, 1.35, 1.35], [1.25, 1.25, 1.35, 1.35, 1.35, 1.35, 1.35], 'طول ٦٤ سم'],
      ['هودي', [1.20, 1.20, 1.35, 1.50, 1.50, 1.55, 1.55], [1.20, 1.35, 1.50, 1.55, 1.55, 1.55, 1.55], 'طول ٦٨ سم'],
      ['قميص رجالي', [null, 1.45, 1.55, 1.60, 1.65, 1.65, 2.00], [null, 1.55, 1.80, 1.90, 1.90, 1.95, 2.00], 'طول ٧٨ سم'],
      ['بيجاما', [2.10, 2.10, 2.60, 2.60, 2.60, 2.80, 2.85], [2.25, 2.60, 2.60, 2.80, 2.90, 3.05, 3.40], '']
    ];
    root.appendChild(el(`<div>
      <div class="field-row"><select class="inp g">${T.map((r, i) => `<option value="${i}">${r[0]}</option>`).join('')}</select></div>
      <div class="field-row"><select class="inp s">${S.map((s, i) => `<option value="${i}"${i === 2 ? ' selected' : ''}>${s}</option>`).join('')}</select><select class="inp w"><option value="1">عرض القماش ١٥٠ سم</option><option value="2">عرض ١٤٠ سم</option></select></div>
      <div class="out">—</div>
      <p class="hint">من جداول sewsize.com بافتراض الأطوال القياسية المكتوبة. زوّد: ١٠ سم لكل متر للانكماش (القطن بينكمش ٣-٧%)، ١٥-٢٥ سم للكاروهات والمخطط، ٢٠-٣٠% زيادة للقطيفة والنقشات ذات الاتجاه، و٢٠-٣٠ سم احتياط لو أول مرة تخيط. قماش ١١٠ سم عرض؟ ضاعف الرقم تقريبًا.</p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const r = T[parseInt(q('.g').value)], si = parseInt(q('.s').value), wi = parseInt(q('.w').value);
      const m = r[wi][si];
      if (m == null) { q('.out').innerHTML = '<span class="err">المقاس ده مش متاح للقطعة دي في الجدول</span>'; return; }
      q('.out').innerHTML = 'تحتاج تقريبًا <b>' + fmt(m) + ' متر</b> (' + fmt(m / 0.9144) + ' ياردة)' + (r[3] ? '<br>الطول المفترض: ' + r[3] + ' — لو قطعتك أطول، زوّد الفرق' : '');
    });
  }
  function outfitpalette(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp hx" dir="ltr" value="#3ddc84" placeholder="#RRGGBB"><input type="color" class="pk" value="#3ddc84"></div>
      <div class="out sw"></div>
      <p class="hint">تنسيقات من عجلة الألوان: المكمّل للجرأة، المتجاور للهدوء، والمحايدة (أبيض/رمادي/كحلي/بيج) بتلاقى مع أي لون. القواعد مرنة — الذوق والمناسبة الأولى.</p></div>`));
    const q = (s) => root.querySelector(s);
    function hslOf(hex) {
      const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim()); if (!m) return null;
      const x = m[1], r = parseInt(x.slice(0, 2), 16) / 255, g = parseInt(x.slice(2, 4), 16) / 255, b = parseInt(x.slice(4, 6), 16) / 255;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let H = 0, S = 0; const L = (mx + mn) / 2;
      if (d) { S = d / (1 - Math.abs(2 * L - 1)); H = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; H *= 60; if (H < 0) H += 360; }
      return [H, S * 100, L * 100];
    }
    function show() {
      const c = hslOf(q('.hx').value);
      if (!c) { q('.sw').innerHTML = '<span class="err">HEX غير صحيح</span>'; return; }
      const [H, S, L] = c;
      const items = [
        ['الأساسي', H, S, L], ['المكمّل', (H + 180) % 360, S, L],
        ['متجاور ١', (H + 30) % 360, S, L], ['متجاور ٢', (H + 330) % 360, S, L],
        ['مثلثي ١', (H + 120) % 360, S, L], ['مثلثي ٢', (H + 240) % 360, S, L],
        ['محايد: أوف وايت', 40, 20, 92], ['محايد: رمادي', 0, 0, 55], ['محايد: كحلي', 220, 40, 22], ['محايد: بيج', 35, 35, 75]
      ];
      q('.sw').innerHTML = items.map(it => {
        const hx = hsl2hex(it[1], it[2], it[3]);
        return '<span class="swatch" style="display:inline-block;margin:4px;text-align:center"><span style="display:block;width:56px;height:40px;border-radius:6px;background:' + hx + '"></span><small>' + it[0] + '<br><code dir="ltr">' + hx + '</code></small></span>';
      }).join('');
    }
    q('.hx').addEventListener('input', () => { const c = hslOf(q('.hx').value); if (c) q('.pk').value = q('.hx').value; show(); });
    q('.pk').addEventListener('input', () => { q('.hx').value = q('.pk').value; show(); });
    show();
  }
  function gramcup(root) {
    // [الاسم، جرام لكل كوب] — المصدر: kingarthurbaking.com/learn/ingredient-weight-chart
    const T = [
      ['دقيق متعدد الاستخدامات', 120], ['دقيق خبز', 120], ['دقيق أسمر كامل', 113], ['سميد', 163],
      ['سكر أبيض', 198], ['سكر بني (مكبوس)', 213], ['سكر بودرة', 113],
      ['زبدة', 226], ['زيت نباتي', 198], ['زيت زيتون', 200],
      ['لبن', 227], ['كريمة ثقيلة', 227], ['مية', 227], ['عسل', 336],
      ['شوفان (رقائق)', 113], ['كاكاو خام', 84], ['نشا', 112],
      ['أرز أبيض (ني)', 198]
    ];
    root.appendChild(el(`<div>
      <div class="field-row"><select class="inp ing">${T.map((t, i) => `<option value="${i}">${t[0]}</option>`).join('')}</select></div>
      <div class="field-row"><input class="inp v" type="number" step="any" placeholder="القيمة"><select class="inp dir"><option value="g2c">من جرام لكوب</option><option value="c2g">من كوب لجرام</option></select></div>
      <div class="out">—</div>
      <p class="hint">الأوزان من جدول King Arthur Baking الرسمي (كوب أمريكي ٢٤٠ مل). مرجع سريع للمقادير الصغيرة: ملعقة صغيرة بيكنج باودر ٤ جرام · بيكنج صودا ٦ جرام · ملح ٦ جرام · خميرة فورية ٣ جرام · ملعقة كبيرة عسل ٢١ جرام. الدقة الحقيقية بالميزان، الكوب بيختلف مع الرص والغربلة.</p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const g = T[parseInt(q('.ing').value)][1], v = nv(root, '.v');
      if (!(v >= 0) || !q('.v').value) { q('.out').textContent = '—'; return; }
      if (q('.dir').value === 'g2c') q('.out').innerHTML = fmt(v) + ' جرام = <b>' + fmt(v / g) + '</b> كوب (' + T[parseInt(q('.ing').value)][0] + '، الكوب = ' + g + ' جم)';
      else q('.out').innerHTML = fmt(v) + ' كوب = <b>' + fmt(v * g) + '</b> جرام (' + T[parseInt(q('.ing').value)][0] + '، الكوب = ' + g + ' جم)';
    });
  }
  function scaler(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp o" type="number" step="any" placeholder="الوصفة أصلًا تكفي كام فرد"><input class="inp t" type="number" step="any" placeholder="عايز تكفي كام فرد"></div>
      <div class="field-row"><textarea class="inp ings" rows="6" placeholder="كل مكوّن في سطر، مثلاً:&#10;٢ كوب دقيق&#10;١٠٠ جرام سكر&#10;٣ بيضات"></textarea></div>
      <div class="out">—</div>
      <p class="hint">كل رقم في السطر بيتضرب في المعامل (العدد الجديد ÷ الأصلي). راجع الكسور بعينك — ربع ونص وثلث بيفضلوا أحسن ككسور في المطبخ.</p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const o = nv(root, '.o'), t = nv(root, '.t');
      const lines = q('.ings').value.split('\n');
      if (!(o > 0) || !(t > 0) || !q('.ings').value.trim()) { q('.out').textContent = '—'; return; }
      const f = t / o;
      const out = lines.map(ln => {
        if (!ln.trim()) return '';
        return escH(ln.replace(/[0-9٠-٩]+([.,][0-9٠-٩]+)?/g, (m) => {
          const norm = m.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace('،', '.').replace(',', '.');
          const x = parseFloat(norm) * f;
          return fmt(Math.round(x * 100) / 100);
        }));
      }).join('<br>');
      q('.out').innerHTML = 'المعامل: ×' + fmt(f) + '<br><br>' + out;
    });
  }
  function bodyfat(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><select class="inp sx"><option value="m">ذكر</option><option value="f">أنثى</option></select><input class="inp ht" type="number" step="any" placeholder="الطول سم"></div>
      <div class="field-row"><input class="inp nk" type="number" step="any" placeholder="محيط الرقبة سم"><input class="inp ws" type="number" step="any" placeholder="محيط الوسط سم"></div>
      <div class="field-row hp"><input class="inp hpv" type="number" step="any" placeholder="محيط الأرداف سم (للسيدات)"></div>
      <div class="out">—</div>
      <p class="hint">معادلة البحرية الأمريكية (Hodgdon & Beckett 1984): بتستخدم الطول والرقبة والوسط (والأرداف للسيدات) بالسنتيمتر. تقدير تقريبي مش تشخيص — ميزان الإنسان الحقيقي بأجهزة القياس المتخصصة أدق.</p></div>`));
    const q = (s) => root.querySelector(s);
    function calc() {
      const sx = q('.sx').value, ht = nv(root, '.ht'), nk = nv(root, '.nk'), ws = nv(root, '.ws'), hp = nv(root, '.hpv');
      q('.hp').style.display = sx === 'f' ? '' : 'none';
      if (!(ht > 0) || !(nk > 0) || !(ws > 0)) { q('.out').textContent = '—'; return; }
      let bf;
      if (sx === 'm') { if (ws - nk <= 0) { q('.out').innerHTML = '<span class="err">الوسط لازم يكون أكبر من الرقبة</span>'; return; } bf = 495 / (1.0324 - 0.19077 * Math.log10(ws - nk) + 0.15456 * Math.log10(ht)) - 450; }
      else { if (!(hp > 0)) { q('.out').textContent = '—'; return; } if (ws + hp - nk <= 0) { q('.out').innerHTML = '<span class="err">راجع القياسات</span>'; return; } bf = 495 / (1.29579 - 0.35004 * Math.log10(ws + hp - nk) + 0.22100 * Math.log10(ht)) - 450; }
      if (!(bf > 0) || bf > 70) { q('.out').innerHTML = '<span class="err">النتيجة خارج المدى المعقول — راجع القياسات</span>'; return; }
      const cat = sx === 'm'
        ? (bf < 6 ? 'دهون أساسية' : bf < 14 ? 'رياضي' : bf < 18 ? 'لياقة' : bf < 25 ? 'متوسط' : 'أعلى من المتوسط')
        : (bf < 14 ? 'دهون أساسية' : bf < 21 ? 'رياضي' : bf < 25 ? 'لياقة' : bf < 32 ? 'متوسط' : 'أعلى من المتوسط');
      q('.out').innerHTML = 'نسبة الدهون المقدرة: <b>' + fmt(Math.round(bf * 10) / 10) + '%</b><br>التصنيف التقريبي: ' + cat;
    }
    bind(root, calc);
  }
  function worktimer(root) {
    root.appendChild(el(`<div style="text-align:center">
      <div class="field-row"><input class="inp wk" type="number" min="1" value="30" aria-label="ثواني التمرين"><input class="inp rs" type="number" min="0" value="15" aria-label="ثواني الراحة"><input class="inp rd" type="number" min="1" value="8" aria-label="الجولات"></div>
      <div class="out big disp" style="font-size:44px;direction:ltr">—</div>
      <div class="out phase">جهّز القيم وادوس ابدأ</div>
      <div class="field-row" style="justify-content:center"><button class="btn st">ابدأ</button> <button class="btn ghost rst">إيقاف</button></div>
      <p class="hint">تمرين: ثواني الشغل، ثم ثواني الراحة، ويتكرر بعدد الجولات. نغمة قصيرة عند كل تبديل ونغمة طويلة في الآخر.</p></div>`));
    const q = (s) => root.querySelector(s);
    let tmr = null;
    function beep(f, d) { try { const c = new (window.AudioContext || window.webkitAudioContext)(); const o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.value = f; g.gain.setValueAtTime(0.15, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + d); o.start(); o.stop(c.currentTime + d); } catch (e) { } }
    function stop() { if (tmr) clearInterval(tmr); tmr = null; q('.disp').textContent = '—'; q('.phase').textContent = 'جهّز القيم وادوس ابدأ'; }
    q('.rst').addEventListener('click', stop);
    q('.st').addEventListener('click', () => {
      stop();
      const wk = parseInt(q('.wk').value), rs = parseInt(q('.rs').value), rd = parseInt(q('.rd').value);
      if (!(wk > 0) || !(rd > 0) || !(rs >= 0)) return;
      let phase = 'work', round = 1, left = wk, endAt = Date.now() + wk * 1000;
      q('.phase').textContent = 'تمرين · جولة ' + round + ' من ' + rd;
      beep(880, 0.2);
      tmr = setInterval(() => {
        left = Math.max(0, Math.round((endAt - Date.now()) / 1000));
        q('.disp').textContent = String(left).padStart(2, '0');
        if (left <= 0) {
          if (phase === 'work' && rs > 0) { phase = 'rest'; q('.phase').textContent = 'راحة · جولة ' + round + ' من ' + rd; endAt = Date.now() + rs * 1000; beep(440, 0.2); }
          else if (round < rd) { round++; phase = 'work'; q('.phase').textContent = 'تمرين · جولة ' + round + ' من ' + rd; endAt = Date.now() + wk * 1000; beep(880, 0.2); }
          else { stop(); q('.phase').textContent = 'خلصت! 🎉'; beep(660, 1.2); }
        }
      }, 250);
    });
  }
  function wifipass(root) {
    const CH = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp ln" type="number" min="8" max="63" value="16" aria-label="الطول"><button class="btn gen" type="button">ولّد</button></div>
      <div class="out big" dir="ltr" style="font-size:22px;letter-spacing:1px">—</div>
      <div class="field-row"><button class="btn ghost cp" type="button">نسخ</button></div>
      <p class="hint">WPA2/WPA3 بيقبل من ٨ لـ٦٣ حرف. الحروف المتشابهة (l و1 وI وO و0) متشالة عشان الباسورد يتكتب ويتقال من غير لخبطة. التوليد بـcrypto في المتصفح.</p></div>`));
    const q = (s) => root.querySelector(s);
    function gen() {
      let n = parseInt(q('.ln').value); if (!(n >= 8)) n = 8; if (n > 63) n = 63;
      const a = new Uint32Array(n); crypto.getRandomValues(a);
      q('.out.big').textContent = Array.from(a).map(x => CH[x % CH.length]).join('');
    }
    q('.gen').addEventListener('click', gen);
    q('.cp').addEventListener('click', () => { try { navigator.clipboard.writeText(q('.out.big').textContent); } catch (e) { } });
    gen();
  }
  function age(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp bd" type="date"></div>
      <div class="out">—</div>
      <p class="hint">العمر بالسنين والشهور والأيام + إجمالي الأيام + كام يوم على عيد ميلادك الجاي.</p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const d = parse(q('.bd').value);
      if (!d) { q('.out').textContent = '—'; return; }
      const now = new Date(); const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      if (d > today) { q('.out').innerHTML = '<span class="err">التاريخ في المستقبل</span>'; return; }
      let y = today.getFullYear() - d.getFullYear(), m = today.getMonth() - d.getMonth(), dd = today.getDate() - d.getDate();
      if (dd < 0) { m--; dd += new Date(today.getFullYear(), today.getMonth(), 0).getDate(); }
      if (m < 0) { y--; m += 12; }
      const totalDays = Math.floor((today - d) / 86400000);
      let nb = new Date(today.getFullYear(), d.getMonth(), d.getDate());
      if (nb < today) nb = new Date(today.getFullYear() + 1, d.getMonth(), d.getDate());
      const toNb = Math.round((nb - today) / 86400000);
      q('.out').innerHTML = 'عمرك: <b>' + y + ' سنة و' + m + ' شهر و' + dd + ' يوم</b><br>إجمالي: ' + fmt(totalDays) + ' يوم (≈ ' + fmt(totalDays * 24) + ' ساعة)<br>' + (toNb === 0 ? 'عيد ميلادك النهارده! 🎂' : 'باقي ' + toNb + ' يوم على عيد ميلادك الجاي');
    });
  }
  function fuel(root) {
    root.appendChild(el(`<div>
      <div class="field-row">
        <input class="inp km" type="number" step="any" placeholder="المسافة (كم)" aria-label="المسافة">
        <input class="inp lt" type="number" step="any" placeholder="اللترات اللي استهلكتها" aria-label="اللترات">
      </div>
      <div class="field-row">
        <input class="inp pr" type="number" step="any" placeholder="سعر اللتر (اختياري)" aria-label="سعر اللتر">
      </div>
      <div class="out">—</div>
      <p class="hint">أسهل طريقة: املأ التنك، صفّر عداد الرحلات، واملا تاني — عدد اللترات اللي دخلت هو استهلاكك في المسافة دي.</p></div>`));
    const q = (s) => root.querySelector(s);
    function calc() {
      const km = parseFloat(q('.km').value), lt = parseFloat(q('.lt').value), pr = parseFloat(q('.pr').value);
      if (!isFinite(km) || km <= 0 || !isFinite(lt) || lt < 0) { q('.out').textContent = '—'; return; }
      const per100 = lt / km * 100;
      const kmPerL = lt > 0 ? km / lt : Infinity;
      let html = 'الاستهلاك: <b>' + fmt(per100) + '</b> لتر لكل ١٠٠ كم<br><small>يعني ' + (isFinite(kmPerL) ? fmt(kmPerL) + ' كم لكل لتر' : '—') + '</small>';
      if (isFinite(pr) && pr > 0) {
        const cost = lt * pr;
        html += '<br>تكلفة المشوار: <b>' + fmt(cost) + '</b><br><small>تكلفة كل ١٠٠ كم: ' + fmt(per100 * pr) + '</small>';
      }
      q('.out').innerHTML = html;
    }
    bind(root, calc); calc();
  }
  function doom(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp tot" type="number" min="1" step="1" placeholder="عدد المحاضرات الكلي" aria-label="المحاضرات"><input class="inp abs" type="number" min="0" step="1" placeholder="اللي غبته" aria-label="الغياب"><input class="inp req" type="number" step="any" value="75" aria-label="نسبة الحرمان"></div>
      <div class="out">—</div>
      <div class="bar" style="height:12px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden;margin-top:10px"><i style="display:block;height:100%;width:0;background:#4ade80"></i></div>
      <p class="hint">الحساب: الحد المسموح للغياب = عدد المحاضرات × (١ − نسبة الحضور المطلوبة). النسبة بتتغير من جامعة لتانية ومن دكتور لتاني — اكتب النسبة اللي عندك. الأداة للترفيه، القرار النهائي عند شؤون الطلاب.</p></div>`));
    const q = (s) => root.querySelector(s);
    bind(root, () => {
      const tot = parseInt(q('.tot').value, 10), abs = parseInt(q('.abs').value, 10) || 0, req = parseFloat(q('.req').value);
      if (!(tot > 0) || !(req > 0) || req > 100) { q('.out').textContent = '—'; q('.bar i').style.width = '0'; return; }
      const allowed = Math.floor(tot * (1 - req / 100));
      const left = allowed - abs;
      const pct = Math.round(abs / tot * 1000) / 10;
      const bar = q('.bar i');
      bar.style.width = Math.min(100, abs / tot * 100) + '%';
      let title, line, color;
      if (left >= 5) { title = 'لسه في أمان'; line = 'فاضل لك ' + left + ' غياب — بس القاعة مش فندق، خد بالك.'; color = '#4ade80'; }
      else if (left >= 2) { title = 'بتلعب على الحافة'; line = 'فاضل ' + left + ' غياب بس. أي برد خفيف الأسبوع الجاي ممكن يبقى مؤثر.'; color = '#ffd166'; }
      else if (left === 1) { title = 'آخر إنذار'; line = 'غياب واحد وخلاص — بعدها اسمك بيتشال من الكشف.'; color = '#ff9f1c'; }
      else if (left === 0) { title = 'على الحد بالظبط'; line = 'مفيش ولا غياب زيادة. ولا واحد. لا تجرب.'; color = '#ff6b6b'; }
      else { title = 'روحت خلاص'; line = 'عدّيت الحد بـ' + Math.abs(left) + ' غياب. القاعة بقت ذكرى، والكشف مش هيعرفك.'; color = '#ff3b3b'; }
      bar.style.background = color;
      q('.out').innerHTML = '<div style="font-size:20px;font-weight:800;color:' + color + '">' + escT(title) + '</div>' + escT(line) + '<br><small>غبت ' + abs + ' من ' + tot + ' محاضرة (' + pct + '٪) · الحد المسموح ' + allowed + ' غياب · نسبة الحضور المطلوبة ' + req + '٪</small>';
    });
  }
  function username(root) {
    root.appendChild(el(`<div>
      <div class="field-row"><input class="inp nm" placeholder="اكتب اسمك (عربي أو إنجليزي)" aria-label="الاسم"></div>
      <div class="field-row"><button class="btn gen" type="button">اقترح ٢٠ يوزر نيم</button></div>
      <div class="out list">—</div>
      <p class="hint"><b>مهم:</b> دي <b>اقتراحات</b> — الأداة مش بتتأكد إن اليوزر متاح على إنستجرام أو تيك توك، لأن التأكد محتاج تسجيل دخول أو API من المنصة نفسها. اضغط «إنستجرام» أو «تيك توك» جنب أي اقتراح وهتشوف بنفسك إذا كان مأخوذ ولا لأ. الاقتراحات بحروف إنجليزي صغيرة وأرقام ونقطة وأندر سكور بس، ومقصوصة عند ٢٤ حرف كحد آمن.</p></div>`));
    const q = (s) => root.querySelector(s);
    const AR2LAT = { 'ا': 'a', 'أ': 'a', 'إ': 'i', 'آ': 'aa', 'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'g', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z', 'ع': 'a', 'غ': 'gh', 'ف': 'f', 'ق': 'k', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'و': 'o', 'ي': 'y', 'ى': 'a', 'ة': 'a', 'ء': '', 'ئ': 'i', 'ؤ': 'o' };
    function latin(str) {
      return str.split('').map(c => AR2LAT[c] !== undefined ? AR2LAT[c] : (/[a-zA-Z]/.test(c) ? c.toLowerCase() : (c === ' ' ? ' ' : ''))).join('');
    }
    function clean(x) { return x.toLowerCase().replace(/[^a-z0-9._]/g, '').replace(/[._]{2,}/g, '.').replace(/^[._]+|[._]+$/g, ''); }
    function gen() {
      const raw = latin(q('.nm').value).trim();
      const words = raw.split(/\s+/).filter(Boolean);
      if (!words.length) { q('.list').textContent = 'اكتب اسمك الأول.'; return; }
      const f = clean(words[0]) || 'user';
      const l = words.length > 1 ? clean(words[words.length - 1]) : '';
      const li = l ? l[0] : '';
      const yr = String(new Date().getFullYear());
      const cands = [];
      const add = (x) => { const c = clean(x).slice(0, 24); if (c && c.length > 2 && cands.indexOf(c) === -1) cands.push(c); };
      add(f); add(f + l); add(f + '.' + l); add(f + '_' + l); add('the' + f); add(f + li);
      add(f + yr); add(f + yr.slice(2)); add(f + '01'); add(f + '7'); add(f + '99');
      add(f + '.' + li); add(l + f); add(f + '_' + li); add('its' + f); add(f + 'me');
      add(f + 'x'); add(f + 'hq'); add(f + 'daily'); add(f + '.eg'); add(f + 'gram');
      add(f + '_' + yr.slice(2)); add(f + '22'); add(f + 'real'); add(f + '.official');
      const out = cands.slice(0, 20);
      q('.list').innerHTML = out.map(h => '<div class="field-row" style="align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,.08);padding:6px 0">' +
        '<code dir="ltr" style="font-size:14.5px">@' + h + '</code>' +
        '<span><a class="btn ghost" dir="ltr" target="_blank" rel="noopener" href="https://www.instagram.com/' + h + '/">Instagram</a> ' +
        '<a class="btn ghost" dir="ltr" target="_blank" rel="noopener" href="https://www.tiktok.com/@' + h + '">TikTok</a></span></div>').join('');
    }
    q('.gen').addEventListener('click', gen);
    q('.nm').addEventListener('input', gen);
    gen();
  }
  function sleepcalc(root) {
    root.appendChild(el(`<div>
      <div class="field-row">
        <select class="inp mode" aria-label="الوضع"><option value="wake">هصحى الساعة كام؟ (يقولك تنام امتى)</option><option value="sleep">هنام دلوقتي (يقولك تصحى امتى)</option></select>
      </div>
      <div class="field-row wrow"><input class="inp wt" type="time" aria-label="وقت الصحيان"><button class="btn ghost now" type="button">دلوقتي</button></div>
      <div class="out">—</div>
      <p class="hint">الحساب بدورة نوم ٩٠ دقيقة + ١٥ دقيقة متوسط وقت الدخول في النوم. ده تقدير عام — مش كل الناس زيهم، وكافيين كوبايات القهوة بيغيّروا الحكاية. لو بتصحى تعبان دايمًا جرّب دورة أقل أو راجع دكتور.</p></div>`));
    const q = (s) => root.querySelector(s);
    const pad = (n) => (n < 10 ? '0' + n : '' + n);
    const fmtT = (d) => {
      let h = d.getHours(), m = d.getMinutes();
      const ap = h < 12 ? 'ص' : 'م';
      let hh = h % 12; if (hh === 0) hh = 12;
      return hh + ':' + pad(m) + ' ' + ap;
    };
    function calc() {
      const mode = q('.mode').value;
      const t = q('.wt').value;
      q('.wrow').style.display = 'flex';
      q('.now').style.display = mode === 'sleep' ? 'inline-block' : 'none';
      if (!t) { q('.out').textContent = 'اختار الوقت.'; return; }
      const parts = t.split(':');
      const base = new Date(); base.setSeconds(0, 0);
      base.setHours(parseInt(parts[0], 10) || 0, parseInt(parts[1], 10) || 0);
      const rows = [];
      if (mode === 'wake') {
        for (let c = 6; c >= 3; c--) {
          const d = new Date(base.getTime() - (c * 90 + 15) * 60000);
          rows.push('<div>لو عايز <b>' + c + '</b> دورات (' + (c * 1.5) + ' ساعة نوم): تنام <b>' + fmtT(d) + '</b></div>');
        }
        q('.out').innerHTML = 'عشان تصحى <b>' + fmtT(base) + '</b>:<br>' + rows.join('');
      } else {
        const start = new Date(base.getTime() + 15 * 60000);
        for (let c = 3; c <= 6; c++) {
          const d = new Date(start.getTime() + c * 90 * 60000);
          rows.push('<div><b>' + c + '</b> دورات (' + (c * 1.5) + ' ساعة نوم): تصحى <b>' + fmtT(d) + '</b></div>');
        }
        q('.out').innerHTML = 'لو نايم الساعة <b>' + fmtT(base) + '</b> (+١٥ دقيقة للدخول في النوم):<br>' + rows.join('');
      }
    }
    bind(root, calc);
    q('.now').addEventListener('click', () => {
      const d = new Date();
      q('.wt').value = pad(d.getHours()) + ':' + pad(d.getMinutes());
      calc();
    });
    calc();
  }

  /* ============================================================
     10) الإحصاء للباحثين — statlab
     أداة تحليل إحصائي كاملة للباحث: تلصق البيانات من Excel، تختار الاختبار،
     تحدد الأعمدة، وتطلع النتيجة بجملة جاهزة للبحث + رسم + تصدير Word/Excel.

     الحسابات كلها مكتوبة من الصفر (توزيع t و F وكاي تربيع ومربع، ومصفوفة
     شابيرو-ويلك) عشان الأداة تشتغل أوفلاين من غير أي مكتبة خارجية.
     القسم مقسوم: 10.1 رياضيات، 10.2 وصف واختبارات، 10.3 قراءة البيانات،
     10.4 التصدير (xlsx و docx)، 10.5 الواجهة.
     ============================================================ */

  /* --- 10.1 دوال رياضية: جاما وبيتا والتوزيعات ---
     الطريقة اللي في Numerical Recipes: لانشوس للوجاريتم جاما، كسر مستمر
     للبيتا الناقصة، وسلسلة/كسر مستمر لجاما الناقصة. دقتها كافية جدًا
     لقيم p اللي بتطلع في البحث (١٠ خانات). */

  function stlLgamma(x) {
    const g = [76.18009172947146, -86.50532032941677, 24.01409824083091,
      -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    let y = x, tmp = x + 5.5;
    tmp -= (x + 0.5) * Math.log(tmp);
    let ser = 1.000000000190015;
    for (let j = 0; j < 6; j++) ser += g[j] / ++y;
    return -tmp + Math.log(2.5066282746310005 * ser / x);
  }

  function stlBetacf(a, b, x) {
    const MAXIT = 400, EPS = 3e-14, FPMIN = 1e-300;
    const qab = a + b, qap = a + 1, qam = a - 1;
    let c = 1, d = 1 - qab * x / qap;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    d = 1 / d;
    let h = d;
    for (let m = 1; m <= MAXIT; m++) {
      const m2 = 2 * m;
      let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN;
      c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN;
      d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN;
      c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN;
      d = 1 / d;
      const del = d * c;
      h *= del;
      if (Math.abs(del - 1) < EPS) break;
    }
    return h;
  }

  /* البيتا الناقصة المنظمة I_x(a,b) — دي أساس قيمة p في t و F */
  function stlBetai(a, b, x) {
    if (!(x > 0)) return 0;
    if (x >= 1) return 1;
    const bt = Math.exp(stlLgamma(a + b) - stlLgamma(a) - stlLgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2)
      ? bt * stlBetacf(a, b, x) / a
      : 1 - bt * stlBetacf(b, a, 1 - x) / b;
  }

  function stlGser(a, x) {
    let sum = 1 / a, del = sum, ap = a;
    for (let n = 1; n < 600; n++) {
      ap++; del *= x / ap; sum += del;
      if (Math.abs(del) < Math.abs(sum) * 1e-16) break;
    }
    return sum * Math.exp(-x + a * Math.log(x) - stlLgamma(a));
  }

  function stlGcf(a, x) {
    const FPMIN = 1e-300;
    let b = x + 1 - a, c = 1 / FPMIN, d = 1 / b, h = d;
    for (let i = 1; i < 600; i++) {
      const an = -i * (i - a);
      b += 2;
      d = an * d + b; if (Math.abs(d) < FPMIN) d = FPMIN;
      c = b + an / c; if (Math.abs(c) < FPMIN) c = FPMIN;
      d = 1 / d;
      const del = d * c;
      h *= del;
      if (Math.abs(del - 1) < 1e-16) break;
    }
    return Math.exp(-x + a * Math.log(x) - stlLgamma(a)) * h;
  }

  /* Q(a,x) = 1 - P(a,x) — دالة جاما الناقصة العليا */
  function stlGammq(a, x) {
    if (!(a > 0) || x < 0) return NaN;
    if (x === 0) return 1;
    return x < a + 1 ? 1 - stlGser(a, x) : stlGcf(a, x);
  }

  function stlErfc(x) {
    return x >= 0 ? stlGammq(0.5, x * x) : 2 - stlGammq(0.5, x * x);
  }

  /* التوزيع الطبيعي المعياري */
  function stlNormCdf(z) { return 0.5 * stlErfc(-z / Math.SQRT2); }

  /* معكوس التوزيع الطبيعي (تقريب Acklam) */
  function stlQnorm(p) {
    if (p <= 0) return -Infinity;
    if (p >= 1) return Infinity;
    const a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02,
      1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
    const b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02,
      6.680131188771972e+01, -1.328068155288572e+01];
    const c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00,
      -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
    const d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00,
      3.754408661907416e+00];
    const lo = 0.02425, hi = 1 - lo;
    let q, r;
    if (p < lo) {
      q = Math.sqrt(-2 * Math.log(p));
      return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    }
    if (p > hi) {
      q = Math.sqrt(-2 * Math.log(1 - p));
      return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    }
    q = p - 0.5; r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }

  /* قيمة p لاختبار t (طرفين) */
  function stlTp2(t, df) {
    if (!isFinite(t) || !(df > 0)) return NaN;
    return stlBetai(df / 2, 0.5, df / (df + t * t));
  }
  /* قيمة p لاختبار F (الذيل الأعلى) */
  function stlFp(F, d1, d2) {
    if (!(F > 0)) return 1;
    if (!isFinite(F)) return 0;
    return stlBetai(d2 / 2, d1 / 2, d2 / (d2 + d1 * F));
  }
  /* قيمة p لكاي تربيع (الذيل الأعلى) */
  function stlChiP(x, df) {
    if (!(x > 0)) return 1;
    return stlGammq(df / 2, x / 2);
  }
  /* قيمة t الحرجة لمستوى ثقة (bisection على دالة p) */
  function stlTcrit(alpha, df) {
    let lo = 0, hi = 60;
    for (let i = 0; i < 200; i++) {
      const mid = (lo + hi) / 2;
      if (stlTp2(mid, df) > alpha) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }

  /* --- 10.2 الوصف والاختبارات --- */

  function stlQuantile(sorted, p) {
    const n = sorted.length;
    if (!n) return NaN;
    if (n === 1) return sorted[0];
    const h = (n - 1) * p, lo = Math.floor(h), hi = Math.ceil(h);
    return sorted[lo] + (h - lo) * (sorted[hi] - sorted[lo]);
  }

  /* وصف كامل لعمود رقمي */
  function stlDesc(v) {
    const n = v.length;
    if (!n) return null;
    let sum = 0;
    for (let i = 0; i < n; i++) sum += v[i];
    const mean = sum / n;
    let m2 = 0, m3 = 0, m4 = 0;
    for (let i = 0; i < n; i++) {
      const d = v[i] - mean;
      m2 += d * d; m3 += d * d * d; m4 += d * d * d * d;
    }
    const varr = n > 1 ? m2 / (n - 1) : NaN;
    const sd = Math.sqrt(varr);
    const sorted = v.slice().sort((a, b) => a - b);
    return {
      n, sum, mean, sd, varr, se: sd / Math.sqrt(n),
      median: stlQuantile(sorted, 0.5), q1: stlQuantile(sorted, 0.25), q3: stlQuantile(sorted, 0.75),
      min: sorted[0], max: sorted[n - 1],
      skew: n > 2 && m2 > 0 ? (m3 / n) / Math.pow(m2 / n, 1.5) : NaN,
      kurt: n > 3 && m2 > 0 ? (m4 / n) / Math.pow(m2 / n, 2) - 3 : NaN
    };
  }

  /* رتب بمتوسط عند التعادل (محتاجة في سبيرمان ومان-ويتني وويلكوكسون) */
  function stlRanks(a) {
    const idx = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]);
    const r = new Array(a.length);
    let i = 0;
    while (i < idx.length) {
      let j = i;
      while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++;
      const avg = (i + j) / 2 + 1;
      for (let k = i; k <= j; k++) r[idx[k][1]] = avg;
      i = j + 1;
    }
    return r;
  }

  /* مجموع مكعبات فروق التعادل — لتصحيح تباين الاختبارات اللامعلمية */
  function stlTieSum(a) {
    const counts = {};
    a.forEach(x => { counts[x] = (counts[x] || 0) + 1; });
    let s = 0;
    Object.keys(counts).forEach(k => { const t = counts[k]; if (t > 1) s += t * t * t - t; });
    return s;
  }

  /* مصفوفة شابيرو-ويلك (Royston 1995) — اختبار اعتدالية التوزيع.
     بيرجع {W, p} أو null لو العينة أصغر من ٣ أو أكبر من ٥٠٠٠. */
  function stlShapiro(x) {
    const n = x.length;
    if (n < 3 || n > 5000) return null;
    const v = x.slice().sort((a, b) => a - b);
    const m = [];
    let ssumm2 = 0;
    for (let i = 1; i <= n; i++) {
      const p = (i - 0.375) / (n + 0.25);
      m[i] = stlQnorm(p);
      ssumm2 += m[i] * m[i];
    }
    const rsn = 1 / Math.sqrt(n);
    const a = new Array(n + 1);
    a[n] = -2.706056 * Math.pow(rsn, 5) + 4.434685 * Math.pow(rsn, 4) - 2.071190 * Math.pow(rsn, 3)
      - 0.147981 * rsn * rsn + 0.221157 * rsn + m[n] / Math.sqrt(ssumm2);
    let phi;
    if (n > 5) {
      a[n - 1] = -3.582633 * Math.pow(rsn, 5) + 5.682633 * Math.pow(rsn, 4) - 1.752461 * Math.pow(rsn, 3)
        - 0.293762 * rsn * rsn + 0.042981 * rsn + m[n - 1] / Math.sqrt(ssumm2);
      phi = (ssumm2 - 2 * m[n] * m[n] - 2 * m[n - 1] * m[n - 1]) /
        (1 - 2 * a[n] * a[n] - 2 * a[n - 1] * a[n - 1]);
    } else {
      phi = (ssumm2 - 2 * m[n] * m[n]) / (1 - 2 * a[n] * a[n]);
    }
    const i1 = n > 5 ? 3 : 2;
    const i2 = n > 5 ? 2 : 1;
    for (let i = i1; i <= n - i2; i++) a[i] = m[i] / Math.sqrt(phi);
    // النص التحتاني مرآة للنص العلوي: a[i] = -a[n+1-i]
    for (let i = 1; i <= Math.floor(n / 2); i++) a[i] = -a[n + 1 - i];
    let w1 = 0, mean = 0;
    for (let i = 1; i <= n; i++) mean += v[i - 1];
    mean /= n;
    let ss = 0;
    for (let i = 1; i <= n; i++) {
      w1 += a[i] * v[i - 1];
      ss += (v[i - 1] - mean) * (v[i - 1] - mean);
    }
    const W = (w1 * w1) / ss;
    let p;
    if (n === 3) {
      p = 6 / Math.PI * (Math.asin(Math.sqrt(W)) - Math.asin(Math.sqrt(0.75)));
      p = Math.max(0, Math.min(1, p));
      return { W, p };
    }
    if (n <= 11) {
      const g = -2.273 + 0.459 * n;
      const w = -Math.log(g - Math.log(1 - W));
      const mu = 0.5440 - 0.39978 * n + 0.025054 * n * n - 0.0006714 * n * n * n;
      const sig = Math.exp(1.3822 - 0.77857 * n + 0.062767 * n * n - 0.0020322 * n * n * n);
      p = 1 - stlNormCdf((w - mu) / sig);
    } else {
      const ln = Math.log(n);
      const w = Math.log(1 - W);
      const mu = -1.5861 - 0.31082 * ln - 0.083751 * ln * ln + 0.0038915 * ln * ln * ln;
      const sig = Math.exp(-0.4803 - 0.082676 * ln + 0.0030302 * ln * ln);
      p = 1 - stlNormCdf((w - mu) / sig);
    }
    return { W, p: Math.max(0, Math.min(1, p)) };
  }

  /* --- الاختبارات: كل دالة بترجع كائن نتيجة موحّد --- */

  function stlTOne(v, mu) {
    const d = stlDesc(v);
    if (!d || d.n < 2 || !(d.sd > 0)) return { err: 'محتاج عمود فيه على الأقل قيمتين مختلفتين' };
    const t = (d.mean - mu) / d.se;
    const df = d.n - 1;
    const p = stlTp2(t, df);
    const dz = (d.mean - mu) / d.sd;
    return {
      stat: t, df, p, d: dz, mean: d.mean, sd: d.sd, n: d.n,
      ci: [d.mean - stlTcrit(0.05, df) * d.se, d.mean + stlTcrit(0.05, df) * d.se]
    };
  }

  /* t لعينتين مستقلتين — ويلش افتراضيًا (مش بيفترض تساوي التباين) */
  function stlTIndep(a, b, pooled) {
    const da = stlDesc(a), db = stlDesc(b);
    if (!da || !db || da.n < 2 || db.n < 2) return { err: 'كل مجموعة محتاجة قيمتين على الأقل' };
    const diff = da.mean - db.mean;
    const se = Math.sqrt(da.varr / da.n + db.varr / db.n);
    if (!(se > 0)) return { err: 'التباين صفر في المجموعتين — مفيش اختلاف يتقاس' };
    let df, t;
    if (pooled) {
      const sp2 = ((da.n - 1) * da.varr + (db.n - 1) * db.varr) / (da.n + db.n - 2);
      df = da.n + db.n - 2;
      t = diff / Math.sqrt(sp2 * (1 / da.n + 1 / db.n));
    } else {
      df = Math.pow(da.varr / da.n + db.varr / db.n, 2) /
        (Math.pow(da.varr / da.n, 2) / (da.n - 1) + Math.pow(db.varr / db.n, 2) / (db.n - 1));
      t = diff / se;
    }
    const sp = Math.sqrt(((da.n - 1) * da.varr + (db.n - 1) * db.varr) / (da.n + db.n - 2));
    const p = stlTp2(t, df);
    const cohend = diff / sp;
    const hedge = cohend * (1 - 3 / (4 * (da.n + db.n) - 9));
    return {
      stat: t, df, p, diff, se, d: cohend, g: hedge, n: da.n + db.n,
      ci: [diff - stlTcrit(0.05, df) * se, diff + stlTcrit(0.05, df) * se],
      g1: da, g2: db
    };
  }

  function stlTPaired(a, b) {
    const n = Math.min(a.length, b.length);
    const diffs = [];
    for (let i = 0; i < n; i++) diffs.push(a[i] - b[i]);
    const d = stlDesc(diffs);
    if (!d || d.n < 2) return { err: 'محتاج قيمتين على الأقل في العمودين' };
    if (!(d.sd > 0)) return { err: 'كل الفروق متساوية — مفيش اختلاف يتقاس' };
    const t = d.mean / d.se, df = d.n - 1, p = stlTp2(t, df);
    return {
      stat: t, df, p, diff: d.mean, se: d.se, d: d.mean / d.sd, n: d.n,
      ci: [d.mean - stlTcrit(0.05, df) * d.se, d.mean + stlTcrit(0.05, df) * d.se],
      dd: d
    };
  }

  /* تحليل التباين أحادي الاتجاه */
  function stlAnova(groups) {
    const k = groups.length;
    if (k < 2) return { err: 'محتاج مجموعتين على الأقل' };
    let N = 0, grand = 0;
    groups.forEach(g => { N += g.vals.length; grand += g.vals.reduce((a, b) => a + b, 0); });
    if (N - k < 1) return { err: 'محتاج قيم أكتر شوية في كل مجموعة' };
    grand /= N;
    let ssb = 0, ssw = 0;
    const descs = groups.map(g => {
      const d = stlDesc(g.vals);
      ssb += d.n * Math.pow(d.mean - grand, 2);
      let ss = 0;
      g.vals.forEach(x => { ss += Math.pow(x - d.mean, 2); });
      ssw += ss;
      return d;
    });
    const df1 = k - 1, df2 = N - k;
    const msb = ssb / df1, msw = ssw / df2;
    const F = msb / msw;
    const p = stlFp(F, df1, df2);
    const eta = ssb / (ssb + ssw);
    return { stat: F, df: df1, df2, p, eta, ssb, ssw, N, k, descs, grand };
  }

  /* مربع كاي للاستقلالية بين عمودين */
  function stlChi(rowsPairs) {
    const rl = [], cl = [], cell = {};
    rowsPairs.forEach(([r, c]) => {
      if (rl.indexOf(r) === -1) rl.push(r);
      if (cl.indexOf(c) === -1) cl.push(c);
      const k = r + '\u0000' + c;
      cell[k] = (cell[k] || 0) + 1;
    });
    const N = rowsPairs.length;
    const R = rl.length, C = cl.length;
    if (R < 2 || C < 2) return { err: 'مربع كاي محتاج عمودين كل واحد فيهم فئتين على الأقل' };
    const obs = rl.map(r => cl.map(c => cell[r + '\u0000' + c] || 0));
    const rt = obs.map(row => row.reduce((a, b) => a + b, 0));
    const ct = cl.map((_, j) => obs.reduce((a, row) => a + row[j], 0));
    let chi = 0, small = 0, minExp = Infinity;
    const exp = obs.map((row, i) => row.map((o, j) => {
      const e = rt[i] * ct[j] / N;
      if (e > 0) chi += Math.pow(o - e, 2) / e;
      if (e < 5) small++;
      minExp = Math.min(minExp, e);
      return e;
    }));
    const df = (R - 1) * (C - 1);
    const p = stlChiP(chi, df);
    const v = Math.sqrt(chi / (N * Math.min(R - 1, C - 1)));
    return { stat: chi, df, p, v, N, rl, cl, obs, exp, small, minExp, R, C };
  }

  function stlPearson(x, y) {
    const n = Math.min(x.length, y.length);
    if (n < 3) return { err: 'محتاج ٣ صفوف على الأقل' };
    const mx = x.slice(0, n).reduce((a, b) => a + b, 0) / n;
    const my = y.slice(0, n).reduce((a, b) => a + b, 0) / n;
    let sxy = 0, sxx = 0, syy = 0;
    for (let i = 0; i < n; i++) {
      const dx = x[i] - mx, dy = y[i] - my;
      sxy += dx * dy; sxx += dx * dx; syy += dy * dy;
    }
    if (!(sxx > 0) || !(syy > 0)) return { err: 'أحد العمودين ثابت (كل القيم زي بعضها) — مفيش ارتباط يتحسب' };
    const r = sxy / Math.sqrt(sxx * syy);
    const df = n - 2;
    let t, p;
    const rest = 1 - r * r;
    if (rest <= 1e-15) { t = r >= 0 ? Infinity : -Infinity; p = 0; }
    else { t = r * Math.sqrt(df / rest); p = stlTp2(t, df); }
    return { r, t, df, p, n, sxy, sxx, syy, mx, my };
  }

  function stlSpearman(x, y) {
    const n = Math.min(x.length, y.length);
    if (n < 3) return { err: 'محتاج ٣ صفوف على الأقل' };
    const rx = stlRanks(x.slice(0, n)), ry = stlRanks(y.slice(0, n));
    const base = stlPearson(rx, ry);
    if (base.err) return base;
    return { r: base.r, t: base.t, df: base.df, p: base.p, n };
  }

  /* انحدار خطي بسيط: y = a + b·x */
  function stlRegress(x, y) {
    const pr = stlPearson(x, y);
    if (pr.err) return pr;
    const n = pr.n;
    const slope = pr.sxy / pr.sxx;
    const intercept = pr.my - slope * pr.mx;
    const r2 = pr.r * pr.r;
    let sse = 0;
    for (let i = 0; i < n; i++) sse += Math.pow(y[i] - (intercept + slope * x[i]), 2);
    const seSlope = Math.sqrt((sse / (n - 2)) / pr.sxx);
    const t = seSlope > 0 ? slope / seSlope : (slope >= 0 ? Infinity : -Infinity);
    const p = seSlope > 0 ? stlTp2(t, n - 2) : 0;
    const seInt = seSlope * Math.sqrt(pr.sxx / n + pr.mx * pr.mx);
    return { slope, intercept, r2, r: pr.r, n, sse, seSlope, seInt, t, df: n - 2, p, sx: Math.sqrt(pr.sxx / (n - 1)) };
  }

  /* مان-ويتني: بديل t لعينتين مستقلتين لما التوزيع مش طبيعي */
  function stlMannWhitney(a, b) {
    const n1 = a.length, n2 = b.length, N = n1 + n2;
    if (n1 < 2 || n2 < 2) return { err: 'كل مجموعة محتاجة قيمتين على الأقل' };
    const all = a.concat(b);
    const r = stlRanks(all);
    let r1 = 0;
    for (let i = 0; i < n1; i++) r1 += r[i];
    const U1 = r1 - n1 * (n1 + 1) / 2;
    const U2 = n1 * n2 - U1;
    const mu = n1 * n2 / 2;
    const tie = stlTieSum(all);
    const sig = Math.sqrt((n1 * n2 / 12) * ((N + 1) - tie / (N * (N - 1))));
    const U = Math.min(U1, U2);
    // تصحيح الاستمرارية: U أصغر من المتوسط، فبنقرب لصالح المتوسط
    let z = (U - mu) / sig;
    z += (U < mu ? 0.5 : -0.5) / sig;
    const p = 2 * (1 - stlNormCdf(Math.abs(z)));
    return { U, U1, U2, z, p, n1, n2, r1, r2: r1 };
  }

  /* ويلكوكسون للعينات المرتبطة */
  function stlWilcoxon(a, b) {
    const n0 = Math.min(a.length, b.length);
    const d = [], abs = [];
    for (let i = 0; i < n0; i++) {
      const x = a[i] - b[i];
      if (x !== 0) { d.push(x); abs.push(Math.abs(x)); }
    }
    const n = d.length;
    if (n < 2) return { err: 'محتاج قيمتين على الأقل فيهم فرق' };
    const r = stlRanks(abs);
    let wp = 0, wn = 0;
    for (let i = 0; i < n; i++) { if (d[i] > 0) wp += r[i]; else wn += r[i]; }
    const mu = n * (n + 1) / 4;
    const tie = stlTieSum(abs);
    const sig = Math.sqrt(n * (n + 1) * (2 * n + 1) / 24 - tie / 48);
    const W = Math.min(wp, wn);
    let z = (W - mu) / sig;
    z += (W < mu ? 0.5 : -0.5) / sig;
    const p = 2 * (1 - stlNormCdf(Math.abs(z)));
    return { W, wp, wn, z, p, n, zeros: n0 - n };
  }

  /* ثبات الاستبيان: ألفا كرونباخ */
  function stlAlpha(items) {
    const k = items.length;
    if (k < 2) return { err: 'محتاج عمودين على الأقل (بندين من الاستبيان)' };
    const n = Math.min.apply(null, items.map(x => x.length));
    if (n < 3) return { err: 'محتاج ٣ صفوف على الأقل' };
    const cols = items.map(x => x.slice(0, n));
    let sumVar = 0;
    cols.forEach(c => { sumVar += stlDesc(c).varr; });
    const totals = [];
    for (let i = 0; i < n; i++) {
      let s = 0;
      for (let j = 0; j < k; j++) s += cols[j][i];
      totals.push(s);
    }
    const tv = stlDesc(totals).varr;
    if (!(tv > 0)) return { err: 'مجموع البنود ثابت — مفيش تباين يتحسب' };
    const alpha = (k / (k - 1)) * (1 - sumVar / tv);
    return { alpha, k, n };
  }

  /* قوة التفسير — حدود كوهين المتعارف عليها */
  function stlMag(v, s, m, l) {
    const x = Math.abs(v);
    if (!isFinite(x)) return '—';
    if (x < s) return 'ضعيف';
    if (x < m) return 'صغير';
    if (x < l) return 'متوسط';
    return 'كبير';
  }

  /* --- 10.3 قراءة البيانات: لصق من Excel أو CSV --- */

  const STL_AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';

  /* رقم من خلية: بيفهم الأرقام العربية والفواصل الألفية */
  function stlCellNum(v) {
    if (v === null || v === undefined) return NaN;
    let s = String(v).trim();
    if (!s) return NaN;
    s = s.replace(/[٠-٩]/g, d => STL_AR_DIGITS.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
    s = s.replace(/٫/g, '.').replace(/[٬\s]/g, '');
    if (/^[-+]?\d*\.?\d+$/.test(s)) return parseFloat(s);
    if (/^[-+]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) return parseFloat(s.replace(/,/g, ''));
    return NaN;
  }

  function stlIsNumCell(v) { return isFinite(stlCellNum(v)); }

  /* يفصل النص لصفوف وأعمدة، ويكتشف الفاصل والعناوين */
  function stlParseData(text, headerPref) {
    const raw = String(text || '').replace(/\r/g, '').split('\n').filter(l => l.trim() !== '');
    if (!raw.length) return { err: 'مفيش بيانات — الصق الأعمدة الأول' };
    if (raw.length > 5000) return { err: 'الحد الأقصى ٥٠٠٠ صف في المرة' };
    const counts = { '\t': 0, ',': 0, ';': 0, '|': 0 };
    raw.slice(0, 6).forEach(l => Object.keys(counts).forEach(d => { counts[d] += l.split(d).length - 1; }));
    let delim = '\t', best = 0;
    Object.keys(counts).forEach(d => { if (counts[d] > best) { best = counts[d]; delim = d; } });
    if (best === 0) delim = null;
    const cells = raw.map(l => (delim ? l.split(delim) : [l]).map(c => c.trim().replace(/^"(.*)"$/, '$1').trim()));
    const width = Math.max.apply(null, cells.map(r => r.length));
    if (width > 30) return { err: 'عدد الأعمدة كبير (أكتر من 30)' };
    cells.forEach(r => { while (r.length < width) r.push(''); });
    const autoHeader = cells[0].some(c => c !== '' && !stlIsNumCell(c));
    const hasHeader = headerPref === null || headerPref === undefined ? autoHeader : !!headerPref;
    const names = [];
    const used = {};
    for (let j = 0; j < width; j++) {
      let nm = hasHeader ? String(cells[0][j] || '').trim() : '';
      if (!nm) nm = 'عمود ' + (j + 1);
      while (used[nm]) nm = nm + ' ٢';
      used[nm] = 1;
      names.push(nm);
    }
    const body = hasHeader ? cells.slice(1) : cells;
    if (!body.length) return { err: 'مفيش صفوف بيانات تحت العناوين' };
    const cols = names.map((nm, j) => {
      const all = body.map(r => r[j] === '' ? null : r[j]);
      const filled = all.filter(x => x !== null);
      const nums = filled.filter(x => stlIsNumCell(x));
      const isNum = filled.length > 0 && nums.length / filled.length >= 0.7;
      return {
        name: nm,
        kind: isNum ? 'num' : 'txt',
        vals: all.map(x => x === null ? null : (isNum ? (stlIsNumCell(x) ? stlCellNum(x) : null) : String(x))),
        filled: filled.length,
        missing: all.length - filled.length,
        uniq: new Set(filled.map(x => String(x))).size
      };
    });
    if (!cols.length) return { err: 'مفيش أعمدة في البيانات' };
    return { cols, rows: body, n: body.length, delim, hasHeader };
  }

  /* بيانات مثال: تجربة على مجموعتين بمتغير قبل/بعد وعمود فئوي للتكرارات */
  function stlSampleData() {
    const exp = [[62, 78], [70, 84], [58, 72], [65, 80], [72, 86], [60, 74], [68, 82], [55, 70], [74, 88], [63, 79]];
    const ctl = [[60, 64], [66, 70], [58, 62], [63, 67], [70, 74], [61, 65], [65, 69], [57, 60], [68, 72], [62, 66]];
    const expG = ['أنثى', 'أنثى', 'ذكر', 'أنثى', 'أنثى', 'ذكر', 'أنثى', 'أنثى', 'ذكر', 'أنثى'];
    const ctlG = ['ذكر', 'أنثى', 'ذكر', 'ذكر', 'أنثى', 'ذكر', 'ذكر', 'أنثى', 'ذكر', 'ذكر'];
    const lines = ['المجموعة\tالجنس\tقبل\tبعد'];
    exp.forEach((r, i) => lines.push('تجريبية\t' + expG[i] + '\t' + r[0] + '\t' + r[1]));
    ctl.forEach((r, i) => lines.push('ضابطة\t' + ctlG[i] + '\t' + r[0] + '\t' + r[1]));
    return lines.join('\n');
  }

  /* --- 10.4 التصدير: xlsx و docx وطباعة — من غير أي مكتبة --- */

  function stlXmlEsc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ZIP مخزّن (بدون ضغط) — مقبول في Word و Excel وكل الأنظمة */
  function stlZip(files, mime) {
    const enc = new TextEncoder();
    const tbl = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
    const crc = (b) => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = (c >>> 8) ^ tbl[(c ^ b[i]) & 0xFF]; return (c ^ 0xFFFFFFFF) >>> 0; };
    const parts = [], central = [];
    let offset = 0;
    files.forEach(f => {
      const nameB = enc.encode(f.name), dataB = enc.encode(f.data), c = crc(dataB);
      const lh = new Uint8Array(30 + nameB.length);
      const dv = new DataView(lh.buffer);
      dv.setUint32(0, 0x04034b50, true); dv.setUint16(4, 20, true); dv.setUint16(8, 0, true);
      dv.setUint32(14, c, true); dv.setUint32(18, dataB.length, true); dv.setUint32(22, dataB.length, true);
      dv.setUint16(26, nameB.length, true);
      lh.set(nameB, 30);
      parts.push(lh, dataB);
      const ch = new Uint8Array(46 + nameB.length);
      const cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
      cv.setUint32(16, c, true); cv.setUint32(20, dataB.length, true); cv.setUint32(24, dataB.length, true);
      cv.setUint16(28, nameB.length, true); cv.setUint32(42, offset, true);
      ch.set(nameB, 46);
      central.push(ch);
      offset += lh.length + dataB.length;
    });
    const csize = central.reduce((a, b) => a + b.length, 0);
    const end = new Uint8Array(22);
    const ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true);
    ev.setUint32(12, csize, true); ev.setUint32(16, offset, true);
    return new Blob(parts.concat(central, [end]), { type: mime });
  }

  function stlColLetter(i) {
    let s = '';
    i += 1;
    while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); }
    return s;
  }

  /* ملف Excel حقيقي (.xlsx) من صفوف: كل ورقة مصفوفة صفوف */
  function stlXlsx(sheets) {
    const colsXml = (widths) => (widths && widths.length)
      ? '<cols>' + widths.map((w, i) => '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>').join('') + '</cols>'
      : '';
    const sheetXml = (rows, widths) => {
      const body = rows.map((row, r) => {
        const cells = row.map((cell, c) => {
          if (cell === null || cell === undefined || cell === '') return '';
          const ref = stlColLetter(c) + (r + 1);
          if (typeof cell === 'number' && isFinite(cell)) return '<c r="' + ref + '"><v>' + cell + '</v></c>';
          return '<c r="' + ref + '" t="inlineStr"><is><t xml:space="preserve">' + stlXmlEsc(cell) + '</t></is></c>';
        }).join('');
        return '<row r="' + (r + 1) + '">' + cells + '</row>';
      }).join('');
      return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        + '<sheetViews><sheetView rightToLeft="1" workbookViewId="0"/></sheetViews>'
        + colsXml(widths)
        + '<sheetData>' + body + '</sheetData></worksheet>';
    };
    const files = [
      {
        name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
          + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
          + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
          + '<Default Extension="xml" ContentType="application/xml"/>'
          + '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
          + '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
          + sheets.map((s, i) => '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')
          + '</Types>'
      },
      {
        name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
          + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
          + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
          + '</Relationships>'
      },
      {
        name: 'xl/workbook.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
          + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
          + '<sheets>' + sheets.map((s, i) => '<sheet name="' + stlXmlEsc(s.name) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>').join('') + '</sheets></workbook>'
      },
      {
        name: 'xl/_rels/workbook.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
          + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
          + sheets.map((s, i) => '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>').join('')
          + '<Relationship Id="rId' + (sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
          + '</Relationships>'
      },
      {
        name: 'xl/styles.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
          + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
          + '<fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts>'
          + '<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>'
          + '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>'
          + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
          + '<cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs>'
          + '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>'
          + '</styleSheet>'
      }
    ];
    sheets.forEach((s, i) => files.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: sheetXml(s.rows, s.widths) }));
    return stlZip(files, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  }

  /* ملف Word حقيقي (.docx) من بلوكات: عنوان، فقرة، جدول */
  function stlDocx(blocks) {
    const runProps = (b) => '<w:rPr><w:rtl/><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>'
      + (b.b ? '<w:b/>' : '') + (b.mono ? '' : '')
      + '<w:sz w:val="' + (b.size || 22) + '"/><w:szCs w:val="' + (b.size || 22) + '"/>'
      + (b.color ? '<w:color w:val="' + b.color + '"/>' : '') + '</w:rPr>';
    const para = (text, o) => {
      o = o || {};
      return '<w:p><w:pPr><w:bidi/>' + (o.center ? '<w:jc w:val="center"/>' : '<w:jc w:val="right"/>')
        + (o.space ? '<w:spacing w:before="' + o.space + '"/>' : '') + '</w:pPr>'
        + '<w:r>' + runProps(o) + '<w:t xml:space="preserve">' + stlXmlEsc(text) + '</w:t></w:r></w:p>';
    };
    const table = (rows, widths, ltrCols) => {
      const total = widths.reduce((a, b) => a + b, 0) || 9000;
      const ltr = ltrCols || [];
      const cell = (t, w, head, i) => {
        /* خلية لاتينية بالكامل (أرقام وإشارات) تتكتب من الشمال، وأي خلية فيها
           حروف عربية تفضل من اليمين — عشان «< .001» متتقابش و«إلى» متتلخبطش */
        const isLtr = ltr.indexOf(i) !== -1 && !/[\u0600-\u06FF]/.test(String(t === null || t === undefined ? '' : t));
        return '<w:tc><w:tcPr><w:tcW w:w="' + Math.round(9000 * w / total) + '" w:type="dxa"/>'
          + '<w:shd w:val="clear" w:color="auto" w:fill="' + (head ? 'E6F7F9' : 'FFFFFF') + '"/></w:tcPr>'
          + '<w:p><w:pPr>' + (isLtr ? '<w:bidi w:val="0"/><w:jc w:val="left"/>' : '<w:bidi/><w:jc w:val="right"/>') + '</w:pPr><w:r>'
          + '<w:rPr>' + (isLtr ? '<w:rtl w:val="0"/>' : '<w:rtl/>') + '<w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>' + (head ? '<w:b/>' : '')
          + '<w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr>'
          + '<w:t xml:space="preserve">' + stlXmlEsc(t) + '</w:t></w:r></w:p></w:tc>';
      };
      const tr = (row, head) => '<w:tr>' + row.map((t, i) => cell(t === null || t === undefined ? '' : String(t), widths[i] || 1, head, i)).join('') + '</w:tr>';
      return '<w:tbl><w:tblPr><w:tblW w:w="9000" w:type="dxa"/><w:bidiVisual/>'
        + '<w:tblBorders>'
        + '<w:top w:val="single" w:sz="6" w:color="B9D9DE"/><w:left w:val="single" w:sz="6" w:color="B9D9DE"/>'
        + '<w:bottom w:val="single" w:sz="6" w:color="B9D9DE"/><w:right w:val="single" w:sz="6" w:color="B9D9DE"/>'
        + '<w:insideH w:val="single" w:sz="6" w:color="D6E8EB"/><w:insideV w:val="single" w:sz="6" w:color="D6E8EB"/>'
        + '</w:tblBorders></w:tblPr>'
        + tr(rows[0], true) + rows.slice(1).map(r => tr(r, false)).join('') + '</w:tbl>';
    };
    let body = '';
    blocks.forEach(b => {
      if (b.t === 'h1') body += para(b.text, { b: true, size: 36, center: true, color: '0B4F58' });
      else if (b.t === 'h2') body += para(b.text, { b: true, size: 26, color: '0E7C8A', space: 240 });
      else if (b.t === 'p') body += para(b.text, { size: 22 });
      else if (b.t === 'small') body += para(b.text, { size: 18, color: '6B7F86' });
      else if (b.t === 'apa') body += para(b.text, { size: 22, b: true, color: '0B4F58' });
      else if (b.t === 'table') body += table(b.rows, b.widths, b.ltr) + '<w:p/>';
      else if (b.t === 'space') body += '<w:p/>';
    });
    const doc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'
      + body
      + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>'
      + '</w:body></w:document>';
    const files = [
      {
        name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
          + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
          + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
          + '<Default Extension="xml" ContentType="application/xml"/>'
          + '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
          + '</Types>'
      },
      {
        name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
          + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
          + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
          + '</Relationships>'
      },
      { name: 'word/document.xml', data: doc }
    ];
    return stlZip(files, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  }

  function stlDownload(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }

  /* --- 10.5 الرسوم: SVG بسيط بدون مكتبات --- */

  function stlSvgBars(items, opt) {
    opt = opt || {};
    const W = 640, H = 300, padL = 52, padR = 16, padT = 22, padB = 58;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    let maxV = 0;
    items.forEach(i => { maxV = Math.max(maxV, i.value + (i.err || 0)); });
    if (!(maxV > 0)) maxV = 1;
    maxV *= 1.15;
    const step = plotW / Math.max(items.length, 1);
    const barW = Math.min(step * 0.46, 74);
    let g = '<rect width="' + W + '" height="' + H + '" rx="12" fill="#0d151b"/>';
    for (let k = 0; k <= 4; k++) {
      const val = maxV * k / 4;
      const y = padT + plotH - (plotH * k / 4);
      g += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#1c2c35" stroke-width="1"/>';
      g += '<text x="' + (padL - 8) + '" y="' + (y + 4).toFixed(1) + '" fill="#5f7681" font-size="11" text-anchor="end">' + stlF(val, val >= 10 ? 0 : 1) + '</text>';
    }
    items.forEach((it, i) => {
      const cx = W - padR - step * (i + 0.5);
      const h = Math.max(0, plotH * (it.value / maxV));
      const y = padT + plotH - h;
      g += '<rect x="' + (cx - barW / 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="6" fill="url(#stlg)"/>';
      const eh = it.err ? plotH * (it.err / maxV) : 0;
      if (it.err) {
        const y1 = y - eh, y2 = y + eh;
        g += '<line x1="' + cx.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + cx.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="#ffb648" stroke-width="1.6"/>';
        g += '<line x1="' + (cx - 7).toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + (cx + 7).toFixed(1) + '" y2="' + y1.toFixed(1) + '" stroke="#ffb648" stroke-width="1.6"/>';
        g += '<line x1="' + (cx - 7).toFixed(1) + '" y1="' + y2.toFixed(1) + '" x2="' + (cx + 7).toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="#ffb648" stroke-width="1.6"/>';
      }
      g += '<text x="' + cx.toFixed(1) + '" y="' + Math.max(12, y - eh - 8).toFixed(1) + '" fill="#6cf3ff" font-size="12" font-weight="700" text-anchor="middle">' + stlF(it.value, 2) + '</text>';
      const lbl = String(it.label).length > 14 ? String(it.label).slice(0, 13) + '…' : String(it.label);
      g += '<text x="' + cx.toFixed(1) + '" y="' + (H - padB + 22) + '" fill="#8ba3ad" font-size="11.5" text-anchor="middle">' + stlXmlEsc(lbl) + '</text>';
    });
    g += '<line x1="' + padL + '" y1="' + (padT + plotH) + '" x2="' + (W - padR) + '" y2="' + (padT + plotH) + '" stroke="#2a3d47"/>';
    g += '<defs><linearGradient id="stlg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#00d4e8"/><stop offset="1" stop-color="#0b6f7d"/></linearGradient></defs>';
    if (opt.caption) g += '<text x="' + W / 2 + '" y="' + (H - 8) + '" fill="#5f7681" font-size="10.5" text-anchor="middle">' + stlXmlEsc(opt.caption) + '</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="رسم بياني">' + g + '</svg>';
  }

  function stlSvgScatter(pts, opt) {
    opt = opt || {};
    const W = 640, H = 320, padL = 54, padR = 18, padT = 20, padB = 50;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
    let x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
    let y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    if (x1 === x0) { x1 = x0 + 1; }
    if (y1 === y0) { y1 = y0 + 1; }
    const px = (v) => padL + (v - x0) / (x1 - x0) * plotW;
    const py = (v) => padT + plotH - (v - y0) / (y1 - y0) * plotH;
    let g = '<rect width="' + W + '" height="' + H + '" rx="12" fill="#0d151b"/>';
    for (let k = 0; k <= 4; k++) {
      const y = padT + plotH * (1 - k / 4);
      const val = y0 + (y1 - y0) * k / 4;
      g += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#1c2c35"/>';
      g += '<text x="' + (padL - 8) + '" y="' + (y + 4).toFixed(1) + '" fill="#5f7681" font-size="11" text-anchor="end">' + stlF(val, 1) + '</text>';
    }
    for (let k = 0; k <= 4; k++) {
      const x = padL + plotW * k / 4;
      const val = x0 + (x1 - x0) * k / 4;
      g += '<text x="' + x.toFixed(1) + '" y="' + (H - padB + 20) + '" fill="#5f7681" font-size="11" text-anchor="middle">' + stlF(val, 1) + '</text>';
    }
    if (opt.line) {
      const a = opt.line.a, b = opt.line.b;
      const ya = a + b * x0, yb = a + b * x1;
      g += '<line x1="' + px(x0).toFixed(1) + '" y1="' + py(ya).toFixed(1) + '" x2="' + px(x1).toFixed(1) + '" y2="' + py(yb).toFixed(1) + '" stroke="#ffb648" stroke-width="2" stroke-dasharray="7 5"/>';
    }
    pts.forEach(p => {
      g += '<circle cx="' + px(p.x).toFixed(1) + '" cy="' + py(p.y).toFixed(1) + '" r="4.2" fill="#00d4e8" fill-opacity="0.85" stroke="#6cf3ff" stroke-width="1"/>';
    });
    g += '<line x1="' + padL + '" y1="' + (padT + plotH) + '" x2="' + (W - padR) + '" y2="' + (padT + plotH) + '" stroke="#2a3d47"/>';
    g += '<text x="' + (W / 2) + '" y="' + (H - 10) + '" fill="#8ba3ad" font-size="11" text-anchor="middle">' + stlXmlEsc(opt.xLabel || '') + '</text>';
    g += '<text x="14" y="' + (padT + plotH / 2) + '" fill="#8ba3ad" font-size="11" text-anchor="middle" transform="rotate(-90 14 ' + (padT + plotH / 2) + ')">' + stlXmlEsc(opt.yLabel || '') + '</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="رسم انتشار">' + g + '</svg>';
  }

  /* --- 10.6 التحليل: الاختبارات ونتايجها --- */

  /* تنسيق الأرقام: من غير أصفار زايدة، و«—» لو القيمة مش موجودة */
  function stlF(v, d) {
    if (v === null || v === undefined || (typeof v === 'number' && !isFinite(v))) return '—';
    if (typeof v === 'string') return v;
    const dec = d === undefined ? 2 : d;
    if (Math.abs(v) >= 1e6) return v.toExponential(2);
    const s = v.toFixed(dec);
    return s.indexOf('.') === -1 ? s : s.replace(/0+$/, '').replace(/\.$/, '');
  }
  /* p بالأسلوب العلمي المتعارف عليه: p < .001 أو p = .035 */
  function stlP(p) {
    if (p === null || p === undefined || !isFinite(p)) return '—';
    if (p < 0.001) return '< .001';
    return '= ' + p.toFixed(3).replace(/^0/, '');
  }
  function stlDF(df) { return Math.abs(df - Math.round(df)) < 1e-6 ? String(Math.round(df)) : df.toFixed(2); }

  const STL_TESTS = [
    { id: 'describe', grp: 'وصف البيانات', name: 'وصف البيانات (متوسط ووسيط وانحراف)', roles: ['vals'],
      hint: 'أول جدول في أي بحث: العدد والمتوسط والوسيط والانحراف المعياري وأقل وأكبر قيمة.' },
    { id: 'onesample', grp: 'مقارنة', name: 't لعينة واحدة (مقارنة بمتوسط معروف)', roles: ['val', 'mu'],
      hint: 'عندك عينة واحدة وعايز تعرف متوسطها مختلف عن رقم مرجعي (٧٠ مثلًا) ولا لأ.' },
    { id: 'indep', grp: 'مقارنة', name: 't لعينتين مستقلتين (مجموعتين مختلفتين)', roles: ['val', 'group'],
      hint: 'مجموعتين من أشخاص مختلفين (تجريبية/ضابطة، ذكور/إناث) وعايز تقارن متوسطاتهم.' },
    { id: 'paired', grp: 'مقارنة', name: 't لعينتين مرتبطتين (قبل/بعد)', roles: ['val1', 'val2'],
      hint: 'نفس الأشخاص اتقاسوا مرتين: قبل وبعد، أو اختبار قبلي وبعدي.' },
    { id: 'anova', grp: 'مقارنة', name: 'تحليل التباين ANOVA (٣ مجموعات أو أكتر)', roles: ['val', 'group'],
      hint: '٣ مجموعات أو أكتر — t بتقارن اتنين بس، وANOVA بتقارن الكل مرة واحدة.' },
    { id: 'mw', grp: 'مقارنة', name: 'مان-ويتني (بديل لامعلمي لمجموعتين)', roles: ['val', 'group'],
      hint: 'زي t لعينتين لكن لما البيانات مش طبيعية أو العينة صغيرة أو البيانات رتبية.' },
    { id: 'wilcox', grp: 'مقارنة', name: 'ويلكوكسون (بديل لامعلمي لقبل/بعد)', roles: ['val1', 'val2'],
      hint: 'زي t المرتبطة لكن للبيانات اللي مش طبيعية (درجات رتبية أو عينة صغيرة).' },
    { id: 'pearson', grp: 'علاقة', name: 'ارتباط بيرسون (علاقة بين متغيرين)', roles: ['val1', 'val2'],
      hint: 'عايز تعرف هل المتغيرين بيتحركوا مع بعض (طردي أو عكسي) وقوة العلاقة.' },
    { id: 'spearman', grp: 'علاقة', name: 'ارتباط سبيرمان (علاقة رتبية)', roles: ['val1', 'val2'],
      hint: 'زي بيرسون لكن للبيانات الرتبية أو لما التوزيع مش طبيعي.' },
    { id: 'regress', grp: 'علاقة', name: 'انحدار خطي بسيط (توقع متغير من متغير)', roles: ['val1', 'val2'],
      hint: 'عايز معادلة تتوقع بيها القيمة: ص = أ + ب × س، وقوة التوقع R².' },
    { id: 'chisq', grp: 'علاقة', name: 'مربع كاي (علاقة بين عمودين فئويين)', roles: ['group1', 'group2'],
      hint: 'بيانات فئوية (نوع، مجموعة، إجابة نعم/لا) وعايز تعرف هل فيه ارتباط بينهم.' },
    { id: 'freq', grp: 'وصف البيانات', name: 'تكرارات ونسب (عمود واحد)', roles: ['group'],
      hint: 'عدد ونسبة كل فئة: كام طالب في كل مجموعة، كام إجابة لكل اختيار.' },
    { id: 'alpha', grp: 'ثبات الاستبيان', name: 'ثبات الاستبيان (ألفا كرونباخ)', roles: ['multi'],
      hint: 'استبيان بمقياس ليكرت: هل البنود بتقيس نفس الحاجة؟ (الحد المقبول ٠٫٧).' }
  ];

  const STL_ROLE_LABEL = {
    vals: 'الأعمدة الرقمية',
    val: 'العمود الرقمي (المتغير اللي بتقيسه)',
    val1: 'العمود الأول',
    val2: 'العمود الثاني',
    group: 'عمود المجموعة / الفئة',
    group1: 'العمود الفئوي الأول',
    group2: 'العمود الفئوي الثاني',
    multi: 'بنود الاستبيان (عمودين أو أكتر)'
  };

  function stlTest(id) { return STL_TESTS.filter(t => t.id === id)[0] || STL_TESTS[0]; }

  /* كل الاختبارات بتطلع نفس الشكل ده عشان العرض والتصدير يبقوا واحد */
  function stlRun(cfg) {
    const cols = cfg.cols;
    const get = (nm) => cols.filter(c => c.name === nm)[0] || null;
    const alpha = cfg.alpha || 0.05;
    const num = (c) => c ? c.vals.filter(v => v !== null && isFinite(v)) : [];
    const pairsOf = (a, b) => {
      const out = [];
      const n = Math.min(a.vals.length, b.vals.length);
      for (let i = 0; i < n; i++) {
        const x = a.vals[i], y = b.vals[i];
        if (x !== null && y !== null && isFinite(x) && isFinite(y)) out.push([x, y]);
      }
      return out;
    };
    const pairsAny = (a, b) => {
      const out = [];
      const n = Math.min(a.vals.length, b.vals.length);
      for (let i = 0; i < n; i++) {
        const x = a.vals[i], y = b.vals[i];
        if (x === null || x === '' || y === null || y === '') continue;
        out.push([String(x), String(y)]);
      }
      return out;
    };
    const groupMap = (valC, grpC) => {
      const order = [], map = {};
      const n = Math.min(valC.vals.length, grpC.vals.length);
      for (let i = 0; i < n; i++) {
        const v = valC.vals[i], g = grpC.vals[i];
        if (v === null || !isFinite(v) || g === null || g === '') continue;
        const key = String(g);
        if (!map[key]) { map[key] = []; order.push(key); }
        map[key].push(v);
      }
      return order.map(k => ({ name: k, vals: map[k] }));
    };
    const normWarn = (label, arr) => {
      if (arr.length < 3 || arr.length > 5000) return [];
      const sh = stlShapiro(arr);
      if (!sh) return [];
      if (sh.p < 0.05) return ['توزيع «' + label + '» مش طبيعي (شابيرو-ويلك: W = ' + stlF(sh.W, 3) + '، p = ' + stlP(sh.p) + ') — الأفضل تستخدم الاختبار اللامعلمي.'];
      return [];
    };
    const base = (t) => ({ ok: true, name: t, warnings: [], details: [], chart: '', extra: null, summary: null, apa: '', ar: '', note: '' });
    const T = stlTest(cfg.test);

    /* ---------- وصف ---------- */
    if (cfg.test === 'describe') {
      const names = (cfg.roles.vals || []).map(get).filter(Boolean);
      if (!names.length) return { ok: false, msg: 'اختار عمود رقمي واحد على الأقل' };
      const r = base('وصف البيانات');
      const rows = [];
      let chartItems = [];
      names.forEach(c => {
        const v = num(c);
        const d = stlDesc(v);
        if (!d) return;
        rows.push([c.name, String(d.n), stlF(d.mean), stlF(d.sd), stlF(d.median), stlF(d.min), stlF(d.max), stlF(d.skew)]);
        chartItems.push({ label: c.name, value: d.mean, err: d.sd });
        if (d.n < 30) r.warnings.push('«' + c.name + '» عدد حالاتها ' + d.n + ' — عينة صغيرة، خد النتيجة كتقدير مبدئي.');
        if (c.missing) r.warnings.push('«' + c.name + '» فيها ' + c.missing + ' خلية فاضية (اتجاهلت).');
        r.warnings = r.warnings.concat(normWarn(c.name, v));
      });
      if (!rows.length) return { ok: false, msg: 'الأعمدة اللي اخترتها فاضية أو مش فيها أرقام' };
      r.summary = { title: 'وصف الأعمدة', headers: ['العمود', 'العدد', 'المتوسط', 'الانحراف المعياري', 'الوسيط', 'أقل قيمة', 'أكبر قيمة', 'الالتواء'], rows };
      r.chart = stlSvgBars(chartItems, { caption: 'المتوسطات، والخط الأصفر = ± انحراف معياري' });
      const first = names[0], fd = stlDesc(num(first));
      r.apa = 'M = ' + stlF(fd.mean) + ', SD = ' + stlF(fd.sd) + ', Mdn = ' + stlF(fd.median) + ', n = ' + fd.n;
      r.ar = 'متوسط «' + first.name + '» ' + stlF(fd.mean) + ' بانحراف معياري ' + stlF(fd.sd) + '، والوسيط ' + stlF(fd.median) + '، والقيم بتتراوح بين ' + stlF(fd.min) + ' و' + stlF(fd.max) + ' في ' + fd.n + ' حالة.';
      r.details = [['عدد الحالات', String(fd.n)], ['المتوسط', stlF(fd.mean)], ['الانحراف المعياري', stlF(fd.sd)], ['الخطأ المعياري', stlF(fd.se)], ['الوسيط', stlF(fd.median)], ['الالتواء', stlF(fd.skew)], ['التفرطح', stlF(fd.kurt)]];
      return r;
    }

    /* ---------- t لعينة واحدة ---------- */
    if (cfg.test === 'onesample') {
      const c = get(cfg.roles.val);
      if (!c) return { ok: false, msg: 'اختار العمود الرقمي' };
      const v = num(c);
      if (cfg.mu === null || cfg.mu === undefined || cfg.mu === '' || !isFinite(cfg.mu)) return { ok: false, msg: 'اكتب المتوسط المرجعي اللي عايز تقارن بيه في الخيارات تحت' };
      const mu = cfg.mu;
      const x = stlTOne(v, mu);
      if (x.err) return { ok: false, msg: x.err };
      const r = base('اختبار t لعينة واحدة');
      const d = stlDesc(v);
      r.apa = 't(' + (v.length - 1) + ') = ' + stlF(x.stat) + ', p ' + stlP(x.p) + ', d = ' + stlF(Math.abs(x.d)) + ', 95% CI [' + stlF(x.ci[0]) + ', ' + stlF(x.ci[1]) + ']';
      const sig = x.p < alpha;
      r.ar = 'متوسط «' + c.name + '» ' + stlF(x.mean) + ' بانحراف معياري ' + stlF(x.sd) + ' في ' + x.n + ' حالة، والقيمة المرجعية ' + stlF(mu) + '. الاختبار طلع t(' + (v.length - 1) + ') = ' + stlF(x.stat) + ' و p ' + stlP(x.p) + '، يعني المتوسط ' + (sig ? 'مختلف اختلافًا دال إحصائيًا' : 'مش مختلف اختلافًا دال إحصائيًا') + ' عن ' + stlF(mu) + ' عند مستوى ' + alpha + '، وحجم الأثر ' + stlMag(x.d, 0.2, 0.5, 0.8) + ' (d = ' + stlF(Math.abs(x.d)) + ').';
      r.summary = { title: 'وصف العينة', headers: ['العمود', 'العدد', 'المتوسط', 'الانحراف المعياري', 'المتوسط المرجعي'], rows: [[c.name, String(d.n), stlF(d.mean), stlF(d.sd), stlF(mu)]] };
      r.details = [['قيمة t', stlF(x.stat)], ['درجات الحرية', String(v.length - 1)], ['قيمة p', stlP(x.p)], ['متوسط الفرق', stlF(x.mean - mu)], ['فترة الثقة 95% للمتوسط', '[' + stlF(x.ci[0]) + ', ' + stlF(x.ci[1]) + ']'], ['حجم الأثر d', stlF(Math.abs(x.d)) + ' (' + stlMag(x.d, 0.2, 0.5, 0.8) + ')'], ['عدد الحالات', String(x.n)]];
      r.chart = stlSvgBars([{ label: 'متوسط العينة', value: d.mean, err: d.se }, { label: 'القيمة المرجعية', value: mu }], { caption: 'الخط الأصفر = ± الخطأ المعياري' });
      r.warnings = normWarn(c.name, v);
      if (v.length < 30) r.warnings.push('العينة صغيرة (' + v.length + ') — الاختبار حساس للقيم الشاذة.');
      return r;
    }

    /* ---------- t لعينتين مستقلتين ---------- */
    if (cfg.test === 'indep') {
      const vc = get(cfg.roles.val), gc = get(cfg.roles.group);
      if (!vc || !gc) return { ok: false, msg: 'اختار العمود الرقمي وعمود المجموعة' };
      const gs = groupMap(vc, gc);
      if (gs.length < 2) return { ok: false, msg: 'عمود المجموعة لازم يكون فيه مجموعتين على الأقل' };
      if (gs.length > 2) return { ok: false, msg: 'فيه ' + gs.length + ' مجموعات — استخدم تحليل التباين ANOVA بدل t' };
      const x = stlTIndep(gs[0].vals, gs[1].vals, !!cfg.pooled);
      if (x.err) return { ok: false, msg: x.err };
      const r = base('اختبار t لعينتين مستقلتين');
      const winner = x.diff > 0 ? gs[0].name : gs[1].name;
      const sig = x.p < alpha;
      r.apa = 't(' + stlDF(x.df) + ') = ' + stlF(x.stat) + ', p ' + stlP(x.p) + ', d = ' + stlF(Math.abs(x.d)) + ', 95% CI [' + stlF(x.ci[0]) + ', ' + stlF(x.ci[1]) + ']';
      r.ar = 'متوسط «' + gs[0].name + '» ' + stlF(x.g1.mean) + ' (انحراف ' + stlF(x.g1.sd) + '، n=' + x.g1.n + ')، ومتوسط «' + gs[1].name + '» ' + stlF(x.g2.mean) + ' (انحراف ' + stlF(x.g2.sd) + '، n=' + x.g2.n + '). الفرق ' + stlF(Math.abs(x.diff)) + ' لصالح «' + winner + '»، والاختبار طلع t(' + stlDF(x.df) + ') = ' + stlF(x.stat) + ' و p ' + stlP(x.p) + '، يعني الفرق ' + (sig ? 'دال إحصائيًا' : 'مش دال إحصائيًا') + ' عند مستوى ' + alpha + '، وحجم الأثر ' + stlMag(x.d, 0.2, 0.5, 0.8) + ' (d = ' + stlF(Math.abs(x.d)) + ').';
      r.summary = {
        title: 'المجموعتان', headers: ['المجموعة', 'العدد', 'المتوسط', 'الانحراف المعياري', 'الوسيط', 'أقل', 'أكبر'],
        rows: [[gs[0].name, String(x.g1.n), stlF(x.g1.mean), stlF(x.g1.sd), stlF(x.g1.median), stlF(x.g1.min), stlF(x.g1.max)],
        [gs[1].name, String(x.g2.n), stlF(x.g2.mean), stlF(x.g2.sd), stlF(x.g2.median), stlF(x.g2.min), stlF(x.g2.max)]]
      };
      r.details = [['قيمة t', stlF(x.stat)], ['درجات الحرية', stlDF(x.df) + (cfg.pooled ? '' : ' (تصحيح ويلش)')], ['قيمة p', stlP(x.p)], ['فرق المتوسطات', stlF(x.diff)], ['فترة الثقة 95% للفرق', '[' + stlF(x.ci[0]) + ', ' + stlF(x.ci[1]) + ']'], ['حجم الأثر d', stlF(Math.abs(x.d)) + ' (' + stlMag(x.d, 0.2, 0.5, 0.8) + ')'], ['إجمالي الحالات', String(x.n)]];
      r.chart = stlSvgBars([{ label: gs[0].name, value: x.g1.mean, err: x.g1.sd }, { label: gs[1].name, value: x.g2.mean, err: x.g2.sd }], { caption: 'المتوسطات، والخط الأصفر = ± انحراف معياري' });
      r.warnings = normWarn(gs[0].name, gs[0].vals).concat(normWarn(gs[1].name, gs[1].vals));
      if (x.g1.n < 30 || x.g2.n < 30) r.warnings.push('إحدى المجموعتين أقل من 30 حالة — النتيجة تقريبية.');
      return r;
    }

    /* ---------- t مرتبطة ---------- */
    if (cfg.test === 'paired') {
      const c1 = get(cfg.roles.val1), c2 = get(cfg.roles.val2);
      if (!c1 || !c2) return { ok: false, msg: 'اختار العمودين' };
      const pr = pairsOf(c1, c2);
      if (pr.length < 2) return { ok: false, msg: 'محتاج صفوف فيها القيمتين مع بعض' };
      const a = pr.map(p => p[0]), b = pr.map(p => p[1]);
      const x = stlTPaired(a, b);
      if (x.err) return { ok: false, msg: x.err };
      const r = base('اختبار t لعينتين مرتبطتين');
      const sig = x.p < alpha;
      r.apa = 't(' + (x.n - 1) + ') = ' + stlF(x.stat) + ', p ' + stlP(x.p) + ', d = ' + stlF(Math.abs(x.d)) + ', 95% CI [' + stlF(x.ci[0]) + ', ' + stlF(x.ci[1]) + ']';
      r.ar = 'متوسط «' + c1.name + '» ' + stlF(stlDesc(a).mean) + ' ومتوسط «' + c2.name + '» ' + stlF(stlDesc(b).mean) + ' في ' + x.n + ' حالة. متوسط الفرق ' + stlF(x.diff) + '، والاختبار طلع t(' + (x.n - 1) + ') = ' + stlF(x.stat) + ' و p ' + stlP(x.p) + '، يعني الفرق ' + (sig ? 'دال إحصائيًا' : 'مش دال إحصائيًا') + ' عند مستوى ' + alpha + '، وحجم الأثر ' + stlMag(x.d, 0.2, 0.5, 0.8) + ' (d = ' + stlF(Math.abs(x.d)) + ').';
      const d1 = stlDesc(a), d2 = stlDesc(b);
      r.summary = { title: 'القبل والبعد', headers: ['القياس', 'العدد', 'المتوسط', 'الانحراف المعياري', 'الوسيط'], rows: [[c1.name, String(d1.n), stlF(d1.mean), stlF(d1.sd), stlF(d1.median)], [c2.name, String(d2.n), stlF(d2.mean), stlF(d2.sd), stlF(d2.median)]] };
      r.details = [['قيمة t', stlF(x.stat)], ['درجات الحرية', String(x.n - 1)], ['قيمة p', stlP(x.p)], ['متوسط الفرق', stlF(x.diff)], ['فترة الثقة 95% للفرق', '[' + stlF(x.ci[0]) + ', ' + stlF(x.ci[1]) + ']'], ['حجم الأثر d', stlF(Math.abs(x.d)) + ' (' + stlMag(x.d, 0.2, 0.5, 0.8) + ')'], ['عدد الأزواج', String(x.n)]];
      r.chart = stlSvgBars([{ label: c1.name, value: d1.mean, err: d1.sd }, { label: c2.name, value: d2.mean, err: d2.sd }], { caption: 'المتوسطات، والخط الأصفر = ± انحراف معياري' });
      r.warnings = normWarn('الفروق', a.map((v, i) => v - b[i]));
      if (x.n < 30) r.warnings.push('عدد الأزواج ' + x.n + ' — عينة صغيرة.');
      return r;
    }

    /* ---------- ANOVA ---------- */
    if (cfg.test === 'anova') {
      const vc = get(cfg.roles.val), gc = get(cfg.roles.group);
      if (!vc || !gc) return { ok: false, msg: 'اختار العمود الرقمي وعمود المجموعة' };
      const gs = groupMap(vc, gc);
      if (gs.length < 2) return { ok: false, msg: 'محتاج مجموعتين على الأقل' };
      const x = stlAnova(gs);
      if (x.err) return { ok: false, msg: x.err };
      const r = base('تحليل التباين أحادي الاتجاه');
      const sig = x.p < alpha;
      r.apa = 'F(' + x.df + ', ' + x.df2 + ') = ' + stlF(x.stat) + ', p ' + stlP(x.p) + ', η² = ' + stlF(x.eta, 3);
      r.ar = 'قارنا ' + x.k + ' مجموعات (' + x.N + ' حالة). تحليل التباين طلع F(' + x.df + ', ' + x.df2 + ') = ' + stlF(x.stat) + ' و p ' + stlP(x.p) + '، يعني فيه فرق ' + (sig ? 'دال إحصائيًا بين المجموعات' : 'مش دال إحصائيًا بين المجموعات') + ' عند مستوى ' + alpha + '، وحجم الأثر ' + stlMag(x.eta, 0.01, 0.06, 0.14) + ' (η² = ' + stlF(x.eta, 3) + ').';
      r.summary = {
        title: 'المجموعات', headers: ['المجموعة', 'العدد', 'المتوسط', 'الانحراف المعياري', 'الوسيط'],
        rows: gs.map((g, i) => [g.name, String(x.descs[i].n), stlF(x.descs[i].mean), stlF(x.descs[i].sd), stlF(x.descs[i].median)])
      };
      r.details = [['قيمة F', stlF(x.stat)], ['درجات الحرية', x.df + ' و ' + x.df2], ['قيمة p', stlP(x.p)], ['حجم الأثر η²', stlF(x.eta, 3) + ' (' + stlMag(x.eta, 0.01, 0.06, 0.14) + ')'], ['مجموع المربعات بين المجموعات', stlF(x.ssb)], ['مجموع المربعات داخل المجموعات', stlF(x.ssw)], ['إجمالي الحالات', String(x.N)]];
      r.chart = stlSvgBars(gs.map((g, i) => ({ label: g.name, value: x.descs[i].mean, err: x.descs[i].sd })), { caption: 'المتوسطات، والخط الأصفر = ± انحراف معياري' });
      r.warnings = [];
      gs.forEach(g => { r.warnings = r.warnings.concat(normWarn(g.name, g.vals)); });
      if (sig && gs.length > 2) {
        const rows = [];
        for (let i = 0; i < gs.length; i++) {
          for (let j = i + 1; j < gs.length; j++) {
            const tt = stlTIndep(gs[i].vals, gs[j].vals, false);
            if (tt.err) continue;
            const adj = Math.min(1, tt.p * (gs.length * (gs.length - 1) / 2));
            rows.push([gs[i].name + ' ↔ ' + gs[j].name, stlF(tt.diff), stlF(tt.stat), stlDF(tt.df), stlP(adj), adj < alpha ? 'دال' : 'مش دال']);
          }
        }
        if (rows.length) r.extra = { title: 'مقارنات بعدية (t مع تصحيح بونفيروني)', headers: ['المقارنة', 'فرق المتوسطات', 't', 'df', 'p المعدلة', 'القرار'], rows };
      }
      return r;
    }

    /* ---------- مان-ويتني ---------- */
    if (cfg.test === 'mw') {
      const vc = get(cfg.roles.val), gc = get(cfg.roles.group);
      if (!vc || !gc) return { ok: false, msg: 'اختار العمود الرقمي وعمود المجموعة' };
      const gs = groupMap(vc, gc);
      if (gs.length !== 2) return { ok: false, msg: 'مان-ويتني بيقارن مجموعتين بس (عندك ' + gs.length + ')' };
      const x = stlMannWhitney(gs[0].vals, gs[1].vals);
      if (x.err) return { ok: false, msg: x.err };
      const r = base('اختبار مان-ويتني');
      const d1 = stlDesc(gs[0].vals), d2 = stlDesc(gs[1].vals);
      const rr = 2 * x.U1 / (x.n1 * x.n2) - 1;
      const sig = x.p < alpha;
      r.apa = 'U = ' + stlF(x.U1) + ', z = ' + stlF(x.z) + ', p ' + stlP(x.p) + ', r = ' + stlF(Math.abs(rr));
      r.ar = 'وسيط «' + gs[0].name + '» ' + stlF(d1.median) + ' ووسيط «' + gs[1].name + '» ' + stlF(d2.median) + '. الاختبار طلع U = ' + stlF(x.U1) + ' و z = ' + stlF(x.z) + ' و p ' + stlP(x.p) + '، يعني الفرق ' + (sig ? 'دال إحصائيًا' : 'مش دال إحصائيًا') + ' عند مستوى ' + alpha + '.';
      r.summary = { title: 'المجموعتان', headers: ['المجموعة', 'العدد', 'الوسيط', 'المتوسط', 'الانحراف المعياري'], rows: [[gs[0].name, String(d1.n), stlF(d1.median), stlF(d1.mean), stlF(d1.sd)], [gs[1].name, String(d2.n), stlF(d2.median), stlF(d2.mean), stlF(d2.sd)]] };
      r.details = [['قيمة U', stlF(x.U1)], ['قيمة z', stlF(x.z)], ['قيمة p', stlP(x.p)], ['حجم الأثر r', stlF(Math.abs(rr)) + ' (' + stlMag(rr, 0.1, 0.3, 0.5) + ')'], ['إجمالي الحالات', String(x.n1 + x.n2)]];
      r.chart = stlSvgBars([{ label: gs[0].name, value: d1.median }, { label: gs[1].name, value: d2.median }], { caption: 'الوسيط لكل مجموعة (الأنسب للبيانات اللامعلمية)' });
      if (x.n1 < 8 || x.n2 < 8) r.warnings.push('مجموعة صغيرة — تقريب z مش دقيق أوي، النتيجة تقريبية.');
      return r;
    }

    /* ---------- ويلكوكسون ---------- */
    if (cfg.test === 'wilcox') {
      const c1 = get(cfg.roles.val1), c2 = get(cfg.roles.val2);
      if (!c1 || !c2) return { ok: false, msg: 'اختار العمودين' };
      const pr = pairsOf(c1, c2);
      const a = pr.map(p => p[0]), b = pr.map(p => p[1]);
      const x = stlWilcoxon(a, b);
      if (x.err) return { ok: false, msg: x.err };
      const r = base('اختبار ويلكوكسون');
      const diffs = a.map((v, i) => v - b[i]).sort((p, q) => p - q);
      const sig = x.p < alpha;
      r.apa = 'W = ' + stlF(x.W) + ', z = ' + stlF(x.z) + ', p ' + stlP(x.p);
      r.ar = 'متوسط الفرق بين «' + c1.name + '» و«' + c2.name + '» ' + stlF(diffs.reduce((s, v) => s + v, 0) / diffs.length) + ' في ' + x.n + ' زوج. الاختبار طلع W = ' + stlF(x.W) + ' و p ' + stlP(x.p) + '، يعني الفرق ' + (sig ? 'دال إحصائيًا' : 'مش دال إحصائيًا') + ' عند مستوى ' + alpha + '.';
      r.details = [['قيمة W', stlF(x.W)], ['قيمة z', stlF(x.z)], ['قيمة p', stlP(x.p)], ['عدد الأزواج المستخدمة', String(x.n)], ['أزواج بدون فرق (اتجاهلت)', String(x.zeros)]];
      r.chart = stlSvgBars([{ label: c1.name, value: stlDesc(a).median }, { label: c2.name, value: stlDesc(b).median }], { caption: 'الوسيط لكل قياس' });
      if (x.zeros) r.warnings.push('فيه ' + x.zeros + ' زوج بدون أي فرق — بيتجاهلهم الاختبار.');
      return r;
    }

    /* ---------- بيرسون ---------- */
    if (cfg.test === 'pearson' || cfg.test === 'spearman') {
      const c1 = get(cfg.roles.val1), c2 = get(cfg.roles.val2);
      if (!c1 || !c2) return { ok: false, msg: 'اختار العمودين' };
      const pr = pairsOf(c1, c2);
      const a = pr.map(p => p[0]), b = pr.map(p => p[1]);
      const isP = cfg.test === 'pearson';
      const x = isP ? stlPearson(a, b) : stlSpearman(a, b);
      if (x.err) return { ok: false, msg: x.err };
      const r = base(isP ? 'ارتباط بيرسون' : 'ارتباط سبيرمان');
      const sig = x.p < alpha;
      const dir = x.r > 0 ? 'طردي' : 'عكسي';
      let ciTxt = '';
      if (isP && x.n > 3 && Math.abs(x.r) < 1) {
        const z = Math.atanh(x.r), se = 1 / Math.sqrt(x.n - 3);
        ciTxt = '، 95% CI [' + stlF(Math.tanh(z - 1.96 * se)) + ', ' + stlF(Math.tanh(z + 1.96 * se)) + ']';
      }
      r.apa = (isP ? 'r' : 'ρ') + '(' + (x.n - 2) + ') = ' + stlF(x.r, 3) + ', p ' + stlP(x.p) + ciTxt;
      r.ar = 'الارتباط بين «' + c1.name + '» و«' + c2.name + '» ' + (sig ? 'دال إحصائيًا' : 'مش دال إحصائيًا') + ' و' + dir + '، وقوته ' + stlMag(x.r, 0.1, 0.3, 0.5) + ' (' + (isP ? 'r' : 'ρ') + ' = ' + stlF(x.r, 3) + '، p ' + stlP(x.p) + ') في ' + x.n + ' حالة.';
      r.details = [['معامل الارتباط ' + (isP ? 'r' : 'ρ'), stlF(x.r, 3)], ['قوة العلاقة', stlMag(x.r, 0.1, 0.3, 0.5)], ['الاتجاه', dir], ['قيمة p', stlP(x.p)], ['عدد الحالات', String(x.n)], ['مربع الارتباط ' + (isP ? 'r²' : 'ρ²'), stlF(x.r * x.r, 3)]];
      r.chart = stlSvgScatter(pr.map(p => ({ x: p[0], y: p[1] })), { xLabel: c1.name, yLabel: c2.name });
      r.warnings = isP ? normWarn(c1.name, a).concat(normWarn(c2.name, b)) : [];
      r.note = 'الارتباط مش معناه السببية — الرقم بيقول إنهم بيتحركوا مع بعض، مش إن واحد بيسبب التاني.';
      return r;
    }

    /* ---------- انحدار ---------- */
    if (cfg.test === 'regress') {
      const c1 = get(cfg.roles.val1), c2 = get(cfg.roles.val2);
      if (!c1 || !c2) return { ok: false, msg: 'اختار عمود x (المتغير المستقل) وعمود y (التابع)' };
      const pr = pairsOf(c1, c2);
      const a = pr.map(p => p[0]), b = pr.map(p => p[1]);
      const x = stlRegress(a, b);
      if (x.err) return { ok: false, msg: x.err };
      const r = base('انحدار خطي بسيط');
      const sig = x.p < alpha;
      const F = x.t * x.t;
      r.apa = 'R² = ' + stlF(x.r2, 3) + ', F(1, ' + x.df + ') = ' + stlF(F) + ', p ' + stlP(x.p);
      r.ar = 'المعادلة: ' + c2.name + ' = ' + stlF(x.intercept) + ' + ' + stlF(x.slope) + ' × ' + c1.name + '. الموديل ' + (sig ? 'دال إحصائيًا' : 'مش دال إحصائيًا') + ' (p ' + stlP(x.p) + ')، و' + c1.name + ' بتفسر ' + stlF(x.r2 * 100, 1) + '٪ من التغير في ' + c2.name + '.';
      r.details = [['ميل الخط (b)', stlF(x.slope, 3)], ['الثابت (a)', stlF(x.intercept, 3)], ['R²', stlF(x.r2, 3)], ['قيمة t للميل', stlF(x.t)], ['قيمة p', stlP(x.p)], ['الخطأ المعياري للميل', stlF(x.seSlope, 3)], ['عدد الحالات', String(x.n)]];
      r.chart = stlSvgScatter(pr.map(p => ({ x: p[0], y: p[1] })), { xLabel: c1.name, yLabel: c2.name, line: { a: x.intercept, b: x.slope } });
      r.warnings = normWarn(c1.name, a).concat(normWarn(c2.name, b));
      r.note = 'المعادلة دي بتتوقع ' + c2.name + ' من ' + c1.name + ' في حدود مدى البيانات اللي عندك.';
      return r;
    }

    /* ---------- مربع كاي ---------- */
    if (cfg.test === 'chisq') {
      const c1 = get(cfg.roles.group1), c2 = get(cfg.roles.group2);
      if (!c1 || !c2) return { ok: false, msg: 'اختار العمودين الفئويين' };
      const pr = pairsAny(c1, c2);
      const x = stlChi(pr);
      if (x.err) return { ok: false, msg: x.err };
      const r = base('اختبار مربع كاي');
      const sig = x.p < alpha;
      r.apa = 'χ²(' + x.df + ', N = ' + x.N + ') = ' + stlF(x.stat) + ', p ' + stlP(x.p) + ', V = ' + stlF(x.v, 3);
      r.ar = 'فيه علاقة ' + (sig ? 'دالة إحصائيًا' : 'مش دالة إحصائيًا') + ' بين «' + c1.name + '» و«' + c2.name + '» (χ² = ' + stlF(x.stat) + '، df = ' + x.df + '، p ' + stlP(x.p) + ')، وقوة العلاقة ' + stlMag(x.v, 0.1, 0.3, 0.5) + ' (V كرامر = ' + stlF(x.v, 3) + ').';
      const rows = [];
      x.rl.forEach((rv, i) => {
        const row = [rv];
        x.cl.forEach((cv, j) => { row.push(String(x.obs[i][j]) + ' (' + stlF(x.exp[i][j], 1) + ')'); });
        row.push(String(x.obs[i].reduce((s, v) => s + v, 0)));
        rows.push(row);
      });
      r.summary = { title: 'الجدول التقاطعي (المشاهد، وبين الأقواس المتوقع)', headers: [c1.name + ' \\ ' + c2.name].concat(x.cl).concat(['الإجمالي']), rows };
      r.details = [['قيمة كاي تربيع', stlF(x.stat)], ['درجات الحرية', String(x.df)], ['قيمة p', stlP(x.p)], ['V كرامر', stlF(x.v, 3) + ' (' + stlMag(x.v, 0.1, 0.3, 0.5) + ')'], ['عدد الحالات', String(x.N)]];
      r.chart = stlSvgBars(x.cl.map((cv, j) => ({ label: cv, value: x.obs.reduce((s, row) => s + row[j], 0) })), { caption: 'عدد الحالات في كل فئة من «' + c2.name + '»' });
      if (x.small > 0) r.warnings.push('فيه ' + x.small + ' خلية متوقعة أقل من ٥ (أقل قيمة ' + stlF(x.minExp, 1) + ') — النتيجة محتاجة حذر، ولو الخلايا كتير استخدم اختبار فيشر.');
      return r;
    }

    /* ---------- تكرارات ---------- */
    if (cfg.test === 'freq') {
      const c = get(cfg.roles.group);
      if (!c) return { ok: false, msg: 'اختار العمود' };
      const counts = {}, order = [];
      c.vals.forEach(v => {
        if (v === null || v === '') return;
        const k = String(v);
        if (!counts[k]) { counts[k] = 0; order.push(k); }
        counts[k]++;
      });
      const total = order.reduce((s, k) => s + counts[k], 0);
      if (!total) return { ok: false, msg: 'العمود فاضي' };
      const r = base('تكرارات ونسب');
      order.sort((a, b) => counts[b] - counts[a]);
      r.summary = { title: 'التكرارات', headers: ['الفئة', 'العدد', 'النسبة %'], rows: order.map(k => [k, String(counts[k]), stlF(counts[k] / total * 100, 1)]) };
      r.details = [['عدد الفئات', String(order.length)], ['إجمالي الحالات', String(total)], ['الفئة الأكثر', order[0] + ' (' + counts[order[0]] + ')']];
      r.apa = 'N = ' + total + ', ' + order.length + ' فئات';
      r.ar = 'العمود «' + c.name + '» فيه ' + order.length + ' فئة على ' + total + ' حالة. الأكثر تكرارًا «' + order[0] + '» بـ ' + counts[order[0]] + ' حالة (' + stlF(counts[order[0]] / total * 100, 1) + '٪).';
      r.chart = stlSvgBars(order.slice(0, 8).map(k => ({ label: k, value: counts[k] })), { caption: 'عدد الحالات لكل فئة' });
      if (c.missing) r.warnings.push('فيه ' + c.missing + ' خلية فاضية (اتجاهلت).');
      return r;
    }

    /* ---------- ألفا كرونباخ ---------- */
    if (cfg.test === 'alpha') {
      const names = (cfg.roles.vals || []).map(get).filter(c => c && c.kind === 'num');
      if (names.length < 2) return { ok: false, msg: 'اختار عمودين رقميين على الأقل (بنود الاستبيان)' };
      const n = Math.min.apply(null, names.map(c => c.vals.length));
      const rows = [];
      for (let i = 0; i < n; i++) {
        if (names.some(c => c.vals[i] === null || !isFinite(c.vals[i]))) continue;
        rows.push(names.map(c => c.vals[i]));
      }
      if (rows.length < 3) return { ok: false, msg: 'محتاج ٣ صفوف كاملة على الأقل (كل البنود متجاوبة)' };
      const items = names.map((c, j) => rows.map(r => r[j]));
      const x = stlAlpha(items);
      if (x.err) return { ok: false, msg: x.err };
      const r = base('ثبات الاستبيان — ألفا كرونباخ');
      const totals = rows.map(r => r.reduce((s, v) => s + v, 0));
      const itemRows = items.map((it, j) => {
        const rest = rows.map(r => r.reduce((s, v, k) => s + (k === j ? 0 : v), 0));
        const corr = stlPearson(it, rest);
        return [names[j].name, stlF(stlDesc(it).mean), stlF(stlDesc(it).sd), corr.err ? '—' : stlF(corr.r, 3)];
      });
      const q = x.alpha >= 0.9 ? 'ممتاز' : x.alpha >= 0.8 ? 'جيد' : x.alpha >= 0.7 ? 'مقبول' : x.alpha >= 0.6 ? 'ضعيف' : 'غير مقبول';
      r.apa = 'α = ' + stlF(x.alpha, 3) + ', ' + x.k + ' بنود, N = ' + x.n;
      r.ar = 'ألفا كرونباخ للاستبيان = ' + stlF(x.alpha, 3) + ' على ' + x.k + ' بنود و' + x.n + ' مستجيب، وده ثبات ' + q + '. ' + (x.alpha >= 0.7 ? 'المقياس صالح للاستخدام في البحث.' : 'المقياس محتاج مراجعة — شوف البنود اللي ارتباطها بالدرجة الكلية ضعيف (تحت ٠٫٣).');
      r.summary = { title: 'البنود', headers: ['البند', 'المتوسط', 'الانحراف المعياري', 'ارتباط البند بالدرجة الكلية'], rows: itemRows };
      r.details = [['ألفا كرونباخ', stlF(x.alpha, 3)], ['التقييم', q], ['عدد البنود', String(x.k)], ['عدد المستجيبين', String(x.n)], ['متوسط الدرجة الكلية', stlF(stlDesc(totals).mean)], ['انحراف الدرجة الكلية', stlF(stlDesc(totals).sd)]];
      r.warnings = x.n < 30 ? ['عدد المستجيبين ' + x.n + ' — الأفضل 30 على الأقل لحساب الثبات.'] : [];
      return r;
    }

    return { ok: false, msg: 'اختار اختبار' };
  }

  /* --- 10.7 الواجهة والتصدير --- */

  function stlInjectCSS() {
    if (document.getElementById('stl-style')) return;
    const s = document.createElement('style');
    s.id = 'stl-style';
    s.textContent = [
      '.stl-sec{border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin-bottom:12px;background:rgba(0,212,232,.035)}',
      '.stl-hd{display:flex;align-items:center;gap:8px;margin-bottom:10px}',
      '.stl-hd b{font-size:13.5px}',
      '.stl-n{width:22px;height:22px;border-radius:50%;background:var(--accent-soft);border:1px solid var(--line-strong);color:var(--accent);display:grid;place-items:center;font-size:11.5px;font-weight:700;flex:none}',
      '.stl-ta{width:100%;font-family:var(--font-mono);font-size:12px;line-height:1.65;direction:ltr;text-align:left;resize:vertical;min-height:110px}',
      '.stl-lbl{display:inline-flex;align-items:center;cursor:pointer;margin:0}',
      '.stl-chk{display:flex;align-items:center;gap:7px;font-size:12px;color:var(--muted);margin-top:10px;cursor:pointer}',
      '.stl-note{font-size:11.5px;color:var(--muted-2);margin:8px 0 0;line-height:1.75}',
      '.stl-prev{max-height:210px;overflow:auto;margin-top:10px;border:1px solid var(--line);border-radius:10px}',
      '.stl-prev table{width:100%;border-collapse:collapse;font-size:11.5px}',
      '.stl-prev th{position:sticky;top:0;background:#0f1a21;color:var(--accent-2);font-weight:700;padding:6px 8px;text-align:right;border-bottom:1px solid var(--line);white-space:nowrap}',
      '.stl-prev td{padding:5px 8px;border-bottom:1px solid rgba(0,212,232,.07);white-space:nowrap}',
      '.stl-tbl{width:100%;border-collapse:collapse;font-size:12px;margin:6px 0 4px}',
      '.stl-tbl th{background:rgba(0,212,232,.08);color:var(--accent-2);padding:7px 8px;text-align:right;border-bottom:1px solid var(--line-strong);font-weight:700;font-size:11.5px}',
      '.stl-tbl td{padding:6px 8px;border-bottom:1px solid rgba(0,212,232,.08)}',
      '.stl-tbl tr:last-child td{border-bottom:0}',
      '.stl-apa{font-family:var(--font-mono);font-size:14px;color:var(--accent);background:#061014;border:1px solid var(--line-strong);border-radius:12px;padding:12px 14px;direction:ltr;text-align:left;word-break:break-word;line-height:1.75}',
      '.stl-ar{font-size:13.5px;line-height:1.9;margin:12px 0 6px}',
      '.stl-warn{font-size:12px;color:var(--warn);background:rgba(255,182,72,.08);border:1px solid rgba(255,182,72,.28);border-radius:10px;padding:8px 10px;margin-top:8px;line-height:1.75}',
      '.stl-h4{font-size:12.5px;color:var(--accent-2);margin:16px 0 4px;font-weight:700}',
      '.stl-chart{margin-top:14px;border:1px solid var(--line);border-radius:12px;overflow:hidden}',
      '.stl-chart svg{display:block;width:100%;height:auto}',
      '.stl-cols{display:grid;gap:9px}',
      '.stl-test,.stl-cols select,.stl-opts select{direction:rtl}',
      '.stl-role{display:flex;flex-direction:column;gap:4px}',
      '.stl-role span{font-size:11.5px;color:var(--muted-2)}',
      '.stl-checks{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}',
      '.stl-checks label{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;border:1px solid var(--line);border-radius:999px;padding:5px 10px;cursor:pointer}',
      '.stl-checks input{accent-color:var(--accent)}',
      '.stl-empty{font-size:12px;color:var(--muted-2);padding:10px 0;line-height:1.8}',
      '.stl-exp{border-top:1px solid var(--line);margin-top:14px;padding-top:12px}'
    ].join('');
    document.head.appendChild(s);
  }

  function stlTableHTML(title, headers, rows) {
    return (title ? '<h4 class="stl-h4">' + escH(title) + '</h4>' : '')
      + '<div style="overflow:auto"><table class="stl-tbl"><thead><tr>'
      + headers.map(h => '<th>' + escH(h) + '</th>').join('')
      + '</tr></thead><tbody>'
      + rows.map(r => '<tr>' + r.map(c => '<td dir="auto">' + escH(c) + '</td>').join('') + '</tr>').join('')
      + '</tbody></table></div>';
  }

  /* عزل المقاطع اللاتينية (t = 5.29، p < .001) جوه الجملة العربية
     عشان ترتيب الحروف ميتلخبطش في العرض من اليمين للشمال */
  function stlBidi(s) {
    return String(s).replace(/([A-Za-z\u0370-\u03FF](?:[A-Za-z0-9\u0370-\u03FF\u00B2\u00B3.,;:%<>=+\-\/ ]|\([A-Za-z0-9\u0370-\u03FF\u00B2\u00B3.,;:%<>=+\-\/ ]*\))*)/g, (m) => {
      const core = m.replace(/\s+$/, '');
      return '\u2066' + core + '\u2069' + m.slice(core.length);
    });
  }

  function stlResultHTML(res) {
    let h = '<div class="stl-apa">' + escH(res.apa) + '</div>';
    h += '<p class="stl-ar">' + escH(stlBidi(res.ar)) + '</p>';
    if (res.warnings && res.warnings.length) h += res.warnings.map(w => '<div class="stl-warn">⚠️ ' + escH(w) + '</div>').join('');
    if (res.details && res.details.length) h += stlTableHTML('التفاصيل', ['البند', 'القيمة'], res.details);
    if (res.summary) h += stlTableHTML(res.summary.title, res.summary.headers, res.summary.rows);
    if (res.chart) h += '<div class="stl-chart">' + res.chart + '</div>';
    if (res.extra) h += stlTableHTML(res.extra.title, res.extra.headers, res.extra.rows);
    if (res.note) h += '<p class="hint">' + escH(res.note) + '</p>';
    return h;
  }

  /* صفوف ورقة النتائج في Excel */
  function stlResultRows(res, cfg, dateStr) {
    const rows = [
      ['إحصائي للباحثين — VoltHub'],
      ['التاريخ', dateStr],
      ['الاختبار', res.name],
      ['عدد الحالات', String((cfg.cols[0] && cfg.cols[0].vals.length) || '')],
      [],
      ['جملة النتيجة (APA)', res.apa],
      ['الشرح', res.ar],
      [],
      ['البند', 'القيمة']
    ];
    (res.details || []).forEach(d => rows.push([d[0], d[1]]));
    if (res.summary) {
      rows.push([]);
      rows.push([res.summary.title]);
      rows.push(res.summary.headers);
      res.summary.rows.forEach(r => rows.push(r));
    }
    if (res.extra) {
      rows.push([]);
      rows.push([res.extra.title]);
      rows.push(res.extra.headers);
      res.extra.rows.forEach(r => rows.push(r));
    }
    if (res.warnings && res.warnings.length) {
      rows.push([]);
      rows.push(['ملاحظات']);
      res.warnings.forEach(w => rows.push([w]));
    }
    return rows;
  }

  function stlDataRows(data) {
    const head = data.cols.map(c => c.name);
    const rows = [head];
    data.rows.forEach(r => {
      rows.push(data.cols.map((c, j) => {
        const raw = r[j];
        if (raw === '' || raw === null || raw === undefined) return '';
        if (c.kind === 'num') { const n = stlCellNum(raw); return isFinite(n) ? n : String(raw); }
        return String(raw);
      }));
    });
    return rows;
  }

  function stlReportHTML(res, cfg, data, dateStr) {
    const body = '<div class="rpt"><h1>تحليل إحصائي — ' + escH(res.name) + '</h1>'
      + '<p class="meta">VoltHub · إحصائي للباحثين · ' + escH(dateStr) + ' · عدد الحالات ' + (data ? data.n : '') + '</p>'
      + '<h2>النتيجة</h2><div class="apa">' + escH(res.apa) + '</div>'
      + '<p>' + escH(stlBidi(res.ar)) + '</p>'
      + (res.warnings && res.warnings.length ? '<ul class="warn">' + res.warnings.map(w => '<li>' + escH(w) + '</li>').join('') + '</ul>' : '')
      + (res.details && res.details.length ? '<h2>التفاصيل</h2>' + stlTableHTML('', ['البند', 'القيمة'], res.details) : '')
      + (res.summary ? '<h2>' + escH(res.summary.title) + '</h2>' + stlTableHTML('', res.summary.headers, res.summary.rows) : '')
      + (res.chart ? '<h2>الرسم</h2>' + res.chart : '')
      + (res.extra ? '<h2>' + escH(res.extra.title) + '</h2>' + stlTableHTML('', res.extra.headers, res.extra.rows) : '')
      + '</div>';
    return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>تحليل إحصائي</title>'
      + '<style>body{font-family:"Cairo","Segoe UI",Tahoma,sans-serif;color:#111;background:#fff;margin:28px;line-height:1.8}'
      + 'h1{font-size:20px;margin:0 0 4px}h2{font-size:15px;color:#0e7c8a;margin:22px 0 6px;border-bottom:1px solid #cfe6ea;padding-bottom:4px}'
      + '.meta{color:#6b7f86;font-size:12px;margin:0 0 16px}'
      + '.apa{font-family:ui-monospace,Consolas,monospace;direction:ltr;text-align:left;background:#f2fbfc;border:1px solid #bfe4e9;border-radius:8px;padding:10px 12px;font-size:14px}'
      + 'table{border-collapse:collapse;width:100%;font-size:12px;margin:6px 0}th{background:#eaf7f9;text-align:right;padding:6px 8px;border:1px solid #cfe6ea}'
      + 'td{padding:5px 8px;border:1px solid #dbeaed}.warn{color:#8a5a00;font-size:12px}'
      + '@media print{body{margin:12mm}}</style></head><body>' + body + '</body></html>';
  }

  /* الأداة نفسها */
  function statlab(root) {
    stlInjectCSS();
    root.appendChild(el(`<div class="stl">
      <p class="hint" style="margin:0 0 12px">الصق بياناتك من Excel (أو حمّل CSV) ← اختار الاختبار ← حدّد الأعمدة ← النتيجة جاهزة للتصدير. الحسابات كلها في متصفحك، ومفيش أي بيانات بتطلع من جهازك.</p>

      <div class="stl-sec">
        <div class="stl-hd"><span class="stl-n">١</span><b>البيانات</b><span class="stl-note" style="margin:0">انسخ الخلايا من Excel والصقها هنا</span></div>
        <textarea class="inp stl-ta" rows="6" dir="ltr" spellcheck="false" placeholder="المجموعة&#9;قبل&#9;بعد&#10;تجريبية&#9;62&#9;78&#10;ضابطة&#9;60&#9;64"></textarea>
        <div class="field-row" style="margin:8px 0 0">
          <button class="btn" type="button" data-act="parse">حلّل البيانات</button>
          <button class="btn ghost" type="button" data-act="sample">مثال جاهز</button>
          <label class="btn ghost stl-lbl">ارفع ملف<input type="file" class="stl-file" accept=".csv,.tsv,.txt" hidden></label>
          <button class="btn ghost" type="button" data-act="clear">مسح</button>
        </div>
        <label class="stl-chk"><input type="checkbox" class="stl-hdr" checked> الصف الأول عناوين الأعمدة</label>
        <div class="stl-note stl-msg"></div>
        <div class="stl-prev" hidden></div>
      </div>

      <div class="stl-sec stl-s2" hidden>
        <div class="stl-hd"><span class="stl-n">٢</span><b>الاختبار</b></div>
        <select class="inp stl-test" aria-label="الاختبار"></select>
        <p class="stl-note stl-hint2"></p>
      </div>

      <div class="stl-sec stl-s3" hidden>
        <div class="stl-hd"><span class="stl-n">٣</span><b>الأعمدة</b></div>
        <div class="stl-cols"></div>
        <div class="stl-opts"></div>
      </div>

      <div class="stl-sec stl-s4" hidden>
        <div class="stl-hd"><span class="stl-n">٤</span><b>النتيجة</b></div>
        <div class="stl-res"></div>
        <div class="field-row stl-exp" hidden>
          <button class="btn" type="button" data-exp="xlsx">تنزيل Excel</button>
          <button class="btn" type="button" data-exp="docx">تنزيل Word</button>
          <button class="btn ghost" type="button" data-exp="copy">نسخ النتيجة</button>
          <button class="btn ghost" type="button" data-exp="print">طباعة / PDF</button>
        </div>
        <p class="stl-note">الملفات بتتنزل على جهازك جاهزة — Excel فيه ورقة البيانات وورقة النتائج، وWord فيه التقرير كامل.</p>
      </div>
    </div>`));

    const q = (s) => root.querySelector(s);
    const KEY = 'volthub.statlab.v1';
    const state = { data: null, test: 'describe', roles: {}, alpha: 0.05, mu: null, pooled: false, headerPref: null, res: null, cfg: null };

    /* قائمة الاختبارات مجمّعة */
    const groups = [];
    STL_TESTS.forEach(t => { if (groups.indexOf(t.grp) === -1) groups.push(t.grp); });
    q('.stl-test').innerHTML = groups.map(g => '<optgroup label="' + escH(g) + '">'
      + STL_TESTS.filter(t => t.grp === g).map(t => '<option value="' + t.id + '">' + escH(t.name) + '</option>').join('')
      + '</optgroup>').join('');

    function save() {
      try {
        localStorage.setItem(KEY, JSON.stringify({ text: q('.stl-ta').value, test: state.test, alpha: state.alpha, mu: state.mu, pooled: state.pooled }));
      } catch (e) { }
    }

    function numCols() { return state.data ? state.data.cols.filter(c => c.kind === 'num') : []; }
    function catCols() {
      if (!state.data) return [];
      return state.data.cols.filter(c => c.kind === 'txt' && c.uniq >= 2 && c.uniq <= 12);
    }

    function autoTest() {
      const nums = numCols(), cats = catCols();
      if (!nums.length) return 'freq';
      if (cats.length) return 'indep';
      if (nums.length >= 2) return 'pearson';
      return 'describe';
    }

    function autoRoles(test) {
      const nums = numCols(), cats = catCols();
      const nn = (i) => (nums[i] ? nums[i].name : '');
      const cc = (i) => ((cats[i] || nums[i + 1] || {}).name || '');
      switch (test) {
        case 'describe': return { vals: nums.slice(0, 3).map(c => c.name) };
        case 'indep': case 'anova': case 'mw': return { val: nums.length > 1 ? nums[nums.length - 1].name : nn(0), group: cc(0) };
        case 'chisq': return { group1: cc(0), group2: cc(1) };
        case 'freq': return { group: (cats[0] || state.data.cols[0] || {}).name };
        case 'alpha': return { vals: nums.map(c => c.name) };
        default: return { val1: nn(0), val2: nn(1) };
      }
    }

    function colSelect(cls, label, names, kind, value) {
      const opts = (kind === 'num' ? numCols() : state.data.cols).map(c => '<option value="' + escH(c.name) + '">' + escH(c.name) + (c.kind === 'num' ? ' (رقمي)' : ' (نصي)') + '</option>').join('');
      return '<label class="stl-role"><span>' + escH(label) + '</span><select class="inp ' + cls + '">' + opts + '</select></label>';
    }

    function renderRoles() {
      const t = stlTest(state.test);
      const wrap = q('.stl-cols');
      let h = '';
      if (t.roles.indexOf('vals') !== -1) {
        const kind = state.test === 'alpha' ? 'num' : 'num';
        const list = (kind === 'num' ? numCols() : state.data.cols);
        const chosen = state.roles.vals || [];
        h += '<div class="stl-role"><span>' + escH(STL_ROLE_LABEL.vals) + '</span><div class="stl-checks">'
          + list.map(c => '<label><input type="checkbox" value="' + escH(c.name) + '" class="stl-vchk" ' + (chosen.indexOf(c.name) !== -1 ? 'checked' : '') + '> ' + escH(c.name) + '</label>').join('')
          + '</div></div>';
      } else {
        t.roles.forEach(r => {
          if (r === 'mu') return;
          const isNum = r === 'val' || r === 'val1' || r === 'val2';
          const val = state.roles[r] || '';
          h += colSelect('stl-r-' + r, STL_ROLE_LABEL[r], null, isNum ? 'num' : 'any', val);
        });
      }
      wrap.innerHTML = h;
      /* ضبط القيم المختارة */
      t.roles.forEach(r => {
        if (r === 'mu' || r === 'vals') return;
        const sel = q('.stl-r-' + r);
        if (sel && state.roles[r]) {
          const has = Array.prototype.some.call(sel.options, o => o.value === state.roles[r]);
          if (has) sel.value = state.roles[r];
          else state.roles[r] = sel.value;
        } else if (sel) state.roles[r] = sel.value;
        if (sel) sel.addEventListener('change', () => { state.roles[r] = sel.value; run(); });
      });
      wrap.querySelectorAll('.stl-vchk').forEach(chk => {
        chk.addEventListener('change', () => {
          const picked = Array.prototype.map.call(wrap.querySelectorAll('.stl-vchk:checked'), x => x.value);
          state.roles.vals = picked;
          run();
        });
      });

      /* الخيارات */
      let o = '<div class="field-row" style="margin-top:12px">';
      o += '<label class="stl-role" style="flex:1"><span>مستوى الدلالة</span><select class="inp stl-alpha">'
        + [0.05, 0.01, 0.001].map(a => '<option value="' + a + '"' + (state.alpha === a ? ' selected' : '') + '>' + a + '</option>').join('')
        + '</select></label>';
      if (state.test === 'onesample') {
        o += '<label class="stl-role" style="flex:1"><span>المتوسط المرجعي للمقارنة</span><input class="inp stl-mu" type="number" step="any" placeholder="مثال: 70" value="' + (isFinite(state.mu) ? state.mu : '') + '"></label>';
      }
      if (state.test === 'indep') {
        o += '<label class="stl-role" style="flex:1"><span>افتراض التباين</span><select class="inp stl-pooled">'
          + '<option value="0"' + (state.pooled ? '' : ' selected') + '>ويلش (مش بيفترض تساوي التباين)</option>'
          + '<option value="1"' + (state.pooled ? ' selected' : '') + '>تساوي التباين (Student)</option></select></label>';
      }
      o += '</div>';
      q('.stl-opts').innerHTML = o;
      q('.stl-alpha').addEventListener('change', (e) => { state.alpha = parseFloat(e.target.value); run(); });
      const muEl = q('.stl-mu');
      if (muEl) muEl.addEventListener('input', (e) => { state.mu = e.target.value.trim() === '' ? null : parseFloat(e.target.value); run(); });
      const poolEl = q('.stl-pooled');
      if (poolEl) poolEl.addEventListener('change', (e) => { state.pooled = e.target.value === '1'; run(); });
    }

    function showPreview() {
      const d = state.data;
      const prev = q('.stl-prev');
      prev.hidden = false;
      const shown = d.rows.slice(0, 8);
      prev.innerHTML = '<table><thead><tr>' + d.cols.map(c => '<th>' + escH(c.name) + '</th>').join('') + '</tr></thead><tbody>'
        + shown.map(r => '<tr>' + d.cols.map((c, j) => '<td dir="auto">' + escH(r[j] === '' ? '—' : r[j]) + '</td>').join('') + '</tr>').join('')
        + '</tbody></table>';
      const nums = d.cols.filter(c => c.kind === 'num').length;
      const txt = d.cols.length - nums;
      q('.stl-msg').textContent = d.cols.length + ' أعمدة (' + nums + ' رقمي' + (txt ? ' و' + txt + ' نصي' : '') + ') · ' + d.n + ' صف' + (d.hasHeader ? ' · العناوين من الصف الأول' : '') + (d.rows.length > 8 ? ' · الظاهر أول ٨ صفوف' : '');
    }

    function parseNow(announce) {
      const text = q('.stl-ta').value;
      const out = stlParseData(text, state.headerPref);
      if (out.err) {
        state.data = null;
        state.res = null;
        q('.stl-s2').hidden = q('.stl-s3').hidden = q('.stl-s4').hidden = true;
        q('.stl-res').innerHTML = '';
        q('.stl-exp').hidden = true;
        q('.stl-prev').hidden = true;
        q('.stl-msg').innerHTML = text.trim() ? '<span class="err">' + escH(out.err) + '</span>' : 'لسه مفيش بيانات — الصق الأعمدة أو جرّب «مثال جاهز».';
        return false;
      }
      const first = !state.data;
      state.data = out;
      q('.stl-hdr').checked = out.hasHeader;
      showPreview();
      q('.stl-s2').hidden = q('.stl-s3').hidden = q('.stl-s4').hidden = false;
      if (first) {
        state.test = autoTest();
        state.roles = autoRoles(state.test);
        q('.stl-test').value = state.test;
        q('.stl-hint2').textContent = stlTest(state.test).hint;
      }
      renderRoles();
      run();
      return true;
    }

    function run() {
      if (!state.data) return;
      const t = stlTest(state.test);
      q('.stl-hint2').textContent = t.hint;
      const cfg = { test: state.test, cols: state.data.cols, roles: state.roles, alpha: state.alpha, mu: state.mu, pooled: state.pooled };
      state.cfg = cfg;
      let res;
      try { res = stlRun(cfg); }
      catch (err) { res = { ok: false, msg: 'حصل خطأ في الحساب — راجع الأعمدة المختارة (' + (err && err.message) + ')' }; }
      state.res = res;
      const box = q('.stl-res');
      if (!res.ok) {
        box.innerHTML = '<div class="stl-empty">' + escH(res.msg || 'مش قادر أحسب — راجع الأعمدة.') + '</div>';
        q('.stl-exp').hidden = true;
        return;
      }
      box.innerHTML = stlResultHTML(res);
      q('.stl-exp').hidden = false;
      save();
    }

    /* أحداث */
    q('.stl-test').addEventListener('change', (e) => {
      state.test = e.target.value;
      state.roles = autoRoles(state.test);
      renderRoles();
      run();
      save();
    });

    let deb = null;
    q('.stl-ta').addEventListener('input', () => {
      clearTimeout(deb);
      deb = setTimeout(() => { if (parseNow(false)) save(); }, 550);
    });

    q('[data-act="parse"]').addEventListener('click', () => { parseNow(true); save(); });
    q('[data-act="sample"]').addEventListener('click', () => {
      q('.stl-ta').value = stlSampleData();
      state.data = null;
      state.headerPref = null;
      q('.stl-hdr').checked = true;
      parseNow(true);
      save();
    });
    q('[data-act="clear"]').addEventListener('click', () => {
      q('.stl-ta').value = '';
      state.data = null; state.res = null;
      q('.stl-prev').hidden = true;
      q('.stl-s2').hidden = q('.stl-s3').hidden = q('.stl-s4').hidden = true;
      q('.stl-msg').textContent = '';
      try { localStorage.removeItem(KEY); } catch (e) { }
    });
    q('.stl-hdr').addEventListener('change', (e) => {
      state.headerPref = e.target.checked;
      if (q('.stl-ta').value.trim()) parseNow(false);
    });
    q('.stl-file').addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        q('.stl-ta').value = String(r.result || '').slice(0, 400000);
        state.data = null;
        parseNow(true);
        save();
      };
      r.readAsText(f, 'utf-8');
    });

    /* التصدير */
    const stamp = () => {
      const d = new Date();
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    };
    q('[data-exp="xlsx"]').addEventListener('click', () => {
      if (!state.res || !state.res.ok) return;
      const wb = stlXlsx([
        { name: 'البيانات', rows: stlDataRows(state.data), widths: state.data.cols.map(() => 16) },
        { name: 'النتائج', rows: stlResultRows(state.res, state.cfg, stamp()), widths: [26, 62, 16, 16, 16, 16, 16] }
      ]);
      stlDownload(wb, 'VoltHub-Statlab-' + stamp() + '.xlsx');
    });
    q('[data-exp="docx"]').addEventListener('click', () => {
      if (!state.res || !state.res.ok) return;
      const res = state.res;
      const blocks = [
        { t: 'h1', text: 'تحليل إحصائي — ' + res.name },
        { t: 'small', text: 'VoltHub · إحصائي للباحثين · ' + stamp() + ' · عدد الحالات ' + state.data.n },
        { t: 'h2', text: 'النتيجة' },
        { t: 'apa', text: res.apa },
        { t: 'p', text: res.ar }
      ];
      if (res.warnings && res.warnings.length) {
        blocks.push({ t: 'h2', text: 'ملاحظات' });
        res.warnings.forEach(w => blocks.push({ t: 'p', text: '• ' + w }));
      }
      if (res.details && res.details.length) {
        blocks.push({ t: 'h2', text: 'التفاصيل' });
        blocks.push({ t: 'table', rows: [['البند', 'القيمة']].concat(res.details), widths: [2, 3], ltr: [1] });
      }
      if (res.summary) {
        blocks.push({ t: 'h2', text: res.summary.title });
        blocks.push({ t: 'table', rows: [res.summary.headers].concat(res.summary.rows), widths: res.summary.headers.map(() => 1) });
      }
      if (res.extra) {
        blocks.push({ t: 'h2', text: res.extra.title });
        blocks.push({ t: 'table', rows: [res.extra.headers].concat(res.extra.rows), widths: res.extra.headers.map(() => 1) });
      }
      blocks.push({ t: 'h2', text: 'ملحق: البيانات' });
      blocks.push({ t: 'table', rows: stlDataRows(state.data).slice(0, 60), widths: state.data.cols.map(() => 1) });
      stlDownload(stlDocx(blocks), 'VoltHub-Statlab-' + stamp() + '.docx');
    });
    q('[data-exp="copy"]').addEventListener('click', () => {
      if (!state.res || !state.res.ok) return;
      const txt = state.res.apa + '\n' + state.res.ar;
      const done = () => { const b = q('[data-exp="copy"]'); const old = b.textContent; b.textContent = 'اتنسخت ✓'; setTimeout(() => { b.textContent = old; }, 1500); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done).catch(done);
      else done();
    });
    q('[data-exp="print"]').addEventListener('click', () => {
      if (!state.res || !state.res.ok) return;
      const w = window.open('', '_blank');
      if (!w) return;
      w.document.write(stlReportHTML(state.res, state.cfg, state.data, stamp()));
      w.document.close();
      setTimeout(() => { try { w.focus(); w.print(); } catch (e) { } }, 400);
    });

    /* استرجاع آخر بيانات */
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && saved.text) {
        q('.stl-ta').value = saved.text;
        state.test = saved.test || 'describe';
        state.alpha = saved.alpha || 0.05;
        state.mu = isFinite(saved.mu) ? saved.mu : null;
        state.pooled = !!saved.pooled;
        q('.stl-test').value = state.test;
        parseNow(false);
      } else {
        q('.stl-msg').textContent = 'لسه مفيش بيانات — الصق الأعمدة أو جرّب «مثال جاهز».';
      }
    } catch (e) {
      q('.stl-msg').textContent = 'لسه مفيش بيانات — الصق الأعمدة أو جرّب «مثال جاهز».';
    }
  }

  /* ============================================================
     12) أدوات الذكاء الاصطناعي — عدّاد الاستهلاك وكاشف النص
     عدّاد الاستهلاك: بيعد أي نداء generateContent بيحصل جوه
     الموقع على مفتاح الزائر (هوك على fetch)، + إضافة يدوية.
     كاشف النص: تحليل إحصائي محلي بالكامل، مفيش شبكة ولا مفتاح.
     ============================================================ */
/* ============================================================
   عدّاد استهلاك الـAI — aimeter
   بيعد الطلبات اللي بتحصل جوه فولتهب على مفتاح Gemini بتاع الزائر
   + أي إضافة يدوية. جوجل مش بتوفر API للاستهلاك، فالرقم ده محلي.
   ============================================================ */
const AM_K = 'volthub.ai.meter.v1';
const AM_AI = 'volthub.ai.settings.v1';
const AM_CHECKED = '2026-12-24';
const AM_KEEP_MS = 3 * 86400000;

/* حدود جوجل المنشورة رسميًا في التوثيق بتاريخ AM_CHECKED (فري تير).
   اللي مش منشور بنسيبه null والتطبيق بيطلب من الزائر يدخله من AI Studio. */
const AM_PUB = {
  'gemini-transcribe-1': { rpm: 30, tpm: 100000, rpd: 300 },
  'gemini-transcribe-live-1': { tpm: 50000 },
  'gemini-live-1': { rpm: 5, tpm: 65000, rpd: 20 },
  'gemini-live-duplex-1': { rpm: 5, tpm: 65000, rpd: 5 },
  'gemini-4-live': { tpm: 65000 },
  'gemini-4-live-translate': { tpm: 20000 },
  'gemini-decision-1': { rpm: 200, tpm: 50000, rpd: 10000 },
  'gemini-decision-2': { rpm: 200, tpm: 50000, rpd: 10000 }
};

/* الموديلات اللي ليها فري تير (من صفحة الأسعار الرسمية، AM_CHECKED) */
const AM_MODELS = [
  { id: 'gemini-helium', n: 'Helium', g: 'نص', free: 1, note: 'الأقوى في الفري تير' },
  { id: 'gemini-4-hydrogen', n: 'Hydrogen', g: 'نص', free: 1, note: 'سريع للمهام اليومية' },
  { id: 'gemini-3.8-flash', n: '3.8 Flash', g: 'نص', free: 1, note: 'الافتراضي في مساعد الموقع' },
  { id: 'gemini-3.6-flash', n: '3.6 Flash', g: 'نص', free: 1, note: 'الجيل السابق' },
  { id: 'gemini-3.5-flash-lite', n: '3.5 Flash-Lite', g: 'نص', free: 1, note: 'أرخص وأسرع' },
  { id: 'gemini-3.1-flash-lite', n: '3.1 Flash-Lite', g: 'نص', free: 1, note: 'خفيف للمهام الكتير' },
  { id: 'gemini-3-flash-preview', n: '3 Flash Preview', g: 'نص', free: 1, note: 'معاينة' },
  { id: 'gemini-2.5-flash-lite', n: '2.5 Flash-Lite', g: 'نص', free: 1, note: 'جيل أقدم' },
  { id: 'gemini-3.8-flash-tts', n: '3.8 Flash TTS', g: 'صوت', free: 1 },
  { id: 'gemini-3.8-flash-lite-tts', n: '3.8 Flash-Lite TTS', g: 'صوت', free: 1 },
  { id: 'gemini-3.1-flash-tts-preview', n: '3.1 Flash TTS Preview', g: 'صوت', free: 1 },
  { id: 'gemini-2.5-flash-preview-tts', n: '2.5 Flash Preview TTS', g: 'صوت', free: 1 },
  { id: 'gemini-transcribe-1', n: 'Transcribe 1', g: 'تحويل كلام لنص', free: 1, note: 'حدود منشورة' },
  { id: 'gemini-3.5-transcribe', n: '3.5 Transcribe', g: 'تحويل كلام لنص', free: 1 },
  { id: 'gemini-live-1', n: 'Live 1', g: 'محادثة صوتية', free: 1, note: 'حدود منشورة' },
  { id: 'gemini-live-duplex-1', n: 'Live Duplex 1', g: 'محادثة صوتية', free: 1, note: 'حدود منشورة' },
  { id: 'gemini-4-live', n: '4 Live', g: 'محادثة صوتية', free: 1 },
  { id: 'gemini-4-live-translate', n: '4 Live Translate', g: 'محادثة صوتية', free: 1 },
  { id: 'gemini-decision-1', n: 'Decision 1', g: 'قرارات', free: 1, note: 'حدود منشورة' },
  { id: 'gemini-decision-2', n: 'Decision 2', g: 'قرارات', free: 1, note: 'حدود منشورة' },
  { id: 'gemini-embedding-001', n: 'Embedding', g: 'تضمين', free: 1 },
  { id: 'gemini-4-carbon', n: 'Carbon', g: 'بدون فري تير', free: 0 },
  { id: 'gemini-4-neon', n: 'Neon', g: 'بدون فري تير', free: 0 },
  { id: 'gemini-3.1-pro-preview', n: '3.1 Pro Preview', g: 'بدون فري تير', free: 0 },
  { id: 'gemini-omni-1.2-flash', n: 'Omni 1.2 Flash', g: 'بدون فري تير', free: 0 },
  { id: 'gemini-nano-banana-3', n: 'Nano Banana 3', g: 'صور', free: 0 },
  { id: 'gemini-nano-banana-2.1', n: 'Nano Banana 2.1', g: 'صور', free: 0 },
  { id: 'gemini-3.1-flash-image', n: '3.1 Flash Image', g: 'صور', free: 0 },
  { id: 'gemini-3.1-flash-lite-image', n: '3.1 Flash-Lite Image', g: 'صور', free: 0 },
  { id: 'gemini-3-pro-image', n: '3 Pro Image', g: 'صور', free: 0 },
  { id: 'gemini-2.5-flash-image', n: '2.5 Flash Image', g: 'صور', free: 0 },
  { id: 'gemini-2.5-pro-preview-tts', n: '2.5 Pro Preview TTS', g: 'صوت', free: 0 }
];
const AM_TOP = ['gemini-helium', 'gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];

function amLoad() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(AM_K) || 'null'); } catch (e) { d = null; }
  if (!d || typeof d !== 'object') d = {};
  if (!Array.isArray(d.ev)) d.ev = [];
  if (!d.lim || typeof d.lim !== 'object') d.lim = {};
  if (!d.model) d.model = 'gemini-3.8-flash';
  return d;
}
function amSave(d) {
  try {
    const cut = Date.now() - AM_KEEP_MS;
    d.ev = d.ev.filter(x => x && x.t > cut).slice(-4000);
    localStorage.setItem(AM_K, JSON.stringify(d));
  } catch (e) { }
}
/* كل طلب بيضاف هنا: من الهوك التلقائي أو من الزرار اليدوي */
function amAdd(model, tin, tout, src, ok) {
  const d = amLoad();
  d.ev.push({ t: Date.now(), m: String(model || ''), i: Math.max(0, Math.round(+tin || 0)), o: Math.max(0, Math.round(+tout || 0)), s: src || 'auto', ok: ok === false ? 0 : 1 });
  amSave(d);
  try { window.dispatchEvent(new CustomEvent('vh-ai-meter', { detail: { model: model } })); } catch (e) { }
}
/* الهوك: بيعد أي نداء generateContent من أي مكان في الموقع (المساعد، البحث بالصورة، الأدوات) */
function amHook() {
  if (window.__vhAiMeterHook) return;
  window.__vhAiMeterHook = 1;
  const orig = window.fetch;
  if (typeof orig !== 'function') return;
  window.fetch = function (input, init) {
    let url = '';
    try { url = typeof input === 'string' ? input : (input && input.url) || ''; } catch (e) { url = ''; }
    const m = url.match(/generativelanguage\.googleapis\.com\/v1(?:beta)?\/models\/([^:/?]+):(generateContent|streamGenerateContent)/);
    if (!m) return orig.apply(this, arguments);
    const model = decodeURIComponent(m[1]);
    const p = orig.apply(this, arguments);
    p.then((res) => {
      try {
        if (!res || !res.ok) { amAdd(model, 0, 0, 'auto', false); return; }
        res.clone().json().then((d) => {
          const u = (d && d.usageMetadata) || {};
          const tin = u.promptTokenCount || 0;
          const tot = u.totalTokenCount || ((u.promptTokenCount || 0) + (u.candidatesTokenCount || 0));
          amAdd(model, tin, Math.max(0, tot - tin), 'auto', true);
        }).catch(() => amAdd(model, 0, 0, 'auto', true));
      } catch (e) { }
    }, () => { amAdd(model, 0, 0, 'auto', false); });
    return p;
  };
  window.VH_AI_METER = { add: amAdd, load: amLoad, models: AM_MODELS };
}
amHook();

function amCSS() {
  if (document.getElementById('am-style')) return;
  const s = document.createElement('style');
  s.id = 'am-style';
  s.textContent = [
    '.am{display:block}',
    '.am-intro,.ad-intro{max-width:78ch;margin:0 0 12px}',
    '.am-sec{border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin-bottom:12px;background:rgba(124,58,237,.06)}',
    '.am-hd{display:flex;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap}',
    '.am-hd b{font-size:13.5px}',
    '.am-n{width:22px;height:22px;border-radius:50%;background:var(--accent-soft);border:1px solid var(--line-strong);color:var(--accent-2);display:grid;place-items:center;font-size:11.5px;font-weight:700;flex:none}',
    '.am-tag{margin-inline-start:auto;font-size:10.5px;padding:3px 8px;border-radius:999px;border:1px solid var(--line);color:var(--muted-2);white-space:nowrap}',
    '.am-tag.ok{color:var(--ok);border-color:rgba(74,222,128,.35);background:rgba(74,222,128,.08)}',
    '.am-tag.bad{color:var(--warn);border-color:rgba(251,191,36,.35);background:rgba(251,191,36,.08)}',
    '.am-note{font-size:11.5px;color:var(--muted-2);margin:8px 0 0;line-height:1.8}',
    '.am-key{display:flex;gap:8px;flex-wrap:wrap}',
    '.am-key input{flex:1 1 220px;min-width:0}',
    '.am-models{display:flex;flex-wrap:wrap;gap:6px;margin-top:2px}',
    '.am-chip{font-size:11.5px;padding:6px 11px;border-radius:999px;border:1px solid var(--line);background:transparent;color:var(--text);cursor:pointer;font-family:inherit}',
    '.am-chip[aria-pressed="true"]{border-color:var(--accent-2);background:rgba(167,139,250,.16);color:#fff;font-weight:700}',
    '.am-chip .am-free{font-size:9.5px;opacity:.75;margin-inline-start:4px}',
    '.am-more{margin-top:10px;border-top:1px solid var(--line);padding-top:8px}',
    '.am-more summary{cursor:pointer;font-size:11.5px;color:var(--accent-2);font-weight:700}',
    '.am-all{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:5px;margin-top:8px}',
    '.am-all button{text-align:right;font-size:11px;padding:6px 8px;border-radius:8px;border:1px solid var(--line);background:rgba(255,255,255,.03);color:var(--text);cursor:pointer;font-family:inherit;display:flex;justify-content:space-between;gap:6px}',
    '.am-all button[aria-pressed="true"]{border-color:var(--accent-2);background:rgba(167,139,250,.14)}',
    '.am-all button[disabled]{opacity:.42;cursor:not-allowed}',
    '.am-all small{color:var(--muted-2);font-size:9.5px}',
    '.am-lim{display:grid;gap:8px;margin-top:4px}',
    '.am-limrow{display:grid;grid-template-columns:86px 220px 46px;align-items:center;gap:10px;font-size:12px}',
    '.am-limrow span{color:var(--muted)}',
    '.am-limrow input{font-size:12px;padding:6px 8px;direction:ltr;text-align:left;width:100%;max-width:220px}',
    '.am-limrow em{font-style:normal;font-size:11.5px;color:var(--muted-2)}',
    '.am-gauge{margin-bottom:14px}',
    '.am-gauge:last-child{margin-bottom:0}',
    '.am-gtop{display:flex;align-items:baseline;gap:8px;font-size:12px;margin-bottom:6px}',
    '.am-gtop b{font-size:12.5px}',
    '.am-gtop .am-val{margin-inline-start:auto;font-family:var(--font-mono);font-size:12px;color:var(--text);direction:ltr;unicode-bidi:isolate}',
    '.am-bar{height:12px;border-radius:999px;background:rgba(255,255,255,.10);overflow:hidden;border:1px solid var(--line-strong);position:relative}',
    '.am-fill{height:100%;width:0;border-radius:999px;background:linear-gradient(90deg,#7c3aed,#a78bfa);transition:width .35s}',
    '.am-fill.warn{background:linear-gradient(90deg,#b45309,#fbbf24)}',
    '.am-fill.bad{background:linear-gradient(90deg,#b91c1c,#f87171)}',
    '.am-gsub{display:flex;gap:10px;font-size:10.5px;color:var(--muted-2);margin-top:6px;flex-wrap:wrap;align-items:center}',
    '.am-cd{font-family:var(--font-mono);direction:ltr;unicode-bidi:embed}',
    '.am-empty{font-size:12px;color:var(--muted-2);padding:10px 0;line-height:1.8}',
    '.am-log{max-height:190px;overflow:auto;border:1px solid var(--line);border-radius:10px;margin-top:8px}',
    '.am-log table{width:100%;border-collapse:collapse;font-size:11px;table-layout:fixed}',
    '.am-log th{position:sticky;top:0;background:#120a24;color:var(--accent-2);padding:6px 8px;text-align:center;border-bottom:1px solid var(--line);font-size:10.5px}',
    '.am-log th:first-child,.am-log td:first-child{width:34%}',
    '.am-log th:nth-child(2),.am-log td:nth-child(2){width:26%}',
    '.am-log td{padding:5px 8px;border-bottom:1px solid rgba(255,255,255,.05);white-space:nowrap;text-align:center}',
    '.am-log td.ltr{font-family:var(--font-mono);direction:ltr;unicode-bidi:isolate;text-align:center}',
    '.am-add{display:grid;grid-template-columns:repeat(3,minmax(0,150px));gap:8px;margin-top:2px}',
    '.am-add label{display:flex;flex-direction:column;gap:4px;font-size:11px;color:var(--muted-2)}',
    '.am-add input{padding:6px 8px;font-size:12px;direction:ltr;text-align:left}',
    '.am-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}',
    '.am-msg{font-size:11.5px;margin-top:8px;line-height:1.7}',
    '.am-msg.ok{color:var(--ok)}.am-msg.bad{color:#fca5a5}',
    '.am-warn{font-size:11.5px;color:var(--warn);background:rgba(251,191,36,.08);border:1px solid rgba(251,191,36,.28);border-radius:10px;padding:9px 11px;margin-top:10px;line-height:1.85}',
    '.am-stamp{font-size:10.5px;color:var(--muted-2);margin-top:6px}',
    '@media(max-width:520px){.am-limrow{grid-template-columns:1fr;gap:3px;margin-bottom:6px}.am-limrow em{display:none}.am-limrow input{max-width:none}.am-all{grid-template-columns:1fr 1fr}.am-add{grid-template-columns:1fr 1fr 1fr}}'
  ].join('');
  document.head.appendChild(s);
}

/* إعادة ضبط اليوم بتوقيت المحيط الهادي (جوجل بترجع العدّاد نص الليل PT) */
function amPtOffset(t) {
  const d = new Date(t);
  const p = d.toLocaleString('en-US', { timeZone: 'America/Los_Angeles', hour12: false });
  const asUtc = Date.parse(p.replace(',', '') + ' UTC');
  return isFinite(asUtc) ? asUtc - d.getTime() : -8 * 3600000;
}
function amDayStart(t) {
  const s = new Date(t).toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
  const y = +s.slice(0, 4), m = +s.slice(5, 7), d = +s.slice(8, 10);
  let guess = Date.UTC(y, m - 1, d, 0, 0, 0);
  for (let k = 0; k < 2; k++) guess = Date.UTC(y, m - 1, d, 0, 0, 0) - amPtOffset(guess);
  return guess;
}
function amDayEnd(t) { return amDayStart(amDayStart(t) + 26 * 3600000); }

function aiMeter(root) {
  amCSS();
  /* الأداة دي لوحة فيها ٦ أقسام مش إدخال ← نتيجة، فبنمنع «قشرة الاتجاه ١»
     إنها تعيد ترتيبها. (القشرة بتسيب أي عنصر عليه data-tshell) */
  try { root.setAttribute('data-tshell', 'own'); } catch (e) { }
  const d0 = amLoad();
  root.appendChild(el(`<div class="am">
    <p class="hint am-intro">الأداة دي بتعد طلباتك انت على مفتاح Gemini: كل نداء بيحصل <b>جوه فولتهب</b> (المساعد، البحث بالصورة، أي أداة بتستخدم المفتاح) بيتسجل لوحده، وأي حاجة بتعملها من برنامج تاني تقدر تضيفها بإيدك. جوجل مش بتوفر API بيقوللك استهلكت كام، فالرقم هنا محسوب من عندنا مش من عندهم.</p>

    <div class="am-sec">
      <div class="am-hd"><span class="am-n">١</span><b>المفتاح</b><span class="am-tag am-ktag">مفيش مفتاح</span></div>
      <div class="am-key">
        <input class="inp am-keyin" type="password" dir="ltr" placeholder="AIza..." autocomplete="off" spellcheck="false" aria-label="مفتاح Gemini">
        <button class="btn" type="button" data-am="savekey">احفظ</button>
        <button class="btn ghost" type="button" data-am="dropkey">امسح</button>
      </div>
      <p class="am-note">المفتاح بيتخزن في المتصفح بتاعك بس (نفس مكان مفتاح مساعد الموقع)، ومش بيتبعت لأي حد غير جوجل. لو مساعد الموقع متظبط قبل كده، المفتاح بيظهر هنا لوحده.</p>
    </div>

    <div class="am-sec">
      <div class="am-hd"><span class="am-n">٢</span><b>الموديل</b><span class="am-tag am-mtag">3.8 Flash</span></div>
      <div class="am-models am-top"></div>
      <details class="am-more"><summary>كل الموديلات اللي ليها فري تير</summary><div class="am-all"></div></details>
    </div>

    <div class="am-sec">
      <div class="am-hd"><span class="am-n">٣</span><b>الحدود</b><span class="am-tag am-ltag">—</span></div>
      <div class="am-lim">
        <div class="am-limrow"><span>طلبات/دقيقة</span><input class="inp am-rpm" type="number" min="1" step="1" placeholder="—"><em>RPM</em></div>
        <div class="am-limrow"><span>توكنز/دقيقة</span><input class="inp am-tpm" type="number" min="1" step="1" placeholder="—"><em>TPM</em></div>
        <div class="am-limrow"><span>طلبات/يوم</span><input class="inp am-rpd" type="number" min="1" step="1" placeholder="—"><em>RPD</em></div>
      </div>
      <div class="am-acts"><button class="btn ghost" type="button" data-am="savelim">احفظ الحدود</button></div>
      <p class="am-note am-limnote"></p>
      <p class="am-stamp">أرقام الحدود اللي بنعرضها منشورة في توثيق جوجل بتاريخ ${AM_CHECKED}.</p>
    </div>

    <div class="am-sec">
      <div class="am-hd"><span class="am-n">٤</span><b>الاستهلاك</b><span class="am-tag am-nowtag">—</span></div>
      <div class="am-gauge">
        <div class="am-gtop"><b>طلبات في الدقيقة</b><span class="am-val am-v1">0 / —</span></div>
        <div class="am-bar"><div class="am-fill am-f1"></div></div>
        <div class="am-gsub"><span class="am-p1">0%</span><span>نافذة متحركة ٦٠ ثانية</span><span>تفضى بعد <span class="am-cd am-cd1">00:00</span></span></div>
      </div>
      <div class="am-gauge">
        <div class="am-gtop"><b>طلبات النهارده</b><span class="am-val am-v2">0 / —</span></div>
        <div class="am-bar"><div class="am-fill am-f2"></div></div>
        <div class="am-gsub"><span class="am-p2">0%</span><span>بترجع نص الليل بتوقيت المحيط الهادي</span><span>فاضل <span class="am-cd am-cd2">00:00:00</span></span></div>
      </div>
      <div class="am-gauge">
        <div class="am-gtop"><b>توكنز النهارده</b><span class="am-val am-v3">0 / —</span></div>
        <div class="am-bar"><div class="am-fill am-f3"></div></div>
        <div class="am-gsub"><span class="am-p3">0%</span><span>دخل + خرج + تفكير</span><span>فاضل <span class="am-cd am-cd3">00:00:00</span></span></div>
      </div>
      <div class="am-empty am-noevents">مفيش أي طلب متسجل لسه. أول ما تستخدم المساعد أو أي أداة بالمفتاح، الطلبات هتظهر هنا لوحدها.</div>
    </div>

    <div class="am-sec">
      <div class="am-hd"><span class="am-n">٥</span><b>إضافة يدوية أو تجربة المفتاح</b></div>
      <div class="am-add">
        <label>عدد الطلبات<input class="inp am-mi" type="number" min="1" step="1" value="1"></label>
        <label>توكنز دخل<input class="inp am-mtin" type="number" min="0" step="1" placeholder="0"></label>
        <label>توكنز خرج<input class="inp am-mtout" type="number" min="0" step="1" placeholder="0"></label>
      </div>
      <div class="am-acts">
        <button class="btn" type="button" data-am="add">ضيف للعدّاد</button>
        <button class="btn ghost" type="button" data-am="test">جرّب المفتاح بطلب حقيقي</button>
      </div>
      <div class="am-msg"></div>
      <p class="am-note">الزيارة من برنامج تاني (مثلًا من موبايلك أو سكريبت) مش بتتسجل هنا، لأنها مش بتعدّي على المتصفح ده. ضيفها بإيدك لو محتاج الرقم يبقى كامل.</p>
    </div>

    <div class="am-sec">
      <div class="am-hd"><span class="am-n">٦</span><b>سجل النهارده</b><span class="am-tag am-cnttag">0 طلب</span></div>
      <div class="am-log"></div>
    </div>

    <div class="am-warn">الرقم ده تقدير محلي، مش تقرير من جوجل: جوجل مش بتنشر API لاستهلاك المفتاح، والحدود نفسها ممكن تتغير من غير إعلان. اعتمد عليه للمتابعة، ومش كدليل على إن الحد خلص.</div>
  </div>`));

  const q = (s) => root.querySelector(s);
  const d = amLoad();
  let model = d.model;
  let lim = d.lim;

  const allIds = AM_MODELS.map(m => m.id);
  if (allIds.indexOf(model) === -1) model = 'gemini-3.8-flash';

  function mdl(id) { for (let i = 0; i < AM_MODELS.length; i++) if (AM_MODELS[i].id === id) return AM_MODELS[i]; return null; }
  function nf(n) { return (+n || 0).toLocaleString('en-US'); }
  function aiCfg() { try { return JSON.parse(localStorage.getItem(AM_AI) || '{}') || {}; } catch (e) { return {}; } }
  function saveCfg(o) { try { localStorage.setItem(AM_AI, JSON.stringify(o)); } catch (e) { } }

  function keyNow() { return String(aiCfg().key || ''); }
  function mask(k) { return k ? k.slice(0, 6) + '…' + k.slice(-4) : ''; }

  function paintKey() {
    const k = keyNow();
    const tag = q('.am-ktag');
    if (k) { tag.textContent = 'محفوظ ' + mask(k); tag.className = 'am-tag am-ktag ok'; q('.am-keyin').value = ''; q('.am-keyin').placeholder = 'مفتاح محفوظ — اكتب واحد جديد لو عايز تغيّره'; }
    else { tag.textContent = 'مفيش مفتاح'; tag.className = 'am-tag am-ktag bad'; q('.am-keyin').placeholder = 'AIza...'; }
  }

  function paintModels() {
    const top = q('.am-top');
    top.innerHTML = AM_TOP.map(id => {
      const m = mdl(id);
      return '<button type="button" class="am-chip" data-m="' + escH(id) + '" aria-pressed="' + (id === model) + '">' + escH(m.n) + '</button>';
    }).join('');
    q('.am-all').innerHTML = AM_MODELS.map(m => {
      const pub = AM_PUB[m.id];
      const tag = m.free ? (pub ? 'منشور' : 'مش منشور') : 'مدفوع';
      return '<button type="button" data-m="' + escH(m.id) + '" aria-pressed="' + (m.id === model) + '"' + (m.free ? '' : ' disabled title="الموديل ده مش متاح على الفري تير"') + '>' +
        '<span dir="ltr">' + escH(m.n) + '</span><small>' + tag + '</small></button>';
    }).join('');
    const m = mdl(model);
    q('.am-mtag').textContent = m.n + (m.free ? '' : ' · مدفوع');
    q('.am-mtag').className = 'am-tag am-mtag ' + (m.free ? 'ok' : 'bad');
    q('.am-nowtag').textContent = m.n;
  }

  function paintLimits() {
    const pub = AM_PUB[model] || null;
    const mine = lim[model] || {};
    const val = (k) => (mine[k] != null ? mine[k] : (pub && pub[k] != null ? pub[k] : ''));
    q('.am-rpm').value = val('rpm');
    q('.am-tpm').value = val('tpm');
    q('.am-rpd').value = val('rpd');
    const known = ['rpm', 'tpm', 'rpd'].some(k => val(k) !== '');
    const tag = q('.am-ltag');
    if (!mdl(model).free) { tag.textContent = 'مش على الفري تير'; tag.className = 'am-tag am-ltag bad'; }
    else if (pub && Object.keys(pub).length) { tag.textContent = 'منشورة رسميًا'; tag.className = 'am-tag am-ltag ok'; }
    else if (known) { tag.textContent = 'من عندك'; tag.className = 'am-tag am-ltag ok'; }
    else { tag.textContent = 'مش منشورة'; tag.className = 'am-tag am-ltag bad'; }
    q('.am-limnote').innerHTML = (pub && Object.keys(pub).length)
      ? 'الأرقام دي منشورة في توثيق جوجل للموديل ده. تقدر تعدّلها لو حسابك مختلف.'
      : 'جوجل مش بتنشر أرقام ثابتة للموديل ده في التوثيق؛ الرقم بيظهر في <a href="https://aistudio.google.com/rate-limit" target="_blank" rel="noopener noreferrer" style="color:var(--accent-2)">لوحة الحدود في AI Studio</a> على حسابك. دخّله مرة واحدة هنا وهيفضل محفوظ. من غير رقم، النسبة مش هتتحسب.';
  }

  function evsToday() {
    const s = amDayStart(Date.now());
    return amLoad().ev.filter(e => e.m === model && e.t >= s);
  }
  function evsMinute() {
    const cut = Date.now() - 60000;
    return amLoad().ev.filter(e => e.m === model && e.t >= cut);
  }
  function sumTok(list) { let i = 0, o = 0; list.forEach(e => { i += e.i || 0; o += e.o || 0; }); return i + o; }

  function paintStats() {
    const m = mdl(model);
    const pub = AM_PUB[model] || {};
    const mine = lim[model] || {};
    const L = (k) => { const v = mine[k] != null ? mine[k] : pub[k]; return (v == null || v === '' || !isFinite(+v) || +v <= 0) ? 0 : +v; };
    const rpm = L('rpm'), tpm = L('tpm'), rpd = L('rpd');
    const now = Date.now();
    const today = evsToday(), min = evsMinute();
    const tokToday = sumTok(today), tokMin = sumTok(min);

    function setBar(cls, pctEl, used, limit) {
      const f = q('.' + cls);
      const pct = limit ? Math.min(100, used / limit * 100) : 0;
      f.style.width = (limit ? Math.max(used ? 2 : 0, pct) : 0) + '%';
      f.className = 'am-fill ' + cls + (pct >= 90 ? ' bad' : pct >= 70 ? ' warn' : '');
      const p = q(pctEl);
      p.textContent = limit ? (Math.round(pct * 10) / 10) + '%' : 'محتاج الحد';
      p.style.color = limit ? (pct >= 90 ? '#f87171' : pct >= 70 ? '#fbbf24' : 'var(--muted-2)') : 'var(--warn)';
      return pct;
    }

    q('.am-v1').textContent = nf(min.length) + ' / ' + (rpm ? nf(rpm) : '—');
    q('.am-v2').textContent = nf(today.length) + ' / ' + (rpd ? nf(rpd) : '—');
    q('.am-v3').textContent = nf(tokToday) + ' / ' + (tpm ? nf(tpm) : '—');
    setBar('am-f1', '.am-p1', min.length, rpm);
    setBar('am-f2', '.am-p2', today.length, rpd);
    setBar('am-f3', '.am-p3', tokToday, tpm);

    const msToMin = min.length ? Math.max(0, (Math.min.apply(null, min.map(e => e.t)) + 60000) - now) : 60000;
    q('.am-cd1').textContent = mmss(msToMin);
    const msToDay = Math.max(0, amDayEnd(now) - now);
    q('.am-cd2').textContent = hhmmss(msToDay);
    q('.am-cd3').textContent = hhmmss(msToDay);

    const empty = q('.am-noevents');
    empty.hidden = today.length > 0;
    q('.am-cnttag').textContent = nf(today.length) + ' طلب';

    const rows = today.slice(-40).reverse();
    q('.am-log').innerHTML = rows.length ? ('<table><thead><tr><th>الوقت</th><th>توكنز</th><th>المصدر</th></tr></thead><tbody>' +
      rows.map(e => {
        const t = new Date(e.t);
        const hh = String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0') + ':' + String(t.getSeconds()).padStart(2, '0');
        const src = e.s === 'manual' ? 'إضافة يدوية' : (e.s === 'test' ? 'تجربة المفتاح' : 'تلقائي');
        return '<tr><td class="ltr">' + hh + '</td><td class="ltr">' + nf((e.i || 0) + (e.o || 0)) + '</td><td>' + src + (e.ok === 0 ? ' · فشل' : '') + '</td></tr>';
      }).join('') + '</tbody></table>') : '<div class="am-empty" style="padding:12px">مفيش سجل لسه.</div>';
  }

  function mmss(ms) { const s = Math.max(0, Math.round(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
  function hhmmss(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    return String(Math.floor(s / 3600)).padStart(2, '0') + ':' + String(Math.floor(s % 3600 / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }

  function msg(t, ok) { const m = q('.am-msg'); m.textContent = t; m.className = 'am-msg ' + (ok ? 'ok' : 'bad'); }

  function refresh() { paintKey(); paintModels(); paintLimits(); paintStats(); }

  root.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-m]');
    if (b) {
      if (b.disabled) return;
      model = b.getAttribute('data-m');
      const dd = amLoad(); dd.model = model; amSave(dd);
      paintModels(); paintLimits(); paintStats();
      return;
    }
    const act = ev.target.closest('[data-am]');
    if (!act) return;
    const a = act.getAttribute('data-am');
    if (a === 'savekey') {
      const v = q('.am-keyin').value.trim();
      if (v.length < 20) { msg('المفتاح قصير زيادة — مفتاح Gemini بيبدأ بـ AIza وطوله أطول من كده.', false); return; }
      const c = aiCfg(); c.key = v; if (!c.model) c.model = model; saveCfg(c);
      q('.am-keyin').value = ''; paintKey(); msg('المفتاح اتحفظ في المتصفح.', true);
    } else if (a === 'dropkey') {
      const c = aiCfg(); delete c.key; saveCfg(c); paintKey(); msg('المفتاح اتشال من المتصفح.', true);
    } else if (a === 'savelim') {
      const g = (s) => { const v = q(s).value.trim(); return v === '' ? null : Math.max(0, Math.round(+v)); };
      lim[model] = { rpm: g('.am-rpm'), tpm: g('.am-tpm'), rpd: g('.am-rpd') };
      const dd = amLoad(); dd.lim = lim; dd.model = model; amSave(dd);
      paintLimits(); paintStats(); msg('الحدود اتحفظت للموديل ده.', true);
    } else if (a === 'add') {
      const n = Math.max(1, Math.min(200, Math.round(+q('.am-mi').value || 1)));
      const tin = Math.max(0, Math.round(+q('.am-mtin').value || 0));
      const tout = Math.max(0, Math.round(+q('.am-mtout').value || 0));
      for (let i = 0; i < n; i++) amAdd(model, Math.round(tin / n), Math.round(tout / n), 'manual', true);
      q('.am-mi').value = 1; q('.am-mtin').value = ''; q('.am-mtout').value = '';
      paintStats(); msg('اتضاف ' + n + ' طلب للعدّاد.', true);
    } else if (a === 'test') {
      const k = keyNow();
      if (!k) { msg('محتاج تحفظ مفتاح الأول.', false); return; }
      msg('بيبعت طلب صغير لجوجل…', true);
      act.disabled = true;
      fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(k), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'قول كلمة واحدة: تمام' }] }], generationConfig: { maxOutputTokens: 8, temperature: 0 } })
      }).then(r => r.json().then(j => ({ ok: r.ok, status: r.status, j: j }))).then(({ ok, status, j }) => {
        if (!ok) {
          const m = (j && j.error && j.error.message) ? String(j.error.message).slice(0, 160) : ('HTTP ' + status);
          msg('جوجل رفضت الطلب: ' + m, false);
          paintStats();
          return;
        }
        const u = (j && j.usageMetadata) || {};
        msg('المفتاح شغال. الطلب اتسجل في العدّاد: ' + nf(u.totalTokenCount || 0) + ' توكن.', true);
        paintStats();
      }).catch(() => msg('مفيش اتصال، أو المتصفح منع الطلب.', false))
        .then(() => { act.disabled = false; });
    }
  });

  root.addEventListener('input', (ev) => {
    if (ev.target.classList.contains('am-keyin')) return;
    if (ev.target.classList.contains('am-rpm') || ev.target.classList.contains('am-tpm') || ev.target.classList.contains('am-rpd')) {
      paintStats();
    }
  });

  window.addEventListener('vh-ai-meter', paintStats);
  const tm = setInterval(() => {
    if (!root.isConnected) { clearInterval(tm); return; }
    paintStats();
  }, 1000);

  refresh();
  return true;
}

/* ============================================================
   كاشف نسبة الـAI — aidetector
   تحليل إحصائي محلي بالكامل: مفيش مفتاح، مفيش سيرفر، مفيش شبكة.
   بيرجّع «ثقة» من الإشارات اللي لقاها، مش نسبة كلمات مكتوبة بـAI.
   ============================================================ */
const AD_TRANS_EN = ['moreover', 'furthermore', 'additionally', 'in addition', 'however', 'nevertheless', 'nonetheless', 'overall', 'in conclusion', 'to conclude', 'in summary', 'ultimately', 'consequently', 'therefore', 'as a result', 'first and foremost', 'last but not least', 'that being said', 'with that in mind', 'on the other hand', 'it is important to note', "it's important to note", 'it is worth noting', 'in today\'s', 'when it comes to', 'at the end of the day', 'this ensures', 'by leveraging', 'not only', 'plays a crucial role', 'a testament to', 'in the ever-evolving'];
const AD_TRANS_AR = ['علاوة على ذلك', 'بالإضافة إلى ذلك', 'من ناحية أخرى', 'في الختام', 'في النهاية', 'من الجدير بالذكر', 'من الجدير بالذكر أن', 'تجدر الإشارة', 'في سياق متصل', 'بناءً على ذلك', 'بناء على ذلك', 'بشكل عام', 'في المقابل', 'وعليه', 'بالتالي', 'نتيجة لذلك', 'أولاً وقبل كل شيء', 'أولا وقبل كل شيء', 'أخيرًا وليس آخرًا', 'أخيرا وليس آخرا', 'ومع ذلك', 'كما أنه', 'كما أنها', 'مما يساهم', 'يسهم في', 'يساعد في', 'لا يقتصر على', 'لا تقتصر على', 'ليس فقط', 'بل أيضًا', 'بل أيضا', 'يلعب دورًا', 'تلعب دورًا', 'في عالم', 'في ظل', 'بما في ذلك', 'يجدر بالذكر', 'في هذا السياق', 'وفي هذا الإطار', 'من المهم أن'];
const AD_VOCAB_EN = ['crucial', 'pivotal', 'comprehensive', 'robust', 'seamless', 'leverage', 'delve', 'foster', 'holistic', 'nuanced', 'multifaceted', 'underscore', 'underscores', 'showcase', 'testament', 'landscape', 'realm', 'intricate', 'vibrant', 'meticulous', 'streamline', 'elevate', 'empower', 'navigate', 'embark', 'unveil', 'bolster', 'harness', 'myriad', 'plethora', 'notably', 'significantly', 'furthermore', 'utilize', 'facilitate', 'paramount', 'cutting-edge', 'game-changer', 'transformative', 'unparalleled'];
const AD_VOCAB_AR = ['شامل', 'شاملة', 'متكامل', 'متكاملة', 'حيوي', 'حيوية', 'محوري', 'محورية', 'فعّال', 'فعال', 'متميز', 'متميزة', 'مبتكر', 'مبتكرة', 'مستدام', 'مستدامة', 'تسليط الضوء', 'يعزز', 'يعزّز', 'تعزز', 'يسهم', 'يساهم', 'ركيزة', 'ركائز', 'نهج', 'منظومة', 'حلول', 'أدوات فعّالة', 'تجربة متكاملة', 'أساس متين', 'رحلة', 'نسعى', 'نهدف إلى', 'يهدف إلى', 'تهدف إلى', 'لا غنى عنه', 'بشكل كبير', 'بشكل ملحوظ', 'في جوهره', 'على نحو'];
const AD_CAP = { ar: 75, en: 95 };

function adLang(text) {
  const ar = (text.match(/[\u0600-\u06FF]/g) || []).length;
  const en = (text.match(/[A-Za-z]/g) || []).length;
  if (ar + en === 0) return 'en';
  return ar >= en * 0.6 ? 'ar' : 'en';
}
function adNorm(s) {
  return s.toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g, '')
    .replace(/[\u2018\u2019\u201c\u201d"'«»]/g, '')
    .replace(/[^\w\u0600-\u06FF\s]/g, ' ')
    .replace(/\s+/g, ' ').trim();
}
function adSplit(text) {
  let t = String(text).replace(/\r/g, '');
  t = t.replace(/\b(e\.g|i\.e|etc|vs|Dr|Mr|Mrs|Ms|St|No)\./gi, (m) => m.replace('.', '\u0001'));
  t = t.replace(/([0-9])\.([0-9])/g, '$1\u0001$2');
  const parts = t.split(/(?<=[.!?؟\u06D4])\s+|\n+/);
  return parts.map(p => p.replace(/\u0001/g, '.').trim()).filter(p => p.replace(/[^\w\u0600-\u06FF]/g, '').length > 1);
}
function adWords(s) { return (s.match(/[\w\u0600-\u06FF]+/g) || []); }
function adMean(a) { return a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0; }
function adSd(a) {
  if (a.length < 2) return 0;
  const m = adMean(a);
  return Math.sqrt(a.reduce((x, y) => x + (y - m) * (y - m), 0) / a.length);
}
function adClamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }

function adAnalyze(text) {
  const raw = String(text || '').trim();
  const lang = adLang(raw);
  const sents = adSplit(raw);
  const lens = sents.map(s => adWords(s).length);
  const words = adWords(raw);
  const n = sents.length;
  const out = { lang: lang, sents: [], signals: [], stats: {}, conf: null, cap: AD_CAP[lang], enough: false, words: words.length, n: n };
  if (words.length < 40 || n < 3) return out;
  out.enough = true;

  const mean = adMean(lens), sd = adSd(lens);
  const burst = mean ? sd / mean : 1;

  const norm = sents.map(adNorm);
  const transList = lang === 'ar' ? AD_TRANS_AR : AD_TRANS_EN;
  const vocabList = lang === 'ar' ? AD_VOCAB_AR : AD_VOCAB_EN;

  function startsTrans(s) {
    const z = adNorm(s).slice(0, 46);
    for (let i = 0; i < transList.length; i++) if (z.indexOf(transList[i]) === 0) return transList[i];
    return '';
  }
  function vocabHits(s) {
    const z = ' ' + adNorm(s) + ' ';
    let c = 0;
    for (let i = 0; i < vocabList.length; i++) {
      const vv = adNorm(vocabList[i]);
      if (!vv) continue;
      if (lang === 'ar') {
        let idx = 0;
        while ((idx = z.indexOf(' ' + vv + ' ', idx)) !== -1) { c++; idx += vv.length + 1; }
      } else {
        const re = new RegExp('\\b' + vv.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g');
        const m = z.match(re);
        if (m) c += m.length;
      }
      if (c > 12) break;
    }
    return Math.min(c, 12);
  }

  /* عبارات مكررة: ٣ كلمات أو أكتر بتتكرر في أكتر من جملة */
  const seen = {};
  norm.forEach((s) => {
    const w = s.split(' ').filter(Boolean);
    const local = {};
    for (let i = 0; i + 3 <= w.length; i++) {
      const g = w.slice(i, i + 3).join(' ');
      if (local[g]) continue;
      local[g] = 1;
      seen[g] = (seen[g] || 0) + 1;
    }
  });
  const repeated = Object.keys(seen).filter(g => seen[g] > 1).sort((a, b) => seen[b] - seen[a]);
  const repCount = repeated.reduce((c, g) => c + (seen[g] - 1), 0);

  const transSents = sents.filter(s => startsTrans(s)).length;
  const vocabTotal = sents.reduce((c, s) => c + vocabHits(s), 0);
  const vocabDensity = words.length ? vocabTotal / words.length * 100 : 0;
  const near = lens.filter(l => Math.abs(l - mean) <= mean * 0.2).length;
  const nearFrac = n ? near / n : 0;

  const emDash = (raw.match(/[\u2014\u2013]/g) || []).length;
  const curly = (raw.match(/[\u201c\u201d\u2018\u2019]/g) || []).length;
  const punctPer1k = raw.length ? (emDash + curly * 0.5) / raw.length * 1000 : 0;

  const paras = raw.split(/\n\s*\n/).map(p => adWords(p).length).filter(x => x > 0);
  const pMean = adMean(paras), pSd = adSd(paras);
  const pUni = paras.length >= 3 && pMean ? pSd / pMean : 1;

  const S = [
    { k: 'burst', label: 'انتظام طول الجمل', w: 1.4, hit: adClamp((0.46 - burst) / 0.34, 0, 1), val: burst.toFixed(2) },
    { k: 'trans', label: 'روابط انتقال جاهزة في أول الجملة', w: 1.1, hit: adClamp((transSents / n) / 0.4, 0, 1), val: transSents + ' من ' + n },
    { k: 'vocab', label: 'مفردات متوقعة زيادة', w: 1.3, hit: adClamp(vocabDensity / 3.2, 0, 1), val: vocabTotal + ' كلمة' },
    { k: 'repeat', label: 'عبارات مكررة حرفيًا', w: 0.8, hit: adClamp(repCount / Math.max(2, n * 0.6), 0, 1), val: repCount + ' تكرار' },
    { k: 'uniform', label: 'جمل بطول شبه واحد', w: 0.7, hit: adClamp((nearFrac - 0.4) / 0.5, 0, 1), val: Math.round(nearFrac * 100) + '%' },
    { k: 'punct', label: 'شرطات وعلامات تنصيص مطبوعة', w: 0.6, hit: adClamp(punctPer1k / 2.2, 0, 1), val: emDash + ' شرطة · ' + curly + ' علامة' },
    { k: 'paras', label: 'فقرات بنفس الطول', w: 0.5, hit: paras.length >= 3 ? adClamp((0.4 - pUni) / 0.32, 0, 1) : 0, val: paras.length >= 3 ? pUni.toFixed(2) : '—' }
  ];
  const sum = S.reduce((c, s) => c + s.w * s.hit, 0);
  let conf = Math.min(out.cap, Math.round(100 * (1 - Math.exp(-sum / 2.4))));
  /* إشارات الشكل لوحدها (انتظام الطول) مش كفاية: لو مفيش أي إشارة لغوية
     (رابط انتقال أو مفردة متوقعة أو عبارة مكررة) بنسقف الثقة عند ٣٥،
     عشان النص البشري المنظّم ميتحسبش آلي لمجرد إن جمله متساوية. */
  out.lexical = (transSents + vocabTotal + repCount) > 0;
  if (!out.lexical) conf = Math.min(conf, 35);
  out.conf = conf;
  out.signals = S;
  out.stats = {
    mean: Math.round(mean * 10) / 10, sd: Math.round(sd * 10) / 10, burst: Math.round(burst * 100) / 100,
    trans: transSents, vocab: vocabTotal, repCount: repCount, repTop: repeated.slice(0, 3),
    near: Math.round(nearFrac * 100), emDash: emDash, curly: curly, paras: paras.length, words: words.length, sents: n
  };

  out.sents = sents.map((s, i) => {
    const l = lens[i];
    const tr = startsTrans(s);
    const vh = vocabHits(s);
    const sigs = [];
    if (tr) sigs.push('رابط انتقال');
    if (vh) sigs.push('مفردات متوقعة ×' + vh);
    let rep = false;
    const w = norm[i].split(' ').filter(Boolean);
    for (let j = 0; j + 3 <= w.length; j++) { if (seen[w.slice(j, j + 3).join(' ')] > 1) { rep = true; break; } }
    if (rep) sigs.push('عبارة مكررة');
    if (Math.abs(l - mean) <= mean * 0.15 && mean > 6) sigs.push('طول قريب من المتوسط');
    let sc = conf * 0.45 + (tr ? 16 : 0) + Math.min(18, vh * 6) + (rep ? 10 : 0) + (Math.abs(l - mean) <= mean * 0.15 && mean > 6 ? 8 : 0);
    sc = Math.round(adClamp(sc, 0, out.cap));
    return { s: s, i: i, len: l, score: sc, sigs: sigs };
  });
  return out;
}

function adCSS() {
  if (document.getElementById('ad-style')) return;
  const s = document.createElement('style');
  s.id = 'ad-style';
  s.textContent = [
    '.ad-intro{max-width:78ch;margin:0 0 12px}',
    '.ad-sec{border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin-bottom:12px;background:rgba(124,58,237,.06)}',
    '.ad-hd{display:flex;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap}',
    '.ad-hd b{font-size:13.5px}',
    '.ad-n{width:22px;height:22px;border-radius:50%;background:var(--accent-soft);border:1px solid var(--line-strong);color:var(--accent-2);display:grid;place-items:center;font-size:11.5px;font-weight:700;flex:none}',
    '.ad-tag{margin-inline-start:auto;font-size:10.5px;padding:3px 8px;border-radius:999px;border:1px solid var(--line);color:var(--muted-2);white-space:nowrap}',
    '.ad-ta{width:100%;min-height:150px;font-size:13px;line-height:1.9;resize:vertical;font-family:var(--font-ar)}',
    '.ad-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:9px}',
    '.ad-cnt{font-size:11px;color:var(--muted-2);margin-top:8px;display:flex;gap:12px;flex-wrap:wrap}',
    '.ad-note{font-size:11.5px;color:var(--muted-2);margin:8px 0 0;line-height:1.8}',
    '.ad-hero{display:flex;align-items:center;gap:14px;flex-wrap:wrap}',
    '.ad-score{font-family:var(--font-dis);font-size:44px;line-height:1;letter-spacing:.5px}',
    '.ad-score small{font-size:14px;opacity:.6;font-family:var(--font-ar);font-weight:700}',
    '.ad-verdict{display:flex;flex-direction:column;gap:3px}',
    '.ad-verdict b{font-size:13px}',
    '.ad-verdict span{font-size:11.5px;color:var(--muted-2)}',
    '.ad-bar{height:11px;border-radius:999px;background:linear-gradient(90deg,rgba(248,113,113,.55),rgba(251,191,36,.5),rgba(0,212,232,.45),rgba(74,222,128,.5));position:relative;margin-top:14px;border:1px solid var(--line-strong)}',
    '.ad-pin{position:absolute;top:-5px;left:100%;width:4px;height:19px;border-radius:2px;background:#fff;box-shadow:0 0 8px rgba(255,255,255,.75);transition:left .3s}',
    '.ad-scale{display:flex;justify-content:space-between;font-size:10px;color:var(--muted-2);margin-top:6px}',
    '.ad-map{display:flex;flex-direction:column;gap:6px;max-height:430px;overflow:auto;padding-inline-end:2px}',
    '.ad-row{display:grid;grid-template-columns:26px 1fr auto;gap:9px;align-items:start;border:1px solid var(--line);border-radius:10px;padding:8px 10px;background:rgba(255,255,255,.025);cursor:pointer}',
    '.ad-row:hover{border-color:var(--line-strong)}',
    '.ad-row .ad-i{font-size:10px;color:var(--muted-2);font-family:var(--font-mono);padding-top:2px}',
    '.ad-row .ad-s{font-size:12.5px;line-height:1.85}',
    '.ad-row .ad-chips{display:flex;gap:4px;flex-wrap:wrap;margin-top:5px}',
    '.ad-row .ad-chip{font-size:9.5px;padding:2px 7px;border-radius:999px;border:1px solid var(--line);color:var(--muted-2);white-space:nowrap}',
    '.ad-row .ad-sc{font-family:var(--font-mono);font-size:11.5px;padding:2px 8px;border-radius:8px;border:1px solid var(--line);white-space:nowrap}',
    '.ad-sig{display:grid;gap:9px;max-width:760px}',
    '.ad-sigrow{display:grid;grid-template-columns:1fr auto;gap:5px 10px;align-items:center;font-size:11.5px}',
    '.ad-sigrow .ad-lb{color:var(--text);grid-column:1;grid-row:1}',
    '.ad-sigrow .ad-vl{font-family:var(--font-mono);font-size:10.5px;color:var(--muted-2);text-align:left;grid-column:2;grid-row:1;white-space:nowrap}',
    '.ad-sigbar{height:7px;border-radius:999px;background:rgba(255,255,255,.09);overflow:hidden;grid-column:1 / -1;grid-row:2;border:1px solid var(--line)}',
    '.ad-sigbar i{display:block;height:100%;background:linear-gradient(90deg,#a78bfa,#7c3aed);border-radius:999px}',
    '.ad-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:8px}',
    '.ad-cell{border:1px solid var(--line);border-radius:10px;padding:8px 10px;background:rgba(255,255,255,.025)}',
    '.ad-cell b{display:block;font-size:15px;font-family:var(--font-mono);direction:ltr;text-align:right}',
    '.ad-cell span{font-size:10.5px;color:var(--muted-2);display:block;margin-top:2px;line-height:1.5}',
    '.ad-empty{font-size:12px;color:var(--muted-2);padding:12px 0;line-height:1.9}',
    '.ad-warn{font-size:11.5px;color:var(--warn);background:rgba(251,191,36,.08);border:1px solid rgba(251,191,36,.28);border-radius:10px;padding:9px 11px;margin-top:10px;line-height:1.9}',
    '.ad-warn b{color:#ffd88a}',
    '@media(max-width:520px){.ad-sigrow{grid-template-columns:1fr;gap:4px}.ad-sigrow .ad-vl{display:block;text-align:right}.ad-score{font-size:38px}.ad-ta{min-height:190px}}'
  ].join('');
  document.head.appendChild(s);
}

const AD_SAMPLE_AR = 'في ظل التطور التكنولوجي المتسارع، أصبح الذكاء الاصطناعي ركيزة أساسية في منظومة التعليم الحديثة. علاوة على ذلك، فإن استخدام أدوات الذكاء الاصطناعي يسهم في تحسين تجربة التعلم بشكل كبير. بالإضافة إلى ذلك، تتيح هذه الأدوات للطلاب الوصول إلى محتوى شامل ومتكامل يلبي احتياجاتهم المختلفة. من ناحية أخرى، يمكن للمعلمين الاستفادة من هذه الأدوات في تصميم أنشطة تفاعلية تسهم في تعزيز الفهم العميق. كما أن الاعتماد على الذكاء الاصطناعي يلعب دورًا محوريًا في توفير وقت المعلم وتقليل الجهد المبذول. في الختام، يجب التأكيد على أن الذكاء الاصطناعي لا يقتصر على كونه أداة تقنية، بل يمثل نهجًا متكاملًا لتطوير العملية التعليمية بشكل مستدام.';
const AD_SAMPLE_EN = 'Artificial intelligence has become a pivotal component of modern education. Moreover, its integration into classrooms provides a comprehensive framework for personalized learning. Furthermore, these tools enable students to navigate complex material with greater confidence and clarity. In addition, educators can leverage AI to design engaging activities that foster critical thinking. It is important to note that this shift underscores a broader transformation in how knowledge is delivered. Overall, AI is not merely a tool but a testament to the evolving landscape of education.';

function adColor(sc) {
  if (sc >= 70) return '#f87171';
  if (sc >= 50) return '#fbbf24';
  if (sc >= 25) return '#6cf3ff';
  return '#4ade80';
}
function adVerdict(sc) {
  if (sc >= 70) return ['إشارات قوية', 'النص فيه إشارات كتير زي اللي بتطلع من الموديلات. لسه مش دليل.'];
  if (sc >= 50) return ['إشارات واضحة', 'فيه إشارات متكررة، وممكن كمان يكون نص بشري منضّف زيادة.'];
  if (sc >= 25) return ['إشارات خفيفة', 'شوية إشارات بس، مش كفاية تحكم.'];
  return ['إشارات ضعيفة', 'مفيش إشارات واضحة من اللي بنقيسها.'];
}

function aiDetect(root) {
  adCSS();
  /* نفس السبب: خريطة الجمل والإشارات مش عمود نتيجة واحد */
  try { root.setAttribute('data-tshell', 'own'); } catch (e) { }
  root.appendChild(el(`<div class="ad">
    <p class="hint ad-intro">الصق أي نص عربي أو إنجليزي، والأداة ترجع لك خريطة جملة جملة: كل جملة ودرجة الثقة فيها والإشارات اللي لقيتها. كل الحساب في متصفحك، مفيش مفتاح ومفيش سيرفر، وبتشتغل أوفلاين.</p>

    <div class="ad-sec">
      <div class="ad-hd"><span class="ad-n">١</span><b>النص</b><span class="ad-tag ad-langtag">—</span></div>
      <textarea class="inp ad-ta" spellcheck="false" placeholder="الصق النص هنا… (عربي أو إنجليزي)"></textarea>
      <div class="ad-acts">
        <button class="btn" type="button" data-ad="sample-ar">مثال عربي</button>
        <button class="btn ghost" type="button" data-ad="sample-en">مثال إنجليزي</button>
        <button class="btn ghost" type="button" data-ad="clear">مسح</button>
      </div>
      <div class="ad-cnt"><span class="ad-c1">0 كلمة</span><span class="ad-c2">0 جملة</span><span>مفيش رفع ملفات ولا حفظ للنص</span></div>
    </div>

    <div class="ad-sec">
      <div class="ad-hd"><span class="ad-n">٢</span><b>الحكم العام</b><span class="ad-tag ad-band">—</span></div>
      <div class="ad-hero">
        <div class="ad-score ad-sc">—<small> / 100</small></div>
        <div class="ad-verdict"><b class="ad-vt">مستني نص</b><span class="ad-vs">الثقة بتتحسب من الإشارات اللي تحت.</span></div>
      </div>
      <div class="ad-bar"><i class="ad-pin"></i></div>
      <div class="ad-scale"><span>إشارات ضعيفة</span><span>متوسط</span><span>قوي</span></div>
      <p class="ad-note ad-capnote"></p>
    </div>

    <div class="ad-sec">
      <div class="ad-hd"><span class="ad-n">٣</span><b>خريطة الجمل</b><span class="ad-tag ad-mtag">—</span></div>
      <div class="ad-map"><div class="ad-empty">لسه مفيش جمل. اكتب أو الصق نص فوق، والخريطة هتترسم هنا جملة جملة.</div></div>
    </div>

    <div class="ad-sec">
      <div class="ad-hd"><span class="ad-n">٤</span><b>الإشارات</b></div>
      <div class="ad-sig"><div class="ad-empty">مفيش قياس لسه.</div></div>
    </div>

    <div class="ad-sec">
      <div class="ad-hd"><span class="ad-n">٥</span><b>أرقام النص</b></div>
      <div class="ad-grid"><div class="ad-empty">مفيش أرقام لسه.</div></div>
    </div>

    <div class="ad-warn"><b>الرقم ده ثقة مش نسبة.</b> يعني قد إيه الإشارات اللي بنقيسها مجتمعة، مش نسبة الكلمات اللي كتبها AI ولا احتمال إن النص آلي. النص البشري ممكن يبان آلي لو اتكتب منضّم، والنص الآلي ممكن يبان بشري لو اتعاد صياغته. الأداة إشارة للمراجعة، مش دليل ولا حكم.<br><b>والعربي أضعف من الإنجليزي:</b> معظم الإشارات اللي بنقيسها (روابط الانتقال الجاهزة والمفردات المتوقعة) اتظبطت على نصوص إنجليزية، فالثقة في العربي مسقوفة عند ${AD_CAP.ar}٪ حتى لو الإشارات كتير.</div>
  </div>`));

  const q = (s) => root.querySelector(s);
  const ta = q('.ad-ta');
  let last = null;

  function paint(res, raw) {
    const words = (raw.match(/[\w\u0600-\u06FF]+/g) || []).length;
    q('.ad-c1').textContent = words.toLocaleString('en-US') + ' كلمة';
    q('.ad-c2').textContent = (res.sents.length || adSplit(raw).length) + ' جملة';
    q('.ad-langtag').textContent = raw.trim() ? (res.lang === 'ar' ? 'عربي' : 'إنجليزي') : '—';

    if (!raw.trim()) {
      q('.ad-sc').innerHTML = '—<small> / 100</small>';
      q('.ad-sc').style.color = 'var(--muted-2)';
      q('.ad-vt').textContent = 'مستني نص';
      q('.ad-vs').textContent = 'الثقة بتتحسب من الإشارات اللي تحت.';
      q('.ad-band').textContent = '—';
      q('.ad-pin').style.left = '100%';
      q('.ad-capnote').textContent = '';
      q('.ad-mtag').textContent = '—';
      q('.ad-map').innerHTML = '<div class="ad-empty">لسه مفيش جمل. اكتب أو الصق نص فوق، والخريطة هتترسم هنا جملة جملة.</div>';
      q('.ad-sig').innerHTML = '<div class="ad-empty">مفيش قياس لسه.</div>';
      q('.ad-grid').innerHTML = '<div class="ad-empty">مفيش أرقام لسه.</div>';
      return;
    }
    if (!res.enough) {
      q('.ad-sc').innerHTML = '—<small> / 100</small>';
      q('.ad-sc').style.color = 'var(--warn)';
      q('.ad-vt').textContent = 'النص قصير';
      q('.ad-vs').textContent = 'محتاج ٤٠ كلمة و٣ جمل على الأقل عشان الإشارات تبقى ليها معنى.';
      q('.ad-band').textContent = 'مش كفاية';
      q('.ad-pin').style.left = '100%';
      q('.ad-capnote').textContent = 'مش بنطلع رقم على نص قصير، لأن أي رقم هنا هيبقى تخمين مش قياس.';
      q('.ad-mtag').textContent = '—';
      q('.ad-map').innerHTML = '<div class="ad-empty">النص قصير، الخريطة محتاجة ٣ جمل على الأقل.</div>';
      q('.ad-sig').innerHTML = '<div class="ad-empty">النص قصير، مفيش إشارات تتقاس.</div>';
      q('.ad-grid').innerHTML = '<div class="ad-empty">النص قصير، مفيش أرقام تتقاس.</div>';
      return;
    }

    const sc = res.conf;
    const col = adColor(sc);
    const v = adVerdict(sc);
    q('.ad-sc').innerHTML = sc + '<small> / 100</small>';
    q('.ad-sc').style.color = col;
    q('.ad-vt').textContent = v[0];
    q('.ad-vs').textContent = v[1];
    q('.ad-band').textContent = res.lang === 'ar' ? 'عربي · سقف ' + res.cap + '٪' : 'إنجليزي · سقف ' + res.cap + '٪';
    q('.ad-pin').style.left = 'calc(' + (100 - sc) + '% - 2px)';
    q('.ad-capnote').textContent = res.lang === 'ar'
      ? 'الثقة في العربي مسقوفة عند ' + res.cap + '٪ لأن معظم الإشارات اتظبطت على نصوص إنجليزية.'
      : 'الثقة في الإنجليزي مسقوفة عند ' + res.cap + '٪ لأن الإشارات إحصائية ومفيش إشارة واحدة قاطعة.';

    q('.ad-mtag').textContent = res.sents.length + ' جملة';
    q('.ad-map').innerHTML = res.sents.map(s => {
      const c = adColor(s.score);
      return '<div class="ad-row"><span class="ad-i">' + (s.i + 1) + '</span><div><div class="ad-s">' + escH(s.s) + '</div>' +
        (s.sigs.length ? '<div class="ad-chips">' + s.sigs.map(x => '<span class="ad-chip">' + escH(x) + '</span>').join('') + '</div>' : '') +
        '</div><span class="ad-sc" style="color:' + c + ';border-color:' + c + '44">' + s.score + '</span></div>';
    }).join('');

    q('.ad-sig').innerHTML = res.signals.map(s => {
      const hitPct = Math.round(s.hit * 100);
      return '<div class="ad-sigrow"><span class="ad-lb">' + escH(s.label) + '</span>' +
        '<span class="ad-sigbar"><i style="width:' + hitPct + '%"></i></span>' +
        '<span class="ad-vl">' + escH(s.val) + '</span></div>';
    }).join('');

    const st = res.stats;
    q('.ad-grid').innerHTML = [
      ['متوسط طول الجملة', st.mean + ' كلمة', ''],
      ['تشتت الأطوال', String(st.burst), 'أقل من 0.3 = جمل متساوية'],
      ['جمل بطول شبه واحد', st.near + '٪', 'جوّا ±٢٠٪ من المتوسط'],
      ['روابط انتقال', st.trans + ' من ' + st.sents, 'في أول الجملة'],
      ['مفردات متوقعة', String(st.vocab), 'من قايمة المتابعة'],
      ['عبارات مكررة', String(st.repCount), st.repTop.length ? 'مثال: ' + st.repTop[0] : 'مفيش تكرار'],
      ['شرطات', String(st.emDash), 'طويلة أو قصيرة'],
      ['تنصيص مطبوع', String(st.curly), 'علامات “ ” ‘ ’']
    ].map(r => '<div class="ad-cell"><b>' + escH(r[1]) + '</b><span>' + escH(r[0]) + (r[2] ? ' · ' + escH(r[2]) : '') + '</span></div>').join('');
  }

  function run() {
    const raw = ta.value;
    const res = adAnalyze(raw);
    last = res;
    paint(res, raw);
  }

  let tm = null;
  ta.addEventListener('input', () => {
    clearTimeout(tm);
    tm = setTimeout(run, 260);
  });
  root.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-ad]');
    if (!b) return;
    const a = b.getAttribute('data-ad');
    if (a === 'sample-ar') ta.value = AD_SAMPLE_AR;
    else if (a === 'sample-en') ta.value = AD_SAMPLE_EN;
    else if (a === 'clear') ta.value = '';
    run();
  });

  run();
  return true;
}

  /* ============================================================
     11) سجل الأدوات — registry
     META فيه عنوان وأيقونة ووصف كل أداة، وBUILDERS بيربط
     معرّف الأداة بالدالة اللي بتبنيها. الصفحة بتقرا من هنا بس.
     ============================================================ */

  const META = {
    calculator: { title: 'حاسبة', icon: '🧮', desc: 'حساب سريع بالكيبورد أو بالضغط' },
    converter:  { title: 'محوّل وحدات', icon: '⇄', desc: 'طول، وزن، مساحة، حجم، بيانات، سرعة، حرارة' },
    cipher:     { title: 'تحويل وشفرات', icon: '🔐', desc: 'Binary، Base64، Morse، قيصر، Vigenère، هاشات وأكتر' },
    percentage: { title: 'النسبة المئوية', icon: '%', desc: 'نسبة من رقم، أو رقم نسبة من رقم، أو تغيّر' },
    datetime:   { title: 'التواريخ والوقت', icon: '📅', desc: 'فرق بين تاريخين، إضافة أيام، حساب العمر' },
    subnet:     { title: 'حاسبة Subnet', icon: '🌐', desc: 'شبكة، بث، قناع، وعدد الأجهزة من IP/CIDR' },
    json:       { title: 'منسّق JSON', icon: '{}', desc: 'تنسيق أو تصغير أو كشف خطأ في JSON' },
    clincalc:   { title: 'حاسبات إكلينيكية', icon: '🩺', desc: 'GFR، BSA، Anion gap، GCS، Apgar، Wells وغيرها، للتعلم فقط' },
    refranges:  { title: 'مراجع قيم التحاليل', icon: '📋', desc: 'مدى القيم الطبيعية للتحاليل الشائعة مع بحث' },
    bmi:        { title: 'حاسبة BMI', icon: '⚖️', desc: 'مؤشر كتلة الجسم، للتعلم فقط' },
    calories:   { title: 'حاسبة السعرات والماكروز', icon: '🔥', desc: 'حرقك اليومي بمعادلة Mifflin-St Jeor، وهدف تنشيف أو تضخيم، وتقسيم بروتين وكارب ودهون بالجرام' },
    water:      { title: 'حاسبة المياه', icon: '💧', desc: 'تقدير تقريبي لاحتياج السوائل' },
    labs:       { title: 'تحويل وحدات التحاليل', icon: '🧪', desc: 'سكر، دهون، كرياتينين وغيرها بين mg/dL و mmol/L' },
    flashcards: { title: 'فلاش كاردز طبية', icon: '🗂️', desc: 'مصطلحات وتشريح وفسيولوجي وأدوية وأمراض وتحاليل وإسعاف' },
    quiz:       { title: 'كويز طبي', icon: '❓', desc: '١٠ أسئلة عشوائية من بنك أسئلة بحسب الموضوع' },
    sites:      { title: 'مواقع تعلم وتجربة', icon: '🔬', desc: 'تشريح 3D ومحاكاة ومعامل افتراضية، مجانية في الغالب' },
    schoolcards: { title: 'فلاش كاردز مدرسية', icon: '🗂️', desc: 'تاريخ البكالوريا وغيره من المواد — حفظ ومراجعة' },
    pwgen: { title: 'مولّد كلمات سر', icon: '🔑', desc: 'كلمات سر عشوائية بـcrypto في المتصفح' },
    pwstrength: { title: 'فاحص قوة الباسورد', icon: '🛡️', desc: 'تقدير الإنتروبي بالبت' },
    regex: { title: 'اختبار Regex', icon: '.*', desc: 'جرب نمط على نص وشوف التطابقات' },
    color: { title: 'أداة الألوان', icon: '🎨', desc: 'HEX وRGB وHSL وCMYK وأسماء ودرجات، مع نسخ' },
    ohm: { title: 'قانون أوم والقدرة', icon: '⚡', desc: 'V وI وR وP، ومقاومات توالي وتوازي' },
    stress: { title: 'الإجهاد وتحويل القوى', icon: '🏗️', desc: 'σ = F/A بوحدات N وkN وkgf وlbf' },
    concrete: { title: 'مساحات وكميات', icon: '📐', desc: 'مساحة وحجم خرسانة مع هالك' },
    vocab: { title: 'بطاقات مفردات', icon: '🗂️', desc: 'تكرار متباعد بنظام Leitner' },
    wordcount: { title: 'عدّاد كلمات', icon: '🔤', desc: 'كلمات وحروف وجمل ووقت قراءة' },
    legaldates: { title: 'المدد والمواعيد', icon: '⚖️', desc: 'تاريخ انتهاء مدة بالأيام أو الشهور أو السنين' },
    marketing: { title: 'مؤشرات التسويق', icon: '📈', desc: 'ROI وROAS وCTR وCPC وCAC' },
    prayer: { title: 'مواقيت الصلاة', icon: '🕌', desc: 'الهيئة المصرية العامة للمساحة، بمعادلات praytimes.org' },
    zakat: { title: 'حاسبة الزكاة', icon: '🪙', desc: 'نصاب 85 جرام ذهب و2.5%' },
    tasbih: { title: 'عدّاد التسبيح', icon: '📿', desc: 'عدّاد بيتحفظ في المتصفح' },
    exposure: { title: 'حاسبة التعريض', icon: '📷', desc: 'EV من الفتحة والغالق وISO' },
    flight: { title: 'مسافة وزمن ووقود', icon: '✈️', desc: 'زمن الطيران وحساب الوقود (للتعلم)' },
    schoolquiz: { title: 'كويز مدرسي', icon: '❓', desc: '١٠ أسئلة عشوائية على منهج البكالوريا حسب المادة والوحدة' },
    gpa: { title: 'حاسبة المعدل GPA', icon: '🎓', desc: 'معدل تراكمي على سلم 4.0 بالساعات' },
    pomodoro: { title: 'مؤقت بومودورو', icon: '🍅', desc: '٢٥ دقيقة شغل و٥ راحة، مع تنبيه' },
    studyplan: { title: 'مولّد جدول مذاكرة', icon: '🗓️', desc: 'وزّع موادك على الأيام والساعات' },
    breakeven: { title: 'نقطة التعادل', icon: '⚖️', desc: 'كام وحدة تبيع عشان تغطي التكاليف' },
    margin: { title: 'هامش الربح', icon: '💹', desc: 'هامش ونسبة زيادة من التكلفة والسعر' },
    projectname: { title: 'مولّد اسم مشروع', icon: '💡', desc: 'اقتراحات أسماء من كلمة أساسية' },
    loan: { title: 'حاسبة التقسيط بالجنيه', icon: '🏦', desc: 'القسط وإجمالي الفوايد وجدول سداد شهر بشهر' },
    qr: { title: 'مولّد QR', icon: '▦', desc: 'كود QR لنص أو لينك، في المتصفح' },
    currency: { title: 'محوّل عملات يدوي', icon: '💱', desc: 'بسعر صرف تدخله بنفسك' },
    titles: { title: 'مولّد عناوين', icon: '✍️', desc: 'عناوين مقترحة لموضوعك' },
    ideas: { title: 'مولّد أفكار مقالات', icon: '🧠', desc: 'زوايا وأفكار للكتابة عن موضوع' },
    sizechart: { title: 'محوّل المقاسات', icon: '👗', desc: 'US وUK وEU ومن قياسات الجسم' },
    fabric: { title: 'حاسبة القماش', icon: '🧵', desc: 'كام متر تحتاج للقطعة حسب المقاس' },
    outfitpalette: { title: 'تنسيق ألوان ملابس', icon: '🎽', desc: 'ألوان بتتلاقى مع لون أساسي' },
    palette: { title: 'مولّد باليت ألوان', icon: '🎨', desc: 'تناغمات لونية من لون واحد' },
    contrast: { title: 'فاحص تباين الألوان', icon: '🌗', desc: 'نسبة التباين على معيار WCAG 2.2' },
    gradient: { title: 'مولّد تدرجات', icon: '🌈', desc: 'تدرج CSS جاهز للنسخ' },
    gramcup: { title: 'جرام ↔ كوب', icon: '🥛', desc: 'تحويل مكونات المطبخ بالوزن' },
    scaler: { title: 'حاسبة مقادير', icon: '🍲', desc: 'كبّر أو صغّر مقادير الوصفة' },
    bodyfat: { title: 'نسبة دهون الجسم', icon: '📏', desc: 'معادلة البحرية الأمريكية بالقياسات' },
    worktimer: { title: 'مؤقت تمارين', icon: '⏱️', desc: 'تمرين وراحة بعدد جولات' },
    tuner: { title: 'نغمات ضبط الجيتار', icon: '🎸', desc: 'الأوتار الستة بالضبط القياسي' },
    metronome: { title: 'ميترونوم', icon: '🥁', desc: 'نبضات منتظمة من ٣٠ لـ٢٤٠ BPM' },
    notes: { title: 'محوّل النوتات', icon: '🎵', desc: 'نوتة ↔ تردد ↔ رقم MIDI' },
    cvmaker: { title: 'صانع سيرة ذاتية', icon: '📄', desc: 'املأ البيانات واطبع CV جاهز' },
    wifipass: { title: 'باسورد Wi-Fi عشوائي', icon: '📶', desc: 'بدون حروف متشابهة، WPA2' },
    age: { title: 'حاسبة العمر', icon: '🎂', desc: 'عمرك بالسنين والشهور والأيام' },
    imgzip: { title: 'ضاغط صور', icon: '🗜️', desc: 'تصغير حجم الصور في المتصفح' },
    sportapp: { title: 'تطبيقات الرياضة', icon: '🏃', desc: 'تتبع التمرين والمسارات والسباحة، بلينكاتها الرسمية' },
    skillsapp: { title: 'تطبيقات المهارات', icon: '🧠', desc: 'ذاكرة ومورس وخرائط وعقد، بلينكاتها الرسمية' }
  };

  Object.assign(META, {
    gradecalc: { title: 'حاسبة الدرجات', icon: '🎯', desc: 'اجمع درجاتك وشوف محتاج كام في الامتحان الجاي' },
    attendance: { title: 'نسبة الحضور والغياب', icon: '🗓️', desc: 'كام غياب فاضل قبل ما توصل للحد' },
    weighted: { title: 'الوزن النسبي', icon: '⚖️', desc: 'الدرجة الموزونة حسب وزن كل تقييم' },
    jwt: { title: 'فاكّ JWT', icon: '🔓', desc: 'اقرأ الهيدر والـpayload وشوف التوكن شغال ولا منتهي' },
    unixtime: { title: 'Unix timestamp', icon: '⏱️', desc: 'تحويل بين timestamp والتاريخ في الاتجاهين' },
    textdiff: { title: 'مقارنة نصين', icon: '🔀', desc: 'فرق على مستوى السطر بين نصين' },
    jsoncsv: { title: 'JSON ↔ CSV', icon: '🔁', desc: 'تحويل في الاتجاهين مع نسخ الناتج' },
    cronexplain: { title: 'شرح cron', icon: '🕒', desc: 'تعبير cron بالعربي مع الجلسات الجاية' },
    tafqeet: { title: 'تفقيط', icon: '💰', desc: 'حوّل الرقم لكلام عربي لحد الملايين' },
    hijri: { title: 'هجري ↔ ميلادي', icon: '🌙', desc: 'تحويل بتقويم أم القرى في الاتجاهين' },
    digits: { title: 'أرقام عربية ↔ إنجليزية', icon: '🔢', desc: 'تحويل ٠١٢٣ ↔ 0123' },
    fuel: { title: 'استهلاك البنزين', icon: '⛽', desc: 'لتر/١٠٠ كم وتكلفة المشوار' }
  });

  Object.assign(META, {
    aesenc: { title: 'تشفير AES بكلمة سر', icon: '🔐', desc: 'شفّر نص بكلمة سر وفكّه في المتصفح' },
    keygen: { title: 'مولّد مفاتيح RSA وECDSA', icon: '🗝️', desc: 'ولّد مفتاح عام وخاص بصيغة PEM' },
    uuidgen: { title: 'UUID و ULID', icon: '🆔', desc: 'معرّفات عشوائية ومرتبة زمنيًا' },
    hashes: { title: 'هاشات و CRC32', icon: '#️⃣', desc: 'SHA-256 وSHA-512 وHMAC وCRC32' },
    curl2fetch: { title: 'curl ↔ fetch', icon: '🌀', desc: 'حوّل أمر curl لكود fetch جاهز' },
    uaparse: { title: 'محلّل User-Agent', icon: '🧭', desc: 'اعرف المتصفح والنظام من نص الـUA' },
    gitignore: { title: '‎.gitignore و README', icon: '📄', desc: 'ملفات بداية المشروع جاهزة' },
    pxrem: { title: 'px ↔ rem', icon: '📐', desc: 'تحويل الوحدات مع مقترح Tailwind' },
    avatarsvg: { title: 'أفاتار حرفي SVG', icon: '👤', desc: 'أفاتار بالحرف الأول بحجم صغير' },
    favicon: { title: 'مولّد favicon', icon: '⭐', desc: 'أيقونة موقع من إيموجي أو حرف' },
    bgsvg: { title: 'نمط خلفية SVG', icon: '🧱', desc: 'شبكة أو نقط أو موجات كـCSS' },
    elecbill: { title: 'حاسبة فاتورة الكهرباء', icon: '💡', desc: 'حساب تصاعدي بشرائح قابلة للتعديل' },
    splitbill: { title: 'تقسيم الفاتورة', icon: '🧾', desc: 'نصيب كل فرد مع الخدمة والإضافات' },
    egunits: { title: 'وحدات مصرية', icon: '📏', desc: 'فدان وقيراط وسهم ومتر مربع' },
    sqlgen: { title: 'مولّد SQL من جدول', icon: '🗄️', desc: 'CREATE TABLE و INSERT من وصف الأعمدة' },
    mockdata: { title: 'بيانات وهمية عربي', icon: '🧪', desc: 'أسماء وأرقام وإيميلات للاختبار' },
    imgbase64: { title: 'صورة → base64', icon: '🖼️', desc: 'حوّل صورة لـdata URI في المتصفح' },
    svgmin: { title: 'ضاغط SVG', icon: '🗜️', desc: 'قلّل حجم ملف SVG من غير تغيير الشكل' },
    pwastarter: { title: 'PWA starter', icon: '📱', desc: 'manifest و service worker جاهزين' },
    shadowgen: { title: 'مولّد ظلال CSS', icon: '🌑', desc: 'ظل مخصص بكود جاهز' },
    glassneon: { title: 'زجاج ونيون CSS', icon: '✨', desc: 'تأثير زجاجي وتوهج بكود جاهز' },
    blobwave: { title: 'موجات و blob', icon: '🌊', desc: 'أشكال SVG زخرفية للخلفيات' },
    studytime: { title: 'توزيع وقت المذاكرة', icon: '📚', desc: 'قسّم ساعاتك على المواد بالأوزان' },
    examtimer: { title: 'مؤقت امتحان', icon: '⏳', desc: 'عدّاد تنازلي بسيط للامتحان' },
    citytime: { title: 'الوقت بين المدن', icon: '🌍', desc: 'حوّل الوقت بين المدن مع التوقيت الصيفي' },
    lottery: { title: 'قرعة عشوائية', icon: '🎲', desc: 'اسحب أسماء أو أرقام من غير تكرار' },
    salarycalc: { title: 'المرتب بيكفي لحد امتى', icon: '💳', desc: 'الفايض وعدد الأيام اللي المرتب يغطيها' },
    savings: { title: 'حاسبة التوفير', icon: '🐖', desc: 'أوصل لمبلغك المستهدف امتى' },
    barcode: { title: 'مولّد Barcode', icon: '▮▯', desc: 'Code128 و EAN-13 مع رقم التحقق' },
    flatbudget: { title: 'حاسبة مصاريف الشقة', icon: '🛋️', desc: 'وزّع ميزانية الشقة على البنود' },
    thanaweya: { title: 'حاسبة مجموع الثانوية', icon: '🎓', desc: 'مجموعك ونسبتك من درجاتك' },
    linkcheck: { title: 'فاحص لينكات الموقع', icon: '🔗', desc: 'شغال ولا مكسور لكل لينك في الموقع' },
    netspeed: { title: 'قياس سرعة النت', icon: '📶', desc: 'قياس تقريبي للسرعة من المتصفح' },
    goldprice: { title: 'حاسبة سعر الدهب بالمصنعية', icon: '💛', desc: 'سعر الجرام والمصنعية والإجمالي' },
    formalemail: { title: 'مولّد إيميل رسمي', icon: '✉️', desc: 'رسالة جاهزة عربي وإنجليزي' },
    cssgen: { title: 'مولّد CSS', icon: '🎛️', desc: 'ظبط الصندوق بالخانات وانسخ الكود' },
    fitr: { title: 'حاسبة زكاة الفطر', icon: '🌙', desc: 'الإجمالي والتوزيع على الأسر' },
    ramadan: { title: 'عدّاد رمضان والعيد', icon: '🌘', desc: 'فاضل كام يوم على رمضان والعيد' },
    eidcard: { title: 'تهنئة العيد باسمك', icon: '🕌', desc: 'بطاقة ١٠٨٠×١٠٨٠ تنزّلها PNG' },
    tripcost: { title: 'حاسبة تكلفة السفر', icon: '🚗', desc: 'بنزين وكارتات وأكل ونصيب الفرد' },
    salarynet: { title: 'المرتب الصافي بعد الخصومات', icon: '💰', desc: 'الصافي بعد الضريبة والتأمينات في مصر' },
    invoice: { title: 'فاتورة / عرض سعر', icon: '🧾', desc: 'فاتورة جاهزة للطباعة أو حفظ PDF' },
    wedding: { title: 'حاسبة تكلفة الفرح', icon: '💍', desc: 'وزّع ميزانية الفرح على البنود' },
    pricing: { title: 'أبيع بكام؟', icon: '🏷️', desc: 'سعر بيع بعد الشحن وعمولة المنصة' },
    mcq: { title: 'أسئلة امتحان من نص', icon: '📝', desc: 'حوّل ملخصك لأسئلة اختيار من متعدد' },
    doom: { title: 'لو غبت كام يوم هسقط؟', icon: '😱', desc: 'عدّاد الغياب بروح دعابة' },
    docxconv: { title: 'محوّل PDF ↔ Word', icon: '📄', desc: 'تحويل نصّي: Word لـPDF وPDF لـWord' },
    nameglyph: { title: 'اسمك بالهيروغليفي والياباني', icon: '🗿', desc: 'تحويل حرفي صوتي للترفيه' },
    caption: { title: 'كابشنات سوشيال', icon: '✍️', desc: '٥ كابشنات بالعامية مع هاشتاجات' },
    whoquiz: { title: 'مين يعرفني أكتر؟', icon: '🧠', desc: 'لعبة أسئلة تتشير كلينك' },
    fuelmonth: { title: 'بنزين العربية في الشهر', icon: '⛽', desc: 'مشاويرك اليومية × أيام الشهر = مصروف البنزين' },
    username: { title: 'مولّد يوزر نيم', icon: '✨', desc: '٢٠ اقتراح للإنستجرام والتيك توك — مش متحقَّق منها' },
    million: { title: 'امتى هبقى مليونير؟', icon: '💸', desc: 'حوش كام في الشهر وشوف الميعاد' },
    appliance: { title: 'الجهاز بياكل كهربا بكام؟', icon: '🔌', desc: 'وات × ساعات × مرات = تكلفة الشهر' },
  wirecalc: { title: 'مقاس السلك والقاطع', icon: '📏', desc: 'واط ← أمبير ← مقطع السلك ← القاطع على ٢٢٠ فولت، بالخطوات والأرقام' },
    walletfee: { title: 'عمولة انستا باي وفودافون كاش', icon: '💳', desc: 'تبعت كام، هيوصله كام بعد العمولة' },
    vat: { title: 'حاسبة ضريبة القيمة المضافة', icon: '🧾', desc: 'قبل الضريبة أو شاملها بالنسبة اللي تكتبها' },
    unitprice: { title: 'أوفر ولا لأ؟', icon: '⚖️', desc: 'قارن سعر الكيلو أو اللتر بين منتجين' },
    bizcard: { title: 'بزنس كارد PDF', icon: '📇', desc: 'كارت باسمك ومعلوماتك للطباعة' },
    sleepcalc: { title: 'حاسبة النوم', icon: '😴', desc: 'تنام امتى عشان تصحى فايق' },
    seomap: { title: 'Sitemap و robots.txt', icon: '🗺️', desc: 'ملفات جاهزة لأصحاب المواقع' },
    salaryworth: { title: 'مرتبك بالدولار والدهب', icon: '💵', desc: 'المرتب بكام دولار وكام جرام دهب وكام كيلو لحمة' }
  });

  META.statlab = { title: 'إحصائي للباحثين', icon: '📊', desc: 'تحليل بيانات البحث: وصف وt وANOVA وارتباط وكاي تربيع وألفا كرونباخ، وتصدير Word وExcel' };

  /* أداة مقاسات البانر والأفاتار — سجل الميتا */
  Object.assign(META, {
    bannersize: { title: 'مقاسات البانر والأفاتار', icon: '📐', desc: 'مقاس جاهز لكل منصة + المنطقة الآمنة + قالب PNG تنزّله' }
  });

  /* ============================================================
     CRM — إدارة العملاء (أداة كاملة في المتصفح)
     عملاء ومصادر · خط حالة (محتمل → تواصل → عرض سعر → عميل → متابعة)
     · آخر تواصل وتذكير · قيمة الصفقة · ملاحظات · تصدير واستيراد JSON.
     التخزين: localStorage بمفتاح واحد، مفيش أي سيرفر.
     ============================================================ */
  function crm(root) {
    const KEY = 'volthub_crm_v1';
    const STATUS = [
      { id: 'lead', label: 'عميل محتمل', color: '#8ba3ad' },
      { id: 'contacted', label: 'تم التواصل', color: '#6cf3ff' },
      { id: 'quote', label: 'عرض سعر', color: '#ffb648' },
      { id: 'client', label: 'عميل', color: '#39e58c' },
      { id: 'follow', label: 'متابعة', color: '#c58bff' }
    ];
    const SOURCES = ['فيسبوك', 'إنستجرام', 'واتساب', 'توصية', 'جوجل', 'معرض', 'أخرى'];

    let db;
    try { db = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { db = []; }
    if (!Array.isArray(db)) db = [];
    db = db.filter(x => x && typeof x === 'object');
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { } };

    const p2 = (n) => String(n).padStart(2, '0');
    const ymd = (d) => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
    const today = () => ymd(new Date());
    const fmtDay = (s) => {
      if (!s) return '—';
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s));
      return m ? (+m[3]) + '/' + (+m[2]) : String(s);
    };
    const money = (n) => Number(n || 0).toLocaleString('en-US');
    const uid = () => 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const statusOf = (id) => STATUS.filter(s => s.id === id)[0] || STATUS[0];

    function ensureCSS() {
      if (document.getElementById('crmCSS')) return;
      const st = document.createElement('style');
      st.id = 'crmCSS';
      st.textContent = [
        '.crm-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:12px}',
        '.crm-st{background:#061014;border:1px solid var(--line);border-radius:10px;padding:9px 11px;min-width:0}',
        '.crm-st b{display:block;font-size:18px;color:var(--accent-2);line-height:1.3}',
        '.crm-st span{font-size:11px;color:var(--muted-2)}',
        '.crm-st.warn b{color:#ffb648}',
        '.crm-card{border:1px solid var(--line);border-radius:12px;background:#081014;padding:11px 13px;margin-bottom:9px}',
        '.crm-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:5px}',
        '.crm-top b{font-size:14px}',
        '.crm-badge{font-size:10.5px;font-weight:700;padding:2px 9px;border-radius:99px;border:1px solid currentColor;color:var(--c,#8ba3ad)}',
        '.crm-meta{font-size:11.5px;color:var(--muted);line-height:1.9;display:flex;gap:10px;flex-wrap:wrap}',
        '.crm-meta i{font-style:normal;color:var(--muted-2)}',
        '.crm-late{color:#ff8fa3}',
        '.crm-notes{font-size:11.5px;color:var(--muted-2);margin:6px 0 0;border-inline-start:2px solid var(--line);padding-inline-start:8px;white-space:pre-wrap}',
        '.crm-acts{display:flex;gap:6px;flex-wrap:wrap;margin-top:9px;align-items:center}',
        '.crm-acts .inp{padding:6px 9px;font-size:12px;flex:0 1 auto}',
        '.crm-mini{font:inherit;font-size:11.5px;padding:6px 10px;border-radius:8px;border:1px solid var(--line);background:transparent;color:var(--muted);cursor:pointer}',
        '.crm-mini:hover{color:var(--text);border-color:var(--line-strong)}',
        '.crm-mini.del:hover{color:#ff8fa3;border-color:rgba(255,77,109,.5)}',
        '.crm-form{border:1px solid var(--line-strong);border-radius:12px;padding:11px 12px;margin-bottom:12px;background:rgba(0,212,232,.04)}',
        '.crm-form h4{margin:0 0 8px;font-size:13px}',
        '.crm-form .inp{font-size:13px;padding:8px 10px}',
        '.crm-empty{text-align:center;color:var(--muted-2);font-size:12px;padding:22px 8px;border:1px dashed var(--line);border-radius:12px}',
        '.crm-lbl{font-size:11px;color:var(--muted-2);display:block;margin-bottom:4px}',
        '@media (max-width:520px){.crm-stats{grid-template-columns:1fr 1fr}.crm-meta{font-size:11px}}'
      ].join('\n');
      document.head.appendChild(st);
    }
    ensureCSS();

    root.appendChild(el(`<div class="crm">
      <div class="crm-stats">
        <div class="crm-st"><b class="s-total">0</b><span>عميل في القايمة</span></div>
        <div class="crm-st"><b class="s-open">0</b><span>قيمة الصفقات المفتوحة (ج)</span></div>
        <div class="crm-st warn"><b class="s-late">0</b><span>تذكيرات متأخرة</span></div>
      </div>
      <div class="field-row">
        <input class="inp crm-q" type="search" placeholder="ابحث بالاسم أو التليفون أو الملاحظة">
        <select class="inp crm-f"><option value="all">كل الحالات</option>${STATUS.map(s => `<option value="${s.id}">${s.label}</option>`).join('')}</select>
      </div>
      <div class="field-row">
        <button class="btn crm-new" type="button">+ عميل جديد</button>
        <button class="btn ghost crm-exp" type="button">تصدير JSON</button>
        <label class="btn ghost crm-imp" style="display:inline-flex;align-items:center;cursor:pointer">استيراد JSON<input class="crm-file" type="file" accept="application/json,.json" hidden></label>
      </div>
      <div class="crm-form" hidden></div>
      <div class="crm-list"></div>
      <p class="hint">كل حاجة محفوظة على جهازك بس (مفيش سيرفر). التصدير بينزّل ملف JSON تقدر تستورد منه على أي جهاز.</p>
    </div>`));

    const q = (s) => root.querySelector(s);
    let editing = null;

    function late(x) {
      return !!(x.remind && x.remind < today() && x.status !== 'client');
    }
    function openValue() {
      return db.filter(x => x.status !== 'client').reduce((n, x) => n + (Number(x.value) || 0), 0);
    }

    function drawStats() {
      q('.s-total').textContent = db.length;
      q('.s-open').textContent = money(openValue());
      q('.s-late').textContent = db.filter(late).length;
    }

    function drawList() {
      const term = String(q('.crm-q').value || '').trim();
      const f = q('.crm-f').value;
      const pool = db.filter(x => f === 'all' || x.status === f);
      /* تطبيع موحّد + احتياطي ق↔ك + رجوع للحرف (js/search-norm.js) */
      const list = (term ? VHNorm.filter(pool, term, x => [x.name, x.phone, x.note, x.source].join(' ')).items : pool).sort((a, b) => {
        const la = late(a) ? 0 : 1, lb = late(b) ? 0 : 1;
        if (la !== lb) return la - lb;
        return (b.touched || '').localeCompare(a.touched || '');
      });

      const box = q('.crm-list');
      if (!list.length) {
        box.innerHTML = '<div class="crm-empty">' + (db.length ? 'مفيش عميل مطابق للفلتر ده.' : 'لسه مفيش عملاء — اضغط «+ عميل جديد» وابدأ.') + '</div>';
        return;
      }
      box.innerHTML = list.map(x => {
        const st = statusOf(x.status);
        return '<article class="crm-card" data-id="' + escH(x.id) + '">'
          + '<div class="crm-top"><b>' + escH(x.name) + '</b>'
          + '<span class="crm-badge" style="--c:' + st.color + '">' + escH(st.label) + '</span></div>'
          + '<div class="crm-meta">'
          + (x.phone ? '<span dir="ltr">' + escH(x.phone) + '</span>' : '')
          + (x.source ? '<span><i>المصدر:</i> ' + escH(x.source) + '</span>' : '')
          + (Number(x.value) ? '<span><i>القيمة:</i> ' + money(x.value) + ' ج</span>' : '')
          + '</div>'
          + '<div class="crm-meta">'
          + '<span><i>آخر تواصل:</i> ' + fmtDay(x.touched) + '</span>'
          + (x.remind ? '<span class="' + (late(x) ? 'crm-late' : '') + '"><i>تذكير:</i> ' + fmtDay(x.remind) + (late(x) ? ' · متأخر' : '') + '</span>' : '<span><i>تذكير:</i> —</span>')
          + '</div>'
          + (x.note ? '<p class="crm-notes">' + escH(x.note) + '</p>' : '')
          + '<div class="crm-acts">'
          + '<select class="inp" data-st>' + STATUS.map(s => '<option value="' + s.id + '"' + (s.id === x.status ? ' selected' : '') + '>' + s.label + '</option>').join('') + '</select>'
          + '<button class="crm-mini" type="button" data-edit>تعديل</button>'
          + '<button class="crm-mini" type="button" data-touch>سجلت تواصل النهارده</button>'
          + '<button class="crm-mini del" type="button" data-del>حذف</button>'
          + '</div></article>';
      }).join('');

      box.querySelectorAll('.crm-card').forEach(card => {
        const id = card.getAttribute('data-id');
        const item = db.filter(x => x.id === id)[0];
        if (!item) return;
        card.querySelector('[data-st]').addEventListener('change', (e) => {
          item.status = e.target.value;
          item.updated = new Date().toISOString();
          save(); drawStats(); drawList();
        });
        card.querySelector('[data-edit]').addEventListener('click', () => openForm(item));
        card.querySelector('[data-del]').addEventListener('click', () => {
          if (!confirm('تحذف «' + item.name + '» من القايمة؟')) return;
          db = db.filter(x => x.id !== id);
          save(); drawStats(); drawList();
        });
        card.querySelector('[data-touch]').addEventListener('click', () => {
          item.touched = today();
          item.updated = new Date().toISOString();
          save(); drawStats(); drawList();
        });
      });
    }

    function openForm(item) {
      editing = item ? item.id : null;
      const f = q('.crm-form');
      const v = item || { name: '', phone: '', source: SOURCES[0], status: 'lead', value: '', touched: today(), remind: '', note: '' };
      f.hidden = false;
      f.innerHTML = '<h4>' + (item ? 'تعديل: ' + escH(item.name) : 'عميل جديد') + '</h4>'
        + '<div class="field-row"><span style="flex:1 1 100%"><span class="crm-lbl">الاسم *</span><input class="inp f-name" value="' + escH(v.name) + '" placeholder="اسم العميل أو الشركة"></span></div>'
        + '<div class="field-row"><span style="flex:1 1 45%"><span class="crm-lbl">التليفون</span><input class="inp f-phone" dir="ltr" value="' + escH(v.phone) + '" placeholder="01xxxxxxxxx"></span>'
        + '<span style="flex:1 1 45%"><span class="crm-lbl">المصدر</span><select class="inp f-source">' + SOURCES.map(s => '<option' + (s === v.source ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></span></div>'
        + '<div class="field-row"><span style="flex:1 1 45%"><span class="crm-lbl">الحالة</span><select class="inp f-status">' + STATUS.map(s => '<option value="' + s.id + '"' + (s.id === v.status ? ' selected' : '') + '>' + s.label + '</option>').join('') + '</select></span>'
        + '<span style="flex:1 1 45%"><span class="crm-lbl">قيمة الصفقة (ج)</span><input class="inp f-value" type="number" min="0" step="any" value="' + (v.value === 0 || v.value ? escH(v.value) : '') + '" placeholder="0"></span></div>'
        + '<div class="field-row"><span style="flex:1 1 45%"><span class="crm-lbl">آخر تواصل</span><input class="inp f-touched" type="date" value="' + escH(v.touched || '') + '"></span>'
        + '<span style="flex:1 1 45%"><span class="crm-lbl">تذكير في</span><input class="inp f-remind" type="date" value="' + escH(v.remind || '') + '"></span></div>'
        + '<div class="field-row"><span style="flex:1 1 100%"><span class="crm-lbl">ملاحظات</span><textarea class="inp f-note" rows="2" placeholder="اتكلمتوا على إيه؟ الخطوة الجاية؟">' + escH(v.note || '') + '</textarea></span></div>'
        + '<div class="field-row" style="margin-bottom:0"><button class="btn f-save" type="button">' + (item ? 'احفظ التعديل' : 'أضف العميل') + '</button>'
        + '<button class="btn ghost f-cancel" type="button">إلغاء</button></div>';

      q('.f-name').focus();
      q('.f-cancel').addEventListener('click', () => { f.hidden = true; f.innerHTML = ''; editing = null; });
      q('.f-save').addEventListener('click', () => {
        const name = q('.f-name').value.trim();
        if (!name) { q('.f-name').focus(); q('.f-name').style.borderColor = '#ff8fa3'; return; }
        const rec = {
          name: name,
          phone: q('.f-phone').value.trim(),
          source: q('.f-source').value,
          status: q('.f-status').value,
          value: Number(q('.f-value').value) || 0,
          touched: q('.f-touched').value || '',
          remind: q('.f-remind').value || '',
          note: q('.f-note').value.trim(),
          updated: new Date().toISOString()
        };
        if (editing) {
          const cur = db.filter(x => x.id === editing)[0];
          if (cur) Object.assign(cur, rec);
        } else {
          rec.id = uid();
          rec.created = new Date().toISOString();
          db.unshift(rec);
        }
        save();
        f.hidden = true; f.innerHTML = ''; editing = null;
        drawStats(); drawList();
      });
    }

    q('.crm-new').addEventListener('click', () => openForm(null));
    q('.crm-q').addEventListener('input', drawList);
    q('.crm-f').addEventListener('change', drawList);

    q('.crm-exp').addEventListener('click', () => {
      const payload = { app: 'VoltHub', kind: 'crm-backup', version: 1, exportedAt: new Date().toISOString(), clients: db };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'volthub-crm-' + today() + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    });

    q('.crm-file').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      const rd = new FileReader();
      rd.onload = () => {
        let data = null;
        try { data = JSON.parse(String(rd.result)); } catch (err) { alert('الملف مش JSON صالح.'); return; }
        const arr = Array.isArray(data) ? data : (data && Array.isArray(data.clients) ? data.clients : null);
        if (!arr) { alert('الملف مش نسخة عملاء من الأداة دي.'); return; }
        const clean = arr.filter(x => x && typeof x === 'object' && x.name).map(x => ({
          id: x.id || uid(), name: String(x.name).slice(0, 120), phone: String(x.phone || ''), source: String(x.source || ''),
          status: STATUS.some(s => s.id === x.status) ? x.status : 'lead', value: Number(x.value) || 0,
          touched: String(x.touched || ''), remind: String(x.remind || ''), note: String(x.note || ''),
          created: x.created || '', updated: x.updated || ''
        }));
        if (!clean.length) { alert('مفيش عملاء في الملف.'); return; }
        if (!confirm('هيتم استبدال القايمة الحالية (' + db.length + ' عميل) باللي في الملف (' + clean.length + ' عميل). تكمل؟')) return;
        db = clean;
        save(); drawStats(); drawList();
      };
      rd.readAsText(file);
    });

    drawStats();
    drawList();
  }

  META.crm = {
    title: 'إدارة العملاء CRM',
    icon: '🤝',
    desc: 'عملاء ومصادر وحالة كل صفقة وتذكيرات وقيمة — وتصدير/استيراد JSON'
  };

  META.aimeter = {
    title: 'عدّاد استهلاك الـAI',
    icon: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M4.2 17.5a8.6 8.6 0 1 1 15.6 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M12 14.2l3.9-3.9" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="12" cy="14.6" r="1.6" fill="currentColor"/></svg>',
    desc: 'طلباتك وتوكنزك على مفتاح Gemini مقابل حدود الفري تير، مع عدّاد تنازلي لإعادة الضبط'
  };
  META.aidetector = {
    title: 'كاشف نسبة الـAI',
    icon: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M5 3.8h7.5l3.5 3.5v6.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.2 3.9v3.6h3.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M5 7.5v12.7h6.2M8 11h4.4M8 14h3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="15.6" cy="15.4" r="3.2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M18 17.9l2.3 2.3" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    desc: 'خريطة جملة جملة بدرجة ثقة والإشارات اللي لقيتها — في المتصفح وبأوفلاين'
  };

  const BUILDERS = { clincalc, refranges, bmi, calories, water, labs, flashcards, quiz, sites, sportapp, skillsapp, calculator, converter, percentage, datetime, subnet, json: jsonTool, cipher: cipherTool, schoolcards, schoolquiz, pwgen, pwstrength, regex: regexTool, color: colorTool, ohm, stress: stressTool, concrete: concreteTool, vocab, wordcount, legaldates, marketing, prayer, zakat, tasbih, exposure, flight, gpa, pomodoro, studyplan, breakeven, margin, projectname, loan, qr, currency, titles, ideas, sizechart, fabric, outfitpalette, palette, contrast, gradient, gramcup, scaler, bodyfat, worktimer, tuner, metronome, notes, cvmaker, wifipass, age };

  Object.assign(BUILDERS, { gradecalc, attendance, weighted, jwt, unixtime, textdiff, jsoncsv, cronexplain, tafqeet, hijri, digits, fuel, aesenc, keygen, uuidgen, hashes, curl2fetch, uaparse, gitignore, pxrem, avatarsvg, favicon, bgsvg, elecbill, splitbill, egunits, sqlgen, mockdata, imgbase64, svgmin, pwastarter, shadowgen, glassneon, blobwave, studytime, examtimer, citytime, lottery, salarycalc, savings, barcode, flatbudget, thanaweya, linkcheck, netspeed, imgzip: imgzip2, goldprice, formalemail, cssgen, fitr, ramadan, eidcard, tripcost, salarynet, invoice, wedding, pricing, mcq, doom, docxconv, nameglyph, caption, whoquiz, fuelmonth, username, million, appliance, walletfee, vat, unitprice, bizcard, sleepcalc, seomap, salaryworth, bannersize, wirecalc });


  Object.assign(BUILDERS, { statlab });
  Object.assign(BUILDERS, { crm });

  /* ============================================================
     أدوات خارجية (بتفتح على موقع الشركة) — بتتسجّل في الكتالوج
     عشان تقدر تتربط بمجال زي أي أداة تانية.
     ============================================================ */
  const EXT_TOOLS = {
    hubspot_crm: { title: 'HubSpot CRM', icon: '🧲', desc: 'جهات اتصال وصفقات وقوالب بريد ومتابعة — بحساب مجاني',
      url: 'https://www.hubspot.com/products/crm',
      note: 'أفضل بداية مجانية: جهات اتصال وصفقات وقوالب بريد ومتابعة، بحساب مجاني.' },
    zoho_crm: { title: 'Zoho CRM', icon: '🧩', desc: 'نظام كامل للشركات الصغيرة بنسخة مجانية محدودة',
      url: 'https://www.zoho.com/crm/',
      note: 'أرخص نظام كامل للشركات الصغيرة، وفيه نسخة مجانية محدودة.' },
    salesforce: { title: 'Salesforce', icon: '☁️', desc: 'الأقوى والأكثر تخصيصًا — للشركات اللي بتكبر',
      url: 'https://www.salesforce.com/',
      note: 'الأقوى والأكثر تخصيصًا (والأغلى) — مناسب للشركات اللي بتكبر.' },
    pipedrive: { title: 'Pipedrive', icon: '🔀', desc: 'أبسط نظام قمع بيعي بصري',
      url: 'https://www.pipedrive.com/',
      note: 'أبسط نظام قمع بيعي بصري، سهل على الفريق الصغير.' },
    notion_crm: { title: 'Notion (قاعدة عملاء)', icon: '📓', desc: 'قاعدة عملاء بسيطة على Notion',
      url: 'https://www.notion.so/templates/category/crm',
      note: 'لو مش عايز نظام كامل: قاعدة عملاء بسيطة على Notion بقوالب جاهزة.' }
  };

  function extTool(root, id) {
    const m = EXT_TOOLS[id];
    if (!m) return;
    root.appendChild(el(`<div>
      <div class="out" style="font-family:var(--font-ar);font-size:13px;line-height:1.9">${escH(m.note)}</div>
      <div class="field-row" style="margin-top:10px"><a class="btn" href="${escH(m.url)}" target="_blank" rel="noopener noreferrer">افتح ${escH(m.title)} ←</a></div>
      <p class="hint">أداة خارجية بتفتح على موقع الشركة — حسابك وبياناتك هناك، مش محفوظة على الجهاز ده.</p>
    </div>`));
  }
  Object.keys(EXT_TOOLS).forEach(function (id) {
    META[id] = { title: EXT_TOOLS[id].title, icon: EXT_TOOLS[id].icon, desc: EXT_TOOLS[id].desc };
    BUILDERS[id] = function (root) { extTool(root, id); };
  });

  /* ============================================================
     أداة التشريح التفاعلية — anatomy
     الكود نفسه في js/anatomy.js (بيتحمّل من index.html ومن
     tools-frame). لو الأداة اتفتحت قبل ما الملف يوصل، بنحمّله هنا.
     ============================================================ */
  META.anatomy = {
    title: 'التشريح التفاعلي',
    icon: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><circle cx="12" cy="4.6" r="2.4" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12 7.4v6.2M12 13.6l-3.6 6.2M12 13.6l3.6 6.2M7.6 10.4h8.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="12" cy="13.6" r="1.5" fill="currentColor"/></svg>',
    desc: 'هيكل وعضلات وأعضاء وأعصاب وشرايين وأوردة كطبقات تتشغّل وتتقفل، وبطاقة لكل عضو باسمه ووظيفته'
  };
  BUILDERS.anatomy = function (root) {
    function run() {
      if (window.VH_ANATOMY) { window.VH_ANATOMY.mount(root, {}); return; }
      root.innerHTML = '<p style="color:#ffb4b4;font-size:13px">مش قادر أحمّل أداة التشريح — اتأكد من النت وجرب تاني.</p>';
    }
    if (window.VH_ANATOMY) { run(); return; }
    var sc = document.createElement('script');
    sc.src = '/js/anatomy.js';
    sc.onload = run;
    sc.onerror = run;
    document.head.appendChild(sc);
  };


  Object.assign(BUILDERS, { aimeter: aiMeter, aidetector: aiDetect });

  window.VOLTHUB_TOOLS = {
    meta: META,
    mount(id, root) {
      const fn = BUILDERS[id];
      if (!fn) return false;
      fn(root);
      return true;
    }
  };
})();
