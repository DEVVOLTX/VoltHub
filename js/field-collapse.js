/* ============================================================
   VoltHub — صفحة المجال: الاتجاه ٤ (مراحل مطوية + شريط ملتصق)
   ------------------------------------------------------------
   الملف ده بيشتغل بعد ما app.js يرسم صفحة المجال، وبيرتّب نفس
   المحتوى اللي موجود من غير ما يشيل حاجة:

     • كل مرحلة بقت صف واحد (عنوانها + عدد خطواتها + تقدمها).
     • المرحلة اللي المستخدم فيها (أول مرحلة لسه ما خلصتش) بتفتح
       لوحدها، والباقي على ضغطة — أكورديون، مرحلة واحدة مفتوحة.
     • شريط ملتصق تحت الهيدر: اسم المجال + أرقام المراحل (تدوس
       تنقلك) + المرحلة الحالية + نسبة التقدم.

   كل اللي جوه المرحلة (الخطوات، الفيديوهات، البوستر، اختبار
   المرحلة، المشروع) زي ما هو — بنخفي الحاوية بس.

   ما بيلمسش:
     • علامات الإنجاز (localStorage/Supabase) — نفس الـ checkboxes
     • الاختبارات (exams.js) والفيديوهات والبوسترات
     • لينكات المراحل القديمة (#stage-N) ولينكات الخطوات
     • طريقة العرض «الشجرة» (بنستسلم لها لو هي شغالة)
     • مجال اللغات (langs) اللي ليه رحلة مختلفة (jn-band)
   ============================================================ */
(function () {
  'use strict';

  var K_OPEN = 'volthub.fields.openStage.v1';   /* مرحلة مفتوحة لكل مجال */
  var BAR_H_MIN = 4;                            /* أقل من ٤ مراحل = مفيش شريط */
  var MIN_SCREENS = 1.6;                        /* صفحة أقصر من ١.٦ شاشة = مفيش شريط */

  var reduceMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function reduced() { return !!(reduceMQ && reduceMQ.matches); }
  function scrollMode() { return reduced() ? 'auto' : 'smooth'; }

  var openMap = {};
  try { openMap = JSON.parse(localStorage.getItem(K_OPEN) || '{}') || {}; } catch (e) { openMap = {}; }

  function saveOpen(fid, pi) {
    openMap[fid] = pi;
    try { localStorage.setItem(K_OPEN, JSON.stringify(openMap)); } catch (e) {}
  }

  function fieldId() {
    var m = /^#\/f\/([A-Za-z0-9_-]+)/.exec(location.hash || '');
    return m ? m[1] : '';
  }

  /* إيه اللي اللينك بيطلبه؟ مرحلة (#stage-5 أو /roadmap/stage-5) أو خطوة معيّنة */
  function hashTarget() {
    var h = location.hash || '';
    var ms = /stage-(\d+)/.exec(h);
    if (ms) return { pi: parseInt(ms[1], 10) };
    var mStep = /^#\/f\/[A-Za-z0-9_-]+\/roadmap\/([^/?#]+)/.exec(h);
    if (mStep) return { step: decodeURIComponent(mStep[1]) };
    return null;
  }

  /* نفس قاعدة app.js في تحويل id الخطوة لـcssId — اللينك بيجي بالشكل ده */
  function cssId(id) { return String(id).replace(/[^a-zA-Z0-9_-]/g, '-'); }

  function stepPhase(root, sid) {
    var want = cssId(sid);
    var all = root.querySelectorAll('.chk input[data-step]');
    for (var i = 0; i < all.length; i++) {
      if (all[i].dataset.step === sid || cssId(all[i].dataset.step) === want) {
        return all[i].closest('.phase');
      }
    }
    var byId = document.getElementById('step-' + want);
    return byId ? byId.closest('.phase') : null;
  }

  function navH() {
    var nav = document.querySelector('.vhx-nav');
    return nav ? Math.round(nav.getBoundingClientRect().height) : 0;
  }
  /* المسافة اللي الشريط بيتثبت عندها = آخر شريط ملتصق فوقه (شريط التقدم) */
  function stickTop() {
    var dock = document.querySelector('.dock');
    if (dock) {
      var cs = getComputedStyle(dock);
      if (cs.position === 'sticky' || cs.position === 'fixed') {
        var t = parseFloat(cs.top);
        if (isFinite(t)) return Math.round(t + dock.getBoundingClientRect().height);
      }
    }
    return navH();
  }

  var cur = { root: null, fid: '', phases: [], stats: [], bar: null, openPi: 0, raf: false };

  /* ---------- إحصاء مرحلة: كام خطوة وكام خلصوا ---------- */
  function statOf(p) {
    return {
      total: p.querySelectorAll('.step').length,
      done: p.querySelectorAll('.step.done').length
    };
  }

  function fieldProgress(stats) {
    var t = 0, d = 0;
    stats.forEach(function (s) { t += s.total; d += s.done; });
    return { total: t, done: d, pct: t ? Math.round(d / t * 100) : 0 };
  }

  /* ---------- رأس المرحلة: زرار بيفتح ويقفل ---------- */
  function buildHead(p, pi, s) {
    var head = p.querySelector('.phase-head');
    if (!head || head.dataset.fcHead) return;
    var num = head.querySelector('.phase-num');
    var h3 = head.querySelector('h3');
    var title = h3 ? h3.textContent.trim() : '';

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'phase-head vhfc-head';
    btn.dataset.fcHead = '1';
    btn.dataset.pi = String(pi);
    if (num) btn.appendChild(num);

    var txt = document.createElement('span');
    txt.className = 'vhfc-txt';
    var t = document.createElement('span');
    t.className = 'vhfc-t';
    t.textContent = title;
    var meta = document.createElement('span');
    meta.className = 'vhfc-m';
    var prog = document.createElement('span');
    prog.className = 'vhfc-prog';
    var fill = document.createElement('i');
    prog.appendChild(fill);
    var cnt = document.createElement('span');
    cnt.className = 'vhfc-c';
    meta.appendChild(prog);
    meta.appendChild(cnt);
    txt.appendChild(t);
    txt.appendChild(meta);
    btn.appendChild(txt);

    var chev = document.createElement('span');
    chev.className = 'vhfc-chev';
    chev.setAttribute('aria-hidden', 'true');
    chev.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
    btn.appendChild(chev);

    head.parentNode.replaceChild(btn, head);
    paintHead(btn, s);
  }

  function paintHead(btn, s) {
    var pct = s.total ? Math.round(s.done / s.total * 100) : 0;
    var fill = btn.querySelector('.vhfc-prog i');
    if (fill) fill.style.width = pct + '%';
    var c = btn.querySelector('.vhfc-c');
    if (c) c.textContent = s.total + ' خطوات · ' + s.done + ' مكتملة';
    var ph = btn.closest('.phase');
    if (ph) ph.classList.toggle('vhfc-done', s.total > 0 && s.done === s.total);
  }

  /* ---------- الشريط الملتصق ---------- */
  function buildBar(root, fid, phases, stats) {
    var wrap = document.createElement('div');
    wrap.className = 'vhfc-bar';
    wrap.setAttribute('role', 'navigation');
    wrap.setAttribute('aria-label', 'مراحل المسار');

    var name = document.createElement('span');
    name.className = 'vhfc-name';
    var h1 = document.querySelector('.fh-title');
    name.textContent = h1 ? h1.textContent.trim() : '';

    var track = document.createElement('div');
    track.className = 'vhfc-track';
    phases.forEach(function (p, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'vhfc-chip';
      b.dataset.pi = String(i);
      b.textContent = String(i + 1);
      b.setAttribute('aria-label', 'المرحلة ' + (i + 1));
      track.appendChild(b);
    });

    var curT = document.createElement('span');
    curT.className = 'vhfc-cur';

    var pos = document.createElement('span');
    pos.className = 'vhfc-pos';
    var posIn = document.createElement('span');
    posIn.setAttribute('dir', 'ltr');
    pos.appendChild(posIn);

    var pct = document.createElement('span');
    pct.className = 'vhfc-pct';
    var pctIn = document.createElement('span');
    pctIn.setAttribute('dir', 'ltr');
    pct.appendChild(pctIn);

    var line = document.createElement('i');
    line.className = 'vhfc-line';
    var lineFill = document.createElement('b');
    line.appendChild(lineFill);

    wrap.appendChild(name);
    wrap.appendChild(track);
    wrap.appendChild(curT);
    wrap.appendChild(pos);
    wrap.appendChild(pct);
    wrap.appendChild(line);

    var skBar = root.querySelector('.sk-bar');
    if (skBar && skBar.parentNode) skBar.parentNode.insertBefore(wrap, skBar.nextSibling);
    else root.insertBefore(wrap, root.firstChild);

    wrap.addEventListener('click', function (e) {
      var chip = e.target.closest ? e.target.closest('.vhfc-chip') : null;
      if (!chip) return;
      var pi = parseInt(chip.dataset.pi, 10);
      if (!isFinite(pi)) return;
      openStage(pi, true);
    });

    return wrap;
  }

  function paintBar() {
    var bar = cur.bar;
    if (!bar) return;
    var fp = fieldProgress(cur.stats);
    var pos = bar.querySelector('.vhfc-pos span');
    if (pos) pos.textContent = (cur.openPi + 1) + '/' + cur.phases.length;
    var pct = bar.querySelector('.vhfc-pct span');
    if (pct) pct.textContent = fp.pct + '%';
    var fill = bar.querySelector('.vhfc-line b');
    if (fill) fill.style.width = fp.pct + '%';
    var title = cur.phases[cur.openPi] && cur.phases[cur.openPi].querySelector('.vhfc-t');
    var curT = bar.querySelector('.vhfc-cur');
    if (curT && title) curT.textContent = 'المرحلة ' + (cur.openPi + 1) + ' · ' + title.textContent;
    var chips = bar.querySelectorAll('.vhfc-chip');
    for (var i = 0; i < chips.length; i++) {
      var s = cur.stats[i] || { total: 0, done: 0 };
      chips[i].classList.toggle('is-cur', i === cur.openPi);
      chips[i].classList.toggle('is-done', s.total > 0 && s.done === s.total);
    }
    var tr = bar.querySelector('.vhfc-track');
    if (tr) tr.classList.toggle('is-over', tr.scrollWidth > tr.clientWidth + 4);
  }

  /* النزول على مرحلة مع مساحة الشرائط الملتصقة فوق */
  function jumpTo(pi) {
    var p = cur.phases[pi];
    if (!p) return;
    var y = p.getBoundingClientRect().top + window.pageYOffset -
      (stickTop() + (cur.bar ? cur.bar.offsetHeight : 0) + 10);
    y = Math.max(0, y);
    if (Math.abs(window.pageYOffset - y) < 24) return;
    try { window.scrollTo({ top: y, behavior: scrollMode() }); } catch (e) { window.scrollTo(0, y); }
  }

  /* الشريط بيتزحلق على المرحلة الحالية عشان تبان (خصوصًا على الموبايل) */
  function centerChip() {
    if (!cur.bar) return;
    var tr = cur.bar.querySelector('.vhfc-track');
    var chip = cur.bar.querySelector('.vhfc-chip.is-cur');
    if (!tr || !chip) return;
    var cr = chip.getBoundingClientRect();
    var trr = tr.getBoundingClientRect();
    if (cr.left >= trr.left - 2 && cr.right <= trr.right + 2) return;
    var delta = (cr.left + cr.width / 2) - (trr.left + trr.width / 2);
    tr.scrollLeft += delta;
  }

  /* ---------- فتح مرحلة ---------- */
  function openStage(pi, scroll) {
    if (!cur.phases.length) return;
    pi = Math.max(0, Math.min(cur.phases.length - 1, pi));
    cur.openPi = pi;
    cur.phases.forEach(function (p, i) {
      var on = i === pi;
      p.classList.toggle('vhfc-collapsed', !on);
      var h = p.querySelector('.vhfc-head');
      if (h) h.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    saveOpen(cur.fid, pi);
    paintBar();
    setTimeout(centerChip, 30);
    if (scroll) jumpTo(pi);
  }

  /* ---------- الترتيب الكامل ---------- */
  function enhance(root, fid) {
    var phases = [].slice.call(root.querySelectorAll('.phase'));
    if (!phases.length) return;
    if (root.querySelector('.jn-band')) return;            /* مجال اللغات: رحلة مختلفة */
    var tree = root.querySelector('.sk-tree');
    if (tree && !tree.hidden) return;                      /* طريقة العرض «الشجرة» شغالة */

    var stats = phases.map(statOf);
    var target = hashTarget();
    var openPi = null;

    if (target) {
      if (typeof target.pi === 'number' && target.pi >= 0 && target.pi < phases.length) openPi = target.pi;
      else if (target.step) {
        var ph = stepPhase(root, target.step);
        if (ph) {
          var idx = phases.indexOf(ph);
          if (idx !== -1) openPi = idx;
        }
      }
    }
    if (openPi === null && typeof openMap[fid] === 'number') {
      var saved = openMap[fid];
      if (saved >= 0 && saved < phases.length) openPi = saved;
    }
    if (openPi === null) {
      openPi = 0;
      for (var i = 0; i < stats.length; i++) {
        if (stats[i].total > 0 && stats[i].done < stats[i].total) { openPi = i; break; }
      }
    }

    cur.root = root; cur.fid = fid; cur.phases = phases; cur.stats = stats; cur.openPi = openPi;

    phases.forEach(function (p, pi) {
      p.classList.add('vhfc-stage');
      buildHead(p, pi, stats[pi]);
    });

    cur.bar = null;
    if (phases.length >= BAR_H_MIN && document.body.scrollHeight > window.innerHeight * MIN_SCREENS) {
      cur.bar = buildBar(root, fid, phases, stats);
    }

    root.dataset.fc = '1';
    openStage(openPi, false);
    layout();
    /* لينك جاي على مرحلة أو خطوة: بعد الطي بننزل عليها تاني (المواضع اتغيّرت) */
    if (target) {
      setTimeout(function () { jumpTo(openPi); }, 140);
      setTimeout(function () { jumpTo(openPi); }, 600);
    }

    /* الضغط على رأس مرحلة */
    if (!root.dataset.fcWired) {
      root.dataset.fcWired = '1';
      root.addEventListener('click', function (e) {
        var h = e.target.closest ? e.target.closest('.vhfc-head') : null;
        if (!h) return;
        var pi = parseInt(h.dataset.pi, 10);
        if (!isFinite(pi)) return;
        if (pi === cur.openPi && !h.closest('.phase').classList.contains('vhfc-collapsed')) {
          /* ضغطة تانية على المفتوحة = تقفلها (والشريط بيفضل يقول آخر مرحلة) */
          h.closest('.phase').classList.add('vhfc-collapsed');
          h.setAttribute('aria-expanded', 'false');
          return;
        }
        openStage(pi, false);
      });
    }
  }

  function treeVisible() {
    var t = document.querySelector('#tabBody .sk-tree');
    return !!(t && !t.hidden);
  }

  function layout() {
    if (cur.bar) {
      /* في طريقة العرض «الشجرة» الشريط مالوش لازمة — الشجرة عندها تنقّلها */
      cur.bar.style.display = treeVisible() ? 'none' : '';
      cur.bar.style.top = stickTop() + 'px';
      paintBar();
    }
  }

  /* ---------- التحديث مع أي تغيير في الصفحة ---------- */
  var pending = null;
  function scan(force) {
    var root = document.getElementById('tabBody');
    if (!root) return;
    var fid = fieldId();
    if (!fid) return;
    if (!force && root.dataset.fc === '1' && cur.root === root) return;
    if (!root.querySelector('.phase')) return;
    if (root.dataset.fc === '1' && cur.root === root) { layout(); return; }
    enhance(root, fid);
  }
  function schedule(force) {
    clearTimeout(pending);
    pending = setTimeout(function () { scan(force); }, 80);
  }

  document.addEventListener('DOMContentLoaded', function () { schedule(); setTimeout(function () { schedule(); }, 500); });
  window.addEventListener('load', function () { setTimeout(function () { schedule(); }, 200); });
  window.addEventListener('hashchange', function () { schedule(); setTimeout(function () { schedule(true); }, 450); });

  /* إعادة الرسم من app.js (تصفير التقدم، أرشفة…) بيغيّر #tabBody نفسه */
  if (window.MutationObserver) {
    var mo = new MutationObserver(function () { schedule(); });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  /* سويتش القائمة/الشجرة */
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('.sk-tab') : null;
    if (!t) return;
    setTimeout(function () { schedule(true); }, 60);
  }, true);

  /* علامة إنجاز اتغيرت → تحديث الأرقام من غير إعادة رسم */
  document.addEventListener('change', function (e) {
    var i = e.target;
    if (!i || !i.dataset || !i.dataset.step || !cur.root) return;
    var row = i.closest('.step');
    setTimeout(function () {
      if (row) row.classList.toggle('done', !!i.checked);
      cur.stats = cur.phases.map(statOf);
      cur.phases.forEach(function (p, pi) {
        var h = p.querySelector('.vhfc-head');
        if (h) paintHead(h, cur.stats[pi]);
      });
      paintBar();
    }, 0);
  }, true);

  /* الشريط بيفضل ملتصق تحت الهيدر وشريط التقدم */
  window.addEventListener('resize', function () { layout(); }, { passive: true });
  window.addEventListener('orientationchange', function () { setTimeout(layout, 250); });
  if (reduceMQ && reduceMQ.addEventListener) reduceMQ.addEventListener('change', function () { layout(); });

  /* بعد ما app.js ينزل على مرحلة/خطوة، بنعيد النزول مع مساحة الشرائط الملتصقة */
  var _scrollTo = window.scrollTo;
  window.addEventListener('hashchange', function () {
    var t = hashTarget();
    if (!t) return;
    setTimeout(function () {
      if (!cur.root) return;
      var p = null;
      if (typeof t.pi === 'number') p = cur.phases[t.pi];
      else if (t.step) p = stepPhase(cur.root, t.step);
      if (!p) return;
      var idx = cur.phases.indexOf(p);
      if (idx !== -1 && idx !== cur.openPi) openStage(idx, false);
      jumpTo(idx);
    }, 220);
  });

  /* أول تشغيل: لو الصفحة مرسومة أصلاً (سكريبت متأخر أو تحميل مباشر على لينك) */
  schedule();
  setTimeout(function () { schedule(); }, 250);

  /* للاختبار من الكونسول */
  window.VH_FIELD_COLLAPSE = { open: openStage, scan: function () { schedule(true); } };
})();
