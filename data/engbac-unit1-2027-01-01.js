/* ============================================================
   VoltHub — حزمة الوحدة الأولى · إنجليزي تانية بكالوريا
   data/engbac-unit1-2027-01-01.js
   ------------------------------------------------------------
   الشكل: window.VOLTHUB_ENGBAC = { meta, stations: [...] }

   كل محطة:
     id · n · level · kind ('lesson' | 'exam') · topic (عنوان بيتلقّط بيه
     الامتحان) · title · en · keywords
     sections[] : كل موضوع جواه
        h      عنوان الموضوع
        ar     شرح عربي (فقرات بينها \n\n)
        box    صندوق التركيب
        table  { head[], rows[][] } جدول الصيغ
        ex     [[إنجليزي, عربي], ...]
        trap   سطر «الخطأ اللي بيخسّرك الدرجة»
     qs [ Q(سؤال, [اختيارات], رقم الصح, السبب) | T(سؤال, [إجابات مقبولة], السبب) ]

   قواعد:
   - كل شرح وكل مثال وكل سؤال مكتوب من الأول لـ VoltHub. القواعد نفسها
     حقائق عامة، والصياغة والأمثلة والجداول من عندنا.
   - مفيش اسم كتاب ولا مدرّس ولا كورس في أي مكان في الملف.
   - أسئلة الامتحان بتتلقّط بالـtopic (العنوان) مش بترتيب المصفوفة، عشان
     لو محطة اتزحزحت أو اتضافت، الامتحان يفضل بيجيب أسئلتها الصح.
   ============================================================ */
window.VOLTHUB_ENGBAC = (function () {
  'use strict';

  var S = [];

  /* اختيار من متعدد */
  function Q(q, o, a, why) { return { q: q, o: o, a: a, why: why }; }
  /* كتابة إجابة — a مصفوفة إجابات مقبولة */
  function T(q, a, why) { return { q: q, t: 'type', a: a, why: why }; }
  function add(st) { S.push(st); }

  /* ============================================================
     ١) ضمائر الوصل
     ============================================================ */
  add({
    id: 'g1', n: 1, level: 'B1', kind: 'lesson',
    topic: 'ضمائر الوصل',
    title: 'ضمائر الوصل: who · which · that · whose · when · where · what',
    en: 'Relative Pronouns & Relative Clauses',
    keywords: 'relative pronouns who whom which that whose when where what defining non-defining preposition',
    sections: [
      {
        h: 'الفكرة في سطر',
        ar: 'ضمير الوصل بيعمل حاجتين في نفس الوقت: بيربط جملتين، وبيحل محل اسم في الجملة التانية عشان ما نكررهوش.\n\nالجملة اللي بتبدأ بضمير الوصل اسمها جملة وصل (relative clause)، وهي بتوصف الاسم اللي قبلها. الاسم اللي قبلها هو اللي بيحدد نوع الضمير: عاقل ولا غير عاقل، فاعل ولا مفعول، ملكية ولا مكان ولا زمان.',
        box: 'الاسم الموصوف + ضمير الوصل + جملة ناقصة منه',
        table: { head: ['الضمير', 'بيتحل محل', 'مثال'], rows: [
          ['who', 'عاقل (فاعل)', 'the teacher who explained it'],
          ['whom', 'عاقل (مفعول)', 'the teacher whom we asked'],
          ['which', 'غير عاقل', 'the lesson which helped me'],
          ['that', 'عاقل أو غير عاقل (محددة بس)', 'the lesson that helped me'],
          ['whose', 'ملكية', 'the student whose notes I borrowed'],
          ['when', 'زمان', 'the week when we started'],
          ['where', 'مكان', 'the room where we study'],
          ['what', 'الشيء الذي (مفيش اسم قبلها)', 'what you need is a plan']
        ] },
        ex: [
          ['I know a student who studies at night.', 'أنا أعرف طالب بيدرس بالليل.'],
          ['The book which changed my mind was short.', 'الكتاب اللي غير رأيي كان قصير.'],
          ['The week when exams start is the hardest.', 'الأسبوع اللي بتبدأ فيه الامتحانات هو الأصعب.']
        ],
        trap: 'الضمير بياخد نوعه من الاسم اللي قبله، مش من اللي بعده: the owner of the shop who was polite — الضمير راجع للـowner مش للـshop.'
      },
      {
        h: 'who / which / that — وإمتى that ممنوعة',
        ar: 'who للعاقل، which لغير العاقل، وthat تصلح للاتنين في الجملة المحددة (اللي بدون فواصل) اللي محتاجينها عشان نعرف مين المقصود بالظبط.\n\nلكن في الجملة غير المحددة (اللي بين فواصل، وبتدي معلومة زيادة مش ضرورية)، that ممنوعة تمامًا. لازم who أو which.\n\nوفي حالات معينة العربية بتستخدم فيها «اللي» وخلاص، والإنجليزي بيفضّل that: بعد all، everything، nothing، anything، only، first، last، وأحيانًا بعد الصفات العليا (the best).',
        box: '… all / everything / nothing / only / the first + that + …',
        table: { head: ['الحالة', 'الصح', 'الغلط'], rows: [
          ['جملة محددة، عاقل', 'the man who/that called you', '—'],
          ['جملة محددة، غير عاقل', 'the app which/that tracks sleep', '—'],
          ['جملة غير محددة', 'Cairo, which is crowded, …', 'Cairo, that is crowded, …'],
          ['بعد all / nothing', 'Nothing that she said was true.', 'Nothing which she said…'],
          ['بعد only / first', 'the only person that answered', '—']
        ] },
        ex: [
          ['Everything that he wrote was checked twice.', 'كل حاجة كتبها اتفحصت مرتين.'],
          ['My uncle, who lives in Aswan, never uses a car.', 'عمي، اللي ساكن في أسوان، عمره ما استخدم عربية.'],
          ['This is the only app that I actually open.', 'ده التطبيق الوحيد اللي بفتحه فعلًا.']
        ],
        trap: 'that في جملة بينها فواصل = غلطة مضمونة في الامتحان. لو شفت فاصلة قبل الضمير، اكتب which أو who.'
      },
      {
        h: 'whose · what · who’s',
        ar: 'whose معناها «اللي بتاعه/بتاعتها»، وبعدها اسم دايمًا (مفيش فعل مباشرة).\n\nwhat بتحل محل «الشيء الذي»، وبتيجي من غير اسم قبلها — لو حطيت اسم قبلها تبقى غلط، لأنها هي نفسها الاسم.\n\nوخد بالك من الفرق بين whose (ملكية) وwho’s (اختصار who is أو who has): نفس النطق تقريبًا، ومعنى مختلف تمامًا.',
        box: 'اسم + whose + اسم + …  ·  what + فعل + …',
        table: { head: ['الكتابة', 'المعنى', 'مثال'], rows: [
          ['whose', 'اللي بتاعه', 'the girl whose bag was stolen'],
          ['who’s', 'who is / who has', 'the boy who’s playing the piano'],
          ['what', 'الشيء الذي', 'Tell me what you need.']
        ] },
        ex: [
          ['I met a designer whose work you already know.', 'قابلت مصمم إنت أصلًا عارف شغله.'],
          ['What surprised me was how fast the week passed.', 'اللي فاجأني هو سرعة ما عدّ الأسبوع.'],
          ['She is the one who’s been helping me.', 'هي اللي كانت بتساعدني.']
        ],
        trap: 'whose بعدها اسم على طول: whose father، مش whose is father. ولو الكلمة قبلها اسم، متستخدمش what.'
      },
      {
        h: 'when / where وحرف الجر + which',
        ar: 'when بتحل محل الزمان، where بتحل محل المكان، وبعدهم جملة كاملة (فاعل + فعل) — مفيش حرف جر في آخر الجملة.\n\nلو عايز تحط حرف جر، يبقى تستخدم which أو whom، وتحط حرف الجر قبله: in which، to whom، most of which. وده اللي بيفرق بين where وin which: الاتنين صح، بس مش الاتنين مع بعض.\n\nوفي حالة إن الضمير بيرجع على الجملة كلها مش على اسم واحد، استخدم which وبعدها فاصلة.',
        box: 'where / when + فاعل + فعل  ·  حرف جر + which / whom',
        table: { head: ['الفكرة', 'الصح', 'الغلط'], rows: [
          ['مكان', 'the café where we meet', 'the café where we meet at'],
          ['زمان', 'the month when we fast', 'the month when we fast in'],
          ['بديل بحرف جر', 'the month in which we fast', '—'],
          ['ضمير للجملة كلها', 'He forgot my birthday, which made me sad.', '… , that made me sad.']
        ] },
        ex: [
          ['This is the street where I learned to ride a bike.', 'ده الشارع اللي اتعلمت فيه أركب عجلة.'],
          ['She gave three reasons, none of which convinced me.', 'هي قالت تلات أسباب، ولا واحد فيهم أقنعني.'],
          ['The day when results come out is always long.', 'اليوم اللي بتطلع فيه النتايج دايمًا طويل.']
        ],
        trap: 'where + حرف جر في الآخر = تكرار. اختار واحدة: where we meet، أو which we meet in.'
      }
    ],
    qs: [
      Q('The teacher ___ explained the lesson stayed after class.', ['which', 'who', 'whose', 'where'], 1, 'الفاعل عاقل ومحتاج ضمير فاعل، فـwho. which لغير العاقل، whose بعدها اسم.'),
      Q('The film ___ we watched last night was short.', ['who', 'whose', 'which', 'where'], 2, 'غير عاقل في موقع المفعول، فـwhich (أو that). who للعاقل بس.'),
      Q('Cairo, ___ is the capital, never sleeps.', ['that', 'which', 'who', 'where'], 1, 'جملة غير محددة بين فواصل، وthat ممنوعة فيها. غير عاقل ⇒ which.'),
      Q('Nothing ___ he said made sense.', ['which', 'who', 'that', 'what'], 2, 'بعد nothing الإنجليزي بيفضّل that. وwhich مش الاختيار الطبيعي هنا.'),
      Q('I have a friend ___ father works in a hospital.', ['who', 'which', 'whose', 'that'], 2, 'ملكية (والده) ⇒ whose، وبعدها اسم على طول.'),
      Q('This is the room ___ we record the videos.', ['which', 'where', 'when', 'whose'], 1, 'مكان + جملة كاملة من غير حرف جر ⇒ where.'),
      Q('The month ___ we fast is Ramadan.', ['where', 'which', 'when', 'who'], 2, 'زمان + جملة كاملة ⇒ when.'),
      Q('The month in ___ we fast is Ramadan.', ['that', 'when', 'which', 'where'], 2, 'حرف جر + which. when مابتيجيش بعد حرف جر.'),
      Q('She gave five reasons, most of ___ were weak.', ['them', 'which', 'who', 'that'], 1, 'بعد most of بنستخدم which (لغير العاقل) أو whom (للعاقل).'),
      Q('He forgot my birthday, ___ made me upset.', ['that', 'what', 'which', 'who'], 2, 'الضمير بيرجع على الجملة كلها ⇒ which بعد فاصلة، وthat ممنوعة.'),
      Q('Tell me ___ you really want.', ['that', 'which', 'what', 'who'], 2, 'مفيش اسم قبل الضمير ⇒ what (بمعنى الشيء الذي).'),
      Q('The boy ___ playing the piano is my brother.', ['whose', 'who’s', 'which', 'whom'], 1, 'هنا who’s = who is. whose للملكية ومحتاجة اسم بعدها.'),
      Q('My uncle, ___ lives in Aswan, never drives.', ['that', 'which', 'who', 'whose'], 2, 'جملة غير محددة + عاقل ⇒ who. that ممنوعة بين الفواصل.'),
      Q('She is the only student ___ answered every question.', ['which', 'who', 'whose', 'where'], 1, 'بعد only بنستخدم that أو who للعاقل. الإجابة اللي مفيش فيها that هي who.'),
      T('Rewrite using a relative pronoun: "I met a girl. Her brother plays for the team."', ['i met a girl whose brother plays for the team', 'i met a girl whose brother plays for the team.'], 'الملكية بين الجملتين ⇒ whose + الاسم (brother) من غير her.'),
      T('Fill in: "This is the app ___ I use every day." (غير عاقل، مفعول)', ['which', 'that', 'which.', 'that.'], 'غير عاقل في موقع المفعول ⇒ which أو that، والاتنين صح.')
    ]
  });

  /* ============================================================
     ٢) حذف ضمير الوصل واختزال الجملة
     ============================================================ */
  add({
    id: 'g2', n: 2, level: 'B2', kind: 'lesson',
    topic: 'حذف ضمير الوصل',
    title: 'حذف ضمير الوصل واختزال جملة الوصل',
    en: 'Omission & Reduction of Relative Clauses',
    keywords: 'omission relative pronoun reduce participle to infinitive first last best',
    sections: [
      {
        h: 'إمتى تحذف الضمير وإمتى ممنوع',
        ar: 'القاعدة واحدة وبسيطة: لو ضمير الوصل هو مفعول الفعل اللي بعده، تقدر تحذفه والجملة تفضل سليمة. لو هو فاعل، ممنوع تحذفه.\n\nيعني: the film (which) we watched — which مفعول، فبتتحذف. لكن the girl who came — who فاعل، فمينفعش تشيلها.\n\nوالحذف ده مسموح في الجملة المحددة بس، مش في اللي بين فواصل.',
        box: 'اسم + (ضمير مفعول) + فاعل + فعل  ·  اسم + ضمير فاعل + فعل',
        table: { head: ['الجملة', 'الضمير', 'الحذف'], rows: [
          ['the film that we watched', 'مفعول', 'the film we watched ✓'],
          ['the girl who came late', 'فاعل', 'the girl came late ✗ (المعنى اتغير)'],
          ['the book which I bought', 'مفعول', 'the book I bought ✓'],
          ['Cairo, which I visited', 'مفعول بس بين فواصل', 'الحذف ممنوع ✗']
        ] },
        ex: [
          ['The notes (which) she sent were enough.', 'الملاحظات اللي بعتها كانت كفاية.'],
          ['The student who answered first got the mark.', 'الطالب اللي جاوب الأول خد الدرجة.'],
          ['Everything (that) he promised, he did.', 'كل حاجة وعد بيها عملها.']
        ],
        trap: 'لو حذفت الضمير وسيبت الفعل من غير فاعل، الجملة بتبقى مكسورة: the man lives next door is a doctor ✗ — لازم who.'
      },
      {
        h: 'الاختزال لاسم فاعل (V.ing)',
        ar: 'الجملة اللي ضميرها فاعل والفعل بتاعها في صيغة المعلوم بتتختصر: نشيل الضمير ونحول الفعل لـV.ing.\n\nالشرط الأساسي إن المعنى يفضل واضح، والفعل يدل على حالة أو فعل مستمر، مش حدث منتهي في وقت محدد.',
        box: 'اسم + who/which/that + فعل معلوم  ⇒  اسم + V.ing',
        table: { head: ['قبل', 'بعد'], rows: [
          ['the girl who sits next to me', 'the girl sitting next to me'],
          ['people who live in big cities', 'people living in big cities'],
          ['the app which tracks my sleep', 'the app tracking my sleep']
        ] },
        ex: [
          ['The students sitting at the back could not hear.', 'الطلبة القاعدين في الآخر ما سمعوش.'],
          ['Anyone using this app should read the guide first.', 'أي حد بيستخدم التطبيق ده لازم يقرا الدليل الأول.']
        ],
        trap: 'لو الفعل مجهول، الاختزال مش بـV.ing — بيبقى بـP.P: the cars made in Japan، مش the cars making in Japan.'
      },
      {
        h: 'الاختزال لاسم مفعول (P.P) وحذف who + be',
        ar: 'لو الجملة مجهولة (فعل + مفعول من غير فاعل)، بنشيل الضمير والفعل المساعد ونسيب التصريف التالت.\n\nونفس الحكاية لو الضمير بعده فعل be + صفة أو حرف جر: who is in the car ⇒ in the car، which are made ⇒ made.',
        box: 'اسم + who/which/that + be + P.P  ⇒  اسم + P.P',
        table: { head: ['قبل', 'بعد'], rows: [
          ['the cars which were made in Japan', 'the cars made in Japan'],
          ['the man who is in the car', 'the man in the car'],
          ['the bags which were left at the station', 'the bags left at the station']
        ] },
        ex: [
          ['The marks given to late students were lower.', 'الدرجات اللي اتشددت للطلبة المتأخرين كانت أقل.'],
          ['The man in the blue shirt is our coach.', 'الراجل اللي في القميص الأزرق هو مدربنا.']
        ],
        trap: 'بعد الاختزال متسيبش be: the cars which made in Japan ✗ — إما which were made، أو made لوحدها.'
      },
      {
        h: 'بعد first / last / best / only ⇒ to + مصدر',
        ar: 'لو الاسم قبله ترتيب (first, second, last) أو تفضيل (the best, the only)، الجملة بتتختصر بـto + المصدر بدل ضمير الوصل + فعل.\n\nالشرط إن ضمير الوصل يكون فاعل، والفعل يدل على هدف أو محاولة.',
        box: 'the first / the last / the best / the only + اسم + to + مصدر',
        table: { head: ['قبل', 'بعد'], rows: [
          ['She was the first student who answered.', 'She was the first student to answer.'],
          ['He is the only one who knows the code.', 'He is the only one to know the code.'],
          ['This is the best app that tracks sleep.', 'This is the best app to track sleep.']
        ] },
        ex: [
          ['She was the last person to leave the room.', 'هي كانت آخر واحدة تسيب الأوضة.'],
          ['He is the first to admit his mistake.', 'هو أول واحد يعترف بغلطته.']
        ],
        trap: 'لو الفعل بعد الضمير مفعول مش فاعل، الاختزال بـto غلط: the first book that I read مش the first book to read by me.'
      }
    ],
    qs: [
      Q('The film ___ we watched was boring.', ['who', 'which', 'whose', 'where'], 1, 'غير عاقل في موقع المفعول ⇒ which (أو that). who للعاقل بس.'),
      Q('The girl ___ sitting next to me is my sister.', ['who', 'which', 'whose', 'where'], 0, 'الاسم عاقل والضمير فاعل، فمينفعش يتحذف ⇒ who (أو who is).'),
      Q('The cars ___ in Japan are reliable.', ['making', 'made', 'make', 'to make'], 1, 'جملة مجهولة اتاختزلت ⇒ P.P: made.'),
      Q('People ___ in big cities face different problems.', ['lived', 'living', 'live', 'to live'], 1, 'جملة معلومة اتاختزلت ⇒ V.ing: living.'),
      Q('She was the first student ___ the question.', ['answering', 'answered', 'to answer', 'answer'], 2, 'بعد the first ⇒ to + مصدر.'),
      Q('The man ___ in the car is my father.', ['who', 'which', 'whose', 'where'], 0, 'who + is اتاختصرت؛ لو حطيت who لازم يكون بعدها is.'),
      Q('The bags ___ at the station were found.', ['leaving', 'left', 'leave', 'to leave'], 1, 'مجهول ⇒ P.P: left.'),
      Q('Everything ___ he promised came true.', ['which', 'who', 'that', 'what'], 2, 'بعد everything ⇒ that (أو حذفها لو مفعول).'),
      Q('This is the only app ___ my sleep.', ['tracking', 'tracks', 'that tracks', 'to tracking'], 2, 'محتاج جملة كاملة: that tracks. الاختزال بـto مش مناسب هنا لأن الفعل ليه مفعول (my sleep).'),
      Q('The students ___ the exam got a prize.', ['passed', 'passing', 'who passing', 'pass'], 1, 'جملة معلومة اتاختزلت ⇒ passing (who passed).'),
      Q('Which sentence is correct?', ['The book which I bought it is expensive.', 'The book which I bought is expensive.', 'The book what I bought is expensive.', 'The book who I bought is expensive.'], 1, 'ممنوع تكرر المفعول: it بعد bought غلطة.'),
      T('Reduce: "The people who live near the school complain about noise."', ['the people living near the school complain about noise', 'the people living near the school complain about noise.'], 'who live ⇒ living.'),
      T('Reduce: "The letter which was written by the head teacher was long."', ['the letter written by the head teacher was long', 'the letter written by the head teacher was long.'], 'which was written ⇒ written.'),
      T('Join with omission: "This is the pen. I lost it yesterday."', ['this is the pen i lost yesterday', 'this is the pen i lost yesterday.'], 'المفعول it بيتشال مع الضمير: the pen I lost yesterday.')
    ]
  });

  /* ============================================================
     ٣) شبه الجمل (Participle clauses)
     ============================================================ */
  add({
    id: 'g3', n: 3, level: 'B2', kind: 'lesson',
    topic: 'شبه الجمل',
    title: 'شبه الجمل: الجملة من غير فاعل ولا رابط',
    en: 'Semi-clauses / Participle Clauses',
    keywords: 'participle clause present participle past participle having being dangling modifier',
    sections: [
      {
        h: 'يعني إيه شبه جملة',
        ar: 'شبه الجملة جملة صغيرة مالهاش فاعل مكتوب ولا أداة ربط، وبتتقصّر على كلمة واحدة فيها فعل في صورة V.ing أو P.P.\n\nاللي بيربطها بالجملة الكبيرة إن فاعلها هو نفسه فاعل الجملة الرئيسية. لو الفاعل مختلف، الجملة بتبقى غلط ومضحكة.\n\nوظيفتها إنها تختصر جملة كاملة (سبب أو زمان أو شرط) في كلمتين، وده اللي بيدي الكتابة الأكاديمية شكلها المرتب.',
        box: '(Not) + V.ing / P.P + , + فاعل واحد للجملتين',
        table: { head: ['الوظيفة', 'الأصل', 'المختصر'], rows: [
          ['سبب', 'Because he wanted to lose weight', 'Wanting to lose weight'],
          ['تزامن', 'When she was walking home', 'Walking home'],
          ['مجهول + زمان', 'When it is heated', 'When heated'],
          ['بعد الحدث', 'After he had been warned twice', 'Having been warned twice']
        ] },
        ex: [
          ['Feeling tired, she closed the laptop and slept.', 'وهي حاسة بتعب، قفلت اللابتوب ونامت.'],
          ['Written in a hurry, the report had three mistakes.', 'مكتوب على عجل، التقرير كان فيه تلات غلطات.']
        ],
        trap: 'الفاعل لازم يكون واحد. Walking in the street, the rain started ✗ — المطر مش بيمشي. الصح: Walking in the street, I was caught in the rain.'
      },
      {
        h: 'V.ing بدل السبب والتزامن',
        ar: 'لو الجملة الأصلية معلومة وفيها because / since / as (سبب) أو when / while (تزامن)، بنشيل الرابط والفاعل ونحول الفعل لـV.ing.\n\nولو الجملة منفية، Not بتتحط قبل V.ing على طول: Not knowing the answer، مش Knowing not.',
        box: 'because / since / as / when / while + فاعل + فعل معلوم  ⇒  (Not) V.ing',
        table: { head: ['قبل', 'بعد'], rows: [
          ['Because she did not know the answer, she kept silent.', 'Not knowing the answer, she kept silent.'],
          ['As she was shocked by the news, she could not speak.', 'Shocked by the news, she could not speak.'],
          ['When he felt hungry, he made a sandwich.', 'Feeling hungry, he made a sandwich.']
        ] },
        ex: [
          ['Having no map, we asked a shopkeeper for directions.', 'من غير خريطة، سألنا صاحب محل عن الطريق.'],
          ['Not wanting to wake anyone, he left quietly.', 'وهو مش عايز يصحي حد، مشي بهدوء.']
        ],
        trap: 'Not بتتحط في الأول دايمًا: Not knowing… ✓ / Knowing not… ✗.'
      },
      {
        h: 'P.P و being + P.P',
        ar: 'لو الجملة الأصلية مجهولة، المختصر بيبقى P.P (التصريف التالت) من غير be.\n\nولو عايزين نحافظ على إن الحدث كان جاري وقت حاجة تانية، بنستخدم being + P.P.',
        box: 'when / if / after + فاعل + be + P.P  ⇒  (being) + P.P',
        table: { head: ['قبل', 'بعد'], rows: [
          ['When it is heated, ice turns into water.', 'When heated, ice turns into water.'],
          ['If it is stored in a cool place, the cake stays fresh.', 'Stored in a cool place, the cake stays fresh.'],
          ['After the patient was examined, he was sent home.', 'After being examined, the patient was sent home.'],
          ['When the thief was caught, he confessed.', 'Caught by the police, the thief confessed.']
        ] },
        ex: [
          ['If stored properly, the notes last for years.', 'لو اتخزنت صح، الملاحظات بتفضل سنين.'],
          ['Being watched by everyone, he said nothing.', 'وبما إن الكل كان بيراقبه، ماقالش حاجة.']
        ],
        trap: 'لو الفعل لازم be عشان المعنى يبان (زي being examined)، متشيلهاش: Examined the patient, he was sent home ✗.'
      },
      {
        h: 'Having + P.P (الحدث الأسبق)',
        ar: 'لو في الجملة الأصلية after أو قبل كده حدث خلص فعلًا، المختصر بيبقى Having + P.P (معلوم) أو Having been + P.P (مجهول).\n\nده بيوضح الترتيب: الحدث الأول حصل، وبعده الجملة الرئيسية. ولو الترتيب واضح من السياق، ممكن تختصرها لـP.P على طول.',
        box: 'after + had + P.P  ⇒  Having + P.P  ·  after + had been + P.P  ⇒  Having been + P.P',
        table: { head: ['قبل', 'بعد'], rows: [
          ['After he had been warned twice, he stopped.', 'Having been warned twice, he stopped.'],
          ['After she had finished the exam, she left.', 'Having finished the exam, she left.'],
          ['After he had been warned twice, he stopped.', 'Warned twice, he stopped. (لو الترتيب واضح)']
        ] },
        ex: [
          ['Having read the chapter twice, she closed the book.', 'بعد ما قرأت الفصل مرتين، قفلت الكتاب.'],
          ['Having been chosen for the team, he trained every day.', 'بعد ما اتختار للفريق، اتمرن كل يوم.']
        ],
        trap: 'Having + P.P بيقول إن الحدث خلص قبل التاني. لو الاتنين في نفس الوقت، V.ing هي الصح، مش Having.'
      }
    ],
    qs: [
      Q('___ the answer, she kept silent.', ['Not knowing', 'Knowing not', 'Not known', 'Known not'], 0, 'النفي في شبه الجملة بيبقى Not قبل V.ing.'),
      Q('___ in a cool place, the cake stays fresh.', ['Storing', 'Stored', 'Store', 'To store'], 1, 'الجملة الأصلية مجهولة ⇒ P.P: Stored.'),
      Q('___ by the news, she could not speak.', ['Shocking', 'Shocked', 'Shock', 'To shock'], 1, 'هي اللي اتصدمت ⇒ مجهول ⇒ Shocked.'),
      Q('___ the exam, she left the hall.', ['Finishing', 'Having finished', 'Finished', 'To finish'], 1, 'الحدث الأول خلص قبل ما تسيب القاعة ⇒ Having + P.P.'),
      Q('___ twice, he finally stopped.', ['Warning', 'Having been warned', 'Warn', 'To warn'], 1, 'مجهول + حدث أسبق ⇒ Having been + P.P.'),
      Q('Walking in the street, ___.', ['the rain started', 'I was caught in the rain', 'it rained heavily', 'the sky turned dark'], 1, 'الفاعل لازم يكون اللي بيمشي، يعني I.'),
      Q('___ hungry, he made a sandwich.', ['Feel', 'Feeling', 'Felt', 'To feel'], 1, 'معلوم + سبب ⇒ V.ing: Feeling.'),
      Q('After ___ examined, the patient was sent home.', ['being', 'be', 'been', 'is'], 0, 'after + being + P.P للمجهول.'),
      Q('___ in a hurry, the report had three mistakes.', ['Writing', 'Written', 'Wrote', 'To write'], 1, 'التقرير هو اللي اتكتب ⇒ مجهول ⇒ Written.'),
      Q('___ everyone watching him, he said nothing.', ['Being', 'Been', 'Be', 'Having'], 0, 'being + اسم/صفة بمعنى «وبما إنه…».'),
      Q('Which sentence is correct?', ['Knowing not the answer, she kept silent.', 'Not knowing the answer, she kept silent.', 'Not know the answer, she kept silent.', 'She not knowing the answer kept silent.'], 1, 'Not قبل V.ing على طول.'),
      T('Shorten: "Because he wanted to lose weight, he stopped eating sweets."', ['wanting to lose weight, he stopped eating sweets', 'wanting to lose weight he stopped eating sweets'], 'because + فاعل + فعل معلوم ⇒ Wanting + …'),
      T('Shorten: "When it is heated, ice turns into water."', ['when heated, ice turns into water', 'when heated ice turns into water'], 'when + is + P.P ⇒ when heated.'),
      T('Shorten: "After she had read the notes, she closed the book."', ['having read the notes, she closed the book', 'having read the notes she closed the book'], 'after + had + P.P ⇒ Having + P.P.')
    ]
  });

  /* ============================================================
     ٤) الشرط
     ============================================================ */
  add({
    id: 'g4', n: 4, level: 'B1', kind: 'lesson',
    topic: 'الشرط',
    title: 'الشرط: صفر · أول · تاني · تالت',
    en: 'Conditionals: Zero, First, Second, Third',
    keywords: 'conditional zero first second third if were would mixed',
    sections: [
      {
        h: 'الصفرية والأولى: الحقيقة والاحتمال',
        ar: 'الحالة الصفرية للحقيقة العامة أو العادة: الطرفين مضارع بسيط. معناها «كل مرة يحصل كذا، بيحصل كذا».\n\nالحالة الأولى لموقف محتمل في الحاضر أو المستقبل: الشرط مضارع بسيط، والنتيجة will + مصدر. ولو الشرط اتحقق، النتيجة بتحصل.\n\nالفرق بينهم مش في الصعوبة، هو في المعنى: الصفرية كلام عن الدنيا عمومًا، والأولى كلام عن حالة معينة بتحصل.',
        box: 'Zero: if/when + مضارع بسيط , مضارع بسيط · First: if + مضارع بسيط , will + مصدر',
        table: { head: ['الحالة', 'الشرط', 'النتيجة', 'المعنى'], rows: [
          ['Zero', 'If you heat ice', 'it melts.', 'حقيقة علمية'],
          ['Zero', 'If my brother is free', 'he plays football.', 'عادة متكررة'],
          ['First', 'If you leave now', 'you will catch the train.', 'احتمال حقيقي'],
          ['First', 'If the weather is nice', 'we will go out.', 'خطة مشروطة']
        ] },
        ex: [
          ['If you mix blue and yellow, you get green.', 'لو خلطت أزرق وأصفر، بتطلع أخضر.'],
          ['If you finish early, we will walk home together.', 'لو خلصت بدري، هنمشي البيت مع بعض.']
        ],
        trap: 'ممنوع will في طرف الشرط: if you will leave now ✗. will بتيجي في النتيجة بس.'
      },
      {
        h: 'النتيجة في الحالة الأولى مش لازم will',
        ar: 'النتيجة في الحالة الأولى ممكن تبقى: أمر، أو should / can / may / must + مصدر، أو had better، أو let’s، أو it’s important to.\n\nالاختيار بيعبّر عن نوع الكلام: نصيحة (should)، قدرة (can)، احتمال (may)، إلزام (must)، طلب (أمر).',
        box: 'If + مضارع بسيط , (will / can / may / must / should / أمر / let’s) + مصدر',
        table: { head: ['النتيجة', 'مثال'], rows: [
          ['will / won’t', 'If you water the plant, it will grow.'],
          ['should / can / may / must', 'If you have a fever, you should stay in bed.'],
          ['أمر', 'If you see Mona, give her this book.'],
          ['had better', 'If the baby is asleep, you had better be quiet.'],
          ['let’s', 'If the rain stops, let’s play outside.']
        ] },
        ex: [
          ['If you feel dizzy, sit down for five minutes.', 'لو حسيت بدوخة، اقعد خمس دقايق.'],
          ['If she calls, tell her I am on my way.', 'لو كلمت، قولها أنا في الطريق.']
        ],
        trap: 'متحطش will بعد if حتى لو الكلام عن المستقبل: if it will rain ✗ / if it rains ✓.'
      },
      {
        h: 'التانية والثالثة: الخيال والندم',
        ar: 'الحالة التانية موقف خيالي أو غير واقعي في الحاضر: الشرط ماضي بسيط، والنتيجة would / could / might + مصدر. وفيها were بتيجي مع كل الضمائر في الحالة الرسمية: If I were you.\n\nالحالة التالتة ندم على الماضي: الشرط ماضي تام (had + P.P)، والنتيجة would / could / might + have + P.P.',
        box: 'Second: if + ماضي بسيط , would/could/might + مصدر · Third: if + had + P.P , would/could/might + have + P.P',
        table: { head: ['الحالة', 'مثال', 'المعنى'], rows: [
          ['Second', 'If I lived near the sea, I would swim every day.', 'خيال في الحاضر'],
          ['Second', 'If I were you, I would apologize.', 'نصيحة'],
          ['Third', 'If she had left earlier, she would have caught the plane.', 'ندم على الماضي'],
          ['Third', 'If I had listened, I would not have made that mistake.', 'نتيجة ما حصلتش']
        ] },
        ex: [
          ['If I had known the exam was open-book, I would have slept more.', 'لو كنت عارف إن الامتحان بكتاب مفتوح، كنت نمت أكتر.'],
          ['If he trained more, he could win the race.', 'لو اتمرن أكتر، كان يقدر يكسب السباق.']
        ],
        trap: 'خلط الحالتين غلطة شائعة: if I had studied, I would pass ✗ — إما would have passed (تالتة) أو would pass (لو الشرط ماضي بسيط).'
      },
      {
        h: 'الحالة المختلطة (بتيجي في الامتحان)',
        ar: 'ساعات الشرط بيبقى في الماضي والنتيجة في الحاضر، أو العكس. ده اسمه مختلط، وبيتحدد بالمعنى مش بالقاعدة.\n\nأشهر شكلين: شرط تالت + نتيجة تانية (سبب قديم ونتيجة لسه موجودة)، وشرط تاني + نتيجة تالتة (أقل شيوعًا).',
        box: 'if + had + P.P , would + مصدر  ·  if + ماضي بسيط , would have + P.P',
        table: { head: ['الشكل', 'مثال'], rows: [
          ['تالت + تانية', 'If I had taken that course, I would be working now.'],
          ['تالت + تانية', 'If she had slept well, she would not be so tired today.'],
          ['تانية + تالتة', 'If he were careful, he would not have lost the file.']
        ] },
        ex: [
          ['If we had started earlier, we would be finished by now.', 'لو بدأنا بدري، كنا خلصنا دلوقتي.'],
          ['If I were taller, I would have joined the team last year.', 'لو كنت أطول، كنت دخلت الفريق السنة اللي فاتت.']
        ],
        trap: 'لو في الجملة كلمة زمن واضحة (now / today / last year)، هي اللي بتحدد الحالة — مش شكل الفعل.'
      }
    ],
    qs: [
      Q('If you heat ice, it ___.', ['will melt', 'melts', 'melted', 'would melt'], 1, 'الحالة الصفرية: الطرفين مضارع بسيط.'),
      Q('If you leave now, you ___ the train.', ['catch', 'will catch', 'would catch', 'caught'], 1, 'الحالة الأولى: النتيجة will + مصدر.'),
      Q('If it ___ tomorrow, we will stay home.', ['will rain', 'rains', 'rained', 'would rain'], 1, 'ممنوع will بعد if.'),
      Q('If I ___ you, I would apologize.', ['am', 'was', 'were', 'be'], 2, 'الحالة التانية: were مع كل الضمائر، وخصوصًا في If I were you.'),
      Q('If she had left earlier, she ___ the plane.', ['would catch', 'would have caught', 'will catch', 'catches'], 1, 'الحالة التالتة: would have + P.P.'),
      Q('If he studied, he ___ better marks.', ['will get', 'would get', 'would have got', 'gets'], 1, 'الحالة التانية: would + مصدر.'),
      Q('If you feel dizzy, ___ down for five minutes.', ['you will sit', 'sit', 'you would sit', 'sat'], 1, 'النتيجة ممكن تكون أمر في الحالة الأولى.'),
      Q('If you have a fever, you ___ stay in bed.', ['will', 'should', 'would', 'had'], 1, 'should للنصيحة في النتيجة.'),
      Q('If I had known, I ___ more.', ['would sleep', 'would have slept', 'will sleep', 'slept'], 1, 'الحالة التالتة: ندم على الماضي ⇒ would have + P.P.'),
      Q('If we had started earlier, we ___ finished now.', ['would be', 'would have been', 'will be', 'are'], 0, 'حالة مختلطة: شرط تالت + نتيجة في الحاضر (now) ⇒ would be.'),
      Q('Which sentence is correct?', ['If I will see him, I will tell him.', 'If I see him, I will tell him.', 'If I see him, I would tell him.', 'If I saw him, I will tell him.'], 1, 'مضارع في الشرط + will في النتيجة.'),
      T('Complete with the correct form: "If it ___ (be) cold, we will stay inside."', ['is', 'is.'], 'الحالة الأولى: الشرط مضارع بسيط.'),
      T('Complete with the correct form: "If I ___ (know) earlier, I would have helped."', ['had known', 'had known.'], 'الحالة التالتة: if + had + P.P.'),
      T('Complete with the correct form: "If I were you, I ___ (start) today."', ['would start', 'would start.'], 'الحالة التانية: would + مصدر.')
    ]
  });

  /* ============================================================
     ٥) بدائل الشرط
     ============================================================ */
  add({
    id: 'g5', n: 5, level: 'B2', kind: 'lesson',
    topic: 'بدائل الشرط',
    title: 'بدائل if: unless · otherwise · but for · الحذف والقلب',
    en: 'Conditional Alternatives',
    keywords: 'unless otherwise but for without in case provided inversion should were had',
    sections: [
      {
        h: 'unless · without · but for',
        ar: 'unless معناها «إلا لو» = if not، وبتحل محل if + جملة منفية. ومهم جدًا إنك متحطش not بعدها، لأنها هي أصلًا فيها النفي.\n\nwithout بتتحط قبل اسم أو V.ing، ومعناها «من غير». but for بتتحط قبل اسم ومعناها «لولا».\n\nو if it weren’t for (حاضر) و if it hadn’t been for (ماضي) أقرب لصيغة الشرط الصريح، بس بنفس معنى but for.',
        box: 'unless + جملة مثبتة · without + اسم/V.ing · but for + اسم',
        table: { head: ['البديل', 'المثال', 'المعنى'], rows: [
          ['unless', 'Unless you water the plants, they will die.', 'إلا لو سقيتهم'],
          ['without', 'Without a map, we will get lost.', 'من غير خريطة'],
          ['but for', 'But for the traffic, we would have arrived on time.', 'لولا الزحمة'],
          ['if it weren’t for', 'If it weren’t for my parents, I wouldn’t be here.', 'لولا (حاضر)'],
          ['if it hadn’t been for', 'If it hadn’t been for the doctor, he would have died.', 'لولا (ماضي)']
        ] },
        ex: [
          ['Unless you start now, you will not finish by Friday.', 'إلا لو بدأت دلوقتي، مش هتخلص قبل الجمعة.'],
          ['But for her notes, I would have failed.', 'لولا ملاحظاتها، كنت سقطت.']
        ],
        trap: 'unless + not = نفي مزدوج: unless you don’t study ✗. الصح unless you study.'
      },
      {
        h: 'الحذف والقلب (inversion)',
        ar: 'في الإنجليزية الرسمية بنقدر نشيل if ونقلب ترتيب الفعل والضمير. الشكل ده بيبان في الامتحانات وفي الكتابة الأكاديمية.\n\nshould + فاعل (حالة أولى)، were + فاعل (حالة تانية)، had + فاعل + P.P (حالة تالتة). ولو الفعل في الحالة التانية مش be، بنستخدم were + to + مصدر.',
        box: 'Should + فاعل + مصدر · Were + فاعل + … · Had + فاعل + P.P',
        table: { head: ['الأصل', 'المقلوب', 'الحالة'], rows: [
          ['If you need help, call me.', 'Should you need help, call me.', 'أولى'],
          ['If I were taller, I would play basketball.', 'Were I taller, I would play basketball.', 'تانية'],
          ['If she apologized, I would forgive her.', 'Were she to apologize, I would forgive her.', 'تانية'],
          ['If I had a car, I would drive to work.', 'Had I a car, I would drive to work.', 'تانية (نادرة)'],
          ['If they had known, they would have helped.', 'Had they known, they would have helped.', 'تالتة']
        ] },
        ex: [
          ['Had I known you were coming, I would have waited.', 'لو كنت عارف إنك جاي، كنت استنيت.'],
          ['Should it rain, the match will be moved.', 'لو نزل مطر، الماتش هيتأجل.']
        ],
        trap: 'بعد القلب ممنوع if: Had if they known ✗. والقلب مش بيستخدم not في الأول: Hadn’t they known… شكل مختلف تمامًا.'
      },
      {
        h: 'as long as · provided · suppose · in case',
        ar: 'في بدائل معناها «بشرط إن»: as long as، provided (that)، providing (that)، on condition that، suppose / supposing (بمعنى «افترض»).\n\nو in case معناها «احتياطًا لو حصل» — مش «لو» بالمعنى العادي. الفرق مهم: if بتعمل الحاجة لما الشرط يتحقق، in case بتعملها استعدادًا لاحتمال إنه يتحقق.\n\nو in case of بتتحط قبل اسم، مش قبل جملة.',
        box: 'as long as / provided (that) / on condition that + جملة · in case + جملة · in case of + اسم',
        table: { head: ['الأداة', 'مثال', 'المعنى'], rows: [
          ['as long as', 'You can go as long as you are back by ten.', 'بشرط'],
          ['provided that', 'You can go out provided you finish your homework.', 'بشرط'],
          ['suppose', 'Suppose you lost your passport — what then?', 'افترض'],
          ['in case', 'Take an umbrella in case it rains.', 'احتياطًا'],
          ['in case of', 'In case of fire, use the stairs.', 'في حالة (اسم)'],
          ['otherwise', 'Write it down; otherwise you will forget.', 'وإلا']
        ] },
        ex: [
          ['I will lend you the book as long as you return it.', 'هسلّفك الكتاب بشرط ترجعه.'],
          ['Keep the receipt in case the size is wrong.', 'خلي الفاتورة معاك احتياطًا لو المقاس غلط.']
        ],
        trap: 'in case + will غلط: in case it will rain ✗ / in case it rains ✓. ومعناها «احتياطًا»، مش «لو».'
      }
    ],
    qs: [
      Q('___ you study, you will fail.', ['Unless', 'If', 'Without', 'Provided'], 0, 'المعنى: إلا لو ذاكرت هتسقط ⇒ unless.'),
      Q('___ a map, we will get lost.', ['Unless', 'Without', 'But for', 'In case'], 1, 'قبل اسم (a map) بمعنى «من غير» ⇒ Without.'),
      Q('___ the traffic, we would have arrived on time.', ['Without', 'But for', 'Unless', 'In case'], 1, 'لولا ⇒ but for + اسم.'),
      Q('You can go out ___ you finish your homework.', ['unless', 'provided', 'in case', 'without'], 1, 'بشرط ⇒ provided (that).'),
      Q('Take an umbrella ___ it rains.', ['in case', 'unless', 'provided', 'but for'], 0, 'احتياطًا ⇒ in case.'),
      Q('___ of fire, use the stairs.', ['In case', 'Unless', 'Provided', 'Without'], 0, 'in case of + اسم.'),
      Q('___ you need help, call me.', ['Should', 'If should', 'Were', 'Had'], 0, 'قلب الحالة الأولى: Should + فاعل + مصدر.'),
      Q('___ I known you were coming, I would have waited.', ['If', 'Had', 'Should', 'Were'], 1, 'قلب الحالة التالتة: Had + فاعل + P.P.'),
      Q('___ she to apologize, I would forgive her.', ['If', 'Were', 'Had', 'Should'], 1, 'الحالة التانية بالقلب: Were + فاعل + to + مصدر.'),
      Q('Which sentence is correct?', ['Unless you don’t study, you will fail.', 'Unless you study, you will fail.', 'Unless you will study, you will fail.', 'Unless you studied, you will fail.'], 1, 'unless فيها النفي، فممنوع not بعدها.'),
      Q('Write it down; ___ you will forget.', ['unless', 'otherwise', 'in case', 'provided'], 1, 'otherwise = وإلا.'),
      Q('___ it rain, the match will be moved.', ['Should', 'If should', 'Were', 'Had'], 0, 'Should + فاعل + مصدر = if it rains.'),
      T('Replace if with a conditional alternative: "If you do not hurry, you will miss the bus."', ['unless you hurry, you will miss the bus', 'unless you hurry you will miss the bus'], 'if not ⇒ unless + جملة مثبتة.'),
      T('Complete: "___ for your help, I would have failed." (لولا)', ['but', 'but.'], 'but for + اسم = لولا.'),
      T('Complete: "Take a charger ___ case your battery dies." (احتياطًا)', ['in', 'in.'], 'in case + جملة = احتياطًا لو.')
    ]
  });

  /* ============================================================
     ٦) مهارات الكتابة: المتحيّز · المحايد · التحوّط + الإقناع
     ============================================================ */
  add({
    id: 'w1', n: 6, level: 'B2', kind: 'lesson',
    topic: 'الكتابة: المتحيّز والتحوّط',
    title: 'مهارات الكتابة ١: المتحيّز · المحايد · لغة التحوّط + الكتابة الإقناعية',
    en: 'Biased vs Neutral & Hedged Language + Persuasive Writing',
    keywords: 'biased neutral hedging persuasive rhetorical question intensifier absolute words',
    sections: [
      {
        h: 'المتحيّز · المحايد · المتحوّط',
        ar: 'الكتابة المتحيّزة بتقول للقارئ يحس إيه قبل ما تديه حقيقة، وبتحوّل الرأي الشخصي لحقيقة مطلقة. علامتها: all، everyone، never، always، nobody، completely، ومبالغات من غير دليل.\n\nالكتابة المحايدة بتعرض المعلومة بعدل ومن غير تحميل عاطفي، وبتقول مين قال إيه: according to، officials said، the report states.\n\nولغة التحوّط (hedging) بتقلل الجزم: may، might، could، suggests، appears، tends to، probably، some، a number of. مش معناها إنك ضعيف — معناها إنك أمين مع حدود الدليل.',
        box: 'all / everyone / never / always ⇒ متحيّز · some / may / suggests / appears ⇒ متحوّط',
        table: { head: ['النوع', 'علاماته', 'مثال'], rows: [
          ['متحيّز', 'all, everyone, never, always, completely', 'Everyone knows this app ruins sleep.'],
          ['محايد', 'according to, officials said, the data shows', 'According to the survey, half of the students sleep late.'],
          ['متحوّط', 'may, might, could, suggests, tends to, some', 'The survey suggests that some students may sleep less.'],
          ['مطلق', 'always, never, no excuses', 'Sleep always decides your marks.']
        ] },
        ex: [
          ['Biased: Social media destroys confidence.', 'متحيّز: السوشيال ميديا بتدمر الثقة.'],
          ['Hedged: Research suggests that heavy use may affect some teenagers’ confidence.', 'متحوّط: البحث بيشير إن الاستخدام الكتير ممكن يأثر على ثقة بعض المراهقين.']
        ],
        trap: 'لغة التحوّط مش بديل عن الدليل. لو مفيش دليل أصلًا، may مش هتنقذ الجملة — هتفضل رأي بلا سند.'
      },
      {
        h: 'إزاي تحوّل جملة متحيّزة',
        ar: 'ثلاث خطوات بالترتيب: (١) شيل كلمات التعميم (all, everyone, never). (٢) حدد مين قال أو عمل (according to, a study found). (٣) خفف الحكم بكلمة تحوّط (may, could, tends to).\n\nالنتيجة جملة أطول شوية، بس مابتقعش في امتحان ولا في نقاش، لأنها بتقول بالظبط قد إيه الدليل بيسمح.',
        box: 'شيل التعميم ← حدد المصدر ← خفف الحكم',
        table: { head: ['متحيّز', 'متحوّط'], rows: [
          ['Social media makes all teenagers aggressive.', 'Some research suggests that certain kinds of content may influence aggressive behaviour.'],
          ['Exercise is essential for everyone.', 'Many studies suggest that regular exercise plays a role in staying healthy.'],
          ['Phones destroy students’ focus completely.', 'Heavy phone use appears to affect some students’ focus.'],
          ['Nobody reads books anymore.', 'Fewer students report reading for pleasure, according to one survey.']
        ] },
        ex: [
          ['Biased: This decision is stupid.', 'متحيّز: القرار ده غبي.'],
          ['Neutral: Some teachers opposed the decision; the school has not commented.', 'محايد: بعض المدرسين اعترضوا على القرار؛ والمدرسة ماعلقتش.']
        ],
        trap: 'لو شلت التعميم وحطيت may وبس، الجملة بتبقى متحوّطة بس مش محايدة. المحايدة محتاجة مصدر أو رقم.'
      },
      {
        h: 'الكتابة الإقناعية وأدواتها',
        ar: 'الكتابة الإقناعية هدفها تخلي القارئ يوافقك أو يعمل حاجة. وأقوى أدواتها اللي بتضيف قوة عاطفية من غير دليل: السؤال البلاغي، وألفاظ التوكيد (intensifiers).\n\nالسؤال البلاغي مابيطلبش إجابة، ووظيفته يدفع القارئ للناحية اللي أنت عايزها. وألفاظ التوكيد بتكبّر الادعاء من غير ما تثبته. الاتنين مشروعين في المقال الرأي، ومرفوضين في التقرير الأكاديمي.',
        box: 'رأي: rhetorical question + intensifier · تقرير: بيانات + مصدر + تحوّط',
        table: { head: ['الأداة', 'أمثلة', 'الأثر'], rows: [
          ['سؤال بلاغي', 'Do I really need this? / Who would accept that?', 'يدفع القارئ يوافق من غير دليل'],
          ['توكيد', 'extremely, absolutely, completely, totally', 'يكبّر الادعاء من غير إثبات'],
          ['أمر مباشر', 'Stop scrolling and look up.', 'يطلب فعل واضح'],
          ['تكرار', 'again and again, day after day', 'يثبت الفكرة بالإيقاع']
        ] },
        ex: [
          ['Is it fair that one photo decides how someone feels all week?', 'هل من العدل إن صورة واحدة تحدد إحساس حد أسبوع كامل؟'],
          ['This is absolutely the worst advice I have read this year.', 'ده أكيد أسوأ نصيحة قريتها السنة دي.']
        ],
        trap: 'في سؤال «حدد أسلوب الكاتب وأثره»، الإجابة مش «سؤال» ولا «توكيد» — لازم تقول الأثر: بيضغط على القارئ يوافق من غير دليل.'
      }
    ],
    qs: [
      Q('"Everyone knows social media is dangerous." This sentence is ___.', ['hedged', 'neutral', 'biased', 'analytical'], 2, 'everyone + حكم قاطع من غير دليل ⇒ متحيّز.'),
      Q('"Research suggests that some users may sleep less." This sentence is ___.', ['biased', 'hedged', 'absolute', 'persuasive'], 1, 'suggests + some + may ⇒ لغة تحوّط.'),
      Q('Which word is a hedging word?', ['always', 'never', 'might', 'everyone'], 2, 'might من أدوات التحوّط؛ الباقي كلمات جزم.'),
      Q('Which word is an absolute word?', ['some', 'may', 'never', 'suggests'], 2, 'never من ألفاظ الجزم.'),
      Q('The main purpose of a rhetorical question is to ___.', ['get information', 'push the reader to agree', 'end a paragraph', 'give evidence'], 1, 'السؤال البلاغي مابيطلبش إجابة، بيدفع القارئ للناحية اللي الكاتب عايزها.'),
      Q('Which sentence is the best neutral version of "Phones destroy focus"?', ['Phones always destroy focus.', 'Phones may destroy focus.', 'Heavy phone use appears to affect some students’ focus, a survey found.', 'Nobody can focus anymore.'], 2, 'محايد = مصدر + تحديد + تحوّط.'),
      Q('"This is absolutely the worst decision ever." The word absolutely is ___.', ['a hedge', 'an intensifier', 'a source', 'a connector'], 1, 'absolutely من ألفاظ التوكيد (intensifiers).'),
      Q('In an academic report, the safest choice is ___.', ['absolute words', 'rhetorical questions', 'hedged claims with sources', 'commands'], 2, 'التقرير محتاج تحوّط + مصدر.'),
      Q('"Many studies suggest that regular exercise plays a role in staying healthy." This is ___.', ['biased', 'hedged and sourced', 'a rhetorical question', 'an absolute claim'], 1, 'suggest + many studies ⇒ تحوّط مع مصدر.'),
      Q('Which change turns a biased sentence into a hedged one?', ['Add "always"', 'Add "some" and "may"', 'Remove the verb', 'Add an exclamation mark'], 1, 'some + may بيقللوا الجزم.'),
      Q('"Who would accept this?" is used to ___.', ['ask for a real answer', 'make the reader think and agree', 'introduce evidence', 'soften a claim'], 1, 'سؤال بلاغي: يحرّك رأي القارئ.'),
      T('Rewrite without the absolute word: "Social media destroys teenagers’ confidence." (استخدم may)', ['social media may affect teenagers’ confidence', 'social media may affect teenagers’ confidence.', 'social media may affect teenagers confidence', 'social media may affect teenagers confidence.'], 'شيل destroys القاطعة واستخدم may + فعل أهدأ.'),
      T('What do we call words like may, might and could in writing?', ['hedging', 'hedging words', 'hedges', 'hedging language'], 'أدوات/لغة التحوّط = hedging.'),
      T('Name one signal word of biased language.', ['all', 'everyone', 'never', 'always', 'nobody'], 'أي كلمة تعميم أو جزم تعتبر علامة تحيّز.')
    ]
  });

  /* ============================================================
     ٧) الفقرة التحليلية
     ============================================================ */
  add({
    id: 'w2', n: 7, level: 'B2', kind: 'lesson',
    topic: 'الفقرة التحليلية',
    title: 'مهارات الكتابة ٢: الفقرة التحليلية — ادعاء ← سبب ← دليل ← تفسير ← خاتمة',
    en: 'The Analytical Paragraph',
    keywords: 'analytical paragraph claim reason evidence explanation conclusion topic sentence',
    sections: [
      {
        h: 'الخمس جمل بالترتيب',
        ar: 'الفقرة التحليلية خمس جمل، كل واحدة ليها شغلانة محددة. الترتيب مش شكل — ده اللي بيخلي القارئ يقتنع: تقول موقفك، تقول ليه، تجيب دليل، تفسّر الدليل، وتقفل.\n\nأي جملة زيادة بتحصل على السؤال مباشرة بتتكسر الفقرة، وأي جملة ناقصة بتسيب ثغرة في الحجة.',
        box: '١ ادعاء ← ٢ سبب ← ٣ دليل ← ٤ تفسير ← ٥ خاتمة',
        table: { head: ['الجملة', 'شغلانتها', 'بدايتها المعتادة'], rows: [
          ['١ الادعاء (topic sentence)', 'بتجاوب على السؤال بموقف واضح', 'I believe that … / … is more important than …'],
          ['٢ السبب', 'بتشرح ليه موقفك صح', 'This is because … / The main reason is that …'],
          ['٣ الدليل', 'بتجيب حقيقة أو مثال أو معلومة من النص', 'According to the text, … / For example, …'],
          ['٤ التفسير', 'بتربط الدليل بالادعاء', 'This shows that … / This means that …'],
          ['٥ الخاتمة', 'بتعيد الفكرة بصيغة أقوى', 'Therefore, … / For this reason, …']
        ] },
        ex: [
          ['Physical activity affects well-being more than diet does.', 'النشاط البدني بيأثر على العافية أكتر من النظام الغذائي.'],
          ['This is because movement releases chemicals that reduce stress.', 'ده لأن الحركة بتفرز مواد كيميائية بتقلل الضغط.']
        ],
        trap: 'الدليل من غير تفسير = معلومة معلقة. الجملة الرابعة هي اللي بتحوّل الدليل لحجة.'
      },
      {
        h: 'مثال فقرة كاملة (خمس جمل)',
        ar: 'السؤال كان: هل السوشيال ميديا هي السبب الرئيسي في تراجع صورة الذات عند المراهقين؟\n\nالفقرة تحت بتطبّق الترتيب حرفيًا: كل جملة بلون شغلانتها، والخاتمة بتقفل الحجة من غير كلام جديد.',
        box: 'سؤال ← ادعاء ← سبب ← دليل ← تفسير ← خاتمة',
        table: { head: ['الجملة', 'النص'], rows: [
          ['١ ادعاء', 'Social media is not the only cause of a poor self-image, but it makes it worse.'],
          ['٢ سبب', 'This is because a feed shows only the best moments of other people’s lives.'],
          ['٣ دليل', 'According to one survey, teenagers who compare themselves with influencers report lower self-esteem.'],
          ['٤ تفسير', 'This shows that the problem is not the screen itself but the comparison it invites.'],
          ['٥ خاتمة', 'Therefore, teaching media literacy matters more than banning apps.']
        ] },
        ex: [
          ['Therefore, teaching media literacy matters more than banning apps.', 'لذلك، تعليم الوعي الإعلامي أهم من حظر التطبيقات.'],
          ['This shows that the problem is the comparison, not the screen.', 'ده بيوضح إن المشكلة هي المقارنة، مش الشاشة.']
        ],
        trap: 'الخاتمة مش مكان لفكرة جديدة. لو ضفت فكرة جديدة في الجملة الخامسة، الفقرة بتبقى ناقصة سطر.'
      },
      {
        h: 'قائمة المراجعة قبل التسليم',
        ar: 'قبل ما تسلّم، اسأل نفسك خمس أسئلة بالترتيب: هل الجملة الأولى بتجاوب على السؤال فعلًا؟ هل الجملة التانية بتقول «ليه»؟ هل الجملة التالتة فيها حقيقة أو مثال من النص؟ هل الجملة الرابعة بتربط الدليل بالادعاء؟ هل الخاتمة بتقفل من غير فكرة جديدة؟\n\nوبعد كده راجع اللغة: مفيش كلمة تعميم من غير دليل، وفي مصدر للدليل، والضمائر كلها بترجع على اسم واضح.',
        box: 'ادعاء؟ سبب؟ دليل؟ تفسير؟ خاتمة؟ — خمس إجابات آه',
        table: { head: ['الغلطة', 'إصلاحها'], rows: [
          ['دليل بدون تفسير', 'زود This shows that …'],
          ['ادعاء بدون دليل', 'زود According to / For example'],
          ['خاتمة بتكرر الادعاء حرفيًا', 'أعد صياغته بكلمة أقوى (Therefore, …)'],
          ['تعميم (everyone / never)', 'استبدله بـsome / many / tends to'],
          ['جملة سادسة زايدة', 'شيلها أو ادمجها في التفسير']
        ] },
        ex: [
          ['A six-sentence paragraph loses marks for the extra sentence.', 'الفقرة بست جمل بتخسر درجات بسبب الجملة الزيادة.'],
          ['Every sentence must have a job, or it goes.', 'كل جملة لازم يكون ليها شغلانة، وإلا تتشال.']
        ],
        trap: 'السؤال بيطلب «paragraph of five sentences» — ست جمل بتتحسب غلط حتى لو الكلام حلو.'
      }
    ],
    qs: [
      Q('The first sentence of an analytical paragraph should ___.', ['give evidence', 'state a clear claim', 'repeat the question', 'add a new idea'], 1, 'الجملة الأولى ادعاء واضح بيجاوب على السؤال.'),
      Q('The second sentence should ___.', ['explain why the claim is right', 'quote the text', 'end the paragraph', 'give an example only'], 0, 'التانية سبب: ليه ادعائك صح.'),
      Q('The third sentence should ___.', ['restate the claim', 'give evidence from the text or an example', 'soften the claim', 'ask a question'], 1, 'التالتة دليل: حقيقة أو مثال.'),
      Q('The fourth sentence should ___.', ['link the evidence to the claim', 'introduce a new topic', 'repeat the evidence', 'end with a question'], 0, 'الرابعة تفسير: بتربط الدليل بالادعاء.'),
      Q('The concluding sentence should ___.', ['add new evidence', 'restate the main idea and strengthen it', 'ask the reader a question', 'list all the examples'], 1, 'الخاتمة بتعيد الفكرة وتقويها من غير جديد.'),
      Q('Which is the best evidence sentence?', ['Everyone knows screens are bad.', 'According to one survey, 60% of students sleep less than six hours.', 'I think sleep is important.', 'Therefore, we should sleep more.'], 1, 'الدليل لازم يكون حقيقة أو رقم أو مصدر، مش رأي.'),
      Q('Which is the best explanation sentence?', ['This shows that the problem is comparison, not the screen.', 'For example, my cousin uses her phone a lot.', 'In conclusion, I agree.', 'Social media is bad.'], 0, 'التفسير بيربط الدليل بالادعاء بكلمة زي This shows that.'),
      Q('A paragraph with six sentences in a five-sentence task ___.', ['gets extra marks', 'loses marks', 'is required', 'is neutral'], 1, 'الزيادة بتتحسب غلط في السؤال المحدد.'),
      Q('Which connector belongs to the concluding sentence?', ['According to', 'This is because', 'Therefore', 'For example'], 2, 'Therefore للخاتمة.'),
      Q('Which connector belongs to the evidence sentence?', ['Therefore', 'According to', 'This shows that', 'In my opinion'], 1, 'According to + مصدر للدليل.'),
      Q('"Everyone knows exercise is essential." In an analytical paragraph this is ___.', ['good evidence', 'a biased claim with no source', 'an explanation', 'a conclusion'], 1, 'everyone + من غير مصدر = ادعاء متحيّز.'),
      T('Which sentence number links the evidence to the claim? (رقم)', ['4', 'four', '٤'], 'الجملة الرابعة هي التفسير.'),
      T('Which sentence number states the claim? (رقم)', ['1', 'one', '١'], 'الجملة الأولى هي الادعاء.'),
      T('Complete the connector: "___ to the text, physical activity releases endorphins."', ['according', 'according.'], 'According to + مصدر.')
    ]
  });

  /* ============================================================
     ٨) امتحان الوحدة — بيتجمّع بالعنوان (topic) من المحطات
     ============================================================ */
  var EXAM_SRC = [
    { topic: 'ضمائر الوصل', take: 4 },
    { topic: 'حذف ضمير الوصل', take: 3 },
    { topic: 'شبه الجمل', take: 3 },
    { topic: 'الشرط', take: 4 },
    { topic: 'بدائل الشرط', take: 3 },
    { topic: 'الكتابة: المتحيّز والتحوّط', take: 4 },
    { topic: 'الفقرة التحليلية', take: 4 }
  ];

  function byTopic(t) {
    var out = [];
    for (var i = 0; i < S.length; i++) if (S[i].topic === t) out = out.concat(S[i].qs || []);
    return out;
  }
  /* سحب ثابت (مش عشوائي): كل قد إيه سؤال ناخد واحد، فالناتج نفسه كل مرة
     ومابيتأثرش بترتيب المصفوفة — التلقّط بالعنوان مش بالفهرس */
  function pick(list, take) {
    if (list.length <= take) return list.slice();
    var step = Math.floor(list.length / take), out = [];
    for (var i = 0; i < list.length && out.length < take; i += step) out.push(list[i]);
    return out;
  }

  var examQs = [];
  for (var e = 0; e < EXAM_SRC.length; e++) {
    var src = EXAM_SRC[e];
    examQs = examQs.concat(pick(byTopic(src.topic), src.take));
  }

  add({
    id: 'ex1', n: 8, level: 'B2', kind: 'exam',
    topic: 'امتحان الوحدة',
    title: 'امتحان الوحدة الأولى',
    en: 'Unit 1 Exam',
    keywords: 'exam unit 1 test revision',
    src: EXAM_SRC,
    sections: [{
      h: 'قبل ما تبدأ',
      ar: 'الامتحان ده بيجمّع أسئلة من محطات الوحدة كلها: ضمائر الوصل وحذفها، شبه الجمل، الشرط وبدائله، والكتابة. كل سؤال بيقولك صح ولا غلط وليه، حتى لو جاوبت غلط.\n\nالنجاح من ٧٠٪. ولو غلطت في سؤال، ارجع للمحطة اللي جواه الشرح — كل سؤال مربوط بموضوعه.',
      box: 'كل سؤال ← محطته ← الشرح الكامل',
      table: { head: ['القسم', 'عدد الأسئلة'], rows: [] },
      ex: [
        ['Each question in this exam comes from a station you already studied.', 'كل سؤال في الامتحان ده جاي من محطة أنت درستها بالفعل.'],
        ['A wrong answer tells you which station to open again.', 'الإجابة الغلط بتقولك تفتح أنهي محطة تاني.']
      ],
      trap: 'الامتحان مش اختبار حظ: لو جاوبت غلط، السبب مكتوب تحت السؤال على طول، وارجع للمحطة قبل ما تكمل.'
    }],
    qs: examQs
  });

  /* جدول أقسام الامتحان بيتحسب من الأسئلة نفسها */
  (function () {
    var rows = [], total = 0;
    for (var i = 0; i < EXAM_SRC.length; i++) {
      var n = pick(byTopic(EXAM_SRC[i].topic), EXAM_SRC[i].take).length;
      total += n;
      rows.push([EXAM_SRC[i].topic, String(n)]);
    }
    rows.push(['الإجمالي', String(total)]);
    S[S.length - 1].sections[0].table.rows = rows;
  })();

  return {
    meta: {
      title: 'الوحدة الأولى — تانية بكالوريا',
      en: 'Unit 1 · Living well in a complex world',
      level: 'B1–B2',
      count: S.length,
      note: 'حزمة الوحدة الأولى: ضمائر الوصل وحذفها واختزالها، شبه الجمل، الشرط وبدائله، ومهارات الكتابة (المتحيّز/المحايد/التحوّط، الإقناع، الفقرة التحليلية) + امتحان على الوحدة.'
    },
    stations: S
  };
})();
