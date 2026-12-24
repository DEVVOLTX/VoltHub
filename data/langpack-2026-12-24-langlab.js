/* ============================================================
   VoltHub — حزمة تابات اللغة (٢٤ ديسمبر ٢٠٢٦)
   ------------------------------------------------------------
   المحتوى بتاع التابات الأربعة الجديدة: كلمات · جمل · جرامر · شادوينج.
   الشكل: window.VOLTHUB_LANGLAB[code] = { meta, words, sentences, grammar, shadowing }

   ليه ملف منفصل ومش جوه data.js؟
   - نفس قاعدة باقي حزم اللغة: data.js ملف ٤ ميجا بيتغيّر كل يوم،
     والحزمة دي بتضيف عليه من غير ما تلمسه.
   - أي لغة جديدة = كائن جديد في نفس الملف (أو ملف حزمة لوحدها)
     بنفس الشكل، والواجهة بتشتغل لوحدها من غير كود زيادة.

   كل الكلمات والجمل والنصوص هنا مكتوبة من الأول لـ VoltHub —
   مش منقولة من أي كتاب أو موقع، عشان مفيش حقوق نشر على حد.
   ============================================================ */
window.VOLTHUB_LANGLAB = window.VOLTHUB_LANGLAB || {};

(function () {
  'use strict';
  var LAB = window.VOLTHUB_LANGLAB;
  if (LAB.en) return;

  LAB.en = {
    meta: {
      code: 'en',
      name: 'الإنجليزي',
      nameEn: 'English',
      level: 'A2',
      version: '2026-12-24.1',
      tts: { lang: 'en-GB', rate: { word: 0.85, sentence: 0.9, line: 0.9, slow: 0.7 } },
      note: 'أربع تابات جنب المسار: كلمات بكارت كامل (نطق + معنى + مثال + ملاحظة)، جمل جاهزة، قواعد بمعادلات وتمرين، ونصوص شادوينج بالنطق. الصوت من المتصفح — من غير ملفات ولا مفاتيح.'
    },

    /* مجموعات الكلمات — الترتتيب هنا هو ترتيب الشرائح في التاب */
    wordGroups: [
      { id: 'daily', title: 'التعامل اليومي', note: 'طلب ونصيحة وحاجات البيت — كلمات بتتكرر كل يوم، وأغلبها بيتلخبط في النطق أو في الفعل اللي بيجي معاها.' },
      { id: 'study', title: 'المدرسة والمذاكرة', note: 'الكلمات اللي بتسمعها في الفصل وبتكتبها في الملخّصات — من غير حشو.' },
      { id: 'work', title: 'الشغل والفلوس', note: 'أول حاجة محتاجها في شغل أو تدريب: فاتورة، عقد، خبرة، تفاوض.' },
      { id: 'home', title: 'البيت والأكل والمواصلات', note: 'مطبخ ومواصلات وإيجار — مفردات بتوقف أي محادثة لو ناقصة.' },
      { id: 'tricky', title: 'أزواج بتتلخبط', note: 'كل كلمة هنا ليها توأم بيتلخبط معاها. الفرق مش في المعنى بس — في اللي بيجي بعدها.' }
    ],

    wordsDaily: [
      /* ---------- ١) التعامل اليومي ---------- */
      { id: 'borrow', group: 'daily', en: 'borrow', ar: 'يستلف', pos: 'فعل', ipa: '/ˈbɒr.əʊ/', say: 'بُورَوْ', level: 'A1',
        ex: { en: 'Can I borrow your pen for a minute?', ar: 'ممكن أستلف قلمك دقيقة؟' },
        note: 'borrow = تاخد حاجة وترجّعها. اللي يدّي هو lend. «I borrow you my pen» غلط.',
        spell: 'Bravo · Oscar · Romeo · Romeo · Oscar · Whiskey' },

      { id: 'lend', group: 'daily', en: 'lend', ar: 'يُسلّف (يدّي حاجة ترجع)', pos: 'فعل', ipa: '/lend/', say: 'لِينْد', level: 'A1',
        ex: { en: 'She lent me her notes before the exam.', ar: 'هي سلّفتني ملخّصاتها قبل الامتحان.' },
        note: 'الترتيب: lend + الشخص + الحاجة (lend me the book). لو عكستها تبقى borrow.' },

      { id: 'advice', group: 'daily', en: 'advice', ar: 'نصيحة', pos: 'اسم', ipa: '/ədˈvaɪs/', say: 'أَدْڤَايْس', level: 'A2',
        ex: { en: 'He gave me good advice about studying.', ar: 'هو أدّاني نصيحة كويسة عن المذاكرة.' },
        note: 'غير معدودة: مفيش «advices». نقول some advice أو a piece of advice.' },

      { id: 'advise', group: 'daily', en: 'advise', ar: 'ينصح', pos: 'فعل', ipa: '/ədˈvaɪz/', say: 'أَدْڤَايْز', level: 'B1',
        ex: { en: 'I advise you to start early.', ar: 'أنا بنصحك تبدأ بدري.' },
        note: 'advise فعل بحرف z في النطق، وadvice اسم بحرف s. الفرق حرف واحد وبيتلخبط كتير.' },

      { id: 'enough', group: 'daily', en: 'enough', ar: 'كفاية', pos: 'صفة / حال', ipa: '/ɪˈnʌf/', say: 'إِنَاف', level: 'A2',
        ex: { en: "We don't have enough time.", ar: 'مش عندنا وقت كفاية.' },
        note: 'قبل الاسم وبعد الصفة: enough time · good enough. مش «time enough».' },

      { id: 'although', group: 'daily', en: 'although', ar: 'رغم إن', pos: 'حرف ربط', ipa: '/ɔːlˈðəʊ/', say: 'أُولْ ذَوْ', level: 'B1',
        ex: { en: 'Although it was raining, we went out.', ar: 'رغم إن الدنيا كانت بتمطر، خرجنا.' },
        note: 'although + جملة كاملة، ومفيش but بعديها في نفس الجملة.' },

      { id: 'however', group: 'daily', en: 'however', ar: 'لكن / مع ذلك', pos: 'حال', ipa: '/haʊˈev.ə/', say: 'هَاوْ إِيڤَر', level: 'B1',
        ex: { en: 'The exam was hard. However, I finished it.', ar: 'الامتحان كان صعب. مع ذلك خلّصته.' },
        note: 'بتفتح جملة جديدة وبعدها فاصلة. بتوصل معنيين زي but بس بشكل رسمي.' },

      { id: 'available', group: 'daily', en: 'available', ar: 'متاح / فاضي', pos: 'صفة', ipa: '/əˈveɪ.lə.bəl/', say: 'أَڤَيْلَبِل', level: 'B1',
        ex: { en: 'Is this seat available?', ar: 'الكرسي ده متاح؟' },
        note: 'بتنفع للأشخاص كمان: Are you available tomorrow? = فاضي بكرة؟' },

      { id: 'comfortable', group: 'daily', en: 'comfortable', ar: 'مريح', pos: 'صفة', ipa: '/ˈkʌmf.tə.bəl/', say: 'كَامْفْتَبِل', level: 'A2',
        ex: { en: 'These shoes are comfortable for walking.', ar: 'الجزم دي مريحة في المشي.' },
        note: 'بتتنطق ٣ مقاطع (كامف-تَ-بِل) مش ٤. «com-for-ta-ble» نطق مكتوب مش حقيقي.' },

      { id: 'clothes', group: 'daily', en: 'clothes', ar: 'هدوم', pos: 'اسم', ipa: '/kləʊðz/', say: 'كْلُوذْز', level: 'A1',
        ex: { en: 'I need to wash my clothes tonight.', ar: 'محتاج أغسل هدومي الليلة.' },
        note: 'جمع دايمًا (مفيش «a clothe»)، والنطق كلمة واحدة: كلوذز.' },

      { id: 'recipe', group: 'daily', en: 'recipe', ar: 'وصفة طبخ', pos: 'اسم', ipa: '/ˈres.ɪ.pi/', say: 'رِيسِبِي', level: 'A2',
        ex: { en: "My mother's recipe for rice is simple.", ar: 'وصفة أمي للرز بسيطة.' },
        note: 'بتتنطق رِيسِبِي، مش «رِسِيبْت». اللي بتتنطق رِيسِيت هي receipt = إيصال.' },

      { id: 'receipt', group: 'daily', en: 'receipt', ar: 'إيصال / فاتورة', pos: 'اسم', ipa: '/rɪˈsiːt/', say: 'رِيسِيت', level: 'A2',
        ex: { en: 'Keep the receipt in case you return it.', ar: 'احتفظ بالإيصال لو حبيت ترجّع الحاجة.' },
        note: 'حرف p مش بيتنطق خالص: رِيسِيت.' },

      { id: 'suggest', group: 'daily', en: 'suggest', ar: 'يقترح', pos: 'فعل', ipa: '/səˈdʒest/', say: 'سَجِسْت', level: 'B1',
        ex: { en: 'I suggest that we study together.', ar: 'أقترح إننا نذاكر مع بعض.' },
        note: 'suggest + فعل بـing أو that + فاعل. «suggest me» غلط؛ الصح: suggest something to me.' },

      { id: 'explain', group: 'daily', en: 'explain', ar: 'يشرح', pos: 'فعل', ipa: '/ɪkˈspleɪn/', say: 'إِكْسْبْلَيْن', level: 'A2',
        ex: { en: 'Can you explain this rule again?', ar: 'ممكن تشرح القاعدة دي تاني؟' },
        note: 'explain something to someone. «explain me» غلط.' },

      { id: 'weather', group: 'daily', en: 'weather', ar: 'طقس / جو', pos: 'اسم', ipa: '/ˈweð.ə/', say: 'وِيذَر', level: 'A2',
        ex: { en: 'The weather is hot in summer.', ar: 'الجو حر في الصيف.' },
        note: 'weather = الجو · whether = «لو / سواء». نفس النطق تقريبًا وكتابة مختلفة.' },

      /* ---------- ٢) المدرسة والمذاكرة ---------- */
      { id: 'knowledge', group: 'study', en: 'knowledge', ar: 'معرفة / علم', pos: 'اسم', ipa: '/ˈnɒl.ɪdʒ/', say: 'نُولِدْج', level: 'B1',
        ex: { en: 'He has good knowledge of computers.', ar: 'عنده معرفة كويسة بالكمبيوتر.' },
        note: 'غير معدودة: مفيش «a knowledge». نقول a good knowledge of + مجال.' },

      { id: 'improve', group: 'study', en: 'improve', ar: 'يحسّن / يتحسّن', pos: 'فعل', ipa: '/ɪmˈpruːv/', say: 'إِمْبْرُوڤ', level: 'A2',
        ex: { en: 'Reading every day improves your English.', ar: 'القراءة كل يوم بتحسّن إنجليزيتك.' },
        note: 'بنستخدمها للاتنين: I improve my English / My English is improving.' },

      { id: 'achieve', group: 'study', en: 'achieve', ar: 'يحقّق (هدف)', pos: 'فعل', ipa: '/əˈtʃiːv/', say: 'أَتْشِيڤ', level: 'B1',
        ex: { en: 'She achieved her goal of getting a scholarship.', ar: 'هي حقّقت هدفها إنها تاخد منحة.' },
        note: 'achieve + هدف (goal, result). مش بنقول achieve a test — نقول pass a test.' },

      { id: 'revise', group: 'study', en: 'revise', ar: 'يراجع (قبل امتحان)', pos: 'فعل', ipa: '/rɪˈvaɪz/', say: 'رِڤَايْز', level: 'A2',
        ex: { en: 'I revise my notes before every test.', ar: 'براجع ملخّصاتي قبل كل اختبار.' },
        note: 'في الإنجليزي البريطاني revise = تراجع. الأمريكاني بيقول review أو study.' },

      { id: 'subject', group: 'study', en: 'subject', ar: 'مادة دراسية', pos: 'اسم', ipa: '/ˈsʌb.dʒɪkt/', say: 'سَابْجِكْت', level: 'A1',
        ex: { en: 'Physics is my favourite subject.', ar: 'الفيزياء مادتي المفضّلة.' },
        note: 'النطق سَابْجِكْت مش «سَبْجِكت»، والكلمة كمان بمعنى «موضوع».' },

      { id: 'schedule', group: 'study', en: 'schedule', ar: 'جدول مواعيد', pos: 'اسم', ipa: '/ˈʃed.juːl/', say: 'شِيدْيُول', level: 'B1',
        ex: { en: 'My study schedule is on the wall.', ar: 'جدول مذاكرتي على الحيطة.' },
        note: 'بريطاني: شِيدْيُول · أمريكاني: سْكِيجُول. الاتنين صح، اختار واحد وثبّت عليه.' },

      { id: 'practise', group: 'study', en: 'practise', ar: 'يتمرّن', pos: 'فعل', ipa: '/ˈpræk.tɪs/', say: 'بْرَاكْتِيس', level: 'A2',
        ex: { en: 'I practise speaking for ten minutes a day.', ar: 'بتمرّن على الكلام عشر دقايق في اليوم.' },
        note: 'بريطاني: practise فعل بـs · practice اسم بـc. أمريكاني: practice للاتنين.' },

      { id: 'exam', group: 'study', en: 'exam', ar: 'امتحان', pos: 'اسم', ipa: '/ɪɡˈzæm/', say: 'إِجْزَام', level: 'A1',
        ex: { en: 'The final exam is next week.', ar: 'الامتحان النهائي الأسبوع الجاي.' },
        note: 'بنقول take an exam أو sit an exam. «make an exam» معناها إنك اللي بتحطّ الامتحان.' },

      { id: 'result', group: 'study', en: 'result', ar: 'نتيجة', pos: 'اسم', ipa: '/rɪˈzʌlt/', say: 'رِزَلْت', level: 'A2',
        ex: { en: 'The results come out on Sunday.', ar: 'النتايج تطلع يوم الحد.' },
        note: 'result in = يؤدي لـ · result from = ناتج عن. حرف واحد بيقلب المعنى.' },

      { id: 'attend', group: 'study', en: 'attend', ar: 'يحضر', pos: 'فعل', ipa: '/əˈtend/', say: 'أَتِينْد', level: 'B1',
        ex: { en: 'I attend two classes every day.', ar: 'بحضر حصتين كل يوم.' },
        note: 'attend + الحاجة نفسها (attend a class). «attend to» معناها يهتم بحاجة، مش يحضرها.' },

      { id: 'concentrate', group: 'study', en: 'concentrate', ar: 'يركّز', pos: 'فعل', ipa: '/ˈkɒn.sən.treɪt/', say: 'كُونْسِنْتْرَيْت', level: 'B1',
        ex: { en: "I can't concentrate with the TV on.", ar: 'مش قادر أركّز والتلفزيون شغال.' },
        note: 'concentrate on + حاجة، مش concentrate in.' },

      { id: 'memorise', group: 'study', en: 'memorise', ar: 'يحفظ', pos: 'فعل', ipa: '/ˈmem.ə.raɪz/', say: 'مِيمَرَايْز', level: 'A2',
        ex: { en: 'Do not memorise the answers; understand the rule.', ar: 'متحفظش الإجابات؛ افهم القاعدة.' },
        note: 'memorise (بريطاني) / memorize (أمريكاني) — نفس المعنى، اختار كتابة وثبّت.' },

      { id: 'mistake', group: 'study', en: 'mistake', ar: 'غلطة', pos: 'اسم', ipa: '/mɪˈsteɪk/', say: 'مِسْتَيْك', level: 'A1',
        ex: { en: 'I made two mistakes in the test.', ar: 'عملت غلطتين في الاختبار.' },
        note: 'make a mistake، مش do a mistake.' },

      { id: 'deadline', group: 'study', en: 'deadline', ar: 'آخر ميعاد', pos: 'اسم', ipa: '/ˈded.laɪn/', say: 'دِيدْلَايْن', level: 'B1',
        ex: { en: 'The deadline is Friday at noon.', ar: 'آخر ميعاد الجمعة الضهر.' },
        note: 'meet a deadline = تلحق الميعاد · miss a deadline = تتأخر عنه.' },

      { id: 'summary', group: 'study', en: 'summary', ar: 'ملخّص', pos: 'اسم', ipa: '/ˈsʌm.ər.i/', say: 'سَامَرِي', level: 'A2',
        ex: { en: 'Write a short summary of the lesson.', ar: 'اكتب ملخّص قصير للدرس.' },
        note: 'الجمع summaries (الـy بتبقى ies). والنطق سَامَرِي بثلاث مقاطع.' }
    ],

    /* ---------- ٣) الشغل والفلوس ---------- */
    wordsWork: [
      { id: 'salary', group: 'work', en: 'salary', ar: 'راتب', pos: 'اسم', ipa: '/ˈsæl.ər.i/', say: 'سَالَرِي', level: 'B1',
        ex: { en: 'My salary arrives on the first of the month.', ar: 'راتبي بيوصل أول الشهر.' },
        note: 'salary مبلغ شهري ثابت · wage أجر بالساعة أو باليوم.' },

      { id: 'income', group: 'work', en: 'income', ar: 'دخل', pos: 'اسم', ipa: '/ˈɪn.kʌm/', say: 'إِنْكَم', level: 'B1',
        ex: { en: 'Rent takes half of my income.', ar: 'الإيجار واخد نص دخلي.' },
        note: 'income = أي فلوس داخلة (شغل + استثمار). عكسها expense.' },

      { id: 'expense', group: 'work', en: 'expense', ar: 'مصروف', pos: 'اسم', ipa: '/ɪkˈspens/', say: 'إِكْسْبِينْس', level: 'B1',
        ex: { en: 'Travel is my biggest expense.', ar: 'المواصلات أكبر مصروف عندي.' },
        note: 'expense مصروف واحد · expenses المصاريف كلها. النطق بـs مش بـz.' },

      { id: 'budget', group: 'work', en: 'budget', ar: 'ميزانية', pos: 'اسم', ipa: '/ˈbʌdʒ.ɪt/', say: 'بَاجِت', level: 'B1',
        ex: { en: 'My monthly budget is simple.', ar: 'ميزانيتي الشهرية بسيطة.' },
        note: 'بتنفع فعل كمان: I budget for books every month. والنطق بَاجِت مش «بَدْجِت».' },

      { id: 'afford', group: 'work', en: 'afford', ar: 'يقدر على تكلفة حاجة', pos: 'فعل', ipa: '/əˈfɔːd/', say: 'أَفُورْد', level: 'B1',
        ex: { en: "I can't afford a new laptop this year.", ar: 'مش قادر أجيب لابتوب جديد السنة دي.' },
        note: 'afford + الحاجة نفسها، وبيجي معاها can / can\'t أكتر من أي فعل تاني.' },

      { id: 'invoice', group: 'work', en: 'invoice', ar: 'فاتورة (شغل)', pos: 'اسم', ipa: '/ˈɪn.vɔɪs/', say: 'إِنْڤُويْس', level: 'B1',
        ex: { en: 'Send the invoice before Friday.', ar: 'ابعت الفاتورة قبل الجمعة.' },
        note: 'invoice للشركات والشغل · bill للبيت والمطعم.' },

      { id: 'refund', group: 'work', en: 'refund', ar: 'مبلغ مرتجع', pos: 'اسم', ipa: '/ˈriː.fʌnd/', say: 'رِي فَنْد', level: 'B1',
        ex: { en: 'I asked for a refund.', ar: 'طلبت إن فلوسي ترجع.' },
        note: 'الاسم REfund (الشدة على أول مقطع) · الفعل reFUND (على آخر مقطع).' },

      { id: 'colleague', group: 'work', en: 'colleague', ar: 'زميل شغل', pos: 'اسم', ipa: '/ˈkɒl.iːɡ/', say: 'كُولِيگ', level: 'A2',
        ex: { en: 'My colleague helped me with the report.', ar: 'زميلي في الشغل ساعدني في التقرير.' },
        note: 'colleague زميل شغل · classmate زميل دراسة · mate صاحب. والنطق كُولِيگ (الـue ساكتة).',
        spell: 'Charlie · Oscar · Lima · Lima · Echo · Alpha · Golf · Uniform · Echo' },

      { id: 'manager', group: 'work', en: 'manager', ar: 'مدير', pos: 'اسم', ipa: '/ˈmæn.ɪ.dʒə/', say: 'مَانِجَر', level: 'A2',
        ex: { en: 'My manager approved the plan.', ar: 'مديري وافق على الخطة.' },
        note: 'manager بيدير فريق أو شركة · director أعلى منه عادة.' },

      { id: 'interview', group: 'work', en: 'interview', ar: 'مقابلة', pos: 'اسم', ipa: '/ˈɪn.tə.vjuː/', say: 'إِنْتَڤْيُو', level: 'A2',
        ex: { en: 'I have a job interview on Monday.', ar: 'عندي مقابلة شغل يوم الاثنين.' },
        note: 'job interview للشغل · interview كمان بمعنى لقاء صحفي. الفعل: interview someone.' },

      { id: 'experience', group: 'work', en: 'experience', ar: 'خبرة', pos: 'اسم', ipa: '/ɪkˈspɪə.ri.əns/', say: 'إِكْسْبِيرِيَنْس', level: 'B1',
        ex: { en: 'She has five years of experience.', ar: 'عندها خمس سنين خبرة.' },
        note: 'خبرة الشغل غير معدودة (five years of experience). experiences = تجارب وأحداث.' },

      { id: 'client', group: 'work', en: 'client', ar: 'عميل', pos: 'اسم', ipa: '/ˈklaɪ.ənt/', say: 'كْلَايِنْت', level: 'B1',
        ex: { en: 'The client wants a new design.', ar: 'العميل عايز تصميم جديد.' },
        note: 'client بيشتري خدمة · customer بيشتري منتج من محل.' },

      { id: 'negotiate', group: 'work', en: 'negotiate', ar: 'يتفاوض', pos: 'فعل', ipa: '/nəˈɡəʊ.ʃi.eɪt/', say: 'نِجُوشِيَيْت', level: 'B2',
        ex: { en: 'We negotiated a better price.', ar: 'تفاوضنا على سعر أحسن.' },
        note: 'negotiate + الحاجة (a price) · negotiate with + الشخص.' },

      { id: 'contract', group: 'work', en: 'contract', ar: 'عقد', pos: 'اسم', ipa: '/ˈkɒn.trækt/', say: 'كُونْتْرَاكْت', level: 'B1',
        ex: { en: 'Read the contract before you sign.', ar: 'اقرا العقد قبل ما تمضي.' },
        note: 'الاسم CONtract (شدة على أول مقطع) · الفعل conTRACT (على آخر مقطع).' },

      { id: 'apply', group: 'work', en: 'apply', ar: 'يتقدّم بطلب', pos: 'فعل', ipa: '/əˈplaɪ/', say: 'أَبْلَاي', level: 'A2',
        ex: { en: 'I applied for the job online.', ar: 'قدّمت على الوظيفة أونلاين.' },
        note: 'apply for وظيفة أو منحة · apply to جهة · apply a rule = تطبّق قاعدة.' }
    ],

    /* ---------- ٤) البيت والأكل والمواصلات ---------- */
    wordsHome: [
      { id: 'fridge', group: 'home', en: 'fridge', ar: 'تلاجة', pos: 'اسم', ipa: '/frɪdʒ/', say: 'فْرِيج', level: 'A1',
        ex: { en: 'The milk is in the fridge.', ar: 'اللبن في التلاجة.' },
        note: 'fridge فيها d، وهي اختصار refrigerator — ومفيش «frige».' },

      { id: 'oven', group: 'home', en: 'oven', ar: 'فرن', pos: 'اسم', ipa: '/ˈʌv.ən/', say: 'أَڤِن', level: 'A2',
        ex: { en: 'Put the bread in the oven for ten minutes.', ar: 'حط العيش في الفرن عشر دقايق.' },
        note: 'oven الفرن نفسه · stove البوتاجاز كله بالعيون.' },

      { id: 'sink', group: 'home', en: 'sink', ar: 'حوض المطبخ', pos: 'اسم', ipa: '/sɪŋk/', say: 'سِينْك', level: 'A2',
        ex: { en: 'The dishes are in the sink.', ar: 'المواعين في الحوض.' },
        note: 'sink كمان فعل بمعنى «يغرق» — نفس الكتابة والنطق، والمعنى من الجملة.' },

      { id: 'rent', group: 'home', en: 'rent', ar: 'إيجار', pos: 'اسم / فعل', ipa: '/rent/', say: 'رِينْت', level: 'A2',
        ex: { en: 'The rent is due on the first.', ar: 'الإيجار مستحق أول الشهر.' },
        note: 'اسم وفعل: I rent a flat · I pay rent. مفيش «rental money».' },

      { id: 'neighbour', group: 'home', en: 'neighbour', ar: 'جار', pos: 'اسم', ipa: '/ˈneɪ.bə/', say: 'نَيْبَر', level: 'A2',
        ex: { en: 'My neighbour is very quiet.', ar: 'جاري هادي جدًا.' },
        note: 'أمريكاني neighbor (من غير u). الجمع neighbours — والـgh مش بتتنطق.' },

      { id: 'commute', group: 'home', en: 'commute', ar: 'مشوار الشغل اليومي', pos: 'فعل / اسم', ipa: '/kəˈmjuːt/', say: 'كَمْيُوت', level: 'B1',
        ex: { en: 'I commute by bus every morning.', ar: 'بروح الشغل بالأتوبيس كل صباح.' },
        note: 'commute = رحلة الشغل اليومية بس، مش أي سفر. السفر trip أو travel.' },

      { id: 'traffic', group: 'home', en: 'traffic', ar: 'زحمة / مرور', pos: 'اسم', ipa: '/ˈtræf.ɪk/', say: 'تْرَافِك', level: 'A2',
        ex: { en: 'The traffic was terrible this morning.', ar: 'الزحمة كانت بشعة الصبح.' },
        note: 'غير معدودة: heavy traffic أو a lot of traffic. مفيش «a traffic».' },

      { id: 'platform', group: 'home', en: 'platform', ar: 'رصيف المحطة', pos: 'اسم', ipa: '/ˈplæt.fɔːm/', say: 'بْلَاتْفُوم', level: 'A2',
        ex: { en: 'The train leaves from platform three.', ar: 'القطر بيقوم من رصيف تلاتة.' },
        note: 'platform رصيف القطر، وبرضه بمعنى «منصة» أونلاين — نفس الكلمة.' },

      { id: 'fare', group: 'home', en: 'fare', ar: 'أجرة المواصلات', pos: 'اسم', ipa: '/feə/', say: 'فِير', level: 'B1',
        ex: { en: 'The bus fare went up again.', ar: 'أجرة الأتوبيس غليت تاني.' },
        note: 'fare لسعر المواصلات · ticket التذكرة نفسها · fair عدل أو معرض.' },

      { id: 'ingredients', group: 'home', en: 'ingredients', ar: 'المكوّنات', pos: 'اسم', ipa: '/ɪnˈɡriː.di.ənts/', say: 'إِنْجْرِيدِيَنْتْس', level: 'A2',
        ex: { en: 'Check the ingredients before you buy it.', ar: 'بص على المكوّنات قبل ما تشتريه.' },
        note: 'في الوصفات بتيجي جمع دايمًا: ingredients. المفرد ingredient نادر في الكلام.' },

      { id: 'boil', group: 'home', en: 'boil', ar: 'يغلي / يسلق', pos: 'فعل', ipa: '/bɔɪl/', say: 'بُويْل', level: 'A2',
        ex: { en: 'Boil the eggs for eight minutes.', ar: 'اسلق البيض تمن دقايق.' },
        note: 'boil في مية · fry في زيت · bake في الفرن. تلات أفعال مش كلهم «يطبخ».' },

      { id: 'leftovers', group: 'home', en: 'leftovers', ar: 'بواقي الأكل', pos: 'اسم', ipa: '/ˈleft.əʊ.vəz/', say: 'لِفْتَوْڤَرْز', level: 'B1',
        ex: { en: 'We ate the leftovers for lunch.', ar: 'أكلنا بواقي الأكل في الغدا.' },
        note: 'جمع دايمًا في المعنى ده، ومفيش «a leftover» في الكلام العادي.' },

      { id: 'tap', group: 'home', en: 'tap', ar: 'حنفية', pos: 'اسم', ipa: '/tæp/', say: 'تَاب', level: 'A1',
        ex: { en: 'The tap is dripping.', ar: 'الحنفية بتنقّط.' },
        note: 'بريطاني tap · أمريكاني faucet. والنطق تَاب مش «طَب».' },

      { id: 'laundry', group: 'home', en: 'laundry', ar: 'غسيل', pos: 'اسم', ipa: '/ˈlɔːn.dri/', say: 'لُونْدْرِي', level: 'A2',
        ex: { en: 'I do the laundry on Fridays.', ar: 'بغسل الهدوم يوم الجمعة.' },
        note: 'do the laundry، مش «make the laundry».' },

      { id: 'move', group: 'home', en: 'move', ar: 'ينقل / يتحرك', pos: 'فعل', ipa: '/muːv/', say: 'مُوڤ', level: 'A1',
        ex: { en: 'We moved to a new flat last month.', ar: 'انتقلنا لشقة جديدة الشهر اللي فات.' },
        note: 'move house = تنقل بيت · move in / move out = تدخل أو تخرج السكن.' }
    ],

    /* ---------- ٥) أزواج بتتلخبط ---------- */
    wordsTricky: [
      { id: 'say', group: 'tricky', en: 'say', ar: 'يقول', pos: 'فعل', ipa: '/seɪ/', say: 'سَيْ', level: 'A1',
        ex: { en: 'She said she was tired.', ar: 'هي قالت إنها كانت تعبانة.' },
        note: 'say + الكلام نفسه (say something) · tell + الشخص (tell me).' },

      { id: 'tell', group: 'tricky', en: 'tell', ar: 'يقول لشخص / يحكي', pos: 'فعل', ipa: '/tel/', say: 'تِيل', level: 'A1',
        ex: { en: 'Tell me what happened.', ar: 'قولّي إيه اللي حصل.' },
        note: 'tell + الشخص على طول. «tell to me» غلط.' },

      { id: 'do', group: 'tricky', en: 'do', ar: 'يعمل (واجب/شغل)', pos: 'فعل', ipa: '/duː/', say: 'دُو', level: 'A1',
        ex: { en: 'I do my homework after school.' , ar: 'بعمل واجبي بعد المدرسة.' },
        note: 'do للواجبات والشغل الروتيني: do homework, do the dishes.' },

      { id: 'make', group: 'tricky', en: 'make', ar: 'يعمل / يصنع (حاجة بتطلع)', pos: 'فعل', ipa: '/meɪk/', say: 'مَيْك', level: 'A1',
        ex: { en: 'She made a cake for my birthday.', ar: 'هي عملت تورتة لعيد ميلادي.' },
        note: 'make لما الحاجة بتطلع: make a cake, make a plan, make a mistake. مش do.' },

      { id: 'fun', group: 'tricky', en: 'fun', ar: 'متعة / ممتع', pos: 'اسم / صفة', ipa: '/fʌn/', say: 'فَان', level: 'A2',
        ex: { en: 'The trip was fun.', ar: 'الرحلة كانت ممتعة.' },
        note: 'fun = ممتع · funny = مضحك. «a fun film» مش كوميدي، «a funny film» كوميدي.' },

      { id: 'funny', group: 'tricky', en: 'funny', ar: 'مضحك', pos: 'صفة', ipa: '/ˈfʌn.i/', say: 'فَانِي', level: 'A2',
        ex: { en: 'He told a funny story.', ar: 'هو حكى قصة مضحكة.' },
        note: 'funny كمان بمعنى «غريب» في جملة زي: That\'s funny, the door was locked.' },

      { id: 'learn', group: 'tricky', en: 'learn', ar: 'يتعلّم', pos: 'فعل', ipa: '/lɜːn/', say: 'لِين', level: 'A1',
        ex: { en: "I'm learning English.", ar: 'بتعلّم إنجليزي.' },
        note: 'learn = أنت اللي بتتعلّم · teach = أنت اللي بتعلّم حد.' },

      { id: 'teach', group: 'tricky', en: 'teach', ar: 'يعلّم', pos: 'فعل', ipa: '/tiːtʃ/', say: 'تِيتْش', level: 'A1',
        ex: { en: 'She teaches maths.', ar: 'هي بتدرّس رياضة.' },
        note: 'teach + الشخص + الحاجة: teach me English. والماضي taught (توت).' },

      { id: 'hear', group: 'tricky', en: 'hear', ar: 'يسمع', pos: 'فعل', ipa: '/hɪə/', say: 'هِير', level: 'A1',
        ex: { en: 'I can hear the rain.', ar: 'سامع المطرة.' },
        note: 'hear غير إرادي — الصوت بيوصلك. listen إرادي وبتركيز.' },

      { id: 'listen', group: 'tricky', en: 'listen', ar: 'ينصت', pos: 'فعل', ipa: '/ˈlɪs.ən/', say: 'لِيسِن', level: 'A1',
        ex: { en: 'Listen to this song.', ar: 'اسمع الأغنية دي.' },
        note: 'listen to + الحاجة، الـto مش اختيارية.' },

      { id: 'bring', group: 'tricky', en: 'bring', ar: 'يجيب (ناحية المتكلم)', pos: 'فعل', ipa: '/brɪŋ/', say: 'بْرِينْج', level: 'A1',
        ex: { en: 'Bring your book tomorrow.', ar: 'هات كتابك بكرة.' },
        note: 'bring = جاي ناحيتي بحاجة · take = واخد حاجة بعيد عني.' },

      { id: 'take', group: 'tricky', en: 'take', ar: 'ياخد (بعيد)', pos: 'فعل', ipa: '/teɪk/', say: 'تَيْك', level: 'A1',
        ex: { en: 'Take an umbrella with you.', ar: 'خد شمسية معاك.' },
        note: 'take مع البعيد · bring مع القريب. والماضي took (تُوك).' },

      { id: 'hope', group: 'tricky', en: 'hope', ar: 'يتمنّى (ممكن)', pos: 'فعل', ipa: '/həʊp/', say: 'هُوب', level: 'A2',
        ex: { en: 'I hope you feel better.', ar: 'أتمنى تكون أحسن.' },
        note: 'hope للممكن: I hope it rains. مش بنقول I hope I were rich.' },

      { id: 'wish', group: 'tricky', en: 'wish', ar: 'يتمنّى (بعيد/مستحيل)', pos: 'فعل', ipa: '/wɪʃ/', say: 'وِيش', level: 'B1',
        ex: { en: 'I wish I had more time.', ar: 'ياريت كان عندي وقت أكتر.' },
        note: 'wish + ماضي: I wish I knew — أمنية مش واقع. ومع hope بنستخدم المضارع.' },

      { id: 'actually', group: 'tricky', en: 'actually', ar: 'في الحقيقة', pos: 'حال', ipa: '/ˈæk.tʃu.ə.li/', say: 'أَكْتْشُوَلِي', level: 'B1',
        ex: { en: "Actually, I don't agree.", ar: 'في الحقيقة، أنا مش موافق.' },
        note: 'actually = في الحقيقة · currently = حاليًا. «actually» مش معناها «حاليًا».' }
    ],

    /* ============================================================
       ٢) الجمل — ٣٦ جملة
       id · en · ar · level · topic · why (إيه اللي بتتدرّب عليه)
       ============================================================ */
    sentences: [
      { id: 's1', en: 'I usually study in the evening because I have school in the morning.', ar: 'أنا عادةً بذاكر بالليل عشان عندي مدرسة الصبح.', level: 'A1', topic: 'يوم عادي', why: 'مضارع بسيط + because. أساس أي كلام عن الروتين.' },
      { id: 's2', en: 'Could you say that again, please?', ar: 'ممكن تقول تاني، لو سمحت؟', level: 'A1', topic: 'في الفصل', why: 'طلب مؤدب. could أنعم من can، وplease في الآخر.' },
      { id: 's3', en: "I've been learning English for three years.", ar: 'بذاكر إنجليزي من تلات سنين.', level: 'A2', topic: 'المذاكرة', why: 'present perfect continuous + for. حاجة بدأت ولسه مستمرة.' },
      { id: 's4', en: "If I finish my homework early, I'll go to the club.", ar: 'لو خلّصت واجبي بدري، هروح النادي.', level: 'A2', topic: 'خطط', why: 'شرط أول: if + مضارع، والنتيجة will. مفيش will بعد if.' },
      { id: 's5', en: 'The film was so boring that I fell asleep.', ar: 'الفيلم كان ممل لدرجة إني نمت.', level: 'A2', topic: 'ترفيه', why: 'so + صفة + that. طريقة قوية للتعبير عن النتيجة.' },
      { id: 's6', en: "I'd rather study at home than in a noisy café.", ar: 'أفضّل أذاكر في البيت عن قهوة زحمة.', level: 'B1', topic: 'تفضيلات', why: "I'd rather + مصدر من غير to، وبعدها than." },
      { id: 's7', en: 'She said she would send the file as soon as she got home.', ar: 'قالت إنها هتبعت الملف أول ما توصل البيت.', level: 'B1', topic: 'الشغل', why: 'كلام منقول (would) + as soon as. لاحظ رجوع الزمن.' },
      { id: 's8', en: 'Although the exam was difficult, most students passed.', ar: 'رغم إن الامتحان كان صعب، معظم الطلبة نجحوا.', level: 'B1', topic: 'المدرسة', why: 'although في أول الجملة + فاصلة. مفيش but بعديها.' },
      { id: 's9', en: 'Had I known about the deadline, I would have applied.', ar: 'لو كنت عرفت بالميعاد، كنت قدّمت.', level: 'B2', topic: 'ندم', why: 'شرط تالت مقلوب (بدون if). مستوى أعلى بس شائع في الامتحانات.' },
      { id: 's10', en: 'The more you practise, the more confident you become.', ar: 'كل ما تتمرن أكتر، تبقى واثق أكتر.', level: 'B2', topic: 'تحفيز', why: 'the more … the more. تركيب بيتكرر في الكلام الطبيعي.' },

      { id: 's11', en: 'Can I borrow your charger until the end of the lesson?', ar: 'ممكن أستلف الشاحن بتاعك لآخر الحصة؟', level: 'A1', topic: 'في الفصل', why: 'borrow + الحاجة. لو أنت اللي بتدّي، تبقى lend.' },
      { id: 's12', en: 'There are two banks near the station.', ar: 'في بنكين قريبين من المحطة.', level: 'A1', topic: 'في المدينة', why: 'There are + جمع. مع المفرد: There is.' },
      { id: 's13', en: 'How long does it take to get to the airport?', ar: 'بياخد قد إيه للوصول للمطار؟', level: 'A2', topic: 'مواصلات', why: 'How long does it take + to. السؤال اللي بيتكرر في كل سفر.' },
      { id: 's14', en: "I'm looking for a room with a desk and good light.", ar: 'بدوّر على أوضة فيها مكتب ونور كويس.', level: 'A2', topic: 'سكن', why: 'look for = تدوّر على حاجة. الفعل مستمر لأن البحث لسه شغال.' },
      { id: 's15', en: "We'd better leave now, or we'll miss the bus.", ar: 'أحسن نمشي دلوقتي، وإلا هيفوتنا الأتوبيس.', level: 'B1', topic: 'مواعيد', why: "had better + مصدر من غير to. نصيحة قوية، أقرب من should." },
      { id: 's16', en: 'I have been waiting for the results since Monday.', ar: 'مستني النتايج من يوم الاثنين.', level: 'B1', topic: 'المدرسة', why: 'since + نقطة بداية مع المضارع التام المستمر.' },
      { id: 's17', en: 'Would you mind opening the window a little?', ar: 'تمانع تفتح الشباك شوية؟', level: 'B1', topic: 'طلب', why: 'Would you mind + ing. أرقى طريقة للطلب.' },
      { id: 's18', en: 'The shop was closed, so we had to come back the next day.', ar: 'المحل كان مقفول، فاضطرينا نرجع اليوم اللي بعده.', level: 'A2', topic: 'تسوّق', why: 'had to = اضطرّ. وماضي have to بيتحول لـhad to.' },
      { id: 's19', en: "It's the first time I've seen this kind of design.", ar: 'دي أول مرة أشوف التصميم ده.', level: 'B1', topic: 'تجارب', why: "It's the first time + present perfect. مش ماضي." },
      { id: 's20', en: 'By the time we arrived, the film had already started.', ar: 'لما وصلنا، الفيلم كان بدأ خلاص.', level: 'B2', topic: 'ترفيه', why: 'past perfect للأسبق: حاجة حصلت قبل حاجة في الماضي.' },

      { id: 's21', en: 'Could you send me the invoice by Thursday?', ar: 'ممكن تبعتلي الفاتورة قبل الخميس؟', level: 'A2', topic: 'الشغل', why: 'could + فعل + الشخص. طلب مهني محترم.' },
      { id: 's22', en: 'I am writing to ask about the training programme.', ar: 'بكتب أسأل عن برنامج التدريب.', level: 'B1', topic: 'إيميل', why: 'I am writing to… بداية إيميل رسمي قصيرة ومباشرة.' },
      { id: 's23', en: 'Please find the report attached to this message.', ar: 'تقرير مرفق مع الرسالة دي.', level: 'B1', topic: 'إيميل', why: 'صيغة ثابتة في الإيميلات الرسمية. مفيش «I attach you».' },
      { id: 's24', en: 'We are looking for someone with two years of experience.', ar: 'بدوّر على حد عنده سنتين خبرة.', level: 'B1', topic: 'شغل', why: 'looking for + مواصفات. الخبرة غير معدودة، فمفيش an experience.' },
      { id: 's25', en: 'If the price is too high, we will need to negotiate.', ar: 'لو السعر عالي أوي، هنحتاج نتفاوض.', level: 'B1', topic: 'شغل', why: 'شرط أول في سياق شغل + need to.' },
      { id: 's26', en: 'I would rather not discuss the salary today.', ar: 'أفضّل مناقشش الراتب النهاردة.', level: 'B2', topic: 'شغل', why: "would rather not + مصدر. رفض مؤدب من غير no مباشرة." },
      { id: 's27', en: 'The meeting has been moved to nine thirty.', ar: 'الاجتماع اتأجل لتسعة ونص.', level: 'B1', topic: 'شغل', why: 'مبني للمجهول في المضارع التام: has been moved.' },
      { id: 's28', en: 'Let me know if anything changes.', ar: 'قولّي لو حاجة اتغيرت.', level: 'A2', topic: 'شغل', why: 'let me know = بلّغني. تعبير بيتقال كل يوم في الشغل.' },

      { id: 's29', en: 'The flat is small, but the rent is fair.', ar: 'الشقة صغيرة، بس الإيجار معقول.', level: 'A2', topic: 'سكن', why: 'fair هنا = معقول، مش «عدل». السياق بيحدد المعنى.' },
      { id: 's30', en: "There isn't enough milk for breakfast.", ar: 'مفيش لبن كفاية للفطار.', level: 'A1', topic: 'البيت', why: 'enough + اسم غير معدود. مع الجمع: enough eggs.' },
      { id: 's31', en: 'I left the keys on the kitchen table.', ar: 'سِبت المفاتيح على ترابيزة المطبخ.', level: 'A1', topic: 'البيت', why: 'left = ساب أو نسي في مكان. ماضي leave.' },
      { id: 's32', en: 'Could you pick me up from the station at six?', ar: 'ممكن تعدّي عليّا المحطة الساعة ستة؟', level: 'A2', topic: 'مواصلات', why: 'pick someone up = تعدّي على حد بالعربية.' },
      { id: 's33', en: 'I have never tried this kind of food before.', ar: 'عمري ما جربت الأكل ده قبل كده.', level: 'A2', topic: 'أكل', why: 'never + present perfect للتجارب. مفيش ماضي مع never.' },
      { id: 's34', en: 'She is much better at speaking than she thinks.', ar: 'هي في الكلام أحسن بكتير مما هي فاكرة.', level: 'B1', topic: 'تقييم', why: 'much + comparative، وthan للمقارنة.' },
      { id: 's35', en: 'Unless you book early, the tickets will be expensive.', ar: 'إلا لو حجزت بدري، التذاكر هتبقى غالية.', level: 'B2', topic: 'سفر', why: 'unless = if not. ومفيش not بعدها.' },
      { id: 's36', en: 'I am not sure I understood the last part.', ar: 'مش متأكد إني فهمت الجزء الأخير.', level: 'A2', topic: 'في الفصل', why: 'I am not sure + جملة كاملة. أسلوب مهذب للاعتراض.' }
    ],

    /* ============================================================
       ٣) الجرامر — ٧ قواعد
       id · level · title · en · summary · formula{aff,neg,q}
       examples[{en,ar}] · mistake{wrong,right,why} · quiz[{q,options,a,why}]
       ============================================================ */
    grammar: [
      {
        id: 'g1', level: 'A1', title: 'المضارع البسيط: الفعل بياخد s', en: 'Present Simple',
        summary: 'بنستخدمه للحاجات المتكررة والحقائق: I study every day. مع he / she / it الفعل بياخد s. النفي والسؤال بـ do / does، والفعل بيرجع لأصله.',
        formula: { aff: 'he / she / it + فعل + s', neg: "doesn't + فعل (من غير s)", q: 'Does + he / she / it + فعل؟' },
        examples: [
          { en: 'She goes to school by bus.', ar: 'هي بتروح المدرسة بالأتوبيس.' },
          { en: "He doesn't like coffee.", ar: 'هو مش بيحب القهوة.' },
          { en: 'Do they study at night?', ar: 'هم بيذاكروا بالليل؟' }
        ],
        mistake: { wrong: 'She go to school every day.', right: 'She goes to school every day.', why: 'he / she / it بياخدوا s في المضارع البسيط. وأول ما تيجي does الفعل بيرجع لأصله.' },
        quiz: [
          { q: 'My brother ___ football every Friday.', options: ['play', 'plays', 'is play'], a: 1, why: 'brother = he، فالفعل بياخد s.' },
          { q: '___ she live in Cairo?', options: ['Do', 'Does', 'Is'], a: 1, why: 'السؤال في المضارع البسيط بـDoes مع she، والفعل يفضل live.' },
          { q: "He ___ eat breakfast.", options: ["don't", "doesn't", "isn't"], a: 1, why: "he + doesn't + فعل أصلي." }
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
        mistake: { wrong: "I didn't went to school.", right: "I didn't go to school.", why: "did / didn't بياخدوا الفعل الأصلي، مش الماضي. نفس الحكاية في السؤال: Did you go?" },
        quiz: [
          { q: 'They ___ the match yesterday.', options: ['win', 'won', 'winned'], a: 1, why: 'win فعل شاذ: win → won.' },
          { q: '___ you see the message?', options: ['Did', 'Do', 'Were'], a: 0, why: 'ماضي + سؤال = Did + فعل أصلي (see).' },
          { q: 'He ___ call me back.', options: ["didn't", "doesn't", "wasn't"], a: 0, why: "ماضي منفي: didn't + call." }
        ]
      },
      {
        id: 'g3', level: 'B1', title: 'المضارع التام ضد الماضي البسيط', en: 'Present Perfect vs Past Simple',
        summary: 'المضارع التام (have / has + التصريف التالت) بيربط الماضي بالحاضر: مش مهم امتى، المهم إنه حصل. الماضي البسيط بيقول امتى. عشان كده مع yesterday / last week / in 2019 بنستخدم ماضي بسيط.',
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
      },
      {
        id: 'g4', level: 'A2', title: 'الشرط الأول: if + مضارع، والنتيجة will', en: 'First Conditional',
        summary: 'للحاجة اللي ممكن تحصل فعلًا في المستقبل: If I study, I will pass. الشرط بعد if بيفضل مضارع بسيط، والنتيجة بـwill. مفيش will في الجزء اللي بعد if.',
        formula: { aff: 'If + مضارع، will + مصدر', neg: "If + مضارع، won't + مصدر", q: 'Will + فاعل + مصدر + if + مضارع؟' },
        examples: [
          { en: 'If it rains, we will stay at home.', ar: 'لو الدنيا أمطرت، هنقعد في البيت.' },
          { en: "If you don't hurry, you'll miss the train.", ar: 'لو مااستعجلتش، هيفوتك القطر.' },
          { en: 'Will you come if I call you?', ar: 'هتيجي لو كلمتك؟' }
        ],
        mistake: { wrong: 'If I will study, I will pass.', right: 'If I study, I will pass.', why: 'الجزء اللي بعد if بيفضل مضارع بسيط. will بتتحط في النتيجة بس.' },
        quiz: [
          { q: 'If you ___ early, we will start without you.', options: ['will arrive', "don't arrive", "won't arrive"], a: 1, why: 'بعد if مضارع بسيط منفي: don\'t arrive.' },
          { q: 'She ___ pass if she practises.', options: ['will', 'is', 'does'], a: 0, why: 'النتيجة بـwill + مصدر.' },
          { q: 'If we leave now, ___ the bus?', options: ['we catch', 'we will catch', 'we caught'], a: 1, why: 'النتيجة will + مصدر.' }
        ]
      },
      {
        id: 'g5', level: 'A2', title: 'much / many و many / a lot of', en: 'Countable & Uncountable',
        summary: 'الاسم المعدود بيتعد (book → books) وبياخد many. غير المعدود مابيتعدش (water, advice, money) وبياخد much. في الكلام العادي a lot of أسهل وبتنفع للاتنين.',
        formula: { aff: 'many + جمع معدود · much + غير معدود', neg: "not many · not much", q: 'How many + جمع؟ · How much + غير معدود؟' },
        examples: [
          { en: 'How many books do you have?', ar: 'عندك كام كتاب؟' },
          { en: "I don't have much time.", ar: 'مش عندي وقت كتير.' },
          { en: 'She gave me a lot of advice.', ar: 'هي أدّتني نصائح كتير.' }
        ],
        mistake: { wrong: 'I have many informations.', right: 'I have a lot of information.', why: 'information غير معدودة: مفيش informations ومفيش many. بنقول a lot of أو much.' },
        quiz: [
          { q: 'How ___ money do you need?', options: ['many', 'much', 'few'], a: 1, why: 'money غير معدودة → much.' },
          { q: 'There are ___ students in the hall.', options: ['much', 'many', 'a much'], a: 1, why: 'students جمع معدود → many.' },
          { q: 'I need ___ help with this exercise.', options: ['many', 'some', 'a few'], a: 1, why: 'help غير معدودة → some (أو a lot of).' }
        ]
      },
      {
        id: 'g6', level: 'A2', title: 'المقارنة والتفضيل', en: 'Comparatives & Superlatives',
        summary: 'الصفة القصيرة بتاخد -er و-the -est (fast → faster → the fastest). الصفة الطويلة بتاخد more / the most (useful → more useful). وبعضها شاذ: good → better → the best.',
        formula: { aff: 'A + صفة-er / more صفة + than + B', neg: "not as + صفة + as", q: 'Which is + the -est / the most + صفة؟' },
        examples: [
          { en: 'This room is bigger than mine.', ar: 'الأوضة دي أكبر من أوضتي.' },
          { en: 'English is more useful for my work.', ar: 'الإنجليزي أفيد لشغلي.' },
          { en: 'That was the best lesson this month.', ar: 'كان أحسن درس الشهر ده.' }
        ],
        mistake: { wrong: 'She is more taller than me.', right: 'She is taller than me.', why: 'الصفة القصيرة بتاخد -er لوحدها. more معاها زيادة، مينفعش الاتنين.' },
        quiz: [
          { q: 'This test is ___ than the last one.', options: ['difficult', 'more difficult', 'most difficult'], a: 1, why: 'صفة طويلة → more difficult + than.' },
          { q: 'He is the ___ player in the team.', options: ['best', 'better', 'good'], a: 0, why: 'تفضيل شاذ: good → the best.' },
          { q: 'My bag is not as ___ as yours.', options: ['heavy', 'heavier', 'heaviest'], a: 0, why: 'not as + صفة أصلية + as.' }
        ]
      },
      {
        id: 'g7', level: 'B1', title: 'الكلام المنقول: said و told', en: 'Reported Speech',
        summary: 'لما تنقل كلام حد، الزمن بيرجع خطوة: "I am tired" → She said she was tired. say بتاخد الكلام على طول، وtell بتاخد الشخص الأول (told me).',
        formula: { aff: 'said (that) + جملة · told + شخص + جملة', neg: 'said (that) + not / didn\'t', q: 'asked + if / whether + جملة' },
        examples: [
          { en: 'He said he was busy.', ar: 'قال إنه كان مشغول.' },
          { en: 'She told me she would call later.', ar: 'قالتلي إنها هتكلمني بعدين.' },
          { en: 'They asked if I was ready.', ar: 'سألوني إذا كنت جاهز.' }
        ],
        mistake: { wrong: 'She said me she was late.', right: 'She told me she was late.', why: 'said مابتاخدش الشخص على طول. مع الشخص بنستخدم told.' },
        quiz: [
          { q: 'He ___ me he was tired.', options: ['said', 'told', 'say'], a: 1, why: 'told + شخص + جملة.' },
          { q: 'She said she ___ come later.', options: ['will', 'would', 'is'], a: 1, why: 'will بترجع لـwould في الكلام المنقول.' },
          { q: 'They asked ___ I had finished.', options: ['that', 'if', 'what'], a: 1, why: 'السؤال المنقول بـif أو whether.' }
        ]
      }
    ],

    /* ============================================================
       ٤) الشادوينج — ٦ نصوص قصيرة
       id · level · title · scene · focus · secs · lines[{en,ar}] · tips[]
       ============================================================ */
    shadowing: [
      {
        id: 'sh1', level: 'A2', title: 'أول يوم في مدرسة جديدة', scene: 'بتعرّف بنفسك لزميل في الفصل',
        focus: 'الوصل بين الكلمات (I am → I’m) والوقفة الصح', secs: 38,
        lines: [
          { en: "Hi, I'm new here. It's my first day.", ar: 'أهلًا، أنا جديد هنا. ده أول يوم ليا.' },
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
        focus: 'نغمة السؤال + نطق الأرقام والتواريخ', secs: 46,
        lines: [
          { en: "Good morning. I'd like to book an appointment, please.", ar: 'صباح الخير. عايز أحجز موعد، لو سمحت.' },
          { en: 'Sure. When would you like to come in?', ar: 'أكيد. تحب تيجي إمتى؟' },
          { en: 'Is Thursday afternoon possible?', ar: 'الخميس بعد الضهر ممكن؟' },
          { en: 'We have a slot at half past four.', ar: 'عندنا ميعاد الساعة أربعة ونص.' },
          { en: 'That works for me. My name is Youssef Adel.', ar: 'ده ينفع معايا. اسمي يوسف عادل.' },
          { en: 'Could you spell your last name, please?', ar: 'ممكن تتهجّى اسم العيلة، لو سمحت؟' },
          { en: 'A-D-E-L. And my number is 0101 234 5678.', ar: 'إيه-دي-إي-إل. ورقمي ٠١٠١ ٢٣٤ ٥٦٧٨.' },
          { en: 'Perfect. See you on Thursday at four thirty.', ar: 'تمام. نشوفك الخميس الساعة أربعة ونص.' }
        ],
        tips: ['السؤال في الإنجليزي بينزل في الآخر بنغمة طالعة.', 'الأرقام بتتقال مجموعات: 0101 → oh-one-oh-one.']
      },
      {
        id: 'sh3', level: 'A2', title: 'في القهوة: طلب وتصحيح الطلب', scene: 'بتطلب مشروب، وبعدين تغيّر حاجة',
        focus: 'could / can في الطلب، ونطق الأحجام', secs: 34,
        lines: [
          { en: 'Hi, could I get a medium coffee, please?', ar: 'أهلًا، ممكن قهوة وسط، لو سمحت؟' },
          { en: 'Of course. Milk or sugar?', ar: 'أكيد. لبن ولا سكر؟' },
          { en: 'A little milk, no sugar.', ar: 'شوية لبن، من غير سكر.' },
          { en: 'Sorry, could I change that to a large one?', ar: 'آسف، ممكن أغيرها لكبيرة؟' },
          { en: 'No problem. Anything else?', ar: 'مفيش مشكلة. حاجة تانية؟' },
          { en: "That's all, thanks. How much is it?", ar: 'خلاص كده، شكرًا. الحساب كام؟' },
          { en: 'Forty-five pounds, please.', ar: 'خمسة وأربعين جنيه، لو سمحت.' }
        ],
        tips: ['could I get… أنعم من I want، وبتستخدم في كل محل.', 'change that to… تعبير سهل لتصحيح أي طلب.']
      },
      {
        id: 'sh4', level: 'B1', title: 'مقابلة عمل قصيرة', scene: 'أول دقيقة في مقابلة تدريب',
        focus: 'الثقة والوقفة القصيرة بعد كل معلومة', secs: 44,
        lines: [
          { en: 'Good morning. Thank you for having me.', ar: 'صباح الخير. شكرًا على استقبالي.' },
          { en: 'Please, sit down. Tell me about yourself.', ar: 'اتفضل اقعد. حدّثني عن نفسك.' },
          { en: "I'm a student, and I've been learning web development for a year.", ar: 'أنا طالب، وبتعلّم تطوير الويب من سنة.' },
          { en: 'I built two small projects on my own.', ar: 'عملت مشروعين صغيرين لوحدي.' },
          { en: 'What would you like to learn here?', ar: 'تحب تتعلم إيه هنا؟' },
          { en: 'I want to work on real projects and learn from the team.', ar: 'عايز أشتغل على مشاريع حقيقية وأتعلم من الفريق.' },
          { en: 'Do you have any questions for me?', ar: 'عندك أي أسئلة ليا؟' },
          { en: 'Yes. What does a normal week look like?', ar: 'أيوه. الأسبوع العادي بيكون شكله إيه؟' }
        ],
        tips: ['خُد نَفَس بعد كل جملة — السرعة بتبان توتر مش ثقة.', 'Tell me about yourself = دقيقة واحدة، مش سيرة كاملة.']
      },
      {
        id: 'sh5', level: 'A2', title: 'سؤال عن الطريق', scene: 'تايه في مدينة جديدة',
        focus: 'حروف الاتجاهات ونغمة السؤال', secs: 32,
        lines: [
          { en: 'Excuse me, is there a pharmacy near here?', ar: 'لو سمحت، في صيدلية قريبة من هنا؟' },
          { en: 'Yes, go straight and turn left at the lights.', ar: 'أيوه، امشي على طول وبعدين خُد شمال عند الإشارة.' },
          { en: 'Is it far from here?', ar: 'هي بعيدة من هنا؟' },
          { en: "No, it's about five minutes on foot.", ar: 'لأ، على بعد حوالي خمس دقايق مشي.' },
          { en: 'Great. And is it open now?', ar: 'تمام. وهي مفتوحة دلوقتي؟' },
          { en: 'It closes at nine, so you have time.', ar: 'بتقفل الساعة تسعة، فمعاك وقت.' },
          { en: 'Thank you so much.', ar: 'شكرًا جزيلًا.' }
        ],
        tips: ['go straight / turn left / at the lights — تلات تعبيرات بتحل أي طريق.', 'on foot = مشي، مش by foot.']
      },
      {
        id: 'sh6', level: 'B2', title: 'مكالمة شغل: تأجيل اجتماع', scene: 'بتكلم زميل وبتأجل اجتماع بكرة',
        focus: 'التلطيف (I’m afraid / would it be possible) والوقفة المهنية', secs: 40,
        lines: [
          { en: "Hi, it's Youssef. Do you have a minute?", ar: 'أهلًا، أنا يوسف. عندك دقيقة؟' },
          { en: "Sure. What's up?", ar: 'أكيد. في إيه؟' },
          { en: "I'm afraid I can't make tomorrow's meeting.", ar: 'للأسف مش هقدر أحضر اجتماع بكرة.' },
          { en: 'Would it be possible to move it to Thursday?', ar: 'ممكن نأجله للخميس؟' },
          { en: 'Thursday morning is quite busy for me.', ar: 'الخميس الصبح مشغول عندي شوية.' },
          { en: 'How about Thursday afternoon, then?', ar: 'طب الخميس بعد الضهر؟' },
          { en: 'That works. I will send the updated invitation.', ar: 'ده ينفع. هبعت الدعوة المحدّثة.' },
          { en: 'Thanks for being flexible.', ar: 'شكرًا على مرونتك.' }
        ],
        tips: ["I'm afraid… بتلطّف الرفض من غير ما تبان قليل الذوق.", 'Would it be possible… أرقى من Can we… في الشغل.']
      }
    ]
  };

  /* دمج مجموعات الكلمات في مصفوفة واحدة — الواجهة بتقرا words بس */
  LAB.en.words = [].concat(
    LAB.en.wordsDaily || [],
    LAB.en.wordsWork || [],
    LAB.en.wordsHome || [],
    LAB.en.wordsTricky || []
  );
  delete LAB.en.wordsDaily;
  delete LAB.en.wordsWork;
  delete LAB.en.wordsHome;
  delete LAB.en.wordsTricky;
  delete LAB.en.wordsMore;
})();
