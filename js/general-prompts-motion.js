/* ============================================================
   VoltHub — general-prompts-motion.js
   قسم «حركات النص» في «مكتبة برومبتات عامة» — ٢٠ كارت، واحد لكل
   حركة من الحركات العشرين اللي في pages/text-animations.html،
   بأسماء الصفحة نفسها بالعربي والإنجليزي.

   كل كارت فيه:
   - معاينة حقيقية للحركة جوه الكارت، بنفس الـCSS والمدة والـeasing
     اللي في صفحة الحركات (الكود نفسه مشتق من js/text-animations.js).
   - زرار «جرّبها» بيفتح صفحة الحركات.
   - البرومبت الكامل عربي/إنجليزي بزرار نسخ (ده من المكتبة نفسها).

   الأداء: المعاينة ما بتترسمش غير لما الكارت يبان في الشاشة
   (IntersectionObserver)، ولما يخرج بيتشال المحتوى ومؤقتاته تتوقف.
   وprefers-reduced-motion بيوقف كل حاجة ويعرض النص ثابت.

   ليه ملف حزمة مش تعديل في general-prompts.js؟
   - المكتبة ملف ١.٧ ميجا، والحزمة بتضيف عليه من غير ما نلمسه.
   ============================================================ */
(function () {
  'use strict';

  var P = window.VHGP_PROMPTS;
  if (!P || !P.data || !P.data.cats || !P.data.items) return;

  var D = P.data;
  var CAT_ID = 'motion';
  var CAT_NAME = 'حركات النص';
  var TRY_URL = 'pages/text-animations.html';
  var TRY_LABEL = 'جرّبها ←';
  var REDUCED = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false, addEventListener: function () {} };

  /* ---------- القسم الجديد: بعد «تصميم وصور» في نفس الجروب ---------- */
  var hasCat = false;
  for (var i = 0; i < D.cats.length; i++) if (D.cats[i] && D.cats[i].id === CAT_ID) hasCat = true;
  if (!hasCat) {
    var at = -1;
    for (var j = 0; j < D.cats.length; j++) if (D.cats[j] && D.cats[j].id === 'design') at = j;
    var cat = { id: CAT_ID, group: 'base', name: CAT_NAME, nameEn: 'Text motion' };
    if (at >= 0) D.cats.splice(at + 1, 0, cat); else D.cats.push(cat);
  }

  /* صانع البرومبت بيقرا قواعد القسم؛ نضيف قواعد الحركة عشان ما ياخدش قواعد الصور */
  if (D.blocks && !D.blocks[CAT_ID]) {
    D.blocks[CAT_ID] = {
      role: 'أنت مطور واجهات شاطر بيكتب برومبتات لحركة نص (kinetic typography) على الويب.',
      rules: '## قواعد الشغل\n- المخرجات ملف HTML واحد، والـCSS والـJS جواه، بدون مكتبات.\n- حدّد بالأرقام: المدة، الـeasing كـcubic-bezier، وإيه اللي بيتحرك بالظبط.\n- اكتب الممنوع بصراحة: إيه اللي ما يتحركش، عشان الحركة ما تبقاش وصف عام.\n- احترم prefers-reduced-motion واذكرها في القواعد.\n- اختبر ذهنياً على 360px وعلى 1440px، وفي RTL كمان.'
    };
  }

  /* ---------- الكروت ---------- */
  var items = D.items;
  var existing = {};
  for (var k = 0; k < items.length; k++) if (items[k] && items[k].t) existing[items[k].t] = true;

  var nextId = 1;
  for (var m = 0; m < items.length; m++) if (items[m] && items[m].id >= nextId) nextId = items[m].id + 1;

  var DATA = [
  {
    "_anim": 0,
    "id": 614,
    "cat": "motion",
    "catName": "حركات النص",
    "g": "base",
    "groupName": "المكتبة الأصلية",
    "t": "الآلة الكاتبة (Typewriter)",
    "d": "الحروف بتتكتب واحد ورا التاني بمؤشر بيقف ويرف، والكلمة محجوز لها عرضها فالصفحة ما بتتحركش.",
    "tags": [
      "CSS",
      "steps()",
      "HTML واحد"
    ],
    "promptAr": "أنت مطور واجهات بتعمل حركة نص بـHTML/CSS/JS خالص.\nاعمل ملف HTML واحد بيكتب كلمة VOLTHUB بالآلة الكاتبة، بنفس السلوك ده بالظبط.\n- سطر واحد في النص، 64px ديسكتوب و40px موبايل.\n- النسخة المكتوبة جوه صندوق عرضه بيتحرك من 0 لـ100% بـanimation-timing-function steps(N, end) وN عدد الحروف. ده اللي بيخليها تتكتب حرف حرف مش تزحف.\n- الدورة 2.8 ثانية وinfinite: من 0 لـ40% كتابة، من 40 لـ74% وقوف بالكلمة كاملة، من 74 لـ100% ترجع لعرض صفر.\n- المؤشر: بار سمك 3px، من 0.04em فوق الصندوق لـ0.04em تحته، لونه #00d4e8، بيمشي بنفس توقيت 0-40-74، وبيرف بحركة تانية مستقلة 0.72s steps(1, end) infinite.\n- احجز الليَاوت: نسخة مخفية من الكلمة كاملة (visibility: hidden) هي اللي ماسكة العرض، عشان مفيش حاجة حواليها تتحرك وقت الكتابة.\n- في RTL: الصندوق الباين مربوط بـinset-inline-end: 0 والمؤشر بيتعكس على اليمين.\n- اللي بيتحرك: عرض الصندوق المكتوب وموضع المؤشر. مش أي حاجة تانية.\n- ممنوع: تلاشي شفافية لكل حرف، تكبير، تحريك المسافة بين الحروف، زحزحة للّيَاوت، صوت، صورة مؤشر.\nالمخرجات: ملف HTML واحد، الـCSS جواه، بدون مكتبات، يشتغل على 360px و1440px وفي RTL وLTR، وبيعرض الكلمة كاملة ثابتة تحت prefers-reduced-motion: reduce.",
    "promptEn": "You are a front-end developer who builds text motion in pure HTML/CSS/JS.\nBuild one HTML file that types the word VOLTHUB with a typewriter, matching this exact behaviour.\n- One line, centered, 64px desktop / 40px mobile.\n- The typed copy sits in a box whose width goes 0 to 100% with animation-timing-function steps(N, end), where N is the character count. That is what makes it type character by character instead of sliding.\n- Cycle 2.8s, infinite: 0-40% typing, 40-74% holding the full word, 74-100% back to zero width.\n- Caret: 3px solid bar, height from .04em above to .04em below the text box, colored #00d4e8, following the same 0-40-74 timing, and blinking with a separate .72s steps(1, end) infinite animation.\n- Reserve the layout: a hidden copy of the full word (visibility: hidden) holds the width, so nothing around it moves while typing.\n- RTL: the visible box is anchored with inset-inline-end: 0 and the caret mirrors to the right edge.\n- What moves: the typed box width and the caret position. Nothing else.\n- Forbidden: no per-character opacity fades, no scale, no letter-spacing animation, no layout shift, no sound, no blinking cursor image.\nOutput: one HTML file, CSS inline, no libraries, works at 360px and 1440px, in RTL and LTR, and shows the full word statically under prefers-reduced-motion: reduce."
  },
  {
    "_anim": 1,
    "id": 615,
    "cat": "motion",
    "catName": "حركات النص",
    "g": "base",
    "groupName": "المكتبة الأصلية",
    "t": "طلوع بتلاشي (Fade Up)",
    "d": "الكلمة بتطلع من تحت وهي بتظهر، بتستقر، وبعدها بتختفي وهي طالعة لفوق — دورة واحدة نظيفة.",
    "tags": [
      "CSS",
      "keyframes",
      "HTML واحد"
    ],
    "promptAr": "أنت مطور واجهات بتعمل حركة نص بـHTML/CSS/JS خالص.\nاعمل ملف HTML واحد فيه كلمة بتطلع في الكادر وبتخرج لفوق، زي ده بالظبط.\n- كلمة واحدة، 64px، inline-block عشان تقدر تعمل transform.\n- الحركة 2.8 ثانية، cubic-bezier(.16,.84,.3,1)، infinite.\n- الـkeyframes: 0% شفافية 0 وtranslateY(22px)؛ من 24% لـ66% شفافية 1 وtransform none؛ 100% شفافية 0 وtranslateY(-14px).\n- الطلوع والخروج في نفس دورة الـ2.8 ثانية: بتدخل من تحت، بتستقر في الـ42% اللي في النص، وبعدها بتخرج لفوق. مفيش تأخير منفصل.\n- اللي بيتحرك: شفافية الكلمة وtranslateY بس.\n- ممنوع: تكبير، ضباب، دوران، تقسيم حرف حرف، حركة للحاوية، أو easing على عنصر جوه.\nالمخرجات: ملف HTML واحد، الـCSS جواه، بدون مكتبات، يشتغل على 360px و1440px في RTL وLTR، وبيخلي الكلمة ظاهرة وثابتة تحت prefers-reduced-motion: reduce.",
    "promptEn": "You are a front-end developer who builds text motion in pure HTML/CSS/JS.\nBuild one HTML file with a word that rises into view and leaves upward, exactly like this.\n- One word, 64px, inline-block so it can transform.\n- Animation 2.8s, cubic-bezier(.16,.84,.3,1), infinite.\n- Keyframes: 0% opacity 0 and translateY(22px); 24% to 66% opacity 1 and transform none; 100% opacity 0 and translateY(-14px).\n- The rise and the exit use the same 2.8s cycle: it enters from below, holds for the middle 42% of the cycle, then exits upward. No separate delays.\n- What moves: the word's opacity and translateY only.\n- Forbidden: no scale, no blur, no rotation, no letter-by-letter split, no movement of the container, no easing on a child element.\nOutput: one HTML file, CSS inline, no libraries, works at 360px and 1440px in RTL and LTR, and holds the word visible and static under prefers-reduced-motion: reduce."
  },
  {
    "_anim": 2,
    "id": 616,
    "cat": "motion",
    "catName": "حركات النص",
    "g": "base",
    "groupName": "المكتبة الأصلية",
    "t": "وضوح من الضباب (Blur In)",
    "d": "النص بيبان من ضباب ومن حجم أكبر شوية، بيوضح تمامًا، وبعدها بيرجع يضبب ويختفي.",
    "tags": [
      "CSS",
      "filter",
      "HTML واحد"
    ],
    "promptAr": "أنت مطور واجهات بتعمل حركة نص بـHTML/CSS/JS خالص.\nاعمل ملف HTML واحد فيه كلمة بتوضح من الضباب.\n- كلمة واحدة، 64px، inline-block.\n- الحركة 2.9 ثانية، ease-in-out، infinite.\n- الـkeyframes: 0% شفافية 0، filter blur(14px)، transform scale(1.08)؛ من 30% لـ64% شفافية 1، blur(0)، transform none؛ 100% شفافية 0، blur(10px)، scale(.99).\n- الضباب والتكبير بيمشوا مع بعض: الكلمة بتيجي أكبر شوية ومضببة، بتوضح على حجمها الحقيقي، وبعدها بترجع تضبب وتختفي.\n- اللي بيتحرك: الشفافية وفلتر الضباب والتكبير بس.\n- ممنوع: إزاحة، دوران، تقسيم حروف، text-shadow، تغيير لون، حركة للحاوية.\nالمخرجات: ملف HTML واحد، الـCSS جواه، بدون مكتبات، يشتغل على 360px و1440px في RTL وLTR، وبيعرض الكلمة حادة وثابتة تحت prefers-reduced-motion: reduce.",
    "promptEn": "You are a front-end developer who builds text motion in pure HTML/CSS/JS.\nBuild one HTML file where a word comes into focus out of a blur.\n- One word, 64px, inline-block.\n- Animation 2.9s, ease-in-out, infinite.\n- Keyframes: 0% opacity 0, filter blur(14px), transform scale(1.08); 30% to 64% opacity 1, blur(0), transform none; 100% opacity 0, blur(10px), scale(.99).\n- The blur and the scale move together: the word arrives slightly bigger and blurred, sharpens to its real size, then drifts out of focus again.\n- What moves: opacity, filter blur and scale only.\n- Forbidden: no translate, no rotation, no letter split, no text-shadow, no color change, no movement of the container.\nOutput: one HTML file, CSS inline, no libraries, works at 360px and 1440px in RTL and LTR, and shows the word sharp and static under prefers-reduced-motion: reduce."
  },
  {
    "_anim": 3,
    "id": 617,
    "cat": "motion",
    "catName": "حركات النص",
    "g": "base",
    "groupName": "المكتبة الأصلية",
    "t": "تباعد الحروف (Tracking Expand)",
    "d": "الحروف بتبدأ ملزوقة وباهتة، بتفتح على بعضها لحد مسافة واسعة، وبعدها بترجع تلزق.",
    "tags": [
      "CSS",
      "letter-spacing",
      "HTML واحد"
    ],
    "promptAr": "أنت مطور واجهات بتعمل حركة نص بـHTML/CSS/JS خالص.\nاعمل ملف HTML واحد فيه المسافة بين حروف كلمة قصيرة بتفتح وبتقفل تاني.\n- كلمة قصيرة بحروف كابيتال، 56px، inline-block، ومعاها padding-inline: 0.4em عشان المسافة تلاقي مكان تكبر فيه.\n- الحركة 3 ثواني، cubic-bezier(.2,.8,.2,1)، infinite.\n- الـkeyframes: 0% letter-spacing -.12em، شفافية 0.22، filter blur(1.5px)؛ من 32% لـ68% letter-spacing 0.32em، شفافية 1، blur 0؛ 100% رجوع لنفس قيم البداية.\n- اللي بيتحرك: letter-spacing والشفافية وضباب 1.5px. الكلمة ما بتتحركش من مكانها وحجم الخط ثابت.\n- ممنوع: إزاحة، تكبير، حركة لكل حرف، text-shadow، تغيير لون، خروج بره الحاوية (اختبر على 360px بكلمة 12 حرف).\nالمخرجات: ملف HTML واحد، الـCSS جواه، بدون مكتبات، يشتغل على 360px و1440px في RTL وLTR، وبيعرض letter-spacing 0.1em وشفافية كاملة تحت prefers-reduced-motion: reduce.",
    "promptEn": "You are a front-end developer who builds text motion in pure HTML/CSS/JS.\nBuild one HTML file where the letter spacing of a short word opens up and closes again.\n- One short uppercase word, 56px, inline-block, with padding-inline: .4em so the spacing has room to grow.\n- Animation 3s, cubic-bezier(.2,.8,.2,1), infinite.\n- Keyframes: 0% letter-spacing -.12em, opacity .22, filter blur(1.5px); 32% to 68% letter-spacing .32em, opacity 1, blur 0; 100% back to the start values.\n- What moves: letter-spacing, opacity and a 1.5px blur. The word never moves position and never changes font-size.\n- Forbidden: no translate, no scale, no per-letter animation, no text-shadow, no color change, no overflow beyond the container (test at 360px with a 12-letter word).\nOutput: one HTML file, CSS inline, no libraries, works at 360px and 1440px in RTL and LTR, and shows letter-spacing .1em and full opacity under prefers-reduced-motion: reduce."
  },
  {
    "_anim": 4,
    "id": 618,
    "cat": "motion",
    "catName": "حركات النص",
    "g": "base",
    "groupName": "المكتبة الأصلية",
    "t": "تظليل بقلم ماركر (Marker Highlight)",
    "d": "قلم ماركر بيتسحب ورا الكلمة كأن حد بيظللها، بيغطيها كلها، وبعدها بيتشال.",
    "tags": [
      "CSS",
      "::after",
      "HTML واحد"
    ],
    "promptAr": "أنت مطور واجهات بتعمل حركة نص بـHTML/CSS/JS خالص.\nاعمل ملف HTML واحد فيه قلم ماركر بيرسم خطه ورا كلمة.\n- كلمة واحدة، 56px، inline-block مع isolation: isolate عشان الخط يقعد ورا النص.\n- الخط عنصر ::after: inset-inline -.08em، bottom 0.02em، height 0.58em، border-radius 0.12em 0.18em 0.1em 0.16em، وخلفية linear-gradient(90deg, rgba(0,212,232,.85), rgba(124,58,237,.9))، وz-index -1.\n- حركة الخط 2.9 ثانية، cubic-bezier(.2,.8,.2,1)، infinite، على transform: scaleX(0) عند 0%، scaleX(1) من 26% لـ70%، scaleX(0) عند 100%.\n- transform-origin: left center في LTR، وright center في RTL، عشان الماركر يرسم دايمًا في اتجاه القراية.\n- اللي بيتحرك: scaleX بتاع الخط بس. النص ما بيتحركش ويفضل مقروء فوق الخط.\n- ممنوع: تحريك العرض width، تغيير شفافية النص، صورة تكستشر ماركر، دوران، ظل، تظليل حرف حرف.\nالمخرجات: ملف HTML واحد، الـCSS جواه، بدون مكتبات، يشتغل على 360px و1440px في RTL وLTR، وبيعرض الخط مرسوم كامل (scaleX(1)) تحت prefers-reduced-motion: reduce.",
    "promptEn": "You are a front-end developer who builds text motion in pure HTML/CSS/JS.\nBuild one HTML file where a marker stroke draws itself behind a word.\n- One word, 56px, inline-block with isolation: isolate so the stroke can sit behind the text.\n- The stroke is an ::after element: inset-inline -.08em, bottom .02em, height .58em, border-radius .12em .18em .1em .16em, background linear-gradient(90deg, rgba(0,212,232,.85), rgba(124,58,237,.9)), z-index -1.\n- Stroke animation 2.9s, cubic-bezier(.2,.8,.2,1), infinite, on transform: scaleX(0) at 0%, scaleX(1) from 26% to 70%, scaleX(0) at 100%.\n- transform-origin: left center in LTR, right center in RTL, so the marker always draws in the reading direction.\n- What moves: the stroke's scaleX only. The text never moves and stays fully readable on top.\n- Forbidden: no animating width, no text opacity change, no marker texture image, no rotation, no shadow, no per-letter highlight.\nOutput: one HTML file, CSS inline, no libraries, works at 360px and 1440px in RTL and LTR, and shows the stroke fully drawn (scaleX(1)) under prefers-reduced-motion: reduce."
  },
  {
    "_anim": 5,
    "id": 619,
    "cat": "motion",
    "catName": "حركات النص",
    "g": "base",
    "groupName": "المكتبة الأصلية",
    "t": "كلمة ورا كلمة (Word Stagger)",
    "d": "كل كلمة بتطلع بعد اللي قبلها بفاصل 100ms، الجملة بتستقر، وبعدها الكلمات بتخرج لفوق.",
    "tags": [
      "CSS",
      "stagger",
      "HTML واحد"
    ],
    "promptAr": "أنت مطور واجهات بتعمل حركة نص بـHTML/CSS/JS خالص.\nاعمل ملف HTML واحد فيه جملة قصيرة بتدخل كلمة ورا كلمة.\n- قسّم الجملة لـspan لكل كلمة جوه حاوية inline-flex مع flex-wrap: wrap، وgap 0.1em 0.26em، وفي النص.\n- كل كلمة: حركة 3.1 ثانية، cubic-bezier(.2,.8,.2,1)، infinite، وanimation-delay: calc(var(--i) * 0.1s) و--i هو رقم الكلمة بترتيب القراية.\n- الـkeyframes: 0% شفافية 0 وtranslateY(.8em)؛ من 20% لـ64% شفافية 1 وtransform none؛ 100% شفافية 0 وtranslateY(-.4em).\n- الكلمات ممنوع تتقسم حروف. في العربي التقسيم بالكلمة برضو، مش بالحرف.\n- اللي بيتحرك: شفافية وtranslateY بتاع كل كلمة لوحدها. الحاوية ثابتة.\n- ممنوع: حركة لكل حرف، دوران، ضباب، تكبير، فاصل أكبر من 120ms، تغيير لون، لفّ يكسر الكلمة في نصها.\nالمخرجات: ملف HTML واحد، الـCSS جواه، بدون مكتبات، يشتغل على 360px و1440px في RTL وLTR، وبيعرض الجملة كاملة ثابتة تحت prefers-reduced-motion: reduce.",
    "promptEn": "You are a front-end developer who builds text motion in pure HTML/CSS/JS.\nBuild one HTML file where a short sentence enters word by word.\n- Split the sentence into word spans inside an inline-flex container with flex-wrap: wrap, gap .1em .26em, centered.\n- Each word: animation 3.1s, cubic-bezier(.2,.8,.2,1), infinite, with animation-delay: calc(var(--i) * .1s) where --i is the word index in reading order.\n- Keyframes: 0% opacity 0, translateY(.8em); 20% to 64% opacity 1, transform none; 100% opacity 0, translateY(-.4em).\n- Words are never split into letters. In Arabic the split is still by word, never by character.\n- What moves: each word's own opacity and translateY. The container never moves.\n- Forbidden: no per-letter animation, no rotation, no blur, no scale, no stagger above 120ms, no color change, no wrapping that breaks a word mid-word.\nOutput: one HTML file, CSS inline, no libraries, works at 360px and 1440px in RTL and LTR, and shows the full sentence static under prefers-reduced-motion: reduce."
  },
  {
    "_anim": 6,
    "id": 620,
    "cat": "motion",
    "catName": "حركات النص",
    "g": "base",
    "groupName": "المكتبة الأصلية",
    "t": "عدّاد أرقام (Number Count-up)",
    "d": "الرقم بيعدّ من صفر لقيمته الحقيقية في 1.5 ثانية بتباطؤ ناعم، بيستقر، وبعدها يبدأ من الأول.",
    "tags": [
      "JS",
      "requestAnimationFrame",
      "HTML واحد"
    ],
    "promptAr": "أنت مطور واجهات بتعمل حركة نص بـHTML/CSS/JS خالص.\nاعمل ملف HTML واحد فيه رقم بيعدّ من صفر لقيمته الحقيقية.\n- رقم واحد، 72px، وfont-variant-numeric: tabular-nums عشان الأرقام ما تنطش في العرض.\n- الرقم الهدف بيتقرا من نص الماركب نفسه، فالكود يشتغل على 1,000 أو 25,000. حافظ على أي لاحقة (زي + أو %) وعلى فاصل الآلاف لو النص الأصلي فيه.\n- العدّ بـrequestAnimationFrame، مدة 1500ms، والتباطؤ ease-out cubic: القيمة = الهدف × (1 - (1 - p)^3). مفيش setInterval ولا عدّادات CSS.\n- بعد ما يوصل للهدف: وقفة 1300ms، بعدها العرض يرجع صفر ويعدّ تاني.\n- اللي بيتحرك: الأرقام بس. حجم العنصر وموضعه ما بيتغيّروش.\n- ممنوع: زحزحة ليَاوت، أرقام متناسبة العرض، تقريب بيعدّي الهدف، حركة للّيبل اللي حوالين الرقم، عدّ بـsetInterval.\nالمخرجات: ملف HTML واحد، الـJS جواه، بدون مكتبات، يشتغل على 360px و1440px في RTL وLTR، وبيعرض الرقم النهائي فورًا تحت prefers-reduced-motion: reduce.",
    "promptEn": "You are a front-end developer who builds text motion in pure HTML/CSS/JS.\nBuild one HTML file with a number that counts up from zero to its real value.\n- One number, 72px, font-variant-numeric: tabular-nums so the digits do not jump width.\n- The target is read from the markup text, so the same code works for 1,000 or 25,000. Keep any suffix (like + or %) and any thousands separator that the source text uses.\n- Counting runs in requestAnimationFrame, duration 1500ms, easing ease-out cubic: value = target * (1 - (1 - p)^3). No setInterval, no CSS counters.\n- After reaching the target, hold 1300ms, then reset the display to zero and count again.\n- What moves: the digits only. The element's size and position never change.\n- Forbidden: no layout shift, no proportional digits, no decimal rounding that skips the target, no animation of the label around the number, no counting with setInterval.\nOutput: one HTML file, JS inline, no libraries, works at 360px and 1440px in RTL and LTR, and shows the final number immediately under prefers-reduced-motion: reduce."
  },
  {
    "_anim": 7,
    "id": 621,
    "cat": "motion",
    "catName": "حركات النص",
    "g": "base",
    "groupName": "المكتبة الأصلية",
    "t": "فك الشفرة (Scramble Decode)",
    "d": "النص بيدخل في رموز غريبة وبيتفك حرف حرف كل 75ms، وبيستقر، وبعدها يبدأ يتلخبط من الأول.",
    "tags": [
      "JS",
      "scramble",
      "HTML واحد"
    ],
    "promptAr": "أنت مطور واجهات بتعمل حركة نص بـHTML/CSS/JS خالص.\nاعمل ملف HTML واحد فيه كلمة بتتفك من رموز ملخبطة.\n- العنصر عليه white-space: pre وfont-variant-numeric: tabular-nums عشان العرض ما ينطش.\n- كل 75ms بتتنفذ خطوة: الحروف اللي قبل رقم الخطوة بتظهر بحرفها الحقيقي، واللي بعدها برمز عشوائي من مجموعة التلخبط. المسافات ممنوع تتلخبط.\n- مجموعة التلخبط حسب لغة النص: للعربي مجموعة حروف عربية + أرقام عربية، وللإنجليزي رموز وأرقام. ممنوع خلط المجموعتين.\n- رقم الخطوة بيزيد واحد كل خطوة وبيكمّل 4 خطوات بعد طول الكلمة، وبعدها يقف ويعرض الكلمة النضيفة.\n- بعد وقفة 1200ms الخطوة ترجع صفر والتلخبط يبدأ تاني. لازم المؤقت يتشال لما العنصر يخرج من الصفحة.\n- اللي بيتحرك: محتوى الحروف بس. مفيش transform ولا شفافية ولا تغيير ليَاوت.\n- ممنوع: تلخبط وهمي بالـCSS بس، تأخير لكل حرف، وميض أسرع من 50ms، تلخبط في المسافات، تغيير الخط لمونو سبيس.\nالمخرجات: ملف HTML واحد، الـJS جواه، بدون مكتبات، يشتغل على 360px و1440px في RTL وLTR، وبيعرض الكلمة النضيفة فورًا تحت prefers-reduced-motion: reduce.",
    "promptEn": "You are a front-end developer who builds text motion in pure HTML/CSS/JS.\nBuild one HTML file where a word decodes itself out of scrambled characters.\n- The element uses white-space: pre and font-variant-numeric: tabular-nums so the width never jumps.\n- Every 75ms a tick runs: characters before the current step show the real letter, characters after it show a random glyph from a scramble set. Spaces are never scrambled.\n- The scramble set depends on the text language: for Arabic use a pool of Arabic letters plus Arabic-Indic digits, for Latin use symbols and digits. Never mix the two pools.\n- The step increases by one per tick and continues 4 ticks past the word length, then stops and shows the clean word.\n- After 1200ms of hold, the step resets to zero and the scramble runs again. The timer must be cleared when the element leaves the DOM.\n- What moves: the characters' content only. No transform, no opacity, no layout change.\n- Forbidden: no CSS-only fake scramble, no per-character animation-delay, no flicker faster than 50ms, no scrambled spaces, no monospace font switch.\nOutput: one HTML file, JS inline, no libraries, works at 360px and 1440px in RTL and LTR, and shows the clean word immediately under prefers-reduced-motion: reduce."
  },
  {
    "_anim": 8,
    "id": 622,
    "cat": "motion",
    "catName": "حركات النص",
    "g": "base",
    "groupName": "المكتبة الأصلية",
    "t": "جليتش ألوان (RGB Glitch)",
    "d": "النص ثابت ومقروء، وكل 2.6 ثانية بتيجي رعشة قصيرة فيها انفصال أحمر وسماوي ورجفة أفقية — وبعدها سكون.",
    "tags": [
      "CSS",
      "steps()",
      "glitch"
    ],
    "promptAr": "أنت مطور واجهات بتعمل حركة نص بـHTML/CSS/JS خالص.\nاعمل ملف HTML واحد فيه رعشة جليتش RGB على كلمة.\n- النص الأساسي يفضل حاد ومقروء طول الوقت.\n- الحركة 2.6 ثانية بـsteps(1, end) وinfinite، يعني كل تغيير keyframe قطعة حادة مش تدرّج ناعم.\n- رجفة الأساس: من 0 لـ68% transform none؛ 70% translateX(-2px) skewX(4deg)؛ 72% translateX(2px)؛ من 74 لـ100% none. ده شريحة 4% من الدورة، حوالي 100ms.\n- نسختين pseudo بـcontent: attr(data-text): الـ::before لونها #ff2d55 والـ::after لونها #00d4e8، الاتنين position absolute على inset 0، وشفافتهم 0 في الأصل.\n- الـ::before بيظهر بين 68% و76% بشفافية 0.85 مع translate(-5px,-2px) وبعدها translate(4px,2px). الـ::after بيظهر بين 69% و77% بالإزاحات المعاكسة، فاللونين ما بيتحركوش بنفس الطريقة أبدًا.\n- اللي بيتحرك: النسختين الملونين وskew قصير على الأساس. بين الرعشات مفيش أي حركة.\n- ممنوع: اهتزاز مستمر، إزاحة لون دائمة، ضباب على النص الأساسي، تقطيع clip-path بيخفي حروف، مكتبات، حركة أطول من 120ms في الدورة.\nالمخرجات: ملف HTML واحد، الـCSS جواه، بدون مكتبات، يشتغل على 360px و1440px في RTL وLTR، وبيخفي النسختين تحت prefers-reduced-motion: reduce.",
    "promptEn": "You are a front-end developer who builds text motion in pure HTML/CSS/JS.\nBuild one HTML file with an RGB glitch burst on a word.\n- The base text stays sharp and fully readable at all times.\n- Animation 2.6s, steps(1, end), infinite, so every keyframe change is a hard cut, not a smooth tween.\n- Base jitter: 0% to 68% transform none; 70% translateX(-2px) skewX(4deg); 72% translateX(2px); 74% to 100% none. That is a 4% slice of the cycle, roughly 100ms.\n- Two pseudo copies with content: attr(data-text): ::before colored #ff2d55 and ::after colored #00d4e8, both absolutely positioned at inset 0, opacity 0 by default.\n- ::before pops between 68% and 76% at opacity .85 with translate(-5px,-2px) then translate(4px,2px). ::after pops between 69% and 77% with the opposite offsets, so the two colors never move the same way.\n- What moves: the two colored copies and one short skew on the base. Between bursts there is no movement at all.\n- Forbidden: no continuous jitter, no permanent color offset, no blur on the base text, no clip-path slices that hide letters, no libraries, no movement longer than 120ms per cycle.\nOutput: one HTML file, CSS inline, no libraries, works at 360px and 1440px in RTL and LTR, and hides both copies under prefers-reduced-motion: reduce."
  },
  {
    "_anim": 9,
    "id": 623,
    "cat": "motion",
    "catName": "حركات النص",
    "g": "base",
    "groupName": "المكتبة الأصلية",
    "t": "قلب الحروف (Letter Flip)",
    "d": "كل حرف بيلف على محور أفقي من 92 درجة لحد ما يستقر، بتتابع 70ms — والكلمة ما بتتحركش.",
    "tags": [
      "CSS",
      "rotateX",
      "HTML واحد"
    ],
    "promptAr": "أنت مطور واجهات بتعمل حركة نص بـHTML/CSS/JS خالص.\nاعمل ملف HTML واحد فيه حروف الكلمة بتتقلب واحد ورا التاني.\n- كل حرف في span لوحده جوه حاوية inline-flex. وperspective 600px على الحاوية.\n- كل حرف: حركة 2.9 ثانية، cubic-bezier(.2,.8,.2,1)، infinite، وanimation-delay: calc(var(--i) * 0.07s).\n- الـkeyframes: 0% شفافية 0 وtransform rotateX(92deg) translateY(-.12em)؛ من 26% لـ64% شفافية 1 وtransform none؛ 100% شفافية 0 وrotateX(-92deg) translateY(.12em).\n- الحرف بيدخل بيتقلب من ورا خط الأساس وبيخرج بيتقلب في الاتجاه التاني، وده اللي بيخلي اللوب سلس.\n- اللي بيتحرك: rotateX والشفافية وtranslateY بمقدار 0.12em لكل حرف. الحاوية وخط الأساس ثابتين.\n- ممنوع: قلب الكلمة كلها مرة واحدة، rotateY، بديل rotate ثنائي الأبعاد، تغيير لون في نص القلبة، تكبير، فاصل أكبر من 90ms، perspective مختلف لكل حرف.\nالمخرجات: ملف HTML واحد، الـCSS جواه، بدون مكتبات، يشتغل على 360px و1440px في RTL وLTR، وبيعرض الكلمة ثابتة تحت prefers-reduced-motion: reduce.",
    "promptEn": "You are a front-end developer who builds text motion in pure HTML/CSS/JS.\nBuild one HTML file where the letters of a word flip in one after another.\n- Each character in its own span inside an inline-flex container. Perspective 600px on the container.\n- Each letter: animation 2.9s, cubic-bezier(.2,.8,.2,1), infinite, animation-delay: calc(var(--i) * .07s).\n- Keyframes: 0% opacity 0, transform rotateX(92deg) translateY(-.12em); 26% to 64% opacity 1, transform none; 100% opacity 0, rotateX(-92deg) translateY(.12em).\n- The letter enters flipping down from behind the baseline and leaves flipping the other way, which keeps the loop seamless.\n- What moves: rotateX, opacity and a .12em translateY per letter. The container and the baseline never move.\n- Forbidden: no flipping the whole word at once, no rotateY, no 2D rotate fallback, no color change mid-flip, no scale, no stagger above 90ms, no per-letter perspective differences.\nOutput: one HTML file, CSS inline, no libraries, works at 360px and 1440px in RTL and LTR, and shows the word static under prefers-reduced-motion: reduce."
  },
  {
    "_anim": 10,
    "id": 624,
    "cat": "motion",
    "catName": "حركات النص",
    "g": "base",
    "groupName": "المكتبة الأصلية",
    "t": "موجة (Sine Wave)",
    "d": "الحروف بتطلع وتنزل زي موجة مستمرة، كل حرف متأخر 120ms عن اللي قبله.",
    "tags": [
      "CSS",
      "loop",
      "HTML واحد"
    ],
    "promptAr": "أنت مطور واجهات بتعمل حركة نص بـHTML/CSS/JS خالص.\nاعمل ملف HTML واحد فيه حروف الكلمة بتمشي على موجة مستمرة.\n- كل حرف في span لوحده جوه حاوية inline-flex.\n- كل span: حركة 1.5 ثانية، ease-in-out، infinite، وanimation-delay: calc(var(--i) * -.12s). التأخير السالب بيبدأ كل حرف من نص الدورة، وده اللي بيخلي الموجة مستمرة مش بادئة كلها مع بعض.\n- الـkeyframes: 0% و100% translateY(.22em)؛ 50% translateY(-.22em).\n- اللي بيتحرك: translateY لكل حرف بس.\n- ممنوع: دوران، تكبير، تغيير شفافية، تحريك المسافة بين الحروف، تأخير موجب، تغيير المدة لكل حرف، حركة للحاوية.\nالمخرجات: ملف HTML واحد، الـCSS جواه، بدون مكتبات، يشتغل على 360px و1440px في RTL وLTR، وبيعرض الكلمة مستوية وثابتة تحت prefers-reduced-motion: reduce.",
    "promptEn": "You are a front-end developer who builds text motion in pure HTML/CSS/JS.\nBuild one HTML file where the letters of a word ride a continuous sine wave.\n- Each character in its own span inside an inline-flex container.\n- Each span: animation 1.5s, ease-in-out, infinite, animation-delay: calc(var(--i) * -.12s). The negative delay starts each letter mid-cycle, which is what makes the wave read as continuous instead of starting together.\n- Keyframes: 0% and 100% translateY(.22em); 50% translateY(-.22em).\n- What moves: translateY per letter only.\n- Forbidden: no rotation, no scale, no opacity change, no letter-spacing animation, no positive delay, no per-letter duration changes, no movement of the container.\nOutput: one HTML file, CSS inline, no libraries, works at 360px and 1440px in RTL and LTR, and shows the word flat and static under prefers-reduced-motion: reduce."
  },
  {
    "_anim": 11,
    "id": 625,
    "cat": "motion",
    "catName": "حركات النص",
    "g": "base",
    "groupName": "المكتبة الأصلية",
    "t": "انقسام وكشف (Split Reveal)",
    "d": "الكلمة بتتقسم نصين أفقيين، النص العلوي بيطلع لفوق والسفلي لتحت، وبعدها بيتقفلوا على بعض.",
    "tags": [
      "CSS",
      "clip-path",
      "HTML واحد"
    ],
    "promptAr": "أنت مطور واجهات بتعمل حركة نص بـHTML/CSS/JS خالص.\nاعمل ملف HTML واحد فيه كلمة بتتقسم نصين أفقيين وبتفتح، وبعدها بتتقفل.\n- الكلمة بتترسم مرتين في pseudo elements: الـ::before بيعرض النص العلوي بـclip-path: inset(0 0 50% 0)، والـ::after بيعرض النص السفلي بـclip-path: inset(50% 0 0 0). الاتنين بياخدوا المحتوى من attr(data-text).\n- حركة العلوي 2.9 ثانية cubic-bezier(.2,.8,.2,1) infinite: transform none من 0% لـ8%، translateY(-.34em) من 34% لـ60%، رجوع none عند 74%، وثبات لـ100%.\n- حركة السفلي معكوسة: translateY(.34em) في نفس الفترات.\n- خط الفصل لازم يكون عند 50% من ارتفاع النص بالظبط، عشان النصين يتراكبوا مضبوط وقت السكون.\n- اللي بيتحرك: translateY بتاع النصين بس. صندوق الكلمة ما بيتغيّرش حجمه ولا بيتباعد.\n- ممنوع: تحريك نِسَب الـclip-path، تكبير، دوران، ضباب، فتحة باينة وقت السكون، تقسيم حرف حرف.\nالمخرجات: ملف HTML واحد، الـCSS جواه، بدون مكتبات، يشتغل على 360px و1440px في RTL وLTR، وبيعرض الكلمة كاملة تحت prefers-reduced-motion: reduce.",
    "promptEn": "You are a front-end developer who builds text motion in pure HTML/CSS/JS.\nBuild one HTML file where a word splits in half horizontally and opens, then closes.\n- The word is rendered twice in pseudo elements: ::before shows the top half with clip-path: inset(0 0 50% 0), ::after shows the bottom half with clip-path: inset(50% 0 0 0). Both take their content from attr(data-text).\n- Top animation 2.9s cubic-bezier(.2,.8,.2,1) infinite: transform none from 0% to 8%, translateY(-.34em) from 34% to 60%, back to none by 74%, holds to 100%.\n- Bottom animation is the mirror: translateY(.34em) over the same windows.\n- The seam must be exactly at 50% of the text height, so the two halves line up perfectly at rest.\n- What moves: the two halves' translateY only. The word's box never changes size and never moves.\n- Forbidden: no animating clip-path percentages, no scale, no rotation, no blur, no gap visible at rest, no per-letter split.\nOutput: one HTML file, CSS inline, no libraries, works at 360px and 1440px in RTL and LTR, and shows the word whole under prefers-reduced-motion: reduce."
  },
  {
    "_anim": 12,
    "id": 626,
    "cat": "motion",
    "catName": "حركات النص",
    "g": "base",
    "groupName": "المكتبة الأصلية",
    "t": "بروز ثلاثي الأبعاد (3D Extrude)",
    "d": "الكلمة بعمق بنفسجي طبقات طبقات، وبتلف في مساحة 3D من زاوية لزاوية على مدى 3.4 ثانية.",
    "tags": [
      "CSS",
      "text-shadow",
      "3D"
    ],
    "promptAr": "أنت مطور واجهات بتعمل حركة نص بـHTML/CSS/JS خالص.\nاعمل ملف HTML واحد فيه كلمة معمولها بروز بعمق وبتلف في مساحة 3D.\n- اللون الأساسي #f7f4ff، وtransform-style: preserve-3d.\n- العمق عبارة عن ستاك text-shadow مش محرك 3D: 1px 1px 0 #7c3aed، 2px 2px 0 #6d28d9، 3px 3px 0 #5b21b6، 4px 4px 0 #4c1d95، 5px 5px 0 #3b1580، 6px 6px 0 #2e1065، 7px 7px 0 #241046، وبعدهم 8px 8px 16px rgba(0,0,0,.75) لظل التلامس.\n- الحركة 3.4 ثانية، ease-in-out، infinite: 0% شفافية 0.18 وtransform perspective(700px) rotateX(26deg) rotateY(-22deg) translateZ(-30px)؛ 18% شفافية 1؛ 50% perspective(700px) rotateX(-4deg) rotateY(14deg) translateZ(0)؛ 82% شفافية 1؛ 100% رجوع للبداية.\n- اللي بيتحرك: rotateX وrotateY وtranslateZ والشفافية. الـtext-shadow ثابت، وده اللي بيبيع إحساس العمق.\n- ممنوع: تكبير، فلتر ضباب، تغيير ستاك الظل وقت الحركة، canvas أو WebGL، transform 3D على الأب بيكسر الـperspective، حركة لصندوق الليَاوت.\nالمخرجات: ملف HTML واحد، الـCSS جواه، بدون مكتبات، يشتغل على 360px و1440px في RTL وLTR، وبيعرض الكلمة مستوية ومعتمة بالكامل تحت prefers-reduced-motion: reduce.",
    "promptEn": "You are a front-end developer who builds text motion in pure HTML/CSS/JS.\nBuild one HTML file with a word extruded in depth that rotates in 3D space.\n- Base color #f7f4ff, transform-style: preserve-3d.\n- The depth is a text-shadow stack, not a 3D engine: 1px 1px 0 #7c3aed, 2px 2px 0 #6d28d9, 3px 3px 0 #5b21b6, 4px 4px 0 #4c1d95, 5px 5px 0 #3b1580, 6px 6px 0 #2e1065, 7px 7px 0 #241046, then 8px 8px 16px rgba(0,0,0,.75) for the contact shadow.\n- Animation 3.4s, ease-in-out, infinite: 0% opacity .18, transform perspective(700px) rotateX(26deg) rotateY(-22deg) translateZ(-30px); 18% opacity 1; 50% perspective(700px) rotateX(-4deg) rotateY(14deg) translateZ(0); 82% opacity 1; 100% back to the start.\n- What moves: rotateX, rotateY, translateZ and opacity. The text-shadow stays fixed, which is what sells the depth.\n- Forbidden: no scale, no blur filter, no changing the shadow stack during the animation, no canvas or WebGL, no 3D transform on a parent that would break the perspective, no movement of the layout box.\nOutput: one HTML file, CSS inline, no libraries, works at 360px and 1440px in RTL and LTR, and shows the word flat and fully opaque under prefers-reduced-motion: reduce."
  },
  {
    "_anim": 13,
    "id": 627,
    "cat": "motion",
    "catName": "حركات النص",
    "g": "base",
    "groupName": "المكتبة الأصلية",
    "t": "امتلاء سائل (Liquid Fill)",
    "d": "الكلمة بتتملا من تحت لفوق بلون سائل في 3.4 ثانية، مع خط رفيع بيرتفع مع منسوب الامتلاء.",
    "tags": [
      "CSS",
      "clip-path",
      "HTML واحد"
    ],
    "promptAr": "أنت مطور واجهات بتعمل حركة نص بـHTML/CSS/JS خالص.\nاعمل ملف HTML واحد فيه كلمة بتتملا من تحت لفوق زي السائل.\n- الكلمة بتترسم مرتين: نسخة أساسية باهتة، ونسخة متملية في pseudo element بـclip-path: inset(100% 0 0 0).\n- حركة الامتلاء 3.4 ثانية، cubic-bezier(.4,0,.4,1)، infinite: clip-path من inset(100% 0 0 0) من 0% لـ14%؛ inset(0 0 0 0) من 62% لـ80%؛ ورجوع لـinset(100% 0 0 0) عند 100%.\n- خط لامع سمك 1px قاعد على سطح الامتلاء وبيرتفع معاه: bottom 0 عند 14%، وbottom 100% عند 62%، وشفافيته 0 قبل وبعد، بنفس الـ3.4 ثانية ونفس cubic-bezier(.4,0,.4,1).\n- اللي بيتحرك: clip-path بتاع الامتلاء وbottom بتاع الخط. الكلمة ما بتتحركش ولا حجمها بيتغيّر.\n- ممنوع: حيلة background-position، تحريك height، موجة مرسومة بفلاتر SVG، ضباب على الخط، تغيير لون النص الأساسي، امتلاء لكل حرف.\nالمخرجات: ملف HTML واحد، الـCSS جواه، بدون مكتبات، يشتغل على 360px و1440px في RTL وLTR، وبيعرض الكلمة متملية بالكامل تحت prefers-reduced-motion: reduce.",
    "promptEn": "You are a front-end developer who builds text motion in pure HTML/CSS/JS.\nBuild one HTML file where a word fills up from the bottom like liquid.\n- The word is drawn twice: a muted base, and a filled copy in a pseudo element with clip-path: inset(100% 0 0 0).\n- Fill animation 3.4s, cubic-bezier(.4,0,.4,1), infinite: clip-path inset(100% 0 0 0) from 0% to 14%; inset(0 0 0 0) from 62% to 80%; back to inset(100% 0 0 0) at 100%.\n- A 1px bright line sits on the fill surface and rises with it: bottom 0 at 14%, bottom 100% at 62%, opacity 0 before and after, using the same 3.4s and cubic-bezier(.4,0,.4,1).\n- What moves: the fill's clip-path and the line's bottom. The word never moves and never changes size.\n- Forbidden: no background-position trick, no animating height, no wave shape drawn with SVG filters, no blur on the line, no color change of the base text, no per-letter fill.\nOutput: one HTML file, CSS inline, no libraries, works at 360px and 1440px in RTL and LTR, and shows the word fully filled under prefers-reduced-motion: reduce."
  },
  {
    "_anim": 14,
    "id": 628,
    "cat": "motion",
    "catName": "حركات النص",
    "g": "base",
    "groupName": "المكتبة الأصلية",
    "t": "ماركر فك الشفرة (Decode Marker)",
    "d": "فك شفرة حرف حرف، ومعاه ماركر شفاف بيتمدد ورا الحروف اللي اتفكّت لحد ما يغطي الكلمة.",
    "tags": [
      "JS",
      "scramble",
      "HTML واحد"
    ],
    "promptAr": "أنت مطور واجهات بتعمل حركة نص بـHTML/CSS/JS خالص.\nاعمل ملف HTML واحد فيه كلمة بتتفك من رموز ملخبطة وفي نفس الوقت ماركر بيتمدد وراها.\n- التركيب: حاوية عليها isolation: isolate، وعنصر ماركر ورا النص، وعنصر النص فوق بـz-index 1 وwhite-space: pre.\n- الماركر: position absolute من بداية السطر، top 0.08em، bottom 0.08em، border-radius 0.12em، وخلفية linear-gradient(90deg, rgba(0,212,232,.5), rgba(124,58,237,.5))، وعرضه 0 وشفافيته 0 وقت السكون.\n- كل 80ms خطوة الفك بتتقدم: الحروف اللي قبل الخطوة حقيقية، والباقي رموز عشوائية من مجموعة بتناسب لغة النص. عرض الماركر بيتبع نفس الخطوة كنسبة مئوية، وشفافيته بتولّع من أول خطوة وبتطفي بعد ما الكلمة تكتمل.\n- بعد 3 خطوات زيادة عن طول الكلمة المؤقت بيقف، النص بيظهر نضيف، الماركر بيتلاشى في 0.18 ثانية، وبعد 1200ms اللوب يبدأ تاني.\n- انتقالات الماركر: width 0.07s linear، opacity 0.18s.\n- اللي بيتحرك: محتوى الحروف وعرض الماركر. مش أي حاجة تانية بتتحرك.\n- ممنوع: تحريك موضع النص، span لكل حرف، ضباب، صورة تكستشر للماركر، تلخبط في المسافات، مؤقتات شغالة بعد ما العنصر يتشال.\nالمخرجات: ملف HTML واحد، الـJS جواه، بدون مكتبات، يشتغل على 360px و1440px في RTL وLTR، وبيخفي الماركر ويعرض الكلمة النضيفة تحت prefers-reduced-motion: reduce.",
    "promptEn": "You are a front-end developer who builds text motion in pure HTML/CSS/JS.\nBuild one HTML file where a word decodes while a marker stroke grows behind it.\n- Structure: a wrapper with isolation: isolate, a marker element behind the text, and the text element on top with z-index 1 and white-space: pre.\n- Marker: absolutely positioned from the inline start, top .08em, bottom .08em, border-radius .12em, background linear-gradient(90deg, rgba(0,212,232,.5), rgba(124,58,237,.5)), width 0 and opacity 0 at rest.\n- Every 80ms the decode step advances: letters before the step are real, the rest are random glyphs from a pool that matches the text language. The marker width follows the same step as a percentage, and its opacity turns on from the first step and off after the word is complete.\n- After 3 extra ticks past the word length, the timer stops, the text shows clean, the marker fades out over .18s, and after 1200ms the loop restarts.\n- Marker transitions: width .07s linear, opacity .18s.\n- What moves: the characters' content and the marker's width. Nothing else shifts.\n- Forbidden: no animating the text position, no per-letter spans, no blur, no marker texture image, no scramble in spaces, no timers left running when the element is removed.\nOutput: one HTML file, JS inline, no libraries, works at 360px and 1440px in RTL and LTR, and hides the marker and shows the clean word under prefers-reduced-motion: reduce."
  },
  {
    "_anim": 15,
    "id": 629,
    "cat": "motion",
    "catName": "حركات النص",
    "g": "base",
    "groupName": "المكتبة الأصلية",
    "t": "ارتداد بضباب (Blur Bounce)",
    "d": "كل وحدة بتقع من فوق مضببة وترتد في مكانها بمنحنى مطاطي، واحدة ورا التانية بفاصل 80ms.",
    "tags": [
      "CSS",
      "cubic-bezier",
      "HTML واحد"
    ],
    "promptAr": "أنت مطور واجهات بتعمل حركة نص بـHTML/CSS/JS خالص.\nاعمل ملف HTML واحد فيه حروف الكلمة بتقع وترتد.\n- قسّم النص لوحدات: حروف للإنجليزي، وكلمات كاملة للعربي، لأن تقسيم العربي لحروف بيقطع اتصال الحروف.\n- كل وحدة span ومعاه --i برقم ترتيبها، جوه حاوية inline-flex.\n- كل span: حركة 1.8 ثانية، cubic-bezier(.34,1.56,.64,1)، infinite، وanimation-delay: calc(var(--i) * 0.08s). المنحنى ده هو اللي بيعمل الارتداد المطاطي.\n- الـkeyframes: 0% شفافية 0 وblur(6px) وtranslateY(.5em) scale(.9)؛ 35% شفافية 1 وblur 0 وtranslateY(-.18em)؛ 55% translateY(0)؛ من 70% لـ100% سكون بدون transform.\n- اللي بيتحرك: الشفافية والضباب وtranslateY لكل وحدة. الحاوية ثابتة.\n- ممنوع: تقسيم العربي لحروف، دوران، ضباب أكبر من 8px، ارتداد أكبر من -0.18em، تغيير لون، إعادة لوب باينة (السكون من 70 لـ100% هو اللي بيخفي اللحظة).\nالمخرجات: ملف HTML واحد، الـCSS جواه، بدون مكتبات، يشتغل على 360px و1440px في RTL وLTR، وبيعرض الكلمة ساكنة وحادة تحت prefers-reduced-motion: reduce.",
    "promptEn": "You are a front-end developer who builds text motion in pure HTML/CSS/JS.\nBuild one HTML file where the letters of a word drop in and bounce.\n- Split the text into units: characters for Latin, whole words for Arabic, because splitting Arabic into letters breaks the letter joining.\n- Each unit is a span with --i set to its index, inside an inline-flex container.\n- Each span: animation 1.8s, cubic-bezier(.34,1.56,.64,1), infinite, animation-delay: calc(var(--i) * .08s). That easing is what produces the elastic overshoot.\n- Keyframes: 0% opacity 0, blur(6px), translateY(.5em) scale(.9); 35% opacity 1, blur 0, translateY(-.18em); 55% translateY(0); 70% to 100% rest with no transform.\n- What moves: opacity, blur and translateY per unit. The container never moves.\n- Forbidden: no splitting Arabic into letters, no rotation, no blur above 8px, no overshoot beyond the -0.18em bounce, no color change, no infinite loop restart visible (the 70-100% rest makes the seam invisible).\nOutput: one HTML file, CSS inline, no libraries, works at 360px and 1440px in RTL and LTR, and shows the word still and sharp under prefers-reduced-motion: reduce."
  },
  {
    "_anim": 16,
    "id": 630,
    "cat": "motion",
    "catName": "حركات النص",
    "g": "base",
    "groupName": "المكتبة الأصلية",
    "t": "زووم واهتزاز (Zoom Shake)",
    "d": "الكلمة بتطلع من نقطة صغيرة، بتكبر لـ1.08، بتهتز يمين وشمال 4 مرات، بتستقر، وفي الآخر بتطلع بره.",
    "tags": [
      "CSS",
      "keyframes",
      "HTML واحد"
    ],
    "promptAr": "أنت مطور واجهات بتعمل حركة نص بـHTML/CSS/JS خالص.\nاعمل ملف HTML واحد فيه كلمة بتزوّم من نقطة، بتهتز مرة واحدة، بتستقر، وبعدها بتخرج.\n- الكلمة inline-block وعليها isolation: isolate، وفي ::before توهج دائري وراها: inset -45% -35%، border-radius 50%، وخلفية radial-gradient(circle, rgba(0,212,232,.4), rgba(124,58,237,.18) 45%, transparent 68%).\n- حركة الكلمة 2.7 ثانية، cubic-bezier(.2,.8,.2,1)، infinite: 0% شفافية 0 وscale(.5)؛ 10% شفافية 1 وscale(1.08)؛ 14% translateX(-5px) scale(1.02)؛ 18% translateX(5px) scale(1.02)؛ 22% translateX(-4px)؛ 26% translateX(3px)؛ من 30% لـ72% transform none وشفافية 1؛ 100% شفافية 0 وscale(1.1).\n- حركة التوهج 2.7 ثانية، ease-out، infinite: 0% شفافية 0 وscale(.15)؛ 12% شفافية 0.9؛ 42% شفافية 0 وscale(1.15)؛ ويفضل 0 لآخر الدورة.\n- الاهتزاز لازم يبقى 4 خطوات سريعة جوه 16% من الدورة، مش تمايل مستمر.\n- اللي بيتحرك: scale وtranslateX بتاع الكلمة، وscale وشفافية التوهج.\n- ممنوع: دوران، ضباب، اهتزاز مستمر، ظل على النص، إزاحة أكبر من 5px، حركة لصندوق الليَاوت.\nالمخرجات: ملف HTML واحد، الـCSS جواه، بدون مكتبات، يشتغل على 360px و1440px في RTL وLTR، وبيعرض الكلمة ثابتة ومعتمة تحت prefers-reduced-motion: reduce.",
    "promptEn": "You are a front-end developer who builds text motion in pure HTML/CSS/JS.\nBuild one HTML file where a word zooms in from a point, shakes once, settles, then leaves.\n- The word is inline-block with isolation: isolate, and a ::before radial glow behind it: inset -45% -35%, border-radius 50%, background radial-gradient(circle, rgba(0,212,232,.4), rgba(124,58,237,.18) 45%, transparent 68%).\n- Word animation 2.7s, cubic-bezier(.2,.8,.2,1), infinite: 0% opacity 0 scale(.5); 10% opacity 1 scale(1.08); 14% translateX(-5px) scale(1.02); 18% translateX(5px) scale(1.02); 22% translateX(-4px); 26% translateX(3px); 30% to 72% transform none and opacity 1; 100% opacity 0 scale(1.1).\n- Glow animation 2.7s, ease-out, infinite: 0% opacity 0 scale(.15); 12% opacity .9; 42% opacity 0 scale(1.15); stays 0 to the end.\n- The shake must be 4 quick steps inside 16% of the cycle, not a continuous wobble.\n- What moves: the word's scale and translateX, and the glow's scale and opacity.\n- Forbidden: no rotation, no blur, no continuous shake, no shadow on the text, no more than 5px of offset, no movement of the layout box.\nOutput: one HTML file, CSS inline, no libraries, works at 360px and 1440px in RTL and LTR, and shows the word still and opaque under prefers-reduced-motion: reduce."
  },
  {
    "_anim": 17,
    "id": 631,
    "cat": "motion",
    "catName": "حركات النص",
    "g": "base",
    "groupName": "المكتبة الأصلية",
    "t": "شطب ودوران (Strike Rotate)",
    "d": "خط بيتشطب على الكلمة من أولها لآخرها، والكلمة بتميل شوية وتخف، وبعدها الخط بيهدى.",
    "tags": [
      "CSS",
      "::after",
      "HTML واحد"
    ],
    "promptAr": "أنت مطور واجهات بتعمل حركة نص بـHTML/CSS/JS خالص.\nاعمل ملف HTML واحد فيه خط بيتشطب على كلمة والكلمة بتميل شوية.\n- الكلمة: inline-block، حركة 3 ثواني cubic-bezier(.2,.8,.2,1) infinite: من 0% لـ26% شفافية 1 وtransform none؛ من 52% لـ74% شفافية 0.55 مع rotate(-4deg) scale(.97)؛ 100% شفافية 0 مع rotate(-4deg) scale(.97).\n- خط الشطب: pseudo element، ارتفاع 0.06em، في نص ارتفاع النص، لونه #00d4e8، وtransform: scaleX(0)، وtransform-origin left center (وright center في RTL).\n- حركة الخط 3 ثواني cubic-bezier(.2,.8,.2,1) infinite: 0% scaleX(0) وشفافية 1؛ من 26% لـ74% scaleX(1) وشفافية 1؛ 100% scaleX(1) وشفافية 0.\n- الترتيب مهم: الخط بيتشطب الأول، بعدها الكلمة بتميل تحته، بعدها الخط بيتلاشى والكلمة بتخرج.\n- اللي بيتحرك: scaleX بتاع الخط، وrotate وscale وشفافية الكلمة.\n- ممنوع: تحريك عرض الخط، شطب لكل حرف، تغيير لون النص، دوران أكبر من 4 درجات، ارتداد، زحزحة ليَاوت.\nالمخرجات: ملف HTML واحد، الـCSS جواه، بدون مكتبات، يشتغل على 360px و1440px في RTL وLTR، وبيعرض الكلمة والخط مشطوب عليها بالكامل تحت prefers-reduced-motion: reduce.",
    "promptEn": "You are a front-end developer who builds text motion in pure HTML/CSS/JS.\nBuild one HTML file where a strike line draws across a word and the word tilts.\n- Word: inline-block, animation 3s cubic-bezier(.2,.8,.2,1) infinite: 0% to 26% opacity 1 and transform none; 52% to 74% opacity .55 with rotate(-4deg) scale(.97); 100% opacity 0 with rotate(-4deg) scale(.97).\n- Strike line: a pseudo element, height .06em, centered on the text's middle, background #00d4e8, transform: scaleX(0), transform-origin left center (right center in RTL).\n- Line animation 3s cubic-bezier(.2,.8,.2,1) infinite: 0% scaleX(0) and opacity 1; 26% to 74% scaleX(1) and opacity 1; 100% scaleX(1) and opacity 0.\n- Order matters: the line draws first, then the word tilts under it, then the line fades out while the word leaves.\n- What moves: the line's scaleX and the word's rotate, scale and opacity.\n- Forbidden: no animating the line width, no strike per letter, no color change on the text, no rotation beyond 4 degrees, no bounce, no layout shift.\nOutput: one HTML file, CSS inline, no libraries, works at 360px and 1440px in RTL and LTR, and shows the word with the line fully drawn under prefers-reduced-motion: reduce."
  },
  {
    "_anim": 18,
    "id": 632,
    "cat": "motion",
    "catName": "حركات النص",
    "g": "base",
    "groupName": "المكتبة الأصلية",
    "t": "طلوع متعرج (Rise Squiggle)",
    "d": "كل حرف بيطلع وهو بيتمايل يمين وشمال، بيستقر، وبعدها بيخرج لفوق بميل خفيف — بتتابع 70ms.",
    "tags": [
      "CSS",
      "rotate",
      "HTML واحد"
    ],
    "promptAr": "أنت مطور واجهات بتعمل حركة نص بـHTML/CSS/JS خالص.\nاعمل ملف HTML واحد فيه الحروف بتطلع وهي بتتمايل وبتستقر.\n- قسّم لوحدات: حروف للإنجليزي، وكلمات كاملة للعربي عشان اتصال الحروف ما يتقطعش. كل وحدة span ومعاه --i، جوه حاوية inline-flex.\n- كل span: حركة 2.6 ثانية، cubic-bezier(.2,.8,.2,1)، infinite، وanimation-delay: calc(var(--i) * 0.07s).\n- الـkeyframes: 0% شفافية 0 وtranslateY(.9em) rotate(-12deg)؛ 22% شفافية 1 وtranslateY(-.1em) rotate(6deg)؛ 38% translateY(0) rotate(-3deg)؛ من 50% لـ74% transform none وشفافية 1؛ 100% شفافية 0 وtranslateY(-.35em) rotate(4deg).\n- التمايل جاي من تغيير إشارة الدوران، مش من keyframe لكل حرف.\n- اللي بيتحرك: الشفافية وtranslateY وrotate لكل وحدة. الحاوية ثابتة.\n- ممنوع: تقسيم العربي لحروف، دوران أكبر من 12 درجة، ضباب، تكبير، فاصل أكبر من 90ms، حركة لصندوق الليَاوت.\nالمخرجات: ملف HTML واحد، الـCSS جواه، بدون مكتبات، يشتغل على 360px و1440px في RTL وLTR، وبيعرض الكلمة مستقيمة وثابتة تحت prefers-reduced-motion: reduce.",
    "promptEn": "You are a front-end developer who builds text motion in pure HTML/CSS/JS.\nBuild one HTML file where the letters rise with a wiggle and settle.\n- Split into units: characters for Latin, whole words for Arabic so letter joining is not broken. Each unit is a span with --i, inside an inline-flex container.\n- Each span: animation 2.6s, cubic-bezier(.2,.8,.2,1), infinite, animation-delay: calc(var(--i) * .07s).\n- Keyframes: 0% opacity 0, translateY(.9em) rotate(-12deg); 22% opacity 1, translateY(-.1em) rotate(6deg); 38% translateY(0) rotate(-3deg); 50% to 74% transform none and opacity 1; 100% opacity 0, translateY(-.35em) rotate(4deg).\n- The wiggle comes from alternating rotation signs, not from a keyframe per letter position.\n- What moves: opacity, translateY and rotate per unit. The container never moves.\n- Forbidden: no splitting Arabic into letters, no rotation beyond 12 degrees, no blur, no scale, no stagger above 90ms, no movement of the layout box.\nOutput: one HTML file, CSS inline, no libraries, works at 360px and 1440px in RTL and LTR, and shows the word straight and static under prefers-reduced-motion: reduce."
  },
  {
    "_anim": 19,
    "id": 633,
    "cat": "motion",
    "catName": "حركات النص",
    "g": "base",
    "groupName": "المكتبة الأصلية",
    "t": "بروز بالخط الخارجي (Outline Extrude)",
    "d": "الكلمة بخط مفرّغ، ووراها نسختين مفرّغتين بلونين بتزحفوا بره وتتلاشوا — شكل هندسي نضيف.",
    "tags": [
      "CSS",
      "text-stroke",
      "HTML واحد"
    ],
    "promptAr": "أنت مطور واجهات بتعمل حركة نص بـHTML/CSS/JS خالص.\nاعمل ملف HTML واحد فيه كلمة بخط مفرّغ ووراها نسختين شبح بتزحف بره.\n- الكلمة الأساسية: color transparent، و-webkit-text-stroke: 1.5px #f2f0ff، وحركة 3 ثواني ease-out infinite: 0% شفافية 0 وscale(.94)؛ من 18% لـ70% شفافية 1 وtransform none؛ 100% شفافية 0 وscale(1.02).\n- نسختين pseudo بـcontent: attr(data-text)، الاتنين color transparent وشفافتهم 0: الـ::before بـstroke #00d4e8، والـ::after بـstroke #a78bfa مع animation-delay 0.18s.\n- حركة الشبح 3 ثواني ease-out infinite: 0% شفافية 0 وtranslate(0,0)؛ 20% شفافية 0.85؛ 70% شفافية 0.25 وtranslate(14px,10px)؛ 100% شفافية 0 وtranslate(14px,10px).\n- الأشباح لازم تفضل ورا الأساس (z-index -1) وممنوع تضبب أو تتكبّر.\n- اللي بيتحرك: scale وشفافية الأساس، وtranslate وشفافية الأشباح.\n- ممنوع: نص مليان في أي لحظة، ضباب، زحف أشباح أكبر من 14px، دوران، stroke لكل حرف، زحزحة ليَاوت من سماكة الـstroke.\nالمخرجات: ملف HTML واحد، الـCSS جواه، بدون مكتبات، يشتغل على 360px و1440px في RTL وLTR، وبيعرض الكلمة الأساسية معتمة بالكامل وبدون أشباح تحت prefers-reduced-motion: reduce.",
    "promptEn": "You are a front-end developer who builds text motion in pure HTML/CSS/JS.\nBuild one HTML file with a hollow outlined word and ghost copies sliding out behind it.\n- Base word: color transparent, -webkit-text-stroke: 1.5px #f2f0ff, animation 3s ease-out infinite: 0% opacity 0 scale(.94); 18% to 70% opacity 1 transform none; 100% opacity 0 scale(1.02).\n- Two pseudo copies with content: attr(data-text), both color transparent and opacity 0: ::before stroked #00d4e8, ::after stroked #a78bfa with animation-delay .18s.\n- Ghost animation 3s ease-out infinite: 0% opacity 0 translate(0,0); 20% opacity .85; 70% opacity .25 translate(14px,10px); 100% opacity 0 translate(14px,10px).\n- The ghosts must stay behind the base (z-index -1) and must not blur or scale.\n- What moves: the base's scale and opacity, and the ghosts' translate and opacity.\n- Forbidden: no filled text at any point, no blur, no more than 14px of ghost travel, no rotation, no per-letter stroke, no layout shift from the stroke width.\nOutput: one HTML file, CSS inline, no libraries, works at 360px and 1440px in RTL and LTR, and shows the base word fully opaque with no ghosts under prefers-reduced-motion: reduce."
  }
];
  var ANIMS = [
    {"id": "typewriter", "sampleEn": "VOLTHUB", "sampleAr": "فولتهب", "html": "<span class=\"ta-tw\"><span class=\"ta-tw-m\">{T}</span><span class=\"ta-tw-t\">{T}</span><i class=\"ta-tw-c\"></i></span>"},
    {"id": "fade-up", "sampleEn": "Focus", "sampleAr": "تركيز", "html": "<span class=\"ta-fu\">{T}</span>"},
    {"id": "blur-in", "sampleEn": "Clear", "sampleAr": "وضوح", "html": "<span class=\"ta-bl\">{T}</span>"},
    {"id": "tracking-expand", "sampleEn": "SPACE", "sampleAr": "مسافة", "html": "<span class=\"ta-tr\">{T}</span>"},
    {"id": "marker-highlight", "sampleEn": "Highlight", "sampleAr": "مهم", "html": "<span class=\"ta-mk\">{T}</span>"},
    {"id": "word-stagger", "sampleEn": "Make it pop", "sampleAr": "كلمة ورا كلمة", "html": "<span class=\"ta-ws\">{T}</span>", "setup": function (el, text) {
      var box = el.querySelector('.ta-ws');
      var words = text.split(/\s+/).filter(Boolean);
      box.innerHTML = words.map(function (w, i) {
        return '<span style="--i:' + i + '">' + w.replace(/[<>&]/g, '') + '</span>';
      }).join('');
    }},
    {"id": "number-count-up", "sampleEn": "10,000+", "sampleAr": "10,000+", "html": "<span class=\"ta-cu\">{T}</span>", "setup": function (el, text) {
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
    }},
    {"id": "scramble-decode", "sampleEn": "DECODE", "sampleAr": "شفرة", "html": "<span class=\"ta-sc\">{T}</span>", "setup": function (el, text) {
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
    }},
    {"id": "rgb-glitch", "sampleEn": "GLITCH", "sampleAr": "جليتش", "html": "<span class=\"ta-gl\" data-text=\"{D}\">{T}</span>"},
    {"id": "letter-flip", "sampleEn": "FLIP", "sampleAr": "حروف", "html": "<span class=\"ta-fl\">{T}</span>", "setup": function (el, text) {
      var box = el.querySelector('.ta-fl');
      var ar = /[\u0600-\u06FF]/.test(text);
      var parts = ar ? text.split(/\s+/) : Array.from(text);
      box.innerHTML = parts.map(function (c, i) {
        var t = (c === ' ') ? '&nbsp;' : c.replace(/[<>&]/g, '');
        return '<span style="--i:' + i + '">' + t + '</span>';
      }).join('');
    }},
    {"id": "sine-wave", "sampleEn": "Wavy text", "sampleAr": "موجة", "html": "<span class=\"ta-si\">{T}</span>", "setup": function (el, text) {
      var box = el.querySelector('.ta-si');
      var ar = /[\u0600-\u06FF]/.test(text);
      var parts = ar ? text.split(/\s+/) : Array.from(text);
      box.innerHTML = parts.map(function (c, i) {
        var t = (c === ' ') ? '&nbsp;' : c.replace(/[<>&]/g, '');
        return '<span style="--i:' + i + '">' + t + '</span>';
      }).join('');
    }},
    {"id": "split-reveal", "sampleEn": "SPLIT", "sampleAr": "انقشع", "html": "<span class=\"ta-sp\" data-text=\"{D}\">{T}</span>"},
    {"id": "3d-extrude", "sampleEn": "DEPTH", "sampleAr": "عمق", "html": "<span class=\"ta-3d\">{T}</span>"},
    {"id": "liquid-fill", "sampleEn": "FILL", "sampleAr": "سائل", "html": "<span class=\"ta-lq\" data-text=\"{D}\">{T}<i></i></span>"},
    {"id": "decode-marker", "sampleEn": "CODE", "sampleAr": "كود", "html": "<span class=\"ta-dm\"><span class=\"ta-dm-h\"></span><span class=\"ta-dm-t\">{T}</span></span>", "setup": function (el, text) {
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
    }},
    {"id": "blur-bounce", "sampleEn": "bounce", "sampleAr": "ارتداد", "html": "<span class=\"ta-bb\">{T}</span>", "setup": function (el, text) {
      var box = el.querySelector('.ta-bb');
      var ar = /[\u0600-\u06FF]/.test(text);
      var parts = ar ? text.split(/\s+/) : Array.from(text);
      box.innerHTML = parts.map(function (c, i) {
        var t = (c === ' ') ? '&nbsp;' : c.replace(/[<>&]/g, '');
        return '<span style="--i:' + i + '">' + t + '</span>';
      }).join('');
    }},
    {"id": "zoom-shake", "sampleEn": "BOOM", "sampleAr": "زووم", "html": "<span class=\"ta-zs\">{T}</span>"},
    {"id": "strike-rotate", "sampleEn": "Cheap", "sampleAr": "شطب", "html": "<span class=\"ta-st\">{T}</span>"},
    {"id": "rise-squiggle", "sampleEn": "Create", "sampleAr": "إبداع", "html": "<span class=\"ta-rs\">{T}</span>", "setup": function (el, text) {
      var box = el.querySelector('.ta-rs');
      var ar = /[\u0600-\u06FF]/.test(text);
      var parts = ar ? text.split(/\s+/) : Array.from(text);
      box.innerHTML = parts.map(function (c, i) {
        var t = (c === ' ') ? '&nbsp;' : c.replace(/[<>&]/g, '');
        return '<span style="--i:' + i + '">' + t + '</span>';
      }).join('');
    }},
    {"id": "outline-extrude", "sampleEn": "LEVEL UP", "sampleAr": "حدود", "html": "<span class=\"ta-oe\" data-text=\"{D}\">{T}</span>"}
  ];
  var ANIM_CSS = ".ta-tw{position:relative;display:inline-block;white-space:nowrap}\n.ta-tw-m{visibility:hidden}\n.ta-tw-t{position:absolute;top:0;bottom:0;inset-inline-start:0;overflow:hidden;width:0;white-space:nowrap;\n  animation:taTwW 2.8s steps(9,end) infinite}\n.ta-tw-c{position:absolute;top:.04em;bottom:.04em;left:0;width:3px;background:#00d4e8;\n  animation:taTwPos 2.8s steps(9,end) infinite,taTwBlink .72s steps(1,end) infinite}\n@keyframes taTwW{0%{width:0}40%,74%{width:100%}100%{width:0}}\n@keyframes taTwPos{0%{left:0}40%,74%{left:100%}100%{left:0}}\n@keyframes taTwBlink{0%,49%{opacity:1}50%,100%{opacity:0}}\n.ta-tw:dir(rtl) .ta-tw-t{inset-inline-start:auto;inset-inline-end:0}\n.ta-tw:dir(rtl) .ta-tw-c{left:auto;right:0;animation-name:taTwPosR,taTwBlink}\n@keyframes taTwPosR{0%{right:0}40%,74%{right:100%}100%{right:0}}\n@media (prefers-reduced-motion: reduce){.ta-tw-t,.ta-tw-c{animation:none}.ta-tw-t{width:100%}.ta-tw-c{opacity:0}}\n.ta-fu{display:inline-block;animation:taFu 2.8s cubic-bezier(.16,.84,.3,1) infinite}\n@keyframes taFu{0%{opacity:0;transform:translateY(22px)}24%,66%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-14px)}}\n@media (prefers-reduced-motion: reduce){.ta-fu{animation:none;opacity:1}}\n.ta-bl{display:inline-block;animation:taBl 2.9s ease-in-out infinite}\n@keyframes taBl{0%{opacity:0;filter:blur(14px);transform:scale(1.08)}30%,64%{opacity:1;filter:blur(0);transform:none}100%{opacity:0;filter:blur(10px);transform:scale(.99)}}\n@media (prefers-reduced-motion: reduce){.ta-bl{animation:none;opacity:1;filter:none}}\n.ta-tr{display:inline-block;padding-inline:.4em;animation:taTr 3s cubic-bezier(.2,.8,.2,1) infinite}\n@keyframes taTr{0%{letter-spacing:-.12em;opacity:.22;filter:blur(1.5px)}32%,68%{letter-spacing:.32em;opacity:1;filter:blur(0)}100%{letter-spacing:-.12em;opacity:.22;filter:blur(1.5px)}}\n@media (prefers-reduced-motion: reduce){.ta-tr{animation:none;letter-spacing:.1em;opacity:1}}\n.ta-mk{position:relative;display:inline-block;isolation:isolate;padding-inline:.08em}\n.ta-mk::after{content:\"\";position:absolute;inset-inline:-.08em;bottom:.02em;height:.58em;z-index:-1;border-radius:.12em .18em .1em .16em;\n  background:linear-gradient(90deg,rgba(0,212,232,.85),rgba(124,58,237,.9));\n  transform-origin:left center;transform:scaleX(0);animation:taMk 2.9s cubic-bezier(.2,.8,.2,1) infinite}\n@keyframes taMk{0%{transform:scaleX(0)}26%,70%{transform:scaleX(1)}100%{transform:scaleX(0)}}\n.ta-mk:dir(rtl)::after{transform-origin:right center}\n@media (prefers-reduced-motion: reduce){.ta-mk::after{animation:none;transform:scaleX(1)}}\n.ta-ws{display:inline-flex;flex-wrap:wrap;justify-content:center;gap:.1em .26em}\n.ta-ws span{display:inline-block;animation:taWs 3.1s cubic-bezier(.2,.8,.2,1) infinite;animation-delay:calc(var(--i) * .1s)}\n@keyframes taWs{0%{opacity:0;transform:translateY(.8em)}20%,64%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-.4em)}}\n@media (prefers-reduced-motion: reduce){.ta-ws span{animation:none;opacity:1;transform:none}}\n.ta-cu{display:inline-block;font-variant-numeric:tabular-nums;letter-spacing:-.01em}\n@media (prefers-reduced-motion: reduce){.ta-cu{animation:none}}\n.ta-sc{display:inline-block;white-space:pre;font-variant-numeric:tabular-nums;letter-spacing:.02em}\n@media (prefers-reduced-motion: reduce){.ta-sc{animation:none}}\n.ta-gl{position:relative;display:inline-block;color:#f2f0ff;text-shadow:2px 0 rgba(255,45,85,.22),-2px 0 rgba(0,212,232,.22);\n  animation:taGlJit 2.6s steps(1,end) infinite}\n.ta-gl::before,.ta-gl::after{content:attr(data-text);position:absolute;inset:0;pointer-events:none;opacity:0}\n.ta-gl::before{color:#ff2d55;animation:taGlA 2.6s steps(1,end) infinite}\n.ta-gl::after{color:#00d4e8;animation:taGlB 2.6s steps(1,end) infinite}\n@keyframes taGlJit{0%,68%{transform:none}70%{transform:translateX(-2px) skewX(4deg)}72%{transform:translateX(2px)}74%,100%{transform:none}}\n@keyframes taGlA{0%,66%{opacity:0;transform:none}68%{opacity:.85;transform:translate(-5px,-2px)}72%{opacity:.85;transform:translate(4px,2px)}76%,100%{opacity:0;transform:none}}\n@keyframes taGlB{0%,67%{opacity:0;transform:none}69%{opacity:.85;transform:translate(5px,2px)}73%{opacity:.85;transform:translate(-4px,-1px)}77%,100%{opacity:0;transform:none}}\n@media (prefers-reduced-motion: reduce){.ta-gl,.ta-gl::before,.ta-gl::after{animation:none;opacity:0}}\n.ta-fl{display:inline-flex;perspective:600px}\n.ta-fl span{display:inline-block;backface-visibility:hidden;transform-origin:50% 50%;\n  animation:taFl 2.9s cubic-bezier(.2,.8,.2,1) infinite;animation-delay:calc(var(--i) * .07s)}\n@keyframes taFl{0%{opacity:0;transform:rotateX(92deg) translateY(-.12em)}26%,64%{opacity:1;transform:none}100%{opacity:0;transform:rotateX(-92deg) translateY(.12em)}}\n@media (prefers-reduced-motion: reduce){.ta-fl span{animation:none;opacity:1;transform:none}}\n.ta-si{display:inline-flex}\n.ta-si span{display:inline-block;animation:taSi 1.5s ease-in-out infinite;animation-delay:calc(var(--i) * -.12s)}\n@keyframes taSi{0%,100%{transform:translateY(.22em)}50%{transform:translateY(-.22em)}}\n@media (prefers-reduced-motion: reduce){.ta-si span{animation:none;transform:none}}\n.ta-sp{position:relative;display:inline-block;color:transparent}\n.ta-sp::before,.ta-sp::after{content:attr(data-text);position:absolute;inset:0;pointer-events:none;color:#f2f0ff}\n.ta-sp::before{clip-path:inset(0 0 50% 0);animation:taSpT 2.9s cubic-bezier(.2,.8,.2,1) infinite}\n.ta-sp::after{clip-path:inset(50% 0 0 0);animation:taSpB 2.9s cubic-bezier(.2,.8,.2,1) infinite}\n@keyframes taSpT{0%,8%{transform:none}34%,60%{transform:translateY(-.34em)}74%,100%{transform:none}}\n@keyframes taSpB{0%,8%{transform:none}34%,60%{transform:translateY(.34em)}74%,100%{transform:none}}\n@media (prefers-reduced-motion: reduce){.ta-sp::before,.ta-sp::after{animation:none;transform:none}}\n.ta-3d{display:inline-block;color:#f7f4ff;transform-style:preserve-3d;\n  text-shadow:1px 1px 0 #7c3aed,2px 2px 0 #6d28d9,3px 3px 0 #5b21b6,4px 4px 0 #4c1d95,\n    5px 5px 0 #3b1580,6px 6px 0 #2e1065,7px 7px 0 #241046,8px 8px 16px rgba(0,0,0,.75);\n  animation:ta3d 3.4s ease-in-out infinite}\n@keyframes ta3d{0%{opacity:.18;transform:perspective(700px) rotateX(26deg) rotateY(-22deg) translateZ(-30px)}\n  18%{opacity:1}\n  50%{transform:perspective(700px) rotateX(-4deg) rotateY(14deg) translateZ(0)}\n  82%{opacity:1}\n  100%{opacity:.18;transform:perspective(700px) rotateX(26deg) rotateY(-22deg) translateZ(-30px)}}\n@media (prefers-reduced-motion: reduce){.ta-3d{animation:none;opacity:1;transform:none}}\n.ta-lq{position:relative;display:inline-block;color:transparent;-webkit-text-stroke:1.4px rgba(242,240,255,.5);padding-block:.06em}\n.ta-lq::after{content:attr(data-text);position:absolute;inset:0;color:transparent;\n  background:linear-gradient(180deg,#22d3ee,#7c3aed 70%,#4c1d95);\n  -webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;\n  clip-path:inset(100% 0 0 0);animation:taLq 3.4s cubic-bezier(.4,0,.4,1) infinite}\n.ta-lq i{position:absolute;inset-inline:-2px;height:2px;bottom:0;opacity:0;\n  background:linear-gradient(90deg,transparent,#22d3ee,transparent);\n  animation:taLqLine 3.4s cubic-bezier(.4,0,.4,1) infinite}\n@keyframes taLq{0%,14%{clip-path:inset(100% 0 0 0)}62%,80%{clip-path:inset(0 0 0 0)}100%{clip-path:inset(100% 0 0 0)}}\n@keyframes taLqLine{0%,14%{bottom:0;opacity:0}22%{opacity:.9}62%,80%{bottom:100%;opacity:.9}88%,100%{opacity:0}}\n@media (prefers-reduced-motion: reduce){.ta-lq::after{animation:none;clip-path:none}.ta-lq i{animation:none;opacity:0}}\n.ta-dm{position:relative;display:inline-block;isolation:isolate}\n.ta-dm-t{position:relative;z-index:1;display:inline-block;white-space:pre;letter-spacing:.02em}\n.ta-dm-h{position:absolute;inset-inline-start:0;top:.08em;bottom:.08em;width:0;z-index:0;opacity:0;\n  border-radius:.12em;background:linear-gradient(90deg,rgba(0,212,232,.5),rgba(124,58,237,.5));\n  transition:width .07s linear,opacity .18s}\n@media (prefers-reduced-motion: reduce){.ta-dm-h{display:none}}\n.ta-bb{display:inline-flex}\n.ta-bb span{display:inline-block;animation:taBb 1.8s cubic-bezier(.34,1.56,.64,1) infinite;animation-delay:calc(var(--i) * .08s)}\n@keyframes taBb{0%{opacity:0;filter:blur(6px);transform:translateY(.5em) scale(.9)}\n  35%{opacity:1;filter:blur(0);transform:translateY(-.18em)}\n  55%{transform:translateY(0)}\n  70%,100%{opacity:1;filter:blur(0);transform:none}}\n@media (prefers-reduced-motion: reduce){.ta-bb span{animation:none;opacity:1;filter:none;transform:none}}\n.ta-zs{position:relative;display:inline-block;isolation:isolate;animation:taZs 2.7s cubic-bezier(.2,.8,.2,1) infinite}\n.ta-zs::before{content:\"\";position:absolute;inset:-45% -35%;z-index:-1;border-radius:50%;opacity:0;\n  background:radial-gradient(circle,rgba(0,212,232,.4),rgba(124,58,237,.18) 45%,transparent 68%);\n  animation:taZsBurst 2.7s ease-out infinite}\n@keyframes taZs{0%{opacity:0;transform:scale(.5)}10%{opacity:1;transform:scale(1.08)}\n  14%{transform:translateX(-5px) scale(1.02)}18%{transform:translateX(5px) scale(1.02)}\n  22%{transform:translateX(-4px)}26%{transform:translateX(3px)}30%,72%{transform:none;opacity:1}\n  100%{opacity:0;transform:scale(1.1)}}\n@keyframes taZsBurst{0%{opacity:0;transform:scale(.15)}12%{opacity:.9}42%{opacity:0;transform:scale(1.15)}100%{opacity:0}}\n@media (prefers-reduced-motion: reduce){.ta-zs,.ta-zs::before{animation:none;opacity:1;transform:none}}\n.ta-st{position:relative;display:inline-block;animation:taSt 3s cubic-bezier(.2,.8,.2,1) infinite}\n.ta-st::after{content:\"\";position:absolute;inset-inline:-3%;top:52%;height:3px;border-radius:2px;background:#00d4e8;\n  transform:scaleX(0);transform-origin:left center;animation:taStLine 3s cubic-bezier(.2,.8,.2,1) infinite}\n@keyframes taStLine{0%{transform:scaleX(0);opacity:1}26%,74%{transform:scaleX(1);opacity:1}100%{transform:scaleX(1);opacity:0}}\n@keyframes taSt{0%,26%{opacity:1;transform:none}52%,74%{opacity:.55;transform:rotate(-4deg) scale(.97)}100%{opacity:0;transform:rotate(-4deg) scale(.97)}}\n.ta-st:dir(rtl)::after{transform-origin:right center}\n@media (prefers-reduced-motion: reduce){.ta-st,.ta-st::after{animation:none;opacity:1;transform:none}}\n.ta-rs{display:inline-flex}\n.ta-rs span{display:inline-block;animation:taRs 2.6s cubic-bezier(.2,.8,.2,1) infinite;animation-delay:calc(var(--i) * .07s)}\n@keyframes taRs{0%{opacity:0;transform:translateY(.9em) rotate(-12deg)}\n  22%{opacity:1;transform:translateY(-.1em) rotate(6deg)}\n  38%{transform:translateY(0) rotate(-3deg)}\n  50%,74%{opacity:1;transform:none}\n  100%{opacity:0;transform:translateY(-.35em) rotate(4deg)}}\n@media (prefers-reduced-motion: reduce){.ta-rs span{animation:none;opacity:1;transform:none}}\n.ta-oe{position:relative;display:inline-block;color:transparent;-webkit-text-stroke:1.5px #f2f0ff;\n  animation:taOeBase 3s ease-out infinite}\n.ta-oe::before,.ta-oe::after{content:attr(data-text);position:absolute;inset:0;color:transparent;opacity:0;\n  -webkit-text-stroke:1.5px #00d4e8;animation:taOe 3s ease-out infinite}\n.ta-oe::after{-webkit-text-stroke-color:#a78bfa;animation-delay:.18s}\n@keyframes taOe{0%{opacity:0;transform:translate(0,0)}20%{opacity:.85}70%{opacity:.25;transform:translate(14px,10px)}100%{opacity:0;transform:translate(14px,10px)}}\n@keyframes taOeBase{0%{opacity:0;transform:scale(.94)}18%,70%{opacity:1;transform:none}100%{opacity:0;transform:scale(1.02)}}\n@media (prefers-reduced-motion: reduce){.ta-oe,.ta-oe::before,.ta-oe::after{animation:none;opacity:1;transform:none}}";

  var added = 0;
  for (var n = 0; n < DATA.length; n++) {
    var it = DATA[n];
    if (existing[it.t]) continue;
    it.id = nextId++;
    it._raw = it.t + ' ' + it.d + ' ' + it.tags.join(' ') + ' ' + it.catName + ' ' + it.groupName + ' ' + it.promptAr + ' ' + it.promptEn;
    items.push(it);
    added++;
  }

  var byId = {};
  for (var q = 0; q < items.length; q++) if (items[q]) byId[items[q].id] = items[q];

  /* ---------- ستايل المعاينة + كود الحركات ---------- */
  var BOX_CSS = '.gp-prev{position:relative;margin-top:11px;border:1px solid rgba(255,255,255,.09);border-radius:12px;' +
    'height:104px;display:flex;align-items:center;justify-content:center;overflow:hidden;' +
    'background:radial-gradient(120% 140% at 50% -20%,#1a1233,#0a0617 70%)}' +
    '.gp-prev-tag{position:absolute;top:7px;inset-inline-start:10px;font-size:9.5px;letter-spacing:1.6px;color:#6f6893;' +
    'text-transform:uppercase;pointer-events:none}' +
    '.gp-prev-host{display:inline-block;font-size:26px;font-weight:800;line-height:1.25;color:#f4f2ff;' +
    'padding-inline:14px;max-width:100%;text-align:center}' +
    '.gp-prev:not(.on) .gp-prev-host{opacity:0}' +
    '.gp-prev:not(.on) .gp-prev-host *{animation:none !important}';

  function ensureCSS() {
    if (document.getElementById('gpMotionCSS')) return;
    var st = document.createElement('style');
    st.id = 'gpMotionCSS';
    st.textContent = ANIM_CSS + '\n' + BOX_CSS;
    document.head.appendChild(st);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function markup(a, text) {
    var h = a.html || '<span>{T}</span>';
    return h.split('{T}').join(esc(text)).split('{D}').join(esc(text));
  }

  /* ---------- تشغيل/إيقاف المعاينة ---------- */
  var io = null;

  function stop(box) {
    if (!box) return;
    if (box._off) { try { box._off(); } catch (e) {} box._off = null; }
    if (box._host) box._host.innerHTML = '';
    box.classList.remove('on');
  }

  function start(box) {
    var a = box._anim;
    if (!a) return;
    var en = box._mode === 'en';
    var text = en ? a.sampleEn : a.sampleAr;
    box.setAttribute('dir', en ? 'ltr' : 'rtl');
    box.classList.add('on');
    if (box._off) { try { box._off(); } catch (e) {} box._off = null; }
    box._host.innerHTML = markup(a, text);
    if (REDUCED.matches) { box._host.textContent = text; return; }
    if (a.setup) {
      try {
        var off = a.setup(box._host, text);
        if (typeof off === 'function') box._off = off;
      } catch (e) { /* لو الحركة اتكسرت، النص بيفضل ظاهر */ }
    }
  }

  function ensureIO() {
    if (io || !window.IntersectionObserver) return;
    io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        var en = entries[i];
        if (en.isIntersecting) start(en.target); else stop(en.target);
      }
    }, { rootMargin: '160px 0px', threshold: 0.01 });
  }

  var boxes = [];
  function prune() {
    for (var i = boxes.length - 1; i >= 0; i--) {
      if (!boxes[i].isConnected) {
        stop(boxes[i]);
        if (io) { try { io.unobserve(boxes[i]); } catch (e) {} }
        boxes.splice(i, 1);
      }
    }
  }

  /* ---------- التزيين: معاينة + لينك «جرّبها» ---------- */
  function makePreview(card, item) {
    var box = document.createElement('div');
    box.className = 'gp-prev';
    box.setAttribute('dir', 'rtl');
    box._anim = ANIMS[item._anim];
    box._mode = 'ar';
    box._off = null;
    var tag = document.createElement('span');
    tag.className = 'gp-prev-tag';
    tag.textContent = 'معاينة';
    var host = document.createElement('span');
    host.className = 'gp-prev-host';
    box._host = host;
    box.appendChild(tag);
    box.appendChild(host);

    var foot = card.querySelector('.gp-cfoot');
    if (foot) card.insertBefore(box, foot); else card.appendChild(box);

    /* سويتش عربي/EN بيتحكم في كلمة المعاينة كمان */
    card.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.gp-lang button') : null;
      if (!b) return;
      var mode = b.getAttribute('data-l') === 'en' ? 'en' : 'ar';
      if (mode === box._mode) return;
      box._mode = mode;
      if (box.classList.contains('on')) start(box);
    });

    boxes.push(box);
    if (io) io.observe(box); else start(box);
    return box;
  }

  function makeTry(card) {
    var foot = card.querySelector('.gp-cfoot');
    if (!foot) return;
    var a = document.createElement('a');
    a.className = 'gp-try';
    a.href = TRY_URL;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = TRY_LABEL;
    a.setAttribute('aria-label', 'جرّب الحركة دي في صفحة حركات النص');
    a.style.cssText = 'display:flex;align-items:center;justify-content:center;padding:8px 12px;' +
      'border-radius:10px;border:1px solid rgba(34,211,238,.42);background:rgba(34,211,238,.10);' +
      'color:#8ce8f7;font-size:12px;font-weight:700;text-decoration:none;white-space:nowrap';
    a.addEventListener('mouseenter', function () { this.style.background = 'rgba(34,211,238,.20)'; });
    a.addEventListener('mouseleave', function () { this.style.background = 'rgba(34,211,238,.10)'; });
    foot.appendChild(a);
  }

  function decorate() {
    var grid = document.getElementById('gp-grid');
    if (!grid) return;
    ensureCSS();
    ensureIO();
    prune();
    var cards = grid.querySelectorAll('.gp-card[data-cat="' + CAT_ID + '"]');
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (!card.querySelector('.gp-try')) makeTry(card);
      if (!card.querySelector('.gp-prev')) {
        var id = parseInt(String(card.id).replace('gp-', ''), 10);
        var item = byId[id];
        if (item && typeof item._anim === 'number' && ANIMS[item._anim]) makePreview(card, item);
      }
    }
  }

  var mo = null, queued = false;
  function queue() {
    if (queued) return;
    queued = true;
    var run = function () { queued = false; decorate(); };
    if (window.requestAnimationFrame) requestAnimationFrame(run); else setTimeout(run, 16);
  }
  function watch() {
    var app = document.getElementById('app') || document.body;
    if (!app || !window.MutationObserver) return;
    if (mo) mo.disconnect();
    mo = new MutationObserver(queue);
    mo.observe(app, { childList: true, subtree: true });
  }

  /* لو المستخدم غيّر إعداد تقليل الحركة وهو واقف على الصفحة */
  if (REDUCED.addEventListener) {
    REDUCED.addEventListener('change', function () {
      for (var i = 0; i < boxes.length; i++) if (boxes[i].classList.contains('on')) start(boxes[i]);
    });
  }

  decorate();
  watch();
  setTimeout(decorate, 300);
  setTimeout(decorate, 900);

  /* لو المكتبة اترسمت قبل ما الملف ده يشتغل: نشيل السكشن والتاب ونرسم تاني */
  var sec = document.getElementById('gp-sec');
  if (sec && added) {
    sec.remove();
    var tab = document.querySelector('[data-gp-tab]');
    if (tab) tab.remove();
    try { P.mount(); } catch (e) { /* مش مشكلة: هيرسم مع أول تنقّل */ }
    decorate();
    watch();
  }
})();
