/* ============================================================
   VoltHub — تعبيرات إنجليزي (data/idioms.js)
   ------------------------------------------------------------
   المحتوى بس. العرض والفلترة في js/idioms.js.
   تاب «تعبيرات»: themes[] — كل موضوع: { id, title, en, icon, c, note }
     • items[] مباشرة = كروت تعبير
     • أو groups[] = مجموعات جوّه الموضوع (زي green / blue / run / get)
   تاب «مباشر ↔ مهذب»: groups[] — كل قسم: { id, title, en, icon, c, note, items[] }
   كل تعبير: { w: الإنجليزي، lit: الترجمة الحرفية، ar: المعنى الحقيقي،
               ex: جملة إنجليزي، exAr: ترجمتها، use: امتى تتقال / الفخ }
   كل زوج:  { b: المباشر، bAr: معناه، p: المهذب، pAr: معناه، note: امتى المباشر عادي }
   ============================================================ */
window.VH_IDIOMS = {
  idioms: {
    themes: [
      { id: 'multi', title: 'كلمة واحدة، معاني كتير', en: 'One word, many meanings', icon: 'layers', c: '#34d399',
        note: 'نفس الكلمة الإنجليزية بتقلب معناها خالص لما تتحط في تعبير: green مش لون، وrun مش جري. المجموعات دي بتوريك الكلمة بأكتر من وش.',
        groups: [
{ id: 'green', title: 'green', en: 'green', icon: 'leaf',
      note: 'green مش لون بس: بتفرق بين «أخضر» بالحرف و«موافقة» و«قليل خبرة» و«حسد».',
      items: [
        { w: 'going green', lit: 'رايح أخضر', ar: 'بيتحوّل لاختيارات صديقة للبيئة (من غير بلاستيك، طاقة أنضف)', ex: 'The office is going green: no more plastic cups.', exAr: 'المكتب بيخفّض البلاستيك ويختار حاجات صديقة للبيئة.', use: 'في الكلام عن الشركات والمنتجات — مش عن حد لبس أخضر.' },
        { w: 'green with envy', lit: 'أخضر من الحسد', ar: 'مولّع حسد', ex: 'She was green with envy when he got the scholarship.', exAr: 'كانت هتموت من الحسد لما أخد المنحة.', use: 'بتتقال عن حد تالت أكتر من إنك تقولها للي قدامك؛ casual ومقبولة.' },
        { w: 'still green', lit: 'لسه أخضر', ar: 'لسه مبتدئ وقليل خبرة', ex: 'He is still green, so give him simple tasks.', exAr: 'لسه جديد في الشغل، ادّيه مهام بسيطة.', use: 'في الشغل؛ لو قالتها قدامه بتبان تقليل منه.' },
        { w: 'the bananas are still green', lit: 'الموز لسه أخضر', ar: 'الموز لسه ما استواش (مش ناضج)', ex: 'Wait two days — the bananas are still green.', exAr: 'استنى يومين، الموز لسه ما استواش.', use: 'هنا green معناها الحرفي «مش ناضج» — نفس الكلمة، معنى تاني.' },
        { w: 'green light', lit: 'الضوء الأخضر', ar: 'موافقة وإذن تبدأ', ex: 'We got the green light to launch on Sunday.', exAr: 'خدنا الموافقة ننزل التحديث يوم الحد.', use: 'شغل ومشاريع؛ و«give the green light» = يوافق.' },
        { w: 'green thumb', lit: 'إبهام أخضر', ar: 'حد بيحب الزرع وكل حاجة بيزرعها بتطلع', ex: 'My grandmother has a green thumb — everything grows for her.', exAr: 'ستي إيدها حلوة في الزرع، كل حاجة بتطلع لها.', use: 'أمريكي؛ البريطانيين بيقولوا green fingers.' },
        { w: 'greener pastures', lit: 'مراعي أخضر', ar: 'مكان أو شغل أحسن بيدوّر عليه', ex: 'He left for greener pastures in Dubai.', exAr: 'ساب الشغل وراح لدبي يدوّر على فرصة أحسن.', use: 'عن حد ساب شغل؛ و«the grass is always greener» = دايماً فاكرين التاني أحسن.' },
        { w: 'greenhorn', lit: 'قرن أخضر', ar: 'واحد جديد خالص في المجال', ex: "Don't send a greenhorn to negotiate that deal.", exAr: 'متبعتش واحد جديد يتفاوض على الصفقة دي.', use: 'قديمة شوية وبتزعّل؛ «newbie» ألطف في الكلام اليومي.' }
      ] },
{ id: 'blue', title: 'blue', en: 'blue', icon: 'cloud',
      note: 'blue = حزن، ومفاجأة، ونُدرة. الفرق كله في الكلمة اللي جانبيها.',
      items: [
        { w: 'I feel blue', lit: 'حاسس بالأزرق', ar: 'حاسس بزعل وكآبة خفيفة', ex: "I've been feeling blue since the holidays ended.", exAr: 'حاسس بزعل من بعد ما الأجازة خلصت.', use: 'casual؛ لو الحالة جدية الناس بتقول «I feel down» أو «I feel low».' },
        { w: 'out of the blue', lit: 'من جوه الأزرق', ar: 'من غير مقدمات، فجأة', ex: 'She called me out of the blue after three years.', exAr: 'كلمتني فجأة بعد ٣ سنين مفيش كلام.', use: 'عن حاجة حصلت من غير توقع — مش لازم تكون حاجة وحشة.' },
        { w: 'once in a blue moon', lit: 'مرة في القمر الأزرق', ar: 'نادر جدًا، كل فين وفين', ex: 'He only visits once in a blue moon.', exAr: 'بييجي يزورنا كل فين وفين.', use: 'casual، عن تكرار حاجة.' },
        { w: 'blue in the face', lit: 'أزرق في وشه', ar: 'تفضل تقنع حد لحد ما تتعب من غير نتيجة', ex: "You can argue until you're blue in the face — he won't change his mind.", exAr: 'تقعد تقنعه لحد ما تزهق، مش هيغيّر رأيه.', use: 'دايمًا بتيجي مع argue / talk until.' }
      ] },
{ id: 'run', title: 'run', en: 'run', icon: 'arrow',
      note: 'run مش «يجري» بس: بيخلص، وبيتأخر، وبيدير، وبيورّث.',
      items: [
        { w: 'run out of time', lit: 'تجري من الوقت', ar: 'الوقت يخلص قبل ما تخلص', ex: 'We ran out of time in the exam.', exAr: 'الوقت خلص في الامتحان قبل ما نخلص.', use: 'شائعة جدًا؛ ونفس الشكل مع money وmilk وpatience.' },
        { w: 'run late', lit: 'تجري متأخر', ar: 'أتأخر عن الميعاد', ex: "Sorry, I'm running late — start without me.", exAr: 'معلش هتأخر، ابدأوا من غيري.', use: 'رسالة اعتذار قصيرة ومقبولة في الشغل.' },
        { w: 'run a business', lit: 'تجري بيزنس', ar: 'تدير مشروع أو شركة', ex: 'She runs a small bakery downtown.', exAr: 'بتدير مخبز صغير في وسط البلد.', use: 'هنا run = يدير، ملهاش علاقة بالجري.' },
        { w: 'run in the family', lit: 'بيجري في العيلة', ar: 'صفة أو موهبة موجودة في العيلة كلها', ex: 'Tall? It runs in the family.', exAr: 'طويل؟ دي صفة في العيلة كلها.', use: 'عن صفة وراثية أو موهبة — وأحيانًا عن مرض.' },
        { w: 'in the long run', lit: 'في الجري الطويل', ar: 'على المدى الطويل', ex: 'Studying daily pays off in the long run.', exAr: 'المذاكرة اليومية بتفرق على المدى الطويل.', use: 'في نقاش القرارات؛ وعكسها in the short run.' }
      ] },
{ id: 'get', title: 'get', en: 'get', icon: 'hand',
      note: 'get أكتر فعل بيغيّر معناه مع الكلمة اللي بعده.',
      items: [
        { w: 'get the hang of it', lit: 'تاخد تعليقة الحاجة', ar: 'تتعلم تعملها بالتدريب', ex: "The first week is hard, but you'll get the hang of it.", exAr: 'الأسبوع الأول صعب، بس هتتعلمها بالتمرين.', use: 'تشجيع؛ مفيدة مع حد جديد في شغل أو مهارة.' },
        { w: 'get cold feet', lit: 'رجلك تبرد', ar: 'تخاف وتتراجع في آخر لحظة', ex: 'He got cold feet and cancelled the interview.', exAr: 'خاف في آخر لحظة وألغى المقابلة.', use: 'قبل خطوة كبيرة: فرح، مقابلة، سفر.' },
        { w: 'get on my nerves', lit: 'يطلع على أعصابي', ar: 'يستفزني ويضايقني', ex: 'That noise is getting on my nerves.', exAr: 'الصوت ده بيمسّ على أعصابي.', use: 'casual، عن سلوك متكرر مش عن حد مرة واحدة.' },
        { w: 'get the picture', lit: 'تاخد الصورة', ar: 'فهمت الفكرة، كفاية كلام', ex: 'No need to explain — I get the picture.', exAr: 'مش محتاج تشرح، فهمت القصة.', use: 'بعد شرح طويل؛ معناها «فهمت، وقّف هنا».' },
        { w: 'get out of hand', lit: 'تخرج من الإيد', ar: 'الموضوع يخرج عن السيطرة', ex: 'The argument got out of hand.', exAr: 'الخناقة كبرت وخرجت عن السيطرة.', use: 'عن موقف كبر أكتر من اللازم.' }
      ] }
        ]
      },
{ id: 'animals', title: 'حيوانات', en: 'Animals', icon: 'paw', c: '#f59e0b',
    note: 'أغلبها مش عن الحيوان نفسه: القطة بتبقى سر، والفيل بتبقى مشكلة كبيرة، والفراشات بتبقى قلق.',
    items: [
      { w: 'the elephant in the room', lit: 'الفيل اللي في الأوضة', ar: 'المشكلة الكبيرة اللي كل الناس شايفاها وساكتة عليها', ex: 'Nobody mentioned the budget cut — it was the elephant in the room.', exAr: 'محدش فتح موضوع تخفيض الميزانية، مع إنه كان واضح للكل.', use: 'في اجتماع أو قعدة عيلة لما فيه موضوع متجنّبينه؛ مش رسمي ولا سوقي.' },
      { w: "it's raining cats and dogs", lit: 'بينزل كلاب وقطط', ar: 'المطر بينزل بغزارة شديدة', ex: "Take an umbrella — it's raining cats and dogs outside.", exAr: 'خد شمسية، الدنيا بتصبّ بره.', use: 'تعبير قديم شوية وبيتقال في الكلام اليومي؛ في الإيميل الرسمي «heavy rain» أنسب.' },
      { w: 'I have a frog in my throat', lit: 'في ضفدع في زوري', ar: 'صوتي مبحوح ومش قادر أتكلم بوضوح', ex: 'Sorry, I have a frog in my throat — can I call you later?', exAr: 'معلش صوتي مبحوح، أكلمك بعدين؟', use: 'لما تكون تعبان في صوتك؛ مش معناها إنك بلعت حاجة.' },
      { w: 'butterflies in my stomach', lit: 'فراشات في معدتي', ar: 'متوتر ومضطرب من حاجة جاية', ex: 'I had butterflies in my stomach before the interview.', exAr: 'كنت متوتر جدًا قبل المقابلة.', use: 'قبل امتحان أو مقابلة أو عرض — توتر مش مرض.' },
      { w: 'cat got your tongue?', lit: 'القطة خدت لسانك؟', ar: 'ليه ساكت ومش بترد؟', ex: 'I asked you twice — cat got your tongue?', exAr: 'سألتك مرتين، ليه ساكت كده؟', use: 'عامية بين أصحاب؛ مع حد كبير بتبان استفزازية.' },
      { w: 'break a leg', lit: 'اكسر رجل', ar: 'بالتوفيق! (قبل عرض أو أداء)', ex: "You're on in five minutes — break a leg!", exAr: 'هتطلع بعد خمس دقايق، بالتوفيق!', use: 'قبل مسرح أو عرض أو امتحان فن؛ مش دعوة وحشة، دي أصلها من المسرح.' },
      { w: 'let the cat out of the bag', lit: 'طلّع القطة من الشنطة', ar: 'فشى السر على غير قصد', ex: 'He let the cat out of the bag about the surprise party.', exAr: 'فشى موضوع حفلة المفاجأة من غير ما يقصد.', use: 'عن اللي قال السر؛ الفاعل دايمًا هو اللي فشى.' },
      { w: 'kill two birds with one stone', lit: 'اقتل عصفورين بحجر واحد', ar: 'تعمل حاجتين بمجهود واحد (نفس المثل العربي)', ex: 'I listen to English while walking to school — two birds with one stone.', exAr: 'بسمع إنجليزي وأنا رايح المدرسة، ضربت عصفورين بحجر.', use: 'تعبير عادي جدًا ومش عنف؛ informal.' },
      { w: 'hold your horses', lit: 'امسك حصنتك', ar: 'استنى شوية واهدى', ex: "Hold your horses — I haven't finished explaining.", exAr: 'استنى، لسه ما خلصتش الشرح.', use: 'casual؛ مع حد مش قريب بتبان أمر، والألطف «Just a moment».' },
      { w: 'when pigs fly', lit: 'لما الخنازير تطير', ar: 'عمرها ما هتحصل (مستحيل)', ex: "He'll apologize? When pigs fly.", exAr: 'هو هيعتذر؟ لما الخنازير تطير.', use: 'سخرية خفيفة؛ متستخدمهاش في موقف رسمي.' }
    ] },
{ id: 'body', title: 'الجسم', en: 'Body parts', icon: 'hand', c: '#f472b6',
    note: 'الجسم في الإنجليزي بيتشال ويتكسّر ومربوط — ومفيش حد بيتبهدل فعلاً.',
    items: [
      { w: 'put yourself in my shoes', lit: 'حط نفسك في جزمتي', ar: 'تخيّل الموقف من وجهة نظري', ex: 'Put yourself in my shoes — I had one day to finish it.', exAr: 'حط نفسك مكاني، كان عندي يوم واحد أخلص فيه.', use: 'في نقاش شخصي؛ ألطف بكتير من «you don’t understand».' },
      { w: "I'm all ears", lit: 'أنا كله ودان', ar: 'سامعك بتركيز، اتكلم', ex: 'You wanted to tell me something? I’m all ears.', exAr: 'كنت عايز تقولي حاجة؟ أنا سامعك.', use: 'ودّية ومش رسمية؛ بتفتح الكلام.' },
      { w: 'cost an arm and a leg', lit: 'كلّف دراع ورجل', ar: 'غالي جدًا', ex: 'That phone cost me an arm and a leg.', exAr: 'التليفون ده كلّفني مبلغ كبير.', use: 'مفيش حد دفع أعضاء؛ تعبير عادي جدًا في الكلام اليومي.' },
      { w: 'give someone the cold shoulder', lit: 'تديه كتفك البارد', ar: 'تتجاهله وتعامله ببرود', ex: 'She gave me the cold shoulder after the argument.', exAr: 'بعد الخناقة بقت بتتجاهلني.', use: 'وصف لسلوك حد — مش كلام تقوله للي قدامك.' },
      { w: 'keep an eye on', lit: 'خلّي عينك على', ar: 'تراقب وتهتم بحاجة فترة', ex: 'Can you keep an eye on my bag for a minute?', exAr: 'ممكن تخلي عينك على الشنطة دقيقة؟', use: 'طلب عادي ومهذب؛ مفيد في الأماكن العامة.' },
      { w: "pull someone's leg", lit: 'تشد رجل حد', ar: 'تتنح عليه وتعمل معاه مزحة', ex: 'Relax — I’m just pulling your leg.', exAr: 'اهدى، أنا بهزر معاك.', use: 'مفيش لمس خالص؛ ومش معناها إنك بتساعده.' },
      { w: 'see eye to eye', lit: 'شايفين بعين واحدة', ar: 'متفقين في الرأي', ex: "We don't see eye to eye on this plan.", exAr: 'مش متفقين على الخطة دي.', use: 'أكتر استخدامًا في النفي؛ مناسبة للشغل.' },
      { w: 'my hands are tied', lit: 'إيديا مربوطة', ar: 'مش قادر أتصرف، مفيش صلاحية معايا', ex: "I'd love to help, but my hands are tied.", exAr: 'كنت عايز أساعد، بس إيديا مربوطة.', use: 'بتقول «لأ» في الشغل من غير ما تحرج حد.' }
    ] },
{ id: 'feelings', title: 'مشاعر وحالة', en: 'Feelings', icon: 'heart', c: '#60a5fa',
    note: 'بتوصف حالتك أو حالة حد تاني من غير ما تقول «I am sad» وخلاص.',
    items: [
      { w: 'under the weather', lit: 'تحت الجو', ar: 'تعبان شوية ومش في مزاج', ex: "I'm a bit under the weather today, so I'll work from home.", exAr: 'تعبان شوية النهاردة، هشتغل من البيت.', use: 'عذر مهذب ومقبول في الشغل من غير تفاصيل طبية.' },
      { w: 'on cloud nine', lit: 'على السحابة التاسعة', ar: 'في قمة السعادة', ex: "She's been on cloud nine since she got the scholarship.", exAr: 'من ساعة ما خدت المنحة وهي طايرة من الفرحة.', use: 'casual ومتحمسة؛ عن فرحة كبيرة.' },
      { w: 'down in the dumps', lit: 'قاعد في الزبالة', ar: 'مكتئب ومزاجه وحش', ex: "He's been down in the dumps since the team lost.", exAr: 'مزاجه وحش من ساعة ما الفريق خسر.', use: 'casual؛ بتتقال عن حد تالت أكتر منها عن نفسك.' },
      { w: 'fed up', lit: 'اتغذّى لحد ما شبع', ar: 'زهقت خلاص من حاجة متكررة', ex: "I'm fed up with these delays.", exAr: 'زهقت من التأجيلات دي.', use: 'بتوضح إن الموضوع تعدّى الحد؛ في الشغل قولها مع سبب.' },
      { w: 'on top of the world', lit: 'فوق الدنيا', ar: 'مبسوط جدًا ومبتهج', ex: 'I felt on top of the world after passing the exam.', exAr: 'بعد ما نجحت كنت مبسوط لدرجة مش طبيعية.', use: 'بعد إنجاز؛ casual.' },
      { w: 'in a nutshell', lit: 'في قشرة بندقة', ar: 'باختصار شديد', ex: 'In a nutshell, we need more time.', exAr: 'باختصار، إحنا محتاجين وقت أكتر.', use: 'قبل ملخص قصير في اجتماع أو كلام؛ مفيدة جدًا.' },
      { w: 'lose my temper', lit: 'أخسر مزاجي', ar: 'أعصب وأفقد السيطرة على أعصابي', ex: 'I lost my temper when he shouted at the student.', exAr: 'عصّبت لما زعّق على الطالب.', use: 'اعتراف بغلط؛ استخدمها بحرص في الشغل.' }
    ] },
{ id: 'daily', title: 'كلام يومي', en: 'Everyday talk', icon: 'chat', c: '#22d3ee',
    note: 'تعبيرات بتتقال في أي محادثة عادية — لو مش عارفها هتفهم الكلام غلط.',
    items: [
      { w: 'break the ice', lit: 'اكسر التلج', ar: 'تبدأ كلام يخفف الجو بين ناس ما يعرفوش بعض', ex: 'He told a joke to break the ice at the meeting.', exAr: 'قال نكتة في أول الاجتماع عشان يخفف الجو.', use: 'أول لقاء أو اجتماع جديد.' },
      { w: 'speak of the devil', lit: 'جبنا سيرة الشيطان', ar: 'جبنا سيرته فظهر (زي: جبنا سيرة القط جانا ينط)', ex: "Speak of the devil — here's Ahmed now!", exAr: 'كنا بنتكلم عنك، وها هو أحمد وصل!', use: 'بين أصحاب؛ النص التاني «and he shall appear» ساعات بيتقال.' },
      { w: 'piece of cake', lit: 'حتة تورتة', ar: 'حاجة سهلة جدًا', ex: 'The test was a piece of cake.', exAr: 'الامتحان كان سهل جدًا.', use: 'مفيش تورتة؛ informal، ولو قالتها بعد امتحان صعب بتبان تفاخر.' },
      { w: 'hit the sack', lit: 'اضرب الشوالة', ar: 'أروح أنام', ex: "It's midnight — I'm going to hit the sack.", exAr: 'بقى نص الليل، أنا رايح أنام.', use: 'casual جدًا؛ في الشغل قول «I’m heading home».' },
      { w: 'long time no see', lit: 'زمان ما شفت', ar: 'بقالنا كتير ما شفناش بعض', ex: 'Long time no see! How’s university?', exAr: 'بقالنا كتير! أخبار الجامعة إيه؟', use: 'افتتاحية ودّية مع حد مشفتهوش من فترة.' },
      { w: 'easier said than done', lit: 'أسهل ما تتقال من ما تتعمل', ar: 'الكلام سهل والتنفيذ صعب', ex: 'Saving money is easier said than done.', exAr: 'إنك توفر فلوس أسهل ما تتقال من ما تتعمل.', use: 'لما حد يقترح حل نظري؛ بتتفق معاه بس بتوضح الصعوبة.' },
      { w: "it's up to you", lit: 'ده طالعلك', ar: 'القرار قرارك', ex: 'Pizza or koshary? It’s up to you.', exAr: 'بيتزا ولا كشري؟ القرار قرارك.', use: 'محايدة ومهذبة — مش معناها «مش مهتم».' },
      { w: 'fingers crossed', lit: 'صوابعي متقاطعة', ar: 'أدعيلي / ربنا يوفق (تمني نتيجة كويسة)', ex: 'Fingers crossed for your exam tomorrow.', exAr: 'ربنا يوفقك في امتحان بكرة.', use: 'قبل نتيجة مش معروفة؛ بتتقال لوحدها كتمني.' }
    ] },
{ id: 'work', title: 'شغل ودراسة', en: 'Work & study', icon: 'brief', c: '#a78bfa',
    note: 'تعبيرات بتسمعها في اجتماع أو مع فريق — كلها آمنة رسميًا إلا اللي بنقول عليها.',
    items: [
      { w: 'back to square one', lit: 'رجعنا للمربع واحد', ar: 'رجعنا من الأول خالص', ex: 'The client changed the brief, so we’re back to square one.', exAr: 'العميل غيّر الطلب، فرجعنا نبدأ من الأول.', use: 'لما شغل بيتلغي ويعاد؛ بتوضح الإحباط من غير شكوى.' },
      { w: 'burn the midnight oil', lit: 'تحرق زيت نص الليل', ar: 'تسهر تذاكر أو تشتغل لوقت متأخر', ex: 'I burned the midnight oil before the final.', exAr: 'سهرت لحد الفجر قبل الفاينل.', use: 'بتتفهم كاجتهاد، بس متكرّرهاش قدام مديرك كل أسبوع.' },
      { w: 'cut corners', lit: 'تقص الكورنرات', ar: 'تختصر على حساب الجودة', ex: "Don't cut corners on the safety checks.", exAr: 'متختصرش في فحوصات الأمان.', use: 'دايمًا سلبية؛ معناها إن حد استسهل وضحّى بالجودة.' },
      { w: 'in the same boat', lit: 'في نفس المركب', ar: 'في نفس المشكلة أو نفس الظرف', ex: "We're all in the same boat with this deadline.", exAr: 'كلنا في نفس المشكلة مع الموعد النهائي ده.', use: 'بتطمن حد إنه مش لوحده؛ مناسبة للشغل.' },
      { w: 'on the same page', lit: 'على نفس الصفحة', ar: 'متفقين على نفس الفهم والتفاصيل', ex: "Let's make sure we're on the same page before the call.", exAr: 'خلينا نتأكد إننا فاهمين نفس الحاجة قبل المكالمة.', use: 'شغل؛ مهذبة جدًا وبتستخدمها كتير قبل الاجتماعات.' },
      { w: 'pull your weight', lit: 'تشد وزنك', ar: 'تعمل نصيبك من الشغل زي الباقي', ex: 'Everyone has to pull their weight on this project.', exAr: 'كل واحد لازم يعمل نصيبه في المشروع ده.', use: 'في فريق؛ لو قالتها لحد بعينه بتبان اتهام.' }
    ] }
    ]
  },
  register: {
    groups: [
{ id: 'orders', title: 'أوامر', en: 'Imperatives', icon: 'arrow', c: '#fb7185',
    note: 'صيغة الأمر في الإنجليزي زيها زي العربي: لوحدها بتبان أمر. الكلمة اللي بتليّنها هي اللي بتفرق.',
    items: [
      { b: "Don't talk", bAr: 'متتكلمش', p: 'Please be quiet', pAr: 'لو سمحت، هادي شوية', note: 'بين أصحابك في محاضرة أو مع أخوك الصغير عادي؛ مع مدرس أو زميل في مكتب «Could you keep it down?» أنضف وأسلم.' },
      { b: 'Move', bAr: 'اتنحّى', p: 'Excuse me', pAr: 'لو سمحت (معلش، ممكن أعدي؟)', note: 'وسط زحمة وبتستعجل بتمشي؛ مع غريب في المترو أو المحل «Excuse me» هي اللي بتفتح الطريق من غير مشكلة.' },
      { b: 'Give me that', bAr: 'اديني ده', p: 'Can I have that?', pAr: 'ممكن تاديني ده؟', note: 'مع أخوك أو صاحبك عادي؛ مع مدرس أو زميل شغل بتبان أمر، و«Could I have…?» ألطف.' },
      { b: 'Shut up', bAr: 'اسكت', p: 'Lower your voice', pAr: 'وطّي صوتك', note: 'بين أصحابك في هزار بتمشي؛ مع أي حد تاني بتبان قلة أدب. «Lower your voice» بتقول نفس الطلب باحترام.' },
      { b: 'Sit down', bAr: 'اقعد', p: 'Please have a seat', pAr: 'اتفضل اقعد', note: 'للعيال في البيت أو في الفصل عادي؛ مع ضيف أو في مقابلة شغل «Please have a seat» هي الافتراضي.' },
      { b: 'Come here', bAr: 'تعالى هنا', p: 'Could you come over for a second?', pAr: 'ممكن تيجي لحظة؟', note: '«Come here» زي ما بتنادي حد في البيت؛ في شغل بتبان نداء، والصيغة الطويلة بتدي مساحة للطرف التاني.' },
      { b: 'Wait', bAr: 'استنى', p: 'Just a moment, please', pAr: 'لحظة واحدة لو سمحت', note: '«Wait» بين أصحابك؛ على التليفون أو في مكتب «Could you hold on a moment?» أنسب.' }
    ] },
{ id: 'requests', title: 'طلب حاجة', en: 'Requests', icon: 'hand', c: '#38bdf8',
    note: 'في العربي بنطلب بصيغة أمر وده عادي. في الإنجليزي نفس الصيغة بتتقري أمر — فبنتعلم نلفّها بسؤال.',
    items: [
      { b: 'I want water', bAr: 'عايز مية', p: 'Could I get some water?', pAr: 'ممكن مية لو سمحت؟', note: '«I want» في البيت عادي؛ في كافيه أو عند حد «Could I get…» هي اللي بتتقال — و«I would like» رسمية أكتر.' },
      { b: 'Tell me the price', bAr: 'قولي بكام', p: 'How much is it?', pAr: 'بكام لو سمحت؟', note: '«Tell me the price» بتبان اتهام إنه غالي؛ «How much is it?» محايدة وبتتقال في كل محل.' },
      { b: 'Repeat', bAr: 'عيد', p: 'Could you say that again?', pAr: 'ممكن تعيد تاني؟', note: '«Repeat» لوحدها أمر؛ في فصل أو اجتماع «Could you say that again?» أو «I didn’t catch that» أنسب.' },
      { b: 'Send me the file', bAr: 'ابعتلي الملف', p: 'Could you send me the file?', pAr: 'ممكن تبعتلي الملف؟', note: 'من مدير للي تحته عادي؛ منك لزميل أو عميل «Could you…» وبتشكره بعدها — وده اللي بيفرق في الشغل.' },
      { b: 'I need help', bAr: 'أنا محتاج مساعدة', p: 'Could you give me a hand with this?', pAr: 'ممكن تساعدني في ده؟', note: '«I need help» عامة وبتبان طلب عاجل؛ «give me a hand» بتحدد المطلوب وبتخفف الطلب.' },
      { b: 'Give me a minute', bAr: 'اديني دقيقة', p: 'Could you give me a moment?', pAr: 'ممكن تديني لحظة؟', note: 'بين زمايلك القريبين عادي؛ مع مدير أو عميل الصيغة السؤال هي اللي بتتقال.' }
    ] },
{ id: 'refuse', title: 'رفض واختلاف', en: 'Saying no', icon: 'chat', c: '#a78bfa',
    note: 'أصعب حاجة في الإنجليزي مش القواعد: إنك ترفض أو تعترض من غير ما تكسر العلاقة.',
    items: [
      { b: "I don't care", bAr: 'أنا مش مهتم', p: "It doesn't matter", pAr: 'مش مشكلة، مفيش فرق', note: 'بين أصحابك على اختيار مطعم عادي؛ مع حد مش قريب بتتسمع «مش مهتم بيك». «It doesn’t matter» بتقول نفس الفكرة من غير ما تحسسه إنه مش مهم.' },
      { b: "You're wrong", bAr: 'إنت غلط', p: 'You might be mistaken', pAr: 'ممكن تكون غلطان', note: 'في نقاش مع صحابك عادي؛ في شغل أو مع مدرس «You might be mistaken» أو «I see it differently» بتسيب مساحة للطرف التاني.' },
      { b: 'No', bAr: 'لأ', p: "I'm afraid I can't", pAr: 'للأسف مش هقدر', note: '«No» مباشرة مع أصحابك؛ مع دعوة أو طلب شغل «I’m afraid I can’t» أو «I’d love to, but…» بتحفظ العلاقة.' },
      { b: "That's wrong", bAr: 'ده غلط', p: "I'm not sure that's right", pAr: 'أنا مش متأكد إن ده صح', note: '«That’s wrong» على فكرة حد في اجتماع بتحرجه؛ «I’m not sure that’s right» بتفتح نقاش بدل ما تقفله.' },
      { b: "I don't want to", bAr: 'مش عايز', p: "I'd rather not", pAr: 'أفضّل ما أعملش كده', note: '«I don’t want to» بتبان رفض شخصي وحاد؛ «I’d rather not» بتقول نفس الرفض من غير ما تجرح.' },
      { b: "That's a bad idea", bAr: 'دي فكرة وحشة', p: 'I have some concerns about that', pAr: 'عندي تحفظات على الفكرة دي', note: 'في شغل «bad idea» بتحرق الفكرة وصاحبها؛ «I have concerns» بتخلي النقاش يكمل وتحتفظ بعلاقتك.' },
      { b: "I can't come", bAr: 'مش هقدر أجي', p: "I won't be able to make it", pAr: 'للأسف مش هعرف أحضر', note: 'في العزايم بين أصحاب «I can’t come» مقبولة؛ في دعوة عمل أو فرح «I won’t be able to make it» أنسب، ويا ريت معاها سبب قصير.' }
    ] },
{ id: 'situations', title: 'مواقف', en: 'Situations', icon: 'grid', c: '#34d399',
    note: 'اللي بتقوله في اللحظة الحرجة — وإزاي تقوله من غير ما تبان عدواني أو قليل الذوق.',
    items: [
      { b: 'Calm down', bAr: 'اهدى', p: 'Take it easy', pAr: 'خدها بهدوء', note: '«Calm down» لما حد متعصب بتحسسه إنك بتقوله إنه مش طبيعي؛ «Take it easy» ألطف وبتهدى فعلاً.' },
      { b: "You don't understand", bAr: 'إنت مش فاهم', p: "I'm not sure I explained myself well", pAr: 'يمكن أنا ما وضّحتش كويس', note: 'الأولى بتبان إهانة في أي علاقة تقريبًا؛ التانية بتاخد المسؤولية على نفسك فبتفتح الباب للتفاهم.' },
      { b: 'What do you want?', bAr: 'عايز إيه؟', p: 'How can I help you?', pAr: 'أقدر أساعدك في حاجة؟', note: '«What do you want?» في محل أو مكتب بتبان عدوانية؛ «How can I help you?» هي الافتراضي في أي مكان فيه خدمة.' },
      { b: "I don't like it", bAr: 'مش عاجبني', p: "It's not really my thing", pAr: 'ده مش ستايلي بالظبط', note: 'عن أكل أو فيلم بين أهلك عادي؛ مع حد طبخ لك أو صمّم لك حاجة «It’s not really my thing» بتقول رأيك من غير ما تكسّر قلبه.' },
      { b: 'What?', bAr: 'إيه؟', p: 'Sorry?', pAr: 'معلش؟ (مسمعتش)', note: '«What?» لوحدها بتبان قلة أدب؛ «Sorry?» أو «Pardon?» هي اللي بتتقال لما حد كلامه ما وصلش.' }
    ] }
    ]
  }
};
