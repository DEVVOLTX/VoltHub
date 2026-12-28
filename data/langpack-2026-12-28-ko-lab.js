/* ============================================================
   VoltHub — حزمة محتوى الكورية (٢٨ ديسمبر ٢٠٢٦)
   ------------------------------------------------------------
   تاب «كلمات» · «جمل» · «جرامر» · «شادوينج» · «ملاحق» لمجال الكورية.
   الشكل: window.VOLTHUB_LANGLAB.ko = { meta, wordGroups, words, sentences, grammar, shadowing, annexes }
   وjs/langlab.js هو اللي بيرسمها.

   كل الكلام والأمثلة والتمارين هنا مكتوبة من الأول لـ VoltHub —
   مش منقولة من أي ملزمة أو كتاب، عشان مفيش حقوق نشر على حد.
   الكلمات اتأكدنا منها على قاموس (JMdict للكلمات اليابانية) والقراءة
   والروماجي متطابقين، واللينكات كلها اتفتحت واتأكدت قبل ما تتحط.
   ============================================================ */
(function () {
  'use strict';

  var W = window.VOLTHUB_LANGLAB = window.VOLTHUB_LANGLAB || {};
  if (W.ko && W.ko.__built) return;

  var L = W.ko = {
    meta: {
      code: 'ko',
      name: 'الكورية',
      nameEn: 'Korean',
      level: 'TOPIK I',
      version: '2026-12-28.1',
      sortLocale: 'ko',
      tts: { lang: 'ko-KR', rate: { word: 0.8, sentence: 0.85, line: 0.85, slow: 0.65 } },
      note: 'حزمة كوري من الصفر: ١٨٤ كلمة في ١٥ مجموعة، ٣٠ جملة، ١٨ قاعدة، ٤ مقاطع شادوينج، و٨ أقسام ملاحق (طريقة المراجعة · جداول الهانغول · الأرقام والعدادات · المسرد · خلاصة القواعد · ١٢ تمرين · امتحان ٢٠ سؤال · نصايح وأخطاء). كل كلمة اتأكدنا منها على قاموس (KEngDic) — الأشكال المؤدبة زي 감사합니다 اتأكدت من جذرها القاموسي. الهانغول + الرومنة (Revised Romanization) + النطق بالمصري. الصوت من متصفحك (ko-KR). الكوري بيتكتب بالهانغول (٢٤ حرف في مقاطع مربعة) ومفيهوش كانجي في الاستخدام اليومي — عكس الياباني.'
    },

    /* مجموعات الكلمات — الترتيب هنا هو ترتيب الشرائح في التاب */
    wordGroups: [
      { id: 'greet', title: 'التحيات والتعريف', note: '١٥ كلمة تحية وتعريف. الوداع بيتفرّق حسب مين ماشي ومين قاعد.' },
      { id: 'self', title: 'التعريف بالنفس', note: 'ضمائر وألقاب وجنسية وسن. الرسمي 저 والبين 나.' },
      { id: 'family', title: 'الناس والعيلة', note: 'الكوري بيفرّق بين الأخ الكبير والصغير، وحسب إن كنت ولد ولا بنت.' },
      { id: 'demon', title: 'أسماء الإشارة', note: 'تلات مسافات: 이 (قريب) · 그 (قريب منك) · 저 (بعيد)، والسؤال 어느/어디.' },
      { id: 'num', title: 'الأرقام الصينية', note: 'للفلوس والتواريخ والدقايق والأرقام الكبيرة.' },
      { id: 'num2', title: 'الأرقام الأصلية', note: 'للساعات والعدّادات. وقبل العدّاد بيتغير شكل الرقم: 하나 ← 한.' },
      { id: 'time', title: 'الوقت والنهار', note: 'الساعة والدقايق والصبح والمساء. الوقت بـ 에.' },
      { id: 'days', title: 'أيام الأسبوع', note: 'كل يوم اسمه من عنصر: قمر · نار · مية · خشب · دهب · تراب · شمس.' },
      { id: 'food', title: 'الأكل والشرب', note: 'أكل يومي وكلمات المطعم. العدّاد 잔 للكوبايات.' },
      { id: 'school', title: 'المدرسة والحاجات', note: 'أدوات المدرسة والبيت.' },
      { id: 'place', title: 'الأماكن', note: 'أماكن بتشوفها كل يوم. السؤال عن المكان بـ 어디.' },
      { id: 'move', title: 'المواصلات', note: 'الوسيلة بـ 로، والاتجاه بـ 에.' },
      { id: 'verb', title: 'أفعال أساسية', note: '٢٠ فعل. القاموس بينتهي بـ다، والمؤدب بـ아요/어요.' },
      { id: 'adj', title: 'الصفات', note: 'الصفات في الكوري بتتصرف زي الأفعال — مش ثابتة زي العربي.' },
      { id: 'qword', title: 'أدوات السؤال', note: 'مين · إيه · إمتى · فين · ليه · بكام.' },
      { id: 'daily', title: 'كلمات يومية', note: 'ظروف وكلمات صغيرة بتخلي الجملة طبيعية.' }
    ],

    words: [],
    sentences: [],
    grammar: [],
    shadowing: [],
    annexes: { sections: [] }
  };
})();
/* ---- كلمات (جزء 1) ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.ko;
  if (!L || L._w1) return;
  L._w1 = 1;

  L.words.push(
    { id: 'ko-annyeong', group: 'greet', en: '안녕하세요', ar: 'أهلاً / السلام عليكم', pos: 'تعبير', ipa: 'annyeonghaseyo', say: 'أنيونجهاسيو', level: 'TOPIK I',
      ex: { en: '안녕하세요, 만나서 반갑습니다.', ar: 'أهلاً، تشرّفت بمعرفتك.' },
      note: 'أهم تحية في الكوري، وبتشتغل في أي وقت من اليوم — مفيش تحية صبح ومساء منفصلة زي الياباني.' },
    { id: 'ko-annyeonghi-gaseyo', group: 'greet', en: '안녕히 가세요', ar: 'مع السلامة (للمااشي)', pos: 'تعبير', ipa: 'annyeonghi gaseyo', say: 'أنيونجهي جاسيو', level: 'TOPIK I',
      ex: { en: '안녕히 가세요, 내일 봐요.', ar: 'مع السلامة، نشوفك بكرة.' },
      note: 'بتتقال للشخص اللي ماشي. اللي قاعد بيقول 안녕히 계세요.' },
    { id: 'ko-annyeonghi-gyeseyo', group: 'greet', en: '안녕히 계세요', ar: 'مع السلامة (لل قاعد)', pos: 'تعبير', ipa: 'annyeonghi gyeseyo', say: 'أنيونجهي جيسيو', level: 'TOPIK I',
      ex: { en: '안녕히 계세요, 선생님.', ar: 'مع السلامة يا أستاذ.' },
      note: 'عكس 안녕히 가세요: دي للشخص اللي هيفضل مكانه.' },
    { id: 'ko-gamsahamnida', group: 'greet', en: '감사합니다', ar: 'شكرًا (رسمي)', pos: 'تعبير', ipa: 'gamsahamnida', say: 'جامساهامّيدا', level: 'TOPIK I',
      ex: { en: '도와주셔서 감사합니다.', ar: 'شكرًا إنك ساعدتني.' },
      note: 'الرسمي. بين الأصحاب 고마워.' },
    { id: 'ko-gomapseumnida', group: 'greet', en: '고맙습니다', ar: 'شكرًا', pos: 'تعبير', ipa: 'gomapseumnida', say: 'جومابسيمنيدا', level: 'TOPIK I',
      ex: { en: '정말 고맙습니다.', ar: 'شكرًا بجد.' },
      note: 'أخف من 감사합니다 شوية، بس لسه مؤدبة.' },
    { id: 'ko-joesonghamnida', group: 'greet', en: '죄송합니다', ar: 'آسف (رسمي)', pos: 'تعبير', ipa: 'joesonghamnida', say: 'تشويسونغهامّيدا', level: 'TOPIK I',
      ex: { en: '늦어서 죄송합니다.', ar: 'آسف على التأخير.' },
      note: 'الرسمي. بين الأصحاب 미안해.' },
    { id: 'ko-mianhaeyo', group: 'greet', en: '미안해요', ar: 'آسف', pos: 'تعبير', ipa: 'mianhaeyo', say: 'ميانهايو', level: 'TOPIK I',
      ex: { en: '미안해요, 제가 잘못했어요.', ar: 'آسف، أنا الغلطان.' },
      note: 'مؤدبة بس أخف من 죄송합니다.' },
    { id: 'ko-ne', group: 'greet', en: '네', ar: 'أيوه', pos: 'تعبير', ipa: 'ne', say: 'نيه', level: 'TOPIK I',
      ex: { en: '네, 알겠습니다.', ar: 'أيوه، فهمت.' },
      note: 'بتتنطق «ديه» في الكلام السريع. و응 بين الأصحاب.' },
    { id: 'ko-aniyo', group: 'greet', en: '아니요', ar: 'لأ', pos: 'تعبير', ipa: 'aniyo', say: 'أنيو', level: 'TOPIK I',
      ex: { en: '아니요, 괜찮아요.', ar: 'لأ، أنا كويس.' },
      note: 'الرفض المباشر قليل في الكوري، وبيتلطف بـ 괜찮아요.' },
    { id: 'ko-gwaenchannayo', group: 'greet', en: '괜찮아요', ar: 'أنا كويس / معلش', pos: 'تعبير', ipa: 'gwaenchannayo', say: 'جوينتشانايو', level: 'TOPIK I',
      ex: { en: '걱정하지 마세요, 괜찮아요.', ar: 'متقلقش، أنا كويس.' },
      note: 'بتشتغل «أنا كويس» و«معلش» و«مش محتاج».' },
    { id: 'ko-sillyehamnida', group: 'greet', en: '실례합니다', ar: 'عن إذنك / لو سمحت', pos: 'تعبير', ipa: 'sillyehamnida', say: 'شيلّيهامّيدا', level: 'TOPIK I',
      ex: { en: '실례합니다, 화장실이 어디예요?', ar: 'لو سمحت، الحمام فين؟' },
      note: 'بتتقال وانت بتقاطع حد أو بتدخل مكان.' },
    { id: 'ko-cheoeum', group: 'greet', en: '처음 뵙겠습니다', ar: 'تشرّفت (أول مرة)', pos: 'تعبير', ipa: 'cheoeum boepgetseumnida', say: 'تشووم بويبجيتسيمنيدا', level: 'TOPIK I',
      ex: { en: '처음 뵙겠습니다, 저는 아므르입니다.', ar: 'تشرّفت، أنا عمرو.' },
      note: 'حرفيًا «أول مرة أشوفك». الرد: 반갑습니다.' },
    { id: 'ko-bangapseumnida', group: 'greet', en: '반갑습니다', ar: 'تشرّفت بمعرفتك', pos: 'تعبير', ipa: 'bangapseumnida', say: 'بانجابسيمنيدا', level: 'TOPIK I',
      ex: { en: '만나서 반갑습니다.', ar: 'تشرّفت بلقائك.' },
      note: 'الرد المعتاد على 처음 뵙겠습니다.' },
    { id: 'ko-jal-butak', group: 'greet', en: '잘 부탁합니다', ar: 'اتفضل عليّا', pos: 'تعبير', ipa: 'jal butakhamnida', say: 'جال بوتاكهامّيدا', level: 'TOPIK I',
      ex: { en: '앞으로 잘 부탁합니다.', ar: 'من هنا ورايح أتشرف بيك.' },
      note: 'زي よろしく في الياباني: مفيش ترجمة حرفية، بتتقال بعد التعريف.' },
    { id: 'ko-annyeong-banmal', group: 'greet', en: '안녕', ar: 'سلام (بين أصحابك)', pos: 'تعبير', ipa: 'annyeong', say: 'أنيونج', level: 'TOPIK I',
      ex: { en: '안녕, 잘 지냈어?', ar: 'سلام، عامل إيه؟' },
      note: 'بين الأصحاب بس. من غير 하세요 بتبان قليلة أدب مع الكبير.' },
    { id: 'ko-jeo', group: 'self', en: '저', ar: 'أنا (رسمي)', pos: 'ضمير', ipa: 'jeo', say: 'تشو', level: 'TOPIK I',
      ex: { en: '저는 학생입니다.', ar: 'أنا طالب.' },
      note: 'الرسمي. بين الأصحاب 나.' },
    { id: 'ko-na', group: 'self', en: '나', ar: 'أنا (بين أصحابك)', pos: 'ضمير', ipa: 'na', say: 'نا', level: 'TOPIK I',
      ex: { en: '나는 학생이야.', ar: 'أنا طالب.' },
      note: 'مع 반말 بس. متخلطهاش مع 저 في نفس الجملة.' },
    { id: 'ko-ireum', group: 'self', en: '이름', ar: 'اسم', pos: 'اسم', ipa: 'ireum', say: 'إيروم', level: 'TOPIK I',
      ex: { en: '이름이 뭐예요?', ar: 'اسمك إيه؟' },
      note: 'السؤال: 이름이 뭐예요?' },
    { id: 'ko-haksaeng', group: 'self', en: '학생', ar: 'طالب', pos: 'اسم', ipa: 'haksaeng', say: 'هاكسينج', level: 'TOPIK I',
      ex: { en: '저는 학생입니다.', ar: 'أنا طالب.' },
      note: '대학생 = طالب جامعة.' },
    { id: 'ko-seonsaengnim', group: 'self', en: '선생님', ar: 'مدرّس / دكتور', pos: 'اسم', ipa: 'seonsaengnim', say: 'سونسينجنيم', level: 'TOPIK I',
      ex: { en: '김 선생님', ar: 'الأستاذ كيم' },
      note: 'الاسم قبلها. 님 لاحقة احترام.' },
    { id: 'ko-hanguk-saram', group: 'self', en: '한국 사람', ar: 'كوري (الجنسية)', pos: 'اسم', ipa: 'hanguk saram', say: 'هانجوك سارام', level: 'TOPIK I',
      ex: { en: '저는 이집트 사람입니다.', ar: 'أنا مصري.' },
      note: 'الجنسية = البلد + 사람.' },
    { id: 'ko-ijipteu-saram', group: 'self', en: '이집트 사람', ar: 'مصري', pos: 'اسم', ipa: 'ijipteu saram', say: 'إيجيبتو سارام', level: 'TOPIK I',
      ex: { en: '이집트 사람입니다.', ar: 'أنا مصري.' },
      note: 'اسم البلد الأجنبي بيتكتب بالهانغول حسب النطق.' },
    { id: 'ko-sal', group: 'self', en: '살', ar: 'سنة (عمر)', pos: 'لاحقة', ipa: 'sal', say: 'سال', level: 'TOPIK I',
      ex: { en: '저는 열여덟 살입니다.', ar: 'عندي ١٨ سنة.' },
      note: 'العدد الأصلي قبلها: 열여덟 살. وفي الرسمي: 18세.' },
    { id: 'ko-johahada', group: 'self', en: '좋아하다', ar: 'يحب', pos: 'فعل', ipa: 'joahada', say: 'تشوهاهادا', level: 'TOPIK I',
      ex: { en: '저는 음악을 좋아합니다.', ar: 'بحب الموسيقى.' },
      note: 'المفعول بـ 을/를 (مش が زي الياباني).' },
    { id: 'ko-hakgyo', group: 'self', en: '학교', ar: 'مدرسة', pos: 'اسم', ipa: 'hakgyo', say: 'هاكجيو', level: 'TOPIK I',
      ex: { en: '학교에 갑니다.', ar: 'بروح المدرسة.' },
      note: '대학교 = جامعة.' },
    { id: 'ko-gajok', group: 'family', en: '가족', ar: 'عيلة', pos: 'اسم', ipa: 'gajok', say: 'غاجوك', level: 'TOPIK I',
      ex: { en: '우리 가족은 네 명입니다.', ar: 'عيلتنا أربعة.' },
      note: '우리 = إحنا/بتاعنا.' },
    { id: 'ko-chingu', group: 'family', en: '친구', ar: 'صاحب', pos: 'اسم', ipa: 'chingu', say: 'تشينغو', level: 'TOPIK I',
      ex: { en: '친구를 만납니다.', ar: 'بقابل صاحبي.' },
      note: 'مش بتتقال على حد أكبر منك — للكبير 선배 أو 그분.' },
    { id: 'ko-abeoji', group: 'family', en: '아버지', ar: 'أبويا', pos: 'اسم', ipa: 'abeoji', say: 'آبوتشي', level: 'TOPIK I',
      ex: { en: '아버지는 의사입니다.', ar: 'أبويا دكتور.' },
      note: 'في النداء: 아빠.' },
    { id: 'ko-eomeoni', group: 'family', en: '어머니', ar: 'أمي', pos: 'اسم', ipa: 'eomeoni', say: 'أوموني', level: 'TOPIK I',
      ex: { en: '어머니는 선생님입니다.', ar: 'أمي مدرّسة.' },
      note: 'في النداء: 엄마.' },
    { id: 'ko-hyeong', group: 'family', en: '형', ar: 'أخويا الكبير (لو أنا ولد)', pos: 'اسم', ipa: 'hyeong', say: 'هيونج', level: 'TOPIK I',
      ex: { en: '형은 대학생입니다.', ar: 'أخويا الكبير في الجامعة.' },
      note: 'الولد بيقول 형، والبنت بتقول 오빠.' },
    { id: 'ko-oppa', group: 'family', en: '오빠', ar: 'أخويا الكبير (لو أنا بنت)', pos: 'اسم', ipa: 'oppa', say: 'أوبّا', level: 'TOPIK I',
      ex: { en: '오빠가 요리해요.', ar: 'أخويا بطبخ.' },
      note: 'بنت → 오빠. ولد → 형.' },
    { id: 'ko-nuna', group: 'family', en: '누나', ar: 'أختي الكبيرة (لو أنا ولد)', pos: 'اسم', ipa: 'nuna', say: 'نونا', level: 'TOPIK I',
      ex: { en: '누나가 선생님이에요.', ar: 'أختي مدرّسة.' },
      note: 'ولد → 누나. بنت → 언니.' },
    { id: 'ko-eonni', group: 'family', en: '언니', ar: 'أختي الكبيرة (لو أنا بنت)', pos: 'اسم', ipa: 'eonni', say: 'أونّي', level: 'TOPIK I',
      ex: { en: '언니는 회사원이에요.', ar: 'أختي بتشتغل في شركة.' },
      note: 'بنت → 언니. ولد → 누나.' },
    { id: 'ko-dongsaeng', group: 'family', en: '동생', ar: 'أخويا/أختي الصغير', pos: 'اسم', ipa: 'dongsaeng', say: 'دونغسينج', level: 'TOPIK I',
      ex: { en: '동생이 두 명 있어요.', ar: 'عندي اتنين صغيرين.' },
      note: 'مش بتفرّق بين ولد وبنت.' },
    { id: 'ko-adeul', group: 'family', en: '아들', ar: 'ابن', pos: 'اسم', ipa: 'adeul', say: 'أدول', level: 'TOPIK I',
      ex: { en: '아들이 학교에 다녀요.', ar: 'ابني بيروح المدرسة.' },
      note: '다니다 = يداوم/يروح بانتظام.' },
    { id: 'ko-ttal', group: 'family', en: '딸', ar: 'بنت (ابنة)', pos: 'اسم', ipa: 'ttal', say: 'تّال', level: 'TOPIK I',
      ex: { en: '딸이 예뻐요.', ar: 'بنتي جميلة.' },
      note: 'الـ ㅉ مشغولة: ttal مش tal.' },
    { id: 'ko-ai', group: 'family', en: '아이', ar: 'طفل', pos: 'اسم', ipa: 'ai', say: 'آي', level: 'TOPIK I',
      ex: { en: '아이가 자고 있어요.', ar: 'الطفل نايم.' },
      note: 'جمعها 아이들.' },
    { id: 'ko-igeo', group: 'demon', en: '이거', ar: 'ده (قريب مني)', pos: 'اسم إشارة', ipa: 'igeo', say: 'إيغو', level: 'TOPIK I',
      ex: { en: '이거 뭐예요?', ar: 'ده إيه؟' },
      note: '이것 هي الأصل، و이거 في الكلام اليومي.' },
    { id: 'ko-geugeo', group: 'demon', en: '그거', ar: 'ده (قريب منك)', pos: 'اسم إشارة', ipa: 'geugeo', say: 'كيوغو', level: 'TOPIK I',
      ex: { en: '그거 얼마예요?', ar: 'ده بكام؟' },
      note: 'قريب من اللي بتكلمه.' },
    { id: 'ko-jeogeo', group: 'demon', en: '저거', ar: 'ده (بعيد عننا)', pos: 'اسم إشارة', ipa: 'jeogeo', say: 'تشوغو', level: 'TOPIK I',
      ex: { en: '저거 봐요.', ar: 'بص على اللي هناك.' },
      note: 'بعيد عن الاتنين. والكانجي 저 = «ذاك».' },
    { id: 'ko-eoneu', group: 'demon', en: '어느', ar: 'أنه فيهم؟', pos: 'اسم إشارة', ipa: 'eoneu', say: 'أونو', level: 'TOPIK I',
      ex: { en: '어느 것을 좋아해요?', ar: 'بتحب أنه فيهم؟' },
      note: 'لازم اسم بعدها: 어느 것 · 어느 나라.' },
    { id: 'ko-i', group: 'demon', en: '이', ar: 'ده (قبل اسم)', pos: 'صفة إشارة', ipa: 'i', say: 'إي', level: 'TOPIK I',
      ex: { en: '이 책은 재미있어요.', ar: 'الكتاب ده ممتع.' },
      note: 'قبل الاسم بس.' },
    { id: 'ko-geu', group: 'demon', en: '그', ar: 'ده (قبل اسم، قريب منك)', pos: 'صفة إشارة', ipa: 'geu', say: 'كيو', level: 'TOPIK I',
      ex: { en: '그 사람은 제 친구예요.', ar: 'اللي هناك ده صاحبي.' },
      note: 'قبل الاسم. وكمان بتستخدم في الحكاية بمعنى «اللي قلناه».' },
    { id: 'ko-jeo-dem', group: 'demon', en: '저', ar: 'ده (قبل اسم، بعيد)', pos: 'صفة إشارة', ipa: 'jeo', say: 'تشو', level: 'TOPIK I',
      ex: { en: '저 집이 우리 집이에요.', ar: 'البيت اللي هناك ده بيتنا.' },
      note: 'قبل الاسم. ومتتلخبطش مع 저 = «أنا» (ضمير).' },
    { id: 'ko-yeogi', group: 'demon', en: '여기', ar: 'هنا', pos: 'اسم إشارة', ipa: 'yeogi', say: 'يوجي', level: 'TOPIK I',
      ex: { en: '여기 앉으세요.', ar: 'اتفضل اقعد هنا.' },
      note: 'المكان القريب. 거기 هناك عندك، 저기 هناك بعيد.' }
  );
})();
/* ---- كلمات (جزء 2) ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.ko;
  if (!L || L._w2) return;
  L._w2 = 1;

  L.words.push(
    { id: 'ko-geogi', group: 'demon', en: '거기', ar: 'هناك (عندك)', pos: 'اسم إشارة', ipa: 'geogi', say: 'كوجي', level: 'TOPIK I',
      ex: { en: '거기 화장실이에요?', ar: 'هناك حمام؟' },
      note: 'مكان قريب من اللي بتكلمه.' },
    { id: 'ko-eodi', group: 'demon', en: '어디', ar: 'فين', pos: 'اسم إشارة', ipa: 'eodi', say: 'أودي', level: 'TOPIK I',
      ex: { en: '화장실이 어디예요?', ar: 'الحمام فين؟' },
      note: 'سؤال عن المكان.' },
    { id: 'ko-il', group: 'num', en: '일', ar: 'واحد (صيني)', pos: 'عدد', ipa: 'il', say: 'إيل', level: 'TOPIK I',
      ex: { en: '일 층', ar: 'الدور الأول' },
      note: 'الأرقام الصينية للفلوس والتواريخ والوقت والدقايق.' },
    { id: 'ko-i-num', group: 'num', en: '이', ar: 'اتنين (صيني)', pos: 'عدد', ipa: 'i', say: 'إي', level: 'TOPIK I',
      ex: { en: '이 월', ar: 'فبراير' },
      note: 'متتلخبطش مع 이 = «ده» أو «سِنّ» — السياق بيحدد.' },
    { id: 'ko-sam', group: 'num', en: '삼', ar: 'تلاتة', pos: 'عدد', ipa: 'sam', say: 'سام', level: 'TOPIK I',
      ex: { en: '삼 층', ar: 'الدور التالت' },
      note: '삼성 = Samsung (تلات نجوم).' },
    { id: 'ko-sa', group: 'num', en: '사', ar: 'أربعة', pos: 'عدد', ipa: 'sa', say: 'سا', level: 'TOPIK I',
      ex: { en: '사 월', ar: 'أبريل' },
      note: 'في بعض السياقات بيتقال 넉/네 بدل 사 تحاشيًا للتشابه مع «موت».' },
    { id: 'ko-o', group: 'num', en: '오', ar: 'خمسة', pos: 'عدد', ipa: 'o', say: 'أو', level: 'TOPIK I',
      ex: { en: '오 월', ar: 'مايو' },
      note: 'ـ 오 = «خمسة» وـ 오다 = «يجي» — مختلفين.' },
    { id: 'ko-yuk', group: 'num', en: '육', ar: 'ستة', pos: 'عدد', ipa: 'yuk', say: 'يوك', level: 'TOPIK I',
      ex: { en: '육 월', ar: 'يونيو' },
      note: 'في الكلام بيتنطق 육 أحيانًا «يوك» بتشديد خفيف.' },
    { id: 'ko-chil', group: 'num', en: '칠', ar: 'سبعة', pos: 'عدد', ipa: 'chil', say: 'تشيل', level: 'TOPIK I',
      ex: { en: '칠 월', ar: 'يوليو' },
      note: '칠 = سبعة، وكمان «طلاء».' },
    { id: 'ko-pal', group: 'num', en: '팔', ar: 'تمانية', pos: 'عدد', ipa: 'pal', say: 'بال', level: 'TOPIK I',
      ex: { en: '팔 월', ar: 'أغسطس' },
      note: 'ـ 팔 = «دراع» كمان.' },
    { id: 'ko-gu', group: 'num', en: '구', ar: 'تسعة', pos: 'عدد', ipa: 'gu', say: 'غو', level: 'TOPIK I',
      ex: { en: '구 월', ar: 'سبتمبر' },
      note: 'ـ 구 = «تسعة» و«تسعة أشخاص» حسب السياق.' },
    { id: 'ko-sip', group: 'num', en: '십', ar: 'عشرة', pos: 'عدد', ipa: 'sip', say: 'شيب', level: 'TOPIK I',
      ex: { en: '십 분', ar: '١٠ دقايق' },
      note: '십 = عشرة، و이십 = ٢٠.' },
    { id: 'ko-baek', group: 'num', en: '백', ar: 'مية', pos: 'عدد', ipa: 'baek', say: 'بيك', level: 'TOPIK I',
      ex: { en: '백 원', ar: '١٠٠ وون' },
      note: '백 = مية، وكمان «أبيض» بالكانجي 白.' },
    { id: 'ko-cheon', group: 'num', en: '천', ar: 'ألف', pos: 'عدد', ipa: 'cheon', say: 'تشون', level: 'TOPIK I',
      ex: { en: '천 원', ar: '١٠٠٠ وون' },
      note: 'الكوري بيعد بالألف (مش بالعشرة آلاف زي الياباني).' },
    { id: 'ko-man', group: 'num', en: '만', ar: 'عشرة آلاف', pos: 'عدد', ipa: 'man', say: 'مان', level: 'TOPIK I',
      ex: { en: '만 원', ar: '١٠٠٠٠ وون' },
      note: 'الأسعار في كوريا بالـ만: 삼만 원 = ٣٠ ألف.' },
    { id: 'ko-yeong', group: 'num', en: '영', ar: 'صفر', pos: 'عدد', ipa: 'yeong', say: 'يونج', level: 'TOPIK I',
      ex: { en: '영 도', ar: 'درجة صفر' },
      note: 'في التليفون والأسعار 공 كمان.' },
    { id: 'ko-hana', group: 'num2', en: '하나', ar: 'واحد (أصلي)', pos: 'عدد', ipa: 'hana', say: 'هانا', level: 'TOPIK I',
      ex: { en: '한 개', ar: 'حاجة واحدة' },
      note: 'الأصلي للعدّادات: 개 · 명 · 시 · 살. وقبل الاسم بيتحول لـ 한.' },
    { id: 'ko-dul', group: 'num2', en: '둘', ar: 'اتنين (أصلي)', pos: 'عدد', ipa: 'dul', say: 'دول', level: 'TOPIK I',
      ex: { en: '두 명', ar: 'اتنين أشخاص' },
      note: 'قبل العدّاد بيتحول لـ 두.' },
    { id: 'ko-set', group: 'num2', en: '셋', ar: 'تلاتة (أصلي)', pos: 'عدد', ipa: 'set', say: 'سيت', level: 'TOPIK I',
      ex: { en: '세 개', ar: 'تلات حاجات' },
      note: 'قبل العدّاد بيتحول لـ 세.' },
    { id: 'ko-net', group: 'num2', en: '넷', ar: 'أربعة (أصلي)', pos: 'عدد', ipa: 'net', say: 'نيت', level: 'TOPIK I',
      ex: { en: '네 명', ar: 'أربع أشخاص' },
      note: 'قبل العدّاد بيتحول لـ 네.' },
    { id: 'ko-daseot', group: 'num2', en: '다섯', ar: 'خمسة (أصلي)', pos: 'عدد', ipa: 'daseot', say: 'داسوت', level: 'TOPIK I',
      ex: { en: '다섯 시', ar: 'الساعة ٥' },
      note: 'من هنا لـ١٠ الشكل مش بيتغير.' },
    { id: 'ko-yeoseot', group: 'num2', en: '여섯', ar: 'ستة (أصلي)', pos: 'عدد', ipa: 'yeoseot', say: 'يوسوت', level: 'TOPIK I',
      ex: { en: '여섯 명', ar: '٦ أشخاص' } },
    { id: 'ko-ilgop', group: 'num2', en: '일곱', ar: 'سبعة (أصلي)', pos: 'عدد', ipa: 'ilgop', say: 'إيلجوب', level: 'TOPIK I',
      ex: { en: '일곱 시', ar: 'الساعة ٧' } },
    { id: 'ko-yeodeol', group: 'num2', en: '여덟', ar: 'تمانية (أصلي)', pos: 'عدد', ipa: 'yeodeol', say: 'يودول', level: 'TOPIK I',
      ex: { en: '여덟 시', ar: 'الساعة ٨' },
      note: 'آخر حرف بيتنطق «دول» مش «دولب».' },
    { id: 'ko-ahop', group: 'num2', en: '아홉', ar: 'تسعة (أصلي)', pos: 'عدد', ipa: 'ahop', say: 'آهوب', level: 'TOPIK I',
      ex: { en: '아홉 명', ar: '٩ أشخاص' } },
    { id: 'ko-yeol', group: 'num2', en: '열', ar: 'عشرة (أصلي)', pos: 'عدد', ipa: 'yeol', say: 'يول', level: 'TOPIK I',
      ex: { en: '열 시', ar: 'الساعة ١٠' },
      note: 'الساعات من ١ لـ١٢ بالأصلي: 열한 시 = ١١.' },
    { id: 'ko-jigeum', group: 'time', en: '지금', ar: 'دلوقتي', pos: 'اسم', ipa: 'jigeum', say: 'جيجوم', level: 'TOPIK I',
      ex: { en: '지금 몇 시예요?', ar: 'الساعة كام دلوقتي؟' } },
    { id: 'ko-si', group: 'time', en: '시', ar: 'الساعة (كام)', pos: 'لاحقة', ipa: 'si', say: 'شي', level: 'TOPIK I',
      ex: { en: '세 시', ar: 'الساعة ٣' },
      note: 'الساعة بالأرقام الأصلية: 한 시 · 두 시 · 세 시.' },
    { id: 'ko-bun', group: 'time', en: '분', ar: 'دقيقة', pos: 'لاحقة', ipa: 'bun', say: 'بون', level: 'TOPIK I',
      ex: { en: '십 분', ar: '١٠ دقايق' },
      note: 'الدقايق بالأرقام الصينية: 이십 분 = ٢٠ دقيقة.' },
    { id: 'ko-ojeon', group: 'time', en: '오전', ar: 'الصبح (ق.ظ)', pos: 'اسم', ipa: 'ojeon', say: 'أوجون', level: 'TOPIK I',
      ex: { en: '오전 아홉 시', ar: '٩ الصبح' },
      note: 'قبل الساعة.' },
    { id: 'ko-ohu', group: 'time', en: '오후', ar: 'بعد الضهر (ب.ظ)', pos: 'اسم', ipa: 'ohu', say: 'أوهو', level: 'TOPIK I',
      ex: { en: '오후 세 시', ar: '٣ بعد الضهر' } },
    { id: 'ko-oneul', group: 'time', en: '오늘', ar: 'النهارده', pos: 'اسم', ipa: 'oneul', say: 'أونول', level: 'TOPIK I',
      ex: { en: '오늘은 바빠요.', ar: 'أنا مشغول النهارده.' } },
    { id: 'ko-naeil', group: 'time', en: '내일', ar: 'بكرة', pos: 'اسم', ipa: 'naeil', say: 'نييل', level: 'TOPIK I',
      ex: { en: '내일 만나요.', ar: 'نتقابل بكرة.' } },
    { id: 'ko-eoje', group: 'time', en: '어제', ar: 'امبارح', pos: 'اسم', ipa: 'eoje', say: 'أوجيه', level: 'TOPIK I',
      ex: { en: '어제 공부했어요.', ar: 'ذاكرت امبارح.' } },
    { id: 'ko-achim', group: 'time', en: '아침', ar: 'الصبح', pos: 'اسم', ipa: 'achim', say: 'أتشيم', level: 'TOPIK I',
      ex: { en: '아침을 먹어요.', ar: 'بفطر.' },
      note: '아침 = الصبح وكمان الفطار.' },
    { id: 'ko-jeomsim', group: 'time', en: '점심', ar: 'الضهر / الغدا', pos: 'اسم', ipa: 'jeomsim', say: 'تشومشيم', level: 'TOPIK I',
      ex: { en: '점심을 먹어요.', ar: 'بتغدى.' } },
    { id: 'ko-jeonyeok', group: 'time', en: '저녁', ar: 'بالليل / العشا', pos: 'اسم', ipa: 'jeonyeok', say: 'تشونيوك', level: 'TOPIK I',
      ex: { en: '저녁에 봐요.', ar: 'نشوفك بالليل.' } },
    { id: 'ko-yoil', group: 'time', en: '요일', ar: 'يوم (في الأسبوع)', pos: 'اسم', ipa: 'yoil', say: 'يوييل', level: 'TOPIK I',
      ex: { en: '무슨 요일이에요?', ar: 'إيه اليوم؟' },
      note: 'أيام الأسبوع بتنتهي بـ 요일.' },
    { id: 'ko-woryoil', group: 'days', en: '월요일', ar: 'الاتنين', pos: 'اسم', ipa: 'woryoil', say: 'ووريوييل', level: 'TOPIK I',
      ex: { en: '월요일에 학교에 가요.', ar: 'بروح المدرسة الاتنين.' },
      note: '월 = قمر.' },
    { id: 'ko-hwayoil', group: 'days', en: '화요일', ar: 'التلات', pos: 'اسم', ipa: 'hwayoil', say: 'هوايوييل', level: 'TOPIK I',
      ex: { en: '화요일에 만나요.', ar: 'نتقابل التلات.' },
      note: '화 = نار.' },
    { id: 'ko-suyoil', group: 'days', en: '수요일', ar: 'الأربع', pos: 'اسم', ipa: 'suyoil', say: 'سويوييل', level: 'TOPIK I',
      ex: { en: '수요일에 시험이 있어요.', ar: 'الأربع فيه امتحان.' },
      note: '수 = مية.' },
    { id: 'ko-mogyoil', group: 'days', en: '목요일', ar: 'الخميس', pos: 'اسم', ipa: 'mogyoil', say: 'موغيوييل', level: 'TOPIK I',
      ex: { en: '목요일에 쉬어요.', ar: 'بستريح الخميس.' },
      note: '목 = خشب.' },
    { id: 'ko-geumyoil', group: 'days', en: '금요일', ar: 'الجمعة', pos: 'اسم', ipa: 'geumyoil', say: 'كوميوييل', level: 'TOPIK I',
      ex: { en: '금요일에 끝나요.', ar: 'بيخلص الجمعة.' },
      note: '금 = دهب.' },
    { id: 'ko-toyoil', group: 'days', en: '토요일', ar: 'السبت', pos: 'اسم', ipa: 'toyoil', say: 'تويوييل', level: 'TOPIK I',
      ex: { en: '토요일에 운동해요.', ar: 'بتمرن السبت.' },
      note: '토 = تراب.' },
    { id: 'ko-ilyoil', group: 'days', en: '일요일', ar: 'الحد', pos: 'اسم', ipa: 'iryoil', say: 'إيريوييل', level: 'TOPIK I',
      ex: { en: '일요일에 집에 있어요.', ar: 'بكون في البيت الحد.' },
      note: '일 = شمس/يوم.' }
  );
})();
/* ---- كلمات (جزء 3) ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.ko;
  if (!L || L._w3) return;
  L._w3 = 1;

  L.words.push(
    { id: 'ko-museun-yoil', group: 'days', en: '무슨 요일', ar: 'إيه اليوم؟', pos: 'تعبير', ipa: 'museun yoil', say: 'موسون يوييل', level: 'TOPIK I',
      ex: { en: '오늘은 무슨 요일이에요?', ar: 'النهارده إيه؟' },
      note: '무슨 قبل الاسم = «أي/إيه».ko-mul' },
    { id: 'ko-cha', group: 'food', en: '차', ar: 'شاي', pos: 'اسم', ipa: 'cha', say: 'تشا', level: 'TOPIK I',
      ex: { en: '차 한 잔 주세요.', ar: 'شاي كوباية لو سمحت.' },
      note: '잔 = عدّاد الكوبايات.' },
    { id: 'ko-bap', group: 'food', en: '밥', ar: 'أرز / أكل', pos: 'اسم', ipa: 'bap', say: 'باب', level: 'TOPIK I',
      ex: { en: '밥 먹었어요?', ar: 'أكلت؟' },
      note: 'أشهر تحية بين الكوريين بمعنى «عاملك إيه».' },
    { id: 'ko-ppang', group: 'food', en: '빵', ar: 'عيش', pos: 'اسم', ipa: 'ppang', say: 'بّانج', level: 'TOPIK I',
      ex: { en: '빵을 샀어요.', ar: 'اشتريت عيش.' },
      note: 'من البرتغالية pão.' },
    { id: 'ko-saengseon', group: 'food', en: '생선', ar: 'سمك', pos: 'اسم', ipa: 'saengseon', say: 'سينجسون', level: 'TOPIK I',
      ex: { en: '생선을 좋아해요.', ar: 'بحب السمك.' },
      note: '물고기 = سمكة حية.' },
    { id: 'ko-gogi', group: 'food', en: '고기', ar: 'لحمة', pos: 'اسم', ipa: 'gogi', say: 'غوغي', level: 'TOPIK I',
      ex: { en: '고기를 안 먹어요.', ar: 'مش بأكل لحمة.' },
      note: '소고기 = بقر، 돼지고기 = خنزير.' },
    { id: 'ko-yachae', group: 'food', en: '야채', ar: 'خضار', pos: 'اسم', ipa: 'yachae', say: 'ياتشيه', level: 'TOPIK I',
      ex: { en: '야채를 많이 먹어요.', ar: 'بأكل خضار كتير.' },
      note: '채소 نفس المعنى وأكتر رسمية.' },
    { id: 'ko-gwail', group: 'food', en: '과일', ar: 'فاكهة', pos: 'اسم', ipa: 'gwail', say: 'غواييل', level: 'TOPIK I',
      ex: { en: '과일이 비싸요.', ar: 'الفاكهة غالية.' } },
    { id: 'ko-sagwa', group: 'food', en: '사과', ar: 'تفاحة', pos: 'اسم', ipa: 'sagwa', say: 'ساغوا', level: 'TOPIK I',
      ex: { en: '사과 하나 주세요.', ar: 'تفاحة واحدة لو سمحت.' },
      note: '사과 كمان = «اعتذار».' },
    { id: 'ko-gyeran', group: 'food', en: '계란', ar: 'بيضة', pos: 'اسم', ipa: 'gyeran', say: 'كييران', level: 'TOPIK I',
      ex: { en: '계란 두 개', ar: 'بيضتين' },
      note: '두 개 = اتنين (عدّاد عام).' },
    { id: 'ko-uyu', group: 'food', en: '우유', ar: 'لبن', pos: 'اسم', ipa: 'uyu', say: 'أويو', level: 'TOPIK I',
      ex: { en: '우유를 마셔요.', ar: 'بشرب لبن.' } },
    { id: 'ko-keopi', group: 'food', en: '커피', ar: 'قهوة', pos: 'اسم', ipa: 'keopi', say: 'كوبي', level: 'TOPIK I',
      ex: { en: '커피 한 잔 주세요.', ar: 'قهوة كوباية لو سمحت.' } },
    { id: 'ko-gimchi', group: 'food', en: '김치', ar: 'كيمتشي', pos: 'اسم', ipa: 'gimchi', say: 'كيمتشي', level: 'TOPIK I',
      ex: { en: '김치를 좋아해요.', ar: 'بحب الكيمتشي.' },
      note: 'أشهر أكل كوري — مخلل حار.' },
    { id: 'ko-jeotgarak', group: 'food', en: '젓가락', ar: 'عصاية الأكل', pos: 'اسم', ipa: 'jeotgarak', say: 'تشوتغاراك', level: 'TOPIK I',
      ex: { en: '젓가락을 사용할 수 있어요?', ar: 'تعرف تستخدم الشوب؟' } },
    { id: 'ko-hakgyo2', group: 'school', en: '교실', ar: 'فصل دراسي', pos: 'اسم', ipa: 'gyosil', say: 'كيوسيل', level: 'TOPIK I',
      ex: { en: '교실에 학생이 많아요.', ar: 'في الفصل طلبة كتير.' } },
    { id: 'ko-chaek', group: 'school', en: '책', ar: 'كتاب', pos: 'اسم', ipa: 'chaek', say: 'تشيك', level: 'TOPIK I',
      ex: { en: '책을 읽어요.', ar: 'بقرا كتاب.' },
      note: 'العدّاد 권.' },
    { id: 'ko-yeompil', group: 'school', en: '연필', ar: 'قلم رصاص', pos: 'اسم', ipa: 'yeonpil', say: 'يونبيل', level: 'TOPIK I',
      ex: { en: '연필로 써요.', ar: 'بكتب بالقلم.' } },
    { id: 'ko-pen', group: 'school', en: '펜', ar: 'قلم جاف', pos: 'اسم', ipa: 'pen', say: 'بين', level: 'TOPIK I',
      ex: { en: '펜을 빌려주세요.', ar: 'اعطيني قلم لو سمحت.' } },
    { id: 'ko-jongi', group: 'school', en: '종이', ar: 'ورق', pos: 'اسم', ipa: 'jongi', say: 'تشونغي', level: 'TOPIK I',
      ex: { en: '종이 한 장', ar: 'ورقة واحدة' },
      note: '장 = عدّاد الورق.' },
    { id: 'ko-chaeksang', group: 'school', en: '책상', ar: 'مكتب', pos: 'اسم', ipa: 'chaeksang', say: 'تشيكسانغ', level: 'TOPIK I',
      ex: { en: '책상 위에 책이 있어요.', ar: 'فيه كتاب على المكتب.' },
      note: '위 = فوق.' },
    { id: 'ko-uija', group: 'school', en: '의자', ar: 'كرسي', pos: 'اسم', ipa: 'uija', say: 'أويجا', level: 'TOPIK I',
      ex: { en: '의자에 앉으세요.', ar: 'اتفضل اقعد على الكرسي.' } },
    { id: 'ko-jeonhwa', group: 'school', en: '전화', ar: 'تليفون', pos: 'اسم', ipa: 'jeonhwa', say: 'تشونهوا', level: 'TOPIK I',
      ex: { en: '전화번호가 뭐예요?', ar: 'رقم تليفونك إيه؟' } },
    { id: 'ko-gabang', group: 'school', en: '가방', ar: 'شنطة', pos: 'اسم', ipa: 'gabang', say: 'كابانغ', level: 'TOPIK I',
      ex: { en: '가방 안에 있어요.', ar: 'جوه الشنطة.' },
      note: '안 = جوه.' },
    { id: 'ko-sigye', group: 'school', en: '시계', ar: 'ساعة (حاجة)', pos: 'اسم', ipa: 'sigye', say: 'سيغيه', level: 'TOPIK I',
      ex: { en: '시계가 없어요.', ar: 'مفيش عندي ساعة.' },
      note: 'الساعة كام = 몇 시.' },
    { id: 'ko-jip', group: 'place', en: '집', ar: 'بيت', pos: 'اسم', ipa: 'jip', say: 'جيب', level: 'TOPIK I',
      ex: { en: '집에 있어요.', ar: 'في البيت.' } },
    { id: 'ko-bang', group: 'place', en: '방', ar: 'أوضة', pos: 'اسم', ipa: 'bang', say: 'بانغ', level: 'TOPIK I',
      ex: { en: '방이 두 개예요.', ar: 'فيه أوضتين.' } },
    { id: 'ko-yeok', group: 'place', en: '역', ar: 'محطة', pos: 'اسم', ipa: 'yeok', say: 'يوك', level: 'TOPIK I',
      ex: { en: '역에서 만나요.', ar: 'نتقابل في المحطة.' },
      note: '지하철역 = محطة مترو.' },
    { id: 'ko-gage', group: 'place', en: '가게', ar: 'محل', pos: 'اسم', ipa: 'gage', say: 'كاغيه', level: 'TOPIK I',
      ex: { en: '가게가 문을 닫았어요.', ar: 'المحل قفل.' } },
    { id: 'ko-eunhaeng', group: 'place', en: '은행', ar: 'بنك', pos: 'اسم', ipa: 'eunhaeng', say: 'أونهينج', level: 'TOPIK I',
      ex: { en: '은행에 가요.', ar: 'بروح البنك.' } },
    { id: 'ko-byeongwon', group: 'place', en: '병원', ar: 'مستشفى', pos: 'اسم', ipa: 'byeongwon', say: 'بيونغوون', level: 'TOPIK I',
      ex: { en: '병원에 가야 해요.', ar: 'لازم أروح المستشفى.' } },
    { id: 'ko-gongwon', group: 'place', en: '공원', ar: 'حديقة عامة', pos: 'اسم', ipa: 'gongwon', say: 'غونغوون', level: 'TOPIK I',
      ex: { en: '공원에서 산책해요.', ar: 'بتمشى في الحديقة.' } },
    { id: 'ko-sikdang', group: 'place', en: '식당', ar: 'مطعم', pos: 'اسم', ipa: 'sikdang', say: 'شيكدانغ', level: 'TOPIK I',
      ex: { en: '식당에서 먹어요.', ar: 'بأكل في مطعم.' } },
    { id: 'ko-hwajangsil', group: 'place', en: '화장실', ar: 'حمام', pos: 'اسم', ipa: 'hwajangsil', say: 'هواجانغشيل', level: 'TOPIK I',
      ex: { en: '화장실이 어디예요?', ar: 'الحمام فين؟' },
      note: 'أهم جملة لأي مسافر.' },
    { id: 'ko-changmun', group: 'place', en: '창문', ar: 'شباك', pos: 'اسم', ipa: 'changmun', say: 'تشانغموون', level: 'TOPIK I',
      ex: { en: '창문을 열어 주세요.', ar: 'افتح الشباك لو سمحت.' } },
    { id: 'ko-mun', group: 'place', en: '문', ar: 'باب', pos: 'اسم', ipa: 'mun', say: 'مون', level: 'TOPIK I',
      ex: { en: '문을 닫아 주세요.', ar: 'اقفل الباب لو سمحت.' } },
    { id: 'ko-dosi', group: 'place', en: '도시', ar: 'مدينة', pos: 'اسم', ipa: 'dosi', say: 'دوسي', level: 'TOPIK I',
      ex: { en: '서울은 큰 도시예요.', ar: 'سيول مدينة كبيرة.' } },
    { id: 'ko-gicha', group: 'move', en: '기차', ar: 'قطار', pos: 'اسم', ipa: 'gicha', say: 'غيتشا', level: 'TOPIK I',
      ex: { en: '기차로 가요.', ar: 'بروح بالقطار.' } },
    { id: 'ko-beoseu', group: 'move', en: '버스', ar: 'أتوبيس', pos: 'اسم', ipa: 'beoseu', say: 'بوسو', level: 'TOPIK I',
      ex: { en: '버스를 타요.', ar: 'بركب الأتوبيس.' },
      note: '타다 = يركب.' },
    { id: 'ko-jadongcha', group: 'move', en: '자동차', ar: 'عربية', pos: 'اسم', ipa: 'jadongcha', say: 'جادونغتشا', level: 'TOPIK I',
      ex: { en: '자동차가 있어요.', ar: 'عندي عربية.' },
      note: '차 لوحدها = عربية كمان.' },
    { id: 'ko-jajeongeo', group: 'move', en: '자전거', ar: 'عجلة', pos: 'اسم', ipa: 'jajeongeo', say: 'جادجونغو', level: 'TOPIK I',
      ex: { en: '자전거를 타요.', ar: 'بركب العجلة.' } },
    { id: 'ko-bihaenggi', group: 'move', en: '비행기', ar: 'طيارة', pos: 'اسم', ipa: 'bihaenggi', say: 'بيهينغغي', level: 'TOPIK I',
      ex: { en: '비행기로 가요.', ar: 'بروح بالطيارة.' } },
    { id: 'ko-taeksi', group: 'move', en: '택시', ar: 'تاكسي', pos: 'اسم', ipa: 'taeksi', say: 'تيكشي', level: 'TOPIK I',
      ex: { en: '택시를 불러 주세요.', ar: 'نادي تاكسي لو سمحت.' } },
    { id: 'ko-gil', group: 'move', en: '길', ar: 'طريق', pos: 'اسم', ipa: 'gil', say: 'غيل', level: 'TOPIK I',
      ex: { en: '길을 몰라요.', ar: 'مش عارف الطريق.' } },
    { id: 'ko-jido', group: 'move', en: '지도', ar: 'خريطة', pos: 'اسم', ipa: 'jido', say: 'جيدو', level: 'TOPIK I',
      ex: { en: '지도를 보여 주세요.', ar: 'وريني الخريطة.' } },
    { id: 'ko-meokda', group: 'verb', en: '먹다', ar: 'ياكل', pos: 'فعل', ipa: 'meokda', say: 'موكدا', level: 'TOPIK I',
      ex: { en: '밥을 먹어요.', ar: 'بأكل.' },
      note: 'القاموس دا، والمؤدب 먹어요 · الرسمي 먹습니다.' }
  );
})();
/* ---- كلمات (جزء 4) ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.ko;
  if (!L || L._w4) return;
  L._w4 = 1;

  L.words.push(
    { id: 'ko-masida', group: 'verb', en: '마시다', ar: 'يشرب', pos: 'فعل', ipa: 'masida', say: 'ماسيدا', level: 'TOPIK I',
      ex: { en: '물을 마셔요.', ar: 'بشرب مية.' } },
    { id: 'ko-gada', group: 'verb', en: '가다', ar: 'يروح', pos: 'فعل', ipa: 'gada', say: 'غادا', level: 'TOPIK I',
      ex: { en: '학교에 가요.', ar: 'بروح المدرسة.' },
      note: 'قبل 에/로 للاتجاه.' },
    { id: 'ko-oda', group: 'verb', en: '오다', ar: 'يجي', pos: 'فعل', ipa: 'oda', say: 'أودا', level: 'TOPIK I',
      ex: { en: '친구가 와요.', ar: 'صاحبي جاي.' } },
    { id: 'ko-boda', group: 'verb', en: '보다', ar: 'يشوف', pos: 'فعل', ipa: 'boda', say: 'بودا', level: 'TOPIK I',
      ex: { en: '영화를 봐요.', ar: 'بشوف فيلم.' },
      note: '봐요 تصريف شاذ.' },
    { id: 'ko-deutda', group: 'verb', en: '듣다', ar: 'يسمع', pos: 'فعل', ipa: 'deutda', say: 'دودا', level: 'TOPIK I',
      ex: { en: '음악을 들어요.', ar: 'بسمع موسيقى.' },
      note: 'ㄷ شاذ: 들어요.' },
    { id: 'ko-malhada', group: 'verb', en: '말하다', ar: 'يتكلم', pos: 'فعل', ipa: 'malhada', say: 'مالهادا', level: 'TOPIK I',
      ex: { en: '한국어로 말해요.', ar: 'بتكلم كوري.' } },
    { id: 'ko-ikda', group: 'verb', en: '읽다', ar: 'يقرأ', pos: 'فعل', ipa: 'ikda', say: 'إيكدا', level: 'TOPIK I',
      ex: { en: '책을 읽어요.', ar: 'بقرا كتاب.' },
      note: '읽어요 — الـ ㄺ بتتنطق «لگ».' },
    { id: 'ko-sseuda', group: 'verb', en: '쓰다', ar: 'يكتب', pos: 'فعل', ipa: 'sseuda', say: 'سّودا', level: 'TOPIK I',
      ex: { en: '편지를 써요.', ar: 'بكتب جواب.' },
      note: '쓰다 كمان = «يستخدم».' },
    { id: 'ko-sada', group: 'verb', en: '사다', ar: 'يشتري', pos: 'فعل', ipa: 'sada', say: 'سادا', level: 'TOPIK I',
      ex: { en: '과일을 사요.', ar: 'بشتري فاكهة.' } },
    { id: 'ko-hada', group: 'verb', en: '하다', ar: 'يعمل', pos: 'فعل', ipa: 'hada', say: 'هادا', level: 'TOPIK I',
      ex: { en: '공부해요.', ar: 'بذاكر (بعمل مذاكرة).' },
      note: 'بيتحد مع الأسماء الصينية: 공부 + 하다.' },
    { id: 'ko-itda', group: 'verb', en: '있다', ar: 'فيه / عنده', pos: 'فعل', ipa: 'itda', say: 'إيتدا', level: 'TOPIK I',
      ex: { en: '시간이 있어요.', ar: 'عندي وقت.' },
      note: '있어요 = فيه/عندي. 없다 = مفيش.' },
    { id: 'ko-eopda', group: 'verb', en: '없다', ar: 'مفيش', pos: 'فعل', ipa: 'eopda', say: 'أوبدا', level: 'TOPIK I',
      ex: { en: '시간이 없어요.', ar: 'معنديش وقت.' },
      note: 'عكس 있다.' },
    { id: 'ko-jada', group: 'verb', en: '자다', ar: 'ينام', pos: 'فعل', ipa: 'jada', say: 'جادا', level: 'TOPIK I',
      ex: { en: '일찍 자요.', ar: 'بنام بدري.' } },
    { id: 'ko-ireonada', group: 'verb', en: '일어나다', ar: 'يصحى', pos: 'فعل', ipa: 'ireonada', say: 'إيرونادا', level: 'TOPIK I',
      ex: { en: '아침에 일찍 일어나요.', ar: 'بصحى بدري الصبح.' } },
    { id: 'ko-ilhada', group: 'verb', en: '일하다', ar: 'يشتغل', pos: 'فعل', ipa: 'ilhada', say: 'إيلهادا', level: 'TOPIK I',
      ex: { en: '회사에서 일해요.', ar: 'بشتغل في شركة.' } },
    { id: 'ko-gongbuhada', group: 'verb', en: '공부하다', ar: 'يذاكر', pos: 'فعل', ipa: 'gongbuhada', say: 'غونغبوهادا', level: 'TOPIK I',
      ex: { en: '한국어를 공부해요.', ar: 'بتعلم كوري.' },
      note: '공부 = مذاكرة.' },
    { id: 'ko-alda', group: 'verb', en: '알다', ar: 'يعرف', pos: 'فعل', ipa: 'alda', say: 'ألدا', level: 'TOPIK I',
      ex: { en: '잘 알아요.', ar: 'أعرف كويس.' },
      note: '몰라요 = مش عارف (شاذة).' },
    { id: 'ko-salda', group: 'verb', en: '살다', ar: 'يعيش / ساكن', pos: 'فعل', ipa: 'salda', say: 'سالدا', level: 'TOPIK I',
      ex: { en: '서울에 살아요.', ar: 'ساكن في سيول.' } },
    { id: 'ko-mannada', group: 'verb', en: '만나다', ar: 'يقابل', pos: 'فعل', ipa: 'mannada', say: 'مانّادا', level: 'TOPIK I',
      ex: { en: '친구를 만나요.', ar: 'بقابل صاحبي.' } },
    { id: 'ko-keuda', group: 'adj', en: '크다', ar: 'كبير', pos: 'صفة', ipa: 'keuda', say: 'كودا', level: 'TOPIK I',
      ex: { en: '집이 커요.', ar: 'البيت كبير.' },
      note: 'الصفات بتنتهي بـ 다، وبتتصرف: 커요 · 큽니다.' },
    { id: 'ko-jakda', group: 'adj', en: '작다', ar: 'صغير', pos: 'صفة', ipa: 'jakda', say: 'جاكدا', level: 'TOPIK I',
      ex: { en: '방이 작아요.', ar: 'الأوضة صغيرة.' } },
    { id: 'ko-manta', group: 'adj', en: '많다', ar: 'كتير', pos: 'صفة', ipa: 'manta', say: 'مانتا', level: 'TOPIK I',
      ex: { en: '친구가 많아요.', ar: 'عندي أصحاب كتير.' } },
    { id: 'ko-jeokda', group: 'adj', en: '적다', ar: 'قليل', pos: 'صفة', ipa: 'jeokda', say: 'تشوكدا', level: 'TOPIK I',
      ex: { en: '시간이 적어요.', ar: 'الوقت قليل.' },
      note: 'عكس 많다.' },
    { id: 'ko-bissada', group: 'adj', en: '비싸다', ar: 'غالي', pos: 'صفة', ipa: 'bissada', say: 'بيسّادا', level: 'TOPIK I',
      ex: { en: '이거 비싸요.', ar: 'ده غالي.' } },
    { id: 'ko-ssada', group: 'adj', en: '싸다', ar: 'رخيص', pos: 'صفة', ipa: 'ssada', say: 'سّادا', level: 'TOPIK I',
      ex: { en: '여기 싸요.', ar: 'هنا رخيص.' } },
    { id: 'ko-jota', group: 'adj', en: '좋다', ar: 'كويس', pos: 'صفة', ipa: 'jota', say: 'تشوتا', level: 'TOPIK I',
      ex: { en: '날씨가 좋아요.', ar: 'الجو حلو.' },
      note: '좋아요 تصريف شاذ (ㅎ).' },
    { id: 'ko-nappeuda', group: 'adj', en: '나쁘다', ar: 'وحش', pos: 'صفة', ipa: 'nappeuda', say: 'نابّودا', level: 'TOPIK I',
      ex: { en: '기분이 나빠요.', ar: 'حالتي وحشة.' },
      note: '나빠요 شاذة.' },
    { id: 'ko-massitda', group: 'adj', en: '맛있다', ar: 'لذيذ', pos: 'صفة', ipa: 'massitda', say: 'ماسيتدا', level: 'TOPIK I',
      ex: { en: '이거 맛있어요.', ar: 'ده لذيذ.' },
      note: '맛없어요 = مش لذيذ.' },
    { id: 'ko-jaemiitda', group: 'adj', en: '재미있다', ar: 'ممتع', pos: 'صفة', ipa: 'jaemiitda', say: 'جيميتدا', level: 'TOPIK I',
      ex: { en: '영화가 재미있어요.', ar: 'الفيلم ممتع.' } },
    { id: 'ko-bappeuda', group: 'adj', en: '바쁘다', ar: 'مشغول', pos: 'صفة', ipa: 'bappeuda', say: 'بابّودا', level: 'TOPIK I',
      ex: { en: '오늘 바빠요.', ar: 'مشغول النهارده.' } },
    { id: 'ko-chupda', group: 'adj', en: '춥다', ar: 'بارد (جو)', pos: 'صفة', ipa: 'chupda', say: 'تشوبدا', level: 'TOPIK I',
      ex: { en: '겨울에 추워요.', ar: 'الشتا بارد.' },
      note: '추워요 شاذة (ㅂ).' },
    { id: 'ko-deopda', group: 'adj', en: '덥다', ar: 'حار (جو)', pos: 'صفة', ipa: 'deopda', say: 'دوبدا', level: 'TOPIK I',
      ex: { en: '여름에 더워요.', ar: 'الصيف حر.' } },
    { id: 'ko-yeppeuda', group: 'adj', en: '예쁘다', ar: 'جميل', pos: 'صفة', ipa: 'yeppeuda', say: 'ييبّودا', level: 'TOPIK I',
      ex: { en: '꽃이 예뻐요.', ar: 'الورد جميل.' } },
    { id: 'ko-pigonhada', group: 'adj', en: '피곤하다', ar: 'تعبان', pos: 'صفة', ipa: 'pigonhada', say: 'بيغونهادا', level: 'TOPIK I',
      ex: { en: '너무 피곤해요.', ar: 'تعبان أوي.' } },
    { id: 'ko-swipda', group: 'adj', en: '쉽다', ar: 'سهل', pos: 'صفة', ipa: 'swipda', say: 'شويبدا', level: 'TOPIK I',
      ex: { en: '한국어는 쉬워요.', ar: 'الكوري سهل.' },
      note: '어려워요 = صعب.' },
    { id: 'ko-mwo', group: 'qword', en: '뭐', ar: 'إيه', pos: 'ضمير استفهام', ipa: 'mwo', say: 'موو', level: 'TOPIK I',
      ex: { en: '이게 뭐예요?', ar: 'ده إيه؟' },
      note: '무엇 هي الأصل، و뭐 في الكلام.' },
    { id: 'ko-nugu', group: 'qword', en: '누구', ar: 'مين', pos: 'ضمير استفهام', ipa: 'nugu', say: 'نوغو', level: 'TOPIK I',
      ex: { en: '저 사람이 누구예요?', ar: 'اللي هناك ده مين؟' },
      note: 'مع الجزيء بتتحول لـ 누가.' },
    { id: 'ko-eonje', group: 'qword', en: '언제', ar: 'إمتى', pos: 'ضمير استفهام', ipa: 'eonje', say: 'أونجيه', level: 'TOPIK I',
      ex: { en: '언제 와요?', ar: 'إمتى هتيجي؟' } },
    { id: 'ko-wae', group: 'qword', en: '왜', ar: 'ليه', pos: 'ضمير استفهام', ipa: 'wae', say: 'ويه', level: 'TOPIK I',
      ex: { en: '왜 안 와요?', ar: 'ليه مش جاي؟' } },
    { id: 'ko-eotteoke', group: 'qword', en: '어떻게', ar: 'إزاي', pos: 'ضمير استفهام', ipa: 'eotteoke', say: 'أوتّوكيه', level: 'TOPIK I',
      ex: { en: '이거 어떻게 해요?', ar: 'ده بيتعمل إزاي؟' } },
    { id: 'ko-eolma', group: 'qword', en: '얼마', ar: 'بكام', pos: 'ضمير استفهام', ipa: 'eolma', say: 'أولما', level: 'TOPIK I',
      ex: { en: '이거 얼마예요?', ar: 'ده بكام؟' } },
    { id: 'ko-myeot', group: 'qword', en: '몇', ar: 'كام (عدد)', pos: 'ضمير استفهام', ipa: 'myeot', say: 'ميوت', level: 'TOPIK I',
      ex: { en: '몇 시예요?', ar: 'الساعة كام؟' },
      note: 'قبل العدّاد: 몇 개 · 몇 명.' },
    { id: 'ko-museun', group: 'qword', en: '무슨', ar: 'إيه نوع', pos: 'صفة استفهام', ipa: 'museun', say: 'موسون', level: 'TOPIK I',
      ex: { en: '무슨 음악 좋아해요?', ar: 'بتحب نوع موسيقى إيه؟' },
      note: 'لازم اسم بعدها.' },
    { id: 'ko-eotteon', group: 'qword', en: '어떤', ar: 'إيه نوع / إزاي', pos: 'صفة استفهام', ipa: 'eotteon', say: 'أوتّون', level: 'TOPIK I',
      ex: { en: '어떤 사람이에요?', ar: 'ده إيه نوعه؟' } },
    { id: 'ko-il2', group: 'daily', en: '일', ar: 'شغل', pos: 'اسم', ipa: 'il', say: 'إيل', level: 'TOPIK I',
      ex: { en: '일이 많아요.', ar: 'الشغل كتير.' },
      note: 'ـ 일 = «يوم» كمان في التواريخ.' }
  );
})();
/* ---- كلمات (جزء 5) ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.ko;
  if (!L || L._w5) return;
  L._w5 = 1;

  L.words.push(
    { id: 'ko-sigan', group: 'daily', en: '시간', ar: 'وقت', pos: 'اسم', ipa: 'sigan', say: 'شيغان', level: 'TOPIK I',
      ex: { en: '시간이 없어요.', ar: 'معنديش وقت.' } },
    { id: 'ko-don', group: 'daily', en: '돈', ar: 'فلوس', pos: 'اسم', ipa: 'don', say: 'دون', level: 'TOPIK I',
      ex: { en: '돈이 필요해요.', ar: 'محتاج فلوس.' } },
    { id: 'ko-aju', group: 'daily', en: '아주', ar: 'أوي / جدًا', pos: 'ظرف', ipa: 'aju', say: 'آجو', level: 'TOPIK I',
      ex: { en: '아주 맛있어요.', ar: 'لذيذ أوي.' } },
    { id: 'ko-jogeum', group: 'daily', en: '조금', ar: 'شوية', pos: 'ظرف', ipa: 'jogeum', say: 'تشوغوم', level: 'TOPIK I',
      ex: { en: '조금 알아요.', ar: 'بفهم شوية.' } }
  );
})();
/* ---- جمل (جزء 1) ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.ko;
  if (!L || L._s1) return;
  L._s1 = 1;

  L.sentences.push(
    { id: 'ko-s01', topic: 'أساسيات: تحيات وتعريف', level: 'TOPIK I', en: '안녕하세요. 저는 아므르입니다.', ar: 'أهلاً. أنا عمرو.',
      why: '입니다 هي الصيغة الرسمية لـ«أكون» بعد الاسم المنتهي بساكن.' },
    { id: 'ko-s02', topic: 'أساسيات: تحيات وتعريف', level: 'TOPIK I', en: '이름이 뭐예요?', ar: 'اسمك إيه؟',
      why: '이/가 مع 이름، و뭐예요 = إيه.' },
    { id: 'ko-s03', topic: 'أساسيات: تحيات وتعريف', level: 'TOPIK I', en: '저는 이집트 사람이에요.', ar: 'أنا مصري.',
      why: 'الجنسية = البلد + 사람، و이에요 بعد الساكن.' },
    { id: 'ko-s04', topic: 'أساسيات: تحيات وتعريف', level: 'TOPIK I', en: '저는 열여덟 살이에요.', ar: 'عندي ١٨ سنة.',
      why: 'السن بالأرقام الأصلية + 살.' },
    { id: 'ko-s05', topic: 'أساسيات: تحيات وتعريف', level: 'TOPIK I', en: '이거는 제 책이에요.', ar: 'ده كتابي.',
      why: '제 = بتاعي (من 저 + 의).' },
    { id: 'ko-s06', topic: 'أساسيات: تحيات وتعريف', level: 'TOPIK I', en: '저 사람은 누구예요?', ar: 'اللي هناك ده مين؟',
      why: '은 للموضوع، و누구 للسؤال عن شخص.' },
    { id: 'ko-s07', topic: 'المدرسة واليوم', level: 'TOPIK I', en: '저는 학생이에요. 선생님이 아니에요.', ar: 'أنا طالب، مش مدرّس.',
      why: 'النفي: 이/가 아니에요.' },
    { id: 'ko-s08', topic: 'المدرسة واليوم', level: 'TOPIK I', en: '이거는 뭐예요?', ar: 'ده إيه؟',
      why: '이거 للمشار إليه القريب.' },
    { id: 'ko-s09', topic: 'المدرسة واليوم', level: 'TOPIK I', en: '오늘은 월요일이에요.', ar: 'النهارده الاتنين.',
      why: 'اليوم + 은 للموضوع.' },
    { id: 'ko-s10', topic: 'المدرسة واليوم', level: 'TOPIK I', en: '학교에 버스로 가요.', ar: 'بروح المدرسة بالأتوبيس.',
      why: '에 للاتجاه، و로 للوسيلة.' },
    { id: 'ko-s11', topic: 'المدرسة واليوم', level: 'TOPIK I', en: '교실에 학생이 많아요.', ar: 'في الفصل طلبة كتير.',
      why: '에 للوجود في مكان، 많아요 = كتير.' },
    { id: 'ko-s12', topic: 'المدرسة واليوم', level: 'TOPIK I', en: '이 책은 재미있어요.', ar: 'الكتاب ده ممتع.',
      why: 'الصفة في الآخر، ومفيش فعل «أكون» لازم.' },
    { id: 'ko-s13', topic: 'الأكل والتسوق', level: 'TOPIK I', en: '물 주세요.', ar: 'مية لو سمحت.',
      why: '주세요 = اعطني/لو سمحت، بعد الاسم مباشرة.' },
    { id: 'ko-s14', topic: 'الأكل والتسوق', level: 'TOPIK I', en: '이거 얼마예요?', ar: 'ده بكام؟',
      why: '얼마 للسعر.' },
    { id: 'ko-s15', topic: 'الأكل والتسوق', level: 'TOPIK I', en: '김치를 좋아해요.', ar: 'بحب الكيمتشي.',
      why: '좋아하다 فعل، فالمفعول بـ 를 (مش が زي الياباني).' },
    { id: 'ko-s16', topic: 'الأكل والتسوق', level: 'TOPIK I', en: '차 두 잔 주세요.', ar: 'شاي كوبايتين لو سمحت.',
      why: '잔 عدّاد الكوبايات، والعدد بالأصلي قبل العدّاد.' },
    { id: 'ko-s17', topic: 'الأكل والتسوق', level: 'TOPIK I', en: '이 가게는 싸요.', ar: 'المحل ده رخيص.',
      why: '이 قبل الاسم، و싸요 صفة.' },
    { id: 'ko-s18', topic: 'الأكل والتسوق', level: 'TOPIK I', en: '고기를 안 먹어요.', ar: 'مش بأكل لحمة.',
      why: '안 قبل الفعل للنفي العادي.' },
    { id: 'ko-s19', topic: 'الوقت والمواصلات', level: 'TOPIK I', en: '지금 몇 시예요?', ar: 'الساعة كام دلوقتي؟',
      why: '몇 + 시 للسؤال عن الساعة.' },
    { id: 'ko-s20', topic: 'الوقت والمواصلات', level: 'TOPIK I', en: '아홉 시에 학교에 가요.', ar: 'بروح المدرسة الساعة ٩.',
      why: 'الوقت بـ 에.' }
  );
})();
/* ---- جمل (جزء 2) ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.ko;
  if (!L || L._s2) return;
  L._s2 = 1;

  L.sentences.push(
    { id: 'ko-s21', topic: 'الوقت والمواصلات', level: 'TOPIK I', en: '역이 어디예요?', ar: 'المحطة فين؟',
      why: '어디 للسؤال عن المكان.' },
    { id: 'ko-s22', topic: 'الوقت والمواصلات', level: 'TOPIK I', en: '버스로 가요. 택시로 안 가요.', ar: 'بروح بالأتوبيس، مش بالتاكسي.',
      why: '로 للوسيلة، والنفي 안 قبل الفعل.' },
    { id: 'ko-s23', topic: 'الوقت والمواصلات', level: 'TOPIK I', en: '내일은 쉬는 날이에요.', ar: 'بكرة يوم راحة.',
      why: '쉬는 날 = يوم راحة (اسم مركب).' },
    { id: 'ko-s24', topic: 'الوقت والمواصلات', level: 'TOPIK I', en: '여기에서 기다려 주세요.', ar: 'استنى هنا لو سمحت.',
      why: '에서 للمكان اللي بيحصل فيه الفعل، و주세요 للطلب.' },
    { id: 'ko-s25', topic: 'العيلة والمشاعر', level: 'TOPIK I', en: '우리 가족은 네 명이에요.', ar: 'عيلتنا أربعة.',
      why: '명 عدّاد الأشخاص، والعدد الأصلي قبلها.' },
    { id: 'ko-s26', topic: 'العيلة والمشاعر', level: 'TOPIK I', en: '아버지는 은행에서 일하세요.', ar: 'أبويا بيشتغل في بنك.',
      why: '에서 للمكان، و(으)세요 صيغة احترام للفاعل.' },
    { id: 'ko-s27', topic: 'العيلة والمشاعر', level: 'TOPIK I', en: '방에 고양이가 있어요.', ar: 'فيه قطة في الأوضة.',
      why: '에 للمكان + 있어요 للوجود.' },
    { id: 'ko-s28', topic: 'العيلة والمشاعر', level: 'TOPIK I', en: '정말 재미있어요.', ar: 'ممتع جدًا.',
      why: '정말 قبل الصفة للتأكيد.' },
    { id: 'ko-s29', topic: 'العيلة والمشاعر', level: 'TOPIK I', en: '한국어를 공부하고 있어요.', ar: 'بتعلم كوري (حاليًا).',
      why: '고 있어요 = الفعل مستمر دلوقتي.' },
    { id: 'ko-s30', topic: 'العيلة والمشاعر', level: 'TOPIK I', en: '같이 가요.', ar: 'نروح مع بعض.',
      why: '같이 = مع بعض، و아/어요 للعرض.' }
  );
})();
/* ---- جرامر (جزء 1) ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.ko;
  if (!L || L._g1) return;
  L._g1 = 1;

  L.grammar.push(
    { id: 'g-imnida', level: 'TOPIK I', en: '입니다 / 이에요', title: 'الجملة الاسمية: 입니다 و이에요',
      summary: 'الكوري مفيش فيه فعل «أكون» منفصل — بتحط الاسم وبعده 입니다 (رسمي) أو 이에요/예요 (مؤدب عادي). 예요 بعد متحرك، و이에요 بعد ساكن.',
      formula: { aff: '학생입니다', neg: '학생이 아닙니다', q: '학생입니까?' },
      examples: [
        { en: '저는 학생입니다.', ar: 'أنا طالب.' },
        { en: '이거는 책이에요.', ar: 'ده كتاب.' }
      ],
      mistake: { wrong: '저는 학생이에요입니다.', right: '저는 학생입니다.', why: 'مبتجمعش الصيغتين. اختار واحدة: 입니다 للرسمي أو 이에요/예요 للعادي.' },
      quiz: [
        { q: '이거는 뭐___?', options: ['예요', '입니다요', '이에요예요'], a: 0, why: '뭐 منتهي بمتحرك → 예요.' },
        { q: '저는 학생___ .', options: ['입니다', '이에요입니다', '입니까'], a: 0, why: 'الخبر المؤكد: 입니다.' }
      ] },
    { id: 'g-eunneun', level: 'TOPIK I', en: '은 / 는', title: 'جزيء الموضوع: 은 / 는',
      summary: '은/는 بيحدد الموضوع (اللي بنتكلم عنه). 은 بعد ساكن، و는 بعد متحرك. وبيستخدم كمان للمقارنة والتوكيد.',
      formula: { aff: '저는 학생이에요.', neg: '저는 학생이 아니에요.', q: '선생님은 학생이에요?' },
      examples: [
        { en: '오늘은 바빠요.', ar: 'النهارده مشغول.' },
        { en: '이 책은 재미있어요.', ar: 'الكتاب ده ممتع.' }
      ],
      mistake: { wrong: '저가 학생이에요.', right: '저는 학생이에요.', why: 'في جملة تعريف بسيطة، المتكلم موضوع → 는. 이/가 للفاعل الجديد أو التركيز.' },
      quiz: [
        { q: '이거___ 뭐예요?', options: ['는', '를', '에'], a: 0, why: '이거 موضوع → 는 (بعد متحرك).' },
        { q: '오늘___ 바빠요.', options: ['은', '을', '에서'], a: 0, why: 'الوقت كموضوع → 은 بعد ساكن.' }
      ] },
    { id: 'g-iga', level: 'TOPIK I', en: '이 / 가', title: 'جزيء الفاعل: 이 / 가',
      summary: '이/가 بتحدد الفاعل، وبتيجي مع 있어요/없어요 وأغلب الصفات والأفعال الجديدة على السامع.',
      formula: { aff: '학생이 많아요.', neg: '학생이 없어요.', q: '누가 선생님이에요?' },
      examples: [
        { en: '방에 고양이가 있어요.', ar: 'فيه قطة في الأوضة.' },
        { en: '비가 와요.', ar: 'الدنيا بتمطر.' }
      ],
      mistake: { wrong: '방에 고양이는 있어요.', right: '방에 고양이가 있어요.', why: 'المعلومة الجديدة (قطة) بتاخد 이/가. 은/는 بيخليها معلومة قديمة.' },
      quiz: [
        { q: '책상 위에 책___ 있어요.', options: ['이', '를', '에'], a: 0, why: 'الوجود: الحاجة + 이/가 + 있어요.' },
        { q: '물___ 없어요.', options: ['이', '은', '를'], a: 0, why: 'مع 없다 الفاعل بـ 이/가.' }
      ] },
    { id: 'g-eulreul', level: 'TOPIK I', en: '을 / 를', title: 'المفعول: 을 / 를',
      summary: '을/를 بتحط بعد اللي بيحصل عليه الفعل. 을 بعد ساكن، و를 بعد متحرك. الترتيب: فاعل + مفعول + فعل.',
      formula: { aff: '밥을 먹어요.', neg: '밥을 안 먹어요.', q: '뭐를 먹어요?' },
      examples: [
        { en: '물을 마셔요.', ar: 'بشرب مية.' },
        { en: '한국어를 공부해요.', ar: 'بتعلم كوري.' }
      ],
      mistake: { wrong: '물이 마셔요.', right: '물을 마셔요.', why: '이/가 للفاعل، و을/를 للمفعول. المية هي اللي بتتشرب.' },
      quiz: [
        { q: '밥___ 먹어요.', options: ['을', '이', '에'], a: 0, why: 'الأكل مفعول → 을.' },
        { q: '커피___ 마셔요.', options: ['를', '가', '에서'], a: 0, why: '커피 منتهي بمتحرك → 를.' }
      ] },
    { id: 'g-e', level: 'TOPIK I', en: '에', title: 'الوقت والمكان الثابت: 에',
      summary: '에 للوقت المحدد (الساعة، اليوم) وللمكان اللي الحاجة موجودة فيه (مش الفعل).',
      formula: { aff: '아홉 시에 가요.', neg: '아홉 시에 안 가요.', q: '몇 시에 가요?' },
      examples: [
        { en: '내일 학교에 가요.', ar: 'بكرة هروح المدرسة.' },
        { en: '방에 있어요.', ar: 'في الأوضة.' }
      ],
      mistake: { wrong: '아홉 시에서 가요.', right: '아홉 시에 가요.', why: '에서 للمكان اللي بيحصل فيه الفعل، و에 للوقت.' },
      quiz: [
        { q: '세 시___ 만나요.', options: ['에', '에서', '를'], a: 0, why: 'الوقت → 에.' },
        { q: '집___ 있어요.', options: ['에', '에서', '를'], a: 0, why: 'الوجود في مكان → 에.' }
      ] },
    { id: 'g-eseo', level: 'TOPIK I', en: '에서', title: 'مكان الفعل: 에서',
      summary: '에서 للمكان اللي بيحصل فيه الفعل (بتدرس فين، بتشتغل فين)، وكمان بمعنى «من» مع المصدر.',
      formula: { aff: '은행에서 일해요.', neg: '은행에서 안 일해요.', q: '어디에서 일해요?' },
      examples: [
        { en: '학교에서 공부해요.', ar: 'بذاكر في المدرسة.' },
        { en: '한국에서 왔어요.', ar: 'أنا جاي من كوريا.' }
      ],
      mistake: { wrong: '학교에 공부해요.', right: '학교에서 공부해요.', why: 'الفعل بيحصل في المكان → 에서. 에 للوجود والاتجاه بس.' },
      quiz: [
        { q: '식당___ 먹어요.', options: ['에서', '에', '를'], a: 0, why: 'الأكل بيحصل في المطعم → 에서.' },
        { q: '어디___ 일해요?', options: ['에서', '에', '가'], a: 0, why: 'السؤال عن مكان الفعل → 에서.' }
      ] },
    { id: 'g-ro', level: 'TOPIK I', en: '에 / 로', title: 'الاتجاه والوسيلة: 에 و로',
      summary: 'الاتجاه بـ 에 أو 로/으로، والوسيلة بـ 로/으로 كمان: 버스로 (بالأتوبيس). 로 بعد متحرك أو ㄹ، و으로 بعد ساكن.',
      formula: { aff: '학교에 가요.', neg: '학교에 안 가요.', q: '어디에 가요?' },
      examples: [
        { en: '지하철로 가요.', ar: 'بروح بالمترو.' },
        { en: '집으로 와요.', ar: 'بيجي على البيت.' }
      ],
      mistake: { wrong: '버스에 가요.', right: '버스로 가요.', why: 'الوسيلة بـ 로. 에 للاتجاه أو الوجود.' },
      quiz: [
        { q: '택시___ 가요.', options: ['로', '에', '를'], a: 0, why: 'الوسيلة → 로.' },
        { q: '학교___ 가요.', options: ['에', '로', '에서'], a: 0, why: 'الاتجاه → 에 (أو 로).' }
      ] },
    { id: 'g-itda', level: 'TOPIK I', en: '있어요 / 없어요', title: 'فيه / مفيش: 있어요 و없어요',
      summary: '있어요 = فيه/عندي، و없어요 = مفيش. المكان بـ 에، والحاجة بـ 이/가.',
      formula: { aff: '방에 고양이가 있어요.', neg: '방에 고양이가 없어요.', q: '화장실이 있어요?' },
      examples: [
        { en: '시간이 있어요.', ar: 'عندي وقت.' },
        { en: '돈이 없어요.', ar: 'معنديش فلوس.' }
      ],
      mistake: { wrong: '시간을 있어요.', right: '시간이 있어요.', why: '있어요/없어요 بياخدوا 이/가 مش 을/를.' },
      quiz: [
        { q: '친구가 ___ .', options: ['있어요', '있습니다요', '있어를'], a: 0, why: 'الصيغة الصح: 있어요.' },
        { q: '«معنديش وقت» =', options: ['시간이 없어요', '시간을 없어요', '시간이 안 있어요'], a: 0, why: '없어요 مع 이/가.' }
      ] }
  );
})();
/* ---- جرامر (جزء 2) ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.ko;
  if (!L || L._g2) return;
  L._g2 = 1;

  L.grammar.push(
    { id: 'g-ayo', level: 'TOPIK I', en: '아요 / 어요', title: 'المضارع المؤدب: 아요 / 어요',
      summary: 'أهم تصريف في الكوري: الفعل بيتشال منه 다 وبيتضاف 아요 أو 어요 حسب الحركة الأخيرة في الجذر. وبيغطي الحال والمستقبل.',
      formula: { aff: '먹어요', neg: '안 먹어요', q: '먹어요?' },
      examples: [
        { en: '밥을 먹어요.', ar: 'بأكل.' },
        { en: '학교에 가요.', ar: 'بروح المدرسة.' }
      ],
      mistake: { wrong: '먹다요', right: '먹어요', why: '다 بتتشال قبل إضافة 어요. 먹다 ← 먹어요.' },
      quiz: [
        { q: '물을 마시___ .', options: ['어요', '다요', '아요'], a: 0, why: '마시다 ← 마셔요 (마시 + 어요 بتندمج).' },
        { q: '«بروح» المؤدبة:', options: ['가요', '가다요', '갑니다요'], a: 0, why: '가다 ← 가요.' }
      ] },
    { id: 'g-ass', level: 'TOPIK I', en: '았어요 / 었어요', title: 'الماضي: 았어요 / 었어요',
      summary: 'الماضي: الجذر + 았어요 أو 었어요. نفس قاعدة الحركة: ㅏ/ㅗ → 았어요، والباقي → 었어요. 하다 بتبقى 했어요.',
      formula: { aff: '먹었어요', neg: '안 먹었어요', q: '먹었어요?' },
      examples: [
        { en: '어제 영화를 봤어요.', ar: 'امبارح شفت فيلم.' },
        { en: '공부했어요.', ar: 'ذاكرت.' }
      ],
      mistake: { wrong: '어제 영화를 봐요.', right: '어제 영화를 봤어요.', why: 'مع كلمة ماضي (어제) لازم الفعل يبقى ماضي.' },
      quiz: [
        { q: '어제 밥을 ___ .', options: ['먹었어요', '먹어요', '먹었습니다요'], a: 0, why: 'الماضي: 먹었어요.' },
        { q: '«ذاكرت» =', options: ['공부했어요', '공부해요', '공부핬어요'], a: 0, why: '하다 ← 했어요.' }
      ] },
    { id: 'g-an', level: 'TOPIK I', en: '안 / -지 않다', title: 'النفي: 안 و지 않다',
      summary: 'النفي العادي: 안 قبل الفعل (안 먹어요). والنفي الأطول/الرسمي: الجذر + 지 않다 (먹지 않아요).',
      formula: { aff: '먹어요', neg: '안 먹어요', q: '안 먹어요?' },
      examples: [
        { en: '고기를 안 먹어요.', ar: 'مش بأكل لحمة.' },
        { en: '오늘은 안 바빠요.', ar: 'النهارده مش مشغول.' }
      ],
      mistake: { wrong: '안 먹습니다요.', right: '안 먹습니다.', why: '안 بتتحط قبل الفعل، والفعل بياخد تصريفه العادي.' },
      quiz: [
        { q: '커피를 ___ 마셔요.', options: ['안', '못', '없이'], a: 0, why: '안 للنفي العادي.' },
        { q: '«مش بأكل» الرسمية:', options: ['먹지 않습니다', '안 먹습니다요', '먹안습니다'], a: 0, why: '지 않습니다 هي الرسمية.' }
      ] },
    { id: 'g-mot', level: 'TOPIK I', en: '못 / -지 못하다', title: 'مش قادر: 못',
      summary: '못 = مش قادر (استحالة أو عدم قدرة)، مش مجرد رفض. زي «مش عارف أروح» مش «مش عايز».',
      formula: { aff: '가요', neg: '못 가요', q: '못 가요?' },
      examples: [
        { en: '오늘은 못 가요.', ar: 'النهارده مش قادر أروح.' },
        { en: '한국어를 못 해요.', ar: 'مش بعرف كوري.' }
      ],
      mistake: { wrong: '못 먹어요 (وانت قاصد «مش عايز»)', right: '안 먹어요', why: '안 = مش عايز/مش بعمل، و못 = مش قادر. الفرق مهم في الكوري.' },
      quiz: [
        { q: '«مش عارف أسبح» =', options: ['수영을 못 해요', '수영을 안 해요', '수영을 없어요'], a: 0, why: 'عدم القدرة → 못.' },
        { q: '«مش عايز آكل» =', options: ['안 먹어요', '못 먹어요', '먹지 있어요'], a: 0, why: 'الرفض → 안.' }
      ] },
    { id: 'g-gosipda', level: 'TOPIK I', en: '고 싶다', title: 'عايز: 고 싶다',
      summary: 'عشان تقول «عايز أعمل»، خُد جذر الفعل + 고 싶어요: 먹고 싶어요 (عايز آكل).',
      formula: { aff: '먹고 싶어요', neg: '먹고 싶지 않아요', q: '뭐 먹고 싶어요?' },
      examples: [
        { en: '한국에 가고 싶어요.', ar: 'عايز أروح كوريا.' },
        { en: '물을 마시고 싶어요.', ar: 'عايز أشرب مية.' }
      ],
      mistake: { wrong: '먹다 싶어요', right: '먹고 싶어요', why: '고 بتتحط على الجذر (من غير 다)، وبعدها 싶어요.' },
      quiz: [
        { q: '한국에 ___ .', options: ['가고 싶어요', '가다 싶어요', '가요 싶어요'], a: 0, why: 'الجذر + 고 싶어요.' },
        { q: 'نفي «عايز»:', options: ['먹고 싶지 않아요', '안 먹고 싶어요요', '먹지 싶어요'], a: 0, why: '싶다 بينفي بـ 지 않아요.' }
      ] },
    { id: 'g-seseo', level: 'TOPIK I', en: '-(으)세요', title: 'اطلب بلطف: (으)세요',
      summary: 'للطلب المؤدب أو النصيحة: جذر الفعل + 세요 (أو 으세요 بعد ساكن): 앉으세요 (اتفضل اقعد).',
      formula: { aff: '앉으세요', neg: '앉지 마세요', q: '앉으시겠어요?' },
      examples: [
        { en: '천천히 말해 주세요.', ar: 'اتكلم على مهلك لو سمحت.' },
        { en: '여기 앉으세요.', ar: 'اتفضل اقعد هنا.' }
      ],
      mistake: { wrong: '앉다세요', right: '앉으세요', why: '다 بتتشال، وبيتضاف 으세요 بعد الساكن.' },
      quiz: [
        { q: '물을 ___ .', options: ['드세요', '마시다세요', '마세요'], a: 0, why: '«اتفضل اشرب» = 드세요 (احترام).' },
        { q: '«اتكلم لو سمحت» =', options: ['말하세요', '말하다세요', '말해요세요'], a: 0, why: '말하다 ← 말하세요.' }
      ] },
    { id: 'g-goisseoyo', level: 'TOPIK I', en: '고 있어요', title: 'بيعمل دلوقتي: 고 있어요',
      summary: 'الجذر + 고 있어요 = الفعل مستمر دلوقتي: 공부하고 있어요 (بتعلم حاليًا).',
      formula: { aff: '공부하고 있어요', neg: '공부하고 있지 않아요', q: '뭐 하고 있어요?' },
      examples: [
        { en: '지금 밥을 먹고 있어요.', ar: 'بأكل دلوقتي.' },
        { en: '한국어를 공부하고 있어요.', ar: 'بتعلم كوري.' }
      ],
      mistake: { wrong: '공부해고 있어요', right: '공부하고 있어요', why: '고 بتتحط على الجذر مش على التصريف.' },
      quiz: [
        { q: '지금 책을 ___ .', options: ['읽고 있어요', '읽어고 있어요', '읽다 있어요'], a: 0, why: '읽다 ← 읽고 있어요.' },
        { q: '«بتشتغل دلوقتي؟» =', options: ['지금 일하고 있어요?', '지금 일해고 있어요?', '지금 일다 있어요?'], a: 0, why: 'الجذر + 고 있어요.' }
      ] },
    { id: 'g-do', level: 'TOPIK I', en: '도', title: 'كمان: 도',
      summary: '도 = كمان/برضه، وبتحل محل 은/는 أو 을/를: 저도 학생이에요 (أنا كمان طالب).',
      formula: { aff: '저도 학생이에요.', neg: '저도 학생이 아니에요.', q: '너도 학생이에요?' },
      examples: [
        { en: '이것도 제 거예요.', ar: 'ده كمان بتاعي.' },
        { en: '물도 주세요.', ar: 'مية كمان لو سمحت.' }
      ],
      mistake: { wrong: '저는도 학생이에요.', right: '저도 학생이에요.', why: '도 بتحل محل الجزيء، مش بتتضاف بعده.' },
      quiz: [
        { q: '저___ 학생이에요.', options: ['도', '는도', '를'], a: 0, why: '도 بتحل محل 는.' },
        { q: '«مية كمان» =', options: ['물도', '물은도', '물를도'], a: 0, why: '도 بتحل محل 를.' }
      ] }
  );
})();
/* ---- جرامر (جزء 3) ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.ko;
  if (!L || L._g3) return;
  L._g3 = 1;

  L.grammar.push(
    { id: 'g-ui', level: 'TOPIK I', en: '의', title: 'الملكية: 의',
      summary: '의 = «بتاع»، وبتتنطق «إي» في الكلام. وكثير بيتقال إنها بتتشال: 우리 엄마 (أمي) أحسن من 우리의 엄마.',
      formula: { aff: '저의 책', neg: '제 책이 아니에요', q: '누구의 책이에요?' },
      examples: [
        { en: '제 친구예요.', ar: 'ده صاحبي.' },
        { en: '선생님의 책이에요.', ar: 'ده كتاب الأستاذ.' }
      ],
      mistake: { wrong: '나의 책이에요 (في الكلام العادي)', right: '제 책이에요', why: '저 + 의 = 제 (شكل مختصر)، و나 + 의 = 내. الاستخدام اليومي مختصر.' },
      quiz: [
        { q: '«كتابي» =', options: ['제 책', '저의책은', '나 책'], a: 0, why: '제 = 저 + 의.' },
        { q: '«كتاب الأستاذ» =', options: ['선생님의 책', '선생님은 책', '선생님를 책'], a: 0, why: 'الملكية بـ 의.' }
      ] },
    { id: 'g-count', level: 'TOPIK I', en: '개 / 명 / 시 / 살', title: 'العدّادات: 개 · 명 · 시 · 살',
      summary: 'العدّاد بيتغير حسب نوع الحاجة: 개 للحاجات العامة، 명 للأشخاص، 시 للساعة، 살 للسن، 잔 للكوبايات، 장 للورق.',
      formula: { aff: '세 명이에요', neg: '세 명이 아니에요', q: '몇 명이에요?' },
      examples: [
        { en: '사과 두 개 주세요.', ar: 'تفاحتين لو سمحت.' },
        { en: '학생이 세 명 있어요.', ar: 'فيه ٣ طلبة.' }
      ],
      mistake: { wrong: '두 명 사람', right: '두 사람 / 사람 두 명', why: 'العدّاد بييجي بعد الاسم أو بدله، ومش بيتكرر مع الاسم بطريقة غلط.' },
      quiz: [
        { q: '«٣ كوبايات» =', options: ['세 잔', '세 개 잔', '삼 잔'], a: 0, why: '잔 عدّاد الكوبايات، والعدد الأصلي.' },
        { q: '«٥ أشخاص» =', options: ['다섯 명', '오 명', '다섯 개'], a: 0, why: '명 للأشخاص، والعدد الأصلي.' }
      ] }
  );
})();
/* ---- شادوينج ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.ko;
  if (!L || L._sh) return;
  L._sh = 1;

  L.shadowing.push(
    { id: 'sh-hangul', title: 'الهانغول: السواكن والمتحركات', level: 'TOPIK I', secs: 45,
      scene: 'الهانغول ٢٤ حرف: ١٤ ساكن و١٠ متحركات. الحروف بتتجمّع في مربع واحد لكل مقطع.',
      focus: 'شكل الحرف ثابت، والمقطع بيتقري من فوق لتحت ومن الشمال لليمين',
      lines: [
        { en: 'ㄱ ㄴ ㄷ ㄹ ㅁ', ar: 'g · n · d · r/l · m' },
        { en: 'ㅂ ㅅ ㅇ ㅈ ㅊ', ar: 'b · s · نطق ng في الآخر · j · ch' },
        { en: 'ㅋ ㅌ ㅍ ㅎ', ar: 'k · t · p · h (نسخ مشددة من g/d/b)' },
        { en: 'ㅏ ㅑ ㅓ ㅕ ㅗ', ar: 'a · ya · eo · yeo · o' },
        { en: 'ㅜ ㅠ ㅡ ㅣ', ar: 'u · yu · eu · i' },
        { en: '가 나 다 라', ar: 'ga · na · da · ra' }
      ],
      tips: [
        'ㅇ في أول المقطع مبتتنطقش — بتشيل مكان الساكن بس: 아 = a.',
        'ㄹ بين «ر» و«ل»: في أول الكلمة أقرب لـ«ر»، وفي الآخر «ل».',
        'ㅓ صوت بين «أو» و«أ» — متخليهاش «o» (دي ㅗ).'
      ] },
    { id: 'sh-batchim', title: 'الباتشيم: الساكن في آخر المقطع', level: 'TOPIK I', secs: 40,
      scene: 'الباتشيم هو الساكن اللي بيقفل المقطع. سبع أصوات بس هي اللي بتتنطق في الآخر، حتى لو الحرف مكتوب مختلف.',
      focus: '٧ أصوات نهائية: ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅇ',
      lines: [
        { en: '집 · 밥 · 국', ar: 'جيب · باب · غوك (الباتشيم ㄱ/ㅂ بيتقفل من غير فتحة)' },
        { en: '강 · 산 · 말', ar: 'غانغ · سان · مال' },
        { en: '꽃 · 있 · 앞', ar: 'كوت · إيت · أب — 꽃/있 بيتنطقوا بـ ㄷ' },
        { en: '한국어', ar: 'هانغوغو — الـ ㄱ بيتنطق «غ» قبل المتحرك' },
        { en: '감사합니다', ar: 'جامساهامّيدا — ㅂ قبل ㄴ بيتنطق «م»' }
      ],
      tips: [
        'الباتشيم بيتنطق هادي — من غير حركة بعده.',
        'لما يجي بعده متحرك، الصوت بينتقل: 한국어 = 한구거 (هانغوغو).',
        'ㅂ قبل ㄴ/ㅁ بيتنطق «م»: 감사합니다 = جامساهامّيدا.'
      ] },
    { id: 'sh-sound', title: 'قواعد النطق: الوصل والاندماج', level: 'TOPIK I', secs: 35,
      scene: 'الكوري بيدمج الأصوات في الكلام السريع، وده اللي بيخلي الكتابة مختلفة عن النطق.',
      focus: 'الوصل، والاندماج، والـ ㅎ',
      lines: [
        { en: '좋아요', ar: 'تشوايو — ㅎ بتدوب' },
        { en: '괜찮아요', ar: 'جوينتشانايو — نفس الحكاية' },
        { en: '같이', ar: 'غاتشي — ㄷ + ㅎ = تش' },
        { en: '몇 명', ar: 'ميون ميونغ — الوصل' },
        { en: '선생님', ar: 'سونسينجنيم — الـ ㄴ بتدوب قبل ㄴ' }
      ],
      tips: [
        'النطق الحقيقي بيتعلم بالودن: اسمع الحلقة مرتين قبل ما تكرر.',
        'ㅎ بين حرفين متحركين غالبًا بتسقط: 좋아요 = تشوايو.',
        'الوصل بيلزق آخر ساكن في أول المقطع اللي بعده.'
      ] },
    { id: 'sh-greet', title: 'حوار تحية كامل', level: 'TOPIK I', secs: 30,
      scene: 'حوار قصير: تحية وتعريف ووداع.',
      focus: 'النغمة والسرعة الطبيعية',
      lines: [
        { en: '안녕하세요.', ar: 'أهلاً.' },
        { en: '안녕하세요. 만나서 반갑습니다.', ar: 'أهلاً، تشرّفت بلقائك.' },
        { en: '저는 아므르입니다.', ar: 'أنا عمرو.' },
        { en: '잘 부탁합니다.', ar: 'أتشرف بمعرفتك.' },
        { en: '감사합니다. 안녕히 가세요.', ar: 'شكرًا. مع السلامة.' }
      ],
      tips: [
        'كرر مع الصوت في نفس الوقت (shadowing) مش بعده.',
        'جرّب «كله ببطء» الأول لو السرعة صعبة.',
        'سجّل نفسك واسمع الفرق.'
      ] }
  );
})();
/* ---- ملاحق (جزء 1) ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.ko;
  if (!L || L._a1) return;
  L._a1 = 1;

  L.annexes.sections.push(
    { id: 'review', title: 'طريقة المراجعة', note: 'المراجعة اللي بتفرق مش إعادة قراءة — دي طريقة بتخليك تكتشف اللي مش عارفه.',
      blocks: [
        { t: 'steps', items: [
          'غطّ الكوري واقرا العربي: تعرف تكتب الجملة هانغول من غير ما تبص؟',
          'اعكس: اقرا الكوري بصوت عالي — الحرف اللي بتقف عنده هو اللي تراجعه.',
          'الكلمة اللي غلطت فيها اكتبها ٣ مرات: مرة هانغول، ومرة بالرومنة، ومرة في جملة من عندك.',
          'رجّع الغلطات بعد ٣ أيام وبعد أسبوع.',
          'قبل النوم اقرا جدول الهانغول بصوت عالي — الودن بتثبت أكتر من العين.'
        ] },
        { t: 'note', text: 'لو معاك ٢٠ دقيقة: ٥ دقايق هانغول كتابة، ٥ كروت، ٥ جرامر، ٥ استماع. متبدأش بمراجعة كل الجرامر في يوم.' }
      ] },
    { id: 'hangul', title: 'جداول الهانغول', note: '٢٤ حرف: ١٤ ساكن و١٠ متحركات. الحروف بتتجمّع في مربع لكل مقطع — مش بتتكتب ورا بعضها في سطر.',
      blocks: [
        { t: 'table', head: ['الساكن', 'النطق', 'الاسم'], note: 'السواكن الخمسة الأولى هي الأساس.', rows: [
          ['ㄱ', 'g / k', 'giyeok'],
          ['ㄴ', 'n', 'nieun'],
          ['ㄷ', 'd / t', 'digeut'],
          ['ㄹ', 'r / l', 'rieul'],
          ['ㅁ', 'm', 'mieum'],
          ['ㅂ', 'b / p', 'bieup'],
          ['ㅅ', 's', 'siot'],
          ['ㅇ', 'صامت في الأول / ng في الآخر', 'ieung'],
          ['ㅈ', 'j', 'jieut'],
          ['ㅊ', 'ch', 'chieut'],
          ['ㅋ', 'k', 'kieuk'],
          ['ㅌ', 't', 'tieut'],
          ['ㅍ', 'p', 'pieup'],
          ['ㅎ', 'h', 'hieut']
        ] },
        { t: 'table', head: ['المتحرك', 'النطق', 'ملاحظة'], note: '', rows: [
          ['ㅏ', 'a', 'زي «آ»'],
          ['ㅑ', 'ya', 'يا'],
          ['ㅓ', 'eo', 'بين «أ» و«أو»'],
          ['ㅕ', 'yeo', 'يو مفتوحة'],
          ['ㅗ', 'o', '«أو» مقفولة'],
          ['ㅜ', 'u', '«أو» بضم الشفايف'],
          ['ㅠ', 'yu', 'يو'],
          ['ㅡ', 'eu', 'بين «إي» و«أو» — الشفايف مفرودة'],
          ['ㅣ', 'i', 'إي'],
          ['ㅐ', 'ae', 'إيه مفتوحة'],
          ['ㅔ', 'e', 'إيه']
        ] },
        { t: 'table', head: ['المقطع', 'التركيب', 'النطق'], note: 'المقطع = ساكن + متحرك (+ باتشيم اختياري).', rows: [
          ['가', 'ㄱ + ㅏ', 'ga'],
          ['나', 'ㄴ + ㅏ', 'na'],
          ['한', 'ㅎ + ㅏ + ㄴ', 'han'],
          ['국', 'ㄱ + ㅜ + ㄱ', 'guk'],
          ['사람', '사 + 람', 'saram'],
          ['한국어', '한 + 국 + 어', 'هانغوغو']
        ] },
        { t: 'note', text: 'الباتشيم ٧ أصوات بس: ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅇ. أي حرف تاني في الآخر بيتحول لواحد منهم (ㅅ · ㅆ · ㅈ · ㅊ · ㅌ · ㅎ → ㄷ).' }
      ] },
    { id: 'numbers', title: 'الأرقام والعدادات', note: 'فيه نظامين: الصيني (일 이 삼) للفلوس والتواريخ والدقايق، والأصلي (하나 둘 셋) للساعات والعدّادات.',
      blocks: [
        { t: 'table', head: ['الرقم', 'صيني', 'أصلي'], note: '', rows: [
          ['١', '일', '하나'],
          ['٢', '이', '둘'],
          ['٣', '삼', '셋'],
          ['٤', '사', '넷'],
          ['٥', '오', '다섯'],
          ['٦', '육', '여섯'],
          ['٧', '칠', '일곱'],
          ['٨', '팔', '여덟'],
          ['٩', '구', '아홉'],
          ['١٠', '십', '열'],
          ['١٠٠', '백', '—'],
          ['١٠٠٠', '천', '—'],
          ['١٠٠٠٠', '만', '—']
        ] },
        { t: 'table', head: ['العدّاد', 'لإيه', 'مثال'], note: 'العدد الأصلي قبل العدّاد، والصيني في الفلوس والتواريخ.', rows: [
          ['개', 'حاجات عامة', '사과 두 개'],
          ['명', 'أشخاص', '학생 세 명'],
          ['시', 'الساعة', '세 시 (٣) · 열한 시 (١١)'],
          ['살', 'السن', '열여덟 살'],
          ['잔', 'كوبايات', '커피 두 잔'],
          ['장', 'ورق', '종이 한 장'],
          ['원', 'وون (فلوس)', '만 원 (١٠٠٠٠)']
        ] },
        { t: 'note', text: 'قبل العدّاد بيتغير شكل الرقم: 하나 ← 한 · 둘 ← 두 · 셋 ← 세 · 넷 ← 네. يعني «حاجة واحدة» = 한 개، و«اتنين أشخاص» = 두 명.' }
      ] },
    { id: 'glossary', title: 'المسرد الكامل', note: 'كل كلمات الحزمة في مكان واحد، مرتّبة بترتيب الهانغول (ㄱ ㄴ ㄷ…)، وقابلة للبحث بالعربي.',
      blocks: [
        { t: 'glossary', auto: true, note: 'الترتيب بترتيب الهانغول. عمود النطق تقريبي بالمصري.' }
      ] }
  );
})();
/* ---- ملاحق (جزء 2) ---- */
(function () {
  'use strict';
  var L = window.VOLTHUB_LANGLAB && window.VOLTHUB_LANGLAB.ko;
  if (!L || L._a2) return;
  L._a2 = 1;

  L.annexes.sections.push(
    { id: 'rules', title: 'خلاصة القواعد', note: 'أهم قواعد الحزمة في صفحة واحدة + ٣ قواعد ذهبية.',
      blocks: [
        { t: 'rules', items: [
          { k: 'ترتيب الجملة', v: 'فاعل + مفعول + فعل. الفعل في الآخر دايمًا.' },
          { k: '입니다 / 이에요', v: 'الجملة الاسمية. 예요 بعد متحرك، 이에요 بعد ساكن.' },
          { k: '은/는', v: 'الموضوع. 은 بعد ساكن، 는 بعد متحرك.' },
          { k: '이/가', v: 'الفاعل الجديد، ومع 있어요/없어요.' },
          { k: '을/를', v: 'المفعول. 을 بعد ساكن، 를 بعد متحرك.' },
          { k: '에', v: 'الوقت والمكان الثابت والاتجاه.' },
          { k: '에서', v: 'مكان حصول الفعل، ومن (المصدر).' },
          { k: '로/으로', v: 'الوسيلة والاتجاه.' },
          { k: '아요/어요', v: 'المضارع المؤدب. 았어요/었어요 للماضي.' },
          { k: '안 / 못', v: '안 = مش عايز/مش بعمل · 못 = مش قادر.' },
          { k: '고 싶어요', v: 'عايز. 고 있어요 = بيعمل دلوقتي.' },
          { k: '(으)세요', v: 'طلب مؤدب.' },
          { k: 'العدّادات', v: '개 · 명 · 시 · 살 · 잔 · 장 — والعدد الأصلي قبلها.' },
          { k: '의', v: 'الملكية، وفي الكلام بتختصر: 저의 ← 제.' }
        ] },
        { t: 'note', text: 'القواعد الذهبية: ١) الفعل في آخر الجملة. ٢) الجزيء بعد الاسم بيحدد شغله. ٣) المؤدب = 입니다/아요 — من غيرهم كلامك بين أصحابك بس.' }
      ] },
    { id: 'drills', title: 'تمارين', note: '١٢ تمرين على الحزمة. حلّ في ورقة الأول، وبعدها افتح الإجابة.',
      blocks: [
        { t: 'qa', items: [
          { q: 'اكتب الهانغول: 가 · 나 · 다 · 라 · 마', a: '가 나 다 라 마 (ga na da ra ma)' },
          { q: 'إيه الفرق بين ㅗ وㅓ؟', a: 'ㅗ = «أو» مقفولة، وㅓ = بين «أ» و«أو».' },
          { q: 'اكتب كلمة «مدرسة» بالهانغول.', a: '학교 (hakgyo)' },
          { q: '«فيه قطة في الأوضة» إزاي؟', a: '방에 고양이가 있어요. (에 للمكان + 이/가 + 있어요)' },
          { q: 'كمّل: 저___ 학생입니다.', a: '저는 — الموضوع بـ 는.' },
          { q: 'حوّل لسؤال: 이거는 책이에요.', a: '이거는 책이에요? (النغمة بتعلى في الآخر)' },
          { q: 'انفي: 고기를 먹어요.', a: '고기를 안 먹어요.' },
          { q: 'ماضي: 영화를 봐요.', a: '영화를 봤어요.' },
          { q: '«بروح المدرسة بالأتوبيس» إزاي؟', a: '학교에 버스로 가요. (에 للاتجاه، 로 للوسيلة)' },
          { q: '«الساعة كام؟» إزاي؟', a: '지금 몇 시예요?' },
          { q: '«قهوة كوبايتين لو سمحت» إزاي؟', a: '커피 두 잔 주세요.' },
          { q: '«بتعلم كوري» إزاي؟', a: '한국어를 공부하고 있어요. (أو 공부해요)' }
        ] }
      ] },
    { id: 'exam', title: 'امتحن نفسك', note: '٢٠ سؤال اختيار من متعدد على الحزمة: هانغول وجزيئات وتصريف ومفردات. كل سؤال ليه تفسير.',
      blocks: [
        { t: 'exam', items: [
          { q: '「ㅇ」 في أول المقطع بتتنطق إيه؟', options: ['ng', 'صامتة', 'h'], a: 1, why: 'في الأول صامتة (아 = a)، وفي الآخر ng.' },
          { q: '「ㅓ」 أقرب صوت لإيه؟', options: ['o', 'بين أ و أو', 'u'], a: 1, why: 'ㅓ مش «o» — دي ㅗ.' },
          { q: 'كام ساكن في الهانغول؟', options: ['١٠', '١٤', '٢٤'], a: 1, why: '١٤ ساكن + ١٠ متحركات = ٢٤ حرف.' },
          { q: 'كام صوت باتشيم بيتنطق في الآخر؟', options: ['٣', '٧', '١٠'], a: 1, why: '٧ أصوات: ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅇ.' },
          { q: '「한국어」 بتتنطق إزاي؟', options: ['هانغوكو', 'هانغوغو', 'هانغو'], a: 1, why: 'الباتشيم ㄱ بينتقل للمقطع اللي بعده ويبقى «غ».' },
          { q: '「감사합니다」 آخرها بتتنطق إيه؟', options: ['ب', 'م', 'ساكتة'], a: 1, why: 'ㅂ قبل ㄴ بتتنطق «م».' },
          { q: '저___ 학생입니다.', options: ['는', '를', '에'], a: 0, why: 'الموضوع بـ 는 (بعد متحرك).' },
          { q: '책___ 있어요.', options: ['이', '를', '에서'], a: 0, why: 'الوجود: 이/가 + 있어요.' },
          { q: '밥___ 먹어요.', options: ['을', '이', '에'], a: 0, why: 'المفعول بـ 을.' },
          { q: '학교___ 공부해요.', options: ['에서', '에', '를'], a: 0, why: 'مكان الفعل → 에서.' },
          { q: '세 시___ 만나요.', options: ['에', '에서', '를'], a: 0, why: 'الوقت → 에.' },
          { q: '버스___ 가요.', options: ['로', '에', '를'], a: 0, why: 'الوسيلة → 로.' },
          { q: '«مش عايز آكل» =', options: ['안 먹어요', '못 먹어요', '없어요'], a: 0, why: 'الرفض بـ 안.' },
          { q: '«مش قادر أروح» =', options: ['못 가요', '안 가요', '없어요'], a: 0, why: 'عدم القدرة بـ 못.' },
          { q: '«عايز أروح كوريا» =', options: ['한국에 가고 싶어요', '한국에 가다 싶어요', '한국에 가요 싶어요'], a: 0, why: 'الجذر + 고 싶어요.' },
          { q: '«بتعلم دلوقتي» =', options: ['공부하고 있어요', '공부해고 있어요', '공부다 있어요'], a: 0, why: 'الجذر + 고 있어요.' },
          { q: 'ماضي «먹다» =', options: ['먹었어요', '먹어요', '먹았어요'], a: 0, why: '먹 + 었어요 = 먹었어요.' },
          { q: 'ماضي «하다» =', options: ['했어요', '핬어요', '해었어요'], a: 0, why: '하다 ← 했어요 (شاذة).' },
          { q: '«٣ كوبايات قهوة» =', options: ['커피 세 잔', '커피 삼 잔', '커피 세 개'], a: 0, why: '잔 عدّاد الكوبايات، والعدد الأصلي.' },
          { q: '«١٨ سنة» =', options: ['열여덟 살', '십팔 살', '열여덟 년'], a: 0, why: 'السن بالأصلي + 살.' }
        ], scale: [
          { range: '١٨-٢٠', text: 'ممتاز — راجع الأخطاء بس.' },
          { range: '١٤-١٧', text: 'جيد — أعد الجزيئات والتصريف اللي غلطت فيهم.' },
          { range: '١٠-١٣', text: 'مقبول — راجع الهانغول والجزيئات يوميًا أسبوع، وبعدها أعد الاختبار.' },
          { range: 'أقل من ١٠', text: 'ابدأ بالهانغول وأول جمل تاني، وبعد ٣ أيام أعد الاختبار.' }
        ] }
      ] },
    { id: 'tips', title: 'نصايح وأخطاء', note: 'اللي بيفرق مش إنك تعرف كل حاجة — إنك متغلطش في الحاجات البسيطة.',
      blocks: [
        { t: 'steps', items: [
          '١٠ دقايق هانغول كتابة كل يوم — الهانغول بتتحفظ بالإيد.',
          '١٠ كلمات جديدة في اليوم كفاية.',
          'قاعدة واحدة في اليوم من تاب الجرامر وتمرينها.',
          'استماع ١٠ دقايق (شادوينج) وإنت بتكرر بصوت عالي.',
          'مرة في الأسبوع: اكتب ٥ جمل عن نفسك بالهانغول.'
        ] },
        { t: 'note', text: '٨ جمل تنفع في أي حوار' },
        { t: 'sentences', items: [
          { fr: '안녕하세요. 저는 [이름]입니다.', ar: 'أهلاً. أنا …' },
          { fr: '저는 [이집트] 사람이에요.', ar: 'أنا من …' },
          { fr: '[한국어]를 공부하고 있어요.', ar: 'بتعلم …' },
          { fr: '[김치]를 좋아해요.', ar: 'بحب …' },
          { fr: '이거 얼마예요?', ar: 'ده بكام؟' },
          { fr: '[역]이 어디예요?', ar: '… فين؟' },
          { fr: '다시 한 번 말해 주세요.', ar: 'تاني لو سمحت.' },
          { fr: '천천히 말해 주세요.', ar: 'اتكلم على مهلك لو سمحت.' }
        ] },
        { t: 'mistakes', items: [
          { wrong: '물이 마셔요.', right: '물을 마셔요.', why: '이/가 للفاعل، و을/를 للمفعول.' },
          { wrong: '학교에 공부해요.', right: '학교에서 공부해요.', why: 'الفعل بيحصل في المكان → 에서.' },
          { wrong: '저는도 학생이에요.', right: '저도 학생이에요.', why: '도 بتحل محل 는.' },
          { wrong: '안 먹을 수 있어요 (قاصد «مش قادر»)', right: '못 먹어요', why: '안 للرفض، و못 لعدم القدرة.' },
          { wrong: '두 명 사람', right: '두 사람 / 사람 두 명', why: 'العدّاد بييجي بعد الاسم أو بدله.' }
        ] }
      ] }
  );
})();
