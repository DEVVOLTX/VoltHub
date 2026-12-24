/* ============================================================
   VoltHub، حزمة الدفعة التانية · ٢١ ديسمبر ٢٠٢٦
   ------------------------------------------------------------
   الملف ده بيشتغل لوحده بعد data.js (وبعد حزمة ١٦ ديسمبر)،
   وبيعمل حاجتين بس، من غير ما نلمس data.js:

   ١) مجالين جداد كاملين:
      • saas   → «بناء وبيع SaaS من الصفر»
      • nocode → «No-Code و Low-Code»

   ٢) أربع مراحل جوه مجالات موجودة:
      • uiux  → «UX Writing: الكلام جوه الواجهة»
      • cyber → «الأمن السيبراني للأطفال والعائلات»
      • ai    → «الذكاء الاصطناعي للبزنس»
      • data  → «Data Storytelling: من الرقم للحكاية»

   قواعد ثابتة (نفس حزمة ديسمبر):
   - ids الخطوات بالشكل <fieldId>:x<رقم المرحلة>:<رقم الخطوة> عشان
     ماتتعارضش مع أي خطوة قديمة.
   - كل اللينكات الخارجية اتفحصت فعلًا (٢١ ديسمبر ٢٠٢٦) وبتفتح،
     وكلها مصادر رسمية أو مجانية. مفيش كورس مقرصن ولا محتوى مدفوع
     بيتقدّم على إنه مجاني.
   - الفيديوهات يوتيوب حقيقي، والعنوان والقناة مأخودين من الفيديو نفسه.
   - كل مرحلة ليها اختبار ٥ أسئلة في data/exams.js (نفس المرحلة).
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
     ١) مجال جديد: بناء وبيع SaaS من الصفر
     ============================================================ */
  var saas = {
    id: 'saas',
    name: 'بناء وبيع SaaS من الصفر',
    en: 'Build & Sell SaaS',
    icon: 'server',
    tagline: 'من وجع حقيقي بيدفع فيه الناس، لمنتج صغير بيشتغل، لتسعير بالأرقام، لصفحة بيع ودفع، لأول ١٠ عملاء بيدفعوا كل شهر.',
    level: 'من الصفر، ينفع لو بتبرمج، وينفع لو هتبني بأدوات جاهزة',
    duration: '٥ مراحل · ٢٠ خطوة',
    tools: ['pricing', 'breakeven', 'invoice', 'seomap', 'marketing'],
    templates: ['project-plan', 'invoice', 'readme'],
    outline: ['فكرة من وجع حقيقي', 'MVP في ٣٠ يوم', 'تسعير الاشتراك', 'صفحة البيع والدفع', 'أول ١٠ عملاء والاحتفاظ'],
    phases: [
      {
        title: 'الفكرة: من وجع حقيقي لمنتج',
        note: 'أغلب المنتجات مش بتفشل في الكود، بتفشل إنها بتحل مشكلة حد مش مستعد يدفع فيها. المرحلة دي بتخليك تتأكد إن فيه ناس بتتوجع فعلًا، قبل ما تكتب سطر كود واحد.',
        video: { id: '8xsFYYv_jnw', title: 'هل نقدر نبني SaaS كامل بالـ AI؟ | الحلقة 1: التخطيط وبناء الفكرة', channel: 'Ahmed Nagdy - أحمد نجدي', lang: 'ar' },
        steps: [
          {
            title: 'اختار وجع الناس بتدفع فيه فلوس',
            desc: 'الوجع الحقيقي هو اللي حد بيروح يدفع لحد تاني عشان يحله: فواتير، متابعة عملاء، تقارير بتتعمل بالإيد كل شهر، مواعيد بتتنسى. لو مفيش حد بيدفع حاجة دلوقتي عشان المشكلة دي، فأنت مش بتبني منتج، أنت بتخترع سوق.',
            time: 'يوم',
            links: [
              { name: 'Y Combinator، مكتبة الشركات الناشئة', url: 'https://www.ycombinator.com/library' },
              { name: 'Paul Graham، Do Things that Don\'t Scale', url: 'https://paulgraham.com/ds.html' }
            ]
          },
          {
            title: 'اتكلم مع ١٠ من اللي عندهم المشكلة',
            desc: 'ماتسألهمش «هتشتري لو عملت كذا؟»، كلهم هيقولوا أيوه. اسألهم عن آخر مرة حصلت المشكلة: عملتوا إيه؟ دفعوا كام؟ مين تعب فيها؟ الكلام عن الماضي بيدي حقائق، والكلام عن المستقبل بيدي مجاملات.',
            time: 'أسبوع',
            links: [
              { name: 'The Mom Test، الكتاب والموقع الرسمي', url: 'https://www.momtestbook.com/' }
            ]
          },
          {
            title: 'اكتب الفكرة في جملة واحدة',
            desc: '«[اسم المنتج] بيساعد [مين بالظبط] إنه [يوصل لإيه] من غير [الوجع القديم]». لو مش قادر تكتبها في جملة من غير «و» و«كمان»، يبقى الفكرة لسه مش واضحة، وده اللي بيخلي الصفحة والتسعير كله يتلخبط بعدين.',
            time: 'ساعة',
            links: [
              { name: 'Y Combinator، إزاي تعرض فكرتك', url: 'https://www.ycombinator.com/library' }
            ]
          },
          {
            title: 'اختبر الطلب قبل ما تبني',
            desc: 'صفحة واحدة فيها الوعد وزرار «سجّل اهتمامك» أو «احجز مكان قبل الإطلاق». عدد اللي بيسيبوا إيميل، وخصوصًا اللي بيردوا على إيميل متابعة، إشارة أقوى بكتير من رأي أي صاحب.',
            time: '٣ أيام',
            links: [
              { name: 'Stripe Guides، بناء منتج بيتباع', url: 'https://stripe.com/guides' },
              { name: 'أداة تحليل السوق في فولتهب', url: '#/f/saas/tools/seomap' }
            ]
          }
        ]
      },
      {
        title: 'MVP: أقل حاجة تثبت الفكرة',
        note: 'الـ MVP مش نسخة ناقصة من منتج كبير، ده أصغر حاجة تخلّي العميل يستفيد فعلًا ويحكم. القاعدة: لو شلت خطوة والعميل لسه بيوصل للقيمة، يبقى الخطوة دي مش من الـ MVP.',
        steps: [
          {
            title: 'حدد الوظيفة الواحدة اللي بتثبت الفكرة',
            desc: 'اختار وظيفة واحدة بس: الملف اللي بيتحول، التقرير اللي بيتعمل لوحده، المتابعة اللي بتتذكر لوحدها. كل حاجة تانية (لوحة تحكم، إشعارات، تقارير) بتستنى لحد ما حد يدفع في الوظيفة الأساسية.',
            time: 'يومين',
            links: [
              { name: 'Shape Up، الفصل الأول (مجاني)', url: 'https://basecamp.com/shapeup/0.3-chapter-01' }
            ]
          },
          {
            title: 'اختار الستاك اللي يخليك تخلص بسرعة',
            desc: 'اختيار واحد شغال أحسن من عشرة اختيارات مثالية: Next.js للواجهة، Supabase للبيانات والدخول، Vercel للنشر. الثلاثة ببلاش في البداية وبيوصلوا للسوق بسرعة. القرار المهم إنك تختار وتكمّل، مش إنك تقارن.',
            time: 'يوم',
            links: [
              { name: 'Supabase Docs، قاعدة البيانات والدخول', url: 'https://supabase.com/docs' },
              { name: 'Vercel Docs، النشر', url: 'https://vercel.com/docs' }
            ]
          },
          {
            title: 'ابنِ في ٣٠ يوم بخطة أسبوعية',
            desc: 'أربعة أسابيع: بيانات ودخول → الشاشة الأساسية اللي بتعمل الشغل → الدفع → تجربة أول مستخدم. أي حاجة برّه الأربعة دول بتستنى. المشروع اللي بيطول أكتر من شهرين بيستهلك حماسك قبل ما يطلع لناس حقيقية.',
            time: '٣٠ يوم',
            links: [
              { name: 'Shape Up، إزاي تقطّع الشغل', url: 'https://basecamp.com/shapeup' },
              { name: 'Vercel Functions، الجزء اللي على السيرفر', url: 'https://vercel.com/docs/functions' }
            ]
          },
          {
            title: 'أول ١٠ دقايق عند المستخدم الجديد',
            desc: 'أهم شاشة في المنتج هي اللي بعد التسجيل على طول. لازم المستخدم يوصل لأول فايدة قبل ما يمل: قلل الخطوات، املأ البيانات بدل ما تسأله، ووريه نتيجة حقيقية على بياناته هو، مش شاشة فاضية بتقول «مرحبًا».',
            time: 'أسبوع',
            links: [
              { name: 'حاسبة التسعير في فولتهب', url: '#/f/saas/tools/pricing' }
            ]
          }
        ]
      }
      ,
      {
        title: 'التسعير: أرقام مش إحساس',
        note: 'السعر مش رقم بتحبه، ده قرار بيع. المرحلة دي بتحدد النموذج (لكل مستخدم ولا استهلاك ولا سعر ثابت)، وتحسب تكلفتك وهامشك، وتطلع خطط مفهومة للعميل.',
        video: { id: 'yRx4nfKSUCA', title: 'مش هتحتاج فكرة معقدة! مشروع SaaS بسيط تقدر تطوره وتبيعه', channel: 'Mohamed Elryan', lang: 'ar' },
        steps: [
          {
            title: 'اختار نموذج التسعير من طريقة استخدام المنتج',
            desc: 'لو القيمة بتزيد مع عدد الناس اللي بيستخدموه → سعر لكل مستخدم. لو القيمة في حجم الاستخدام (رسايل، تحليلات، تخزين) → سعر بالاستهلاك. ولو المنتج بيحل مشكلة واحدة صغيرة → سعر ثابت بسيط. النموذج الغلط بيخلي العميل الصغير يهرب والكبير يدفع أقل من حقه.',
            time: 'يومين',
            links: [
              { name: 'حاسبة التسعير والهامش في فولتهب', url: '#/f/saas/tools/pricing' },
              { name: 'Stripe، إزاي بتشتغل الاشتراكات', url: 'https://stripe.com/docs/billing/subscriptions/overview' }
            ]
          },
          {
            title: 'حدد السعر من القيمة ومن السوق',
            desc: 'السعر بيتحدد من حاجتين: قد إيه المشكلة بتكلف العميل دلوقتي (وقت أو فلوس)، وبكام بيبيعوا الحلول المشابهة. لو بتوفر على عميل ١٠ ساعات في الشهر، سعرك بيقارن بالوقت ده، مش بتكلفة السيرفر.',
            time: 'يومين',
            links: [
              { name: 'Stripe Guides، تسعير المنتجات الرقمية', url: 'https://stripe.com/guides' },
              { name: 'حاسبة ROI وCAC في فولتهب', url: '#/f/saas/tools/marketing' }
            ]
          },
          {
            title: 'احسب تكلفتك وهامشك قبل ما تحط سعر',
            desc: 'اجمع تكلفة الاستضافة وقاعدة البيانات والموديل (لو فيه AI) وبوابة الدفع، واضربها في عدد المستخدمين المتوقع. لو الهامش أقل من ٦٠٪ في منتج برمجي، السعر واطي أو الاستهلاك عالي، والحالتين بيتحلوا قبل الإطلاق مش بعده.',
            time: 'يوم',
            links: [
              { name: 'حاسبة نقطة التعادل في فولتهب', url: '#/f/saas/tools/breakeven' },
              { name: 'Stripe، الأسعار والعمولة', url: 'https://stripe.com/pricing' }
            ]
          },
          {
            title: 'تلات خطط + تجربة واضحة',
            desc: 'خطة صغيرة للبداية، خطة للعميل الجدي، وخطة للفريق. التجربة المجانية بتنجح لما تكون ٧ أو ١٤ يوم وبفيزا أو بحد استخدام، التجربة المفتوحة بلا حد بتجيب ناس بتستهلك وتمشي. وكل خطة لازم يكون فيها سبب واضح إنه يترقّى.',
            time: 'يومين',
            links: [
              { name: 'Paddle، الأسعار والضرائب', url: 'https://www.paddle.com/pricing' },
              { name: 'مولّد الفواتير في فولتهب', url: '#/f/saas/tools/invoice' }
            ]
          }
        ]
      },
      {
        title: 'صفحة البيع والدفع',
        note: 'الصفحة هي البائع بتاعك: وعد واضح، دليل، وزرار. والدفع لازم يشتغل لوحده، الاشتراك بيبدأ، بيفشل، بيتجدد، بيتلغي، وكل ده من غير ما تلمس حاجة بإيدك.',
        video: { id: 'Gex3hmp-9gs', title: 'Claude Code + Stripe | كيف تضيف نظام الدفع والاشتراكات إلى مشروعك', channel: 'Nid Academy', lang: 'ar' },
        steps: [
          {
            title: 'صفحة الهبوط: وعد + دليل + زرار',
            desc: 'فوق: الوعد في سطر واحد لمن مين. بعدها تلات حاجات بتثبت إنه شغال: صورة من المنتج نفسه، نتيجة بالأرقام، ورأي عميل حقيقي باسمه. آخر حاجة: زرار واحد متكرر بنفس الكلام، «ابدأ مجانًا» مش خمس أزرار مختلفة.',
            time: '٣ أيام',
            links: [
              { name: 'Stripe Guides، صفحات الدفع اللي بتبيع', url: 'https://stripe.com/guides' },
              { name: 'تحليل كلمات البحث في فولتهب', url: '#/f/saas/tools/seomap' }
            ]
          },
          {
            title: 'الدفع والاشتراكات: Stripe وPaddle وPaymob',
            desc: 'Stripe عالمي وقوي بس محتاج كيان/حساب يقدر يستقبل. Paddle بياخد الضرايب والفوترة على نفسه (Merchant of Record) مقابل عمولة أعلى. Paymob أسهل للعميل المصري اللي بيدفع بالجنيه. اختار على حسب جمهورك، وماتدمجش التلاتة مع بعض.',
            time: 'أسبوع',
            links: [
              { name: 'Stripe Billing، التوثيق', url: 'https://stripe.com/docs/billing' },
              { name: 'Paddle، الاشتراكات والضرائب', url: 'https://paddle.com/' },
              { name: 'Paymob، المدفوعات في مصر', url: 'https://www.paymob.com/' }
            ]
          },
          {
            title: 'الـ webhooks: الاشتراك بيبدأ ويقف لوحده',
            desc: 'ماتعتمدش على إن العميل رجع لصفحة النجاح، ممكن يقفل المتصفح. الحقيقة بتيجي من الـ webhook: حدث دفع ناجح، فشل تجديد، إلغاء، استرجاع. كل حدث بيغيّر حالة الاشتراك في قاعدة بياناتك، والصلاحية بتتحسب من الحالة دي.',
            time: '٣ أيام',
            links: [
              { name: 'Stripe، استقبال الأحداث في webhook', url: 'https://stripe.com/docs/webhooks' },
              { name: 'Stripe Checkout، صفحة الدفع الجاهزة', url: 'https://stripe.com/docs/payments/checkout' }
            ]
          },
          {
            title: 'الأمان والامتثال: مفاتيح، فواتير، ضرائب',
            desc: 'المفاتيح السرية على السيرفر بس، أي مفتاح في كود الواجهة بيتقرا في ثانية. الفواتير لازم تتسجل برقم ضريبي لو بتبيع لشركات، والضرايب بتختلف حسب بلد العميل. لو مش عايز تدخل ده، Paddle أو Stripe Tax بياخدوه عنك مقابل فلوس.',
            time: 'أسبوع',
            links: [
              { name: 'Stripe، الأمان والمفاتيح', url: 'https://stripe.com/docs/keys' },
              { name: 'Supabase، الصلاحيات والدخول', url: 'https://supabase.com/docs/guides/auth' }
            ]
          }
        ]
      },
      {
        title: 'أول ١٠ عملاء والاحتفاظ',
        note: 'أول ١٠ عملاء مش هيجوا من إعلان، هيجوا منك أنت. المرحلة دي عن البيع بإيدك، وبعدها عن إن العميل يفضل مدة أطول، لأن الاحتفاظ أرخص من إنك تجيب عميل جديد كل شهر.',
        steps: [
          {
            title: 'اطلب أول ١٠ عملاء بإيدك',
            desc: 'كل عميل من العشرة دول بيتظبط لوحده: مكالمة، إعداد حساب، متابعة. ده مش مضيعة وقت، ده اللي بيوريك فين المنتج بيكسر. أول ١٠ عملاء بيعلموك أكتر من ١٠٠٠ زائر.',
            time: 'شهر',
            links: [
              { name: 'Paul Graham، Do Things that Don\'t Scale', url: 'https://paulgraham.com/ds.html' },
              { name: 'Y Combinator، مكتبة النمو', url: 'https://www.ycombinator.com/library' }
            ]
          },
          {
            title: 'قنوات بتجيب عملاء بميزانية صفر',
            desc: 'مكان واحد بيلاقي فيه جمهورك وبيسأل فيه أسئلة: مجموعة، سبرديت، قناة، أو منتدى. جاوب بجد من غير سبام، وحط لينك المنتج في البروفايل. المحتوى اللي بيحل مشكلة صغيرة (قالب، أداة، شرح) بيجيب زوار بيفهموا المنتج قبل ما يدخلوا.',
            time: 'شهر',
            links: [
              { name: 'Stripe Guides، النمو والاحتفاظ', url: 'https://stripe.com/guides' },
              { name: 'Hacker News، Show HN', url: 'https://news.ycombinator.com/' }
            ]
          },
          {
            title: 'الاحتفاظ: ليه الناس بتلغي',
            desc: 'الـ churn بيتقاس كل شهر: نسبة اللي ألغوا من إجمالي المشتركين. أسبابه الحقيقية تلاتة: مالقاش قيمة في أول أسبوع، مالقاش سبب يفتكر المنتج، أو حاجة باظت. الأول والثاني بيتحلوا بالـ onboarding وبإيميل/إشعار بيوري نتيجة حقيقية.',
            time: 'مستمر',
            links: [
              { name: 'Stripe Billing، إدارة الاشتراكات والإلغاء', url: 'https://stripe.com/docs/billing' }
            ]
          },
          {
            title: 'قرار: كبّر ولا غيّر',
            desc: 'بعد ١٠ عملاء بيدفعوا عندك رقمين: تكلفة اكتساب العميل (CAC) وقيمة العميل على مدار حياته (LTV). لو LTV أكبر من CAC بـ٣ مرات، فيه مكان تكبّر. لو أقل، المشكلة في السعر أو القيمة، والزيادة في الإعلان هتخسرك أسرع.',
            time: 'أسبوع',
            links: [
              { name: 'حاسبة ROI وCAC في فولتهب', url: '#/f/saas/tools/marketing' },
              { name: 'حاسبة نقطة التعادل', url: '#/f/saas/tools/breakeven' }
            ]
          }
        ]
      }
    ],
    courses: [
      {
        name: 'Build & Sell AI SaaS Products، كورس كامل',
        provider: 'يوتيوب، Nate Herk',
        url: 'https://www.youtube.com/watch?v=IVx8OSMbTss',
        price: 'مجاني',
        cert: false,
        note: 'كورس ساعتين إنجليزي بيبني فيه منتج SaaS من الفكرة للبيع، مناسب كمرجع عملي بعد ما تخلص المراحل.',
        group: 'مجاني · إنجليزي'
      },
      {
        name: 'سلسلة بناء SaaS بالـ AI، الحلقة الأولى',
        provider: 'يوتيوب، أحمد نجدي',
        url: 'https://www.youtube.com/watch?v=8xsFYYv_jnw',
        price: 'مجاني',
        cert: false,
        note: 'عربي: التخطيط وبناء الفكرة خطوة بخطوة، وبيظهر فيه شكل المنتج النهائي.',
        group: 'مجاني · عربي'
      },
      {
        name: 'مشروع SaaS بسيط تقدر تطوره وتبيعه',
        provider: 'يوتيوب، Mohamed Elryan',
        url: 'https://www.youtube.com/watch?v=yRx4nfKSUCA',
        price: 'مجاني',
        cert: false,
        note: 'عربي: اختيار فكرة صغيرة قابلة للتنفيذ بدل فكرة كبيرة مش هتخلص.',
        group: 'مجاني · عربي'
      },
      {
        name: 'إضافة الدفع والاشتراكات بـ Stripe',
        provider: 'يوتيوب، Nid Academy',
        url: 'https://www.youtube.com/watch?v=Gex3hmp-9gs',
        price: 'مجاني',
        cert: false,
        note: 'عربي: ربط Stripe بالمشروع خطوة بخطوة، مناسب لمرحلة صفحة البيع والدفع.',
        group: 'مجاني · عربي'
      },
      {
        name: 'Startup Library',
        provider: 'Y Combinator',
        url: 'https://www.ycombinator.com/library',
        price: 'مجاني',
        cert: false,
        note: 'مكتبة محاضرات وأدلة من YC عن الفكرة والعميل الأول والتسعير والنمو. مجانية بالكامل.',
        group: 'مجاني · إنجليزي'
      },
      {
        name: 'Stripe Guides',
        provider: 'Stripe',
        url: 'https://stripe.com/guides',
        price: 'مجاني',
        cert: false,
        note: 'أدلة عملية في التسعير والاشتراكات وصفحات الدفع، مكتوبة من شركة بتشتغل مع آلاف المنتجات.',
        group: 'مجاني · إنجليزي'
      },
      {
        name: 'Shape Up',
        provider: 'Basecamp (كتاب أونلاين)',
        url: 'https://basecamp.com/shapeup',
        price: 'مجاني',
        cert: false,
        note: 'طريقة كاملة لتقطيع الشغل وتحديد وقت المشروع، بتنفع كتير في مرحلة الـ MVP.',
        group: 'مجاني · إنجليزي'
      }
    ],
    books: [
      {
        title: 'The Mom Test',
        author: 'Rob Fitzpatrick',
        url: 'https://www.momtestbook.com/',
        note: 'إزاي تسأل الناس عن مشكلتهم من غير ما تجاملوا. أقصر كتاب بيغيّر طريقة كلامك مع العميل.',
        free: false
      },
      {
        title: 'Shape Up',
        author: 'Ryan Singer، Basecamp',
        url: 'https://basecamp.com/shapeup',
        note: 'الشغل في دورات ٦ أسابيع، وقرار «نكمّل ولا نقطع» بدل مشروع بيمطط نفسه.',
        free: true
      }
    ]
  };
  /* ============================================================
     ٢) مجال جديد: No-Code و Low-Code
     ============================================================ */
  var nocode = {
    id: 'nocode',
    name: 'بدون كود: No-Code / Low-Code',
    en: 'No-Code & Low-Code',
    icon: 'toolbox',
    tagline: 'تبني موقع أو تطبيق شغال من غير ما تكتب كود: Webflow للواقع، Bubble لتطبيقات الويب، FlutterFlow للموبايل، Framer للصفحات، وكله مربوط بـAirtable وn8n.',
    level: 'من الصفر، مش محتاج خبرة برمجة',
    duration: '٥ مراحل · ١٥ خطوة',
    tools: ['flowchart', 'pwastarter', 'seomap', 'json', 'qr'],
    templates: ['project-plan', 'api-spec', 'seo-audit'],
    outline: ['امتى No-Code صح', 'موقع بـWebflow', 'تطبيق ويب بـBubble', 'موبايل بـFlutterFlow', 'الربط والأتمتة والشغل'],
    phases: [
      {
        title: 'الأساس: امتى No-Code صح وامتى لأ',
        note: 'الـNo-Code مش «برمجة للضعفاء»، ده اختيار هندسي ليه تكلفة وحدود. المرحلة دي بتخليك تعرف امتى توفر شهور، وامتى تدفع الشهر ده كله بعدين.',
        video: { id: '6FYwWO_5QzE', title: 'ما هي منصة Bubble.io؟ تعلّم بناء تطبيقات ويب بدون كود', channel: 'No Code Ninja', lang: 'ar' },
        steps: [
          {
            title: 'الفرق بين No-Code وLow-Code وامتى تحتاج كود',
            desc: 'No-Code: كل حاجة بالضغط والمنطق المرئي (Bubble، Webflow، FlutterFlow). Low-Code: نفس الفكرة بس بتكتب أجزاء صغيرة (Airtable Scripting، Retool). الكود الخالص بتحتاجه لما يكون عندك منطق معقد جدًا، أو أداء عالي، أو تكامل مش مدعوم.',
            time: 'يوم',
            links: [
              { name: 'Bubble Docs، البدء', url: 'https://manual.bubble.io/help-guides' },
              { name: 'Webflow University، أساسيات', url: 'https://university.webflow.com/' }
            ]
          },
          {
            title: 'حدود المنصة: التكلفة الشهرية وملكية البيانات',
            desc: 'قبل ما تبني، اعرف تلات أرقام: سعر الباقة اللي هتحتاجها لما المستخدمين يزيدوا، حد الأداء (عدد العمليات في الدقيقة)، وإزاي تطلّع بياناتك لو حبيت تسيب المنصة. المشروع اللي بيقفل على منصة واحدة بيبقى قرار تجاري مش تقني بس.',
            time: 'يومين',
            links: [
              { name: 'FlutterFlow، المنصة', url: 'https://www.flutterflow.io/' },
              { name: 'Softr، تطبيقات داخلية', url: 'https://www.softr.io/pricing' }
            ]
          },
          {
            title: 'اختار المنصة من نوع المنتج مش من شهرتها',
            desc: 'موقع تعريفي أو بورتفوليو → Webflow أو Framer. تطبيق ويب فيه حسابات وبيانات ومدفوعات → Bubble. تطبيق موبايل → FlutterFlow. أداة داخلية لفريق أو شركة → Retool أو Glide أو Softr. اختيار المنصة الغلط بيكلفك إعادة بناء كل حاجة.',
            time: 'يوم',
            links: [
              { name: 'Glide، تطبيقات من بياناتك', url: 'https://www.glideapps.com/' },
              { name: 'Retool، أدوات داخلية', url: 'https://www.retool.com/' }
            ]
          }
        ]
      },
      {
        title: 'Webflow: موقع احترافي',
        note: 'Webflow بيطلع كود HTML/CSS نظيف، فالصفحة سريعة وبتتحسّن في جوجل. الفرق إنك بتشتغل بمنطق الـCSS نفسه، فاهم ده، بتتحكم في أي تصميم.',
        video: { id: 'pZK1iRErKnk', title: 'حول تصميمك لموقع مجانا في ثواني باستخدام Figma to Webflow plugin', channel: 'Ehab Fayez', lang: 'ar' },
        steps: [
          {
            title: 'أساسيات لازم تعرفها قبل ما تفتح Webflow',
            desc: 'الصندوق (box model): كل عنصر ليه محتوى وحشو وحدود ومسافة. الترتيب (flex وgrid) هو اللي بيخلي الصفحة تتظبط على أي شاشة. لو فهمت الاتنين دول، Webflow بيبقى سهل، من غيرهم بيبقى تخمين.',
            time: '٣ أيام',
            links: [
              { name: 'Webflow University، دورة الأساسيات', url: 'https://university.webflow.com/courses' }
            ]
          },
          {
            title: 'ابنِ صفحة كاملة: هيكل، ستايل، استجابة',
            desc: 'الترتيب الصح: حط العناصر كلها الأول (section، container، heading، paragraph، button) من غير ألوان، بعدها اعمل كلاسات بأسماء واضحة (hero-title، card، btn-primary)، بعدها ظبط الشاشات: ديسكتوب → تابلت → موبايل.',
            time: 'أسبوع',
            links: [
              { name: 'Webflow University، تصميم متجاوب', url: 'https://university.webflow.com/' },
              { name: 'Webflow، المنصة', url: 'https://webflow.com/' }
            ]
          },
          {
            title: 'الـCMS والنشر والدومين والـSEO',
            desc: 'الـCMS بيخليك تعمل قالب واحد وتضيف مقالات أو مشاريع كعناصر. قبل النشر: عنوان ووصف لكل صفحة، صورة مشاركة، sitemap، ودومين مربوط. الصفحة اللي مش متظبطة في العنوان والوصف بتضيع في جوجل مهما كان شكلها حلو.',
            time: '٣ أيام',
            links: [
              { name: 'أداة تحليل SEO في فولتهب', url: '#/f/nocode/tools/seomap' },
              { name: 'Webflow، النشر والدومين', url: 'https://university.webflow.com/' }
            ]
          }
        ]
      },
      {
        title: 'Bubble: تطبيق ويب كامل',
        note: 'Bubble أقرب حاجة لبرمجة من غير كود: جداول، منطق، صلاحيات، وAPI. لو عايز منتج فيه تسجيل دخول وبيانات ومدفوعات، ده المكان.',
        video: { id: 'uG8KuvAIeyg', title: 'Welcome to Bubble: Introduction [1/10]', channel: 'Bubble', lang: 'en' },
        steps: [
          {
            title: 'الجداول والأنواع: ارسم البيانات قبل الشاشات',
            desc: 'قبل أي تصميم، اكتب الأنواع: User، Company، Order، Item، وكل نوع فيه إيه وعلاقته بالتانى. تطبيق Bubble بيتبني على البيانات، ولو الجداول غلط هتعيد الشغل كله بعد أول عشر مستخدمين.',
            time: 'يومين',
            links: [
              { name: 'Bubble Docs، البيانات', url: 'https://manual.bubble.io/' }
            ]
          },
          {
            title: 'الـworkflows والمنطق',
            desc: 'كل زرار بيعمل workflow: خطوات بالترتيب، شروط، وتغيير في البيانات. ابدأ من اللي المستخدم بيعمله (ضغط، إدخال، تحميل صفحة) وابني وراه خطوة واحدة كل مرة، واختبر بعد كل خطوة بدل ما تبني عشرين وتدور على الغلط.',
            time: 'أسبوع',
            links: [
              { name: 'Bubble Docs، الـworkflows', url: 'https://manual.bubble.io/' }
            ]
          },
          {
            title: 'الصلاحيات والنشر والـAPI',
            desc: 'كل جدول ليه قواعد خصوصية: مين يقدر يقرا إيه ومين يكتب إيه. من غير القواعد دي أي مستخدم يقدر يشوف بيانات غيره. بعدها انشر على دومين، واربط الدفع والـAPI لو محتاج.',
            time: '٣ أيام',
            links: [
              { name: 'Bubble Docs، الخصوصية والصلاحيات', url: 'https://manual.bubble.io/help-guides' },
              { name: 'Stripe Checkout، صفحة دفع جاهزة', url: 'https://stripe.com/docs/payments/checkout' }
            ]
          }
        ]
      },
      {
        title: 'FlutterFlow: تطبيق موبايل',
        note: 'FlutterFlow بيطلع كود Flutter حقيقي، يعني تقدر تنشر على المتاجر وتكمّل بالكود بعدين لو احتجت. أنسب اختيار لو المنتج موبايل بالأساس.',
        video: { id: 'wOAyiW3vVVM', title: '1- Intro to the Grocery Shopping App Course - Without Code By FluterFlow - (بالعربي)', channel: 'Abdullah Khudher - عبدالله خضر', lang: 'ar' },
        steps: [
          {
            title: 'الواجهة والـwidgets',
            desc: 'كل حاجة في FlutterFlow widget: نص، صورة، زر، قائمة، حاوية. ابنِ الشاشات بالترتيب اللي المستخدم بيمشي فيه، واستخدم الـcomponents للحاجات المتكررة عشان أي تعديل يتحل من مكان واحد.',
            time: 'أسبوع',
            links: [
              { name: 'FlutterFlow Docs، البدء', url: 'https://docs.flutterflow.io/' },
              { name: 'قائمة فلاترفلو بالعربي، يوتيوب', url: 'https://www.youtube.com/playlist?list=PL9Q3rAsQRNCdyZQXtKN0t8WYXDwRFz1yC' }
            ]
          },
          {
            title: 'الربط بـFirebase أو Supabase',
            desc: 'FlutterFlow بيشتغل مع الاتنين: Firebase أسرع في الإعداد، Supabase أقرب لـSQL وبيخليك تتحكم في البيانات. اعمل المصادقة الأول (تسجيل ودخول)، وبعدها اربط الشاشات بالجداول.',
            time: 'أسبوع',
            links: [
              { name: 'FlutterFlow، الموارد والشروحات', url: 'https://docs.flutterflow.io/resources/' },
              { name: 'Supabase Docs', url: 'https://supabase.com/docs' }
            ]
          },
          {
            title: 'البناء والنشر على المتاجر',
            desc: 'المتاجر ليها شروط: أيقونة، صور، وصف، سياسة خصوصية، وسكرين شوتس. جهّزهم قبل البناء عشان ماتتعطلش أسبوع في المراجعة. جرّب نسخة تجريبية على جهاز حقيقي قبل الرفع.',
            time: 'أسبوع',
            links: [
              { name: 'FlutterFlow، النشر', url: 'https://www.flutterflow.io/' },
              { name: 'مولّد PWA في فولتهب', url: '#/f/nocode/tools/pwastarter' }
            ]
          }
        ]
      },
      {
        title: 'الربط والأتمتة والشغل',
        note: 'قيمة الـNo-Code الحقيقية في الربط: أداة بتاخد بيانات من مكان وتحطها في مكان تاني من غير ما حد ينسخ ويلزق. ودي بالظبط اللي بتتباع كخدمة للشركات الصغيرة.',
        steps: [
          {
            title: 'اربط الأدوات: n8n وZapier وMake',
            desc: 'n8n مفتوح المصدر وتقدر تشغله على سيرفرك، Zapier أسهل وأغلى، Make وسط بينهم بسيناريوهات مرئية. القاعدة: ابدأ بمشهد واحد صغير (نموذج جديد → صف في جدول → رسالة)، واختبره ببيانات حقيقية.',
            time: 'أسبوع',
            links: [
              { name: 'n8n Docs، الـworkflows', url: 'https://docs.n8n.io/workflows/' },
              { name: 'Zapier، المدونة والشروحات', url: 'https://zapier.com/blog/' }
            ]
          },
          {
            title: 'Airtable وNotion كقاعدة بيانات',
            desc: 'الاتنين بينفعوا قاعدة بيانات لمنتج صغير: جداول، حقول، وربط بينها. Airtable أقوى في العلاقات والواجهات، Notion أقرب للمحتوى والمستندات. حدد الحقول قبل ما تبني عشان التقارير ماتبقاش عك.',
            time: '٣ أيام',
            links: [
              { name: 'Airtable، قوالب جاهزة', url: 'https://www.airtable.com/templates' },
              { name: 'Notion', url: 'https://www.notion.com/' }
            ]
          },
          {
            title: 'التسعير والتسليم للعميل',
            desc: 'سعّر على القيمة مش على عدد الشاشات: موقع ٥ صفحات غير نظام حجز كامل. سلّم في مراحل: تصميم → بناء → تجربة → تسليم مع فيديو شرح وحساب إدارة. حدد بوضوح إيه اللي برّه الاتفاق (تعديلات، محتوى، صيانة).',
            time: 'مستمر',
            links: [
              { name: 'مخطط سير التسليم في فولتهب', url: '#/f/nocode/tools/flowchart' },
              { name: 'Softr، أسعار المنصات للمقارنة', url: 'https://www.softr.io/pricing' }
            ]
          }
        ]
      }
    ],
    courses: [
      {
        name: 'Webflow University، كورسات مجانية',
        provider: 'Webflow',
        url: 'https://university.webflow.com/courses',
        price: 'مجاني',
        cert: false,
        note: 'أشمل مصدر لتعلم Webflow: من الأساسيات للـCMS والتفاعل. مجاني بالكامل.',
        group: 'مجاني · إنجليزي'
      },
      {
        name: 'Bubble Docs، الدليل الرسمي',
        provider: 'Bubble',
        url: 'https://manual.bubble.io/help-guides',
        price: 'مجاني',
        cert: false,
        note: 'المرجع الرسمي للبيانات والـworkflows والخصوصية. أفضل من أي كورس قديم لأن المنصة بتتحدث.',
        group: 'مجاني · إنجليزي'
      },
      {
        name: 'FlutterFlow Studio Docs',
        provider: 'FlutterFlow',
        url: 'https://docs.flutterflow.io/',
        price: 'مجاني',
        cert: false,
        note: 'التوثيق الرسمي من الشاشات للنشر، وفيه مسارات للمبتدئين.',
        group: 'مجاني · إنجليزي'
      },
      {
        name: 'Framer Academy',
        provider: 'Framer',
        url: 'https://www.framer.com/academy/',
        price: 'مجاني',
        cert: false,
        note: 'كورسات قصيرة لبناء صفحات ومواقع بـFramer، أسرع من Webflow لو الموقع بسيط.',
        group: 'مجاني · إنجليزي'
      },
      {
        name: 'n8n Docs، الأتمتة',
        provider: 'n8n',
        url: 'https://docs.n8n.io/',
        price: 'مجاني',
        cert: false,
        note: 'شرح الـworkflows والعقد (nodes)، الأساس لو هتشتغل أتمتة للعملاء.',
        group: 'مجاني · إنجليزي'
      },
      {
        name: 'كورس بناء تطبيق بـBubble بالعربي',
        provider: 'يوتيوب، No Code Ninja',
        url: 'https://www.youtube.com/watch?v=6FYwWO_5QzE',
        price: 'مجاني',
        cert: false,
        note: 'عربي: أول درس في كورس No-Code بيعرّفك على Bubble وإزاي تبني تطبيق ويب من غير كود.',
        group: 'مجاني · عربي'
      },
      {
        name: 'كورس تطبيق موبايل بـFlutterFlow بالعربي',
        provider: 'يوتيوب، عبدالله خضر',
        url: 'https://www.youtube.com/watch?v=wOAyiW3vVVM',
        price: 'مجاني',
        cert: false,
        note: 'عربي: بناء تطبيق كامل خطوة بخطوة (سلسلة دروس)، مناسب لمرحلة الموبايل.',
        group: 'مجاني · عربي'
      },
      {
        name: 'من Figma لـWebflow في دقايق',
        provider: 'يوتيوب، Ehab Fayez',
        url: 'https://www.youtube.com/watch?v=pZK1iRErKnk',
        price: 'مجاني',
        cert: false,
        note: 'عربي: تحويل تصميم Figma لموقع Webflow، بيوفر وقت كبير لو بتشتغل تصميم وبناء.',
        group: 'مجاني · عربي'
      }
    ],
    books: []
  };

  stamp('saas', saas.phases, 0, 'p');
  stamp('nocode', nocode.phases, 0, 'p');
  D.fields.push(saas);
  D.fields.push(nocode);

  /* ============================================================
     ٣) مراحل جديدة جوه مجالات موجودة (بدون كارت جديد)
     ============================================================ */
  var ADD_PHASES = {
    uiux: [
      {
        title: 'UX Writing: الكلام جوه الواجهة',
        note: 'الكلام جزء من التصميم مش حاجة بتتكتب بعده: الزرار، رسالة الخطأ، الشاشة الفاضية، وإشعار الحذف. الكلمة الغلط بتوقف المستخدم زي الزرار الغلط بالظبط، والفرق إن الزرار الغلط بيتشاف، والكلمة الغلط بتعدّي.',
        video: { id: '-q4JmyYc9Fc', title: 'تصميم محتوى مقروء | اليوم العالمي لقابلية الاستخدام (USABILITY)', channel: 'UX Writing بالعربية', lang: 'ar' },
        steps: [
          {
            title: 'الفرق بين UX Writing وContent Design',
            desc: 'UX Writing هو الكلام اللي جوه المنتج (أزرار، أخطاء، تلميحات). Content Design أوسع: بيحدد إيه المحتوى اللي محتاجينه أصلًا ومكانه. الاتنين بيسألوا نفس السؤال: المستخدم محتاج يعرف إيه في اللحظة دي عشان يكمّل؟',
            time: 'يوم',
            links: [
              { name: 'NN/g، دليل UX Writing', url: 'https://www.nngroup.com/articles/ux-writing-study-guide/' },
              { name: 'Shopify Polaris، إرشادات المحتوى', url: 'https://polaris.shopify.com/content' }
            ]
          },
          {
            title: 'قواعد الوضوح: فعل، صوت، طول',
            desc: 'ابدأ بفعل واضح («احفظ»، «احجز»)، خاطب المستخدم بصوت مباشر، واقصر الجملة لأقل عدد كلمات بيوصّل المعنى. «تم حفظ التغييرات بنجاح» أطول وأبرد من «اتحفظ». الطول مش جمال، الطول وقت قراءة.',
            time: '٣ أيام',
            links: [
              { name: 'Material Design 3، تصميم المحتوى', url: 'https://m3.material.io/foundations/content-design/overview' },
              { name: 'Google، دليل أسلوب الكتابة', url: 'https://developers.google.com/style' }
            ]
          },
          {
            title: 'الحالات الحرجة: الأخطاء، الفراغات، الحذف',
            desc: 'رسالة الخطأ بتقول إيه حصل وإيه اللي يعمله دلوقتي، مش «حدث خطأ». الشاشة الفاضية بتشرح إيه اللي هيحصل لو ضاف أول عنصر. شاشة الحذف بتقول إيه اللي بيتمسح وهل ينفع يترجع، وبتخلي زرار الحذف مختلف عن زرار الإلغاء.',
            time: 'أسبوع',
            links: [
              { name: 'Microsoft Writing Style Guide', url: 'https://learn.microsoft.com/en-us/style-guide/welcome/' },
              { name: 'Plain Language، إرشادات الوضوح', url: 'https://www.plainlanguage.gov/guidelines/' }
            ]
          },
          {
            title: 'النبرة والاختبار: كلامك بيتقاس',
            desc: 'النبرة بتتغير مع الموقف: تطمين في النجاح، هدوء ومساعدة في الخطأ، صراحة في الحذف. اختبرها زي أي تصميم: حط نصين جنب بعض، اسأل ٥ مستخدمين يفهموا إيه، وخد اللي بيتفهم من أول مرة. الكلمة اللي محتاجة شرح مكتوبة غلط.',
            time: 'أسبوع',
            links: [
              { name: 'NN/g، دراسة حالات وأمثلة', url: 'https://www.nngroup.com/articles/' },
              { name: 'فاحص تباين الألوان في فولتهب', url: '#/f/uiux/tools/contrast' }
            ]
          }
        ]
      }
    ],
    cyber: [
      {
        title: 'الأمن السيبراني للأطفال والعائلات',
        note: 'الطفل على النت بيقابل استدراج، تنمّر، محتوى مش مناسب، وطلبات صور. الحماية مش تطبيق بتحمله، دي تلات حاجات مع بعض: إعدادات على الجهاز والمنصة، قواعد واضحة في البيت، وقناة كلام مفتوحة تخلي الطفل يقولك قبل ما يدخل في مشكلة.',
        video: { id: 'a5vYpGhExWU', title: 'نصائح موجهة للأطفال - مبادرة نحو انترنت آمن و مفيد', channel: 'وزارة الاتصالات و تكنولوجيا المعلومات - غزة', lang: 'ar' },
        steps: [
          {
            title: 'اعرف الخطر الحقيقي، مش الخوف العام',
            desc: 'أربع مخاطر بتتكرر: حد بيكسب ثقة الطفل عشان يطلب صور أو فلوس (grooming)، تنمّر في مجموعة أو لعبة، محتوى مش مناسب للسن، واحتيال بيستغل الطفل (شحن ألعاب، هدايا مجانية). الخوف العام من «النت» مش بيمنع ولا واحد منهم؛ اللي بيمنع إن الطفل يعرف شكلهم.',
            time: 'يوم',
            links: [
              { name: 'ITU، حماية الأطفال على الإنترنت', url: 'https://www.itu.int/en/ITU-D/Cybersecurity/Pages/COP.aspx' },
              { name: 'UNICEF مصر، حماية الطفل', url: 'https://www.unicef.org/egypt/child-protection' }
            ]
          },
          {
            title: 'إعدادات الجهاز والمنصات للعيلة',
            desc: 'ابدأ من الحساب: حساب طفل مربوط بحساب ولي الأمر، موافقة على أي تنزيل، ووقت شاشة بحدود. بعدها الخصوصية: حساب خاص مش عام، إيقاف الرسايل من الغرباء، وإيقاف الموقع. الإعدادات دي بتتحط مرة وبتتراجع كل فترة، مش قرار دائم.',
            time: 'ساعتين',
            links: [
              { name: 'Google Family Link', url: 'https://families.google.com/familylink/' },
              { name: 'مركز أمان Google، أدوات الأهل', url: 'https://safety.google/families/' },
              { name: 'Common Sense Media، مراجعات بالسن', url: 'https://www.commonsensemedia.org/' }
            ]
          },
          {
            title: 'قواعد البيت والكلام مع الطفل',
            desc: 'قواعد قصيرة ومتفق عليها: مفيش بيانات شخصية أو صور، مفيش مقابلة حد اتكلمت معاه أونلاين، وأي حاجة محرجش تحكيها لازم تتقال. أهم قاعدة إن الطفل مش هيتعاقب لو قال، العقاب هو اللي بيخلي الطفل يسكت، والسكوت هو الخطر الحقيقي.',
            time: 'أسبوع',
            links: [
              { name: 'Childnet، أمان الأطفال أونلاين', url: 'https://www.childnet.com/' },
              { name: 'Common Sense Media، إرشادات للأهل', url: 'https://www.commonsensemedia.org/' }
            ]
          },
          {
            title: 'البلاغ والإنقاذ: مين تبلغ وإزاي',
            desc: 'احفظ الطريق قبل ما تحتاجه: زرار البلاغ جوه المنصة نفسها (بلوك + report)، صورة من المحادثة كدليل، ورقم/جهة اتصال محلية مختصة. لو فيه تهديد أو استدراج، البلاغ بيتقدم للجهة المختصة، مش للطرف التاني، ومش بمسح المحادثة قبل ما تحتفظ بالأدلة.',
            time: 'ساعة',
            links: [
              { name: 'Childnet، الإبلاغ والمساعدة', url: 'https://www.childnet.com/' },
              { name: 'أداة قوة كلمة السر في فولتهب', url: '#/f/cyber/tools/pwstrength' }
            ]
          }
        ]
      }
    ],
    ai: [
      {
        title: 'الذكاء الاصطناعي للبزنس',
        note: 'السؤال مش «نستخدم AI؟»، السؤال: أي عملية بتاكل وقت وفلوس كل شهر، والـAI بيوفر منها كام فعلًا بعد التكلفة؟ المرحلة دي عن الحالات اللي بتوفر من أول شهر، وحساب الأرقام، والحوكمة اللي بتمنع مشكلة بعدين.',
        video: { id: 's9LPO_AqllQ', title: '02 | بنحتاج نعرف إيه من فرق البيزنس قبل الأتمتة | Business AI Automation', channel: 'Kariim Nabiil - كريم نبيل', lang: 'ar' },
        steps: [
          {
            title: 'ابدأ من العملية مش من الموديل',
            desc: 'اكتب العمليات اللي بتتكرر كل أسبوع: ردود على عملاء، تجهيز عروض، إدخال فواتير، متابعة طلبات. كل عملية جنبها: مين بيعملها، بتاخد كام ساعة، وبتتكرر كام مرة. القايمة دي هي اللي بتحدد إيه يستاهل أتمتة، مش سمعة أداة معينة.',
            time: 'يومين',
            links: [
              { name: 'IBM، أبحاث قيمة الأعمال', url: 'https://www.ibm.com/thought-leadership/institute-business-value' }
            ]
          },
          {
            title: 'أربع حالات بتوفر من أول شهر',
            desc: '١) مساعد ردود على العملاء بيعتمد على قاعدة معرفة الشركة. ٢) تجهيز مسودات محتوى وعروض بدل البداية من صفحة فاضية. ٣) قراءة الفواتير والمستندات وتفريغها في جدول. ٤) تلخيص بيانات المبيعات وإجابة أسئلة عنها. الأربعة دول بيستخدموا نفس الحاجة: نص موجود بالفعل + مهمة واضحة + مراجعة بشرية.',
            time: 'أسبوع',
            links: [
              { name: 'OpenAI، حلول الشركات', url: 'https://openai.com/business/' },
              { name: 'Microsoft، Work Trend Index', url: 'https://www.microsoft.com/en-us/worklab/work-trend-index' }
            ]
          },
          {
            title: 'احسب التكلفة والـROI بالورقة',
            desc: 'التكلفة مش اشتراك الأداة بس: توكنز/استخدام، وقت تجهيز البيانات، وقت مراجعة المخرجات، ووقت التدريب. المقابل: ساعات بتتوفر × سعر الساعة. لو المشروع بيوفر ٥ ساعات أسبوعيًا وبياخد ٣ ساعات مراجعة، القيمة الحقيقية ساعتين، وممكن تكون مش كفاية.',
            time: 'يوم',
            links: [
              { name: 'حاسبة نقطة التعادل في فولتهب', url: '#/f/ai/tools/breakeven' },
              { name: 'حاسبة ROI وCAC', url: '#/f/ai/tools/marketing' }
            ]
          },
          {
            title: 'الحوكمة: بيانات، دقة، مراجعة بشرية',
            desc: 'تلات قواعد قبل أي تشغيل: مفيش بيانات عملاء أو أسرار تتكتب في أداة عامة من غير اتفاق واضح؛ كل مخرج بيتقال للعميل لازم يمر على حد مسؤول؛ وكل رقم أو ادعاء بيتأكد من مصدره. الـAI بيسرّع الشغل، مش بينقل المسؤولية.',
            time: 'أسبوع',
            links: [
              { name: 'Stanford HAI، مؤشر الذكاء الاصطناعي', url: 'https://hai.stanford.edu/ai-index' },
              { name: 'Google Cloud، تحولات الشركات', url: 'https://cloud.google.com/transform' }
            ]
          }
        ]
      }
    ],
    data: [
      {
        title: 'Data Storytelling: من الرقم للحكاية',
        note: 'الرسم لوحده مش بيقنع حد. اللي بيقنع إنك تقول: القرار إيه اللي المفروض يتغير، الرقم إيه اللي بيثبته، والخطوة اللي بعد كده إيه. المرحلة دي بتوصل من التحليل لعرض بياخد قرار.',
        video: { id: 'vBvu_v2t158', title: 'تحليل البيانات:مراجعة كتاب سرد القصص بالبيانات Story telling with data', channel: 'كويري بلس- ماهر المحمد', lang: 'ar' },
        steps: [
          {
            title: 'الرسالة قبل الرسم',
            desc: 'قبل أي شارت، اكتب جملة واحدة: «اللي لازم يتغير هو… لأن…». لو مش قادر تكتبها، يبقى لسه مفيش حكاية، فيه أرقام. الرسالة هي اللي بتحدد الرسم، مش العكس.',
            time: 'يوم',
            links: [
              { name: 'storytelling with data، الموقع', url: 'https://www.storytellingwithdata.com/' },
              { name: 'Alberto Cairo، تصوير المعلومات', url: 'https://albertocairo.com/' }
            ]
          },
          {
            title: 'اختار الرسم اللي يوصّل الرسالة',
            desc: 'مقارنة بين فئات → أعمدة. تغيّر مع الوقت → خط. توزيع → هيستوجرام أو box. علاقة بين متغيرين → scatter. علاقة أجزاء بكل → bar مش pie (الpie بيصعّب المقارنة). وقاعدة مهمة: أي محور مقطوع بيخلي الفرق يبان أكبر من حقيقته.',
            time: '٣ أيام',
            links: [
              { name: 'PolicyViz، موارد التصوير البياني', url: 'https://policyviz.com/' },
              { name: 'Nightingale، مجلة جمعية التصوير البياني', url: 'https://nightingaledvs.com/' }
            ]
          },
          {
            title: 'ابنِ التقرير اللي بيتقرا',
            desc: 'عنوان بيقول الرسالة («الطلبات بتنزل ٢٠٪ في يوليو») مش عنوان عام («تحليل الطلبات»). بعدها: الرسم اللي بيثبتها، سطرين شرح، وتفاصيل إضافية في الآخر. اللي بيقرا لازم يفهم في ٣٠ ثانية، الباقي لللي عايز يتعمق.',
            time: 'أسبوع',
            links: [
              { name: 'storytelling with data، الكتب', url: 'https://www.storytellingwithdata.com/books' },
              { name: 'أداة التحليل الإحصائي في فولتهب', url: '#/f/data/tools/statlab' }
            ]
          },
          {
            title: 'اعرض وقرر',
            desc: 'العرض ٣ أجزاء: المشكلة والقرار المطلوب، الأدلة (رسم أو اتنين لكل فكرة)، والتوصية بالخطوة اللي بعدها. جهّز إجابة لأهم سؤالين: الرقم ده جه منين؟ وإيه اللي ممكن يخلّيه غلط؟ الاعتراف بحدود البيانات بيبني ثقة أكتر من الحسم الكاذب.',
            time: 'أسبوع',
            links: [
              { name: 'تحويل البيانات لملفات في فولتهب', url: '#/f/data/tools/jsoncsv' },
              { name: 'Alberto Cairo، محاضرات وأدوات', url: 'https://albertocairo.com/' }
            ]
          }
        ]
      }
    ]
  };

  /* أدوات بتخدم مرحلة «الذكاء الاصطناعي للبزنس»: حساب التكلفة والـROI */
  var aiField = D.fields.filter(function (x) { return x.id === 'ai'; })[0];
  if (aiField) {
    ['breakeven', 'marketing'].forEach(function (tid) {
      aiField.tools = aiField.tools || [];
      if (aiField.tools.indexOf(tid) === -1) aiField.tools.push(tid);
    });
  }

  Object.keys(ADD_PHASES).forEach(function (fid) {
    var f = D.fields.filter(function (x) { return x.id === fid; })[0];
    if (!f) return;
    var start = (f.phases || []).length;
    var phases = ADD_PHASES[fid];
    stamp(fid, phases, start, 'x');
    f.phases = (f.phases || []).concat(phases);
  });

  /* ============================================================
     ٤) التصنيف، app.js بيقرا الخريطة دي وبيضيف المجال لتصنيفه
     ============================================================ */
  window.VH_EXTRA_FIELD_CATS = window.VH_EXTRA_FIELD_CATS || {};
  window.VH_EXTRA_FIELD_CATS.saas = 'study';
  window.VH_EXTRA_FIELD_CATS.nocode = 'study';
})();
