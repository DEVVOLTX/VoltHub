/* ============================================================
   VoltHub — data/langs-en.js  (عيّنة ٢٢ ديسمبر ٢٠٢٦)
   أول دفعة محتوى حقيقية لتابات اللغة الجديدة.
   بيتحمّل بعد data/data.js، ومش بيلمس أي حاجة موجودة.
   الشكل: window.VOLTHUB_LANGS[code] = { meta, words, sentences, grammar, shadowing }
   ============================================================ */
window.VOLTHUB_LANGS = window.VOLTHUB_LANGS || {};

window.VOLTHUB_LANGS.en = {
  meta: {
    code: 'en',
    name: 'الإنجليزي',
    nameEn: 'English',
    level: 'A2',
    version: '2026-12-22.1',
    tts: { lang: 'en-GB', rate: { word: 0.85, sentence: 0.9, line: 0.9, slow: 0.7 } }
  },

  /* ------------------------------------------------------------
     ١) الكلمات — ٢٠ كلمة
     id · en · ar · pos · ipa · say (نطق عربي مبسّط) · level · topic
     ex{en,ar} · note (الغلطة الشائعة) · spell (اختياري: حروف NATO للتهجّي)
     ------------------------------------------------------------ */
  words: [
    { id: 'borrow', en: 'borrow', ar: 'يستلف', pos: 'فعل', ipa: '/ˈbɒr.əʊ/', say: 'بُورَوْ', level: 'A1', topic: 'المدرسة',
      ex: { en: 'Can I borrow your pen for a minute?', ar: 'ممكن أستلف قلمك دقيقة؟' },
      note: 'borrow = تاخد حاجة وترجّعها. اللي يدّي هو lend. «I borrow you my pen» غلط.',
      spell: 'Bravo · Oscar · Romeo · Romeo · Oscar · Whiskey' },

    { id: 'lend', en: 'lend', ar: 'يُسلّف (يدّي حاجة ترجع)', pos: 'فعل', ipa: '/lend/', say: 'لِينْد', level: 'A1', topic: 'المدرسة',
      ex: { en: 'She lent me her notes before the exam.', ar: 'هي سلّفتني ملخّصاتها قبل الامتحان.' },
      note: 'الترتيب: lend + الشخص + الحاجة (lend me the book). لو عكستها تبقى borrow.' },

    { id: 'advice', en: 'advice', ar: 'نصيحة', pos: 'اسم', ipa: '/ədˈvaɪs/', say: 'أَدْڤَايْس', level: 'A2', topic: 'الحياة اليومية',
      ex: { en: 'He gave me good advice about studying.', ar: 'هو أدّاني نصيحة كويسة عن المذاكرة.' },
      note: 'غير معدودة: مفيش «advices». نقول some advice أو a piece of advice.' },

    { id: 'advise', en: 'advise', ar: 'ينصح', pos: 'فعل', ipa: '/ədˈvaɪz/', say: 'أَدْڤَايْز', level: 'B1', topic: 'الحياة اليومية',
      ex: { en: 'I advise you to start early.', ar: 'أنا بنصحك تبدأ بدري.' },
      note: 'advise فعل بحرف z في النطق، وadvice اسم بحرف s. الفرق حرف واحد وبيتلخبط كتير.' },

    { id: 'comfortable', en: 'comfortable', ar: 'مريح', pos: 'صفة', ipa: '/ˈkʌmf.tə.bəl/', say: 'كَامْفْتَبِل', level: 'A2', topic: 'الوصف',
      ex: { en: 'These shoes are comfortable for walking.', ar: 'الجزم دي مريحة في المشي.' },
      note: 'بتتنطق ٣ مقاطع (كامف-تَ-بِل) مش ٤. «com-for-ta-ble» نطق مكتوب مش حقيقي.' },

    { id: 'clothes', en: 'clothes', ar: 'هدوم', pos: 'اسم', ipa: '/kləʊðz/', say: 'كْلُوذْز', level: 'A1', topic: 'الحياة اليومية',
      ex: { en: 'I need to wash my clothes tonight.', ar: 'محتاج أغسل هدومي الليلة.' },
      note: 'جمع دايمًا (مفيش «a clothe»)، والنطق كلمة واحدة: كلوذز.' },

    { id: 'recipe', en: 'recipe', ar: 'وصفة طبخ', pos: 'اسم', ipa: '/ˈres.ɪ.pi/', say: 'رِيسِبِي', level: 'A2', topic: 'الأكل',
      ex: { en: "My mother's recipe for rice is simple.", ar: 'وصفة أمي للرز بسيطة.' },
      note: 'بتتنطق رِيسِبِي، مش «رِسِيبْت». اللي بتتنطق رِيسِيت هي receipt = إيصال.' },

    { id: 'receipt', en: 'receipt', ar: 'إيصال / فاتورة', pos: 'اسم', ipa: '/rɪˈsiːt/', say: 'رِيسِيت', level: 'A2', topic: 'الشغل والفلوس',
      ex: { en: 'Keep the receipt in case you return it.', ar: 'احتفظ بالإيصال لو حبيت ترجّع الحاجة.' },
      note: 'حرف p مش بيتنطق خالص: رِيسِيت.' },

    { id: 'available', en: 'available', ar: 'متاح / فاضي', pos: 'صفة', ipa: '/əˈveɪ.lə.bəl/', say: 'أَڤَيْلَبِل', level: 'B1', topic: 'الشغل والفلوس',
      ex: { en: 'Is this seat available?', ar: 'الكرسي ده متاح؟' },
      note: 'بتنفع للأشخاص كمان: Are you available tomorrow? = فاضي بكرة؟' },

    { id: 'enough', en: 'enough', ar: 'كفاية', pos: 'صفة / حال', ipa: '/ɪˈnʌf/', say: 'إِنَاف', level: 'A2', topic: 'الحياة اليومية',
      ex: { en: "We don't have enough time.", ar: 'مش عندنا وقت كفاية.' },
      note: 'قبل الاسم وبعد الصفة: enough time · good enough. مش «time enough».' },

    { id: 'although', en: 'although', ar: 'رغم إن', pos: 'حرف ربط', ipa: '/ɔːlˈðəʊ/', say: 'أُولْ ذَوْ', level: 'B1', topic: 'الجرامر',
      ex: { en: 'Although it was raining, we went out.', ar: 'رغم إن الدنيا كانت بتمطر، خرجنا.' },
      note: 'although + جملة كاملة، ومفيش «but» بعديها في نفس الجملة.' },

    { id: 'however', en: 'however', ar: 'لكن / مع ذلك', pos: 'حال', ipa: '/haʊˈev.ə/', say: 'هَاوْ إِيڤَر', level: 'B1', topic: 'الكتابة',
      ex: { en: 'The exam was hard. However, I finished it.', ar: 'الامتحان كان صعب. مع ذلك خلّصته.' },
      note: 'بتفتح جملة جديدة وبعدها فاصلة. بتوصل معنيين زي but بس بشكل رسمي.' },

    { id: 'suggest', en: 'suggest', ar: 'يقترح', pos: 'فعل', ipa: '/səˈdʒest/', say: 'سَجِسْت', level: 'B1', topic: 'الجرامر',
      ex: { en: 'I suggest that we study together.', ar: 'أقترح إننا نذاكر مع بعض.' },
      note: 'suggest + فعل بـing أو that + فاعل. «suggest me» غلط؛ الصح: suggest something to me.' },

    { id: 'explain', en: 'explain', ar: 'يشرح', pos: 'فعل', ipa: '/ɪkˈspleɪn/', say: 'إِكْسْبْلَيْن', level: 'A2', topic: 'المدرسة',
      ex: { en: 'Can you explain this rule again?', ar: 'ممكن تشرح القاعدة دي تاني؟' },
      note: 'explain something to someone. «explain me» غلط.' },

    { id: 'improve', en: 'improve', ar: 'يحسّن / يتحسّن', pos: 'فعل', ipa: '/ɪmˈpruːv/', say: 'إِمْبْرُوڤ', level: 'A2', topic: 'المذاكرة',
      ex: { en: 'Reading every day improves your English.', ar: 'القراءة كل يوم بتحسّن إنجليزيتك.' },
      note: 'بنستخدمها للاتنين: I improve my English / My English is improving.' },

    { id: 'achieve', en: 'achieve', ar: 'يحقّق (هدف)', pos: 'فعل', ipa: '/əˈtʃiːv/', say: 'أَتْشِيڤ', level: 'B1', topic: 'المذاكرة',
      ex: { en: 'She achieved her goal of getting a scholarship.', ar: 'هي حقّقت هدفها إنها تاخد منحة.' },
      note: 'achieve + هدف (goal, result). مش بنقول achieve a test — نقول pass a test.' },

    { id: 'opportunity', en: 'opportunity', ar: 'فرصة', pos: 'اسم', ipa: '/ˌɒp.əˈtjuː.nə.ti/', say: 'أُوبُورْتْيُونِيتِي', level: 'B1', topic: 'الشغل والفلوس',
      ex: { en: 'This is a great opportunity to practise.', ar: 'دي فرصة عظيمة للتمرين.' },
      note: 'opportunity = فرصة تنتهز. possibility = احتمال يحصل. مش نفس الحاجة.' },

    { id: 'schedule', en: 'schedule', ar: 'جدول مواعيد', pos: 'اسم', ipa: '/ˈʃed.juːl/', say: 'شِيدْيُول', level: 'B1', topic: 'المذاكرة',
      ex: { en: 'My study schedule is on the wall.', ar: 'جدول مذاكرتي على الحيطة.' },
      note: 'بريطاني: شِيدْيُول · أمريكاني: سْكِيجُول. الاتنين صح، اختار واحد وثبّت عليه.' },

    { id: 'weather', en: 'weather', ar: 'طقس / جو', pos: 'اسم', ipa: '/ˈweð.ə/', say: 'وِيذَر', level: 'A2', topic: 'الحياة اليومية',
      ex: { en: 'The weather is hot in summer.', ar: 'الجو حر في الصيف.' },
      note: 'weather = الجو · whether = «لو / سواء». نفس النطق تقريبًا وكتابة مختلفة.' },

    { id: 'knowledge', en: 'knowledge', ar: 'معرفة / علم', pos: 'اسم', ipa: '/ˈnɒl.ɪdʒ/', say: 'نُولِدْج', level: 'B1', topic: 'المذاكرة',
      ex: { en: 'He has good knowledge of computers.', ar: 'عنده معرفة كويسة بالكمبيوتر.' },
      note: 'غير معدودة: مفيش «a knowledge». نقول a good knowledge of + مجال.' }
  ],

  /* ------------------------------------------------------------
     ٢) الجمل — ١٠ جمل
     id · en · ar · level · topic · why (إيه اللي بتتدرّب عليه)
     ------------------------------------------------------------ */
  sentences: [
    { id: 's1', en: 'I usually study in the evening because I have school in the morning.', ar: 'أنا عادةً بذاكر بالليل عشان عندي مدرسة الصبح.', level: 'A1', topic: 'يوم عادي', why: 'مضارع بسيط + because. أساس أي كلام عن الروتين.' },
    { id: 's2', en: 'Could you say that again, please?', ar: 'ممكن تقول تاني، لو سمحت؟', level: 'A1', topic: 'الفصل', why: 'طلب مؤدب. could أنعم من can، وplease في الآخر.' },
    { id: 's3', en: "I've been learning English for three years.", ar: 'بذاكر إنجليزي من تلات سنين.', level: 'A2', topic: 'المذاكرة', why: 'present perfect continuous + for. الحاجة اللي بدأت ولسه مستمرة.' },
    { id: 's4', en: "If I finish my homework early, I'll go to the club.", ar: 'لو خلّصت واجبي بدري، هروح النادي.', level: 'A2', topic: 'خطط', why: 'شرط أول: if + مضارع، والنتيجة will. مفيش will بعد if.' },
    { id: 's5', en: 'The film was so boring that I fell asleep.', ar: 'الفيلم كان ممل لدرجة إني نمت.', level: 'A2', topic: 'ترفيه', why: 'so + صفة + that. طريقة قوية للتعبير عن النتيجة.' },
    { id: 's6', en: "I'd rather study at home than in a noisy café.", ar: 'أفضّل أذاكر في البيت عن قهوة زحمة.', level: 'B1', topic: 'تفضيلات', why: "I'd rather + مصدر من غير to، وبعدها than." },
    { id: 's7', en: 'She said she would send the file as soon as she got home.', ar: 'قالت إنها هتبعت الملف أول ما توصل البيت.', level: 'B1', topic: 'الشغل', why: 'كلام منقول (would) + as soon as. لاحظ رجوع الزمن.' },
    { id: 's8', en: 'Although the exam was difficult, most students passed.', ar: 'رغم إن الامتحان كان صعب، معظم الطلبة نجحوا.', level: 'B1', topic: 'المدرسة', why: 'although في أول الجملة + فاصلة. مفيش but بعديها.' },
    { id: 's9', en: 'Had I known about the deadline, I would have applied.', ar: 'لو كنت عرفت بالميعاد، كنت قدّمت.', level: 'B2', topic: 'ندم', why: 'شرط تالت مقلوب (بدون if). مستوى أعلى بس شائع في الامتحانات.' },
    { id: 's10', en: 'The more you practise, the more confident you become.', ar: 'كل ما تتمرن أكتر، تبقى واثق أكتر.', level: 'B2', topic: 'تحفيز', why: 'the more … the more. تركيب بيتكرر في الكلام الطبيعي.' }
  ],

  /* ------------------------------------------------------------
     ٣) الجرامر — ٣ قواعد
     id · level · title · en · summary · formula{aff,neg,q}
     examples[{en,ar}] · mistake{wrong,right,why} · quiz[{q,options,a,why}]
     ------------------------------------------------------------ */
  grammar: [
    {
      id: 'g1', level: 'A1', title: 'المضارع البسيط: الفعل بياخد s', en: 'Present Simple',
      summary: 'بنستخدمه للحاجات المتكررة والحقائق: I study every day. مع he / she / it الفعل بياخد s. النفي والسؤال بـ do/does، والفعل بيرجع لأصله.',
      formula: { aff: 'he / she / it + فعل + s', neg: "doesn't + فعل (من غير s)", q: 'Does + he/she/it + فعل؟' },
      examples: [
        { en: 'She goes to school by bus.', ar: 'هي بتروح المدرسة بالأتوبيس.' },
        { en: "He doesn't like coffee.", ar: 'هو مش بيحب القهوة.' },
        { en: 'Do they study at night?', ar: 'هم بيذاكروا بالليل؟' }
      ],
      mistake: { wrong: 'She go to school every day.', right: 'She goes to school every day.', why: 'he/she/it بياخدوا s في المضارع البسيط. وأول ما تيجي does الفعل بيرجع لأصله.' },
      quiz: [
        { q: 'My brother ___ football every Friday.', options: ['play', 'plays', 'is play'], a: 1, why: 'brother = he، فالفعل بياخد s.' },
        { q: '___ she live in Cairo?', options: ['Do', 'Does', 'Is'], a: 1, why: 'السؤال في المضارع البسيط بـ Does مع she، والفعل يفضل live.' },
        { q: "He ___ eat breakfast.", options: ["don't", "doesn't", "isn't"], a: 1, why: 'he + doesn\'t + فعل أصلي.' }
      ]
    },
    {
      id: 'g2', level: 'A2', title: 'الماضي البسيط: -ed والأفعال الشاذة', en: 'Past Simple',
      summary: 'للحاجة اللي خلصت في وقت معروف: yesterday, last week, in 2020. الأفعال المنتظمة بتاخد -ed، والشاذة بتتغير (go → went). النفي والسؤال بـ did والفعل يفضل أصلي.',
      formula: { aff: 'فعل + ed (أو الشكل الشاذ)', neg: "didn't + فعل أصلي", q: 'Did + فاعل + فعل أصلي؟' },
      examples: [
        { en: 'I watched a film last night.', ar: 'اتفرجت على فيلم امبارح بالليل.' },
        { en: 'She went to Alexandria last summer.', ar: 'هي راحت إسكندرية الصيف اللي فات.' },
        { en: "We didn't finish the project.", ar: 'إحنا ماخلصناش المشروع.' }
      ],
      mistake: { wrong: "I didn't went to school.", right: "I didn't go to school.", why: 'did/didn\'t بياخدوا الفعل الأصلي، مش الماضي. نفس الحكاية في السؤال: Did you go?' },
      quiz: [
        { q: 'They ___ the match yesterday.', options: ['win', 'won', 'winned'], a: 1, why: 'win فعل شاذ: win → won.' },
        { q: '___ you see the message?', options: ['Did', 'Do', 'Were'], a: 0, why: 'ماضي + سؤال = Did + فعل أصلي (see).' },
        { q: 'He ___ call me back.', options: ["didn't", "doesn't", "wasn't"], a: 0, why: 'ماضي منفي: didn\'t + call.' }
      ]
    },
    {
      id: 'g3', level: 'B1', title: 'المضارع التام ضد الماضي البسيط', en: 'Present Perfect vs Past Simple',
      summary: 'المضارع التام (have/has + التصريف التالت) بيربط الماضي بالحاضر: مش مهم امتى، المهم إنه حصل. الماضي البسيط بيقول امتى. عشان كده مع yesterday / last week / in 2019 بنستخدم ماضي بسيط.',
      formula: { aff: 'have / has + التصريف التالت', neg: "haven't / hasn't + التصريف التالت", q: 'Have / Has + فاعل + التصريف التالت؟' },
      examples: [
        { en: "I've lost my keys.", ar: 'أنا ضيّعت مفاتيحي (ولسه ضايعة).' },
        { en: 'I lost my keys yesterday.', ar: 'ضيّعت مفاتيحي امبارح.' },
        { en: 'Have you ever been to Luxor?', ar: 'رحت الأقصر قبل كده؟' }
      ],
      mistake: { wrong: 'I have seen him yesterday.', right: 'I saw him yesterday.', why: 'yesterday وقت معروف وخلص، فالماضي البسيط. المضارع التام مابيتحطش مع وقت منتهي.' },
      quiz: [
        { q: 'She ___ in Cairo since 2019.', options: ['lives', 'has lived', 'lived'], a: 1, why: 'since + نقطة بداية = مضارع تام (has lived).' },
        { q: 'We ___ that film last week.', options: ['have watched', 'watched', 'watch'], a: 1, why: 'last week وقت منتهي، فماضي بسيط.' },
        { q: '___ you finished your homework yet?', options: ['Did', 'Have', 'Do'], a: 1, why: 'yet + مضارع تام = Have you finished?' }
      ]
    }
  ],

  /* ------------------------------------------------------------
     ٤) الشادوينج — مقطعين (نص أصلي مكتوب للمنصة، مفيش حقوق)
     id · level · title · scene · focus · secs · lines[{en,ar}] · tips[]
     ------------------------------------------------------------ */
  shadowing: [
    {
      id: 'sh1', level: 'A2', title: 'أول يوم في مدرسة جديدة', scene: 'بتعرّف بنفسك لزميل في الفصل',
      focus: 'الوصل بين الكلمات (I am → I’m) والوقفة الصح',
      secs: 38,
      lines: [
        { en: "Hi, I'm new here. My name is Amr.", ar: 'أهلًا، أنا جديد هنا. اسمي عمرو.' },
        { en: 'I moved to this school last week.', ar: 'أنا انتقلت للمدرسة دي الأسبوع اللي فات.' },
        { en: 'I live about ten minutes away.', ar: 'أنا ساكن على بعد حوالي عشر دقايق.' },
        { en: 'What subject do you like most?', ar: 'إيه المادة اللي بتحبها أكتر؟' },
        { en: 'I like physics, but maths is hard for me.', ar: 'أنا بحب الفيزياء، بس الرياضة صعبة عليّا.' },
        { en: 'Maybe you can help me with it.', ar: 'ممكن تساعدني فيها.' },
        { en: 'Thanks. See you after the break.', ar: 'شكرًا. أشوفك بعد الفسحة.' }
      ],
      tips: ['اسمع الجملة مرة كاملة قبل ما تحاول تقولها.', 'ركّز على الإيقاع: الكلمات المهمة أعلى، وحروف الجر بتدوب.']
    },
    {
      id: 'sh2', level: 'B1', title: 'مكالمة: حجز موعد في العيادة', scene: 'بتتكلم في التليفون مع سكرتيرة',
      focus: 'نغمة السؤال + نطق الأرقام والتواريخ',
      secs: 46,
      lines: [
        { en: "Good morning. I'd like to book an appointment, please.", ar: 'صباح الخير. عايز أحجز موعد، لو سمحت.' },
        { en: 'Sure. When would you like to come in?', ar: 'أكيد. تحب تيجي إمتى؟' },
        { en: 'Is Thursday afternoon possible?', ar: 'الخميس بعد الضهر ممكن؟' },
        { en: 'We have a slot at half past four.', ar: 'عندنا ميعاد الساعة أربعة ونص.' },
        { en: 'That works for me. My name is Amr Taha.', ar: 'ده ينفع معايا. اسمي عمرو طه.' },
        { en: 'Could you spell your last name, please?', ar: 'ممكن تتهجّى اسم العيلة، لو سمحت؟' },
        { en: "T-A-H-A. And my number is 0101 234 5678.", ar: 'تي-إيه-إتش-إيه. ورقمي ٠١٠١ ٢٣٤ ٥٦٧٨.' },
        { en: 'Perfect. See you on Thursday at four thirty.', ar: 'تمام. نشوفك الخميس الساعة أربعة ونص.' }
      ],
      tips: ['السؤال في الإنجليزي بينزل في الآخر بنغمة طالعة.', 'الأرقام بتتقال مجموعات: 0101 → oh-one-oh-one.']
    }
  ]
};
