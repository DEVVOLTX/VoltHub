/* ============================================================
   VoltHub — حزمة محتوى الفرنسية (٢٧ ديسمبر ٢٠٢٦)
   ------------------------------------------------------------
   تاب «كلمات» · «جمل» · «جرامر» · «شادوينج» · «ملاحق» لمجال الفرنسية.
   الشكل: window.VOLTHUB_LANGLAB.fr = { meta, wordGroups, words, sentences, grammar, shadowing, annexes }
   وjs/langlab.js هو اللي بيرسمها.

   كل الكلام والأمثلة والتمارين هنا مكتوبة من الأول لـ VoltHub —
   مش منقولة من أي ملزمة أو كتاب، عشان مفيش حقوق نشر على حد.
   الملف مقسوم أجزاء في المصدر، وبيتجمع ملف واحد وقت الرفع.
   ============================================================ */
(function () {
  'use strict';

  var W = window.VOLTHUB_LANGLAB = window.VOLTHUB_LANGLAB || {};
  if (W.fr && W.fr.__built) return;

  var L = W.fr = {
    meta: {
      code: 'fr',
      name: 'الفرنسية',
      nameEn: 'French',
      level: 'A1',
      version: '2026-12-27.1',
      tts: { lang: 'fr-FR', rate: { word: 0.8, sentence: 0.88, line: 0.88, slow: 0.68 } },
      note: 'خمس تابات جنب المسار: كلمات بكارت كامل (نطق + معنى + مثال + ملاحظة)، جمل جاهزة، قواعد بمعادلات وتمارين، نطق وترديد، وملاحق فيها الجداول والمسرد والاختبار الشامل. الصوت من المتصفح — من غير ملفات ولا مفاتيح.'
    },

    /* مجموعات الكلمات — الترتيب هنا هو ترتيب الشرائح في التاب */
    wordGroups: [
      { id: 'hello', title: 'التحيات والتعريف بالنفس', note: 'أول ٢٠ كلمة هتستخدمها كل يوم: تحية، اسم، سن، سكن، وداع. أغلبها عبارات جاهزة — احفظها كوحدة واحدة مش كلمة كلمة.' },
      { id: 'people', title: 'أفراد وانتماء', note: 'أسماء الناس حواليك، والفرق بين المذكر والمؤنث، وإزاي تقول إن حاجة تبع حد بـ de.' },
      { id: 'traits', title: 'صفات الشخصية', note: 'كل صفة هنا مكتوب جنبها المؤنث. الصفة بتتطابق مع اللي بتوصفه، ودي أول حاجة بيغلط فيها الطلبة.' },
      { id: 'colors', title: 'الألوان', note: 'ألوان أساسية بتستخدمها في الوصف (شعر، عينين، هدوم). بعضها مبتتغيرش مع الجمع.' },
      { id: 'nums1', title: 'الأرقام ٠-١٠٠ والعشرات', note: 'الأساس اللي عليه كل الأرقام. ١٦ و١٧ و١٨ و١٩ شاذة وبتتكتب كلمة واحدة.' },
      { id: 'school', title: 'أدوات المدرسة', note: 'كل أداة بأداتها (un / une / des) — احفظهم مع بعض، لأن الأداة جزء من الكلمة.' },
      { id: 'months', title: 'شهور السنة', note: 'قبل الشهر بنقول en، والشهور بحرف صغير في وسط الجملة.' },
      { id: 'hobbies', title: 'هوايات وفنون', note: 'كل هواية بأداتها. لاحظ إن أغلب اللي بيبدأ بـ la مؤنث، واللي بيبدأ بـ le مذكر — والأداة جزء من الكلمة.' },
      { id: 'tastes', title: 'التعبير عن الذوق', note: 'أربع درجات من الشدة: بعشق · بحب · مش بحب · بكره. ودرجات بينهم بتفرق في الكلام.' },
      { id: 'places', title: 'أماكن الليسيه', note: 'كل مكان بأداته، وكلمة il y a هي اللي هتستخدمها عشان تقول إنه موجود.' },
      { id: 'class', title: 'أشياء الفصل', note: 'أشياء بتشوفها كل حصة. ركّز على l\' قبل المتحرك (l\'ordinateur · l\'horloge).' },
      { id: 'subjects', title: 'المواد الدراسية', note: 'المواد أسماء مؤنثة غالبًا، والاختصارات (les maths · l\'EPS) بتتسمع أكتر من الاسم الكامل.' },
      { id: 'days', title: 'أيام الأسبوع وأوقات اليوم', note: 'الأيام بحرف صغير، وأوقات اليوم بتستخدم مع الساعة والجدول.' },
      { id: 'cdi', title: 'الـCDI والقراءة', note: 'حاجات بتلاقيها في مكتبة المدرسة — كلها جمع بـ des، وده اللي بيخليك تستخدم ce sont.' },
      { id: 'body', title: 'أعضاء الجسم', note: 'أعضاء الجسم بتستخدم في الوصف: العين، الشعر، الطول، والبنية.' },
      { id: 'family', title: 'العائلة والحيوانات', note: 'أفراد العيلة بأداتهم، والحيوانات الأليفة اللي بتظهر في التعبير الكتابي.' },
      { id: 'sports', title: 'الرياضات والأنشطة', note: 'الرياضة بتتقال بـ jouer au أو faire de — والفرق بينهم في الملاحظات.' },
      { id: 'looks', title: 'الشكل والشعر', note: 'وصف الشكل: شعر، عينين، طول، وبنية. الجمع هنا مهم جدًا.' }
    ],

    words: [],
    sentences: [],
    grammar: [],
    shadowing: [],
    annexes: { sections: [] }
  };
})();
/* ---- كلمات الوحدة ١: تحيات · أفراد · صفات · ألوان · أرقام ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.fr;
  if (!L || L._w1) return;
  L._w1 = 1;

  L.words.push(
    { id: 'f-bonjour', group: 'hello', en: 'bonjour', ar: 'صباح الخير / أهلاً', pos: 'تعبير', ipa: '/bɔ̃.ʒuʁ/', say: 'بونجور', level: 'A1',
      ex: { en: 'Bonjour, madame !', ar: 'أهلاً يا مدام!' },
      note: 'بتتقال من الصبح لحد العصر. بعد المغرب بنقول bonsoir. بين أصحابك: salut.' },
    { id: 'f-bonsoir', group: 'hello', en: 'bonsoir', ar: 'مساء الخير', pos: 'تعبير', ipa: '/bɔ̃.swaʁ/', say: 'بونسوار', level: 'A1',
      ex: { en: 'Bonsoir, comment ça va ?', ar: 'مساء الخير، إزيك؟' },
      note: 'بتبدأ بعد المغرب. التحية واحدة، مفيش نسخة تانية للوداع.' },
    { id: 'f-salut', group: 'hello', en: 'salut', ar: 'أهلاً (بين أصحابك) / سلام', pos: 'تعبير', ipa: '/sa.ly/', say: 'سالُو', level: 'A1',
      ex: { en: 'Salut, ça va ?', ar: 'أهلاً، إزيك؟' },
      note: 'بين الأصحاب بس. لو قالتها لمدير المدرسة تبقى قلة أدب.' },
    { id: 'f-aurevoir', group: 'hello', en: 'au revoir', ar: 'مع السلامة', pos: 'تعبير', ipa: '/o ʁə.vwaʁ/', say: 'أُو رُڤوار', level: 'A1',
      ex: { en: 'Au revoir, à demain !', ar: 'مع السلامة، لبكرة!' },
      note: 'الوداع الرسمي. وبين أصحابك تقدر تقول salut تاني.' },
    { id: 'f-abientot', group: 'hello', en: 'à bientôt', ar: 'قريب إن شاء الله', pos: 'تعبير', ipa: '/a bjɛ̃.to/', say: 'آ بيانتو', level: 'A1',
      ex: { en: 'À bientôt, Amr !', ar: 'قريب يا عمرو!' },
      note: 'للوداع لما متعرفش هتشوفه إمتى. «À demain» لو هتشوفه بكرة.' },
    { id: 'f-merci', group: 'hello', en: 'merci', ar: 'شكرًا', pos: 'تعبير', ipa: '/mɛʁ.si/', say: 'مِغسي', level: 'A1',
      ex: { en: 'Merci beaucoup !', ar: 'شكرًا جزيلاً!' },
      note: 'الرد: de rien أو je t\'en prie. الـ r هنا من الحلق زي «غ» خفيفة.' },
    { id: 'f-stp', group: 'hello', en: 's\'il te plaît', ar: 'لو سمحت', pos: 'تعبير', ipa: '/sil tə plɛ/', say: 'سيل تُو بليه', level: 'A1',
      ex: { en: 'Un stylo, s\'il te plaît.', ar: 'قلم، لو سمحت.' },
      note: 'te مع أصحابك. مع الكبير: s\'il vous plaît — ودي أشهر غلطة في الأدب.' },
    { id: 'f-comment', group: 'hello', en: 'Comment tu t\'appelles ?', ar: 'اسمك إيه؟', pos: 'سؤال', ipa: '/kɔ.mɑ̃ ty ta.pɛl/', say: 'كومان تُو تابيل', level: 'A1',
      ex: { en: 'Bonjour, comment tu t\'appelles ?', ar: 'أهلاً، اسمك إيه؟' },
      note: 'الطريقة العادية. الرسمية: Comment vous vous appelez ?' },
    { id: 'f-jemappelle', group: 'hello', en: 'je m\'appelle…', ar: 'اسمي…', pos: 'تعبير', ipa: '/ʒə ma.pɛl/', say: 'چُو مابيل', level: 'A1',
      ex: { en: 'Je m\'appelle Amr.', ar: 'اسمي عمرو.' },
      note: 'مش je suis Amr. الـ je suis للصفة والجنسية، والاسم بـ je m\'appelle.' },
    { id: 'f-moicest', group: 'hello', en: 'moi, c\'est…', ar: 'أنا اسمي…', pos: 'تعبير', ipa: '/mwa sɛ/', say: 'موا سيه', level: 'A1',
      ex: { en: 'Et moi, c\'est Leila.', ar: 'وأنا اسمي ليلى.' },
      note: 'أسهل طريقة للتعريف في حوار جماعي. بتتقال بعد ما حد يعرّف نفسه.' },
    { id: 'f-enchante', group: 'hello', en: 'enchanté(e)', ar: 'تشرّفت', pos: 'صفة', ipa: '/ɑ̃.ʃɑ̃.te/', say: 'أنشانتيه', level: 'A1',
      ex: { en: 'Enchantée de te connaître.', ar: 'تشرّفت بمعرفتك.' },
      note: 'البنت بتكتب enchantée بحرف e زيادة. بتتقال أول مرة بس.' },
    { id: 'f-cava', group: 'hello', en: 'ça va ?', ar: 'إزيك؟ / تمام؟', pos: 'سؤال', ipa: '/sa va/', say: 'سا ڤا', level: 'A1',
      ex: { en: 'Salut, ça va ? — Oui, ça va bien.', ar: 'أهلاً، إزيك؟ — تمام، كويس.' },
      note: 'الرد: ça va bien · ça va · comme ci comme ça · ça ne va pas.' },
    { id: 'f-jhabite', group: 'hello', en: 'j\'habite à…', ar: 'أنا ساكن في…', pos: 'تعبير', ipa: '/ʒa.bit a/', say: 'چابيت آ', level: 'A1',
      ex: { en: 'J\'habite à Damanhur.', ar: 'أنا ساكن في دمنهور.' },
      note: 'الـ h صامتة، فبنتكلم كأنها ja. ومع المدينة دايمًا à.' },
    { id: 'f-jesuis', group: 'hello', en: 'je suis…', ar: 'أنا…', pos: 'تعبير', ipa: '/ʒə sɥi/', say: 'چُو سُوي', level: 'A1',
      ex: { en: 'Je suis égyptien et je suis en première.', ar: 'أنا مصري وفي أولى ثانوي.' },
      note: 'بتستخدمها مع الجنسية والصف والصفة. مش مع الاسم ولا مع السن.' },
    { id: 'f-age', group: 'hello', en: 'j\'ai quinze ans', ar: 'عندي ١٥ سنة', pos: 'تعبير', ipa: '/ʒɛ kɛ̃z ɑ̃/', say: 'چيه كانز أن', level: 'A1',
      ex: { en: 'J\'ai quinze ans et mon frère a dix ans.', ar: 'عندي ١٥ سنة وأخويا عنده ١٠.' },
      note: 'السن بـ avoir دايمًا. «je suis quinze ans» غلط ومش مفهومة للفرنساوي.' },
    { id: 'f-quelage', group: 'hello', en: 'Quel âge tu as ?', ar: 'عندك كام سنة؟', pos: 'سؤال', ipa: '/kɛ.l‿aʒ ty a/', say: 'كيلّاج تُو آ', level: 'A1',
      ex: { en: 'Quel âge tu as ? — J\'ai seize ans.', ar: 'عندك كام سنة؟ — ١٦ سنة.' },
      note: 'فيه وصل: quel âge = كيلّاج. الرسمي: Quel âge avez-vous ?' },
    { id: 'f-anniversaire', group: 'hello', en: 'mon anniversaire', ar: 'عيد ميلادي', pos: 'اسم', ipa: '/mɔ̃.n‿a.ni.vɛʁ.sɛʁ/', say: 'مونّانيڤِغسير', level: 'A1',
      ex: { en: 'Mon anniversaire est le 5 novembre.', ar: 'عيد ميلادي ٥ نوفمبر.' },
      note: 'مذكر (un anniversaire)، فبنقول mon anniversaire عادي.' },
    { id: 'f-copain', group: 'people', en: 'un copain / une copine', ar: 'صاحب / صاحبة', pos: 'اسم', ipa: '/kɔ.pɛ̃/ · /kɔ.pin/', say: 'كوبان / كوبين', level: 'A1',
      ex: { en: 'C\'est mon copain Karim.', ar: 'ده صاحبي كريم.' },
      note: 'copain مذكر وcopine مؤنث. في الكلام بين الشباب بتستخدم للصاحب مش للحبيب.' },
    { id: 'f-ami', group: 'people', en: 'un ami / une amie', ar: 'صديق / صديقة', pos: 'اسم', ipa: '/a.mi/', say: 'آمي', level: 'A1',
      ex: { en: 'Leila est une amie de ma sœur.', ar: 'ليلى صديقة أختي.' },
      note: 'النطق واحد للمذكر والمؤنث، والفرق في الكتابة بس (amie).' },
    { id: 'f-voisin', group: 'people', en: 'un voisin / une voisine', ar: 'جار / جارة', pos: 'اسم', ipa: '/vwa.zɛ̃/ · /vwa.zin/', say: 'ڤوازان / ڤوازين', level: 'A1',
      ex: { en: 'Notre voisin est professeur.', ar: 'جارنا مدرّس.' },
      note: 'المؤنث بياخد -e وكمان الصوت بيتغير (زان ← زين).' },
    { id: 'f-camarade', group: 'people', en: 'un camarade', ar: 'زميل', pos: 'اسم', ipa: '/ka.ma.ʁad/', say: 'كاماراد', level: 'A1',
      ex: { en: 'C\'est un camarade de classe.', ar: 'ده زميل في الفصل.' },
      note: 'المؤنث camarade برضه — كلمة واحدة للاتنين. زميل الفصل مش صاحب قريب.' },
    { id: 'f-cyber', group: 'people', en: 'un cybercopain', ar: 'صاحب من النت', pos: 'اسم', ipa: '/si.bɛʁ.kɔ.pɛ̃/', say: 'سيبيركوبان', level: 'A1',
      ex: { en: 'J\'ai un cybercopain en France.', ar: 'عندي صاحب من النت في فرنسا.' },
      note: 'مؤنثها cybercopine. كلمة حديثة، بتتكتب كلمة واحدة.' },
    { id: 'f-eleve', group: 'people', en: 'un élève / une élève', ar: 'طالب / طالبة', pos: 'اسم', ipa: '/e.lɛv/', say: 'إيلِيڤ', level: 'A1',
      ex: { en: 'Les élèves sont dans la cour.', ar: 'الطلبة في الفناء.' },
      note: 'مؤنثها بنفس الشكل. المدرّس بيفرق: prof للاتنين.' },
    { id: 'f-du', group: 'people', en: 'le livre du copain', ar: 'كتاب الصاحب', pos: 'تعبير', ipa: '/dy kɔ.pɛ̃/', say: 'دُو كوبان', level: 'A1',
      ex: { en: 'C\'est la sœur du voisin.', ar: 'دي أخت الجار.' },
      note: 'de + le = du · de + les = des. وde + la وde + l\' بيفضلوا زي ما هما.' },
    { id: 'f-gentil', group: 'traits', en: 'gentil / gentille', ar: 'طيب', pos: 'صفة', ipa: '/ʒɑ̃.ti/ · /ʒɑ̃.tij/', say: 'جانتي / جانتيي', level: 'A1',
      ex: { en: 'Mon prof est très gentil.', ar: 'مدرّسي طيب جدًا.' },
      note: 'المؤنث بضعف الـ l وبزيادة e. من الصفات اللي بتتغير بشكل مش عادي.' },
    { id: 'f-sympa', group: 'traits', en: 'sympa', ar: 'لطيف / دمه خفيف', pos: 'صفة', ipa: '/sɛ̃.pa/', say: 'سامبا', level: 'A1',
      ex: { en: 'Elle est sympa avec tout le monde.', ar: 'هي لطيفة مع الكل.' },
      note: 'مبتتغيرش: sympa للمذكر والمؤنث والجمع. من أشهر الصفات اللي مبتاخدش -e.' },
    { id: 'f-timide', group: 'traits', en: 'timide', ar: 'خجول', pos: 'صفة', ipa: '/ti.mid/', say: 'تيميد', level: 'A1',
      ex: { en: 'Il est timide, il parle peu.', ar: 'هو خجول وبيتكلم قليل.' },
      note: 'منتهية بـ e أصلًا، فمبتاخدش e تانية في المؤنث.' },
    { id: 'f-drole', group: 'traits', en: 'drôle', ar: 'مضحك / مسلي', pos: 'صفة', ipa: '/dʁol/', say: 'دْغول', level: 'A1',
      ex: { en: 'Ma cousine est très drôle.', ar: 'بنت خالتي مضحكة جدًا.' },
      note: 'مبتتغيرش في المؤنث. والـ r من الحلق.' },
    { id: 'f-serieux', group: 'traits', en: 'sérieux / sérieuse', ar: 'جاد', pos: 'صفة', ipa: '/se.ʁjø/ · /se.ʁjøz/', say: 'سيريُو / سيريُوز', level: 'A1',
      ex: { en: 'C\'est un élève sérieux.', ar: 'ده طالب جاد.' },
      note: 'قاعدة -eux → -euse: سيريُو ← سيريُوز. والجمع sérieux زي المذكر.' },
    { id: 'f-travailleur', group: 'traits', en: 'travailleur / travailleuse', ar: 'مجتهد', pos: 'صفة', ipa: '/tʁa.va.jœʁ/ · /tʁa.va.jøz/', say: 'تْخاڤايُغ / تْخاڤايُوز', level: 'A1',
      ex: { en: 'Leila est travailleuse.', ar: 'ليلى مجتهدة.' },
      note: 'نفس قاعدة -eur → -euse. عكسها paresseux / paresseuse.' },
    { id: 'f-bavard', group: 'traits', en: 'bavard / bavarde', ar: 'ثرثار', pos: 'صفة', ipa: '/ba.vaʁ/ · /ba.vaʁd/', say: 'باڤار / باڤارد', level: 'A1',
      ex: { en: 'Mon petit frère est bavard.', ar: 'أخويا الصغير ثرثار.' },
      note: 'الصفة العادية: + e للمؤنث، والنطق بياخد الصوت d في الآخر.' },
    { id: 'f-curieux', group: 'traits', en: 'curieux / curieuse', ar: 'فضولي', pos: 'صفة', ipa: '/ky.ʁjø/ · /ky.ʁjøz/', say: 'كُوريُو / كُوريُوز', level: 'A1',
      ex: { en: 'Elle est curieuse de tout.', ar: 'هي فضولية في كل حاجة.' },
      note: '-eux ← -euse زي sérieux. الكلمة دي بتتقال بشكل إيجابي في الدراسة.' },
    { id: 'f-sportif', group: 'traits', en: 'sportif / sportive', ar: 'رياضي', pos: 'صفة', ipa: '/spɔʁ.tif/ · /spɔʁ.tiv/', say: 'سبورْتيف / سبورْتيڤ', level: 'A1',
      ex: { en: 'Mon cousin est très sportif.', ar: 'ابن عمي رياضي جدًا.' },
      note: '-f ← -ve. نفس الحالة في actif/active وneuf/neuve.' },
    { id: 'f-rouge', group: 'colors', en: 'rouge', ar: 'أحمر', pos: 'صفة', ipa: '/ʁuʒ/', say: 'غوج', level: 'A1',
      ex: { en: 'J\'ai un cartable rouge.', ar: 'عندي شنطة حمرا.' },
      note: 'بتتنطق بالصوت [ʒ] زي je، مش «ج» مصرية قوية.' },
    { id: 'f-bleu', group: 'colors', en: 'bleu / bleue', ar: 'أزرق', pos: 'صفة', ipa: '/blø/', say: 'بلُو', level: 'A1',
      ex: { en: 'Ses yeux sont bleus.', ar: 'عينيه زرقا.' },
      note: 'المؤنث bleue بزيادة e، والجمع bleus. النطق واحد في التلاتة.' },
    { id: 'f-vert', group: 'colors', en: 'vert / verte', ar: 'أخضر', pos: 'صفة', ipa: '/vɛʁ/ · /vɛʁt/', say: 'ڤير / ڤيرت', level: 'A1',
      ex: { en: 'Le tableau est vert.', ar: 'السبورة خضرا.' },
      note: 'المؤنث بيسمّع الـ t. من غيرها الكلمة بتخلص بصوت مفتوح.' },
    { id: 'f-jaune', group: 'colors', en: 'jaune', ar: 'أصفر', pos: 'صفة', ipa: '/ʒon/', say: 'جون', level: 'A1',
      ex: { en: 'Un cahier jaune.', ar: 'كشكول أصفر.' },
      note: 'مبتتغيرش في المؤنث. والـ au هنا بتتنطق «و» مفتوحة.' },
    { id: 'f-noir', group: 'colors', en: 'noir / noire', ar: 'أسود', pos: 'صفة', ipa: '/nwaʁ/', say: 'نوار', level: 'A1',
      ex: { en: 'Il a les cheveux noirs.', ar: 'شعره أسود.' },
      note: 'المؤنث noire بنفس النطق تقريبًا. مع الشعر بتستخدمه كتير.' },
    { id: 'f-blanc', group: 'colors', en: 'blanc / blanche', ar: 'أبيض', pos: 'صفة', ipa: '/blɑ̃/ · /blɑ̃ʃ/', say: 'بلان / بلانش', level: 'A1',
      ex: { en: 'Une chemise blanche.', ar: 'قميص أبيض.' },
      note: 'شاذ: المؤنث blanche بزيادة ch. زي franc/franche.' },
    { id: 'f-gris', group: 'colors', en: 'gris / grise', ar: 'رمادي', pos: 'صفة', ipa: '/gʁi/ · /gʁiz/', say: 'جْغي / جْغيز', level: 'A1',
      ex: { en: 'Le ciel est gris aujourd\'hui.', ar: 'السما رمادية النهارده.' },
      note: 'المؤنث بيسمّع الـ z. والـ g هنا قوية [g] مش [ʒ].' },
    { id: 'f-marron', group: 'colors', en: 'marron', ar: 'بني', pos: 'صفة', ipa: '/ma.ʁɔ̃/', say: 'ماغون', level: 'A1',
      ex: { en: 'Elle a les yeux marron.', ar: 'عينها بني.' },
      note: 'مبتتغيرش ومبتاخدش جمع: des yeux marron — مش marrons.' },
    { id: 'f-orange', group: 'colors', en: 'orange', ar: 'برتقالي', pos: 'صفة', ipa: '/ɔ.ʁɑ̃ʒ/', say: 'أوغانج', level: 'A1',
      ex: { en: 'Un sac orange.', ar: 'شنطة برتقالي.' },
      note: 'من الألوان اللي مبتتغيرش. أصلها اسم فاكهة، فبقت صفة ثابتة.' },
    { id: 'f-vingt', group: 'nums1', en: 'vingt', ar: 'عشرين', pos: 'عدد', ipa: '/vɛ̃/', say: 'ڤان', level: 'A1',
      ex: { en: 'Il y a vingt élèves.', ar: 'فيه عشرين طالب.' },
      note: 'النطق «ڤان» بالأنف. وقبل رقم تاني بتتنطق «ڤانت»: vingt et un.' },
    { id: 'f-vingtetun', group: 'nums1', en: 'vingt et un', ar: '٢١', pos: 'عدد', ipa: '/vɛ̃.t‿e œ̃/', say: 'ڤانتيه أَن', level: 'A1',
      ex: { en: 'J\'ai vingt et un livres.', ar: 'عندي ٢١ كتاب.' },
      note: 'الـ et بتتقال في ٢١ و٣١ و٤١ و٥١ و٦١ بس. ٢٢ = vingt-deux من غير et.' },
    { id: 'f-trente', group: 'nums1', en: 'trente', ar: '٣٠', pos: 'عدد', ipa: '/tʁɑ̃t/', say: 'تْغانت', level: 'A1',
      ex: { en: 'Trente élèves dans la classe.', ar: '٣٠ طالب في الفصل.' },
      note: 'قارن: trente (٣٠) وtreize (١٣) — الأول أنفي، والتاني فيه «تْغيز».' },
    { id: 'f-quarante', group: 'nums1', en: 'quarante', ar: '٤٠', pos: 'عدد', ipa: '/ka.ʁɑ̃t/', say: 'كاغانت', level: 'A1',
      ex: { en: 'Quarante minutes de cours.', ar: '٤٠ دقيقة حصة.' },
      note: 'بتتكتب qu مش k. وquarante et un = ٤١.' },
    { id: 'f-cinquante', group: 'nums1', en: 'cinquante', ar: '٥٠', pos: 'عدد', ipa: '/sɛ̃.kɑ̃t/', say: 'سانكانت', level: 'A1',
      ex: { en: 'Cinquante pour cent des élèves.', ar: '٥٠٪ من الطلبة.' },
      note: 'فيها صوتين أنفيين ورا بعض. cinquante et un = ٥١.' },
    { id: 'f-seize', group: 'nums1', en: 'seize', ar: '١٦', pos: 'عدد', ipa: '/sɛz/', say: 'سيز', level: 'A1',
      ex: { en: 'Elle a seize ans.', ar: 'عندها ١٦ سنة.' },
      note: 'من ١٧ لـ١٩ بيتكتبوا كلمة واحدة: dix-sept · dix-huit · dix-neuf.' }
  );
})();
/* ---- كلمات الوحدة ٢ (أ): أدوات مدرسية · شهور · أرقام ٦٠-١٠٠ ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.fr;
  if (!L || L._w2) return;
  L._w2 = 1;

  L.words.push(
    { id: 'f-stylo', group: 'school', en: 'un stylo', ar: 'قلم جاف', pos: 'اسم', ipa: '/sti.lo/', say: 'ستيلو', level: 'A1',
      ex: { en: 'Tu as un stylo bleu ?', ar: 'عندك قلم أزرق؟' },
      note: 'مذكر (un). القلم الرصاص حاجة تانية: un crayon.' },
    { id: 'f-crayon', group: 'school', en: 'un crayon', ar: 'قلم رصاص', pos: 'اسم', ipa: '/kʁɛ.jɔ̃/', say: 'كْغيه يون', level: 'A1',
      ex: { en: 'Dessine avec un crayon.', ar: 'ارسم بقلم رصاص.' },
      note: 'النطق فيه صوت «يون» في الآخر — مش «كرايون» زي الإنجليزي.' },
    { id: 'f-cahier', group: 'school', en: 'un cahier', ar: 'كشكول', pos: 'اسم', ipa: '/ka.je/', say: 'كاييه', level: 'A1',
      ex: { en: 'Mon cahier de français est rouge.', ar: 'كشكول الفرنساوي بتاعي أحمر.' },
      note: 'الـ h صامتة، فالكلمة بتتنطق كاييه. الجمع des cahiers.' },
    { id: 'f-gomme', group: 'school', en: 'une gomme', ar: 'أستيكة', pos: 'اسم', ipa: '/ɡɔm/', say: 'جوم', level: 'A1',
      ex: { en: 'Je cherche ma gomme.', ar: 'بدوّر على الأستيكة بتاعتي.' },
      note: 'مؤنثة (une) — والـ g هنا قوية [g] لأن بعدها o.' },
    { id: 'f-regle', group: 'school', en: 'une règle', ar: 'مسطرة', pos: 'اسم', ipa: '/ʁɛɡl/', say: 'غِيجل', level: 'A1',
      ex: { en: 'Une règle de vingt centimètres.', ar: 'مسطرة ٢٠ سنتي.' },
      note: 'فيها è مفتوحة. وبنفس الكتابة معناها كمان «قاعدة» في الجرامر.' },
    { id: 'f-cartable', group: 'school', en: 'un cartable', ar: 'شنطة مدرسة', pos: 'اسم', ipa: '/kaʁ.tabl/', say: 'كاغتابل', level: 'A1',
      ex: { en: 'Mon cartable est trop lourd.', ar: 'شنطتي تقيلة أوي.' },
      note: 'الشنطة الكبيرة اللي على الضهر. الشنطة العادية un sac.' },
    { id: 'f-trousse', group: 'school', en: 'une trousse', ar: 'مقلمة', pos: 'اسم', ipa: '/tʁus/', say: 'تْغوس', level: 'A1',
      ex: { en: 'Ma trousse est dans le cartable.', ar: 'مقلمتي في الشنطة.' },
      note: 'مؤنثة، والـ ou بتتنطق «و» واضحة.' },
    { id: 'f-classeur', group: 'school', en: 'un classeur', ar: 'ملف / بوكس أوراق', pos: 'اسم', ipa: '/kla.sœʁ/', say: 'كلاسُغ', level: 'A1',
      ex: { en: 'Range la feuille dans le classeur.', ar: 'حط الورقة في الملف.' },
      note: 'الـ eur في الآخر بتتنطق «ُغ» — نفس نهاية professeur.' },
    { id: 'f-feuille', group: 'school', en: 'une feuille', ar: 'ورقة', pos: 'اسم', ipa: '/fœj/', say: 'فُوي', level: 'A1',
      ex: { en: 'Donne-moi une feuille, s\'il te plaît.', ar: 'اديني ورقة لو سمحت.' },
      note: 'مؤنثة. وبنفس الكلمة معناها «ورقة شجر» — السياق بيوضح.' },
    { id: 'f-livre', group: 'school', en: 'un livre', ar: 'كتاب', pos: 'اسم', ipa: '/livʁ/', say: 'ليڤغ', level: 'A1',
      ex: { en: 'Le livre de français, page dix.', ar: 'كتاب الفرنساوي، صفحة ١٠.' },
      note: 'مذكر. والجمع des livres — الـ s مبتتنطقش.' },
    { id: 'f-dico', group: 'school', en: 'un dictionnaire', ar: 'قاموس', pos: 'اسم', ipa: '/dik.sjɔ.nɛʁ/', say: 'ديكسيونير', level: 'A1',
      ex: { en: 'Cherche le mot dans le dictionnaire.', ar: 'دوّر على الكلمة في القاموس.' },
      note: 'مذكر، وآخره نطق «نير». في الليسيه بيختصروه dico.' },
    { id: 'f-calculatrice', group: 'school', en: 'une calculatrice', ar: 'آلة حاسبة', pos: 'اسم', ipa: '/kal.ky.la.tʁis/', say: 'كالكُولاتْغيس', level: 'A1',
      ex: { en: 'La calculatrice est interdite en français.', ar: 'الآلة الحاسبة ممنوعة في الفرنساوي.' },
      note: 'مؤنثة. لاحظ إنها مش «calculator» — النهاية -trice.' },
    { id: 'f-ciseaux', group: 'school', en: 'des ciseaux', ar: 'مقص', pos: 'اسم', ipa: '/si.zo/', say: 'سيزو', level: 'A1',
      ex: { en: 'Passe-moi les ciseaux.', ar: 'عدّيلي المقص.' },
      note: 'دايمًا جمع (des) — مفيش «un ciseau» بمعنى مقص في الكلام العادي.' },
    { id: 'f-colle', group: 'school', en: 'de la colle', ar: 'صمغ', pos: 'اسم', ipa: '/kɔl/', say: 'كول', level: 'A1',
      ex: { en: 'Il n\'y a plus de colle.', ar: 'مفيش صمغ خلاص.' },
      note: 'غير معدود، فبياخد de la. وفي النفي: il n\'y a pas de colle.' },
    { id: 'f-janvier', group: 'months', en: 'janvier', ar: 'يناير', pos: 'اسم', ipa: '/ʒɑ̃.vje/', say: 'جانڤيه', level: 'A1',
      ex: { en: 'Mon anniversaire est en janvier.', ar: 'عيد ميلادي في يناير.' },
      note: 'قبل الشهر بنقول en. والـ j بتتنطق [ʒ].' },
    { id: 'f-fevrier', group: 'months', en: 'février', ar: 'فبراير', pos: 'اسم', ipa: '/fe.vʁi.je/', say: 'فيڤْغيه', level: 'A1',
      ex: { en: 'Les vacances sont en février.', ar: 'الأجازة في فبراير.' },
      note: 'فيها é مش e. نطقها «فيڤغيه» — الـ r من الحلق.' },
    { id: 'f-mars', group: 'months', en: 'mars', ar: 'مارس', pos: 'اسم', ipa: '/maʁs/', say: 'ماغس', level: 'A1',
      ex: { en: 'Le printemps commence en mars.', ar: 'الربيع بيبدأ في مارس.' },
      note: 'آخر حرف s بيتنطق هنا، عكس معظم الكلمات.' },
    { id: 'f-avril', group: 'months', en: 'avril', ar: 'أبريل', pos: 'اسم', ipa: '/a.vʁil/', say: 'آڤْغيل', level: 'A1',
      ex: { en: 'En avril, il fait beau.', ar: 'في أبريل الجو بيبقى حلو.' },
      note: 'الـ l في الآخر بتتنطق. والكلمة بتبدأ بمتحرك فبنقول en avril.' },
    { id: 'f-mai', group: 'months', en: 'mai', ar: 'مايو', pos: 'اسم', ipa: '/mɛ/', say: 'ميه', level: 'A1',
      ex: { en: 'Les examens sont en mai.', ar: 'الامتحانات في مايو.' },
      note: 'قصيرة جدًا: «ميه». متتلخبطش مع mais = لكن (نفس النطق تقريبًا).' },
    { id: 'f-juin', group: 'months', en: 'juin', ar: 'يونيو', pos: 'اسم', ipa: '/ʒɥɛ̃/', say: 'چُوان', level: 'A1',
      ex: { en: 'Le 21 juin, c\'est la fête de la musique.', ar: '٢١ يونيو عيد الموسيقى.' },
      note: 'فيها صوت أنفي، والـ u بتضم الشفايف.' },
    { id: 'f-juillet', group: 'months', en: 'juillet', ar: 'يوليو', pos: 'اسم', ipa: '/ʒɥi.jɛ/', say: 'چُوييه', level: 'A1',
      ex: { en: 'Il fait très chaud en juillet.', ar: 'الجو حر جدًا في يوليو.' },
      note: 'فيها ll بتتنطق «ي». juillet مش «جويليت».' },
    { id: 'f-aout', group: 'months', en: 'août', ar: 'أغسطس', pos: 'اسم', ipa: '/u(t)/', say: 'أُوت', level: 'A1',
      ex: { en: 'Nous partons en août.', ar: 'إحنا مسافرين في أغسطس.' },
      note: 'أغرب شهر في النطق: «أُو» وخلاص. الـ t مبتتنطقش.' },
    { id: 'f-septembre', group: 'months', en: 'septembre', ar: 'سبتمبر', pos: 'اسم', ipa: '/sɛp.tɑ̃bʁ/', say: 'سيبتانبغ', level: 'A1',
      ex: { en: 'La rentrée est en septembre.', ar: 'بداية الدراسة في سبتمبر.' },
      note: 'أشهر بداية الدراسة، والكلمة rentrée معناها «العودة للمدارس».' },
    { id: 'f-octobre', group: 'months', en: 'octobre', ar: 'أكتوبر', pos: 'اسم', ipa: '/ɔk.tɔbʁ/', say: 'أوكتوبغ', level: 'A1',
      ex: { en: 'Nous sommes en octobre.', ar: 'إحنا في أكتوبر.' },
      note: 'كل شهور -bre بتخلص بنفس النهاية: octobre · novembre · décembre.' },
    { id: 'f-novembre', group: 'months', en: 'novembre', ar: 'نوفمبر', pos: 'اسم', ipa: '/nɔ.vɑ̃bʁ/', say: 'نوڤانبغ', level: 'A1',
      ex: { en: 'Je suis né le 5 novembre.', ar: 'أنا مولود ٥ نوفمبر.' },
      note: 'مع التاريخ بنقول le 5 novembre — اليوم قبل الشهر.' },
    { id: 'f-decembre', group: 'months', en: 'décembre', ar: 'ديسمبر', pos: 'اسم', ipa: '/de.sɑ̃bʁ/', say: 'ديسانبغ', level: 'A1',
      ex: { en: 'Les vacances de décembre commencent bientôt.', ar: 'أجازة ديسمبر بتبدأ قريب.' },
      note: 'فيها é في الأول وصوت أنفي في النص: ديسانبغ.' },
    { id: 'f-soixante', group: 'nums1', en: 'soixante', ar: '٦٠', pos: 'عدد', ipa: '/swa.sɑ̃t/', say: 'سواسانت', level: 'A1',
      ex: { en: 'Soixante minutes, c\'est une heure.', ar: '٦٠ دقيقة = ساعة.' },
      note: 'قاعدة مهمة: من ٦٠ لـ٦٩ بنجمع على soixante — مفيش كلمة لـ«سبعين» في الأساس.' },
    { id: 'f-soixantedix', group: 'nums1', en: 'soixante-dix', ar: '٧٠', pos: 'عدد', ipa: '/swa.sɑ̃t.dis/', say: 'سواسانت ديس', level: 'A1',
      ex: { en: 'Il a soixante-dix ans.', ar: 'عنده ٧٠ سنة.' },
      note: 'حرفيًا «ستين وعشرة». والـ x مبتتنطقش.' },
    { id: 'f-soixante-et-onze', group: 'nums1', en: 'soixante et onze', ar: '٧١', pos: 'عدد', ipa: '/swa.sɑ̃.t‿e ɔ̃z/', say: 'سواسانتيه أونز', level: 'A1',
      ex: { en: 'Page soixante et onze.', ar: 'صفحة ٧١.' },
      note: '٧١ هي الوحيدة في السبعينات اللي فيها «et». ٧٢ = soixante-douze.' },
    { id: 'f-quatrevingts', group: 'nums1', en: 'quatre-vingts', ar: '٨٠', pos: 'عدد', ipa: '/kat.ʁə.vɛ̃/', say: 'كاتْغُڤان', level: 'A1',
      ex: { en: 'Quatre-vingts élèves dans le lycée.', ar: '٨٠ طالب في الليسيه.' },
      note: 'حرفيًا «أربع عشرينات». فيها s في الآخر — وبتشيلها في ٨١.' },
    { id: 'f-quatrevingtun', group: 'nums1', en: 'quatre-vingt-un', ar: '٨١', pos: 'عدد', ipa: '/kat.ʁə.vɛ̃ œ̃/', say: 'كاتْغُڤانتان', level: 'A1',
      ex: { en: 'Il y a quatre-vingt-un livres.', ar: 'فيه ٨١ كتاب.' },
      note: 'لما ييجي رقم بعدها الـ s بتتشال، وبنقول «ڤانت» مش «ڤان».' },
    { id: 'f-quatrevingtdix', group: 'nums1', en: 'quatre-vingt-dix', ar: '٩٠', pos: 'عدد', ipa: '/kat.ʁə.vɛ̃.dis/', say: 'كاتْغُڤان ديس', level: 'A1',
      ex: { en: 'Quatre-vingt-dix pour cent.', ar: '٩٠ في المية.' },
      note: 'حرفيًا «٨٠ و١٠». ومن ٩٠ لـ٩٩ بنكمل على نفس الطريقة.' },
    { id: 'f-quatrevingtonze', group: 'nums1', en: 'quatre-vingt-onze', ar: '٩١', pos: 'عدد', ipa: '/kat.ʁə.vɛ̃ ɔ̃z/', say: 'كاتْغُڤان أونز', level: 'A1',
      ex: { en: 'Quatre-vingt-onze pages.', ar: '٩١ صفحة.' },
      note: 'زي ٧١ بالظبط بس على ٨٠: مفيش «et» هنا. ٩٢ = quatre-vingt-douze.' },
    { id: 'f-cent', group: 'nums1', en: 'cent', ar: '١٠٠', pos: 'عدد', ipa: '/sɑ̃/', say: 'سان', level: 'A1',
      ex: { en: 'Cent points sur cent.', ar: '١٠٠ من ١٠٠.' },
      note: 'cent = ١٠٠ · cent un = ١٠١ · deux cents = ٢٠٠ (بـ s لما تكون نهاية العدد).' }
  );
})();
/* ---- كلمات الوحدة ٢ (ب): هوايات وفنون · التعبير عن الذوق ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.fr;
  if (!L || L._w3) return;
  L._w3 = 1;

  L.words.push(
    { id: 'f-musique', group: 'hobbies', en: 'la musique', ar: 'الموسيقى', pos: 'اسم', ipa: '/la my.zik/', say: 'لا مُوزيك', level: 'A1',
      ex: { en: 'J\'écoute de la musique le soir.', ar: 'بسمع موسيقى بالليل.' },
      note: 'مؤنثة. والفعل اللي بيجي معاها غالبًا écouter de la musique.' },
    { id: 'f-cinema', group: 'hobbies', en: 'le cinéma', ar: 'السينما', pos: 'اسم', ipa: '/lə si.ne.ma/', say: 'لُو سينما', level: 'A1',
      ex: { en: 'On va au cinéma samedi.', ar: 'هنروح السينما السبت.' },
      note: 'مذكر، وبنقول au cinéma (à + le). الفيلم نفسه un film.' },
    { id: 'f-bd', group: 'hobbies', en: 'la BD', ar: 'القصص المصورة', pos: 'اسم', ipa: '/la be.de/', say: 'لا بيه ديه', level: 'A1',
      ex: { en: 'Je lis des BD au CDI.', ar: 'بقرا قصص مصورة في الـCDI.' },
      note: 'اختصار bande dessinée — مؤنثة، وبنقول la BD مش le BD.' },
    { id: 'f-jeuxvideo', group: 'hobbies', en: 'les jeux vidéo', ar: 'ألعاب الفيديو', pos: 'اسم', ipa: '/le ʒø vi.de.o/', say: 'ليه جُو ڤيديو', level: 'A1',
      ex: { en: 'Mon frère adore les jeux vidéo.', ar: 'أخويا بيعشق ألعاب الفيديو.' },
      note: 'دايمًا جمع. والفعل اللي بيجي معاها جمع: les jeux vidéo sont…' },
    { id: 'f-danse', group: 'hobbies', en: 'la danse', ar: 'الرقص', pos: 'اسم', ipa: '/la dɑ̃s/', say: 'لا دانس', level: 'A1',
      ex: { en: 'Elle fait de la danse depuis cinq ans.', ar: 'بترقص من ٥ سنين.' },
      note: 'مؤنثة. الرياضة/النشاط بـ faire de: faire de la danse.' },
    { id: 'f-litterature', group: 'hobbies', en: 'la littérature', ar: 'الأدب', pos: 'اسم', ipa: '/la li.te.ʁa.tyʁ/', say: 'لا ليتيراتُور', level: 'A1',
      ex: { en: 'La littérature française est célèbre.', ar: 'الأدب الفرنسي مشهور.' },
      note: 'مؤنثة. الكتاب اللي بتقراه un roman، والشعر la poésie.' },
    { id: 'f-internet', group: 'hobbies', en: 'Internet', ar: 'الإنترنت', pos: 'اسم', ipa: '/ɛ̃.tɛʁ.nɛt/', say: 'أنتيرنيت', level: 'A1',
      ex: { en: 'Je surfe sur Internet après les cours.', ar: 'بتصفح النت بعد الحصص.' },
      note: 'مذكر في الفرنساوي: le Net · sur Internet. والفعل surfer sur.' },
    { id: 'f-tennis', group: 'hobbies', en: 'le tennis', ar: 'التنس', pos: 'اسم', ipa: '/lə te.nis/', say: 'لُو تينيس', level: 'A1',
      ex: { en: 'Je joue au tennis le vendredi.', ar: 'بلعب تنس يوم الجمعة.' },
      note: 'اللعبة اللي فيها كرة ومنافس بـ jouer au: jouer au tennis.' },
    { id: 'f-peinture', group: 'hobbies', en: 'la peinture', ar: 'الرسم بالألوان / التصوير', pos: 'اسم', ipa: '/la pɛ̃.tyʁ/', say: 'لا بانْتُور', level: 'A1',
      ex: { en: 'La peinture, c\'est mon passe-temps préféré.', ar: 'الرسم هوايتي المفضلة.' },
      note: 'بتفرق عن le dessin: peinture بألوان، وdessin بالرصاص.' },
    { id: 'f-dessin', group: 'hobbies', en: 'le dessin', ar: 'الرسم بالرصاص', pos: 'اسم', ipa: '/lə de.sɛ̃/', say: 'لُو ديسان', level: 'A1',
      ex: { en: 'Elle fait du dessin tous les jours.', ar: 'بترسم كل يوم.' },
      note: 'الفعل dessiner. والنشاط faire du dessin.' },
    { id: 'f-sculpture', group: 'hobbies', en: 'la sculpture', ar: 'النحت', pos: 'اسم', ipa: '/la skyl.tyʁ/', say: 'لا سكُولتُور', level: 'A1',
      ex: { en: 'La sculpture demande de la patience.', ar: 'النحت محتاج صبر.' },
      note: 'مؤنثة. النحات un sculpteur — ومؤنثه une sculptrice.' },
    { id: 'f-theatre', group: 'hobbies', en: 'le théâtre', ar: 'المسرح', pos: 'اسم', ipa: '/lə te.ɑtʁ/', say: 'لُو تياتْغ', level: 'A1',
      ex: { en: 'Nous allons au théâtre ce soir.', ar: 'إحنا رايحين المسرح النهارده بالليل.' },
      note: 'فيه é وقبعة على الـ a. وبنقول au théâtre.' },
    { id: 'f-cirque', group: 'hobbies', en: 'le cirque', ar: 'السيرك', pos: 'اسم', ipa: '/lə siʁk/', say: 'لُو سيرك', level: 'A1',
      ex: { en: 'Les enfants aiment le cirque.', ar: 'الأطفال بيحبوا السيرك.' },
      note: 'آخره qu بتتنطق «ك» — نفس نهاية musique.' },
    { id: 'f-recreation', group: 'hobbies', en: 'la récréation', ar: 'الفُسحة', pos: 'اسم', ipa: '/la ʁe.kʁe.a.sjɔ̃/', say: 'لا رييكْغياسيون', level: 'A1',
      ex: { en: 'On joue dans la cour pendant la récréation.', ar: 'بنلعب في الفناء وقت الفسحة.' },
      note: 'في الكلام بيختصروها la récré. وفيها é في الأول.' },
    { id: 'f-basket', group: 'hobbies', en: 'le basket', ar: 'كرة السلة', pos: 'اسم', ipa: '/lə bas.kɛt/', say: 'لُو باسكيت', level: 'A1',
      ex: { en: 'Il joue au basket au lycée.', ar: 'بيلعب سلة في الليسيه.' },
      note: 'اختصار basketball. الفعل jouer au basket.' },
    { id: 'f-natation', group: 'hobbies', en: 'la natation', ar: 'السباحة', pos: 'اسم', ipa: '/la na.ta.sjɔ̃/', say: 'لا ناتاسيون', level: 'A1',
      ex: { en: 'La natation, c\'est bon pour la santé.', ar: 'السباحة كويسة للصحة.' },
      note: 'مؤنثة. السباحة كرياضة بـ faire de: faire de la natation.' },
    { id: 'f-adore', group: 'tastes', en: 'j\'adore…', ar: 'أنا بعشق…', pos: 'تعبير', ipa: '/ʒa.dɔʁ/', say: 'چادوغ', level: 'A1',
      ex: { en: 'J\'adore la musique rap.', ar: 'أنا بعشق موسيقى الراب.' },
      note: 'أقوى درجة حب. بعدها اسم أو فعل في المصدر: j\'adore lire.' },
    { id: 'f-jaime', group: 'tastes', en: 'j\'aime…', ar: 'أنا بحب…', pos: 'تعبير', ipa: '/ʒɛm/', say: 'چيم', level: 'A1',
      ex: { en: 'J\'aime le dessin et la musique.', ar: 'بحب الرسم والموسيقى.' },
      note: 'أضعف من j\'adore. وفيها وصل: je + aime = چيم.' },
    { id: 'f-jaimepas', group: 'tastes', en: 'je n\'aime pas…', ar: 'أنا مش بحب…', pos: 'تعبير', ipa: '/ʒə nɛm pa/', say: 'چُو نيم با', level: 'A1',
      ex: { en: 'Je n\'aime pas le foot.', ar: 'مش بحب الكورة.' },
      note: 'النفي حوالين الفعل. وبعدها أداة معرفة (le/la/les) عادي — مش de.' },
    { id: 'f-deteste', group: 'tastes', en: 'je déteste…', ar: 'أنا بكره…', pos: 'تعبير', ipa: '/ʒə de.tɛst/', say: 'چُو ديتيست', level: 'A1',
      ex: { en: 'Je déteste attendre.', ar: 'بكره الاستنى.' },
      note: 'أقوى درجة كره. مفيش «je n\'aime pas beaucoup» بعدها — دي درجة أقل.' },
    { id: 'f-prefere', group: 'tastes', en: 'je préfère…', ar: 'أنا بفضّل…', pos: 'تعبير', ipa: '/ʒə pʁe.fɛʁ/', say: 'چُو بْغيفير', level: 'A1',
      ex: { en: 'Je préfère le basket au tennis.', ar: 'بفضّل السلة على التنس.' },
      note: 'من أفعال -er بس فيها é في النهاية: je préfère (مش je préfére).' },
    { id: 'f-fandep', group: 'tastes', en: 'je suis fan de…', ar: 'أنا معجب بـ…', pos: 'تعبير', ipa: '/ʒə sɥi fan də/', say: 'چُو سُوي فان دُو', level: 'A1',
      ex: { en: 'Je suis fan de BD.', ar: 'أنا معجب بالقصص المصورة.' },
      note: 'تعبير شبابي شائع. بعدها de + الاسم — مش أداة معرفة.' },
    { id: 'f-cameplait', group: 'tastes', en: 'ça me plaît', ar: 'بيعجبني', pos: 'تعبير', ipa: '/sa mə plɛ/', say: 'سا مُو بليه', level: 'A1',
      ex: { en: 'Ce film, ça me plaît beaucoup.', ar: 'الفيلم ده بيعجبني جدًا.' },
      note: 'النفي: ça ne me plaît pas. الفاعل هنا ça، والضمير me بيتغير: ça te plaît ?' },
    { id: 'f-uneheure', group: 'tastes', en: 'mon passe-temps préféré', ar: 'هوايتي المفضلة', pos: 'تعبير', ipa: '/mɔ̃ pas.tɑ̃ pʁe.fe.ʁe/', say: 'مون باستان بْغيفيري', level: 'A1',
      ex: { en: 'Mon passe-temps préféré, c\'est la lecture.', ar: 'هوايتي المفضلة هي القراءة.' },
      note: 'تعبير جاهز يفتح أي موضوع تعبير عن الهوايات. وبعده c\'est + الاسم.' }
  );
})();
/* ---- كلمات الوحدة ٣ (أ): أماكن الليسيه · أشياء الفصل ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.fr;
  if (!L || L._w4) return;
  L._w4 = 1;

  L.words.push(
    { id: 'f-lycee', group: 'places', en: 'le lycée', ar: 'المدرسة الثانوية', pos: 'اسم', ipa: '/lə li.se/', say: 'لُو ليسيه', level: 'A1',
      ex: { en: 'Mon lycée est grand.', ar: 'مدرستي كبيرة.' },
      note: 'الليسيه = الثانوي. والمدرسة الإعدادية collège، والابتدائية école primaire.' },
    { id: 'f-cour', group: 'places', en: 'la cour de récréation', ar: 'فناء المدرسة', pos: 'اسم', ipa: '/la kuʁ də ʁe.kʁe.a.sjɔ̃/', say: 'لا كور دُو رييكْغياسيون', level: 'A1',
      ex: { en: 'Les élèves jouent dans la cour.', ar: 'الطلبة بيلعبوا في الفناء.' },
      note: 'في الكلام: la cour وخلاص. cour (فناء) مش cours (حصة) — حرف s بيفرق.' },
    { id: 'f-terrain', group: 'places', en: 'le terrain de sport', ar: 'ملعب الرياضة', pos: 'اسم', ipa: '/lə tɛ.ʁɛ̃ də spɔʁ/', say: 'لُو تيرين دُو سبور', level: 'A1',
      ex: { en: 'Le terrain de sport est derrière le gymnase.', ar: 'الملعب ورا الجيمناز.' },
      note: 'terrain = أرض/ملعب. ونفس الكلمة بتستخدم في «ملعب كورة» مع terrain de foot.' },
    { id: 'f-gymnase', group: 'places', en: 'le gymnase', ar: 'صالة الألعاب الرياضية', pos: 'اسم', ipa: '/lə ʒim.naz/', say: 'لُو جيمناز', level: 'A1',
      ex: { en: 'Le cours d\'EPS est au gymnase.', ar: 'حصة الرياضة في الجيمناز.' },
      note: 'الـ g هنا بتتنطق [ʒ] لأن بعدها y. من كلمات قاعدة الصوت في الوحدة.' },
    { id: 'f-self', group: 'places', en: 'le self', ar: 'كانتين المدرسة', pos: 'اسم', ipa: '/lə sɛlf/', say: 'لُو سيلف', level: 'A1',
      ex: { en: 'On mange au self à midi.', ar: 'بنأكل في الكانتين الضهر.' },
      note: 'اختصار self-service. بنقول au self (à + le) — مش في الـself.' },
    { id: 'f-cdi', group: 'places', en: 'le CDI', ar: 'مكتبة المدرسة', pos: 'اسم', ipa: '/lə se.de.i/', say: 'لُو سيه ديه إي', level: 'A1',
      ex: { en: 'Je lis des magazines au CDI.', ar: 'بقرا مجلات في الـCDI.' },
      note: 'اختصار Centre de Documentation et d\'Information. مذكر، وبنقول au CDI.' },
    { id: 'f-salledeclasse', group: 'places', en: 'la salle de classe', ar: 'الفصل', pos: 'اسم', ipa: '/la sal də klas/', say: 'لا سال دُو كلاس', level: 'A1',
      ex: { en: 'La salle de classe est au premier étage.', ar: 'الفصل في الدور الأول.' },
      note: 'salle = قاعة. وحصص المواد بتتعمل في salles مختلفة.' },
    { id: 'f-biblio', group: 'places', en: 'la bibliothèque', ar: 'المكتبة', pos: 'اسم', ipa: '/la bi.bli.jɔ.tɛk/', say: 'لا بيبليوتيك', level: 'A1',
      ex: { en: 'La bibliothèque est à côté du CDI.', ar: 'المكتبة جنب الـCDI.' },
      note: 'مؤنثة. القاعدة: -thèque في الآخر زي discothèque.' },
    { id: 'f-cantine', group: 'places', en: 'la cantine', ar: 'المطعم / الكانتين', pos: 'اسم', ipa: '/la kɑ̃.tin/', say: 'لا كانتين', level: 'A1',
      ex: { en: 'Il n\'y a pas de cantine dans mon lycée.', ar: 'مفيش كانتين في مدرستي.' },
      note: 'قريبة من le self، لكن cantine مطعم أكل، وself خدمة ذاتية.' },
    { id: 'f-grille', group: 'places', en: 'la grille', ar: 'بوابة المدرسة الحديدية', pos: 'اسم', ipa: '/la ɡʁij/', say: 'لا جْغيّ', level: 'A1',
      ex: { en: 'On se retrouve devant la grille.', ar: 'هنتقابل قدام البوابة.' },
      note: 'll بتتنطق «ي» — جْغيّ. البوابة العادية une porte.' },
    { id: 'f-tableau', group: 'class', en: 'le tableau', ar: 'السبورة', pos: 'اسم', ipa: '/lə ta.blo/', say: 'لُو تابلو', level: 'A1',
      ex: { en: 'Écris la date au tableau.', ar: 'اكتب التاريخ على السبورة.' },
      note: 'مذكر. والسبورة الذكية le TBI (tableau blanc interactif).' },
    { id: 'f-tbi', group: 'class', en: 'le TBI', ar: 'السبورة الذكية', pos: 'اسم', ipa: '/lə te.be.i/', say: 'لُو تيه بيه إي', level: 'A1',
      ex: { en: 'Le prof écrit sur le TBI.', ar: 'المدرّس بيكتب على السبورة الذكية.' },
      note: 'اختصار tableau blanc interactif — مذكر.' },
    { id: 'f-corbeille', group: 'class', en: 'la corbeille à papier', ar: 'سلة المهملات', pos: 'اسم', ipa: '/la kɔʁ.bɛj a pa.pje/', say: 'لا كوربيه آ بابیيه', level: 'A1',
      ex: { en: 'Jette le papier dans la corbeille.', ar: 'ارمي الورقة في السلة.' },
      note: 'في الكلام بيقولوا la corbeille وخلاص.' },
    { id: 'f-table', group: 'class', en: 'la table', ar: 'الترابيزة', pos: 'اسم', ipa: '/la tabl/', say: 'لا تابْل', level: 'A1',
      ex: { en: 'Mon livre est sur la table.', ar: 'كتابي على الترابيزة.' },
      note: 'مؤنثة. والترابيزة اللي بتكتب عليها في الفصل un pupitre.' },
    { id: 'f-ordinateur', group: 'class', en: 'l\'ordinateur', ar: 'الكمبيوتر', pos: 'اسم', ipa: '/lɔʁ.di.na.tœʁ/', say: 'لورديناتُغ', level: 'A1',
      ex: { en: 'Il y a un ordinateur dans la salle.', ar: 'فيه كمبيوتر في الفصل.' },
      note: 'مذكر بس بيبدأ بمتحرك، فبنقول l\'ordinateur مش le ordinateur.' },
    { id: 'f-horloge', group: 'class', en: 'l\'horloge', ar: 'الساعة الحيط', pos: 'اسم', ipa: '/lɔʁ.lɔʒ/', say: 'لورلوج', level: 'A1',
      ex: { en: 'L\'horloge de la classe est en panne.', ar: 'ساعة الفصل بايظة.' },
      note: 'h صامتة فبنقول l\'horloge. والساعة اللي في إيدك une montre — فرق مهم.' },
    { id: 'f-chaise', group: 'class', en: 'la chaise', ar: 'الكرسي', pos: 'اسم', ipa: '/la ʃɛz/', say: 'لا شيز', level: 'A1',
      ex: { en: 'Assieds-toi sur la chaise.', ar: 'اقعد على الكرسي.' },
      note: 'مؤنثة. والكرسي اللي فيه مسند un fauteuil.' },
    { id: 'f-bureau', group: 'class', en: 'le bureau', ar: 'المكتب', pos: 'اسم', ipa: '/lə by.ʁo/', say: 'لُو بُورو', level: 'A1',
      ex: { en: 'Le bureau du prof est devant le tableau.', ar: 'مكتب المدرّس قدام السبورة.' },
      note: 'نفس الكلمة معناها «مكتب عمل» — زي مكتب المدير.' },
    { id: 'f-globe', group: 'class', en: 'le globe terrestre', ar: 'الكرة الأرضية', pos: 'اسم', ipa: '/lə ɡlɔb tɛ.ʁɛstʁ/', say: 'لُو جلوب تيريستْغ', level: 'A1',
      ex: { en: 'Le globe est sur l\'armoire.', ar: 'الكرة الأرضية على الدولاب.' },
      note: 'globe لوحدها = كرة. terrestre = أرضية.' },
    { id: 'f-cartedefrance', group: 'class', en: 'la carte de France', ar: 'خريطة فرنسا', pos: 'اسم', ipa: '/la kaʁt də fʁɑ̃s/', say: 'لا كارت دُو فْغانس', level: 'A1',
      ex: { en: 'Il y a une carte de France au mur.', ar: 'فيه خريطة فرنسا على الحيطة.' },
      note: 'carte = خريطة أو كارت. ومعاها de + اسم البلد.' },
    { id: 'f-squelette', group: 'class', en: 'le squelette', ar: 'الهيكل العظمي', pos: 'اسم', ipa: '/lə skə.lɛt/', say: 'لُو سكُوليت', level: 'A1',
      ex: { en: 'Le squelette est dans la salle de SVT.', ar: 'الهيكل العظمي في فصل العلوم.' },
      note: 'بيظهر في فصل العلوم (SVT) مش الفرنساوي — بس الكلمة في الملزمة.' },
    { id: 'f-porte', group: 'class', en: 'la porte', ar: 'الباب', pos: 'اسم', ipa: '/la pɔʁt/', say: 'لا بورت', level: 'A1',
      ex: { en: 'Ferme la porte, s\'il te plaît.', ar: 'اقفل الباب لو سمحت.' },
      note: 'مؤنثة. والبوابة الحديدية la grille.' },
    { id: 'f-fenetre', group: 'class', en: 'la fenêtre', ar: 'الشباك', pos: 'اسم', ipa: '/la fə.nɛtʁ/', say: 'لا فْنيتْغ', level: 'A1',
      ex: { en: 'Ouvre la fenêtre, il fait chaud.', ar: 'افتح الشباك، الجو حر.' },
      note: 'فيها ê مفتوحة. الـ e الأولى بتتدوّر خفيفة.' }
  );
})();
/* ---- كلمات الوحدة ٣ (ب): المواد · الأيام والأوقات · الـCDI ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.fr;
  if (!L || L._w5) return;
  L._w5 = 1;

  L.words.push(
    { id: 'f-francais', group: 'subjects', en: 'le français', ar: 'الفرنساوي (مادة)', pos: 'اسم', ipa: '/lə fʁɑ̃.sɛ/', say: 'لُو فْغانسيه', level: 'A1',
      ex: { en: 'Le cours de français est à neuf heures.', ar: 'حصة الفرنساوي الساعة ٩.' },
      note: 'بحرف صغير. ونفس الكلمة معناها «اللغة الفرنسية» والجنسية الفرنسية (مؤنثها française).' },
    { id: 'f-maths', group: 'subjects', en: 'les maths', ar: 'الرياضيات', pos: 'اسم', ipa: '/le mat/', say: 'ليه مات', level: 'A1',
      ex: { en: 'J\'ai maths le lundi matin.', ar: 'عندي رياضة صباح الاتنين.' },
      note: 'دايمًا جمع (les maths) — ومفيش «la math» في الكلام المدرسي.' },
    { id: 'f-anglais', group: 'subjects', en: 'l\'anglais', ar: 'الإنجليزي', pos: 'اسم', ipa: '/lɑ̃.ɡlɛ/', say: 'لانجليه', level: 'A1',
      ex: { en: 'L\'anglais est facile pour moi.', ar: 'الإنجليزي سهل بالنسبالي.' },
      note: 'بيبدأ بمتحرك فبنقول l\'anglais. مؤنث في الأصل (la langue anglaise) لكن بييجي مع l\'.' },
    { id: 'f-allemand', group: 'subjects', en: 'l\'allemand', ar: 'الألماني', pos: 'اسم', ipa: '/lal.mɑ̃/', say: 'لالْمان', level: 'A1',
      ex: { en: 'Elle apprend l\'allemand depuis deux ans.', ar: 'بتتعلم ألماني من سنتين.' },
      note: 'برضه بياخد l\' لأنه بادئ بمتحرك.' },
    { id: 'f-histoire', group: 'subjects', en: 'l\'histoire', ar: 'التاريخ', pos: 'اسم', ipa: '/lis.twaʁ/', say: 'ليستوار', level: 'A1',
      ex: { en: 'Le prof d\'histoire est sympa.', ar: 'مدرّس التاريخ لطيف.' },
      note: 'h صامتة → l\'histoire. وفيها واو في الآخر: «توار».' },
    { id: 'f-physique', group: 'subjects', en: 'la physique', ar: 'الفيزياء', pos: 'اسم', ipa: '/la fi.zik/', say: 'لا فيزيك', level: 'A1',
      ex: { en: 'La physique, c\'est difficile.', ar: 'الفيزياء صعبة.' },
      note: 'مؤنثة. والكيمياء la chimie — الاتنين في مادة sciences physiques.' },
    { id: 'f-eps', group: 'subjects', en: 'l\'EPS', ar: 'التربية الرياضية', pos: 'اسم', ipa: '/le ə.pe.ɛs/', say: 'ليه أُو بيه إس', level: 'A1',
      ex: { en: 'L\'EPS est au terrain de sport.', ar: 'حصة الرياضة في الملعب.' },
      note: 'اختصار Éducation Physique et Sportive — مؤنثة، بس بنستخدم l\'.' },
    { id: 'f-geo', group: 'subjects', en: 'la géographie', ar: 'الجغرافيا', pos: 'اسم', ipa: '/la ʒe.ɔ.ɡʁa.fi/', say: 'لا جيأوغْغافي', level: 'A1',
      ex: { en: 'En géographie, on étudie les pays.', ar: 'في الجغرافيا بندرس البلدان.' },
      note: 'بتختصر géo. والـ g الأولى [ʒ] والتانية [g].' },
    { id: 'f-civique', group: 'subjects', en: 'l\'éducation civique', ar: 'التربية الوطنية', pos: 'اسم', ipa: '/le.dy.ka.sjɔ̃ si.vik/', say: 'لييدُوكاسيون سيڤيك', level: 'A1',
      ex: { en: 'L\'éducation civique parle du droit et des lois.', ar: 'التربية الوطنية بتتكلم عن الحق والقوانين.' },
      note: 'مؤنثة. الكلمة طويلة — في الكلام بيقولوا l\'EC.' },
    { id: 'f-musicale', group: 'subjects', en: 'l\'éducation musicale', ar: 'التربية الموسيقية', pos: 'اسم', ipa: '/le.dy.ka.sjɔ̃ my.zi.kal/', say: 'لييدُوكاسيون مُوزيكال', level: 'A1',
      ex: { en: 'On chante en éducation musicale.', ar: 'بنغني في التربية الموسيقية.' },
      note: 'مؤنثة، وبنقول l\'éducation musicale. الحصة نفسها un cours de musique.' },
    { id: 'f-arts', group: 'subjects', en: 'les arts plastiques', ar: 'التربية الفنية', pos: 'اسم', ipa: '/le.z‿aʁ plas.tik/', say: 'ليزار بلاستيك', level: 'A1',
      ex: { en: 'En arts plastiques, on dessine et on peint.', ar: 'في التربية الفنية بنرسم ونلوّن.' },
      note: 'جمع دايمًا، وفيه وصل: les arts = ليزار.' },
    { id: 'f-techno', group: 'subjects', en: 'la technologie', ar: 'التكنولوجيا', pos: 'اسم', ipa: '/la tɛk.nɔ.lɔ.ʒi/', say: 'لا تيكنولوجي', level: 'A1',
      ex: { en: 'La technologie, c\'est mon cours préféré.', ar: 'التكنولوجيا حصتي المفضلة.' },
      note: 'مؤنثة. الـ ch في technologie بتتنطق «ك» مش «ش».' },
    { id: 'f-chimie', group: 'subjects', en: 'la chimie', ar: 'الكيمياء', pos: 'اسم', ipa: '/la ʃi.mi/', say: 'لا شيمي', level: 'A1',
      ex: { en: 'La chimie et la physique sont ensemble.', ar: 'الكيمياء والفيزياء مع بعض.' },
      note: 'ch هنا بتتنطق «ش» زي معظم الكلمات الفرنسية.' },
    { id: 'f-svt', group: 'subjects', en: 'les SVT', ar: 'علوم الحياة والأرض', pos: 'اسم', ipa: '/le ɛs.ve.te/', say: 'ليه إس ڤيه تيه', level: 'A1',
      ex: { en: 'En SVT, on étudie le corps humain.', ar: 'في العلوم بندرس جسم الإنسان.' },
      note: 'اختصار Sciences de la Vie et de la Terre — جمع دايمًا (les).' },
    { id: 'f-lundi', group: 'days', en: 'lundi', ar: 'الاتنين', pos: 'اسم', ipa: '/lœ̃.di/', say: 'لاندي', level: 'A1',
      ex: { en: 'Lundi, j\'ai français à huit heures.', ar: 'يوم الاتنين عندي فرنساوي الساعة ٨.' },
      note: 'الأيام بحرف صغير. وقبلها بنقول le lundi (كل يوم اثنين) أو lundi (الاتنين الجاي).' },
    { id: 'f-mardi', group: 'days', en: 'mardi', ar: 'الثلاثاء', pos: 'اسم', ipa: '/maʁ.di/', say: 'ماردي', level: 'A1',
      ex: { en: 'Mardi, c\'est le cours d\'EPS.', ar: 'الثلاثاء حصة الرياضة.' },
      note: 'الـ r من الحلق: «ماغدي» مش «ماردي» بالإنجليزي.' },
    { id: 'f-mercredi', group: 'days', en: 'mercredi', ar: 'الأربع', pos: 'اسم', ipa: '/mɛʁ.kʁə.di/', say: 'ميركْغُدي', level: 'A1',
      ex: { en: 'Mercredi, il n\'y a pas de cours l\'après-midi.', ar: 'الأربع مفيش حصص بعد الضهر.' },
      note: 'أغلب الليسيهات في فرنسا بتخلص بدري يوم الأربع.' },
    { id: 'f-jeudi', group: 'days', en: 'jeudi', ar: 'الخميس', pos: 'اسم', ipa: '/ʒø.di/', say: 'جُودي', level: 'A1',
      ex: { en: 'Jeudi, j\'ai le club de lecture.', ar: 'الخميس عندي نادي القراءة.' },
      note: 'من كلمات صوت [ʒ]. ومتتلخبطش مع jeu = لعبة.' },
    { id: 'f-vendredi', group: 'days', en: 'vendredi', ar: 'الجمعة', pos: 'اسم', ipa: '/vɑ̃.dʁə.di/', say: 'ڤاندْغُدي', level: 'A1',
      ex: { en: 'Vendredi, on finit à trois heures.', ar: 'الجمعة بنخلص الساعة ٣.' },
      note: 'فيه صوت أنفي في الأول: ڤان.' },
    { id: 'f-samedi', group: 'days', en: 'samedi', ar: 'السبت', pos: 'اسم', ipa: '/sam.di/', say: 'سامدي', level: 'A1',
      ex: { en: 'Samedi, je joue au basket.', ar: 'السبت بلعب سلة.' },
      note: 'في فرنسا السبت يوم دراسة في بعض المدارس، والأحد أجازة.' },
    { id: 'f-dimanche', group: 'days', en: 'dimanche', ar: 'الأحد', pos: 'اسم', ipa: '/di.mɑ̃ʃ/', say: 'ديمانش', level: 'A1',
      ex: { en: 'Dimanche, on se repose.', ar: 'الأحد بنستريح.' },
      note: 'آخره che بتتنطق «ش». ونفس الكلمة معناها «يوم الأحد» كأجازة.' },
    { id: 'f-matin', group: 'days', en: 'le matin', ar: 'الصبح', pos: 'اسم', ipa: '/lə ma.tɛ̃/', say: 'لُو ماتان', level: 'A1',
      ex: { en: 'Le matin, je me lève à sept heures.', ar: 'الصبح بصحى الساعة ٧.' },
      note: 'بنقول le matin أو du matin. والصباح كتحية bonjour.' },
    { id: 'f-apresmidi', group: 'days', en: 'l\'après-midi', ar: 'بعد الضهر', pos: 'اسم', ipa: '/la.pʁɛ.mi.di/', say: 'لابْغيه ميدي', level: 'A1',
      ex: { en: 'L\'après-midi, j\'ai deux cours.', ar: 'بعد الضهر عندي حصتين.' },
      note: 'بيبدأ بمتحرك → l\'après-midi. مذكر مع إنه بادئ بـ l\'.' },
    { id: 'f-soir', group: 'days', en: 'le soir', ar: 'بالليل (بدري)', pos: 'اسم', ipa: '/lə swaʁ/', say: 'لُو سوار', level: 'A1',
      ex: { en: 'Le soir, je révise mes leçons.', ar: 'بالليل براجع دروسي.' },
      note: 'soir = من المغرب لحد النوم. nuit = الليل المتأخر.' },
    { id: 'f-nuit', group: 'days', en: 'la nuit', ar: 'الليل', pos: 'اسم', ipa: '/la nɥi/', say: 'لا نُوي', level: 'A1',
      ex: { en: 'Il dort huit heures par nuit.', ar: 'بينام ٨ ساعات في الليلة.' },
      note: 'مؤنثة. bonsoir للتحية، وbonne nuit قبل النوم.' },
    { id: 'f-repas', group: 'days', en: 'le repas', ar: 'الوجبة', pos: 'اسم', ipa: '/lə ʁə.pa/', say: 'لُو غُبا', level: 'A1',
      ex: { en: 'Le repas est à midi au self.', ar: 'الوجبة الضهر في الكانتين.' },
      note: 'الأكلات: le petit-déjeuner · le déjeuner · le dîner.' },
    { id: 'f-sortie', group: 'days', en: 'la sortie', ar: 'الخروج / نهاية اليوم', pos: 'اسم', ipa: '/la sɔʁ.ti/', say: 'لا سوغتي', level: 'A1',
      ex: { en: 'À la sortie, on va au CDI.', ar: 'وقت الخروج بنروح الـCDI.' },
      note: 'مؤنثة. sortie = خروج، وentrée = دخول.' },
    { id: 'f-midi', group: 'days', en: 'midi', ar: 'الضهر (١٢:٠٠)', pos: 'اسم', ipa: '/mi.di/', say: 'ميدي', level: 'A1',
      ex: { en: 'Il est midi, on mange !', ar: 'الساعة ١٢، يلا نأكل!' },
      note: 'بنقول il est midi من غير heures. ونفس الحاجة minuit = ١٢ بالليل.' },
    { id: 'f-cdibd', group: 'cdi', en: 'des BD', ar: 'قصص مصورة', pos: 'اسم', ipa: '/de be.de/', say: 'ديه بيه ديه', level: 'A1',
      ex: { en: 'Il y a des BD au CDI.', ar: 'فيه قصص مصورة في الـCDI.' },
      note: 'جمع بـ des → لو عايز تعرّفهم: ce sont des BD.' },
    { id: 'f-magazines', group: 'cdi', en: 'des magazines', ar: 'مجلات', pos: 'اسم', ipa: '/de ma.ɡa.zin/', say: 'ديه ماجازين', level: 'A1',
      ex: { en: 'Je lis des magazines de sport.', ar: 'بقرا مجلات رياضة.' },
      note: 'نفس الكلمة في الإنجليزي بمعنى مختلف شوية — هنا مجلة مصورة.' },
    { id: 'f-romans', group: 'cdi', en: 'des romans', ar: 'روايات', pos: 'اسم', ipa: '/de ʁɔ.mɑ̃/', say: 'ديه غومان', level: 'A1',
      ex: { en: 'Elle emprunte des romans chaque semaine.', ar: 'بتستعير روايات كل أسبوع.' },
      note: 'roman = رواية. القصة القصيرة une nouvelle.' },
    { id: 'f-atlas', group: 'cdi', en: 'des atlas', ar: 'أطالس', pos: 'اسم', ipa: '/de.z‿at.las/', say: 'ديزاتلاس', level: 'A1',
      ex: { en: 'Les atlas sont sur l\'étagère.', ar: 'الأطالس على الرف.' },
      note: 'فيه وصل: des atlas = ديزاتلاس. والكلمة نفسها مبتاخدش s في المفرد.' },
    { id: 'f-dvd', group: 'cdi', en: 'des DVD', ar: 'أقراص فيديو', pos: 'اسم', ipa: '/de de.ve.de/', say: 'ديه ديه ڤيه ديه', level: 'A1',
      ex: { en: 'On regarde des DVD en classe.', ar: 'بنشوف أفلام في الفصل.' },
      note: 'بيتكتب DVD بحروف كبيرة، والجمع بياخد des.' },
    { id: 'f-encyclopedies', group: 'cdi', en: 'des encyclopédies', ar: 'موسوعات', pos: 'اسم', ipa: '/de.z‿ɑ̃.si.klɔ.pe.di/', say: 'ديزانسيكلوبيدي', level: 'A1',
      ex: { en: 'Les encyclopédies sont au CDI.', ar: 'الموسوعات في الـCDI.' },
      note: 'جمع، ومفردها une encyclopédie. فيها é في الآخر.' },
    { id: 'f-revues', group: 'cdi', en: 'des revues', ar: 'دوريات', pos: 'اسم', ipa: '/de ʁə.vy/', say: 'ديه غُڤُو', level: 'A1',
      ex: { en: 'Il y a des revues scientifiques.', ar: 'فيه دوريات علمية.' },
      note: 'revue = مجلة متخصصة. magazine أعم.' },
    { id: 'f-cd', group: 'cdi', en: 'des CD', ar: 'أقراص موسيقى', pos: 'اسم', ipa: '/de se.de/', say: 'ديه سيه ديه', level: 'A1',
      ex: { en: 'On écoute des CD en musique.', ar: 'بنسمع أقراص في حصة الموسيقى.' },
      note: 'زي DVD بالظبط في الاستخدام.' },
    { id: 'f-prof', group: 'cdi', en: 'le prof', ar: 'المدرّس', pos: 'اسم', ipa: '/lə pʁɔf/', say: 'لُو بْغوف', level: 'A1',
      ex: { en: 'Le prof de maths est sévère.', ar: 'مدرّس الرياضيات صارم.' },
      note: 'اختصار professeur. مؤنثه la prof — نفس الشكل.' }
  );
})();
/* ---- كلمات الوحدة ٤ (أ): أعضاء الجسم · العائلة والحيوانات ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.fr;
  if (!L || L._w6) return;
  L._w6 = 1;

  L.words.push(
    { id: 'f-tete', group: 'body', en: 'la tête', ar: 'الرأس', pos: 'اسم', ipa: '/la tɛt/', say: 'لا تيت', level: 'A1',
      ex: { en: 'J\'ai mal à la tête.', ar: 'عندي صداع.' },
      note: 'في التعبير عن الوجع بنقول avoir mal à + العضو: mal à la tête · mal au ventre.' },
    { id: 'f-cheveux', group: 'body', en: 'les cheveux', ar: 'الشعر', pos: 'اسم', ipa: '/le ʃə.vø/', say: 'ليه شُڤُو', level: 'A1',
      ex: { en: 'Elle a les cheveux longs.', ar: 'شعرها طويل.' },
      note: 'دايمًا جمع. مع الوصف بنقول il a les cheveux + صفة، مش «ses cheveux».' },
    { id: 'f-yeux', group: 'body', en: 'les yeux', ar: 'العينين', pos: 'اسم', ipa: '/le.z‿jø/', say: 'ليزيُو', level: 'A1',
      ex: { en: 'Il a les yeux verts.', ar: 'عينيه خضرا.' },
      note: 'جمع شاذ: المفرد un œil، والجمع les yeux. فيه وصل: ليزيُو.' },
    { id: 'f-nez', group: 'body', en: 'le nez', ar: 'الأنف', pos: 'اسم', ipa: '/lə ne/', say: 'لُو نيه', level: 'A1',
      ex: { en: 'Il a un petit nez.', ar: 'عنده أنف صغير.' },
      note: 'آخر حرف z مبتتنطقش. ونفس الكلمة في «ça sent bon» مش موجودة.' },
    { id: 'f-bouche', group: 'body', en: 'la bouche', ar: 'الفم', pos: 'اسم', ipa: '/la buʃ/', say: 'لا بوش', level: 'A1',
      ex: { en: 'Ouvre la bouche, s\'il te plaît.', ar: 'افتح بقك لو سمحت.' },
      note: 'مؤنثة، وآخرها che بتتنطق «ش».' },
    { id: 'f-oreille', group: 'body', en: 'l\'oreille', ar: 'الودن', pos: 'اسم', ipa: '/lɔ.ʁɛj/', say: 'لوريي', level: 'A1',
      ex: { en: 'J\'ai mal à l\'oreille.', ar: 'ودني بتوجعني.' },
      note: 'مؤنثة، وبتاخد l\' عادي. الـ ll بتتنطق «ي».' },
    { id: 'f-main', group: 'body', en: 'la main', ar: 'الإيد', pos: 'اسم', ipa: '/la mɛ̃/', say: 'لا مان', level: 'A1',
      ex: { en: 'Donne-moi la main.', ar: 'اديني إيدك.' },
      note: 'مؤنثة. وصوتها أنفي: «مان» مش «ماين».' },
    { id: 'f-bras', group: 'body', en: 'le bras', ar: 'الدراع', pos: 'اسم', ipa: '/lə bʁa/', say: 'لُو بْغا', level: 'A1',
      ex: { en: 'Il a les bras forts.', ar: 'دراعاته قوية.' },
      note: 'آخر s مبتتنطقش. والجمع برضه bras — نفس الكتابة.' },
    { id: 'f-jambe', group: 'body', en: 'la jambe', ar: 'الرجل', pos: 'اسم', ipa: '/la ʒɑ̃b/', say: 'لا جamb', level: 'A1',
      ex: { en: 'Elle a mal à la jambe.', ar: 'رجلها بتوجعها.' },
      note: 'مؤنثة. في الصوت أنفي: «جامب». والـ b بتتنطق.' },
    { id: 'f-pied', group: 'body', en: 'le pied', ar: 'القدم', pos: 'اسم', ipa: '/lə pje/', say: 'لُو بيه', level: 'A1',
      ex: { en: 'Il a mal au pied.', ar: 'رجله بتوجعه.' },
      note: 'mal au pied (à + le = au). النطق «بيه» — الـ d صامتة.' },
    { id: 'f-dos', group: 'body', en: 'le dos', ar: 'الضهر', pos: 'اسم', ipa: '/lə do/', say: 'لُو دو', level: 'A1',
      ex: { en: 'J\'ai mal au dos après le sport.', ar: 'ضهري بيوجعني بعد الرياضة.' },
      note: 'آخر s صامتة. متتلخبطش مع dos = الضهر وdos = مذكرة.' },
    { id: 'f-ventre', group: 'body', en: 'le ventre', ar: 'البطن', pos: 'اسم', ipa: '/lə vɑ̃tʁ/', say: 'لُو ڤانتْغ', level: 'A1',
      ex: { en: 'Il a mal au ventre.', ar: 'بطنه بتوجعه.' },
      note: 'فيه صوت أنفي في الأول: ڤان.' },
    { id: 'f-dents', group: 'body', en: 'les dents', ar: 'الأسنان', pos: 'اسم', ipa: '/le dɑ̃/', say: 'ليه دان', level: 'A1',
      ex: { en: 'Elle se lave les dents.', ar: 'بتغسل سنانها.' },
      note: 'جمع، ومفردها une dent. الـ t في الآخر مبتتنطقش.' },
    { id: 'f-coeur', group: 'body', en: 'le cœur', ar: 'القلب', pos: 'اسم', ipa: '/lə kœʁ/', say: 'لُو كُغ', level: 'A1',
      ex: { en: 'Le cœur bat vite après la course.', ar: 'القلب بيدق بسرعة بعد الجري.' },
      note: 'فيها œ — بتتنطق «ُغ». ونفس الكلمة في التعبير «par cœur» = صم.' },
    { id: 'f-pere', group: 'family', en: 'le père', ar: 'الأب', pos: 'اسم', ipa: '/lə pɛʁ/', say: 'لُو بير', level: 'A1',
      ex: { en: 'Mon père travaille à l\'hôpital.', ar: 'أبويا بيشتغل في المستشفى.' },
      note: 'مذكر، والـ è مفتوحة. وبنقول mon père مش «le père» لما بتتكلم عن أبوك.' },
    { id: 'f-mere', group: 'family', en: 'la mère', ar: 'الأم', pos: 'اسم', ipa: '/la mɛʁ/', say: 'لا مير', level: 'A1',
      ex: { en: 'Ma mère est professeure.', ar: 'أمي مدرّسة.' },
      note: 'مؤنثة. قبلها ma — لكن لو الاسم بدأ بمتحرك بنستخدم mon: mon amie.' },
    { id: 'f-frere', group: 'family', en: 'le frère', ar: 'الأخ', pos: 'اسم', ipa: '/lə fʁɛʁ/', say: 'لُو فْغير', level: 'A1',
      ex: { en: 'J\'ai un frère aîné.', ar: 'عندي أخ كبير.' },
      note: 'aîné = الأكبر · cadet = الأصغر. الأخوات بتبقى sœur.' },
    { id: 'f-soeur', group: 'family', en: 'la sœur', ar: 'الأخت', pos: 'اسم', ipa: '/la sœʁ/', say: 'لا سُغ', level: 'A1',
      ex: { en: 'Ma sœur a dix ans.', ar: 'أختي عندها ١٠ سنين.' },
      note: 'فيها œ: بتتنطق «سُغ». والجمع sœurs.' },
    { id: 'f-parents', group: 'family', en: 'les parents', ar: 'الأب والأم', pos: 'اسم', ipa: '/le pa.ʁɑ̃/', say: 'ليه باغان', level: 'A1',
      ex: { en: 'Mes parents sont en voyage.', ar: 'أبويّا في سفر.' },
      note: 'في الفرنساوي parents = الأب والأم بس. الأقارب les proches.' },
    { id: 'f-grandpere', group: 'family', en: 'le grand-père', ar: 'الجد', pos: 'اسم', ipa: '/lə ɡʁɑ̃.pɛʁ/', say: 'لُو جْغان بير', level: 'A1',
      ex: { en: 'Mon grand-père habite à la campagne.', ar: 'جدي ساكن في الريف.' },
      note: 'grand للمذكر وgrande للمؤنث في العيلة: grand-mère.' },
    { id: 'f-oncle', group: 'family', en: 'l\'oncle', ar: 'العم / الخال', pos: 'اسم', ipa: '/lɔ̃kl/', say: 'لونكل', level: 'A1',
      ex: { en: 'Mon oncle a deux enfants.', ar: 'عمي عنده طفلين.' },
      note: 'الفرنساوي ميفرقش بين العم والخال — الاتنين oncle.' },
    { id: 'f-tante', group: 'family', en: 'la tante', ar: 'العمة / الخالة', pos: 'اسم', ipa: '/la tɑ̃t/', say: 'لا تانت', level: 'A1',
      ex: { en: 'Ma tante est sympa.', ar: 'خالتي لطيفة.' },
      note: 'فيها صوت أنفي [ɑ̃] — من كلمات الوحدة في النطق.' },
    { id: 'f-cousin', group: 'family', en: 'le cousin / la cousine', ar: 'ابن/بنت العم أو الخال', pos: 'اسم', ipa: '/ku.zɛ̃/ · /ku.zin/', say: 'كوزان / كوزين', level: 'A1',
      ex: { en: 'Mon cousin joue au foot.', ar: 'ابن عمي بيلعب كورة.' },
      note: 'المؤنث بياخد -e والصوت بيتغير: زان ← زين.' },
    { id: 'f-fils', group: 'family', en: 'le fils', ar: 'الابن', pos: 'اسم', ipa: '/lə fis/', say: 'لُو فيس', level: 'A1',
      ex: { en: 'Ils ont un fils et une fille.', ar: 'عندهم ابن وبنت.' },
      note: 'الـ s مبتتنطقش، والنطق «فيس». متتلخبطش مع fil = خيط.' },
    { id: 'f-fille', group: 'family', en: 'la fille', ar: 'البنت', pos: 'اسم', ipa: '/la fij/', say: 'لا فيّ', level: 'A1',
      ex: { en: 'Leur fille est au lycée.', ar: 'بنتهم في الليسيه.' },
      note: 'll بتتنطق «ي». ونفس الكلمة معناها «فتاة» أو «بنت» عمومًا.' },
    { id: 'f-chat', group: 'family', en: 'le chat / la chatte', ar: 'القط', pos: 'اسم', ipa: '/lə ʃa/', say: 'لُو شا', level: 'A1',
      ex: { en: 'J\'ai un chat noir.', ar: 'عندي قط أسود.' },
      note: 'المؤنث la chatte. الفعل miauler = بيموء.' },
    { id: 'f-chien', group: 'family', en: 'le chien / la chienne', ar: 'الكلب', pos: 'اسم', ipa: '/lə ʃjɛ̃/', say: 'لُو شيان', level: 'A1',
      ex: { en: 'Le chien de mon voisin est gentil.', ar: 'كلب جارنا طيب.' },
      note: 'النطق «شيان» بصوت أنفي. والجمع les chiens.' },
    { id: 'f-poisson', group: 'family', en: 'le poisson', ar: 'السمك', pos: 'اسم', ipa: '/lə pwa.sɔ̃/', say: 'لُو بواسون', level: 'A1',
      ex: { en: 'J\'ai deux poissons rouges.', ar: 'عندي سمكتين حمرا.' },
      note: 'السمكة الحية والأكل الاتنين poisson. الـ ss بتخلي الصوت «س».' },
    { id: 'f-oiseau', group: 'family', en: 'l\'oiseau', ar: 'العصفور', pos: 'اسم', ipa: '/lwa.zo/', say: 'لوازو', level: 'A1',
      ex: { en: 'L\'oiseau chante le matin.', ar: 'العصفور بيغني الصبح.' },
      note: 'جمعها الشاذ les oiseaux. الـ s بين متحركين بتتنطق «ز».' },
    { id: 'f-lapin', group: 'family', en: 'le lapin', ar: 'الأرنب', pos: 'اسم', ipa: '/lə la.pɛ̃/', say: 'لُو لابان', level: 'A1',
      ex: { en: 'Mon lapin mange des carottes.', ar: 'أرنبي بيأكل جزر.' },
      note: 'آخره صوت أنفي «بان». والأنثى la lapine.' },
    { id: 'f-tortue', group: 'family', en: 'la tortue', ar: 'السلحفاة', pos: 'اسم', ipa: '/la tɔʁ.ty/', say: 'لا توغتُو', level: 'A1',
      ex: { en: 'La tortue est très lente.', ar: 'السلحفاة بطيئة جدًا.' },
      note: 'مؤنثة، وفيها u بتضم الشفايف في الآخر.' }
  );
})();
/* ---- كلمات الوحدة ٤ (ب): الرياضات والأنشطة · الشكل والشعر ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.fr;
  if (!L || L._w7) return;
  L._w7 = 1;

  L.words.push(
    { id: 'f-football', group: 'sports', en: 'le football', ar: 'كرة القدم', pos: 'اسم', ipa: '/lə fut.bol/', say: 'لُو فوتْبول', level: 'A1',
      ex: { en: 'Je joue au football le vendredi.', ar: 'بلعب كورة يوم الجمعة.' },
      note: 'الكورة اللي فيها منافس بـ jouer au: jouer au football — مش «jouer le football».' },
    { id: 'f-basket2', group: 'sports', en: 'le basket', ar: 'كرة السلة', pos: 'اسم', ipa: '/lə bas.kɛt/', say: 'لُو باسكيت', level: 'A1',
      ex: { en: 'Le basket se joue à cinq.', ar: 'السلة بتتلعب خمسة ضد خمسة.' },
      note: 'زي le foot وle tennis: كلهم jouer au.' },
    { id: 'f-natation2', group: 'sports', en: 'la natation', ar: 'السباحة', pos: 'اسم', ipa: '/la na.ta.sjɔ̃/', say: 'لا ناتاسيون', level: 'A1',
      ex: { en: 'Je fais de la natation deux fois par semaine.', ar: 'بتدرب سباحة مرتين في الأسبوع.' },
      note: 'مؤنثة، والنشاط بـ faire de: faire de la natation.' },
    { id: 'f-judo', group: 'sports', en: 'le judo', ar: 'الجودو', pos: 'اسم', ipa: '/lə ʒy.do/', say: 'لُو جُودو', level: 'A1',
      ex: { en: 'Il fait du judo depuis trois ans.', ar: 'بيتدرب جودو من ٣ سنين.' },
      note: 'judo رياضة قتالية → faire du judo (مش jouer).' },
    { id: 'f-velo', group: 'sports', en: 'le vélo', ar: 'الدراجة', pos: 'اسم', ipa: '/lə ve.lo/', say: 'لُو ڤيلو', level: 'A1',
      ex: { en: 'Je vais au lycée à vélo.', ar: 'بروح المدرسة بالعجلة.' },
      note: 'بنقول à vélo (بالعجلة) مش «بـ le vélo». وفيه é في الأول.' },
    { id: 'f-course', group: 'sports', en: 'la course', ar: 'الجري', pos: 'اسم', ipa: '/la kuʁs/', say: 'لا كورس', level: 'A1',
      ex: { en: 'La course, c\'est fatigant mais utile.', ar: 'الجري متعب بس مفيد.' },
      note: 'مؤنثة. والفعل courir = يجري.' },
    { id: 'f-danse2', group: 'sports', en: 'la danse', ar: 'الرقص', pos: 'اسم', ipa: '/la dɑ̃s/', say: 'لا دانس', level: 'A1',
      ex: { en: 'Elle fait de la danse moderne.', ar: 'بترقص رقص حديث.' },
      note: 'نشاط → faire de la danse. وفيها صوت أنفي: دانس.' },
    { id: 'f-lecture', group: 'sports', en: 'la lecture', ar: 'القراءة', pos: 'اسم', ipa: '/la lɛk.tyʁ/', say: 'لا ليكتُور', level: 'A1',
      ex: { en: 'La lecture m\'aide à me détendre.', ar: 'القراءة بتساعدني أستريح.' },
      note: 'مؤنثة. والفعل lire = يقرا.' },
    { id: 'f-jeu', group: 'sports', en: 'le jeu', ar: 'اللعبة', pos: 'اسم', ipa: '/lə ʒø/', say: 'لُو جُو', level: 'A1',
      ex: { en: 'Ce jeu est amusant.', ar: 'اللعبة دي مسلية.' },
      note: 'جمعها les jeux. من كلمات صوت [ʒ] — ومتتلخبطش مع jeudi.' },
    { id: 'f-nager', group: 'sports', en: 'nager', ar: 'يعوم', pos: 'فعل', ipa: '/na.ʒe/', say: 'ناجيه', level: 'A1',
      ex: { en: 'Je nage le samedi matin.', ar: 'بعوم صباح السبت.' },
      note: 'فعل -er بس شاذ في nous: nous nageons (بنحافظ على الـ e).' },
    { id: 'f-jouer', group: 'sports', en: 'jouer à / jouer de', ar: 'يلعب', pos: 'فعل', ipa: '/ʒwe/', say: 'جوّيه', level: 'A1',
      ex: { en: 'Je joue au tennis et je joue de la guitare.', ar: 'بلعب تنس وبعزف جيتار.' },
      note: 'jouer à + رياضة/لعبة · jouer de + آلة موسيقية. الفرق ده بيتنسى كتير.' },
    { id: 'f-fairede', group: 'sports', en: 'faire de…', ar: 'يمارس…', pos: 'تعبير', ipa: '/fɛʁ də/', say: 'فير دُو', level: 'A1',
      ex: { en: 'Je fais du sport et de la natation.', ar: 'بمارس رياضة وسباحة.' },
      note: 'faire du (مذكر) · faire de la (مؤنث) · faire de l\' (متحرك).' },
    { id: 'f-grand', group: 'looks', en: 'grand / grande', ar: 'طويل / كبير', pos: 'صفة', ipa: '/ɡʁɑ̃/ · /ɡʁɑ̃d/', say: 'جْغان / جْغاند', level: 'A1',
      ex: { en: 'Mon frère est grand et mince.', ar: 'أخويا طويل وضعيف.' },
      note: 'المؤنث بيسمّع الـ d. وبالنسبة للسن معناها «كبير».' },
    { id: 'f-petit', group: 'looks', en: 'petit / petite', ar: 'قصير / صغير', pos: 'صفة', ipa: '/pə.ti/ · /pə.tit/', say: 'بْتي / بْتيت', level: 'A1',
      ex: { en: 'Elle est petite mais rapide.', ar: 'هي قصيرة بس سريعة.' },
      note: 'المؤنث بيسمّع الـ t. والنطق «بْتي» مش «بيتيت».' },
    { id: 'f-mince', group: 'looks', en: 'mince', ar: 'نحيف', pos: 'صفة', ipa: '/mɛ̃s/', say: 'مانس', level: 'A1',
      ex: { en: 'Il est grand et mince.', ar: 'هو طويل ونحيف.' },
      note: 'مبتتغيرش في المؤنث. عكسها fort / forte = تخين وقوي.' },
    { id: 'f-blond', group: 'looks', en: 'blond / blonde', ar: 'أشقر', pos: 'صفة', ipa: '/blɔ̃/ · /blɔ̃d/', say: 'بلون / بلوند', level: 'A1',
      ex: { en: 'Elle a les cheveux blonds.', ar: 'شعرها أشقر.' },
      note: 'مع الشعر بنقول les cheveux blonds (جمع) مش blond.' },
    { id: 'f-brun', group: 'looks', en: 'brun / brune', ar: 'أسمر / شعره بني غامق', pos: 'صفة', ipa: '/bʁœ̃/ · /bʁyn/', say: 'بْغان / بْغين', level: 'A1',
      ex: { en: 'Mon cousin est brun aux yeux noirs.', ar: 'ابن عمي شعره غامق وعينيه سودا.' },
      note: 'المؤنث brun والـ u بتضم الشفايف: «بْغين».' },
    { id: 'f-roux', group: 'looks', en: 'roux / rousse', ar: 'شعره أحمر (نحاسي)', pos: 'صفة', ipa: '/ʁu/ · /ʁus/', say: 'غو / غوس', level: 'A1',
      ex: { en: 'Elle a les cheveux roux.', ar: 'شعرها نحاسي.' },
      note: 'شاذ: المؤنث rousse بـ ss. والجمع roux زي المذكر.' },
    { id: 'f-long', group: 'looks', en: 'long / longue', ar: 'طويل (شعر)', pos: 'صفة', ipa: '/lɔ̃/ · /lɔ̃ɡ/', say: 'لون / لونج', level: 'A1',
      ex: { en: 'Elle a les cheveux longs.', ar: 'شعرها طويل.' },
      note: 'المؤنث longue بزيادة ue عشان تفضل الـ g قوية.' },
    { id: 'f-court', group: 'looks', en: 'court / courte', ar: 'قصير (شعر)', pos: 'صفة', ipa: '/kuʁ/ · /kuʁt/', say: 'كور / كورْت', level: 'A1',
      ex: { en: 'Il a les cheveux courts.', ar: 'شعره قصير.' },
      note: 'عكس long. المؤنث بيسمّع الـ t.' },
    { id: 'f-frise', group: 'looks', en: 'frisé / frisée', ar: 'مموّج / كيرلي', pos: 'صفة', ipa: '/fʁi.ze/', say: 'فْغيزيه', level: 'A1',
      ex: { en: 'Ma sœur a les cheveux frisés.', ar: 'أختي شعرها كيرلي.' },
      note: 'عكسها raides = ناعم مفرود. والـ é بتتغير مع الجمع.' },
    { id: 'f-beau', group: 'looks', en: 'beau / belle', ar: 'جميل', pos: 'صفة', ipa: '/bo/ · /bɛl/', say: 'بو / بيل', level: 'A1',
      ex: { en: 'C\'est un beau garçon et une belle fille.', ar: 'ده ولد جميل وبنت جميلة.' },
      note: 'شاذ تمامًا: beau → belle. وقبل متحرك بيبقى bel: un bel homme.' },
    { id: 'f-fort', group: 'looks', en: 'fort / forte', ar: 'قوي / تخين', pos: 'صفة', ipa: '/fɔʁ/ · /fɔʁt/', say: 'فور / فورت', level: 'A1',
      ex: { en: 'Il est fort en maths.', ar: 'هو شاطر في الرياضيات.' },
      note: 'fort في الوصف معناها «تخين»، وفي الدراسة معناها «شاطر»: fort en maths.' }
  );
})();
/* ---- جمل الوحدة ١ و٢ ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.fr;
  if (!L || L._s1) return;
  L._s1 = 1;
  var T1 = 'الوحدة ١ · تحيات وتعريف', T2 = 'الوحدة ٢ · مدرسة وهوايات';

  L.sentences.push(
    { id: 's1-01', topic: T1, level: 'A1', en: 'Bonjour ! Je m\'appelle Amr et je suis en première.', ar: 'أهلاً! اسمي عمرو وأنا في أولى ثانوي.',
      why: 's\'appeler للاسم + être للصف. الاسم عمره ما بياخد je suis.' },
    { id: 's1-02', topic: T1, level: 'A1', en: 'Comment tu t\'appelles ? — Moi, c\'est Leila.', ar: 'اسمك إيه؟ — أنا اسمي ليلى.',
      why: 'سؤال + رد بـ moi, c\'est. أسهل شكل للحوار بين اتنين.' },
    { id: 's1-03', topic: T1, level: 'A1', en: 'Quel âge tu as ? — J\'ai quinze ans.', ar: 'عندك كام سنة؟ — ١٥ سنة.',
      why: 'السن بـ avoir. «je suis quinze ans» غلط شائع جدًا.' },
    { id: 's1-04', topic: T1, level: 'A1', en: 'J\'habite à Damanhur avec ma famille.', ar: 'أنا ساكن في دمنهور مع عيلتي.',
      why: 'j\'habite + à + مدينة. الـ h صامتة فبنتكلم كأنها ja.' },
    { id: 's1-05', topic: T1, level: 'A1', en: 'Voici mon copain Karim, c\'est un voisin.', ar: 'ده صاحبي كريم، هو جار.',
      why: 'voici + اسم · c\'est + وصف. الأداة un لازم تيجي قبل voisin.' },
    { id: 's1-06', topic: T1, level: 'A1', en: 'Qui est-ce ? — C\'est mon professeur de français.', ar: 'مين ده؟ — ده مدرّس الفرنساوي بتاعي.',
      why: 'Qui est-ce للسؤال عن شخص، والرد بـ c\'est + مفرد.' },
    { id: 's1-07', topic: T1, level: 'A1', en: 'Qu\'est-ce que c\'est ? — Ce sont des cahiers.', ar: 'ده إيه؟ — دي كشاكيل.',
      why: 'ce sont + جمع، عشان الرد جمع مش مفرد.' },
    { id: 's1-08', topic: T1, level: 'A1', en: 'Mon amie est sympa et très gentille.', ar: 'صاحبتي لطيفة وطيّبة جدًا.',
      why: 'mon + amie (مؤنث بدأ بمتحرك) + الصفة بتتطابق: gentille.' },
    { id: 's1-09', topic: T1, level: 'A1', en: 'L\'école est grande et la cour est petite.', ar: 'المدرسة كبيرة والفناء صغير.',
      why: 'l\' قبل متحرك، وgrande/petite مؤنث الصفات.' },
    { id: 's1-10', topic: T1, level: 'A1', en: 'Au revoir ! À bientôt, et merci beaucoup.', ar: 'مع السلامة! قريب إن شاء الله، وشكرًا جزيلاً.',
      why: 'تعبيرات الوداع. merci beaucoup هي الشكر المعتاد مش merci only.' },
    { id: 's2-01', topic: T2, level: 'A1', en: 'J\'ai un frère et deux sœurs.', ar: 'عندي أخ وأختين.',
      why: 'الملكية والعدد بـ avoir. الرقم بييجي قبل الاسم.' },
    { id: 's2-02', topic: T2, level: 'A1', en: 'Mon anniversaire est le 5 novembre.', ar: 'عيد ميلادي ٥ نوفمبر.',
      why: 'التاريخ: le + يوم + شهر. والشهور بحرف صغير.' },
    { id: 's2-03', topic: T2, level: 'A1', en: 'J\'adore la musique mais je déteste le bruit.', ar: 'بعشق الموسيقى بس بكره الدوشة.',
      why: 'درجتين من الذوق في جملة واحدة، وكل واحدة بأداة معرفة.' },
    { id: 's2-04', topic: T2, level: 'A1', en: 'Je n\'aime pas les jeux vidéo, je préfère la lecture.', ar: 'مش بحب ألعاب الفيديو، بفضّل القراءة.',
      why: 'النفي n\' قبل متحرك + أداة معرفة بعد je n\'aime pas.' },
    { id: 's2-05', topic: T2, level: 'A1', en: 'Nous regardons un film le samedi soir.', ar: 'بنشوف فيلم السبت بالليل.',
      why: 'نهاية -ons مع nous. وle samedi = كل سبت.' },
    { id: 's2-06', topic: T2, level: 'A1', en: 'Elle mange au self à midi.', ar: 'هي بتأكل في الكانتين الضهر.',
      why: 'manger مع elle بياخد -e، وau self = à + le self.' },
    { id: 's2-07', topic: T2, level: 'A1', en: 'Je n\'ai pas de calculatrice aujourd\'hui.', ar: 'مفيش عندي آلة حاسبة النهارده.',
      why: 'بعد النفي un/une بتبقى de. و«pas une calculatrice» غلط.' },
    { id: 's2-08', topic: T2, level: 'A1', en: 'Tu as quel âge ? — J\'ai seize ans en janvier.', ar: 'عندك كام سنة؟ — هبقى ١٦ في يناير.',
      why: 'سؤال السن + الشهر بـ en.' },
    { id: 's2-09', topic: T2, level: 'A1', en: 'Il aime dessiner et il dessine très bien.', ar: 'بيحب يرسم وبيرسم حلو أوي.',
      why: 'الفعل في المصدر بعد aimer، وبعدها الفعل مصرّف عادي.' },
    { id: 's2-10', topic: T2, level: 'A1', en: 'Les élèves ont des cahiers et des stylos.', ar: 'الطلبة عندهم كشاكيل وأقلام.',
      why: 'ont مع ils/les élèves، وdes للجمع.' }
  );
})();
/* ---- جمل الوحدة ٣ و٤ ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.fr;
  if (!L || L._s2) return;
  L._s2 = 1;
  var T3 = 'الوحدة ٣ · الليسيه والساعة', T4 = 'الوحدة ٤ · عيلة ورياضة';

  L.sentences.push(
    { id: 's3-01', topic: T3, level: 'A1', en: 'Dans mon lycée, il y a un gymnase et un CDI.', ar: 'في مدرستي فيه جيمناز ومكتبة.',
      why: 'il y a + أداة نكرة. مش «il y a le gymnase» في الوصف.' },
    { id: 's3-02', topic: T3, level: 'A1', en: 'Il n\'y a pas de cantine dans mon lycée.', ar: 'مفيش كانتين في مدرستي.',
      why: 'النفي في il y a بيحوّل الأداة لـ de.' },
    { id: 's3-03', topic: T3, level: 'A1', en: 'Combien d\'élèves il y a dans la classe ?', ar: 'كام طالب في الفصل؟',
      why: 'combien de + اسم، وd\' قبل متحرك (élèves).' },
    { id: 's3-04', topic: T3, level: 'A1', en: 'Quelle heure est-il ? — Il est huit heures et quart.', ar: 'الساعة كام؟ — الساعة ٨ وربع.',
      why: 'السؤال والرد بالساعة. et quart = وربع.' },
    { id: 's3-05', topic: T3, level: 'A1', en: 'Le cours de maths est à dix heures moins le quart.', ar: 'حصة الرياضة الساعة ٩:٤٥.',
      why: 'moins le quart = إلا ربع. وà + الساعة للموعد.' },
    { id: 's3-06', topic: T3, level: 'A1', en: 'Lundi, j\'ai français et anglais le matin.', ar: 'الاتنين عندي فرنساوي وإنجليزي الصبح.',
      why: 'اليوم في أول الجملة + le matin للفترة.' },
    { id: 's3-07', topic: T3, level: 'A1', en: 'Mon livre est sur la table, le tien est dans le cartable.', ar: 'كتابي على الترابيزة، وبتاعك في الشنطة.',
      why: 'الملكية: mon livre، وle tien بدل تكرار الاسم.' },
    { id: 's3-08', topic: T3, level: 'A1', en: 'Nous allons au self, puis aux toilettes.', ar: 'إحنا رايحين الكانتين، بعدها الحمام.',
      why: 'au = à + le · aux = à + les. وaller مصرّف مع nous.' },
    { id: 's3-09', topic: T3, level: 'A1', en: 'Quels cours tu préfères ? — La physique et les SVT.', ar: 'أي حصص بتحبها؟ — الفيزياء والعلوم.',
      why: 'quels بيتطابق مع cours الجمع المذكر.' },
    { id: 's3-10', topic: T3, level: 'A1', en: 'Le CDI est à côté de la salle de classe.', ar: 'المكتبة جنب الفصل.',
      why: 'à côté de للوصف المكاني. لاحظ de + la سالمة.' },
    { id: 's4-01', topic: T4, level: 'A1', en: 'Voici ma famille : mon père, ma mère et ma sœur.', ar: 'دي عيلتي: أبويا وأمي وأختي.',
      why: 'mon للمذكر وma للمؤنث — والتطابق مع الاسم مش مع المتكلم.' },
    { id: 's4-02', topic: T4, level: 'A1', en: 'Mon frère est grand et mince, il a les cheveux courts.', ar: 'أخويا طويل ونحيف وشعره قصير.',
      why: 'الوصف بـ être للشكل، وavoir للشعر والعينين.' },
    { id: 's4-03', topic: T4, level: 'A1', en: 'J\'ai un chat et deux poissons rouges.', ar: 'عندي قط وسمكتين حمرا.',
      why: 'الحيوانات بـ avoir + الصفة بتاخد جمع: rouges.' },
    { id: 's4-04', topic: T4, level: 'A1', en: 'Je joue au football et je fais de la natation.', ar: 'بلعب كورة وبتدرب سباحة.',
      why: 'jouer au + رياضة جماعية · faire de la + نشاط.' },
    { id: 's4-05', topic: T4, level: 'A1', en: 'Moi, j\'adore le sport ; lui, il préfère la lecture.', ar: 'أنا بعشق الرياضة، وهو بيفضّل القراءة.',
      why: 'الضمير المنفصل للتوكيد والمقارنة.' },
    { id: 's4-06', topic: T4, level: 'A1', en: 'On regarde un match le dimanche.', ar: 'بنشوف ماتش يوم الأحد.',
      why: 'on = nous، بس التصريف زي المفرد الغائب: regarde مش regardons.' },
    { id: 's4-07', topic: T4, level: 'A1', en: 'Ma cousine est belle et très gentille.', ar: 'بنت خالتي جميلة وطيّبة جدًا.',
      why: 'beau → belle، وgentil → gentille. صفات لازم تتطابق.' },
    { id: 's4-08', topic: T4, level: 'A1', en: 'Il ne joue pas au tennis, il préfère le basket.', ar: 'هو مش بيلعب تنس، بيفضّل السلة.',
      why: 'النفي حوالين الفعل: ne + joue + pas.' },
    { id: 's4-09', topic: T4, level: 'A1', en: 'Nous allons au terrain de sport à quatre heures.', ar: 'بنروح الملعب الساعة ٤.',
      why: 'aller + au (à + le) + الساعة بـ à.' },
    { id: 's4-10', topic: T4, level: 'A1', en: 'Mon oncle et ma tante ont trois enfants : deux cousins et une cousine.', ar: 'عمي ومراته عندهم ٣ أولاد: اتنين ولاد وبنت.',
      why: 'ont مع جمع، والمؤنث cousin → cousine.' }
  );
})();
/* ---- جرامر الوحدة ١ ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.fr;
  if (!L || L._g1) return;
  L._g1 = 1;

  L.grammar.push(
    { id: 'g-articles', level: 'A1', en: 'un · une · des', title: 'أدوات النكرة: un · une · des',
      summary: 'أداة النكرة بتحطها قبل اسم مش معروف للسامع. un للمذكر، une للمؤنث، des للجمع (مذكر ومؤنث). الأداة جزء من الكلمة: احفظ un livre مش livre لوحدها.',
      formula: { aff: 'un livre · une table · des livres', neg: 'je n\'ai pas de livre', q: 'Tu as un livre ?' },
      examples: [
        { en: 'C\'est un stylo.', ar: 'ده قلم.' },
        { en: 'Voici une règle et des cahiers.', ar: 'دي مسطرة وكشاكيل.' },
        { en: 'J\'ai un frère et une sœur.', ar: 'عندي أخ وأخت.' }
      ],
      mistake: { wrong: 'C\'est le stylo (وانت بتقول حاجة لأول مرة)', right: 'C\'est un stylo.', why: 'لو السامع مش عارف الحاجة، الأداة لازم تكون نكرة. المعرفة بتيجي بعد ما تكون الحاجة اتذكرت.' },
      quiz: [
        { q: 'C\'est ___ table.', options: ['un', 'une', 'des'], a: 1, why: 'table مؤنث مفرد → une. un للمذكر، وdes للجمع.' },
        { q: 'Ce sont ___ cahiers.', options: ['un', 'une', 'des'], a: 2, why: 'cahiers جمع، فبتاخد des.' }
      ] },

    { id: 'g-definis', level: 'A1', en: 'le · la · l\' · les', title: 'أدوات المعرفة وقاعدة l\'',
      summary: 'le للمذكر، la للمؤنث، les للجمع. ولو الاسم بدأ بمتحرك (a · e · i · o · u) أو بـ h صامتة، le وla الاتنين بيبقوا l\'. القاعدة دي بتوفر عليك تفكير في النوع.',
      formula: { aff: 'le livre · la table · l\'école · les livres', neg: 'je n\'aime pas le livre', q: 'Tu aimes la musique ?' },
      examples: [
        { en: 'L\'école est grande.', ar: 'المدرسة كبيرة.' },
        { en: 'L\'homme est mon voisin.', ar: 'الراجل ده جاري.' },
        { en: 'Les élèves sont dans la cour.', ar: 'الطلبة في الفناء.' }
      ],
      mistake: { wrong: 'la école', right: 'l\'école', why: 'é متحرك، فـ la بتتحول لـ l\'. نفس الحاجة: l\'heure · l\'ami · l\'ordinateur.' },
      quiz: [
        { q: '___ horloge est en panne.', options: ['La', 'Le', 'L\''], a: 2, why: 'h صامتة + الكلمة مؤنث، فبتاخد l\'.' },
        { q: '___ élèves sont sympas.', options: ['Le', 'La', 'Les'], a: 2, why: 'جمع، فبتاخد les.' }
      ] },

    { id: 'g-desde', level: 'A1', en: 'des → de', title: 'des بتبقى de في النفي',
      summary: 'لما تنفي جملة فيها un · une · des، الأداة بتبقى de (أو d\' قبل متحرك). المعنى بيبقى «مفيش ولا واحد»، وده اللي بيفرق عن النفي بـ pas لوحده.',
      formula: { aff: 'J\'ai un chat.', neg: 'Je n\'ai pas de chat.', q: 'Tu as des frères ?' },
      examples: [
        { en: 'Je n\'ai pas de frère.', ar: 'معنديش أخ.' },
        { en: 'Il n\'y a pas d\'élèves aujourd\'hui.', ar: 'مفيش طلبة النهارده.' },
        { en: 'Elle ne mange pas de viande.', ar: 'هي مش بتأكل لحمة.' }
      ],
      mistake: { wrong: 'Je n\'ai pas un chat.', right: 'Je n\'ai pas de chat.', why: 'بعد النفي un/une/des بتبقى de. لو سبتم un، الجملة بتبقى «مش عندي قط واحد (بالعدد)» وده مش المقصود.' },
      quiz: [
        { q: 'Je n\'ai pas ___ stylo.', options: ['un', 'de', 'des'], a: 1, why: 'نفي + اسم مفرد → de.' },
        { q: 'Il n\'y a pas ___ ordinateurs.', options: ['des', 'de', 'd\''], a: 2, why: 'النفي بيحوّلها de، وقبل متحرك بتبقى d\'.' }
      ] },

    { id: 'g-cest', level: 'A1', en: 'c\'est · ce sont', title: 'c\'est / ce sont / voici / voilà',
      summary: 'c\'est للتعريف بالمفرد، ce sont للجمع. voici وvoilà للعرض: voici أقرب لك، وvoilà أبعد. الأربعة بيتقال بعدهم اسم مباشرة من غير ما تضيف أداة زيادة.',
      formula: { aff: 'C\'est un livre. · Ce sont des livres.', neg: 'Ce n\'est pas un livre.', q: 'Qu\'est-ce que c\'est ?' },
      examples: [
        { en: 'C\'est mon copain.', ar: 'ده صاحبي.' },
        { en: 'Ce sont mes cahiers.', ar: 'دي كشاكيلي.' },
        { en: 'Voici la salle de classe, voilà le CDI.', ar: 'دي الفصل، وها هي المكتبة.' }
      ],
      mistake: { wrong: 'C\'est des cahiers.', right: 'Ce sont des cahiers.', why: 'c\'est للمفرد بس. مع الجمع بنقول ce sont — حتى لو الجمع بيدل على مجموعة.' },
      quiz: [
        { q: '___ mes livres.', options: ['C\'est', 'Ce sont', 'Voici'], a: 1, why: 'livres جمع → ce sont. (voici مش هتشتغل لأنها مش تصريف لـêtre).' },
        { q: '___ une belle école.', options: ['C\'est', 'Ce sont', 'Voilà'], a: 0, why: 'école مفرد → c\'est.' }
      ] },

    { id: 'g-quiestce', level: 'A1', en: 'Qui est-ce ?', title: 'السؤال: Qui est-ce ? / Qu\'est-ce que c\'est ?',
      summary: 'Qui est-ce للسؤال عن شخص، وQu\'est-ce que c\'est للسؤال عن حاجة. الرد دايمًا بـ c\'est أو ce sont. الفرق بينهم في نوع اللي بتسأل عنه مش في الشكل.',
      formula: { aff: 'C\'est mon voisin.', neg: 'Ce n\'est pas mon voisin.', q: 'Qui est-ce ? · Qu\'est-ce que c\'est ?' },
      examples: [
        { en: 'Qui est-ce ? — C\'est Leila.', ar: 'مين دي؟ — دي ليلى.' },
        { en: 'Qu\'est-ce que c\'est ? — C\'est un dictionnaire.', ar: 'ده إيه؟ — ده قاموس.' },
        { en: 'Qu\'est-ce que c\'est ? — Ce sont des BD.', ar: 'دي إيه؟ — دي قصص مصورة.' }
      ],
      mistake: { wrong: 'Qui est-ce ? — C\'est un livre.', right: 'Qu\'est-ce que c\'est ? — C\'est un livre.', why: 'Qui للعاقل بس. لو السؤال عن حاجة بنستخدم Qu\'est-ce que c\'est.' },
      quiz: [
        { q: '___ est-ce ? — C\'est mon professeur.', options: ['Qui', 'Qu\'', 'Que'], a: 0, why: 'السؤال عن شخص → Qui est-ce.' },
        { q: 'Qu\'est-ce que c\'est ? — ___ des stylos.', options: ['C\'est', 'Ce sont', 'Voici'], a: 1, why: 'الرد جمع → ce sont.' }
      ] },

    { id: 'g-etre', level: 'A1', en: 'être', title: 'فعل être كامل',
      summary: 'être هو فعل «يكون»، وبيستخدم للصفة والجنسية والصف الدراسي والحال. التصريف لازم يتحفظ بالضمائر، لأن أغلب الأخطاء بتيجي من الضمير مش من المعنى.',
      formula: { aff: 'je suis · tu es · il est · nous sommes · vous êtes · ils sont', neg: 'je ne suis pas · il n\'est pas', q: 'Tu es égyptien ?' },
      examples: [
        { en: 'Je suis égyptien.', ar: 'أنا مصري.' },
        { en: 'Nous sommes en première.', ar: 'إحنا في أولى ثانوي.' },
        { en: 'Ils sont sympas.', ar: 'هم لطفاء.' }
      ],
      mistake: { wrong: 'Je suis 15 ans.', right: 'J\'ai 15 ans.', why: 'السن بـ avoir في الفرنساوي. être مع السن غلط تمامًا.' },
      quiz: [
        { q: 'Vous ___ en première ?', options: ['êtes', 'sommes', 'sont'], a: 0, why: 'vous → êtes.' },
        { q: 'Elle ___ timide.', options: ['es', 'est', 'sont'], a: 1, why: 'elle → est.' }
      ] },

    { id: 'g-appeler', level: 'A1', en: 's\'appeler', title: 's\'appeler والسؤال عن الاسم',
      summary: 's\'appeler فعل انعكاسي معناه «اسمه». الضمير الانعكاسي بيتغير مع كل ضمير (me · te · se · nous · vous · se). وللسؤال عن الاسم طريقتين: واحدة بين الأصحاب وواحدة رسمية.',
      formula: { aff: 'je m\'appelle · tu t\'appelles · il s\'appelle · nous nous appelons', neg: 'je ne m\'appelle pas…', q: 'Comment tu t\'appelles ? · Quel est ton nom ?' },
      examples: [
        { en: 'Je m\'appelle Amr.', ar: 'اسمي عمرو.' },
        { en: 'Comment vous vous appelez ?', ar: 'اسمك إيه؟ (رسمي)' },
        { en: 'Elle s\'appelle Leila.', ar: 'اسمها ليلى.' }
      ],
      mistake: { wrong: 'Je m\'appelle est Amr.', right: 'Je m\'appelle Amr.', why: 's\'appeler معناه «اسمي» بالفعل، فمش محتاج est بعدها.' },
      quiz: [
        { q: 'Comment tu ___ ?', options: ['t\'appelles', 's\'appelles', 'm\'appelle'], a: 0, why: 'مع tu الضمير الانعكاسي te → t\'.' },
        { q: 'Nous ___ Amr et Leila.', options: ['nous appelons', 's\'appelons', 'appelons'], a: 0, why: 'مع nous الضمير الانعكاسي nous.' }
      ] },

    { id: 'g-adj1', level: 'A1', en: 'adjectifs', title: 'تأنيث الصفات: -e · -euse · -eux',
      summary: 'الصفة بتتطابق مع الاسم اللي بتوصفه في النوع والعدد. القاعدة العامة: + e للمؤنث. لكن فيه نهايات ليها شكلها: -eux → -euse، -f → -ve، والصفات اللي أصلها منتهية بـ e مبتتغيرش.',
      formula: { aff: 'grand → grande · heureux → heureuse · sportif → sportive', neg: 'il n\'est pas grand', q: 'Elle est grande ?' },
      examples: [
        { en: 'Il est grand, elle est grande.', ar: 'هو طويل، وهي طويلة.' },
        { en: 'Un garçon curieux, une fille curieuse.', ar: 'ولد فضولي، بنت فضولية.' },
        { en: 'Mon voisin est sympa, ma voisine est sympa aussi.', ar: 'جاري لطيف، وجارتي لطيفة كمان.' }
      ],
      mistake: { wrong: 'Elle est grand.', right: 'Elle est grande.', why: 'الصفة لازم تطابق الاسم المؤنث. الأذن الفرنسية بتسمع الغلطة دي فورًا.' },
      quiz: [
        { q: 'Ma sœur est ___ .', options: ['heureux', 'heureuse', 'heureuses'], a: 1, why: 'مؤنث مفرد → heureuse.' },
        { q: 'Une élève ___ .', options: ['sportif', 'sportive', 'sportifs'], a: 1, why: '-f → -ve في المؤنث.' }
      ] },

    { id: 'g-dupays', level: 'A1', en: 'de · du · des', title: 'الانتماء: de · du · de la · des',
      summary: 'عشان تقول إن حاجة تبع حد أو حاجة، بتستخدم de. وde بتندمج مع le فتبقى du، ومع les فتبقى des. أما de la وde l\' فبيفضلوا زي ما هما.',
      formula: { aff: 'le livre de Leila · le livre du copain · les livres des élèves', neg: 'ce n\'est pas le livre du copain', q: 'C\'est le livre de qui ?' },
      examples: [
        { en: 'C\'est la sœur de mon ami.', ar: 'دي أخت صاحبي.' },
        { en: 'Le bureau du professeur est grand.', ar: 'مكتب المدرّس كبير.' },
        { en: 'Les cahiers des élèves sont sur la table.', ar: 'كشاكيل الطلبة على الترابيزة.' }
      ],
      mistake: { wrong: 'le livre de le copain', right: 'le livre du copain', why: 'de + le = du دايمًا. مفيش «de le» في الفرنساوي.' },
      quiz: [
        { q: 'C\'est la porte ___ salle.', options: ['de la', 'du', 'des'], a: 0, why: 'salle مؤنث → de la (مفيش اندماج).' },
        { q: 'Le cartable ___ élèves.', options: ['de le', 'du', 'des'], a: 2, why: 'élèves جمع → de + les = des.' }
      ] }
  );
})();
/* ---- جرامر الوحدة ٢ ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.fr;
  if (!L || L._g2) return;
  L._g2 = 1;

  L.grammar.push(
    { id: 'g-avoir', level: 'A1', en: 'avoir', title: 'فعل avoir والسن',
      summary: 'avoir معناه «عنده»، وبيستخدم للملكية والسن. السن في الفرنساوي حاجة «عندك» مش حاجة «انت هي» — عشان كده j\'ai 15 ans.',
      formula: { aff: 'j\'ai · tu as · il a · nous avons · vous avez · ils ont', neg: 'je n\'ai pas · il n\'a pas', q: 'Tu as quel âge ?' },
      examples: [
        { en: 'J\'ai quinze ans.', ar: 'عندي ١٥ سنة.' },
        { en: 'Elle a un chat et deux poissons.', ar: 'عندها قط وسمكتين.' },
        { en: 'Nous avons un cours de français à huit heures.', ar: 'عندنا حصة فرنساوي الساعة ٨.' }
      ],
      mistake: { wrong: 'Je suis quinze ans.', right: 'J\'ai quinze ans.', why: 'être للصفة والجنسية، وavoir للملكية والسن. الغلطة دي أشهر غلطة في الوحدة.' },
      quiz: [
        { q: 'Ils ___ trois enfants.', options: ['ont', 'sont', 'avez'], a: 0, why: 'ils → ont (من avoir).' },
        { q: 'Nous ___ un examen demain.', options: ['sommes', 'avons', 'ont'], a: 1, why: 'nous → avons.' }
      ] },

    { id: 'g-er', level: 'A1', en: 'verbes en -er', title: 'أفعال -er على نموذج aimer',
      summary: 'أكبر عيلة أفعال في الفرنساوي. بنشيل -er من المصدر ونحط النهاية حسب الضمير. النهايات: -e · -es · -e · -ons · -ez · -ent، والـ -ent في الآخر صامتة تمامًا.',
      formula: { aff: 'j\'aime · tu aimes · il aime · nous aimons · vous aimez · ils aiment', neg: 'je n\'aime pas', q: 'Tu aimes le sport ?' },
      examples: [
        { en: 'Je regarde un film.', ar: 'بشوف فيلم.' },
        { en: 'Nous jouons au basket.', ar: 'بنلعب سلة.' },
        { en: 'Ils habitent à Damanhur.', ar: 'هم ساكنين في دمنهور.' }
      ],
      mistake: { wrong: 'Ils aimentent / ils aime', right: 'Ils aiment', why: 'نهاية ils/elles هي -ent، وبتتكتب من غير نطق. «aiment» بتتنطق زي «إيم» بالظبط.' },
      quiz: [
        { q: 'Nous ___ la télé le soir.', options: ['regarde', 'regardons', 'regardent'], a: 1, why: 'nous → -ons.' },
        { q: 'Elles ___ au tennis.', options: ['joue', 'jouons', 'jouent'], a: 2, why: 'elles → -ent (صامتة).' }
      ] },

    { id: 'g-er-changes', level: 'A1', en: 'manger · acheter · préférer', title: 'شواذ أفعال -er: manger · acheter · préférer',
      summary: 'تلات تغييرات صغيرة بس بتتكرر كتير: manger بتحافظ على الـ e في nous، وacheter بتاخد è في كل الضمائر ما عدا nous وvous، وpréférer بتحول الـ é لـ è في نفس الحالات.',
      formula: { aff: 'nous mangeons · j\'achète · je préfère', neg: 'je n\'achète pas', q: 'Tu achètes des livres ?' },
      examples: [
        { en: 'Nous mangeons au self.', ar: 'بنأكل في الكانتين.' },
        { en: 'J\'achète un cahier.', ar: 'بشتري كشكول.' },
        { en: 'Elle préfère la musique.', ar: 'هي بتفضّل الموسيقى.' }
      ],
      mistake: { wrong: 'nous mangons / je préfére', right: 'nous mangeons / je préfère', why: 'من غير الـ e الصوت بيبقى «مانجون» غلط، ومن غير è الصوت بيبقى «بريفر» غلط.' },
      quiz: [
        { q: 'Nous ___ à midi.', options: ['mangons', 'mangeons', 'mangent'], a: 1, why: 'manger → nous mangeons.' },
        { q: 'J\'___ ce livre.', options: ['achète', 'achéte', 'achete'], a: 0, why: 'acheter → è في كل الضمائر ما عدا nous/vous.' }
      ] },

    { id: 'g-neg', level: 'A1', en: 'ne … pas', title: 'النفي: ne … pas',
      summary: 'النفي بيحيط بالفعل: ne قبل الفعل وpas بعده. ولو الفعل بدأ بمتحرك أو h، الـ ne بتتشال منها الـ e وتبقى n\'. وفي النفي أدوات النكرة بتتحول لـ de.',
      formula: { aff: 'Je regarde la télé.', neg: 'Je ne regarde pas la télé. · Je n\'aime pas.', q: 'Tu ne regardes pas ?' },
      examples: [
        { en: 'Je ne joue pas au football.', ar: 'أنا مش بلعب كورة.' },
        { en: 'Il n\'habite pas ici.', ar: 'هو مش ساكن هنا.' },
        { en: 'Nous n\'avons pas de cours aujourd\'hui.', ar: 'معندناش حصص النهارده.' }
      ],
      mistake: { wrong: 'Je ne regarde la télé pas.', right: 'Je ne regarde pas la télé.', why: 'pas بتيجي بعد الفعل مباشرة، مش في آخر الجملة. و«je regarde pas» من غير ne مقبولة في الكلام بس مش في الامتحان.' },
      quiz: [
        { q: 'Elle ___ aime pas le sport.', options: ['ne', 'n\'', 'pas'], a: 1, why: 'الفعل aime بادئ بمتحرك → n\'.' },
        { q: 'Je ne mange ___ viande.', options: ['pas de', 'de', 'pas'], a: 0, why: 'النفي: ne + mange + pas + de + viande. فالمكان الفاضي بياخد «pas de».' }
      ] },

    { id: 'g-pluriel', level: 'A1', en: 'pluriel', title: 'جمع الأسماء والصفات',
      summary: 'القاعدة العامة: + s، والـ s مبتتنطقش. المنتهي بـ s · x · z بيفضل زي ما هو. و-al بتبقى -aux، و-eau بتبقى -eaux. الأداة بتتغير مع الجمع: des أو les.',
      formula: { aff: 'un livre → des livres · un gâteau → des gâteaux · un journal → des journaux', neg: 'je n\'ai pas de livres', q: 'Tu as des livres ?' },
      examples: [
        { en: 'un cahier → des cahiers', ar: 'كشكول → كشاكيل' },
        { en: 'un oiseau → des oiseaux', ar: 'عصفور → عصافير' },
        { en: 'un élève → des élèves', ar: 'طالب → طلبة' }
      ],
      mistake: { wrong: 'des cheveuxs / des marrons (للون)', right: 'des cheveux / des yeux marron', why: 'cheveux جمع أصلًا، والألوان اللي أصلها اسم (marron · orange) مبتاخدش جمع.' },
      quiz: [
        { q: 'un journal → ___', options: ['des journals', 'des journaux', 'des journales'], a: 1, why: '-al → -aux.' },
        { q: 'un gâteau → ___', options: ['des gâteaus', 'des gâteaux', 'des gâteauxs'], a: 1, why: '-eau → -eaux.' }
      ] },

    { id: 'g-quest2', level: 'A1', en: 'quel âge · anniversaire', title: 'أسئلة الوحدة: السن والميلاد',
      summary: 'السؤال عن السن بـ Quel âge + avoir، وعن الميلاد بـ C\'est quand + anniversaire، وعن تاريخ الميلاد نفسه بـ Tu es né(e) quand. الرد على الميلاد بـ le + يوم + شهر.',
      formula: { aff: 'J\'ai 15 ans. · Je suis né le 5 novembre.', neg: 'Je ne suis pas né en 2011.', q: 'Quel âge tu as ? · C\'est quand ton anniversaire ?' },
      examples: [
        { en: 'Quel âge tu as ? — J\'ai quinze ans.', ar: 'عندك كام سنة؟ — ١٥.' },
        { en: 'C\'est quand ton anniversaire ? — Le 5 novembre.', ar: 'عيد ميلادك إمتى؟ — ٥ نوفمبر.' },
        { en: 'Tu es né quand ? — En 2011.', ar: 'اتولدت إمتى؟ — في ٢٠١١.' }
      ],
      mistake: { wrong: 'Mon anniversaire est en 5 novembre.', right: 'Mon anniversaire est le 5 novembre.', why: 'التاريخ بياخد le، والشهر لوحده بياخد en.' },
      quiz: [
        { q: '___ âge tu as ?', options: ['Quel', 'Quelle', 'Quels'], a: 0, why: 'âge مذكر مفرد → quel.' },
        { q: 'Je suis ___ le 5 novembre.', options: ['né', 'allé', 'avoir'], a: 0, why: 'تاريخ الميلاد بـ être né(e).' }
      ] }
  );
})();
/* ---- جرامر الوحدة ٣ (أ) ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.fr;
  if (!L || L._g3) return;
  L._g3 = 1;

  L.grammar.push(
    { id: 'g-ilya', level: 'A1', en: 'il y a', title: 'il y a / il n\'y a pas de',
      summary: 'il y a معناه «فيه»، وبيستخدم للوصف: إيه اللي موجود في مكان. في النفي بيبقى il n\'y a pas de، والأداة النكرة بتتحول لـ de. il y a مبتتصرفش — نفس الشكل مع كل الضمائر.',
      formula: { aff: 'il y a un gymnase', neg: 'il n\'y a pas de piscine', q: 'Qu\'est-ce qu\'il y a dans ton lycée ?' },
      examples: [
        { en: 'Il y a trente élèves dans la classe.', ar: 'فيه ٣٠ طالب في الفصل.' },
        { en: 'Il n\'y a pas de cantine dans mon lycée.', ar: 'مفيش كانتين في مدرستي.' },
        { en: 'Il y a des ordinateurs au CDI.', ar: 'فيه كمبيوترات في المكتبة.' }
      ],
      mistake: { wrong: 'Il n\'y a pas une piscine.', right: 'Il n\'y a pas de piscine.', why: 'بعد النفي une بتبقى de. القاعدة دي بتتكرر في كل وحدة.' },
      quiz: [
        { q: 'Il y a ___ bibliothèque au lycée.', options: ['une', 'de', 'des'], a: 0, why: 'إثبات + اسم مفرد مؤنث → une.' },
        { q: 'Il n\'y a pas ___ terrain de sport.', options: ['un', 'de', 'des'], a: 1, why: 'نفي → de.' }
      ] },

    { id: 'g-ilya-cest', level: 'A1', en: 'il y a / c\'est', title: 'الفرق: il y a و c\'est / ce sont',
      summary: 'il y a بيقول «فيه إيه» في المكان (وصف). c\'est / ce sont بيعرّفوا الحاجة نفسها أو يوصفوها (تعريف). لو السؤال «إيه اللي في المدرسة؟» الجواب بـ il y a، ولو «ده إيه؟» الجواب بـ c\'est.',
      formula: { aff: 'Dans mon lycée, il y a un CDI. · C\'est le CDI de mon lycée.', neg: 'Il n\'y a pas de piscine. · Ce n\'est pas une piscine.', q: 'Qu\'est-ce qu\'il y a ? · Qu\'est-ce que c\'est ?' },
      examples: [
        { en: 'Il y a un gymnase dans mon lycée.', ar: 'فيه جيمناز في مدرستي.' },
        { en: 'C\'est le gymnase de mon lycée.', ar: 'ده جيمناز مدرستي.' },
        { en: 'Ce sont des livres de français.', ar: 'دي كتب فرنساوي.' }
      ],
      mistake: { wrong: 'C\'est un gymnase dans mon lycée.', right: 'Il y a un gymnase dans mon lycée.', why: 'لو بتوصف محتوى مكان، il y a هي الصح. c\'est مش بتوصف المكان.' },
      quiz: [
        { q: 'Dans la cour, ___ des élèves.', options: ['c\'est', 'il y a', 'ce sont'], a: 1, why: 'وصف محتوى المكان → il y a.' },
        { q: '___ mon professeur de maths.', options: ['Il y a', 'C\'est', 'Ce sont'], a: 1, why: 'تعريف بشخص → c\'est.' }
      ] },

    { id: 'g-combien', level: 'A1', en: 'combien de', title: 'السؤال عن العدد: combien de',
      summary: 'combien de معناها «كام»، وبيجي بعدها اسم جمع من غير أداة. قبل متحرك بتبقى combien d\'. الرد برقم مباشرة أو بـ il y a.',
      formula: { aff: 'Il y a vingt élèves.', neg: 'Il n\'y a pas beaucoup d\'élèves.', q: 'Combien de / d\' … ?' },
      examples: [
        { en: 'Combien de cours tu as lundi ?', ar: 'عندك كام حصة الاتنين؟' },
        { en: 'Combien d\'élèves il y a dans la classe ?', ar: 'كام طالب في الفصل؟' },
        { en: 'Combien de livres au CDI ? — Beaucoup.', ar: 'كام كتاب في المكتبة؟ — كتير.' }
      ],
      mistake: { wrong: 'Combien des élèves ?', right: 'Combien d\'élèves ?', why: 'بعد combien مفيش des. بنستخدم de، وقبل متحرك d\'.' },
      quiz: [
        { q: 'Combien ___ heures de cours ?', options: ['des', 'de', 'd\''], a: 1, why: 'heures مش متحرك، فـ de.' },
        { q: 'Combien ___ ordinateurs ?', options: ['de', 'd\'', 'des'], a: 1, why: 'ordinateurs بادئ بمتحرك → d\'.' }
      ] },

    { id: 'g-quel', level: 'A1', en: 'quel · quelle', title: 'quel / quelle / quels / quelles',
      summary: 'quel معناه «أي / إيه» وبيتطابق مع الاسم اللي بعده: quel للمذكر المفرد، quelle للمؤنث، quels للمذكر الجمع، quelles للمؤنث الجمع. بيتستخدم في السؤال عن الاختيار أو الهوية.',
      formula: { aff: 'Quel jour ? · Quelle heure ? · Quels cours ? · Quelles matières ?', neg: 'Quelle matière tu n\'aimes pas ?', q: 'Quel est ton nom ? · Quelle heure est-il ?' },
      examples: [
        { en: 'Quelle heure est-il ?', ar: 'الساعة كام؟' },
        { en: 'Quels cours tu préfères ?', ar: 'أي حصص بتحبها؟' },
        { en: 'Quelle est ta matière préférée ?', ar: 'إيه مادتك المفضلة؟' }
      ],
      mistake: { wrong: 'Quel heure est-il ?', right: 'Quelle heure est-il ?', why: 'heure مؤنث، فبتاخد quelle. الصفة/الأداة لازم تطابق الاسم.' },
      quiz: [
        { q: '___ matière tu aimes ?', options: ['Quel', 'Quelle', 'Quels'], a: 1, why: 'matière مؤنث مفرد.' },
        { q: '___ jours tu as EPS ?', options: ['Quel', 'Quelle', 'Quels'], a: 2, why: 'jours جمع مذكر → quels.' }
      ] },

    { id: 'g-poss', level: 'A1', en: 'mon · ma · mes', title: 'أدوات الملكية + قاعدة mon قبل المتحرك',
      summary: 'الملكية بتتطابق مع الحاجة المملوكة مش مع المالك: mon livre (لو الكتاب مذكر)، ma table (لو الترابيزة مؤنث)، mes livres (جمع). وقبل أي كلمة بتبدأ بمتحرك، المؤنث بياخد mon/ton/son بدل ma/ta/sa عشان النطق.',
      formula: { aff: 'mon/ma/mes · ton/ta/tes · son/sa/ses · notre/nos · votre/vos · leur/leurs', neg: 'ce n\'est pas mon livre', q: 'C\'est ton cahier ?' },
      examples: [
        { en: 'Mon livre est sur ma table.', ar: 'كتابي على ترابيزتي.' },
        { en: 'Mon école est grande. (école مؤنث)', ar: 'مدرستي كبيرة.' },
        { en: 'Leur professeur est sympa.', ar: 'مدرّسهم لطيف.' }
      ],
      mistake: { wrong: 'ma école', right: 'mon école', why: 'école مؤنث بس بادئة بمتحرك، فبنستخدم mon عشان مفيش تزاحم متحركين.' },
      quiz: [
        { q: '___ amie est en première.', options: ['Ma', 'Mon', 'Mes'], a: 1, why: 'amie مؤنث بس بادئة بمتحرك → mon.' },
        { q: '___ cahiers sont dans le cartable.', options: ['Mon', 'Ma', 'Mes'], a: 2, why: 'cahiers جمع → mes.' }
      ] }
  );
})();
/* ---- جرامر الوحدة ٣ (ب): الساعة · au/aux · aller · à moi ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.fr;
  if (!L || L._g4) return;
  L._g4 = 1;

  L.grammar.push(
    { id: 'g-heure', level: 'A1', en: 'l\'heure', title: 'الساعة وà quelle heure',
      summary: 'السؤال Quelle heure est-il ? والرد Il est + رقم + heures. وبنضيف et quart للربع، et demie للنص، moins le quart للإلا ربع. وفي ١٢ الضهر بنقول midi، وفي ١٢ بالليل minuit — من غير heures.',
      formula: { aff: 'Il est huit heures. · Il est midi.', neg: 'Il n\'est pas huit heures.', q: 'Quelle heure est-il ? · À quelle heure ?' },
      examples: [
        { en: 'Il est neuf heures et quart.', ar: 'الساعة ٩ وربع.' },
        { en: 'Il est dix heures et demie.', ar: 'الساعة ١٠ ونص.' },
        { en: 'Il est sept heures moins le quart.', ar: 'الساعة ٦:٤٥.' }
      ],
      mistake: { wrong: 'Il est douze heures (للضهر)', right: 'Il est midi.', why: '١٢ الضهر midi، و١٢ بالليل minuit. الكلمتين دول مش بياخدوا heures.' },
      quiz: [
        { q: 'Il est huit heures ___ quart.', options: ['et', 'moins', 'demi'], a: 0, why: 'الربع الزيادة = et quart.' },
        { q: '7:45 = Il est huit heures ___ le quart.', options: ['et', 'moins', 'demi'], a: 1, why: 'الإلا ربع = moins le quart (بنعدّ للورا من الساعة الجاية).' }
      ] },

    { id: 'g-aules', level: 'A1', en: 'au · aux · à la', title: 'au / aux / à la / à l\'',
      summary: 'à + le = au، وà + les = aux. أما à la وà l\' فبيفضلوا زي ما هما. وبنستخدمها مع الأماكن والمواعيد: au self · à la cantine · à l\'école · aux toilettes · à huit heures.',
      formula: { aff: 'au lycée · à la cantine · à l\'école · aux toilettes', neg: 'je ne vais pas au self', q: 'Tu vas au CDI ?' },
      examples: [
        { en: 'Je vais au gymnase.', ar: 'بروح الجيمناز.' },
        { en: 'Elle est à la bibliothèque.', ar: 'هي في المكتبة.' },
        { en: 'Nous allons aux toilettes.', ar: 'بنروح الحمام.' }
      ],
      mistake: { wrong: 'Je vais à le self.', right: 'Je vais au self.', why: 'à + le بتندمج لـ au دايمًا. مفيش «à le» في الفرنساوي.' },
      quiz: [
        { q: 'Je vais ___ CDI.', options: ['à le', 'au', 'à la'], a: 1, why: 'CDI مذكر → à + le = au.' },
        { q: 'Elle est ___ cantine.', options: ['au', 'à la', 'aux'], a: 1, why: 'cantine مؤنث → à la.' }
      ] },

    { id: 'g-aller', level: 'A1', en: 'aller', title: 'فعل aller وOù vas-tu / Où es-tu',
      summary: 'aller معناه «يروح / يبقى حاله». تصريفه شاذ وبيتحفظ. والسؤال بـ Où: où vas-tu للسؤال عن المكان اللي رايح له، وoù es-tu للسؤال عن مكانك الحالي.',
      formula: { aff: 'je vais · tu vas · il va · nous allons · vous allez · ils vont', neg: 'je ne vais pas au lycée', q: 'Où vas-tu ? · Où es-tu ?' },
      examples: [
        { en: 'Je vais au lycée à sept heures.', ar: 'بروح المدرسة الساعة ٧.' },
        { en: 'Où vas-tu ? — Au CDI.', ar: 'رايح فين؟ — المكتبة.' },
        { en: 'Où es-tu ? — Dans la cour.', ar: 'انت فين؟ — في الفناء.' }
      ],
      mistake: { wrong: 'Je vais à le lycée.', right: 'Je vais au lycée.', why: 'aller بياخد au/aux مش à le. نفس القاعدة بتاعة g-aules.' },
      quiz: [
        { q: 'Nous ___ au self.', options: ['allons', 'allez', 'vont'], a: 0, why: 'nous → allons.' },
        { q: 'Où ___ -tu ? — À la maison.', options: ['es', 'vas', 'va'], a: 1, why: 'السؤال عن المكان اللي رايح له → vas.' }
      ] },

    { id: 'g-amoi', level: 'A1', en: 'à moi · à toi', title: 'الملكية بـ à: à moi / à toi / à lui',
      summary: 'طريقة تانية للملكية: c\'est à + ضمير منفصل. معناها «بتاع». بتستخدم في الكلام لما الرد على «بتاع مين؟»: C\'est à moi = بتاعي. والضمائر: moi · toi · lui · elle · nous · vous · eux · elles.',
      formula: { aff: 'C\'est à moi. · C\'est le livre à Leila.', neg: 'Ce n\'est pas à moi.', q: 'C\'est à qui ?' },
      examples: [
        { en: 'C\'est à qui, ce stylo ? — C\'est à moi.', ar: 'القلم ده بتاع مين؟ — بتاعي.' },
        { en: 'Ce cahier est à toi ?', ar: 'الكشكول ده بتاعك؟' },
        { en: 'C\'est la place à lui.', ar: 'ده مكانه هو.' }
      ],
      mistake: { wrong: 'C\'est mon (لوحده في الرد)', right: 'C\'est à moi. / C\'est le mien.', why: 'في الرد على «بتاع مين؟» محتاج à + ضمير، أو le mien. mon لازم ييجي قبل اسم.' },
      quiz: [
        { q: 'C\'est à qui ? — C\'est à ___ .', options: ['je', 'moi', 'mon'], a: 1, why: 'بعد à بنستخدم الضمير المنفصل moi مش je.' },
        { q: 'Ce livre est à ___ (هي).', options: ['lui', 'elle', 'elles'], a: 1, why: 'هي → elle.' }
      ] }
  );
})();
/* ---- جرامر الوحدة ٤ ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.fr;
  if (!L || L._g5) return;
  L._g5 = 1;

  L.grammar.push(
    { id: 'g-toniques', level: 'A1', en: 'moi · toi · lui', title: 'الضمائر المنفصلة',
      summary: 'الضمائر المنفصلة بتتقال لوحدها أو مع «et» أو للتوكيد. مش بديل عن ضمير الفاعل — بتيجي معاه. moi · toi · lui · elle · nous · vous · eux · elles.',
      formula: { aff: 'Moi, j\'aime le sport. · Mon frère et moi', neg: 'Lui, il n\'aime pas.', q: 'Et toi ?' },
      examples: [
        { en: 'Moi, je préfère le basket.', ar: 'أنا بفضّل السلة.' },
        { en: 'Mon frère et moi, nous jouons au foot.', ar: 'أنا وأخويا بنلعب كورة.' },
        { en: 'Eux, ils sont dans la cour.', ar: 'هم في الفناء.' }
      ],
      mistake: { wrong: 'Moi joue au foot.', right: 'Moi, je joue au foot.', why: 'الضمير المنفصل مش بيصرّف الفعل. لازم ضمير الفاعل (je) ييجي معاه.' },
      quiz: [
        { q: 'Et ___ , tu aimes la musique ?', options: ['tu', 'toi', 'te'], a: 1, why: 'بعد et بنستخدم الضمير المنفصل toi.' },
        { q: '___ , elle adore la danse.', options: ['Elle', 'La', 'Lui'], a: 0, why: 'التوكيد هنا بيتعمل بتكرار ضمير الفاعل في الأول.' }
      ] },

    { id: 'g-on', level: 'A1', en: 'on = nous', title: 'on = nous',
      summary: 'on في الكلام اليومي معناها «إحنا»، لكن تصريفها زي المفرد الغائب (il/elle): on regarde مش on regardons. الفرق إن nous أكتر رسمية، وon أكتر طبيعية في الكلام.',
      formula: { aff: 'On regarde = Nous regardons', neg: 'On ne regarde pas', q: 'On y va ?' },
      examples: [
        { en: 'On regarde un film ce soir.', ar: 'هنشوف فيلم النهارده بالليل.' },
        { en: 'On va au self à midi.', ar: 'هنروح الكانتين الضهر.' },
        { en: 'Nous allons au CDI. = On va au CDI.', ar: 'بنروح المكتبة.' }
      ],
      mistake: { wrong: 'On regardons la télé.', right: 'On regarde la télé.', why: 'on تصريفها مفرد غائب، فالنهاية -e مش -ons. الغلطة دي بتتكرر كتير.' },
      quiz: [
        { q: 'On ___ au lycée à sept heures.', options: ['allons', 'va', 'vont'], a: 1, why: 'on → تصريف المفرد الغائب: va.' },
        { q: 'On ___ pas de cours mercredi.', options: ['n\'a', 'avons', 'ont'], a: 0, why: 'on + نفي: on n\'a pas.' }
      ] },

    { id: 'g-adj2', level: 'A1', en: 'beau · vieux · blanc', title: 'تكميل الصفات: beau · vieux · blanc والجمع',
      summary: 'فيه صفات شاذة لازم تتحفظ بالشكلين: beau/belle · vieux/vieille · nouveau/nouvelle · blanc/blanche · gros/grosse · gentil/gentille. وفي الجمع: + s، والمنتهي بـ s أو x بيفضل زي ما هو، و-al بتبقى -aux.',
      formula: { aff: 'un beau garçon · une belle fille · des cheveux blonds', neg: 'il n\'est pas beau', q: 'Elle est belle ?' },
      examples: [
        { en: 'Mon cousin est beau et gentil.', ar: 'ابن عمي جميل وطيب.' },
        { en: 'Ma grand-mère est vieille mais active.', ar: 'جدتي كبيرة بس نشيطة.' },
        { en: 'Ils ont les cheveux blancs.', ar: 'شعرهم أبيض.' }
      ],
      mistake: { wrong: 'une beau fille / des cheveux blanc', right: 'une belle fille / des cheveux blancs', why: 'beau بيبقى belle مع المؤنث، والصفة لازم تاخد جمع مع الجمع.' },
      quiz: [
        { q: 'Une ___ maison.', options: ['beau', 'belle', 'bel'], a: 1, why: 'maison مؤنث → belle.' },
        { q: 'Il a les cheveux ___ .', options: ['blanc', 'blanche', 'blancs'], a: 2, why: 'cheveux جمع مذكر → blancs.' }
      ] },

    { id: 'g-jouer', level: 'A1', en: 'jouer à · faire de', title: 'jouer à / faire de للرياضة والهواية',
      summary: 'الرياضة اللي فيها كرة ومنافس (كورة · سلة · تنس) بـ jouer au. الرياضة أو النشاط اللي مش لعبة (سباحة · جودو · رقص) بـ faire de. والآلة الموسيقية بـ jouer de.',
      formula: { aff: 'jouer au foot · faire de la natation · jouer de la guitare', neg: 'je ne joue pas au tennis', q: 'Tu joues à quoi ?' },
      examples: [
        { en: 'Je joue au football.', ar: 'بلعب كورة.' },
        { en: 'Elle fait de la natation.', ar: 'هي بتتدرب سباحة.' },
        { en: 'Il joue de la guitare.', ar: 'بيعزف جيتار.' }
      ],
      mistake: { wrong: 'Je joue le football / je fais le judo', right: 'Je joue au football / je fais du judo', why: 'jouer وfaire بيتعاملوا مع à وde، مش مع أداة معرفة مباشرة.' },
      quiz: [
        { q: 'Je fais ___ judo.', options: ['le', 'du', 'au'], a: 1, why: 'faire + de → du مع المذكر.' },
        { q: 'Elle joue ___ tennis.', options: ['le', 'au', 'du'], a: 1, why: 'jouer + à → au.' }
      ] }
  );
})();
/* ---- شادوينج: الحروف والحركات والأصوات والوصل ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.fr;
  if (!L || L._sh) return;
  L._sh = 1;

  L.shadowing.push(
    { id: 'sh-alpha', title: 'الحروف الـ٢٦ بنطقها الفرنساوي', level: 'A1', secs: 45,
      scene: 'الحروف الفرنسية أسماءها مش زي الإنجليزي، وفيها حروف بتتلخبط (g · j · r · u).',
      focus: 'اسم كل حرف صح، مش صوته في الكلمة بس',
      lines: [
        { en: 'a · b · c · d', ar: 'آ · بيه · سيه · ديه' },
        { en: 'e · f · g · h', ar: 'أُو · إف · چيه · آش' },
        { en: 'i · j · k · l', ar: 'إي · چي · كا · إل' },
        { en: 'm · n · o · p', ar: 'إم · إن · أُو · بيه' },
        { en: 'q · r · s · t', ar: 'كُو · إغ · إس · تيه' },
        { en: 'u · v · w · x', ar: 'أُو (بضم الشفايف) · ڤيه · دوبل ڤيه · إيكس' },
        { en: 'y · z', ar: 'إيجريك · زيد' }
      ],
      tips: [
        'g اسمها «چيه» بصوت [ʒ]، وj اسمها «چي» — الاتنين قريبين، والفرق في الحركة اللي بعدها.',
        'حرف u مبتنطقهوش زي ou. u بتضم الشفايف كأنك هتقول «أو» وانت بتقول «إي».',
        'r الفرنسية من الحلق (زي غ خفيفة)، مش زي r الإنجليزي. جرّب تقولها وانت بتغسل كركوك.'
      ] },

    { id: 'sh-accents', title: 'الحركات: é · è · ê · ç', level: 'A1', secs: 40,
      scene: 'الحركة بتغيّر الصوت وممكن تغيّر المعنى. أربع حركات بتحتاجها في الوحدات دي.',
      focus: 'الفرق بين الصوت المقفول والمفتوح، وصوت ç',
      lines: [
        { en: 'é : café · école · été', ar: 'إيه مقفولة: كافيه · إيكول · إيتيه' },
        { en: 'è : père · mère · règle', ar: 'إيه مفتوحة: بير · مير · غيجل' },
        { en: 'ê : fête · tête · fenêtre', ar: 'إيه مفتوحة: فيت · تيت · فْنيتغ' },
        { en: 'ç : ça · garçon · français', ar: 'س عادية: سا · جاغسون · فْغانسيه' },
        { en: 'e : petit · le · je', ar: 'أُو خفيفة جدًا (شبه ساكنة): بْتي · لُو · چُو' }
      ],
      tips: [
        'é صوت مقفول (الفم ضيق)، وè/ê مفتوح (الفم أوسع). الفرق بيبان في الكلام السريع.',
        'ç بتتحط قبل a وo وu عشان تفضل «س» — من غيرها الـ c هتبقى «ك» (ça / ka).',
        'حرف e في آخر الكلمة غالبًا صامت تمامًا: petite = بْتيت.'
      ] },

    { id: 'sh-j', title: 'الصوت [ʒ] زي je وrouge', level: 'A1', secs: 35,
      scene: 'الصوت ده مش «ج» المصرية القوية — هو أقرب لـ«ش» مع رعشة بسيطة في الوترين.',
      focus: 'g قبل e/i/y بتنطق [ʒ]، وقبل a/o/u بتنطق [g]',
      lines: [
        { en: 'je · jeudi · bonjour · jour', ar: 'چُو · جُودي · بونجور · جور' },
        { en: 'rouge · âge · plage · gymnase', ar: 'غوج · آج · بلاج · جيمناز' },
        { en: 'girafe · janvier · Julie · horloge', ar: 'جيراف · جانڤيه · چُولي · أورلوج' },
        { en: 'garçon · gomme · légume', ar: 'جاغسون · جوم · ليجُوم (g قوية)' }
      ],
      tips: [
        'القاعدة الذهبية: g قبل e · i · y = [ʒ]، وقبل a · o · u = [g] قوية.',
        'لو الصوت طلع «ج» مصرية قوية، جرّب تقوله وشفتك مضمومة شوية زي «ش» خفيفة.',
        'jeudi (الخميس) وjeu (لعبة) بيبدأوا بنفس الصوت — الفرق في النهاية.'
      ] },

    { id: 'sh-nasal', title: 'الصوت الأنفي [ɑ̃] زي dent وvacances', level: 'A1', secs: 35,
      scene: 'صوت مش موجود في العربي: الهوا بيخرج من الأنف، وآخر الكلمة مبيتقفلش.',
      focus: 'an · en · am · em = [ɑ̃]',
      lines: [
        { en: 'dent · enfant · grand · temps', ar: 'دان · أنفان · جْغان · تان' },
        { en: 'vacances · tante · chambre', ar: 'ڤاكانس · تانت · شانبغ' },
        { en: 'ensemble · septembre · novembre', ar: 'أنسانبل · سيبتانبغ · نوڤانبغ' },
        { en: 'un an · une année', ar: 'أَن أن (أنفي) · إنّيه (n واضحة)' }
      ],
      tips: [
        'الـ n في الآخر بتدوب في الصوت — مش بتتنطق نون واضحة.',
        'قارن: an (أنفي) وannée (فيها n واضحة) — نفس الجذر وصوتين مختلفين.',
        'لو الصوت طلع «ان» عادية، جرّب تقولها وانت بتقفل مناخيرك بلطف مرة واحدة.'
      ] },

    { id: 'sh-liaison', title: 'الوصل (la liaison)', level: 'A1', secs: 35,
      scene: 'الكلمات الفرنسية بتتصل ببعض في الكلام. الوصل هو اللي بيخلي الجملة تبان طبيعية.',
      focus: 'الـ s بتتنطق «ز» لما بعدها متحرك، والـ t بتتنطق في حالات',
      lines: [
        { en: 'les amis · les élèves · des ordinateurs', ar: 'ليزامي · ليزيليڤ · ديزورديناتُغ' },
        { en: 'vous avez · ils ont · nous allons', ar: 'ڤوزاڤيه · إيلزون · نوزالون' },
        { en: 'un homme · mon ami · en automne', ar: 'أنوم · مونامي · أنوتون' },
        { en: 'c\'est un · il est à la maison', ar: 'سيتان · إيلِتالاميزون' },
        { en: 'et il · et elle', ar: 'إيه إيل · إيه إيل (مفيش وصل بعد et)' }
      ],
      tips: [
        'الوصل بيحصل بين كلمة تنتهي بحرف ساكن وكلمة تبدأ بمتحرك أو h صامتة.',
        'بعد «et» مفيش وصل خالص — دي استثناء لازم تفتكره.',
        'لو نسيت الوصل مش هتبقى غلط في المعنى، بس الكلام هيبان مقطّع.'
      ] },

    { id: 'sh-intonation', title: 'نغمة السؤال والتعجب', level: 'A1', secs: 25,
      scene: 'في الكلام اليومي، السؤال بيتعرف من النغمة أكتر من تغيير الكلمات.',
      focus: 'النغمة بتعلى في السؤال وبتهبط في التعجب',
      lines: [
        { en: 'Tu as quel âge ?', ar: 'عندك كام سنة؟ (بتعلى في الآخر ↗)' },
        { en: 'Tu aimes le sport ?', ar: 'بتحب الرياضة؟ (بتعلى في الآخر ↗)' },
        { en: 'C\'est génial !', ar: 'ده عظيم! (بتنزل بسرعة ↘)' },
        { en: 'Quelle belle école !', ar: 'يا لها من مدرسة جميلة! (تعجب ↘)' }
      ],
      tips: [
        'السؤال من غير أداة استفهام بيتعرف بالنغمة بس — نفس الجملة ممكن تبقى خبر أو سؤال.',
        'التعجب بينزل بسرعة في الآخر، وبيبان فيه انفعال مش مجرد كلام.',
        'اقرا الجملة مرتين: مرة خبر ومرة سؤال، واسمع الفرق في تسجيلك.'
      ] }
  );
})();
/* ---- ملاحق (أ): طريقة المراجعة + جداول التصريف ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.fr;
  if (!L || L._a1) return;
  L._a1 = 1;

  L.annexes.sections.push(
    { id: 'review', title: 'طريقة المراجعة', note: 'المراجعة اللي بتفرق مش إعادة قراءة — دي طريقة بتخليك تكتشف اللي مش عارفه.',
      blocks: [
        { t: 'steps', items: [
          'غطّ العمود الفرنسي واقرا العربي: هل تعرف تقول الجملة بالفرنساوي من غير ما تبص؟',
          'اعكس: غطّ العربي واقرا الفرنسي: هل فهمت المعنى فورًا من غير ترجمة في دماغك؟',
          'أي كلمة أو قاعدة غلطت فيها اكتبها ٣ مرات بإيدك: مرة بالفرنساوي، ومرة بالعربي، ومرة في جملة كاملة من عندك.',
          'رجّع الغلطات دي تاني بعد ٣ أيام، وبعدها في آخر الأسبوع. الغلطة اللي بتتكرر محتاجة شرح مش حفظ.',
          'قبل النوم اقرا الخلاصة في ٦ نقاط لكل وحدة بصوت عالي — الودن بتثبت أكتر من العين.'
        ] },
        { t: 'note', text: 'لو معاك ٢٠ دقيقة بس: ١٠ دقايق كروت كلمات، ٥ دقايق جدول تصريف، ٥ دقايق تمارين. متبدأش بمراجعة القواعد كلها في يوم واحد.' }
      ] },

    { id: 'verbs', title: 'جداول التصريف', note: 'أربع أفعال أساسية + عيلة -er. الجداول دي هي اللي بتحل أغلب أسئلة التصريف في الامتحان.',
      blocks: [
        { t: 'table', head: ['الضمير', 'être (يكون)', 'المنفي'], note: 'être للصفة والجنسية والحال — مش للاسم ولا للسن.', rows: [
          ['je', 'suis', 'ne suis pas'], ['tu', 'es', 'n\'es pas'], ['il / elle / on', 'est', 'n\'est pas'],
          ['nous', 'sommes', 'ne sommes pas'], ['vous', 'êtes', 'n\'êtes pas'], ['ils / elles', 'sont', 'ne sont pas']
        ] },
        { t: 'table', head: ['الضمير', 'avoir (عنده)', 'المنفي'], note: 'avoir للملكية والسن: j\'ai 15 ans.', rows: [
          ['j\'', 'ai', 'n\'ai pas'], ['tu', 'as', 'n\'as pas'], ['il / elle / on', 'a', 'n\'a pas'],
          ['nous', 'avons', 'n\'avons pas'], ['vous', 'avez', 'n\'avez pas'], ['ils / elles', 'ont', 'n\'ont pas']
        ] },
        { t: 'table', head: ['الضمير', 'aller (يروح)', 'المنفي'], note: 'aller للحركة، وبياخد au / aux / à la / à l\'.', rows: [
          ['je', 'vais', 'ne vais pas'], ['tu', 'vas', 'ne vas pas'], ['il / elle / on', 'va', 'ne va pas'],
          ['nous', 'allons', 'n\'allons pas'], ['vous', 'allez', 'n\'allez pas'], ['ils / elles', 'vont', 'ne vont pas']
        ] },
        { t: 'table', head: ['الضمير', 's\'appeler (اسمه)', 'المنفي'], note: 'الضمير الانعكاسي جزء من الفعل: me · te · se · nous · vous · se.', rows: [
          ['je', 'm\'appelle', 'ne m\'appelle pas'], ['tu', 't\'appelles', 'ne t\'appelles pas'], ['il / elle / on', 's\'appelle', 'ne s\'appelle pas'],
          ['nous', 'nous appelons', 'ne nous appelons pas'], ['vous', 'vous appelez', 'ne vous appelez pas'], ['ils / elles', 's\'appellent', 'ne s\'appellent pas']
        ] },
        { t: 'table', head: ['الضمير', 'aimer (يحب)', 'النهاية'], note: 'كل فعل منتظم بينتهي بـ -er بياخد نفس النهايات دي.', rows: [
          ['je', 'aime', '-e'], ['tu', 'aimes', '-es'], ['il / elle / on', 'aime', '-e'],
          ['nous', 'aimons', '-ons'], ['vous', 'aimez', '-ez'], ['ils / elles', 'aiment', '-ent (صامتة)']
        ] },
        { t: 'table', head: ['الفعل', 'الشاذ فيه', 'مثال'], note: 'التغيير بيحصل في كل الضمائر ما عدا nous وvous (في acheter وpréférer).', rows: [
          ['manger', 'nous mangeons (بنحافظ على e)', 'nous mangeons au self'],
          ['acheter', 'è في كل الضمائر ما عدا nous/vous', 'j\'achète un livre'],
          ['préférer', 'é ← è في نفس الحالات', 'je préfère la musique'],
          ['appeler', 'll في كل الضمائر ما عدا nous/vous', 'je m\'appelle · nous appelons'],
          ['payer', 'y ← i في بعض الضمائر', 'je paie']
        ] },
        { t: 'rules', items: [
          { k: 'être', v: 'للصفة · الجنسية · الصف الدراسي · الحال. مثال: Je suis égyptien · Je suis en première.' },
          { k: 'avoir', v: 'للملكية والسن. مثال: J\'ai un frère · J\'ai quinze ans.' },
          { k: 'aller', v: 'للحركة والحال. مثال: Je vais au lycée · Ça va bien.' },
          { k: 's\'appeler', v: 'للاسم بس. مثال: Je m\'appelle Amr.' }
        ] }
      ] }
  );
})();
/* ---- ملاحق (ب): الأرقام ٠-١٠٠ + كلمات زيادة للمسرد ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.fr;
  if (!L || L._a2) return;
  L._a2 = 1;

  L.annexes.sections.push(
    { id: 'numbers', title: 'الأرقام ٠-١٠٠', note: 'الأرقام بتتحفظ بالصوت. الجدولين دول بيغطوا كل اللي محتاجه، وبعدهم التنبيهات اللي بتغلّط الكل.',
      blocks: [
        { t: 'table', head: ['الرقم', 'بالفرنساوي', 'النطق'], note: 'من ٠ لـ٢٠ حفظ كامل — دول الأساس.', rows: [
          ['٠', 'zéro', 'زيرو'], ['١', 'un', 'أَن'], ['٢', 'deux', 'دُو'], ['٣', 'trois', 'تْغوا'],
          ['٤', 'quatre', 'كاتْغ'], ['٥', 'cinq', 'سانك'], ['٦', 'six', 'سيس'], ['٧', 'sept', 'سيت'],
          ['٨', 'huit', 'أُويت'], ['٩', 'neuf', 'نُف'], ['١٠', 'dix', 'ديس'], ['١١', 'onze', 'أونز'],
          ['١٢', 'douze', 'دوز'], ['١٣', 'treize', 'تْغيز'], ['١٤', 'quatorze', 'كاتورز'], ['١٥', 'quinze', 'كانز'],
          ['١٦', 'seize', 'سيز'], ['١٧', 'dix-sept', 'ديسيت'], ['١٨', 'dix-huit', 'ديزُويت'], ['١٩', 'dix-neuf', 'ديزْنُف'],
          ['٢٠', 'vingt', 'ڤان']
        ] },
        { t: 'table', head: ['العشرات', 'بالفرنساوي', 'ملاحظة'], note: 'بعد كل عشرة بنجمع: vingt et un · vingt-deux…', rows: [
          ['٢٠', 'vingt', 'vingt et un = ٢١'], ['٣٠', 'trente', 'trente et un = ٣١'],
          ['٤٠', 'quarante', 'quarante et un = ٤١'], ['٥٠', 'cinquante', 'cinquante et un = ٥١'],
          ['٦٠', 'soixante', 'soixante et un = ٦١'], ['٧٠', 'soixante-dix', 'حرفيًا ٦٠ + ١٠'],
          ['٨٠', 'quatre-vingts', 'حرفيًا ٤ × ٢٠ · فيها s'], ['٩٠', 'quatre-vingt-dix', 'حرفيًا ٨٠ + ١٠'],
          ['١٠٠', 'cent', 'cent un = ١٠١']
        ] },
        { t: 'rules', items: [
          { k: '٢١ · ٣١ · ٤١ · ٥١ · ٦١', v: 'هما الوحيدين اللي فيهم «et»: vingt et un · trente et un · quarante et un · cinquante et un · soixante et un.' },
          { k: '٧١', v: 'فيها «et» برضه: soixante et onze. لكن ٧٢ = soixante-douze من غير et.' },
          { k: '٨٠', v: 'فيها s في الآخر: quatre-vingts. لكن ٨١ بتشيل الـ s: quatre-vingt-un.' },
          { k: '٨١ و٩١', v: 'بننطق «ڤانت» مش «ڤان»: quatre-vingt-un · quatre-vingt-onze.' },
          { k: '٩٩', v: 'quatre-vingt-dix-neuf — أطول رقم في المدى، ومبني على نفس القاعدة.' },
          { k: '١٠٠', v: 'cent. و١٠١ = cent un (مفيش «et»).' }
        ] }
      ] }
  );

  /* كلمات زيادة بتروح للمسرد بس (أرقام وكلمات مش موجودة ككروت) */
  L.annexes.extraWords = [
    { w: 'zéro', ar: 'صفر', pos: 'عدد', say: 'زيرو' }, { w: 'un', ar: 'واحد', pos: 'عدد', say: 'أَن' },
    { w: 'deux', ar: 'اتنين', pos: 'عدد', say: 'دُو' }, { w: 'trois', ar: 'تلاتة', pos: 'عدد', say: 'تْغوا' },
    { w: 'quatre', ar: 'أربعة', pos: 'عدد', say: 'كاتْغ' }, { w: 'cinq', ar: 'خمسة', pos: 'عدد', say: 'سانك' },
    { w: 'six', ar: 'ستة', pos: 'عدد', say: 'سيس' }, { w: 'sept', ar: 'سبعة', pos: 'عدد', say: 'سيت' },
    { w: 'huit', ar: 'تمانية', pos: 'عدد', say: 'أُويت' }, { w: 'neuf', ar: 'تسعة', pos: 'عدد', say: 'نُف' },
    { w: 'dix', ar: 'عشرة', pos: 'عدد', say: 'ديس' }, { w: 'onze', ar: '١١', pos: 'عدد', say: 'أونز' },
    { w: 'douze', ar: '١٢', pos: 'عدد', say: 'دوز' }, { w: 'treize', ar: '١٣', pos: 'عدد', say: 'تْغيز' },
    { w: 'quatorze', ar: '١٤', pos: 'عدد', say: 'كاتورز' }, { w: 'quinze', ar: '١٥', pos: 'عدد', say: 'كانز' },
    { w: 'seize', ar: '١٦', pos: 'عدد', say: 'سيز' }, { w: 'dix-sept', ar: '١٧', pos: 'عدد', say: 'ديسيت' },
    { w: 'dix-huit', ar: '١٨', pos: 'عدد', say: 'ديزُويت' }, { w: 'dix-neuf', ar: '١٩', pos: 'عدد', say: 'ديزْنُف' },
    { w: 'les toilettes', ar: 'الحمام', pos: 'اسم جمع', say: 'ليه تواليت' },
    { w: 'le proviseur', ar: 'مدير الليسيه', pos: 'اسم', say: 'لُو بْغوڤيزُغ' },
    { w: 'la rentrée', ar: 'بداية الدراسة', pos: 'اسم', say: 'لا غانتيه' },
    { w: 'les vacances', ar: 'الأجازة', pos: 'اسم جمع', say: 'ليه ڤاكانس' },
    { w: 'un cours', ar: 'حصة دراسية', pos: 'اسم', say: 'أَن كور' },
    { w: 'un examen', ar: 'امتحان', pos: 'اسم', say: 'أن إجزامان' },
    { w: 'une note', ar: 'درجة', pos: 'اسم', say: 'إنّ نوت' },
    { w: 'les devoirs', ar: 'الواجب', pos: 'اسم جمع', say: 'ليه دُڤوار' },
    { w: 'la récré', ar: 'الفُسحة (اختصار)', pos: 'اسم', say: 'لا رييكْغيه' },
    { w: 'le lycée', ar: 'المدرسة الثانوية', pos: 'اسم', say: 'لُو ليسيه' },
    { w: 'le collège', ar: 'المدرسة الإعدادية', pos: 'اسم', say: 'لُو كوليج' },
    { w: 'l\'emploi du temps', ar: 'الجدول الدراسي', pos: 'اسم', say: 'لانبلوا دُو تان' },
    { w: 'la matière', ar: 'المادة الدراسية', pos: 'اسم', say: 'لا ماتْغير' },
    { w: 'le trimestre', ar: 'الترم', pos: 'اسم', say: 'لُو تْغيمستْغ' },
    { w: 'la sonnerie', ar: 'الجرس', pos: 'اسم', say: 'لا سونري' },
    { w: 'la classe', ar: 'الفصل', pos: 'اسم', say: 'لا كلاس' },
    { w: 'les élèves', ar: 'الطلبة', pos: 'اسم جمع', say: 'ليزيليڤ' },
    { w: 'le professeur', ar: 'المدرّس', pos: 'اسم', say: 'لُو بْغوفيسُغ' },
    { w: 'le carnet', ar: 'دفتر المتابعة', pos: 'اسم', say: 'لُو كاغنيه' },
    { w: 'la journée', ar: 'اليوم (كمدة)', pos: 'اسم', say: 'لا جوغنيه' },
    { w: 'l\'après-midi', ar: 'بعد الضهر', pos: 'اسم', say: 'لابْغيه ميدي' },
    { w: 'la semaine', ar: 'الأسبوع', pos: 'اسم', say: 'لا سُومين' },
    { w: 'le mois', ar: 'الشهر', pos: 'اسم', say: 'لُو موا' },
    { w: 'l\'année', ar: 'السنة', pos: 'اسم', say: 'لانّيه' },
    { w: 'le matin', ar: 'الصبح', pos: 'اسم', say: 'لُو ماتان' },
    { w: 'la nuit', ar: 'الليل', pos: 'اسم', say: 'لا نُوي' },
    { w: 'l\'heure', ar: 'الساعة (الوقت)', pos: 'اسم', say: 'لُور' },
    { w: 'la minute', ar: 'الدقيقة', pos: 'اسم', say: 'لا مينُوت' },
    { w: 'midi', ar: 'الضهر ١٢', pos: 'اسم', say: 'ميدي' },
    { w: 'minuit', ar: 'منتصف الليل', pos: 'اسم', say: 'مينُوي' },
    { w: 'aujourd\'hui', ar: 'النهارده', pos: 'حال', say: 'أوجوغدُوي' },
    { w: 'demain', ar: 'بكرة', pos: 'حال', say: 'دُومان' },
    { w: 'hier', ar: 'امبارح', pos: 'حال', say: 'إيير' },
    { w: 'maintenant', ar: 'دلوقتي', pos: 'حال', say: 'مانتْنان' },
    { w: 'toujours', ar: 'دايمًا', pos: 'حال', say: 'توجور' },
    { w: 'souvent', ar: 'كتير / غالبًا', pos: 'حال', say: 'سوڤان' },
    { w: 'parfois', ar: 'أحيانًا', pos: 'حال', say: 'باغفوا' },
    { w: 'beaucoup', ar: 'كتير', pos: 'حال', say: 'بوكو' },
    { w: 'un peu', ar: 'شوية', pos: 'تعبير', say: 'أَن بُو' },
    { w: 'très', ar: 'جدًا', pos: 'حال', say: 'تْغيه' },
    { w: 'aussi', ar: 'كمان', pos: 'حال', say: 'أوسي' },
    { w: 'mais', ar: 'لكن', pos: 'حرف ربط', say: 'ميه' },
    { w: 'et', ar: 'و', pos: 'حرف ربط', say: 'إيه' },
    { w: 'ou', ar: 'أو', pos: 'حرف ربط', say: 'أُو' },
    { w: 'parce que', ar: 'عشان', pos: 'تعبير', say: 'باغسْكُو' },
    { w: 'avec', ar: 'مع', pos: 'حرف جر', say: 'آڤيك' },
    { w: 'sans', ar: 'من غير', pos: 'حرف جر', say: 'سان' },
    { w: 'dans', ar: 'في (جوه)', pos: 'حرف جر', say: 'دان' },
    { w: 'sur', ar: 'على', pos: 'حرف جر', say: 'سُوغ' },
    { w: 'sous', ar: 'تحت', pos: 'حرف جر', say: 'سو' },
    { w: 'devant', ar: 'قدام', pos: 'حرف جر', say: 'دُوڤان' },
    { w: 'derrière', ar: 'ورا', pos: 'حرف جر', say: 'ديريير' },
    { w: 'à côté de', ar: 'جنب', pos: 'تعبير', say: 'آ كوتيه دُو' },
    { w: 'entre', ar: 'بين', pos: 'حرف جر', say: 'انتْغ' },
    { w: 'chez', ar: 'عند', pos: 'حرف جر', say: 'شيه' },
    { w: 'pour', ar: 'لـ / عشان', pos: 'حرف جر', say: 'بوغ' }
  ];
})();
/* ---- ملاحق (ج): المسرد + خلاصة القواعد النهائية ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.fr;
  if (!L || L._a3) return;
  L._a3 = 1;

  L.annexes.sections.push(
    { id: 'glossary', title: 'المسرد الكامل', note: 'كل كلمات الوحدات الأربعة في مكان واحد، مرتّبة أبجدي، وقابلة للبحث. اكتب أي حرف أو كلمة في الخانة والجدول بيفلتر لوحده.',
      blocks: [
        { t: 'glossary', auto: true, note: 'الترتيب أبجدي فرنساوي. عمود «النطق» تقريبي بالمصري، ولو الكلمة ليها أكتر من شكل (مذكر/مؤنث) الاتنين مكتوبين.' }
      ] },

    { id: 'rules', title: 'خلاصة القواعد النهائية', note: 'صفحة واحدة فيها أهم ١٤ قاعدة في الوحدات الأربعة + ٣ قواعد ذهبية. لو حفظت دي، خلصت القواعد.',
      blocks: [
        { t: 'rules', items: [
          { k: 's\'appeler', v: 'الاسم بس: je m\'appelle Amr. الضمير الانعكاسي بيتغير: me · te · se · nous · vous · se.' },
          { k: 'être', v: 'للصفة والجنسية والصف: je suis égyptien · je suis en première. مش للسن.' },
          { k: 'avoir', v: 'للملكية والسن: j\'ai un frère · j\'ai quinze ans.' },
          { k: 'aller', v: 'للحركة: je vais au lycée. تصريفه شاذ: vais · vas · va · allons · allez · vont.' },
          { k: 'un · une · des', v: 'نكرة، وبتتحول لـ de/d\' بعد النفي.' },
          { k: 'le · la · l\' · les', v: 'معرفة. l\' بتحل محل le وla قبل متحرك أو h صامتة.' },
          { k: 'c\'est · ce sont', v: 'c\'est للمفرد، ce sont للجمع. voici/voilà للعرض.' },
          { k: 'تأنيث وجمع الصفات', v: '+ e · -eux → -euse · -f → -ve · وbeau/belle · vieux/vieille. والجمع + s، و-al → -aux.' },
          { k: '-er verbs', v: 'النهايات: -e · -es · -e · -ons · -ez · -ent. والشواذ: nous mangeons · j\'achète · je préfère.' },
          { k: 'النفي', v: 'ne + فعل + pas، وn\' قبل متحرك أو h. «je regarde pas» مش فصحى.' },
          { k: 'de بعد النفي', v: 'un · une · des بتبقى de: je n\'ai pas de chat.' },
          { k: 'quel', v: 'quel · quelle · quels · quelles بيتطابقوا مع الاسم: quelle heure · quels cours.' },
          { k: 'أدوات الملكية', v: 'mon/ma/mes · ton/ta/tes · son/sa/ses · notre/nos · votre/vos · leur/leurs — وقبل متحرك mon/ton/son.' },
          { k: 'au · aux', v: 'à + le = au · à + les = aux · à la وà l\' زي ما هما.' },
          { k: 'on = nous', v: 'on معناها إحنا، بس تصريفها مفرد غائب: on regarde.' },
          { k: 'الضمائر المنفصلة', v: 'moi · toi · lui · elle · nous · vous · eux · elles — للتوكيد وبعد et، ومعاها ضمير الفاعل.' }
        ] },
        { t: 'note', text: 'القواعد الذهبية التلاتة: ١) الضمير واجب — الفعل الفرنساوي مش بيتصرّف من غير ضمير فاعل. ٢) on بتاخد تصريف المفرد الغائب (on regarde مش on regardons). ٣) ne…pas بيحيط بالفعل — ne قبل وpas بعد، مش في آخر الجملة.' }
      ] }
  );
})();
/* ---- ملاحق (د): تمارين الوحدات بالإجابات ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.fr;
  if (!L || L._a4) return;
  L._a4 = 1;

  L.annexes.sections.push(
    { id: 'drills', title: 'تمارين الوحدات', note: '٢٤ تمرين على الوحدات الأربعة، مكتوبين عندنا. حلّ في ورقة الأول، وبعدها افتح الإجابة — والغلطة تتكتب ٣ مرات.',
      blocks: [
        { t: 'note', text: 'الوحدة ١ — تحيات وتعريف بالنفس' },
        { t: 'qa', items: [
          { q: 'حط الأداة الصح: ___ livre · ___ table · ___ école · ___ amis', a: 'un livre · une table · l\'école · des amis. (école مؤنث بس بادئة بمتحرك → l\')' },
          { q: 'حوّل للنفي: J\'ai un frère.', a: 'Je n\'ai pas de frère. (النفي + un بتبقى de)' },
          { q: 'رتّب: m\'appelle / je / Amr / et / j\'ai / quinze ans', a: 'Je m\'appelle Amr et j\'ai quinze ans.' },
          { q: 'اختار: (C\'est / Ce sont) des cahiers · (C\'est / Ce sont) une règle.', a: 'Ce sont des cahiers · C\'est une règle. (الجمع → ce sont)' },
          { q: 'اكتب سؤالين: واحد عن الاسم وواحد عن السن.', a: 'Comment tu t\'appelles ? · Quel âge tu as ? (أو الرسمي: Comment vous vous appelez ? / Quel âge avez-vous ?)' },
          { q: 'عرّف بنفسك في ٥ جمل (اسم · سن · سكن · صف · هواية).', a: 'نموذج: Bonjour, je m\'appelle Amr. J\'ai quinze ans. J\'habite à Damanhur. Je suis en première. J\'aime le dessin.' }
        ] },
        { t: 'note', text: 'الوحدة ٢ — المدرسة والهوايات' },
        { t: 'qa', items: [
          { q: 'صرّف avoir مع: je · tu · nous · ils.', a: 'j\'ai · tu as · nous avons · ils ont.' },
          { q: 'أكمل: J\'___ quinze ans · Elle ___ un chat · Nous ___ des livres.', a: 'J\'ai · Elle a · Nous avons.' },
          { q: 'صرّف: aimer مع nous · manger مع nous · préférer مع je.', a: 'nous aimons · nous mangeons (بنحافظ على e) · je préfère (é ← è).' },
          { q: 'انفِ: Je regarde la télé. · J\'ai un vélo.', a: 'Je ne regarde pas la télé. · Je n\'ai pas de vélo. (n\' قبل متحرك + de بعد النفي)' },
          { q: 'اكتب جملتين عن هوايتك: واحدة بـ j\'aime وواحدة بـ je déteste.', a: 'نموذج: J\'aime la musique et le dessin. Je déteste attendre le bus.' },
          { q: 'اكتب تاريخ ميلادك جملة كاملة (يوم + شهر + سنة).', a: 'نموذج: Je suis né le 5 novembre 2011. (للبنت: Je suis née le …)' }
        ] },
        { t: 'note', text: 'الوحدة ٣ — الليسيه والساعة' },
        { t: 'qa', items: [
          { q: 'اكتب ٣ جمل بـ il y a عن فصلك، وجملة بـ il n\'y a pas de.', a: 'نموذج: Dans ma classe, il y a un tableau, il y a un TBI et il y a des chaises. Il n\'y a pas de climatiseur.' },
          { q: 'اختار: (quel/quelle/quels/quelles) ___ heure est-il ? · ___ cours tu aimes ? · ___ matière préfères-tu ?', a: 'Quelle heure · Quels cours · Quelle matière. (التطابق مع الاسم)' },
          { q: 'حط أداة الملكية: ___ livre (أنا) · ___ table (أنت) · ___ amis (هو).', a: 'mon livre · ta table · ses amis.' },
          { q: 'اكتب الساعة بالكلمات: 8:00 · 8:15 · 8:30 · 7:45', a: 'Il est huit heures · Il est huit heures et quart · Il est huit heures et demie · Il est huit heures moins le quart.' },
          { q: 'حط المكان الصح: Je vais ___ self · ___ cantine · ___ toilettes.', a: 'au self (à + le) · à la cantine · aux toilettes (à + les).' },
          { q: 'صرّف aller مع je · nous · ils، واكتب جملة بـ Où vas-tu ?', a: 'je vais · nous allons · ils vont. مثال: Où vas-tu ? — Je vais au CDI.' }
        ] },
        { t: 'note', text: 'الوحدة ٤ — العيلة والرياضة' },
        { t: 'qa', items: [
          { q: 'حوّل للضمير المنفصل: Je suis égyptien. · Il aime le sport.', a: 'Moi, je suis égyptien. · Lui, il aime le sport. (الضمير المنفصل مع ضمير الفاعل)' },
          { q: 'استبدل nous بـ on: Nous regardons un film.', a: 'On regarde un film. (on + تصريف المفرد الغائب)' },
          { q: 'حوّل للمؤنث: Il est grand et sportif. · Il est beau et gentil.', a: 'Elle est grande et sportive. · Elle est belle et gentille.' },
          { q: 'انفِ: Elle joue au tennis. · Nous avons un chien.', a: 'Elle ne joue pas au tennis. · Nous n\'avons pas de chien.' },
          { q: 'حط au / aux / à la / à l\': Je vais ___ gymnase · ___ piscine · ___ toilettes.', a: 'au gymnase · à la piscine · aux toilettes.' },
          { q: 'اكتب ٥ جمل عن عيلتك ورياضتك المفضلة.', a: 'نموذج: Nous sommes cinq à la maison. Mon père est grand et mince. Ma mère est très gentille. J\'ai un frère et une sœur. Je joue au football et je fais de la natation.' }
        ] }
      ] }
  );
})();
/* ---- ملاحق (هـ): الاختبار الشامل — أول ٢٠ سؤال ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.fr;
  if (!L || L._a5) return;
  L._a5 = 1;

  L.annexes.sections.push(
    { id: 'exam', title: 'امتحن نفسك', note: '٤٠ سؤال اختيار من متعدد على الوحدات الأربعة (١٠ لكل وحدة). كل سؤال ليه إجابة واحدة صح وتفسير بيقولك ليه الباقي غلط. حلّه من غير ما تفتح تاب تاني.',
      blocks: [
        { t: 'exam', items: [
          { q: '___ école est grande.', options: ['La', 'Le', 'L\''], a: 2, why: 'école مؤنث بس بادئة بمتحرك، فـ la بتتحول لـ l\'.' },
          { q: 'C\'est ___ stylo.', options: ['un', 'une', 'des'], a: 0, why: 'stylo مذكر مفرد → un. une للمؤنث وdes للجمع.' },
          { q: 'Je n\'ai pas ___ frère.', options: ['un', 'de', 'des'], a: 1, why: 'بعد النفي un بتبقى de. un هنا هتبقى غلط لأن المعنى «ولا أخ».' },
          { q: '___ des cahiers.', options: ['C\'est', 'Ce sont', 'Voici'], a: 1, why: 'cahiers جمع → ce sont. c\'est للمفرد.' },
          { q: 'Comment tu ___ ?', options: ['t\'appelles', 's\'appelles', 'm\'appelle'], a: 0, why: 'مع tu الضمير الانعكاسي te بيبقى t\'. m\'appelle مع je، وs\'appelle مع il/elle.' },
          { q: 'Je ___ quinze ans.', options: ['suis', 'ai', 'a'], a: 1, why: 'السن بـ avoir. «je suis quinze ans» غلط شائع جدًا.' },
          { q: 'Qui est-ce ? — ___ mon voisin.', options: ['C\'est', 'Ce sont', 'Il y a'], a: 0, why: 'السؤال عن شخص مفرد → الرد بـ c\'est. il y a للوصف مش للتعريف.' },
          { q: 'Ma sœur est ___ .', options: ['gentil', 'gentille', 'gentils'], a: 1, why: 'sœur مؤنث مفرد → gentille. gentils للجمع.' },
          { q: 'C\'est le livre ___ copain.', options: ['de le', 'du', 'des'], a: 1, why: 'de + le = du. «de le» مش موجودة في الفرنساوي.' },
          { q: '٢١ بالفرنساوي =', options: ['vingt-un', 'vingt et un', 'vingt-et-un'], a: 1, why: '٢١ و٣١ و٤١ و٥١ و٦١ بس اللي فيهم «et» منفصلة.' },
          { q: 'Nous ___ un examen demain.', options: ['sommes', 'avons', 'ont'], a: 1, why: 'nous → avons. ont مع ils/elles.' },
          { q: 'Ils ___ au foot le samedi.', options: ['joue', 'jouons', 'jouent'], a: 2, why: 'ils → نهاية -ent (صامتة). joue مع il، وjouons مع nous.' },
          { q: 'Je ne ___ pas la télé.', options: ['regarde', 'regardes', 'regardons'], a: 0, why: 'je → -e. النفي مش بيغيّر تصريف الفعل.' },
          { q: 'Nous ___ à midi au self.', options: ['mangons', 'mangeons', 'mangent'], a: 1, why: 'manger بتحافظ على الـ e مع nous: mangeons.' },
          { q: 'Elle ___ un chat et deux poissons.', options: ['a', 'as', 'ont'], a: 0, why: 'elle → a. as مع tu، وont مع ils.' },
          { q: 'Le premier mois de l\'année est ___ .', options: ['janvier', 'février', 'mars'], a: 0, why: 'janvier هو أول شهر. février التاني وmars التالت.' },
          { q: 'J\'adore la musique, mais je ___ le bruit.', options: ['déteste', 'détestes', 'détestent'], a: 0, why: 'je → -e. detester فعل -er منتظم.' },
          { q: '٨٠ بالفرنساوي =', options: ['quatre-vingt', 'quatre-vingts', 'huitante'], a: 1, why: '٨٠ لوحدها فيها s. لكن ٨١ بتشيلها: quatre-vingt-un.' },
          { q: 'Je n\'ai pas ___ calculatrice.', options: ['une', 'de', 'des'], a: 1, why: 'نفي + اسم مفرد مؤنث → de (مش une).' },
          { q: 'Mon anniversaire est ___ 5 novembre.', options: ['en', 'le', 'à'], a: 1, why: 'التاريخ بياخد le. en للشهر لوحده (en novembre).' }
        ], scale: [
          { range: '٣٦-٤٠', text: 'ممتاز — راجع الأخطاء بس، ومحتاجش تعيد حاجة تانية.' },
          { range: '٢٨-٣٥', text: 'جيد جدًا — أعد قراءة القواعد اللي غلطت فيها بس، وحلّ تمارينها تاني.' },
          { range: '٢٠-٢٧', text: 'مقبول — راجع المفردات والتصريف يوميًا لمدة أسبوع، وبعدها أعد الاختبار.' },
          { range: 'أقل من ٢٠', text: 'ابدأ بالوحدتين الأولى والتانية تاني، وبعد ٣ أيام أعد الاختبار كله.' }
        ] }
      ] }
  );
})();
/* ---- ملاحق (و): الاختبار الشامل — الأسئلة ٢١-٤٠ ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.fr;
  if (!L || L._a6) return;
  L._a6 = 1;

  var sec = null;
  for (var i = 0; i < L.annexes.sections.length; i++) if (L.annexes.sections[i].id === 'exam') sec = L.annexes.sections[i];
  if (!sec) return;

  sec.blocks[0].items.push(
    { q: 'Dans mon lycée, il y a ___ gymnase.', options: ['le', 'un', 'des'], a: 1, why: 'في الوصف بنستخدم أداة نكرة → un. «il y a le gymnase» مش وصف.' },
    { q: 'Il n\'y a pas ___ cantine dans mon lycée.', options: ['une', 'de', 'des'], a: 1, why: 'نفي il y a بيحوّل الأداة لـ de.' },
    { q: '___ heure est-il ?', options: ['Quel', 'Quelle', 'Quels'], a: 1, why: 'heure مؤنث مفرد → quelle.' },
    { q: 'Combien ___ élèves dans la classe ?', options: ['de', 'd\'', 'des'], a: 1, why: 'élèves بادئ بمتحرك، فـ de بتبقى d\'.' },
    { q: '___ livre est sur la table.', options: ['Mon', 'Ma', 'Mes'], a: 0, why: 'livre مذكر مفرد → mon.' },
    { q: 'Je vais ___ self à midi.', options: ['à le', 'au', 'aux'], a: 1, why: 'à + le = au. «à le» مش موجودة.' },
    { q: 'Nous ___ au CDI.', options: ['allons', 'allez', 'vont'], a: 0, why: 'nous → allons. allez مع vous، وvont مع ils.' },
    { q: '٨:٣٠ بالكلمات =', options: ['huit heures et demie', 'huit heures et quart', 'huit heures moins le quart'], a: 0, why: 'et demie = ونص. et quart = وربع، وmoins le quart = إلا ربع.' },
    { q: 'Les cours ___ à huit heures.', options: ['commence', 'commencent', 'commençons'], a: 1, why: 'les cours جمع → -ent (صامتة).' },
    { q: 'C\'est à qui ? — C\'est à ___ .', options: ['je', 'moi', 'mon'], a: 1, why: 'بعد à بنستخدم الضمير المنفصل moi مش je.' },
    { q: 'On ___ un film ce soir.', options: ['regardons', 'regarde', 'regardent'], a: 1, why: 'on بتاخد تصريف المفرد الغائب: regarde.' },
    { q: 'Mon frère et ___ , nous jouons au foot.', options: ['je', 'moi', 'me'], a: 1, why: 'بعد et بنستخدم الضمير المنفصل moi.' },
    { q: 'Ma cousine est ___ .', options: ['beau', 'belle', 'bel'], a: 1, why: 'cousine مؤنث → belle. bel بتستخدم قبل متحرك مع المذكر.' },
    { q: 'Il a les cheveux ___ .', options: ['blanc', 'blanche', 'blancs'], a: 2, why: 'cheveux جمع مذكر → blancs.' },
    { q: 'Je joue ___ football le vendredi.', options: ['le', 'au', 'du'], a: 1, why: 'jouer + à + le = au. jouer du مش موجودة.' },
    { q: 'Elle fait ___ natation.', options: ['la', 'de la', 'au'], a: 1, why: 'النشاط بـ faire de: faire de la natation.' },
    { q: 'Nous ___ pas de chien.', options: ['n\'avons', 'ne avons', 'n\'ont'], a: 0, why: 'nous + نفي: n\'avons (n\' قبل متحرك).' },
    { q: 'Je vais ___ toilettes.', options: ['au', 'aux', 'à la'], a: 1, why: 'toilettes جمع → à + les = aux.' },
    { q: '___ , il préfère la lecture.', options: ['Lui', 'Il', 'Le'], a: 0, why: 'التوكيد بيبدأ بالضمير المنفصل lui، وبعده ضمير الفاعل il.' },
    { q: 'Ma ___ est très gentille.', options: ['père', 'mère', 'frère'], a: 1, why: 'gentille مؤنث، والاسم لازم يكون مؤنث: mère. père وfrère مذكر.' }
  );
})();
/* ---- ملاحق (ز): نصايح ليلة الامتحان · ١٠ جمل جاهزة · ٥ أخطاء ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.fr;
  if (!L || L._a7) return;
  L._a7 = 1;

  L.annexes.sections.push(
    { id: 'tips', title: 'نصايح ليلة الامتحان', note: 'اللي بيفرق في الامتحان مش إنك تعرف كل حاجة — إنك متغلطش في الحاجات البسيطة.',
      blocks: [
        { t: 'note', text: 'قبل الامتحان' },
        { t: 'steps', items: [
          'راجع الخلاصة بس، مش الكتاب كله. الخلاصة مكتوبة عشان تتقرا في نص ساعة.',
          'احفظ جداول être · avoir · aller · s\'appeler ونهايات -er — دي أكتر حاجة بتتسأل.',
          'اكتب ٥ جمل عن نفسك و٥ عن عيلتك. التعريف بالنفس والعيلة بييجوا في كل امتحان.',
          'راجع الأرقام والشهور وأسئلة السن وتاريخ الميلاد (quel âge · c\'est quand ton anniversaire).',
          'نام بدري. الحفظ بالليل من غير نوم بيتبخر قبل الامتحان.'
        ] },
        { t: 'note', text: 'جوه الامتحان' },
        { t: 'steps', items: [
          'اقرا السؤال كامل قبل ما تختار الأداة أو الضمير — نص السؤال بيحدد الإجابة.',
          'في سؤال التصريف: حدد الضمير الأول، وبعدها اكتب النهاية. متبدأش من الفعل.',
          'في سؤال الترتيب: ابدأ بالفاعل + الفعل، وبعدين باقي الجملة (زمان · مكان · صفة).',
          'في التعبير الكتابي: جمل قصيرة صحيحة أحسن من جملة طويلة فيها أخطاء.',
          'متسيبش سؤال فاضي — أي إجابة محتملة أحسن من فراغ.'
        ] }
      ] },

    { id: 'sentences10', title: '١٠ جمل تنفع في أي موضوع', note: 'جمل تعبير جاهزة. الحاجات اللي بين الأقواس بتتغير بكلامك — اكتبها في الخانة واقرا الجملة كاملة بصوت عالي.',
      blocks: [
        { t: 'sentences', items: [
          { fr: 'Bonjour, je m\'appelle [اسمك] et j\'ai [١٥] ans.', ar: 'أهلاً، اسمي … وعندي … سنة.' },
          { fr: 'J\'habite à [مدينتك] et je suis en [première].', ar: 'أنا ساكن في … وأنا في …' },
          { fr: 'J\'adore [la musique], mais je déteste [le bruit].', ar: 'بعشق …، بس بكره …' },
          { fr: 'Ma matière préférée, c\'est [le français].', ar: 'مادتي المفضلة هي …' },
          { fr: 'Dans mon lycée, il y a [un gymnase] et il n\'y a pas de [piscine].', ar: 'في مدرستي فيه … ومفيش …' },
          { fr: 'Mon sport préféré, c\'est [le football] ; je joue [au football] le [vendredi].', ar: 'رياضتي المفضلة …؛ بلعبها يوم …' },
          { fr: 'Le matin, je vais au lycée à [sept] heures.', ar: 'الصبح بروح المدرسة الساعة …' },
          { fr: 'Nous sommes [cinq] à la maison : mon père, ma mère, [mon frère] et moi.', ar: 'إحنا … في البيت: أبويا وأمي و… وأنا.' },
          { fr: 'Mon [frère] est [grand] et [sympa] ; il aime [le basket].', ar: '… بتاعي … و…؛ بيحب …' },
          { fr: 'Le week-end, je [fais de la natation] avec [mon ami].', ar: 'في الويك إند بـ… مع …' }
        ] }
      ] },

    { id: 'mistakes', title: '٥ أخطاء متعملهاش', note: 'الخمسة دول بيكرروا في كل ورقة امتحان. بص على الشمال (الغلط) واليمين (الصح).',
      blocks: [
        { t: 'mistakes', items: [
          { wrong: 'M\'appelle Amr. (من غير ضمير)', right: 'Je m\'appelle Amr.', why: 'الفعل الفرنساوي مش بيتصرّف من غير ضمير فاعل — حتى لو المعنى واضح.' },
          { wrong: 'Je suis 15 ans.', right: 'J\'ai 15 ans.', why: 'السن بـ avoir. être بيستخدم للصفة والجنسية بس.' },
          { wrong: 'Je vais à le lycée.', right: 'Je vais au lycée.', why: 'à + le = au دايمًا. «à le» مش موجودة في الفرنساوي.' },
          { wrong: 'Je ne regarde la télé.', right: 'Je ne regarde pas la télé.', why: 'النفي محتاج pas. ne لوحدها ناقصة (وفي الكلام السريع بيسقطوا ne مش pas).' },
          { wrong: 'On regardons un film.', right: 'On regarde un film.', why: 'on تصريفها مفرد غائب (-e)، رغم إن معناها «إحنا».' },
          { wrong: 'Je n\'ai pas un chat.', right: 'Je n\'ai pas de chat.', why: 'بعد النفي un/une/des بتبقى de. القاعدة دي بتتنسى لأنها مش في العربي.' }
        ] }
      ] }
  );
})();
