/* ============================================================
   VoltHub — مسار الجرامر الإنجليزي · المحتوى
   data/enggrammar-2027-01-01.js
   ------------------------------------------------------------
   الشكل: window.VOLTHUB_ENGG = { meta, stations: [...] }

   كل محطة:
     id · n · level · kind ('lesson' | 'review' | 'extra')
     title · en · keywords   (keywords للبحث بس)
     ar                      شرح عربي (فقرات بينها \n\n)
     box                     صندوق التركيب (اختياري)
     table {head[], rows[][]} جدول الصيغ (اختياري)
     ex [[إنجليزي, عربي], ...]
     trap                    سطر «الخطأ اللي بيخسّرك الدرجة»
     qs [ Q(سؤال, [اختيارات], رقم الصح, السبب) | T(سؤال, [إجابات مقبولة], السبب) ]

   كل الشرح والأمثلة مكتوبة هنا من الأول، والقواعد نفسها حقائق عامة.
   الترتيب النهائي بيتحسب في الآخر: الدروس ١→٥٠، كل مراجعة بعد كل ١٠،
   وبعدهم المحطات الزيادة.
   ============================================================ */
window.VOLTHUB_ENGG = (function () {
  'use strict';

  var S = [];

  /* اختيار من متعدد */
  function Q(q, o, a, w) { return { q: q, o: o, a: a, why: w }; }
  /* كتابة إجابة — a مصفوفة إجابات مقبولة */
  function T(q, a, w) { return { q: q, t: 'type', a: a, why: w }; }
  function add(st) { S.push(st); }

  /* ============================================================
     ١) أقسام الكلام
     ============================================================ */
  add({
    id: 's01', n: 1, level: 'A1', kind: 'lesson',
    title: 'أقسام الكلام', en: 'Parts of Speech',
    keywords: 'noun verb adjective adverb pronoun preposition conjunction',
    ar: 'كل كلمة في الجملة الإنجليزية بتشتغل شغلانة معينة، والتمانيات دول هم الشغلانات كلها: اسم، ضمير، فعل، صفة، ظرف، حرف جر، أداة ربط، وأداة تعجب.\n\nأهم حاجة تفهمها: القسم مش صفة ثابتة للكلمة، الكلمة بتاخد قسمها من موقعها في الجملة. «run» فعل في I run every morning، واسم في a morning run. عشان كده مش بنحكم على الكلمة لوحدها، بنحكم عليها وهي في جملتها.\n\nوالفرق العملي اللي هيفرق معاك في الكلام والكتابة: الصفة بتوصف اسم، والظرف بيوصف فعل أو صفة أو ظرف تاني. الغلطة المتكررة إن حد يحط صفة مكان ظرف، زي He speaks English good بدل well.',
    box: 'Subject + Verb + Object',
    table: {
      head: ['القسم', 'شغله', 'أمثلة'],
      rows: [
        ['Noun — اسم', 'شخص، مكان، شيء، فكرة', 'teacher · Cairo · book · freedom'],
        ['Pronoun — ضمير', 'بياخد مكان الاسم', 'I · you · he · it · them'],
        ['Verb — فعل', 'حدث أو حالة', 'go · study · be · have'],
        ['Adjective — صفة', 'بتوصف اسم', 'tall · cheap · Egyptian'],
        ['Adverb — ظرف', 'بيوصف فعل أو صفة أو ظرف', 'quickly · always · very'],
        ['Preposition — حرف جر', 'بيربط اسم بمكان أو وقت أو علاقة', 'in · on · at · with'],
        ['Conjunction — أداة ربط', 'بتربط كلمة بكلمة أو جملة بجملة', 'and · but · because'],
        ['Interjection — أداة تعجب', 'بتعبّر عن انفعال', 'oh · wow · ouch']
      ]
    },
    ex: [
      ['The young boy quickly opened the door.', 'الولد الصغير فتح الباب بسرعة.'],
      ['She speaks English well.', 'هي بتتكلم إنجليزي كويس.'],
      ['The keys are under the chair.', 'المفاتيح تحت الكرسي.'],
      ['I called twice, but nobody answered.', 'كلمت مرتين، بس محدش رد.']
    ],
    trap: 'الظرف هو اللي بيوصف الفعل، مش الصفة. «He speaks English good» غلط لأن good صفة، والصح well. وخد بالك إن fast وhard وlate بيعملوا كظروف من غير -ly.',
    qs: [
      Q('في «She answered the question politely» — إيه قسم الكلمة politely؟', ['صفة', 'ظرف', 'اسم', 'حرف جر'], 1, 'politely بتوصف الفعل answered، فأي كلمة بتوصف فعل هي ظرف، وعلامتها -ly.'),
      Q('في «The old bridge collapsed» — إيه قسم الكلمة old؟', ['فعل', 'ظرف', 'صفة', 'ضمير'], 2, 'old بتوصف الاسم bridge، واللي بيوصف اسم هو صفة.'),
      Q('في «I met them at the station» — إيه قسم الكلمة them؟', ['ضمير', 'اسم', 'حرف جر', 'أداة ربط'], 0, 'them ضمير مفعول بياخد مكان اسم، زي the boys أو the girls.'),
      Q('«although» بتشتغل إيه في الجملة؟', ['حرف جر', 'أداة ربط', 'ظرف', 'ضمير'], 1, 'although بتربط جملتين، فأداة ربط. حروف الجر بتيجي قبل اسم أو ضمير بس.'),
      Q('في «We waited outside» — الكلمة outside هنا إيه؟', ['حرف جر', 'اسم', 'ظرف مكان', 'صفة'], 2, 'جاية لوحدها بعد الفعل من غير اسم بعدها، فظرف مكان. لكن في outside the house بتبقى حرف جر.'),
      Q('أنهي كلمة صفة في: «A careful driver checks the mirrors»؟', ['careful', 'driver', 'checks', 'mirrors'], 0, 'careful بتوصف الاسم driver، فصفة.'),
      Q('في «Wow, that was close» — إيه قسم الكلمة Wow؟', ['ظرف', 'أداة تعجب', 'أداة ربط', 'فعل'], 1, 'Wow بتعبّر عن انفعال لوحدها، فأداة تعجب.'),
      Q('«quick» و«quickly» — إيه الفرق بينهم؟', ['مفيش فرق', 'quick صفة و quickly ظرف', 'quick ظرف و quickly صفة', 'الاتنين صفات'], 1, 'الصفة بتوصف اسم (a quick answer)، والظرف بـ-ly بيوصف فعل (He answered quickly).'),
      Q('في «a morning run» — الكلمة run هنا إيه؟', ['فعل', 'اسم', 'ظرف', 'صفة'], 1, 'بعد a وقبلها صفة morning، فهي اسم. نفس الكلمة في I run every day فعل.'),
      Q('في «The soup tastes good» — good صفة ولا ظرف؟', ['صفة', 'ظرف', 'اسم', 'فعل'], 0, 'good جاية بعد فعل ربط (tastes) وبتوصف الاسم soup، فصفة.'),
      T('اكتب قسم الكلمة carefully في: She drives carefully.', ['adverb'], 'الكلمة بتوصف الفعل drives، فظرف adverb.'),
      Q('في «He works hard» — الكلمة hard إيه؟', ['صفة', 'ظرف', 'اسم', 'حرف جر'], 1, 'hard هنا ظرف بمعنى بجدية. خد بالك: hardly معناها «تقريبًا مش»، معنى مختلف تمامًا.'),
      T('اكتب قسم الكلمة under في: The cat is under the table.', ['preposition'], 'قبلها اسم (the table) وبتربطه بالمكان، فحرف جر preposition.')
    ]
  });

  /* ============================================================
     ٢) تكوين الجملة
     ============================================================ */
  add({
    id: 's02', n: 2, level: 'A1', kind: 'lesson',
    title: 'تكوين الجملة', en: 'Sentence Structure',
    keywords: 'subject verb object statement negative question command',
    ar: 'الجملة الإنجليزية محتاجة ركنين على الأقل: فاعل وفعل. الفاعل هو اللي بيعمل الحاجة، والفعل بيقول عمل إيه. والترتيب الغالب Subject + Verb + Object: I eat apples.\n\nوفي نوع تاني اسمه الجملة الاسمية، مش فعل حركة لكنه بيوصف الفاعل بـ be + تكملة: He is a doctor / The room is clean.\n\nوأربع أنواع جمل: خبرية بتقول معلومة، منفية بتنفي، استفهامية بتسأل، وأمرية بتبدأ بالفعل من غير فاعل ظاهر (Open the window).\n\nوالترتيب الداخلي ليه قواعد: الصفة قبل الاسم (a clever student)، والظرف بعد الفعل أو في آخر الجملة (He speaks English fluently).',
    box: 'Subject + Verb + Object',
    table: {
      head: ['نوع الجملة', 'مثال', 'وظيفتها'],
      rows: [
        ['Statement — خبرية', 'I like English.', 'بتقول معلومة'],
        ['Negative — منفية', "She doesn't play tennis.", 'بتنفي'],
        ['Question — استفهامية', 'Do you like coffee?', 'بتسأل'],
        ['Command — أمرية', 'Open the window.', 'أمر أو طلب']
      ]
    },
    ex: [
      ['I eat apples.', 'أنا آكل التفاح.'],
      ['The room is clean.', 'الأوضة نظيفة.'],
      ['He speaks English fluently.', 'هو بيتكلم إنجليزي بطلاقة.'],
      ['Open the window, please.', 'افتح الشباك، لو سمحت.']
    ],
    trap: 'الظرف مبيتحشرش بين الفعل والمفعول: «He speaks fluently English» غلط. الظرف بييجي بعد المفعول، أو بعد الفعل لو مفيش مفعول: He speaks English fluently / He speaks fluently.',
    qs: [
      Q('إيه الترتيب الصح للجملة؟', ['Apples I eat.', 'I eat apples.', 'Eat I apples.', 'I apples eat.'], 1, 'الترتيب الأساسي: فاعل + فعل + مفعول.'),
      Q('أنهي جملة اسمية (S + be + complement)؟', ['She reads a book.', 'The room is clean.', 'He runs fast.', 'They left early.'], 1, 'مفيش فعل حركة هنا؛ be + صفة بيوصفوا الفاعل.'),
      Q('أنهي جملة أمرية؟', ['Do you like coffee?', 'She does not play tennis.', 'Open the window.', 'I like English.'], 2, 'الأمرية بتبدأ بالفعل من غير فاعل ظاهر.'),
      Q('أنهي جملة منفية؟', ['I like English.', 'She does not play tennis.', 'Do you like coffee?', 'Open the window.'], 1, 'not بعد الفعل المساعد = نفي.'),
      Q('فين مكان الظرف الصح؟', ['He speaks fluently English.', 'He fluently speaks English.', 'He speaks English fluently.', 'He speaks English fluent.'], 2, 'الظرف بعد المفعول، وfluent صفة مش تنفع مكان ظرف.'),
      Q('أنهي واحدة ناقصة فعل؟', ['The tall boy in the garden.', 'The boy plays in the garden.', 'The garden is big.', 'They play outside.'], 0, 'مفيش فعل، فدي مجموعة كلمات مش جملة كاملة.'),
      Q('إيه مكان usually الصح؟', ['She walks usually to school.', 'She usually walks to school.', 'She walks to usually school.', 'Usually she to school walks.'], 1, 'ظروف التكرار بتيجي قبل الفعل الأساسي، وبعد be.'),
      Q('أنهي ترتيب صح للصفة والاسم؟', ['a student clever', 'a clever student', 'clever a student', 'student a clever'], 1, 'الصفة قبل الاسم في الإنجليزي.'),
      T('حوّل الجملة لنفي: They are happy.', ['they are not happy', "they aren't happy"], "نفي be بنحط not بعده مباشرة: They are not happy، أو They aren't happy."),
      T('حوّل الجملة لسؤال: She is a student.', ['is she a student'], 'في السؤال بنقدّم be على الفاعل: Is she a student?'),
      Q('أنهي جملة فيها فعل مش محتاج مفعول؟', ['She reads a book.', 'He slept early.', 'They built a house.', 'I ate an apple.'], 1, 'sleep فعل مش محتاج مفعول. التلاتة التانيين كلهم محتاجين مفعول عشان يكملوا المعنى.'),
      Q('«I like very much coffee» — إيه الغلط فيها؟', ['مفيش غلط', 'الظرف very much لازم ييجي بعد المفعول', 'لازم very much تيجي قبل I', 'like مش تنفع هنا'], 1, 'الصح: I like coffee very much.'),
      Q('الجملة «Do you like coffee?» نوعها إيه؟', ['خبرية', 'منفية', 'استفهامية', 'أمرية'], 2, 'سؤال yes/no بيبدأ بفعل مساعد، فاستفهامية.')
    ]
  });

  /* ============================================================
     ٤٥) الأفعال السببية
     ============================================================ */
  add({
    id: 's45', n: 45, level: 'B1', kind: 'lesson',
    title: 'الأفعال السببية', en: 'Causative Verbs',
    keywords: 'causative have get something done make let',
    ar: 'الأفعال السببية بتوصف موقف إنت مش اللي عملته بنفسك. تلات عائلات:\n\n١) have / get + الحاجة + التصريف التالت: إنت رتّبت إن حد يعمل حاجة لحاجتك. I had my car repaired معناها مش إنت اللي صلّحت العربية.\n\n٢) make / let + الشخص + الفعل الأصلي: make إجبار، let سماح. The teacher made us rewrite it / My father let me go out.\n\n٣) get + الشخص + to + الفعل: إقناع أو ترتيب مع شخص. I got my brother to help me.\n\nوالفرق الجوهري بين العائلة الأولى والتانية: في الأولى الحاجة هي اللي بتتغير (something done)، وفي التانية الشخص هو اللي بيعمل (someone do).',
    box: 'have / get + something + V3   ·   make / let + person + V1   ·   get + person + to + V1',
    table: {
      head: ['الصيغة', 'المعنى', 'مثال'],
      rows: [
        ['have + شيء + V3', 'ترتيب عمل حاجة لحاجتك', 'I had my hair cut.'],
        ['get + شيء + V3', 'نفس المعنى، لكن غير رسمي', 'She got her phone fixed.'],
        ['make + شخص + فعل', 'إجبار', 'They made him apologise.'],
        ['let + شخص + فعل', 'سماح', 'Let me explain.'],
        ['get + شخص + to + فعل', 'إقناع', 'He got the guard to open the gate.'],
        ['have + شخص + فعل', 'ترتيب مباشر مع شخص', 'We had the plumber fix it.']
      ]
    },
    ex: [
      ['I had my laptop repaired last week.', 'صلّحت اللابتوب الأسبوع اللي فات (حد تاني صلّحه).'],
      ['She got her hair cut short.', 'قصّرت شعرها عند الكوافير.'],
      ['The coach made us run ten laps.', 'المدرب أجبرنا نجري عشر لفات.'],
      ['My parents let me choose the course.', 'أهلي سمحوا لي أختار الكورس.'],
      ['I got my cousin to translate the letter.', 'أقنعت ابن خالتي يترجم الجواب.'],
      ['We had the technician fix the router.', 'جابوا الفني يصلّح الراوتر.']
    ],
    trap: 'بعد make و let الفعل الأصلي من غير to: «She made me to cry» غلط، والصح She made me cry. وبعد have/get + شيء لازم تصريف تالت: «I got my car repair» غلط، والصح I got my car repaired.',
    qs: [
      Q('I ___ my phone fixed yesterday.', ['had', 'have', 'has', 'having'], 0, 'had + شيء + V3 بتحكي عن ترتيب في الماضي.'),
      Q('She made me ___ the truth.', ['to tell', 'tell', 'telling', 'told'], 1, 'بعد make الفعل الأصلي من غير to.'),
      Q('My father let me ___ his car.', ['to drive', 'driving', 'drive', 'drove'], 2, 'بعد let الفعل الأصلي من غير to.'),
      Q('I got my brother ___ me with the move.', ['help', 'to help', 'helping', 'helped'], 1, 'get + شخص + to + فعل.'),
      Q('We need to ___ our passports renewed.', ['get', 'make', 'let', 'do'], 0, 'get + شيء + V3، لأن اللي هيعمل الحاجة مش إحنا.'),
      Q('أنهي جملة معناها إن حد تاني قصّ شعرك؟', ['I cut my hair.', 'I had my hair cut.', 'I made my hair cut.', 'I let my hair cut.'], 1, 'have + شيء + V3 معناها حد تاني عملها.'),
      Q('The teacher ___ the whole class stay after the lesson.', ['let', 'made', 'had', 'got'], 1, 'made + شخص + فعل، والفعل من غير to.'),
      Q('«She got her house painted» معناها إيه؟', ['هي دهنت البيت بنفسها', 'حد تاني دهن البيت ليها', 'هي باعت البيت', 'هي اشترت بيت جديد'], 1, 'get + شيء + V3، الفاعل رتّب مش نفّذ.'),
      Q('أنهي جملة غلط؟', ['I had my car washed.', 'He made me wait.', 'They let us to leave.', 'She got her nails done.'], 2, 'let + فعل أصلي بدون to.'),
      Q('The manager ___ the report rewritten by the team.', ['made', 'had', 'let', 'got to'], 1, 'had + شيء + V3، والمدير رتّب والكتابة حصلت من الفريق.'),
      T('كمّل بالتصريف الصح: I must have my eyes ___ (test).', ['tested'], 'have + شيء + V3، فالفعل بياخد التصريف التالت tested.'),
      Q('إيه الفرق بين «I repaired the car» و«I had the car repaired»؟', ['مفيش فرق', 'في الأولى أنا اللي صلّحت، وفي التانية حد تاني', 'التانية غلط', 'الأولى للمستقبل'], 1, 'السببية بتنقل الفعل منك لشخص تاني.'),
      Q('He got the mechanic ___ at the engine.', ['look', 'to look', 'looking', 'looked'], 1, 'get + شخص + to + فعل.')
    ]
  });

  /* ============================================================
     ٤٦) wish و if only
     ============================================================ */
  add({
    id: 's46', n: 46, level: 'B2', kind: 'lesson',
    title: 'التمني والندم: wish و if only', en: 'Wish & If Only',
    keywords: 'wish if only regret past perfect would could',
    ar: 'wish و if only بيعبّروا عن حاجة عكس الواقع، وكل صيغة ليها معنى مختلف:\n\nwish + past simple: تمني في الحاضر عن حاجة مش حقيقية. I wish I had more time معناها معنديش وقت فعلًا.\n\nwish + past perfect: ندم على حاجة فاتت. I wish I had studied harder.\n\nwish + would: تمني تغيير سلوك أو موقف بيضايقك. I wish you would stop shouting.\n\nwish + could: تمني قدرة مش موجودة. I wish I could swim.\n\nوif only نفس التراكيب بس بنبرة أسف أقوى.\n\nالقاعدة اللي بتمسك كل حاجة: بعد wish بنستخدم صيغة ماضي، لكن المعنى حاضر. مفيش present ولا will في الجزء اللي بعد wish.',
    box: 'wish / if only + past simple (حاضر) · past perfect (ندم) · would (سلوك) · could (قدرة)',
    table: {
      head: ['الصيغة', 'المعنى', 'مثال'],
      rows: [
        ['wish + past simple', 'تمني حاضر غير حقيقي', 'I wish I knew the answer.'],
        ['wish + past perfect', 'ندم على الماضي', 'I wish I had called her.'],
        ['wish + would', 'تغيير سلوك مزعج', 'I wish it would stop raining.'],
        ['wish + could', 'قدرة مش موجودة', 'I wish I could drive.'],
        ['wish + were', 'مع كل الضمائر', 'I wish I were taller.'],
        ['if only + past perfect', 'ندم أقوى', 'If only I had listened.']
      ]
    },
    ex: [
      ['I wish I had a bigger room.', 'أتمنى يكون عندي أوضة أكبر (مفيش).'],
      ['I wish I had booked earlier.', 'أتمنى لو كنت حجزت بدري (ندم).'],
      ['I wish he would answer my messages.', 'أتمنى يرد على رسايلي (وبضايقني إنه مش بيرد).'],
      ['I wish I could play the piano.', 'أتمنى أقدر أعزف بيانو.'],
      ['If only I had known about the deadline.', 'لو كنت عرفت بالموعد (أسف شديد).'],
      ['She wishes she were on holiday now.', 'هي تتمنى تكون في أجازة دلوقتي.']
    ],
    trap: 'بعد wish مفيش حاضر ولا will: «I wish I have a car» غلط، والصح I wish I had a car. وwish + would مش بنفس الفاعل: متقولش I wish I would، استخدم I wish I could أو I wish I had.',
    qs: [
      Q('I wish I ___ more free time.', ['have', 'had', 'will have', 'am having'], 1, 'wish + past simple للتمني في الحاضر.'),
      Q('I wish I ___ for the exam earlier.', ['studied', 'had studied', 'study', 'would study'], 1, 'ندم على الماضي = wish + past perfect.'),
      Q('I wish the neighbours ___ making that noise.', ['stop', 'would stop', 'stopped', 'had stopped'], 1, 'تغيير سلوك مزعج = wish + would.'),
      Q('I wish I ___ speak Japanese.', ['can', 'could', 'would', 'am able'], 1, 'قدرة مش موجودة = wish + could.'),
      Q('أنهي جملة صح؟', ['I wish I have a bike.', 'I wish I had a bike.', 'I wish I will have a bike.', 'I wish I am having a bike.'], 1, 'بعد wish مفيش حاضر ولا will؛ بنستخدم الماضي بمعنى حاضر.'),
      Q('If only I ___ my keys! (ندم)', ["didn't lose", "hadn't lost", "don't lose", "wouldn't lose"], 1, 'if only + past perfect للندم على الماضي.'),
      Q('«I wish you would be quiet» بتعبّر عن إيه؟', ['تمني في الماضي', 'ندم', 'انزعاج من سلوك مستمر', 'قدرة'], 2, 'would هنا للسلوك اللي بيضايقك ومستمر.'),
      Q('She wishes she ___ taller.', ['is', 'was', 'were', 'be'], 2, 'بعد wish بنستخدم were مع كل الضمائر، خصوصًا في الأسلوب الرسمي.'),
      T('كمّل: I wish I ___ (know) the answer now.', ['knew'], 'wish + past simple، وknow → knew.'),
      Q('إيه الفرق بين «I wish I had a car» و«I wish I had bought a car»؟', ['نفس المعنى', 'الأولى تمني في الحاضر والتانية ندم على الماضي', 'التانية غلط', 'الأولى للمستقبل'], 1, 'past simple = حاضر غير حقيقي، past perfect = ندم على حاجة فاتت.'),
      Q('أنهي جملة غلط؟', ['I wish I could help.', 'I wish it would stop raining.', 'I wish I would win the prize.', 'If only I had tried harder.'], 2, 'wish + would مش بنفس الفاعل؛ الصح I wish I could win أو I hope I win.'),
      Q('«if only» أقوى من «wish» في إيه؟', ['أضعف', 'أقوى عاطفيًا وبتناسب الندم الأعمق', 'مختلفة في القاعدة', 'للماضي بس'], 1, 'نفس التركيب، بس نبرة الأسف أقوى.'),
      Q('He wishes he ___ so rude yesterday.', ["wasn't", "hadn't been", "isn't", "wouldn't be"], 1, 'ندم على موقف فات = past perfect.')
    ]
  });

  /* ============================================================
     ٤٤) used to / be used to / get used to
     ============================================================ */
  add({
    id: 's44', n: 44, level: 'B1', kind: 'lesson',
    title: 'التعود والعادات القديمة: used to', en: 'Used to / Be used to / Get used to',
    keywords: 'used to be used to get used to habits',
    ar: 'تلات تراكيب شكلهم قريب ومعناهم مختلف تمامًا، وده أشهر لخبطة في المستوى المتوسط.\n\nused to + فعل أصلي: عادة كانت موجودة وخلصت. I used to play football معناها كنت بلعب وبطّلت.\n\nbe used to + اسم أو V-ing: متعوّد على حاجة دلوقتي. I am used to waking up early معناها أنا متعوّد.\n\nget used to + اسم أو V-ing: في مرحلة التعوّد على حاجة جديدة. I am getting used to my new school معناها بتعوّد تدريجيًا.\n\nوالفرق الجوهري: used to عن الماضي اللي انتهى، والاتنين التانيين عن حالة موجودة؛ be للتعوّد اللي استقر، وget للعملية اللي لسه بتحصل.',
    box: 'used to + V1   ·   be used to + noun / V-ing   ·   get used to + noun / V-ing',
    table: {
      head: ['الصيغة', 'المعنى', 'مثال'],
      rows: [
        ['used to + فعل', 'عادة قديمة انتهت', 'I used to walk to school.'],
        ["didn't use to + فعل", 'نفي العادة القديمة', "I didn't use to drink coffee."],
        ['Did + فاعل + use to + فعل؟', 'سؤال عن عادة قديمة', 'Did you use to live here?'],
        ['be used to + V-ing', 'متعوّد دلوقتي', 'She is used to cold weather.'],
        ['get used to + V-ing', 'بيتعوّد تدريجيًا', 'He is getting used to the night shift.']
      ]
    },
    ex: [
      ['I used to play tennis every Friday.', 'كنت بلعب تنس كل جمعة (وبطّلت).'],
      ['She used to live in Cairo.', 'هي كانت عايشة في القاهرة.'],
      ['I am used to waking up early.', 'أنا متعوّد أصحى بدري.'],
      ['He is getting used to working at night.', 'هو بيتعوّد على الشغل بالليل تدريجيًا.'],
      ['Did you use to play tennis?', 'كنت بتلعب تنس؟'],
      ['I never got used to the noise.', 'عمري ما اتعودت على الدوشة.']
    ],
    trap: 'بعد be used to وget used to لازم V-ing أو اسم، مش فعل أصلي: «I am used to wake up early» غلط، والصح I am used to waking up early. وفي النفي والسؤال بنكتب use to من غير d: I didn\'t use to smoke.',
    qs: [
      Q('I ___ play football when I was young.', ['use to', 'used to', 'am used to', 'get used to'], 1, 'عادة قديمة انتهت = used to + فعل أصلي.'),
      Q('She is used to ___ at night.', ['study', 'studying', 'studied', 'studies'], 1, 'be used to + V-ing.'),
      Q('I am getting used to ___ on the left.', ['drive', 'driving', 'drove', 'drives'], 1, 'get used to + V-ing.'),
      Q('Did you ___ to live here?', ['used', 'use', 'using', 'be used'], 1, 'في السؤال بنستخدم use to من غير d.'),
      Q('He ___ drink coffee, but now he drinks three cups a day.', ["didn't use to", "didn't used to", "isn't used to", "doesn't use"], 0, 'نفي العادة القديمة: didn\'t use to + فعل أصلي.'),
      Q('أنهي جملة معناها إنه متعوّد دلوقتي؟', ['He used to work late.', 'He is used to working late.', 'He is getting used to working late.', 'He will work late.'], 1, 'be used to = التعوّد مستقر.'),
      Q('أنهي جملة معناها إنه لسه في مرحلة التعوّد؟', ['He used to work late.', 'He is used to working late.', 'He is getting used to working late.', 'He worked late.'], 2, 'get used to = العملية مستمرة.'),
      Q('أنهي جملة غلط؟', ['I used to smoke.', 'I am used to smoking.', 'I am used to smoke.', 'I got used to smoking.'], 2, 'بعد be used to لازم V-ing، مش فعل أصلي.'),
      T('كمّل: She ___ (not / use) to eat breakfast, but now she does.', ["didn't use", 'did not use'], 'النفي: didn\'t use to + فعل أصلي.'),
      Q('«I used to live in Cairo» معناها إيه؟', ['عايش في القاهرة دلوقتي', 'كنت عايش في القاهرة وبقيت مش عايش', 'هعيش في القاهرة', 'متعوّد على القاهرة'], 1, 'used to = حالة أو عادة انتهت.'),
      Q('I ___ the cold weather now.', ['used to', 'am used to', 'use to', 'used'], 1, 'متعوّد دلوقتي = be used to.'),
      Q('It took me a month to ___ the new system.', ['get used to', 'used to', 'use to', 'be used'], 0, 'العملية اللي حصلت في الماضي: get used to.'),
      T('كمّل: He is used to ___ (work) under pressure.', ['working'], 'be used to + V-ing → working.')
    ]
  });

  /* ============================================================
     ٤٣) الأسئلة الذيلية
     ============================================================ */
  add({
    id: 's43', n: 43, level: 'B1', kind: 'lesson',
    title: 'الأسئلة الذيلية', en: 'Question Tags',
    keywords: 'question tags tag questions',
    ar: 'السؤال الذيلي قطعة صغيرة في آخر الجملة بتتأكد من معلومة أو تطلب موافقة، زي isn\'t she? أو does he?\n\nالقاعدة الأساسية: الجملة المثبتة بتاخد ذيل منفي، والجملة المنفية بتاخد ذيل مثبت. الذيل بيتكوّن من نفس الفعل المساعد اللي في الجملة + ضمير الفاعل. ولو مفيش مساعد ظاهر في المضارع أو الماضي البسيط، بنستخدم do / does / did.\n\nوفي حالات خاصة لازم تحفظها: I\'m late, aren\'t I? · Let\'s go, shall we? · الأمر: Open the door, will you? · Nobody / Everybody → did they? · There is a problem, isn\'t there?',
    box: 'positive sentence + negative tag   ·   negative sentence + positive tag',
    table: {
      head: ['الحالة', 'مثال'],
      rows: [
        ['جملة مثبتة', "She is nice, isn't she?"],
        ['جملة منفية', "He doesn't like coffee, does he?"],
        ['I am', "I'm late, aren't I?"],
        ['Let\'s', 'Let\'s go, shall we?'],
        ['أمر', 'Open the door, will you?'],
        ['nobody / everybody', 'Nobody came, did they?'],
        ['there is', "There is a problem, isn't there?"]
      ]
    },
    ex: [
      ["You are coming, aren't you?", 'إنت جاي، أليس كذلك؟'],
      ["She doesn't drive, does she?", 'هي مش بتسوق، صح؟'],
      ["Let's start, shall we?", 'نبدأ، ماشي؟'],
      ["Nobody called, did they?", 'محدش اتصل، صح؟'],
      ["There is a problem, isn't there?", 'في مشكلة، أليس كذلك؟']
    ],
    trap: 'الذيل بياخد نفس المساعد اللي في الجملة، ومش بيتقلب مرتين: «She is clever, doesn\'t she?» غلط لأن is موجودة في الجملة، والصح isn\'t she؟',
    qs: [
      Q('She is a teacher, ___?', ["isn't she", "doesn't she", 'is she', "wasn't she"], 0, 'الجملة مثبتة وفيها is، فالذيل isn\'t she.'),
      Q("They don't play tennis, ___?", ['do they', "don't they", 'are they', "aren't they"], 0, 'الجملة منفية بـdon\'t، فالذيل مثبت do they.'),
      Q('She visited Cairo, ___?', ["didn't she", 'did she', "doesn't she", "wasn't she"], 0, 'ماضي بسيط من غير مساعد → didn\'t + she.'),
      Q('Let\'s start, ___?', ['will we', 'shall we', "don't we", 'do we'], 1, 'Let\'s بتاخد shall we دايمًا.'),
      Q('You will come, ___?', ["won't you", 'will you', "don't you", "aren't you"], 0, 'will مثبتة → won\'t you.'),
      Q("I'm late, ___?", ["aren't I", "am I", "am not I", "isn't it"], 0, 'الحالة الخاصة: I\'m بتاخد aren\'t I.'),
      Q('Nobody came, ___?', ['did they', "didn't they", 'did he', "didn't he"], 0, 'nobody منفى في المعنى، فالذيل مثبت did they.'),
      Q("There is a problem, ___?", ["isn't there", "isn't it", "is there", "aren't there"], 0, 'there is بتاخد isn\'t there.'),
      Q('Open the door, ___?', ["will you", "don't you", "shall we", "aren't you"], 0, 'الأمر بياخد will you.'),
      Q('أنهي جملة غلط؟', ["She is clever, isn't she?", "He doesn't like coffee, does he?", "She is clever, doesn't she?", "They went home, didn't they?"], 2, 'الذيل لازم ياخد نفس المساعد (is)، مش does.'),
      Q('He can swim, ___?', ["can't he", 'can he', "doesn't he", "isn't he"], 0, 'can مثبتة → can\'t he.'),
      T('كمّل الذيل: She has finished, ___?', ["hasn't she", 'has she not'], 'الجملة مثبتة وفيها has، فالذيل hasn\'t she.'),
      Q('Everybody enjoyed the trip, ___?', ["didn't they", 'did they', "doesn't he", "wasn't it"], 0, 'everybody بمعنى الجمع، والذيل بيتحول لضمير they.'),
      Q('أنهي ذيل مناسب لـ«You haven\'t seen my keys»؟', ['have you', "haven't you", 'did you', "didn't you"], 0, 'الجملة منفية، فالذيل مثبت: have you.')
    ]
  });

  /* ============================================================
     ٤٢) ضمائر الوصل والجمل الوصفية
     ============================================================ */
  add({
    id: 's42', n: 42, level: 'B2', kind: 'lesson',
    title: 'ضمائر الوصل والجمل الوصفية', en: 'Relative Clauses',
    keywords: 'relative clauses who which that whose where defining',
    ar: 'الجملة الوصفية بتضيف معلومة عن اسم من غير ما تبدأ جملة جديدة، وبتربطها بضمير وصل: who للناس، which للأشياء والحيوانات، that للاتنين في الجملة المحددة، whose للملكية، where للمكان، when للوقت، why للسبب.\n\nوفي نوعين: المحددة (defining) بتعرّف الاسم ومينفعش تتشال لأن الكلام يبقى ناقص، وغير المحددة (non-defining) بتضيف معلومة زيادة بين فاصلتين ومينفعش فيها that.\n\nولو ضمير الوصل مفعول به في الجملة المحددة، ينفع نشيله خالص: The book (that) I bought was cheap.',
    box: 'noun + who / which / that / whose / where / when + clause',
    table: {
      head: ['ضمير الوصل', 'للاستخدام مع', 'مثال'],
      rows: [
        ['who', 'أشخاص (فاعل)', 'The man who called you is my uncle.'],
        ['whom', 'أشخاص (مفعول، أسلوب رسمي)', 'The woman whom I met yesterday is a doctor.'],
        ['which', 'أشياء وحيوانات', 'The car which broke down is mine.'],
        ['that', 'أشخاص وأشياء في الجملة المحددة', 'The book that I read was short.'],
        ['whose', 'ملكية', 'The girl whose bag was lost is here.'],
        ['where', 'مكان', 'The city where I grew up is small.'],
        ['when', 'وقت', 'The day when we met was rainy.'],
        ['why', 'سبب', 'The reason why he left is clear.']
      ]
    },
    ex: [
      ['I know a boy who speaks four languages.', 'أعرف ولد بيتكلم أربع لغات.'],
      ['This is the phone which I bought last month.', 'ده الموبايل اللي اشتريته الشهر اللي فات.'],
      ['My uncle, who lives in Cairo, is a doctor.', 'عمي، اللي عايش في القاهرة، دكتور.'],
      ['The street where we met is closed now.', 'الشارع اللي اتقابلنا فيه مقفول دلوقتي.'],
      ['The student whose project won is my friend.', 'الطالب اللي مشروعه كسب صاحبي.']
    ],
    trap: 'which مش للأشخاص: «The man which called me» غلط، والصح who أو that. وفي الجملة غير المحددة ممنوع that: My brother, who lives in Cairo, is a doctor.',
    qs: [
      Q('The man ___ called you is my uncle.', ['which', 'who', 'whose', 'where'], 1, 'who للأشخاص في محل فاعل.'),
      Q('This is the book ___ I bought yesterday.', ['who', 'whose', 'which', 'where'], 2, 'which للأشياء.'),
      Q('The girl ___ bag was stolen is crying.', ['who', 'whose', 'which', 'whom'], 1, 'whose للملكية: الشنطة بتاعتها.'),
      Q('This is the house ___ I was born.', ['which', 'that', 'where', 'who'], 2, 'where للمكان: اتولدت فيه.'),
      Q('أنهي جملة فيها غلط؟', ['The man who called me is my uncle.', 'The book which I read was good.', 'The man which called me is my uncle.', 'The girl whose phone rang is my sister.'], 2, 'which مش للأشخاص.'),
      Q('My brother, ___ lives in Cairo, is a doctor.', ['that', 'who', 'which', 'whose'], 1, 'الجملة غير محددة بين فاصلتين، فبنستخدم who مش that.'),
      Q('The reason ___ he left is still unclear.', ['which', 'why', 'where', 'who'], 1, 'why للسبب.'),
      Q('The day ___ we met was very hot.', ['which', 'where', 'when', 'who'], 2, 'when للوقت.'),
      Q('أنهي جملة ينفع نشيل منها ضمير الوصل؟', ['The man who called you is here.', 'The book that I bought was cheap.', 'The girl who won is my sister.', 'The house which is red is mine.'], 1, 'لأن that مفعول به؛ لو شيلناها الجملة تفضل مفهومة.'),
      T('كمّل: The woman ___ car was damaged called the police. (ملكية)', ['whose'], 'الملكية بتاخد whose.'),
      Q('The students ___ passed the exam were happy.', ['which', 'whose', 'who', 'where'], 2, 'who للأشخاص في محل فاعل.'),
      Q('This is the café ___ we first met.', ['which', 'where', 'when', 'who'], 1, 'where للمكان.'),
      Q('«The film that we watched was long» — إيه وظيفة that؟', ['فاعل', 'مفعول به', 'ملكية', 'مكان'], 1, 'we watched الفيلم؛ فthat مفعول به، وعشان كده ينفع نشيلها.')
    ]
  });

  /* ============================================================
     ٤١) الكلام المنقول
     ============================================================ */
  add({
    id: 's41', n: 41, level: 'B2', kind: 'lesson',
    title: 'الكلام المنقول', en: 'Reported Speech',
    keywords: 'reported speech indirect say tell',
    ar: 'الكلام المنقول بتحكي حاجة حد قالها من غير ما تنقل كلامه حرفيًا. لو الفعل الناقل في الماضي (said / told)، الزمن بيرجع خطوة لورا: المضارع البسيط بيبقى ماضي بسيط، والماضي بسيط بيبقى past perfect، وwill بتبقى would، وcan بتبقى could، وmay بتبقى might.\n\nوالضمائر بتتغير حسب اللي بيحكي، وكلمات الزمان والمكان بتتبدل: now → then، today → that day، tomorrow → the next day، here → there.\n\nالأسئلة المنقولة ملهاش ترتيب سؤال: سؤال yes/no بيبدأ بـif أو whether، وسؤال الأداة بيبدأ بالأداة نفسها، وبعدها فاعل + فعل عادي. والأوامر بتبقى told someone to do أو not to do.\n\nوsay مش بتاخد مفعول شخص مباشر، لكن tell بتاخده: He said that… / He told me that…',
    box: 'said (that) + clause   ·   told + person + (that) + clause   ·   asked + if / whether + clause',
    table: {
      head: ['مباشر', 'منقول'],
      rows: [
        ['Present Simple', 'Past Simple'],
        ['Present Continuous', 'Past Continuous'],
        ['Present Perfect', 'Past Perfect'],
        ['Past Simple', 'Past Perfect'],
        ['will', 'would'],
        ['can', 'could'],
        ['may', 'might'],
        ['now', 'then'],
        ['today', 'that day'],
        ['tomorrow', 'the next day']
      ]
    },
    ex: [
      ['"I am tired," he said. → He said that he was tired.', '«أنا تعبان،» قال. → قال إنه كان تعبان.'],
      ['"I have finished," she said. → She said she had finished.', '«خلصت،» قالت. → قالت إنها خلصت.'],
      ['"Where do you live?" → She asked where I lived.', '«إنت ساكن فين؟» → سألت أنا ساكن فين.'],
      ['"Open the door." → He told me to open the door.', '«افتح الباب.» → قال لي أفتح الباب.'],
      ['"Don\'t be late." → She told us not to be late.', '«متتأخرش.» → قالت لنا مانتأخرش.']
    ],
    trap: 'في السؤال المنقول مفيش do/does/did ومفيش ترتيب سؤال: «He asked where did I live» غلط، والصح He asked where I lived. وكمان say + شخص غلط: say me لازم تبقى tell me.',
    qs: [
      Q('"I am busy," he said. → He said he ___ busy.', ['is', 'was', 'has been', 'will be'], 1, 'مضارع بسيط بيرجع ماضي بسيط.'),
      Q('"I have finished," she said. → She said she ___ finished.', ['has', 'had', 'have', 'was'], 1, 'مضارع تام بيرجع past perfect.'),
      Q('"I will call you," he said. → He said he ___ call me.', ['will', 'would', 'can', 'did'], 1, 'will → would.'),
      Q('"Where do you live?" → She asked where I ___.', ['live', 'lived', 'do live', 'did live'], 1, 'السؤال المنقول بيرجع الزمن خطوة، ومفيش do.'),
      Q('"Are you ready?" → He asked ___ I was ready.', ['that', 'if', 'what', 'to'], 1, 'سؤال yes/no المنقول بيبدأ بـif أو whether.'),
      Q('"Open the door." → He told me ___ the door.', ['open', 'to open', 'opening', 'opened'], 1, 'الأمر المنقول: told + شخص + to + فعل.'),
      Q('"Don\'t be late." → She told us ___ late.', ['not be', 'not to be', "don't be", "didn't be"], 1, 'النفي في الأمر المنقول: not to + فعل.'),
      Q('أنهي جملة صح؟', ['He said me that he was tired.', 'He told me that he was tired.', 'He said to me that he is tired.', 'He told that he was tired.'], 1, 'tell بتاخد مفعول شخص، وsay مابتاخدهاش.'),
      Q('"I can help," she said. → She said she ___ help.', ['can', 'could', 'would can', 'may'], 1, 'can → could.'),
      Q('"I saw him yesterday," he said. → He said he had seen him ___.', ['yesterday', 'the day before', 'tomorrow', 'that day'], 1, 'yesterday في الكلام المنقول بتبقى the day before.'),
      Q('"I am here," she said. → She said she was ___.', ['here', 'there', 'where', 'everywhere'], 1, 'here → there في الكلام المنقول.'),
      T('حوّل: "I am tired," he said. (ابدأ بـ He said)', ['he said he was tired', 'he said that he was tired'], 'مضارع → ماضي، والضمير I → he.'),
      Q('"Do you like pizza?" → She asked me ___ I liked pizza.', ['that', 'if', 'what', 'which'], 1, 'سؤال yes/no بيبدأ بـif.'),
      Q('الحالة اللي الزمن فيها مبيتغيرش؟', ['لما الفعل الناقل في الماضي', 'لما الكلام عن حقيقة ثابتة', 'لما الكلام سؤال', 'لما الكلام أمر'], 1, 'الحقائق الثابتة تفضل زي ما هي: She said the earth goes around the sun.')
    ]
  });

  /* ============================================================
     ٣٩) الحالة الثالثة والمختلطة
     ============================================================ */
  add({
    id: 's39', n: 39, level: 'B2', kind: 'lesson',
    title: 'الشرط الثالث والمختلط', en: 'Third & Mixed Conditionals',
    keywords: 'third conditional mixed conditional would have',
    ar: 'الحالة التالتة بتحكي عن ماضي مستحيل يتغير: لو كان حصل كذا، كان حصل كذا. الشرط بـif + past perfect، والنتيجة would have + التصريف التالت.\n\nوالحالة المختلطة بتخلط الزمنين لما النتيجة تكون في زمن مختلف عن الشرط: ماضي أثّر على حاضر (If I had studied medicine, I would be a doctor now)، أو حاضر أثّر على ماضي (If I were more careful, I wouldn\'t have made that mistake).\n\nوالفرق عن الحالة التانية: التانية خيال في الحاضر والنتيجة would + فعل، والتالتة ندم على الماضي والنتيجة would have + V3.',
    box: 'If + past perfect, would have + V3',
    table: {
      head: ['الحالة', 'التركيب', 'مثال'],
      rows: [
        ['الثالثة', 'If + past perfect, would have + V3', 'If I had left earlier, I would have caught the train.'],
        ['مختلطة: ماضي ← حاضر', 'If + past perfect, would + V1', 'If I had saved money, I would be free now.'],
        ['مختلطة: حاضر ← ماضي', 'If + past simple, would have + V3', 'If she were more careful, she wouldn\'t have lost the file.'],
        ['النفي', "If + hadn't + V3, wouldn't have + V3", "If it hadn't rained, we would have gone out."]
      ]
    },
    ex: [
      ['If I had studied harder, I would have passed.', 'لو كنت ذاكرت أكتر، كنت نجحت.'],
      ['If she had left earlier, she would have caught the bus.', 'لو كانت مشيت بدري، كانت لحقت الأتوبيس.'],
      ['If I had studied medicine, I would be a doctor now.', 'لو كنت درست طب، كنت بقيت دكتور دلوقتي.'],
      ['If I were more careful, I wouldn\'t have made that mistake.', 'لو كنت أدق، ماكنتش عملت الغلطة دي.'],
      ['If he hadn\'t been late, he wouldn\'t have missed the meeting.', 'لو كان مجاش متأخر، ماكانش فاته الاجتماع.']
    ],
    trap: 'مفيش would بعد if: «If I would have known» غلط، والصح If I had known. وwould have + V3 بتيجي في النتيجة بس.',
    qs: [
      Q('If I had studied harder, I ___ the exam.', ['would pass', 'would have passed', 'will pass', 'passed'], 1, 'الحالة التالتة: النتيجة would have + V3.'),
      Q('If she ___ earlier, she would have caught the train.', ['left', 'had left', 'leaves', 'would leave'], 1, 'الشرط في التالتة: past perfect.'),
      Q('If it hadn\'t rained, we ___ out.', ['would go', 'would have gone', 'will go', 'had gone'], 1, 'نفي التالتة: wouldn\'t/would have + V3.'),
      Q('أنهي جملة غلط؟', ['If I had known, I would have told you.', 'If I would have known, I would have told you.', 'If he had called, I would have answered.', 'If they had left, we would have missed them.'], 1, 'مفيش would بعد if.'),
      Q('If I had studied medicine, I ___ a doctor now.', ['would be', 'would have been', 'will be', 'am'], 0, 'مختلطة: الشرط في الماضي والنتيجة في الحاضر → would + فعل.'),
      Q('If I ___ more careful, I wouldn\'t have lost the file.', ['were', 'had been', 'am', 'would be'], 0, 'مختلطة: حاضر ← ماضي، فالشرط past simple والنتيجة would have + V3.'),
      Q('«If he had taken the job, he would live in London now» نوعها إيه؟', ['الأولى', 'التانية', 'التالتة', 'مختلطة'], 3, 'شرط ماضي + نتيجة حاضر = مختلطة.'),
      Q('If you had told me, I ___ you.', ['would help', 'would have helped', 'helped', 'will help'], 1, 'نتيجة في الماضي = would have + V3.'),
      T('كمّل: If I had known about the deadline, I ___ (apply).', ['would have applied'], 'الحالة التالتة: would have + التصريف التالت.'),
      Q('الحالة التانية بتختلف عن التالتة في إيه؟', ['التانية عن الماضي والتالتة عن الحاضر', 'التانية خيال في الحاضر والتالتة ندم على الماضي', 'مفيش فرق', 'التالتة للأسئلة بس'], 1, 'التانية would + فعل، والتالتة would have + V3.'),
      Q('If they ___ the map, they wouldn\'t have got lost.', ['used', 'had used', 'use', 'would use'], 1, 'الشرط في الماضي: had + V3.'),
      Q('She ___ the job if she had applied.', ['would get', 'would have got', 'gets', 'had got'], 1, 'النتيجة في الماضي: would have + V3.'),
      Q('أنهي جملة مختلطة؟', ['If I had money, I would buy it.', 'If I had studied, I would have passed.', 'If I had slept well, I wouldn\'t be tired now.', 'If I study, I will pass.'], 2, 'شرط ماضي ونتيجة حاضر = مختلطة.')
    ]
  });

  /* ============================================================
     ٣٧) الحالة الشرطية الأولى
     ============================================================ */
  add({
    id: 's37', n: 37, level: 'A2', kind: 'lesson',
    title: 'الشرط الأول: احتمال حقيقي', en: 'First Conditional',
    keywords: 'first conditional unless if will',
    ar: 'الحالة الأولى بتتكلم عن شرط محتمل في المستقبل ونتيجته المتوقعة. الشرط بعد if في المضارع البسيط، والنتيجة بـwill + فعل أصلي.\n\nIf you study, you will pass.\n\nوunless معناها if not، وبتغني عن النفي: Unless you study, you won\'t pass = If you don\'t study, you won\'t pass.\n\nوالنتيجة مش لازم تكون will؛ ينفع أي مودال حسب المعنى: If you finish early, you can leave / If you feel sick, you should rest.',
    box: 'If + Present Simple, will + V1',
    table: {
      head: ['الحالة', 'مثال'],
      rows: [
        ['شرط محتمل', 'If you study, you will pass.'],
        ['نفي الطرفين', "If you don't study, you won't pass."],
        ['unless = if not', 'Unless you hurry, you will miss the bus.'],
        ['مودال بدل will', 'If you feel sick, you should rest.'],
        ['الشرط في الآخر', 'I will call you if she arrives.']
      ]
    },
    ex: [
      ['If it rains, we will stay at home.', 'لو الدنيا أمطرت، هنقعد في البيت.'],
      ['If she calls, I will answer.', 'لو كلمت، هرد.'],
      ['Unless you book now, the tickets will be expensive.', 'إلا لو حجزت دلوقتي، التذاكر هتبقى غالية.'],
      ['If you finish early, you can leave.', 'لو خلصت بدري، تقدر تمشي.'],
      ['I will help you if you ask me.', 'هساعدك لو طلبت مني.']
    ],
    trap: 'مفيش will بعد if: «If it will rain, I will stay home» غلط، والصح If it rains, I will stay home. الشرط مضارع، والنتيجة هي اللي بتاخد will.',
    qs: [
      Q('If you study, you ___ the exam.', ['pass', 'will pass', 'passed', 'would pass'], 1, 'الحالة الأولى: النتيجة will + فعل أصلي.'),
      Q('If it ___ , we will stay at home.', ['will rain', 'rains', 'rained', 'is raining'], 1, 'الشرط بعد if في المضارع البسيط.'),
      Q('Unless you hurry, you ___ the bus.', ['miss', 'will miss', 'missed', 'would miss'], 1, 'unless = if not، والنتيجة will + فعل.'),
      Q('If she ___ , I will answer.', ['will call', 'calls', 'called', 'is call'], 1, 'بعد if مضارع بسيط.'),
      Q('أنهي جملة غلط؟', ['If it rains, we will stay home.', 'If it will rain, we will stay home.', 'Unless it rains, we will go out.', 'If you hurry, you will catch the bus.'], 1, 'will ممنوعة بعد if في الحالة الأولى.'),
      Q('«Unless you study, you won\'t pass» معناها؟', ['لو ذاكرت هتنجح', 'لو ماذاكرتش مش هتنجح', 'لو ذاكرت مش هتنجح', 'لو ماذاكرتش هتنجح'], 1, 'unless = if not.'),
      Q('If he doesn\'t hurry, he ___ late.', ['is', 'will be', 'was', 'would be'], 1, 'النتيجة will + فعل.'),
      Q('If you feel sick, you ___ rest.', ['should', 'will be', 'are', 'did'], 0, 'المودال بيحل محل will حسب المعنى.'),
      T('كمّل: If I ___ (see) him, I will tell him.', ['see'], 'الشرط بعد if مضارع بسيط.'),
      Q('«I will call you if she arrives» — فين الشرط؟', ['I will call you', 'if she arrives', 'الاتنين شرط', 'مفيش شرط'], 1, 'الشرط هو الجزء اللي بعد if، ومكانه مرن.'),
      Q('If they ___ now, they will arrive by six.', ['leave', 'will leave', 'left', 'leaving'], 0, 'الشرط مضارع بسيط.'),
      Q('Unless it ___ , we will play outside.', ['rains', 'will rain', "doesn't rain", 'rained'], 0, 'unless بتحل محل if not، فالفعل بعدها مثبت في الصيغة بس معناه منفي.'),
      Q('إيه اللي بيفرق بين الحالة الصفرية والأولى؟', ['مفيش فرق', 'الصفرية حقيقة عامة والأولى احتمال في المستقبل', 'الأولى للماضي', 'الصفرية للأسئلة بس'], 1, 'الصفرية الطرفين مضارع، والأولى النتيجة will.')
    ]
  });

  /* ============================================================
     ٣٦) الحالة الشرطية الصفرية
     ============================================================ */
  add({
    id: 's36', n: 36, level: 'A2', kind: 'lesson',
    title: 'الشرط الصفري: حقائق وعادات', en: 'Zero Conditional',
    keywords: 'zero conditional if when general truth',
    ar: 'الحالة الصفرية بتتكلم عن حاجة بتحصل دايمًا لما الشرط يتحقق: حقائق علمية وقواعد عامة وعادات ثابتة. الصيغة سهلة: الطرفين في المضارع البسيط.\n\nIf you heat ice, it melts.\n\nوينفع نحط when بدل if من غير ما المعنى يتغير، لأن الاتنين هنا عن حقيقة عامة مش عن مرة واحدة.\n\nوالترتيب مرن: الشرط يقدر ييجي الأول أو التاني، ولو جاء الأول بنحط فاصلة. والنفي بيتعمل على أي طرف: If you don\'t water plants, they die.',
    box: 'If + Present Simple, Present Simple',
    table: {
      head: ['الاستخدام', 'مثال'],
      rows: [
        ['حقيقة علمية', 'If you heat water to 100°C, it boils.'],
        ['قاعدة عامة', 'If you press this button, the machine stops.'],
        ['عادة ثابتة', "If I drink coffee at night, I can't sleep."],
        ['when بدل if', 'When ice melts, it turns into water.'],
        ['ترتيب معكوس', "Plants die if you don't water them."]
      ]
    },
    ex: [
      ['If you heat ice, it melts.', 'لو سخّنت التلج، بيسيح.'],
      ['If it rains, the ground gets wet.', 'لو الدنيا أمطرت، الأرض بتتبل.'],
      ['If I feel tired, I go to bed early.', 'لو حسيت إني تعبان، بنام بدري.'],
      ['When water boils, it turns into steam.', 'لما المية تغلي، بتتحول بخار.'],
      ['If you don\'t water plants, they die.', 'لو ماسقيتش الزرع، بيموت.']
    ],
    trap: 'لو بتتكلم عن حقيقة عامة، الطرفين مضارع. إضافة will بتحوّل الجملة لحالة أولى عن موقف معين في المستقبل، وده مش اللي بتقصده: If you heat ice, it melts مش it will melt.',
    qs: [
      Q('If you heat ice, it ___.', ['melt', 'melts', 'will melt', 'melted'], 1, 'حقيقة عامة: الطرفين مضارع، والفاعل it بياخد s.'),
      Q('If it rains, the ground ___ wet.', ['get', 'gets', 'will get', 'got'], 1, 'الحالة الصفرية: مضارع بسيط في الطرفين.'),
      Q('When water ___, it turns into steam.', ['boil', 'boils', 'will boil', 'boiled'], 1, 'when بدل if لنفس المعنى، والفاعل water مفرد.'),
      Q('If you ___ plants, they die.', ["don't water", "won't water", "didn't water", "aren't watering"], 0, 'النفي في الحالة الصفرية بمضارع بسيط.'),
      Q('أنهي جملة صفرية؟', ['If it rains tomorrow, we will stay home.', 'If you press this button, the machine stops.', 'If I had time, I would help.', 'If I had known, I would have come.'], 1, 'الطرفين مضارع، والمعنى قاعدة عامة.'),
      Q('إيه الفرق بين الصفرية والأولى؟', ['مفيش فرق', 'الصفرية حقيقة دايمة والأولى احتمال في المستقبل', 'الأولى عن الماضي', 'الصفرية ملهاش شرط'], 1, 'الصفرية بتوصف قاعدة، والأولى بتوصف موقف متوقع.'),
      Q('If he ___ well, he feels tired.', ["doesn't sleep", "won't sleep", "didn't sleep", "isn't sleeping"], 0, 'عادة ثابتة: مضارع بسيط منفي.'),
      Q('«When I eat too much, I feel sleepy» — إيه اللي ممكن يستبدل when؟', ['if', 'unless', 'because', 'although'], 0, 'في الحقائق العامة if وwhen بيتبادلوا.'),
      T('كمّل: If you ___ (mix) blue and yellow, you get green.', ['mix'], 'الحالة الصفرية: مضارع بسيط بعد if.'),
      Q('Plants die if you ___ them.', ["don't water", "won't water", "didn't water", "wouldn't water"], 0, 'النفي بمضارع بسيط في أي طرف.'),
      Q('فين مكان الفاصلة الصح؟', ['If you heat ice it, melts.', 'If you heat ice, it melts.', 'If, you heat ice it melts.', 'مفيش فاصلة خالص'], 1, 'لما الشرط ييجي الأول بنحط فاصلة قبله النتيجة.'),
      Q('أنهي جملة غلط؟', ['If you press this key, the program closes.', 'If you heat ice, it will melts.', 'When I am tired, I go to bed early.', 'If you don\'t eat, you get hungry.'], 1, 'الصح it melts: الحالة الصفرية ملهاش will، والفعل بياخد s.')
    ]
  });

  /* ============================================================
     ٣٥) الأمر والاقتراح
     ============================================================ */
  add({
    id: 's35', n: 35, level: 'A2', kind: 'lesson',
    title: 'الأمر والاقتراح', en: 'Imperatives & Suggestions',
    keywords: 'imperative suggestions let us how about shall we',
    ar: 'الأمر بيبدأ بالفعل الأصلي من غير فاعل ظاهر، والنفي بـDon\'t. وإضافة please بتخفف النبرة وتخلي الطلب مؤدب.\n\nوالاقتراحات ليها تراكيب ثابتة: Let\'s + فعل، وWhy don\'t we + فعل، وHow about / What about + V-ing، وShall we + فعل، وI suggest + V-ing.\n\nوقاعدة مهمة: بعد How about وWhat about وI suggest لازم V-ing مش فعل أصلي. والرد بالقبول: Good idea / That sounds great / I\'d love to، والرفض المهذب: Sorry, I can\'t / I\'d rather not.',
    box: "Let's + V1   ·   Why don't we + V1?   ·   How about / What about + V-ing?   ·   Shall we + V1?   ·   I suggest + V-ing",
    table: {
      head: ['التركيب', 'المعنى', 'مثال'],
      rows: [
        ["Let's + فعل", 'اقتراح مشترك', "Let's take a break."],
        ["Why don't we + فعل؟", 'اقتراح فكرة', "Why don't we call him?"],
        ['How about + V-ing؟', 'اقتراح بطريقة لطيفة', 'How about ordering pizza?'],
        ['What about + V-ing؟', 'نفس المعنى', 'What about meeting at six?'],
        ['Shall we + فعل؟', 'اقتراح رسمي', 'Shall we begin?'],
        ['I suggest + V-ing', 'اقتراح رسمي', 'I suggest starting early.']
      ]
    },
    ex: [
      ['Open the door, please.', 'افتح الباب، لو سمحت.'],
      ["Don't touch that switch.", 'ماتلمسش المفتاح ده.'],
      ["Let's start with the easy questions.", 'نبدأ بالأسئلة السهلة.'],
      ["Why don't we meet at seven?", 'ماتقابلش الساعة سبعة؟'],
      ['How about going for a walk?', 'إيه رأيك نتمشى؟'],
      ['I suggest booking the tickets today.', 'أقترح نحجز التذاكر النهاردة.']
    ],
    trap: 'بعد How about وWhat about وI suggest لازم V-ing: «How about play football?» غلط، والصح How about playing football؟',
    qs: [
      Q('___ the window, please.', ['Open', 'Opens', 'Opening', 'To open'], 0, 'الأمر بيبدأ بالفعل الأصلي.'),
      Q('___ touch that wire.', ["Don't", "Doesn't", "Not", "No"], 0, 'نفي الأمر بـDon\'t + فعل أصلي.'),
      Q('___ go to the park.', ["Let's", 'Lets', "Let", "Let us to"], 0, "Let's + فعل أصلي للاقتراح المشترك."),
      Q('How about ___ a film tonight?', ['watch', 'watching', 'to watch', 'watched'], 1, 'بعد How about لازم V-ing.'),
      Q('Why don\'t we ___ a break?', ['taking', 'take', 'to take', 'took'], 1, 'بعد why don\'t we فعل أصلي.'),
      Q('___ we start now?', ['Shall', 'Will', 'Do', 'Are'], 0, 'الاقتراح الرسمي بـShall we.'),
      Q('I suggest ___ early.', ['leave', 'leaving', 'to leave', 'left'], 1, 'بعد suggest لازم V-ing.'),
      Q('أنهي جملة غلط؟', ["Let's go.", 'How about playing tennis?', 'How about play tennis?', 'Shall we start?'], 2, 'بعد How about لازم V-ing.'),
      Q('الرد المهذب على «Let\'s order pizza»؟', ['That sounds great.', 'I am pizza.', 'Yes, I ordered.', 'No, it is pizza.'], 0, 'That sounds great رد قبول طبيعي.'),
      Q('الرفض المهذب لاقتراح؟', ["Sorry, I can't.", 'No, never.', 'You are wrong.', 'I do not want you.'], 0, 'Sorry, I can\'t أسلوب مهذب.'),
      T('كمّل: What about ___ (take) a taxi?', ['taking'], 'بعد what about لازم V-ing.'),
      Q('«Please sit down» الفرق بينها وبين «Sit down»؟', ['مفيش فرق', 'please بتخلي الطلب ألطف', 'please بتحولها لسؤال', 'please للماضي'], 1, 'please بتلطف النبرة.'),
      Q('أنهي تركيب يناسب موقف رسمي؟', ["Let's grab food.", 'Shall we proceed?', 'How about pizza?', 'Come on, let\'s go.'], 1, 'Shall we أسلوب رسمي.')
    ]
  });
  /* ============================================================
     ٣٤) المصدر والفعل المنتهي بـ ing
     ============================================================ */
  add({
    id: 's34', n: 34, level: 'B1', kind: 'lesson',
    title: 'المصدر والفعل بـ ing', en: 'Gerund & Infinitive',
    keywords: 'gerund infinitive ing to stop remember',
    ar: 'الفعل لما ييجي بعد فعل تاني بياخد واحد من شكلين: إما V-ing (gerund) وإما to + فعل (infinitive). والاختيار مش حر، كل فعل رئيسي ليه عادته.\n\nالـgerund بيعمل شغل الاسم: Swimming is useful / I enjoy reading. والـinfinitive بيعبّر عن هدف أو قرار: I want to learn / She decided to travel.\n\nأفعال بتاخد V-ing: enjoy · avoid · finish · mind · suggest · consider · keep. وأفعال بتاخد to: want · decide · hope · plan · promise · agree · refuse.\n\nوبعد حروف الجر لازم V-ing دايمًا: good at drawing · interested in learning. وبعد المودالز فعل أصلي بدون to: She can swim.',
    box: 'verb + V-ing   ·   verb + to + V1   ·   preposition + V-ing   ·   modal + V1',
    table: {
      head: ['الفئة', 'أمثلة أفعال', 'مثال'],
      rows: [
        ['أفعال + V-ing', 'enjoy · avoid · finish · mind · suggest · keep', 'I enjoy playing chess.'],
        ['أفعال + to', 'want · decide · hope · plan · promise · refuse', 'She decided to study abroad.'],
        ['بعد حرف جر', 'at · in · about · of', 'He is good at drawing.'],
        ['بعد مودال', 'can · must · should', 'You must go now.'],
        ['معناها بيتغير', 'stop · remember · forget', 'I stopped smoking ≠ I stopped to smoke.']
      ]
    },
    ex: [
      ['Swimming is good exercise.', 'السباحة تمرين كويس.'],
      ['I enjoy reading before bed.', 'أنا أستمتع بالقراية قبل النوم.'],
      ['She decided to study abroad.', 'هي قررت تدرس برة.'],
      ['He is good at drawing.', 'هو كويس في الرسم.'],
      ['I stopped smoking last year.', 'بطّلت التدخين السنة اللي فاتت.'],
      ['I stopped to smoke a cigarette.', 'وقفت عشان أدخّن سيجارة.']
    ],
    trap: 'بعد حروف الجر مفيش to: «good at to draw» غلط، والصح good at drawing. وبعد المودالز مفيش to: «She can to swim» غلط.',
    qs: [
      Q('I enjoy ___ football.', ['play', 'playing', 'to play', 'played'], 1, 'enjoy + V-ing.'),
      Q('She decided ___ abroad.', ['studying', 'to study', 'study', 'studied'], 1, 'decide + to + فعل.'),
      Q('He is good at ___.', ['draw', 'to draw', 'drawing', 'drew'], 2, 'بعد حرف الجر at لازم V-ing.'),
      Q('You must ___ now.', ['to go', 'going', 'go', 'went'], 2, 'بعد المودال فعل أصلي بدون to.'),
      Q('I stopped ___ last year. (بطّلت التدخين)', ['to smoke', 'smoking', 'smoke', 'smoked'], 1, 'stop + V-ing = بطّل الحاجة نفسها.'),
      Q('I stopped ___ a break. (وقفت عشان أستريح)', ['smoking', 'to take', 'taking', 'take'], 1, 'stop + to + فعل = وقف عشان يعمل حاجة.'),
      Q('أنهي فعل بياخد V-ing؟', ['want', 'decide', 'avoid', 'hope'], 2, 'avoid من أفعال V-ing.'),
      Q('أنهي فعل بياخد to؟', ['enjoy', 'mind', 'finish', 'promise'], 3, 'promise + to + فعل.'),
      Q('I don\'t mind ___ the window.', ['open', 'to open', 'opening', 'opened'], 2, 'mind + V-ing.'),
      T('كمّل: She suggested ___ (go) by train.', ['going'], 'suggest + V-ing.'),
      Q('«I remember locking the door» معناها؟', ['افتكرت إني لازم أقفل الباب', 'فاكر إني قفلت الباب', 'قفلت الباب ونسيت', 'هقفل الباب'], 1, 'remember + V-ing = فاكر حاجة حصلت.'),
      Q('«Remember to lock the door» معناها؟', ['فاكر إنك قفلت', 'افتكر إنك تقفل الباب', 'الباب مقفول', 'نسيت تقفل'], 1, 'remember + to + فعل = افتكر تعمل حاجة.'),
      Q('أنهي جملة غلط؟', ['I enjoy reading.', 'She hopes to win.', 'He is interested in learn English.', 'They avoided the question.'], 2, 'بعد in لازم V-ing: interested in learning.')
    ]
  });

  /* ============================================================
     ٣٣) الأفعال الناقصة
     ============================================================ */
  add({
    id: 's33', n: 33, level: 'A2', kind: 'lesson',
    title: 'الأفعال الناقصة', en: 'Modal Verbs',
    keywords: 'modals can could may might must should have to',
    ar: 'الأفعال الناقصة أفعال مساعدة بتضيف معنى للفعل الأساسي: قدرة، إذن، إلزام، نصيحة، احتمال. وهي مابتتصرفش خالص: مفيش منها s ولا ing ولا ed، وبيجي بعدها الفعل الأصلي بدون to.\n\ncan / could للقدرة والطلب المهذب · may / might للإذن والاحتمال · must للإلزام القوي · should / ought to للنصيحة · will / would للمستقبل والطلب المهذب.\n\nوأهم فرق بيتلخبط: must معناها لازم، وmustn\'t معناها ممنوع، وdon\'t have to معناها مش مضطر. التلاتة مختلفين تمامًا.',
    box: 'Subject + modal + V1 (بدون to)',
    table: {
      head: ['المودال', 'استخدامه', 'مثال'],
      rows: [
        ['can', 'قدرة أو احتمال', 'I can swim.'],
        ['could', 'قدرة في الماضي أو طلب مهذب', 'Could you help me?'],
        ['may', 'إذن أو احتمال', 'May I come in?'],
        ['might', 'احتمال أضعف', 'It might rain later.'],
        ['must', 'إلزام قوي', 'You must wear a seatbelt.'],
        ["mustn't", 'منع', "You mustn't smoke here."],
        ["don't have to", 'مش ضروري', "You don't have to come."],
        ['should / ought to', 'نصيحة', 'You should sleep early.'],
        ['will / would', 'مستقبل / طلب مهذب', 'Would you open the window?']
      ]
    },
    ex: [
      ['I can swim.', 'أنا أعرف أعوم.'],
      ['You should study.', 'من الأفضل تذاكر.'],
      ['May I come in?', 'ممكن أدخل؟'],
      ['You mustn\'t smoke here.', 'ممنوع التدخين هنا.'],
      ['You don\'t have to come.', 'مش مضطر تيجي.'],
      ['Could you help me?', 'ممكن تساعدني؟']
    ],
    trap: 'بعد المودال الفعل أصلي بدون to وبدون s: «He can swims» و«She must to go» غلط. والفرق الخطير: mustn\'t معناها ممنوع، لكن don\'t have to معناها مش ضروري.',
    qs: [
      Q('I ___ speak three languages.', ['can', 'cans', 'can to', 'am can'], 0, 'can + فعل أصلي، ومابتاخدش s.'),
      Q('You ___ be polite with clients.', ['should', 'should to', 'are should', 'shoulds'], 0, 'should + فعل أصلي للنصيحة.'),
      Q('She ___ be at home; the light is on.', ['may', 'may to', 'is may', 'mays'], 0, 'may للاحتمال.'),
      Q('We ___ wear uniforms at work.', ["don't have to", "mustn't", "haven't to", "don't must"], 0, 'مش مضطر = don\'t have to.'),
      Q('You ___ park here. It\'s forbidden.', ["mustn't", "don't have to", "shouldn't to", "haven't to"], 0, 'ممنوع = mustn\'t.'),
      Q('___ you open the window, please?', ['Would', 'Will be', 'Do would', 'Are'], 0, 'would للطلب المهذب.'),
      Q('أنهي جملة غلط؟', ['He can swim.', 'He can swims.', 'He should swim.', 'He must swim.'], 1, 'بعد المودال الفعل أصلي بدون s.'),
      Q('It ___ rain later; the sky is dark.', ['might', 'must', 'should to', 'can to'], 0, 'might احتمال.'),
      Q('You ___ see a doctor. (نصيحة)', ['ought to', 'ought', 'must to', 'should to'], 0, 'ought to + فعل، وهي نصيحة.'),
      Q('«You mustn\'t come» و«You don\'t have to come» الفرق؟', ['نفس المعنى', 'الأولى ممنوع تيجي والتانية مش مضطر', 'الاتنين منع', 'الاتنين إلزام'], 1, 'mustn\'t منع صريح، وdon\'t have to اختيار.'),
      T('كمّل: You ___ (not / must) smoke in the hospital.', ["mustn't", 'must not'], 'المنع بـmustn\'t.'),
      Q('___ I use your phone?', ['May', 'Am', 'Do may', 'Is'], 0, 'may للإذن.'),
      Q('He ___ play the piano when he was ten.', ['could', 'can', 'must', 'should'], 0, 'قدرة في الماضي = could.')
    ]
  });

  /* ============================================================
     ٣٢) أدوات الربط
     ============================================================ */
  add({
    id: 's32', n: 32, level: 'A2', kind: 'lesson',
    title: 'أدوات الربط', en: 'Conjunctions',
    keywords: 'conjunctions because although so but both either neither',
    ar: 'أدوات الربط بتوصل كلمة بكلمة أو جملة بجملة، وهي اللي بتخلي الكلام متصل بدل جمل قصيرة مقطوعة.\n\nالشائعة: and للجمع، but للتناقض، or للاختيار، so للنتيجة، because للسبب، although للتناقض، while للتزامن، unless للشرط المنفي، until للحد الزمني، وif للشرط.\n\nوفي أدوات مزدوجة بتيجي على شكل زوج ومينفعش نفصلهم: both … and · either … or · neither … nor · not only … but also.\n\nوقاعدة مهمة: because وso مش بيتجمعوا في نفس الجملة، ونفس الحكاية مع although وbut.',
    box: 'clause + conjunction + clause',
    table: {
      head: ['الأداة', 'المعنى', 'مثال'],
      rows: [
        ['and', 'و (إضافة)', 'I like tea and coffee.'],
        ['but', 'لكن (تناقض)', 'He is poor, but he is happy.'],
        ['or', 'أو (اختيار)', 'Do you want tea or coffee?'],
        ['so', 'لذلك (نتيجة)', 'It was late, so we left.'],
        ['because', 'لأن (سبب)', 'I stayed home because I was sick.'],
        ['although', 'على الرغم من أن', 'Although it was cold, we went out.'],
        ['while', 'بينما', 'I read while he watched TV.'],
        ['unless', 'إلا لو', "We won't go unless it stops raining."],
        ['until', 'حتى', 'I waited until he arrived.'],
        ['both … and', 'كلاً من … و', 'Both Ali and Sara came.'],
        ['either … or', 'إما … أو', 'You can have either tea or juice.'],
        ['neither … nor', 'لا … ولا', 'She likes neither tea nor coffee.'],
        ['not only … but also', 'ليس فقط … بل أيضًا', 'He is not only smart but also kind.']
      ]
    },
    ex: [
      ['I stayed home because I was sick.', 'قعدت في البيت لأني كنت تعبان.'],
      ['It was late, so we left.', 'الوقت اتأخر، فمشينا.'],
      ['Although he was tired, he kept working.', 'على الرغم من إنه كان تعبان، كمّل شغل.'],
      ['I read while he watched TV.', 'قريت بينما هو اتفرج على التلفزيون.'],
      ['She likes neither tea nor coffee.', 'هي مابتحبش الشاي ولا القهوة.'],
      ['He is not only smart but also kind.', 'هو مش بس ذكي، بل كمان طيب.']
    ],
    trap: 'because وso مش بيتجمعوا: «Because he was tired, so he slept» غلط، والصح Because he was tired, he slept. نفس الحكاية مع although وbut: اختار واحدة بس.',
    qs: [
      Q('I can\'t go out ___ it is very cold.', ['so', 'because', 'but', 'or'], 1, 'because للسبب.'),
      Q('She likes reading ___ listening to music.', ['and', 'because', 'although', 'so'], 0, 'and للجمع بين حاجتين متشابهتين.'),
      Q('He is poor, ___ he is happy.', ['so', 'because', 'but', 'unless'], 2, 'but للتناقض.'),
      Q('It was raining, ___ we stayed inside.', ['because', 'so', 'although', 'unless'], 1, 'so للنتيجة.'),
      Q('___ it was cold, we went out.', ['Although', 'Because', 'So', 'Unless'], 0, 'although للتناقض: حاجة عكس المتوقع.'),
      Q('We won\'t go ___ it stops raining.', ['unless', 'until', 'because', 'so'], 0, 'unless = إلا لو.'),
      Q('أنهي جملة غلط؟', ['Because he was tired, he slept.', 'He was tired, so he slept.', 'Because he was tired, so he slept.', 'He slept because he was tired.'], 2, 'because وso مش بيتجمعوا في جملة واحدة.'),
      Q('You can have ___ tea or juice.', ['both', 'either', 'neither', 'not only'], 1, 'either … or للاختيار بين اتنين.'),
      Q('She likes ___ tea nor coffee.', ['either', 'neither', 'both', 'not'], 1, 'neither … nor للنفي المزدوج.'),
      Q('He is ___ intelligent but also kind.', ['not only', 'both', 'either', 'neither'], 0, 'not only … but also.'),
      Q('I waited ___ he arrived.', ['unless', 'until', 'so', 'although'], 1, 'until للحد الزمني.'),
      T('كمّل: ___ it was raining, we played outside. (تناقض)', ['although', 'even though', 'though'], 'أدوات التناقض: although / though / even though.'),
      Q('I read ___ he watched TV.', ['while', 'so', 'because', 'unless'], 0, 'while للتزامن.'),
      Q('___ Ali and Sara came to the party.', ['Both', 'Either', 'Neither', 'Not'], 0, 'both … and للجمع.')
    ]
  });

  /* ============================================================
     ٣١) حروف الجر
     ============================================================ */
  add({
    id: 's31', n: 31, level: 'A2', kind: 'lesson',
    title: 'حروف الجر', en: 'Prepositions',
    keywords: 'prepositions in on at place time movement',
    ar: 'حروف الجر بتحدد العلاقة بين الكلمة واللي حواليها: مكان، زمان، حركة، أو ارتباط ثابت بفعل أو صفة.\n\nفي المكان: in جوه، on على سطح، at نقطة محددة. وفي الزمان: in للفترات الطويلة (شهر أو سنة أو جزء من اليوم)، on للأيام والتواريخ، at للساعة والنقطة الزمنية.\n\nوفي حروف بتيجي مع أفعال معينة: listen to · look at · wait for · depend on · believe in. ومع صفات: good at · interested in · afraid of · famous for · proud of.\n\nودي مش قواعد منطقية، دي ارتباطات ثابتة في اللغة، فبتتحفظ مع الكلمة نفسها مش لوحدها.',
    box: 'preposition + noun / pronoun / V-ing',
    table: {
      head: ['الفئة', 'أمثلة'],
      rows: [
        ['مكان', 'in the bag · on the table · at the door · under · between · next to'],
        ['زمان', "in 2026 · on Monday · at 7 o'clock · at night"],
        ['حركة', 'to school · into the room · from Italy · through the tunnel'],
        ['مع أفعال', 'listen to · look at · wait for · depend on'],
        ['مع صفات', 'good at · interested in · afraid of · proud of']
      ]
    },
    ex: [
      ['The keys are on the table.', 'المفاتيح على الترابيزة.'],
      ['We meet on Monday at seven.', 'بنتقابل يوم الاتنين الساعة سبعة.'],
      ['She walked into the room.', 'هي دخلت الأوضة.'],
      ['I listen to podcasts every morning.', 'بسمع بودكاست كل صباح.'],
      ['He is good at English.', 'هو كويس في الإنجليزي.'],
      ['They are waiting for the bus.', 'هم مستنيين الأتوبيس.']
    ],
    trap: 'الغلطة الأشهر: «good in English» والصح good at English. وفي الوقت بنقول at night وon Monday، مش in the night ولا in Monday.',
    qs: [
      Q('The book is ___ the bag.', ['on', 'in', 'at', 'to'], 1, 'in = جوه.'),
      Q('The keys are ___ the table.', ['in', 'on', 'at', 'under'], 1, 'on = على سطح.'),
      Q('We meet ___ Monday.', ['in', 'on', 'at', 'by'], 1, 'on للأيام.'),
      Q('The class starts ___ 9 o\'clock.', ['in', 'on', 'at', 'to'], 2, 'at للساعة.'),
      Q('She was born ___ 2008.', ['in', 'on', 'at', 'since'], 0, 'in للسنين.'),
      Q('He is good ___ maths.', ['in', 'at', 'on', 'for'], 1, 'good at.'),
      Q('I am interested ___ science.', ['on', 'at', 'in', 'for'], 2, 'interested in.'),
      Q('She is afraid ___ spiders.', ['from', 'of', 'at', 'with'], 1, 'afraid of.'),
      Q('I listen ___ music every night.', ['to', 'at', 'for', 'in'], 0, 'listen to.'),
      Q('They are waiting ___ the bus.', ['to', 'for', 'at', 'on'], 1, 'wait for.'),
      Q('He walked ___ the tunnel.', ['across', 'through', 'on', 'at'], 1, 'through = من خلال.'),
      Q('أنهي جملة غلط؟', ['He is good at English.', 'She is interested in art.', 'He is good in English.', 'They waited for us.'], 2, 'الصح good at.'),
      T('كمّل: I go to bed ___ night.', ['at'], 'at night تعبير ثابت.')
    ]
  });

  /* ============================================================
     ٣٠) المقارنة والتفضيل
     ============================================================ */
  add({
    id: 's30', n: 30, level: 'A2', kind: 'lesson',
    title: 'المقارنة والتفضيل', en: 'Comparison',
    keywords: 'comparison comparative superlative as as',
    ar: 'الصفة القصيرة (مقطع واحد غالبًا) بتاخد er للمقارنة وest للتفضيل: tall → taller → the tallest. والصفة الطويلة (تلات مقاطع أو أكتر) بتاخد more وmost: interesting → more interesting → the most interesting.\n\nوالتساوي بـas + صفة + as: Ali is as tall as Omar.\n\nوفي صيغ شاذة لازم تحفظها: good → better → best، bad → worse → worst، far → further → furthest.\n\nوالإملاء ليه قواعد: big → bigger (بنضاعف الحرف الأخير)، happy → happier (الـy بتبقى i)، nice → nicer (بنشيل الـe).',
    box: 'adjective + er + than   ·   more + adjective + than   ·   the + adjective + est   ·   the most + adjective',
    table: {
      head: ['الصيغة', 'التركيب', 'مثال'],
      rows: [
        ['مقارنة قصيرة', 'صفة + er + than', 'Ali is taller than Omar.'],
        ['مقارنة طويلة', 'more + صفة + than', 'This book is more interesting than that one.'],
        ['تفضيل قصير', 'the + صفة + est', 'Ali is the tallest in class.'],
        ['تفضيل طويل', 'the most + صفة', 'This is the most useful app.'],
        ['تساوي', 'as + صفة + as', 'This car is as fast as that one.'],
        ['شاذة', 'better / worse / further', 'This is better than that.']
      ]
    },
    ex: [
      ['Ali is taller than his brother.', 'علي أطول من أخوه.'],
      ['This film is more interesting than the last one.', 'الفيلم ده أمتع من اللي قبله.'],
      ['She is the fastest runner in the team.', 'هي أسرع لاعبة في الفريق.'],
      ['This is the most useful app on my phone.', 'ده أنفع تطبيق على تليفوني.'],
      ['My bag is as heavy as yours.', 'شنطتي تقيلة زي شنطتك.']
    ],
    trap: 'ممنوع تجمع الاتنين: «more taller» و«the most fastest» غلط، والصح taller وthe fastest.',
    qs: [
      Q('Ali is ___ than his brother.', ['tall', 'taller', 'tallest', 'more tall'], 1, 'صفة قصيرة: taller + than.'),
      Q('This film is ___ than that one.', ['interesting', 'more interesting', 'most interesting', 'interestinger'], 1, 'صفة طويلة: more + صفة + than.'),
      Q('She is the ___ girl in class.', ['tall', 'taller', 'tallest', 'most tall'], 2, 'تفضيل قصير: the + صفة + est.'),
      Q('This is the ___ book I have read.', ['interesting', 'more interesting', 'most interesting', 'interestinger'], 2, 'تفضيل طويل: the most + صفة.'),
      Q('My bag is as heavy ___ yours.', ['than', 'as', 'like', 'to'], 1, 'التساوي: as + صفة + as.'),
      Q('This exam was ___ than the last one.', ['badder', 'worse', 'worst', 'more bad'], 1, 'bad → worse شاذة.'),
      Q('أنهي جملة غلط؟', ['He is taller than me.', 'She is more careful than him.', 'He is more taller than me.', 'This is the best option.'], 2, 'more + taller ممنوع؛ taller لوحدها كفاية.'),
      Q('This is the ___ film of the year.', ['baddest', 'worse', 'worst', 'most bad'], 2, 'bad → worst.'),
      Q('إملاء صح لكلمة big في المقارنة؟', ['biger', 'bigger', 'more big', 'biggest than'], 1, 'بنضاعف الحرف الأخير: bigger.'),
      Q('إملاء صح لكلمة happy في المقارنة؟', ['happyer', 'happier', 'more happy', 'happyest'], 1, 'الـy بتبقى i: happier.'),
      Q('Cairo is ___ than Alexandria.', ['big', 'bigger', 'biggest', 'more big'], 1, 'صفة قصيرة → bigger.'),
      Q('أنهي جملة تفضيل صح؟', ['He is the most fast runner.', 'He is the fastest runner.', 'He is faster runner.', 'He is more fast runner.'], 1, 'fast قصيرة → the fastest.'),
      T('كمّل: This phone is ___ (cheap) than that one.', ['cheaper'], 'صفة قصيرة: cheaper + than.')
    ]
  });
  /* ============================================================
     ٢٩) الصفات والظروف
     ============================================================ */
  add({
    id: 's29', n: 29, level: 'A2', kind: 'lesson',
    title: 'الصفات والظروف', en: 'Adjectives & Adverbs',
    keywords: 'adjectives adverbs good well ly',
    ar: 'الصفة بتوصف اسم أو ضمير، والظرف بيوصف فعل أو صفة أو ظرف تاني. والفرق بينهم في الموقع: الصفة قبل الاسم أو بعد فعل ربط (She is beautiful / The weather looks cold)، والظرف بعد الفعل أو في آخر الجملة (He runs quickly).\n\nالظرف غالبًا بيتكوّن بإضافة ly للصفة: slow → slowly · careful → carefully · quick → quickly. لكن فيه ظروف شاذة أو بنفس شكل الصفة: good → well · fast → fast · hard → hard · early → early.\n\nوأشهر فرق في الإنجليزي: good صفة وwell ظرف. She is a good student (صفة) لكن She studies well (ظرف).',
    box: 'adjective + noun   ·   verb + adverb',
    table: {
      head: ['الصفة', 'الظرف', 'ملاحظة'],
      rows: [
        ['slow', 'slowly', 'إضافة ly عادية'],
        ['careful', 'carefully', 'إضافة ly'],
        ['happy', 'happily', 'الـy بتبقى i'],
        ['good', 'well', 'شاذة'],
        ['fast', 'fast', 'نفس الشكل'],
        ['hard', 'hard', 'نفس الشكل (hardly معناها مختلف)'],
        ['early', 'early', 'نفس الشكل']
      ]
    },
    ex: [
      ['She is a careful driver.', 'هي سواقة حريصة.'],
      ['She drives carefully.', 'هي بتسوق بحرص.'],
      ['He speaks English well.', 'هو بيتكلم إنجليزي كويس.'],
      ['The weather looks cold.', 'الجو شكله بارد.'],
      ['They run fast.', 'هم بيجروا بسرعة.']
    ],
    trap: 'متحطش صفة مكان ظرف بعد الفعل: «He drives careful» غلط، والصح He drives carefully. وبعد أفعال الربط زي be وlook وseem بنستخدم صفة: She looks tired.',
    qs: [
      Q('She speaks English ___.', ['good', 'well', 'goodly', 'best'], 1, 'الظرف اللي بيوصف speaks هو well.'),
      Q('It was a ___ day.', ['cold', 'coldly', 'coldness', 'colder'], 0, 'قبل الاسم بنستخدم صفة.'),
      Q('He is a ___ teacher.', ['careful', 'carefully', 'careless', 'care'], 0, 'قبل الاسم صفة.'),
      Q('They run ___ in the morning.', ['quick', 'quickly', 'quickness', 'quicker'], 1, 'بعد الفعل ظرف.'),
      Q('The soup tastes ___.', ['good', 'well', 'goodly', 'nice'], 0, 'بعد فعل ربط بنستخدم صفة، والصح good.'),
      Q('أنهي جملة غلط؟', ['He drives carefully.', 'She is a good student.', 'He drives careful.', 'They work hard.'], 2, 'الصح carefully لأنها بتوصف الفعل drives.'),
      Q('ظرف كلمة fast؟', ['fastly', 'fast', 'faster', 'fasting'], 1, 'fast نفس الشكل كصفة وظرف.'),
      Q('ظرف كلمة hard بمعنى بجدية؟', ['hardly', 'hard', 'hardly ever', 'hardness'], 1, 'hard ظرف بمعنى بجدية، لكن hardly معناها تقريبًا مش.'),
      Q('She looks ___ today.', ['tired', 'tiredly', 'tiredness', 'tire'], 0, 'looks فعل ربط، فبعده صفة.'),
      Q('He works ___ . (بجدية)', ['hard', 'hardly', 'harder than', 'hardness'], 0, 'hard ظرف.'),
      T('حوّل الصفة لظرف: careful →', ['carefully'], 'بنضيف ly: carefully.'),
      Q('«He hardly works» معناها؟', ['بيشتغل بجد', 'تقريبًا مش بيشتغل', 'بيشتغل بسرعة', 'بيشتغل كتير'], 1, 'hardly = تقريبًا لا.'),
      Q('فين مكان الظرف الطبيعي؟', ['She beautifully sings.', 'She sings beautifully.', 'She sings beautiful.', 'Beautiful she sings.'], 1, 'الظرف بعد الفعل، والصفة مش تنفع مكانه.')
    ]
  });

  /* ============================================================
     ٢٨) كلمات الكمية
     ============================================================ */
  add({
    id: 's28', n: 28, level: 'A2', kind: 'lesson',
    title: 'كلمات الكمية', en: 'Quantifiers',
    keywords: 'quantifiers some any much many few little enough',
    ar: 'كلمات الكمية بتحدد مقدار حاجة من غير رقم محدد، والاختيار بينها بيعتمد على حاجتين: نوع الاسم (معدود أو غير معدود) ونوع الجملة (مثبت أو منفي أو سؤال).\n\nsome في المثبت وفي الطلبات المهذبة، وany في النفي والسؤال.\n\nmuch مع غير المعدود، وmany مع المعدود الجمع. وa lot of / lots of تصلح للاتنين في المثبت.\n\nfew مع المعدود وبمعنى سلبي (قليلة لدرجة مش كفاية)، وa few بمعنى إيجابي (شوية). وlittle وa little نفس الفكرة مع غير المعدود.\n\nوtoo much مع غير المعدود، وtoo many مع المعدود، وenough معناها كفاية.',
    box: 'some / any · much / many · a lot of · few / a few · little / a little · enough',
    table: {
      head: ['الكلمة', 'مع', 'مثال'],
      rows: [
        ['some', 'مثبت + طلبات مهذبة', 'I have some cookies.'],
        ['any', 'نفي وسؤال', 'Do you have any brothers?'],
        ['much', 'غير معدود', "I don't have much money."],
        ['many', 'معدود جمع', 'She has many friends.'],
        ['a lot of', 'الاتنين، في المثبت', 'There is a lot of water.'],
        ['few', 'معدود، معنى سلبي', 'She has few friends.'],
        ['a few', 'معدود، معنى إيجابي', 'She has a few friends.'],
        ['little', 'غير معدود، معنى سلبي', 'There is little milk.'],
        ['a little', 'غير معدود، معنى إيجابي', 'There is a little milk.'],
        ['enough', 'كفاية', 'I have enough money.'],
        ['too much', 'غير معدود، زيادة', 'There is too much noise.'],
        ['too many', 'معدود، زيادة', 'There are too many people.']
      ]
    },
    ex: [
      ["I don't have much time.", 'معنديش وقت كتير.'],
      ['How many students are there?', 'في كام طالب؟'],
      ['There is too much noise here.', 'في دوشة زيادة هنا.'],
      ['Would you like some tea?', 'تحب شاي؟'],
      ['She has a few good friends.', 'عندها شوية أصحاب كويسين.'],
      ['I have enough money for the ticket.', 'معايا فلوس كفاية للتذكرة.']
    ],
    trap: 'many مع المعدود وmuch مع غير المعدود: «many water» و«much books» غلط. وكمان a few وfew معناهم مختلف: a few = شوية (كويس)، لكن few = قليلة أوي مش كفاية.',
    qs: [
      Q("I don't have ___ time.", ['many', 'much', 'few', 'a few'], 1, 'time غير معدود، فبنستخدم much.'),
      Q('She has ___ good friends.', ['much', 'a few', 'a little', 'much of'], 1, 'friends معدود جمع، فa few.'),
      Q('Would you like ___ coffee?', ['any', 'some', 'much', 'many'], 1, 'الطلب المهذب بياخد some.'),
      Q('There are ___ people in the room.', ['much', 'many', 'a little', 'little'], 1, 'people جمع معدود، فmany.'),
      Q('There is ___ milk left.', ['many', 'a little', 'few', 'a few'], 1, 'milk غير معدود، وa little بمعنى شوية.'),
      Q('There is ___ noise; I can\'t sleep.', ['too many', 'too much', 'many', 'few'], 1, 'noise غير معدود، فtoo much.'),
      Q('أنهي جملة غلط؟', ['I have many books.', 'I have much water.', 'I have a lot of water.', 'I have a few books.'], 1, 'water غير معدود؛ الصح much water أو a lot of water.'),
      Q('Do you have ___ questions?', ['some', 'any', 'much', 'a little'], 1, 'السؤال بياخد any.'),
      Q('We have ___ time before the train.', ['enough', 'enough of', 'many', 'few'], 0, 'enough = كفاية.'),
      Q('There were ___ seats left, so we stood.', ['a few', 'few', 'little', 'much'], 1, 'few بمعنى قليلة أوي (سلبي) — ولذلك وقفنا.'),
      Q('I have ___ money; I can buy it.', ['little', 'a little', 'few', 'many'], 1, 'a little إيجابي: شوية كفاية.'),
      T('كمّل: How ___ sugar do you need?', ['much'], 'sugar غير معدود، فبنستخدم much.'),
      Q('She bought ___ bread.', ['many', 'a lot of', 'few', 'a few'], 1, 'a lot of تصلح لغير المعدود.')
    ]
  });

  /* ============================================================
     ٢٧) المعدود وغير المعدود
     ============================================================ */
  add({
    id: 's27', n: 27, level: 'A2', kind: 'lesson',
    title: 'المعدود وغير المعدود', en: 'Countable & Uncountable',
    keywords: 'countable uncountable much many nouns',
    ar: 'الاسم المعدود بنقدر نعدّه وله مفرد وجمع: a book → books. وغير المعدود مالوش جمع عادة، وبنعدّه بالوزن أو العلبة أو القطعة: water · rice · advice · information · furniture.\n\nوالفرق ده هو اللي بيحكم اختيار many وmuch: many للمعدود، وmuch لغير المعدود.\n\nوغير المعدود مابياخدش a ولا an ولا رقم: متقولش an advice، والصح a piece of advice. وبنستخدم تعبيرات كمية: a glass of water · a piece of advice · a loaf of bread · a bottle of milk.',
    box: 'many + countable plural   ·   much + uncountable',
    table: {
      head: ['معدود', 'غير معدود'],
      rows: [
        ['a book → books', 'water'],
        ['an apple → apples', 'rice'],
        ['a student → students', 'advice'],
        ['many books', 'much water'],
        ['a few books', 'a little water']
      ]
    },
    ex: [
      ['I have three books.', 'عندي تلات كتب.'],
      ['I need some water.', 'محتاج شوية مية.'],
      ['She gave me some advice.', 'هي أدتني نصيحة.'],
      ['How many students are there?', 'في كام طالب؟'],
      ['How much sugar do you need?', 'محتاج قد إيه سكر؟'],
      ['Can I have a glass of water?', 'ممكن كوباية مية؟']
    ],
    trap: 'advice وinformation وfurniture مالهاش جمع ولا a: «an advice» و«many informations» غلط. الصح a piece of advice وmuch information.',
    qs: [
      Q('I have three ___.', ['book', 'books', 'a book', 'bookies'], 1, 'بعد رقم أكبر من واحد الاسم بيبقى جمع.'),
      Q('She needs some ___.', ['apple', 'water', 'book', 'chair'], 1, 'water غير معدود وبياخد some.'),
      Q('Can I have a ___ of water?', ['piece', 'glass', 'loaf', 'sheet'], 1, 'a glass of water تعبير كمية ثابت.'),
      Q('He gave me some ___.', ['advices', 'advice', 'an advice', 'advise'], 1, 'advice غير معدود ومالوش جمع.'),
      Q('How ___ students are in the class?', ['much', 'many', 'few', 'little'], 1, 'students معدود جمع → many.'),
      Q('How ___ sugar do you need?', ['many', 'much', 'few', 'a few'], 1, 'sugar غير معدود → much.'),
      Q('أنهي اسم غير معدود؟', ['apple', 'student', 'furniture', 'chair'], 2, 'furniture اسم غير معدود.'),
      Q('I need a ___ of bread.', ['glass', 'piece', 'loaf', 'bottle'], 2, 'a loaf of bread رغيف عيش.'),
      Q('أنهي جملة غلط؟', ['I need some information.', 'She gave me an advice.', 'There is much water.', 'I have a few books.'], 1, 'الصح a piece of advice.'),
      Q('There isn\'t ___ water in the bottle.', ['many', 'much', 'few', 'a few'], 1, 'water غير معدود → much.'),
      T('اكتب C للمعدود و U لغير المعدود: rice', ['u'], 'rice غير معدود، فالإجابة U.'),
      Q('She has ___ friends in Cairo.', ['much', 'many', 'a little', 'little'], 1, 'friends معدود جمع → many.'),
      Q('We bought ___ furniture for the flat.', ['many', 'a lot of', 'few', 'a few'], 1, 'a lot of تصلح لغير المعدود.')
    ]
  });

  /* ============================================================
     ١٧) الماضي التام
     ============================================================ */
  add({
    id: 's17', n: 17, level: 'B1', kind: 'lesson',
    title: 'الماضي التام', en: 'Past Perfect',
    keywords: 'past perfect had v3 before by the time',
    ar: 'الماضي التام بيستخدم للحديث عن حدث وقع وانتهى قبل حدث آخر في الماضي.\n\nالتركيب: had + التصريف التالت.\n\nI had finished before he arrived.\n\nواستخداماته: الإشارة لحدث وقع قبل حدث آخر في الماضي، والترتيب بين حدثين، والإشارة لحدث اكتمل قبل نقطة معينة في الماضي.\n\nوإشاراته: before · after · by the time · already · just · never.\n\nوالفرق عن الماضي البسيط: الماضي البسيط بيحكي حدث في الماضي، والماضي التام بيحكي حدث سبق حدث تاني في الماضي.',
    box: 'Subject + had + V3',
    table: {
      head: ['الصيغة', 'التركيب', 'مثال'],
      rows: [
        ['مثبت', 'had + V3', 'She had left when I called.'],
        ['منفي', "hadn't + V3", "He hadn't studied."],
        ['سؤال', 'Had + فاعل + V3؟', 'Had you finished?'],
        ['إشارات', 'before · after · by the time · already', 'They had eaten before the movie started.']
      ]
    },
    ex: [
      ['I had finished before he arrived.', 'كنت خلصت قبل ما هو يوصل.'],
      ['She had left when I called.', 'كانت مشيت لما اتصلت.'],
      ['They had eaten before the movie started.', 'كانوا اتغدوا قبل ما الفيلم يبدأ.'],
      ['He hadn\'t studied.', 'مكانش ذاكر.'],
      ['Had you finished?', 'كنت خلصت؟']
    ],
    trap: 'بعد had لازم التصريف التالت مش التاني: «She had went» غلط، والصح She had gone.',
    qs: [
      Q('I ___ before he arrived.', ['finished', 'had finished', 'have finished', 'was finishing'], 1, 'حدث سبق حدث تاني في الماضي → had + V3.'),
      Q('She ___ when I called.', ['left', 'had left', 'has left', 'leaves'], 1, 'المشي حصل قبل المكالمة.'),
      Q('They ___ before the movie started.', ['ate', 'had eaten', 'have eaten', 'eat'], 1, 'had + V3 للحدث الأسبق.'),
      Q('أنهي جملة غلط؟', ['She had gone.', 'She had went.', 'He had studied.', 'Had you finished?'], 1, 'بعد had التصريف التالت.'),
      Q('___ you finished?', ['Had', 'Have', 'Did', 'Were'], 0, 'السؤال: Had + فاعل + V3.'),
      Q('He ___ studied.', ["hadn't", "hasn't", "didn't", "wasn't"], 0, 'النفي: hadn\'t + V3.'),
      Q('الفرق بين «She arrived» و«She had arrived»؟', ['مفيش فرق', 'التانية بتوضح إنها وصلت قبل حدث تاني في الماضي', 'التانية للمستقبل', 'الأولى غلط'], 1, 'الماضي التام بيحدد الترتيب.'),
      Q('By the time we got there, the film ___ .', ['started', 'had started', 'has started', 'starts'], 1, 'حدث سبق وصولنا.'),
      T('كمّل: I ___ (finish) my homework before dinner.', ['had finished'], 'had + V3.'),
      Q('She was tired because she ___ all night.', ['worked', 'had worked', 'works', 'has worked'], 1, 'السبب حصل قبل النتيجة في الماضي.'),
      Q('إشارة بتدل على الماضي التام؟', ['now', 'tomorrow', 'by the time', 'next week'], 2, 'by the time + ماضي.'),
      Q('After he ___ , we left.', ['arrives', 'had arrived', 'has arrived', 'arrive'], 1, 'حدث اكتمل قبل حدث تاني.'),
      Q('They had ___ the food before we came.', ['eat', 'ate', 'eaten', 'eating'], 2, 'V3 من eat = eaten.')
    ]
  });

  /* ============================================================
     ١٤) المضارع التام المستمر
     ============================================================ */
  add({
    id: 's14', n: 14, level: 'B1', kind: 'lesson',
    title: 'المضارع التام المستمر', en: 'Present Perfect Continuous',
    keywords: 'present perfect continuous have been',
    ar: 'المضارع التام المستمر بيستخدم للتعبير عن فعل بدأ في الماضي ولسه مستمر لحد الآن، مع التركيز على المدة الزمنية أو على النشاط.\n\nالتركيب: have / has + been + V-ing.\n\nI have been studying for two hours.\n\nواستخداماته: فعل بدأ ولسه مستمر، والتركيز على المدة، ونشاط حديث أو خبر ليه نتيجة واضحة في الحاضر.\n\nوإشاراته: for · since · all day · all morning · how long · recently · lately.',
    box: 'Subject + have / has + been + V-ing',
    table: {
      head: ['الصيغة', 'التركيب', 'مثال'],
      rows: [
        ['مثبت', 'have / has + been + V-ing', 'I have been studying for two hours.'],
        ['منفي', "haven't / hasn't + been + V-ing", "He hasn't been sleeping well."],
        ['سؤال', 'Have / Has + فاعل + been + V-ing؟', 'Have you been studying?'],
        ['إشارات', 'for · since · all day · how long', 'They have been playing all afternoon.']
      ]
    },
    ex: [
      ['I have been studying for two hours.', 'بذاكر من ساعتين.'],
      ['She has been working since morning.', 'شغالة من الصبح.'],
      ['They have been playing all afternoon.', 'بيلعبوا طول بعد الضهر.'],
      ['He hasn\'t been sleeping well.', 'مش بينام كويس.'],
      ['How long have you been waiting?', 'بتستنى من إمتى؟'],
      ['I have been living here since 2010.', 'عايش هنا من ٢٠١٠.']
    ],
    trap: 'بعد have been لازم V-ing مش فعل أصلي: «She has been work» غلط، والصح She has been working.',
    qs: [
      Q('I ___ for two hours.', ['study', 'have studied', 'have been studying', 'am studying'], 2, 'المدة المستمرة لحد الآن → have been + V-ing.'),
      Q('She ___ since morning.', ['works', 'has been working', 'worked', 'is working'], 1, 'since + نقطة بداية مع الاستمرار.'),
      Q('They ___ all afternoon.', ['play', 'have been playing', 'played', 'are playing'], 1, 'all afternoon + مدة مستمرة.'),
      Q('أنهي جملة غلط؟', ['She has been working.', 'She has been work.', 'I have been studying.', 'Have you been waiting?'], 1, 'بعد been لازم V-ing.'),
      Q('___ you been studying?', ['Have', 'Has', 'Did', 'Are'], 0, 'السؤال: Have + فاعل + been + V-ing.'),
      Q('He ___ well lately.', ["hasn't been sleeping", "hasn't slept", "didn't sleep", "isn't sleep"], 0, 'المدة المستمرة المنفية: hasn\'t been + V-ing.'),
      Q('الفرق بين «I have written three letters» و«I have been writing letters»؟', ['مفيش فرق', 'الأولى بتركّز على النتيجة، والتانية على المدة والنشاط', 'التانية غلط', 'الأولى للماضي البعيد'], 1, 'التام للنتيجة، والمستمر للمدة.'),
      Q('How long ___ you been waiting?', ['have', 'has', 'did', 'are'], 0, 'how long + have been.'),
      T('كمّل: I ___ (study) English for an hour.', ['have been studying'], 'have been + V-ing.'),
      Q('She has ___ working since 8 o\'clock.', ['be', 'been', 'being', 'was'], 1, 'has been + V-ing.'),
      Q('إشارة بتدل على المضارع التام المستمر؟', ['yesterday', 'last week', 'how long', 'tomorrow'], 2, 'how long + المدة.'),
      Q('I have been living here ___ 2010.', ['for', 'since', 'from', 'in'], 1, 'since + نقطة بداية.'),
      Q('They haven\'t been ___ long.', ['wait', 'waiting', 'waited', 'waits'], 1, 'بعد been لازم V-ing.')
    ]
  });

  /* ============================================================
     ١٣) المضارع التام
     ============================================================ */
  add({
    id: 's13', n: 13, level: 'B1', kind: 'lesson',
    title: 'المضارع التام', en: 'Present Perfect',
    keywords: 'present perfect have has v3 since for already yet',
    ar: 'المضارع التام بيستخدم للحديث عن أحداث في الماضي ليها علاقة بالحاضر.\n\nالتركيب: have / has + التصريف التالت.\n\nI have finished my homework.\n\nواستخداماته: حدث ونتيجته ظاهرة الآن (I have lost my keys)، خبرات الحياة (I have visited many countries)، حاجة بدأت ولسه مستمرة (I have lived here for five years)، وأحداث في فترة زمنية لسه مكتملتش (I have read three books this year).\n\nوإشاراته: already · yet · just · never · ever · since · for · recently · so far.',
    box: 'Subject + have / has + V3',
    table: {
      head: ['الصيغة', 'التركيب', 'مثال'],
      rows: [
        ['مثبت', 'have / has + V3', 'I have finished my homework.'],
        ['منفي', "haven't / hasn't + V3", "He hasn't arrived."],
        ['سؤال', 'Have / Has + فاعل + V3؟', 'Have you eaten?'],
        ['since / for', 'since + نقطة · for + مدة', 'I have lived here for five years.']
      ]
    },
    ex: [
      ['I have finished my homework.', 'خلصت الواجب.'],
      ['She has visited London.', 'زارت لندن.'],
      ['We have lived here for five years.', 'عايشين هنا من خمس سنين.'],
      ['I haven\'t finished.', 'مخلصتش.'],
      ['Have you eaten?', 'أكلت؟'],
      ['He has just arrived.', 'هو وصل حالاً.']
    ],
    trap: 'مع المضارع التام بنستخدم التصريف التالت مش التاني: «She has went» غلط، والصح She has gone. وكمان مابييجيش مع وقت منتهي زي yesterday.',
    qs: [
      Q('I ___ my homework.', ['finish', 'finished', 'have finished', 'am finishing'], 2, 'نتيجة موجودة الآن → مضارع تام.'),
      Q('She ___ London.', ['visited', 'has visited', 'visits', 'is visiting'], 1, 'خبرة في الحياة → has + V3.'),
      Q('We ___ here for five years.', ['live', 'lived', 'have lived', 'are living'], 2, 'for + مدة مع الاستمرار → مضارع تام.'),
      Q('أنهي جملة غلط؟', ['She has gone.', 'She has went.', 'I have finished.', 'Have you eaten?'], 1, 'بعد has التصريف التالت.'),
      Q('___ you eaten?', ['Have', 'Has', 'Did', 'Are'], 0, 'السؤال: Have + فاعل + V3.'),
      Q('He ___ arrived.', ["hasn't", "haven't", "didn't", "isn't"], 0, 'مع he: hasn\'t + V3.'),
      Q('I have lived here ___ 2018.', ['for', 'since', 'from', 'in'], 1, 'since + نقطة بداية.'),
      Q('I have lived here ___ five years.', ['since', 'for', 'from', 'at'], 1, 'for + مدة.'),
      Q('She has ___ arrived.', ['yet', 'already', 'since', 'ago'], 1, 'already مع المثبت.'),
      Q('I haven\'t finished ___ .', ['already', 'yet', 'just', 'ever'], 1, 'yet مع النفي والسؤال.'),
      T('كمّل: They ___ (not / see) the movie yet.', ['have not seen', "haven't seen"], 'النفي: haven\'t + V3.'),
      Q('He has ___ finished his work. (حالاً)', ['yet', 'just', 'ever', 'since'], 1, 'just = حالاً.'),
      Q('إشارة بتدل على المضارع التام؟', ['yesterday', 'last week', 'so far', 'two days ago'], 2, 'so far فترة لسه مكتملتش.'),
      Q('I have ___ three books this year.', ['read', 'reads', 'reading', 'readed'], 0, 'V3 من read = read.')
    ]
  });

  /* ============================================================
     ١٩) المستقبل البسيط
     ============================================================ */
  add({
    id: 's19', n: 19, level: 'A2', kind: 'lesson',
    title: 'المستقبل البسيط', en: 'Future Simple',
    keywords: 'future simple will going to',
    ar: 'المستقبل البسيط بيستخدم للكلام عن أحداث هتحصل في المستقبل.\n\nالتركيب: will + المصدر.\n\nI will travel tomorrow.\n\nواستخداماته: التنبؤات (I think it will rain)، القرارات الفورية (I will help you)، الوعود والعروض (I will call you)، والأحداث المستقبلية (They will arrive soon).\n\nوالفرق بين will وgoing to: will للتنبؤ والقرار اللحظي والوعد، وgoing to للخطة المسبقة أو الدليل الواضح (Look at those clouds! It is going to rain).',
    box: 'Subject + will + Verb 1',
    table: {
      head: ['الصيغة', 'التركيب', 'مثال'],
      rows: [
        ['مثبت', 'will + المصدر', 'I will travel tomorrow.'],
        ['منفي', "won't + المصدر", "I won't travel tomorrow."],
        ['سؤال', 'Will + فاعل + المصدر؟', 'Will you come tomorrow?'],
        ['going to', 'am / is / are + going to + المصدر', 'I am going to study tonight.']
      ]
    },
    ex: [
      ['I will travel tomorrow.', 'هسافر بكرة.'],
      ['She will help you.', 'هتساعدك.'],
      ['They will arrive soon.', 'هيوصلوا قريب.'],
      ['I won\'t travel tomorrow.', 'مش هسافر بكرة.'],
      ['Will you come tomorrow?', 'هتيجي بكرة؟'],
      ['Look at those clouds! It is going to rain.', 'بص على السحب دي! الدنيا هتمطر.']
    ],
    trap: 'بعد will بنستخدم المصدر من غير to ومن غير s: «She will goes» غلط، والصح She will go.',
    qs: [
      Q('I ___ travel tomorrow.', ['will', 'am', 'do', 'have'], 0, 'المستقبل البسيط: will + مصدر.'),
      Q('She ___ help you.', ['will', 'wills', 'is will', 'will to'], 0, 'will مابتاخدش s ولا to.'),
      Q('They ___ arrive soon.', ['will', 'are', 'do', 'will to'], 0, 'will + مصدر.'),
      Q('أنهي جملة غلط؟', ['She will go.', 'She will goes.', 'I will travel.', 'They will arrive.'], 1, 'بعد will المصدر من غير s.'),
      Q('___ you come tomorrow?', ['Will', 'Do', 'Are', 'Have'], 0, 'السؤال: Will + فاعل + مصدر.'),
      Q('I ___ travel tomorrow. (منفي)', ["won't", "don't", "am not", "haven't"], 0, 'النفي: won\'t + مصدر.'),
      Q('Look at those clouds! It ___ rain.', ['will', 'is going to', 'is', 'would'], 1, 'دليل واضح قدامنا → going to.'),
      Q('الفرق بين will وgoing to؟', ['مفيش فرق', 'will للتنبؤ والقرار اللحظي، وgoing to للخطة أو الدليل الواضح', 'going to للماضي', 'will للسؤال بس'], 1, 'will للتنبؤ/القرار، going to للخطة.'),
      Q('I think she ___ pass the exam.', ['will', 'is going to', 'passes', 'passed'], 0, 'توقع → will.'),
      Q('I ___ study tonight. (خطة)', ['will', 'am going to', 'going to', 'am'], 1, 'خطة مسبقة → am going to.'),
      T('كمّل: Don\'t worry, I ___ (help) you.', ['will help'], 'وعد أو عرض → will + مصدر.'),
      Q('إشارة بتدل على المستقبل البسيط؟', ['yesterday', 'last week', 'tomorrow', 'ago'], 2, 'tomorrow.'),
      Q('Will she ___ the exam?', ['passes', 'pass', 'passed', 'passing'], 1, 'بعد will المصدر.')
    ]
  });

  /* ============================================================
     ١٦) الماضي المستمر
     ============================================================ */
  add({
    id: 's16', n: 16, level: 'A2', kind: 'lesson',
    title: 'الماضي المستمر', en: 'Past Continuous',
    keywords: 'past continuous was were ing when while',
    ar: 'الماضي المستمر بيوصف حدث كان مستمر في وقت معين في الماضي.\n\nالتركيب: was / were + V-ing.\n\nI was studying at 8 PM.\n\nواستخداماته: حدث مستمر في وقت محدد، حدث طويل قطعه حدث قصير، وحدثان مستمران في نفس الوقت.\n\nومع when وwhile: while + الماضي المستمر للحدث الطويل، وwhen + الماضي البسيط للحدث القصير اللي قطعه.',
    box: 'Subject + was / were + V-ing',
    table: {
      head: ['الصيغة', 'التركيب', 'مثال'],
      rows: [
        ['مثبت', 'was / were + V-ing', 'I was studying at 8 PM.'],
        ['منفي', "wasn't / weren't + V-ing", "He wasn't sleeping."],
        ['سؤال', 'Was / Were + فاعل + V-ing؟', 'Were you studying?'],
        ['إشارات', 'at 7 yesterday · all evening · when · while', 'I was sleeping when the phone rang.']
      ]
    },
    ex: [
      ['I was studying at 8 PM.', 'كنت بذاكر الساعة تمانية بالليل.'],
      ['She was cooking dinner.', 'كانت بتطبخ العشاء.'],
      ['They were playing football.', 'كانوا بيلعبوا كورة.'],
      ['He wasn\'t sleeping.', 'مكانش نايم.'],
      ['I was sleeping when the phone rang.', 'كنت نايم لما التليفون رن.'],
      ['While I was studying, my brother was watching TV.', 'بينما كنت بذاكر، أخويا كان بيتفرج على التلفزيون.']
    ],
    trap: 'مع الجمع بنستخدم were مش was: «They was playing» غلط، والصح They were playing.',
    qs: [
      Q('I ___ at 8 PM.', ['studied', 'was studying', 'were studying', 'study'], 1, 'حدث مستمر في وقت معين في الماضي.'),
      Q('They ___ football.', ['was playing', 'were playing', 'played', 'are playing'], 1, 'مع الجمع were.'),
      Q('She ___ dinner at 7.', ['was cooking', 'were cooking', 'cooked', 'cooks'], 0, 'مع المفرد was + V-ing.'),
      Q('أنهي جملة غلط؟', ['They were playing.', 'They was playing.', 'I was studying.', 'He was sleeping.'], 1, 'الجمع بياخد were.'),
      Q('___ you studying at 8?', ['Were', 'Was', 'Did', 'Do'], 0, 'السؤال مع you: Were.'),
      Q('I was sleeping ___ the phone rang.', ['while', 'when', 'during', 'as'], 1, 'when + الماضي البسيط للحدث القصير.'),
      Q('___ I was studying, my brother was watching TV.', ['When', 'While', 'During', 'As soon as'], 1, 'while + الماضي المستمر للحدث الطويل.'),
      Q('He ___ sleeping. (منفي)', ["wasn't", "weren't", "didn't", "isn't"], 0, 'مع he: wasn\'t + V-ing.'),
      Q('إشارة بتدل على الماضي المستمر؟', ['tomorrow', 'now', 'all evening yesterday', 'next week'], 2, 'all evening + ماضي.'),
      T('كمّل: While I ___ (walk) home, it started to rain.', ['was walking'], 'was + V-ing للحدث الطويل.'),
      Q('Was she ___ ?', ['work', 'working', 'worked', 'works'], 1, 'بعد was لازم V-ing.'),
      Q('We ___ TV when the lights went out.', ['watched', 'were watching', 'are watching', 'watch'], 1, 'حدث طويل قطعه حدث قصير.'),
      Q('They were playing ___ the whole day.', ['at', 'for', 'in', 'on'], 1, 'for + مدة.')
    ]
  });

  /* ============================================================
     ١٥) الماضي البسيط
     ============================================================ */
  add({
    id: 's15', n: 15, level: 'A2', kind: 'lesson',
    title: 'الماضي البسيط', en: 'Past Simple',
    keywords: 'past simple irregular verbs did was were',
    ar: 'الماضي البسيط بيحكي عن أحداث وقعت وانتهت في الماضي.\n\nالتركيب: الفعل في التصريف التاني.\n\nI visited my uncle yesterday.\n\nوالأفعال المنتظمة بتاخد ed (play → played)، وغير المنتظمة بتتغير (go → went).\n\nوالنفي والسؤال بـ did: I didn\'t visit · Did you visit?\n\nوفعل be ليه شكلين: was مع I / he / she / it، وwere مع you / we / they.',
    box: 'Subject + Verb 2',
    table: {
      head: ['الصيغة', 'التركيب', 'مثال'],
      rows: [
        ['مثبت', 'V2', 'I visited my uncle yesterday.'],
        ['منفي', "didn't + المصدر", "I didn't visit my uncle."],
        ['سؤال', 'Did + فاعل + المصدر؟', 'Did you visit your uncle?'],
        ['be', 'was / were', 'She was at home. They were at school.']
      ]
    },
    ex: [
      ['I visited my uncle yesterday.', 'زرت عمي أمس.'],
      ['She went to school.', 'هي راحت المدرسة.'],
      ['They watched a movie.', 'هم اتفرجوا على فيلم.'],
      ['I didn\'t visit my uncle yesterday.', 'مزرتش عمي أمس.'],
      ['Did you visit your uncle?', 'زرت عمك؟'],
      ['They were at school.', 'كانوا في المدرسة.']
    ],
    trap: 'بعد did بنستخدم المصدر مش التصريف التاني: «Did you went?» غلط، والصح Did you go?',
    qs: [
      Q('I ___ my uncle yesterday.', ['visit', 'visited', 'visits', 'visiting'], 1, 'ماضي بسيط لفعل منتظم: ed.'),
      Q('She ___ to school.', ['go', 'goed', 'went', 'gone'], 2, 'go فعل غير منتظم → went.'),
      Q('They ___ a movie.', ['watch', 'watched', 'watches', 'watching'], 1, 'فعل منتظم → watched.'),
      Q('أنهي جملة غلط؟', ['Did you go?', 'Did you went?', 'I didn\'t go.', 'She went home.'], 1, 'بعد did المصدر.'),
      Q('___ you visit your uncle?', ['Did', 'Do', 'Were', 'Have'], 0, 'السؤال في الماضي: Did + مصدر.'),
      Q('I ___ visit my uncle yesterday.', ["didn't", "don't", "wasn't", "haven't"], 0, 'النفي: didn\'t + مصدر.'),
      Q('She ___ at home last night.', ['was', 'were', 'is', 'did'], 0, 'مع she: was.'),
      Q('They ___ at school yesterday.', ['was', 'were', 'are', 'did'], 1, 'مع they: were.'),
      Q('إشارة بتدل على الماضي البسيط؟', ['tomorrow', 'now', 'yesterday', 'next week'], 2, 'yesterday.'),
      Q('He ___ (buy) a new phone last week.', ['buyed', 'bought', 'buys', 'buy'], 1, 'buy فعل غير منتظم → bought.'),
      T('كمّل: We ___ (be) happy yesterday.', ['were'], 'مع we: were.'),
      Q('Did she ___ the exam?', ['passed', 'pass', 'passes', 'passing'], 1, 'بعد did المصدر.'),
      Q('I ___ football every weekend when I was young.', ['play', 'played', 'plays', 'playing'], 1, 'عادة في الماضي → ماضي بسيط.')
    ]
  });

  /* ============================================================
     ٢١) المستقبل التام
     ============================================================ */
  add({
    id: 's21', n: 21, level: 'B1', kind: 'lesson',
    title: 'المستقبل التام', en: 'Future Perfect',
    keywords: 'future perfect will have by the time',
    ar: 'المستقبل التام بيقول إن حاجة هتكون خلصت قبل وقت معين في المستقبل.\n\nالتركيب: will have + التصريف التالت.\n\nI will have finished by 6 pm.\n\nوإشاراته: by · by the time · before · by tomorrow · by next year.\n\nوملاحظة مهمة: بعد by the time بنستخدم مضارع بسيط للدلالة على المستقبل، مش will: By the time you arrive, I will have finished.\n\nوالفرق عن المستقبل البسيط: البسيط بيقول إن الفعل هيحصل، والتام بيقول إنه هيكون خلص قبل نقطة معينة.',
    box: 'Subject + will have + V3',
    table: {
      head: ['الصيغة', 'التركيب', 'مثال'],
      rows: [
        ['مثبت', 'will have + V3', 'I will have finished by 6 pm.'],
        ['منفي', "won't have + V3", "He won't have finished."],
        ['سؤال', 'Will + فاعل + have + V3؟', 'Will you have finished by Friday?'],
        ['إشارات', 'by · by the time · before', 'She will have graduated by next June.']
      ]
    },
    ex: [
      ['I will have finished by 6 pm.', 'هكون خلصت بحلول الساعة ستة.'],
      ['She will have graduated by next June.', 'هتكون اتخرجت بحلول يونيو الجاي.'],
      ['They will have left before you arrive.', 'هيكونوا مشيوا قبل ما توصل.'],
      ['Will you have finished by Friday?', 'هتكون خلصت بحلول الجمعة؟'],
      ['He won\'t have finished the report by noon.', 'مش هيكون خلّص التقرير قبل الظهر.']
    ],
    trap: 'بعد will have لازم تصريف تالت مش فعل أصلي: «She will have finish» غلط، والصح She will have finished.',
    qs: [
      Q('I ___ by 6 pm.', ['will finish', 'will have finished', 'finish', 'will be finishing'], 1, 'by + وقت مستقبلي → future perfect.'),
      Q('She ___ by next June.', ['graduates', 'will graduate', 'will have graduated', 'is graduating'], 2, 'الحاجة هتكون خلصت قبل وقت.'),
      Q('They ___ before you arrive.', ['will leave', 'will have left', 'leave', 'are leaving'], 1, 'قبل وقت في المستقبل → future perfect.'),
      Q('أنهي جملة غلط؟', ['She will have finished.', 'She will have finish.', 'I will have eaten.', 'They will have left.'], 1, 'بعد will have لازم V3.'),
      Q('___ you have finished by Friday?', ['Will', 'Do', 'Have', 'Are'], 0, 'السؤال: Will + فاعل + have + V3.'),
      Q('He won\'t ___ finished by noon.', ['have', 'has', 'had', 'be'], 0, 'won\'t have + V3.'),
      Q('By the time you ___ , I will have finished.', ['will arrive', 'arrive', 'arrived', 'are arriving'], 1, 'بعد by the time مضارع بسيط للدلالة على المستقبل.'),
      Q('إشارة بتدل على المستقبل التام؟', ['yesterday', 'now', 'by next year', 'last week'], 2, 'by + وقت مستقبلي.'),
      T('كمّل: By 8 pm, we ___ (eat).', ['will have eaten'], 'will have + V3.'),
      Q('إيه الفرق بين «I will finish» و«I will have finished»؟', ['مفيش فرق', 'الأولى إن الفعل هيحصل، والتانية إنه هيكون خلص قبل وقت', 'التانية غلط', 'الأولى للماضي'], 1, 'التام بيأكد الإتمام قبل نقطة.'),
      Q('They will have arrived ___ midnight.', ['by', 'at', 'in', 'on'], 0, 'by + وقت = بحلول.'),
      Q('She ___ the report by tomorrow.', ['writes', 'will write', 'will have written', 'is writing'], 2, 'by tomorrow → future perfect.'),
      Q('أنهي زمن بيستخدم مع «by the time» في الجزء اللي بعدها؟', ['will', 'مضارع بسيط', 'ماضي بسيط', 'مضارع تام'], 1, 'بعد by the time بنستخدم مضارع بسيط للمستقبل.')
    ]
  });

  /* ============================================================
     ٢٠) المستقبل المستمر
     ============================================================ */
  add({
    id: 's20', n: 20, level: 'B1', kind: 'lesson',
    title: 'المستقبل المستمر', en: 'Future Continuous',
    keywords: 'future continuous will be ing',
    ar: 'المستقبل المستمر بيوصف فعل هيكون جاري في وقت معين في المستقبل.\n\nالتركيب: will be + V-ing.\n\nAt 8 pm tomorrow, I will be studying.\n\nوإشاراته: at + وقت مستقبلي · this time tomorrow · this time next week.\n\nوالفرق بينه وبين going to: going to للخطة (I am going to study tonight)، والمستقبل المستمر للحاجة اللي هتكون جارية في لحظة معينة (At 8 tonight, I will be studying).\n\nوفي الأسلوب المهذب، المستقبل المستمر بيخفف السؤال: Will you be using the car tonight?',
    box: 'Subject + will be + V-ing',
    table: {
      head: ['الصيغة', 'التركيب', 'مثال'],
      rows: [
        ['مثبت', 'will be + V-ing', 'I will be studying at 8 pm.'],
        ['منفي', "won't be + V-ing", "She won't be working tomorrow."],
        ['سؤال', 'Will + فاعل + be + V-ing؟', 'Will you be using the car?'],
        ['إشارات', 'at 8 pm tomorrow · this time next week', 'This time next week, we will be flying.']
      ]
    },
    ex: [
      ['At 8 pm tomorrow, I will be studying.', 'بكرة الساعة تمانية بالليل هكون بذاكر.'],
      ['This time next week, we will be flying to Cairo.', 'نفس الوقت الأسبوع الجاي هكون بنطير للقاهرة.'],
      ['She won\'t be working tomorrow.', 'هي مش هتكون شغالة بكرة.'],
      ['Will you be using the car tonight?', 'هتكون مستخدم العربية بالليل؟'],
      ['Don\'t call at nine; I will be driving.', 'متتصلش الساعة تسعة؛ هكون بسوق.']
    ],
    trap: 'بعد will be لازم V-ing مش فعل أصلي: «I will be study» غلط، والصح I will be studying.',
    qs: [
      Q('At 8 pm tomorrow, I ___ .', ['study', 'will study', 'will be studying', 'am studying'], 2, 'فعل جاري في وقت مستقبلي → will be + V-ing.'),
      Q('This time next week, we ___ to Cairo.', ['fly', 'will fly', 'will be flying', 'are flying'], 2, 'نفس الوقت الأسبوع الجاي → future continuous.'),
      Q('She ___ tomorrow.', ["won't work", "won't be working", "doesn't work", "isn't work"], 1, 'نفي المستقبل المستمر: won\'t be + V-ing.'),
      Q('___ you be using the car tonight?', ['Will', 'Do', 'Are', 'Have'], 0, 'السؤال: Will + فاعل + be + V-ing.'),
      Q('أنهي جملة غلط؟', ['I will be studying at 8 pm.', 'I will be study at 8 pm.', 'They will be waiting outside.', 'She will be working late.'], 1, 'بعد will be لازم V-ing.'),
      Q('Don\'t call at nine; I ___ .', ['will drive', 'will be driving', 'drive', 'am driving'], 1, 'الفعل هيكون جاري في اللحظة دي.'),
      Q('إيه الفرق بين «I am going to study» و«I will be studying at 8»؟', ['مفيش فرق', 'الأولى خطة، والتانية فعل جاري في وقت معين', 'التانية للماضي', 'الأولى للسؤال'], 1, 'going to للخطة، والمستمر للفعل الجاري.'),
      Q('They ___ at the station at 6.', ['will wait', 'will be waiting', 'wait', 'are wait'], 1, 'فعل جاري في وقت مستقبلي.'),
      T('كمّل: At this time tomorrow, I ___ (sit) in the exam hall.', ['will be sitting'], 'will be + V-ing.'),
      Q('Will you ___ working late tonight?', ['be', 'have', 'is', 'been'], 0, 'will be + V-ing.'),
      Q('السؤال المهذب «Will you be using the printer?» معناه؟', ['أمر','استفسار مهذب عن خطته', 'سؤال عن الماضي', 'اقتراح'], 1, 'المستقبل المستمر بيخفف السؤال ويخليه مهذب.'),
      Q('By 8 pm, they ___ dinner. (جاري في اللحظة)', ['will have', 'will be having', 'have', 'had'], 1, 'لو المقصود إنهم هيكونوا في وسط العشاء → will be having.'),
      Q('إشارة بتدل على المستقبل المستمر؟', ['yesterday', 'last week', 'this time next week', 'two days ago'], 2, 'this time next week بتحدد لحظة مستقبلية.')
    ]
  });

  /* ============================================================
     ١٨) الماضي التام المستمر
     ============================================================ */
  add({
    id: 's18', n: 18, level: 'B1', kind: 'lesson',
    title: 'الماضي التام المستمر', en: 'Past Perfect Continuous',
    keywords: 'past perfect continuous had been',
    ar: 'الماضي التام المستمر بيوصف حاجة كانت مستمرة لمدة قبل حاجة تانية في الماضي، أو بيشرح نتيجة ظاهرة في الماضي.\n\nالتركيب: had been + V-ing.\n\nI had been studying for three hours before I slept.\n\nوإشاراته: for · since · before · by the time · all day · how long.\n\nوالفرق عن الماضي التام: الماضي التام بيركّز على إن الحاجة خلصت (I had repaired the car)، والماضي التام المستمر بيركّز على المدة (I had been repairing the car for three hours).',
    box: 'Subject + had been + V-ing',
    table: {
      head: ['الصيغة', 'التركيب', 'مثال'],
      rows: [
        ['مثبت', 'had been + V-ing', 'I had been studying for three hours.'],
        ['منفي', "hadn't been + V-ing", "He hadn't been sleeping."],
        ['سؤال', 'Had + فاعل + been + V-ing؟', 'Had you been working?'],
        ['إشارات', 'for · since · all day · by the time', 'They had been waiting for an hour.']
      ]
    },
    ex: [
      ['I had been studying for three hours before I slept.', 'كنت بذاكر تلات ساعات قبل ما أنام.'],
      ['She had been working all day.', 'كانت شغالة طول اليوم.'],
      ['They had been waiting for an hour when the bus arrived.', 'كانوا مستنيين ساعة لما الأتوبيس وصل.'],
      ['He hadn\'t been sleeping well.', 'مكانش بينام كويس.'],
      ['Had you been working there before?', 'كنت شغال هناك قبل كده؟']
    ],
    trap: 'بعد had been لازم V-ing: «She had been work all day» غلط، والصح She had been working all day.',
    qs: [
      Q('I ___ for two hours before I slept.', ['studied', 'had studied', 'had been studying', 'was studying'], 2, 'مدة مستمرة قبل حاجة في الماضي.'),
      Q('She ___ all day.', ['had been working', 'had worked', 'worked', 'works'], 0, 'المدة المستمرة → had been + V-ing.'),
      Q('They ___ for an hour when the bus arrived.', ['waited', 'had waited', 'had been waiting', 'were waiting'], 2, 'مدة مستمرة لحد حدث في الماضي.'),
      Q('أنهي جملة غلط؟', ['He had been sleeping.', 'He had been sleep.', 'Had you been working?', "We hadn't been studying."], 1, 'بعد had been لازم V-ing.'),
      Q('___ you been working there?', ['Had', 'Have', 'Did', 'Were'], 0, 'السؤال: Had + فاعل + been + V-ing.'),
      Q('He ___ well before the exam.', ["hadn't been sleeping", "hadn't slept", "wasn't sleep", "didn't slept"], 0, 'المدة المستمرة المنفية: hadn\'t been + V-ing.'),
      Q('الفرق بين «I had repaired the car» و«I had been repairing the car»؟', ['نفس المعنى', 'الأولى خلصت، والتانية بتأكد المدة', 'التانية غلط', 'الأولى للمستقبل'], 1, 'التام بيركّز على الإتمام، والمستمر على المدة.'),
      Q('They had been playing ___ the whole day.', ['since', 'for', 'by', 'from'], 1, 'for + مدة.'),
      T('كمّل: I ___ (live) there for five years before I moved.', ['had been living'], 'had been + V-ing للمدة السابقة.'),
      Q('She was tired because she ___ all night.', ['worked', 'had been working', 'had worked', 'works'], 1, 'نتيجة ظاهرة في الماضي سببها مدة مستمرة.'),
      Q('إشارة بتدل على الماضي التام المستمر؟', ['now', 'tomorrow', 'all day yesterday', 'next week'], 2, 'all day + ماضي = مدة مستمرة في الماضي.'),
      Q('Had she been ___ long?', ['wait', 'waiting', 'waited', 'waits'], 1, 'بعد been لازم V-ing.'),
      Q('When I arrived, they ___ for me for an hour.', ['waited', 'had been waiting', 'were waiting', 'had waited'], 1, 'المدة المستمرة قبل الوصول.')
    ]
  });

  /* ============================================================
     ٢٣) مقارنة الأزمنة
     ============================================================ */
  add({
    id: 's23', n: 23, level: 'B1', kind: 'lesson',
    title: 'مقارنة الأزمنة كلها', en: 'Tenses Comparison',
    keywords: 'tenses comparison present perfect past simple future',
    ar: 'الدرس ده مش زمن جديد، ده خريطة تربط الأزمنة ببعضها عشان تعرف تختار بينها. كل زمن ليه إشارة زمنية وشكل استخدام مختلف.\n\nالمضارع البسيط للروتين والحقايق (every day)، والمضارع المستمر للحاجة اللي بتحصل دلوقتي (now).\n\nالماضي البسيط لحاجة خلصت في وقت معروف (yesterday · in 2020)، والماضي المستمر لحاجة كانت جارية في وقت معين (at 8 pm yesterday).\n\nالمضارع التام بيربط الماضي بالحاضر: النتيجة موجودة دلوقتي أو الحاجة مستمرة (already · yet · since · for)، والمضارع التام المستمر بيركّز على المدة.\n\nوفي المستقبل: will للقرار اللحظي، going to للخطة، future continuous للحاجة اللي هتكون جارية في وقت مستقبلي، وfuture perfect للحاجة اللي هتكون خلصت قبل وقت معين.',
    box: 'signal word + tense',
    table: {
      head: ['الزمن', 'استخدامه', 'إشارته', 'مثال'],
      rows: [
        ['Present Simple', 'روتين وحقايق', 'every day · usually', 'I study every day.'],
        ['Present Continuous', 'حاصل دلوقتي', 'now · at the moment', 'I am studying now.'],
        ['Past Simple', 'خلص في وقت معروف', 'yesterday · in 2020', 'I visited Cairo in 2020.'],
        ['Past Continuous', 'كان جاري في وقت', 'at 8 pm yesterday', 'I was studying at 8 pm.'],
        ['Present Perfect', 'نتيجة أو استمرار', 'already · yet · since · for', 'I have lost my keys.'],
        ['Present Perfect Continuous', 'مدة مستمرة', 'for · since · how long', 'I have been studying for three hours.'],
        ['will', 'قرار لحظي أو توقع', 'I think · probably', 'I will help you.'],
        ['going to', 'خطة أو نية', 'next month', 'I am going to travel next month.'],
        ['Future Continuous', 'جاري في وقت مستقبلي', 'at 8 pm tomorrow', 'I will be studying at 8 pm tomorrow.'],
        ['Future Perfect', 'هيكون خلص قبل وقت', 'by 5 pm', 'I will have finished by 5 pm.']
      ]
    },
    ex: [
      ['I study every day.', 'بذاكر كل يوم.'],
      ['I am studying now.', 'بذاكر دلوقتي.'],
      ['I visited Cairo in 2020.', 'زرت القاهرة سنة ٢٠٢٠.'],
      ['I have lost my keys, so I can\'t get in.', 'ضيّعت مفاتيحي، فمش قادر أدخل.'],
      ['I have been studying for three hours.', 'بذاكر من تلات ساعات.'],
      ['I will have finished by 5 pm.', 'هكون خلصت قبل الساعة خمسة.']
    ],
    trap: 'أشهر لخبطة: المضارع التام مع وقت منتهي. «I have seen him yesterday» غلط، والصح I saw him yesterday. و«I am knowing» غلط لأن know فعل حالة مش بيتحط في المستمر.',
    qs: [
      Q('I ___ a film last night.', ['watch', 'watched', 'am watching', 'have watched'], 1, 'last night وقت منتهي → ماضي بسيط.'),
      Q('She ___ English since 2019.', ['studies', 'studied', 'has studied', 'has been studying'], 2, 'since + نقطة بداية → مضارع تام.'),
      Q('They ___ to Paris next month.', ['will go', 'are going to go', 'will be going', 'will have gone'], 1, 'خطة مستقبلية → going to.'),
      Q('By this time tomorrow, I ___ my homework.', ['do', 'will do', 'will be doing', 'will have done'], 3, 'by + وقت مستقبلي → future perfect.'),
      Q('I ___ TV at 8 pm yesterday.', ['watched', 'was watching', 'have watched', 'watch'], 1, 'حاجة كانت جارية في وقت معين → ماضي مستمر.'),
      Q('أنهي جملة غلط؟', ['I saw him yesterday.', 'I have seen him yesterday.', 'I have seen him before.', 'I have been here for two hours.'], 1, 'المضارع التام مابييجيش مع وقت منتهي.'),
      Q('Look! It ___ .', ['rains', 'is raining', 'has rained', 'rained'], 1, 'حاصل دلوقتي → مضارع مستمر.'),
      Q('I ___ here since 2020.', ['live', 'lived', 'have lived', 'am living'], 2, 'since + نقطة بداية → مضارع تام.'),
      Q('She ___ for three hours.', ['studies', 'is studying', 'has been studying', 'studied'], 2, 'المدة المستمرة → present perfect continuous.'),
      Q('I think I ___ take an umbrella.', ['am going to', 'will', 'am', 'have'], 1, 'قرار لحظي → will.'),
      Q('أنهي جملة فيها فعل حالة في المستمر (غلط)؟', ['I am knowing the answer.', 'I know the answer.', 'I am learning English.', 'I have known him for years.'], 0, 'know فعل حالة مابييجيش في المستمر.'),
      Q('By 8 pm tomorrow, they ___ for six hours.', ['will travel', 'will be travelling', 'will have been travelling', 'travel'], 2, 'مدة مستمرة لحد نقطة مستقبلية → future perfect continuous.'),
      T('كمّل: We ___ (live) here for ten years by 2030.', ['will have been living'], 'مدة مستمرة لحد نقطة في المستقبل.')
    ]
  });

  /* ============================================================
     ٢٢) المستقبل التام المستمر
     ============================================================ */
  add({
    id: 's22', n: 22, level: 'B2', kind: 'lesson',
    title: 'المستقبل التام المستمر', en: 'Future Perfect Continuous',
    keywords: 'future perfect continuous will have been',
    ar: 'المستقبل التام المستمر بيوصف فعل هيبقى مستمر لمدة لحد نقطة معينة في المستقبل. يعني بيركّز على المدة نفسها مش على النتيجة.\n\nالتركيب: will have been + V-ing.\n\nBy 8 pm, I will have been studying for three hours.\n\nوإشاراته: by + وقت، by the time، for + مدة، by next year.\n\nوالفرق بينه وبين المستقبل التام: المستقبل التام بيركّز على إن الحاجة خلصت (will have finished)، والمستقبل التام المستمر بيركّز على المدة اللي استمرت (will have been studying).',
    box: 'Subject + will have been + V-ing',
    table: {
      head: ['الصيغة', 'التركيب', 'مثال'],
      rows: [
        ['مثبت', 'will have been + V-ing', 'I will have been studying for three hours.'],
        ['منفي', "won't have been + V-ing", "She won't have been working long."],
        ['سؤال', 'Will + فاعل + have been + V-ing؟', 'Will you have been waiting long?'],
        ['إشارات', 'by · by the time · for', 'By next June, they will have been living here for ten years.']
      ]
    },
    ex: [
      ['By 8 pm, I will have been studying for three hours.', 'بحلول الساعة تمانية بالليل، هكون بذاكر من تلات ساعات.'],
      ['By next June, she will have been working here for ten years.', 'بحلول يونيو الجاي، هتكون شغالة هنا من عشر سنين.'],
      ['They will have been living in this city for five years by 2030.', 'هيكونوا عايشين في المدينة دي خمس سنين بحلول ٢٠٣٠.'],
      ['I won\'t have been waiting long.', 'مش هكون استنيت كتير.'],
      ['Will you have been driving for six hours by then?', 'هتكون سواقت ست ساعات لحد الوقت ده؟']
    ],
    trap: 'بعد will have been لازم V-ing مش فعل أصلي: «She will have been work» غلط، والصح She will have been working.',
    qs: [
      Q('By 8 pm, I ___ for three hours.', ['will study', 'will be studying', 'will have been studying', 'study'], 2, 'مدة مستمرة لحد نقطة مستقبلية.'),
      Q('She ___ here for ten years by next June.', ['will work', 'will be working', 'will have been working', 'works'], 2, 'المدة لحد نقطة في المستقبل.'),
      Q('They ___ in this house for five years by 2030.', ['will live', 'will be living', 'will have been living', 'live'], 2, 'will have been + V-ing.'),
      Q('أنهي جملة غلط؟', ['She will have been working here.', 'She will have been work here.', 'They will have been living there.', 'I will have been waiting for an hour.'], 1, 'بعد have been لازم V-ing.'),
      Q('___ you have been waiting long?', ['Will', 'Do', 'Are', 'Have'], 0, 'السؤال: Will + فاعل + have been + V-ing.'),
      Q('I ___ (not) have been studying long.', ["won't", "don't", "haven't", "am not"], 0, 'نفي المستقبل: won\'t have been.'),
      Q('إيه الفرق بين «will have finished» و«will have been studying»؟', ['مفيش فرق', 'الأولى على الإتمام والتانية على المدة', 'التانية للماضي', 'الأولى للسؤال بس'], 1, 'future perfect للنتيجة، وfuture perfect continuous للمدة.'),
      Q('By the time you arrive, I ___ for two hours.', ['will wait', 'will be waiting', 'will have been waiting', 'wait'], 2, 'by the time + مدة → future perfect continuous.'),
      T('كمّل: By 6 pm, they ___ (play) for three hours.', ['will have been playing'], 'will have been + V-ing.'),
      Q('She ___ (work) here for ten years by 2028.', ['will have been working'], 0, 'المدة لحد نقطة مستقبلية.'),
      Q('إشارة زمنية بتدل على المستقبل التام المستمر؟', ['yesterday', 'now', 'by + وقت مستقبلي', 'last week'], 2, 'by + وقت مستقبلي.'),
      Q('They won\'t ___ been living here long.', ['have', 'has', 'had', 'be'], 0, 'won\'t have been.'),
      Q('Will she have been ___ for six hours by then?', ['drive', 'driving', 'driven', 'drove'], 1, 'بعد have been لازم V-ing.')
    ]
  });

  /* ============================================================
     ٢٦) There is / There are
     ============================================================ */
  add({
    id: 's26', n: 26, level: 'A1', kind: 'lesson',
    title: 'التعبير عن الوجود: there is / there are', en: 'There is / There are',
    keywords: 'there is there are existence it is',
    ar: 'there is وthere are للتعبير عن وجود حاجة في مكان، مش عن ملكية.\n\nthere is مع المفرد وغير المعدود، وthere are مع الجمع.\n\nالنفي: there isn\'t وthere aren\'t. والسؤال: Is there…? وAre there…? والإجابة القصيرة: Yes, there is / No, there aren\'t.\n\nوفي الماضي: there was للمفرد وthere were للجمع. وفي المستقبل: there will be.\n\nوالفرق بينه وبين it is: it is بتتكلم عن حاجة محددة معروفة (It is a beautiful day)، لكن there is بتقول إن فيه حاجة موجودة (There is a book on the table).',
    box: 'There is + singular/uncountable   ·   There are + plural',
    table: {
      head: ['الصيغة', 'التركيب', 'مثال'],
      rows: [
        ['مثبت', 'There is / There are + اسم', 'There is a pen on the desk.'],
        ['نفي', "There isn't / There aren't", "There aren't any chairs."],
        ['سؤال', 'Is there…? / Are there…?', 'Is there any milk?'],
        ['ماضي', 'There was / There were', 'There were many people.'],
        ['مستقبل', 'There will be', 'There will be a new school.']
      ]
    },
    ex: [
      ['There is a book on the table.', 'في كتاب على الترابيزة.'],
      ['There are three students in the class.', 'في تلات طلاب في الفصل.'],
      ['There isn\'t any milk in the fridge.', 'مفيش لبن في التلاجة.'],
      ['Is there a bank near here?', 'في بنك قريب من هنا؟'],
      ['There were many people in the park.', 'كان في ناس كتير في الجنينة.'],
      ['There will be a new school next year.', 'هيكون في مدرسة جديدة السنة الجاية.']
    ],
    trap: 'there is مع الجمع غلط: «There is three students» والصح There are three students. والاسم بعد there is/are بياخد some أو any حسب نوع الجملة.',
    qs: [
      Q('There ___ a pen on the table.', ['is', 'are', 'have', 'has'], 0, 'المفرد بياخد there is.'),
      Q('There ___ two cats in the garden.', ['is', 'are', 'was', 'has'], 1, 'الجمع بياخد there are.'),
      Q('There ___ some water in the bottle.', ['is', 'are', 'have', 'were'], 0, 'water غير معدود، فthere is.'),
      Q('There ___ many books in the library.', ['is', 'are', 'was', 'has'], 1, 'books جمع → there are.'),
      Q('___ there a bank near here?', ['Is', 'Are', 'Does', 'Has'], 0, 'السؤال عن مفرد: Is there.'),
      Q('There ___ any chairs in the room.', ["isn't", "aren't", "hasn't", "don't"], 1, 'chairs جمع → aren\'t.'),
      Q('There ___ a shop near my house last year.', ['is', 'was', 'were', 'will'], 1, 'الماضي مع المفرد: there was.'),
      Q('There ___ many people at the party.', ['was', 'were', 'is', 'has'], 1, 'الماضي مع الجمع: there were.'),
      Q('There ___ be a new school next year.', ['will', 'is', 'was', 'are'], 0, 'المستقبل: there will be.'),
      Q('أنهي جملة غلط؟', ['There is a book on the desk.', 'There are three students.', 'There is three students.', 'There were many people.'], 2, 'الجمع بياخد are.'),
      Q('«It is a beautiful day» و«There is a book on the table» — الفرق؟', ['نفس المعنى', 'it is عن حاجة محددة، وthere is عن وجود حاجة', 'there is للماضي', 'it is للجمع'], 1, 'it بتشاور على حاجة معروفة، وthere بتقول إن فيه حاجة.'),
      T('حوّل لنفي: There is a TV in the room.', ['there is not a tv in the room', "there isn't a tv in the room", "there isn't any tv in the room"], 'نفي there is بـisn\'t.'),
      Q('Are there ___ apples on the table?', ['some', 'any', 'much', 'a'], 1, 'السؤال بياخد any.')
    ]
  });

  /* ============================================================
     ٢٥) أدوات الاستفهام
     ============================================================ */
  add({
    id: 's25', n: 25, level: 'A1', kind: 'lesson',
    title: 'أدوات الاستفهام', en: 'WH Questions',
    keywords: 'wh questions how many how much who',
    ar: 'أدوات الاستفهام بتسأل عن معلومة محددة: what · where · when · who · whose · which · why · how، ومعاها how many · how much · how often · how long · how far · how old.\n\nوالتركيب: أداة الاستفهام + الفعل المساعد + الفاعل + الفعل الأساسي. Where do you live? / When did she arrive?\n\nولو بتسأل عن الفاعل نفسه بـwho، مابنحتاجش do/does/did: Who broke the window?\n\nوالفرق بين how many وhow much هو نفس الفرق بين many وmuch: how many للمعدود، وhow much لغير المعدود.',
    box: 'WH word + auxiliary + subject + main verb?',
    table: {
      head: ['الأداة', 'معناها', 'مثال'],
      rows: [
        ['What', 'ما / ماذا', 'What do you do?'],
        ['Where', 'أين', 'Where do you live?'],
        ['When', 'متى', 'When did she arrive?'],
        ['Who', 'من', 'Who called you?'],
        ['Whose', 'لمن', 'Whose bag is this?'],
        ['Which', 'أي', 'Which one do you prefer?'],
        ['Why', 'لماذا', 'Why are you late?'],
        ['How many', 'كم (معدود)', 'How many books do you have?'],
        ['How much', 'كم (غير معدود)', 'How much water do you drink?'],
        ['How often', 'كم مرة', 'How often do you study?'],
        ['How long', 'كم من الوقت', 'How long have you lived here?']
      ]
    },
    ex: [
      ['Where do you live?', 'إنت ساكن فين؟'],
      ['When did she arrive?', 'هي وصلت امتى؟'],
      ['Who broke the window?', 'مين كسر الشباك؟'],
      ['How many books do you have?', 'عندك كام كتاب؟'],
      ['How much water do you drink?', 'بتشرب قد إيه مية؟'],
      ['How long have you studied English?', 'بتدرس إنجليزي من قد إيه؟']
    ],
    trap: 'في السؤال لازم فعل مساعد: «Where you live?» غلط، والصح Where do you live? لكن السؤال عن الفاعل بـwho مابياخدش do: Who broke the window?',
    qs: [
      Q('___ do you go to school? — By bus.', ['Where', 'How', 'Why', 'When'], 1, 'السؤال عن الطريقة بـhow.'),
      Q('___ is your best friend? — Ahmed.', ['Who', 'Whose', 'Which', 'Where'], 0, 'السؤال عن شخص بـwho.'),
      Q('___ time do you wake up? — At seven.', ['What', 'Which', 'Who', 'Whose'], 0, 'What time للسؤال عن الساعة.'),
      Q('___ siblings do you have? — Two.', ['How much', 'How many', 'How long', 'How often'], 1, 'siblings معدود → how many.'),
      Q('___ do you like this film? — Because it is funny.', ['Why', 'When', 'Where', 'How'], 0, 'السبب بـwhy.'),
      Q('___ bag is this? — It is Sara\'s.', ['Who', 'Whose', 'Which', 'What'], 1, 'الملكية بـwhose.'),
      Q('أنهي سؤال غلط؟', ['Where do you live?', 'Where you live?', 'When did she arrive?', 'Why are you late?'], 1, 'لازم فعل مساعد في السؤال.'),
      Q('___ broke the window?', ['Who', 'Whom', 'Whose', 'Which'], 0, 'السؤال عن الفاعل بـwho من غير do.'),
      Q('___ money do you need?', ['How many', 'How much', 'How often', 'How long'], 1, 'money غير معدود → how much.'),
      Q('___ have you lived here? — Ten years.', ['How long', 'How far', 'How often', 'How much'], 0, 'المدة الزمنية بـhow long.'),
      Q('___ do you study English? — Every day.', ['How often', 'How long', 'How much', 'How many'], 0, 'التكرار بـhow often.'),
      T('كمّل السؤال: ___ do you live? (المكان)', ['where'], 'السؤال عن المكان بـwhere.'),
      Q('___ is the station from here? — Two kilometres.', ['How far', 'How long', 'How much', 'How many'], 0, 'المسافة بـhow far.')
    ]
  });

  /* ============================================================
     ٢٤) السؤال والنفي
     ============================================================ */
  add({
    id: 's24', n: 24, level: 'A1', kind: 'lesson',
    title: 'السؤال والنفي', en: 'Questions & Negatives',
    keywords: 'negatives yes no questions short answers',
    ar: 'النفي في كل الأزمنة بيمشي على قاعدة واحدة: بنحط not بعد أول فعل مساعد في الجملة.\n\nمع be: am not / isn\'t / aren\'t. مع المضارع البسيط: don\'t / doesn\'t + فعل أصلي. مع الماضي: didn\'t + فعل أصلي. ومع الأزمنة التامة: haven\'t / hasn\'t / hadn\'t + التصريف التالت.\n\nوالسؤال yes/no ببساطة بيقدّم المساعد على الفاعل: Are you happy? / Does he like chocolate? / Did they go out?\n\nوالإجابة القصيرة بتعيد نفس المساعد من غير تكرار الفعل: Yes, I do / No, he isn\'t.',
    box: 'auxiliary + subject + verb … ?   ·   subject + auxiliary + not + verb',
    table: {
      head: ['الزمن', 'النفي', 'السؤال'],
      rows: [
        ['be', "am not / isn't / aren't", 'Are you happy?'],
        ['مضارع بسيط', "don't / doesn't + V1", 'Does he like chocolate?'],
        ['ماضي بسيط', "didn't + V1", 'Did they go out?'],
        ['مضارع تام', "haven't / hasn't + V3", 'Have you finished?'],
        ['مستقبل', "won't + V1", 'Will she come?']
      ]
    },
    ex: [
      ["I don't like coffee.", 'أنا مابحبش القهوة.'],
      ["She doesn't play tennis.", 'هي مابتلعبش تنس.'],
      ["They didn't visit Paris.", 'هم مازاروش باريس.'],
      ['Have you finished your work?', 'خلصت شغلك؟'],
      ['Yes, I have. / No, I haven\'t.', 'أيوه خلصت. / لأ ماخلصتش.'],
      ['Are you happy?', 'إنت مبسوط؟']
    ],
    trap: 'بعد does وdid الفعل بيرجع لأصله: «Does he plays?» و«Did she went?» غلط، والصح Does he play? وDid she go?',
    qs: [
      Q('I ___ like coffee.', ["don't", "doesn't", "isn't", "aren't"], 0, 'مع I بنستخدم don\'t.'),
      Q('She ___ play tennis.', ["don't", "doesn't", "isn't", "aren't"], 1, 'مع she بنستخدم doesn\'t + فعل أصلي.'),
      Q('They ___ go to school yesterday.', ["don't", "doesn't", "didn't", "weren't"], 2, 'الماضي المنفي: didn\'t + فعل أصلي.'),
      Q('___ you finished your homework?', ['Have', 'Has', 'Do', 'Are'], 0, 'مع you بنستخدم Have.'),
      Q('___ he like chocolate?', ['Do', 'Does', 'Is', 'Has'], 1, 'he → does.'),
      Q('أنهي سؤال غلط؟', ['Does he play football?', 'Does he plays football?', 'Did she go home?', 'Have they arrived?'], 1, 'بعد does الفعل بيرجع أصلي.'),
      Q('Are you happy? — Yes, I ___.', ['am', 'do', 'is', 'are'], 0, 'الإجابة القصيرة بتعيد نفس المساعد: am.'),
      Q('Did she call you? — No, she ___.', ["didn't", "doesn't", "wasn't", "isn't"], 0, 'الإجابة القصيرة: didn\'t.'),
      Q('They ___ ready yet.', ["aren't", "don't", "doesn't", "haven't"], 0, 'be + not: aren\'t ready.'),
      Q('She ___ seen that film.', ["haven't", "hasn't", "didn't", "isn't"], 1, 'she + hasn\'t + V3.'),
      T('حوّل لسؤال: She is at school.', ['is she at school'], 'بنقدّم is على الفاعل.'),
      T('حوّل لنفي: They like pizza.', ["they don't like pizza", 'they do not like pizza'], 'don\'t + فعل أصلي.'),
      Q('___ they go to the party?', ['Did', 'Do', 'Was', 'Has'], 0, 'الماضي: Did + فاعل + فعل أصلي.'),
      Q('He ___ watch the match.', ["didn't", "doesn't", "isn't", "hasn't"], 0, 'الماضي المنفي مع he: didn\'t.')
    ]
  });

  /* ============================================================
     ٣٨) الحالة الشرطية التانية
     ============================================================ */
  add({
    id: 's38', n: 38, level: 'B1', kind: 'lesson',
    title: 'الحالة الشرطية التانية', en: 'Second Conditional',
    keywords: 'second conditional if would were',
    ar: 'الحالة الشرطية التانية بتتكلم عن مواقف خيالية أو غير محتملة في الحاضر أو المستقبل.\n\nالتركيب: If + الماضي البسيط , would + المصدر.\n\nIf I had money, I would buy a car.\n\nوفي الجزء التاني ممكن could أو might بدل would للتعبير عن الإمكانية: If I had more time, I could learn French.\n\nوملاحظة مهمة: بنستخدم were مع كل الضمائر في الجمل الشرطية الرسمية: If I were you, I would study harder.\n\nوالفرق عن الحالة الأولى: الأولى لحاجة ممكنة (If it rains, I will stay at home)، والتانية لحاجة غير محتملة أو خيالية (If it rained, I would stay at home).',
    box: 'If + Past Simple , would + Verb 1',
    table: {
      head: ['الصيغة', 'التركيب', 'مثال'],
      rows: [
        ['مثبت', 'If + Past Simple, would + مصدر', 'If I had money, I would buy a car.'],
        ['منفي', "If + didn't + مصدر", "If I didn't have homework, I would go out."],
        ['could / might', 'If + Past Simple, could / might + مصدر', 'If she studied harder, she might pass.'],
        ['were', 'were مع كل الضمائر', 'If I were you, I would study harder.']
      ]
    },
    ex: [
      ['If I had money, I would buy a car.', 'لو كان معايا فلوس، كنت اشتريت عربية.'],
      ['If I were you, I would study harder.', 'لو كنت مكانك، كنت ذاكرت أكتر.'],
      ['If she knew the answer, she would tell us.', 'لو كانت عارفة الإجابة، كانت قالتلنا.'],
      ['If I didn\'t have homework, I would go out.', 'لو مكانش عندي واجب، كنت خرجت.'],
      ['If I had more time, I could learn French.', 'لو كان عندي وقت أكتر، كنت قدرت أتعلم فرنساوي.']
    ],
    trap: 'الخطأ الشائع: استخدام will في الجزء الأول: «If I will have money» غلط، والصح If I had money, I would buy a car.',
    qs: [
      Q('If I ___ money, I would buy a car.', ['have', 'had', 'will have', 'would have'], 1, 'الحالة التانية: If + ماضي بسيط.'),
      Q('If I were you, I ___ study harder.', ['will', 'would', 'am', 'have'], 1, 'الجزء التاني: would + مصدر.'),
      Q('If she ___ the answer, she would tell us.', ['knows', 'knew', 'will know', 'known'], 1, 'If + ماضي بسيط.'),
      Q('أنهي جملة غلط؟', ['If I had money, I would buy a car.', 'If I will have money, I would buy a car.', 'If I were you, I would study.', 'If she knew, she would tell us.'], 1, 'ممنوع will بعد If في الحالة التانية.'),
      Q('If it ___ , we would go to the beach.', ['didn\'t rain', 'doesn\'t rain', "won't rain", "hasn't rained"], 0, 'النفي في الحالة التانية: didn\'t + مصدر.'),
      Q('If he weren\'t busy, he ___ help us.', ['will', 'would', 'is', 'has'], 1, 'would + مصدر.'),
      Q('If she studied harder, she ___ pass.', ['will', 'might', 'is', 'has'], 1, 'ممكن might بدل would للتعبير عن الاحتمال.'),
      Q('مع أي ضمير بنستخدم were في الجمل الشرطية الرسمية؟', ['I فقط', 'كل الضمائر', 'they فقط', 'he فقط'], 1, 'were مع كل الضمائر في الأسلوب الرسمي.'),
      Q('إيه الفرق بين الحالة الأولى والتانية؟', ['مفيش فرق', 'الأولى لحاجة ممكنة، والتانية لخيال أو حاجة غير محتملة', 'التانية للماضي', 'الأولى للسؤال'], 1, 'الأولى واقعية، والتانية خيالية.'),
      T('كمّل: If I ___ (be) rich, I would travel the world.', ['were'], 'were مع I في الحالة التانية.'),
      Q('If we ___ a car, we would drive to Alexandria.', ['have', 'had', 'will have', 'are having'], 1, 'If + ماضي بسيط.'),
      Q('If it rained, I ___ stay at home.', ['will', 'would', 'am', 'do'], 1, 'would + مصدر.'),
      Q('أنهي حالة شرطية بتتكلم عن موقف خيالي في الحاضر؟', ['Zero', 'First', 'Second', 'Third'], 2, 'Second conditional.')
    ]
  });

  /* ============================================================
     ١١) المضارع البسيط
     ============================================================ */
  add({
    id: 's11', n: 11, level: 'A1', kind: 'lesson',
    title: 'المضارع البسيط', en: 'Present Simple',
    keywords: 'present simple do does s es frequency adverbs',
    ar: 'المضارع البسيط بيستخدم للتعبير عن العادات والأمور العامة والحقايق والحالات المستقرة والمواعيد الثابتة في المستقبل.\n\nالتركيب: الفعل في المصدر، وبياخد s / es مع he / she / it.\n\nI work every day. She works every day.\n\nوقواعد الإضافة: أغلب الأفعال + s، والأفعال اللي بتخلص بـ ch / sh / s / x / o بتاخد es، واللي بتخلص بحرف ساكن + y بتتحول y → ies (study → studies).\n\nوالنفي والسؤال بـ do / does: I don\'t play · He doesn\'t play · Do you speak English? · Does she like coffee?\n\nوظروف التكرار (always · usually · often · sometimes · never) بتيجي قبل الفعل الأساسي وبعد فعل be: She always gets up early. He is usually happy.',
    box: 'I / You / We / They + verb · He / She / It + verb + s / es',
    table: {
      head: ['الصيغة', 'التركيب', 'مثال'],
      rows: [
        ['مثبت', 'I / You / We / They + مصدر', 'I work every day.'],
        ['مثبت', 'He / She / It + مصدر + s / es', 'She works every day.'],
        ['منفي', "don't / doesn't + مصدر", "He doesn't play football."],
        ['سؤال', 'Do / Does + فاعل + مصدر؟', 'Does she like coffee?']
      ]
    },
    ex: [
      ['I work every day.', 'بشتغل كل يوم.'],
      ['She works every day.', 'هي بتشتغل كل يوم.'],
      ['The sun rises in the east.', 'الشمس بتشرق من الشرق.'],
      ['He doesn\'t play football.', 'هو مابيلعبش كورة.'],
      ['Does she like coffee?', 'هي بتحب القهوة؟'],
      ['She always gets up early.', 'هي بتصحى بدري دايماً.']
    ],
    trap: 'أشهر خطأين: «He go to school» والصح He goes to school، و«Does she likes tea?» والصح Does she like tea?',
    qs: [
      Q('I ___ every day.', ['work', 'works', 'working', 'worked'], 0, 'مع I الفعل بدون s.'),
      Q('She ___ every day.', ['work', 'works', 'working', 'worked'], 1, 'مع she بنضيف s.'),
      Q('He ___ to school.', ['go', 'goes', 'gos', 'going'], 1, 'go بتاخد es مع he.'),
      Q('The sun ___ in the east.', ['rise', 'rises', 'rising', 'rose'], 1, 'حقيقة عامة + it → rises.'),
      Q('He ___ play football.', ["don't", "doesn't", "isn't", "not"], 1, 'مع he: doesn\'t + مصدر.'),
      Q('___ she like coffee?', ['Do', 'Does', 'Is', 'Has'], 1, 'السؤال مع she: Does + مصدر.'),
      Q('أنهي جملة غلط؟', ['She likes tea.', 'Does she likes tea?', 'Does she like tea?', 'He goes to school.'], 1, 'بعد does المصدر.'),
      Q('Ali ___ English.', ['study', 'studies', 'studys', 'studing'], 1, 'ساكن + y → ies.'),
      Q('They ___ football on Fridays.', ['plays', 'play', 'playing', 'played'], 1, 'مع they بدون s.'),
      Q('She ___ gets up early.', ['always', 'always is', 'is always', 'always does'], 0, 'ظرف التكرار قبل الفعل الأساسي.'),
      Q('He is ___ happy.', ['always', 'always is', 'does always', 'never is'], 0, 'ظرف التكرار بعد فعل be.'),
      T('كمّل: The train ___ (leave) at 8.', ['leaves'], 'موعد ثابت + it → leaves.'),
      Q('إشارة بتدل على المضارع البسيط؟', ['yesterday', 'now', 'every day', 'last week'], 2, 'every day عادة.'),
      Q('She ___ study French.', ["don't", "doesn't", "isn't", "aren't"], 1, 'doesn\'t + مصدر.')
    ]
  });

  /* ============================================================
     ١٠) المفرد والجمع
     ============================================================ */
  add({
    id: 's10', n: 10, level: 'A1', kind: 'lesson',
    title: 'المفرد والجمع', en: 'Singular & Plural Nouns',
    keywords: 'plural nouns irregular uncountable',
    ar: 'المفرد بيدل على شخص أو شيء واحد، والجمع بيدل على أكتر من شخص أو شيء من نفس النوع.\n\nالقواعد: أغلب الأسماء + s (book → books)، والأسماء اللي بتخلص بـ s / sh / ch / x / o بتاخد es (box → boxes · watch → watches)، واللي بتخلص بحرف ساكن + y بتتحول y → ies (baby → babies)، واللي بتخلص بـ f / fe بتتحول لـ ves في بعض الأسماء (knife → knives · leaf → leaves).\n\nوفي أسماء شكلها واحد في المفرد والجمع: sheep · fish · deer.\n\nوفي جموع غير منتظمة: man → men · woman → women · child → children · tooth → teeth · foot → feet · person → people · mouse → mice.\n\nوفي أسماء غير معدودة مالهاش جمع: information · advice · furniture · homework.',
    box: 'singular → plural',
    table: {
      head: ['القاعدة', 'التغيير', 'مثال'],
      rows: [
        ['أغلب الأسماء', '+ s', 'book → books'],
        ['s · sh · ch · x · o', '+ es', 'box → boxes · watch → watches'],
        ['ساكن + y', 'y → ies', 'baby → babies'],
        ['f / fe', '→ ves في بعض الأسماء', 'knife → knives'],
        ['شكل واحد', 'بدون تغيير', 'sheep → sheep'],
        ['جمع غير منتظم', 'تغيير كامل', 'child → children']
      ]
    },
    ex: [
      ['I have three books.', 'عندي تلات كتب.'],
      ['The boxes are new.', 'العلب جديدة.'],
      ['The babies are playing.', 'الأطفال بيلعبوا.'],
      ['The leaves are green.', 'الورق أخضر.'],
      ['We saw three sheep.', 'شفنا تلات خرفان.'],
      ['The children are at school.', 'الأطفال في المدرسة.']
    ],
    trap: 'ماتجمعش الأسماء غير المعدودة: «informations» و«advices» و«furnitures» غلط، والصح information · advice · furniture.',
    qs: [
      Q('جمع book؟', ['bookes', 'books', 'bookies', 'book'], 1, 'أغلب الأسماء + s.'),
      Q('جمع box؟', ['boxs', 'boxes', 'boxies', 'box'], 1, 'ينتهي بـ x → es.'),
      Q('جمع baby؟', ['babys', 'babies', 'babyes', 'baby'], 1, 'ساكن + y → ies.'),
      Q('جمع child؟', ['childs', 'childes', 'children', 'child'], 2, 'جمع غير منتظم.'),
      Q('جمع knife؟', ['knifes', 'knives', 'knifs', 'knife'], 1, 'f → ves.'),
      Q('جمع sheep؟', ['sheeps', 'sheep', 'sheepes', 'sheepies'], 1, 'شكل واحد في المفرد والجمع.'),
      Q('جمع man؟', ['mans', 'men', 'mens', 'manes'], 1, 'جمع غير منتظم.'),
      Q('جمع woman؟', ['womans', 'women', 'womens', 'womans'], 1, 'woman → women.'),
      Q('جمع foot؟', ['foots', 'feet', 'footes', 'feets'], 1, 'foot → feet.'),
      Q('أنهي كلمة غير معدودة؟', ['book', 'car', 'information', 'pen'], 2, 'information مالهاش جمع.'),
      Q('أنهي جملة غلط؟', ['I need some information.', 'She gave me an advice.', 'I need some advice.', 'The furniture is new.'], 1, 'advice غير معدود، والصح a piece of advice.'),
      Q('جمع watch؟', ['watchs', 'watches', 'watchies', 'watch'], 1, 'ينتهي بـ ch → es.'),
      Q('جمع person؟', ['persons only', 'people', 'peoples', 'person'], 1, 'person → people.'),
      T('كمّل: There are three ___ (mouse) in the garden.', ['mice'], 'mouse → mice.')
    ]
  });

  /* ============================================================
     ٩) أدوات التعريف
     ============================================================ */
  add({
    id: 's09', n: 9, level: 'A1', kind: 'lesson',
    title: 'أدوات التعريف', en: 'Articles (a / an / the)',
    keywords: 'articles a an the zero article',
    ar: 'أدوات التعريف في الإنجليزي (a / an / the) بتستخدم مع الأسماء عشان تديك معلومات أكتر عنها وتساعدك على معرفة إذا كان الاسم محدد أو غير محدد.\n\na مع اسم مفرد قابل للعد بيبدأ بحرف ساكن (a book · a car)، وan مع اسم مفرد بيبدأ بحرف متحرك في الصوت (an apple · an egg · an hour · an honest man).\n\nthe مع اسم محدد معروف للمتكلم والمستمع، وقد يكون مذكور قبل كده أو معروف من السياق: The sun is hot.\n\nومافيش أداة (zero article) مع الأسماء العامة اللي بنتكلم عنها بشكل عام: I like music · Water is important · She speaks English.\n\nوملاحظة مهمة: الاختيار بين a وan بيعتمد على الصوت اللي بيبدأ بيه الاسم مش على الحرف المكتوب، عشان كده بنقول an hour وa university.',
    box: 'a / an / the / —',
    table: {
      head: ['الأداة', 'الاستخدام', 'مثال'],
      rows: [
        ['a', 'اسم مفرد ساكن البداية', 'a book · a car'],
        ['an', 'اسم مفرد متحرك الصوت', 'an apple · an hour'],
        ['the', 'اسم محدد معروف', 'The sun is hot.'],
        ['zero', 'أسماء عامة', 'I like music.']
      ]
    },
    ex: [
      ['This is a book.', 'ده كتاب.'],
      ['I ate an egg.', 'أكلت بيضة.'],
      ['He is an honest man.', 'هو راجل صادق.'],
      ['The sun is hot.', 'الشمس حارة.'],
      ['I like music.', 'بحب الموسيقى.'],
      ['She speaks English.', 'هي بتتكلم إنجليزي.']
    ],
    trap: 'الاختيار على الصوت مش على الحرف: an hour (الـ h صامتة) وa university (بتتنطق "يو").',
    qs: [
      Q('I saw ___ umbrella in the shop.', ['a', 'an', 'the', '—'], 1, 'umbrella بتبدأ بصوت متحرك → an.'),
      Q('She studies at ___ university in London.', ['a', 'an', 'the', '—'], 0, 'university بتتنطق "يو" → a.'),
      Q('We will wait for ___ hour.', ['a', 'an', 'the', '—'], 1, 'hour الـ h صامتة → an.'),
      Q('___ dog in the garden is very friendly.', ['A', 'An', 'The', '—'], 2, 'اسم محدد معروف → the.'),
      Q('This is ___ book.', ['a', 'an', 'the', '—'], 0, 'book ساكن البداية → a.'),
      Q('I ate ___ egg.', ['a', 'an', 'the', '—'], 1, 'egg متحرك → an.'),
      Q('___ sun is hot.', ['A', 'An', 'The', '—'], 2, 'شيء وحيد معروف → the.'),
      Q('I like ___ music.', ['a', 'an', 'the', '—'], 3, 'كلام عام → بدون أداة.'),
      Q('He is ___ honest man.', ['a', 'an', 'the', '—'], 1, 'honest الـ h صامتة → an.'),
      Q('أنهي جملة غلط؟', ['This is a book.', 'He is a honest man.', 'The sun is hot.', 'I like music.'], 1, 'الصح an honest man.'),
      Q('She speaks ___ English.', ['a', 'an', 'the', '—'], 3, 'لغة بشكل عام → بدون أداة.'),
      Q('اختيار a أو an بيتحدد بـ؟', ['الحرف المكتوب', 'الصوت اللي بيبدأ بيه الاسم', 'عدد الحروف', 'نوع الاسم'], 1, 'الصوت مش الحرف.'),
      Q('Open ___ door.', ['a', 'an', 'the', '—'], 2, 'باب معروف في السياق → the.'),
      T('كمّل بالأداة الصح: ___ apple a day is good for you.', ['an'], 'apple متحرك → an.')
    ]
  });

  /* ============================================================
     ٨) أدوات الإشارة
     ============================================================ */
  add({
    id: 's08', n: 8, level: 'A1', kind: 'lesson',
    title: 'أدوات الإشارة', en: 'Demonstratives',
    keywords: 'this that these those demonstratives',
    ar: 'أدوات الإشارة بتستخدم للإشارة لأشخاص أو أشياء محددة، وبتدل على القرب أو البعد، وبتستخدم مع الأسماء المفردة والجمع.\n\nThis للمفرد القريب، That للمفرد البعيد، These للجمع القريب، Those للجمع البعيد.\n\nوفي السؤال والجواب: What is this? — It is a pen. What are these? — They are pencils.\n\nوالمشكلة الشائعة إن حد يستخدم this / that مع جمع أو these / those مع مفرد.',
    box: 'this / that / these / those',
    table: {
      head: ['الأداة', 'المعنى', 'مثال'],
      rows: [
        ['This', 'مفرد قريب', 'This is a book.'],
        ['That', 'مفرد بعيد', 'That is a car.'],
        ['These', 'جمع قريب', 'These are pens.'],
        ['Those', 'جمع بعيد', 'Those are houses.']
      ]
    },
    ex: [
      ['This is a book.', 'ده كتاب.'],
      ['That is a car.', 'دي عربية (بعيدة).'],
      ['These are pens.', 'دي أقلام.'],
      ['Those are houses.', 'دي بيوت (بعيدة).'],
      ['Is that your bag? — Yes, it is.', 'دي شنطتك؟ — أيوه.'],
      ['Are those your shoes? — No, they aren\'t.', 'دي جزمتك؟ — لأ.']
    ],
    trap: '«This books are new» غلط لأن books جمع، والصح These books are new. و«Those is my bag» غلط، والصح That is my bag.',
    qs: [
      Q('___ is a book. (قريب)', ['This', 'That', 'These', 'Those'], 0, 'مفرد قريب → This.'),
      Q('___ is a car. (بعيد)', ['This', 'That', 'These', 'Those'], 1, 'مفرد بعيد → That.'),
      Q('___ are pens.', ['This', 'That', 'These', 'Those'], 2, 'جمع → These.'),
      Q('___ are houses. (بعيد)', ['This', 'That', 'These', 'Those'], 3, 'جمع بعيد → Those.'),
      Q('أنهي جملة غلط؟', ['This is a book.', 'This books are new.', 'These books are new.', 'Those houses are old.'], 1, 'this مع جمع غلط.'),
      Q('___ boy is clever.', ['This', 'These', 'Those', 'They'], 0, 'مفرد → This.'),
      Q('___ girl is happy. (بعيد)', ['This', 'That', 'These', 'Those'], 1, 'مفرد بعيد → That.'),
      Q('What is ___ ? — It is a pen.', ['this', 'these', 'those', 'they'], 0, 'سؤال عن مفرد قريب.'),
      Q('What are ___ ? — They are pencils.', ['this', 'that', 'these', 'it'], 2, 'جمع → these.'),
      Q('___ shoes are new.', ['This', 'That', 'These', 'It'], 2, 'جمع → These.'),
      Q('Is ___ your bag? — Yes, it is.', ['that', 'those', 'these', 'they'], 0, 'مفرد → that.'),
      T('كمّل: ___ are my friends. (قريب)', ['these'], 'جمع قريب → These.'),
      Q('Are ___ your shoes? — No, they aren\'t.', ['those', 'that', 'this', 'it'], 0, 'جمع → those.')
    ]
  });

  /* ============================================================
     ٧) التعبير عن الملكية
     ============================================================ */
  add({
    id: 's07', n: 7, level: 'A1', kind: 'lesson',
    title: 'التعبير عن الملكية', en: 'Have / Has / Have Got',
    keywords: 'have has have got possession',
    ar: 'بنستخدم أفعال (have / has) أو (have got / has got) للتعبير عن الملكية، يعني إن شيء ما بيعود لشخص معين، مثل امتلاك شيء أو وجود شيء مع شخص.\n\nhave مع I / you / we / they، وhas مع he / she / it.\n\nI have a car. She has a phone.\n\nوالنفي: don\'t have / doesn\'t have.\n\nوhave got / has got بنفس المعنى، والنفي: haven\'t got / hasn\'t got.\n\nوفي السؤال: Do you have a pen? · Does she have a laptop? · Have you got a car? · Has she got a phone?\n\nوملاحظة مهمة: لو استخدمت got في السؤال، بنبدأ بـ have / has من غير do: Has she got a car? مش Does she has got a car?',
    box: 'have / has (+ got)',
    table: {
      head: ['الصيغة', 'التركيب', 'مثال'],
      rows: [
        ['مثبت', 'have / has', 'I have a car. She has a phone.'],
        ['منفي', "don't / doesn't have", "He doesn't have a car."],
        ['سؤال', 'Do / Does + فاعل + have؟', 'Do you have a pen?'],
        ['have got', 'have / has + got', 'I have got a new bag.'],
        ['سؤال بـ got', 'Have / Has + فاعل + got؟', 'Has she got a phone?']
      ]
    },
    ex: [
      ['I have a car.', 'عندي عربية.'],
      ['She has a phone.', 'عندها تليفون.'],
      ['They have a house.', 'عندهم بيت.'],
      ['He doesn\'t have a car.', 'هو ماعندوش عربية.'],
      ['I have got a new bag.', 'عندي شنطة جديدة.'],
      ['Has he got a phone?', 'عنده تليفون؟']
    ],
    trap: 'ماتخلطش الصيغتين: «Does she has a car?» غلط، والصح Does she have a car? أو Has she got a car?',
    qs: [
      Q('I ___ a car.', ['has', 'have', 'haves', 'having'], 1, 'مع I: have.'),
      Q('She ___ a phone.', ['have', 'has', 'haves', 'having'], 1, 'مع she: has.'),
      Q('They ___ a house.', ['has', 'have', 'haves', 'is'], 1, 'مع they: have.'),
      Q('He ___ have a car.', ["don't", "doesn't", "haven't", "isn't"], 1, 'مع he: doesn\'t have.'),
      Q('___ you have a pen?', ['Do', 'Does', 'Are', 'Have'], 0, 'السؤال: Do + you + have.'),
      Q('___ she have a laptop?', ['Do', 'Does', 'Has', 'Is'], 1, 'مع she: Does + have.'),
      Q('أنهي جملة غلط؟', ['She has a car.', 'Does she has a car?', 'Does she have a car?', 'Has she got a car?'], 1, 'بعد does بنستخدم have.'),
      Q('I ___ got a new bag.', ['have', 'has', 'am', 'do'], 0, 'have got مع I.'),
      Q('She ___ got a brother.', ['have', 'has', 'is', 'does'], 1, 'has got مع she.'),
      Q('We ___ got a car. (منفي)', ["haven't", "hasn't", "don't", "aren't"], 0, 'النفي: haven\'t got.'),
      Q('___ he got a phone?', ['Has', 'Have', 'Does', 'Is'], 0, 'السؤال بـ got: Has + he + got.'),
      T('كمّل: I ___ a new computer.', ['have'], 'مع I: have.'),
      Q('مع أي ضمير بنستخدم has؟', ['I / you / we / they', 'he / she / it', 'كل الضمائر', 'you فقط'], 1, 'has مع المفرد الغائب.')
    ]
  });

  /* ============================================================
     ٦) فعل يكون
     ============================================================ */
  add({
    id: 's06', n: 6, level: 'A1', kind: 'lesson',
    title: 'فعل يكون', en: 'Verb to Be (am / is / are)',
    keywords: 'verb to be am is are',
    ar: 'فعل to be (am / is / are) من أهم الأفعال في اللغة الإنجليزية، وبيستخدم للتعبير عن الهوية والعمر والصفة والمهنة والمكان والحالة وغيرها.\n\nam مع I، وis مع he / she / it، وare مع you / we / they.\n\nI am Egyptian. She is a doctor. They are students.\n\nوالنفي بنضيف not: I am not tired.\n\nوالاختصارات مستخدمة كتير في الكلام اليومي: I\'m · He\'s · She\'s · We\'re · They\'re · isn\'t · aren\'t.\n\nوفي السؤال بنقدّم فعل be: Are you happy? — Yes, I am.',
    box: 'Subject + am / is / are',
    table: {
      head: ['الصيغة', 'التركيب', 'مثال'],
      rows: [
        ['مثبت', 'am / is / are', 'She is a doctor.'],
        ['منفي', 'am / is / are + not', 'He is not ready.'],
        ['سؤال', 'Am / Is / Are + فاعل؟', 'Are you happy?'],
        ['اختصارات', "I'm · isn't · aren't", "They aren't late."],
        ['استخدامات', 'عمر · حالة · مهنة · مكان · صفة', 'He is at home.']
      ]
    },
    ex: [
      ['I am Egyptian.', 'أنا مصري.'],
      ['She is a doctor.', 'هي طبيبة.'],
      ['They are students.', 'هم طلاب.'],
      ['I am not tired.', 'أنا مش متعب.'],
      ['Are you happy? — Yes, I am.', 'إنت سعيد؟ — أيوه.'],
      ['He is at home.', 'هو في المنزل.']
    ],
    trap: 'ماتنساش فعل be في الجملة الاسمية: «She a doctor» غلط، والصح She is a doctor. و«I am agree» غلط، والصح I agree.',
    qs: [
      Q('I ___ Egyptian.', ['am', 'is', 'are', 'be'], 0, 'مع I: am.'),
      Q('She ___ a doctor.', ['am', 'is', 'are', 'be'], 1, 'مع she: is.'),
      Q('They ___ students.', ['am', 'is', 'are', 'be'], 2, 'مع they: are.'),
      Q('We ___ at school.', ['am', 'is', 'are', 'be'], 2, 'مع we: are.'),
      Q('She ___ happy.', ['am', 'is', 'are', 'be'], 1, 'مع she: is.'),
      Q('I ___ not tired.', ['am', 'is', 'are', 'be'], 0, 'النفي: am not.'),
      Q('He ___ ready.', ['is not', 'are not', 'am not', 'not is'], 0, 'مع he: is not.'),
      Q('___ you happy?', ['Am', 'Is', 'Are', 'Be'], 2, 'السؤال مع you: Are.'),
      Q('أنهي جملة غلط؟', ['She is a doctor.', 'She a doctor.', 'They are students.', 'I am Egyptian.'], 1, 'لازم فعل be.'),
      Q('اختصار "is not"؟', ["isn't", "aren't", "amn't", "doesn't"], 0, 'is not → isn\'t.'),
      Q('اختصار "they are"؟', ["they're", "there", "their", "they's"], 0, 'they are → they\'re.'),
      T('كمّل: He ___ at home.', ['is'], 'مع he: is.'),
      Q('إيه استخدام من استخدامات to be؟', ['التعبير عن العمر والمهنة والمكان', 'التعبير عن الملكية', 'التعبير عن الأمر', 'التعبير عن المستقبل فقط'], 0, 'من استخداماته العمر والمهنة والمكان.')
    ]
  });

  /* ============================================================
     ٥) صفات وضمائر الملكية
     ============================================================ */
  add({
    id: 's05', n: 5, level: 'A1', kind: 'lesson',
    title: 'صفات وضمائر الملكية', en: 'Possessive Adjectives & Pronouns',
    keywords: 'possessive adjectives pronouns mine yours',
    ar: 'صفات وضمائر الملكية بنستخدمها للتعبير عن شيء بيخص شخص أو أكتر.\n\nصفة الملكية بتيجي قبل الاسم لتوضيح إن الشيء يخص شخص معروف: This is my book.\n\nوضمير الملكية بيجي بدل الاسم لما مانكررش الاسم: This book is mine.\n\nوالجدول: I → my → mine · you → your → yours · he → his → his · she → her → hers · it → its → (مفيش) · we → our → ours · they → their → theirs.\n\nوملاحظة مهمة: its ملكية لغير العاقل (The cat is sleeping. Its tail is long)، وit\'s اختصار It is، ومانخلطش بينهم.',
    box: 'my book → mine',
    table: {
      head: ['الضمير', 'صفة الملكية', 'ضمير الملكية'],
      rows: [
        ['I', 'my', 'mine'],
        ['you', 'your', 'yours'],
        ['he', 'his', 'his'],
        ['she', 'her', 'hers'],
        ['it', 'its', '—'],
        ['we', 'our', 'ours'],
        ['they', 'their', 'theirs']
      ]
    },
    ex: [
      ['This is my book.', 'ده كتابي.'],
      ['This book is mine.', 'الكتاب ده بتاعي.'],
      ['That is her bag.', 'دي شنطتها.'],
      ['The bag is hers.', 'الشنطة بتاعتها.'],
      ['Our house is big.', 'بيتنا كبير.'],
      ['These pens are theirs.', 'الأقلام دي بتاعتهم.']
    ],
    trap: '«This is mine book» غلط، والصح This is my book أو This book is mine. ومانخلطش its بـ it\'s.',
    qs: [
      Q('This is ___ pencil. (أنا)', ['I', 'my', 'mine', 'me'], 1, 'قبل الاسم بنستخدم صفة الملكية my.'),
      Q('This book is ___ . (أنا)', ['my', 'mine', 'me', 'I'], 1, 'بدل الاسم بنستخدم ضمير الملكية mine.'),
      Q('The car is ___ . (هي)', ['her', 'hers', 'she', 'him'], 1, 'ضمير ملكية للمؤنث → hers.'),
      Q('That is ___ bag. (هي)', ['she', 'hers', 'her', 'him'], 2, 'قبل الاسم: her.'),
      Q('___ house is big. (نحن)', ['Us', 'Our', 'Ours', 'We'], 1, 'قبل الاسم: our.'),
      Q('The house is ___ . (نحن)', ['our', 'ours', 'us', 'we'], 1, 'ضمير ملكية → ours.'),
      Q('These books are ___ . (هم)', ['their', 'theirs', 'them', 'they'], 1, 'ضمير ملكية → theirs.'),
      Q('___ teacher is kind. (هم)', ['Their', 'Theirs', 'Them', 'They'], 0, 'قبل الاسم: their.'),
      Q('The cat is sleeping. ___ tail is long.', ['It\'s', 'Its', 'It', 'Their'], 1, 'ملكية لغير العاقل → its.'),
      Q('«___ cold today.» (اختصار It is)', ["It's", 'Its', 'It', 'Is'], 0, 'It is → It\'s.'),
      Q('أنهي جملة غلط؟', ['This is my book.', 'This is mine book.', 'This book is mine.', 'The bag is hers.'], 1, 'ضمير الملكية مابييجيش قبل الاسم.'),
      Q('He is my friend. He is a friend of ___ .', ['my', 'mine', 'me', 'I'], 1, 'of + ضمير ملكية → mine.'),
      T('كمّل: That is ___ car. (هم)', ['their'], 'قبل الاسم: their.')
    ]
  });

  /* ============================================================
     ٤) ضمائر المفعول
     ============================================================ */
  add({
    id: 's04', n: 4, level: 'A1', kind: 'lesson',
    title: 'ضمائر المفعول', en: 'Object Pronouns',
    keywords: 'object pronouns me him her them',
    ar: 'ضمائر المفعول بتستخدم بعد الأفعال أو بعد حروف الجر، وبتدل على من أو ما يقع عليه الفعل (المفعول به).\n\nme · you · him · her · it · us · them.\n\nShe loves him. Look at me. Listen to him.\n\nوالفرق بين ضمير الفاعل وضمير المفعول: ضمير الفاعل بيقوم بالفعل (He likes her)، وضمير المفعول بيقع عليه الفعل (She loves him).',
    box: 'verb / preposition + object pronoun',
    table: {
      head: ['ضمير الفاعل', 'ضمير المفعول', 'مثال'],
      rows: [
        ['I', 'me', 'Look at me.'],
        ['you', 'you', 'I know you.'],
        ['he', 'him', 'She loves him.'],
        ['she', 'her', 'This gift is for her.'],
        ['it', 'it', 'We like it.'],
        ['we', 'us', 'Come with us.'],
        ['they', 'them', 'We visit them.']
      ]
    },
    ex: [
      ['She loves him.', 'هي بتحبه.'],
      ['I know her.', 'أنا أعرفها.'],
      ['They help us.', 'هم بيساعدونا.'],
      ['We visit them.', 'إحنا بنزورهم.'],
      ['Look at me.', 'بص عليّا.'],
      ['Come with us.', 'تعالى معانا.']
    ],
    trap: '«Me am happy» غلط لأن me ضمير مفعول، والصح I am happy. و«She loves he» غلط، والصح She loves him.',
    qs: [
      Q('She loves ___ . (هو)', ['he', 'him', 'his', 'her'], 1, 'ضمير مفعول للمذكر → him.'),
      Q('I know ___ . (هي)', ['she', 'her', 'hers', 'him'], 1, 'ضمير مفعول للمؤنث → her.'),
      Q('They help ___ . (نحن)', ['we', 'us', 'our', 'ours'], 1, 'ضمير مفعول → us.'),
      Q('We visit ___ . (هم)', ['they', 'them', 'their', 'theirs'], 1, 'ضمير مفعول → them.'),
      Q('Look at ___ . (أنا)', ['I', 'me', 'my', 'mine'], 1, 'بعد حرف الجر بنستخدم ضمير المفعول.'),
      Q('Listen to ___ . (هو)', ['he', 'him', 'his', 'her'], 1, 'بعد to: him.'),
      Q('Come with ___ . (نحن)', ['we', 'us', 'our', 'ours'], 1, 'بعد with: us.'),
      Q('This gift is for ___ . (هي)', ['she', 'her', 'hers', 'him'], 1, 'بعد for: her.'),
      Q('أنهي جملة غلط؟', ['She loves him.', 'She loves he.', 'Look at me.', 'We visit them.'], 1, 'بعد الفعل بنستخدم ضمير المفعول.'),
      Q('«___ am happy.»', ['Me', 'I', 'Mine', 'My'], 1, 'ضمير الفاعل في بداية الجملة → I.'),
      Q('He likes ___ . (هي)', ['she', 'her', 'hers', 'him'], 1, 'ضمير مفعول → her.'),
      Q('The books are new. We like ___ .', ['they', 'them', 'their', 'theirs'], 1, 'ضمير مفعول للجمع → them.'),
      T('كمّل: Please help ___ . (أنا)', ['me'], 'ضمير مفعول → me.')
    ]
  });

  /* ============================================================
     ٣) ضمائر الفاعل
     ============================================================ */
  add({
    id: 's03', n: 3, level: 'A1', kind: 'lesson',
    title: 'ضمائر الفاعل', en: 'Subject Pronouns',
    keywords: 'subject pronouns i you he she it we they',
    ar: 'ضمائر الفاعل كلمات بنستخدمها بدل من الأسماء للدلالة على من يقوم بالفعل، وبتيجي في بداية الجملة قبل الفعل.\n\nI · You · He · She · It · We · They.\n\nI am a student. He is a teacher. They are happy.\n\nومع المضارع البسيط، he / she / it بياخدوا s أو es على الفعل: He plays football. She studies English.\n\nوبنستخدم الضمير بدل الاسم عشان مانكررش الاسم في الجملة: Ahmed is a student → He is a student. Ahmed and Sara are friends → They are friends.',
    box: 'Subject pronoun + verb',
    table: {
      head: ['الضمير', 'المعنى', 'مثال'],
      rows: [
        ['I', 'أنا', 'I am a student.'],
        ['You', 'أنت / أنتم', 'You are kind.'],
        ['He', 'هو', 'He is a teacher.'],
        ['She', 'هي', 'She is clever.'],
        ['It', 'غير العاقل', 'It is a cat.'],
        ['We', 'نحن', 'We are friends.'],
        ['They', 'هم', 'They are happy.']
      ]
    },
    ex: [
      ['I am a student.', 'أنا طالب.'],
      ['He is a teacher.', 'هو مدرس.'],
      ['She is clever.', 'هي ذكية.'],
      ['We are friends.', 'إحنا أصحاب.'],
      ['They play football.', 'هم بيلعبوا كورة.'],
      ['She studies English.', 'هي بتدرس إنجليزي.']
    ],
    trap: 'ضمير الفاعل بييجي قبل الفعل مش بعده: في الخبر بنقول He is a teacher مش Is he a teacher. ولما تحول اسمين لضمير، الضمير يكون جمع: Ahmed and Sara → They.',
    qs: [
      Q('___ am a student.', ['I', 'Me', 'My', 'He'], 0, 'المتكلم: I.'),
      Q('___ is a teacher. (هو)', ['She', 'He', 'It', 'They'], 1, 'المذكر الغائب: He.'),
      Q('___ is clever. (هي)', ['He', 'She', 'It', 'We'], 1, 'المؤنث الغائب: She.'),
      Q('___ are friends. (نحن)', ['They', 'We', 'You', 'It'], 1, 'المتكلم الجمع: We.'),
      Q('___ are happy. (هم)', ['We', 'They', 'It', 'She'], 1, 'الغائب الجمع: They.'),
      Q('Ahmed is a student. ___ is a student.', ['She', 'He', 'It', 'They'], 1, 'Ahmed → He.'),
      Q('Sara is kind. ___ is kind.', ['He', 'She', 'It', 'They'], 1, 'Sara → She.'),
      Q('Ahmed and Sara are friends. ___ are friends.', ['He', 'She', 'It', 'They'], 3, 'اسمين → They.'),
      Q('The books are new. ___ are new.', ['It', 'They', 'He', 'She'], 1, 'جمع غير عاقل → They.'),
      Q('It is a cat. ___ is a cat. (نفس المعنى)', ['It', 'He', 'She', 'They'], 0, 'غير العاقل → It.'),
      Q('___ plays football. (هو)', ['He', 'She', 'They', 'We'], 0, 'مع plays: He.'),
      Q('She ___ English.', ['study', 'studies', 'studys', 'studing'], 1, 'مع she الفعل بياخد s / es → studies.'),
      Q('أنهي جملة غلط؟', ['He is a teacher.', 'Is he a teacher.', 'They are happy.', 'I am a student.'], 1, 'ضمير الفاعل قبل الفعل في الخبر.'),
      T('كمّل: ___ are at home. (نحن)', ['we'], 'نحن → We.')
    ]
  });

  /* ============================================================
     ١٢) المضارع المستمر
     ============================================================ */
  add({
    id: 's12', n: 12, level: 'A2', kind: 'lesson',
    title: 'المضارع المستمر', en: 'Present Continuous',
    keywords: 'present continuous ing now',
    ar: 'المضارع المستمر بيستخدم للتحدث عن أحداث بتجري الآن أو حوالين الوقت الحاضر.\n\nالتركيب: am / is / are + V-ing.\n\nI am studying now.\n\nواستخداماته: أحداث جارية الآن، مواقف مؤقتة (He is living in Cairo these days)، ترتيبات مستقبلية (We are meeting tomorrow)، ومواقف متغيرة (The weather is getting colder).\n\nوقواعد إضافة ing: أغلب الأفعال بنضيف ing مباشرة (play → playing)، ولو الفعل انتهى بحرف e بنحذفه (write → writing)، ولو انتهى بحرف صحيح قبل حرف متحرك بنضاعف الحرف الأخير (run → running)، والأفعال المنتهية بـ ie بتتحول لـ ying (lie → lying).\n\nوإشاراته: now · right now · at the moment · currently · Look! · Listen!',
    box: 'Subject + am / is / are + V-ing',
    table: {
      head: ['الضمير', 'التركيب', 'مثال'],
      rows: [
        ['I', 'am + V-ing', 'I am reading.'],
        ['He / She / It', 'is + V-ing', 'He is playing.'],
        ['We / You / They', 'are + V-ing', 'They are watching.'],
        ['نفي', 'am / is / are + not + V-ing', "She isn't sleeping."],
        ['سؤال', 'Am / Is / Are + فاعل + V-ing؟', 'Are you listening?']
      ]
    },
    ex: [
      ['I am reading a book.', 'أنا بقرأ كتاب.'],
      ['He is playing football.', 'هو بيلعب كورة.'],
      ['They are watching TV.', 'هم بيتفرجوا على التلفزيون.'],
      ['She isn\'t sleeping.', 'هي مش نايمة.'],
      ['Are you listening?', 'إنت بتسمع؟'],
      ['We are meeting tomorrow.', 'إحنا هنتقابل بكرة.']
    ],
    trap: 'ماتنساش فعل be: «He playing football» غلط، والصح He is playing football. وماتنساش ing: «She is write a letter» غلط، والصح She is writing a letter.',
    qs: [
      Q('I ___ a book now.', ['read', 'am reading', 'reads', 'reading'], 1, 'حدث جاري الآن → am + V-ing.'),
      Q('She ___ TV at the moment.', ['watch', 'is watching', 'watches', 'are watching'], 1, 'مع she: is + V-ing.'),
      Q('They ___ football.', ['is playing', 'are playing', 'plays', 'playing'], 1, 'مع they: are + V-ing.'),
      Q('He ___ football.', ['are playing', 'is playing', 'plays', 'play'], 1, 'مع he: is + V-ing.'),
      Q('أنهي جملة غلط؟', ['He is playing football.', 'He playing football.', 'They are watching TV.', 'I am reading.'], 1, 'لازم فعل be.'),
      Q('She is ___ a letter.', ['write', 'writing', 'writting', 'writes'], 1, 'الفعل المنتهي بـ e بنحذفه → writing.'),
      Q('He is ___ now.', ['runing', 'running', 'run', 'runs'], 1, 'مضاعفة الحرف الأخير → running.'),
      Q('___ you listening?', ['Do', 'Are', 'Is', 'Have'], 1, 'السؤال: Are + you + V-ing.'),
      Q('We ___ tomorrow.', ['meet', 'are meeting', 'meets', 'met'], 1, 'ترتيب مستقبلي → مضارع مستمر.'),
      Q('The weather ___ colder.', ['get', 'is getting', 'gets', 'got'], 1, 'موقف متغير → is getting.'),
      Q('إشارة بتدل على المضارع المستمر؟', ['yesterday', 'last week', 'right now', 'two days ago'], 2, 'right now.'),
      T('كمّل: Look! It ___ (rain).', ['is raining'], 'حدث جاري الآن.'),
      Q('She isn\'t ___ .', ['sleep', 'sleeping', 'slept', 'sleeps'], 1, 'بعد is + not لازم V-ing.'),
      Q('مع أي ضمير بنستخدم are؟', ['I', 'he / she / it', 'we / you / they', 'it فقط'], 2, 'are مع we / you / they.')
    ]
  });

  /* ============================================================
     ٤٠) المبني للمجهول
     ============================================================ */
  add({
    id: 's40', n: 40, level: 'B1', kind: 'lesson',
    title: 'المبني للمجهول', en: 'Passive Voice',
    keywords: 'passive voice be v3 by agent',
    ar: 'المبني للمجهول بيستخدم لما اللي عمل الفعل مش مهم أو مش معروف، أو لما نكون عايزين نركّز على الحدث نفسه مش على اللي عمله.\n\nالتركيب الأساسي: be + التصريف التالت، وزمن الجملة هو اللي بيحدد شكل be.\n\nSomeone stole my bike → My bike was stolen.\n\nوالفاعل الأصلي بيتحول لمفعول، ولو عايزين نذكره بنستخدم by: The book was written by Naguib Mahfouz.\n\nوالتحويل بيمشي على خطوتين: المفعول يبقى فاعل، والفعل يبقى be في نفس الزمن + التصريف التالت.\n\nوالأزمنة: present simple → am / is / are + V3 · past simple → was / were + V3 · present perfect → have / has been + V3 · future → will be + V3 · modal → can / must be + V3.',
    box: 'Subject + be + V3 (+ by agent)',
    table: {
      head: ['الزمن', 'المبني للمعلوم', 'المبني للمجهول'],
      rows: [
        ['Present Simple', 'They clean the room.', 'The room is cleaned.'],
        ['Past Simple', 'They cleaned the room.', 'The room was cleaned.'],
        ['Present Perfect', 'They have cleaned the room.', 'The room has been cleaned.'],
        ['Future', 'They will clean the room.', 'The room will be cleaned.'],
        ['Modal', 'They must clean the room.', 'The room must be cleaned.'],
        ['Continuous', 'They are cleaning the room.', 'The room is being cleaned.']
      ]
    },
    ex: [
      ['My bike was stolen.', 'عجّلتي اتسرقت.'],
      ['The book was written by Naguib Mahfouz.', 'الكتاب ده اتكتب بواسطة نجيب محفوظ.'],
      ['The room is cleaned every day.', 'الغرفة بتتنضف كل يوم.'],
      ['The report has been finished.', 'التقرير خلص.'],
      ['The letter will be sent tomorrow.', 'الخطاب هيتبعت بكرة.'],
      ['English is spoken in many countries.', 'الإنجليزي بيتكلم في بلاد كتير.']
    ],
    trap: 'المبني للمجهول محتاج التصريف التالت: «The room was clean» جملة معناها إن الغرفة كانت نضيفة، والصح للمجهول The room was cleaned. وكمان be لازم يطابق الزمن: «The letter is written yesterday» غلط، والصح The letter was written yesterday.',
    qs: [
      Q('My bike ___ stolen.', ['was', 'is', 'has', 'did'], 0, 'زمن ماضي + مفرد → was + V3.'),
      Q('The room ___ every day.', ['cleans', 'is cleaned', 'cleaned', 'is cleaning'], 1, 'المبني للمجهول: is + V3.'),
      Q('The report ___ finished.', ['has been', 'have been', 'is been', 'was been'], 0, 'present perfect passive: has been + V3.'),
      Q('The letter will ___ tomorrow.', ['be sent', 'sent', 'send', 'be send'], 0, 'future passive: will be + V3.'),
      Q('The room must ___ cleaned.', ['be', 'is', 'been', 'was'], 0, 'modal passive: must be + V3.'),
      Q('أنهي جملة غلط؟', ['The room was cleaned.', 'The room was clean by them.', 'The letter was sent.', 'The book was written by him.'], 1, 'لازم التصريف التالت مع be.'),
      Q('Someone stole my bike. → My bike ___ .', ['was stolen', 'stole', 'is stealing', 'has stole'], 0, 'تحويل المعلوم للمجهول.'),
      Q('They clean the room. → The room ___ .', ['is cleaned', 'cleans', 'cleaned', 'is cleaning'], 0, 'present simple passive.'),
      Q('لو عايزين نذكر اللي عمل الفعل، بنستخدم؟', ['with', 'by', 'for', 'from'], 1, 'by + الفاعل.'),
      Q('The room is ___ cleaned.', ['be', 'being', 'been', 'was'], 1, 'present continuous passive: is being + V3.'),
      Q('English ___ in many countries.', ['speaks', 'is spoken', 'is speaking', 'spoke'], 1, 'is + V3 للمجهول.'),
      T('كمّل: The letter ___ (send) yesterday.', ['was sent'], 'past passive: was + V3.'),
      Q('The book was written ___ Naguib Mahfouz.', ['with', 'by', 'for', 'from'], 1, 'by + الفاعل.'),
      Q('إمتى بنستخدم المبني للمجهول؟', ['لما نعرف الفاعل ونركّز عليه', 'لما الفاعل مش مهم أو مش معروف', 'في الأمر بس', 'في السؤال بس'], 1, 'المجهول بيركّز على الحدث.')
    ]
  });

  /* ============================================================
     ٤٧) القلب في ترتيب الجملة
     ============================================================ */
  add({
    id: 's47', n: 47, level: 'B2', kind: 'lesson',
    title: 'القلب في ترتيب الجملة', en: 'Inversion',
    keywords: 'inversion never rarely seldom no sooner hardly not only',
    ar: 'القلب في ترتيب الجملة (Inversion) معناه إننا بنقدّم الفعل المساعد قبل الفاعل بدل الترتيب العادي، وده بيستخدم للتوكيد أو لإعطاء الجملة طابع رسمي.\n\nI have never seen such a thing. → Never have I seen such a thing.\n\nوبيحصل بعد الكلمات: Never · Rarely · Seldom · Not only · Hardly / Scarcely · No sooner · Only after / when.\n\nRarely does he arrive late. · Seldom do we eat out.\n\nNot only في بداية الجملة بييجي الفعل المساعد قبل الفاعل، وغالباً بيتبعها but: Not only did she pass, but she also got full marks.\n\nNo sooner had + subject + V3 + than: No sooner had he arrived than he left.\n\nHardly had + subject + V3 + when: Hardly had I arrived when it started raining.\n\nOnly after / Only when + جملة: Only when I arrived did I understand.',
    box: 'Negative adverb + auxiliary + subject + verb',
    table: {
      head: ['الكلمة', 'التركيب', 'مثال'],
      rows: [
        ['Never', 'Never + مساعد + فاعل', 'Never have I seen such a thing.'],
        ['Rarely / Seldom', 'Rarely + مساعد + فاعل', 'Rarely does he arrive late.'],
        ['Not only', 'Not only + مساعد + فاعل ... but', 'Not only did she pass, but she also got full marks.'],
        ['No sooner', 'No sooner had + فاعل + V3 + than', 'No sooner had he arrived than he left.'],
        ['Hardly / Scarcely', 'Hardly had + فاعل + V3 + when', 'Hardly had I arrived when it started raining.'],
        ['Only after / when', 'Only ... + مساعد + فاعل', 'Only when I arrived did I understand.']
      ]
    },
    ex: [
      ['Never have I seen such a thing.', 'عمري ما شفت حاجة زي كده.'],
      ['Rarely does he arrive late.', 'نادراً ما بيتأخر.'],
      ['Seldom do we eat out.', 'قليل ما بناكل برة.'],
      ['Not only did she pass, but she also got full marks.', 'مش بس نجحت، ده كمان جابت الدرجة النهائية.'],
      ['No sooner had he arrived than he left.', 'ما إن وصل لحد ما مشي.'],
      ['Hardly had I arrived when it started raining.', 'بالكاد وصلت لحد ما الدنيا بدأت تمطر.']
    ],
    trap: 'لازم الفعل المساعد يظهر قبل الفاعل: «Never I have seen this» غلط، والصح Never have I seen this. وNo sooner بتكملها than مش when.',
    qs: [
      Q('Never ___ I seen such a thing.', ['have', 'has', 'did', 'do'], 0, 'Never + have + I + V3.'),
      Q('Rarely ___ he arrive late.', ['do', 'does', 'is', 'has'], 1, 'مع he في المضارع: does.'),
      Q('Seldom ___ we eat out.', ['do', 'does', 'are', 'have'], 0, 'مع we: do.'),
      Q('أنهي جملة غلط؟', ['Never have I seen this.', 'Never I have seen this.', 'Rarely does he arrive late.', 'Seldom do we eat out.'], 1, 'لازم القلب: مساعد قبل الفاعل.'),
      Q('Not only ___ she pass, but she also got full marks.', ['did', 'does', 'has', 'was'], 0, 'Not only + did + فاعل + مصدر.'),
      Q('No sooner had he arrived ___ he left.', ['when', 'than', 'that', 'then'], 1, 'No sooner ... than.'),
      Q('Hardly had I arrived ___ it started raining.', ['than', 'when', 'that', 'then'], 1, 'Hardly ... when.'),
      Q('Only when I arrived ___ I understand.', ['did', 'do', 'was', 'had'], 0, 'Only when + جملة + did + فاعل + مصدر.'),
      Q('القلب في ترتيب الجملة بيستخدم لـ؟', ['السؤال بس', 'التوكيد أو الأسلوب الرسمي', 'النفي بس', 'الأمر'], 1, 'التوكيد والأسلوب الرسمي.'),
      T('أعد كتابة الجملة بالقلب: I have never been there.', ['never have i been there'], 'Never + have + I + V3.'),
      Q('Only after the exam ___ I relax.', ['did', 'do', 'was', 'had'], 0, 'Only after + اسم + did + فاعل + مصدر.'),
      Q('Scarcely had she finished ___ the phone rang.', ['than', 'when', 'that', 'then'], 1, 'Scarcely ... when.'),
      Q('Not only ___ the exam, but he also got full marks.', ['he passed', 'did he pass', 'he did pass', 'passed he'], 1, 'Not only + did + فاعل + مصدر.')
    ]
  });

  /* ============================================================
     ٤٨) التعبير عن الدرجة والنتيجة
     ============================================================ */
  add({
    id: 's48', n: 48, level: 'B1', kind: 'lesson',
    title: 'التعبير عن الدرجة والنتيجة', en: 'So / Such / Too / Enough',
    keywords: 'so such too enough result degree',
    ar: 'So وsuch وtoo وenough بنستخدمهم للتعبير عن الدرجة والنتيجة.\n\nso + صفة أو ظرف: She is so clever. · He runs so quickly.\n\nsuch + (a/an) + صفة + اسم: She is such a clever girl.\n\nso ... that + جملة: He was so tired that he slept immediately.\n\nsuch ... that + جملة: It was such a difficult exam that many students failed.\n\ntoo + صفة + to + مصدر: He is too young to drive. (يعني مش قادر)\n\nصفة + enough + to + مصدر: She is old enough to drive.\n\nenough + اسم: I have enough money.',
    box: 'so / such / too / enough',
    table: {
      head: ['الأداة', 'التركيب', 'مثال'],
      rows: [
        ['so', 'so + صفة / ظرف', 'She is so clever.'],
        ['such', 'such + (a/an) + صفة + اسم', 'She is such a clever girl.'],
        ['so ... that', 'so + صفة + that + جملة', 'He was so tired that he slept.'],
        ['such ... that', 'such + (a/an) + صفة + اسم + that', 'It was such a difficult exam that many failed.'],
        ['too', 'too + صفة + to + مصدر', 'He is too young to drive.'],
        ['enough', 'صفة + enough + to + مصدر · enough + اسم', 'She is old enough to drive. I have enough money.']
      ]
    },
    ex: [
      ['She is so clever.', 'هي ذكية جداً.'],
      ['She is such a clever girl.', 'هي بنت ذكية جداً.'],
      ['He was so tired that he slept immediately.', 'كان متعب جداً لدرجة إنه نام فوراً.'],
      ['It was such a difficult exam that many students failed.', 'كان امتحان صعب جداً لدرجة إن طلبة كتير سقطوا.'],
      ['He is too young to drive.', 'هو صغير جداً إنه يسوق.'],
      ['She is old enough to drive.', 'هي كبيرة كفاية إنها تسوق.']
    ],
    trap: 'enough بتيجي بعد الصفة مش قبلها: «He is enough tall» غلط، والصح He is tall enough. و«such clever girl» غلط بدون a، والصح such a clever girl.',
    qs: [
      Q('She is ___ clever.', ['so', 'such', 'too', 'enough'], 0, 'so + صفة.'),
      Q('She is ___ a clever girl.', ['so', 'such', 'too', 'enough'], 1, 'such + a + صفة + اسم.'),
      Q('It was ___ a beautiful day.', ['so', 'such', 'too', 'enough'], 1, 'قبل a + صفة + اسم بنستخدم such.'),
      Q('He is ___ young to drive.', ['so', 'such', 'too', 'enough'], 2, 'too + صفة + to + مصدر (مش قادر).'),
      Q('She is old ___ to drive.', ['too', 'enough', 'so', 'such'], 1, 'صفة + enough + to.'),
      Q('I don\'t have ___ money.', ['too', 'enough', 'so', 'such'], 1, 'enough + اسم.'),
      Q('He was ___ tired that he slept immediately.', ['so', 'such', 'too', 'enough'], 0, 'so + صفة + that.'),
      Q('It was ___ a difficult exam that many students failed.', ['so', 'such', 'too', 'enough'], 1, 'such + a + صفة + اسم + that.'),
      Q('أنهي جملة غلط؟', ['He is tall enough.', 'He is enough tall.', 'She is so clever.', 'He is too young to drive.'], 1, 'enough بعد الصفة.'),
      Q('The film was ___ interesting that I watched it twice.', ['so', 'such', 'too', 'enough'], 0, 'so + صفة + that.'),
      Q('I have ___ money to buy a car.', ['too', 'enough', 'so', 'such'], 1, 'enough + اسم.'),
      T('كمّل: He is ___ tired to walk. (مش قادر يمشي)', ['too'], 'too + صفة + to + مصدر.'),
      Q('They are ___ nice people.', ['so', 'such', 'too', 'enough'], 1, 'such + صفة + اسم جمع.'),
      Q('so بتيجي قبل؟', ['الاسم', 'الصفة أو الظرف', 'a/an', 'حرف الجر'], 1, 'so + صفة أو ظرف.')
    ]
  });

  /* ============================================================
     ٤٩) تركيب الجمل المتقدمة
     ============================================================ */
  add({
    id: 's49', n: 49, level: 'B2', kind: 'lesson',
    title: 'تركيب الجمل المتقدمة', en: 'Advanced Sentence Structures',
    keywords: 'simple compound complex although despite because purpose',
    ar: 'الجمل في الإنجليزي بتتقسم حسب عدد الجمل المستقلة والتابعة.\n\nSimple sentence: جملة مستقلة واحدة بفكرة واحدة: Ali studies English.\n\nCompound sentence: جملتين مستقلتين مربوطتين بأداة ربط (and · but · or · so · yet): I was tired, but I continued working.\n\nComplex sentence: جملة مستقلة وجملة تابعة واحدة أو أكتر: I stayed home because I was sick.\n\nCompound-complex: جملتين مستقلتين على الأقل + جملة تابعة: I was tired, but I finished my work because it was important.\n\nوفي التعبير عن السبب: because + جملة (because he was ill) · because of + اسم (because of his illness).\n\nوعلى الرغم من: Although + جملة · Despite / In spite of + اسم أو V-ing.\n\nوفي جمل الغرض: to + مصدر · in order to + مصدر · so that + فاعل + فعل.',
    box: 'simple · compound · complex',
    table: {
      head: ['النوع', 'التركيب', 'مثال'],
      rows: [
        ['Simple', 'جملة مستقلة واحدة', 'Ali studies English.'],
        ['Compound', 'جملتين مستقلتين + and / but / or / so', 'I was tired, but I continued working.'],
        ['Complex', 'مستقلة + تابعة', 'I stayed home because I was sick.'],
        ['Compound-Complex', 'مستقلتين + تابعة', 'I was tired, but I finished my work because it was important.'],
        ['السبب', 'because + جملة · because of + اسم', 'He stayed home because of his illness.'],
        ['التنازل', 'Although + جملة · Despite + V-ing / اسم', 'Despite being tired, he worked.'],
        ['الغرض', 'to · in order to · so that', 'I study so that I can succeed.']
      ]
    },
    ex: [
      ['Ali studies English.', 'علي بيدرس إنجليزي.'],
      ['I was tired, but I continued working.', 'كنت متعب، لكن كملت شغل.'],
      ['I stayed home because I was sick.', 'قعدت في البيت لأني كنت مريض.'],
      ['He stayed home because of his illness.', 'قعد في البيت بسبب مرضه.'],
      ['Although he was tired, he worked.', 'على الرغم من إنه كان متعب، إلا إنه اشتغل.'],
      ['I study so that I can succeed.', 'بذاكر عشان أقدر أنجح.']
    ],
    trap: 'بعد because of بنستخدم اسم مش جملة: «because of he was ill» غلط، والصح because of his illness. وبعد Although بنستخدم جملة كاملة، وبعد Despite بنستخدم اسم أو V-ing.',
    qs: [
      Q('Ali studies English. (نوع الجملة)', ['simple', 'compound', 'complex', 'compound-complex'], 0, 'جملة مستقلة واحدة → simple.'),
      Q('I was tired, but I continued working. (النوع)', ['simple', 'compound', 'complex', 'compound-complex'], 1, 'جملتين مستقلتين + but → compound.'),
      Q('I stayed home because I was sick. (النوع)', ['simple', 'compound', 'complex', 'compound-complex'], 2, 'مستقلة + تابعة → complex.'),
      Q('He stayed home ___ his illness.', ['because', 'because of', 'although', 'despite of'], 1, 'because of + اسم.'),
      Q('He stayed home ___ he was ill.', ['because', 'because of', 'despite', 'in spite of'], 0, 'because + جملة.'),
      Q('___ he was tired, he worked.', ['Although', 'Despite', 'Because of', 'In spite of'], 0, 'Although + جملة.'),
      Q('___ being tired, he worked.', ['Although', 'Despite', 'Because', 'So'], 1, 'Despite + V-ing.'),
      Q('I study ___ I can succeed.', ['so that', 'because of', 'despite', 'although'], 0, 'so that + فاعل + فعل.'),
      Q('I study ___ succeed.', ['in order to', 'because of', 'despite', 'so that'], 0, 'in order to + مصدر.'),
      Q('أنهي جملة غلط؟', ['Because of his illness, he stayed home.', 'Because of he was ill, he stayed home.', 'Although he was ill, he worked.', 'Despite his illness, he worked.'], 1, 'بعد because of اسم مش جملة.'),
      Q('جملة فيها جملتين مستقلتين وجملة تابعة تبقى؟', ['simple', 'compound', 'complex', 'compound-complex'], 3, 'compound-complex.'),
      Q('أداة ربط بتستخدم في الجملة المركبة (compound)؟', ['because', 'although', 'but', 'so that'], 2, 'and / but / or / so / yet.'),
      T('كمّل: He was late ___ the traffic. (اسم)', ['because of'], 'because of + اسم.'),
      Q('I saved money ___ buy a car.', ['so that', 'in order to', 'because of', 'despite'], 1, 'in order to + مصدر.')
    ]
  });

  /* ============================================================
     ٥٠) أشهر الأخطاء في القواعد
     ============================================================ */
  add({
    id: 's50', n: 50, level: 'B1', kind: 'lesson',
    title: 'أشهر الأخطاء في القواعد', en: 'Common Grammar Mistakes',
    keywords: 'common mistakes grammar revision',
    ar: 'الدرس ده بيجمع أشهر الأخطاء في قواعد اللغة الإنجليزية، وكل خطأ معاه تصحيحه.\n\nالأزمنة: لازم نختار الزمن حسب السياق وإشاراته (I saw him yesterday مش I have seen him yesterday).\n\nالأفعال الناقصة: بعد can / could / should / must بييجي المصدر بدون to (She can speak English).\n\nالأسئلة: بعد الفعل المساعد بنستخدم التصريف الأول (Did you go? مش Did you went?).\n\nالأسماء: الأسماء غير المعدودة مالهاش a/an (some information مش an information).\n\nالمقارنة: بعد more بنستخدم الصفة الأصلية مش صيغة المقارنة (better مش more better).\n\nحروف الجر: بنستخدم حرف الجر المناسب لكل كلمة: good at English.\n\nالشرطية: في الحالة الأولى بنستخدم المضارع البسيط بعد If مش will (If I study, I will pass).\n\nالمجهول: بنستخدم التصريف الثالث (The car was repaired).\n\nواسم الفاعل والمصدر: أفعال زي enjoy / avoid / mind بيتبعها V-ing، وأفعال زي want / decide بيتبعها to + مصدر.',
    box: 'fix the sentence',
    table: {
      head: ['الخطأ', 'الصح', 'القاعدة'],
      rows: [
        ['I have seen him yesterday.', 'I saw him yesterday.', 'المضارع التام مابييجيش مع وقت منتهي.'],
        ['She can speaks English.', 'She can speak English.', 'بعد الأفعال الناقصة المصدر بدون to.'],
        ['Did you went?', 'Did you go?', 'بعد did التصريف الأول.'],
        ['an information', 'some information', 'الأسماء غير المعدودة بدون a/an.'],
        ['more better', 'better', 'more مع الصفة الأصلية مش المقارنة.'],
        ['He go to school.', 'He goes to school.', 'he / she / it + s.'],
        ['If I will study, I will pass.', 'If I study, I will pass.', 'بعد If الحالة الأولى مضارع بسيط.'],
        ['The car was repair.', 'The car was repaired.', 'المجهول: التصريف الثالث.']
      ]
    },
    ex: [
      ['I saw him yesterday.', 'شوفته أمس.'],
      ['She can speak English.', 'هي بتعرف تتكلم إنجليزي.'],
      ['Did you go?', 'إنت رحت؟'],
      ['Some information is missing.', 'فيه معلومات ناقصة.'],
      ['This book is better.', 'الكتاب ده أحسن.'],
      ['The car was repaired.', 'العربية اتصلحت.']
    ],
    trap: 'أشهر خطأين في الامتحان: «I have seen him yesterday» والصح I saw him yesterday، و«If I will study» والصح If I study, I will pass.',
    qs: [
      Q('أنهي جملة صح؟', ['I have seen him yesterday.', 'I saw him yesterday.', 'I have saw him yesterday.', 'I seen him yesterday.'], 1, 'وقت منتهي → ماضي بسيط.'),
      Q('She can ___ English.', ['speaks', 'speak', 'speaking', 'to speak'], 1, 'بعد can المصدر بدون to.'),
      Q('Did you ___ ?', ['went', 'go', 'going', 'gone'], 1, 'بعد did التصريف الأول.'),
      Q('أنهي جملة صح؟', ['I need an information.', 'I need some information.', 'I need informations.', 'I need a information.'], 1, 'information غير معدود.'),
      Q('This book is ___ .', ['more better', 'better', 'more good', 'best more'], 1, 'better مش more better.'),
      Q('He ___ to school.', ['go', 'goes', 'going', 'gone'], 1, 'he + s.'),
      Q('If I ___ , I will pass.', ['will study', 'study', 'studied', 'am study'], 1, 'بعد If الحالة الأولى مضارع بسيط.'),
      Q('The car was ___ .', ['repair', 'repaired', 'repairing', 'repairs'], 1, 'المجهول: was + V3.'),
      Q('I enjoy ___ .', ['to read', 'reading', 'read', 'reads'], 1, 'enjoy + V-ing.'),
      Q('I want ___ .', ['going', 'to go', 'go', 'goes'], 1, 'want + to + مصدر.'),
      Q('She is good ___ English.', ['in', 'at', 'on', 'for'], 1, 'good at.'),
      Q('أنهي جملة غلط؟', ['She doesn\'t like tea.', 'She don\'t like tea.', 'She likes tea.', 'Does she like tea?'], 1, 'مع she: doesn\'t.'),
      T('صحّح: He can plays football.', ['he can play football'], 'بعد can المصدر بدون to وبدون s.'),
      Q('They ___ home yesterday.', ['have went', 'went', 'go', 'gone'], 1, 'yesterday → ماضي بسيط.')
    ]
  });

  /* ============================================================
     محطات زيادة ١) الضمائر الانعكاسية وغير المحددة
     ============================================================ */
  add({
    id: 'x1', n: 1, level: 'B1', kind: 'extra',
    title: 'الضمائر الانعكاسية وغير المحددة', en: 'Reflexive & Indefinite Pronouns',
    keywords: 'reflexive pronouns myself indefinite somebody anybody',
    ar: 'الضمائر الانعكاسية بترجع الفعل على الفاعل نفسه: myself · yourself · himself · herself · itself · ourselves · yourselves · themselves.\n\nI hurt myself. · She taught herself English.\n\nوبنستخدمها كمان مع by للتعبير عن «لوحده»: He lives by himself.\n\nوالضمائر غير المحددة بتشير لأشخاص أو أشياء غير معروفين بالتحديد: somebody / someone · anybody / anyone · nobody / no one · everybody / everyone، وكذلك something · anything · nothing · everything، وsomewhere · anywhere · nowhere · everywhere.\n\nوالقاعدة: some- في الجمل المثبتة، any- في النفي والسؤال، no- مع الفعل المثبت لتعطي معنى النفي: Nobody came.\n\nوملاحظة: الضمائر المنتهية بـ body / one / thing بتيجي معاها فعل مفرد: Everybody is here.',
    box: 'subject + verb + reflexive pronoun',
    table: {
      head: ['الضمير', 'الانعكاسي', 'مثال'],
      rows: [
        ['I', 'myself', 'I hurt myself.'],
        ['you', 'yourself / yourselves', 'Look after yourself.'],
        ['he', 'himself', 'He taught himself English.'],
        ['she', 'herself', 'She blamed herself.'],
        ['it', 'itself', 'The door closed itself.'],
        ['we', 'ourselves', 'We enjoyed ourselves.'],
        ['they', 'themselves', 'They did it themselves.']
      ]
    },
    ex: [
      ['I hurt myself.', 'أنا جرحت نفسي.'],
      ['She taught herself English.', 'هي علّمت نفسها إنجليزي.'],
      ['He lives by himself.', 'هو عايش لوحده.'],
      ['Somebody is at the door.', 'فيه حد على الباب.'],
      ['I didn\'t see anybody.', 'مشفتش حد.'],
      ['Everybody is here.', 'كل الناس موجودة.']
    ],
    trap: 'الضمير الانعكاسي بيرجع على الفاعل: «She hurt herself» صح، لكن «She hurt herself him» غلط. والضمائر المنتهية بـ body / one بتاخد فعل مفرد: Everybody is مش Everybody are.',
    qs: [
      Q('I hurt ___ .', ['me', 'myself', 'mine', 'my'], 1, 'الفاعل I → myself.'),
      Q('She taught ___ English.', ['her', 'herself', 'hers', 'she'], 1, 'الفاعل she → herself.'),
      Q('He lives by ___ .', ['him', 'himself', 'his', 'he'], 1, 'by + انعكاسي = لوحده.'),
      Q('We enjoyed ___ .', ['us', 'ourselves', 'our', 'ours'], 1, 'we → ourselves.'),
      Q('They did it ___ .', ['them', 'themselves', 'their', 'theirs'], 1, 'they → themselves.'),
      Q('___ is at the door.', ['Somebody', 'Anybody', 'Nobody', 'Everybody'], 0, 'في جملة مثبتة بنستخدم somebody.'),
      Q('I didn\'t see ___ .', ['somebody', 'anybody', 'nobody', 'everybody'], 1, 'في النفي بنستخدم anybody.'),
      Q('___ came to the party. (مفيش حد جه)', ['Anybody', 'Nobody', 'Somebody', 'Everybody'], 1, 'no- مع الفعل المثبت = نفي.'),
      Q('Everybody ___ here.', ['are', 'is', 'be', 'were'], 1, 'body بتيجي مع فعل مفرد.'),
      Q('Is there ___ in the room?', ['somebody', 'anybody', 'nobody', 'everybody'], 1, 'في السؤال بنستخدم anybody.'),
      Q('I have ___ to tell you.', ['anything', 'something', 'nothing', 'anybody'], 1, 'جملة مثبتة → something.'),
      Q('أنهي جملة غلط؟', ['She blamed herself.', 'She blamed herself her.', 'I hurt myself.', 'They did it themselves.'], 1, 'مفيش تكرار للضمير.'),
      T('كمّل: The children enjoyed ___ at the park.', ['themselves'], 'الفاعل children → themselves.'),
      Q('There is ___ wrong with the car. (نفي)', ['something', 'anything', 'nothing', 'everything'], 2, 'nothing = مفيش حاجة.')
    ]
  });

  /* ============================================================
     محطات زيادة ٢) أفعال الجمل الفعلية
     ============================================================ */
  add({
    id: 'x2', n: 2, level: 'B1', kind: 'extra',
    title: 'أفعال الجمل الفعلية', en: 'Phrasal Verbs',
    keywords: 'phrasal verbs look after give up turn on put off',
    ar: 'أفعال الجمل الفعلية (Phrasal Verbs) هي فعل + حرف جر أو ظرف، ومعاهم معنى جديد مختلف عن الفعل لوحده.\n\nlook = يبص، لكن look after = يعتني بـ · look for = يدوّر على · look up = يبحث عن معلومة.\n\nوفي نوعين: أفعال مابتتفصلش (inseparable) زي look after: She looks after her brother. وأفعال بتتفصل (separable) زي turn on: Turn on the TV = Turn the TV on، ولو المفعول ضمير لازم يقع في النص: Turn it on.\n\nومن أشهرها: give up (يستسلم) · put off (يأجل) · find out (يكتشف) · run out of (يخلص منه) · get on with (يتفاهم مع) · take off (يقلع / ينجح بسرعة) · pick up (يستلم / ياخد بالعربية) · carry on (يكمل) · put on (يلبس).',
    box: 'verb + particle = new meaning',
    table: {
      head: ['الفعل', 'المعنى', 'مثال'],
      rows: [
        ['look after', 'يعتني بـ', 'She looks after her brother.'],
        ['look for', 'يدوّر على', 'I am looking for my keys.'],
        ['look up', 'يبحث عن معلومة', 'Look it up in the dictionary.'],
        ['give up', 'يستسلم', "Don't give up."],
        ['put off', 'يأجل', 'They put off the meeting.'],
        ['find out', 'يكتشف', 'I found out the truth.'],
        ['run out of', 'يخلص منه', 'We ran out of milk.'],
        ['turn on / off', 'يشغّل / يطفي', 'Turn it on.']
      ]
    },
    ex: [
      ['She looks after her brother.', 'هي بتعتني بأخوها.'],
      ['I am looking for my keys.', 'بدوّر على مفاتيحي.'],
      ['Don\'t give up.', 'متستسلمش.'],
      ['They put off the meeting.', 'هم أجّلوا الاجتماع.'],
      ['We ran out of milk.', 'اللبن خلص عندنا.'],
      ['Turn it on.', 'شغّله.']
    ],
    trap: 'لو المفعول ضمير في الفعل اللي بيتفصل، لازم يقع في النص: «Turn on it» غلط، والصح Turn it on. وفي الأفعال اللي مابتتفصلش زي look after، المفعول بييجي بعد الحرف: look after him.',
    qs: [
      Q('She ___ her little brother.', ['looks', 'looks after', 'looks for', 'looks up'], 1, 'يعتني بـ = look after.'),
      Q('I am ___ my keys.', ['looking after', 'looking for', 'looking up', 'looking at'], 1, 'يدوّر على = look for.'),
      Q('Don\'t ___ ! You can do it.', ['give up', 'give in', 'give out', 'give away'], 0, 'يستسلم = give up.'),
      Q('They ___ the meeting until Monday.', ['put on', 'put off', 'put up', 'put out'], 1, 'يأجل = put off.'),
      Q('We ___ milk, so I went to the shop.', ['ran out of', 'ran into', 'ran over', 'ran away'], 0, 'يخلص منه = run out of.'),
      Q('Turn ___ the TV, please.', ['on', 'in', 'up', 'after'], 0, 'يشغّل = turn on.'),
      Q('Turn ___ . (الضمير في النص)', ['on it', 'it on', 'on', 'it'], 1, 'الفعل اللي بيتفصل + ضمير → turn it on.'),
      Q('I need to ___ this word in the dictionary.', ['look after', 'look up', 'look for', 'look at'], 1, 'يبحث عن معلومة = look up.'),
      Q('He ___ the truth about the accident.', ['found out', 'found in', 'found up', 'found after'], 0, 'يكتشف = find out.'),
      Q('She ___ with her colleagues very well.', ['gets on', 'gets up', 'gets off', 'gets out'], 0, 'يتفاهم مع = get on with.'),
      Q('أنهي جملة غلط؟', ['Turn it on.', 'Turn on it.', 'Look after him.', 'I ran out of time.'], 1, 'الضمير لازم يقع في النص.'),
      Q('___ your coat; it is cold.', ['Put on', 'Put off', 'Put up', 'Put out'], 0, 'يلبس = put on.'),
      Q('Please ___ talking.', ['carry on', 'carry out', 'carry up', 'carry off'], 0, 'يكمل = carry on.'),
      T('كمّل: The plane ___ (take off) at 6 am.', ['takes off'], 'take off = تقلع.')
    ]
  });

  /* ============================================================
     محطات زيادة ٣) تكوين الكلمات
     ============================================================ */
  add({
    id: 'x3', n: 3, level: 'B2', kind: 'extra',
    title: 'تكوين الكلمات', en: 'Word Formation',
    keywords: 'word formation prefixes suffixes noun adjective adverb',
    ar: 'تكوين الكلمات معناه إننا نغيّر الكلمة بمقدمة (prefix) أو لاحقة (suffix) عشان نطلع كلمة جديدة أو نغيّر نوعها.\n\nالسوابق بتغيّر المعنى ومابتغيّرش نوع الكلمة: un- · in- · im- · dis- · mis- · re- · over- (unhappy · impossible · disagree · rewrite · misunderstand).\n\nواللواحق بتغيّر نوع الكلمة: اسم بـ -tion · -ment · -ness · -ity · -er (education · development · happiness · ability · teacher)، وصفة بـ -ful · -less · -ive · -able · -ous · -al (useful · careless · creative · comfortable · dangerous · natural)، وظرف بـ -ly (carefully)، وفعل بـ -ize · -en · -ify (modernize · widen · simplify).\n\nوفي كلمات بتغير جذرها بالكامل: long → length · strong → strength · high → height · wide → width.',
    box: 'prefix + root + suffix',
    table: {
      head: ['النوع', 'أمثلة', 'الناتج'],
      rows: [
        ['سابقة نفي', 'un- · in- · im- · dis-', 'unhappy · incorrect · impossible · disagree'],
        ['سابقة معنى', 're- · over- · mis-', 'rewrite · overwork · misunderstand'],
        ['اسم', '-tion · -ment · -ness · -ity', 'education · development · happiness · ability'],
        ['صفة', '-ful · -less · -ive · -able · -ous', 'useful · careless · creative · comfortable · dangerous'],
        ['ظرف', '-ly', 'carefully'],
        ['فعل', '-ize · -en · -ify', 'modernize · widen · simplify']
      ]
    },
    ex: [
      ['He is very careful.', 'هو حريص جداً.'],
      ['He drives carefully.', 'هو بيسوق بحرص.'],
      ['This box is useless.', 'العلبة دي مش مفيدة.'],
      ['Her happiness is important.', 'سعادتها مهمة.'],
      ['It is impossible to finish today.', 'مستحيل نخلص النهارده.'],
      ['We need to simplify the plan.', 'محتاجين نبسّط الخطة.']
    ],
    trap: 'لو الكلمة بتوصف اسم بنستخدم الصفة، ولو بتوصف فعل بنستخدم الظرف: «He drives careful» غلط، والصح He drives carefully. وكمان النفي مش دايمًا بـ un-: impossible مش unpossible.',
    qs: [
      Q('He drives ___ .', ['careful', 'carefully', 'care', 'careless'], 1, 'بيوصف الفعل → ظرف بـ ly.'),
      Q('She is a ___ person.', ['care', 'carefully', 'careful', 'carefulness'], 2, 'بيوصف اسم → صفة.'),
      Q('It is ___ to finish today.', ['possible', 'impossible', 'unpossible', 'impossibly'], 1, 'النفي مع possible بـ im-.'),
      Q('Her ___ is important.', ['happy', 'happiness', 'happily', 'unhappy'], 1, 'اسم بـ -ness.'),
      Q('This machine is ___ . (مش مفيد)', ['use', 'useful', 'useless', 'usefully'], 2, '-less = بدون.'),
      Q('We need to ___ the plan.', ['simple', 'simplify', 'simply', 'simplicity'], 1, 'فعل بـ -ify.'),
      Q('He ___ with me.', ['agrees', 'disagrees', 'unagrees', 'inagrees'], 1, 'النفي بـ dis-.'),
      Q('She is a ___ at a school.', ['teach', 'teacher', 'teaching', 'teachable'], 1, 'اسم فاعل بـ -er.'),
      Q('The ___ of the city is growing.', ['populate', 'population', 'popular', 'populated'], 1, 'اسم بـ -tion.'),
      Q('It was a ___ decision.', ['danger', 'dangerous', 'dangerously', 'endanger'], 1, 'صفة بـ -ous.'),
      Q('Please ___ your answer.', ['write', 'rewrite', 'writer', 'writing'], 1, 're- = يعيد.'),
      Q('أنهي كلمة ظرف؟', ['happiness', 'carefully', 'careful', 'care'], 1, 'الظرف بـ ly.'),
      Q('The ___ of the room is 4 metres.', ['long', 'length', 'longer', 'lengthy'], 1, 'long → length.'),
      T('كمّل: He spoke ___ (clear).', ['clearly'], 'ظرف من clear.')
    ]
  });

  /* ============================================================
     محطات زيادة ٤) بدائل الشرط
     ============================================================ */
  add({
    id: 'x4', n: 4, level: 'B2', kind: 'extra',
    title: 'بدائل الشرط', en: 'Condition Alternatives (in case / as long as / provided that)',
    keywords: 'in case as long as provided that unless otherwise even if',
    ar: 'فيه كلمات تانية بتعبر عن الشرط غير if، وكل واحدة ليها معنى مختلف.\n\nin case + مضارع = احتياطاً لو حصل حاجة: Take an umbrella in case it rains.\n\nas long as / provided that / providing = بشرط إن: You can go as long as you finish your work. · You can borrow it provided that you return it.\n\nunless = if not: You will fail unless you study. (يعني لو مذاكرتش)\n\notherwise = وإلا: Study hard; otherwise you will fail.\n\neven if = حتى لو: Even if it rains, I will go.\n\nوملاحظة: بعد كل البدائل دي بنستخدم مضارع بسيط للدلالة على المستقبل، مش will.',
    box: 'in case / as long as / provided that / unless',
    table: {
      head: ['الكلمة', 'المعنى', 'مثال'],
      rows: [
        ['in case', 'احتياطاً لو', 'Take an umbrella in case it rains.'],
        ['as long as', 'بشرط إن', 'You can go as long as you finish your work.'],
        ['provided that', 'بشرط إن', 'You can borrow it provided that you return it.'],
        ['unless', 'لو لم', 'You will fail unless you study.'],
        ['otherwise', 'وإلا', 'Study hard; otherwise you will fail.'],
        ['even if', 'حتى لو', 'Even if it rains, I will go.']
      ]
    },
    ex: [
      ['Take an umbrella in case it rains.', 'خد شمسية احتياطاً لو الدنيا مطرت.'],
      ['You can go as long as you finish your work.', 'تقدر تروح بشرط إنك تخلص شغلك.'],
      ['You can borrow it provided that you return it.', 'تقدر تستلفه بشرط إنك ترجّعه.'],
      ['You will fail unless you study.', 'هتسقط لو مذاكرتش.'],
      ['Study hard; otherwise you will fail.', 'ذاكر كويس، وإلا هتسقط.'],
      ['Even if it rains, I will go.', 'حتى لو مطرت، هرح.']
    ],
    trap: 'unless فيها معنى النفي، فماتحطش not بعدها: «unless you don\'t study» غلط، والصح unless you study. وبعد as long as وin case بنستخدم مضارع بسيط مش will.',
    qs: [
      Q('Take an umbrella ___ it rains.', ['in case', 'unless', 'provided that', 'otherwise'], 0, 'احتياطاً لو → in case.'),
      Q('You can go ___ you finish your work.', ['unless', 'as long as', 'in case', 'otherwise'], 1, 'بشرط إن → as long as.'),
      Q('You can borrow it ___ you return it.', ['unless', 'provided that', 'in case', 'even if'], 1, 'بشرط إن → provided that.'),
      Q('You will fail ___ you study.', ['unless', 'if', 'as long as', 'in case'], 0, 'unless = if not.'),
      Q('Study hard; ___ you will fail.', ['otherwise', 'unless', 'in case', 'as long as'], 0, 'وإلا → otherwise.'),
      Q('___ it rains, I will go.', ['Even if', 'Unless', 'Provided that', 'In case'], 0, 'حتى لو → even if.'),
      Q('أنهي جملة غلط؟', ['Take an umbrella in case it rains.', 'Take an umbrella in case it will rain.', 'You can go as long as you finish.', 'You will fail unless you study.'], 1, 'بعد in case مضارع بسيط.'),
      Q('unless معناها؟', ['if not', 'if', 'even if', 'as long as'], 0, 'unless = if not.'),
      Q('I will come ___ I finish early.', ['provided that', 'in case', 'otherwise', 'unless'], 0, 'بشرط إن → provided that.'),
      Q('Take some money ___ you need it.', ['in case', 'unless', 'provided that', 'even if'], 0, 'احتياطاً → in case.'),
      Q('بعد as long as بنستخدم؟', ['will + مصدر', 'مضارع بسيط', 'ماضي بسيط', 'مصدر فقط'], 1, 'مضارع بسيط للمستقبل.'),
      Q('You won\'t pass ___ you work harder.', ['unless', 'if', 'in case', 'provided'], 0, 'unless = لو مـ.'),
      T('كمّل: Leave now; ___ you will be late.', ['otherwise'], 'وإلا → otherwise.'),
      Q('إيه الفرق بين in case و if؟', ['مفيش فرق', 'in case للاحتياط قبل ما يحصل، وif للشرط نفسه', 'in case للماضي', 'if للسؤال'], 1, 'in case احتياط مسبق.')
    ]
  });

  /* ============================================================
     مراجعة ١ — الدروس ١–١٠
     ============================================================ */
  add({
    id: 'r1', n: 1, level: 'A1', kind: 'review',
    title: 'مراجعة تراكمية ١: الدروس ١–١٠', en: 'Cumulative Review 1 (Lessons 1-10)',
    keywords: 'review 1 parts of speech pronouns articles plural',
    ar: 'مراجعة على أول عشر دروس: أقسام الكلام وتركيب الجملة، ضمائر الفاعل والمفعول، صفات وضمائر الملكية، فعل to be، have / has got، أدوات الإشارة، أدوات التعريف، والمفرد والجمع.\n\nحل الأسئلة من غير ما ترجع للدروس الأول، وبعد ما تخلص ارجع للمحطة اللي غلطت فيها.',
    box: 'Lessons 1 → 10',
    table: { head: ['الدرس', 'الموضوع'], rows: [['1', 'أقسام الكلام'], ['2', 'تركيب الجملة'], ['3–5', 'الضمائر والملكية'], ['6–7', 'to be و have got'], ['8–9', 'الإشارة وأدوات التعريف'], ['10', 'المفرد والجمع']] },
    ex: [['She bought a beautiful dress.', 'هي اشترت فستان جميل.'], ['The tall boy runs quickly.', 'الولد الطويل بيجري بسرعة.']],
    trap: 'أكتر غلطة بتتكرر في المراجعة: نسيان فعل be في الجملة الاسمية (She a doctor) ونسيان s مع he / she / it.',
    qs: [
      Q('في جملة "She bought a beautiful dress" الاسم هو؟', ['She', 'bought', 'beautiful', 'dress'], 3, 'dress اسم.'),
      Q('في جملة "The tall boy runs quickly" الصفة هي؟', ['tall', 'boy', 'runs', 'quickly'], 0, 'tall صفة توصف boy.'),
      Q('في نفس الجملة الظرف هو؟', ['tall', 'boy', 'runs', 'quickly'], 3, 'quickly ظرف بيوصف الفعل.'),
      Q('Ahmed and Sara are friends. ___ are friends.', ['He', 'She', 'It', 'They'], 3, 'اسمين → They.'),
      Q('I saw ___ . (هي)', ['she', 'her', 'hers', 'his'], 1, 'ضمير مفعول → her.'),
      Q('This is ___ book. (أنا)', ['I', 'my', 'mine', 'me'], 1, 'قبل الاسم: my.'),
      Q('That book is ___ . (هي)', ['her', 'hers', 'she', 'him'], 1, 'ضمير ملكية → hers.'),
      Q('They ___ students.', ['am', 'is', 'are', 'be'], 2, 'مع they: are.'),
      Q('She ___ a phone.', ['have', 'has', 'haves', 'having'], 1, 'مع she: has.'),
      Q('___ books are new.', ['This', 'That', 'These', 'It'], 2, 'جمع → These.'),
      Q('I saw ___ umbrella.', ['a', 'an', 'the', '—'], 1, 'umbrella متحرك → an.'),
      Q('I like ___ music.', ['a', 'an', 'the', '—'], 3, 'كلام عام → بدون أداة.'),
      Q('جمع child؟', ['childs', 'children', 'childes', 'child'], 1, 'جمع غير منتظم.'),
      Q('جمع box؟', ['boxs', 'boxes', 'boxies', 'box'], 1, 'x → es.'),
      Q('He ___ to school.', ['go', 'goes', 'gos', 'going'], 1, 'he + es.'),
      Q('أنهي جملة غلط؟', ['She is a doctor.', 'She a doctor.', 'They are students.', 'I am Egyptian.'], 1, 'لازم فعل be.'),
      Q('___ is a teacher. (هو)', ['She', 'He', 'It', 'They'], 1, 'مذكر → He.'),
      Q('These books are ___ . (هم)', ['their', 'theirs', 'them', 'they'], 1, 'ضمير ملكية → theirs.'),
      T('كمّل: I ___ (be) Egyptian.', ['am'], 'مع I: am.'),
      T('كمّل: I have three ___ (book).', ['books'], 'جمع منتظم بـ s.')
    ]
  });

  /* ============================================================
     مراجعة ٢ — الدروس ١١–٢٠
     ============================================================ */
  add({
    id: 'r2', n: 2, level: 'A2', kind: 'review',
    title: 'مراجعة تراكمية ٢: الدروس ١١–٢٠', en: 'Cumulative Review 2 (Lessons 11-20)',
    keywords: 'review 2 present past future tenses',
    ar: 'مراجعة على الدروس من ١١ لـ ٢٠: المضارع البسيط والمستمر، المضارع التام والتام المستمر، الماضي البسيط والمستمر، الماضي التام والتام المستمر، المستقبل البسيط والمستمر.\n\nالتركيز هنا على اختيار الزمن من الإشارة الزمنية: every day · now · already · since · yesterday · at 8 pm yesterday · before · by · tomorrow.',
    box: 'Lessons 11 → 20',
    table: { head: ['الزمن', 'إشارته'], rows: [['Present Simple', 'every day'], ['Present Continuous', 'now'], ['Present Perfect', 'already · since · for'], ['Past Simple', 'yesterday'], ['Past Continuous', 'at 8 pm yesterday'], ['Past Perfect', 'before · by the time'], ['Future Simple', 'tomorrow']] },
    ex: [['She works every day.', 'هي بتشتغل كل يوم.'], ['I was watching TV at 8 pm yesterday.', 'كنت بتفرج على التلفزيون الساعة تمانية امبارح.']],
    trap: 'أشهر غلطة في المراجعة: المضارع التام مع وقت منتهي (I have seen him yesterday)، والصح I saw him yesterday.',
    qs: [
      Q('She ___ every day.', ['work', 'works', 'working', 'worked'], 1, 'روتين → مضارع بسيط.'),
      Q('I ___ a book now.', ['read', 'am reading', 'reads', 'have read'], 1, 'now → مضارع مستمر.'),
      Q('They ___ TV at the moment.', ['watch', 'are watching', 'watches', 'watched'], 1, 'at the moment → مستمر.'),
      Q('I ___ my homework already.', ['finish', 'finished', 'have finished', 'am finishing'], 2, 'already → مضارع تام.'),
      Q('I ___ for two hours.', ['study', 'have been studying', 'studied', 'am studying'], 1, 'المدة المستمرة → present perfect continuous.'),
      Q('She ___ to school yesterday.', ['goes', 'went', 'has gone', 'is going'], 1, 'yesterday → ماضي بسيط.'),
      Q('Did you ___ ?', ['went', 'go', 'going', 'gone'], 1, 'بعد did المصدر.'),
      Q('I ___ TV at 8 pm yesterday.', ['watched', 'was watching', 'have watched', 'watch'], 1, 'كان جاري في وقت → ماضي مستمر.'),
      Q('I ___ before he arrived.', ['finished', 'had finished', 'have finished', 'finish'], 1, 'حدث أسبق → ماضي تام.'),
      Q('She ___ all day before the exam.', ['worked', 'had been working', 'works', 'has worked'], 1, 'مدة قبل حدث → past perfect continuous.'),
      Q('I ___ travel tomorrow.', ['will', 'am', 'do', 'have'], 0, 'مستقبل بسيط: will.'),
      Q('Look at those clouds! It ___ rain.', ['will', 'is going to', 'is', 'would'], 1, 'دليل واضح → going to.'),
      Q('At 8 pm tomorrow, I ___ .', ['study', 'will study', 'will be studying', 'am studying'], 2, 'جاري في وقت مستقبلي → future continuous.'),
      Q('She has ___ working since morning.', ['be', 'been', 'being', 'was'], 1, 'has been + V-ing.'),
      Q('أنهي جملة غلط؟', ['I saw him yesterday.', 'I have seen him yesterday.', 'I have seen him before.', 'I have been here for two hours.'], 1, 'التام مع وقت منتهي غلط.'),
      Q('We ___ here for five years.', ['live', 'lived', 'have lived', 'are living'], 2, 'for + مدة → مضارع تام.'),
      T('كمّل: While I ___ (walk) home, it started to rain.', ['was walking'], 'was + V-ing.'),
      Q('They ___ football when it started raining.', ['played', 'were playing', 'are playing', 'play'], 1, 'حدث طويل قطعه حدث قصير.')
    ]
  });

  /* ============================================================
     مراجعة ٣ — الدروس ٢١–٣٠
     ============================================================ */
  add({
    id: 'r3', n: 3, level: 'B1', kind: 'review',
    title: 'مراجعة تراكمية ٣: الدروس ٢١–٣٠', en: 'Cumulative Review 3 (Lessons 21-30)',
    keywords: 'review 3 future perfect questions quantifiers comparison',
    ar: 'مراجعة على الدروس من ٢١ لـ ٣٠: المستقبل التام والتام المستمر، مقارنة الأزمنة، السؤال والنفي، أسئلة WH، there is / there are، المعدود وغير المعدود، أدوات الكمية، الصفات والظروف، والمقارنة.\n\nراجع الفروق الصغيرة: much / many · a few / a little · fewer / less · than / as ... as.',
    box: 'Lessons 21 → 30',
    table: { head: ['الموضوع', 'أهم قاعدة'], rows: [['Future Perfect', 'will have + V3'], ['Questions', 'do / does / did + مصدر'], ['WH questions', 'أداة الاستفهام + مساعد + فاعل'], ['Countable', 'many · a few'], ['Uncountable', 'much · a little'], ['Comparison', 'adj + er + than']] },
    ex: [['I will have finished by 6 pm.', 'هكون خلصت بحلول ستة.'], ['She has many friends.', 'عندها أصحاب كتير.']],
    trap: 'أشهر غلطة: much مع المعدود وmany مع غير المعدود، والصح many friends وmuch water.',
    qs: [
      Q('I ___ by 6 pm.', ['will finish', 'will have finished', 'finish', 'will be finishing'], 1, 'by + وقت → future perfect.'),
      Q('By 8 pm, I ___ for three hours.', ['will study', 'will be studying', 'will have been studying', 'study'], 2, 'مدة لحد وقت مستقبلي.'),
      Q('I ___ a film last night.', ['watch', 'watched', 'have watched', 'am watching'], 1, 'last night → ماضي بسيط.'),
      Q('___ she like coffee?', ['Do', 'Does', 'Is', 'Has'], 1, 'مع she: Does.'),
      Q('He ___ play football.', ["don't", "doesn't", "isn't", "not"], 1, 'مع he: doesn\'t.'),
      Q('___ is your name?', ['What', 'Who', 'Where', 'When'], 0, 'السؤال عن الاسم → What.'),
      Q('___ two books on the table.', ['There is', 'There are', 'It is', 'They is'], 1, 'جمع → There are.'),
      Q('___ some water in the bottle.', ['There is', 'There are', 'There have', 'It have'], 0, 'غير معدود → There is.'),
      Q('She has ___ friends in Cairo.', ['much', 'many', 'a little', 'little'], 1, 'friends جمع معدود → many.'),
      Q('There isn\'t ___ water.', ['many', 'much', 'few', 'a few'], 1, 'water غير معدود → much.'),
      Q('He speaks English ___ .', ['good', 'well', 'goodly', 'better'], 1, 'بيوصف الفعل → well.'),
      Q('She is ___ than her sister.', ['tall', 'taller', 'tallest', 'more tall'], 1, 'مقارنة → taller.'),
      Q('This is the ___ book I have read.', ['good', 'better', 'best', 'more good'], 2, 'تفضيل → best.'),
      Q('She drives ___ .', ['careful', 'carefully', 'care', 'carefuly'], 1, 'ظرف بـ ly.'),
      Q('I have ___ money than you.', ['less', 'fewer', 'little', 'few'], 0, 'غير معدود → less.'),
      Q('There are ___ students than yesterday.', ['less', 'fewer', 'little', 'much'], 1, 'معدود → fewer.'),
      T('كمّل: He is ___ (tall) than his brother.', ['taller'], 'مقارنة الصفة القصيرة + er.'),
      Q('We don\'t have ___ time.', ['many', 'much', 'few', 'a few'], 1, 'time غير معدود → much.')
    ]
  });

  /* ============================================================
     مراجعة ٤ — الدروس ٣١–٤٠
     ============================================================ */
  add({
    id: 'r4', n: 4, level: 'B1', kind: 'review',
    title: 'مراجعة تراكمية ٤: الدروس ٣١–٤٠', en: 'Cumulative Review 4 (Lessons 31-40)',
    keywords: 'review 4 prepositions modals conditionals passive',
    ar: 'مراجعة على الدروس من ٣١ لـ ٤٠: حروف الجر، أدوات الربط، الأفعال الناقصة، اسم الفاعل والمصدر، الأمر والاقتراح، الحالة الصفرية والأولى والتانية والتالتة، والمبني للمجهول.\n\nالتركيز على تركيب الشرط: If + present , will · If + past , would · If + had + V3 , would have + V3.',
    box: 'Lessons 31 → 40',
    table: { head: ['الحالة', 'التركيب'], rows: [['Zero', 'If + present, present'], ['First', 'If + present, will + مصدر'], ['Second', 'If + past, would + مصدر'], ['Third', 'If + had + V3, would have + V3'], ['Passive', 'be + V3']] },
    ex: [['If you heat ice, it melts.', 'لو سخّنت التلج، بيسيح.'], ['My bike was stolen.', 'عجّلتي اتسرقت.']],
    trap: 'أشهر غلطة في الحالة التالتة: «If I would have studied» غلط، والصح If I had studied, I would have passed.',
    qs: [
      Q('She is good ___ English.', ['in', 'at', 'on', 'for'], 1, 'good at.'),
      Q('I was born ___ 2008.', ['in', 'on', 'at', 'by'], 0, 'سنة → in.'),
      Q('He arrived ___ Monday.', ['in', 'on', 'at', 'by'], 1, 'يوم → on.'),
      Q('I ___ swim when I was five.', ['can', 'could', 'must', 'should'], 1, 'قدرة في الماضي → could.'),
      Q('You ___ see a doctor.', ['should', 'can to', 'must to', 'should to'], 0, 'نصيحة → should + مصدر.'),
      Q('I enjoy ___ .', ['to read', 'reading', 'read', 'reads'], 1, 'enjoy + V-ing.'),
      Q('I want ___ .', ['going', 'to go', 'go', 'goes'], 1, 'want + to + مصدر.'),
      Q('___ the door, please.', ['Open', 'Opens', 'Opening', 'To open'], 0, 'الأمر بالمصدر.'),
      Q('If you heat ice, it ___ .', ['will melt', 'melts', 'melted', 'melting'], 1, 'zero conditional: مضارع في الجزئين.'),
      Q('If it rains, I ___ stay at home.', ['will', 'would', 'am', 'did'], 0, 'first conditional: will.'),
      Q('If I were you, I ___ study harder.', ['will', 'would', 'am', 'do'], 1, 'second conditional: would.'),
      Q('If I had studied, I ___ passed.', ['will have', 'would have', 'would', 'had'], 1, 'third conditional: would have + V3.'),
      Q('My bike ___ stolen.', ['was', 'is', 'has', 'did'], 0, 'past passive: was + V3.'),
      Q('The room ___ every day.', ['cleans', 'is cleaned', 'cleaned', 'is cleaning'], 1, 'present passive: is + V3.'),
      Q('Neither Ali ___ Sara came.', ['or', 'nor', 'and', 'but'], 1, 'neither ... nor.'),
      Q('She was tired, ___ she kept working.', ['and', 'but', 'so', 'because'], 1, 'تناقض → but.'),
      Q('He stayed home because ___ his illness.', ['for', 'of', 'from', 'with'], 1, 'because of + اسم.'),
      T('كمّل: The letter ___ (send) yesterday.', ['was sent'], 'past passive.')
    ]
  });

  /* ============================================================
     مراجعة ٥ — الدروس ٤١–٥٠
     ============================================================ */
  add({
    id: 'r5', n: 5, level: 'B2', kind: 'review',
    title: 'مراجعة تراكمية ٥: الدروس ٤١–٥٠', en: 'Cumulative Review 5 (Lessons 41-50)',
    keywords: 'review 5 reported speech relative clauses question tags wish inversion',
    ar: 'مراجعة على الدروس من ٤١ لـ ٥٠: الكلام المنقول، الجمل الوصلية، أسئلة الذيل، used to، أفعال السببية، wish و if only، القلب، so / such / too / enough، تركيب الجمل المتقدمة، وأشهر الأخطاء.\n\nالمراجعة دي هي الأخيرة، فحاول تحلها في وقت محدد زي الامتحان.',
    box: 'Lessons 41 → 50',
    table: { head: ['الموضوع', 'أهم قاعدة'], rows: [['Reported speech', 'نرجع الزمن خطوة'], ['Relative clauses', 'who · which · whose · where'], ['Question tags', 'المساعد معكوس'], ['used to', 'عادة في الماضي'], ['Causative', 'have / get + object + V3'], ['Inversion', 'Never have I ...']] },
    ex: [['He said he was tired.', 'قال إنه كان متعب.'], ['Never have I seen such a thing.', 'عمري ما شفت حاجة زي كده.']],
    trap: 'أشهر غلطة في المراجعة الأخيرة: نسيان تصريف الفعل في الكلام المنقول (He said he is tired بدل he was tired).',
    qs: [
      Q('He said he ___ tired.', ['is', 'was', 'has been', 'will be'], 1, 'الكلام المنقول: نرجع الزمن خطوة.'),
      Q('She asked me where I ___ .', ['live', 'lived', 'am living', 'will live'], 1, 'سؤال منقول → ماضي.'),
      Q('The man ___ car was stolen called the police.', ['who', 'which', 'whose', 'where'], 2, 'ملكية → whose.'),
      Q('This is the book ___ I told you about.', ['who', 'which', 'whose', 'where'], 1, 'شيء → which.'),
      Q('You are coming, ___ ?', ['are you', "aren't you", "don't you", "isn't it"], 1, 'tag معكوس مع are.'),
      Q('She ___ live in Cairo.', ['used to', 'use to', 'is used to', 'used'], 0, 'عادة في الماضي → used to + مصدر.'),
      Q('I am used to ___ early.', ['get up', 'getting up', 'got up', 'gets up'], 1, 'be used to + V-ing.'),
      Q('I had my car ___ .', ['repair', 'repaired', 'repairing', 'repairs'], 1, 'causative: have + object + V3.'),
      Q('I wish I ___ more time.', ['have', 'had', 'will have', 'am having'], 1, 'wish + past للتمني في الحاضر.'),
      Q('If only I ___ studied harder.', ['have', 'had', 'would', 'was'], 1, 'if only + had + V3 للندم.'),
      Q('Never ___ I seen such a thing.', ['have', 'has', 'did', 'do'], 0, 'Never + have + I + V3.'),
      Q('No sooner had he arrived ___ he left.', ['when', 'than', 'that', 'then'], 1, 'No sooner ... than.'),
      Q('It was ___ a difficult exam that many failed.', ['so', 'such', 'too', 'enough'], 1, 'such + a + صفة + اسم.'),
      Q('He is ___ young to drive.', ['so', 'such', 'too', 'enough'], 2, 'too + صفة + to.'),
      Q('She is old ___ to drive.', ['too', 'enough', 'so', 'such'], 1, 'صفة + enough + to.'),
      Q('___ he was tired, he worked.', ['Although', 'Despite', 'Because of', 'In spite of'], 0, 'Although + جملة.'),
      Q('I study ___ I can succeed.', ['so that', 'because of', 'despite', 'although'], 0, 'so that + فاعل + فعل.'),
      Q('Did you ___ ?', ['went', 'go', 'going', 'gone'], 1, 'بعد did المصدر.'),
      Q('She can ___ English.', ['speaks', 'speak', 'speaking', 'to speak'], 1, 'بعد can المصدر.'),
      T('صحّح: He can plays football.', ['he can play football'], 'بعد can المصدر بدون s.')
    ]
  });

  /* ============================================================
     الترتيب النهائي: الدروس ١→٥٠، وكل مراجعة بعد كل ١٠ دروس،
     وبعدهم المحطات الزيادة. المفتاح الرقمي هو اللي بيحكم.
     ============================================================ */
  S.sort(function (a, b) {
    function key(x) {
      if (x.kind === 'review') return (x.n || 0) * 100 + 5;
      if (x.kind === 'extra') return 1000 + (x.n || 0);
      return (x.n || 0) * 10;
    }
    return key(a) - key(b);
  });

  return {
    meta: {
      title: 'جرامر إنجليزي كامل: ٥٠ درس',
      note: 'المسار مبني على سلسلة دروس مرتبة بالرقم، وكل درس محطة مستقلة بتمارينها. الشرح والأمثلة مكتوبة من جديد، والقواعد نفسها حقائق عامة.'
    },
    stations: S
  };
})();
