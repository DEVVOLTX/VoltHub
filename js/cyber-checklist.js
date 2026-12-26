/* ============================================================
   VoltHub — فلتر مجموعات مرحلة «أمّن موقعك قبل النشر»
   ------------------------------------------------------------
   المرحلة دي ١٨ نقطة متقسمة على ٤ مجموعات (أسرار · وصول · شبكة
   ومدخلات · تحصين وصيانة). الموديول ده بيحط شريط فوق الخطوات:
   تختار مجموعة تشوف نقطها بس، وعدّاد اللي لسه متعلّمش عليه
   بيفضل ظاهر. الحالة نفسها (✓ كل خطوة) محفوظة أصلًا في تقدّم
   المسار على الجهاز، ومفيش حسابات ولا سيرفر هنا.

   ملف مستقل: مش بيلمس app.js ولا الـCSS بتاع الموقع — الستايل
   بيتحقن من هنا، والشريط بيتبني جوّه المرحلة نفسها.
   ============================================================ */
(function () {
  'use strict';

  var PHASE_IDX = 18;
  var PREFIX = 'cyber:' + PHASE_IDX + ':';
  var K_BAND = 'vh.cyber18.band.v1';
  var BANDS = [
    { key: 'secrets', name: 'أسرار', color: '#7c3aed' },
    { key: 'access', name: 'وصول', color: '#00d4e8' },
    { key: 'net', name: 'شبكة ومدخلات', color: '#a78bfa' },
    { key: 'keep', name: 'تحصين وصيانة', color: '#4ade80' }
  ];

  var CSS = ''
    + '.vh-ck{margin:14px 0 18px;padding:14px;border-radius:18px;border:1px solid rgba(255,255,255,.12);'
    + 'background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.025));}'
    + '.vh-ck-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}'
    + '.vh-ck-count{font-size:13px;font-weight:800;color:#f2f0ff}'
    + '.vh-ck-count b{color:#6cf3ff}'
    + '.vh-ck-bar{flex:1 1 160px;min-width:120px;height:7px;border-radius:99px;background:rgba(255,255,255,.1);overflow:hidden}'
    + '.vh-ck-bar i{display:block;height:100%;width:0;border-radius:99px;'
    + 'background:linear-gradient(90deg,#7c3aed,#00d4e8);transition:width .25s ease}'
    + '.vh-ck-reset{font:inherit;font-size:12px;font-weight:700;color:#b9b2dc;background:none;border:1px solid rgba(255,255,255,.16);'
    + 'border-radius:99px;padding:4px 11px;cursor:pointer}'
    + '.vh-ck-chips{display:flex;gap:8px;flex-wrap:wrap}'
    + '.vh-ck-chip{display:inline-flex;align-items:center;gap:7px;font:inherit;font-size:12.5px;font-weight:700;'
    + 'color:#c9c3ea;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.14);border-radius:99px;'
    + 'padding:6px 12px;cursor:pointer;transition:background .15s,border-color .15s,color .15s}'
    + '.vh-ck-chip:hover{background:rgba(255,255,255,.08);color:#fff}'
    + '.vh-ck-chip[aria-pressed="true"]{color:#0a0714;background:#a78bfa;border-color:#a78bfa;font-weight:800}'
    + '.vh-ck-chip i{font-style:normal;font-size:11px;font-weight:800;opacity:.75;font-variant-numeric:tabular-nums}'
    + '.vh-ck-chip[aria-pressed="true"] i{opacity:.9}'
    + '.vh-ck-dot{width:8px;height:8px;border-radius:50%;flex:0 0 auto}'
    + '.step.vh-ck-hide{display:none!important}'
    + '.vh-ck-empty{margin:8px 2px;font-size:13px;color:#b9b2dc}'
    + '@media(max-width:520px){.vh-ck{padding:11px;border-radius:16px}'
    + '.vh-ck-chip{font-size:12px;padding:5px 10px}.vh-ck-count{font-size:12.5px}}';

  function phaseData() {
    var D = window.VOLTHUB_DATA;
    if (!D || !D.fields) return null;
    var f = null;
    for (var i = 0; i < D.fields.length; i++) if (D.fields[i].id === 'cyber') { f = D.fields[i]; break; }
    if (!f || !f.phases || !f.phases[PHASE_IDX]) return null;
    return f.phases[PHASE_IDX];
  }

  function bandOf(step) {
    var t = String((step && step.title) || '');
    var b = (step && step.band) || '';
    if (b) return b;
    /* احتياطي: لو الداتا قديمة، بنعتمد على رقم الخطوة في نفس التقسيم */
    var i = (step && typeof step.order === 'number') ? step.order : -1;
    if (i < 0) return '';
    if (i < 4) return 'secrets';
    if (i < 10) return 'access';
    if (i < 14) return 'net';
    return 'keep';
  }

  function ensureCSS() {
    if (document.getElementById('vh-ck-css')) return;
    var st = document.createElement('style');
    st.id = 'vh-ck-css';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function stepInputs(sec) {
    var out = [];
    var list = sec.querySelectorAll('.chk input[data-step]');
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].dataset.step || '').indexOf(PREFIX) === 0) out.push(list[i]);
    }
    return out;
  }

  function mount() {
    if (!window.VOLTHUB_DATA) return;
    var secs = document.querySelectorAll('section.phase');
    for (var s = 0; s < secs.length; s++) {
      var sec = secs[s];
      var inputs = stepInputs(sec);
      if (!inputs.length) continue;
      if (sec.querySelector('.vh-ck')) { refresh(sec); continue; }
      build(sec, inputs);
    }
  }

  function build(sec, inputs) {
    ensureCSS();
    var ph = phaseData();
    var bandOfStep = {};
    if (ph && ph.steps) {
      for (var i = 0; i < ph.steps.length; i++) bandOfStep[ph.steps[i].id] = bandOf(ph.steps[i]);
    }

    /* كل خطوة بتاخد مجموعتها في data-vhband عشان الفلتر يشتغل عليها */
    var total = 0;
    for (var k = 0; k < inputs.length; k++) {
      var inp = inputs[k];
      var st = inp.closest('.step');
      if (!st) continue;
      var b = bandOfStep[inp.dataset.step] || '';
      if (b) st.setAttribute('data-vhband', b);
      total++;
    }

    var wrap = document.createElement('div');
    wrap.className = 'vh-ck';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'فلتر مجموعات المرحلة');

    var chips = '<button class="vh-ck-chip" type="button" data-band="" aria-pressed="true">الكل <i>0/' + total + '</i></button>';
    for (var b2 = 0; b2 < BANDS.length; b2++) {
      var band = BANDS[b2];
      var n = 0;
      for (var q = 0; q < inputs.length; q++) {
        var stq = inputs[q].closest('.step');
        if (stq && stq.getAttribute('data-vhband') === band.key) n++;
      }
      if (!n) continue;
      chips += '<button class="vh-ck-chip" type="button" data-band="' + band.key + '" aria-pressed="false">'
        + '<span class="vh-ck-dot" style="background:' + band.color + '"></span>'
        + band.name + ' <i>0/' + n + '</i></button>';
    }

    wrap.innerHTML = ''
      + '<div class="vh-ck-top">'
      + '<span class="vh-ck-count">لسه <b data-vh-left>' + total + '</b> من ' + total + ' متعلّمش عليهم</span>'
      + '<span class="vh-ck-bar"><i data-vh-fill></i></span>'
      + '<button class="vh-ck-reset" type="button" data-vh-reset>مسح العلامات</button>'
      + '</div>'
      + '<div class="vh-ck-chips">' + chips + '</div>';

    var note = sec.querySelector('.phase-note');
    if (note && note.parentNode) note.parentNode.insertBefore(wrap, note.nextSibling);
    else {
      var head = sec.querySelector('.phase-head');
      if (head && head.parentNode) head.parentNode.insertBefore(wrap, head.nextSibling);
      else sec.insertBefore(wrap, sec.firstChild);
    }

    wrap.addEventListener('click', function (e) {
      var chip = e.target.closest('.vh-ck-chip');
      if (chip) {
        var bandKey = chip.getAttribute('data-band') || '';
        try { localStorage.setItem(K_BAND, bandKey); } catch (err) {}
        applyBand(sec, bandKey);
        return;
      }
      if (e.target.closest('[data-vh-reset]')) {
        for (var r = 0; r < inputs.length; r++) {
          if (inputs[r].checked) {
            inputs[r].checked = false;
            inputs[r].dispatchEvent(new Event('change', { bubbles: true }));
          }
        }
        refresh(sec);
      }
    });

    /* تغيير علامة من أي مكان (الليست أو الشجرة) بيحدّث العدّاد */
    sec.addEventListener('change', function (e) {
      if (e.target && e.target.dataset && e.target.dataset.step) refresh(sec);
    });

    var saved = '';
    try { saved = localStorage.getItem(K_BAND) || ''; } catch (err) {}
    applyBand(sec, saved);
    refresh(sec);
  }

  function applyBand(sec, bandKey) {
    var wrap = sec.querySelector('.vh-ck');
    if (!wrap) return;
    var chips = wrap.querySelectorAll('.vh-ck-chip');
    for (var i = 0; i < chips.length; i++) {
      chips[i].setAttribute('aria-pressed', (chips[i].getAttribute('data-band') || '') === bandKey ? 'true' : 'false');
    }
    var steps = sec.querySelectorAll('.step');
    for (var s = 0; s < steps.length; s++) {
      var st = steps[s];
      var inp = st.querySelector('.chk input[data-step]');
      if (!inp || String(inp.dataset.step || '').indexOf(PREFIX) !== 0) continue;
      var hide = !!bandKey && st.getAttribute('data-vhband') !== bandKey;
      st.classList.toggle('vh-ck-hide', hide);
    }
  }

  function refresh(sec) {
    var wrap = sec.querySelector('.vh-ck');
    if (!wrap) return;
    var inputs = stepInputs(sec);
    var total = inputs.length;
    var done = 0;
    for (var i = 0; i < total; i++) if (inputs[i].checked) done++;
    var left = total - done;

    var leftEl = wrap.querySelector('[data-vh-left]');
    if (leftEl) leftEl.textContent = left;
    var fill = wrap.querySelector('[data-vh-fill]');
    if (fill) fill.style.width = total ? Math.round((done / total) * 100) + '%' : '0%';

    var chips = wrap.querySelectorAll('.vh-ck-chip');
    for (var c = 0; c < chips.length; c++) {
      var chip = chips[c];
      var bandKey = chip.getAttribute('data-band') || '';
      var n = 0, d = 0;
      for (var k = 0; k < total; k++) {
        var st = inputs[k].closest('.step');
        if (!st) continue;
        if (!bandKey || st.getAttribute('data-vhband') === bandKey) {
          n++;
          if (inputs[k].checked) d++;
        }
      }
      var badge = chip.querySelector('i');
      if (badge) badge.textContent = d + '/' + n;
    }
  }

  /* الموقع بيعيد رسم الصفحة مع كل تنقل، فبنعيد التركيب لما القسم يظهر */
  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    (window.requestAnimationFrame || window.setTimeout)(function () {
      scheduled = false;
      try { mount(); } catch (err) {}
    }, 16);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', schedule);
  } else {
    schedule();
  }
  window.addEventListener('hashchange', schedule);
  if (window.MutationObserver) {
    new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  }
})();
