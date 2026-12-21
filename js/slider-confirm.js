/* ============================================================
   VoltHub — slider-confirm.js
   «اسحب للتأكيد»: كومبوننت مستقل بيحقن الستايل بتاعه بنفسه.
   مفيش مكتبات، مفيش أي طلب شبكة، وشغّال على أي صفحة في الموقع.

   الاستخدام:
     VHSliderConfirm.open({
       title: 'رستر التطبيق',
       sub: 'وصف قصير تحت العنوان',
       action: 'ارستر التطبيق',      // النص اللي على المقبض
       approved: 'رستر التطبيق',     // اللي بيتكتب في كارت «تم»
       details: [{ k: 'هيتمسح', v: 'التقدم والملاحظات' }],
       tone: 'danger' | 'brand',
       onComplete: function () {}    // بيتنادى مرة واحدة بالظبط
     });

   السحب الجزئي بيرجع لمكانه ومالوش أي أثر، والضغطة لوحدها كمان.
   الكيبورد: role=slider على المقبض، الأسهم بتزوّد/تنقّص، Home/End،
   Enter/Space بيكمّل، Esc بيلغي.
   ============================================================ */
(function () {
  'use strict';

  var CSS_ID = 'vscCSS';
  var uid = 0;
  var current = null;

  var RM = false;
  try { RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { RM = false; }

  /* ---------- قراءة الجهاز والمتصفح (للكارت اللي بعد التأكيد) ---------- */
  function browserName() {
    var ua = navigator.userAgent || '';
    if (/Edg\//.test(ua)) return 'Edge';
    if (/OPR\/|Opera/.test(ua)) return 'Opera';
    if (/SamsungBrowser/.test(ua)) return 'Samsung Internet';
    if (/Firefox\/|FxiOS/.test(ua)) return 'Firefox';
    if (/CriOS/.test(ua)) return 'Chrome (iOS)';
    if (/Chrome\//.test(ua)) return 'Chrome';
    if (/Safari\//.test(ua)) return 'Safari';
    return 'متصفح تاني';
  }

  function deviceName() {
    var ua = navigator.userAgent || '';
    var plat = (navigator.userAgentData && navigator.userAgentData.platform) || '';
    if (/Android/.test(ua)) return 'أندرويد';
    if (/iPhone|iPod/.test(ua)) return 'آيفون';
    if (/iPad/.test(ua)) return 'آيباد';
    if (/Windows/.test(plat || ua)) return 'ويندوز';
    if (/macOS|Mac OS X|MacIntel/.test(plat || ua)) return 'ماك';
    if (/CrOS/.test(ua)) return 'كروم بوك';
    if (/Linux/.test(plat || ua)) return 'لينكس';
    return 'جهاز';
  }

  function timeLabel() {
    var d = new Date();
    try {
      return new Intl.DateTimeFormat('ar-EG', {
        day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'
      }).format(d);
    } catch (e) {
      return d.toLocaleString();
    }
  }

  /* ---------- الستايل ---------- */
  function ensureCSS() {
    if (document.getElementById(CSS_ID)) return;
    var st = document.createElement('style');
    st.id = CSS_ID;
    st.textContent = [
      '.vsc-ov{position:fixed;inset:0;z-index:12000;display:flex;align-items:center;justify-content:center;',
      '  padding:18px;background:rgba(5,6,14,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}',
      '.vsc-panel{position:relative;width:100%;max-width:460px;border-radius:22px;padding:22px 20px 18px;',
      '  border:1px solid rgba(255,255,255,.16);color:#eef2fb;',
      '  background:radial-gradient(560px 220px at 100% 0%,rgba(0,212,232,.14),transparent 70%),',
      '             radial-gradient(480px 240px at 0% 100%,rgba(124,58,237,.24),transparent 72%),',
      '             linear-gradient(170deg,#151a30,#0b0e1c 70%);',
      '  box-shadow:0 40px 90px -40px #000,inset 0 1px 0 rgba(255,255,255,.14);',
      '  animation:vscIn .22s ease-out both}',
      '@keyframes vscIn{from{opacity:0;transform:translateY(10px) scale(.985)}to{opacity:1;transform:none}}',
      '.vsc-x{position:absolute;inset-inline-end:12px;inset-block-start:10px;width:32px;height:32px;border-radius:50%;',
      '  border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);color:#cbd5e6;font:inherit;',
      '  font-size:15px;line-height:1;cursor:pointer;display:grid;place-items:center}',
      '.vsc-x:hover{border-color:rgba(255,255,255,.4);color:#fff}',
      '.vsc-t{margin:0 0 6px;font-family:var(--font-dis,"Cairo",system-ui,sans-serif);font-size:20px;font-weight:900;line-height:1.4}',
      '.vsc-sub{margin:0 0 14px;font-size:13.5px;line-height:1.85;color:#a9b4c9}',
      '.vsc-det{list-style:none;margin:0 0 16px;padding:0;display:flex;flex-direction:column;gap:7px}',
      '.vsc-det li{display:flex;gap:10px;align-items:baseline;font-size:12.5px;line-height:1.7;color:#c3cddf}',
      '.vsc-det b{flex:none;min-width:64px;color:#8f9db6;font-weight:800}',
      '.vsc-det.danger b{color:#ff9b9b}',
      /* السلايدر */
      '.vsc-sl{position:relative;height:60px;border-radius:99px;overflow:hidden;',
      '  border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);',
      '  box-shadow:inset 0 2px 10px rgba(0,0,0,.45);user-select:none;-webkit-user-select:none;',
      '  touch-action:pan-y;direction:rtl}',
      '.vsc-sl.brand{--vsc-c1:#00d4e8;--vsc-c2:#7c3aed}',
      '.vsc-sl.danger{--vsc-c1:#ff5a6a;--vsc-c2:#c026d3}',
      '.vsc-fill{position:absolute;inset-block:0;inset-inline-start:0;width:calc(var(--vsc-p,0) * 100%);',
      '  background:linear-gradient(90deg,var(--vsc-c2,#7c3aed),var(--vsc-c1,#00d4e8));opacity:.42}',
      '.vsc-lab{position:absolute;inset:0;display:grid;place-items:center;padding:0 64px;font-size:13.5px;font-weight:800;',
      '  line-height:1.3;text-align:center;color:#dbe4f5;opacity:calc(1 - var(--vsc-p,0) * 1.5);pointer-events:none;letter-spacing:.2px}',
      '.vsc-knob{position:absolute;inset-block:5px;inset-inline-start:calc(5px + var(--vsc-p,0) * (100% - 60px));',
      '  width:50px;border-radius:50px;display:grid;place-items:center;cursor:grab;',
      '  background:linear-gradient(180deg,#ffffff,#cfd8ea);color:#131726;',
      '  box-shadow:0 6px 16px rgba(0,0,0,.45);touch-action:none;outline:none}',
      '.vsc-knob:active{cursor:grabbing}',
      '.vsc-knob:focus-visible{box-shadow:0 0 0 3px rgba(0,212,232,.75),0 6px 16px rgba(0,0,0,.45)}',
      '.vsc-knob svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}',
      '.vsc-sl.done{--vsc-p:1}',
      '.vsc-sl.lock .vsc-knob{cursor:default}',
      '.vsc-hint{margin:10px 0 0;font-size:11.5px;color:#7d8aa0;text-align:center}',
      /* كارت «تم» */
      '.vsc-done{display:none;text-align:center;padding:6px 2px 2px;animation:vscIn .2s ease-out both}',
      '.vsc-done.on{display:block}',
      '.vsc-chk{width:62px;height:62px;margin:0 auto 10px;border-radius:50%;display:grid;place-items:center;',
      '  background:rgba(57,229,140,.16);border:1px solid rgba(57,229,140,.55);box-shadow:0 0 0 8px rgba(57,229,140,.07)}',
      '.vsc-chk svg{width:28px;height:28px;fill:none;stroke:#39e58c;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}',
      '.vsc-dt{font-family:var(--font-dis,"Cairo",system-ui,sans-serif);font-size:17px;font-weight:900;margin:0 0 12px}',
      '.vsc-rows{margin:0 0 14px;padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.045);',
      '  border:1px solid rgba(255,255,255,.09);display:flex;flex-direction:column;gap:8px;text-align:start}',
      '.vsc-row{display:flex;gap:10px;align-items:baseline;font-size:12.5px;line-height:1.6}',
      '.vsc-row b{flex:none;min-width:74px;color:#8f9db6;font-weight:800}',
      '.vsc-row span{color:#dfe7f5;min-width:0;overflow-wrap:anywhere}',
      '.vsc-close{width:100%;padding:13px 18px;border-radius:14px;border:0;font:inherit;font-weight:900;font-size:14.5px;',
      '  cursor:pointer;color:#0b0e18;background:linear-gradient(180deg,#ffffff,#c9d4e6)}',
      '.vsc-close:focus-visible{outline:3px solid rgba(0,212,232,.8);outline-offset:2px}',
      /* تقليل الحركة */
      '.vsc-rm .vsc-panel,.vsc-rm .vsc-done{animation:none}',
      '.vsc-rm .vsc-knob,.vsc-rm .vsc-fill,.vsc-rm .vsc-lab{transition:none}',
      '.vsc-anim .vsc-knob{transition:inset-inline-start .26s cubic-bezier(.22,1.4,.5,1)}',
      '.vsc-anim .vsc-fill{transition:width .26s cubic-bezier(.22,1.4,.5,1)}',
      '@media(max-width:420px){.vsc-panel{padding:18px 15px 15px;border-radius:18px}.vsc-t{font-size:18px}.vsc-sl{height:56px}',
      '  .vsc-lab{font-size:12px;padding:0 58px}}'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ---------- بناء الكومبوننت ---------- */
  function open(opts) {
    ensureCSS();
    var o = opts || {};
    var id = 'vsc' + (++uid);
    var resolveFn = null;
    var promise = new Promise(function (res) { resolveFn = res; });

    var details = (o.details || []).map(function (d) {
      if (!d) return '';
      return '<li><b>' + esc(d.k || '') + '</b><span>' + esc(d.v || '') + '</span></li>';
    }).join('');

    var ov = document.createElement('div');
    ov.className = 'vsc-ov' + (RM ? ' vsc-rm' : '');
    ov.innerHTML =
      '<div class="vsc-panel" role="dialog" aria-modal="true" aria-labelledby="' + id + '-t">' +
        '<button class="vsc-x" type="button" aria-label="إلغاء">✕</button>' +
        '<h2 class="vsc-t" id="' + id + '-t">' + esc(o.title || 'تأكيد') + '</h2>' +
        (o.sub ? '<p class="vsc-sub">' + esc(o.sub) + '</p>' : '') +
        (details ? '<ul class="vsc-det ' + (o.tone === 'danger' ? 'danger' : '') + '">' + details + '</ul>' : '') +
        '<div class="vsc-sl ' + (o.tone === 'danger' ? 'danger' : 'brand') + '" id="' + id + '-sl">' +
          '<div class="vsc-fill"></div>' +
          '<span class="vsc-lab">' + esc(o.hint || 'اسحب المقبض لآخر الشريط') + '</span>' +
          '<div class="vsc-knob" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" ' +
            'aria-label="' + esc(o.action || 'اسحب للتأكيد') + '" aria-describedby="' + id + '-h">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6 8.5 12l6 6"/></svg>' +
          '</div>' +
        '</div>' +
        '<p class="vsc-hint" id="' + id + '-h">' + esc(o.action || 'اسحب للتأكيد') + ' — الضغط لوحده أو السحب الجزئي مش بيعمل حاجة.</p>' +
        '<div class="vsc-done">' +
          '<div class="vsc-chk"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12.6 9.6 17.7 19.5 6.9"/></svg></div>' +
          '<p class="vsc-dt">' + esc(o.doneTitle || 'اتعمل') + '</p>' +
          '<div class="vsc-rows">' +
            '<div class="vsc-row"><b>اللي اتأكد</b><span>' + esc(o.approved || o.title || '') + '</span></div>' +
            '<div class="vsc-row"><b>الجهاز</b><span>' + esc(deviceName()) + '</span></div>' +
            '<div class="vsc-row"><b>المتصفح</b><span>' + esc(browserName()) + '</span></div>' +
            '<div class="vsc-row"><b>الوقت</b><span>' + esc(timeLabel()) + '</span></div>' +
          '</div>' +
          '<button class="vsc-close" type="button">تمام</button>' +
        '</div>' +
      '</div>';

    var panel = ov.querySelector('.vsc-panel');
    var track = ov.querySelector('.vsc-sl');
    var knob = ov.querySelector('.vsc-knob');
    var done = ov.querySelector('.vsc-done');
    var closeBtn = ov.querySelector('.vsc-close');
    var xBtn = ov.querySelector('.vsc-x');

    var p = 0;
    var drag = false;
    var startX = 0;
    var baseP = 0;
    var travel = 1;
    var finished = false;
    var fired = false;
    var prevFocus = document.activeElement;

    function paint() {
      track.style.setProperty('--vsc-p', p.toFixed(4));
      knob.setAttribute('aria-valuenow', String(Math.round(p * 100)));
    }

    function measure() {
      travel = Math.max(1, track.getBoundingClientRect().width - 60);
    }

    function animateOn(on) {
      if (RM) return;
      track.classList.toggle('vsc-anim', !!on);
    }

    function complete() {
      if (finished) return;
      finished = true;
      drag = false;
      p = 1;
      animateOn(true);
      paint();
      track.classList.add('done', 'lock');
      try { if (navigator.vibrate) navigator.vibrate(10); } catch (e) {}
      /* الفعل بيتنفّذ مرة واحدة بس — بعد قفل الشريط */
      if (!fired) {
        fired = true;
        try { if (typeof o.onComplete === 'function') o.onComplete(); } catch (e) {}
        resolveFn(true);
      }
      setTimeout(function () {
        track.style.display = 'none';
        var hint = ov.querySelector('.vsc-hint');
        if (hint) hint.style.display = 'none';
        done.classList.add('on');
        closeBtn.focus({ preventScroll: true });
      }, RM ? 0 : 240);
    }

    function reset() {
      p = 0;
      animateOn(true);
      paint();
      setTimeout(function () { animateOn(false); }, RM ? 0 : 280);
    }

    function close(ok) {
      if (!ov.parentNode) return;
      ov.parentNode.removeChild(ov);
      document.documentElement.style.overflow = '';
      current = null;
      if (!fired) { fired = true; resolveFn(!!ok); }
      if (prevFocus && prevFocus.focus) { try { prevFocus.focus({ preventScroll: true }); } catch (e) {} }
    }

    /* ---------- سحب بالماوس واللمس ---------- */
    function onDown(e) {
      if (finished) return;
      if (e.button != null && e.button !== 0) return;
      drag = true;
      startX = e.clientX;
      baseP = p;
      measure();
      animateOn(false);
      try { (e.currentTarget || track).setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
    }

    function onMove(e) {
      if (!drag || finished) return;
      /* RTL: السحب لليسار بيقدّم */
      var d = (startX - e.clientX) / travel;
      p = Math.max(0, Math.min(1, baseP + d));
      paint();
      if (p >= 0.985) { complete(); }
    }

    function onUp() {
      if (!drag || finished) return;
      drag = false;
      /* السحب الجزئي بيرجع لمكانه ومش بينفّذ حاجة */
      if (p < 0.985) reset();
    }

    /* كل أحداث السحب على الشريط نفسه (المقبض جواه، فالأحداث بتطلع له).
       الضغط على الشريط مش بينطّ المقبض لمكان الضغط — السحب بس هو اللي بيحرّكه. */
    track.addEventListener('pointerdown', onDown);
    track.addEventListener('pointermove', onMove);
    track.addEventListener('pointerup', onUp);
    track.addEventListener('pointercancel', onUp);
    track.addEventListener('lostpointercapture', onUp);

    /* ---------- كيبورد ---------- */
    knob.addEventListener('keydown', function (e) {
      if (finished) {
        if (e.key === 'Escape') { e.preventDefault(); close(true); }
        return;
      }
      var step = e.shiftKey ? 25 : 10;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault(); p = Math.min(1, p + step / 100); paint();
        if (p >= 1) complete();
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault(); p = Math.max(0, p - step / 100); paint();
      } else if (e.key === 'Home') {
        e.preventDefault(); p = 0; paint();
      } else if (e.key === 'End') {
        e.preventDefault(); p = 1; paint(); complete();
      } else if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault(); complete();
      } else if (e.key === 'Escape') {
        e.preventDefault(); close(false);
      }
    });

    /* ---------- إغلاق ---------- */
    xBtn.addEventListener('click', function () { close(false); });
    closeBtn.addEventListener('click', function () { close(true); });
    ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(false); });
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(finished); return; }
      if (e.key !== 'Tab') return;
      var f = Array.prototype.filter.call(panel.querySelectorAll('button,[tabindex="0"]'), function (el) {
        return el.offsetParent !== null && !el.disabled;
      });
      if (!f.length) return;
      var i = f.indexOf(document.activeElement);
      if (e.shiftKey && (i <= 0)) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
    document.addEventListener('keydown', onKey, true);

    var obs = new MutationObserver(function () {
      if (!ov.parentNode) { document.removeEventListener('keydown', onKey, true); obs.disconnect(); }
    });

    document.body.appendChild(ov);
    document.documentElement.style.overflow = 'hidden';
    paint();
    measure();
    window.addEventListener('resize', measure);
    setTimeout(function () { try { knob.focus({ preventScroll: true }); } catch (e) {} }, 60);
    obs.observe(document.body, { childList: true });
    current = { close: close };

    return { promise: promise, close: function () { close(false); } };
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  window.VHSliderConfirm = {
    open: open,
    available: true,
    isOpen: function () { return !!current; },
    close: function () { if (current) current.close(); }
  };
})();
