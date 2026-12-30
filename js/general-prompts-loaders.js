/* ============================================================
   VoltHub — general-prompts-loaders.js
   كارت واحد في «مكتبة برومبتات عامة» (تاب جوه هندسة البرومبت):
   برومبت «٥ زوايا كاميرا من صورة واحدة».

   بيتحمّل بعد general-prompts.js، وبيضيف على نفس البيانات من غير
   ما نلمس الملف الكبير. لو المكتبة اترسمت قبله، بنشيل السكشن
   والتاب ونرسمهم تاني عشان الكارت يظهر.

   القسم: تصميم وصور (design) جوه «المكتبة الأصلية» — البرومبت بيولّد
   صور فوتوغرافية، مش واجهات، فمش تبع مكتبة الـUI.
   ============================================================ */
(function () {
  'use strict';

  var P = window.VHGP_PROMPTS;
  if (!P || !P.data || !P.data.items) return;

  var TITLE = '٥ زوايا كاميرا من صورة واحدة';
  var items = P.data.items;
  var dup = items.some(function (x) { return x && x.t === TITLE; });
  if (dup) return;

  /* النص الإنجليزي زي ما هو بالحرف */
  var promptEn = [
    "Use the attached photo as the only source of truth for the person's identity, face, hair, body type, outfit, colors and location. Keep all of them identical in every shot. Change only the camera.",
    'Generate 5 separate images, one per camera angle:',
    '1. WORM\'S EYE VIEW: camera on the ground pointing up. Extreme low angle, strong vertical convergence, subject looms over the lens, sky and ceiling dominate the background, feet and legs closest to camera.',
    '2. BIRD\'S EYE VIEW: camera high above looking down. Top-down perspective, ground fills the frame, subject seen from above, long shadow visible, geometric layout of the surroundings.',
    '3. WIDE LENS DISTORTION: 14mm ultra wide, close to the subject. Barrel distortion, exaggerated foreground, stretched edges, subject slightly leaning in, background pulled far away.',
    '4. POV (POINT OF VIEW): first person from the subject\'s own eyes. Their hands or arms enter the frame, what they are looking at is the subject, shallow depth of field, no visible face.',
    '5. OVERHEAD TOP SHOT: camera directly above, 90 degrees down. Flat lay feeling, subject centered, floor or surface fills the frame, even lighting.',
    'Rules: photorealistic, same lighting direction and color grade across all five, real lens behavior (foreshortening, perspective distortion, depth of field) instead of a simple crop or rotation, no text, no watermark, no extra people, 4:5 vertical.'
  ].join('\n');

  /* النسخة العربية: نفس الخمس زوايا ونفس القواعد، مش مختصرة */
  var promptAr = [
    'خد الصورة المرفقة كمصدر وحيد لشكل الشخص: وشه وشعره ونوع جسمه وهدومه وألوانه والمكان اللي هو فيه. خلّي كل ده زي ما هو بالظبط في كل الصور، واللي يتغيّر بس الكاميرا.',
    'طلّع ٥ صور منفصلة، كل صورة بزاوية كاميرا مختلفة:',
    '١. عين الدودة: الكاميرا على الأرض وبتصوّر لفوق. زاوية منخفضة جدًا، الخطوط الرأسية بتتقارب بقوة، الشخص بيبان واقف فوق العدسة، السما والسقف بيملوا الخلفية، والرجلين والجزمة أقرب حاجة للكاميرا.',
    '٢. عين الطير: الكاميرا عالية جدًا وبتصوّر لتحت. منظور من فوق، الأرض بتملا الكادر، الشخص بيتشاف من أعلى، ظله الطويل بيبان، وتخطيط المكان حواليه بيبان بشكل هندسي.',
    '٣. عدسة واسعة بتشويه: ١٤ مم ألترا وايد وقريبة من الشخص. تشويه برميل (الخطوط بتتقوّس)، اللي قدام كبير بشكل مبالغ فيه، الأطراف متمدّدة، الشخص مايل لقدام شوية، والخلفية بعيدة جدًا.',
    '٤. POV من عين الشخص: الكاميرا بقت مكان عينه. إيديه أو دراعاته بيدخلوا الكادر، اللي هو بيبصله هو موضوع الصورة، عمق ميدان ضحل (الخلفية مموّهة)، ومفيش وش ظاهر.',
    '٥. من فوق راسه ٩٠ درجة: الكاميرا فوقه بالظبط وبتصوّر لتحت. إحساس فلات لاي، الشخص في نص الكادر، الأرض أو السطح بيملا الصورة، وإضاءة متساوية.',
    'القواعد: واقعي فوتوغرافي، نفس اتجاه الإضاءة ونفس تدرّج الألوان في الخمس صور، سلوك عدسة حقيقي (تقصير المنظور، تشويه المنظور، عمق الميدان) مش مجرد قص أو لف الصورة، من غير أي كتابة، من غير علامة مائية، من غير ناس زيادة، ومقاس ٤:٥ بالطول.'
  ].join('\n');

  /* id جديد بعد آخر واحد، عشان الكارت ياخد رقمه الصح في الشبكة */
  var nextId = 1;
  for (var i = 0; i < items.length; i++) {
    if (items[i] && items[i].id >= nextId) nextId = items[i].id + 1;
  }

  var it = {
    id: nextId,
    cat: 'design',
    catName: 'تصميم وصور',
    g: 'base',
    groupName: 'المكتبة الأصلية',
    t: TITLE,
    d: 'صورة واحدة تدخل، ٥ صور تخرج: نفس الشخص ونفس المكان ونفس الهدوم، والفرق بس زاوية الكاميرا — عين الدودة، عين الطير، واسعة ١٤ مم، POV، ومن فوق الراس.',
    tags: ['Gemini', 'ChatGPT', 'Midjourney', 'أي مولّد بياخد صورة مرجع'],
    promptAr: promptAr,
    promptEn: promptEn
  };

  /* نفس اللي المكتبة بتعمله لكل كارت، عشان البحث يلاقيه */
  it._raw = it.t + ' ' + it.d + ' ' + it.tags.join(' ') + ' ' + it.catName + ' ' + it.groupName + ' ' + it.promptAr + ' ' + it.promptEn;

  items.push(it);

  /* لو المكتبة اترسمت قبل ما الملف ده يشتغل: نشيل السكشن والتاب ونرسم تاني */
  var sec = document.getElementById('gp-sec');
  if (sec) {
    sec.remove();
    var tab = document.querySelector('[data-gp-tab]');
    if (tab) tab.remove();
    try { P.mount(); } catch (e) { /* مش مشكلة: هيرسم مع أول تنقّل */ }
  }
})();
