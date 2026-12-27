/* ============================================================
   VoltHub — حزمة ٢٧ ديسمبر ٢٠٢٦ · مجال «الفرنسية» (الصف الأول الثانوي · الوحدات ١-٤)
   ------------------------------------------------------------
   الملف ده بيعمل تلات حاجات بس:
     ١) بيضيف مجال جديد id:'french' في D.fields (بمساره وخطواته).
     ٢) بيضيف خطوة في مجال «اللغات» بتوصّل ليه (زي الإنجليزي والألماني والإسباني).
     ٣) بيحط D.langTabs.french.meta عشان js/langlab.js يعرف إن اللغة كودها 'fr'
        ويلاقي حزمة المحتوى في data/langpack-2026-12-27-fr-lab.js.
   المحتوى نفسه (كلمات · جمل · جرامر · نطق · ملاحق) في الملف التاني.
   كل الكلام هنا مكتوب عندنا في VoltHub — مش منقول من أي ملزمة أو كتاب.
   لو الملف اتحمّل مرتين، مفيش حاجة بتتكرر.
   ============================================================ */
(function () {
  'use strict';

  var D = window.VOLTHUB_DATA;
  if (!D || !D.fields) return;

  D.langTabs = D.langTabs || {};
  D.langTabs.french = D.langTabs.french || {
    meta: {
      code: 'fr',
      name: 'الفرنسية',
      nameEn: 'French',
      stageNote: 'التابات دي مكمّلة لمسار الوحدات: نفس المواضيع، بس بكروت وجمل وتمارين وأصوات.'
    }
  };

  /* لو المجال موجود خلاص، اخرج (بعد ما ظبطنا الـmeta) */
  for (var i = 0; i < D.fields.length; i++) {
    if (D.fields[i] && D.fields[i].id === 'french') return;
  }

  /* ---------- خطوات الوحدة: بنية واحدة متكررة ---------- */
  function unitSteps(n, comm, grammar, vocab, sounds, exs, summary) {
    return [
      { title: 'التواصل: ' + comm[0], desc: comm[1], time: 'يومين', explain: { lines: comm[2] } },
      { title: 'القواعد: ' + grammar[0], desc: grammar[1], time: '٣ أيام', explain: { lines: grammar[2] } },
      { title: 'كلمات الوحدة ' + n, desc: vocab[0], time: 'يومين', explain: { lines: vocab[1] } },
      { title: 'الأصوات والنطق: ' + sounds[0], desc: sounds[1], time: 'يوم', explain: { lines: sounds[2] } },
      { title: 'تمارين الوحدة ' + n + ' (بالإجابات)', desc: exs[0], time: 'يومين', explain: { lines: exs[1] } },
      { title: 'خلاصة الوحدة ' + n + ' في ٦ نقاط', desc: summary[0], time: 'ربع ساعة', explain: { lines: summary[1] } }
    ];
  }

  var FIELD = {
    id: 'french',
    name: 'الفرنسية',
    en: 'French — Unité 1–4 (1AS)',
    icon: 'globe',
    tagline: 'الفرنساوي من الصفر لحد آخر الوحدة الرابعة: تحيات وتقديم نفسك، المدرسة والهوايات، الليسيه والساعة، والعيلة والرياضة — بجرامر مشروح بالعربي وكروت كلمات وتمارين بإجاباتها.',
    level: 'من الصفر — مستوى A1 (الصف الأول الثانوي)',
    duration: '٤ وحدات · ٦ مراحل · ٣١ خطوة',
    tools: ['datetime', 'percentage', 'calculator'],
    templates: ['study-plan', 'weekly-report', 'context-doc'],
    outline: ['قبل ما تبدأ', 'الوحدة ١', 'الوحدة ٢', 'الوحدة ٣', 'الوحدة ٤', 'المراجعة والامتحان'],
    phases: [
      { title: 'قبل ما تبدأ', note: 'الفرنساوي بيكسب اللي بيتكلمه بصوت عالي من أول أسبوع. الحروف مش بتتنطق زي ما بتتكتب، فالنطق بيتعلم بالودن مش بالعين.', steps: [
        { title: 'إزاي المسار ده شغال', desc: 'كل وحدة فيها ٦ خطوات: التواصل، القواعد، الكلمات، الأصوات، تمارين، وخلاصة. الشرح الكامل للقواعد في تاب «جرامر»، الكلمات في تاب «كلمات»، النطق في تاب «شادوينج»، والجداول والمسرد والامتحان في تاب «ملاحق».', time: '٥ دقايق', explain: { lines: [
          'الوحدة = ٦ خطوات قصيرة، مش درس طويل. خلّص خطوة، وبعدها ارجع للتاب اللي بيخصها وطبّق.',
          'القاعدة بتتحفظ من المثال: كل قاعدة في تاب الجرامر ليها معادلة (مثبت · منفي · سؤال) وغلطة شائعة وتمرين سريع.',
          'الكلمة مش بتتحفظ لوحدها: كل كارت فيه نطق بالعربي + معنى + جملة مثال + ملاحظة عن أشهر غلط.',
          'الصوت بيتظبط بالترديد: افتح تاب «شادوينج» واسمع السطر وكرّره بصوت عالي ٣ مرات.',
          'الملاحق هي اللي بترجع لها ليلة الامتحان: جداول التصريف، الأرقام، المسرد، والاختبار الشامل.'
        ] } },
        { title: 'النطق من أول يوم: ٥ حاجات بس', desc: 'الحروف اللي بتتكتب ومبتتنطقش، والحركات، والـ h الصامتة، والوصل، ونغمة السؤال. لو ظبطت الخمسة دول بدري، هتقرا أي كلمة جديدة صح.', time: 'يومين', explain: { lines: [
          'آخر حرف في الكلمة غالبًا صامت: petit (بْتي) · grand (جْخان) · vous (ڤو).',
          'الحركات هي اللي بتحدد الصوت: é = إيه مقفولة (café) · è و ê = إيه مفتوحة (père · fête) · ç = س (ça).',
          'الـ h مبتتنطقش خالص: heure · hôtel · histoire. عشان كده بنقول l\'heure مش la heure.',
          'الوصل (liaison): الـ s بتتنطق زاي لما الكلمة اللي بعدها تبدأ بمتحرك: les amis = ليزامي.',
          'السؤال نغمته بتعلى في الآخر، والتعجب بينزل بسرعة. مش محتاج تغيّر الكلمات عشان تسأل.'
        ] } },
        { title: 'خطة ٤ أسابيع للوحدات الأربعة', desc: 'أسبوع لكل وحدة: ٥ أيام شرح وكروت، ويوم تمارين، ويوم مراجعة بالخلاصة. ٣٠ دقيقة في اليوم كفاية لو مش بتقطع.', time: '٤ أسابيع', explain: { lines: [
          'اليوم ١-٢: خطوتَي التواصل والقواعد + كروت تاب الجرامر.',
          'اليوم ٣-٤: كلمات الوحدة (١٠ كروت في اليوم مش ٤٠ مرة واحدة).',
          'اليوم ٥: الأصوات + الشادوينج، وسجّل نفسك بتقرا ٥ جمل.',
          'اليوم ٦: تمارين الوحدة، وصحّح من الإجابات واكتب غلطاتك في ورقة.',
          'اليوم ٧: الخلاصة في ٦ نقاط + أعد التمارين اللي غلطت فيها بس.'
        ] } }
      ] },

      { title: 'الوحدة ١ · أهلاً! التحيات والتعريف بالنفس', note: 'الوحدة دي بتخليك تعرّف بنفسك وتسأل غيرك: الاسم، السن، السكن، والصف. وأدوات النكرة والمعرفة هي مفتاح أي جملة فيها اسم.', steps: unitSteps(1,
        ['تحيّي وتعرّف بنفسك وتعرّف غيرك',
         'الهدف: تخرج من الوحدة وأنت تعرف تعمل ٤ حاجات من غير ما تفكر: تحيّي، تقول اسمك وسنك وسكنك، تسأل حد تاني نفس الحاجات، وتودّع. التدريب: اكتب تعريفك في ٥ جمل واتكلمه بصوت عالي كل يوم مرة.',
         ['التحية بتتغير حسب الوقت: bonjour في الصبح والنهار، bonsoir بعد المغرب. وبين أصحابك: salut.',
          'التعريف بالنفس ترتيبه ثابت: الاسم، بعدين السن، بعدين السكن، بعدين الصف.',
          'السؤال عن الاسم ليه طريقتين: Comment tu t\'appelles ? (بين أصحابك) و Quel est ton nom ? (أكتر رسمية).',
          'مثال تعريف كامل: Bonjour, je m\'appelle Amr, j\'ai quinze ans et j\'habite à Damanhur.',
          'الوداع: au revoir (رسمي) · à bientôt (قريب) · salut (بين أصحابك).',
          'غلطة شائعة: تقول Je suis Amr لوحدها. الصح في التعريف Je m\'appelle Amr، والـ Je suis بتيجي مع الصفة أو المهنة أو الجنسية.']
        ],
        ['أدوات النكرة والمعرفة، l\' قبل المتحرك، وc\'est / ce sont',
         'أي اسم فرنساوي لازم قبله أداة. أدوات النكرة (un · une · des) للحاجة غير المعروفة، وأدوات المعرفة (le · la · l\' · les) للحاجة المعروفة. والقاعدة اللي بتنسى أكتر: l\' بتحل محل le وla قبل أي كلمة تبدأ بمتحرك أو h صامتة.',
         ['un + مذكر: un livre · une + مؤنث: une table · des + جمع: des livres.',
          'le + مذكر: le livre · la + مؤنث: la table · l\' + متحرك: l\'école · l\'homme · les + جمع: les livres.',
          'c\'est + مفرد: C\'est un stylo. · ce sont + جمع: Ce sont des stylos.',
          'voici = ها هو قريب منك · voilà = ها هو أبعد. الاتنين بياخدوا اسم بعدهم مباشرة.',
          'السؤال: Qui est-ce ? (عن شخص) · Qu\'est-ce que c\'est ? (عن حاجة).',
          'غلطة شائعة: la école. الصح l\'école، لأن الـ é متحرك.']
        ],
        ['أفراد، صفات شخصية، ألوان، وأرقام ٠-٥٠',
         'الوحدة فيها ٤ مجموعات كلمات. الأهم فيها الأفراد والصفات، لأنهم بيرجعوا في كل وحدة بعدها (العيلة، الوصف، الرياضة). افتح تاب «كلمات» وامشي مجموعة مجموعة.',
         ['الأفراد: copain · amie · voisin · camarade · cybercopain — كل واحدة ليها مؤنث بحرف -e أو شكل خاص.',
          'الانتماء بـ de: le livre de mon ami · la sœur de Leila. وde + le = du، وde + les = des.',
          'الصفات بتتطابق مع الاسم: مذكر + -e = مؤنث (grand → grande) · -eux → -euse · الصفات المنتهية بـ e زي sympa وtimide مبتتغيرش.',
          'الألوان: rouge · bleu · vert · jaune · noir · blanc · gris · orange · rose · marron.',
          'الأرقام ٠-٢٠ حفظ، وبعدها العشرات: vingt · trente · quarante · cinquante. و٢١ و٣١ و٤١ و٥١ بس اللي فيهم «et»: vingt et un.',
          'غلطة شائعة: نطق ٢١ «ڤانت-أون» من غير et، أو إضافة et في ٢٢ (اللي هي vingt-deux).']
        ],
        ['الحروف الـ٢٦، الحركات، والمتحرك والساكن',
         'الحروف الفرنسية أسماءها مختلفة عن الإنجليزي، والحركات (é · è · ê · ç) بتغيّر الصوت. الحاجات دي بتتحفظ بالترديد: افتح تاب «شادوينج» وكرّر كل سطر.',
         ['اسم الحرف في الفرنساوي مش زي الإنجليزي: g اسمها «چيه»، j اسمها «چي»، r اسمها «إغ»، u اسمها «أُو».',
          'الحركات: é = إيه مقفولة (café) · è و ê = إيه مفتوحة (père · fête) · ç = س عادية قبل a وo وu (ça · garçon).',
          'حرف e في آخر الكلمة غالبًا صامت: petite = بْتيت (٣ مقاطع مش ٤).',
          'الحروف اللي بتتلخبط: u (بتضم الشفايف) وou (زي «و» عادية) — tu وtout مش نفس النطق.',
          'اقرا كل حرف بصوته في كلمة حقيقية مش لوحده: b في bonjour، وp في petit.']
        ],
        ['٦ تمارين على الوحدة ١',
         'التمارين دي مكتوبة عندنا، مش منقولة. حلّها في ورقة، وبعدين افتح تاب «ملاحق» ← «تمارين الوحدات» تشوف الإجابة. لو غلطت، اكتب الغلطة ٣ مرات.',
         ['١) حط الأداة الصح: ___ livre · ___ table · ___ école · ___ amis.',
          '٢) حوّل للنفي: J\'ai un frère. ← ...',
          '٣) رتّب: m\'appelle / je / Amr / et / j\'ai / quinze ans.',
          '٤) اختار: (C\'est / Ce sont) des cahiers · (C\'est / Ce sont) une règle.',
          '٥) اكتب سؤالين: واحد عن الاسم وواحد عن السن.',
          '٦) عرّف بنفسك في ٥ جمل (اسم · سن · سكن · صف · هواية).']
        ],
        ['الخلاصة في ٦ نقاط',
         'النقاط دي هي اللي ترجع لها قبل أي امتحان. لو عرفت تقولها من غير ما تبص، الوحدة خلصت.',
         ['١) كل اسم لازم أداة: un · une · des للنكرة، وle · la · l\' · les للمعرفة.',
          '٢) l\' بتحل محل le وla قبل متحرك أو h صامتة (l\'école · l\'homme).',
          '٣) c\'est للمفرد وce sont للجمع، وvoici/voilà بياخدوا اسم بعدهم مباشرة.',
          '٤) être للصفة والجنسية، وs\'appeler للاسم: je m\'appelle … مش je suis …',
          '٥) السؤال عن الاسم بطريقتين: Comment tu t\'appelles ? · Quel est ton nom ?',
          '٦) الصفة بتتطابق: grand → grande، وheureux → heureuse، والصفات المنتهية بـ e مبتتغيرش.']
        ]
      ) },

      { title: 'الوحدة ٢ · المدرسة والهوايات', note: 'هنا بتبدأ تتكلم عن نفسك أكتر: سنك وتاريخ ميلادك، مواعيدك، واللي بتحبه واللي مش بتحبه.', steps: unitSteps(2,
        ['أسمّي وأوصف، أسأل عن السن وتاريخ الميلاد، وأعبّر عن ذوقي',
         'الهدف: تقول سنك وتاريخ ميلادك، تسأل حد عن سنه، وتقول بتحب إيه وبتحب إيه — وكل ده بأفعال صح. التدريب: اكتب ٥ جمل عن ذوقك في الفن والرياضة.',
         ['السن في الفرنساوي بيتقال بفعل avoir مش être: j\'ai quinze ans — مش je suis quinze ans.',
          'تاريخ الميلاد: Je suis né le 5 novembre (ولد) · Je suis née le … (بنت).',
          'السؤال عن السن: Quel âge tu as ? · والسؤال عن الميلاد: C\'est quand ton anniversaire ?',
          'الذوق بأربع درجات: j\'adore (بعشق) · j\'aime (بحب) · je n\'aime pas (مش بحب) · je déteste (بكره).',
          'الذوق بيتقال على فعل أو اسم: J\'aime regarder des films · J\'aime le cinéma.',
          'غلطة شائعة: je suis 15 ans. دي أشهر غلطة في الوحدة، والصح j\'ai 15 ans.']
        ],
        ['avoir والسن، أفعال -er، والنفي ne … pas',
         'الوحدة دي فيها أهم فعلين في الفرنساوي: avoir (للملكية والسن) والأفعال المنتظمة اللي بتخلص بـ -er. والنفي بيحيط بالفعل: ne قبل الفعل وpas بعده.',
         ['avoir: j\'ai · tu as · il a · nous avons · vous avez · ils ont.',
          'السن والملكية بـ avoir: j\'ai quinze ans · j\'ai un frère · j\'ai un stylo.',
          'أفعال -er على نموذج aimer: j\'aime · tu aimes · il aime · nous aimons · vous aimez · ils aiment.',
          'أفعال زيها: parler · regarder · dessiner · chanter · jouer · habiter · collectionner · surfer.',
          'شواذ بسيطة: manger → nous mangeons (بنحافظ على الـ e) · acheter → j\'achète · préférer → je préfère.',
          'النفي: je ne regarde pas · وقبل متحرك أو h: je n\'aime pas · il n\'habite pas ici.',
          'بعد النفي un/une/des بتبقى de (أو d\' قبل متحرك): J\'ai un chat ← Je n\'ai pas de chat.']
        ],
        ['أدوات مدرسية، شهور، أرقام ٥٠-١٠٠، هوايات، وذوق',
         'الوحدة فيها ٤ مجموعات كبيرة: أدوات المدرسة، الشهور، الأرقام من ٥٠ لـ١٠٠، والهوايات والفنون. الهوايات هي اللي هتستخدمها في التعبير عن الذوق.',
         ['أدوات المدرسة كلها بأدواتها: un stylo · une gomme · un cahier · des ciseaux. احفظ الأداة مع الكلمة.',
          'الشهور: janvier · février · mars · avril · mai · juin · juillet · août · septembre · octobre · novembre · décembre.',
          'قبل الشهر بنقول en: en janvier · en septembre. ومش بنكتب الشهر بحرف كبير في وسط الجملة.',
          'الأرقام ٥٠-١٠٠: cinquante · soixante · soixante-dix · quatre-vingts · quatre-vingt-dix · cent.',
          'الهوايات: la musique · le cinéma · la BD · les jeux vidéo · la danse · la littérature · le tennis · la peinture · le dessin · le théâtre · la natation.',
          'الذوق: j\'adore · j\'aime · je n\'aime pas · je déteste — والفرق بينهم في الشدة مش في المعنى بس.']
        ],
        ['الوصل (la liaison) ونغمة السؤال',
         'الوصل هو إن حرف ساكن في آخر كلمة بيتنطق لأنه وراه كلمة بتبدأ بمتحرك. ده اللي بيخلي الفرنساوي يبان سريع ومتصل. وفي الوحدة دي كمان نغمة السؤال والتعجب.',
         ['الوصل بـ s: les amis = ليزامي · vous avez = ڤوزاڤيه · ils ont = إيلزون.',
          'الوصل بـ n: un homme = أنوم · mon ami = مونامي.',
          'الوصل بـ t: c\'est un = سيتان · il est à la maison = إيلِتالاميزون.',
          'مفيش وصل بعد «et»: et il = إيه إيل (مش إيه تيل).',
          'السؤال نغمته بتعلى في الآخر: Tu as quel âge ↗ · والتعجب بينزل بسرعة: C\'est génial !']
        ],
        ['٦ تمارين على الوحدة ٢',
         'نفس الطريقة: حلّ في ورقة، وبعدها صحّح من تاب «ملاحق» ← «تمارين الوحدات».',
         ['١) صرّف avoir مع: je · tu · nous · ils.',
          '٢) أكمل: J\'___ quinze ans · Elle ___ un chat · Nous ___ des livres.',
          '٣) صرّف aimer مع nous، وmanger مع nous، وpréférer مع je.',
          '٤) انفِ: Je regarde la télé. · J\'ai un vélo.',
          '٥) اكتب جملتين عن هوايتك: واحدة بـ j\'aime وواحدة بـ je déteste.',
          '٦) اكتب تاريخ ميلادك جملة كاملة (يوم + شهر + سنة).']
        ],
        ['الخلاصة في ٦ نقاط',
         'أهم ٦ حاجات في الوحدة ٢ قبل ما تعدي للوحدة ٣.',
         ['١) avoir: j\'ai · tu as · il a · nous avons · vous avez · ils ont.',
          '٢) السن بـ avoir: j\'ai 15 ans — وje suis 15 ans غلط.',
          '٣) أفعال -er نهاياتها: -e · -es · -e · -ons · -ez · -ent (الـ -ent صامتة).',
          '٤) النفي ne … pas حوالين الفعل، وn\' قبل متحرك أو h.',
          '٥) بعد النفي: un · une · des بتبقى de (أو d\').',
          '٦) الشهور بـ en، والذوق بأربع درجات من j\'adore لـ je déteste.']
        ]
      ) },

      { title: 'الوحدة ٣ · Le Club des lecteurs — نادي القراء', note: 'الوحدة دي بتفتح باب المدرسة من جوه: أماكن الليسيه، الفصل، المواد، الساعة، والجدول. وقواعدها هي اللي بتخليك توصف المكان.', steps: unitSteps(3,
        ['أوصف مدرستي، أسمّي أشياء الفصل، وأسأل عن الساعة',
         'الهدف: توصف الليسيه بتاعك، تقول إيه اللي موجود وإيه اللي مش موجود، تسأل وتقول الساعة، وتحكي عن جدول حصصك. التدريب: اوصف فصلك في ٥ جمل فيها il y a وil n\'y a pas de.',
         ['الوصف بيبدأ بـ il y a: Dans mon lycée, il y a un gymnase · Il n\'y a pas de piscine.',
          'الساعة: Quelle heure est-il ? · Il est huit heures · Il est huit heures et quart · et demie · moins le quart.',
          'الموعد: À quelle heure ? · À huit heures · Le cours de français est à neuf heures.',
          'الجدول: Lundi, j\'ai maths à huit heures. — اليوم الأول في الجملة.',
          'الملكية: C\'est mon livre · C\'est le livre de Leila · C\'est à moi.',
          'غلطة شائعة: بعد il y a بنستخدم أداة نكرة (un · une · des) في الوصف العام: il y a un gymnase، مش il y a le gymnase.']
        ],
        ['il y a، أدوات الملكية، quel، والساعة وau/aux',
         'الوحدة دي قواعدها كتير وحياتية: il y a للنفي والإثبات، أدوات الملكية (mon · ma · mes)، quel للسؤال، والساعة، وau/aux مع الأماكن.',
         ['il y a = فيه · il n\'y a pas de = مفيش. وبعد النفي الأداة بتبقى de دايمًا.',
          'الفرق: il y a بيوصف اللي موجود في المكان، وc\'est/ce sont بيعرّفوا الحاجة نفسها.',
          'السؤال عن العدد: Combien de … ? · Combien d\'élèves il y a ? (d\' قبل متحرك).',
          'quel/quelle/quels/quelles بيتطابقوا مع الاسم: Quel jour ? · Quelle heure ? · Quels cours ?',
          'الملكية: mon/ma/mes · ton/ta/tes · son/sa/ses · notre/nos · votre/vos · leur/leurs — وقبل متحرك بنستخدم المذكر: mon école.',
          'المكان بـ à: à la cantine · à l\'école · au self (à + le) · aux toilettes (à + les).',
          'aller: je vais · tu vas · il va · nous allons · vous allez · ils vont — والسؤال: Où vas-tu ? (للمكان) وOù es-tu ? (للحال).']
        ],
        ['أماكن الليسيه، الفصل، المواد، الأيام، وأدوات الـCDI',
         'أكبر مجموعة كلمات في المسار. قسّمها: أماكن، أشياء الفصل، مواد، أيام، أوقات. وامشي مجموعة واحدة في اليوم.',
         ['أماكن: le lycée · la cour de récréation · le terrain de sport · le gymnase · le self · le CDI · la salle de classe · la bibliothèque · la cantine.',
          'الفصل: le tableau · le TBI · la corbeille à papier · l\'ordinateur · l\'horloge · la chaise · le bureau · le dictionnaire.',
          'المواد: le français · les maths · l\'anglais · l\'histoire · la physique · l\'EPS · la géographie · les SVT.',
          'الأيام: lundi · mardi · mercredi · jeudi · vendredi · samedi · dimanche — كلها بحرف صغير.',
          'الـCDI: des BD · des magazines · des romans · des atlas · des DVD · des revues · des encyclopédies.',
          'اختصارات بتسمعها كل يوم: les maths · le prof · la récré · le self · le CDI.']
        ],
        ['الصوت [ʒ] والفرق بينه وبين «ج» المصرية',
         'الصوت [ʒ] زي أول je، وهو مش «ج» المصرية القوية. القاعدة بسيطة: g قبل e وi وy بتنطق [ʒ]، وقبل a وo وu بتنطق [g].',
         ['[ʒ] في: je · jeudi · gymnase · rouge · jour · Julie · bonjour · janvier · horloge.',
          'g قبل e أو i أو y = [ʒ]: girafe · plage · âge · gymnase.',
          'g قبل a أو o أو u = [g] قوية: garçon · gomme · légume.',
          'الفرق اللي بيبان: jeudi فيها [di] في الآخر، وjeu أقصر — الاتنين بيبدأوا بنفس الصوت [ʒ].',
          'لو الصوت طلع «ج» مصرية قوية، جرّب تقوله وشفتك مضمومة شوية زي «ش» خفيفة.']
        ],
        ['٦ تمارين على الوحدة ٣',
         'تمارين الوحدة الأكتر: وصف مكان، ساعة، ملكية. حلّها وبعدها صحّح.',
         ['١) اكتب ٣ جمل بـ il y a عن فصلك، وجملة بـ il n\'y a pas de.',
          '٢) اختار quel/quelle/quels/quelles: ___ heure est-il ? · ___ cours tu aimes ? · ___ matière préfères-tu ?',
          '٣) حط أداة الملكية: ___ livre (أنا) · ___ table (أنت) · ___ amis (هو).',
          '٤) اكتب الساعة بالكلمات: 8:00 · 8:15 · 8:30 · 7:45.',
          '٥) كوّن بالمكان الصح: Je vais ___ self · ___ cantine · ___ toilettes.',
          '٦) صرّف aller مع je · nous · ils، واكتب جملة بـ Où vas-tu ?']
        ],
        ['الخلاصة في ٦ نقاط',
         'خلاصة الوحدة ٣ — القواعد اللي هتحتاجها في الوحدة ٤ كمان.',
         ['١) il y a / il n\'y a pas de — والنفي بيحوّل الأداة لـ de.',
          '٢) il y a للوصف، وc\'est / ce sont للتعريف.',
          '٣) quel / quelle / quels / quelles بيتطابقوا مع الاسم.',
          '٤) الملكية: mon · ma · mes (وقبل متحرك mon دايمًا).',
          '٥) الساعة: Il est … heures + et quart / et demie / moins le quart.',
          '٦) au = à + le · aux = à + les · à la وà l\' زي ما هما، وaller بياخدها.']
        ]
      ) },

      { title: 'الوحدة ٤ · Le Club des athlètes — نادي الرياضيين', note: 'الوحدة الأخيرة بترجع للشخص: جسمه، عيلته، حيواناته، ورياضته. وقواعدها بتكمّل اللي بدأته الوحدة ١ في وصف الصفات.', steps: unitSteps(4,
        ['أوصف أشخاص، أعرّف بعيلتي، وأتكلم عن أنشطتي',
         'الهدف: توصف شخص شكله وشخصيته، تعرّف بأفراد عيلتك، وتحكي عن رياضتك وهواياتك. التدريب: اوصف فرد من عيلتك في ٥ جمل (شكل + شخصية + هواية).',
         ['الوصف بيمشي من العام للخاص: C\'est mon frère, il est grand et mince, il a les cheveux courts.',
          'العيلة: Je suis fils unique · J\'ai un frère et deux sœurs · Nous sommes cinq à la maison.',
          'الحيوان الأليف: J\'ai un chat qui s\'appelle Mimi.',
          'الرياضة بـ jouer à أو faire de: Je joue au football · Je fais de la natation.',
          'الضمائر المنفصلة بتقوّي الجملة: Moi, j\'adore le sport · Lui, il préfère la lecture.',
          'غلطة شائعة: «Je joue le football». الصح Je joue au football.']
        ],
        ['الضمائر المنفصلة، on = nous، وتكميل الصفات',
         'الوحدة دي بتقفل القواعد: الضمائر المنفصلة (moi · toi · lui…)، وon اللي معناها «إحنا»، وتكميل تأنيث وجمع الصفات، والنفي، وaller مع au/aux.',
         ['الضمائر المنفصلة: moi · toi · lui · elle · nous · vous · eux · elles. بتستخدم بعد «et» وللتوكيد: Mon frère et moi · Moi, je pense que…',
          'on = nous في الكلام اليومي، لكن تصريفها زي المفرد الغائب: On regarde = Nous regardons.',
          'الصفات: -eux → -euse · -f → -ve (sportif → sportive) · -er → -ère · -e ثابتة (timide · sympa · calme).',
          'شواذ مهمة: beau → belle · vieux → vieille · nouveau → nouvelle · blanc → blanche · gros → grosse · gentil → gentille.',
          'الجمع: + s، والمنتهي بـ s أو x ثابت (heureux → heureux)، و-al → -aux (génial → géniaux)، و-eau → -eaux (beau → beaux).',
          'النفي زي ما هو: ne … pas، وn\' قبل متحرك. وà + le = au · à + les = aux.']
        ],
        ['أعضاء الجسم، الحيوانات، العيلة، الرياضات، والألوان والشعر',
         'آخر مجموعة كلمات في المسار، وكلها بتستخدم في الوصف. ركّز على العيلة والرياضة لأنهم بيجوا في التعبير الكتابي.',
         ['الجسم: la tête · les cheveux · les yeux · le nez · la bouche · la main · le bras · la jambe · le pied · le dos.',
          'العيلة: le père · la mère · le frère · la sœur · les parents · le grand-père · la grand-mère · l\'oncle · la tante · le cousin.',
          'الحيوانات: le chat · le chien · le poisson · l\'oiseau · le lapin · le hamster · la tortue.',
          'الرياضات: le football · le basket · la natation · le tennis · le judo · le vélo · la course.',
          'الوصف: les cheveux blonds · bruns · roux · noirs · gris · longs · courts · frisés.',
          'العينين: les yeux bleus · verts · marron — marron مبتتغيرش في الجمع.']
        ],
        ['الصوت [ɑ̃] والنطق الأنفي',
         'الصوت الأنفي [ɑ̃] مش موجود في العربي، وبيطلع من الأنف من غير ما تقفل آخر الكلمة. بيتكتب an · en · am · em.',
         ['[ɑ̃] في: dent · vacances · tante · enfant · grand · temps · chambre.',
          'an وen = [ɑ̃]: an · enfant · dent · vent.',
          'am وem = [ɑ̃] قبل b وp: chambre · ensemble · temps.',
          'آخر الكلمة مبتقفلش بـ n واضحة: grand = جْخان (الـ n بتدوب في الصوت).',
          'قارن: «an» أنفي · «année» فيها نطق n واضح لأن بعدها e. الاتنين مش نفس الصوت.']
        ],
        ['٦ تمارين على الوحدة ٤',
         'آخر مجموعة تمارين قبل الاختبار الشامل. حلّها كلها في يوم واحد عشان تقيس مستواك.',
         ['١) حوّل للضمير المنفصل: Je suis égyptien. ← ... · Il aime le sport. ← ...',
          '٢) استبدل nous بـ on: Nous regardons un film. ← ...',
          '٣) حوّل للمؤنث: Il est grand et sportif. ← ... · Il est beau et gentil. ← ...',
          '٤) انفِ: Elle joue au tennis. · Nous avons un chien.',
          '٥) حط au / aux / à la / à l\': Je vais ___ gymnase · ___ piscine · ___ toilettes.',
          '٦) اكتب ٥ جمل عن عيلتك ورياضتك المفضلة.']
        ],
        ['الخلاصة في ٦ نقاط',
         'خلاصة الوحدة ٤ — وبعدها الاختبار الشامل في تاب الملاحق.',
         ['١) الضمائر المنفصلة: moi · toi · lui · elle · nous · vous · eux · elles.',
          '٢) on = nous، وتصريفها زي المفرد الغائب (on regarde).',
          '٣) الصفات: -eux → -euse · -f → -ve · -er → -ère · والمنتهي بـ e ثابت.',
          '٤) الجمع: + s، و-al → -aux، والمنتهي بـ s/x ثابت.',
          '٥) النفي ne … pas وn\' قبل متحرك أو h.',
          '٦) à + le = au · à + les = aux، وaller بياخدها (je vais au lycée).']
        ]
      ) },

      { title: 'المراجعة والامتحان', note: 'المرحلة دي مش درس جديد: كلها مراجعة وجداول واختبار. لو خلصت الوحدات الأربعة، ابدأ من هنا.', steps: [
        { title: 'طريقة المراجعة اللي بتفرق', desc: 'المراجعة مش إعادة قراءة. الطريقة دي بتخليك تكتشف اللي مش عارفه بدل ما تحس إنك عارفه.', time: 'يوميًا', explain: { lines: [
          '١) غطّ العمود الفرنسي واقرا العربي: هل تعرف تقول الجملة بالفرنساوي من غير ما تبص؟',
          '٢) اعكس: غطّ العربي واقرا الفرنسي: هل فهمت المعنى فورًا من غير ترجمة في دماغك؟',
          '٣) أي كلمة أو قاعدة غلطت فيها اكتبها ٣ مرات بإيدك — مرة بالفرنساوي، ومرة بالعربي، ومرة في جملة كاملة.',
          '٤) راجع الغلطات دي تاني في اليوم التالت، وبعدها في آخر الأسبوع. الغلطة اللي بتتكرر هي اللي محتاجة شرح مش حفظ.'
        ] } },
        { title: 'جداول التصريف والأرقام والمسرد', desc: 'الملاحق فيها ٤ جداول مرجعية: تصريف الأفعال (être · avoir · aller · s\'appeler + أفعال -er)، الأرقام ٠-١٠٠، المسرد الكامل، وخلاصة القواعد النهائية.', time: 'مرجع', explain: { lines: [
          'جداول التصريف: كل فعل بكل الضمائر، مثبت ومنفي، + إمتى تستخدمه.',
          'الأرقام ٠-١٠٠: جدولين + الأرقام اللي محتاجة حفظ + تنبيهات ٧١ و٨٠ و٨١.',
          'المسرد: كل كلمات الوحدات الأربعة مرتّبة أبجدي، وقابل للبحث.',
          'خلاصة القواعد: ١٤ قاعدة في صفحة واحدة + ٣ قواعد ذهبية.'
        ] } },
        { title: 'امتحن نفسك: ٤٠ سؤال', desc: 'اختبار اختيار من متعدد على الوحدات الأربعة، ١٠ أسئلة لكل وحدة، وكل سؤال ليه تفسير. في الآخر سلم تقييم بيقولك تراجع إيه.', time: 'ساعة', explain: { lines: [
          'حلّه من غير ما تفتح أي تاب تاني — عشان النتيجة تبقى حقيقية.',
          'لو غلطت في سؤال، اقرا التفسير وسجّل القاعدة اللي بيشاور عليها.',
          'أعد الاختبار بعد ٣ أيام لو نتيجتك أقل من ٢٠.'
        ] } },
        { title: 'نصايح ليلة الامتحان و١٠ جمل جاهزة', desc: 'آخر تاب قبل الامتحان: نصايح قبل وبجوه الامتحان، و١٠ جمل تعبير تنفع في أي موضوع، و٥ أخطاء لازم تتجنبها.', time: 'نص ساعة', explain: { lines: [
          'قبل الامتحان: راجع الخلاصات بس، واحفظ جداول être وavoir وaller وs\'appeler.',
          'جوه الامتحان: اقرا السؤال كامل، وحدد الضمير الأول قبل ما تكتب النهاية.',
          'التعبير: جمل قصيرة صح أحسن من جملة طويلة فيها غلط.',
          '١٠ جمل التعبير موجودة في الملاحق وقابلة للتعديل بكلماتك.'
        ] } }
      ] }
    ],
    courses: [
      { name: 'Apprendre le français — TV5MONDE', provider: 'TV5MONDE', url: 'https://apprendre.tv5monde.com/fr', price: 'مجاني', cert: false, note: 'تمارين ومقاطع مجانية بمستويات A1–B2 مع تصحيح فوري — أقوى مصدر مجاني منظم.', group: 'مجاني' },
      { name: 'Français facile — تمارين قواعد', provider: 'FrancaisFacile', url: 'https://www.francaisfacile.com/', price: 'مجاني', cert: false, note: 'آلاف تمارين القواعد والتصريف مع تصحيح — كويس للتمرين اليومي السريع.', group: 'مجاني' },
      { name: 'Le Conjugueur — تصريف أي فعل', provider: 'Le Figaro', url: 'https://leconjugueur.lefigaro.fr/', price: 'مجاني', cert: false, note: 'مرجع تصريف: اكتب أي فعل وشوف كل الأزمنة والضمائر.', group: 'مجاني' },
      { name: 'Dictionnaire français — Larousse', provider: 'Larousse', url: 'https://www.larousse.fr/dictionnaires/francais', price: 'مجاني', cert: false, note: 'قاموس فرنساوي موثوق فيه أمثلة وترجمات — أسرع من الترجمة الآلية في التأكد من معنى.', group: 'مجاني' }
    ],
    creators: [
      { name: 'Français avec Pierre', ar: false, links: [{ p: 'يوتيوب', u: 'https://www.youtube.com/@FrancaisavecPierre' }], desc: 'شرح فرنساوي للمتعلمين بمستويات واضحة: قواعد ونطق وتعبيرات يومية، بجُمل قصيرة وسرعة مفهومة.' },
      { name: 'Piece of French', ar: false, links: [{ p: 'يوتيوب', u: 'https://www.youtube.com/@pieceoffrench' }], desc: 'فرنساوي طبيعي بحوارات قصيرة ونطق واضح — كويس للاستماع بعد ما تخلص الوحدات.' }
    ]
  };

  /* ترقيم الخطوات زي NEWFIELD في data.js (id ثابت للتقدم المحفوظ) */
  FIELD.phases = FIELD.phases.map(function (ph, pi) {
    return {
      title: ph.title,
      note: ph.note,
      steps: (ph.steps || []).map(function (st, si) {
        return {
          title: st.title, desc: st.desc, time: st.time, links: st.links,
          video: st.video, explain: st.explain,
          id: FIELD.id + ':' + pi + ':' + si, fieldId: FIELD.id,
          phaseTitle: ph.title, phaseIndex: pi, order: pi * 100 + si
        };
      })
    };
  });

  D.fields.push(FIELD);

  /* ---------- خطوة في مجال «اللغات» بتوصّل للمسار ---------- */
  var langs = null;
  for (var j = 0; j < D.fields.length; j++) if (D.fields[j] && D.fields[j].id === 'languages') langs = D.fields[j];
  if (langs && langs.phases && langs.phases.length) {
    var exists = false;
    langs.phases.forEach(function (ph) {
      (ph.steps || []).forEach(function (st) {
        if (st && st.links && st.links.some(function (l) { return l && String(l.url || '').indexOf('#/f/french') === 0; })) exists = true;
      });
    });
    if (!exists) {
      langs.phases[0].steps.push({
        title: 'فرنساوي — الوحدات ١-٤ (أولى ثانوي)',
        desc: 'تحيات وتعريف بالنفس، المدرسة والهوايات، الليسيه والساعة، والعيلة والرياضة — بجرامر عربي وكروت كلمات وتمارين بإجاباتها واختبار شامل.',
        time: '٤ أسابيع',
        links: [
          { name: 'افتح مسار الفرنساوي ←', url: '#/f/french/roadmap' },
          { name: 'TV5MONDE — تمارين بمستويات', url: 'https://apprendre.tv5monde.com/fr' }
        ]
      });
    }
  }
})();
