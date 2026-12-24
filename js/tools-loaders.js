/* ============================================================
   VoltHub — tools-loaders.js
   «٢٠ لودر CSS» — معرض لودرات جاهزة للنسخ، معاينة فاتح وغامق،
   وصفحة شبكة فيها العشرين مع بعض.

   بيتسجّل على window.VOLTHUB_TOOLS زي باقي ملفات الأدوات
   (tools-lab.js و tools-extra.js و tools-files.js)، ومش بيلمس
   tools.js نفسه. الستايل جوه الملف وبيتحقن مرة واحدة.
   مفيش مكتبات خارجية، ومفيش صور — كله CSS.
   ============================================================ */
(function () {
  'use strict';

  var T = window.VOLTHUB_TOOLS;
  if (!T || !T.meta || typeof T.mount !== 'function') return;

  /* ============================================================
     ١) الستايل — بيتحقن مرة واحدة في الصفحة
     ============================================================ */
  var CSS = [
    /* إطار الأداة */
    '.ldr{color:var(--text,#eae7f7);--ldr-c:#a855f7}',
    '.ldr-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 11px}',
    '.ldr-tabs{display:flex;gap:4px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:3px}',
    '.ldr-tab{font:inherit;font-size:12px;font-weight:700;color:rgba(234,231,247,.62);background:transparent;border:0;border-radius:9px;padding:7px 12px;cursor:pointer;white-space:nowrap}',
    '.ldr-tab:hover{color:#eae7f7}',
    '.ldr-tab.on{background:linear-gradient(135deg,#7c3aed,#a855f7);color:#fff}',
    '.ldr-tab .n{font-size:10.5px;opacity:.8;margin-inline-start:4px}',
    '.ldr-sws{display:flex;align-items:center;gap:6px;margin-inline-start:auto}',
    '.ldr-sws .lbl{font-size:11px;color:rgba(234,231,247,.55)}',
    '.ldr-sw{width:20px;height:20px;border-radius:50%;border:2px solid transparent;background:var(--s);cursor:pointer;padding:0;box-shadow:0 0 0 1px rgba(255,255,255,.18)}',
    '.ldr-sw.on{border-color:#fff;box-shadow:0 0 0 2px rgba(255,255,255,.35)}',
    /* نافذة المتصفح */
    '.ldr-win{border:1px solid rgba(255,255,255,.14);border-radius:13px;overflow:hidden;background:#111119;--ldr-track:rgba(255,255,255,.16);--ldr-txt:#f2f2f7}',
    '.ldr-win[data-bg="light"]{background:#f5f5f8;--ldr-track:rgba(20,20,28,.12);--ldr-txt:#16161d}',
    '.ldr-bar{display:flex;align-items:center;gap:8px;padding:7px 10px;border-bottom:1px solid rgba(255,255,255,.10);background:rgba(255,255,255,.04)}',
    '.ldr-win[data-bg="light"] .ldr-bar{background:rgba(20,20,28,.05);border-bottom-color:rgba(20,20,28,.10)}',
    '.ldr-dots{display:flex;gap:4px}',
    '.ldr-dots i{width:7px;height:7px;border-radius:50%;background:#ff5f57}',
    '.ldr-dots i:nth-child(2){background:#febc2e}',
    '.ldr-dots i:nth-child(3){background:#28c840}',
    '.ldr-file{font-family:var(--font-mono,ui-monospace,monospace);font-size:10.5px;direction:ltr;color:rgba(234,231,247,.62);background:rgba(255,255,255,.06);border-radius:99px;padding:2px 9px;margin:0 auto;max-width:80%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.ldr-win[data-bg="light"] .ldr-file{color:#4b4b57;background:rgba(20,20,28,.06)}',
    '.ldr-stage{display:grid;place-items:center;min-height:158px;padding:20px 16px;overflow:hidden}',
    /* شريط التحكم */
    '.ldr-ctl{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:9px 0 0}',
    '.ldr-seg{display:flex;gap:3px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);border-radius:10px;padding:3px}',
    '.ldr-seg button{font:inherit;font-size:11.5px;color:rgba(234,231,247,.62);background:transparent;border:0;border-radius:7px;padding:5px 11px;cursor:pointer}',
    '.ldr-seg button.on{background:rgba(168,85,247,.28);color:#fff}',
    '.ldr-btn{display:inline-flex;align-items:center;gap:6px;font:inherit;font-size:12px;font-weight:700;color:#fff;background:linear-gradient(135deg,#7c3aed,#a855f7);border:0;border-radius:10px;padding:8px 13px;cursor:pointer}',
    '.ldr-btn:hover{filter:brightness(1.08)}',
    '.ldr-btn.ghost{background:transparent;border:1px solid rgba(255,255,255,.16);color:#eae7f7;font-weight:600}',
    '.ldr-btn.ghost:hover{border-color:rgba(168,85,247,.6);background:rgba(168,85,247,.12)}',
    '.ldr-btn svg{width:14px;height:14px;display:block}',
    '.ldr-pos{font-size:11.5px;color:rgba(234,231,247,.55);font-family:var(--font-mono,ui-monospace,monospace);white-space:nowrap}',
    '.ldr-navgrp{display:flex;align-items:center;gap:7px;margin-inline-start:auto}',
    /* فهرس الأرقام */
    '.ldr-idx{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:5px;margin:12px 0 0}',
    '.ldr-idx button{display:flex;align-items:center;gap:7px;font:inherit;font-size:11.5px;text-align:start;color:rgba(234,231,247,.68);background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.09);border-radius:9px;padding:6px 9px;cursor:pointer}',
    '.ldr-idx button:hover{border-color:rgba(168,85,247,.5);color:#fff}',
    '.ldr-idx button.on{background:rgba(168,85,247,.20);border-color:rgba(168,85,247,.65);color:#fff}',
    '.ldr-idx b{font-family:var(--font-mono,ui-monospace,monospace);font-size:10.5px;font-weight:600;color:rgba(234,231,247,.42);min-width:14px}',
    '.ldr-idx button.on b{color:#e9c9ff}',
    /* الكود */
    '.ldr-det{margin:11px 0 0;border:1px solid rgba(255,255,255,.10);border-radius:11px;background:rgba(255,255,255,.03)}',
    '.ldr-det summary{font-size:12px;font-weight:700;padding:9px 12px;cursor:pointer;list-style:none}',
    '.ldr-det summary::-webkit-details-marker{display:none}',
    '.ldr-det summary::before{content:"‹";display:inline-block;margin-inline-end:7px;transition:transform .15s;color:rgba(234,231,247,.5)}',
    '.ldr-det[open] summary::before{transform:rotate(-90deg)}',
    '.ldr-code{margin:0;padding:0 12px 12px;font-family:var(--font-mono,ui-monospace,monospace);font-size:10.5px;line-height:1.85;direction:ltr;text-align:left;color:#cdd7e2;white-space:pre-wrap;word-break:break-word;max-height:260px;overflow:auto}',
    /* الشبكة */
    '.ldr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(136px,1fr));gap:9px}',
    '.ldr-tile{position:relative;margin:0}',
    '.ldr-tile .ldr-stage{min-height:104px;padding:12px 10px}',
    '.ldr-tile .ldr-bar{padding:5px 7px;gap:5px}',
    '.ldr-tile .ldr-file{font-size:9px;padding:1px 7px}',
    '.ldr-tile .ldr-dots i{width:5px;height:5px}',
    '.ldr-tile .cap{display:flex;align-items:center;gap:5px;margin-top:5px;font-size:10.5px;color:rgba(234,231,247,.6)}',
    '.ldr-tile .cap b{font-family:var(--font-mono,ui-monospace,monospace);color:rgba(234,231,247,.38);font-weight:600}',
    '.ldr-tile .cap button{margin-inline-start:auto;background:transparent;border:1px solid rgba(255,255,255,.14);border-radius:7px;color:rgba(234,231,247,.7);cursor:pointer;padding:2px 6px;font:inherit;font-size:10px}',
    '.ldr-tile .cap button:hover{color:#fff;border-color:rgba(168,85,247,.6)}',
    '.ldr-note{font-size:11px;line-height:1.8;color:rgba(234,231,247,.5);margin:12px 0 0}',
    '.ldr-note b{color:rgba(234,231,247,.75);font-weight:700}',
    '.ldr-sig{font-size:10px;color:rgba(234,231,247,.34);letter-spacing:.4px;margin:10px 0 0;direction:ltr;text-align:end}',
    /* احترام تقليل الحركة: الشكل الثابت لكل لودر يفضل مفهوم */
    '@media (prefers-reduced-motion: reduce){.ldr-stage *,.ldr-stage *::before,.ldr-stage *::after{animation:none!important}}'
  ].join('\n');

  /* ============================================================
     ٢) اللودرات العشرين
     كل لودر: الاسم بالعربي + اسم الملف زي الفيديو + HTML + CSS.
     الـCSS مكتوب بنفس الشكل اللي بيتنسخ للمستخدم بالظبط، عشان
     اللي في المعاينة هو اللي في الكود — مفيش نسختين.
     ============================================================ */
  var LOADERS = [
    {
      slug: 'bouncing-ball', ar: 'كرة نطّاطة',
      html: '<div class="ld-bouncing-ball"><span class="ball"></span><span class="ground"></span></div>',
      css: '.ld-bouncing-ball{position:relative;width:58px;height:60px}\n' +
           '.ld-bouncing-ball .ball{position:absolute;left:50%;bottom:16px;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:var(--ldr-c);animation:ld-ball .9s cubic-bezier(.5,0,.55,1) infinite}\n' +
           '.ld-bouncing-ball .ground{position:absolute;left:8px;right:8px;bottom:9px;height:2px;border-radius:2px;background:var(--ldr-track)}\n' +
           '@keyframes ld-ball{0%,100%{transform:translateY(0) scale(1,.88)}50%{transform:translateY(-26px) scale(1,1)}}'
    },
    {
      slug: 'spinner-arc', ar: 'قوس بيلف',
      html: '<div class="ld-spinner-arc"></div>',
      css: '.ld-spinner-arc{width:44px;height:44px;border-radius:50%;border:3px solid var(--ldr-track);border-top-color:var(--ldr-c);animation:ld-spin .8s linear infinite}\n' +
           '@keyframes ld-spin{to{transform:rotate(360deg)}}'
    },
    {
      slug: 'bouncing-dots', ar: 'تلات نقط بتنط',
      html: '<div class="ld-bouncing-dots"><i></i><i></i><i></i></div>',
      css: '.ld-bouncing-dots{display:flex;align-items:flex-end;gap:7px;height:26px}\n' +
           '.ld-bouncing-dots i{width:10px;height:10px;border-radius:50%;background:var(--ldr-c);opacity:.6;animation:ld-dots .9s ease-in-out infinite}\n' +
           '.ld-bouncing-dots i:nth-child(2){animation-delay:.12s}\n' +
           '.ld-bouncing-dots i:nth-child(3){animation-delay:.24s}\n' +
           '@keyframes ld-dots{0%,100%{transform:translateY(0);opacity:.45}50%{transform:translateY(-13px);opacity:1}}'
    },
    {
      slug: 'pulse-rings', ar: 'حلقات بتنبض',
      html: '<div class="ld-pulse-rings"><span></span><span></span><span></span></div>',
      css: '.ld-pulse-rings{position:relative;width:50px;height:50px}\n' +
           '.ld-pulse-rings span{position:absolute;inset:0;border-radius:50%;border:2px solid var(--ldr-c);transform:scale(.72);opacity:.7;animation:ld-ring 1.8s ease-out infinite}\n' +
           '.ld-pulse-rings span:nth-child(2){animation-delay:.6s}\n' +
           '.ld-pulse-rings span:nth-child(3){animation-delay:1.2s}\n' +
           '@keyframes ld-ring{0%{transform:scale(.35);opacity:.95}75%{opacity:.18}100%{transform:scale(1);opacity:0}}'
    },
    {
      slug: 'indeterminate-bar', ar: 'شريط ماشي',
      html: '<div class="ld-indeterminate-bar"><span></span></div>',
      css: '.ld-indeterminate-bar{position:relative;width:160px;max-width:100%;height:6px;border-radius:6px;background:var(--ldr-track);overflow:hidden}\n' +
           '.ld-indeterminate-bar span{position:absolute;top:0;bottom:0;left:0;width:42%;border-radius:6px;background:var(--ldr-c);animation:ld-indet 1.3s cubic-bezier(.65,.05,.36,1) infinite}\n' +
           '@keyframes ld-indet{0%{transform:translateX(-110%)}100%{transform:translateX(260%)}}'
    },
    {
      slug: 'skeleton-shimmer', ar: 'سكلتون بلمعة',
      html: '<div class="ld-skeleton"><span class="row"></span><span class="row"></span><span class="row"></span><span class="row"></span></div>',
      css: '.ld-skeleton{width:172px;max-width:100%}\n' +
           '.ld-skeleton .row{position:relative;display:block;height:9px;border-radius:6px;background:var(--ldr-track);margin-bottom:8px;overflow:hidden}\n' +
           '.ld-skeleton .row:nth-child(1){width:58%;height:13px}\n' +
           '.ld-skeleton .row:nth-child(3){width:88%}\n' +
           '.ld-skeleton .row:nth-child(4){width:68%}\n' +
           '.ld-skeleton .row::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.42),transparent);transform:translateX(-100%);animation:ld-shim 1.5s linear infinite}\n' +
           '@keyframes ld-shim{to{transform:translateX(100%)}}'
    },
    {
      slug: 'orbit', ar: 'قمر بيلف',
      html: '<div class="ld-orbit"><span class="ring"></span><span class="core"></span><span class="moon"></span></div>',
      css: '.ld-orbit{position:relative;width:54px;height:54px}\n' +
           '.ld-orbit .ring{position:absolute;inset:0;border-radius:50%;border:1px dashed var(--ldr-track)}\n' +
           '.ld-orbit .core{position:absolute;left:50%;top:50%;width:13px;height:13px;margin:-6.5px 0 0 -6.5px;border-radius:50%;background:var(--ldr-c);opacity:.4}\n' +
           '.ld-orbit .moon{position:absolute;inset:0;animation:ld-spin 1.15s linear infinite}\n' +
           '.ld-orbit .moon::before{content:"";position:absolute;left:50%;top:-5px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:var(--ldr-c)}'
    },
    {
      slug: 'equalizer-bars', ar: 'أعمدة صوت',
      html: '<div class="ld-equalizer"><i></i><i></i><i></i><i></i><i></i></div>',
      css: '.ld-equalizer{display:flex;align-items:center;gap:5px;height:36px}\n' +
           '.ld-equalizer i{width:6px;height:100%;border-radius:4px;background:var(--ldr-c);transform:scaleY(.45);transform-origin:50% 50%;animation:ld-eq .9s ease-in-out infinite}\n' +
           '.ld-equalizer i:nth-child(2){animation-delay:.1s}\n' +
           '.ld-equalizer i:nth-child(3){animation-delay:.2s}\n' +
           '.ld-equalizer i:nth-child(4){animation-delay:.3s}\n' +
           '.ld-equalizer i:nth-child(5){animation-delay:.4s}\n' +
           '@keyframes ld-eq{0%,100%{transform:scaleY(.3)}50%{transform:scaleY(1)}}'
    },
    {
      slug: 'square-morph', ar: 'مربع بيتحول',
      html: '<div class="ld-square-morph"></div>',
      css: '.ld-square-morph{width:34px;height:34px;background:var(--ldr-c);border-radius:4px;animation:ld-morph 1.7s ease-in-out infinite}\n' +
           '@keyframes ld-morph{0%,100%{border-radius:4px;transform:rotate(0)}50%{border-radius:50%;transform:rotate(180deg)}}'
    },
    {
      slug: 'liquid-fill', ar: 'سايل بيتملي',
      html: '<div class="ld-liquid"><span class="fill"></span></div>',
      css: '.ld-liquid{position:relative;width:52px;height:52px;border-radius:15px;border:2px solid var(--ldr-track);overflow:hidden}\n' +
           '.ld-liquid .fill{position:absolute;left:-12%;right:-12%;bottom:-10%;height:62%;border-radius:50% 50% 0 0/16px 16px 0 0;background:var(--ldr-c);animation:ld-liquid 2.1s ease-in-out infinite}\n' +
           '@keyframes ld-liquid{0%,100%{transform:translateY(3px) scaleX(1)}50%{transform:translateY(-7px) scaleX(1.06)}}'
    },
    {
      slug: 'dot-grid-wave', ar: 'شبكة نقط بموجة',
      html: '<div class="ld-dot-grid"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>',
      css: '.ld-dot-grid{display:grid;grid-template-columns:repeat(3,11px);gap:7px}\n' +
           '.ld-dot-grid i{width:11px;height:11px;border-radius:50%;background:var(--ldr-c);opacity:.55;animation:ld-wave 1.15s ease-in-out infinite}\n' +
           '.ld-dot-grid i:nth-child(2){animation-delay:.1s}.ld-dot-grid i:nth-child(3){animation-delay:.2s}\n' +
           '.ld-dot-grid i:nth-child(4){animation-delay:.1s}.ld-dot-grid i:nth-child(5){animation-delay:.2s}.ld-dot-grid i:nth-child(6){animation-delay:.3s}\n' +
           '.ld-dot-grid i:nth-child(7){animation-delay:.2s}.ld-dot-grid i:nth-child(8){animation-delay:.3s}.ld-dot-grid i:nth-child(9){animation-delay:.4s}\n' +
           '@keyframes ld-wave{0%,100%{transform:scale(.7);opacity:.4}50%{transform:scale(1);opacity:1}}'
    },
    {
      slug: 'infinity-trail', ar: 'مسار اللانهاية',
      html: '<div class="ld-infinity"><svg viewBox="0 0 76 40" aria-hidden="true"><path d="M38,20 C38,6 16,6 16,20 C16,34 38,34 38,20 C38,6 60,6 60,20 C60,34 38,34 38,20"/></svg></div>',
      css: '.ld-infinity{width:78px;height:42px}\n' +
           '.ld-infinity svg{width:100%;height:100%;display:block;overflow:visible}\n' +
           '.ld-infinity path{fill:none;stroke:var(--ldr-c);stroke-width:4;stroke-linecap:round;stroke-dasharray:62 250;animation:ld-inf 1.9s linear infinite}\n' +
           '@keyframes ld-inf{to{stroke-dashoffset:-312}}'
    },
    {
      slug: 'flipping-square', ar: 'مربع بيتقلب',
      html: '<div class="ld-flip"></div>',
      css: '.ld-flip{width:30px;height:30px;border-radius:6px;background:var(--ldr-c);animation:ld-flip 1.5s ease-in-out infinite}\n' +
           '@keyframes ld-flip{0%{transform:rotateY(0)}50%{transform:rotateY(180deg)}100%{transform:rotateY(360deg)}}'
    },
    {
      slug: 'gradient-ring', ar: 'حلقة متدرجة',
      html: '<div class="ld-grad-ring"></div>',
      css: '.ld-grad-ring{width:52px;height:52px;border-radius:50%;background:conic-gradient(from 0deg,transparent 0 18%,var(--ldr-c) 88%,transparent 100%);animation:ld-spin 1.1s linear infinite;-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 6px),#000 calc(100% - 6px));mask:radial-gradient(farthest-side,transparent calc(100% - 6px),#000 calc(100% - 6px))}'
    },
    {
      slug: 'typing-dots', ar: 'نقط بتكتب',
      html: '<div class="ld-typing"><i></i><i></i><i></i></div>',
      css: '.ld-typing{display:flex;align-items:center;gap:5px;padding:10px 13px;border-radius:15px;background:var(--ldr-track)}\n' +
           '.ld-typing i{width:7px;height:7px;border-radius:50%;background:var(--ldr-c);opacity:.4;animation:ld-type 1.2s ease-in-out infinite}\n' +
           '.ld-typing i:nth-child(2){animation-delay:.15s}.ld-typing i:nth-child(3){animation-delay:.3s}\n' +
           '@keyframes ld-type{0%,60%,100%{opacity:.35;transform:translateY(0)}30%{opacity:1;transform:translateY(-4px)}}'
    },
    {
      slug: 'spoke-spinner', ar: 'عجلة بشعاعات',
      html: '<div class="ld-spokes"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>',
      css: '.ld-spokes{position:relative;width:46px;height:46px}\n' +
           '.ld-spokes span{position:absolute;left:50%;top:2px;width:4px;height:12px;margin-left:-2px;border-radius:2px;background:var(--ldr-c);transform-origin:50% 21px;animation:ld-spoke 1s linear infinite}\n' +
           '.ld-spokes span:nth-child(1){transform:rotate(0deg);animation-delay:-1s}\n' +
           '.ld-spokes span:nth-child(2){transform:rotate(45deg);animation-delay:-.875s}\n' +
           '.ld-spokes span:nth-child(3){transform:rotate(90deg);animation-delay:-.75s}\n' +
           '.ld-spokes span:nth-child(4){transform:rotate(135deg);animation-delay:-.625s}\n' +
           '.ld-spokes span:nth-child(5){transform:rotate(180deg);animation-delay:-.5s}\n' +
           '.ld-spokes span:nth-child(6){transform:rotate(225deg);animation-delay:-.375s}\n' +
           '.ld-spokes span:nth-child(7){transform:rotate(270deg);animation-delay:-.25s}\n' +
           '.ld-spokes span:nth-child(8){transform:rotate(315deg);animation-delay:-.125s}\n' +
           '@keyframes ld-spoke{0%{opacity:1}100%{opacity:.12}}'
    },
    {
      slug: 'percent-bar', ar: 'شريط بنسبة',
      html: '<div class="ld-percent"><span class="top"><span>بيجهّز الفيديو</span><span>٦٤٪</span></span><span class="track"><span class="fill"></span></span></div>',
      css: '.ld-percent{width:186px;max-width:100%}\n' +
           '.ld-percent .top{display:flex;justify-content:space-between;font:600 11px/1.4 Cairo,system-ui,sans-serif;color:var(--ldr-txt);margin-bottom:7px}\n' +
           '.ld-percent .track{display:block;height:7px;border-radius:7px;background:var(--ldr-track);overflow:hidden}\n' +
           '.ld-percent .fill{position:relative;display:block;width:64%;height:100%;border-radius:7px;background:var(--ldr-c);overflow:hidden}\n' +
           '.ld-percent .fill::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);transform:translateX(-100%);animation:ld-shim 1.6s linear infinite}'
    },
    {
      slug: 'chasing-squares', ar: 'مربعين بيتلاحقوا',
      html: '<div class="ld-chase"><span></span><span></span></div>',
      css: '.ld-chase{position:relative;width:40px;height:40px;animation:ld-spin 2.4s linear infinite}\n' +
           '.ld-chase span{position:absolute;width:17px;height:17px;border:2px solid var(--ldr-c);border-radius:4px}\n' +
           '.ld-chase span:nth-child(1){top:0;left:0}\n' +
           '.ld-chase span:nth-child(2){bottom:0;right:0}'
    },
    {
      slug: 'text-shimmer', ar: 'نص بلمعة',
      html: '<div class="ld-text">بيتم التحميل…</div>',
      css: '.ld-text{font:700 19px/1.2 Cairo,system-ui,sans-serif;background:linear-gradient(90deg,rgba(128,134,150,.42) 0 30%,var(--ldr-c) 50%,rgba(128,134,150,.42) 70% 100%);background-size:250% 100%;background-position:60% 0;-webkit-background-clip:text;background-clip:text;color:transparent;animation:ld-text 2.2s linear infinite}\n' +
           '@keyframes ld-text{0%{background-position:150% 0}100%{background-position:-60% 0}}'
    },
    {
      slug: 'battery-charge', ar: 'بطارية بتتشحن',
      html: '<div class="ld-battery"><i></i><i></i><i></i><i></i></div>',
      css: '.ld-battery{position:relative;display:flex;align-items:center;gap:3px;width:66px;height:28px;padding:3px;border:2px solid var(--ldr-track);border-radius:7px}\n' +
           '.ld-battery::after{content:"";position:absolute;right:-6px;top:50%;width:4px;height:10px;margin-top:-5px;border-radius:0 2px 2px 0;background:var(--ldr-track)}\n' +
           '.ld-battery i{flex:1;height:100%;border-radius:2px;background:var(--ldr-c);opacity:.22;animation:ld-bat 2s linear infinite}\n' +
           '.ld-battery i:nth-child(2){animation-delay:.5s}.ld-battery i:nth-child(3){animation-delay:1s}.ld-battery i:nth-child(4){animation-delay:1.5s}\n' +
           '@keyframes ld-bat{0%,12%{opacity:1}40%,100%{opacity:.22}}'
    }
  ];

  /* ============================================================
     ٣) الأداة
     ============================================================ */
  var ACCENTS = ['#a855f7', '#e9f04a', '#22d3ee', '#3ddc97', '#ffffff'];
  var ARD = '٠١٢٣٤٥٦٧٨٩';
  function toAr(n) { return String(n).replace(/[0-9]/g, function (d) { return ARD[+d]; }); }
  function el(html) {
    var t = document.createElement('template');
    t.innerHTML = String(html).trim();
    return t.content.firstElementChild;
  }
  function injectCSS() {
    if (document.getElementById('vh-ldr-css')) return;
    var s = document.createElement('style');
    s.id = 'vh-ldr-css';
    s.textContent = CSS + '\n' + LOADERS.map(function (l) { return l.css; }).join('\n');
    document.head.appendChild(s);
  }
  /* اسم الكلاس الجذري للودر — بيتقري من الـHTML عشان يبقى مصدر واحد */
  function rootClass(l) {
    var m = String(l.html).match(/class="([^"]+)"/);
    return m ? m[1].split(/\s+/)[0] : 'ld-' + l.slug;
  }
  /* الكود اللي بيتنسخ: HTML + CSS، ومستقل تمامًا عن الأداة */
  function snippet(l, accent) {
    var cls = rootClass(l);
    return '<!-- ' + l.ar + ' · ' + l.slug + ' -->\n' +
      l.html + '\n' +
      '<style>\n' +
      '/* ' + cls + ' — لودر CSS خالص، مفيش JS */\n' +
      '.' + cls + '{--ldr-c:' + accent + ';--ldr-track:rgba(128,134,150,.30);--ldr-txt:#16161d}\n' +
      '@media (prefers-color-scheme:dark){.' + cls + '{--ldr-txt:#f2f2f7}}\n' +
      l.css + '\n' +
      '@media (prefers-reduced-motion:reduce){.' + cls + ' *{animation:none!important}}\n' +
      '</style>\n';
  }
  function copyText(txt, done) {
    var ok = function () { done(true); };
    var bad = function () { done(false); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(ok, function () { legacy(); });
    } else legacy();
    function legacy() {
      try {
        var ta = document.createElement('textarea');
        ta.value = txt;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        var okc = document.execCommand('copy');
        ta.remove();
        okc ? ok() : bad();
      } catch (e) { bad(); }
    }
  }

  function loadersTool(root) {
    injectCSS();
    var st = { i: 0, bg: 'dark', accent: ACCENTS[0], view: 'one' };

    var ui = el(
      '<div class="ldr">' +
        '<div class="ldr-top">' +
          '<div class="ldr-tabs" role="tablist" aria-label="طريقة العرض">' +
            '<button type="button" class="ldr-tab on" data-view="one" role="tab" aria-selected="true">لودر واحد</button>' +
            '<button type="button" class="ldr-tab" data-view="grid" role="tab" aria-selected="false">الشبكة<span class="n">٢٠</span></button>' +
          '</div>' +
          '<div class="ldr-sws"><span class="lbl">اللون</span>' +
            ACCENTS.map(function (c, i) {
              return '<button type="button" class="ldr-sw' + (i === 0 ? ' on' : '') + '" data-c="' + c + '" style="--s:' + c + '" aria-label="لون اللودر ' + toAr(i + 1) + '"></button>';
            }).join('') +
          '</div>' +
        '</div>' +

        '<div data-pane="one">' +
          '<div class="ldr-win" data-bg="dark" data-win>' +
            '<div class="ldr-bar"><span class="ldr-dots"><i></i><i></i><i></i></span><span class="ldr-file" data-file>loader.bouncing-ball</span></div>' +
            '<div class="ldr-stage" data-stage></div>' +
          '</div>' +
          '<div class="ldr-ctl">' +
            '<div class="ldr-seg" role="group" aria-label="خلفية المعاينة">' +
              '<button type="button" data-bg="light">فاتح</button>' +
              '<button type="button" data-bg="dark" class="on">غامق</button>' +
            '</div>' +
            '<button type="button" class="ldr-btn" data-copy>' + COPY_ICO + 'نسخ الكود</button>' +
            '<span class="ldr-navgrp">' +
              '<button type="button" class="ldr-btn ghost" data-step="-1">السابق</button>' +
              '<span class="ldr-pos" data-pos></span>' +
              '<button type="button" class="ldr-btn ghost" data-step="1">التالي</button>' +
            '</span>' +
          '</div>' +
          '<div class="ldr-idx" data-idx></div>' +
          '<details class="ldr-det"><summary>الكود الكامل — HTML و CSS</summary>' +
            '<pre class="ldr-code" data-code dir="ltr"></pre></details>' +
        '</div>' +

        '<div data-pane="grid" hidden>' +
          '<div class="ldr-grid" data-grid></div>' +
        '</div>' +

        '<p class="ldr-note">' +
          '<b>كل لودر لوحده:</b> HTML + CSS بس، مفيش JavaScript ولا صور ولا مكتبات. ' +
          'اللون بيتغير من المتغير <code>--ldr-c</code>، والألوان الفاتحة والغامقة بتتظبط لوحدها في الثيم الغامق. ' +
          'وبيحترم <code>prefers-reduced-motion</code> — الحركة بتقف والشكل بيفضل مفهوم.' +
        '</p>' +
        '<p class="ldr-sig">Design by A. Essam</p>' +
      '</div>'
    );
    root.appendChild(ui);

    var $ = function (s) { return ui.querySelector(s); };
    var stage = $('[data-stage]'), fileEl = $('[data-file]'), codeEl = $('[data-code]');
    var idxEl = $('[data-idx]'), gridEl = $('[data-grid]'), posEl = $('[data-pos]');
    var win = $('[data-win]');

    /* فهرس الأرقام */
    idxEl.innerHTML = LOADERS.map(function (l, i) {
      return '<button type="button" data-go="' + i + '"><b>' + toAr(i + 1) + '</b>' + l.ar + '</button>';
    }).join('');

    /* الشبكة — العشرين مع بعض */
    gridEl.innerHTML = LOADERS.map(function (l, i) {
      return '<figure class="ldr-tile">' +
        '<div class="ldr-win" data-bg="dark" data-tile-win="' + i + '">' +
          '<div class="ldr-bar"><span class="ldr-dots"><i></i><i></i><i></i></span>' +
            '<span class="ldr-file">loader.' + l.slug + '</span></div>' +
          '<div class="ldr-stage">' + l.html + '</div>' +
        '</div>' +
        '<figcaption class="cap"><b>' + toAr(i + 1) + '</b>' + l.ar +
          '<button type="button" data-copy-i="' + i + '" aria-label="انسخ كود ' + l.ar + '">نسخ</button>' +
        '</figcaption>' +
      '</figure>';
    }).join('');

    function paint() {
      var l = LOADERS[st.i];
      stage.innerHTML = l.html;
      fileEl.textContent = 'loader.' + l.slug;
      codeEl.textContent = snippet(l, st.accent);
      posEl.textContent = toAr(st.i + 1) + ' من ' + toAr(LOADERS.length);
      win.setAttribute('data-bg', st.bg);
      Array.prototype.forEach.call(idxEl.children, function (b, i) {
        b.classList.toggle('on', i === st.i);
      });
      Array.prototype.forEach.call(ui.querySelectorAll('[data-bg]'), function (b) {
        if (b.tagName === 'BUTTON') b.classList.toggle('on', b.getAttribute('data-bg') === st.bg);
      });
      Array.prototype.forEach.call(ui.querySelectorAll('[data-tile-win]'), function (w) {
        w.setAttribute('data-bg', st.bg);
      });
    }

    function go(i) {
      st.i = (i + LOADERS.length) % LOADERS.length;
      paint();
    }
    function toast(msg) {
      var t = document.createElement('div');
      t.textContent = msg;
      t.style.cssText = 'position:fixed;inset-inline:0;bottom:16px;margin:auto;width:max-content;max-width:90%;' +
        'background:#1c1633;color:#fff;border:1px solid rgba(168,85,247,.55);border-radius:99px;' +
        'padding:8px 16px;font:600 12px Cairo,system-ui,sans-serif;z-index:9999;box-shadow:0 10px 30px rgba(0,0,0,.45)';
      document.body.appendChild(t);
      setTimeout(function () { t.remove(); }, 1800);
    }

    ui.addEventListener('click', function (e) {
      var t = e.target.closest('button, [data-tile-win]');
      if (!t) return;

      if (t.hasAttribute('data-view')) {
        st.view = t.getAttribute('data-view');
        ui.querySelectorAll('[data-view]').forEach(function (b) {
          var on = b.getAttribute('data-view') === st.view;
          b.classList.toggle('on', on);
          if (b.hasAttribute('role')) b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        $('[data-pane="one"]').hidden = st.view !== 'one';
        $('[data-pane="grid"]').hidden = st.view !== 'grid';
        return;
      }
      if (t.hasAttribute('data-c')) {
        st.accent = t.getAttribute('data-c');
        ui.style.setProperty('--ldr-c', st.accent);
        ui.querySelectorAll('[data-c]').forEach(function (b) { b.classList.toggle('on', b === t); });
        codeEl.textContent = snippet(LOADERS[st.i], st.accent);
        return;
      }
      if (t.hasAttribute('data-bg')) { st.bg = t.getAttribute('data-bg'); paint(); return; }
      if (t.hasAttribute('data-step')) { go(st.i + Number(t.getAttribute('data-step'))); return; }
      if (t.hasAttribute('data-go')) { go(Number(t.getAttribute('data-go'))); return; }
      if (t.hasAttribute('data-copy')) {
        copyText(snippet(LOADERS[st.i], st.accent), function (ok) {
          toast(ok ? 'الكود اتنسخ — الصقه في مشروعك' : 'المتصفح منع النسخ، حدد الكود من تحت');
        });
        return;
      }
      if (t.hasAttribute('data-copy-i')) {
        var l = LOADERS[Number(t.getAttribute('data-copy-i'))];
        copyText(snippet(l, st.accent), function (ok) {
          toast(ok ? 'كود «' + l.ar + '» اتنسخ' : 'المتصفح منع النسخ');
        });
        return;
      }
      if (t.hasAttribute('data-tile-win')) {
        st.i = Number(t.getAttribute('data-tile-win'));
        paint();
        var tab = ui.querySelector('[data-view="one"]');
        tab.click();
        ui.scrollIntoView({ block: 'start' });
      }
    });

    paint();
  }

  /* ============================================================
     ٤) التسجيل
     ============================================================ */
  var COPY_ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5.5 15H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v.5"/></svg>';
  var ICON = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="8.5" stroke="rgba(168,85,247,.32)" stroke-width="3"/>' +
    '<path d="M12 3.5A8.5 8.5 0 0 1 20.5 12" stroke="url(#vh-ldr-g)" stroke-width="3" stroke-linecap="round"/>' +
    '<defs><linearGradient id="vh-ldr-g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#a855f7"/><stop offset="1" stop-color="#22d3ee"/></linearGradient></defs></svg>';

  T.meta.loaders = {
    title: '٢٠ لودر CSS جاهز',
    icon: ICON,
    desc: 'عشرين لودر CSS بمعاينة فاتح وغامق وكود جاهز للنسخ، وصفحة شبكة فيها العشرين'
  };

  var prevMount = T.mount;
  T.mount = function (id, root) {
    if (id === 'loaders') {
      try { loadersTool(root); }
      catch (e) { root.innerHTML = '<div class="out">الأداة وقعت وهي بتفتح: ' + (e && e.message ? e.message : e) + '</div>'; }
      return true;
    }
    return prevMount.call(T, id, root);
  };
})();
