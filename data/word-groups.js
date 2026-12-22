/* ============================================================
   VoltHub — مجموعات كلمات (data/word-groups.js)
   ------------------------------------------------------------
   المحتوى بس. العرض والفلترة في js/word-groups.js.
   كل مجموعة: { id, title, en, icon, note, c, items:[...] }
   كل عنصر:  { w: الإنجليزي، ar: المعنى، ipa: النطق، t: النوع }
   مجموعة kind:'pairs' (اسم ← صفة): عنصرها { w, ar, adj, adjAr, wIpa, adjIpa, hint? } وليها rule.
   مجموعة kind:'family' (عيلة الكلمة): عنصرها { w, ar, ipa, forms:[{ s, w, ar, ipa }] } وليها rule.
   مجموعة kind:'native' (عادي ← محترف): عنصرها { w, ar, ipa, nat, natIpa, use }.
   t = 'phrase' عبارة | 'sentence' جملة كاملة | 'word' كلمة
   الألوان (c) بتتستخدم في لمعة الكارت وصفّه.
   ============================================================ */
window.VH_GROUPS = {
  groups: [

    /* ---------- ١) الشتا والمطر: جمل وعبارات ---------- */
    {
      id: 'winter',
      title: 'الشتا والمطر',
      en: 'Winter & rain',
      icon: 'cloudRain',
      c: '#38bdf8',
      note: 'جمل وعبارات بتتقال في الشتا. الترجمة كاملة عشان تستخدمها زي ما هي مش كلمة كلمة.',
      items: [
        { w: 'the smell of rain',            ar: 'رِيحة المطر',                    ipa: '/ðə smel əv reɪn/',                t: 'phrase' },
        { w: 'the sound of raindrops',       ar: 'صوت قطرات المطر',                ipa: '/ðə saʊnd əv ˈreɪndrɒps/',          t: 'phrase' },
        { w: 'a warm cup of tea',            ar: 'كوباية شاي دافية',                ipa: '/ə wɔːm kʌp əv tiː/',               t: 'phrase' },
        { w: 'cozy evenings',                ar: 'أمسيات دافية ومرِيحة',            ipa: '/ˈkəʊzi ˈiːvnɪŋz/',                 t: 'phrase' },
        { w: 'rainy mornings',               ar: 'صباحات ممطرة',                    ipa: '/ˈreɪni ˈmɔːnɪŋz/',                 t: 'phrase' },
        { w: 'the sound of thunder',         ar: 'صوت الرعد',                       ipa: '/ðə saʊnd əv ˈθʌndə/',              t: 'phrase' },
        { w: 'the streets are muddy',        ar: 'الشوارع فيها طين',                ipa: '/ðə striːts ə ˈmʌdi/',              t: 'sentence' },
        { w: "it's too cold to go out",      ar: 'الجو بارد لدرجة إنك ما تقدرش تخرج', ipa: '/ɪts tuː kəʊld tə ɡəʊ aʊt/',        t: 'sentence' },
        { w: "I'm not built for this weather", ar: 'أنا مش متحمّل الجو ده خالص',    ipa: '/aɪm nɒt bɪlt fə ðɪs ˈweðə/',       t: 'sentence' },
        { w: 'all I want is a warm bed',     ar: 'كل اللي عايزه فراش دافي',         ipa: '/ɔːl aɪ wɒnt ɪz ə wɔːm bed/',       t: 'sentence' },
        { w: "it's a perfect day to stay in", ar: 'يوم مثالي تقعد فيه في البيت',     ipa: '/ɪts ə ˈpɜːfɪkt deɪ tə steɪ ɪn/',   t: 'sentence' },
        { w: 'the rain caught me off guard', ar: 'المطر فاجأني وأنا مش مستعد',       ipa: '/ðə reɪn kɔːt mi ɒf ɡɑːd/',         t: 'sentence' },
        { w: "I'm craving something warm",   ar: 'نفسي في حاجة دافية',              ipa: '/aɪm ˈkreɪvɪŋ ˈsʌmθɪŋ wɔːm/',       t: 'sentence' },
        { w: 'this weather makes me sleepy', ar: 'الجو ده بيخلّيني أنعس',            ipa: '/ðɪs ˈweðə meɪks mi ˈsliːpi/',      t: 'sentence' },
        { w: 'go for a rainy walk',          ar: 'اطلع اتمشّى تحت المطر',           ipa: '/ɡəʊ fə ə ˈreɪni wɔːk/',            t: 'phrase' },
        { w: 'light a candle',               ar: 'ولّع شمعة',                       ipa: '/laɪt ə ˈkændl/',                   t: 'phrase' }
      ]
    },

    /* ---------- ٢) صفات الجو ---------- */
    {
      id: 'weather',
      title: 'صفات الجو',
      en: 'Weather adjectives',
      icon: 'cloud',
      c: '#a78bfa',
      note: 'الصفات اللي توصف بيها الجو. اللي متكرر في «سلالم الكلمات» (freezing, cloudy, rainy, drizzle, downpour…) مش مكرر هنا.',
      items: [
        { w: 'chilly',    ar: 'بارد شوية',              ipa: '/ˈtʃɪli/',      t: 'word' },
        { w: 'frosty',    ar: 'فيه صقيع',                ipa: '/ˈfrɒsti/',     t: 'word' },
        { w: 'breezy',    ar: 'فيه نسمة هوا',            ipa: '/ˈbriːzi/',     t: 'word' },
        { w: 'foggy',     ar: 'فيه شبورة',               ipa: '/ˈfɒɡi/',       t: 'word' },
        { w: 'overcast',  ar: 'غايم تمامًا',             ipa: '/ˈəʊvəkɑːst/',  t: 'word' },
        { w: 'humid',     ar: 'رطب (فيه رطوبة)',         ipa: '/ˈhjuːmɪd/',    t: 'word' },
        { w: 'puddle',    ar: 'بركة مية صغيرة',          ipa: '/ˈpʌdl/',       t: 'word' },
        { w: 'hail',      ar: 'بَرَد (حبيبات تلج)',       ipa: '/heɪl/',        t: 'word' },
        { w: 'thunder',   ar: 'رعد',                     ipa: '/ˈθʌndə/',      t: 'word' },
        { w: 'lightning', ar: 'برق',                     ipa: '/ˈlaɪtnɪŋ/',    t: 'word' },
        { w: 'rainbow',   ar: 'قوس قزح',                 ipa: '/ˈreɪnbəʊ/',    t: 'word' }
      ]
    },

    /* ---------- ٣) هدوم الشتا ---------- */
    {
      id: 'clothes',
      title: 'هدوم الشتا',
      en: 'Winter clothes',
      icon: 'shirt',
      c: '#f472b6',
      note: 'أسامي الهدوم اللي هتلاقيها في أي محل أو كتالوج — بالأسماء المصرية اللي بنستخدمها.',
      items: [
        { w: 'sweater',    ar: 'بلوفر صوف',                  ipa: '/ˈswetə/',   t: 'word' },
        { w: 'hoodie',     ar: 'هودي (سويت شيرت بغطا راس)',  ipa: '/ˈhʊdi/',    t: 'word' },
        { w: 'coat',       ar: 'بالطو',                      ipa: '/kəʊt/',     t: 'word' },
        { w: 'scarf',      ar: 'كوفية',                      ipa: '/skɑːf/',    t: 'word' },
        { w: 'gloves',     ar: 'جوانتي',                     ipa: '/ɡlʌvz/',    t: 'word' },
        { w: 'beanie',     ar: 'طاقية صوف',                  ipa: '/ˈbiːni/',   t: 'word' },
        { w: 'boots',      ar: 'بوت (جزمة شتا)',             ipa: '/buːts/',    t: 'word' },
        { w: 'wool socks', ar: 'شرابات صوف',                 ipa: '/wʊl sɒks/', t: 'word' }
      ]
    },

    /* ---------- ٤) كلمة ← صفة (اسم + y) ---------- */
    {
      id: 'pairs',
      title: 'كلمة ← صفة',
      en: 'Noun → adjective',
      icon: 'arrow',
      c: '#34d399',
      kind: 'pairs',
      note: 'الاسم على اليمين والصفة على الشمال. دوس على أي واحدة تسمعها، وبص على الفرق في الإملاء.',
      rule: {
        title: 'القاعدة: اسم + y = صفة',
        lines: [
          { l: 'المعنى: الصفة بتقول إن الحاجة «فيها» الاسم ده أو «شبهه» — يعني مليان منه.',
            ex: ['salt → salty'] },
          { l: 'إملاء ١ — بنضيف y عادي من غير أي تغيير.',
            ex: ['stick → sticky', 'dust → dusty', 'sleep → sleepy', 'slipper → slippery'] },
          { l: 'إملاء ٢ — اسم آخره متحرك قصير + ساكن واحد: بنضاعف الساكن قبل الـy.',
            ex: ['mud → muddy', 'cat → catty'] },
          { l: 'إملاء ٣ — اسم آخره e: بنشيلها قبل الـy.',
            ex: ['noise → noisy', 'smoke → smoky', 'juice → juicy'] }
        ]
      },
      items: [
        { w: 'stick',   ar: 'عود',    adj: 'sticky',   adjAr: 'لاصق',           wIpa: '/stɪk/',      adjIpa: '/ˈstɪki/' },
        { w: 'slipper', ar: 'شبشب',   adj: 'slippery', adjAr: 'منزلق',          wIpa: '/ˈslɪpə/',    adjIpa: '/ˈslɪpəri/' },
        { w: 'fish',    ar: 'سمكة',   adj: 'fishy',    adjAr: 'مريب',           wIpa: '/fɪʃ/',       adjIpa: '/ˈfɪʃi/',   hint: 'المعنى لفّ: fishy مش «سمكي» — معناها إن الحكاية مش طبيعية.' },
        { w: 'cat',     ar: 'قطة',    adj: 'catty',    adjAr: 'حقود',           wIpa: '/kæt/',       adjIpa: '/ˈkæti/',   hint: 'برضه مش «قططي» — catty يعني بيتكلم في الناس.' },
        { w: 'mud',     ar: 'طين',    adj: 'muddy',    adjAr: 'مليان طين',      wIpa: '/mʌd/',       adjIpa: '/ˈmʌdi/' },
        { w: 'mess',    ar: 'فوضى',   adj: 'messy',    adjAr: 'ملخبط',          wIpa: '/mes/',       adjIpa: '/ˈmesi/' },
        { w: 'dust',    ar: 'تراب',   adj: 'dusty',    adjAr: 'مليان تراب',     wIpa: '/dʌst/',      adjIpa: '/ˈdʌsti/' },
        { w: 'dirt',    ar: 'وسخ',    adj: 'dirty',    adjAr: 'وسخ (صفة)',      wIpa: '/dɜːt/',      adjIpa: '/ˈdɜːti/' },
        { w: 'salt',    ar: 'ملح',    adj: 'salty',    adjAr: 'مالح',           wIpa: '/sɔːlt/',     adjIpa: '/ˈsɔːlti/' },
        { w: 'sugar',   ar: 'سكر',    adj: 'sugary',   adjAr: 'مليان سكر',      wIpa: '/ˈʃʊɡə/',     adjIpa: '/ˈʃʊɡəri/' },
        { w: 'sleep',   ar: 'نوم',    adj: 'sleepy',   adjAr: 'نعسان',          wIpa: '/sliːp/',     adjIpa: '/ˈsliːpi/', hint: 'sleepy = نعسان، مش «نايم». النايم asleep.' },
        { w: 'health',  ar: 'صحة',    adj: 'healthy',  adjAr: 'سليم / صحيح',    wIpa: '/helθ/',      adjIpa: '/ˈhelθi/' },
        { w: 'noise',   ar: 'دوشة',   adj: 'noisy',    adjAr: 'فيه دوشة',       wIpa: '/nɔɪz/',      adjIpa: '/ˈnɔɪzi/' },
        { w: 'juice',   ar: 'عصير',   adj: 'juicy',    adjAr: 'مليان عصارة',    wIpa: '/dʒuːs/',     adjIpa: '/ˈdʒuːsi/' },
        { w: 'smoke',   ar: 'دُخان',  adj: 'smoky',    adjAr: 'فيه دُخان',      wIpa: '/sməʊk/',     adjIpa: '/ˈsməʊki/' }
      ]
    },

    /* ---------- ٥) عيلة الكلمة (لواحق -ful / -less / -ly) ---------- */
    {
      id: 'families',
      title: 'عيلة الكلمة',
      en: 'Word family',
      icon: 'family',
      c: '#fbbf24',
      kind: 'family',
      note: 'الكلمة الأصلية على اليمين، وتلات فروع طالعة منها على الشمال. ملاحظة: beauty وpeace وsuccess مفيش منهم -less في الإنجليزي، عشان كده مش موجودين هنا.',
      rule: {
        title: 'القاعدة: اللواحق -ful / -less / -ly',
        lines: [
          { l: '-ful = فيه أو مليان بالحاجة (صفة).', ex: ['hope → hopeful'] },
          { l: '-less = من غير الحاجة خالص (صفة).', ex: ['hope → hopeless'] },
          { l: '-ly = بطريقة… (ظرف بيوصف الفعل).', ex: ['hopeful → hopefully'] },
          { l: 'خد بالك: الـ-ly بتتضاف على الصفة مش على الاسم. وإملاء: الاسم اللي آخره y بيتحول i قبل -ful.', ex: ['beauty → beautiful'] }
        ]
      },
      items: [
        { w: 'hope', ar: 'أمل', ipa: '/həʊp/', forms: [
          { s: '-ful',  w: 'hopeful',    ar: 'متفائل',                  ipa: '/ˈhəʊpfəl/' },
          { s: '-less', w: 'hopeless',   ar: 'فاقد الأمل',               ipa: '/ˈhəʊpləs/' },
          { s: '-ly',   w: 'hopefully',  ar: 'نأمل إن / على أمل',        ipa: '/ˈhəʊpfəli/' } ] },
        { w: 'power', ar: 'قوة', ipa: '/ˈpaʊə/', forms: [
          { s: '-ful',  w: 'powerful',   ar: 'قوي',                      ipa: '/ˈpaʊəfəl/' },
          { s: '-less', w: 'powerless',  ar: 'بلا قوة',                  ipa: '/ˈpaʊələs/' },
          { s: '-ly',   w: 'powerfully', ar: 'بقوة',                     ipa: '/ˈpaʊəfəli/' } ] },
        { w: 'use', ar: 'يستخدم', ipa: '/juːz/', forms: [
          { s: '-ful',  w: 'useful',     ar: 'مفيد',                     ipa: '/ˈjuːsfəl/' },
          { s: '-less', w: 'useless',    ar: 'عديم الفائدة',             ipa: '/ˈjuːsləs/' },
          { s: '-ly',   w: 'usefully',   ar: 'بطريقة مفيدة',             ipa: '/ˈjuːsfəli/' } ] },
        { w: 'thought', ar: 'فكرة', ipa: '/θɔːt/', forms: [
          { s: '-ful',  w: 'thoughtful',   ar: 'مُراعي لمشاعر الآخرين',  ipa: '/ˈθɔːtfəl/' },
          { s: '-less', w: 'thoughtless',  ar: 'غير مُراعي',             ipa: '/ˈθɔːtləs/' },
          { s: '-ly',   w: 'thoughtfully', ar: 'بتفكير واهتمام',         ipa: '/ˈθɔːtfəli/' } ] },
        { w: 'care', ar: 'اهتمام', ipa: '/keə/', forms: [
          { s: '-ful',  w: 'careful',    ar: 'حريص',                     ipa: '/ˈkeəfəl/' },
          { s: '-less', w: 'careless',   ar: 'مهمل',                     ipa: '/ˈkeələs/' },
          { s: '-ly',   w: 'carefully',  ar: 'بحَرص',                    ipa: '/ˈkeəfəli/' } ] },
        { w: 'help', ar: 'مساعدة', ipa: '/help/', forms: [
          { s: '-ful',  w: 'helpful',    ar: 'مفيد / بيساعد',            ipa: '/ˈhelpfəl/' },
          { s: '-less', w: 'helpless',   ar: 'عاجز',                     ipa: '/ˈhelpləs/' },
          { s: '-ly',   w: 'helpfully',  ar: 'بطريقة مفيدة',             ipa: '/ˈhelpfəli/' } ] },
        { w: 'harm', ar: 'ضرر', ipa: '/hɑːm/', forms: [
          { s: '-ful',  w: 'harmful',    ar: 'ضار',                      ipa: '/ˈhɑːmfəl/' },
          { s: '-less', w: 'harmless',   ar: 'غير ضار',                  ipa: '/ˈhɑːmləs/' },
          { s: '-ly',   w: 'harmlessly', ar: 'من غير ضرر',               ipa: '/ˈhɑːmləsli/' } ] },
        { w: 'fear', ar: 'خوف', ipa: '/fɪə/', forms: [
          { s: '-ful',  w: 'fearful',    ar: 'خايف',                     ipa: '/ˈfɪəfəl/' },
          { s: '-less', w: 'fearless',   ar: 'جسور (بلا خوف)',           ipa: '/ˈfɪələs/' },
          { s: '-ly',   w: 'fearlessly', ar: 'بجسارة',                   ipa: '/ˈfɪələsli/' } ] },
        { w: 'pain', ar: 'ألم', ipa: '/peɪn/', forms: [
          { s: '-ful',  w: 'painful',    ar: 'مؤلم',                     ipa: '/ˈpeɪnfəl/' },
          { s: '-less', w: 'painless',   ar: 'من غير ألم',               ipa: '/ˈpeɪnləs/' },
          { s: '-ly',   w: 'painfully',  ar: 'بشكل مؤلم',                ipa: '/ˈpeɪnfəli/' } ] },
        { w: 'color', ar: 'لون', ipa: '/ˈkʌlə/', forms: [
          { s: '-ful',  w: 'colorful',   ar: 'مليان ألوان',              ipa: '/ˈkʌləfəl/' },
          { s: '-less', w: 'colorless',  ar: 'بلا لون',                  ipa: '/ˈkʌlələs/' },
          { s: '-ly',   w: 'colorfully', ar: 'بألوان زاهية',             ipa: '/ˈkʌləfəli/' } ] },
        { w: 'joy', ar: 'فرحة', ipa: '/dʒɔɪ/', forms: [
          { s: '-ful',  w: 'joyful',     ar: 'مبسوط',                    ipa: '/ˈdʒɔɪfəl/' },
          { s: '-less', w: 'joyless',    ar: 'بلا فرحة',                 ipa: '/ˈdʒɔɪləs/' },
          { s: '-ly',   w: 'joyfully',   ar: 'بفرحة',                    ipa: '/ˈdʒɔɪfəli/' } ] },
        { w: 'thank', ar: 'شكر', ipa: '/θæŋk/', forms: [
          { s: '-ful',  w: 'thankful',   ar: 'ممتن',                     ipa: '/ˈθæŋkfəl/' },
          { s: '-less', w: 'thankless',  ar: 'ناكر الجميل',              ipa: '/ˈθæŋkləs/' },
          { s: '-ly',   w: 'thankfully', ar: 'بامتنان / لحسن الحظ',      ipa: '/ˈθæŋkfəli/' } ] },
        { w: 'shame', ar: 'عار', ipa: '/ʃeɪm/', forms: [
          { s: '-ful',  w: 'shameful',   ar: 'مخزي',                     ipa: '/ˈʃeɪmfəl/' },
          { s: '-less', w: 'shameless',  ar: 'وقح (بلا حياء)',           ipa: '/ˈʃeɪmləs/' },
          { s: '-ly',   w: 'shamefully', ar: 'بشكل مخزي',                ipa: '/ˈʃeɪmfəli/' } ] }
      ]
    },

    /* ---------- ٦) انجليزي عادي ← انجليزي محترف ---------- */
    {
      id: 'native',
      title: 'انجليزي عادي ← محترف',
      en: 'Plain → native',
      icon: 'chat',
      c: '#60a5fa',
      kind: 'native',
      note: 'نفس المعنى، بس بالصياغة اللي الناس بتتكلم بيها فعلاً. اللي على اليمين اللي بتتعلمه في الكتب، واللي على الشمال اللي هتسمعه في الشارع.',
      items: [
        { w: 'think about it', ar: 'فكر في الموضوع', ipa: '/θɪŋk əˈbaʊt ɪt/', nat: 'sleep on it', natIpa: '/sliːp ɒn ɪt/',
          use: 'بتتقال لما تحتاج ليلة تفكر فيها قبل ما ترد على قرار.' },
        { w: 'how are you', ar: 'إزيك', ipa: '/haʊ ə juː/', nat: "what's up", natIpa: '/wɒts ʌp/',
          use: 'مع أصحابك وزمايلك. مش في إيميل رسمي ولا مع مدير كبير.' },
        { w: 'calm down', ar: 'اهدى', ipa: '/kɑːm daʊn/', nat: 'take it easy', natIpa: '/teɪk ɪt ˈiːzi/',
          use: 'calm down بتبان أمر وممكن تزعّل حد — take it easy ألطف بكتير.' },
        { w: 'have a nice day', ar: 'يومك سعيد', ipa: '/hæv ə naɪs deɪ/', nat: 'have a good one', natIpa: '/hæv ə ɡʊd wʌn/',
          use: 'في المحل أو الكافيه، أو وداع سريع بين زمايل الشغل.' },
        { w: 'sorry', ar: 'أسف', ipa: '/ˈsɒri/', nat: 'my bad', natIpa: '/maɪ bæd/',
          use: 'بين أصحابك على غلطة صغيرة. مش في إيميل لشخص كبير ولا في موقف رسمي.' },
        { w: "that's so cool", ar: 'ده جامد جدًا', ipa: '/ðæts səʊ kuːl/', nat: "that's sick", natIpa: '/ðæts sɪk/',
          use: 'slang بين أصحابك. sick هنا معناها «جامد» مش «مريض». مش في موقف رسمي.' },
        { w: 'I made a mistake', ar: 'أنا غلطت', ipa: '/aɪ meɪd ə mɪˈsteɪk/', nat: 'I screwed up', natIpa: '/aɪ skruːd ʌp/',
          use: 'مع فريقك أو أصحابك على غلطة حصلت. مش في إيميل رسمي لعميل.' },
        { w: "let's finish", ar: 'خلّينا نخلص', ipa: '/lets ˈfɪnɪʃ/', nat: "let's wrap it up", natIpa: '/lets ræp ɪt ʌp/',
          use: 'في اجتماع أو شغل، لما تكون خلصت النقاط وعايز تقفل.' },
        { w: 'can you repeat?', ar: 'تقدر تعيد؟', ipa: '/kæn juː rɪˈpiːt/', nat: 'come again?', natIpa: '/kʌm əˈɡen/',
          use: 'كلام يومي بين أصحابك. في موقف رسمي الأفضل: could you repeat that?' },
        { w: 'are you crazy?', ar: 'إنت مجنون؟', ipa: '/ɑː juː ˈkreɪzi/', nat: 'are you nuts?', natIpa: '/ɑː juː nʌts/',
          use: 'slang بين أصحابك، وبتبان قوية — ممكن تزعّل لو حد مش قريب منك.' }
      ]
    }

  ]
};
