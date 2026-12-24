/* ============================================================
   رحلة الآيات — لعبة تعليم القرآن والأحداث
   المرحلة ١: سفينة نوح (قصة من القرآن، نص عثماني)
   كل الآيات من مصحف المدينة برواية حفص، مأخوذة من alquran.cloud
   ومطابقة على الرسم العثماني. القصص كلها من القرآن نفسه.
   ============================================================ */
(function () {
  'use strict';

  var app = document.getElementById('qApp');
  var K_SAVE = 'vh.quran.v1';

  /* ---------- الحفظ ---------- */
  function loadSave() {
    try {
      var raw = localStorage.getItem(K_SAVE);
      if (!raw) return { stars: {}, done: {} };
      var o = JSON.parse(raw);
      return { stars: o.stars || {}, done: o.done || {} };
    } catch (e) { return { stars: {}, done: {} }; }
  }
  function save() { try { localStorage.setItem(K_SAVE, JSON.stringify(SAVE)); } catch (e) {} }
  var SAVE = loadSave();

  /* ---------- أدوات ---------- */
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  var AR = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  function ar(n) { return String(n).replace(/\d/g, function (d) { return AR[+d]; }); }

  /* ---------- محتوى المرحلة ---------- */
  var AYAT = {
    dawa: {
      ref: 'سورة العنكبوت · الآية ١٤',
      text: 'وَلَقَدْ أَرْسَلْنَا نُوحًا إِلَىٰ قَوْمِهِۦ فَلَبِثَ فِيهِمْ أَلْفَ سَنَةٍ إِلَّا خَمْسِينَ عَامًۭا فَأَخَذَهُمُ ٱلطُّوفَانُ وَهُمْ ظَٰلِمُونَ',
      story: 'نُوح عليه السلام قعد في قومه ٩٥٠ سنة يدعوهم: ليل ونهار، سرًّا وجهارًا (نوح ٥–٩)، وما آمن معه إلا قليل (هود ٤٠). القرآن بيسمّي المدة دي بالدقة: ألف سنة إلا خمسين عامًا. وبعدها أخذهم الطوفان وهم ظالمون.',
      ctx: 'سورة العنكبوت مكية، والآية داخلة في سلسلة قصص أنبياء (نوح وإبراهيم ولوط وشعيب) جت تثبّت النبي ﷺ والمؤمنين: كل أمة ابتُليت، والعاقبة للمتقين. مفيش سبب نزول خاص بالآية نفسها، فالأدق إننا نتكلم عن سياق السورة.',
      q: 'كام سنة قعد نوح عليه السلام يدعو قومه؟',
      opts: ['٤٠ سنة', '٩٥٠ سنة', '٣٠٠ سنة'],
      right: 1,
      why: 'الآية بتقول: ألف سنة إلا خمسين عامًا — يعني ١٠٠٠ − ٥٠ = ٩٥٠ سنة.'
    },
    safina: {
      ref: 'سورة هود · الآية ٣٧',
      text: 'وَٱصْنَعِ ٱلْفُلْكَ بِأَعْيُنِنَا وَوَحْيِنَا وَلَا تُخَٰطِبْنِى فِى ٱلَّذِينَ ظَلَمُوٓا۟ ۚ إِنَّهُم مُّغْرَقُونَ',
      story: 'لما أوحى الله لنوح إنه لن يؤمن من قومه إلا اللي آمن خلاص (هود ٣٦)، أمره يبني السفينة بعين الله ورعايته. وهو بيبني، كان ملأ من قومه يمرّوا عليه ويستهزئوا، فيقول: إن تسخروا منا فإنا نسخر منكم كما تسخرون (هود ٣٨).',
      ctx: 'سياق سورة هود: قصص الرسل مع أقوامهم واحدة ورا التانية، وفيها تثبيت للنبي ﷺ. الآية جزء من الحوار بين الله ونوح، ومفيش سبب نزول خاص بيها.',
      q: 'بإيه أمر الله نوح إنه يبني السفينة؟',
      opts: ['بعلمه وتخطيطه لوحده', 'بأعيننا ووحينا', 'بمساعدة قومه'],
      right: 1,
      why: 'الآية: «واصنع الفلك بأعيننا ووحينا» — يعني بأمر الله ووحيه ورعايته، مش بتخطيط بشري لوحده.'
    },
    tannur: {
      ref: 'سورة هود · الآية ٤٠',
      text: 'حَتَّىٰٓ إِذَا جَآءَ أَمْرُنَا وَفَارَ ٱلتَّنُّورُ قُلْنَا ٱحْمِلْ فِيهَا مِن كُلٍّۢ زَوْجَيْنِ ٱثْنَيْنِ وَأَهْلَكَ إِلَّا مَن سَبَقَ عَلَيْهِ ٱلْقَوْلُ وَمَنْ ءَامَنَ ۚ وَمَآ ءَامَنَ مَعَهُۥٓ إِلَّا قَلِيلٌۭ',
      story: 'العلامة اللي تبدأ بيها النجاة كانت: التنور يفور. وأمر الله نوح إنه يحمل في السفينة من كل زوجين اثنين، وأهله إلا اللي سبق عليه القول، واللي آمن — وقليل.',
      ctx: 'التنور هو المكان اللي بيتخبز فيه. المفسرين زي ابن كثير قالوا إن فورانه بالماء هو العلامة اللي عرف بيها نوح إن الأمر جه. ده فهم للمعنى عند المفسرين، مش آية تانية.',
      q: 'إيه العلامة اللي كانت بداية أمر الله بالطوفان؟',
      opts: ['نزول المطر', 'فار التنور', 'هبوب الريح'],
      right: 1,
      why: 'الآية: «حتى إذا جاء أمرنا وفار التنور» — فوران التنور هو العلامة.'
    },
    rukub: {
      ref: 'سورة هود · الآية ٤١',
      text: 'وَقَالَ ٱرْكَبُوا۟ فِيهَا بِسْمِ ٱللَّهِ مَجْر۪ىٰهَا وَمُرْسَىٰهَآ ۚ إِنَّ رَبِّى لَغَفُورٌۭ رَّحِيمٌۭ',
      story: 'نوح قال للمؤمنين وهم بيركبوا: اركبوا فيها بسم الله مجراها ومرساها. يعني السفينة بتمشي وترسي باسم الله، وربنا غفور رحيم.',
      ctx: 'الآية بتحكي لحظة الركوب. وفيها أدب: التسمية باسم الله عند الركوب والحركة. مفيش سبب نزول خاص بيها.',
      q: 'إيه اللي قاله نوح للمؤمنين وقت الركوب؟',
      opts: ['بسم الله مجراها ومرساها', 'الحمد لله اللي نجّانا', 'توكلنا على الله وحده'],
      right: 0,
      why: 'الآية: «وقال اركبوا فيها بسم الله مجراها ومرساها».'
    },
    mawj: {
      ref: 'سورة هود · الآيتان ٤٢–٤٣',
      text: [
        'وَهِىَ تَجْرِى بِهِمْ فِى مَوْجٍۢ كَٱلْجِبَالِ وَنَادَىٰ نُوحٌ ٱبْنَهُۥ وَكَانَ فِى مَعْزِلٍۢ يَٰبُنَىَّ ٱرْكَب مَّعَنَا وَلَا تَكُن مَّعَ ٱلْكَٰفِرِينَ',
        'قَالَ سَـَٔاوِىٓ إِلَىٰ جَبَلٍۢ يَعْصِمُنِى مِنَ ٱلْمَآءِ ۚ قَالَ لَا عَاصِمَ ٱلْيَوْمَ مِنْ أَمْرِ ٱللَّهِ إِلَّا مَن رَّحِمَ ۚ وَحَالَ بَيْنَهُمَا ٱلْمَوْجُ فَكَانَ مِنَ ٱلْمُغْرَقِينَ'
      ],
      story: 'السفينة بقت تمشي في موج زي الجبال. نوح نادى ابنه اللي كان في معزل: يا بني اركب معنا ولا تكن مع الكافرين. فردّ: سآوي إلى جبل يعصمني من الماء. فقال له: لا عاصم اليوم من أمر الله إلا من رحم. وحال بينهما الموج فكان من المغرقين. وبعدها سأل نوح ربه عن ابنه، فقيل له: إنه ليس من أهلك، إنه عمل غير صالح، فاستغفر ربه (هود ٤٥–٤٧).',
      ctx: 'الآية بتبيّن إن النسب لوحده مش نجاة: النجاة بالإيمان والعمل. وفيها أدب نوح مع ربه في الآيات اللي بعدها: سأل واستغفر.',
      q: 'الابن ردّ على أبوه بإيه؟',
      opts: ['هأركب معاكم', 'سآوي إلى جبل يعصمني من الماء', 'هأسبح لحد الشط'],
      right: 1,
      why: 'الآية: «قال سآوي إلى جبل يعصمني من الماء»، فردّ عليه نوح: «لا عاصم اليوم من أمر الله إلا من رحم».'
    },
    judi: {
      ref: 'سورة هود · الآية ٤٤',
      text: 'وَقِيلَ يَٰٓأَرْضُ ٱبْلَعِى مَآءَكِ وَيَٰسَمَآءُ أَقْلِعِى وَغِيضَ ٱلْمَآءُ وَقُضِىَ ٱلْأَمْرُ وَٱسْتَوَتْ عَلَى ٱلْجُودِىِّ ۖ وَقِيلَ بُعْدًۭا لِّلْقَوْمِ ٱلظَّٰلِمِينَ',
      story: 'أمر الله الأرض تبلع ماءها والسماء تقلع، وغاض الماء، وقُضي الأمر، والسفينة استوت على الجودي، وقيل: بعدًا للقوم الظالمين.',
      ctx: 'الجودي جبل ذكره القرآن باسمه. الآية ختام مشهد الطوفان، وفيها إن العذاب انتهى بأمر الله مش بجهد البشر.',
      q: 'فين رست السفينة؟',
      opts: ['على جبل الطور', 'على الجودي', 'على ساحل البحر'],
      right: 1,
      why: 'الآية: «واستوت على الجودي».'
    }
  };

  var END_AYAH = {
    ref: 'سورة هود · الآية ٤٨',
    text: 'قِيلَ يَٰنُوحُ ٱهْبِطْ بِسَلَٰمٍۢ مِّنَّا وَبَرَكَٰتٍ عَلَيْكَ وَعَلَىٰٓ أُمَمٍۢ مِّمَّن مَّعَكَ ۚ وَأُمَمٌۭ سَنُمَتِّعُهُمْ ثُمَّ يَمَسُّهُم مِّنَّا عَذَابٌ أَلِيمٌۭ'
  };

  /* ترتيب أحداث المرحلة — امتحان النهاية */
  var ORDER = [
    'نوح يدعو قومه ٩٥٠ سنة',
    'الله يأمره ببناء السفينة',
    'فار التنور وبدأ الطوفان',
    'المؤمنون يركبون والموج كالجبال',
    'غرق المكذبين ومنهم ابنه',
    'السفينة ترسي على الجودي'
  ];

  /* محطات المرحلة: مكانها في العالم + الآية */
  var STATIONS = [
    { key: 'dawa',   label: 'دار الدعوة', scene: 'a', x: 21, y: 80 },
    { key: 'safina', label: 'السفينة',    scene: 'a', x: 66, y: 66 },
    { key: 'tannur', label: 'التنور',     scene: 'a', x: 47, y: 79 },
    { key: 'rukub',  label: 'المرسى',     scene: 'a', x: 86, y: 76 },
    { key: 'mawj',   label: 'الموج',      scene: 'b', x: 39, y: 63 },
    { key: 'judi',   label: 'الجودي',     scene: 'b', x: 64, y: 63 }
  ];

  /* ---------- رسم المشاهد ---------- */
  function sceneA() {
    var s = '<svg class="q-svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="skyA" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#0d0826"/><stop offset=".38" stop-color="#241547"/>' +
          '<stop offset=".62" stop-color="#4b2650"/><stop offset=".84" stop-color="#8a4a34"/><stop offset="1" stop-color="#c07a45"/>' +
        '</linearGradient>' +
        '<linearGradient id="sandA" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#8a5638"/><stop offset=".35" stop-color="#6b4029"/><stop offset="1" stop-color="#2e1a12"/>' +
        '</linearGradient>' +
        '<linearGradient id="duneA" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#7a4a2f" stop-opacity=".9"/><stop offset="1" stop-color="#5a3521" stop-opacity="0"/>' +
        '</linearGradient>' +
        '<radialGradient id="sunA"><stop offset="0" stop-color="#ffb469" stop-opacity=".55"/><stop offset=".55" stop-color="#ff8f4d" stop-opacity=".18"/><stop offset="1" stop-color="#ff8f4d" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="woodA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98f52"/><stop offset=".55" stop-color="#9a6335"/><stop offset="1" stop-color="#5d3a1e"/></linearGradient>' +
        '<linearGradient id="winA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3a0"/><stop offset="1" stop-color="#e08a2e"/></linearGradient>' +
        '<radialGradient id="fireA"><stop offset="0" stop-color="#ffb057" stop-opacity=".9"/><stop offset="1" stop-color="#ff7a2f" stop-opacity="0"/></radialGradient>' +
      '</defs>' +
      '<rect width="1000" height="600" fill="url(#skyA)"/>' +
      '<g fill="#fff" opacity=".55">' +
        '<circle cx="70" cy="48" r="1.5"/><circle cx="150" cy="96" r="1.1"/><circle cx="236" cy="40" r="1.7"/>' +
        '<circle cx="320" cy="88" r="1"/><circle cx="404" cy="36" r="1.4"/><circle cx="486" cy="104" r="1.1"/>' +
        '<circle cx="566" cy="52" r="1.6"/><circle cx="648" cy="100" r="1"/><circle cx="726" cy="44" r="1.3"/>' +
        '<circle cx="300" cy="150" r=".9"/><circle cx="520" cy="170" r=".9"/><circle cx="120" cy="180" r=".9"/>' +
      '</g>' +
      '<circle cx="300" cy="120" r="1.8" fill="#fff" opacity=".9"/>' +
      '<circle cx="300" cy="120" r="9" fill="#fff" opacity=".08"/>' +
      '<circle cx="500" cy="332" r="250" fill="url(#sunA)"/>' +
      '<path d="M0 334 L110 246 L196 296 L286 226 L386 334 Z" fill="#2b1740" opacity=".9"/>' +
      '<path d="M470 334 L566 262 L648 306 L726 248 L836 334 Z" fill="#361c46" opacity=".75"/>' +
      '<path d="M820 334 L900 276 L980 334 Z" fill="#3d2049" opacity=".6"/>' +
      '<path d="M0 334 H1000 V600 H0 Z" fill="url(#sandA)"/>' +
      '<path d="M0 372 Q 210 344 430 376 T 1000 362 L1000 600 L0 600 Z" fill="url(#duneA)" opacity=".75"/>' +
      '<path d="M0 470 Q 260 436 520 472 T 1000 452" stroke="#a06a44" stroke-width="2" fill="none" opacity=".22"/>' +
      /* قرية */
      '<g>' +
        '<path d="M62 336 v-64 q0-14 14-14 h74 q14 0 14 14 v64 z" fill="#6b4430"/>' +
        '<path d="M56 262 h104 v-9 H56 z" fill="#7d5238"/>' +
        '<rect x="86" y="292" width="15" height="21" rx="3" fill="url(#winA)"/>' +
        '<rect x="118" y="292" width="15" height="21" rx="3" fill="#2b1910"/>' +
        '<path d="M182 336 v-44 q0-12 12-12 h58 q12 0 12 12 v44 z" fill="#7a4d34"/>' +
        '<path d="M176 284 h86 v-8 h-86 z" fill="#8b5b3d"/>' +
        '<rect x="204" y="306" width="13" height="18" rx="3" fill="url(#winA)" opacity=".92"/>' +
        '<path d="M272 336 v-28 q0-11 11-11 h40 q11 0 11 11 v28 z" fill="#5e3b29"/>' +
        '<rect x="292" y="316" width="12" height="16" rx="3" fill="#2b1910"/>' +
        '<path d="M58 336 h250" stroke="#4b2f1f" stroke-width="4" opacity=".8"/>' +
        '<circle cx="168" cy="330" r="16" fill="url(#fireA)" opacity=".5"/>' +
      '</g>' +
      /* نخيل */
      '<g stroke="#40291a" stroke-width="5" stroke-linecap="round" fill="none">' +
        '<path d="M356 338 q-6 -46 1 -74"/><path d="M930 340 q6 -42 -1 -68"/>' +
      '</g>' +
      '<g fill="#356b42">' +
        '<path d="M357 264 q-30 -14 -40 6 q26 -3 40 8 z"/><path d="M357 264 q30 -16 42 4 q-28 0 -42 8 z"/>' +
        '<path d="M357 264 q-16 -28 2 -36 q5 22 5 36 z"/><path d="M357 264 q18 -26 34 -24 q-16 16 -30 30 z"/>' +
        '<path d="M357 264 q-24 -22 -34 -18 q16 14 30 26 z"/>' +
        '<path d="M929 272 q-30 -14 -40 6 q26 -3 40 8 z"/><path d="M929 272 q30 -16 42 4 q-28 0 -42 8 z"/>' +
        '<path d="M929 272 q-16 -28 2 -36 q5 22 5 36 z"/><path d="M929 272 q18 -26 34 -24 q-16 16 -30 30 z"/>' +
      '</g>' +
      /* السفينة تحت البناء */
      '<g>' +
        '<g fill="#5b3a20">' +
          '<rect x="616" y="420" width="28" height="18" rx="3"/><rect x="700" y="420" width="28" height="18" rx="3"/>' +
          '<rect x="784" y="420" width="28" height="18" rx="3"/>' +
        '</g>' +
        '<path d="M556 340 C 592 418 840 418 874 340 L 858 330 C 830 388 598 388 574 330 Z" fill="url(#woodA)" stroke="#33200f" stroke-width="3"/>' +
        '<g stroke="#7d4f28" stroke-width="1.6" opacity=".5" fill="none">' +
          '<path d="M566 346 C 602 374 830 374 864 346"/>' +
          '<path d="M580 362 C 612 386 820 386 852 362"/>' +
        '</g>' +
        '<g stroke="#b07c48" stroke-width="6" stroke-linecap="round" fill="none">' +
          '<path d="M604 334 q-5 -24 1 -44"/><path d="M648 334 q-3 -26 1 -48"/>' +
          '<path d="M692 334 q-2 -26 0 -50"/><path d="M736 334 q0 -26 0 -50"/>' +
          '<path d="M780 334 q1 -26 0 -48"/><path d="M824 334 q3 -24 -1 -44"/>' +
        '</g>' +
        '<g stroke="#8f6236" stroke-width="4" stroke-linecap="round" opacity=".9">' +
          '<path d="M600 310 H830"/><path d="M606 288 H824"/>' +
        '</g>' +
        '<path d="M560 332 H870" stroke="#6b4326" stroke-width="9" stroke-linecap="round"/>' +
        /* سقالة البناء */
        '<g stroke="#7d5330" stroke-width="6" stroke-linecap="round">' +
          '<path d="M580 446 V262"/><path d="M852 446 V262"/>' +
        '</g>' +
        '<path d="M572 268 H860" stroke="#96663c" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M586 440 L846 274" stroke="#7d5330" stroke-width="4" opacity=".7"/>' +
        /* ألواح على الأرض */
        '<g fill="#a06a3c" opacity=".9">' +
          '<rect x="452" y="474" width="104" height="9" rx="4" transform="rotate(-3 504 478)"/>' +
          '<rect x="464" y="488" width="90" height="8" rx="4" transform="rotate(2 509 492)"/>' +
        '</g>' +
        /* سلم الصعود للسفينة */
        '<g stroke="#9a6a3d" stroke-width="6" stroke-linecap="round">' +
          '<path d="M884 452 L862 344"/><path d="M918 452 L896 344"/>' +
        '</g>' +
        '<g stroke="#c08a52" stroke-width="3.5" stroke-linecap="round">' +
          '<path d="M881 434 H914"/><path d="M877 414 H910"/><path d="M873 394 H906"/><path d="M869 374 H902"/><path d="M865 354 H898"/>' +
        '</g>' +
      '</g>' +
      /* التنور */
      '<g>' +
        '<ellipse cx="470" cy="430" rx="48" ry="11" fill="#3a2114" opacity=".65"/>' +
        '<path d="M432 430 a38 46 0 0 1 76 0 z" fill="#8a5636" stroke="#3a2114" stroke-width="3"/>' +
        '<path d="M436 414 q34 -16 68 0" fill="none" stroke="#a9713f" stroke-width="2" opacity=".45"/>' +
        '<path d="M452 430 v-8 a18 15 0 0 1 36 0 v8 z" fill="#1b0f08"/>' +
        '<ellipse cx="470" cy="424" rx="15" ry="7" fill="#ff9a45"/>' +
        '<circle cx="470" cy="424" r="26" fill="url(#fireA)" opacity=".34"/>' +
        '<path d="M470 392 q-9 -16 3 -27 q-2 13 7 20 q-5 4 -10 7" fill="#c9a06a" opacity=".16"/>' +
        '<path d="M424 430 h92" stroke="#3a2114" stroke-width="3" opacity=".8"/>' +
      '</g>' +
      /* مسار */
      '<path d="M210 486 Q 330 452 470 486 T 880 470" stroke="#d8ab72" stroke-width="3" stroke-dasharray="2 13" opacity=".3" fill="none"/>' +
      '</svg>';
    return '<div class="q-scene a">' + s + '</div>';
  }

  function sceneB() {
    var s = '<svg class="q-svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="skyB" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#05091a"/><stop offset=".45" stop-color="#101d3a"/><stop offset="1" stop-color="#2b4364"/>' +
        '</linearGradient>' +
        '<linearGradient id="seaB" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#1d5f79"/><stop offset=".45" stop-color="#123b55"/><stop offset="1" stop-color="#061626"/>' +
        '</linearGradient>' +
        '<linearGradient id="woodB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c08a52"/><stop offset=".5" stop-color="#8d5c31"/><stop offset="1" stop-color="#4a2d18"/></linearGradient>' +
        '<linearGradient id="mtB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22334f"/><stop offset="1" stop-color="#0e1828"/></linearGradient>' +
      '</defs>' +
      '<rect width="1000" height="600" fill="url(#skyB)"/>' +
      '<g stroke="#a8c8ff" stroke-width="1.3" opacity=".18">' +
        '<path d="M120 30 L94 148"/><path d="M240 86 L214 196"/><path d="M360 24 L336 132"/>' +
        '<path d="M520 66 L496 174"/><path d="M660 22 L636 130"/><path d="M800 76 L776 184"/>' +
        '<path d="M920 36 L896 144"/><path d="M60 146 L36 254"/><path d="M300 196 L276 296"/>' +
        '<path d="M580 206 L556 306"/><path d="M880 196 L856 296"/><path d="M180 250 L158 340"/>' +
      '</g>' +
      /* جبل الجودي */
      '<g class="q-judi">' +
        '<path d="M726 402 L862 132 L996 402 Z" fill="url(#mtB)"/>' +
        '<path d="M862 132 L996 402 L862 402 Z" fill="#0b1422" opacity=".85"/>' +
        '<path d="M862 132 L906 226 L818 226 Z" fill="#2b3f5e" opacity=".7"/>' +
        '<path d="M862 132 L886 196 L840 196 Z" fill="#3c5578" opacity=".5"/>' +
      '</g>' +
      /* البحر */
      '<rect y="366" width="1000" height="234" fill="url(#seaB)"/>' +
      '<g class="q-waves" fill="none" stroke="#3a8aa6" stroke-width="4" opacity=".45">' +
        '<path d="M0 414 q40 -16 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0"/>' +
        '<path d="M0 464 q40 -16 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0"/>' +
        '<path d="M0 514 q40 -16 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0"/>' +
        '<path d="M0 564 q40 -16 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0"/>' +
      '</g>' +
      /* السفينة */
      '<g class="q-ark">' +
        '<ellipse cx="500" cy="438" rx="190" ry="18" fill="#05121e" opacity=".55"/>' +
        '<path d="M320 366 C 356 456 644 456 680 366 L 662 354 C 632 416 368 416 338 354 Z" fill="url(#woodB)" stroke="#2a1a0e" stroke-width="3"/>' +
        '<path d="M324 354 H676" stroke="#6b4326" stroke-width="10" stroke-linecap="round"/>' +
        '<g stroke="#40260f" stroke-width="2.6" opacity=".8">' +
          '<path d="M358 360 q6 34 16 52"/><path d="M410 364 q4 38 6 58"/><path d="M462 366 q2 38 2 62"/>' +
          '<path d="M514 366 q0 38 0 62"/><path d="M566 364 q-2 38 -6 58"/><path d="M618 360 q-6 34 -16 52"/>' +
        '</g>' +
        '<path d="M336 366 q164 54 328 0" stroke="#d3a878" stroke-width="2" fill="none" opacity=".25"/>' +
        /* كابينة */
        '<path d="M432 354 v-58 q0-8 8-8 h120 q8 0 8 8 v58 z" fill="#7d5230" stroke="#3a2413" stroke-width="2"/>' +
        '<path d="M424 288 h152 v-9 h-152 z" fill="#96663c"/>' +
        '<rect x="456" y="312" width="18" height="22" rx="3" fill="#ffd98a" opacity=".95"/>' +
        '<rect x="492" y="312" width="18" height="22" rx="3" fill="#ffd98a" opacity=".6"/>' +
        '<rect x="528" y="312" width="18" height="22" rx="3" fill="#1b1008"/>' +
        /* درابزين */
        '<g stroke="#a06a3c" stroke-width="3" opacity=".9">' +
          '<path d="M344 350 v-26"/><path d="M380 350 v-26"/><path d="M416 350 v-26"/>' +
          '<path d="M576 350 v-26"/><path d="M612 350 v-26"/><path d="M648 350 v-26"/>' +
          '<path d="M344 326 H416"/><path d="M576 326 H648"/>' +
        '</g>' +
      '</g>' +
      /* رغوة */
      '<g fill="#8fd3e6" opacity=".28">' +
        '<ellipse cx="360" cy="404" rx="52" ry="9"/><ellipse cx="470" cy="418" rx="70" ry="10"/>' +
        '<ellipse cx="600" cy="408" rx="58" ry="9"/><ellipse cx="690" cy="420" rx="40" ry="8"/>' +
      '</g>' +
      '</svg>';
    return '<div class="q-scene b">' + s + '</div>';
  }

  var SCROLL_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#ffe3a8" stroke-width="1.7" stroke-linecap="round">' +
    '<path d="M7 5h9a3 3 0 0 1 0 6H8a3 3 0 0 0 0 6h9"/><path d="M7 5a3 3 0 0 0 0 6"/><path d="M17 17a3 3 0 0 1 0 6"/>' +
    '<path d="M10 9h5M10 12h5M10 15h3" stroke="#fff" opacity=".5" stroke-width="1.2"/></svg>';

  /* ============================================================
     أدوات رسم SVG — بيتبني بيها مشاهد المراحل
     ============================================================ */
  var _seed = 11;
  function rnd() { _seed = (_seed * 1103515245 + 12345) & 0x7fffffff; return _seed / 0x7fffffff; }

  function lg(id, stops, horiz) {
    var d = horiz
      ? 'x1="0" y1="0" x2="1" y2="0"'
      : 'x1="0" y1="0" x2="0" y2="1"';
    return '<linearGradient id="' + id + '" ' + d + '>' + stops.map(function (p) {
      return '<stop offset="' + p[0] + '" stop-color="' + p[1] + '"/>';
    }).join('') + '</linearGradient>';
  }
  function rg(id, stops, cx, cy, r) {
    return '<radialGradient id="' + id + '" cx="' + cx + '" cy="' + cy + '" r="' + r + '">' +
      stops.map(function (p) { return '<stop offset="' + p[0] + '" stop-color="' + p[1] + '"/>'; }).join('') +
      '</radialGradient>';
  }
  function skyRect(id) { return '<rect width="1000" height="600" fill="url(#' + id + ')"/>'; }

  function starField(n, top, maxY) {
    var s = '';
    for (var i = 0; i < n; i++) {
      var x = (rnd() * 1000).toFixed(0), y = (top + rnd() * (maxY - top)).toFixed(0);
      var r = (0.7 + rnd() * 1.4).toFixed(1), o = (0.35 + rnd() * 0.6).toFixed(2);
      s += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff" opacity="' + o + '"/>';
    }
    return s;
  }
  function glow(x, y, r, color, op) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + color + '" opacity="' + (op || 0.18) + '"/>';
  }
  function moon(x, y, r, c1, c2) {
    return glow(x, y, r * 2.6, c1 || '#dfe6ff', 0.05) +
      glow(x, y, r * 1.6, c1 || '#dfe6ff', 0.07) +
      '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (c2 || '#f3f0df') + '"/>';
  }
  function sunDisc(x, y, r, c1, c2) {
    return glow(x, y, r * 3.0, c1, 0.07) + glow(x, y, r * 1.8, c1, 0.12) +
      '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c2 + '"/>';
  }
  function ridge(pts, fill, op) {
    return '<polygon points="' + pts + '" fill="' + fill + '"' + (op != null ? ' opacity="' + op + '"' : '') + '/>';
  }
  function ground(d, fill) { return '<path d="' + d + '" fill="' + fill + '"/>'; }

  function waterBand(y, h, id, wave, op) {
    var s = '<rect x="0" y="' + y + '" width="1000" height="' + h + '" fill="url(#' + id + ')"/>';
    if (wave) {
      for (var i = 0; i < 5; i++) {
        var yy = y + 12 + i * (h / 6);
        s += '<path d="M0 ' + yy + ' q 40 -6 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0" ' +
          'stroke="#bfe9f5" stroke-width="1.4" fill="none" opacity="' + (0.10 + i * 0.03) + '"/>';
      }
    }
    return s;
  }

  /* ---- عناصر البيئة ---- */
  function palm(x, y, s, c1, c2) {
    c1 = c1 || '#1f6b3f'; c2 = c2 || '#2d8a52';
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<path d="M0 0 q -5 -34 -2 -62" stroke="#3a2418" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<path d="M-2 -60 q -26 -12 -40 -4 q 18 2 38 12z" fill="' + c1 + '"/>' +
      '<path d="M-2 -60 q 26 -14 42 -6 q -20 4 -40 14z" fill="' + c2 + '"/>' +
      '<path d="M-2 -62 q -18 -22 -34 -26 q 16 14 30 30z" fill="' + c2 + '"/>' +
      '<path d="M-2 -62 q 20 -24 36 -28 q -18 16 -32 32z" fill="' + c1 + '"/>' +
      '<path d="M-2 -62 q -2 -26 4 -40 q 6 16 6 40z" fill="' + c2 + '"/>' +
      '</g>';
  }
  function house(x, y, s, c) {
    c = c || '#6b4a2f';
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<rect x="-26" y="-30" width="52" height="30" fill="' + c + '"/>' +
      '<path d="M-30 -30 L0 -46 L30 -30 z" fill="#4a3220"/>' +
      '<rect x="-8" y="-18" width="10" height="18" fill="#2a1a10"/>' +
      '<rect x="8" y="-22" width="9" height="9" fill="#f6c46a" opacity=".85"/>' +
      '</g>';
  }
  function tent(x, y, s, c) {
    c = c || '#4b3a2a';
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<path d="M-34 0 L0 -34 L34 0 z" fill="' + c + '"/>' +
      '<path d="M0 -34 L0 0" stroke="#2a1d12" stroke-width="2"/>' +
      '<rect x="-4" y="-14" width="8" height="14" fill="#20160e"/>' +
      '</g>';
  }
  function pyramid(x, y, s, c) {
    c = c || '#5b4630';
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<polygon points="-70,0 0,-84 70,0" fill="' + c + '"/>' +
      '<polygon points="0,-84 70,0 26,0" fill="#3f3020"/>' +
      '</g>';
  }
  function palace(x, y, s, c) {
    c = c || '#6f5238';
    var col = '';
    for (var i = 0; i < 5; i++) {
      col += '<rect x="' + (-56 + i * 28) + '" y="-44" width="10" height="44" fill="' + c + '"/>' +
        '<rect x="' + (-56 + i * 28) + '" y="-52" width="10" height="8" fill="#8a6a45"/>';
    }
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<rect x="-70" y="-56" width="140" height="12" fill="#8a6a45"/>' +
      '<rect x="-58" y="-84" width="116" height="30" fill="' + c + '"/>' +
      '<path d="M-58 -84 q 58 -34 116 0 z" fill="#8a6a45"/>' +
      col +
      '<rect x="-70" y="-6" width="140" height="8" fill="#5a4028"/>' +
      '<rect x="-16" y="-26" width="32" height="20" fill="#f6c46a" opacity=".55"/>' +
      '</g>';
  }
  function mosque(x, y, s, c) {
    c = c || '#5c4a3a';
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<rect x="-46" y="-38" width="92" height="38" fill="' + c + '"/>' +
      '<path d="M-46 -38 q 46 -40 92 0 z" fill="#7d6650"/>' +
      '<rect x="-58" y="-64" width="10" height="64" fill="#7d6650"/>' +
      '<path d="M-58 -64 q 5 -14 10 0 z" fill="#8f7a62"/>' +
      '<rect x="48" y="-64" width="10" height="64" fill="#7d6650"/>' +
      '<path d="M48 -64 q 5 -14 10 0 z" fill="#8f7a62"/>' +
      '<rect x="-10" y="-22" width="20" height="22" fill="#2a1f16"/>' +
      '</g>';
  }
  function cityRow(x, y, n, s, c) {
    var out = '';
    for (var i = 0; i < n; i++) {
      var h = 26 + ((i * 37) % 34);
      var w = 24 + ((i * 13) % 16);
      out += '<rect x="' + (i * 30) + '" y="' + (-h) + '" width="' + w + '" height="' + h + '" fill="' + (c || '#3d2f24') + '"/>' +
        '<rect x="' + (i * 30 + 5) + '" y="' + (-h + 7) + '" width="5" height="5" fill="#f6c46a" opacity="' + (0.25 + ((i % 3) * 0.2)) + '"/>';
    }
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' + out + '</g>';
  }
  function cave(x, y, s) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<path d="M-96 0 q 4 -74 96 -74 q 92 0 96 74 z" fill="#3b3128"/>' +
      '<path d="M-40 0 q 2 -42 40 -42 q 38 0 40 42 z" fill="#0d0a08"/>' +
      '<path d="M-96 0 q 4 -74 96 -74 q 92 0 96 74" fill="none" stroke="#554739" stroke-width="3"/>' +
      '</g>';
  }
  function well(x, y, s) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<ellipse cx="0" cy="0" rx="30" ry="10" fill="#2a2018"/>' +
      '<path d="M-30 0 q 0 16 30 16 q 30 0 30 -16" fill="#5a4736"/>' +
      '<ellipse cx="0" cy="0" rx="30" ry="10" fill="none" stroke="#7a6350" stroke-width="3"/>' +
      '<rect x="-26" y="-34" width="6" height="34" fill="#6a5442"/>' +
      '<rect x="20" y="-34" width="6" height="34" fill="#6a5442"/>' +
      '<rect x="-30" y="-38" width="60" height="6" fill="#7a6350"/>' +
      '</g>';
  }
  function kaaba(x, y, s) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<rect x="-42" y="-56" width="84" height="56" fill="#1c1a22"/>' +
      '<rect x="-42" y="-46" width="84" height="7" fill="#c8a94a"/>' +
      '<rect x="-42" y="-56" width="84" height="56" fill="none" stroke="#3a3742" stroke-width="2"/>' +
      '<path d="M-70 0 q 70 -14 140 0" stroke="#4a4038" stroke-width="3" fill="none" opacity=".6"/>' +
      '</g>';
  }
  function tree(x, y, s, c1, c2) {
    c1 = c1 || '#1d5c37'; c2 = c2 || '#2b7a4a';
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<rect x="-4" y="-26" width="8" height="26" fill="#3a2a1c"/>' +
      '<circle cx="0" cy="-38" r="24" fill="' + c1 + '"/>' +
      '<circle cx="-14" cy="-30" r="17" fill="' + c2 + '"/>' +
      '<circle cx="15" cy="-31" r="16" fill="' + c2 + '"/>' +
      '</g>';
  }
  function reeds(x, y, s) {
    var out = '';
    for (var i = 0; i < 7; i++) {
      out += '<path d="M' + (i * 7) + ' 0 q ' + (i % 2 ? -6 : 6) + ' -22 ' + (i % 2 ? -2 : 3) + ' -36" stroke="#2f5a3a" stroke-width="2.4" fill="none"/>';
    }
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' + out + '</g>';
  }
  function smoke(x, y, s, c) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')" opacity=".5">' +
      '<ellipse cx="0" cy="0" rx="26" ry="14" fill="' + (c || '#7a7a86') + '"/>' +
      '<ellipse cx="16" cy="-16" rx="20" ry="12" fill="' + (c || '#7a7a86') + '"/>' +
      '<ellipse cx="-14" cy="-26" rx="16" ry="10" fill="' + (c || '#7a7a86') + '"/>' +
      '</g>';
  }
  function birds(x, y, n, s, c) {
    var out = '';
    for (var i = 0; i < n; i++) {
      var dx = (i % 5) * 30 - 60, dy = Math.floor(i / 5) * 22 - ((i % 2) * 8);
      out += '<g transform="translate(' + dx + ',' + dy + ')">' +
        '<ellipse cx="0" cy="0" rx="7" ry="3.2" fill="' + (c || '#1b1b22') + '"/>' +
        '<path d="M-2 -1 q -8 -7 -15 -2 q 9 1 14 4z" fill="' + (c || '#1b1b22') + '"/>' +
        '<path d="M2 -1 q 8 -7 15 -2 q -9 1 -14 4z" fill="' + (c || '#1b1b22') + '"/>' +
        '</g>';
    }
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' + out + '</g>';
  }
  function gate(x, y, s, c) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<path d="M-54 0 L-54 -70 Q0 -118 54 -70 L54 0" fill="none" stroke="' + (c || '#e9c46a') + '" stroke-width="6"/>' +
      '<path d="M-40 0 L-40 -64 Q0 -102 40 -64 L40 0" fill="none" stroke="' + (c || '#e9c46a') + '" stroke-width="2" opacity=".5"/>' +
      '</g>';
  }

  /* ---------- مشهد مصر (المرحلة ٢) ---------- */
  function musaA() {
    _seed = 23;
    var s = '<svg class="q-svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
        lg('mSky', [[0, '#0a1030'], [0.26, '#1c2551'], [0.5, '#4b3059'], [0.7, '#8e4a3c'], [0.86, '#cf854d'], [1, '#efb877']]) +
        lg('mNile', [[0, '#2a4a6e'], [0.5, '#1d3a5c'], [1, '#122b47']]) +
        lg('mSand', [[0, '#a9834f'], [0.55, '#7d5a35'], [1, '#4a331d']]) +
        rg('mSun', [[0, '#ffe3a8'], [0.5, '#f0a95c'], [1, 'rgba(240,169,92,0)']], '50%', '50%', '50%') +
      '</defs>' +
      skyRect('mSky') +
      starField(46, 8, 230) +
      sunDisc(210, 352, 30, '#ffcf8a', '#ffe6b4') +
      ridge('0,392 120,330 230,372 330,326 430,376 540,340 640,382 760,344 880,378 1000,336 1000,420 0,420', '#3b2a3c', 0.85) +
      ridge('0,404 140,362 280,400 420,364 560,402 700,368 840,404 1000,372 1000,440 0,440', '#2a1e2c', 0.9) +
      /* أهرامات */
      pyramid(760, 404, 0.9, '#6a5033') +
      pyramid(880, 404, 1.15, '#5d4529') +
      pyramid(640, 402, 0.62, '#6f5638') +
      /* مدينة على الضفة */
      cityRow(60, 404, 7, 0.9, '#3a2b1f') +
      palace(300, 406, 0.92, '#7a5a3a') +
      mosque(470, 404, 0.8, '#54402f') +
      /* النيل */
      waterBand(404, 60, 'mNile', true) +
      '<rect x="0" y="460" width="1000" height="140" fill="url(#mSand)"/>' +
      /* الضفة القريبة */
      '<path d="M0 470 q 250 -14 500 4 q 250 18 500 -6 L1000 600 L0 600 z" fill="#8a6338"/>' +
      '<path d="M0 512 q 300 -12 620 8 q 220 12 380 -4 L1000 600 L0 600 z" fill="#6b4a28"/>' +
      palm(120, 508, 1.15) + palm(168, 520, 0.9) +
      palm(600, 500, 1.05) + palm(940, 512, 1.2) +
      reeds(430, 470, 1.1) + reeds(500, 468, 0.9) +
      well(320, 540, 0.95) +
      tent(70, 556, 0.9, '#3c2c1f') +
      house(240, 556, 1.0, '#5e4229') +
      /* أعمدة القصر الأمامية */
      '<g opacity=".9">' +
        '<rect x="700" y="430" width="14" height="86" fill="#8a6a45"/>' +
        '<rect x="746" y="430" width="14" height="86" fill="#8a6a45"/>' +
        '<rect x="792" y="430" width="14" height="86" fill="#8a6a45"/>' +
        '<rect x="838" y="430" width="14" height="86" fill="#8a6a45"/>' +
        '<rect x="690" y="420" width="172" height="12" fill="#9c7a52"/>' +
      '</g>' +
      '</svg>';
    return '<div class="q-scene a">' + s + '</div>';
  }

  /* ---------- مشهد البحر المنفلق (المرحلة ٢) ---------- */
  function musaB() {
    _seed = 41;
    var s = '<svg class="q-svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
        lg('bSky', [[0, '#04091c'], [0.4, '#0a1533'], [0.75, '#132349'], [1, '#1b3060']]) +
        lg('bWall', [[0, '#1b6f8c'], [0.4, '#12556e'], [1, '#072e40']]) +
        lg('bFloor', [[0, '#3a3327'], [1, '#1a1710']]) +
      '</defs>' +
      skyRect('bSky') +
      starField(70, 6, 300) +
      moon(812, 78, 26) +
      /* ضوء بعيد بين الحيطين */
      glow(500, 214, 190, '#8fc6ff', 0.10) +
      '<ellipse cx="500" cy="206" rx="210" ry="46" fill="#2a4f80" opacity=".5"/>' +
      /* حيطة الماء الشمالية */
      '<path d="M0 116 Q 90 150 182 152 Q 258 154 330 188 L330 600 L0 600 z" fill="url(#bWall)"/>' +
      '<path d="M0 116 Q 90 150 182 152 Q 258 154 330 188" stroke="#8fe0f2" stroke-width="4" fill="none" opacity=".6"/>' +
      '<g opacity=".22">' +
        '<path d="M60 190 L60 600" stroke="#bfeaf7" stroke-width="2"/>' +
        '<path d="M130 200 L130 600" stroke="#bfeaf7" stroke-width="1.5"/>' +
        '<path d="M210 205 L210 600" stroke="#bfeaf7" stroke-width="2"/>' +
        '<path d="M285 225 L285 600" stroke="#bfeaf7" stroke-width="1.4"/>' +
      '</g>' +
      '<path d="M0 150 q 80 26 160 30 q 90 4 170 24" stroke="#bfeaf7" stroke-width="2" fill="none" opacity=".3"/>' +
      /* حيطة الماء اليمين */
      '<path d="M1000 116 Q 910 150 818 152 Q 742 154 670 188 L670 600 L1000 600 z" fill="url(#bWall)"/>' +
      '<path d="M1000 116 Q 910 150 818 152 Q 742 154 670 188" stroke="#8fe0f2" stroke-width="4" fill="none" opacity=".6"/>' +
      '<g opacity=".22">' +
        '<path d="M940 190 L940 600" stroke="#bfeaf7" stroke-width="2"/>' +
        '<path d="M870 200 L870 600" stroke="#bfeaf7" stroke-width="1.5"/>' +
        '<path d="M790 205 L790 600" stroke="#bfeaf7" stroke-width="2"/>' +
        '<path d="M715 225 L715 600" stroke="#bfeaf7" stroke-width="1.4"/>' +
      '</g>' +
      '<path d="M1000 152 q -80 26 -160 30 q -90 4 -170 24" stroke="#bfeaf7" stroke-width="2" fill="none" opacity=".3"/>' +
      /* قاع البحر */
      '<path d="M330 600 L330 196 Q500 250 670 196 L670 600 z" fill="url(#bFloor)"/>' +
      '<path d="M330 196 Q500 250 670 196" stroke="#6c5c40" stroke-width="3" fill="none" opacity=".7"/>' +
      /* قطرات وموج */
      '<g opacity=".45">' +
        '<circle cx="356" cy="300" r="2.4" fill="#cdf1ff"/><circle cx="392" cy="356" r="1.8" fill="#cdf1ff"/>' +
        '<circle cx="642" cy="330" r="2.2" fill="#cdf1ff"/><circle cx="612" cy="392" r="1.6" fill="#cdf1ff"/>' +
      '</g>' +
      '<path d="M470 600 q 30 -40 60 0" stroke="#4c4230" stroke-width="2" fill="none" opacity=".5"/>' +
      '</svg>';
    return '<div class="q-scene b">' + s + '</div>';
  }

  /* ============================================================
     بيانات المراحل — كل مرحلة كائن واحد
     ============================================================ */
  var MUSA_AYAT = {
    wadi: {
      ref: 'سورة طه · الآية ١٢',
      text: 'إِنِّىٓ أَنَا۠ رَبُّكَ فَٱخْلَعْ نَعْلَيْكَ ۖ إِنَّكَ بِٱلْوَادِ ٱلْمُقَدَّسِ طُوًۭى',
      story: 'ربنا نادى موسى في الوادي المقدس: «إني أنا ربك فاخلع نعليك إنك بالواد المقدس طوى». وقبلها في السورة النداء: «إني أنا ربك» (طه ١١–١٢)، والله كلّمه في المكان اللي فيه البركة. والمفسرين زي ابن كثير قالوا إن خلع النعلين تعظيم للمكان اللي فيه النداء.',
      ctx: 'سورة طه مكية، وفيها قصة موسى مطولة (من الآية ٩ لـ ٩٨). الآية جوه النداء في الوادي، ومفيش سبب نزول خاص بيها؛ السياق إن السورة بتثبّت النبي ﷺ بقصة نبي كلّمه الله.',
      q: 'فين نادى الله موسى عليه السلام؟',
      opts: ['في قصر فرعون', 'في الوادي المقدس طُوى', 'عند بئر في مدين'],
      right: 1,
      why: 'الآية: «إنك بالواد المقدس طوى».'
    },
    asa: {
      ref: 'سورة طه · الآية ٢٠',
      text: 'فَأَلْقَىٰهَا فَإِذَا هِىَ حَيَّةٌۭ تَسْعَىٰ',
      story: 'ربنا سأل موسى: «وما تلك بيمينك يا موسى» (طه ١٧)، فرد: «هي عصاي أتوكأ عليها وأهش بها على غنمي» (١٨). فقال له: «ألقها يا موسى» (١٩)، فألقاها «فإذا هي حية تسعى» (٢٠). وبعدها: «خذها ولا تخف سنعيدها سيرتها الأولى» (٢١)، وأمره يدخل يده في جيبه تخرج بيضاء من غير سوء (٢٢).',
      ctx: 'ده أول مشهد من معجزات موسى قبل الرسالة: العصا واليد. مفيش سبب نزول خاص بالآية، والسياق إن ربنا بيجهّز موسى لمواجهة فرعون.',
      q: 'إيه اللي حصل لما موسى رمى العصا؟',
      opts: ['بقت حيّة بتسعى', 'اتكسرت على الأرض', 'طارت في الهوا'],
      right: 0,
      why: 'الآية: «فألقاها فإذا هي حية تسعى».'
    },
    firaun: {
      ref: 'سورة طه · الآية ٢٤',
      text: 'ٱذْهَبْ إِلَىٰ فِرْعَوْنَ إِنَّهُۥ طَغَىٰ',
      story: 'بعد المعجزات، ربنا أمر موسى: «اذهب إلى فرعون إنه طغى» (طه ٢٤). وموسى دعا ربه: «رب اشرح لي صدري ويسر لي أمري» (٢٥–٢٦)، وطلب إن هارون أخوه يكون عَضُد له (٣٠–٣١). وربنا قال لهم: «اذهبا إلى فرعون إنه طغى فقولا له قولًا لينًا لعله يتذكر أو يخشى» (٤٣–٤٤).',
      ctx: 'الآية أمر بالرسالة، وبعدها في السورة أدب الدعوة: القول اللين، ودعاء موسى إن ربه يشرح صدره. مفيش سبب نزول خاص بالآية.',
      q: 'ربنا أمر موسى إنه يروح لمين؟',
      opts: ['قومه في مدين', 'ملك بابل', 'فرعون، لأنه طغى'],
      right: 2,
      why: 'الآية: «اذهب إلى فرعون إنه طغى».'
    },
    sahara: {
      ref: 'سورة طه · الآية ٧٠',
      text: 'فَأُلْقِىَ ٱلسَّحَرَةُ سُجَّدًۭا قَالُوٓا۟ ءَامَنَّا بِرَبِّ هَٰرُونَ وَمُوسَىٰ',
      story: 'فرعون جمع السحرة، وقالوا لموسى: «إما أن تلقي وإما أن نكون أول من ألقى» (طه ٦٥)، فألقوا حبالهم وعصيهم «فإذا حبالهم وعصيهم يخيل إليه من سحرهم أنها تسعى» (٦٦). ربنا أوحى لموسى: «ألق ما في يمينك» (٦٩)، فألقاها «فإذا هي تلقف ما صنعوا» (٦٩). «فألقي السحرة سجدًا قالوا آمنا برب هارون وموسى» (٧٠). وفرعون قال: «آمنتم له قبل أن آذن لكم» (٧١).',
      ctx: 'المشهد في يوم الزينة اللي اتواعدوا فيه (طه ٥٩). الآية بتحكي إيمان السحرة بعد ما شافوا المعجزة. مفيش سبب نزول خاص بيها.',
      q: 'إيه اللي عملته السحرة لما العصا لقفت سحرهم؟',
      opts: ['هربوا من فرعون', 'آمنوا واتوا سجدًا لله', 'قالوا لموسى إنه ساحر'],
      right: 1,
      why: 'الآية: «فألقي السحرة سجدًا قالوا آمنا برب هارون وموسى».'
    },
    bahr: {
      ref: 'سورة الشعراء · الآية ٦٣',
      text: 'فَأَوْحَيْنَآ إِلَىٰ مُوسَىٰٓ أَنِ ٱضْرِب بِّعَصَاكَ ٱلْبَحْرَ ۖ فَٱنفَلَقَ فَكَانَ كُلُّ فِرْقٍۢ كَٱلطَّوْدِ ٱلْعَظِيمِ',
      story: 'موسى خرج ببني إسرائيل بالليل، وفرعون اتبعهم بجنوده (الشعراء ٥٢–٦٠). ولما شاف كل واحد التاني «قال أصحاب موسى إنا لمدركون» (٦١)، فقال موسى: «كلا إن معي ربي سيهدين» (٦٢). «فأوحينا إلى موسى أن اضرب بعصاك البحر فانفلق فكان كل فرق كالطود العظيم» (٦٣).',
      ctx: 'سورة الشعراء فيها سلسلة قصص الرسل، والآية جوه قصة موسى. مفيش سبب نزول خاص بيها.',
      q: 'إيه اللي حصل للبحر لما موسى ضربه بالعصا؟',
      opts: ['انفلق، وكل فرق بقى زي الجبل العظيم', 'نشف خالص في لحظة', 'طلع منه دخان'],
      right: 0,
      why: 'الآية: «فانفلق فكان كل فرق كالطود العظيم».'
    },
    gharaq: {
      ref: 'سورة يونس · الآية ٩٠',
      text: 'وَجَٰوَزْنَا بِبَنِىٓ إِسْرَٰٓءِيلَ ٱلْبَحْرَ فَأَتْبَعَهُمْ فِرْعَوْنُ وَجُنُودُهُۥ بَغْيًۭا وَعَدْوًا ۖ حَتَّىٰٓ إِذَآ أَدْرَكَهُ ٱلْغَرَقُ قَالَ ءَامَنتُ أَنَّهُۥ لَآ إِلَٰهَ إِلَّا ٱلَّذِىٓ ءَامَنَتْ بِهِۦ بَنُوٓا۟ إِسْرَٰٓءِيلَ وَأَنَا۠ مِنَ ٱلْمُسْلِمِينَ',
      story: 'ربنا عدّى ببني إسرائيل البحر، وفرعون وجنوده اتبعوهم «بغيًا وعدوًا»، ولما أدركه الغرق قال: «آمنت أنه لا إله إلا الذي آمنت به بنو إسرائيل وأنا من المسلمين» (يونس ٩٠). والآية اللي بعدها: «آلآن وقد عصيت قبل وكنت من المفسدين» (٩١).',
      ctx: 'سورة يونس مكية، والآية في سياق قصة موسى وفرعون. مفيش سبب نزول خاص بيها. وفيها إن الإيمان في وقت الغرق جه متأخر.',
      q: 'إيه اللي قاله فرعون وهو بيغرق؟',
      opts: ['أنا ربكم الأعلى', 'آمنت أنه لا إله إلا الذي آمنت به بنو إسرائيل', 'نجّوني وأنا هأومن'],
      right: 1,
      why: 'الآية: «حتى إذا أدركه الغرق قال آمنت أنه لا إله إلا الذي آمنت به بنو إسرائيل».'
    }
  };

  var MUSA_ORDER = [
    'الله ينادي موسى في الوادي المقدس طُوى',
    'العصا تتحوّل حيّة واليد تخرج بيضاء',
    'موسى يروح لفرعون برسالة ربه',
    'السحرة يؤمنون ويسجدون لله',
    'موسى يضرب البحر بعصاه فينفلق',
    'فرعون وجنوده يغرقون'
  ];

  var MUSA_END = {
    ref: 'سورة الشعراء · الآيتان ٦٥–٦٦',
    text: ['وَأَنجَيْنَا مُوسَىٰ وَمَن مَّعَهُۥٓ أَجْمَعِينَ', 'ثُمَّ أَغْرَقْنَا ٱلْءَاخَرِينَ']
  };

  var MUSA_STATIONS = [
    { key: 'wadi',   label: 'الوادي المقدس', scene: 'a', x: 17, y: 82 },
    { key: 'asa',    label: 'العصا',        scene: 'a', x: 35, y: 89 },
    { key: 'firaun', label: 'قصر فرعون',    scene: 'a', x: 70, y: 80 },
    { key: 'sahara', label: 'الساحة',       scene: 'a', x: 89, y: 89 },
    { key: 'bahr',   label: 'البحر',        scene: 'b', x: 40, y: 70 },
    { key: 'gharaq', label: 'الغرق',        scene: 'b', x: 62, y: 70 }
  ];

  var STAGES = {
    nuh: {
      id: 'nuh', n: 'سفينة نوح', num: 1, ch: 0,
      sub: '٦ آيات، ٧ نجوم',
      art: { a: sceneA, b: sceneB },
      bounds: { a: { x0: 5, x1: 95, y0: 46, y1: 92 }, b: { x0: 36, x1: 67, y0: 56, y1: 67 } },
      start: { a: { x: 7, y: 87 }, b: { x: 52, y: 62 } },
      tipB: 'بقيت جوه السفينة. امشي على الضهر وكمّل جمع الآيات.',
      stations: STATIONS, ayat: AYAT, end: END_AYAH, order: ORDER,
      endNote: 'ده آخر نداء في القصة: نجا نوح واللي معه، وبدأت حياة جديدة على الأرض.',
      next: 'موسى وفرعون'
    },
    musa: {
      id: 'musa', n: 'موسى وفرعون', num: 2, ch: 0,
      sub: '٦ آيات، ٧ نجوم',
      art: { a: musaA, b: musaB },
      bounds: { a: { x0: 5, x1: 95, y0: 76, y1: 93 }, b: { x0: 35, x1: 66, y0: 44, y1: 86 } },
      start: { a: { x: 6, y: 92 }, b: { x: 50, y: 62 } },
      tipB: 'بقيت في البحر. امشي في الطريق اللي بين الحيطين وكمّل جمع الآيات.',
      stations: MUSA_STATIONS, ayat: MUSA_AYAT, end: MUSA_END, order: MUSA_ORDER,
      endNote: 'نجا موسى واللي معه، واتغرق فرعون وجنوده، وبدأت رحلة بني إسرائيل.',
      next: 'يوسف'
    }
  };

  /* ============================================================
     المرحلة ٣ — يوسف
     ============================================================ */
  function camel(x, y, s, c) {
    c = c || '#3a2a1c';
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<path d="M-26 0 l0 -14 q 6 -10 14 -10 q 6 -12 12 0 q 8 0 14 10 l0 14" fill="' + c + '"/>' +
      '<path d="M-24 -16 q -4 -14 4 -18 q 8 2 4 16z" fill="' + c + '"/>' +
      '<rect x="-24" y="-4" width="4" height="4" fill="' + c + '"/>' +
      '<rect x="16" y="-4" width="4" height="4" fill="' + c + '"/>' +
      '</g>';
  }

  function yusufA() {
    _seed = 67;
    var s = '<svg class="q-svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
        lg('ySky', [[0, '#08071f'], [0.24, '#1e1743'], [0.5, '#452648'], [0.72, '#8a4433'], [0.88, '#c07a45'], [1, '#e8b071']]) +
        lg('ySand', [[0, '#9b7346'], [0.6, '#6f4f2d'], [1, '#3f2a17']]) +
      '</defs>' +
      skyRect('ySky') +
      starField(60, 6, 260) +
      sunDisc(690, 372, 26, '#ffcf8a', '#ffe0a8') +
      ridge('0,380 140,318 260,364 380,306 500,360 620,320 740,366 860,330 1000,368 1000,430 0,430', '#3a2740', 0.9) +
      ridge('0,398 160,352 320,396 480,356 640,398 800,362 1000,396 1000,450 0,450', '#281a2c', 0.95) +
      '<rect x="0" y="404" width="1000" height="196" fill="url(#ySand)"/>' +
      '<path d="M0 430 q 260 -16 520 6 q 240 20 480 -8 L1000 600 L0 600 z" fill="#8a6136"/>' +
      '<path d="M0 486 q 300 -14 600 10 q 200 10 400 -6 L1000 600 L0 600 z" fill="#6a4726"/>' +
      tent(150, 516, 1.7, '#4a3524') +
      tent(232, 528, 1.3, '#3d2b1d') +
      tent(880, 508, 1.6, '#4a3524') +
      tent(806, 522, 1.2, '#3d2b1d') +
      well(430, 518, 1.8) +
      palm(60, 516, 1.4) + palm(950, 534, 1.5) +
      camel(600, 556, 1.8) + camel(668, 548, 1.4) + camel(540, 562, 1.2) +
      '<path d="M0 566 q 500 -18 1000 6" stroke="#3a2614" stroke-width="3" fill="none" opacity=".5"/>' +
      '</svg>';
    return '<div class="q-scene a">' + s + '</div>';
  }

  function yusufB() {
    _seed = 83;
    var s = '<svg class="q-svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
        lg('ySky2', [[0, '#070a22'], [0.3, '#141c40'], [0.6, '#2b2a55'], [0.82, '#5a3a56'], [1, '#8a5540']]) +
        lg('yNile', [[0, '#1f4a6b'], [0.5, '#163a56'], [1, '#0c2438']]) +
        lg('yFloor', [[0, '#6b4d30'], [1, '#3a2716']]) +
      '</defs>' +
      skyRect('ySky2') +
      starField(50, 6, 240) +
      moon(170, 92, 24) +
      /* مدينة مصر */
      cityRow(40, 400, 8, 1.0, '#33241a') +
      palace(300, 404, 1.15, '#7a5836') +
      mosque(500, 402, 0.85, '#4f3b2a') +
      palace(760, 402, 0.95, '#6a4c30') +
      /* صوامع الغلال */
      '<g opacity=".95">' +
        '<path d="M600 404 q 0 -46 34 -46 q 34 0 34 46 z" fill="#8a6a45"/>' +
        '<path d="M680 404 q 0 -38 28 -38 q 28 0 28 38 z" fill="#7a5c3a"/>' +
      '</g>' +
      /* النيل */
      waterBand(404, 66, 'yNile', true) +
      '<rect x="0" y="470" width="1000" height="130" fill="url(#yFloor)"/>' +
      '<path d="M0 486 q 260 -14 520 6 q 240 18 480 -6 L1000 600 L0 600 z" fill="#7d5a34"/>' +
      palm(110, 520, 1.1) + palm(160, 532, 0.9) +
      palm(620, 516, 1.0) + palm(900, 528, 1.15) +
      reeds(430, 474, 1.1) + reeds(500, 472, 0.9) +
      house(260, 560, 1.0, '#5a3f28') +
      '<g opacity=".9">' +
        '<rect x="700" y="436" width="13" height="80" fill="#8a6a45"/>' +
        '<rect x="744" y="436" width="13" height="80" fill="#8a6a45"/>' +
        '<rect x="788" y="436" width="13" height="80" fill="#8a6a45"/>' +
        '<rect x="832" y="436" width="13" height="80" fill="#8a6a45"/>' +
        '<rect x="690" y="426" width="168" height="12" fill="#9c7a52"/>' +
      '</g>' +
      '</svg>';
    return '<div class="q-scene b">' + s + '</div>';
  }

  var YUSUF_AYAT = {
    ruya: {
      ref: 'سورة يوسف · الآية ٤',
      text: 'إِذْ قَالَ يُوسُفُ لِأَبِيهِ يَٰٓأَبَتِ إِنِّى رَأَيْتُ أَحَدَ عَشَرَ كَوْكَبًۭا وَٱلشَّمْسَ وَٱلْقَمَرَ رَأَيْتُهُمْ لِى سَٰجِدِينَ',
      story: 'يوسف قال لأبيه يعقوب: «يا أبت إني رأيت أحد عشر كوكبًا والشمس والقمر رأيتهم لي ساجدين». وأبوه نبهه: «يا بني لا تقصص رؤياك على إخوتك فيكيدوا لك كيدًا إن الشيطان للإنسان عدو مبين» (يوسف ٥).',
      ctx: 'سورة يوسف مكية، وأولها الرؤيا اللي بتبدأ بيها القصة. مفيش سبب نزول خاص بالآية، والسياق إن السورة كلها سمّاها الله «أحسن القصص» (يوسف ٣).',
      q: 'إيه اللي شافه يوسف في رؤياه؟',
      opts: ['أحد عشر كوكبًا والشمس والقمر ساجدين له', 'سبع بقرات سمان وسبع عجاف', 'نور بينزل من السما'],
      right: 0,
      why: 'الآية: «إني رأيت أحد عشر كوكبًا والشمس والقمر رأيتهم لي ساجدين».'
    },
    jubb: {
      ref: 'سورة يوسف · الآية ١٥',
      text: 'فَلَمَّا ذَهَبُوا۟ بِهِۦ وَأَجْمَعُوٓا۟ أَن يَجْعَلُوهُ فِى غَيَٰبَتِ ٱلْجُبِّ ۚ وَأَوْحَيْنَآ إِلَيْهِ لَتُنَبِّئَنَّهُم بِأَمْرِهِمْ هَٰذَا وَهُمْ لَا يَشْعُرُونَ',
      story: 'إخوته قالوا لأبيهم: «أرسله معنا غدًا نرتع ونلعب» (يوسف ١٢)، وبعدها «أجمعوا أن يجعلوه في غيابت الجب» (١٥). وربنا أوحى ليوسف وهو في البئر: «لتنبئنهم بأمرهم هذا وهم لا يشعرون».',
      ctx: 'الآية بتحكي لحظة الإلقاء في البئر. مفيش سبب نزول خاص بيها؛ السياق إن السورة بتعدّي على مراحل حياة يوسف من البئر للتمكين.',
      q: 'فين رمى إخوة يوسف أخوهم؟',
      opts: ['في غيابة الجب', 'في الصحرا', 'في النيل'],
      right: 0,
      why: 'الآية: «وأجمعوا أن يجعلوه في غيابت الجب».'
    },
    qafila: {
      ref: 'سورة يوسف · الآية ١٩',
      text: 'وَجَآءَتْ سَيَّارَةٌۭ فَأَرْسَلُوا۟ وَارِدَهُمْ فَأَدْلَىٰ دَلْوَهُۥ ۖ قَالَ يَٰبُشْرَىٰ هَٰذَا غُلَٰمٌۭ ۚ وَأَسَرُّوهُ بِضَٰعَةًۭ ۚ وَٱللَّهُ عَلِيمٌۢ بِمَا يَعْمَلُونَ',
      story: '«وجاءت سيارة» يعني قافلة، «فأرسلوا واردهم فأدلى دلوه» — الراجل رمى الدلو في البئر فطلع يوسف، فقال: «يا بشرى هذا غلام»، وبعدها «وأسرّوه بضاعة» يعني خبّوه عشان يبيعوه. والآية بتختم: «والله عليم بما يعملون».',
      ctx: 'الآية جوه تسلسل القصة: من البئر للقافلة لمصر. مفيش سبب نزول خاص بيها.',
      q: 'مين اللي طلّع يوسف من البئر؟',
      opts: ['وارد القافلة اللي أدلى دلوه', 'إخوته', 'أبوه يعقوب'],
      right: 0,
      why: 'الآية: «وجاءت سيارة فأرسلوا واردهم فأدلى دلوه قال يا بشرى هذا غلام».'
    },
    sijn: {
      ref: 'سورة يوسف · الآية ٤٧',
      text: 'قَالَ تَزْرَعُونَ سَبْعَ سِنِينَ دَأَبًۭا فَمَا حَصَدتُّمْ فَذَرُوهُ فِى سُنۢبُلِهِۦٓ إِلَّا قَلِيلًۭا مِّمَّا تَأْكُلُونَ',
      story: 'يوسف في السجن فسّر رؤيا الملك: «قال تزرعون سبع سنين دأبًا فما حصدتم فذروه في سنبله إلا قليلًا مما تأكلون». يعني خطة لسبع سنين خير يتخزن فيهم المحصول لسبع سنين شدة جاية (٤٨).',
      ctx: 'الآية جوه تفسير رؤيا الملك، ومفيش سبب نزول خاص بيها. السياق إن يوسف طلب العلم من الله وفسّر الرؤيا.',
      q: 'يوسف أوصى إنهم يعملوا إيه في المحصول؟',
      opts: ['يخزّنوه في سنبله إلا قليل يأكلوه', 'يبيعوه كله', 'يسيبوا الأرض من غير زرع'],
      right: 0,
      why: 'الآية: «فما حصدتم فذروه في سنبله إلا قليلًا مما تأكلون».'
    },
    khazain: {
      ref: 'سورة يوسف · الآية ٥٥',
      text: 'قَالَ ٱجْعَلْنِى عَلَىٰ خَزَآئِنِ ٱلْأَرْضِ ۖ إِنِّى حَفِيظٌ عَلِيمٌۭ',
      story: 'بعد ما ظهرت براءته وفسّر الرؤيا، قال يوسف للملك: «اجعلني على خزائن الأرض إني حفيظ عليم». طلب مسؤولية كبيرة، وذكر سبب استحقاقه: حفظ وأمانة وعلم.',
      ctx: 'الآية بتحكي طلب يوسف التمكين على خزائن مصر. مفيش سبب نزول خاص بيها.',
      q: 'يوسف قال للملك إيه؟',
      opts: ['اجعلني على خزائن الأرض إني حفيظ عليم', 'أنا عايز أرجع لأبويا', 'سيبوني أمشي من مصر'],
      right: 0,
      why: 'الآية: «قال اجعلني على خزائن الأرض إني حفيظ عليم».'
    },
    liqaa: {
      ref: 'سورة يوسف · الآية ٩٩',
      text: 'فَلَمَّا دَخَلُوا۟ عَلَىٰ يُوسُفَ ءَاوَىٰٓ إِلَيْهِ أَبَوَيْهِ وَقَالَ ٱدْخُلُوا۟ مِصْرَ إِن شَآءَ ٱللَّهُ ءَامِنِينَ',
      story: 'لما دخلوا على يوسف، آوى إليه أبويه وقال: «ادخلوا مصر إن شاء الله آمنين». وبعدها رفع أبويه على العرش وخرّوا له سجدًا، وقال: «يا أبت هذا تأويل رؤياي من قبل قد جعلها ربي حقًا» (١٠٠).',
      ctx: 'الآية في نهاية القصة، لحظة اللقاء بعد سنين. مفيش سبب نزول خاص بيها.',
      q: 'يوسف قال لأهله وهم داخلين مصر إيه؟',
      opts: ['ادخلوا مصر إن شاء الله آمنين', 'ارجعوا لكنعان', 'استنوا عند باب المدينة'],
      right: 0,
      why: 'الآية: «وقال ادخلوا مصر إن شاء الله آمنين».'
    }
  };

  var YUSUF_ORDER = [
    'يوسف يحكي رؤياه لأبيه',
    'إخوته يلقوه في غيابة الجب',
    'قافلة تجده وتاخده لمصر',
    'يوسف يفسّر رؤيا الملك في السجن',
    'الملك يجعله على خزائن الأرض',
    'أهله يدخلون مصر آمنين'
  ];

  var YUSUF_END = {
    ref: 'سورة يوسف · الآية ١٠١',
    text: 'رَبِّ قَدْ ءَاتَيْتَنِى مِنَ ٱلْمُلْكِ وَعَلَّمْتَنِى مِن تَأْوِيلِ ٱلْأَحَادِيثِ ۚ فَاطِرَ ٱلسَّمَٰوَٰتِ وَٱلْأَرْضِ أَنتَ وَلِىِّۦ فِى ٱلدُّنْيَا وَٱلْءَاخِرَةِ ۖ تَوَفَّنِى مُسْلِمًۭا وَأَلْحِقْنِى بِٱلصَّٰلِحِينَ'
  };

  var YUSUF_STATIONS = [
    { key: 'ruya',   label: 'الرؤيا',       scene: 'a', x: 17, y: 82 },
    { key: 'jubb',   label: 'الجُبّ',        scene: 'a', x: 43, y: 84 },
    { key: 'qafila', label: 'القافلة',      scene: 'a', x: 68, y: 82 },
    { key: 'sijn',   label: 'السجن',        scene: 'b', x: 42, y: 74 },
    { key: 'khazain', label: 'خزائن الأرض', scene: 'b', x: 64, y: 70 },
    { key: 'liqaa',  label: 'اللقاء',       scene: 'b', x: 86, y: 78 }
  ];

  STAGES.yusuf = {
    id: 'yusuf', n: 'يوسف', num: 3, ch: 0,
    sub: '٦ آيات، ٧ نجوم',
    art: { a: yusufA, b: yusufB },
    bounds: { a: { x0: 5, x1: 95, y0: 74, y1: 93 }, b: { x0: 5, x1: 95, y0: 66, y1: 93 } },
    start: { a: { x: 6, y: 90 }, b: { x: 6, y: 90 } },
    tipB: 'بقيت في مصر. امشي على الضفة وكمّل جمع الآيات.',
    stations: YUSUF_STATIONS, ayat: YUSUF_AYAT, end: YUSUF_END, order: YUSUF_ORDER,
    endNote: 'رجعت الرؤيا حقيقة، وربنا مكّن يوسف في الأرض، وكان دعاؤه في الآخر لله.',
    next: 'أصحاب الكهف'
  };

  /* ============================================================
     المرحلة ٤ — أصحاب الكهف
     ============================================================ */
  function rock(x, y, s, c) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<path d="M-30 0 q 2 -22 18 -26 q 16 -6 24 6 q 10 10 6 20 z" fill="' + (c || '#4a3f33') + '"/>' +
      '<path d="M-30 0 q 2 -22 18 -26" fill="none" stroke="#5d5044" stroke-width="2" opacity=".6"/>' +
      '</g>';
  }

  function kahfA() {
    _seed = 97;
    var s = '<svg class="q-svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
        lg('kSky', [[0, '#04060f'], [0.3, '#0a1226'], [0.62, '#16243f'], [1, '#25334f']]) +
        lg('kRock', [[0, '#3b3830'], [0.55, '#2a2823'], [1, '#15140f']]) +
        rg('kGlow', [[0, 'rgba(190,225,255,.30)'], [1, 'rgba(190,225,255,0)']], '50%', '50%', '50%') +
      '</defs>' +
      skyRect('kSky') +
      starField(90, 6, 300) +
      moon(820, 80, 22) +
      /* جبال بعيدة */
      ridge('0,340 120,250 220,320 340,240 470,330 600,260 720,336 850,270 1000,340 1000,470 0,470', '#1d2438', 0.95) +
      /* الجبل اللي فيه الكهف */
      ridge('60,600 120,400 220,300 330,268 420,300 470,380 520,600', '#2c2a24') +
      ridge('180,600 240,420 320,330 380,352 420,430 440,600', '#221f1a') +
      /* الكهف */
      '<ellipse cx="318" cy="410" rx="150" ry="120" fill="url(#kGlow)" opacity=".5"/>' +
      cave(318, 470, 1.5) +
      '<path d="M240 470 q 78 -34 156 0" stroke="#4a4238" stroke-width="3" fill="none" opacity=".7"/>' +
      /* أرض */
      '<path d="M0 486 q 260 -22 520 4 q 240 24 480 -8 L1000 600 L0 600 z" fill="url(#kRock)"/>' +
      rock(120, 520, 1.1) + rock(560, 512, 1.3) + rock(700, 540, 0.9) + rock(880, 524, 1.2) +
      rock(430, 552, 0.8) +
      '</svg>';
    return '<div class="q-scene a">' + s + '</div>';
  }

  function kahfB() {
    _seed = 113;
    var s = '<svg class="q-svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
        lg('kSky2', [[0, '#0b1026'], [0.28, '#20284a'], [0.52, '#4a3a52'], [0.72, '#9a5f45'], [0.88, '#d59a5c'], [1, '#f0c084']]) +
        lg('kSand2', [[0, '#9b7a52'], [1, '#4a341f']]) +
      '</defs>' +
      skyRect('kSky2') +
      starField(34, 6, 200) +
      sunDisc(300, 372, 24, '#ffd79a', '#ffe9c4') +
      ridge('0,376 160,318 300,360 460,308 620,356 780,318 920,360 1000,330 1000,430 0,430', '#42303c', 0.9) +
      /* سور المدينة والباب */
      '<g opacity=".97">' +
        '<rect x="560" y="330" width="440" height="120" fill="#5a4632"/>' +
        '<rect x="560" y="318" width="440" height="16" fill="#6b543c"/>' +
        '<g fill="#4a3826">' +
          '<rect x="600" y="318" width="26" height="14"/><rect x="660" y="318" width="26" height="14"/>' +
          '<rect x="720" y="318" width="26" height="14"/><rect x="780" y="318" width="26" height="14"/>' +
          '<rect x="840" y="318" width="26" height="14"/><rect x="900" y="318" width="26" height="14"/>' +
          '<rect x="960" y="318" width="26" height="14"/>' +
        '</g>' +
        '<path d="M700 450 L700 372 Q760 330 820 372 L820 450 z" fill="#2a2018"/>' +
        '<path d="M700 450 L700 372 Q760 330 820 372 L820 450" fill="none" stroke="#8a6a45" stroke-width="4"/>' +
      '</g>' +
      mosque(430, 450, 0.9, '#4a3a2a') +
      house(340, 452, 0.9, '#5c4530') +
      cityRow(60, 452, 6, 0.85, '#3a2c1e') +
      '<rect x="0" y="450" width="1000" height="150" fill="url(#kSand2)"/>' +
      '<path d="M0 470 q 260 -14 520 6 q 240 18 480 -6 L1000 600 L0 600 z" fill="#8a6740"/>' +
      palm(150, 510, 1.05) + palm(230, 526, 0.85) + palm(940, 512, 1.1) +
      rock(520, 540, 0.8, '#5d4a34') +
      '</svg>';
    return '<div class="q-scene b">' + s + '</div>';
  }

  var KAHF_AYAT = {
    kahf: {
      ref: 'سورة الكهف · الآية ٩',
      text: 'أَمْ حَسِبْتَ أَنَّ أَصْحَٰبَ ٱلْكَهْفِ وَٱلرَّقِيمِ كَانُوا۟ مِنْ ءَايَٰتِنَا عَجَبًا',
      story: 'ربنا بيقول لنبيه ﷺ: «أم حسبت أن أصحاب الكهف والرقيم كانوا من آياتنا عجبًا» — يعني قصتهم مش أعجب آية عند الله، وفيه أعجب منها. وبعدها السورة بتحكي قصتهم من الأول.',
      ctx: 'سورة الكهف مكية، وفيها أربع قصص (الكهف، الرجلين، موسى والخضر، ذو القرنين). الآية مدخل للقصة، ومفيش سبب نزول خاص بيها.',
      q: 'الآية بتقول إن أصحاب الكهف إيه؟',
      opts: ['مش أعجب آية عند الله', 'أعجب آية خالص', 'ناس عاديين مش آية'],
      right: 0,
      why: 'الآية: «أم حسبت أن أصحاب الكهف والرقيم كانوا من آياتنا عجبًا» — الاستفهام هنا للتنبيه إن فيه أعجب.'
    },
    duaa: {
      ref: 'سورة الكهف · الآية ١٠',
      text: 'إِذْ أَوَى ٱلْفِتْيَةُ إِلَى ٱلْكَهْفِ فَقَالُوا۟ رَبَّنَآ ءَاتِنَا مِن لَّدُنكَ رَحْمَةًۭ وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًۭا',
      story: 'الفتية دخلوا الكهف ودعوا: «ربنا آتنا من لدنك رحمة وهيئ لنا من أمرنا رشدًا». طلبوا حاجتين: رحمة من عند الله، وتدبير صحيح لأمرهم.',
      ctx: 'الآية أول دعاء الفتية بعد ما دخلوا الكهف. مفيش سبب نزول خاص بيها.',
      q: 'الفتية طلبوا من ربنا إيه وهم داخلين الكهف؟',
      opts: ['رحمة من عنده ورشد في أمرهم', 'مال وطعام', 'ملك وقوة'],
      right: 0,
      why: 'الآية: «ربنا آتنا من لدنك رحمة وهيئ لنا من أمرنا رشدًا».'
    },
    sleep: {
      ref: 'سورة الكهف · الآية ١١',
      text: 'فَضَرَبْنَا عَلَىٰٓ ءَاذَانِهِمْ فِى ٱلْكَهْفِ سِنِينَ عَدَدًۭا',
      story: '«فضربنا على آذانهم في الكهف سنين عددًا» — ربنا أنامهم نوم طويل بأمره، سنين معدودة يعلمها هو.',
      ctx: 'الآية بتحكي النوم الطويل. مفيش سبب نزول خاص بيها، والسياق إن القصة كلها على قدرة الله.',
      q: 'إيه اللي عمله الله بيهم في الكهف؟',
      opts: ['أنامهم سنين عددًا', 'أخرجهم من الكهف على طول', 'بعت لهم طعام كل يوم'],
      right: 0,
      why: 'الآية: «فضربنا على آذانهم في الكهف سنين عددًا».'
    },
    wake: {
      ref: 'سورة الكهف · الآية ١٩',
      text: 'وَكَذَٰلِكَ بَعَثْنَٰهُمْ لِيَتَسَآءَلُوا۟ بَيْنَهُمْ ۚ قَالَ قَآئِلٌۭ مِّنْهُمْ كَمْ لَبِثْتُمْ ۖ قَالُوا۟ لَبِثْنَا يَوْمًا أَوْ بَعْضَ يَوْمٍۢ ۚ قَالُوا۟ رَبُّكُمْ أَعْلَمُ بِمَا لَبِثْتُمْ فَٱبْعَثُوٓا۟ أَحَدَكُم بِوَرِقِكُمْ هَٰذِهِۦٓ إِلَى ٱلْمَدِينَةِ فَلْيَنظُرْ أَيُّهَآ أَزْكَىٰ طَعَامًۭا فَلْيَأْتِكُم بِرِزْقٍۢ مِّنْهُ وَلْيَتَلَطَّفْ وَلَا يُشْعِرَنَّ بِكُمْ أَحَدًا',
      story: '«وكذلك بعثناهم ليتساءلوا بينهم» — صحوا بعد النوم وبدأوا يسألوا بعض: «كم لبثتم» قالوا: «لبثنا يومًا أو بعض يوم»، وبعدها قالوا: «فابعثوا أحدكم بورقكم هذه إلى المدينة» يجيب أكل (١٩).',
      ctx: 'الآية لحظة ما صحّوا. مفيش سبب نزول خاص بيها.',
      q: 'لما صحّوا، قرروا يعملوا إيه؟',
      opts: ['يبعتوا واحد منهم يجيب أكل من المدينة', 'يرجعوا لقومهم', 'يدوّروا على مخرج تاني'],
      right: 0,
      why: 'الآية: «فابعثوا أحدكم بورقكم هذه إلى المدينة فلينظر أيها أزكى طعامًا».'
    },
    find: {
      ref: 'سورة الكهف · الآية ٢١',
      text: 'وَكَذَٰلِكَ أَعْثَرْنَا عَلَيْهِمْ لِيَعْلَمُوٓا۟ أَنَّ وَعْدَ ٱللَّهِ حَقٌّۭ وَأَنَّ ٱلسَّاعَةَ لَا رَيْبَ فِيهَآ إِذْ يَتَنَٰزَعُونَ بَيْنَهُمْ أَمْرَهُمْ ۖ فَقَالُوا۟ ٱبْنُوا۟ عَلَيْهِم بُنْيَٰنًۭا ۖ رَّبُّهُمْ أَعْلَمُ بِهِمْ ۚ قَالَ ٱلَّذِينَ غَلَبُوا۟ عَلَىٰٓ أَمْرِهِمْ لَنَتَّخِذَنَّ عَلَيْهِم مَّسْجِدًۭا',
      story: '«وكذلك أعثرنا عليهم ليعلموا أن وعد الله حق وأن الساعة لا ريب فيها» — الناس لقوهم، وبقى أمرهم دليل على صدق وعد الله. والآية بتحكي إن الناس اختلفوا فيهم، وفيه اللي قال: «ابنوا عليهم بنيانًا».',
      ctx: 'الآية بتحكي اكتشاف الناس ليهم. مفيش سبب نزول خاص بيها.',
      q: 'ليه الله خلّى الناس يعرفوا مكانهم؟',
      opts: ['عشان يعلموا أن وعد الله حق', 'عشان ياخدوا منهم جزية', 'عشان يبنوا عليهم مسجد على طول'],
      right: 0,
      why: 'الآية: «وكذلك أعثرنا عليهم ليعلموا أن وعد الله حق».'
    },
    time: {
      ref: 'سورة الكهف · الآية ٢٥',
      text: 'وَلَبِثُوا۟ فِى كَهْفِهِمْ ثَلَٰثَ مِا۟ئَةٍۢ سِنِينَ وَٱزْدَادُوا۟ تِسْعًۭا',
      story: '«ولبثوا في كهفهم ثلاث مئة سنين وازدادوا تسعًا» — المدة اللي قعدوها في الكهف: ٣٠٠ سنة وزيادة ٩. والآية اللي بعدها: «قل الله أعلم بما لبثوا».',
      ctx: 'الآية بتحدد المدة. مفيش سبب نزول خاص بيها.',
      q: 'كام سنة قعدوا في الكهف؟',
      opts: ['ثلاث مئة سنين وازدادوا تسعًا', 'ألف سنة إلا خمسين عامًا', 'سبع سنين'],
      right: 0,
      why: 'الآية: «ولبثوا في كهفهم ثلاث مئة سنين وازدادوا تسعًا».'
    }
  };

  var KAHF_ORDER = [
    'فتية يؤمنون بالله ويهربون بدينهم',
    'يدخلون الكهف ويدعونه بالرحمة والرشد',
    'الله ينيمهم في الكهف سنين عددًا',
    'يصحّون ويسألون: كم لبثنا',
    'يبعتون واحد منهم يجيب طعام من المدينة',
    'الناس يلقونهم ويعلموا أن وعد الله حق'
  ];

  var KAHF_END = {
    ref: 'سورة الكهف · الآية ٢٦',
    text: 'قُلِ ٱللَّهُ أَعْلَمُ بِمَا لَبِثُوا۟ ۖ لَهُۥ غَيْبُ ٱلسَّمَٰوَٰتِ وَٱلْأَرْضِ ۖ أَبْصِرْ بِهِۦ وَأَسْمِعْ ۚ مَا لَهُم مِّن دُونِهِۦ مِن وَلِىٍّۢ وَلَا يُشْرِكُ فِى حُكْمِهِۦٓ أَحَدًۭا'
  };

  var KAHF_STATIONS = [
    { key: 'kahf', label: 'الكهف',   scene: 'a', x: 20, y: 82 },
    { key: 'duaa', label: 'الدعاء',  scene: 'a', x: 46, y: 84 },
    { key: 'sleep', label: 'النوم',  scene: 'a', x: 72, y: 82 },
    { key: 'wake', label: 'الصحوة',  scene: 'b', x: 42, y: 76 },
    { key: 'find', label: 'الباب',   scene: 'b', x: 66, y: 72 },
    { key: 'time', label: 'المدة',   scene: 'b', x: 88, y: 78 }
  ];

  STAGES.kahf = {
    id: 'kahf', n: 'أصحاب الكهف', num: 4, ch: 0,
    sub: '٦ آيات، ٧ نجوم',
    art: { a: kahfA, b: kahfB },
    bounds: { a: { x0: 5, x1: 95, y0: 74, y1: 93 }, b: { x0: 5, x1: 95, y0: 68, y1: 93 } },
    start: { a: { x: 6, y: 90 }, b: { x: 6, y: 90 } },
    tipB: 'وصلت المدينة. امشي ناحية السور والباب وكمّل جمع الآيات.',
    stations: KAHF_STATIONS, ayat: KAHF_AYAT, end: KAHF_END, order: KAHF_ORDER,
    endNote: 'العلم بالمدة عند الله وحده، والقصة كلها آية على قدرته على الإحياء والبعث.',
    next: 'أصحاب الفيل'
  };

  /* ============================================================
     المرحلة ٥ — أصحاب الفيل
     ============================================================ */
  function filA() {
    _seed = 131;
    var s = '<svg class="q-svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
        lg('fSky', [[0, '#0a0d24'], [0.26, '#25234c'], [0.5, '#5c3b50'], [0.72, '#a5603f'], [0.88, '#d99a5c'], [1, '#f2c992']]) +
        lg('fSand', [[0, '#a3855c'], [0.6, '#6f5636'], [1, '#3d2c18']]) +
      '</defs>' +
      skyRect('fSky') +
      starField(40, 6, 210) +
      sunDisc(790, 366, 26, '#ffd79a', '#ffe9c4') +
      ridge('0,372 130,312 250,356 370,300 490,352 610,308 730,356 860,314 1000,358 1000,430 0,430', '#4a3040', 0.9) +
      ridge('0,392 150,352 300,392 450,350 600,392 750,354 900,394 1000,362 1000,450 0,450', '#2f1f2b', 0.95) +
      '<rect x="0" y="430" width="1000" height="170" fill="url(#fSand)"/>' +
      '<path d="M0 448 q 260 -14 520 6 q 240 18 480 -6 L1000 600 L0 600 z" fill="#96764c"/>' +
      /* الحرم */
      '<ellipse cx="500" cy="470" rx="230" ry="46" fill="#7d6039" opacity=".55"/>' +
      kaaba(500, 462, 1.5) +
      house(300, 452, 0.8, '#5a422a') +
      house(250, 460, 0.65, '#4d3823') +
      house(690, 456, 0.75, '#5a422a') +
      house(740, 464, 0.6, '#4d3823') +
      mosque(160, 452, 0.7, '#4a3826') +
      palm(80, 500, 1.0) + palm(930, 496, 1.1) + palm(370, 512, 0.85) +
      rock(620, 540, 0.9, '#5d4a34') + rock(200, 552, 0.7, '#5d4a34') +
      '</svg>';
    return '<div class="q-scene a">' + s + '</div>';
  }

  function filB() {
    _seed = 149;
    var s = '<svg class="q-svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
        lg('fSky2', [[0, '#050713'], [0.34, '#101a33'], [0.66, '#22263f'], [1, '#3a2f3c']]) +
        lg('fValley', [[0, '#2a2030'], [1, '#141018']]) +
      '</defs>' +
      skyRect('fSky2') +
      starField(40, 6, 240) +
      /* غيوم داكنة */
      '<ellipse cx="240" cy="150" rx="220" ry="52" fill="#1b2236" opacity=".55"/>' +
      '<ellipse cx="720" cy="120" rx="260" ry="58" fill="#161d30" opacity=".6"/>' +
      '<ellipse cx="520" cy="200" rx="300" ry="46" fill="#121828" opacity=".45"/>' +
      /* أسراب الطير */
      birds(190, 250, 15, 2.0, '#080d18') +
      birds(420, 300, 20, 2.3, '#080d18') +
      birds(680, 236, 15, 2.0, '#080d18') +
      birds(310, 366, 12, 1.7, '#080d18') +
      birds(610, 372, 12, 1.7, '#080d18') +
      /* حجارة نازلة */
      '<g fill="#c9bda4" opacity=".9">' +
        '<circle cx="380" cy="420" r="3"/><circle cx="450" cy="470" r="2.4"/><circle cx="520" cy="440" r="2.8"/>' +
        '<circle cx="590" cy="492" r="2.2"/><circle cx="650" cy="452" r="2.6"/><circle cx="300" cy="480" r="2"/>' +
        '<circle cx="720" cy="500" r="2.4"/><circle cx="430" cy="520" r="2"/>' +
      '</g>' +
      /* الوادي تحت */
      '<path d="M0 500 q 250 -40 500 0 q 250 40 500 0 L1000 600 L0 600 z" fill="url(#fValley)"/>' +
      '<g opacity=".9">' +
        '<ellipse cx="500" cy="560" rx="170" ry="30" fill="#2a1d20" opacity=".7"/>' +
        kaaba(500, 556, 1.5) +
        '<rect x="300" y="534" width="54" height="30" fill="#0b0910"/>' +
        '<rect x="640" y="538" width="62" height="26" fill="#0b0910"/>' +
      '</g>' +
      '</svg>';
    return '<div class="q-scene b">' + s + '</div>';
  }

  var FIL_AYAT = {
    fil: {
      ref: 'سورة الفيل · الآية ١',
      text: 'أَلَمْ تَرَ كَيْفَ فَعَلَ رَبُّكَ بِأَصْحَٰبِ ٱلْفِيلِ',
      story: 'ربنا بيقول لنبيه ﷺ: «ألم تر كيف فعل ربك بأصحاب الفيل» — يعني اعرف وشوف اللي عمله ربك بيهم. الواقعة كانت معروفة عند قريش كلها.',
      ctx: 'سورة الفيل مكية، وبتحكي واقعة معروفة عند أهل مكة. مفيش سبب نزول خاص بالآية؛ السياق تذكير بقدرة الله على حماية بيته.',
      q: 'الآية بتوجّه الكلام لمين؟',
      opts: ['للنبي ﷺ', 'لأصحاب الفيل', 'لقريش في الجاهلية'],
      right: 0,
      why: 'الآية: «ألم تر كيف فعل ربك بأصحاب الفيل» — خطاب للنبي ﷺ.'
    },
    kaid: {
      ref: 'سورة الفيل · الآية ٢',
      text: 'أَلَمْ يَجْعَلْ كَيْدَهُمْ فِى تَضْلِيلٍۢ',
      story: '«ألم يجعل كيدهم في تضليل» — كيدهم اللي خططوا له ضاع، وماوصلوش لحاجة، وبقى في تضليل.',
      ctx: 'الآية جوه تذكير الواقعة. مفيش سبب نزول خاص بيها.',
      q: 'كيد أصحاب الفيل بقى إيه؟',
      opts: ['في تضليل', 'ناجح', 'سبب قوتهم'],
      right: 0,
      why: 'الآية: «ألم يجعل كيدهم في تضليل».'
    },
    tayr: {
      ref: 'سورة الفيل · الآية ٣',
      text: 'وَأَرْسَلَ عَلَيْهِمْ طَيْرًا أَبَابِيلَ',
      story: '«وأرسل عليهم طيرًا أبابيل» — ربنا بعت عليهم طير جاية جماعات ورا بعضها.',
      ctx: 'الآية بتحكي جند من جند الله. مفيش سبب نزول خاص بيها.',
      q: 'ربنا بعت عليهم إيه؟',
      opts: ['طيرًا أبابيل', 'ريح شديدة', 'مطر غزير'],
      right: 0,
      why: 'الآية: «وأرسل عليهم طيرًا أبابيل».'
    },
    hajar: {
      ref: 'سورة الفيل · الآية ٤',
      text: 'تَرْمِيهِم بِحِجَارَةٍۢ مِّن سِجِّيلٍۢ',
      story: '«ترميهم بحجارة من سجيل» — الطير كانت بترميهم بحجارة من طين متحجّر.',
      ctx: 'الآية بتوصف العذاب. مفيش سبب نزول خاص بيها.',
      q: 'الطير كانت بترميهم بإيه؟',
      opts: ['حجارة من سجيل', 'نار', 'ماء'],
      right: 0,
      why: 'الآية: «ترميهم بحجارة من سجيل».'
    },
    asf: {
      ref: 'سورة الفيل · الآية ٥',
      text: 'فَجَعَلَهُمْ كَعَصْفٍۢ مَّأْكُولٍۭ',
      story: '«فجعلهم كعصف مأكول» — ربنا خلّاهم زي ورق زرع اتاكل.',
      ctx: 'الآية ختام المشهد. مفيش سبب نزول خاص بيها.',
      q: 'ربنا خلّاهم زي إيه؟',
      opts: ['كعصف مأكول', 'كجبل عظيم', 'كموج البحر'],
      right: 0,
      why: 'الآية: «فجعلهم كعصف مأكول».'
    },
    bait: {
      ref: 'سورة قريش · الآية ٣',
      text: 'فَلْيَعْبُدُوا۟ رَبَّ هَٰذَا ٱلْبَيْتِ',
      story: 'بعد النعمة، الأمر: «فليعبدوا رب هذا البيت» — يعني قريش تؤمن برب الكعبة وتعبده وحده.',
      ctx: 'سورة قريش مكية، وبتربط بنعمة الأمن والرزق بالأمر بالعبادة. مفيش سبب نزول خاص بالآية، والسياق إن السورتين بتحكوا نعمة الله على قريش.',
      q: 'قريش اتأمروا يعبدوا مين؟',
      opts: ['رب هذا البيت', 'الأصنام', 'ملوك الشام'],
      right: 0,
      why: 'الآية: «فليعبدوا رب هذا البيت».'
    }
  };

  var FIL_ORDER = [
    'أصحاب الفيل يخططون للكيد',
    'الله يجعل كيدهم في تضليل',
    'الله يرسل عليهم طيرًا أبابيل',
    'الطير ترميهم بحجارة من سجيل',
    'الله يجعلهم كعصف مأكول',
    'قريش تُؤمر بعبادة رب هذا البيت'
  ];

  var FIL_END = {
    ref: 'سورة قريش · الآية ٤',
    text: 'ٱلَّذِىٓ أَطْعَمَهُم مِّن جُوعٍۢ وَءَامَنَهُم مِّنْ خَوْفٍۭ'
  };

  var FIL_STATIONS = [
    { key: 'fil',   label: 'الحرم',    scene: 'a', x: 20, y: 82 },
    { key: 'kaid',  label: 'الكيد',    scene: 'a', x: 50, y: 84 },
    { key: 'tayr',  label: 'الطير',    scene: 'b', x: 30, y: 76 },
    { key: 'hajar', label: 'الحجارة',  scene: 'b', x: 52, y: 70 },
    { key: 'asf',   label: 'العصف',    scene: 'b', x: 74, y: 78 },
    { key: 'bait',  label: 'رب البيت', scene: 'b', x: 90, y: 84 }
  ];

  STAGES.fil = {
    id: 'fil', n: 'أصحاب الفيل', num: 5, ch: 0,
    sub: '٦ آيات، ٧ نجوم',
    art: { a: filA, b: filB },
    bounds: { a: { x0: 5, x1: 95, y0: 74, y1: 93 }, b: { x0: 5, x1: 95, y0: 66, y1: 93 } },
    start: { a: { x: 6, y: 90 }, b: { x: 6, y: 90 } },
    tipB: 'بقيت في الوادي تحت. امشي ناحية اللفافات وكمّل جمع الآيات.',
    stations: FIL_STATIONS, ayat: FIL_AYAT, end: FIL_END, order: FIL_ORDER,
    endNote: 'اللي حمى البيت هو الله، واللي أطعم قريش وأمّنهم هو الله، فالعملة لرب البيت وحده.',
    next: 'علامات الساعة الصغرى'
  };

  /* ============================================================
     المرحلة ٦ و٧ — العلامات الصغرى والكبرى
     ============================================================ */
  function splitMoon(x, y, r) {
    return glow(x, y, r * 2.4, '#dfe6ff', 0.06) +
      '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#f3f0df"/>' +
      '<path d="M' + (x - r * 0.15) + ' ' + (y - r) + ' q ' + (r * 0.5) + ' ' + r + ' 0 ' + (r * 2) +
      '" stroke="#0a1020" stroke-width="' + (r * 0.16) + '" fill="none" opacity=".85"/>';
  }
  function smokePlume(x, y, s, c) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')" opacity=".55">' +
      '<ellipse cx="0" cy="0" rx="40" ry="20" fill="' + (c || '#4a4a56') + '"/>' +
      '<ellipse cx="18" cy="-26" rx="34" ry="18" fill="' + (c || '#4a4a56') + '"/>' +
      '<ellipse cx="-14" cy="-52" rx="28" ry="16" fill="' + (c || '#4a4a56') + '"/>' +
      '<ellipse cx="10" cy="-76" rx="22" ry="13" fill="' + (c || '#4a4a56') + '"/>' +
      '</g>';
  }
  function flames(x, y, s, c1, c2) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<path d="M-40 0 q 6 -30 20 -44 q 4 18 14 26 q 4 -22 16 -34 q 8 26 14 52 z" fill="' + (c1 || '#b8412a') + '"/>' +
      '<path d="M-24 0 q 4 -20 14 -30 q 2 12 10 18 q 4 -14 12 -22 q 6 18 8 34 z" fill="' + (c2 || '#e08b3a') + '"/>' +
      '</g>';
  }

  function sughraA() {
    _seed = 167;
    var s = '<svg class="q-svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
        lg('sSky', [[0, '#080a1c'], [0.28, '#1a2144'], [0.52, '#3d2f52'], [0.74, '#7a4a45'], [1, '#b57a52']]) +
        lg('sGnd', [[0, '#5a4a3c'], [1, '#2a2119']]) +
      '</defs>' +
      skyRect('sSky') +
      starField(52, 6, 240) +
      moon(150, 86, 22) +
      ridge('0,360 150,300 300,352 460,296 620,350 780,300 920,352 1000,318 1000,430 0,430', '#33243c', 0.9) +
      /* مدينة */
      cityRow(40, 430, 9, 1.15, '#2e241c') +
      mosque(300, 432, 1.15, '#4e3c2c') +
      mosque(700, 430, 0.9, '#463527') +
      house(180, 434, 1.0, '#4a3826') +
      house(560, 434, 0.9, '#42311f') +
      '<rect x="0" y="430" width="1000" height="170" fill="url(#sGnd)"/>' +
      '<path d="M0 452 q 260 -12 520 6 q 240 16 480 -6 L1000 600 L0 600 z" fill="#4a3b2c"/>' +
      palm(90, 508, 1.3) + palm(880, 500, 1.4) + palm(420, 516, 1.1) +
      '</svg>';
    return '<div class="q-scene a">' + s + '</div>';
  }

  function sughraB() {
    _seed = 173;
    var s = '<svg class="q-svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' + lg('sSky2', [[0, '#04060f'], [0.4, '#0a1226'], [0.75, '#141f3a'], [1, '#1e2a4a']]) + '</defs>' +
      skyRect('sSky2') +
      starField(110, 6, 340) +
      splitMoon(700, 120, 46) +
      ridge('0,430 200,380 400,428 600,376 800,426 1000,384 1000,470 0,470', '#161d30', 0.95) +
      '<path d="M0 470 q 250 -18 500 4 q 250 20 500 -6 L1000 600 L0 600 z" fill="#1a1610"/>' +
      cityRow(120, 520, 7, 0.9, '#0e0d12') +
      mosque(640, 522, 0.8, '#0f0d13') +
      '</svg>';
    return '<div class="q-scene b">' + s + '</div>';
  }

  function kubraA() {
    _seed = 181;
    var s = '<svg class="q-svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
        lg('kSkyA', [[0, '#0a0a14'], [0.4, '#241c28'], [0.7, '#4a332f'], [1, '#6b4636']]) +
        lg('kGndA', [[0, '#3d332a'], [1, '#1a1611']]) +
      '</defs>' +
      skyRect('kSkyA') +
      starField(24, 6, 160) +
      smokePlume(240, 300, 2.2, '#4a4550') +
      smokePlume(520, 280, 2.6, '#514c58') +
      smokePlume(800, 310, 2.0, '#454049') +
      ridge('0,420 200,376 400,418 600,372 800,416 1000,378 1000,460 0,460', '#2a2320', 0.95) +
      '<rect x="0" y="440" width="1000" height="160" fill="url(#kGndA)"/>' +
      cityRow(80, 500, 8, 1.0, '#1a1512') +
      mosque(600, 502, 0.95, '#201914') +
      '<path d="M0 520 q 250 -12 500 6 q 250 14 500 -6 L1000 600 L0 600 z" fill="#2a221a"/>' +
      '</svg>';
    return '<div class="q-scene a">' + s + '</div>';
  }

  function kubraB() {
    _seed = 191;
    var s = '<svg class="q-svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
        lg('kSkyB', [[0, '#05060f'], [0.35, '#141024'], [0.66, '#3a2033'], [1, '#6e3a2c']]) +
        rg('kSun', [[0, '#ffcf8a'], [0.55, '#d9782f'], [1, 'rgba(217,120,47,0)']], '50%', '50%', '50%') +
      '</defs>' +
      skyRect('kSkyB') +
      starField(30, 6, 180) +
      '<circle cx="250" cy="430" r="150" fill="url(#kSun)" opacity=".85"/>' +
      '<path d="M100 430 a 150 150 0 0 1 300 0 z" fill="#f0a94e" opacity=".9"/>' +
      ridge('0,430 200,392 400,428 600,390 800,426 1000,394 1000,470 0,470', '#241a24', 0.96) +
      '<rect x="0" y="440" width="1000" height="160" fill="#241a18"/>' +
      '<path d="M0 470 q 260 -14 520 6 q 240 16 480 -6 L1000 600 L0 600 z" fill="#3a2a22"/>' +
      cityRow(560, 520, 7, 0.9, '#120e10') +
      palm(880, 512, 1.2) +
      '</svg>';
    return '<div class="q-scene b">' + s + '</div>';
  }

  var SUGHRA_AYAT = {
    ilm: {
      ref: 'سورة الأحزاب · الآية ٦٣',
      text: 'يَسْـَٔلُكَ ٱلنَّاسُ عَنِ ٱلسَّاعَةِ ۖ قُلْ إِنَّمَا عِلْمُهَا عِندَ ٱللَّهِ ۚ وَمَا يُدْرِيكَ لَعَلَّ ٱلسَّاعَةَ تَكُونُ قَرِيبًا',
      story: 'الناس بتسأل النبي ﷺ عن الساعة، والجواب: «قل إنما علمها عند الله». العلم بالوقت مش عند مخلوق، وده أول حاجة لازم تتقال في الموضوع.',
      ctx: 'سورة الأحزاب مدنية، والآية رد على أسئلة الناس عن وقت الساعة. مفيش سبب نزول خاص بيها.',
      q: 'علم وقت الساعة عند مين؟',
      opts: ['عند الله وحده', 'عند النبي ﷺ', 'عند العلماء'],
      right: 0,
      why: 'الآية: «قل إنما علمها عند الله».'
    },
    qamar: {
      ref: 'سورة القمر · الآية ١',
      text: 'ٱقْتَرَبَتِ ٱلسَّاعَةُ وَٱنشَقَّ ٱلْقَمَرُ',
      story: '«اقتربت الساعة وانشق القمر» — القمر انشق، وده من العلامات اللي حصلت في عهد النبي ﷺ وطلبها كفار قريش آية.',
      ctx: 'سورة القمر مكية، وأولها ذكر انشقاق القمر. السياق إن الآية بتقرر قرب الساعة ووقوع آية حسية.',
      q: 'إيه الآية اللي ذكرها الله في أول سورة القمر؟',
      opts: ['انشقاق القمر', 'طلوع الشمس من مغربها', 'خروج الدابة'],
      right: 0,
      why: 'الآية: «اقتربت الساعة وانشق القمر».'
    },
    hisab: {
      ref: 'سورة الأنبياء · الآية ١',
      text: 'ٱقْتَرَبَ لِلنَّاسِ حِسَابُهُمْ وَهُمْ فِى غَفْلَةٍۢ مُّعْرِضُونَ',
      story: '«اقترب للناس حسابهم وهم في غفلة معرضون» — الحساب قريب، والناس في غفلة. مش معنى قربه إن حد يعرف وقته.',
      ctx: 'سورة الأنبياء مكية، وفيها سلسلة قصص الأنبياء. الآية افتتاحية، ومفيش سبب نزول خاص بيها.',
      q: 'الناس في الآية وصفهم إيه؟',
      opts: ['في غفلة معرضون', 'مستعدين ومستعجلين', 'خايفين ومحاسبين نفسهم'],
      right: 0,
      why: 'الآية: «اقترب للناس حسابهم وهم في غفلة معرضون».'
    },
    ashrat: {
      ref: 'سورة محمد · الآية ١٨',
      text: 'فَهَلْ يَنظُرُونَ إِلَّا ٱلسَّاعَةَ أَن تَأْتِيَهُم بَغْتَةًۭ ۖ فَقَدْ جَآءَ أَشْرَاطُهَا ۚ فَأَنَّىٰ لَهُمْ إِذَا جَآءَتْهُمْ ذِكْرَىٰهُمْ',
      story: '«فهل ينظرون إلا الساعة أن تأتيهم بغتة فقد جاء أشراطها» — الساعة بتيجي فجأة، وأشراطها يعني علاماتها بدأت تيجي.',
      ctx: 'سورة محمد مدنية، والآية بتحكي إعراض الناس. مفيش سبب نزول خاص بيها.',
      q: 'الساعة بتيجي إزاي حسب الآية؟',
      opts: ['بغتة', 'بعد إعلان قبلها بزمن طويل', 'في يوم معروف للناس'],
      right: 0,
      why: 'الآية: «أن تأتيهم بغتة فقد جاء أشراطها».'
    },
    atiya: {
      ref: 'سورة طه · الآية ١٥',
      text: 'إِنَّ ٱلسَّاعَةَ ءَاتِيَةٌ أَكَادُ أُخْفِيهَا لِتُجْزَىٰ كُلُّ نَفْسٍۭ بِمَا تَسْعَىٰ',
      story: '«إن الساعة آتية أكاد أخفيها لتجزى كل نفس بما تسعى» — الساعة جاية لا محالة، وكل نفس هتاخد جزاء سعيها.',
      ctx: 'سورة طه مكية، والآية في سياق الحديث عن البعث والجزاء. مفيش سبب نزول خاص بيها.',
      q: 'ليه الساعة جاية؟',
      opts: ['لتجزى كل نفس بما تسعى', 'عشان الناس تموت', 'عشان الأرض تتغير'],
      right: 0,
      why: 'الآية: «لتجزى كل نفس بما تسعى».'
    },
    sual: {
      ref: 'سورة النازعات · الآية ٤٢',
      text: 'يَسْـَٔلُونَكَ عَنِ ٱلسَّاعَةِ أَيَّانَ مُرْسَىٰهَا',
      story: '«يسألونك عن الساعة أيان مرساها» — بيسألوك عن وقتها بالظبط. والجواب في الآية اللي بعدها: «فيم أنت من ذكراها» يعني إنت مش مكلّف بالوقت.',
      ctx: 'سورة النازعات مكية، والآية رد على اللي بيسألوا عن وقت الساعة. مفيش سبب نزول خاص بيها.',
      q: 'النبي ﷺ مكلّف يعرف وقت الساعة؟',
      opts: ['لأ، مش من شغله يعرف وقته', 'أيوه، يعرف اليوم والساعة', 'يعرف السنة بس'],
      right: 0,
      why: 'الآية اللي بعدها: «فيم أنت من ذكراها» — يعني ده مش من أمرك.'
    }
  };

  var SUGHRA_ORDER = [
    'بعثة النبي ﷺ',
    'انشقاق القمر',
    'رفع العلم وكثرة الفتن',
    'كثرة القتل والهرج',
    'كثرة النساء وقلّة الرجال',
    'كثرة المال حتى لا يُقبل'
  ];

  var SUGHRA_END = {
    ref: 'سورة الأعراف · الآية ١٨٧',
    text: 'يَسْـَٔلُونَكَ عَنِ ٱلسَّاعَةِ أَيَّانَ مُرْسَىٰهَا ۖ قُلْ إِنَّمَا عِلْمُهَا عِندَ رَبِّى ۖ لَا يُجَلِّيهَا لِوَقْتِهَآ إِلَّا هُوَ ۚ ثَقُلَتْ فِى ٱلسَّمَٰوَٰتِ وَٱلْأَرْضِ ۚ لَا تَأْتِيكُمْ إِلَّا بَغْتَةًۭ ۗ يَسْـَٔلُونَكَ كَأَنَّكَ حَفِىٌّ عَنْهَا ۖ قُلْ إِنَّمَا عِلْمُهَا عِندَ ٱللَّهِ وَلَٰكِنَّ أَكْثَرَ ٱلنَّاسِ لَا يَعْلَمُونَ'
  };

  var SUGHRA_STATIONS = [
    { key: 'ilm',    label: 'علم الساعة', scene: 'a', x: 18, y: 82 },
    { key: 'hisab',  label: 'الحساب',     scene: 'a', x: 46, y: 84 },
    { key: 'ashrat', label: 'الأشراط',    scene: 'a', x: 74, y: 82 },
    { key: 'qamar',  label: 'القمر',      scene: 'b', x: 40, y: 74 },
    { key: 'atiya',  label: 'الجزاء',     scene: 'b', x: 62, y: 70 },
    { key: 'sual',   label: 'السؤال',     scene: 'b', x: 84, y: 78 }
  ];

  STAGES.sughra = {
    id: 'sughra', n: 'العلامات الصغرى', num: 6, ch: 1,
    sub: '٦ آيات، ٧ نجوم',
    art: { a: sughraA, b: sughraB },
    bounds: { a: { x0: 5, x1: 95, y0: 72, y1: 92 }, b: { x0: 5, x1: 95, y0: 62, y1: 92 } },
    start: { a: { x: 6, y: 90 }, b: { x: 6, y: 90 } },
    tipB: 'الليل بقى أطول. امشي ناحية اللفافات وكمّل.',
    stations: SUGHRA_STATIONS, ayat: SUGHRA_AYAT, end: SUGHRA_END, order: SUGHRA_ORDER,
    endNote: 'وقت الساعة عند الله وحده، واللي مطلوب مننا الاستعداد مش التوقّع. والعلامات الصغرى اللي في الترتيب فوق كلها ثابتة في الصحيحين.',
    next: 'علامات الساعة الكبرى'
  };

  var KUBRA_AYAT = {
    dukhan: {
      ref: 'سورة الدخان · الآية ١٠',
      text: 'فَٱرْتَقِبْ يَوْمَ تَأْتِى ٱلسَّمَآءُ بِدُخَانٍۢ مُّبِينٍۢ',
      story: '«فارتقب يوم تأتي السماء بدخان مبين» — من العلامات الكبرى دخان يغطي السما ويراه الناس.',
      ctx: 'سورة الدخان مكية، والآية من العلامات الكبرى. مفيش سبب نزول خاص بيها.',
      q: 'من العلامات الكبرى إيه اللي في الآية؟',
      opts: ['دخان في السماء', 'مطر من نار', 'ظلام تلات أيام'],
      right: 0,
      why: 'الآية: «يوم تأتي السماء بدخان مبين».'
    },
    dabba: {
      ref: 'سورة النمل · الآية ٨٢',
      text: 'وَإِذَا وَقَعَ ٱلْقَوْلُ عَلَيْهِمْ أَخْرَجْنَا لَهُمْ دَآبَّةًۭ مِّنَ ٱلْأَرْضِ تُكَلِّمُهُمْ أَنَّ ٱلنَّاسَ كَانُوا۟ بِـَٔايَٰتِنَا لَا يُوقِنُونَ',
      story: '«وإذا وقع القول عليهم أخرجنا لهم دابة من الأرض تكلمهم» — دابة تخرج من الأرض وتكلم الناس، وده من علامات الساعة الكبرى.',
      ctx: 'سورة النمل مكية، والآية من آيات الساعة. مفيش سبب نزول خاص بيها.',
      q: 'الآية بتقول إن ربنا هيخرج إيه من الأرض؟',
      opts: ['دابة تكلم الناس', 'نار', 'ريح'],
      right: 0,
      why: 'الآية: «أخرجنا لهم دابة من الأرض تكلمهم».'
    },
    yajuj: {
      ref: 'سورة الأنبياء · الآية ٩٦',
      text: 'حَتَّىٰٓ إِذَا فُتِحَتْ يَأْجُوجُ وَمَأْجُوجُ وَهُم مِّن كُلِّ حَدَبٍۢ يَنسِلُونَ',
      story: '«حتى إذا فتحت يأجوج ومأجوج وهم من كل حدب ينسلون» — يأجوج ومأجوج يطلعوا من كل مكان مرتفع، وده من علامات الساعة.',
      ctx: 'سورة الأنبياء مكية، والآية في سياق أحداث آخر الزمان. مفيش سبب نزول خاص بيها.',
      q: 'يأجوج ومأجوج بيطلعوا من فين؟',
      opts: ['من كل حدب', 'من البحر', 'من تحت الأرض'],
      right: 0,
      why: 'الآية: «وهم من كل حدب ينسلون».'
    },
    shams: {
      ref: 'سورة الأنعام · الآية ١٥٨',
      text: 'هَلْ يَنظُرُونَ إِلَّآ أَن تَأْتِيَهُمُ ٱلْمَلَٰٓئِكَةُ أَوْ يَأْتِىَ رَبُّكَ أَوْ يَأْتِىَ بَعْضُ ءَايَٰتِ رَبِّكَ ۗ يَوْمَ يَأْتِى بَعْضُ ءَايَٰتِ رَبِّكَ لَا يَنفَعُ نَفْسًا إِيمَٰنُهَا لَمْ تَكُنْ ءَامَنَتْ مِن قَبْلُ أَوْ كَسَبَتْ فِىٓ إِيمَٰنِهَا خَيْرًۭا ۗ قُلِ ٱنتَظِرُوٓا۟ إِنَّا مُنتَظِرُونَ',
      story: '«يوم يأتي بعض آيات ربك لا ينفع نفسًا إيمانها» — لما تيجي الآيات الكبيرة، الإيمان بعدها مش هينفع اللي كان كافر. وطلوع الشمس من مغربها من أوضح الآيات دي.',
      ctx: 'سورة الأنعام مكية، والآية بتحكي إن باب التوبة بيتقفل عند نزول الآيات الكبرى. مفيش سبب نزول خاص بيها.',
      q: 'لما تيجي بعض آيات الرب، الإيمان بينفع؟',
      opts: ['لا ينفع نفسًا إيمانها لو كانت كافرة قبلها', 'ينفع عادي', 'ينفع بس لو صام'],
      right: 0,
      why: 'الآية: «يوم يأتي بعض آيات ربك لا ينفع نفسًا إيمانها».'
    },
    isa: {
      ref: 'سورة الزخرف · الآية ٦١',
      text: 'وَإِنَّهُۥ لَعِلْمٌۭ لِّلسَّاعَةِ فَلَا تَمْتَرُنَّ بِهَا وَٱتَّبِعُونِ ۚ هَٰذَا صِرَٰطٌۭ مُّسْتَقِيمٌۭ',
      story: '«وإنه لعلم للساعة فلا تمترن بها واتبعون هذا صراط مستقيم» — عيسى عليه السلام علامة من علامات الساعة، والآية بتأمر باتباع الصراط المستقيم.',
      ctx: 'سورة الزخرف مكية، والآية في سياق ذكر عيسى. مفيش سبب نزول خاص بيها.',
      q: 'الآية بتقول عن عيسى عليه السلام إيه؟',
      opts: ['إنه علم للساعة', 'إنه آخر الأنبياء', 'إنه ملك'],
      right: 0,
      why: 'الآية: «وإنه لعلم للساعة فلا تمترن بها».'
    },
    nafkh: {
      ref: 'سورة الزمر · الآية ٦٨',
      text: 'وَنُفِخَ فِى ٱلصُّورِ فَصَعِقَ مَن فِى ٱلسَّمَٰوَٰتِ وَمَن فِى ٱلْأَرْضِ إِلَّا مَن شَآءَ ٱللَّهُ ۖ ثُمَّ نُفِخَ فِيهِ أُخْرَىٰ فَإِذَا هُمْ قِيَامٌۭ يَنظُرُونَ',
      story: '«ونفخ في الصور فصعق من في السماوات ومن في الأرض إلا من شاء الله» — النفخ في الصور، وده أول ما يبدأ بيه أمر الساعة.',
      ctx: 'سورة الزمر مكية، والآية بتحكي النفخ في الصور. مفيش سبب نزول خاص بيها.',
      q: 'إيه اللي يحصل وقت النفخ في الصور؟',
      opts: ['يصعق من في السماوات والأرض إلا من شاء الله', 'تطلع الشمس', 'تفتح أبواب الجنة'],
      right: 0,
      why: 'الآية: «ونفخ في الصور فصعق من في السماوات ومن في الأرض».'
    }
  };

  var KUBRA_ORDER = [
    'خروج الدجال',
    'نزول عيسى عليه السلام',
    'خروج يأجوج ومأجوج',
    'طلوع الشمس من مغربها',
    'خروج الدابة',
    'النفخ في الصور'
  ];

  var KUBRA_END = {
    ref: 'سورة الأنبياء · الآية ٩٧',
    text: 'وَٱقْتَرَبَ ٱلْوَعْدُ ٱلْحَقُّ فَإِذَا هِىَ شَٰخِصَةٌ أَبْصَٰرُ ٱلَّذِينَ كَفَرُوا۟ يَٰوَيْلَنَا قَدْ كُنَّا فِى غَفْلَةٍۢ مِّنْ هَٰذَا بَلْ كُنَّا ظَٰلِمِينَ'
  };

  var KUBRA_STATIONS = [
    { key: 'dukhan', label: 'الدخان',  scene: 'a', x: 18, y: 82 },
    { key: 'dabba',  label: 'الدابة',  scene: 'a', x: 46, y: 84 },
    { key: 'yajuj',  label: 'يأجوج',   scene: 'a', x: 74, y: 82 },
    { key: 'shams',  label: 'المغرب',  scene: 'b', x: 38, y: 76 },
    { key: 'isa',    label: 'عيسى',    scene: 'b', x: 62, y: 70 },
    { key: 'nafkh',  label: 'الصور',   scene: 'b', x: 86, y: 78 }
  ];

  STAGES.kubra = {
    id: 'kubra', n: 'علامات الساعة الكبرى', num: 7, ch: 2,
    sub: '٦ آيات، ٧ نجوم',
    art: { a: kubraA, b: kubraB },
    bounds: { a: { x0: 5, x1: 95, y0: 72, y1: 92 }, b: { x0: 5, x1: 95, y0: 64, y1: 92 } },
    start: { a: { x: 6, y: 90 }, b: { x: 6, y: 90 } },
    tipB: 'الشمس بقت على الأفق. امشي وكمّل جمع الآيات.',
    stations: KUBRA_STATIONS, ayat: KUBRA_AYAT, end: KUBRA_END, order: KUBRA_ORDER,
    endNote: 'الآيات الكبرى كلها من القرآن والسنة الصحيحة، وترتيبها في الامتحان هو الترتيب المشهور عند أهل العلم، والله أعلم بوقتها.',
    next: 'يوم القيامة'
  };

  /* ============================================================
     المرحلة ٨ و٩ — يوم القيامة والجنة والنار
     ============================================================ */
  function cracks(y, n, seedAdd) {
    var out = '';
    for (var i = 0; i < n; i++) {
      var x = 60 + i * (880 / n) + (seedAdd % 17);
      out += '<path d="M' + x + ' ' + y + ' l -18 26 l 24 20 l -14 30" stroke="#120d0a" stroke-width="3" fill="none" opacity=".8"/>';
    }
    return out;
  }
  function scaleOfDeeds(x, y, s) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<path d="M0 -60 L0 40" stroke="#e9c46a" stroke-width="4"/>' +
      '<path d="M-60 -50 L60 -50" stroke="#e9c46a" stroke-width="4"/>' +
      '<path d="M-60 -50 L-96 -4 M-60 -50 L-24 -4" stroke="#e9c46a" stroke-width="2" opacity=".8"/>' +
      '<path d="M60 -50 L24 -4 M60 -50 L96 -4" stroke="#e9c46a" stroke-width="2" opacity=".8"/>' +
      '<path d="M-100 0 a 40 22 0 0 0 80 0 z" fill="#d9b25f" opacity=".85"/>' +
      '<path d="M20 0 a 40 22 0 0 0 80 0 z" fill="#d9b25f" opacity=".85"/>' +
      '<circle cx="0" cy="-66" r="8" fill="#f4d98b"/>' +
      '</g>';
  }

  function qiyamaA() {
    _seed = 199;
    var s = '<svg class="q-svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
        lg('qSky', [[0, '#0a0712'], [0.4, '#241428'], [0.72, '#4a2233'], [1, '#7a3a33']]) +
        rg('qLight', [[0, 'rgba(255,220,150,.55)'], [1, 'rgba(255,220,150,0)']], '50%', '50%', '50%') +
        lg('qGnd', [[0, '#3a2a22'], [1, '#140e0a']]) +
      '</defs>' +
      skyRect('qSky') +
      starField(30, 6, 200) +
      '<ellipse cx="500" cy="120" rx="360" ry="120" fill="url(#qLight)" opacity=".7"/>' +
      '<path d="M120 90 q 120 60 240 10 q 140 -60 260 10 q 120 60 240 -10" stroke="#f6d79a" stroke-width="3" fill="none" opacity=".55"/>' +
      ridge('0,400 180,340 360,396 540,336 720,394 900,344 1000,392 1000,470 0,470', '#2a1a1e', 0.95) +
      '<rect x="0" y="430" width="1000" height="170" fill="url(#qGnd)"/>' +
      '<path d="M0 450 q 250 -16 500 6 q 250 20 500 -8 L1000 600 L0 600 z" fill="#2e211a"/>' +
      cracks(500, 7, 3) +
      '<g opacity=".8">' + smoke(220, 520, 1.2, '#5a4a44') + smoke(760, 540, 1.0, '#5a4a44') + '</g>' +
      '</svg>';
    return '<div class="q-scene a">' + s + '</div>';
  }

  function qiyamaB() {
    _seed = 211;
    var s = '<svg class="q-svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
        lg('qSky2', [[0, '#05060e'], [0.45, '#101426'], [1, '#1c2036']]) +
        rg('qHalo', [[0, 'rgba(233,196,106,.30)'], [1, 'rgba(233,196,106,0)']], '50%', '50%', '50%') +
      '</defs>' +
      skyRect('qSky2') +
      starField(80, 6, 300) +
      '<circle cx="500" cy="300" r="300" fill="url(#qHalo)"/>' +
      scaleOfDeeds(500, 300, 1.9) +
      '<path d="M0 520 q 250 -22 500 4 q 250 22 500 -6 L1000 600 L0 600 z" fill="#0e0c12"/>' +
      '<g opacity=".5">' +
        '<path d="M60 520 q 40 -30 80 0" stroke="#1a1622" stroke-width="4" fill="none"/>' +
        '<path d="M860 522 q 40 -30 80 0" stroke="#1a1622" stroke-width="4" fill="none"/>' +
      '</g>' +
      '</svg>';
    return '<div class="q-scene b">' + s + '</div>';
  }

  function jannaA() {
    _seed = 223;
    var s = '<svg class="q-svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
        lg('jSky', [[0, '#0b1a2e'], [0.35, '#173a4a'], [0.62, '#2b6a5c'], [1, '#5aa06a']]) +
        lg('jRiver', [[0, '#7fd6c8'], [0.5, '#3f9fa8'], [1, '#1f6a7a']]) +
        lg('jGrass', [[0, '#3f8a52'], [1, '#1c4a2c']]) +
        rg('jGlow', [[0, 'rgba(255,233,176,.45)'], [1, 'rgba(255,233,176,0)']], '50%', '50%', '50%') +
      '</defs>' +
      skyRect('jSky') +
      starField(40, 6, 180) +
      '<ellipse cx="500" cy="360" rx="260" ry="150" fill="url(#jGlow)" opacity=".5"/>' +
      ridge('0,380 160,320 320,376 480,318 640,374 800,322 960,376 1000,340 1000,440 0,440', '#22513a', 0.9) +
      '<path d="M0 400 q 250 -20 500 4 q 250 24 500 -6 L1000 600 L0 600 z" fill="url(#jGrass)"/>' +
      waterBand(470, 70, 'jRiver', true) +
      '<path d="M0 520 q 260 -16 520 6 q 240 18 480 -6 L1000 600 L0 600 z" fill="#2f6b3f"/>' +
      tree(140, 520, 1.5) + tree(300, 508, 1.2) + tree(700, 512, 1.4) + tree(880, 522, 1.1) +
      palm(430, 528, 1.2) + palm(590, 520, 1.1) +
      gate(500, 420, 1.2, '#ffe1a0') +
      '</svg>';
    return '<div class="q-scene a">' + s + '</div>';
  }

  function jannaB() {
    _seed = 233;
    var s = '<svg class="q-svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
        lg('nSky', [[0, '#0a0508'], [0.45, '#2a1010'], [1, '#5a1e12']]) +
        lg('nGnd', [[0, '#3a1a10'], [1, '#140806']]) +
      '</defs>' +
      skyRect('nSky') +
      '<g opacity=".35">' + smokePlume(240, 300, 2.0, '#3a2020') + smokePlume(720, 280, 2.2, '#3a2020') + '</g>' +
      ridge('0,420 200,380 400,416 600,378 800,414 1000,382 1000,470 0,470', '#24100c', 0.95) +
      '<rect x="0" y="430" width="1000" height="170" fill="url(#nGnd)"/>' +
      flames(240, 540, 2.2) + flames(520, 552, 2.6) + flames(790, 544, 2.1) +
      '<path d="M0 540 q 250 -14 500 6 q 250 16 500 -6 L1000 600 L0 600 z" fill="#2a1008"/>' +
      '</svg>';
    return '<div class="q-scene b">' + s + '</div>';
  }

  var QIYAMA_AYAT = {
    zalzala: {
      ref: 'سورة الزلزلة · الآية ١',
      text: 'إِذَا زُلْزِلَتِ ٱلْأَرْضُ زِلْزَالَهَا',
      story: '«إذا زلزلت الأرض زلزالها» — أول مشهد في يوم القيامة: الأرض بتتزلزل زلزالها العظيم.',
      ctx: 'سورة الزلزلة مدنية (وفيها خلاف)، وكلها عن يوم القيامة. مفيش سبب نزول خاص بالآية.',
      q: 'أول حاجة بتحصل في السورة إيه؟',
      opts: ['زلزلة الأرض', 'نزول المطر', 'طلوع الشمس'],
      right: 0,
      why: 'الآية: «إذا زلزلت الأرض زلزالها».'
    },
    khasf: {
      ref: 'سورة القيامة · الآية ٨',
      text: 'وَخَسَفَ ٱلْقَمَرُ',
      story: '«وخسف القمر» — القمر بيخسف نوره، وفي الآية اللي قبلها «فإذا برق البصر»، وبعدها «وجمع الشمس والقمر» (٩).',
      ctx: 'سورة القيامة مكية، وبدايتها مشاهد يوم القيامة. مفيش سبب نزول خاص بالآية.',
      q: 'القمر بيحصل له إيه؟',
      opts: ['بيخسف نوره', 'بيتشق نصين', 'بينزل للأرض'],
      right: 0,
      why: 'الآية: «وخسف القمر».'
    },
    inshaq: {
      ref: 'سورة الرحمن · الآية ٣٧',
      text: 'فَإِذَا ٱنشَقَّتِ ٱلسَّمَآءُ فَكَانَتْ وَرْدَةًۭ كَٱلدِّهَانِ',
      story: '«فإذا انشقت السماء فكانت وردة كالدهان» — السماء بتتشقق وتبقى بلون زي الدهان الذايب.',
      ctx: 'سورة الرحمن مكية، والآية من مشاهد القيامة. مفيش سبب نزول خاص بيها.',
      q: 'السماء بتبقى زي إيه؟',
      opts: ['وردة كالدهان', 'ماء صافي', 'حديدة'],
      right: 0,
      why: 'الآية: «فكانت وردة كالدهان».'
    },
    ansab: {
      ref: 'سورة المؤمنون · الآية ١٠١',
      text: 'فَإِذَا نُفِخَ فِى ٱلصُّورِ فَلَآ أَنسَابَ بَيْنَهُمْ يَوْمَئِذٍۢ وَلَا يَتَسَآءَلُونَ',
      story: '«فإذا نفخ في الصور فلا أنساب بينهم يومئذ ولا يتساءلون» — النسب بيروح، ومحدش بيسأل حد. كل واحد مشغول بنفسه.',
      ctx: 'سورة المؤمنون مكية، والآية في مشاهد القيامة. مفيش سبب نزول خاص بيها.',
      q: 'يوم القيامة الأنساب بتنفع؟',
      opts: ['لا أنساب بينهم ولا يتساءلون', 'بتنفع لو كانوا أقارب', 'بتنفع للأنبياء بس'],
      right: 0,
      why: 'الآية: «فلا أنساب بينهم يومئذ ولا يتساءلون».'
    },
    mizan: {
      ref: 'سورة الأنبياء · الآية ٤٧',
      text: 'وَنَضَعُ ٱلْمَوَٰزِينَ ٱلْقِسْطَ لِيَوْمِ ٱلْقِيَٰمَةِ فَلَا تُظْلَمُ نَفْسٌۭ شَيْـًۭٔا ۖ وَإِن كَانَ مِثْقَالَ حَبَّةٍۢ مِّنْ خَرْدَلٍ أَتَيْنَا بِهَا ۗ وَكَفَىٰ بِنَا حَٰسِبِينَ',
      story: '«ونضع الموازين القسط ليوم القيامة فلا تظلم نفس شيئًا» — الميزان بالعدل، ومفيش ظلم ولا مثقال حبة يتساب.',
      ctx: 'سورة الأنبياء مكية، والآية عن العدل يوم القيامة. مفيش سبب نزول خاص بيها.',
      q: 'ربنا بيحط إيه يوم القيامة؟',
      opts: ['الموازين القسط', 'الجبال', 'الأنهار'],
      right: 0,
      why: 'الآية: «ونضع الموازين القسط ليوم القيامة».'
    },
    wird: {
      ref: 'سورة مريم · الآية ٧١',
      text: 'وَإِن مِّنكُمْ إِلَّا وَارِدُهَا ۚ كَانَ عَلَىٰ رَبِّكَ حَتْمًۭا مَّقْضِيًّۭا',
      story: '«وإن منكم إلا واردها كان على ربك حتمًا مقضيًّا» — كل واحد وارد على النار (المرور على الصراط)، وده أمر مقضي. وبعدها ربنا بينجي اللي اتقوا (٧٢).',
      ctx: 'سورة مريم مكية، والآية في سياق حساب القيامة. مفيش سبب نزول خاص بيها.',
      q: 'الورود على النار إيه حكمه؟',
      opts: ['حتمًا مقضيًّا على كل واحد', 'للناس اللي غلطوا بس', 'للكفار بس'],
      right: 0,
      why: 'الآية: «وإن منكم إلا واردها كان على ربك حتمًا مقضيًّا».'
    }
  };

  var QIYAMA_ORDER = [
    'زلزلة الأرض',
    'خسف القمر وجمع الشمس والقمر',
    'انشقاق السماء',
    'النفخ في الصور',
    'وضع الموازين القسط',
    'الورود على النار ثم النجاة للمتقين'
  ];

  var QIYAMA_END = {
    ref: 'سورة القارعة · الآية ٦',
    text: 'فَأَمَّا مَن ثَقُلَتْ مَوَٰزِينُهُۥ'
  };

  var QIYAMA_STATIONS = [
    { key: 'zalzala', label: 'الزلزلة', scene: 'a', x: 18, y: 82 },
    { key: 'khasf',   label: 'خسف القمر', scene: 'a', x: 46, y: 84 },
    { key: 'inshaq',  label: 'انشقاق السماء', scene: 'a', x: 74, y: 82 },
    { key: 'ansab',   label: 'الأنساب', scene: 'b', x: 40, y: 76 },
    { key: 'mizan',   label: 'الميزان', scene: 'b', x: 64, y: 70 },
    { key: 'wird',    label: 'الورود',  scene: 'b', x: 86, y: 78 }
  ];

  STAGES.qiyama = {
    id: 'qiyama', n: 'يوم القيامة', num: 8, ch: 2,
    sub: '٦ آيات، ٧ نجوم',
    art: { a: qiyamaA, b: qiyamaB },
    bounds: { a: { x0: 5, x1: 95, y0: 72, y1: 92 }, b: { x0: 5, x1: 95, y0: 62, y1: 92 } },
    start: { a: { x: 6, y: 90 }, b: { x: 6, y: 90 } },
    tipB: 'دخلت مشهد الميزان. امشي ناحية اللفافات وكمّل.',
    stations: QIYAMA_STATIONS, ayat: QIYAMA_AYAT, end: QIYAMA_END, order: QIYAMA_ORDER,
    endNote: 'المشاهد دي كلها من القرآن نفسه، والتفاصيل اللي مش في القرآن سكتنا عنها بدل ما نألفها.',
    next: 'الجنة والنار'
  };

  var JANNA_AYAT = {
    wasf: {
      ref: 'سورة محمد · الآية ١٥',
      text: 'مَّثَلُ ٱلْجَنَّةِ ٱلَّتِى وُعِدَ ٱلْمُتَّقُونَ ۖ فِيهَآ أَنْهَٰرٌۭ مِّن مَّآءٍ غَيْرِ ءَاسِنٍۢ وَأَنْهَٰرٌۭ مِّن لَّبَنٍۢ لَّمْ يَتَغَيَّرْ طَعْمُهُۥ وَأَنْهَٰرٌۭ مِّنْ خَمْرٍۢ لَّذَّةٍۢ لِّلشَّٰرِبِينَ وَأَنْهَٰرٌۭ مِّنْ عَسَلٍۢ مُّصَفًّۭى ۖ وَلَهُمْ فِيهَا مِن كُلِّ ٱلثَّمَرَٰتِ وَمَغْفِرَةٌۭ مِّن رَّبِّهِمْ ۖ كَمَنْ هُوَ خَٰلِدٌۭ فِى ٱلنَّارِ وَسُقُوا۟ مَآءً حَمِيمًۭا فَقَطَّعَ أَمْعَآءَهُمْ',
      story: '«مثل الجنة التي وعد المتقون فيها أنهار من ماء غير آسن وأنهار من لبن لم يتغير طعمه وأنهار من خمر لذة للشاربين وأنهار من عسل مصفى» — وصف الجنة بأنهارها الأربعة.',
      ctx: 'سورة محمد مدنية، والآية بتوصف الجنة. مفيش سبب نزول خاص بيها.',
      q: 'أنهار الجنة فيها إيه؟',
      opts: ['ماء ولبن وخمر وعسل', 'ماء وملح بس', 'لبن وعسل بس'],
      right: 0,
      why: 'الآية: «أنهار من ماء غير آسن وأنهار من لبن لم يتغير طعمه...».'
    },
    ard: {
      ref: 'سورة آل عمران · الآية ١٣٣',
      text: 'وَسَارِعُوٓا۟ إِلَىٰ مَغْفِرَةٍۢ مِّن رَّبِّكُمْ وَجَنَّةٍ عَرْضُهَا ٱلسَّمَٰوَٰتُ وَٱلْأَرْضُ أُعِدَّتْ لِلْمُتَّقِينَ',
      story: '«وسارعوا إلى مغفرة من ربكم وجنة عرضها السماوات والأرض أعدت للمتقين» — الجنة عرضها واسع، ومجهزة للي بيتقوا.',
      ctx: 'سورة آل عمران مدنية، والآية دعوة للمسارعة في الخير. مفيش سبب نزول خاص بيها.',
      q: 'عرض الجنة قد إيه؟',
      opts: ['عرضها السماوات والأرض', 'عرضها ميل في ميل', 'مفيش وصف'],
      right: 0,
      why: 'الآية: «جنة عرضها السماوات والأرض».'
    },
    jannatan: {
      ref: 'سورة الرحمن · الآية ٤٦',
      text: 'وَلِمَنْ خَافَ مَقَامَ رَبِّهِۦ جَنَّتَانِ',
      story: '«ولمن خاف مقام ربه جنتان» — اللي خاف مقام ربه له جنتان.',
      ctx: 'سورة الرحمن مكية، والآية في وصف جزاء المتقين. مفيش سبب نزول خاص بيها.',
      q: 'اللي خاف مقام ربه له إيه؟',
      opts: ['جنتان', 'جنة واحدة', 'أجر في الدنيا بس'],
      right: 0,
      why: 'الآية: «ولمن خاف مقام ربه جنتان».'
    },
    nar: {
      ref: 'سورة النساء · الآية ٥٦',
      text: 'إِنَّ ٱلَّذِينَ كَفَرُوا۟ بِـَٔايَٰتِنَا سَوْفَ نُصْلِيهِمْ نَارًۭا كُلَّمَا نَضِجَتْ جُلُودُهُم بَدَّلْنَٰهُمْ جُلُودًا غَيْرَهَا لِيَذُوقُوا۟ ٱلْعَذَابَ ۗ إِنَّ ٱللَّهَ كَانَ عَزِيزًا حَكِيمًۭا',
      story: '«إن الذين كفروا بآياتنا سوف نصليهم نارًا كلما نضجت جلودهم بدلناهم جلودًا غيرها ليذوقوا العذاب» — العذاب مستمر، والجلود بتتبدل عشان يفضلوا يحسوا.',
      ctx: 'سورة النساء مدنية، والآية في جزاء الكفر. مفيش سبب نزول خاص بيها.',
      q: 'لما الجلود تنضج، بيحصل إيه؟',
      opts: ['بتتبدل جلود غيرها', 'بيخلص العذاب', 'بيدخلوا الجنة'],
      right: 0,
      why: 'الآية: «كلما نضجت جلودهم بدلناهم جلودًا غيرها».'
    },
    wahd: {
      ref: 'سورة التوبة · الآية ٧٢',
      text: 'وَعَدَ ٱللَّهُ ٱلْمُؤْمِنِينَ وَٱلْمُؤْمِنَٰتِ جَنَّٰتٍۢ تَجْرِى مِن تَحْتِهَا ٱلْأَنْهَٰرُ خَٰلِدِينَ فِيهَا وَمَسَٰكِنَ طَيِّبَةًۭ فِى جَنَّٰتِ عَدْنٍۢ ۚ وَرِضْوَٰنٌۭ مِّنَ ٱللَّهِ أَكْبَرُ ۚ ذَٰلِكَ هُوَ ٱلْفَوْزُ ٱلْعَظِيمُ',
      story: '«وعد الله المؤمنين والمؤمنات جنات تجري من تحتها الأنهار خالدين فيها ومساكن طيبة في جنات عدن» — وعد من الله، والوعد من الله حق.',
      ctx: 'سورة التوبة مدنية، والآية في وعد الله للمؤمنين. مفيش سبب نزول خاص بيها.',
      q: 'ربنا وعد المؤمنين بإيه؟',
      opts: ['جنات تجري من تحتها الأنهار', 'مال في الدنيا', 'ملك في الأرض'],
      right: 0,
      why: 'الآية: «وعد الله المؤمنين والمؤمنات جنات تجري من تحتها الأنهار».'
    },
    dukhul: {
      ref: 'سورة الزمر · الآية ٧٣',
      text: 'وَسِيقَ ٱلَّذِينَ ٱتَّقَوْا۟ رَبَّهُمْ إِلَى ٱلْجَنَّةِ زُمَرًا ۖ حَتَّىٰٓ إِذَا جَآءُوهَا وَفُتِحَتْ أَبْوَٰبُهَا وَقَالَ لَهُمْ خَزَنَتُهَا سَلَٰمٌ عَلَيْكُمْ طِبْتُمْ فَٱدْخُلُوهَا خَٰلِدِينَ',
      story: '«وسيق الذين اتقوا ربهم إلى الجنة زمرًا حتى إذا جاءوها وفتحت أبوابها وقال لهم خزنتها سلام عليكم طبتم فادخلوها خالدين» — دخول الجنة بأفواج، وأبوابها مفتوحة، والتحية سلام.',
      ctx: 'سورة الزمر مكية، والآية في مشهد دخول الجنة. مفيش سبب نزول خاص بيها.',
      q: 'أهل الجنة بيتقال لهم إيه عند الباب؟',
      opts: ['سلام عليكم طبتم فادخلوها خالدين', 'استنوا شوية', 'ادخلوا من غير سلام'],
      right: 0,
      why: 'الآية: «سلام عليكم طبتم فادخلوها خالدين».'
    }
  };

  var JANNA_ORDER = [
    'المؤمنون يسارعون إلى مغفرة الله',
    'ربنا يعد الجنة للمتقين',
    'أهل التقوى يُساقون إلى الجنة زمرًا',
    'تفتح أبواب الجنة وتُقال لهم: سلام عليكم',
    'أهل الكفر يدخلون النار',
    'الحمد لله الذي صدق وعده'
  ];

  var JANNA_END = {
    ref: 'سورة الزمر · الآية ٧٤',
    text: 'وَقَالُوا۟ ٱلْحَمْدُ لِلَّهِ ٱلَّذِى صَدَقَنَا وَعْدَهُۥ وَأَوْرَثَنَا ٱلْأَرْضَ نَتَبَوَّأُ مِنَ ٱلْجَنَّةِ حَيْثُ نَشَآءُ ۖ فَنِعْمَ أَجْرُ ٱلْعَٰمِلِينَ'
  };

  var JANNA_STATIONS = [
    { key: 'wasf',    label: 'أنهار الجنة', scene: 'a', x: 18, y: 82 },
    { key: 'ard',     label: 'عرضها',       scene: 'a', x: 46, y: 84 },
    { key: 'jannatan', label: 'جنتان',      scene: 'a', x: 74, y: 82 },
    { key: 'nar',     label: 'النار',       scene: 'b', x: 40, y: 76 },
    { key: 'wahd',    label: 'الوعد',       scene: 'b', x: 64, y: 70 },
    { key: 'dukhul',  label: 'الدخول',      scene: 'b', x: 86, y: 78 }
  ];

  STAGES.janna = {
    id: 'janna', n: 'الجنة والنار', num: 9, ch: 2,
    sub: '٦ آيات، ٧ نجوم',
    art: { a: jannaA, b: jannaB },
    bounds: { a: { x0: 5, x1: 95, y0: 72, y1: 92 }, b: { x0: 5, x1: 95, y0: 64, y1: 92 } },
    start: { a: { x: 6, y: 90 }, b: { x: 6, y: 90 } },
    tipB: 'المشهد اتغير. كمّل جمع الآيات لحد الآخر.',
    stations: JANNA_STATIONS, ayat: JANNA_AYAT, end: JANNA_END, order: JANNA_ORDER,
    endNote: 'الجنة والنار اتصفوا باللي جاء في القرآن بس، ومن غير أي رسم للغيب. المراحل التسعة كده خلصت.',
    next: 'المراحل الجديدة'
  };

  /* ---------- شاشة الرحلة ---------- */
  var CHAPTERS = [
    { t: 'أحداث حصلت', s: 'قصص الأنبياء وأصحاب الأخبار', ids: ['nuh', 'musa', 'yusuf', 'kahf', 'fil'] },
    { t: 'بتحصل دلوقتي', s: 'علامات الساعة الصغرى', ids: ['sughra'] },
    { t: 'هتحصل', s: 'العلامات الكبرى والآخرة', ids: ['kubra', 'qiyama', 'janna'] }
  ];
  var NAMES = {
    nuh: 'سفينة نوح', musa: 'موسى وفرعون', yusuf: 'يوسف', kahf: 'أصحاب الكهف', fil: 'أصحاب الفيل',
    sughra: 'العلامات الصغرى', kubra: 'علامات الساعة الكبرى', qiyama: 'يوم القيامة', janna: 'الجنة والنار'
  };

  function renderJourney() {
    var n = 0, html = '', live = [];
    html += '<div class="q-journey">' +
      '<span class="q-eyebrow"><span class="dot"></span> لعبة تعليمية · القرآن والأحداث</span>' +
      '<h1>رحلة الآيات</h1>' +
      '<p class="q-lead">تمشي في عالم، وتجمع آيات، وكل آية بتفتح قصتها وسؤالها. الأحداث اللي حصلت، واللي بتحصل دلوقتي، واللي هتحصل — كلها من القرآن والسنة الصحيحة، ومن غير أي رسم للأنبياء أو الصحابة.</p>' +
      '<div class="q-chapters">';
    CHAPTERS.forEach(function (c) {
      html += '<div class="q-ch"><h3>' + c.t + '</h3><p class="q-ch-sub">' + c.s + '</p>';
      c.ids.forEach(function (id) {
        n++;
        var st = STAGES[id];
        var stars = SAVE.stars[id] || 0;
        var done = SAVE.done[id];
        var stTxt = done ? '★'.repeat(stars) : '';
        var nm = st ? st.n : (NAMES[id] || id);
        if (st) {
          live.push(nm);
          html += '<button type="button" class="q-node live" data-id="' + id + '">' +
            '<span class="q-dot">' + ar(n) + '</span>' +
            '<span><span class="q-nm">' + nm + '</span><span class="q-ns">' + st.sub + '</span></span>' +
            '<span class="q-st">' + stTxt + '</span></button>';
        } else {
          html += '<div class="q-node lock"><span class="q-dot">' + ar(n) + '</span>' +
            '<span><span class="q-nm">' + nm + '</span><span class="q-ns">قريبًا</span></span></div>';
        }
      });
      html += '</div>';
    });
    html += '</div>' +
      '<p class="q-foot"><b>المراحل الجاهزة للتجربة:</b> ' + live.join('، ') + '. ' +
      'كل مرحلة ٦ آيات وأسئلة وامتحان ترتيب أحداث. الآيات بنص المصحف (رسم عثماني)، والقصص من القرآن نفسه، وكل معلومة اتظبطت على مصدرين قبل ما تدخل اللعبة.</p>' +
      '</div>';
    app.className = 'q-app is-journey';
    app.innerHTML = html;
    app.querySelectorAll('.q-node.live').forEach(function (b) {
      b.addEventListener('click', function () { startStage(b.getAttribute('data-id')); });
    });
  }

  /* ---------- حالة المرحلة ---------- */
  var CUR = null;
  var ST = { i: 0, scene: 'a', hx: 7, hy: 87, tx: 7, ty: 87, locked: false, wrong: 0, stars: 0, busy: false };
  var worldEl = null, heroEl = null, rafId = 0, lastTs = 0, keys = {};

  function hudHTML() {
    return '<aside class="q-side">' +
        '<span class="q-eyebrow"><span class="dot"></span> المرحلة ' + ar(CUR.num) + '</span>' +
        '<h2>' + CUR.n + '</h2>' +
        '<p class="q-side-sub">' + CUR.stations.length + ' آيات، ' + CUR.stations.length + ' أسئلة، وامتحان ترتيب</p>' +
        '<div class="q-side-meter"><div class="q-pips" id="qPips"></div>' +
          '<span class="q-stars" id="qStars">★ <b>' + ar(ST.stars) + '</b></span></div>' +
        '<p class="q-side-obj">هدفك دلوقتي: <b id="qObj">' + CUR.stations[0].label + '</b></p>' +
        '<p class="q-side-tip" id="qSideTip">دوس على الأرض عشان تمشي ناحية اللفافة اللي بتنوّر، أو استخدم الأسهم.</p>' +
      '</aside>';
  }

  function worldHTML() {
    var scrolls = CUR.stations.map(function (s, i) {
      return '<button type="button" class="q-scroll' + (s.scene === 'a' ? '' : ' off') + '" data-i="' + i + '" data-scene="' + s.scene + '" style="left:' + s.x + '%;top:' + s.y + '%">' +
        '<span class="q-sc-ic">' + SCROLL_IC + '</span><span class="q-sc-t">' + s.label + '</span></button>';
    }).join('');
    return '<div class="q-world" id="qWorld">' + CUR.art.a() + CUR.art.b() + scrolls +
      '<div class="q-hero" id="qHero"><span class="q-halo"></span><span class="q-core"></span></div>' +
      '</div>' +
      '<p class="q-tip" id="qTip">دوس على الأرض عشان تمشي ناحية اللفافة اللي بتنوّر · أو استخدم الأسهم</p>';
  }

  function startStage(id) {
    CUR = STAGES[id] || STAGES.nuh;
    ST = { i: 0, scene: 'a', hx: CUR.start.a.x, hy: CUR.start.a.y, tx: CUR.start.a.x, ty: CUR.start.a.y, locked: false, wrong: 0, stars: 0, busy: false };
    app.className = 'q-app';
    app.innerHTML = hudHTML() + worldHTML();
    worldEl = document.getElementById('qWorld');
    heroEl = document.getElementById('qHero');
    paintHero();
    bindWorld();
    paintProgress();
    activate(0);
    if (!rafId) { lastTs = 0; rafId = requestAnimationFrame(tick); }
  }

  function paintHero() {
    if (!heroEl) return;
    heroEl.style.left = ST.hx + '%';
    heroEl.style.top = ST.hy + '%';
  }

  function paintProgress() {
    var h = '';
    for (var i = 0; i < CUR.stations.length; i++) h += '<span class="q-pip' + (i < ST.i ? ' on' : '') + '"></span>';
    var n = document.getElementById('qPips');
    if (n) n.innerHTML = h;
    var s = document.getElementById('qStars');
    if (s) s.innerHTML = '★ <b>' + ar(ST.stars) + '</b>';
    var o = document.getElementById('qObj');
    if (o && CUR.stations[ST.i]) o.textContent = CUR.stations[ST.i].label;
  }

  function activate(i) {
    var all = document.querySelectorAll('.q-scroll');
    Array.prototype.forEach.call(all, function (b, k) {
      var sc = CUR.stations[k].scene;
      b.classList.toggle('off', sc !== ST.scene);
      b.classList.toggle('on', k === i);
      b.classList.toggle('done', k < i);
    });
  }

  /* ---------- الحركة ---------- */
  function bounds() { return CUR.bounds[ST.scene]; }

  function tick(ts) {
    rafId = requestAnimationFrame(tick);
    if (!worldEl || !CUR) return;
    if (!lastTs) lastTs = ts;
    var dt = Math.min(0.06, (ts - lastTs) / 1000);
    lastTs = ts;
    if (ST.locked) return;

    var sp = 44;
    var dx = 0, dy = 0;
    if (keys.left) dx -= 1;
    if (keys.right) dx += 1;
    if (keys.up) dy -= 1;
    if (keys.down) dy += 1;
    if (dx || dy) {
      var L = Math.sqrt(dx * dx + dy * dy) || 1;
      ST.hx += (dx / L) * sp * dt;
      ST.hy += (dy / L) * sp * 0.8 * dt;
      ST.tx = ST.hx; ST.ty = ST.hy;
    } else {
      var ddx = ST.tx - ST.hx, ddy = ST.ty - ST.hy;
      var d = Math.sqrt(ddx * ddx + ddy * ddy);
      if (d > 0.4) {
        var step = Math.min(d, sp * dt);
        ST.hx += (ddx / d) * step;
        ST.hy += (ddy / d) * step * 0.8;
      }
    }
    var b = bounds();
    ST.hx = Math.max(b.x0, Math.min(b.x1, ST.hx));
    ST.hy = Math.max(b.y0, Math.min(b.y1, ST.hy));
    paintHero();
    checkReach();
  }

  function checkReach() {
    var s = CUR.stations[ST.i];
    if (!s || s.scene !== ST.scene) return;
    var dx = s.x - ST.hx, dy = (s.y - ST.hy) * 0.7;
    if (Math.sqrt(dx * dx + dy * dy) < 4.2) openStation(ST.i);
  }

  function bindWorld() {
    if (!worldEl) return;
    var dragging = false;
    function toWorld(e) {
      var r = worldEl.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / r.width) * 100,
        y: ((e.clientY - r.top) / r.height) * 100
      };
    }
    worldEl.addEventListener('pointerdown', function (e) {
      if (ST.locked) return;
      if (e.target.closest('.q-scroll')) return;
      dragging = true;
      var p = toWorld(e); ST.tx = p.x; ST.ty = p.y;
      try { worldEl.setPointerCapture(e.pointerId); } catch (err) {}
    });
    worldEl.addEventListener('pointermove', function (e) {
      if (!dragging || ST.locked) return;
      var p = toWorld(e); ST.tx = p.x; ST.ty = p.y;
    });
    worldEl.addEventListener('pointerup', function () { dragging = false; });
    worldEl.addEventListener('pointercancel', function () { dragging = false; });

    document.querySelectorAll('.q-scroll').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = +b.getAttribute('data-i');
        if (i === ST.i) openStation(i);
      });
    });

    if (!bindWorld.k) {
      bindWorld.k = true;
      document.addEventListener('keydown', function (e) {
        var k = e.key.toLowerCase();
        if (k === 'arrowleft' || k === 'a') keys.left = 1;
        else if (k === 'arrowright' || k === 'd') keys.right = 1;
        else if (k === 'arrowup' || k === 'w') keys.up = 1;
        else if (k === 'arrowdown' || k === 's') keys.down = 1;
        else return;
        if (worldEl) e.preventDefault();
      });
      document.addEventListener('keyup', function (e) {
        var k = e.key.toLowerCase();
        if (k === 'arrowleft' || k === 'a') keys.left = 0;
        else if (k === 'arrowright' || k === 'd') keys.right = 0;
        else if (k === 'arrowup' || k === 'w') keys.up = 0;
        else if (k === 'arrowdown' || k === 's') keys.down = 0;
      });
    }
  }

  /* ---------- بانل الآية ---------- */
  var panel = null;

  function ensurePanel() {
    if (panel && document.body.contains(panel)) return panel;
    panel = el('div', 'q-panel');
    panel.innerHTML = '<div class="q-card" id="qCard"></div>';
    document.body.appendChild(panel);
    panel.addEventListener('click', function (e) { if (e.target === panel) closePanel(); });
    return panel;
  }
  function openPanel(html) {
    var p = ensurePanel();
    document.getElementById('qCard').innerHTML = html;
    document.getElementById('qCard').scrollTop = 0;
    p.classList.add('open');
  }
  function closePanel() {
    if (panel) panel.classList.remove('open');
    ST.locked = false;
  }

  function starPop() {
    var s = el('div', 'q-star-pop', '★');
    document.body.appendChild(s);
    requestAnimationFrame(function () { s.classList.add('go'); });
    setTimeout(function () { s.remove(); }, 1200);
  }

  function ayahHTML(t, compact) {
    var arr = Array.isArray(t) ? t : [t];
    if (compact) return '<p class="q-ayah">' + arr.join(' ') + '</p>';
    return arr.map(function (x) { return '<p class="q-ayah">' + x + '</p>'; }).join('');
  }

  function openStation(i) {
    var s = CUR.stations[i], a = CUR.ayat[s.key];
    ST.locked = true;
    ST.wrong = 0;
    var order = a.opts.map(function (_, k) { return k; });
    for (var oi = order.length - 1; oi > 0; oi--) {
      var oj = Math.floor(Math.random() * (oi + 1));
      var ot = order[oi]; order[oi] = order[oj]; order[oj] = ot;
    }
    var opts = order.map(function (k) {
      return '<button type="button" class="q-opt" data-k="' + k + '">' + a.opts[k] + '</button>';
    }).join('');
    openPanel(
      '<span class="q-ref">' + a.ref + '</span>' +
      ayahHTML(a.text) +
      '<div class="q-cols"><div class="q-col">' +
      '<p class="q-story">' + a.story + '</p>' +
      '<details class="q-ctx"><summary>السياق وسبب النزول</summary><p>' + a.ctx + '</p></details>' +
      '</div><div class="q-col">' +
      '<p class="q-q"><span>سؤال:</span> ' + a.q + '</p>' +
      '<div class="q-opts" id="qOpts">' + opts + '</div>' +
      '<p class="q-fb" id="qFb"></p>' +
      '<div class="q-actions" id="qActions"></div></div></div>'
    );
    var box = document.getElementById('qOpts');
    box.addEventListener('click', function (e) {
      var b = e.target.closest('.q-opt');
      if (!b || b.disabled) return;
      answer(b, a);
    });
  }

  function answer(btn, a) {
    var k = +btn.getAttribute('data-k');
    var fb = document.getElementById('qFb');
    var acts = document.getElementById('qActions');
    var opts = document.querySelectorAll('#qOpts .q-opt');
    if (k === a.right) {
      btn.classList.add('ok');
      Array.prototype.forEach.call(opts, function (o) { o.disabled = true; });
      var firstTry = ST.wrong === 0;
      if (firstTry) { ST.stars++; starPop(); paintProgress(); }
      fb.className = 'q-fb show good';
      fb.innerHTML = (firstTry ? '✔ صح. خدت نجمة.' : '✔ صح، بس بعد محاولة غلط — من غير نجمة.') +
        '<span class="q-why">' + a.why + '</span>';
      nextButton(acts, ST.i + 1);
    } else {
      ST.wrong++;
      btn.classList.add('bad');
      btn.disabled = true;
      if (ST.wrong >= 2) {
        Array.prototype.forEach.call(opts, function (o) {
          o.disabled = true;
          if (+o.getAttribute('data-k') === a.right) o.classList.add('ok');
          else if (!o.classList.contains('bad')) o.classList.add('dim');
        });
        fb.className = 'q-fb show';
        fb.innerHTML = 'الإجابة الصح: <b>' + a.opts[a.right] + '</b> — مفيش نجمة هنا، بس كمّل عادي.' +
          '<span class="q-why">' + a.why + '</span>';
        nextButton(acts, ST.i + 1);
      } else {
        fb.className = 'q-fb show';
        fb.innerHTML = 'مش دي. جرّب تاني — عندك محاولة واحدة كمان.' +
          '<span class="q-why">اقرا الآية اللي فوق تاني، الإجابة جواها.</span>';
      }
    }
  }

  function nextButton(acts, nextIdx) {
    acts.innerHTML = '<button type="button" class="vh-btn gold" id="qNext">' +
      (nextIdx >= CUR.stations.length ? 'امتحان الترتيب ←' : 'كمّل ←') + '</button>';
    document.getElementById('qNext').addEventListener('click', function () {
      closePanel();
      if (nextIdx >= CUR.stations.length) { openOrder(); return; }
      ST.i = nextIdx;
      var s = CUR.stations[ST.i];
      if (s.scene !== ST.scene) goScene(s.scene);
      activate(ST.i);
      paintProgress();
      var tip = document.getElementById('qTip');
      if (tip) tip.innerHTML = 'دوس على الأرض عشان تمشي ناحية <b>' + s.label + '</b>';
    });
  }

  function goScene(name) {
    ST.scene = name;
    if (worldEl) worldEl.classList.toggle('flood', name === 'b');
    if (name === 'b') {
      var p = CUR.start.b;
      ST.hx = p.x; ST.hy = p.y; ST.tx = p.x; ST.ty = p.y;
      var tip = document.getElementById('qTip');
      if (tip) tip.innerHTML = CUR.tipB;
    }
    paintHero();
  }

  /* ---------- امتحان الترتيب ---------- */
  function openOrder() {
    ST.locked = true;
    var ORDER = CUR.order;
    var picks = [];
    var slots = ORDER.map(function (_, i) {
      return '<div class="q-slot" data-s="' + i + '"><span class="n">' + ar(i + 1) + '</span><span class="t"></span></div>';
    }).join('');
    var idx = ORDER.map(function (_, i) { return i; });
    for (var i = idx.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = idx[i]; idx[i] = idx[j]; idx[j] = t;
    }
    var bank = idx.map(function (i) {
      return '<button type="button" class="q-chip" data-i="' + i + '">' + ORDER[i] + '</button>';
    }).join('');
    openPanel(
      '<span class="q-ref">امتحان المرحلة · ترتيب الأحداث</span>' +
      '<p class="q-story">رتّب الأحداث بالترتيب اللي حصل بيه فعلًا، من الأول للآخر. دوس على الحدث وهو بينزل في أول خانة فاضية.</p>' +
      '<div class="q-order" id="qOrder">' + slots + '</div>' +
      '<div class="q-bank" id="qBank">' + bank + '</div>' +
      '<p class="q-fb" id="qFb"></p>' +
      '<div class="q-actions" id="qActions"><button type="button" class="vh-btn ghost" id="qClear">مسح</button>' +
      '<button type="button" class="vh-btn gold" id="qCheck">تحقق</button></div>'
    );

    var orderBox = document.getElementById('qOrder');
    var bankBox = document.getElementById('qBank');

    function paint() {
      var sl = orderBox.querySelectorAll('.q-slot');
      Array.prototype.forEach.call(sl, function (s, i) {
        var v = picks[i];
        s.classList.toggle('filled', v != null);
        s.querySelector('.t').textContent = v == null ? '—' : ORDER[v];
        s.classList.remove('ok', 'no');
      });
      Array.prototype.forEach.call(bankBox.children, function (b) {
        b.classList.toggle('used', picks.indexOf(+b.getAttribute('data-i')) !== -1);
      });
    }

    bankBox.addEventListener('click', function (e) {
      var b = e.target.closest('.q-chip');
      if (!b) return;
      var i = +b.getAttribute('data-i');
      if (picks.indexOf(i) !== -1) return;
      if (picks.length >= ORDER.length) return;
      picks.push(i); paint();
    });
    orderBox.addEventListener('click', function (e) {
      var s = e.target.closest('.q-slot');
      if (!s) return;
      var k = +s.getAttribute('data-s');
      if (k < picks.length) { picks.splice(k, 1); paint(); }
    });
    document.getElementById('qClear').addEventListener('click', function () { picks.length = 0; paint(); });
    document.getElementById('qCheck').addEventListener('click', check);

    var tried = false;
    function check() {
      if (picks.length < ORDER.length) {
        var fb0 = document.getElementById('qFb');
        fb0.className = 'q-fb show';
        fb0.textContent = 'لسه فيه أحداث مكانها فاضي — كمّلها كلها الأول.';
        return;
      }
      var ok = picks.every(function (v, i) { return v === i; });
      var sl = orderBox.querySelectorAll('.q-slot');
      Array.prototype.forEach.call(sl, function (s, i) {
        s.classList.add(picks[i] === i ? 'ok' : 'no');
      });
      var fb = document.getElementById('qFb');
      if (ok) {
        if (!tried) { ST.stars++; starPop(); paintProgress(); }
        fb.className = 'q-fb show good';
        fb.innerHTML = '✔ ترتيب صح. المرحلة خلصت.' + (tried ? '' : ' وخدت نجمة الامتحان.');
        document.getElementById('qActions').innerHTML = '<button type="button" class="vh-btn gold" id="qEnd">شوف النتيجة ←</button>';
        document.getElementById('qEnd').addEventListener('click', finish);
      } else {
        tried = true;
        fb.className = 'q-fb show';
        fb.innerHTML = 'فيه أحداث مكانها غلط (الأحمر). صلّحها وجرّب تاني — النجمة بتتحسب من أول تحقق صح.';
      }
    }
  }

  /* ---------- النتيجة ---------- */
  function finish() {
    SAVE.stars[CUR.id] = Math.max(SAVE.stars[CUR.id] || 0, ST.stars);
    SAVE.done[CUR.id] = true;
    save();
    openPanel(
      '<div class="q-end">' +
        '<div class="q-medal">★</div>' +
        '<h2>خلصت «' + CUR.n + '»</h2>' +
        '<p>جمعت ' + ar(CUR.stations.length) + ' آيات، وعدّيت الأسئلة، ورتّبت الأحداث صح.</p>' +
        '<div class="q-score">' + ar(ST.stars) + ' من ' + ar(CUR.stations.length + 1) + ' نجوم</div>' +
      '</div>' +
      '<span class="q-ref">' + CUR.end.ref + '</span>' +
      ayahHTML(CUR.end.text, true) +
      '<p class="q-story">' + (CUR.endNote || '') + ' المرحلة الجاية: <b>' + CUR.next + '</b> — نفس الفكرة: آيات، قصة، سؤال، وامتحان ترتيب.</p>' +
      '<div class="q-actions"><button type="button" class="vh-btn ghost" id="qAgain">العب تاني</button>' +
      '<button type="button" class="vh-btn gold" id="qBack">ارجع للرحلة ←</button></div>'
    );
    document.getElementById('qAgain').addEventListener('click', function () { closePanel(); startStage(CUR.id); });
    document.getElementById('qBack').addEventListener('click', function () { closePanel(); renderJourney(); });
  }

  /* ---------- التشغيل ---------- */
  document.getElementById('qHome').addEventListener('click', function () {
    if (panel) panel.classList.remove('open');
    worldEl = null;
    renderJourney();
  });

  renderJourney();
})();
