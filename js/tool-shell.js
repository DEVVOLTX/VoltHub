/* ============================================================
   VoltHub — tool-shell.js
   قشرة «اتجاه ١ · لوحة واحدة» للأدوات اللي شغلها إدخال ← نتيجة.

   الفكرة: بنعيد ترتيب نفس عناصر الأداة (مفيش أي إعادة بناء ولا
   لمس للمعادلات): بلوكات الإدخال تروح عمود يمين، والنتيجة عمود
   شمال، والشرح يتلم في أكورديون مطوي في الآخر. الأدوات اللي
   شكلها مختلف (رفع ملفات، canvas، محرر نص كبير) بنسيبها زي ما هي.

   الإيقاف: ?shell=0 في اللينك.
   ============================================================ */
(function () {
  'use strict';

  var OUT_SEL = '.out,.cm-hero,.cm-cards,.cm-check,.cm-pk,.cm-sum,.rr-list,.res,.result,.calc-out';
  var EXP_SEL = 'p.hint,hr,details,.cm-eq,.cm-hint,.ts-acc';

  var OVERRIDES = {
    calories: {
      in: '.cm-form,.cm-goals,.cm-presets,.cm-nums,.cm-lbl',
      out: '.cm-hero,.cm-cards,.cm-check,.cm-pk,.cm-warn,.cm-sum',
      exp: '.cm-eq,.cm-hint'
    },
    gpa: { in: '.rows,.field-row', out: '.out', exp: 'p.hint' },
    prayer: { in: '.field-row', out: '.out,.prout', exp: 'p.hint' },
    refranges: { in: '.field-row', out: '.rr-list', exp: 'p.hint' }
  };

  function enabled() {
    try {
      var q = new URLSearchParams(location.search);
      if (q.get('shell') === '0') return false;
    } catch (e) {}
    return true;
  }

  function txt(el) {
    var t = (el.innerText || el.textContent || '').replace(/\u00a0/g, ' ');
    return t.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  }

  function toast(msg) {
    var t = document.querySelector('.ts-toast');
    if (!t) {
      t = document.createElement('div');
      t.className = 'ts-toast';
      t.style.cssText = 'position:fixed;inset-inline:0;bottom:16px;margin:auto;width:max-content;max-width:90%;' +
        'background:rgba(12,8,25,.96);border:1px solid rgba(0,212,232,.45);color:#eae7f7;font-size:12px;' +
        'font-weight:700;padding:8px 14px;border-radius:12px;z-index:9999;opacity:0;transition:opacity .2s;' +
        'pointer-events:none;font-family:inherit';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.opacity = '1';
    clearTimeout(t._tm);
    t._tm = setTimeout(function () { t.style.opacity = '0'; }, 1600);
  }

  function copyText(s) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(s);
    return new Promise(function (res, rej) {
      var ta = document.createElement('textarea');
      ta.value = s; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? res() : rej(new Error('copy')); } catch (e) { rej(e); }
      document.body.removeChild(ta);
    });
  }

  function download(s, name) {
    var b = new Blob(['\ufeff' + s], { type: 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = name || 'volthub-result.txt';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }

  function apply(root) {
    if (!root || root.getAttribute('data-tshell')) return false;
    if (!enabled()) return false;
    /* أشكال مختلفة: رفع ملفات، رسم على canvas، محرر نص كبير — منلمسهاش */
    if (root.querySelector('input[type=file],canvas,textarea')) return false;

    var wrap = root.children.length === 1 ? root.firstElementChild : root;
    if (!wrap || !wrap.children.length) return false;

    var id = root.getAttribute('data-tool') || '';
    var ov = OVERRIDES[id] || null;
    var kids = [].slice.call(wrap.children);
    var ins = [], outs = [], exps = [];

    if (ov) {
      kids.forEach(function (c) {
        if (c.matches(ov.exp)) exps.push(c);
        else if (c.matches(ov.in)) ins.push(c);
        else outs.push(c);
      });
    } else {
      var seenOut = false;
      kids.forEach(function (c) {
        if (c.matches(EXP_SEL)) { exps.push(c); return; }
        if (c.matches(OUT_SEL)) { seenOut = true; outs.push(c); return; }
        if (c.querySelector('input,select,textarea') || !seenOut) ins.push(c);
        else outs.push(c);
      });
    }

    if (!ins.length || !outs.length) return false;
    if (!outs.some(function (o) { return o.matches(OUT_SEL); })) return false;

    var shell = document.createElement('div');
    shell.className = 'tshell';
    var inCol = document.createElement('div');
    inCol.className = 'ts-col ts-in';
    var outCol = document.createElement('div');
    outCol.className = 'ts-col ts-out';

    var bar = document.createElement('div');
    bar.className = 'ts-bar';
    bar.innerHTML = '<span class="ts-t">النتيجة</span><span class="ts-end">' +
      '<button type="button" class="ts-btn" data-ts="copy">نسخ النتيجة</button>' +
      '<button type="button" class="ts-btn" data-ts="dl">حمّل</button></span>';
    outCol.appendChild(bar);

    ins.forEach(function (n) { inCol.appendChild(n); });
    outs.forEach(function (n) { outCol.appendChild(n); });

    var acc = null;
    if (exps.length) {
      acc = document.createElement('details');
      acc.className = 'ts-acc';
      acc.innerHTML = '<summary>الشرح والمعادلة</summary><div class="ts-ab"></div>';
      var ab = acc.querySelector('.ts-ab');
      exps.forEach(function (n) { ab.appendChild(n); });
    }

    shell.appendChild(inCol);
    shell.appendChild(outCol);
    if (acc) shell.appendChild(acc);
    while (wrap.firstChild) wrap.removeChild(wrap.firstChild);
    wrap.appendChild(shell);
    root.setAttribute('data-tshell', '1');

    function resultText() {
      var clone = outCol.cloneNode(true);
      var b = clone.querySelector('.ts-bar');
      if (b) b.remove();
      return txt(clone);
    }
    shell.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ts]');
      if (!b) return;
      var s = resultText();
      if (!s || s === '—') { toast('املا البيانات الأول عشان تطلع نتيجة'); return; }
      if (b.getAttribute('data-ts') === 'copy') {
        copyText(s).then(function () { toast('النتيجة اتنسخت'); })
          .catch(function () { toast('المتصفح منع النسخ — حدد النص وانسخه يدوي'); });
      } else {
        var nm = (document.title || 'volthub').replace(/\s*—.*$/, '').trim();
        download(s, (nm || 'volthub') + ' - نتيجة.txt');
        toast('بيتحمل ملف بالنتيجة');
      }
    });

    try { window.parent.postMessage({ vhFrame: 1, h: document.body.scrollHeight }, '*'); } catch (e) {}
    return true;
  }

  window.VH_SHELL = { apply: apply };
})();
