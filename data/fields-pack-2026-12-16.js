/* ============================================================
   VoltHub — حزمة المجالات والمراحل الجديدة · ١٦ ديسمبر ٢٠٢٦
   ------------------------------------------------------------
   الملف ده بيشتغل لوحده بعد data.js، وبيعمل حاجتين بس:

   ١) مجال جديد كامل: «الاستثمار والمال الشخصي» — بنفس شكل
      أي مجال في data.js (id · name · en · icon · tagline · level ·
      duration · tools · templates · outline · phases · courses · books).

   ٢) مراحل جديدة جوه مجالات موجودة، من غير ما نلمس data.js:
      • music      → «الآلات: اختار آلتك وابدأ»
      • cooking    → «المطابخ العالمية» + «المطعم: من قائمة لتشغيل»
      • med-allied → «الإسعافات الأولية: أول ٥ دقايق» + «مهارات التمريض الأساسية»

   قواعد ثابتة:
   - كل خطوة بتاخد id ثابت بالشكل <fieldId>:<بادئة><رقم المرحلة>:<رقم الخطوة>.
     المراحل الجديدة بتاخد بادئة x عشان ماتتعارضش مع أي خطوة قديمة أو جاية.
   - كل اللينكات الخارجية اتفحصت وبتفتح (ديسمبر ٢٠٢٦)، وكلها مصادر رسمية
     أو مجانية. مفيش أي محتوى مدفوع أو كورس مقرصن.
   - الفيديوهات كلها يوتيوب حقيقي، والعنوان والقناة مأخودين من الفيديو نفسه.

   عشان تضيف مجال جديد بعد كده: زوّده في NEW_FIELDS، وحط تصنيفه في
   EXTRA_CATS، وخلاص — مفيش أي تعديل تاني في app.js.
   ============================================================ */
(function () {
  'use strict';

  var D = window.VOLTHUB_DATA;
  if (!D || !D.fields) return;

  /* ---------- توليد ids ثابتة للخطوات ---------- */
  function stamp(fieldId, phases, startIndex, prefix) {
    (phases || []).forEach(function (ph, i) {
      var pi = startIndex + i;
      (ph.steps || []).forEach(function (st, si) {
        st.id = fieldId + ':' + prefix + pi + ':' + si;
        st.fieldId = fieldId;
        st.phaseTitle = ph.title;
        st.phaseIndex = pi;
        st.order = pi * 100 + si;
      });
    });
  }

  /* ============================================================
     ١) مجال جديد كامل: الاستثمار والمال الشخصي
     ============================================================ */
  var invest = {
    id: 'invest',
    name: 'الاستثمار والمال الشخصي',
    en: 'Investing & Personal Finance',
    icon: 'chart',
    tagline: 'من أول ميزانية تعرف فلوسك رايحة فين، لصندوق طوارئ، لاستثمار تفهم مخاطره، لخطة تقاعد بالأرقام.',
    level: 'من الصفر — مش محتاج أي خلفية مالية',
    duration: '٥ مراحل · ١٨ خطوة',
    tools: ['flatbudget', 'savings', 'million', 'loan', 'currency', 'goldprice', 'walletfee', 'zakat'],
    templates: ['weekly-report', 'project-plan'],
    outline: ['ميزانية شهرية بالأرقام', 'خطة ادخار ١٢ شهر', 'محفظة استثمارية بسيطة'],
    courses: [
      {
        name: 'Investor.gov — Introduction to Investing',
        provider: 'U.S. SEC',
        url: 'https://www.investor.gov/introduction-investing',
        price: 'مجاني',
        cert: false,
        group: 'إنجليزي',
        note: 'أساسيات الاستثمار من هيئة الأوراق المالية الأمريكية: أنواع المنتجات، المخاطرة، والاحتيال. مكتوب بلغة بسيطة ومجاني بالكامل.'
      },
      {
        name: 'Khan Academy — Personal Finance',
        provider: 'Khan Academy',
        url: 'https://www.khanacademy.org/college-careers-more/personal-finance',
        price: 'مجاني',
        cert: false,
        group: 'إنجليزي',
        note: 'مسار كامل في المال الشخصي: ميزانية، ادخار، فايدة مركبة، وأنواع الاستثمار — بتمارين تفاعلية.'
      },
      {
        name: 'Financial Planning for Young Adults',
        provider: 'Coursera · University of Illinois',
        url: 'https://www.coursera.org/learn/financial-planning',
        price: 'مجاني للاستماع · الشهادة برسوم',
        cert: false,
        group: 'إنجليزي',
        note: 'كورس جامعي في التخطيط المالي للشباب: أهداف، ميزانية، ديون، واستثمار. تقدر تسمعه مجانًا وتدفع بس لو عايز الشهادة.'
      },
      {
        name: 'MIT 15.401 — Finance Theory I',
        provider: 'MIT OpenCourseWare',
        url: 'https://ocw.mit.edu/courses/15-401-finance-theory-i-fall-2008/',
        price: 'مجاني',
        cert: false,
        group: 'إنجليزي',
        note: 'الكورس الجامعي اللي بيتدرّس في MIT: قيمة الوقت، تقييم الأصول، والمخاطرة. تقيل شوية، بس مرجع حقيقي لو عايز تفهم مش تحفظ.'
      }
    ],
    books: [
      {
        title: 'Principles of Finance',
        author: 'OpenStax',
        url: 'https://openstax.org/details/books/principles-finance',
        note: 'كتاب جامعي مفتوح ومجاني في التمويل: من قيمة الفلوس عبر الزمن لحد المخاطرة وتقييم الشركات، بأسئلة وتمارين.',
        free: true
      },
      {
        title: 'Personal Finance',
        author: 'Open Textbook Library',
        url: 'https://open.umn.edu/opentextbooks/textbooks/personal-finance',
        note: 'كتاب مفتوح في المال الشخصي: ميزانية، ائتمان، تأمين، واستثمار — مرتّب على شكل فصول تقدر تقراها لوحدها.',
        free: true
      }
    ],
    phases: [
      {
        title: 'الأساس: فلوسك تحت السيطرة',
        note: 'قبل أي استثمار: تعرف دخلك ومصروفك، وتطلّع صندوق طوارئ، وتسدّد أغلى دين. الخطوات دي هي اللي بتفرّق بين مستثمر وشخص بيخمّن.',
        video: { id: '-wY_-xAH3EU', title: 'طريقة انشاء ميزانية شخصية - 4 خطوات لعمل الميزانية الشخصية', channel: 'Dr Ammar Irhoma د. عمار ارحومة', lang: 'ar' },
        steps: [
          {
            title: 'اعرف فلوسك رايحة فين (تتبع ٣٠ يوم)',
            desc: 'قبل أي خطة: سجّل كل جنيه بيطلع من إيدك ٣٠ يوم، من غير ما تغيّر سلوكك. اللي بيكتب مصاريفه بيكتشف عادة إن نسبة كبيرة من الفلوس رايحة على حاجات هو نفسه مش مقتنع بيها.',
            time: '٣٠ يوم',
            links: [
              { name: 'أداة الميزانية الشهرية في فولتهب', url: '#/f/invest/tools/flatbudget' },
              { name: 'Investor.gov — Save and Invest', url: 'https://www.investor.gov/introduction-investing/investing-basics/save-and-invest' },
              { name: 'Khan Academy — الادخار والميزانية', url: 'https://www.khanacademy.org/college-careers-more/personal-finance/pf-saving-and-budgeting' }
            ]
          },
          {
            title: 'قاعدة ٥٠/٣٠/٢٠ ونسختها المصرية',
            desc: '٥٠% احتياجات (أكل ومواصلات وإيجار)، ٣٠% رغبات، ٢٠% ادخار وسداد ديون. لو دخلك مش مكفي، القاعدة بتتقلب: ابدأ ب١٠% ادخار وقلّل الرغبات الأول، مش الأكل.',
            time: 'أسبوع',
            links: [
              { name: 'Investor.gov — Introduction to Investing', url: 'https://www.investor.gov/introduction-investing' }
            ]
          },
          {
            title: 'صندوق الطوارئ: ٣ لـ ٦ شهور مصاريف',
            desc: 'فلوس سايلة في حساب توفير، ماتلمسهاش غير في طارئ حقيقي: مرض، شغل وقف، جهاز بايظ. الصندوق ده هو اللي بيمنعك تبيع استثمار في أسوأ وقت.',
            time: '٣ لـ ١٢ شهر',
            links: [
              { name: 'Khan Academy — الطوارئ والادخار', url: 'https://www.khanacademy.org/college-careers-more/personal-finance' }
            ]
          },
          {
            title: 'الديون: الغالي يتسدّد الأول',
            desc: 'قبل ما تستثمر، سدّد أي دين فايدته أعلى من العائد المتوقع. بطاقة ائتمان بفايدة عالية بتاكل أي مكسب من استثمار آمن. رتّب ديونك من الأعلى فايدة للأقل.',
            time: 'أسبوع',
            links: [
              { name: 'أداة القرض والقسط في فولتهب', url: '#/f/invest/tools/loan' }
            ]
          }
        ]
      },
      {
        title: 'التضخم والادخار',
        note: 'الادخار مش هدف في حد ذاته: لازم تعرف هو بيحمي قوة فلوسك الشرائية ولا لأ. المرحلة دي بتخليك تقرا أرقام البنك والتضخم صح.',
        video: { id: 'bU06ILgyi1o', title: 'التضخم بياكل فلوسك وإنت نايم: إزاي تحافظ عليها؟ | مستثمر من الصفر', channel: 'مستثمر من الصفر', lang: 'ar' },
        steps: [
          {
            title: 'التضخم: ليه الكاش بيخسر وهو في جيبك',
            desc: 'التضخم (Inflation) معناه إن نفس المبلغ بيشتري أقل بعد سنة. لو مدخراتك بفايدة أقل من التضخم، انت بتخسر قوة شرائية وانت حاسس إنك بتكسب. الأرقام الرسمية بتتحدّث شهريًا من البنك المركزي.',
            time: '٣ أيام',
            links: [
              { name: 'البنك المركزي المصري — الإحصاءات', url: 'https://www.cbe.org.eg/en/economic-research/statistics' }
            ]
          },
          {
            title: 'أدوات الادخار في مصر: توفير، شهادات، وديعة',
            desc: 'الفرق بينهم في السيولة (Liquidity) والمدة والعائد: التوفير سايل وعائده أقل، الشهادة بتربط فلوسك مدة مقابل عائد أعلى، والوديعة اتفاق مع البنك. اعرف شرط الكسر قبل الميعاد (Early withdrawal) قبل ما تحط جنيه.',
            time: 'أسبوع',
            links: [
              { name: 'البنك المركزي المصري', url: 'https://www.cbe.org.eg/en' },
              { name: 'الهيئة العامة للرقابة المالية', url: 'https://fra.gov.eg/en/' }
            ]
          },
          {
            title: 'الفايدة المركبة: احسبها بنفسك قبل أي قرار',
            desc: 'الفايدة المركبة (Compound interest) هي إن العائد نفسه يبدأ يكسب. الفرق بين ٥ و١٠ سنين مش خطّي، وبيبان بالأرقام مش بالإحساس — جرّب الحاسبة على مبلغك الحقيقي.',
            time: 'يومين',
            links: [
              { name: 'حاسبة الفايدة المركبة — Investor.gov', url: 'https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator' },
              { name: 'أداة «المليون» في فولتهب', url: '#/f/invest/tools/million' }
            ]
          }
        ]
      },
      {
        title: 'الاستثمار: الخيارات والمخاطر',
        note: 'مش هتلاقي هنا وعد بعائد: هتلاقي شرح لكل أداة ومخاطرها، وإزاي تتنوّع. القرار في الآخر ليك، والمخاطرة على فلوسك.',
        video: { id: 'EUDm_xueaH8', title: 'جربت كل طرق الاستثمار في مصر | شهادات البنك والذهب وصناديق الاستثمار والبورصة (تجربة حقيقية)', channel: 'كريم بن آل سليمان', lang: 'ar' },
        steps: [
          {
            title: 'المخاطرة والعائد: مفيش عائد من غير مخاطرة',
            desc: 'كل استثمار ليه مخاطرة (Risk): إنك تخسر جزء من رأس المال. العائد الأعلى بيجي بمخاطرة أعلى، وأي حد بيوعدك بعائد كبير من غير مخاطرة بيبيعك وهم. القاعدة: افهم المخاطرة قبل ما تبص للعائد.',
            time: '٣ أيام',
            links: [
              { name: 'Investor.gov — تعريف المخاطرة', url: 'https://www.investor.gov/introduction-investing/investing-basics/glossary/risk' }
            ]
          },
          {
            title: 'صناديق المؤشرات (ETF) والصناديق المشتركة',
            desc: 'صندوق المؤشر بيشتري سلة أسهم بتقلّد مؤشر (Index) زي EGX30 أو S&P 500، فبتنوّع من أول جنيه بدل ما تختار سهم واحد. اعرف المصاريف (Expense ratio) وطريقة الشراء قبل ما تدخل.',
            time: 'أسبوع',
            links: [
              { name: 'Investor.gov — Mutual Funds و ETFs', url: 'https://www.investor.gov/introduction-investing/investing-basics/investment-products/mutual-funds-and-exchange-traded-1' },
              { name: 'شرح صناديق المؤشرات بالعربي — محمد أبو ريا', url: 'https://www.youtube.com/watch?v=Ach6EHI3iOM' }
            ]
          },
          {
            title: 'السندات وأذون الخزانة والشهادات',
            desc: 'السند (Bond) قرض انت بيديه للحكومة أو لشركة مقابل فايدة. أذون الخزانة قصيرة الأجل، والسندات أطول. المخاطرة الأساسية هنا مخاطرة المُصدر (Credit risk) والتضخم.',
            time: 'أسبوع',
            links: [
              { name: 'Investor.gov — Bonds', url: 'https://www.investor.gov/introduction-investing/investing-basics/investment-products/bonds-or-fixed-income-products' }
            ]
          },
          {
            title: 'الذهب والعقار: دورهم في المحفظة',
            desc: 'الذهب مش بيطلع فايدة، بس دوره إنه بيحفظ القيمة وقت التوتر. العقار عائده من الإيجار وغلاء السعر، بس سيولته ضعيفة ومحتاج رأس مال كبير. الاتنين أدوات تنويع (Diversification)، مش خطة كاملة لوحدهم.',
            time: 'أسبوع',
            links: [
              { name: 'World Gold Council — أبحاث الذهب', url: 'https://www.gold.org/goldhub/research' },
              { name: 'أداة سعر الذهب في فولتهب', url: '#/f/invest/tools/goldprice' }
            ]
          },
          {
            title: 'البورصة المصرية: قبل ما تفتح حساب',
            desc: 'اتأكد إن الوسيط مرخّص من الهيئة العامة للرقابة المالية، وافهم عمولة التداول والضرايب. ابدأ بمبلغ صغير جدًا انت مستعد تخسره كله وانت بتتعلم.',
            time: 'أسبوعين',
            links: [
              { name: 'البورصة المصرية', url: 'https://www.egx.com.eg/en/homepage.aspx' },
              { name: 'الهيئة العامة للرقابة المالية — الترخيص', url: 'https://fra.gov.eg/en/' }
            ]
          }
        ]
      },
      {
        title: 'الضرايب والتأمينات في مصر',
        note: 'الجزء اللي بيتنسى وهو اللي بياكل المكسب: الضريبة والتأمينات. الشرائح والحدود بتتغير بالقانون، فالأرقام دايمًا بتتأكد من مصلحة الضرايب نفسها.',
        video: { id: 'g5BKIOKqZIk', title: 'شرح قانون التأمينات الإجتماعية | حلقة 1', channel: 'Sherif Elhaggar', lang: 'ar' },
        steps: [
          {
            title: 'ضريبة كسب العمل: اللي بيتخصم من مرتبك',
            desc: 'الموظف بيتخصم منه ضريبة على المرتب حسب شرائح، وفيه حد إعفاء شخصي بيتغيّر بالقانون. الشركة هي اللي بتحسب وتورّد، بس من حقك تفهم كشف المرتب بتاعك وتعرف الأرقام الحالية من المصدر.',
            time: '٣ أيام',
            links: [
              { name: 'مصلحة الضرائب المصرية', url: 'https://www.eta.gov.eg/en' },
              { name: 'أداة صافي المرتب في فولتهب', url: '#/f/invest/tools/walletfee' }
            ]
          },
          {
            title: 'لو فريلانسر أو عندك بزنس صغير',
            desc: 'الدخل من الشغل الحر ليه معاملة ضريبية مختلفة، وفيه منظومة الفاتورة الإلكترونية. سجّل إيراداتك ومصروفاتك من أول يوم، واستشير محاسب معتمد قبل ما النشاط يكبر.',
            time: 'أسبوع',
            links: [
              { name: 'مصلحة الضرائب — الفاتورة الإلكترونية', url: 'https://www.eta.gov.eg/en' }
            ]
          },
          {
            title: 'التأمينات الاجتماعية: إيه اللي بترجعلك فعلًا',
            desc: 'التأمين الاجتماعي مش ضريبة: ده معاش ومعاش إصابات عمل. اعرف أجر الاشتراك (Contribution wage) وإنه بيتحسب إزاي، لأن المعاش بيتحدد على أساسه.',
            time: 'أسبوع',
            links: [
              { name: 'الهيئة القومية للتأمين الاجتماعي', url: 'https://www.nosi.gov.eg/' }
            ]
          }
        ]
      },
      {
        title: 'خطة التقاعد والمدى الطويل',
        note: 'الاستثمار الحقيقي بيقيس بعشرات السنين. المرحلة دي بتحوّل كل اللي فات لخطة واحدة برقم وتاريخ.',
        video: { id: 'cmqENxSVuM0', title: 'الجزء الاول | إزاي تخطط للتقاعد وترتاح ماديا و محتاج كام؟ | دليل العرب والمغتربين', channel: 'GroWise | مهندس الاستثمار - مصطفى خليل', lang: 'ar' },
        steps: [
          {
            title: 'احسب رقمك: كام محتاج شهريًا بعد ما تبطل شغل',
            desc: 'قدّر مصاريفك السنوية بعد التقاعد، واطرح منها المعاش المتوقع، والفرق ده هو اللي محتاج تغطيه من مدخراتك. الرقم بيتحسب، ومش بيتخمّن.',
            time: 'أسبوع',
            links: [
              { name: 'حاسبة الفايدة المركبة — Investor.gov', url: 'https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator' }
            ]
          },
          {
            title: 'محفظة بسيطة طويلة المدى (توزيع الأصول)',
            desc: 'توزيع الأصول (Asset allocation) هو نسب الأسهم والسندات والذهب في محفظتك، وهو أهم من اختيار أي ورقة بعينها. قاعدة عملية: كل ما أفقك الزمني أطول، تقدر تتحمل نسبة أسهم أعلى.',
            time: 'أسبوعين',
            links: [
              { name: 'Investor.gov — التنويع', url: 'https://www.investor.gov/introduction-investing/investing-basics/glossary/diversification' },
              { name: 'Khan Academy — المال الشخصي', url: 'https://www.khanacademy.org/college-careers-more/personal-finance' }
            ]
          },
          {
            title: 'التأمين والوصية: الحاجات اللي بتتحل مرة واحدة',
            desc: 'تأمين الحياة بيحمي اللي بيعتمدوا عليك، والوصية بتنظّم التوزيع بدل نزاع. الحاجات دي بتتعمل مرة وتتراجع كل فترة، ومحتاجة مستشار قانوني معتمد في بلدك.',
            time: 'أسبوع',
            links: [
              { name: 'Investor.gov — Introduction to Investing', url: 'https://www.investor.gov/introduction-investing' }
            ]
          }
        ]
      }
    ]
  };

  stamp('invest', invest.phases, 0, 'p');
  D.fields.push(invest);

  /* ============================================================
     ٢) مراحل جديدة جوه مجالات موجودة (بدون أي كارت جديد)
     ============================================================ */
  var ADD_PHASES = {
    music: [
      {
        title: 'الآلات: اختار آلتك وابدأ',
        note: 'المرحلة دي مش نظرية: بتختار آلة واحدة وتعزف. الآلة بتخلي النوتة والكوردات حاجة تسمعها بإيدك، ومش لازم تقرا نوتة عشان تبدأ.',
        video: { id: '82ALg6YLv7o', title: 'تعليم العزف على العود من الصفر أول وأهم درس', channel: 'ramsis kasis - رمسيس قسيس', lang: 'ar' },
        steps: [
          {
            title: 'البيانو والكيبورد: أوضح آلة تفهم بيها النظرية',
            desc: 'الكيبورد بيرتّب النوتات قدام عينك، فبتشوف المسافات والكوردات بدل ما تتخيلها. ابدأ ب١٥ دقيقة يوميًا: سلم واحد، كورد واحد، وأغنية بسيطة.',
            time: 'شهر',
            links: [
              { name: 'Flowkey — دروس بيانو مجانية', url: 'https://www.flowkey.com/en' },
              { name: 'musictheory.net — قراءة النوتة', url: 'https://www.musictheory.net/lessons' },
              { name: 'أداة الدوزان (Tuner) في فولتهب', url: '#/f/music/tools/tuner' }
            ]
          },
          {
            title: 'الجيتار: من أول كورد لتراك كامل',
            desc: '٤ كوردات بتفتح مئات الأغاني. ابدأ بالكوردات المفتوحة (Open chords) والإيقاع، وبعدها الباركورد. التابس (Tabs) أسهل من النوتة في البداية.',
            time: 'شهرين',
            links: [
              { name: 'Ultimate Guitar — تابس مجانية', url: 'https://www.ultimate-guitar.com/' },
              { name: 'الدرس الأول في الجيتار — إبراهيم عباس', url: 'https://www.youtube.com/watch?v=GqDH50_9wX8' }
            ]
          },
          {
            title: 'العود والمقامات العربية',
            desc: 'العود مبني على المقامات (Maqam) مش السلالم الغربية بس، وده اللي بيدي الموسيقى العربية طعمها. ابدأ بمسك الريشة (Risha) والضغط الصح على الأوتار.',
            time: 'شهر',
            links: [
              { name: 'أول درس عود من الصفر — رمسيس قسيس', url: 'https://www.youtube.com/watch?v=82ALg6YLv7o' },
              { name: 'قناة رمسيس قسيس', url: 'https://www.youtube.com/@ramsiskasis' }
            ]
          },
          {
            title: 'الإيقاع: الدرامز والآلات الإيقاعية',
            desc: 'الإيقاع أساس كل حاجة. ابدأ بالتصفيق مع الميترونوم على ٦٠ نبضة/دقيقة، وبعدها مقاس ٤/٤ و٣/٤. أداة الميترونوم موجودة في تاب الأدوات.',
            time: 'أسبوعين',
            links: [
              { name: 'أداة الميترونوم في فولتهب', url: '#/f/music/tools/metronome' }
            ]
          }
        ]
      }
    ],
    cooking: [
      {
        title: 'المطابخ العالمية',
        note: 'بعد ما عرفت التقنيات، المطابخ دي هي اللي بتديك مفردات. كل مطبخ بيعلّمك فكرة أساسية: إيطالي = بساطة المكوّن، آسيوي = توازن الطعم، شامي = البهار والتتبيلة.',
        video: { id: 'HON66CL8tQE', title: 'طريقة البيتزا الإيطالية مع كل الأسرار والتفاصيل', channel: 'Bou Kareem', lang: 'ar' },
        steps: [
          {
            title: 'إيطالي: بيتزا ومعكرونة من الأساس',
            desc: 'الفكرة الإيطالية إن مكوّن قليل وجيد بيكفي: عجين، طماطم، جبنة. اتعلم عجين البيتزا (Hydration) وصلصة الطماطم البسيطة قبل أي حاجة تانية.',
            time: 'أسبوعين',
            links: [
              { name: 'GialloZafferano — مطبخ إيطالي', url: 'https://www.giallozafferano.com/' },
              { name: 'البيتزا الإيطالية خطوة بخطوة — Bou Kareem', url: 'https://www.youtube.com/watch?v=HON66CL8tQE' }
            ]
          },
          {
            title: 'آسيوي: صيني وتايلندي وكوري',
            desc: 'التوازن بين الحلو والحامض والمالح والحار. اتعلم السوتيه السريع (Stir-fry) وصلصات أساسية زي الصويا والسمسم والزنجبيل.',
            time: 'أسبوعين',
            links: [
              { name: 'RecipeTin Eats — وصفات آسيوية', url: 'https://www.recipetineats.com/' }
            ]
          },
          {
            title: 'شامي ومصري: الأكل اللي بنحبه',
            desc: 'المطبخ المصري والشامي قايم على البصل والثوم والبهارات والطبيخ على نار هادية. اتعلم أساس التقلية وخلطة البهارات، وبعدها الكشري والحواوشي.',
            time: 'أسبوعين',
            links: [
              { name: 'Bou Kareem — مطبخ عربي', url: 'https://www.youtube.com/@BouKareem' },
              { name: 'BBC Good Food — أساسيات', url: 'https://www.bbcgoodfood.com/' }
            ]
          },
          {
            title: 'هندي: التوابل والكاري',
            desc: 'الهندي مش حار بس: هو بناء توابل (Masala) بيتحمّص قبل الإضافة. ابدأ بالجارام ماسالا والكاري الأخضر، وقلّل الحرارة لحد ما تظبط الطعم.',
            time: 'أسبوعين',
            links: [
              { name: 'BBC Good Food — وصفات هندية', url: 'https://www.bbcgoodfood.com/recipes/collection/indian' }
            ]
          }
        ]
      },
      {
        title: 'المطعم: من قائمة لتشغيل',
        note: 'لو بتفكر تبيع أكل — من مطبخ البيت لعربة أو مطعم صغير — المرحلة دي بتحوّل الطهي لمشروع: تكلفة، سلامة غذاء، تشغيل.',
        video: { id: 'RJt33rUJ4FA', title: 'المطعم سينجح إذا طبقت هذه الخطوات المهمة ، مشروع مطعم', channel: 'Yassir F&B مطعم ناجح', lang: 'ar' },
        steps: [
          {
            title: 'قائمة بتتكلف صح (Menu costing)',
            desc: 'كل طبق ليه تكلفة مكوّنات (Food cost) ونسبة مستهدفة من سعر البيع. لو مش عارف تكلفة الطبق بالجنيه، انت بتخمّن الهامش. أداة تكلفة الوحدة في فولتهب بتحسبها معاك.',
            time: '٣ أيام',
            links: [
              { name: 'أداة تكلفة الوحدة في فولتهب', url: '#/f/cooking/tools/unitprice' },
              { name: 'أداة نقطة التعادل في فولتهب', url: '#/f/cooking/tools/breakeven' }
            ]
          },
          {
            title: 'سلامة الغذاء والترخيص (HACCP)',
            desc: 'سلامة الغذاء مش رفاهية: درجات حرارة التخزين والطهي ونقطة التبريد بتحدد لو الأكل آمن. HACCP نظام تحليل مخاطر معتمد عالميًا، والاشتراطات المحلية بتتأكد من جهة سلامة الغذاء في بلدك.',
            time: 'أسبوع',
            links: [
              { name: 'WHO — سلامة الغذاء', url: 'https://www.who.int/news-room/fact-sheets/detail/food-safety' },
              { name: 'USDA FSIS — سلامة الغذاء', url: 'https://www.fsis.usda.gov/food-safety' }
            ]
          },
          {
            title: 'تشغيل أول ٩٠ يوم',
            desc: 'المطعم بيموت من التكاليف الثابتة قبل ما يموت من الأكل: إيجار، عمالة، هدر. ابدأ بقائمة صغيرة، وقيس الهدر يوميًا، واعرف نقطة التعادل (Break-even) قبل الافتتاح.',
            time: 'شهر',
            links: [
              { name: 'خطوات مشروع مطعم ناجح — Yassir F&B', url: 'https://www.youtube.com/watch?v=RJt33rUJ4FA' }
            ]
          }
        ]
      }
    ],
    'med-allied': [
      {
        title: 'الإسعافات الأولية: أول ٥ دقايق',
        note: 'المرحلة دي لكل واحد، مش للأطباء بس: اللي بتعمله في أول ٥ دقايق قبل الإسعاف هو اللي بيفرق. المعلومات هنا للتعليم العام، والتدريب العملي المعتمد (الهلال أو الصليب الأحمر) أقوى من أي فيديو.',
        video: { id: 'k3e0fQ6ZdPM', title: '(4)- الإنعاش القلبي الرئوي للبالغين CPR for Adults - كورس الإسعافات الأولية SOS', channel: 'Alaa Makram Kharoub - علاء مكرم خروب', lang: 'ar' },
        steps: [
          {
            title: 'الإنعاش القلبي الرئوي (CPR) واستخدام AED',
            desc: 'لو الشخص مش مستجيب ومش بيتنفس: اتصل بالإسعاف، ابدأ ضغطات الصدر قوية وسريعة بمعدل ١٠٠-١٢٠ في الدقيقة، وشغّل جهاز الصدمات (AED) لو موجود. كل دقيقة تأخير بتقلل فرص النجاة.',
            time: 'يوم',
            links: [
              { name: 'الصليب الأحمر — تدريب الإسعافات', url: 'https://www.redcross.org/take-a-class/first-aid' },
              { name: 'Red Cross UK — الإسعافات الأولية', url: 'https://www.redcross.org.uk/first-aid' },
              { name: 'درس CPR بالعربي — كورس SOS', url: 'https://www.youtube.com/watch?v=k3e0fQ6ZdPM' }
            ]
          },
          {
            title: 'نزيف وجروح',
            desc: 'النزيف الشديد بيتوقف بضغط مباشر مستمر على الجرح بقماش نضيف، مع رفع العضو لو ممكن. متشيلش جسم غريب غاطس في الجرح — ده بيزوّد النزيف.',
            time: 'يوم',
            links: [
              { name: 'NHS — الإسعافات الأولية', url: 'https://www.nhs.uk/conditions/first-aid/' }
            ]
          },
          {
            title: 'حروق واختناق وصدمة',
            desc: 'الحروق: مياه جارية فاترة ٢٠ دقيقة، من غير ثلج أو معجون. الاختناق: ضربات على الظهر وضغطات بطنية (Heimlich) للبالغ الواعي. الصدمة: تدفئة وتثبيت ومن غير أكل أو شرب.',
            time: 'يوم',
            links: [
              { name: 'Red Cross UK — الحروق والاختناق', url: 'https://www.redcross.org.uk/first-aid' },
              { name: 'NHS — الإسعافات الأولية', url: 'https://www.nhs.uk/conditions/first-aid/' }
            ]
          },
          {
            title: 'شنطة إسعافات ومتى تتصل بالإسعاف',
            desc: 'شنطة بسيطة: شاش، لاصق، مطهر، قفازات، مقص، ترمومتر. واتصل بالإسعاف فورًا في: فقدان وعي، صعوبة تنفس، ألم صدر، نزيف مش بيتوقف، إصابة رأس أو رقبة.',
            time: 'ساعتين',
            links: [
              { name: 'الصليب الأحمر — شنطة الإسعافات', url: 'https://www.redcross.org/take-a-class/first-aid' }
            ]
          }
        ]
      },
      {
        title: 'مهارات التمريض الأساسية',
        note: 'المرحلة دي لطالب تمريض أو لأي حد داخل المجال الصحي: المهارات اللي بتتطلب في أول تدريب عملي، وإزاي تتعلّمها صح تحت إشراف.',
        video: { id: '_XhDMtTQruI', title: 'اساسيات التمريض | (12) إزاي تركب الكانيولا الطرفية بطريقة احترافية - I.V Cannulation Procedure', channel: 'إيجي نيرسولوجي - EgyNursology', lang: 'ar' },
        steps: [
          {
            title: 'العلامات الحيوية (Vital signs)',
            desc: 'الحرارة، النبض، التنفس، ضغط الدم، والأكسجين. القيمة لوحدها مش كفاية — اللي بيفرق هو الاتجاه والتغيّر عن المرة اللي قبلها.',
            time: 'أسبوع',
            links: [
              { name: 'MSD Manual — المراجع الطبية', url: 'https://www.msdmanuals.com/professional' }
            ]
          },
          {
            title: 'التعقيم والحقن والكانيولا',
            desc: 'غسل الإيدين ونظافة المكان قبل أي إجراء مش روتين، ده اللي بيمنع العدوى. الكانيولا (IV cannulation) بتتعلم على دمى وتحت إشراف مدرّب قبل أي مريض.',
            time: 'أسبوعين',
            links: [
              { name: 'تركيب الكانيولا خطوة بخطوة — EgyNursology', url: 'https://www.youtube.com/watch?v=_XhDMtTQruI' },
              { name: 'WHO — سلامة المريض', url: 'https://www.who.int/news-room/fact-sheets/detail/patient-safety' }
            ]
          },
          {
            title: 'توثيق ورعاية المريض (Nursing process)',
            desc: 'التوثيق هو ذاكرة الحالة: تقييم، تشخيص تمريضي، خطة، تنفيذ، تقييم. اللي مش مكتوب في الملف كأنه محصلش.',
            time: 'أسبوع',
            links: [
              { name: 'شرح عملية التمريض — سُندس كنعان', url: 'https://www.youtube.com/watch?v=sAMD3E-BTis' },
              { name: 'قناة إيجي نيرسولوجي', url: 'https://www.youtube.com/@EgyNursology' }
            ]
          },
          {
            title: 'الطريق المهني في مصر',
            desc: 'التمريض في مصر بيمشي على تعليم فني أو بكالوريوس، وبعدها ترخيص ومزاولة. اعرف المسار الرسمي والجهة اللي بتصدر الترخيص قبل ما تختار مدرستك أو كليتك.',
            time: 'يوم',
            links: [
              { name: 'WHO — التمريض والقبالة', url: 'https://www.who.int/health-topics/nursing' },
              { name: 'المجلس الدولي للتمريض (ICN)', url: 'https://www.icn.ch/' }
            ]
          }
        ]
      }
    ]
  };

  Object.keys(ADD_PHASES).forEach(function (fid) {
    var f = D.fields.filter(function (x) { return x.id === fid; })[0];
    if (!f) return;
    var start = (f.phases || []).length;
    var phases = ADD_PHASES[fid];
    stamp(fid, phases, start, 'x');
    f.phases = (f.phases || []).concat(phases);
  });

  /* ============================================================
     ٣) التصنيف — app.js بيقرا الخريطة دي وبيضيف المجال لتصنيفه
     ============================================================ */
  window.VH_EXTRA_FIELD_CATS = {
    invest: 'study'
  };
})();
