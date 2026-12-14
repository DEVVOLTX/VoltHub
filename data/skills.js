/* ============================================================
   VoltHub · «مهارات»: ٧ مراحل جديدة (ديسمبر ٢٠٢٦)
   ------------------------------------------------------------
   الملف ده مستقل: بيتحمّل بعد data.js وقبل app.js، وبيضيف ٧ مراحل
   جوه مجال «مهارات» (id: skills) وبس. مش بيلمس أي مجال تاني.

   آمن لو اتحمّل مرتين: بيبص على عنوان كل مرحلة قبل ما يضيفها.
   لو حبيت تلغي التجربة كلها: شيل سطر <script> بتاع الملف من index.html.
   ============================================================ */
(function () {
  'use strict';

  var D = window.VOLTHUB_DATA;
  if (!D || !D.fields) return;

  var f = null;
  for (var i = 0; i < D.fields.length; i++) {
    if (D.fields[i].id === 'skills') { f = D.fields[i]; break; }
  }
  if (!f || !f.phases) return;

  /* --- ١) المراحل الجديدة --- */
  var NEW_PHASES = [
    {
      title: 'مهارة تنظيم الانفعال',
      note: 'الانفعال مش عيب ولا عدو: المشكلة في شدته ومده، وفي القرار اللي بتاخده وانت جوّاه.',
      steps: [
        {
          title: 'إيه اللي بيحصل في جسمك أول ١٠ ثواني',
          desc: 'قبل أي مهارة، افهم المسار: المخ بيلقط تهديد، والجسم بيضخ هرمونات الضغط، فالنفس والنبض بيعلوا، والتفكير بيضيق عشان الجسم يبقى جاهز للحركة. في اللحظة دي الجسم مش بيسألك رأيك، فمفيش فايدة في قرار كبير وانت في القمة. اللي بيفيد إنك تعرف إن الموجة بتنزل، فتبطّئ بدل ما تقرر.',
          time: '٣ أيام',
          links: [
            { name: 'Harvard Health — استجابة الجسم للضغط', url: 'https://www.health.harvard.edu/staying-healthy/understanding-the-stress-response' },
            { name: 'WHO — أسئلة وأجوبة عن الضغط', url: 'https://www.who.int/news-room/questions-and-answers/item/stress' }
          ]
        },
        {
          title: 'سمّي الانفعال بدقة',
          desc: '«وحش» مش اسم انفعال. الغضب محتاج رد مختلف عن الخجل، والقلق مختلف عن الإحباط. لما تحدد الاسم الصح بتبقى عارف إيه اللي محتاجه فعلًا: مسافة، توضيح، أو وقت. جرّب في المرة الجاية تكتب جملة واحدة قبل أي رد: «اللي حاسس بيه دلوقتي هو ...».',
          time: 'أسبوع',
          links: [
            { name: 'APA — Emotions', url: 'https://www.apa.org/topics/emotion' },
            { name: 'Psychology Today — Emotion regulation', url: 'https://www.psychologytoday.com/us/basics/emotion-regulation' }
          ]
        },
        {
          title: 'خمس نقط تتدخل فيها قبل الانفجار',
          desc: 'تنظيم الانفعال مش كتم: فيه خمس نقط، وهي اختيار الموقف (متروحش المكان اللي بيولّعك)، وتعديل الموقف، وتحويل الانتباه، وإعادة التقييم (غيّر تفسيرك للحدث)، وأخيرًا تعديل الاستجابة (نفس، حركة، كلام هادي). كل نقطة بدري أرخص من اللي بعدها، وإعادة التقييم بتوفر عليك معركة كاملة.',
          time: 'أسبوع',
          links: [
            { name: 'Psychology Today — Emotion regulation', url: 'https://www.psychologytoday.com/us/basics/emotion-regulation' },
            { name: 'APA — Mindfulness', url: 'https://www.apa.org/topics/mindfulness' }
          ]
        },
        {
          title: 'خطة الدقايق الأولى',
          desc: 'لما تحس بالموجة: نفس بطيء (شهيق ٤ ثواني وزفير ٦)، وحركة ٥ دقايق (مشي أو طلوع سلم)، وتأجيل أي رسالة أو قرار ٢٠ دقيقة. بعد ما تهدى، اكتب سطر واحد: إيه اللي حصل، وإيه اللي هعمله. الانفعال بيمر؛ اللي بيفضل هو اللي عملته وانت فيه.',
          time: 'مستمر',
          links: [
            { name: 'NHS — تمارين تنفس للضغط', url: 'https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/breathing-exercises-for-stress/' },
            { name: 'WHO — Doing What Matters in Times of Stress', url: 'https://www.who.int/publications/i/item/9789240003927' }
          ]
        },
        {
          title: 'امتى تكون المهارة مش كفاية',
          desc: 'لو الانفعالات بتيجي من غير سبب واضح، أو بتخرّب شغلك وعلاقاتك، أو وصلت لنوبات هلع، دي مش مسألة «هضبط نفسي». المهارات بتساعد في اليوم، لكنها مش بتشخّص ومش بتعالج. الطريق الصح أخصائي أو طبيب نفسي، والكلام معاه تصرف عملي زي أي كشف تاني.',
          time: 'يوم',
          links: [
            { name: 'APA — Anxiety', url: 'https://www.apa.org/topics/anxiety' },
            { name: 'WHO — القلق (بالعربي)', url: 'https://www.who.int/ar/news-room/fact-sheets/detail/anxiety-disorders' }
          ]
        }
      ]
    },
    {
      title: 'مهارة وضع الحدود',
      note: 'الحد مش جدار ولا عقاب: جملة واضحة عن اللي تقدر عليه، وعن اللي هيحصل لو اتعدّى.',
      steps: [
        {
          title: 'الحد تعريفه إيه بالظبط',
          desc: 'الحد جملة عن سلوكك انت، مش أمر للطرف التاني: «مش هرد على مكالمات بعد ١١»، «مش هسلف فلوس تاني». لو الجملة بتبدأ بـ«لازم انت...» يبقى دي محاولة تحكم مش حد. وكل حد لازم يبقى معاه حاجة تقدر تنفّذها انت، مش عقوبة على حد تاني.',
          time: 'يومين',
          links: [
            { name: 'Therapist Aid — ورقة وضع الحدود', url: 'https://www.therapistaid.com/therapy-worksheet/setting-boundaries' },
            { name: 'Psychology Today — Boundaries', url: 'https://www.psychologytoday.com/us/basics/boundaries' }
          ]
        },
        {
          title: 'اعرف حدودك انت الأول',
          desc: 'مفيش قايمة موحدة: فيه ناس بتحتاج وقت لوحدها أكتر، وفيه ناس العكس. اكتب ٣ حاجات بتسحب طاقتك (طلب معين، نوع كلام، وقت معين في اليوم)، و٣ مش مستعد تتنازل عنهم. القايمة دي بتخليك ترد في اللحظة بدل ما تكتشف إنك اتجاوزت بعد أسبوع.',
          time: '٣ أيام',
          links: [
            { name: 'Therapist Aid — توضيح القيم', url: 'https://www.therapistaid.com/therapy-worksheet/values-clarification' },
            { name: 'Nedra Tawwab — موارد الحدود', url: 'https://www.nedratawwab.com/' }
          ]
        },
        {
          title: 'صيغة الرفض اللي بتشتغل',
          desc: 'قصير وواضح ومن غير اعتذار مطوّل: «مش هقدر الأسبوع ده». لو احتجت، اعرض بديل واحد بس: «أقدر الجمعة». التبرير الطويل بيفتح باب للتفاوض، والاعتذار المتكرر بيقول للطرف التاني إن طلبك مش حق وإنه قابل للسحب.',
          time: 'أسبوع',
          links: [
            { name: 'Therapist Aid — ورقة وضع الحدود', url: 'https://www.therapistaid.com/therapy-worksheet/setting-boundaries' },
            { name: 'كتاب Set Boundaries, Find Peace — Nedra Tawwab', url: 'https://www.penguinrandomhouse.com/books/647290/set-boundaries-find-peace-by-nedra-glover-tawwab/' }
          ]
        },
        {
          title: 'الذنب بعد الحد: استحمله يومين',
          desc: 'أول مرة تحط حد هتحس بالذنب، وده متوقع: انت بتغيّر عادة في العلاقة مش بتقول جملة. المعيار مش إحساسك في اللحظة، المعيار: هل الحد ده بيحمي حاجة محتاجة حماية؟ لو أيوه، استحمل الذنب ومتتراجعش في نفس اليوم، لأن التراجع بيعلّم الطرف التاني إن الحد تفاوض.',
          time: 'مستمر',
          links: [
            { name: 'Psychology Today — Boundaries', url: 'https://www.psychologytoday.com/us/basics/boundaries' },
            { name: 'Self-Compassion — Kristen Neff', url: 'https://self-compassion.org/' }
          ]
        },
        {
          title: 'الحد اللي بيتنفّذ هو اللي بيتحترم',
          desc: 'الناس بتتعلم من اللي بيحصل مش من الجملة. لو قلت «مش هستقبل كلام بالشكل ده» وفضل يتكرر، نفّذ: اقفل المكالمة، اخرج من الغرفة، وقّف الرد. الحد من غير تنفيذ بيتحول لتهديد فاضي، والتهديد الفاضي بيأكد للطرف التاني إنك مش هتعمل حاجة.',
          time: 'أسبوع',
          links: [
            { name: 'APA — Anger', url: 'https://www.apa.org/topics/anger' },
            { name: 'APA — Psychotherapy', url: 'https://www.apa.org/topics/psychotherapy' }
          ]
        }
      ]
    },
    {
      title: 'مهارة تأجيل الإشباع',
      note: 'مش «قوة إرادة» فطرية: هي بيئة وقرارات مسبقة، وبتتقاس بالأسبوع مش باللحظة.',
      steps: [
        {
          title: 'اللي تجربة المارشميلو قالته فعلًا',
          desc: 'التجربة الأصلية ربطت قدرة الطفل على استنى المكافأة بنتائج أحسن بعد سنين. إعادة تحليل سنة ٢٠١٨ على عينة أكبر لقت إن الارتباط نص حجمه الأصلي، وبيصغر لتلت لما يتحسب وضع الأسرة والقدرة المعرفية وبيت الطفل. يعني القدرة على الانتظار بتكبر في بيئة موثوقة، مش موهبة نادرة عند شوية أطفال.',
          time: 'يوم',
          links: [
            { name: 'إعادة التحليل — Watts وآخرين ٢٠١٨', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6050075/' },
            { name: 'ملخص النتيجة', url: 'https://www.psychologicalscience.org/news/the-marshmallow-test-said-patience-was-a-key-to-success-a-new-replication-tells-us-smore.html' }
          ]
        },
        {
          title: 'المخ بيفضّل دلوقتي، فاستخدم ده في صالحك',
          desc: 'المكافأة القريبة بتبان أكبر من اللي بعد شهر، وده اسمه Present bias، وهو مش عيب فيك. بدل ما تحاربه، غيّر المسافة: خلي الحاجة المفيدة في متناول إيدك، والحاجة المشتتة محتاجة خطوة زيادة (تطبيق مش على الشاشة الأولى، حساب مش مسجل خروج). كل خطوة زيادة بتشتري وقت قرار.',
          time: 'أسبوع',
          links: [
            { name: 'The Decision Lab — Present bias', url: 'https://thedecisionlab.com/biases/present-bias' },
            { name: 'Psychology Today — Self-control', url: 'https://www.psychologytoday.com/us/basics/self-control' }
          ]
        },
        {
          title: 'التزام مسبق + أول ١٠ دقايق',
          desc: 'الالتزام المسبق قرار بتاخده وانت هادي وبيمنعك بعدين: تحوّل الفلوس أول الشهر، تتفق مع صاحبك على موعد، تحذف التطبيق في وقت المذاكرة. وأصعب جزء في أي حاجة هو أول ١٠ دقايق، فقلل الهدف لحد ما يبقى مستحيل ترفضه، وبعدها كمّل.',
          time: 'أسبوعين',
          links: [
            { name: 'Tiny Habits — BJ Fogg', url: 'https://tinyhabits.com/' },
            { name: 'Psychology Today — Habit formation', url: 'https://www.psychologytoday.com/us/basics/habit-formation' }
          ]
        },
        {
          title: 'قيس الأسبوع مش المزاج',
          desc: 'الحكم على «هل أنا منظّم» بيعتمد على يوم وحش، وده ظلم. اعمل رقم واحد: كام يوم في الأسبوع عملت فيه اللي قلت عليه؟ الرقم ده هو اللي بيتحسن مع الوقت، مش إحساسك يوم الأربع. لو الرقم ثابت ٣ من ٧، متزوّدش الهدف. صلّح البيئة الأول.',
          time: 'مستمر',
          links: [
            { name: 'Psychology Today — Habit formation', url: 'https://www.psychologytoday.com/us/basics/habit-formation' },
            { name: 'WHO — Doing What Matters in Times of Stress', url: 'https://www.who.int/publications/i/item/9789240003927' }
          ]
        }
      ]
    },
    {
      title: 'ملاحظة أفكارك دون تصديقها',
      note: 'الفكرة مش حقيقة ومش أمر: هي حدث في دماغك، تقدر تشوفه من غير ما تنفّذه.',
      steps: [
        {
          title: '«عندي فكرة» بدل «أنا»',
          desc: 'دماغك بيطلّع أفكار من غير إذنك، زي ما القلب بينبض. المشكلة مش إن الفكرة جات، المشكلة إنك بتتعامل معاها كتقرير صح عن نفسك. زوّد مسافة صغيرة في الكلام: «عندي فكرة بتقول إني هفشل» بدل «أنا هفشل». المسافة دي هي المهارة كلها.',
          time: 'أسبوع',
          links: [
            { name: 'ACT Mindfully — مواد وتمارين مجانية', url: 'https://www.actmindfully.com.au/free-stuff/' },
            { name: 'ACBS — جمعية العلاج بالقبول والالتزام', url: 'https://contextualscience.org/' }
          ]
        },
        {
          title: 'سمّي النمط بدل ما تجادل',
          desc: 'أفكارك بتلف في أنماط: قراءة أفكار الناس، التهويل، «لازم» و«أصلًا»، والتعميم من مرة واحدة. لما تقول «ده تهويل» الدماغ بيرخي قبضته، والجدال مع فكرة غالبًا بيقوّيها لأنك بتدّيها منصة. التسمية أرخص وأسرع.',
          time: 'أسبوع',
          links: [
            { name: 'Psychology Today — Cognitive behavioral therapy', url: 'https://www.psychologytoday.com/us/basics/cognitive-behavioral-therapy' },
            { name: 'APA — Mindfulness', url: 'https://www.apa.org/topics/mindfulness' }
          ]
        },
        {
          title: 'سجل الأفكار: أربع خانات',
          desc: 'اكتب: الموقف (إيه اللي حصل بجملة)، الفكرة (الجملة اللي قلتها لنفسك)، الدليل مع وضد، وفكرة بديلة أصدق مش أحلى. الهدف مش إنك تفكر إيجابي، الهدف تفكر أدق. ورقة واحدة في اليوم بتكفي.',
          time: 'أسبوعين',
          links: [
            { name: 'Therapist Aid — سجل أفكار', url: 'https://www.therapistaid.com/therapy-worksheet/thought-record' },
            { name: 'Psychology Today — Cognitive behavioral therapy', url: 'https://www.psychologytoday.com/us/basics/cognitive-behavioral-therapy' }
          ]
        },
        {
          title: 'الفرق بين ملاحظة وتفكير زيادة',
          desc: 'الملاحظة بتخلص لما تلاقي خطوة عملية؛ التفكير الزايد بيلف في نفس الدايرة ويسيبك أتعب. قاعدة: ١٠ دقايق كتابة، وبعدها سؤال واحد: «إيه أصغر حاجة أعملها؟». لو مفيش جواب، ده تفكير مش مراجعة، وسيبها لحد بكره.',
          time: 'مستمر',
          links: [
            { name: 'APA — Mindfulness', url: 'https://www.apa.org/topics/mindfulness' },
            { name: 'كتاب The Happiness Trap — Russ Harris', url: 'https://www.goodreads.com/book/show/28256439-the-happiness-trap' }
          ]
        },
        {
          title: 'خط أحمر',
          desc: 'لو الأفكار بقت مستمرة ومضايقة لدرجة إنها بتخرّب نومك أو شغلك، أو فيها إيذاء لنفسك، متعالجهاش لوحدك. ده مش فشل في المهارة، ده وقت متخصص.',
          time: 'يوم',
          links: [
            { name: 'APA — Depression', url: 'https://www.apa.org/topics/depression' },
            { name: 'APA — Psychotherapy', url: 'https://www.apa.org/topics/psychotherapy' }
          ]
        }
      ]
    },
    {
      title: 'استعادة نفسك',
      note: 'لما تحس إنك بتتنقل بين طلبات الناس والشاشات، الرجوع مش قرار كبير: خطوات صغيرة بترجّعك للي انت عايزه.',
      steps: [
        {
          title: 'اعرف إنك بعيد: علامات مش تشخيص',
          desc: 'تعب مستمر، فقدان الاهتمام بحاجات كنت بتحبها، إحساس إن الأيام بتعدي وانت مش موجود، وقرارات بتاخدها عشان ترضي حد. العلامات دي مش مرض في حد ذاتها، بس بتقول إنك محتاج تراجع اللي بتعمله، مش إنك محتاج تلوم نفسك.',
          time: 'يومين',
          links: [
            { name: 'WHO — Burn-out', url: 'https://www.who.int/news/item/28-05-2019-burn-out-an-occupational-phenomenon-international-classification-of-diseases' },
            { name: 'APA — Stress', url: 'https://www.apa.org/topics/stress' }
          ]
        },
        {
          title: 'قيمك هي البوصلة',
          desc: 'اكتب ٥ حاجات مهمة ليك (صدق، تعلّم، عيلة، استقلال، إبداع...). بعدين قيّم من ١ لـ١٠: انت عايشها الأسبوع اللي فات؟ الفرق بين الرقمين هو خريطة اللي محتاج يتغير، من غير لوم ولا خطط كبيرة.',
          time: '٣ أيام',
          links: [
            { name: 'Therapist Aid — توضيح القيم', url: 'https://www.therapistaid.com/therapy-worksheet/values-clarification' },
            { name: 'VIA — قايمة القوى', url: 'https://www.viacharacter.org/' }
          ]
        },
        {
          title: 'رجّع الأساسيات الأربعة',
          desc: 'نوم في نفس الميعاد، حركة كل يوم ولو ٢٠ دقيقة، أكل حقيقي، وشمس وهوا. مش «روتين صحي» فخم، دي الشروط اللي المزاج والتركيز بيشتغلوا بيها. لو واحد فيهم ناقص، أي خطة تانية هتبقى أصعب من اللازم.',
          time: 'أسبوعين',
          links: [
            { name: 'APA — Sleep', url: 'https://www.apa.org/topics/sleep' },
            { name: 'Psychology Today — Behavioral activation', url: 'https://www.psychologytoday.com/us/therapy-types/behavioral-activation' }
          ]
        },
        {
          title: 'اعمل حاجة ملهاش استخدام',
          desc: 'مشروع أو هواية مش للفلوس ولا للسي في ولا لحد يمدحها. الحاجات دي بترجّع إحساس «أنا» مش «اللي بيعمله». حدد لها موعد ثابت في الأسبوع، وإلا هتفضل آخر الأولويات، وآخر الأولويات عمرها ما بتنفّذ.',
          time: 'مستمر',
          links: [
            { name: 'Self-Determination Theory', url: 'https://selfdeterminationtheory.org/' },
            { name: 'APA — Resilience', url: 'https://www.apa.org/topics/resilience' }
          ]
        },
        {
          title: 'لما تعدي أسبوعين',
          desc: 'أسبوعين أو أكتر من فقدان الاهتمام بكل حاجة، أو تغير واضح في النوم والأكل، مش كسل ولا دلع. دي إشارة إن حد متخصص يشوفك. المهارات هنا بتساعدك تعيش، مش بديل عن تشخيص أو علاج.',
          time: 'يوم',
          links: [
            { name: 'APA — Depression', url: 'https://www.apa.org/topics/depression' },
            { name: 'WHO — الاكتئاب (بالعربي)', url: 'https://www.who.int/news-room/fact-sheets/detail/depression' }
          ]
        }
      ]
    },
    {
      title: 'البقاء وحدك',
      note: 'الوحدة والعزلة حاجتين مختلفين: الأولى نقص اتصال بيوجع، والتانية وقت بتختاره لنفسك.',
      steps: [
        {
          title: 'فرّق بين الوحدة والعزلة',
          desc: 'تقدر تكون وسط ناس وتحس بوحدة، وتقدر تكون لوحدك ومرتاح. الوحدة إحساس بنقص اتصال، والعزلة الاختيارية وقت بترجع بيه لنفسك. الخلط بينهم بيخلي الناس تهرب من أي وقت لوحدها، أو تستسلم لوحدة مش هي اللي اختارتها.',
          time: 'يومين',
          links: [
            { name: 'APA — Friendship', url: 'https://www.apa.org/topics/friendship' },
            { name: 'Psychology Today — Loneliness', url: 'https://www.psychologytoday.com/us/basics/loneliness' }
          ]
        },
        {
          title: 'اتعلم تبقى لوحدك من غير شاشة',
          desc: 'ابدأ بـ١٥ دقيقة: مشي، قعدة على السطوح، أو كتاب، من غير موبايل. أول كام مرة هتحس بضيق، وده طبيعي لأن دماغك متعوّد على إدخال مستمر. زوّد ٥ دقايق كل أسبوع، ومتحوّلش الجلسة لعقاب.',
          time: 'أسبوعين',
          links: [
            { name: 'APA — Mindfulness', url: 'https://www.apa.org/topics/mindfulness' },
            { name: 'كتاب Solitude — Anthony Storr', url: 'https://www.routledge.com/Solitude-A-Return-to-the-Self/Storr/p/book/9780415050005' }
          ]
        },
        {
          title: 'خلي الوقت ده فيه حاجة',
          desc: 'الوقت لوحده مفيد لما يبقى فيه حاجة: كتابة، تخطيط أسبوع، تعلّم مهارة، أو مراجعة هادية. من غير حاجة، بيتحول بسهولة لتصفح أو تفكير دايرة. اختار حاجة واحدة بس للفترة الجاية.',
          time: 'مستمر',
          links: [
            { name: 'Therapist Aid — تقييم العناية بالنفس', url: 'https://www.therapistaid.com/therapy-worksheet/self-care-assessment' },
            { name: 'APA — Resilience', url: 'https://www.apa.org/topics/resilience' }
          ]
        },
        {
          title: 'لما الوحدة مش اختيارك',
          desc: 'الوحدة المزمنة مش رفاهية: منظمة الصحة العالمية بتتعامل معاها كموضوع صحة عامة وشكّلت لجنة مخصصة للاتصال الاجتماعي. الخطوة العملية: خطة اتصال أسبوعية بسيطة (حد قريب، زميل، جروب)، ولو مفيش، ابدأ بمكان فيه ناس بيعملوا نفس الحاجة اللي بتحبها.',
          time: 'مستمر',
          links: [
            { name: 'WHO — Commission on Social Connection', url: 'https://www.who.int/groups/commission-on-social-connection' },
            { name: 'Psychology Today — Loneliness', url: 'https://www.psychologytoday.com/us/basics/loneliness' }
          ]
        }
      ]
    },
    {
      title: 'الإدراك والحواس',
      note: 'الوهم البصري مش عيب في عينك: هو دليل إن المخ بيفسّر ويوقّع، مش بيستقبل وخلاص.',
      steps: [
        {
          title: 'الحواس بتستقبل، والإدراك بيفسّر',
          desc: 'عينك بتجمع ضوء، لكن اللي بتشوفه هو تفسير: المخ بيكمل الناقص، بيفترض إن الضوء جاي من فوق، وبيستخدم الخلفية عشان يقدّر الحجم. الوهم بيظهر لما التفسير اللي بيشتغل عادةً يبقى غلط في الموقف ده بالذات.',
          time: '٣ أيام',
          links: [
            { name: 'OpenStax — Sensation and perception', url: 'https://openstax.org/books/psychology-2e/pages/5-introduction' },
            { name: 'APA — Perception and attention', url: 'https://www.apa.org/topics/perception-attention' }
          ]
        },
        {
          title: 'أربع أنواع وجربهم بنفسك',
          desc: 'هندسي (خطين متساويين بيبانوا مختلفين زي مولر-لاير وبونزو)، حركي (صورة ساكنة بتبان بتتحرك)، شكل وخلفية (المزهرية/الوشين)، وانتباه (حاجة واضحة قدامك ومش شايفها). كل نوع بيكشف حاجة مختلفة في طريقة معالجة مخك للمعلومة.',
          time: 'أسبوع',
          links: [
            { name: 'Michael Bach — مكتبة أوهام بصرية', url: 'https://michaelbach.de/ot/' },
            { name: 'The Illusions Index', url: 'https://www.illusionsindex.org/' }
          ]
        },
        {
          title: 'الانتباه مش كاميرا',
          desc: 'انت مش بتشوف كل حاجة قدامك، انت بتشوف اللي بتدور عليه. تجربة القرد الشهيرة بتوضح إن التركيز على مهمة بيخليك تفوّت حاجة واضحة. ده بيتفسر ليه بتفوّت غلطة في كود أو في ورقة بتراجعها للمرة العاشرة.',
          time: '٣ أيام',
          links: [
            { name: 'The Invisible Gorilla', url: 'https://www.theinvisiblegorilla.com/' },
            { name: 'Simply Psychology — Perception', url: 'https://www.simplypsychology.org/perception.html' }
          ]
        },
        {
          title: 'استخدم ده في شغلك',
          desc: 'قواعد بسيطة: الحاجات القريبة من بعض بتتحس إنها مجموعة واحدة، والمتشابهة بتتجمع في عين المشاهد. في التصميم، المسافة والتجميع بيوصلوا المعنى أسرع من أي كلام. وفي المراجعة، متثقش في «شوفت بعيني» لما الموضوع مهم: قيس، وراجع، واسأل حد تاني.',
          time: 'أسبوع',
          links: [
            { name: 'NN/g — Proximity in visual design', url: 'https://www.nngroup.com/articles/gestalt-proximity/' },
            { name: 'Simply Psychology — Perception', url: 'https://www.simplypsychology.org/perception.html' }
          ]
        }
      ]
    }
  ];

  /* --- ٢) نضيف اللي مش موجود بس (idempotent) --- */
  NEW_PHASES.forEach(function (ph) {
    var exists = false;
    for (var j = 0; j < f.phases.length; j++) {
      if (f.phases[j].title === ph.title) { exists = true; break; }
    }
    if (exists) return;

    var pi = f.phases.length;
    var steps = ph.steps.map(function (s, si) {
      return {
        title: s.title,
        desc: s.desc,
        time: s.time,
        links: s.links,
        id: 'skills:' + pi + ':' + si,
        fieldId: 'skills',
        phaseTitle: ph.title,
        phaseIndex: pi,
        order: si
      };
    });
    f.phases.push({ title: ph.title, note: ph.note, steps: steps });
  });

  /* --- ٣) الميتا بتاعة المجال --- */
  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }
  function uniq(list) {
    var out = [];
    (list || []).forEach(function (x) { if (out.indexOf(x) === -1) out.push(x); });
    return out;
  }

  var totalSteps = 0;
  f.phases.forEach(function (p) { totalSteps += (p.steps || []).length; });

  f.tagline = 'مهارات تتعلمها لوحدك: من الذاكرة والبقاء في البرية، للشطرنج وكروت الشاشة، وللتعامل مع انفعالك وحدودك وأفكارك ووقتك لوحدك.';
  f.duration = ar(f.phases.length) + ' مرحلة · ' + ar(totalSteps) + ' خطوة';
  f.outline = [
    'تمرين ذاكرة يومي',
    'جدول كود مورس',
    'قائمة معدات رحلة',
    'سجل أفكار أسبوعي',
    'قايمة حدود وردود جاهزة',
    'خطة أسبوع للمهارات الجديدة'
  ];
  f.tools = uniq((f.tools || []).concat(['pomodoro', 'studyplan', 'sleepcalc']));
  f.templates = uniq((f.templates || []).concat(['study-plan', 'weekly-report']));

  var NEW_TIPS = [
    'الانفعال بيمر؛ القرار اللي بتاخده وانت جوّاه هو اللي بيفضل.',
    'الحد من غير تنفيذ بيتحول لتهديد فاضي.',
    'متجادلش فكرة عمال على بطال: سمّيها وكمّل.',
    'الالتزام المسبق بيشتغل أكتر من الحماس.',
    '١٥ دقيقة لوحدك من غير شاشة أنفع من ساعة سكرول.',
    'الوهم البصري بيثبت إن المخ بيوقّع، فمتثقش في أول نظرة.'
  ];
  f.tips = f.tips || [];
  NEW_TIPS.forEach(function (t) { if (f.tips.indexOf(t) === -1) f.tips.push(t); });

  f.__skillsPsych7 = true;
})();
