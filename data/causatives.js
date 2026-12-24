/* ============================================================
   VoltHub — السببية get / have something done (data/causatives.js)
   ------------------------------------------------------------
   المحتوى بس. العرض والنطق والتدريب والامتحان في js/causatives.js.
   الصفحة: pages/causatives.html

   شكل البيانات:
   • rule.formula  = أجزاء الصيغة (بتترسم كصناديق جنب بعض)
   • rule.points   = قواعد لازم تطلع بيها
   • rule.tense    = [الجملة الإنجليزية، الترجمة، الزمن] — بيتغير فيها get/have بس
   • rule.v3       = [الفعل، التصريف التالت، المعنى]
   • meaning       = المقارنة: الجملة العادية ضد السببية
   • pairs         = الأزواج الأساسية: { ico, topic, active{en,ar}, caus{en,ar}, note }
   • more          = أمثلة زيادة بنفس شكل الأزواج
   • choose        = إمتى تستخدم إيه: { tag, form, ar, note }
   • mistakes      = { bad, good, why }
   • practice      = { ar, opts[{t, ok}], why }
   • exam          = [السؤال، [الصح، غلط، غلط، غلط]، الشرح]
       زي بنك الأسئلة بالظبط: الإجابة الصح دايمًا أول عنصر،
       والمحرّك بيخلط الاختيارات وقت العرض.

   في النصوص الإنجليزية، أي حاجة بين خطين |كده| بتطلع متلوّنة
   في الصفحة (get وhave والتصريف التالت)، وبتتشال قبل النطق.
   ============================================================ */
window.VH_CAUS = {

  /* ---------- القاعدة ---------- */
  rule: {
    ico: 'rule',
    title: 'القاعدة: صيغة واحدة بتخليك تقول «خليت حد يعملها»',
    en: 'The causative form',
    note: 'الإنجليزي بيفرّق بين حاجتين العربي بيقولهما بنفس الجملة: إنك تعمل الحاجة بإيدك، وإنك تجيب حد يعملها. الفرق كله في صيغة واحدة.',
    formula: {
      parts: ['get / have', 'الحاجة اللي اتعمل فيها الشغل', 'الفعل بالتصريف التالت (V3)'],
      example: 'I |got| my car |washed|.',
      exampleAr: 'غسلت العربية، بس حد تاني اللي غسلها.',
      exampleNote: 'اللي بيتغير مع الزمن هو get/have بس. الحاجة والتصريف التالت بيفضلوا زي ما هما.'
    },
    points: [
      'التصريف التالت (past participle) هو نفس اللي في المضارع التام: painted · repaired · fixed · washed · installed.',
      'الزمن بيتحط على get أو have، مش على الفعل التاني: I get my hair cut · I got my hair cut · I\'m getting my hair cut · I need to get my hair cut.',
      'الحاجة (my car · my hair · the flat) بتيجي بعد get/have وقبل الفعل. الترتيب ده مش بيتغيّر.',
      'الفاعل في الجملة هو اللي رتّب، مش اللي عمل. لو عايز تقول مين عملها بتضيف by: I got my car washed by the guy downstairs.'
    ],
    tenseTitle: 'الزمن على get/have بس',
    tense: [
      ['I |get| my hair |cut| every month.', 'باقص شعري كل شهر.', 'عادة'],
      ['I |got| my car |washed| yesterday.', 'غسلت العربية امبارح.', 'ماضي'],
      ['I\'m |getting| my phone |fixed| tomorrow.', 'هودّي الموبايل يتصلح بكرة.', 'مستقبل قريب'],
      ['I need to |get| my eyes |tested|.', 'محتاج أطمن على نظري.', 'بعد need to'],
      ['Did you |get| your hair |cut|?', 'قصّيت شعرك؟', 'سؤال'],
      ['I haven\'t |got| my suit |cleaned| yet.', 'لسه ما نضّفتش البدلة.', 'نفي في المضارع التام']
    ],
    v3Title: 'التصريف التالت لبعض الأفعال اللي هتقابلك',
    v3: [
      ['paint', 'painted', 'يدهن'],
      ['repair', 'repaired', 'يصلّح'],
      ['fix', 'fixed', 'يصلّح / يظبّط'],
      ['wash', 'washed', 'يغسل'],
      ['clean', 'cleaned', 'ينضّف'],
      ['install', 'installed', 'يركّب'],
      ['service', 'serviced', 'يعمل صيانة'],
      ['print', 'printed', 'يطبع'],
      ['replace', 'replaced', 'يغيّر / يستبدل'],
      ['deliver', 'delivered', 'يوصّل'],
      ['cut', 'cut', 'يقص (التصريف التالت زي ما هو)'],
      ['steal', 'stolen', 'يسرق (شاذ)']
    ]
  },

  /* ---------- الفرق في المعنى ---------- */
  meaning: {
    ico: 'scale',
    title: 'الفرق في المعنى مش في الشكل',
    en: 'Who did the work?',
    note: 'الجملتين شغلهم واحد، بس واحدة بتقول إنك عملته وواحدة بتقول إنك رتّبته. ده الفرق اللي بيغيّر المعنى.',
    rows: [
      {
        tag: 'أنا عملتها',
        form: 'I |painted| my house.',
        ar: 'دهنت البيت بنفسي.',
        sub: 'الفاعل (I) هو اللي عمل الشغل. الجملة مش بتقول حاجة عن حد تاني.',
        kind: 'active'
      },
      {
        tag: 'حد عملها ليّ',
        form: 'I |got| my house |painted|.',
        ar: 'خليت حد يدهن لي البيت.',
        sub: 'أنا اللي رتّبت، واللي دهن مش مهم في الجملة. التركيز على النتيجة: البيت بقه مدهون.',
        kind: 'caus'
      }
    ],
    why: 'وعشان كده الصيغة دي شائعة في الشغل: «I got the report printed» أهم حاجة إن التقرير مطبوع، مش مين طبعه. ولو اللي عمل الشغل غلط، الجملة بتنقل المسؤولية للخدمة مش ليك: «I got my car washed and they scratched it».'
  },

  /* ---------- الأزواج الأساسية ---------- */
  pairsTitle: 'خمسة أزواج من الحياة اليومية',
  pairsNote: 'كل زوج فيه نفس الحاجة ونفس الفعل: الأولانية إنت اللي بتعملها، والتانية حد تاني. دوس على أي جملة تسمعها.',
  pairs: [
    {
      ico: 'brush',
      topic: 'دهان البيت',
      active: { en: 'I want to |paint| my house.', ar: 'عايز أدهن البيت بنفسي.' },
      caus: { en: 'I want to |get| my house |painted|.', ar: 'عايز حد يدهن لي البيت.' },
      note: 'الفرق مش في الشغل، الفرق في مين ماسك الفرشاة. الأولى: إنت هتدهن. التانية: إنت هتجيب حد يدهن.'
    },
    {
      ico: 'tools',
      topic: 'إصلاح السقف',
      active: { en: 'I want to |repair| my roof.', ar: 'عايز أصلّح السقف بنفسي.' },
      caus: { en: 'I want to |get| my roof |repaired|.', ar: 'عايز حد يصلّح لي السقف.' },
      note: 'الأسقف شغل خطر ومحتاج أدوات، فالناس بتقول التانية. نفس الشكل مع السباكة والكهرباء والتكييف.'
    },
    {
      ico: 'scissors',
      topic: 'قص الشعر',
      active: { en: 'I want to |cut| my hair.', ar: 'عايز أقص شعري بنفسي.' },
      caus: { en: 'I want to |get| my hair |cut|.', ar: 'عايز أقص شعري عند الحلاق.' },
      note: 'التانية هي اللي بتتقال فعلاً في الحياة العادية. الأولى بتتفهم إنك ماسك المقص قدام المراية، وممكن حد يضحك.'
    },
    {
      ico: 'phone',
      topic: 'تصليح الموبايل',
      active: { en: 'I want to |fix| my phone.', ar: 'عايز أصلّح الموبايل بنفسي.' },
      caus: { en: 'I want to |get| my phone |fixed|.', ar: 'عايز أودّي الموبايل لحد يصلّحه.' },
      note: 'في المصري «أصلّح الموبايل» بتتقال للحالتين، فمش بتوضّح مين هيصلّح. الإنجليزي بيجبرك توضّح: fix لو إنت، get it fixed لو حد تاني.'
    },
    {
      ico: 'car',
      topic: 'غسيل العربية',
      active: { en: 'I want to |wash| my car.', ar: 'عايز أغسل العربية بنفسي.' },
      caus: { en: 'I want to |get| my car |washed|.', ar: 'عايز حد يغسل لي العربية.' },
      note: 'مغسلة العربية في الشارع = get my car washed. لو إنت بالخرطوم في الجراج = wash my car. الفرق بيبان في الفلوس اللي بتدفعها.'
    }
  ],

  /* ---------- أمثلة زيادة ---------- */
  moreTitle: 'ثمانية أمثلة تانية من البيت والشغل',
  moreNote: 'نفس الشكل، حاجات مختلفة: تنضيف، تركيب، صيانة، طباعة، توصيل. الشكل واحد مهما كانت الحاجة.',
  more: [
    {
      ico: 'sparkle',
      topic: 'تنضيف الشقة',
      active: { en: 'I |cleaned| the flat.', ar: 'نضّفت الشقة بنفسي.' },
      caus: { en: 'I |got| the flat |cleaned| before the guests came.', ar: 'جبت حد ينضّف الشقة قبل ما الضيوف ييجوا.' },
      note: 'لو بتدفع فلوس لحد ينضّف، الجملة بتبقى get it cleaned.'
    },
    {
      ico: 'ac',
      topic: 'تركيب التكييف',
      active: { en: 'I |installed| the AC myself.', ar: 'ركّبت التكييف بنفسي.' },
      caus: { en: 'I |got| the AC |installed| last week.', ar: 'ركّبت التكييف الأسبوع اللي فات، فني هو اللي ركّبه.' },
      note: 'كلمة myself في الأولى بتأكد إنك عملتها لوحدك، ومن غيرها الجملة مش واضحة قوي.'
    },
    {
      ico: 'wrench',
      topic: 'صيانة العربية',
      active: { en: 'I |serviced| the car.', ar: 'عملت صيانة العربية بنفسي.' },
      caus: { en: 'I |got| the car |serviced| at the garage.', ar: 'ودّيت العربية تعمل صيانة في الورشة.' },
      note: 'service فعل عادي بيتحول لـ serviced. نفس الحاجة مع checked وtested.'
    },
    {
      ico: 'washer',
      topic: 'تصليح الغسالة',
      active: { en: 'I |fixed| the washing machine.', ar: 'صلّحت الغسالة بنفسي.' },
      caus: { en: 'I |got| the washing machine |fixed|.', ar: 'جبت حد يصلّح الغسالة.' },
      note: 'الحاجة في النص والتصريف التالت في الآخر، مهما كانت الحاجة طويلة.'
    },
    {
      ico: 'printer',
      topic: 'طباعة الأوراق',
      active: { en: 'I |printed| the documents at home.', ar: 'طبعت الأوراق في البيت.' },
      caus: { en: 'I |got| the documents |printed| at the copy shop.', ar: 'طبعت الأوراق عند المكتبة.' },
      note: 'طباعة عند المكتبة خدمة، فبتاخد get. عندك في البيت = إنت اللي طبعت.'
    },
    {
      ico: 'suit',
      topic: 'تنظيف البدلة',
      active: { en: 'I |cleaned| my suit.', ar: 'نضّفت البدلة بنفسي.' },
      caus: { en: 'I |got| my suit |dry-cleaned|.', ar: 'ودّيت البدلة للتنظيف الجاف.' },
      note: 'dry-clean فعل مركّب، والتصريف التالت بتاعه dry-cleaned، بنفس الشكل.'
    },
    {
      ico: 'window',
      topic: 'تغيير الشبابيك',
      active: { en: 'I |replaced| the windows.', ar: 'غيّرت الشبابيك بنفسي.' },
      caus: { en: 'I |got| the windows |replaced|.', ar: 'جبت حد يغيّر الشبابيك.' },
      note: 'replace = يغيّر أو يستبدل. الفرق بين الجملتين هو الفرق بين شغل إيدك وفاتورة نجار.'
    },
    {
      ico: 'bag',
      topic: 'توصيل البقالة',
      active: { en: 'I |brought| the groceries.', ar: 'جبت البقالة بنفسي.' },
      caus: { en: 'I |got| the groceries |delivered|.', ar: 'طلبت البقالة تتوصّل.' },
      note: 'التوصيل خدمة من غير ما حد ييجي بيتك: get it delivered. نفس الشكل مع get it printed وget it repaired.'
    }
  ],

  /* ---------- إمتى تستخدم إيه ---------- */
  choose: {
    ico: 'compass',
    title: 'إمتى تستخدم إيه',
    en: 'Which form do I need?',
    note: 'خمس حالات. اقرا الحالة الأول، وبعدها الجملة. أغلب الغلط بيحصل هنا مش في القاعدة.',
    rows: [
      {
        tag: 'أنا عملتها بنفسي',
        form: 'I |cleaned| the flat.',
        ar: 'نضّفت الشقة بنفسي.',
        note: 'الجملة العادية. الفاعل هو اللي عمل الشغل.'
      },
      {
        tag: 'حد عملها ليّ',
        form: 'I |got| the flat |cleaned|.',
        ar: 'جبت حد ينضّف الشقة.',
        note: 'get/have + الحاجة + التصريف التالت. اللي عملها مش مهم، المهم إنها اتعملت.'
      },
      {
        tag: 'عايز أقول مين عملها',
        form: 'I |got| the plumber |to fix| it. · I |had| the plumber |fix| it.',
        ar: 'جبت السباك يصلّحها.',
        note: 'get + الشخص + to + الفعل، أو have + الشخص + الفعل الأصلي. هنا اللي عمل الشغل مذكور في الجملة.'
      },
      {
        tag: 'حاجة وحشة حصلت ليّ',
        form: 'I |had| my phone |stolen|.',
        ar: 'اتسرق مني الموبايل.',
        note: 'نفس شكل السببية، بس المعنى إن الحاجة حصلت لك من غير ما تطلبها. هنا have هي اللي بتتقال، مش get.'
      },
      {
        tag: 'بقيت في حالة',
        form: 'I |got| |paid|. · She |got| |married|. · |Get| |dressed|.',
        ar: 'قبضت · اتجوزت · هات لبسك.',
        note: 'get + التصريف التالت من غير حاجة في النص. دي مش سببية، دي حالة بقت لك.'
      }
    ],
    getVsHave: {
      title: 'get ولا have؟',
      body: 'الاتنين صح وبيتعملوا بنفس الشكل. get أكتر في الكلام اليومي، وفيها إحساس بمجهود أو لف ودوران: «I finally got my laptop fixed» يعني بعد ما لفّيت عليها. have أهدى وبيوحي بخدمة مرتّبة ومدفوعة: «I had my car washed at the station». في الإيميل الرسمي أو الكلام مع مدير، have أنضف.'
    }
  },

  /* ---------- أخطاء شائعة ---------- */
  mistakes: {
    ico: 'alert',
    title: 'أخطاء شائعة',
    en: 'Common mistakes',
    note: 'الغلط هنا مش في الفكرة، الغلط في الشكل: ترتيب الكلمات أو تصريف الفعل.',
    items: [
      { bad: 'I want to get my house |paint|.', good: 'I want to get my house |painted|.', why: 'بعد الحاجة لازم تصريف تالت (painted)، مش الفعل الأصلي.' },
      { bad: 'I will |get cut| my hair.', good: 'I will |get| my hair |cut|.', why: 'الترتيب: get + الحاجة + التصريف التالت. لو حطيت الفعل قبل الحاجة الجملة بتتكسر.' },
      { bad: 'I |have got| my car |washed|.', good: 'I |have had| my car |washed|.', why: 'have got معناها «عندي» أو «لازم»، ومش بتستخدم للسببية. في المضارع التام السببية بتبقى have + had: I have had my car washed.' },
      { bad: 'I |made| my phone |repaired|.', good: 'I |got| my phone |repaired|.', why: 'make + شخص + فعل أصلي (I made him fix it)، ومش بتتقال مع الخدمات. الخدمة = get أو have + الحاجة + التصريف التالت.' },
      { bad: 'I |got| my room |cleaned|. (وإنت اللي نضّفتها)', good: 'I |cleaned| my room.', why: 'لو إنت اللي عملت الشغل، الجملة العادية هي الصح. get + V3 معناها إن حد تاني عملها.' },
      { bad: 'He |got repaired| his car.', good: 'He |got| his car |repaired|.', why: 'الحاجة (his car) بتيجي قبل التصريف التالت على طول، مفيش فعل تاني بينهم.' }
    ]
  },

  /* ---------- تدريب ---------- */
  practice: {
    ico: 'target',
    title: 'تدريب سريع',
    en: 'Quick drill',
    note: 'ثمانية مواقف بالعربي. اختار الجملة الإنجليزية اللي بتقول نفس المعنى بالظبط. الإجابة بتظهر على طول مع السبب.',
    items: [
      {
        ar: 'عايز أغسل العربية بنفسي.',
        opts: [{ t: 'I want to wash my car.', ok: true }, { t: 'I want to get my car washed.' }],
        why: 'بنفسي = إنت اللي بتغسل، فالجملة العادية من غير get.'
      },
      {
        ar: 'ودّيت الموبايل يتصلح عند محل.',
        opts: [{ t: 'I fixed my phone.' }, { t: 'I got my phone fixed.', ok: true }],
        why: 'حد تاني عمل الشغل = get + my phone + fixed.'
      },
      {
        ar: 'جبت نجار يعمل لي الدولاب.',
        opts: [
          { t: 'I got a carpenter to make the wardrobe.', ok: true },
          { t: 'I got a carpenter make the wardrobe.' },
          { t: 'I made a carpenter the wardrobe.' }
        ],
        why: 'مع الشخص بنقول get + شخص + to + فعل. وhave + شخص + فعل أصلي صح كمان: I had a carpenter make it.'
      },
      {
        ar: 'الشقة اتنضفت قبل الضيوف (مش أنا اللي نضّفت).',
        opts: [{ t: 'I cleaned the flat before the guests came.' }, { t: 'I got the flat cleaned before the guests came.', ok: true }],
        why: 'مش إنت اللي عملتها = get + the flat + cleaned.'
      },
      {
        ar: 'هغيّر الشبابيك، وحد تاني هو اللي هيغيّرها.',
        opts: [{ t: 'I\'m going to replace the windows.' }, { t: 'I\'m going to get the windows replaced.', ok: true }],
        why: 'النية إن حد يغيّرها = get + the windows + replaced.'
      },
      {
        ar: 'اتسرق مني الموبايل في المترو.',
        opts: [{ t: 'I got my phone stolen on the metro.' }, { t: 'I had my phone stolen on the metro.', ok: true }],
        why: 'الحاجة الوحشة اللي حصلت لك بتاخد have مش get.'
      },
      {
        ar: 'لسه ما نضّفتش البدلة (ودّيتها للتنظيف).',
        opts: [
          { t: 'I haven\'t got my suit cleaned yet.' },
          { t: 'I haven\'t had my suit cleaned yet.', ok: true },
          { t: 'I didn\'t got my suit cleaned yet.' }
        ],
        why: 'في المضارع التام السببية = have + had + الحاجة + التصريف التالت.'
      },
      {
        ar: 'عايز أطمن على نظري عند الدكتور.',
        opts: [
          { t: 'I want to get my eyes tested.', ok: true },
          { t: 'I want to test my eyes.' },
          { t: 'I want to get tested my eyes.' }
        ],
        why: 'test my eyes معناها إنت اللي بتعمل الاختبار (زي طالب طب). عند الدكتور = get my eyes tested.'
      }
    ]
  },

  /* ---------- امتحان الوحدة ---------- */
  exam: {
    ico: 'trophy',
    title: 'امتحان الوحدة',
    en: 'Unit test',
    note: 'ستة أسئلة بنفس نظام بنك الأسئلة في الموقع: الاختيارات بتتخلط كل مرة، والإجابة الصح بتظهر مع السبب بعد التسليم.',
    passNote: 'النجاح ٥ من ٦، نفس نسبة باقي اختبارات الموقع (٤ من ٥ = ٨٠٪). المحاولات مفتوحة.',
    items: [
      ['عايز حد يدهن لي البيت. الإنجليزي الصح:',
        ['I want to get my house painted.', 'I want to get my house paint.', 'I want to get painted my house.', 'I want to paint my house painted.'],
        'get + الحاجة (my house) + التصريف التالت (painted).'],
      ['أنا غسلت العربية بنفسي امبارح.',
        ['I washed my car yesterday.', 'I got my car washed yesterday.', 'I had my car washed yesterday.', 'I got washed my car yesterday.'],
        'بنفسي = الجملة العادية، مفيش get ولا have.'],
      ['الترتيب الصح للصيغة السببية:',
        ['get + الحاجة + التصريف التالت (V3)', 'get + التصريف التالت + الحاجة', 'get + الحاجة + الفعل الأصلي', 'have + التصريف التالت + الحاجة'],
        'الحاجة الأول وبعدها التصريف التالت. اللي بيتغير مع الزمن هو get/have بس.'],
      ['جملة «I had my bag stolen on the bus» معناها:',
        ['حد سرق الشنطة مني في الأتوبيس', 'أنا خليت حد يسرق الشنطة', 'أنا سرقت الشنطة بنفسي', 'الشنطة اتكسرت في الأتوبيس'],
        'have + حاجة + التصريف التالت ساعات معناها حاجة وحشة حصلت لك، مش إنك طلبتها.'],
      ['قصّيت شعري عند الحلاق.',
        ['I got my hair cut.', 'I cut my hair.', 'I got cut my hair.', 'I got my hair cutting.'],
        'عند الحلاق = get + my hair + cut (cut تصريفها التالت زي ما هي).'],
      ['هودّي العربية تعمل صيانة بكرة.',
        ['I\'m getting the car serviced tomorrow.', 'I\'m getting the car service tomorrow.', 'I\'m servicing the car tomorrow.', 'I\'m get the car serviced tomorrow.'],
        'serviced مش service، والفعل المساعد بيتصرف: I\'m getting.']
    ]
  }
};
