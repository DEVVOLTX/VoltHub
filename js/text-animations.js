/* ============================================================
   VoltHub — حركات النص (js/text-animations.js)
   ------------------------------------------------------------
   صفحة «٢٠ حركة نص»: كل حركة بتشتغل هنا فعلاً، وبزرار ينسخ
   الكود اللي بيشغّلها بالظبط. عشان الكود المنسوخ يبقى هو هو اللي
   شغال، الـCSS والـJS بتاع كل حركة مكتوبين هنا كـsource وحيد:
     · css   = نص الـCSS اللي بيتحقن في الصفحة وبيتنسخ زي ما هو
     · html  = الماركب بتاع الحركة ({T} = النص، {D} = نسخة للـdata-text)
     · setup = دالة بتشتغل على العنصر؛ الكود المنسوخ = setup.toString()
   مفيش مكتبات، ولا كود منقول. CSS + JS عادي.
   ============================================================ */
(function () {
  'use strict';

  var REDUCED = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false, addEventListener: function () {} };
  var AR = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
  var AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

  function toAr(n) {
    return String(n).replace(/\d/g, function (d) { return AR_DIGITS[+d]; });
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var ANIMS = [];

  /* ============================================================
     ١ · الآلة الكاتبة — Typewriter
     ============================================================ */
  ANIMS.push({
    id: 'typewriter', num: 1, ar: 'الآلة الكاتبة', en: 'Typewriter', slug: 'typewriter',
    sample: 'VOLTHUB',
    desc: 'الحروف بتتكتب حرف ورا حرف بمؤشر بينور ويطفي. أحسن حاجة لعنوان الهيرو أول ما الصفحة تفتح، أو لسطر تعريف قصير.',
    html: '<span class="ta-tw"><span class="ta-tw-m">{T}</span><span class="ta-tw-t">{T}</span><i class="ta-tw-c"></i></span>',
    css: `.ta-tw{position:relative;display:inline-block;white-space:nowrap}
.ta-tw-m{visibility:hidden}
.ta-tw-t{position:absolute;top:0;bottom:0;inset-inline-start:0;overflow:hidden;width:0;white-space:nowrap;
  animation:taTwW 2.8s steps(9,end) infinite}
.ta-tw-c{position:absolute;top:.04em;bottom:.04em;left:0;width:3px;background:#00d4e8;
  animation:taTwPos 2.8s steps(9,end) infinite,taTwBlink .72s steps(1,end) infinite}
@keyframes taTwW{0%{width:0}40%,74%{width:100%}100%{width:0}}
@keyframes taTwPos{0%{left:0}40%,74%{left:100%}100%{left:0}}
@keyframes taTwBlink{0%,49%{opacity:1}50%,100%{opacity:0}}
.ta-tw:dir(rtl) .ta-tw-t{inset-inline-start:auto;inset-inline-end:0}
.ta-tw:dir(rtl) .ta-tw-c{left:auto;right:0;animation-name:taTwPosR,taTwBlink}
@keyframes taTwPosR{0%{right:0}40%,74%{right:100%}100%{right:0}}
@media (prefers-reduced-motion: reduce){.ta-tw-t,.ta-tw-c{animation:none}.ta-tw-t{width:100%}.ta-tw-c{opacity:0}}`
  });

  /* ============================================================
     ٢ · طلوع بتلاشي — Fade Up
     ============================================================ */
  ANIMS.push({
    id: 'fade-up', num: 2, ar: 'طلوع بتلاشي', en: 'Fade Up', slug: 'fade-up',
    sample: 'Focus',
    desc: 'الكلمة بتطلع من تحت وهي بتظهر، وبعدها بتختفي لفوق. أنضف حركة لعنوان أو كلمة مفتاحية في سكشن.',
    html: '<span class="ta-fu">{T}</span>',
    css: `.ta-fu{display:inline-block;animation:taFu 2.8s cubic-bezier(.16,.84,.3,1) infinite}
@keyframes taFu{0%{opacity:0;transform:translateY(22px)}24%,66%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-14px)}}
@media (prefers-reduced-motion: reduce){.ta-fu{animation:none;opacity:1}}`
  });

  /* ============================================================
     ٣ · وضوح من الضباب — Blur In
     ============================================================ */
  ANIMS.push({
    id: 'blur-in', num: 3, ar: 'وضوح من الضباب', en: 'Blur In', slug: 'blur-in',
    sample: 'Clear',
    desc: 'النص بيبان من ضباب: من blur عالي وحجم أكبر شوية لكلام حاد وواضح. حلو للشعار أو لكلمة واحدة كبيرة.',
    html: '<span class="ta-bl">{T}</span>',
    css: `.ta-bl{display:inline-block;animation:taBl 2.9s ease-in-out infinite}
@keyframes taBl{0%{opacity:0;filter:blur(14px);transform:scale(1.08)}30%,64%{opacity:1;filter:blur(0);transform:none}100%{opacity:0;filter:blur(10px);transform:scale(.99)}}
@media (prefers-reduced-motion: reduce){.ta-bl{animation:none;opacity:1;filter:none}}`
  });

  /* ============================================================
     ٤ · تباعد الحروف — Tracking Expand
     ============================================================ */
  ANIMS.push({
    id: 'tracking-expand', num: 4, ar: 'تباعد الحروف', en: 'Tracking Expand', slug: 'tracking-expand',
    sample: 'SPACE',
    desc: 'الحروف بتبدأ ملزوقة وباهتة، وبعدين بتفتح على بعضها وتوضح. مناسب لعنوان إنجليزي قصير أو لوجو نصي.',
    html: '<span class="ta-tr">{T}</span>',
    css: `.ta-tr{display:inline-block;padding-inline:.4em;animation:taTr 3s cubic-bezier(.2,.8,.2,1) infinite}
@keyframes taTr{0%{letter-spacing:-.12em;opacity:.22;filter:blur(1.5px)}32%,68%{letter-spacing:.32em;opacity:1;filter:blur(0)}100%{letter-spacing:-.12em;opacity:.22;filter:blur(1.5px)}}
@media (prefers-reduced-motion: reduce){.ta-tr{animation:none;letter-spacing:.1em;opacity:1}}`
  });

  /* ============================================================
     ٥ · تظليل بقلم ماركر — Marker Highlight
     ============================================================ */
  ANIMS.push({
    id: 'marker-highlight', num: 5, ar: 'تظليل بقلم ماركر', en: 'Marker Highlight', slug: 'marker-highlight',
    sample: 'Highlight',
    desc: 'قلم ماركر بيتسحب ورا الكلمة كأن حد بيظللها. للكلمة المهمة في سطر، أو لتأكيد جملة في نص طويل.',
    html: '<span class="ta-mk">{T}</span>',
    css: `.ta-mk{position:relative;display:inline-block;isolation:isolate;padding-inline:.08em}
.ta-mk::after{content:"";position:absolute;inset-inline:-.08em;bottom:.02em;height:.58em;z-index:-1;border-radius:.12em .18em .1em .16em;
  background:linear-gradient(90deg,rgba(0,212,232,.85),rgba(124,58,237,.9));
  transform-origin:left center;transform:scaleX(0);animation:taMk 2.9s cubic-bezier(.2,.8,.2,1) infinite}
@keyframes taMk{0%{transform:scaleX(0)}26%,70%{transform:scaleX(1)}100%{transform:scaleX(0)}}
.ta-mk:dir(rtl)::after{transform-origin:right center}
@media (prefers-reduced-motion: reduce){.ta-mk::after{animation:none;transform:scaleX(1)}}`
  });

  /* ============================================================
     ٦ · كلمة ورا كلمة — Word Stagger
     ============================================================ */
  ANIMS.push({
    id: 'word-stagger', num: 6, ar: 'كلمة ورا كلمة', en: 'Word Stagger', slug: 'word-stagger',
    sample: 'Make it pop',
    desc: 'كل كلمة بتطلع بعد اللي قبلها بفرق بسيط. للجمل القصيرة اللي عايزها تتقري كلمة كلمة، ومريحة للعربي.',
    html: '<span class="ta-ws">{T}</span>',
    css: `.ta-ws{display:inline-flex;flex-wrap:wrap;justify-content:center;gap:.1em .26em}
.ta-ws span{display:inline-block;animation:taWs 3.1s cubic-bezier(.2,.8,.2,1) infinite;animation-delay:calc(var(--i) * .1s)}
@keyframes taWs{0%{opacity:0;transform:translateY(.8em)}20%,64%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-.4em)}}
@media (prefers-reduced-motion: reduce){.ta-ws span{animation:none;opacity:1;transform:none}}`,
    setup: function (el, text) {
      var box = el.querySelector('.ta-ws');
      var words = text.split(/\s+/).filter(Boolean);
      box.innerHTML = words.map(function (w, i) {
        return '<span style="--i:' + i + '">' + w.replace(/[<>&]/g, '') + '</span>';
      }).join('');
    }
  });

  /* ============================================================
     ٧ · عدّاد أرقام — Number Count-up
     ============================================================ */
  ANIMS.push({
    id: 'number-count-up', num: 7, ar: 'عدّاد أرقام', en: 'Number Count-up', slug: 'number-count-up',
    sample: '10,000+',
    desc: 'الرقم بيعدّ من صفر لحد قيمته الحقيقية. للأرقام اللي بتفتخر بيها: عدد الخطوات، المستخدمين، الشهادات.',
    html: '<span class="ta-cu">{T}</span>',
    css: `.ta-cu{display:inline-block;font-variant-numeric:tabular-nums;letter-spacing:-.01em}
@media (prefers-reduced-motion: reduce){.ta-cu{animation:none}}`,
    setup: function (el, text) {
      var box = el.querySelector('.ta-cu');
      var raw = (text.match(/[\d.,]+/) || [''])[0];
      var target = parseInt(raw.replace(/[^\d]/g, ''), 10) || 0;
      if (!raw) { box.textContent = text; return function () {}; }
      var suffix = text.replace(/[\d.,\s]/g, '');
      var comma = raw.indexOf(',') > -1;
      var fmt = function (n) { return comma ? n.toLocaleString('en-US') : String(n); };
      var DUR = 1500, HOLD = 1300, t0 = 0, raf = 0, wait = 0;
      function frame(ts) {
        if (!t0) { t0 = ts; }
        var p = Math.min(1, (ts - t0) / DUR);
        var eased = 1 - Math.pow(1 - p, 3);
        box.textContent = fmt(Math.round(target * eased)) + suffix;
        if (p < 1) { raf = requestAnimationFrame(frame); return; }
        wait = setTimeout(function () {
          if (!box.isConnected) { return; }
          t0 = 0;
          box.textContent = fmt(0) + suffix;
          raf = requestAnimationFrame(frame);
        }, HOLD);
      }
      box.textContent = fmt(0) + suffix;
      raf = requestAnimationFrame(frame);
      return function () { cancelAnimationFrame(raf); clearTimeout(wait); };
    }
  });


  /* ============================================================
     ٨ · فك الشفرة — Scramble Decode
     ============================================================ */
  ANIMS.push({
    id: 'scramble-decode', num: 8, ar: 'فك الشفرة', en: 'Scramble Decode', slug: 'scramble-decode',
    sample: 'DECODE',
    desc: 'النص بيدخل في وشوش ورموز غريبة وبعدين بيتفك حرف حرف. للكلمات التقنية، أو أي حاجة عايزها تبان «بتتفك شفرة».',
    html: '<span class="ta-sc">{T}</span>',
    css: `.ta-sc{display:inline-block;white-space:pre;font-variant-numeric:tabular-nums;letter-spacing:.02em}
@media (prefers-reduced-motion: reduce){.ta-sc{animation:none}}`,
    setup: function (el, text) {
      var box = el.querySelector('.ta-sc');
      var G = /[\u0600-\u06FF]/.test(text)
        ? 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي٠١٢٣٤٥٦٧٨٩#'
        : '#%&@$*/<>[]{}=+-_01ABCDEFXZ';
      var chars = text.split('');
      var step = 0, timer = 0, wait = 0;
      function paint() {
        var out = '';
        for (var k = 0; k < chars.length; k++) {
          if (chars[k] === ' ') { out += ' '; continue; }
          out += (k < step) ? chars[k] : G[(Math.random() * G.length) | 0];
        }
        box.textContent = out;
      }
      function tick() {
        paint();
        step += 1;
        if (step <= chars.length + 4) { return; }
        clearInterval(timer);
        box.textContent = text;
        wait = setTimeout(function () {
          if (!box.isConnected) { return; }
          step = 0;
          timer = setInterval(tick, 75);
        }, 1200);
      }
      timer = setInterval(tick, 75);
      return function () { clearInterval(timer); clearTimeout(wait); };
    }
  });

  /* ============================================================
     ٩ · جليتش ألوان — RGB Glitch
     ============================================================ */
  ANIMS.push({
    id: 'rgb-glitch', num: 9, ar: 'جليتش ألوان', en: 'RGB Glitch', slug: 'rgb-glitch',
    sample: 'GLITCH',
    desc: 'نسختين أحمر وسماوي بيفصلوا عن النص ويرجعوا بسرعة. للطابع السيبراني أو التقني، وبيبان حيوي أكتر لو الكلمة كبيرة.',
    html: '<span class="ta-gl" data-text="{D}">{T}</span>',
    css: `.ta-gl{position:relative;display:inline-block;color:#f2f0ff;text-shadow:2px 0 rgba(255,45,85,.22),-2px 0 rgba(0,212,232,.22);
  animation:taGlJit 2.6s steps(1,end) infinite}
.ta-gl::before,.ta-gl::after{content:attr(data-text);position:absolute;inset:0;pointer-events:none;opacity:0}
.ta-gl::before{color:#ff2d55;animation:taGlA 2.6s steps(1,end) infinite}
.ta-gl::after{color:#00d4e8;animation:taGlB 2.6s steps(1,end) infinite}
@keyframes taGlJit{0%,68%{transform:none}70%{transform:translateX(-2px) skewX(4deg)}72%{transform:translateX(2px)}74%,100%{transform:none}}
@keyframes taGlA{0%,66%{opacity:0;transform:none}68%{opacity:.85;transform:translate(-5px,-2px)}72%{opacity:.85;transform:translate(4px,2px)}76%,100%{opacity:0;transform:none}}
@keyframes taGlB{0%,67%{opacity:0;transform:none}69%{opacity:.85;transform:translate(5px,2px)}73%{opacity:.85;transform:translate(-4px,-1px)}77%,100%{opacity:0;transform:none}}
@media (prefers-reduced-motion: reduce){.ta-gl,.ta-gl::before,.ta-gl::after{animation:none;opacity:0}}`
  });

  /* ============================================================
     ١٠ · قلب الحروف — Letter Flip
     ============================================================ */
  ANIMS.push({
    id: 'letter-flip', num: 10, ar: 'قلب الحروف', en: 'Letter Flip', slug: 'letter-flip',
    sample: 'FLIP',
    desc: 'كل حرف بيلف على محوره الأفقي ويستقر في مكانه، واحد ورا التاني. حلو للعناوين اللاتينية القصيرة وللكروت.',
    html: '<span class="ta-fl">{T}</span>',
    css: `.ta-fl{display:inline-flex;perspective:600px}
.ta-fl span{display:inline-block;backface-visibility:hidden;transform-origin:50% 50%;
  animation:taFl 2.9s cubic-bezier(.2,.8,.2,1) infinite;animation-delay:calc(var(--i) * .07s)}
@keyframes taFl{0%{opacity:0;transform:rotateX(92deg) translateY(-.12em)}26%,64%{opacity:1;transform:none}100%{opacity:0;transform:rotateX(-92deg) translateY(.12em)}}
@media (prefers-reduced-motion: reduce){.ta-fl span{animation:none;opacity:1;transform:none}}`,
    setup: function (el, text) {
      var box = el.querySelector('.ta-fl');
      var ar = /[\u0600-\u06FF]/.test(text);
      var parts = ar ? text.split(/\s+/) : Array.from(text);
      box.innerHTML = parts.map(function (c, i) {
        var t = (c === ' ') ? '&nbsp;' : c.replace(/[<>&]/g, '');
        return '<span style="--i:' + i + '">' + t + '</span>';
      }).join('');
    }
  });

  /* ============================================================
     ١١ · موجة — Sine Wave
     ============================================================ */
  ANIMS.push({
    id: 'sine-wave', num: 11, ar: 'موجة', en: 'Sine Wave', slug: 'sine-wave',
    sample: 'Wavy text',
    desc: 'الحروف بتطلع وتنزل في موجة مستمرة. للطابع المرح، أو لكلمة في فقرة عايزها تلفت النظر من غير ما تتقّل.',
    html: '<span class="ta-si">{T}</span>',
    css: `.ta-si{display:inline-flex}
.ta-si span{display:inline-block;animation:taSi 1.5s ease-in-out infinite;animation-delay:calc(var(--i) * -.12s)}
@keyframes taSi{0%,100%{transform:translateY(.22em)}50%{transform:translateY(-.22em)}}
@media (prefers-reduced-motion: reduce){.ta-si span{animation:none;transform:none}}`,
    setup: function (el, text) {
      var box = el.querySelector('.ta-si');
      var ar = /[\u0600-\u06FF]/.test(text);
      var parts = ar ? text.split(/\s+/) : Array.from(text);
      box.innerHTML = parts.map(function (c, i) {
        var t = (c === ' ') ? '&nbsp;' : c.replace(/[<>&]/g, '');
        return '<span style="--i:' + i + '">' + t + '</span>';
      }).join('');
    }
  });

  /* ============================================================
     ١٢ · انقسام وكشف — Split Reveal
     ============================================================ */
  ANIMS.push({
    id: 'split-reveal', num: 12, ar: 'انقسام وكشف', en: 'Split Reveal', slug: 'split-reveal',
    sample: 'SPLIT',
    desc: 'الكلمة بتتقسم نصين علوي وسفلي، النصين بيتباعدوا وبعدين يرجعوا يلتحموا. حركة قوية لعنوان سكشن.',
    html: '<span class="ta-sp" data-text="{D}">{T}</span>',
    css: `.ta-sp{position:relative;display:inline-block;color:transparent}
.ta-sp::before,.ta-sp::after{content:attr(data-text);position:absolute;inset:0;pointer-events:none;color:#f2f0ff}
.ta-sp::before{clip-path:inset(0 0 50% 0);animation:taSpT 2.9s cubic-bezier(.2,.8,.2,1) infinite}
.ta-sp::after{clip-path:inset(50% 0 0 0);animation:taSpB 2.9s cubic-bezier(.2,.8,.2,1) infinite}
@keyframes taSpT{0%,8%{transform:none}34%,60%{transform:translateY(-.34em)}74%,100%{transform:none}}
@keyframes taSpB{0%,8%{transform:none}34%,60%{transform:translateY(.34em)}74%,100%{transform:none}}
@media (prefers-reduced-motion: reduce){.ta-sp::before,.ta-sp::after{animation:none;transform:none}}`
  });

  /* ============================================================
     ١٣ · بروز ثلاثي الأبعاد — 3D Extrude
     ============================================================ */
  ANIMS.push({
    id: '3d-extrude', num: 13, ar: 'بروز ثلاثي الأبعاد', en: '3D Extrude', slug: '3d-extrude',
    sample: 'DEPTH',
    desc: 'النص بيتعمله بروز بعمق بلون بنفسجي ويلف في مساحة ثلاثية الأبعاد. للعنوان الرئيسي، أو لبوستر رقمي.',
    html: '<span class="ta-3d">{T}</span>',
    css: `.ta-3d{display:inline-block;color:#f7f4ff;transform-style:preserve-3d;
  text-shadow:1px 1px 0 #7c3aed,2px 2px 0 #6d28d9,3px 3px 0 #5b21b6,4px 4px 0 #4c1d95,
    5px 5px 0 #3b1580,6px 6px 0 #2e1065,7px 7px 0 #241046,8px 8px 16px rgba(0,0,0,.75);
  animation:ta3d 3.4s ease-in-out infinite}
@keyframes ta3d{0%{opacity:.18;transform:perspective(700px) rotateX(26deg) rotateY(-22deg) translateZ(-30px)}
  18%{opacity:1}
  50%{transform:perspective(700px) rotateX(-4deg) rotateY(14deg) translateZ(0)}
  82%{opacity:1}
  100%{opacity:.18;transform:perspective(700px) rotateX(26deg) rotateY(-22deg) translateZ(-30px)}}
@media (prefers-reduced-motion: reduce){.ta-3d{animation:none;opacity:1;transform:none}}`
  });

  /* ============================================================
     ١٤ · امتلاء سائل — Liquid Fill
     ============================================================ */
  ANIMS.push({
    id: 'liquid-fill', num: 14, ar: 'امتلاء سائل', en: 'Liquid Fill', slug: 'liquid-fill',
    sample: 'FILL',
    desc: 'الكلمة مفرّغة الأول، وبعدين سائل أزرق بنفسجي بيملاها من تحت لفوق. للعناوين اللي عايزها تتقري كأنها بتتملي.',
    html: '<span class="ta-lq" data-text="{D}">{T}<i></i></span>',
    css: `.ta-lq{position:relative;display:inline-block;color:transparent;-webkit-text-stroke:1.4px rgba(242,240,255,.5);padding-block:.06em}
.ta-lq::after{content:attr(data-text);position:absolute;inset:0;color:transparent;
  background:linear-gradient(180deg,#22d3ee,#7c3aed 70%,#4c1d95);
  -webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;
  clip-path:inset(100% 0 0 0);animation:taLq 3.4s cubic-bezier(.4,0,.4,1) infinite}
.ta-lq i{position:absolute;inset-inline:-2px;height:2px;bottom:0;opacity:0;
  background:linear-gradient(90deg,transparent,#22d3ee,transparent);
  animation:taLqLine 3.4s cubic-bezier(.4,0,.4,1) infinite}
@keyframes taLq{0%,14%{clip-path:inset(100% 0 0 0)}62%,80%{clip-path:inset(0 0 0 0)}100%{clip-path:inset(100% 0 0 0)}}
@keyframes taLqLine{0%,14%{bottom:0;opacity:0}22%{opacity:.9}62%,80%{bottom:100%;opacity:.9}88%,100%{opacity:0}}
@media (prefers-reduced-motion: reduce){.ta-lq::after{animation:none;clip-path:none}.ta-lq i{animation:none;opacity:0}}`
  });

  /* ============================================================
     ١٥ · ماركر فك الشفرة — Decode Marker
     ============================================================ */
  ANIMS.push({
    id: 'decode-marker', num: 15, ar: 'ماركر فك الشفرة', en: 'Decode Marker', slug: 'decode-marker',
    sample: 'CODE',
    desc: 'فك شفرة وماركر بيمشي معاه حرف بحرف. حلو لكلمة تقنية في سطر، أو لتأكيد اسم أداة وسط كلام.',
    html: '<span class="ta-dm"><span class="ta-dm-h"></span><span class="ta-dm-t">{T}</span></span>',
    css: `.ta-dm{position:relative;display:inline-block;isolation:isolate}
.ta-dm-t{position:relative;z-index:1;display:inline-block;white-space:pre;letter-spacing:.02em}
.ta-dm-h{position:absolute;inset-inline-start:0;top:.08em;bottom:.08em;width:0;z-index:0;opacity:0;
  border-radius:.12em;background:linear-gradient(90deg,rgba(0,212,232,.5),rgba(124,58,237,.5));
  transition:width .07s linear,opacity .18s}
@media (prefers-reduced-motion: reduce){.ta-dm-h{display:none}}`,
    setup: function (el, text) {
      var box = el.querySelector('.ta-dm-t');
      var mark = el.querySelector('.ta-dm-h');
      var G = /[\u0600-\u06FF]/.test(text)
        ? 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي٠١٢٣٤٥٦٧٨٩#'
        : '#%&@$*/<>[]{}=+-_01ABCDEFXZ';
      var n = text.length, step = 0, timer = 0, wait = 0;
      function paint() {
        var out = '';
        for (var k = 0; k < n; k++) {
          if (text[k] === ' ') { out += ' '; continue; }
          out += (k < step) ? text[k] : G[(Math.random() * G.length) | 0];
        }
        box.textContent = out;
        mark.style.width = Math.round(Math.min(1, step / n) * 100) + '%';
        mark.style.opacity = (step > 0 && step <= n + 2) ? '1' : '0';
      }
      function tick() {
        paint();
        step += 1;
        if (step <= n + 3) { return; }
        clearInterval(timer);
        box.textContent = text;
        mark.style.opacity = '0';
        wait = setTimeout(function () {
          if (!box.isConnected) { return; }
          step = 0;
          timer = setInterval(tick, 80);
        }, 1200);
      }
      timer = setInterval(tick, 80);
      return function () { clearInterval(timer); clearTimeout(wait); };
    }
  });

  /* ============================================================
     ١٦ · ارتداد بضباب — Blur Bounce
     ============================================================ */
  ANIMS.push({
    id: 'blur-bounce', num: 16, ar: 'ارتداد بضباب', en: 'Blur Bounce', slug: 'blur-bounce',
    sample: 'bounce',
    desc: 'كل حرف بيقع من فوق بضباب ويرتد في مكانه. مناسب لطابع ودود وخفيف، زي زر أو كلمة ترحيب.',
    html: '<span class="ta-bb">{T}</span>',
    css: `.ta-bb{display:inline-flex}
.ta-bb span{display:inline-block;animation:taBb 1.8s cubic-bezier(.34,1.56,.64,1) infinite;animation-delay:calc(var(--i) * .08s)}
@keyframes taBb{0%{opacity:0;filter:blur(6px);transform:translateY(.5em) scale(.9)}
  35%{opacity:1;filter:blur(0);transform:translateY(-.18em)}
  55%{transform:translateY(0)}
  70%,100%{opacity:1;filter:blur(0);transform:none}}
@media (prefers-reduced-motion: reduce){.ta-bb span{animation:none;opacity:1;filter:none;transform:none}}`,
    setup: function (el, text) {
      var box = el.querySelector('.ta-bb');
      var ar = /[\u0600-\u06FF]/.test(text);
      var parts = ar ? text.split(/\s+/) : Array.from(text);
      box.innerHTML = parts.map(function (c, i) {
        var t = (c === ' ') ? '&nbsp;' : c.replace(/[<>&]/g, '');
        return '<span style="--i:' + i + '">' + t + '</span>';
      }).join('');
    }
  });

  /* ============================================================
     ١٧ · زووم واهتزاز — Zoom Shake
     ============================================================ */
  ANIMS.push({
    id: 'zoom-shake', num: 17, ar: 'زووم واهتزاز', en: 'Zoom Shake', slug: 'zoom-shake',
    sample: 'BOOM',
    desc: 'الكلمة بتكبر من نقطة وتهتز مرة واحدة مع دايره ضوء ورا. للإعلان عن حاجة جديدة أو رقم كبير.',
    html: '<span class="ta-zs">{T}</span>',
    css: `.ta-zs{position:relative;display:inline-block;isolation:isolate;animation:taZs 2.7s cubic-bezier(.2,.8,.2,1) infinite}
.ta-zs::before{content:"";position:absolute;inset:-45% -35%;z-index:-1;border-radius:50%;opacity:0;
  background:radial-gradient(circle,rgba(0,212,232,.4),rgba(124,58,237,.18) 45%,transparent 68%);
  animation:taZsBurst 2.7s ease-out infinite}
@keyframes taZs{0%{opacity:0;transform:scale(.5)}10%{opacity:1;transform:scale(1.08)}
  14%{transform:translateX(-5px) scale(1.02)}18%{transform:translateX(5px) scale(1.02)}
  22%{transform:translateX(-4px)}26%{transform:translateX(3px)}30%,72%{transform:none;opacity:1}
  100%{opacity:0;transform:scale(1.1)}}
@keyframes taZsBurst{0%{opacity:0;transform:scale(.15)}12%{opacity:.9}42%{opacity:0;transform:scale(1.15)}100%{opacity:0}}
@media (prefers-reduced-motion: reduce){.ta-zs,.ta-zs::before{animation:none;opacity:1;transform:none}}`
  });

  /* ============================================================
     ١٨ · شطب ودوران — Strike Rotate
     ============================================================ */
  ANIMS.push({
    id: 'strike-rotate', num: 18, ar: 'شطب ودوران', en: 'Strike Rotate', slug: 'strike-rotate',
    sample: 'Cheap',
    desc: 'خط بيتشطب على الكلمة وهي بتدور شوية وتخفت. للسعر القديم، أو لحاجة بتقول «ده مش هو الحل».',
    html: '<span class="ta-st">{T}</span>',
    css: `.ta-st{position:relative;display:inline-block;animation:taSt 3s cubic-bezier(.2,.8,.2,1) infinite}
.ta-st::after{content:"";position:absolute;inset-inline:-3%;top:52%;height:3px;border-radius:2px;background:#00d4e8;
  transform:scaleX(0);transform-origin:left center;animation:taStLine 3s cubic-bezier(.2,.8,.2,1) infinite}
@keyframes taStLine{0%{transform:scaleX(0);opacity:1}26%,74%{transform:scaleX(1);opacity:1}100%{transform:scaleX(1);opacity:0}}
@keyframes taSt{0%,26%{opacity:1;transform:none}52%,74%{opacity:.55;transform:rotate(-4deg) scale(.97)}100%{opacity:0;transform:rotate(-4deg) scale(.97)}}
.ta-st:dir(rtl)::after{transform-origin:right center}
@media (prefers-reduced-motion: reduce){.ta-st,.ta-st::after{animation:none;opacity:1;transform:none}}`
  });

  /* ============================================================
     ١٩ · طلوع متعرج — Rise Squiggle
     ============================================================ */
  ANIMS.push({
    id: 'rise-squiggle', num: 19, ar: 'طلوع متعرج', en: 'Rise Squiggle', slug: 'rise-squiggle',
    sample: 'Create',
    desc: 'الحروف بتطلع وهي بتتمايل يمين وشمال لحد ما تستقر. حركة فيها حياة، مناسبة لكلمة إبداع أو لعنوان ودود.',
    html: '<span class="ta-rs">{T}</span>',
    css: `.ta-rs{display:inline-flex}
.ta-rs span{display:inline-block;animation:taRs 2.6s cubic-bezier(.2,.8,.2,1) infinite;animation-delay:calc(var(--i) * .07s)}
@keyframes taRs{0%{opacity:0;transform:translateY(.9em) rotate(-12deg)}
  22%{opacity:1;transform:translateY(-.1em) rotate(6deg)}
  38%{transform:translateY(0) rotate(-3deg)}
  50%,74%{opacity:1;transform:none}
  100%{opacity:0;transform:translateY(-.35em) rotate(4deg)}}
@media (prefers-reduced-motion: reduce){.ta-rs span{animation:none;opacity:1;transform:none}}`,
    setup: function (el, text) {
      var box = el.querySelector('.ta-rs');
      var ar = /[\u0600-\u06FF]/.test(text);
      var parts = ar ? text.split(/\s+/) : Array.from(text);
      box.innerHTML = parts.map(function (c, i) {
        var t = (c === ' ') ? '&nbsp;' : c.replace(/[<>&]/g, '');
        return '<span style="--i:' + i + '">' + t + '</span>';
      }).join('');
    }
  });

  /* ============================================================
     ٢٠ · بروز بالخط الخارجي — Outline Extrude
     ============================================================ */
  ANIMS.push({
    id: 'outline-extrude', num: 20, ar: 'بروز بالخط الخارجي', en: 'Outline Extrude', slug: 'outline-extrude',
    sample: 'LEVEL UP',
    desc: 'الكلمة بخط مفرّغ، ووراها نسخ مفرّغة بتطلع لبره وبتختفي. شكل هندسي نضيف للعناوين الكبيرة.',
    html: '<span class="ta-oe" data-text="{D}">{T}</span>',
    css: `.ta-oe{position:relative;display:inline-block;color:transparent;-webkit-text-stroke:1.5px #f2f0ff;
  animation:taOeBase 3s ease-out infinite}
.ta-oe::before,.ta-oe::after{content:attr(data-text);position:absolute;inset:0;color:transparent;opacity:0;
  -webkit-text-stroke:1.5px #00d4e8;animation:taOe 3s ease-out infinite}
.ta-oe::after{-webkit-text-stroke-color:#a78bfa;animation-delay:.18s}
@keyframes taOe{0%{opacity:0;transform:translate(0,0)}20%{opacity:.85}70%{opacity:.25;transform:translate(14px,10px)}100%{opacity:0;transform:translate(14px,10px)}}
@keyframes taOeBase{0%{opacity:0;transform:scale(.94)}18%,70%{opacity:1;transform:none}100%{opacity:0;transform:scale(1.02)}}
@media (prefers-reduced-motion: reduce){.ta-oe,.ta-oe::before,.ta-oe::after{animation:none;opacity:1;transform:none}}`
  });

  /* ============================================================
     تشغيل الصفحة
     ============================================================ */
  var state = { custom: '', paused: false, open: null, query: '' };
  var cards = [];          /* { item, stage, cleanup } */
  var modalCleanup = null;

  function effectiveText(item) {
    return (state.custom || item.sample || 'VOLTHUB');
  }

  function markup(item, text) {
    var html = item.html || '<span>{T}</span>';
    return html.replace(/\{T\}/g, esc(text)).replace(/\{D\}/g, esc(text));
  }

  /* كود الحركة اللي بيتنسخ: HTML + CSS + JS (لو فيه) */
  function snippet(item) {
    var text = effectiveText(item);
    var out = '<!-- HTML -->\n' + markup(item, text) + '\n\n/* CSS */\n' + item.css;
    if (item.setup) {
      out += '\n\n// JS\n' + item.setup.toString();
    }
    return out;
  }

  /* بيرسم الحركة جوه مسرح واحد */
  function paint(item, stage) {
    var text = effectiveText(item);
    var isAr = AR.test(text);
    stage.innerHTML = '';
    var sample = document.createElement('div');
    sample.className = 'sample' + (isAr ? ' is-ar' : '');
    sample.setAttribute('dir', isAr ? 'rtl' : 'ltr');
    var host = document.createElement('span');
    host.className = 'ta-host';
    host.style.display = 'inline-block';
    host.innerHTML = markup(item, text);
    sample.appendChild(host);
    stage.appendChild(sample);

    if (REDUCED.matches) {
      /* تقليل الحركة: النص النهائي ساكن، بدون أي JS */
      host.textContent = text;
      return function () {};
    }
    if (!item.setup) { return function () {}; }
    try {
      var off = item.setup(host, text);
      return typeof off === 'function' ? off : function () {};
    } catch (e) {
      console.warn('[text-animations] ' + item.id, e);
      return function () {};
    }
  }

  function stopAll() {
    cards.forEach(function (c) {
      try { c.cleanup(); } catch (e) {}
      c.cleanup = function () {};
      var host = c.stage.querySelector('.ta-host');
      if (host) { host.textContent = effectiveText(c.item); }
    });
    if (modalCleanup) { try { modalCleanup(); } catch (e) {} modalCleanup = null; }
  }

  function restartAll() {
    cards.forEach(function (c) {
      try { c.cleanup(); } catch (e) {}
      c.cleanup = paint(c.item, c.stage);
    });
    if (state.open) { renderModal(state.open); }
  }

  /* ---------- توست + نسخ ---------- */
  var toastEl = null, toastTimer = 0;
  function toast(msg) {
    if (!toastEl) { return; }
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, 1800);
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copySnippet(item, btn) {
    var text = snippet(item);
    var done = function () {
      toast('اتنسخ كود «' + item.ar + '» ✓');
      if (btn) {
        btn.classList.add('done');
        setTimeout(function () { btn.classList.remove('done'); }, 1500);
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {
        if (fallbackCopy(text)) { done(); } else { toast('النسخ مش متاح — حدد الكود وانسخه يدوي'); }
      });
      return;
    }
    if (fallbackCopy(text)) { done(); } else { toast('النسخ مش متاح — حدد الكود وانسخه يدوي'); }
  }

  /* ---------- أيقونات ---------- */
  var IC = {
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.4"/><path d="M15 5.4A2.4 2.4 0 0 0 12.6 3H5.4A2.4 2.4 0 0 0 3 5.4v7.2A2.4 2.4 0 0 0 5.4 15"/></svg>',
    open: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6"/><path d="M20 4l-8.4 8.4"/><path d="M18 14v4.6A1.4 1.4 0 0 1 16.6 20H5.4A1.4 1.4 0 0 1 4 18.6V7.4A1.4 1.4 0 0 1 5.4 6H10"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6L19 12z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="7" y="5" width="3.6" height="14" rx="1"/><rect x="13.4" y="5" width="3.6" height="14" rx="1"/></svg>',
    again: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.4A8 8 0 1 0 18 16"/><path d="M20 4.6v6.8h-6.6"/></svg>'
  };

  /* ---------- بناء الكروت ---------- */
  function buildCards() {
    var grid = document.getElementById('taGrid');
    grid.innerHTML = '';
    cards = [];
    ANIMS.forEach(function (item) {
      var card = document.createElement('article');
      card.className = 'card';
      card.dataset.id = item.id;
      card.innerHTML =
        '<div class="win">' +
          '<div class="winbar"><span class="dots"><i></i><i></i><i></i></span><code>text/' + item.slug + '</code></div>' +
          '<div class="stage" data-stage></div>' +
        '</div>' +
        '<div class="meta">' +
          '<span class="num">' + toAr(item.num) + '</span>' +
          '<span class="names"><b>' + item.ar + '</b><small>' + item.en + '</small></span>' +
          '<span class="acts">' +
            '<button class="icon-btn" type="button" data-copy aria-label="انسخ كود ' + item.ar + '" title="انسخ الكود">' + IC.copy + '</button>' +
            '<button class="icon-btn" type="button" data-open aria-label="افتح ' + item.ar + '" title="افتح الحركة">' + IC.open + '</button>' +
          '</span>' +
        '</div>';
      grid.appendChild(card);

      var stage = card.querySelector('[data-stage]');
      var entry = { item: item, stage: stage, cleanup: function () {} };
      entry.cleanup = paint(item, stage);
      cards.push(entry);

      card.querySelector('[data-copy]').addEventListener('click', function (e) {
        e.stopPropagation();
        copySnippet(item, e.currentTarget);
      });
      card.querySelector('[data-open]').addEventListener('click', function (e) {
        e.stopPropagation();
        openModal(item.num);
      });
      card.querySelector('.win').addEventListener('click', function () { openModal(item.num); });
    });
  }

  /* ---------- الفهرس ---------- */
  function buildIndex() {
    var list = document.getElementById('taIndex');
    list.innerHTML = ANIMS.map(function (item) {
      return '<li><button type="button" data-open="' + item.num + '" data-id="' + item.id + '">' +
        '<span class="n">' + toAr(item.num) + '</span>' +
        '<span class="nm"><b>' + item.ar + '</b><i>' + item.en + '</i></span>' +
      '</button></li>';
    }).join('');
    list.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-open]');
      if (b) { openModal(+b.dataset.open); }
    });
  }

  function markIndex(num) {
    document.querySelectorAll('#taIndex button').forEach(function (b) {
      b.classList.toggle('is-on', +b.dataset.open === num);
    });
  }

  /* ---------- الفلترة ---------- */
  function applyFilter() {
    var q = state.query.trim().toLowerCase();
    cards.forEach(function (c) {
      var hay = (c.item.ar + ' ' + c.item.en + ' ' + c.item.id).toLowerCase();
      c.stage.closest('.card').hidden = !!q && hay.indexOf(q) === -1;
    });
    var shown = 0;
    document.querySelectorAll('#taIndex li').forEach(function (li) {
      var b = li.querySelector('button');
      var hay = b.textContent.toLowerCase();
      var hide = !!q && hay.indexOf(q) === -1;
      li.hidden = hide;
      if (!hide) { shown += 1; }
    });
    var none = document.getElementById('taIndexEmpty');
    if (none) { none.hidden = shown !== 0; }
    var cnt = document.getElementById('taCount');
    if (cnt) { cnt.textContent = toAr(shown) + ' من ' + toAr(ANIMS.length); }
  }

  /* ---------- المودال ---------- */
  function openModal(num) {
    var item = ANIMS[num - 1];
    if (!item) { return; }
    state.open = num;
    renderModal(num);
    var modal = document.getElementById('taModal');
    modal.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    markIndex(num);
    var x = modal.querySelector('.sheet-x');
    if (x) { try { x.focus(); } catch (e) {} }
  }

  function closeModal() {
    var modal = document.getElementById('taModal');
    modal.hidden = true;
    document.documentElement.style.overflow = '';
    state.open = null;
    if (modalCleanup) { try { modalCleanup(); } catch (e) {} modalCleanup = null; }
    markIndex(-1);
  }

  function renderModal(num) {
    var item = ANIMS[num - 1];
    if (!item) { return; }
    var modal = document.getElementById('taModal');
    var sheet = modal.querySelector('.sheet');

    {
      sheet.innerHTML =
        '<div class="sheet-top">' +
          '<span class="num">' + toAr(item.num) + '</span>' +
          '<span class="sheet-names"><b>' + item.ar + '</b><small>' + item.en + ' · text/' + item.slug + '</small></span>' +
          '<button class="sheet-x" type="button" aria-label="اقفل">✕</button>' +
        '</div>' +
        '<div class="win">' +
          '<div class="winbar"><span class="dots"><i></i><i></i><i></i></span><code>text/' + item.slug + '</code></div>' +
          '<div class="stage" data-stage></div>' +
        '</div>' +
        '<p class="sheet-desc">' + item.desc + '</p>' +
        '<div class="sheet-row">' +
          '<button class="bar-btn" type="button" data-copy2>' + IC.copy + ' انسخ الكود</button>' +
          '<button class="bar-btn" type="button" data-again>' + IC.again + ' أعد التشغيل</button>' +
          '<span class="spacer"></span>' +
          '<button class="bar-btn" type="button" data-prev aria-label="الحركة السابقة"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 5 8 12l6.5 7"/></svg><span class="lbl">السابق</span></button>' +
          '<button class="bar-btn" type="button" data-next aria-label="الحركة التالية"><span class="lbl">التالي</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 5 16 12l-6.5 7"/></svg></button>' +
        '</div>' +
        '<div class="code-h"><b>الكود</b><span>HTML + CSS' + (item.setup ? ' + JS' : '') + ' — انسخه وحطه في VoltHub</span></div>' +
        '<pre class="code" data-code></pre>';
      sheet.querySelector('.sheet-x').addEventListener('click', closeModal);
      sheet.querySelector('[data-copy2]').addEventListener('click', function (e) {
        var cur = ANIMS[state.open - 1];
        if (cur) { copySnippet(cur, e.currentTarget); }
      });
      sheet.querySelector('[data-again]').addEventListener('click', function () {
        var cur = ANIMS[state.open - 1];
        if (!cur) { return; }
        if (modalCleanup) { try { modalCleanup(); } catch (e) {} }
        modalCleanup = paint(cur, sheet.querySelector('[data-stage]'));
        toast('شغّلت «' + cur.ar + '» تاني');
      });
      sheet.querySelector('[data-prev]').addEventListener('click', function () {
        openModal(state.open === 1 ? ANIMS.length : state.open - 1);
      });
      sheet.querySelector('[data-next]').addEventListener('click', function () {
        openModal(state.open === ANIMS.length ? 1 : state.open + 1);
      });
    }

    sheet.querySelector('[data-code]').textContent = snippet(item);

    var stage = sheet.querySelector('[data-stage]');
    if (modalCleanup) { try { modalCleanup(); } catch (e) {} }
    modalCleanup = paint(item, stage);
  }

  /* ---------- الإقلاع ---------- */
  function boot() {
    /* CSS الحركات: نفس النص اللي بيتنسخ */
    var style = document.createElement('style');
    style.id = 'ta-anim-css';
    style.textContent = ANIMS.map(function (a) { return '/* ' + a.num + ' · ' + a.en + ' */\n' + a.css; }).join('\n\n');
    document.head.appendChild(style);

    toastEl = document.getElementById('taToast');
    document.documentElement.classList.toggle('rm', REDUCED.matches);

    buildCards();
    buildIndex();
    applyFilter();

    var input = document.getElementById('taSample');
    var t = 0;
    input.addEventListener('input', function () {
      state.custom = input.value.trim();
      clearTimeout(t);
      t = setTimeout(function () {
        stopAll();
        cards.forEach(function (c) { c.cleanup = paint(c.item, c.stage); });
        if (state.open) { renderModal(state.open); }
      }, 140);
    });

    var search = document.getElementById('taSearch');
    search.addEventListener('input', function () {
      state.query = search.value;
      applyFilter();
    });

    var playBtn = document.getElementById('taPlay');
    playBtn.addEventListener('click', function () {
      state.paused = !state.paused;
      playBtn.classList.toggle('on', state.paused);
      playBtn.innerHTML = (state.paused ? IC.play : IC.pause) + ' ' + (state.paused ? 'كمّل' : 'وقّف الحركة');
      document.documentElement.classList.toggle('paused', state.paused);
      if (state.paused) { stopAll(); } else { restartAll(); }
    });

    document.getElementById('taAgain').addEventListener('click', restartAll);

    var modal = document.getElementById('taModal');
    modal.querySelector('.modal-bg').addEventListener('click', closeModal);
    document.addEventListener('keydown', function (e) {
      if (modal.hidden) { return; }
      if (e.key === 'Escape') { closeModal(); }
      else if (e.key === 'ArrowLeft') { openModal(state.open === ANIMS.length ? 1 : state.open + 1); }
      else if (e.key === 'ArrowRight') { openModal(state.open === 1 ? ANIMS.length : state.open - 1); }
    });

    if (REDUCED.addEventListener) {
      REDUCED.addEventListener('change', function () {
        document.documentElement.classList.toggle('rm', REDUCED.matches);
        restartAll();
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
