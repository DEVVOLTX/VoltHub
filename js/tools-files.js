/* ============================================================
   VoltHub — tools-files.js
   أدوات الملفات: صور ← PDF، دمج PDF، ضغط PDF، تقسيم PDF،
   PDF ← صور، ZIP ضغط وفك، YAML/.env ↔ JSON، منسّق SQL.

   كل حاجة بتشتغل في المتصفح: مفيش سيرفر، مفيش رفع لأي مكان.
   المكتبات (pdf-lib / pdf.js / fflate / js-yaml) بتتحمّل وقت فتح
   الأداة أول مرة بس، وبتتكاش بعد كده.
   ============================================================ */
(function () {
  'use strict';

  var T = window.VOLTHUB_TOOLS;
  if (!T || !T.meta || typeof T.mount !== 'function') return;

  /* ============================================================
     ١) مساعدات
     ============================================================ */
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
  function fmtBytes(n) {
    if (!n && n !== 0) return '—';
    if (n < 1024) return n + ' بايت';
    if (n < 1048576) return (n / 1024).toFixed(1) + ' كيلو';
    return (n / 1048576).toFixed(2) + ' ميجا';
  }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }

  var toastTimer = null;
  function toast(msg) {
    var t = document.querySelector('.ft-toast');
    if (!t) { t = document.createElement('div'); t.className = 'ft-toast'; document.body.appendChild(t); }
    t.textContent = msg;
    requestAnimationFrame(function () { t.classList.add('on'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('on'); }, 2400);
  }

  function download(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }

  function readBytes(file) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () { res(new Uint8Array(fr.result)); };
      fr.onerror = function () { rej(new Error('مش قادر أقرا الملف')); };
      fr.readAsArrayBuffer(file);
    });
  }

  /* ============================================================
     ٢) تحميل المكتبات عند الحاجة (lazy)
     ============================================================ */
  var LIB = {};
  function loadScript(url) {
    if (LIB[url]) return LIB[url];
    LIB[url] = new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = url;
      s.async = true;
      s.onload = function () { res(true); };
      s.onerror = function () { delete LIB[url]; rej(new Error('مش قادر أحمّل المكتبة — اتأكد من النت وجرب تاني')); };
      document.head.appendChild(s);
    });
    return LIB[url];
  }
  var CDN = {
    pdflib: '/libs/pdf-lib.min.js',
    pdfjs: '/libs/pdf.min.js',
    pdfjsWorker: '/libs/pdf.worker.min.js',
    fflate: '/libs/fflate.min.js',
    yaml: '/libs/js-yaml.min.js'
  };
  function ensurePdfLib() {
    return loadScript(CDN.pdflib).then(function () {
      if (!window.PDFLib) throw new Error('مكتبة PDF مش اتحمّلت');
      return window.PDFLib;
    });
  }
  function ensurePdfJs() {
    return loadScript(CDN.pdfjs).then(function () {
      if (!window.pdfjsLib) throw new Error('قارئ PDF مش اتحمّل');
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = CDN.pdfjsWorker;
      return window.pdfjsLib;
    });
  }
  function ensureFflate() {
    return loadScript(CDN.fflate).then(function () {
      if (!window.fflate) throw new Error('مكتبة ZIP مش اتحمّلت');
      return window.fflate;
    });
  }
  function ensureYaml() {
    return loadScript(CDN.yaml).then(function () {
      if (!window.jsyaml) throw new Error('مكتبة YAML مش اتحمّلت');
      return window.jsyaml;
    });
  }

  /* ============================================================
     ٣) ستايل الأدوات (بيتحقن مرة واحدة)
     ============================================================ */
  function ensureCSS() {
    if (document.getElementById('ftCSS')) return;
    var css = '' +
      '.ft{display:grid;gap:12px;font-family:inherit}' +
      '.ft-drop{border:1.5px dashed rgba(168,85,247,.45);border-radius:16px;padding:22px 16px;text-align:center;background:rgba(124,58,237,.08);cursor:pointer;transition:.18s}' +
      '.ft-drop:hover,.ft-drop.over{background:rgba(124,58,237,.18);border-color:#a855f7}' +
      '.ft-drop b{display:block;font-size:.95rem;margin-bottom:4px}' +
      '.ft-drop span{font-size:.78rem;opacity:.7}' +
      '.ft-card{background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.1);border-radius:14px;padding:12px}' +
      '.ft-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}' +
      '.ft-lab{font-size:.78rem;opacity:.75;margin-bottom:6px;display:block}' +
      '.ft-in,.ft-sel{font:inherit;font-size:.85rem;padding:9px 12px;border-radius:11px;border:1px solid rgba(255,255,255,.16);background:rgba(0,0,0,.28);color:inherit;min-width:0}' +
      '.ft-in{width:100%}' +
      '.ft-ta{width:100%;min-height:150px;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.82rem;line-height:1.7;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:rgba(0,0,0,.3);color:inherit;resize:vertical}' +
      '.ft-btn{font:inherit;font-size:.86rem;font-weight:700;padding:10px 18px;border-radius:12px;border:0;cursor:pointer;background:linear-gradient(135deg,#7c3aed,#a855f7);color:#fff}' +
      '.ft-btn[disabled]{opacity:.5;cursor:default}' +
      '.ft-btn.ghost{background:transparent;border:1px solid rgba(255,255,255,.2);color:inherit;font-weight:600}' +
      '.ft-btn.sm{font-size:.78rem;padding:7px 12px}' +
      '.ft-list{display:grid;gap:7px}' +
      '.ft-item{display:flex;align-items:center;gap:9px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);border-radius:11px;padding:8px 10px;font-size:.8rem}' +
      '.ft-item .nm{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      '.ft-item .sz{opacity:.6;font-size:.72rem;white-space:nowrap}' +
      '.ft-item img{width:34px;height:34px;object-fit:cover;border-radius:7px;flex:none}' +
      '.ft-x{background:transparent;border:0;color:#ff8b8b;cursor:pointer;font-size:1rem;padding:2px 5px}' +
      '.ft-msg{font-size:.8rem;line-height:1.7;padding:9px 12px;border-radius:11px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1)}' +
      '.ft-msg.err{background:rgba(255,80,80,.1);border-color:rgba(255,80,80,.3);color:#ffb4b4}' +
      '.ft-msg.ok{background:rgba(60,220,140,.1);border-color:rgba(60,220,140,.3);color:#8ef0bd}' +
      '.ft-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px}' +
      '.ft-grid figure{margin:0;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);border-radius:10px;padding:6px;text-align:center}' +
      '.ft-grid img,.ft-grid canvas{width:100%;height:auto;border-radius:6px;display:block;background:#fff}' +
      '.ft-grid figcaption{font-size:.68rem;opacity:.7;margin-top:5px}' +
      '.ft-spin{display:inline-block;width:14px;height:14px;border:2px solid rgba(255,255,255,.3);border-top-color:#fff;border-radius:50%;animation:ftspin .7s linear infinite;vertical-align:-2px;margin-inline-end:7px}' +
      '@keyframes ftspin{to{transform:rotate(360deg)}}' +
      '.ft-toast{position:fixed;inset-inline:0;bottom:22px;margin:auto;width:max-content;max-width:88vw;background:#1b1230;color:#fff;border:1px solid rgba(168,85,247,.5);padding:10px 18px;border-radius:99px;font-size:.82rem;opacity:0;transform:translateY(8px);transition:.22s;pointer-events:none;z-index:9999}' +
      '.ft-toast.on{opacity:1;transform:none}' +
      '.ft-chk{display:flex;gap:8px;align-items:center;font-size:.8rem;opacity:.85}' +
      '.ft-hint{font-size:.74rem;opacity:.6;line-height:1.7}' +
      '.ft-kv{display:flex;justify-content:space-between;font-size:.8rem;padding:4px 0;border-bottom:1px solid rgba(255,255,255,.07)}' +
      '.ft-kv b{font-weight:700}';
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
     ٤) صور ← PDF   (id: img2pdf)
     ============================================================ */
  var PAGE = {
    a4: [595.28, 841.89],
    a5: [419.53, 595.28],
    letter: [612, 792]
  };

  function img2pdfTool(root) {
    var box = shell(root,
      '<div class="ft-drop" data-drop><b>اختار صور أو اسحبها هنا</b><span>JPG أو PNG — الترتيب اللي تحت هو ترتيب الصفحات</span><input type="file" accept="image/*" multiple hidden data-in></div>' +
      '<div class="ft-list" data-list></div>' +
      '<div class="ft-card"><div class="ft-row">' +
        '<label class="ft-lab" style="margin:0">مقاس الصفحة</label>' +
        '<select class="ft-sel" data-size><option value="a4">A4</option><option value="a5">A5</option><option value="letter">Letter</option><option value="fit">على مقاس الصورة</option></select>' +
        '<label class="ft-lab" style="margin:0">الهامش</label>' +
        '<select class="ft-sel" data-margin><option value="0">بدون</option><option value="18">صغير</option><option value="36">كبير</option></select>' +
      '</div></div>' +
      '<div class="ft-row"><button class="ft-btn" data-go disabled>اعمل PDF</button><span class="ft-hint" data-info></span></div>'
    );

    var drop = box.querySelector('[data-drop]');
    var input = box.querySelector('[data-in]');
    var list = box.querySelector('[data-list]');
    var go = box.querySelector('[data-go]');
    var info = box.querySelector('[data-info]');
    var items = [];

    function render() {
      list.innerHTML = items.map(function (it, i) {
        return '<div class="ft-item"><img src="' + it.thumb + '" alt=""><span class="nm">' + esc(it.name) + '</span>' +
          '<span class="sz">' + fmtBytes(it.size) + '</span>' +
          '<button class="ft-x" data-up="' + i + '" title="فوق">↑</button>' +
          '<button class="ft-x" data-del="' + i + '" title="شيل">✕</button></div>';
      }).join('');
      go.disabled = !items.length;
      info.textContent = items.length ? ar(items.length) + ' صورة' : '';
    }

    function add(files) {
      var arr = Array.prototype.slice.call(files).filter(function (f) { return /^image\//.test(f.type) || /\.(jpe?g|png)$/i.test(f.name); });
      if (!arr.length) return toast('الملفات دي مش صور JPG أو PNG');
      arr.forEach(function (f) {
        var it = { file: f, name: f.name || 'صورة', size: f.size, thumb: URL.createObjectURL(f) };
        items.push(it);
      });
      render();
    }

    drop.addEventListener('click', function () { input.click(); });
    input.addEventListener('change', function () { add(input.files); input.value = ''; });
    ['dragenter', 'dragover'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); });
    });
    drop.addEventListener('drop', function (e) { if (e.dataTransfer && e.dataTransfer.files) add(e.dataTransfer.files); });

    list.addEventListener('click', function (e) {
      var up = e.target.getAttribute && e.target.getAttribute('data-up');
      var del = e.target.getAttribute && e.target.getAttribute('data-del');
      if (up !== null && up !== undefined) {
        var i = +up;
        if (i > 0) { var t = items[i - 1]; items[i - 1] = items[i]; items[i] = t; render(); }
      } else if (del !== null && del !== undefined) {
        items.splice(+del, 1); render();
      }
    });

    go.addEventListener('click', async function () {
      if (!items.length) return;
      go.disabled = true;
      go.innerHTML = '<span class="ft-spin"></span>بيتجهّز…';
      try {
        var PDFLib = await ensurePdfLib();
        var doc = await PDFLib.PDFDocument.create();
        var sizeKey = box.querySelector('[data-size]').value;
        var margin = +box.querySelector('[data-margin]').value;

        for (var i = 0; i < items.length; i++) {
          var bytes = await readBytes(items[i].file);
          var isJpg = bytes[0] === 0xFF && bytes[1] === 0xD8;
          var img = isJpg ? await doc.embedJpg(bytes) : await doc.embedPng(bytes);
          var pw, ph;
          if (sizeKey === 'fit') { pw = img.width + margin * 2; ph = img.height + margin * 2; }
          else { pw = PAGE[sizeKey][0]; ph = PAGE[sizeKey][1]; }
          var page = doc.addPage([pw, ph]);
          var maxW = pw - margin * 2, maxH = ph - margin * 2;
          var scale = Math.min(maxW / img.width, maxH / img.height);
          var w = img.width * scale, h = img.height * scale;
          page.drawImage(img, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
        }
        var out = await doc.save();
        download(new Blob([out], { type: 'application/pdf' }), 'volthub-images.pdf');
        toast('الـPDF جاهز');
      } catch (e) {
        fail(box, e);
      } finally {
        go.disabled = false;
        go.textContent = 'اعمل PDF';
      }
    });
  }

  /* ============================================================
     ٥) دمج PDF   (id: pdfmerge)
     ============================================================ */
  function pdfmergeTool(root) {
    var box = shell(root,
      '<div class="ft-drop" data-drop><b>اختار ملفات PDF أو اسحبها هنا</b><span>الترتيب اللي تحت هو ترتيب الدمج</span><input type="file" accept="application/pdf,.pdf" multiple hidden data-in></div>' +
      '<div class="ft-list" data-list></div>' +
      '<div class="ft-row"><button class="ft-btn" data-go disabled>ادمج</button><span class="ft-hint" data-info></span></div>'
    );
    var drop = box.querySelector('[data-drop]');
    var input = box.querySelector('[data-in]');
    var list = box.querySelector('[data-list]');
    var go = box.querySelector('[data-go]');
    var info = box.querySelector('[data-info]');
    var items = [];

    function render() {
      list.innerHTML = items.map(function (it, i) {
        return '<div class="ft-item"><span class="nm">' + esc(it.name) + '</span>' +
          '<span class="sz">' + (it.pages ? ar(it.pages) + ' صفحة' : '…') + ' · ' + fmtBytes(it.size) + '</span>' +
          '<button class="ft-x" data-up="' + i + '" title="فوق">↑</button>' +
          '<button class="ft-x" data-del="' + i + '" title="شيل">✕</button></div>';
      }).join('');
      go.disabled = items.length < 2;
      var total = items.reduce(function (a, b) { return a + (b.pages || 0); }, 0);
      info.textContent = items.length ? ar(items.length) + ' ملف · ' + ar(total) + ' صفحة' : '';
    }

    async function add(files) {
      var arr = Array.prototype.slice.call(files).filter(function (f) { return /pdf$/i.test(f.name) || f.type === 'application/pdf'; });
      if (!arr.length) return toast('محتاج ملفات PDF');
      for (var i = 0; i < arr.length; i++) {
        var f = arr[i];
        var it = { file: f, name: f.name, size: f.size, pages: 0 };
        items.push(it);
        render();
        try {
          var PDFLib = await ensurePdfLib();
          var d = await PDFLib.PDFDocument.load(await readBytes(f), { ignoreEncryption: true });
          it.pages = d.getPageCount();
        } catch (e) { it.pages = 0; }
        render();
      }
    }

    drop.addEventListener('click', function () { input.click(); });
    input.addEventListener('change', function () { add(input.files); input.value = ''; });
    ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); }); });
    drop.addEventListener('drop', function (e) { if (e.dataTransfer && e.dataTransfer.files) add(e.dataTransfer.files); });

    list.addEventListener('click', function (e) {
      var up = e.target.getAttribute && e.target.getAttribute('data-up');
      var del = e.target.getAttribute && e.target.getAttribute('data-del');
      if (up) { var i = +up; if (i > 0) { var t = items[i - 1]; items[i - 1] = items[i]; items[i] = t; render(); } }
      else if (del) { items.splice(+del, 1); render(); }
    });

    go.addEventListener('click', async function () {
      go.disabled = true;
      go.innerHTML = '<span class="ft-spin"></span>بيدمج…';
      try {
        var PDFLib = await ensurePdfLib();
        var out = await PDFLib.PDFDocument.create();
        for (var i = 0; i < items.length; i++) {
          var src = await PDFLib.PDFDocument.load(await readBytes(items[i].file), { ignoreEncryption: true });
          var pages = await out.copyPages(src, src.getPageIndices());
          pages.forEach(function (p) { out.addPage(p); });
        }
        var bytes = await out.save();
        download(new Blob([bytes], { type: 'application/pdf' }), 'volthub-merged.pdf');
        toast('اتدمجوا في ملف واحد');
      } catch (e) { fail(box, e); }
      finally { go.disabled = false; go.textContent = 'ادمج'; }
    });
  }

  /* ============================================================
     ٦) تقسيم PDF   (id: pdfsplit)
     ============================================================ */
  function parseRanges(str, max) {
    var out = [];
    String(str).split(/[,،\s]+/).forEach(function (part) {
      if (!part) return;
      var m = part.match(/^(\d+)\s*(?:[-–]\s*(\d+))?$/);
      if (!m) return;
      var a = +m[1], b = m[2] ? +m[2] : a;
      if (a > b) { var t = a; a = b; b = t; }
      for (var i = Math.max(1, a); i <= Math.min(max, b); i++) if (out.indexOf(i - 1) === -1) out.push(i - 1);
    });
    return out;
  }

  function pdfsplitTool(root) {
    var box = shell(root,
      '<div class="ft-drop" data-drop><b>اختار ملف PDF</b><span>هتقدر تستخرج صفحات معينة أو تقسّمه صفحة صفحة</span><input type="file" accept="application/pdf,.pdf" hidden data-in></div>' +
      '<div class="ft-msg" data-file hidden></div>' +
      '<div class="ft-card"><label class="ft-lab">الصفحات (مثال: 1-3, 7, 10)</label><input class="ft-in" data-range placeholder="1-3, 7, 10"></div>' +
      '<div class="ft-row"><button class="ft-btn" data-extract disabled>استخرج في PDF</button><button class="ft-btn ghost" data-each disabled>كل صفحة لوحدها (ZIP)</button></div>' +
      '<div class="ft-hint">الملف بيتم قراءته على جهازك، مفيش حاجة بتترفع.</div>'
    );
    var drop = box.querySelector('[data-drop]');
    var input = box.querySelector('[data-in]');
    var fileBox = box.querySelector('[data-file]');
    var range = box.querySelector('[data-range]');
    var btnE = box.querySelector('[data-extract]');
    var btnA = box.querySelector('[data-each]');
    var cur = null, pages = 0;

    async function pick(files) {
      var f = files && files[0];
      if (!f) return;
      if (!/pdf$/i.test(f.name) && f.type !== 'application/pdf') return toast('ده مش PDF');
      try {
        var PDFLib = await ensurePdfLib();
        var bytes = await readBytes(f);
        var doc = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true });
        cur = { name: f.name, bytes: bytes };
        pages = doc.getPageCount();
        fileBox.hidden = false;
        fileBox.textContent = esc(f.name) + ' · ' + ar(pages) + ' صفحة · ' + fmtBytes(f.size);
        range.value = '1-' + pages;
        btnE.disabled = false; btnA.disabled = false;
      } catch (e) { fail(box, e); }
    }

    drop.addEventListener('click', function () { input.click(); });
    input.addEventListener('change', function () { pick(input.files); input.value = ''; });

    btnE.addEventListener('click', async function () {
      if (!cur) return;
      var idx = parseRanges(range.value, pages);
      if (!idx.length) return toast('اكتب أرقام صفحات صحيحة');
      btnE.disabled = true;
      btnE.innerHTML = '<span class="ft-spin"></span>بيتجهّز…';
      try {
        var PDFLib = await ensurePdfLib();
        var src = await PDFLib.PDFDocument.load(cur.bytes, { ignoreEncryption: true });
        var out = await PDFLib.PDFDocument.create();
        var copied = await out.copyPages(src, idx);
        copied.forEach(function (p) { out.addPage(p); });
        download(new Blob([await out.save()], { type: 'application/pdf' }), 'volthub-pages.pdf');
        toast('اتعمل ' + ar(idx.length) + ' صفحة');
      } catch (e) { fail(box, e); }
      finally { btnE.disabled = false; btnE.textContent = 'استخرج في PDF'; }
    });

    btnA.addEventListener('click', async function () {
      if (!cur) return;
      btnA.disabled = true;
      btnA.innerHTML = '<span class="ft-spin"></span>بيقسّم…';
      try {
        var PDFLib = await ensurePdfLib();
        var ff = await ensureFflate();
        var src = await PDFLib.PDFDocument.load(cur.bytes, { ignoreEncryption: true });
        var files = {};
        for (var i = 0; i < pages; i++) {
          var one = await PDFLib.PDFDocument.create();
          var c = await one.copyPages(src, [i]);
          one.addPage(c[0]);
          files['page-' + (i + 1) + '.pdf'] = await one.save();
        }
        var zip = ff.zipSync(files, { level: 6 });
        download(new Blob([zip], { type: 'application/zip' }), 'volthub-pages.zip');
        toast('اتقسم لـ' + ar(pages) + ' ملف');
      } catch (e) { fail(box, e); }
      finally { btnA.disabled = false; btnA.textContent = 'كل صفحة لوحدها (ZIP)'; }
    });
  }
  /* ============================================================
     ٧) PDF ← صور   (id: pdf2img)
     ============================================================ */
  function pdf2imgTool(root) {
    var box = shell(root,
      '<div class="ft-drop" data-drop><b>اختار ملف PDF</b><span>كل صفحة تتحول صورة PNG أو JPG</span><input type="file" accept="application/pdf,.pdf" hidden data-in></div>' +
      '<div class="ft-card"><div class="ft-row">' +
        '<label class="ft-lab" style="margin:0">الدقة</label>' +
        '<select class="ft-sel" data-dpi><option value="96">عادية (96)</option><option value="150" selected>واضحة (150)</option><option value="200">عالية (200)</option></select>' +
        '<label class="ft-lab" style="margin:0">الصيغة</label>' +
        '<select class="ft-sel" data-fmt><option value="png">PNG</option><option value="jpeg">JPG</option></select>' +
      '</div></div>' +
      '<div class="ft-row"><button class="ft-btn" data-go disabled>حوّل لصور</button><button class="ft-btn ghost" data-zip disabled>نزّل الكل ZIP</button></div>' +
      '<div class="ft-msg" data-info hidden></div>' +
      '<div class="ft-grid" data-grid></div>'
    );
    var drop = box.querySelector('[data-drop]');
    var input = box.querySelector('[data-in]');
    var go = box.querySelector('[data-go]');
    var zipBtn = box.querySelector('[data-zip]');
    var grid = box.querySelector('[data-grid]');
    var info = box.querySelector('[data-info]');
    var pdf = null, name = '', out = [];

    async function pick(files) {
      var f = files && files[0];
      if (!f) return;
      try {
        var pdfjs = await ensurePdfJs();
        var bytes = await readBytes(f);
        pdf = await pdfjs.getDocument({ data: bytes }).promise;
        name = (f.name || 'file').replace(/\.pdf$/i, '');
        info.hidden = false;
        info.textContent = esc(f.name) + ' · ' + ar(pdf.numPages) + ' صفحة';
        go.disabled = false;
      } catch (e) { fail(box, e); }
    }

    drop.addEventListener('click', function () { input.click(); });
    input.addEventListener('change', function () { pick(input.files); input.value = ''; });

    go.addEventListener('click', async function () {
      if (!pdf) return;
      var dpi = +box.querySelector('[data-dpi]').value;
      var fmt = box.querySelector('[data-fmt]').value;
      go.disabled = true; zipBtn.disabled = true;
      go.innerHTML = '<span class="ft-spin"></span>بيحوّل…';
      out = []; grid.innerHTML = '';
      try {
        var scale = dpi / 72;
        for (var p = 1; p <= pdf.numPages; p++) {
          var page = await pdf.getPage(p);
          var vp = page.getViewport({ scale: scale });
          var canvas = document.createElement('canvas');
          canvas.width = Math.round(vp.width);
          canvas.height = Math.round(vp.height);
          var ctx = canvas.getContext('2d');
          ctx.fillStyle = '#fff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport: vp }).promise;
          var blob = await new Promise(function (res) { canvas.toBlob(res, 'image/' + fmt, 0.92); });
          var file = 'page-' + String(p).padStart(2, '0') + '.' + (fmt === 'jpeg' ? 'jpg' : 'png');
          out.push({ name: file, blob: blob });
          var url = URL.createObjectURL(blob);
          var fig = el('<figure><img src="' + url + '" alt="صفحة ' + p + '"><figcaption>' + ar(p) + ' · ' + fmtBytes(blob.size) + '</figcaption></figure>');
          fig.style.cursor = 'pointer';
          fig.addEventListener('click', function (n, b) {
            return function () { download(b, n); };
          }(file, blob));
          grid.appendChild(fig);
          info.textContent = 'خلص ' + ar(p) + ' من ' + ar(pdf.numPages);
        }
        zipBtn.disabled = out.length < 1;
        toast('اتحوّلت ' + ar(out.length) + ' صفحة');
      } catch (e) { fail(box, e); }
      finally { go.disabled = false; go.textContent = 'حوّل لصور'; }
    });

    zipBtn.addEventListener('click', async function () {
      if (!out.length) return;
      try {
        var ff = await ensureFflate();
        var files = {};
        for (var i = 0; i < out.length; i++) files[out[i].name] = new Uint8Array(await out[i].blob.arrayBuffer());
        var zip = ff.zipSync(files, { level: 0 });
        download(new Blob([zip], { type: 'application/zip' }), name + '-pages.zip');
      } catch (e) { fail(box, e); }
    });
  }

  /* ============================================================
     ٨) ضغط PDF   (id: pdfcompress)
     ============================================================ */
  function pdfcompressTool(root) {
    var box = shell(root,
      '<div class="ft-drop" data-drop><b>اختار ملف PDF</b><span>بيفتح الصفحات كصور ويضغطها — مناسب للملفات المصوّرة</span><input type="file" accept="application/pdf,.pdf" hidden data-in></div>' +
      '<div class="ft-card"><div class="ft-row">' +
        '<label class="ft-lab" style="margin:0">الجودة</label>' +
        '<select class="ft-sel" data-q><option value="0.5">أصغر حجم</option><option value="0.7" selected>متوازنة</option><option value="0.85">أعلى جودة</option></select>' +
        '<label class="ft-lab" style="margin:0">الدقة</label>' +
        '<select class="ft-sel" data-dpi><option value="96">96</option><option value="120" selected>120</option><option value="150">150</option></select>' +
      '</div></div>' +
      '<div class="ft-row"><button class="ft-btn" data-go disabled>اضغط</button></div>' +
      '<div class="ft-msg" data-info hidden></div>' +
      '<div class="ft-msg err" data-warn hidden>تنبيه: الضغط بيفتح الصفحات كصور، فالنص اللي جوه الملف مش هيفضل قابل للتحديد أو البحث. لو الملف نص مش صور، الضغط ممكن يكبّره — والأفضل تسيبه زي ما هو.</div>'
    );
    var drop = box.querySelector('[data-drop]');
    var input = box.querySelector('[data-in]');
    var go = box.querySelector('[data-go]');
    var info = box.querySelector('[data-info]');
    var warn = box.querySelector('[data-warn]');
    var pdf = null, file = null;

    async function pick(files) {
      var f = files && files[0];
      if (!f) return;
      try {
        var pdfjs = await ensurePdfJs();
        var bytes = await readBytes(f);
        pdf = await pdfjs.getDocument({ data: bytes }).promise;
        file = f;
        info.hidden = false;
        warn.hidden = false;
        info.textContent = esc(f.name) + ' · ' + ar(pdf.numPages) + ' صفحة · ' + fmtBytes(f.size);
        go.disabled = false;
      } catch (e) { fail(box, e); }
    }

    drop.addEventListener('click', function () { input.click(); });
    input.addEventListener('change', function () { pick(input.files); input.value = ''; });

    go.addEventListener('click', async function () {
      if (!pdf) return;
      var q = +box.querySelector('[data-q]').value;
      var dpi = +box.querySelector('[data-dpi]').value;
      if (pdf.numPages > 40) { fail(box, new Error('الملف أكبر من ٤٠ صفحة — قسّمه الأول بأداة التقسيم وبعدها اضغط كل جزء.')); return; }
      go.disabled = true;
      go.innerHTML = '<span class="ft-spin"></span>بيضغط…';
      try {
        var PDFLib = await ensurePdfLib();
        var out = await PDFLib.PDFDocument.create();
        var scale = dpi / 72;
        for (var p = 1; p <= pdf.numPages; p++) {
          var page = await pdf.getPage(p);
          var vp1 = page.getViewport({ scale: 1 });
          var vp = page.getViewport({ scale: scale });
          var canvas = document.createElement('canvas');
          canvas.width = Math.round(vp.width);
          canvas.height = Math.round(vp.height);
          var ctx = canvas.getContext('2d');
          ctx.fillStyle = '#fff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport: vp }).promise;
          var blob = await new Promise(function (res) { canvas.toBlob(res, 'image/jpeg', q); });
          var buf = new Uint8Array(await blob.arrayBuffer());
          var img = await out.embedJpg(buf);
          var np = out.addPage([vp1.width, vp1.height]);
          np.drawImage(img, { x: 0, y: 0, width: vp1.width, height: vp1.height });
          info.textContent = 'بيضغط ' + ar(p) + ' من ' + ar(pdf.numPages);
        }
        var bytes = await out.save();
        var before = file.size, after = bytes.byteLength;
        var pct = before ? Math.round((1 - after / before) * 100) : 0;
        info.innerHTML = '<div class="ft-kv"><span>قبل</span><b>' + fmtBytes(before) + '</b></div>' +
          '<div class="ft-kv"><span>بعد</span><b>' + fmtBytes(after) + '</b></div>' +
          '<div class="ft-kv"><span>الفرق</span><b>' + (pct > 0 ? 'أصغر بـ' + ar(pct) + '٪' : 'أكبر بـ' + ar(-pct) + '٪') + '</b></div>';
        download(new Blob([bytes], { type: 'application/pdf' }), 'volthub-compressed.pdf');
        if (pct <= 0) toast('الملف طلع أكبر — سيب الأصلي أفضل');
      } catch (e) { fail(box, e); }
      finally { go.disabled = false; go.textContent = 'اضغط'; }
    });
  }
  /* ============================================================
     ٩) ZIP ضغط وفك   (id: zip)
     ============================================================ */
  function zipTool(root) {
    var box = shell(root,
      '<div class="ft-row"><button class="ft-btn sm" data-mode="pack">ضغط ملفات</button><button class="ft-btn ghost sm" data-mode="unpack">فك أرشيف</button></div>' +
      '<div data-panel></div>'
    );
    var panel = box.querySelector('[data-panel]');
    var mode = 'pack';

    box.querySelectorAll('[data-mode]').forEach(function (b) {
      b.addEventListener('click', function () {
        mode = b.getAttribute('data-mode');
        box.querySelectorAll('[data-mode]').forEach(function (x) {
          x.className = (x.getAttribute('data-mode') === mode ? 'ft-btn' : 'ft-btn ghost') + ' sm';
        });
        render();
      });
    });

    function render() {
      if (mode === 'pack') packUI(); else unpackUI();
    }

    function packUI() {
      panel.innerHTML =
        '<div class="ft-drop" data-drop><b>اختار ملفات أو اسحبها هنا</b><span>أي نوع ملفات — هتتضغط في أرشيف واحد</span><input type="file" multiple hidden data-in></div>' +
        '<div class="ft-list" data-list></div>' +
        '<div class="ft-card"><div class="ft-row"><label class="ft-lab" style="margin:0">اسم الأرشيف</label>' +
        '<input class="ft-in" data-name value="volthub-files.zip" style="max-width:220px">' +
        '<label class="ft-lab" style="margin:0">الضغط</label>' +
        '<select class="ft-sel" data-level><option value="6" selected>عادي</option><option value="9">أقصى</option><option value="0">بدون ضغط</option></select></div></div>' +
        '<div class="ft-row"><button class="ft-btn" data-go disabled>اعمل ZIP</button><span class="ft-hint" data-info></span></div>';
      var drop = panel.querySelector('[data-drop]');
      var input = panel.querySelector('[data-in]');
      var list = panel.querySelector('[data-list]');
      var go = panel.querySelector('[data-go]');
      var info = panel.querySelector('[data-info]');
      var items = [];

      function draw() {
        list.innerHTML = items.map(function (it, i) {
          return '<div class="ft-item"><span class="nm">' + esc(it.name) + '</span><span class="sz">' + fmtBytes(it.size) + '</span>' +
            '<button class="ft-x" data-del="' + i + '">✕</button></div>';
        }).join('');
        go.disabled = !items.length;
        info.textContent = items.length ? ar(items.length) + ' ملف · ' + fmtBytes(items.reduce(function (a, b) { return a + b.size; }, 0)) : '';
      }
      function add(files) {
        Array.prototype.slice.call(files).forEach(function (f) { items.push({ file: f, name: f.name, size: f.size }); });
        draw();
      }
      drop.addEventListener('click', function () { input.click(); });
      input.addEventListener('change', function () { add(input.files); input.value = ''; });
      ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); }); });
      ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); }); });
      drop.addEventListener('drop', function (e) { if (e.dataTransfer && e.dataTransfer.files) add(e.dataTransfer.files); });
      list.addEventListener('click', function (e) {
        var d = e.target.getAttribute && e.target.getAttribute('data-del');
        if (d) { items.splice(+d, 1); draw(); }
      });
      go.addEventListener('click', async function () {
        go.disabled = true; go.innerHTML = '<span class="ft-spin"></span>بيضغط…';
        try {
          var ff = await ensureFflate();
          var level = +panel.querySelector('[data-level]').value;
          var files = {};
          for (var i = 0; i < items.length; i++) {
            var b = new Uint8Array(await readBytes(items[i].file));
            var nm = items[i].name || ('file-' + (i + 1));
            while (files[nm]) nm = '1' + nm;
            files[nm] = b;
          }
          var out = ff.zipSync(files, { level: level });
          var name = (panel.querySelector('[data-name]').value || 'volthub-files.zip').replace(/\.zip$/i, '') + '.zip';
          download(new Blob([out], { type: 'application/zip' }), name);
          toast('الأرشيف جاهز · ' + fmtBytes(out.byteLength));
        } catch (e) { fail(box, e); }
        finally { go.disabled = false; go.textContent = 'اعمل ZIP'; }
      });
      draw();
    }

    function unpackUI() {
      panel.innerHTML =
        '<div class="ft-drop" data-drop><b>اختار ملف ZIP</b><span>هتشوف اللي جواه وتنزّل اللي انت عايزه</span><input type="file" accept=".zip,application/zip" hidden data-in></div>' +
        '<div class="ft-msg" data-info hidden></div>' +
        '<div class="ft-list" data-list></div>';
      var drop = panel.querySelector('[data-drop]');
      var input = panel.querySelector('[data-in]');
      var list = panel.querySelector('[data-list]');
      var info = panel.querySelector('[data-info]');

      input.addEventListener('change', async function () {
        var f = input.files && input.files[0];
        input.value = '';
        if (!f) return;
        try {
          var ff = await ensureFflate();
          var bytes = await readBytes(f);
          var tree = ff.unzipSync(bytes);
          var names = Object.keys(tree).filter(function (n) { return !/\/$/.test(n); });
          info.hidden = false;
          info.textContent = esc(f.name) + ' · ' + ar(names.length) + ' ملف';
          list.innerHTML = names.map(function (n, i) {
            return '<div class="ft-item"><span class="nm">' + esc(n) + '</span><span class="sz">' + fmtBytes(tree[n].byteLength) + '</span>' +
              '<button class="ft-btn ghost sm" data-get="' + i + '">نزّل</button></div>';
          }).join('');
          list.onclick = function (e) {
            var g = e.target.getAttribute && e.target.getAttribute('data-get');
            if (g === null || g === undefined) return;
            var n = names[+g];
            var data = tree[n];
            download(new Blob([data]), n.split('/').pop());
          };
        } catch (e) { fail(box, new Error('الأرشيف ده مش مقروء — ممكن يكون محمي بكلمة سر')); }
      });
      drop.addEventListener('click', function () { input.click(); });
    }

    render();
  }

  /* ============================================================
     ١٠) YAML/.env ↔ JSON   (id: yamlenv)
     ============================================================ */
  function parseEnv(text) {
    var out = {};
    String(text).split(/\r?\n/).forEach(function (line) {
      var l = line.trim();
      if (!l || l.charAt(0) === '#') return;
      l = l.replace(/^export\s+/, '');
      var i = l.indexOf('=');
      if (i < 0) return;
      var k = l.slice(0, i).trim();
      var v = l.slice(i + 1).trim();
      if ((v.charAt(0) === '"' && v.charAt(v.length - 1) === '"') || (v.charAt(0) === "'" && v.charAt(v.length - 1) === "'")) v = v.slice(1, -1);
      v = v.replace(/\\n/g, '\n');
      if (k) out[k] = v;
    });
    return out;
  }
  function toEnv(obj) {
    return Object.keys(obj).map(function (k) {
      var v = obj[k];
      if (v && typeof v === 'object') throw new Error('مفتاح «' + k + '» جواه كائن — ملف .env بياخد قيم مسطحة بس');
      var s = String(v == null ? '' : v);
      if (/[\s#"'=]/.test(s)) s = '"' + s.replace(/"/g, '\\"') + '"';
      return k + '=' + s;
    }).join('\n');
  }

  function yamlenvTool(root) {
    var box = shell(root,
      '<div class="ft-row"><select class="ft-sel" data-from><option value="auto">اكتشف النوع</option><option value="yaml">YAML</option><option value="env">.env</option><option value="json">JSON</option></select>' +
      '<span class="ft-hint">←</span><select class="ft-sel" data-to><option value="json">JSON</option><option value="yaml">YAML</option><option value="env">.env</option></select>' +
      '<button class="ft-btn sm" data-go>حوّل</button><button class="ft-btn ghost sm" data-copy>انسخ</button></div>' +
      '<textarea class="ft-ta" data-in placeholder="الصق هنا…"></textarea>' +
      '<textarea class="ft-ta" data-out placeholder="الناتج" readonly></textarea>'
    );
    var from = box.querySelector('[data-from]');
    var to = box.querySelector('[data-to]');
    var taIn = box.querySelector('[data-in]');
    var taOut = box.querySelector('[data-out]');

    async function convert() {
      var txt = taIn.value;
      if (!txt.trim()) { taOut.value = ''; return; }
      var kind = from.value;
      try {
        var data;
        if (kind === 'auto') {
          var t = txt.trim();
          if (/^[[{]/.test(t)) kind = 'json';
          else if (/^[\w.-]+\s*=/.test(t) && !/:\s/.test(t.split('\n')[0])) kind = 'env';
          else kind = 'yaml';
        }
        if (kind === 'json') data = JSON.parse(txt);
        else if (kind === 'env') data = parseEnv(txt);
        else { var yaml = await ensureYaml(); data = yaml.load(txt); }
        if (data === null || data === undefined) data = {};
        var target = to.value;
        if (target === 'json') taOut.value = JSON.stringify(data, null, 2);
        else if (target === 'env') taOut.value = toEnv(data);
        else { var y2 = await ensureYaml(); taOut.value = y2.dump(data, { lineWidth: 100, noRefs: true }); }
      } catch (e) {
        taOut.value = '';
        fail(box, new Error('مش قادر أحوّل: ' + (e.message || e)));
      }
    }

    box.querySelector('[data-go]').addEventListener('click', convert);
    box.querySelector('[data-copy]').addEventListener('click', function () {
      if (!taOut.value) return toast('مفيش ناتج');
      navigator.clipboard.writeText(taOut.value).then(function () { toast('اتنسخ'); }, function () { taOut.select(); toast('اختار النص وانسخه'); });
    });
  }

  /* ============================================================
     ١١) منسّق SQL   (id: sqlfmt)
     ============================================================ */
  var SQL_BREAK = ['SELECT', 'FROM', 'WHERE', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'OFFSET', 'UNION ALL', 'UNION', 'INSERT INTO', 'UPDATE', 'DELETE FROM', 'VALUES', 'SET', 'CREATE TABLE', 'ALTER TABLE', 'DROP TABLE', 'WITH', 'RETURNING', 'LEFT OUTER JOIN', 'RIGHT OUTER JOIN', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL JOIN', 'CROSS JOIN', 'JOIN'];
  var SQL_PAIRS = { 'GROUP': 'GROUP BY', 'ORDER': 'ORDER BY', 'UNION': 'UNION ALL', 'INSERT': 'INSERT INTO', 'DELETE': 'DELETE FROM', 'CREATE': 'CREATE TABLE', 'ALTER': 'ALTER TABLE', 'DROP': 'DROP TABLE', 'INNER': 'INNER JOIN', 'LEFT': 'LEFT JOIN', 'RIGHT': 'RIGHT JOIN', 'FULL': 'FULL JOIN', 'CROSS': 'CROSS JOIN' };
  var SQL_FN = ['COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'COALESCE', 'CAST', 'EXISTS', 'LOWER', 'UPPER', 'LENGTH', 'ROUND', 'NOW', 'DATE', 'SUBSTR', 'TRIM', 'REPLACE'];
  var SQL_KEYWORDS = ('SELECT FROM WHERE GROUP BY ORDER HAVING LIMIT OFFSET UNION ALL INSERT INTO VALUES UPDATE DELETE SET CREATE TABLE ALTER DROP WITH RETURNING JOIN INNER LEFT RIGHT FULL OUTER CROSS ON AND OR NOT NULL IS IN BETWEEN LIKE ILIKE DISTINCT AS ASC DESC CASE WHEN THEN ELSE END COUNT SUM AVG MIN MAX COALESCE CAST EXISTS PRIMARY KEY FOREIGN REFERENCES DEFAULT UNIQUE INDEX VIEW TRUNCATE BEGIN COMMIT ROLLBACK TRUE FALSE').split(' ');

  function sqlTokens(src) {
    var s = String(src), i = 0, out = [];
    while (i < s.length) {
      var c = s[i];
      if (c === "'" || c === '"' || c === '`') {
        var q = c, j = i + 1;
        while (j < s.length) {
          if (s[j] === q) {
            if (s[j + 1] === q) { j += 2; continue; }
            j++; break;
          }
          j++;
        }
        out.push({ v: s.slice(i, j), k: 'str' }); i = j; continue;
      }
      if (c === '-' && s[i + 1] === '-') {
        var e = s.indexOf('\n', i); if (e < 0) e = s.length;
        out.push({ v: s.slice(i, e).trim(), k: 'comment' }); i = e; continue;
      }
      if (c === '/' && s[i + 1] === '*') {
        var e2 = s.indexOf('*/', i + 2); e2 = e2 < 0 ? s.length : e2 + 2;
        out.push({ v: s.slice(i, e2), k: 'comment' }); i = e2; continue;
      }
      if (/\s/.test(c)) { i++; continue; }
      if (/[A-Za-z_\u0600-\u06FF]/.test(c)) {
        var m = s.slice(i).match(/^[A-Za-z_\u0600-\u06FF][A-Za-z0-9_$\u0600-\u06FF]*/);
        out.push({ v: m[0], k: 'word' }); i += m[0].length; continue;
      }
      if (/[0-9]/.test(c)) {
        var n = s.slice(i).match(/^[0-9]+(?:\.[0-9]+)?/);
        out.push({ v: n[0], k: 'num' }); i += n[0].length; continue;
      }
      var two = s.slice(i, i + 2);
      if (two === '<=' || two === '>=' || two === '<>' || two === '!=' || two === '||' || two === '::') {
        out.push({ v: two, k: 'op' }); i += 2; continue;
      }
      out.push({ v: c, k: 'punct' }); i++;
    }
    return out;
  }

  function sqlFormat(src, opts) {
    var toks = sqlTokens(src);
    var lines = [], cur = '', depth = 0, pending = 0, lastWord = '';
    function flush() {
      if (cur.trim()) lines.push('  '.repeat(Math.max(0, depth + pending)) + cur.trim());
      cur = ''; pending = 0;
    }
    function startBreak(v, ind) { flush(); pending = ind || 0; add(v); }
    function add(v) {
      if (!cur) { cur = v; return; }
      var last = cur.charAt(cur.length - 1);
      var noSpaceBefore = v === ',' || v === ')' || v === ';' || v === '.';
      var noSpaceAfter = last === '(' || last === '.';
      if (v === '(' && SQL_FN.indexOf(lastWord) !== -1) noSpaceBefore = true;
      cur += (noSpaceBefore || noSpaceAfter) ? v : ' ' + v;
    }
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i];
      var up = t.k === 'word' ? t.v.toUpperCase() : '';
      if (t.k === 'comment') { flush(); lines.push(t.v); continue; }
      if (t.k === 'word' && (up === 'AND' || up === 'OR')) {
        startBreak(opts.upper ? up : t.v, 1); lastWord = up; continue;
      }
      if (t.k === 'word' && SQL_PAIRS[up]) {
        var next = toks[i + 1];
        if (next && next.k === 'word') {
          var pair = SQL_PAIRS[up] + ' ' + next.v.toUpperCase();
          var alt = up + ' ' + next.v.toUpperCase();
          var ok = SQL_BREAK.indexOf(alt) !== -1 || SQL_BREAK.indexOf(SQL_PAIRS[up]) !== -1 && ['UNION', 'GROUP', 'ORDER'].indexOf(up) === -1;
          if (SQL_BREAK.indexOf(alt) !== -1) {
            startBreak(opts.upper ? alt : alt.toLowerCase(), 0); lastWord = '';
            i++; continue;
          }
        }
        if (SQL_BREAK.indexOf(up) !== -1) { startBreak(opts.upper ? up : t.v, 0); lastWord = ''; continue; }
      }
      if (t.k === 'word' && SQL_BREAK.indexOf(up) !== -1) {
        startBreak(opts.upper ? up : t.v, 0); lastWord = ''; continue;
      }
      if (t.v === '(') { depth++; add('('); lastWord = '('; continue; }
      if (t.v === ')') { depth = Math.max(0, depth - 1); add(')'); lastWord = ')'; continue; }
      if (t.v === ',') {
        add(',');
        if (opts.commaNewline && depth === 0) { flush(); pending = 1; }
        lastWord = ','; continue;
      }
      if (t.k === 'word') { add(opts.upper && SQL_KEYWORDS.indexOf(up) !== -1 ? up : t.v); lastWord = up; }
      else add(t.v);
    }
    flush();
    return lines.join('\n').replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n').trim();
  }

  function sqlfmtTool(root) {
    var box = shell(root,
      '<div class="ft-row"><label class="ft-chk"><input type="checkbox" data-upper checked> كلمات كبيرة</label>' +
      '<label class="ft-chk"><input type="checkbox" data-comma> كل عمود في سطر</label>' +
      '<button class="ft-btn sm" data-go>نسّق</button><button class="ft-btn ghost sm" data-copy>انسخ</button></div>' +
      '<textarea class="ft-ta" data-in placeholder="select id, name from users where active = 1 order by name"></textarea>' +
      '<textarea class="ft-ta" data-out placeholder="الناتج" readonly></textarea>'
    );
    var taIn = box.querySelector('[data-in]');
    var taOut = box.querySelector('[data-out]');
    box.querySelector('[data-go]').addEventListener('click', function () {
      taOut.value = sqlFormat(taIn.value, {
        upper: box.querySelector('[data-upper]').checked,
        commaNewline: box.querySelector('[data-comma]').checked
      });
    });
    box.querySelector('[data-copy]').addEventListener('click', function () {
      if (!taOut.value) return toast('مفيش ناتج');
      navigator.clipboard.writeText(taOut.value).then(function () { toast('اتنسخ'); }, function () { taOut.select(); });
    });
  }


  /* ============================================================
     ١٢) فيديو ← صوت   (id: vid2audio)
     الصوت بيتفكّ من الفيديو بفك تشفير المتصفح نفسه (decodeAudioData)،
     وبيتحوّل MP3 بمكتبة lamejs المحلية في /libs، أو WAV من غير أي
     مكتبة. الملف بيتقرا ويتفكّ ويتحوّل كله في المتصفح — مش بيترفع
     لأي سيرفر، ومش بيمر على أي API.
     ============================================================ */
  var MP3_RATES = [8000, 11025, 12000, 16000, 22050, 24000, 32000, 44100, 48000];

  function ensureLame() {
    return loadScript('/libs/lame.min.js').then(function () {
      if (!window.lamejs || !window.lamejs.Mp3Encoder) throw new Error('مكتبة MP3 مش اتحمّلت — اتأكد من النت وجرب تاني');
      return window.lamejs;
    });
  }
  /* ١:٢٣ — مدة الصوت بحروف عربية */
  function secLabel(sec) {
    if (!isFinite(sec) || sec < 0) return '—';
    var m = Math.floor(sec / 60), s = Math.round(sec % 60);
    if (s === 60) { m += 1; s = 0; }
    return ar(m) + ':' + (s < 10 ? '٠' : '') + ar(s);
  }
  /* lamejs بيقبل ترددات معينة بس، وأقصى bitrate بيقل مع الترددات الواطية */
  function mp3KbpsFor(rate, want) {
    if (rate <= 12000) return Math.min(want, 64);
    if (rate <= 24000) return Math.min(want, 160);
    return want;
  }
  function yieldUI() {
    return new Promise(function (r) { setTimeout(r, 0); });
  }
  /* إعادة تعيين التردد لـ٤٤١٠٠ لو الفيديو مسجّل بتردد مش من قايمة lamejs (٩٦ كيلو مثلًا) */
  function resampleAudio(audio, rate) {
    var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OAC) return Promise.reject(new Error('المتصفح ده مش قادر يعيّن ترددات الصوت'));
    var len = Math.ceil(audio.duration * rate);
    var ctx = new OAC(audio.numberOfChannels, len, rate);
    var src = ctx.createBufferSource();
    src.buffer = audio;
    src.connect(ctx.destination);
    src.start();
    return ctx.startRendering();
  }
  function readArrayBuffer(file) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () { res(fr.result); };
      fr.onerror = function () { rej(new Error('مش قادر أقرا الملف')); };
      fr.readAsArrayBuffer(file);
    });
  }
  /* WAV: هيدر ٤٤ بايت + PCM ١٦ بت، مقسّم بلوكات عشان الذاكرة تفضل معقولة */
  async function wavParts(audio, tick) {
    var chs = audio.numberOfChannels > 1 ? 2 : 1;
    var n = audio.length, rate = audio.sampleRate;
    var dataBytes = n * chs * 2;
    var head = new Uint8Array(44);
    var dv = new DataView(head.buffer);
    function tag(off, s) { for (var k = 0; k < s.length; k++) head[off + k] = s.charCodeAt(k); }
    tag(0, 'RIFF'); dv.setUint32(4, 36 + dataBytes, true); tag(8, 'WAVE'); tag(12, 'fmt ');
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, chs, true);
    dv.setUint32(24, rate, true); dv.setUint32(28, rate * chs * 2, true);
    dv.setUint16(32, chs * 2, true); dv.setUint16(34, 16, true); tag(36, 'data');
    dv.setUint32(40, dataBytes, true);
    var parts = [head];
    var src0 = audio.getChannelData(0);
    var src1 = chs > 1 ? audio.getChannelData(1) : null;
    var STEP = 65536;
    for (var i = 0; i < n; i += STEP) {
      var len = Math.min(STEP, n - i);
      var b = new Uint8Array(len * chs * 2);
      var bdv = new DataView(b.buffer), p = 0;
      for (var j = 0; j < len; j++) {
        var s = src0[i + j];
        if (s > 1) s = 1; else if (s < -1) s = -1;
        bdv.setInt16(p, s < 0 ? s * 0x8000 : s * 0x7FFF, true); p += 2;
        if (src1) {
          var t = src1[i + j];
          if (t > 1) t = 1; else if (t < -1) t = -1;
          bdv.setInt16(p, t < 0 ? t * 0x8000 : t * 0x7FFF, true); p += 2;
        }
      }
      parts.push(b);
      tick((i + len) / n);
      await yieldUI();
    }
    return parts;
  }

  function vid2audioTool(root) {
    var box = shell(root,
      '<div class="ft-drop" data-drop><b>اختار فيديو أو اسحبه هنا</b><span>MP4 · MOV · WebM · M4V — أو صوت لوحده (M4A · MP3 · WAV · OGG)</span><input type="file" accept="video/*,audio/*,.mp4,.mov,.m4v,.webm,.ogv,.mkv,.avi" hidden data-in></div>' +
      '<div class="ft-list" data-list></div>' +
      '<div class="ft-card"><div class="ft-row">' +
        '<label class="ft-lab" style="margin:0">الصيغة</label>' +
        '<select class="ft-sel" data-fmt><option value="mp3">MP3</option><option value="wav">WAV (بدون ضغط)</option></select>' +
        '<label class="ft-lab" style="margin:0">الجودة</label>' +
        '<select class="ft-sel" data-kbps><option value="320">٣٢٠ kbps (أعلى)</option><option value="192" selected>١٩٢ kbps</option><option value="128">١٢٨ kbps</option><option value="96">٩٦ kbps</option></select>' +
      '</div></div>' +
      '<div class="ft-row"><button class="ft-btn" data-go disabled>فكّ الصوت ونزّله</button>' +
        '<button class="ft-btn ghost sm" data-cancel hidden>إلغاء</button>' +
        '<span class="ft-hint" data-info></span></div>' +
      '<div class="ft-card" data-prog hidden><div class="ft-lab" data-ptext style="margin-bottom:8px"></div>' +
        '<div style="height:8px;border-radius:99px;background:rgba(255,255,255,.1);overflow:hidden"><div data-pbar style="height:100%;width:0;background:linear-gradient(90deg,#7c3aed,#a855f7);transition:width .15s"></div></div></div>' +
      '<div data-out></div>' +
      '<p class="ft-hint">الفيديو بيفضل على جهازك — مفيش رفع. المتصفح بيفكّ MP4 وM4V وMOV وMKV (بصوت AAC أو Opus) وWebM وOGG، وأي ملف صوت لوحده (M4A · MP3 · WAV · OGG). اللي مش بيمشي: AVI وFLV وWMV، والفيديو اللي صوته AC3 أو DTS أو WMA.</p>'
    );

    var drop = box.querySelector('[data-drop]');
    var input = box.querySelector('[data-in]');
    var list = box.querySelector('[data-list]');
    var go = box.querySelector('[data-go]');
    var cancel = box.querySelector('[data-cancel]');
    var info = box.querySelector('[data-info]');
    var fmtSel = box.querySelector('[data-fmt]');
    var kbpsSel = box.querySelector('[data-kbps]');
    var prog = box.querySelector('[data-prog]');
    var ptext = box.querySelector('[data-ptext]');
    var pbar = box.querySelector('[data-pbar]');
    var out = box.querySelector('[data-out]');
    var file = null, busy = false, cancelled = false, playerUrl = null;

    function setProg(frac, text) {
      prog.hidden = false;
      ptext.textContent = text;
      pbar.style.width = Math.max(2, Math.min(100, Math.round(frac * 100))) + '%';
    }
    function render() {
      if (!file) { list.innerHTML = ''; go.disabled = true; info.textContent = ''; return; }
      list.innerHTML = '<div class="ft-item"><span class="nm" dir="ltr">' + esc(file.name) + '</span>' +
        '<span class="sz">' + fmtBytes(file.size) + '</span>' +
        '<button class="ft-x" data-del title="شيل">✕</button></div>';
      go.disabled = false;
      go.textContent = 'فكّ الصوت ونزّله';
      info.textContent = '';
    }
    function pick(f) {
      if (busy) return;
      if (!f) return;
      file = f;
      out.innerHTML = '';
      prog.hidden = true;
      pbar.style.width = '0%';
      var m = box.querySelector('.ft-msg.err');
      if (m) m.remove();
      render();
    }

    drop.addEventListener('click', function () { if (!busy) input.click(); });
    input.addEventListener('change', function () { pick(input.files && input.files[0]); input.value = ''; });
    ['dragenter', 'dragover'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); });
    });
    drop.addEventListener('drop', function (e) {
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) pick(e.dataTransfer.files[0]);
    });
    list.addEventListener('click', function (e) {
      if (e.target.getAttribute && e.target.getAttribute('data-del') !== null && !busy) {
        file = null; out.innerHTML = ''; prog.hidden = true; render();
      }
    });
    fmtSel.addEventListener('change', function () {
      kbpsSel.disabled = fmtSel.value !== 'mp3';
    });
    cancel.addEventListener('click', function () { cancelled = true; cancel.disabled = true; });

    go.addEventListener('click', async function () {
      if (!file || busy) return;
      busy = true; cancelled = false;
      go.disabled = true;
      go.innerHTML = '<span class="ft-spin"></span>بيفكّ الصوت…';
      cancel.hidden = false; cancel.disabled = false;
      out.innerHTML = '';
      var fmt = fmtSel.value;
      kbpsSel.disabled = fmt !== 'mp3';
      var started = Date.now();
      try {
        setProg(0, 'بيقرا الملف…');
        var raw = await readArrayBuffer(file);

        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) throw new Error('المتصفح ده مش بيدعم فك صوت الفيديو');
        var ctx = new AC();
        setProg(0, 'بيفكّ الصوت من الفيديو…');
        var audio;
        try {
          audio = await ctx.decodeAudioData(raw);
        } catch (e) {
          try { ctx.close(); } catch (e2) {}
          throw new Error('المتصفح مش قادر يفكّ صوت الملف ده — غالبًا صوته AC3 أو DTS أو WMA، أو الفيديو في حاوية AVI أو FLV أو WMV. حوّله MP4 بصوت AAC (أو WebM) وجرّب تاني.');
        }
        try { ctx.close(); } catch (e) {}
        raw = null;

        var dur = audio.duration, rate = audio.sampleRate;
        var chs = audio.numberOfChannels > 1 ? 2 : 1;
        if (cancelled) throw new Error('اتلغى');

        if (fmt === 'mp3' && MP3_RATES.indexOf(rate) === -1) {
          setProg(0, 'بيعيّن ترددات الصوت لـ٤٤١٠٠…');
          audio = await resampleAudio(audio, 44100);
          rate = audio.sampleRate;
          chs = audio.numberOfChannels > 1 ? 2 : 1;
        }

        var parts, kbps = 0, type, ext;
        if (fmt === 'mp3') {
          var lame = await ensureLame();
          kbps = mp3KbpsFor(rate, +kbpsSel.value);
          var enc = new lame.Mp3Encoder(chs, rate, kbps);
          parts = [];
          var n = audio.length;
          var src0 = audio.getChannelData(0);
          var src1 = chs > 1 ? audio.getChannelData(1) : null;
          var BLOCK = 1152, l16 = new Int16Array(BLOCK), r16 = chs > 1 ? new Int16Array(BLOCK) : null;
          var i = 0, lastTick = 0;
          setProg(0, 'بيحوّل MP3…');
          while (i < n) {
            if (cancelled) throw new Error('اتلغى');
            var len = Math.min(BLOCK, n - i);
            for (var j = 0; j < len; j++) {
              var s = src0[i + j];
              if (s > 1) s = 1; else if (s < -1) s = -1;
              l16[j] = s < 0 ? s * 0x8000 : s * 0x7FFF;
              if (r16) {
                var t = src1[i + j];
                if (t > 1) t = 1; else if (t < -1) t = -1;
                r16[j] = t < 0 ? t * 0x8000 : t * 0x7FFF;
              }
            }
            var lb = len === BLOCK ? l16 : l16.subarray(0, len);
            var rb = r16 ? (len === BLOCK ? r16 : r16.subarray(0, len)) : null;
            var chunk = rb ? enc.encodeBuffer(lb, rb) : enc.encodeBuffer(lb);
            if (chunk && chunk.length) parts.push(chunk);
            i += BLOCK;
            if (i - lastTick >= BLOCK * 120) {
              lastTick = i;
              setProg(i / n, 'بيحوّل MP3… ' + ar(Math.round(i / n * 100)) + '٪');
              await yieldUI();
            }
          }
          var tail = enc.flush();
          if (tail && tail.length) parts.push(tail);
          type = 'audio/mpeg'; ext = '.mp3';
        } else {
          parts = await wavParts(audio, function (f) {
            setProg(f, 'بيكتب WAV… ' + ar(Math.round(f * 100)) + '٪');
          });
          type = 'audio/wav'; ext = '.wav';
        }
        if (cancelled) throw new Error('اتلغى');

        var blob = new Blob(parts, { type: type });
        parts = null;
        var base = String(file.name || 'audio').replace(/\.[^.]+$/, '') || 'audio';
        var outName = base + ext;
        download(blob, outName);
        setProg(1, 'خلص — ' + fmtBytes(blob.size) + ' في ' + secLabel((Date.now() - started) / 1000));

        if (playerUrl) { try { URL.revokeObjectURL(playerUrl); } catch (e) {} }
        playerUrl = URL.createObjectURL(blob);
        out.innerHTML = '<div class="ft-card">' +
          '<div class="ft-kv"><span>الملف</span><b dir="ltr">' + esc(outName) + '</b></div>' +
          '<div class="ft-kv"><span>الحجم</span><b>' + fmtBytes(blob.size) + '</b></div>' +
          '<div class="ft-kv"><span>المدة</span><b>' + secLabel(dur) + '</b></div>' +
          '<div class="ft-kv"><span>الصوت</span><b>' + (chs > 1 ? 'ستيريو' : 'مونو') + ' · ' + ar(rate) + ' هرتز' + (kbps ? ' · ' + ar(kbps) + ' kbps' : '') + '</b></div>' +
          '<audio controls preload="metadata" src="' + playerUrl + '" style="width:100%;margin-top:10px"></audio>' +
          '<div class="ft-row" style="margin-top:8px"><button class="ft-btn ghost sm" data-again>نزّل تاني</button></div>' +
          '</div>';
        out.querySelector('[data-again]').addEventListener('click', function () { download(blob, outName); });
        toast('الصوت جاهز');
      } catch (e) {
        prog.hidden = true;
        if (String(e && e.message) === 'اتلغى') { info.textContent = 'اتلغى — مفيش ملف اتنزّل.'; }
        else fail(box, e);
      } finally {
        busy = false;
        cancel.hidden = true;
        go.disabled = !file;
        go.textContent = file ? 'فكّ تاني' : 'فكّ الصوت ونزّله';
      }
    });

    render();
  }

  /* ============================================================
     ١٣) التسجيل في السجل
     ============================================================ */
  var TOOLS = {
    img2pdf: img2pdfTool,
    pdfmerge: pdfmergeTool,
    pdfsplit: pdfsplitTool,
    pdf2img: pdf2imgTool,
    pdfcompress: pdfcompressTool,
    zip: zipTool,
    yamlenv: yamlenvTool,
    sqlfmt: sqlfmtTool,
    vid2audio: vid2audioTool
  };

  var META = {
    img2pdf: { title: 'صور ← PDF', icon: '🖼️', desc: 'حوّل صور الموبايل لملف PDF مرتب، بمقاس صفحة وهامش تختارهم' },
    pdfmerge: { title: 'دمج PDF', icon: '📎', desc: 'اجمع أكتر من PDF في ملف واحد بالترتيب اللي تحبه' },
    pdfsplit: { title: 'تقسيم PDF', icon: '✂️', desc: 'استخرج صفحات معينة أو قسّم الملف صفحة صفحة' },
    pdf2img: { title: 'PDF ← صور', icon: '🖨️', desc: 'حوّل كل صفحة لصورة PNG أو JPG بدقة تختارها' },
    pdfcompress: { title: 'ضغط PDF', icon: '🗜️', desc: 'قلّل حجم PDF مصوّر بجودة تختارها، ومقارنة قبل وبعد' },
    zip: { title: 'ZIP ضغط وفك', icon: '🗂️', desc: 'اعمل أرشيف من ملفاتك أو افتح أرشيف واختار اللي تنزّله' },
    yamlenv: { title: 'YAML/.env ↔ JSON', icon: '🔁', desc: 'حوّل بين YAML وملفات .env وJSON في الاتجاهين' },
    sqlfmt: { title: 'منسّق SQL', icon: '🧾', desc: 'رتّب استعلام SQL على أسطر واضحة بدون ما تلمس النصوص' },
    vid2audio: { title: 'فيديو ← صوت', icon: '🎬', desc: 'فكّ صوت أي فيديو ونزّله MP3 أو WAV — كله على جهازك' }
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

  /* عشان صفحة الأدوات تعرف الأدوات اللي في الملف ده وتحمّله وقت الحاجة */
  window.VOLTHUB_FILES_TOOLS = Object.keys(TOOLS);
})();
