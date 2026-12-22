/* ============================================================
   VoltHub — أيقونة أداة «هولو كول» (SVG واحدة)
   icons.js بيرسم أيقونة لكل أداة في sprite واحد. الملف ده بيضيف
   أيقونة الأداة الجديدة على نفس الـsprite من غير ما نلمس icons.js
   (الملف ده سطر واحد ضخم، وأي تعديل فيه بيتعارض مع أي شغل تاني).
   التحميل: بعد icons.js مباشرة.
   ============================================================ */
(function () {
  'use strict';
  var ID = 'holocall';
  var I = window.VoltHubIcons;
  if (I && I.has && I.has(ID)) return;

  var SYM = [
    '<symbol id="tool-' + ID + '" viewBox="0 0 512 512">',
    /* هالة خلفية */
    '<g filter="url(#vh-halo)" opacity=".55">',
    '<ellipse cx="256" cy="372" rx="150" ry="44" fill="#22d3ee" opacity=".55"/>',
    '</g>',
    /* القرص المتوهج */
    '<ellipse cx="256" cy="366" rx="138" ry="40" fill="url(#vhh-disc)"/>',
    '<ellipse cx="256" cy="366" rx="138" ry="40" fill="none" stroke="#7C3AED" stroke-width="7" opacity=".75"/>',
    '<ellipse cx="256" cy="366" rx="96" ry="27" fill="none" stroke="#22d3ee" stroke-width="5" opacity=".55"/>',
    /* شعاع النور */
    '<path d="M214 366 L298 366 L286 190 L226 190 Z" fill="url(#vhh-beam)" opacity=".7"/>',
    /* الجسم الهولو */
    '<rect x="222" y="206" width="68" height="150" rx="34" fill="url(#vhh-body)" opacity=".92"/>',
    '<rect x="222" y="206" width="68" height="150" rx="34" fill="none" stroke="#bff6ff" stroke-width="5" opacity=".85"/>',
    /* خطوط مسح */
    '<path d="M226 246h60M226 278h60M226 310h60" stroke="#07121f" stroke-width="6" stroke-linecap="round" opacity=".35"/>',
    /* الرأس */
    '<circle cx="256" cy="168" r="34" fill="url(#vhh-body)" opacity=".95"/>',
    '<circle cx="256" cy="168" r="34" fill="none" stroke="#bff6ff" stroke-width="5" opacity=".9"/>',
    /* حلقتين حوالين الشكل */
    '<ellipse cx="256" cy="258" rx="104" ry="30" fill="none" stroke="#a78bfa" stroke-width="6" opacity=".55" transform="rotate(-8 256 258)"/>',
    /* نجمة صغيرة: إن ده مشهد ثلاثي الأبعاد */
    '<path d="M392 132l8 20 20 8-20 8-8 20-8-20-20-8 20-8z" fill="#22d3ee" opacity=".9"/>',
    '<path d="M132 190l6 15 15 6-15 6-6 15-6-15-15-6 15-6z" fill="#a78bfa" opacity=".8"/>',
    '<defs>',
    '<linearGradient id="vhh-disc" x1="0" y1="0" x2="1" y2="1">',
    '<stop offset="0" stop-color="#22d3ee" stop-opacity=".95"/>',
    '<stop offset="1" stop-color="#7C3AED" stop-opacity=".85"/>',
    '</linearGradient>',
    '<linearGradient id="vhh-body" x1="0" y1="0" x2="0" y2="1">',
    '<stop offset="0" stop-color="#d8fbff" stop-opacity=".95"/>',
    '<stop offset=".55" stop-color="#38d9f0" stop-opacity=".8"/>',
    '<stop offset="1" stop-color="#7C3AED" stop-opacity=".75"/>',
    '</linearGradient>',
    '<linearGradient id="vhh-beam" x1="0" y1="0" x2="0" y2="1">',
    '<stop offset="0" stop-color="#22d3ee" stop-opacity="0"/>',
    '<stop offset="1" stop-color="#bff6ff" stop-opacity=".85"/>',
    '</linearGradient>',
    '</defs>',
    '</symbol>'
  ].join('');

  /* ١) نحط الرمز في svg مخفي لوحده — <use href="#tool-x"> بيقراه من أي مكان في الصفحة */
  var holder = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  holder.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  holder.setAttribute('width', '0');
  holder.setAttribute('height', '0');
  holder.setAttribute('aria-hidden', 'true');
  holder.setAttribute('focusable', 'false');
  holder.style.position = 'absolute';
  holder.style.overflow = 'hidden';
  holder.innerHTML = SYM;
  (document.body || document.documentElement).appendChild(holder);

  /* ٢) نسجّلها في قايمة الأيقونات عشان has()/svg() يشتغلوا */
  if (I && I.ids && I.ids.indexOf(ID) === -1) I.ids.push(ID);
})();
