/* ============================================================
   VoltHub — بيانات الفونكس (٢٢ موضوع)
   ------------------------------------------------------------
   كل موضوع = صوتين بيتلخبطوا، جنب بعض:
     sides[]   : الطرفين (٢ أو ٣) — كل طرف فيه طريقة الكتابة، النطق
                 التقريبي بالعربي، الـIPA، قاعدة قصيرة، وكلماته.
     words[]   : w = الكتابة، pr = النطق بالعربي، ipa = الرمز الصوتي،
                 ar = المعنى.
     remember  : سطر واحد بس، آخر الموضوع.
   الأمثلة مكتوبة من عندنا (كلمات شائعة من الحياة والدراسة)، مش
   منقولة من أي مرجع. النطق العربي تقريبي بأسلوب مصري مفهوم، والـIPA
   للمرجع الأمريكي/البريطاني المتعارف عليه.
   ============================================================ */
(function () {
  'use strict';

  window.VH_PHONICS = {
    version: '2026-12-22',
    topics: [
      /* 01 */
      {
        n: 1,
        id: 'tion-sion',
        title: 'tion و sion',
        sub: 'أشهر نهاية في الإنجليزي — وفيها استثناء واحد بس',
        sides: [
          {
            key: 'a', label: 'tion', head: 'tion', pron: 'شِن', ipa: '/ʃən/',
            note: 'دايمًا «شِن» — مفيش استثناء.',
            words: [
              { w: 'nation', pr: 'نيشِن', ipa: '/ˈneɪ.ʃən/', ar: 'أمة / دولة' },
              { w: 'station', pr: 'ستِيشِن', ipa: '/ˈsteɪ.ʃən/', ar: 'محطة' },
              { w: 'action', pr: 'أَكشِن', ipa: '/ˈæk.ʃən/', ar: 'فعل / حركة' },
              { w: 'education', pr: 'إديوكِيشِن', ipa: '/ˌedʒ.uˈkeɪ.ʃən/', ar: 'تعليم' },
              { w: 'information', pr: 'إنفَرمِيشِن', ipa: '/ˌɪn.fərˈmeɪ.ʃən/', ar: 'معلومات' }
            ]
          },
          {
            key: 'b', label: 'sion', head: 'sion', pron: 'ژِن / شِن', ipa: '/ʒən/ — /ʃən/',
            note: 'قبلها حرف متحرك = «ژِن». قبلها ساكن = «شِن».',
            words: [
              { w: 'vision', pr: 'ڤِيجِن', ipa: '/ˈvɪʒ.ən/', ar: 'رؤية / نظر' },
              { w: 'decision', pr: 'دِسِيجِن', ipa: '/dɪˈsɪʒ.ən/', ar: 'قرار' },
              { w: 'television', pr: 'تِلِڤِيجِن', ipa: '/ˈtel.ə.vɪʒ.ən/', ar: 'تليفزيون' },
              { w: 'mission', pr: 'مِشِن', ipa: '/ˈmɪʃ.ən/', ar: 'مهمة' },
              { w: 'session', pr: 'سِشِن', ipa: '/ˈseʃ.ən/', ar: 'جلسة' }
            ]
          }
        ],
        remember: 'tion = «شِن» على طول. sion = «ژِن» بعد متحرك (vision)، و«شِن» بعد ساكن (mission).'
      },

      /* 02 */
      {
        n: 2,
        id: 'ay-ey',
        title: 'ay و ey',
        sub: 'نفس الصوت تقريبًا — الفرق في الكتابة والاستثناءات',
        sides: [
          {
            key: 'a', label: 'ay', head: 'ay', pron: 'ـَيْ', ipa: '/eɪ/',
            note: 'بتيجي في آخر الكلمة، وصوتها «ـَيْ» ممدودة.',
            words: [
              { w: 'day', pr: 'دَيْ', ipa: '/deɪ/', ar: 'يوم' },
              { w: 'play', pr: 'بلَيْ', ipa: '/pleɪ/', ar: 'يلعب' },
              { w: 'say', pr: 'سَيْ', ipa: '/seɪ/', ar: 'يقول' },
              { w: 'stay', pr: 'ستَيْ', ipa: '/steɪ/', ar: 'يفضل / يقعد' },
              { w: 'today', pr: 'تُودَيْ', ipa: '/təˈdeɪ/', ar: 'النهارده' }
            ]
          },
          {
            key: 'b', label: 'ey', head: 'ey', pron: 'ـَيْ', ipa: '/eɪ/',
            note: 'نفس الصوت في الأغلب، بس فيه كلمات بتتغير (key، money).',
            words: [
              { w: 'they', pr: 'ذَيْ', ipa: '/ðeɪ/', ar: 'هم' },
              { w: 'grey', pr: 'جرَيْ', ipa: '/ɡreɪ/', ar: 'رمادي' },
              { w: 'obey', pr: 'أوبَيْ', ipa: '/əˈbeɪ/', ar: 'يطيع' },
              { w: 'key', pr: 'كِي', ipa: '/kiː/', ar: 'مفتاح (استثناء)' },
              { w: 'money', pr: 'مَنِي', ipa: '/ˈmʌn.i/', ar: 'فلوس (استثناء)' }
            ]
          }
        ],
        remember: 'ay و ey الاتنين «ـَيْ». بس key = «كِي» وmoney = «مَنِي».'
      },

      /* 03 */
      {
        n: 3,
        id: 'the',
        title: 'نطق the',
        sub: 'حرفين بس — وصوتين، والقاعدة سهلة',
        sides: [
          {
            key: 'a', label: 'the + ساكن', head: 'the book', pron: 'ذَ', ipa: '/ðə/',
            note: 'لو الكلمة اللي بعدها بتبدأ بصوت ساكن: «ذَ» خفيفة.',
            words: [
              { w: 'the book', pr: 'ذَ بوك', ipa: '/ðə bʊk/', ar: 'الكتاب' },
              { w: 'the car', pr: 'ذَ كار', ipa: '/ðə kɑːr/', ar: 'العربية' },
              { w: 'the house', pr: 'ذَ هاوس', ipa: '/ðə haʊs/', ar: 'البيت' },
              { w: 'the university', pr: 'ذَ يونِڤيرسيتي', ipa: '/ðə ˌjuː.nɪˈvɜː.sə.ti/', ar: 'الجامعة' },
              { w: 'the game', pr: 'ذَ جيم', ipa: '/ðə ɡeɪm/', ar: 'اللعبة' }
            ]
          },
          {
            key: 'b', label: 'the + متحرك', head: 'the apple', pron: 'ذي', ipa: '/ði/',
            note: 'لو اللي بعدها بتبدأ بصوت متحرك (a, e, i, o, u): «ذي».',
            words: [
              { w: 'the apple', pr: 'ذي آپِل', ipa: '/ði ˈæp.əl/', ar: 'التفاحة' },
              { w: 'the end', pr: 'ذي إند', ipa: '/ði end/', ar: 'النهاية' },
              { w: 'the hour', pr: 'ذي آوَر', ipa: '/ði ˈaʊ.ər/', ar: 'الساعة' },
              { w: 'the idea', pr: 'ذي آيديا', ipa: '/ði aɪˈdɪə/', ar: 'الفكرة' },
              { w: 'the office', pr: 'ذي أوفِس', ipa: '/ði ˈɒf.ɪs/', ar: 'المكتب' }
            ]
          }
        ],
        remember: 'the قبل ساكن = «ذَ»، وقبل متحرك = «ذي». الجامعة university بتاخد «ذَ» لأن صوتها بيبدأ بـ«ي».'
      },

      /* 04 */
      {
        n: 4,
        id: 'ai-ee',
        title: 'ai و ee',
        sub: 'الاتنين مدّ — بس واحد «ـَيْ» والتاني «ـِي»',
        sides: [
          {
            key: 'a', label: 'ai', head: 'ai', pron: 'ـَيْ', ipa: '/eɪ/',
            note: 'مدّ قصير منفتح، زي «إيه» من غير شفايف مضمومة.',
            words: [
              { w: 'rain', pr: 'رَيْن', ipa: '/reɪn/', ar: 'مطر' },
              { w: 'train', pr: 'ترَيْن', ipa: '/treɪn/', ar: 'قطر' },
              { w: 'wait', pr: 'وَيْت', ipa: '/weɪt/', ar: 'يستنى' },
              { w: 'main', pr: 'مَيْن', ipa: '/meɪn/', ar: 'أساسي' },
              { w: 'email', pr: 'إيمَيْل', ipa: '/ˈiː.meɪl/', ar: 'إيميل' }
            ]
          },
          {
            key: 'b', label: 'ee', head: 'ee', pron: 'ـِي', ipa: '/iː/',
            note: 'مدّ طويل مبتسم — زي «إِي» بالابتسامة.',
            words: [
              { w: 'see', pr: 'سِي', ipa: '/siː/', ar: 'يشوف' },
              { w: 'tree', pr: 'ترِي', ipa: '/triː/', ar: 'شجرة' },
              { w: 'need', pr: 'نِيد', ipa: '/niːd/', ar: 'محتاج' },
              { w: 'week', pr: 'وِيك', ipa: '/wiːk/', ar: 'أسبوع' },
              { w: 'green', pr: 'جرِين', ipa: '/ɡriːn/', ar: 'أخضر' }
            ]
          }
        ],
        remember: 'ai = «ـَيْ» زي rain. ee = «ـِي» طويلة زي tree. الفرق إن شفايفك بتفتح في ai وبتتشد في ee.'
      },

      /* 05 */
      {
        n: 5,
        id: 'ph-wh',
        title: 'ph و wh',
        sub: 'حرفين مكتوبين — وصوت تالت خالص',
        sides: [
          {
            key: 'a', label: 'ph', head: 'ph', pron: 'ف', ipa: '/f/',
            note: 'ph = «ف» على طول. مفيش «پ» في الإنجليزي الأصلي.',
            words: [
              { w: 'phone', pr: 'فون', ipa: '/fəʊn/', ar: 'تليفون' },
              { w: 'photo', pr: 'فوتو', ipa: '/ˈfəʊ.təʊ/', ar: 'صورة' },
              { w: 'graph', pr: 'جراف', ipa: '/ɡrɑːf/', ar: 'رسم بياني' },
              { w: 'elephant', pr: 'إلِفَنت', ipa: '/ˈel.ɪ.fənt/', ar: 'فيل' },
              { w: 'physics', pr: 'فيزيكس', ipa: '/ˈfɪz.ɪks/', ar: 'فيزياء' }
            ]
          },
          {
            key: 'b', label: 'wh', head: 'wh', pron: 'و', ipa: '/w/',
            note: 'wh = «و» في الأغلب، ما عدا who وwhole.',
            words: [
              { w: 'what', pr: 'وُت', ipa: '/wɒt/', ar: 'إيه' },
              { w: 'when', pr: 'وِن', ipa: '/wen/', ar: 'امتى' },
              { w: 'where', pr: 'وير', ipa: '/weər/', ar: 'فين' },
              { w: 'white', pr: 'وايت', ipa: '/waɪt/', ar: 'أبيض' },
              { w: 'who', pr: 'هو', ipa: '/huː/', ar: 'مين (استثناء)' }
            ]
          }
        ],
        remember: 'ph = «ف» (phone = فون)، وwh = «و» (what = وُت) — إلا who = «هو».'
      },

      /* 06 */
      {
        n: 6,
        id: 'oi-oy',
        title: 'oi و oy',
        sub: 'نفس الصوت بالظبط — الفرق في مكانه في الكلمة',
        sides: [
          {
            key: 'a', label: 'oi', head: 'oi', pron: 'أوي', ipa: '/ɔɪ/',
            note: 'oi بتيجي في وسط الكلمة.',
            words: [
              { w: 'coin', pr: 'كوين', ipa: '/kɔɪn/', ar: 'عملة معدنية' },
              { w: 'oil', pr: 'أويل', ipa: '/ɔɪl/', ar: 'زيت' },
              { w: 'boil', pr: 'بويل', ipa: '/bɔɪl/', ar: 'يغلي' },
              { w: 'noise', pr: 'نويز', ipa: '/nɔɪz/', ar: 'ضوضاء' },
              { w: 'point', pr: 'بوينت', ipa: '/pɔɪnt/', ar: 'نقطة' }
            ]
          },
          {
            key: 'b', label: 'oy', head: 'oy', pron: 'أوي', ipa: '/ɔɪ/',
            note: 'oy بتيجي في آخر الكلمة.',
            words: [
              { w: 'boy', pr: 'بوي', ipa: '/bɔɪ/', ar: 'ولد' },
              { w: 'toy', pr: 'توي', ipa: '/tɔɪ/', ar: 'لعبة' },
              { w: 'enjoy', pr: 'إنجوي', ipa: '/ɪnˈdʒɔɪ/', ar: 'يستمتع' },
              { w: 'employ', pr: 'إمبلوي', ipa: '/ɪmˈplɔɪ/', ar: 'يوظّف' },
              { w: 'royal', pr: 'رويال', ipa: '/ˈrɔɪ.əl/', ar: 'ملكي' }
            ]
          }
        ],
        remember: 'oi و oy نفس الصوت «أوي»: oi في النص، oy في الآخر.'
      },

      /* 07 */
      {
        n: 7,
        id: 'oo',
        title: 'oo — قصيرة وطويلة',
        sub: 'نفس الحرفين، والصوت بيتغير حسب الكلمة',
        sides: [
          {
            key: 'a', label: 'oo قصيرة', head: 'book', pron: 'و', ipa: '/ʊ/',
            note: '«و» قصيرة من غير ما تمد. غالبًا قبل k وd.',
            words: [
              { w: 'book', pr: 'بوك', ipa: '/bʊk/', ar: 'كتاب' },
              { w: 'look', pr: 'لوك', ipa: '/lʊk/', ar: 'يبص / يشوف' },
              { w: 'good', pr: 'جود', ipa: '/ɡʊd/', ar: 'كويس' },
              { w: 'foot', pr: 'فوت', ipa: '/fʊt/', ar: 'قدم' },
              { w: 'cook', pr: 'كوك', ipa: '/kʊk/', ar: 'يطبخ' }
            ]
          },
          {
            key: 'b', label: 'oo طويلة', head: 'food', pron: 'وو', ipa: '/uː/',
            note: '«وو» ممدودة، شفايفك مستديرة ومشدودة.',
            words: [
              { w: 'food', pr: 'فوود', ipa: '/fuːd/', ar: 'أكل' },
              { w: 'moon', pr: 'مون', ipa: '/muːn/', ar: 'قمر' },
              { w: 'school', pr: 'سكول', ipa: '/skuːl/', ar: 'مدرسة' },
              { w: 'room', pr: 'روم', ipa: '/ruːm/', ar: 'أوضة' },
              { w: 'tooth', pr: 'توث', ipa: '/tuːθ/', ar: 'سنة' }
            ]
          }
        ],
        remember: 'book = «بوك» قصيرة، food = «فوود» طويلة. مفيش قاعدة كاملة — احفظ الكلمة.'
      },

      /* 08 */
      {
        n: 8,
        id: 'sh-ch',
        title: 'sh و ch',
        sub: 'ش ناعمة قصاد تش',
        sides: [
          {
            key: 'a', label: 'sh', head: 'sh', pron: 'ش', ipa: '/ʃ/',
            note: 'ش ساكنة لوحدها، من غير تاء قبلها.',
            words: [
              { w: 'ship', pr: 'شيب', ipa: '/ʃɪp/', ar: 'سفينة' },
              { w: 'shop', pr: 'شوب', ipa: '/ʃɒp/', ar: 'محل' },
              { w: 'wash', pr: 'واش', ipa: '/wɒʃ/', ar: 'يغسل' },
              { w: 'fish', pr: 'فيش', ipa: '/fɪʃ/', ar: 'سمك' },
              { w: 'English', pr: 'إنجليش', ipa: '/ˈɪŋ.ɡlɪʃ/', ar: 'إنجليزي' }
            ]
          },
          {
            key: 'b', label: 'ch', head: 'ch', pron: 'تش', ipa: '/tʃ/',
            note: 'فيها «ت» خفيفة قبل الشين، وشفتك بتطلع لقدام.',
            words: [
              { w: 'chair', pr: 'تشير', ipa: '/tʃeər/', ar: 'كرسي' },
              { w: 'cheap', pr: 'تشيب', ipa: '/tʃiːp/', ar: 'رخيص' },
              { w: 'teacher', pr: 'تيتشَر', ipa: '/ˈtiː.tʃər/', ar: 'مدرس' },
              { w: 'watch', pr: 'واتش', ipa: '/wɒtʃ/', ar: 'ساعة / يتفرج' },
              { w: 'lunch', pr: 'لانتش', ipa: '/lʌntʃ/', ar: 'غدا' }
            ]
          }
        ],
        remember: 'sh = «ش» بس. ch = «تش» فيها تاء: chair = «تشير» مش «شير».'
      },

      /* 09 */
      {
        n: 9,
        id: 'silent-b',
        title: 'الـb الصامتة',
        sub: 'بتتكتب ومش بتتنطق — في آخر الكلمة بعد m',
        sides: [
          {
            key: 'a', label: 'b ساكتة', head: 'climb', pron: 'كلايم', ipa: '/klaɪm/',
            note: 'b ساكتة بعد m، وفي debt وdoubt وsubtle.',
            words: [
              { w: 'climb', pr: 'كلايم', ipa: '/klaɪm/', ar: 'يتسلق' },
              { w: 'comb', pr: 'كوم', ipa: '/kəʊm/', ar: 'مشط' },
              { w: 'debt', pr: 'دِت', ipa: '/det/', ar: 'دين' },
              { w: 'doubt', pr: 'داوت', ipa: '/daʊt/', ar: 'شك' },
              { w: 'subtle', pr: 'سَتِل', ipa: '/ˈsʌt.əl/', ar: 'دقيق / خفي' }
            ]
          },
          {
            key: 'b', label: 'b منطوقة', head: 'club', pron: 'كلَب', ipa: '/klʌb/',
            note: 'أي b مش في الحالات دي بتتنطق عادي.',
            words: [
              { w: 'club', pr: 'كلَب', ipa: '/klʌb/', ar: 'نادي' },
              { w: 'job', pr: 'جوب', ipa: '/dʒɒb/', ar: 'شغل' },
              { w: 'lab', pr: 'لاب', ipa: '/læb/', ar: 'معمل' },
              { w: 'crab', pr: 'كراب', ipa: '/kræb/', ar: 'كابوريا' },
              { w: 'robe', pr: 'روب', ipa: '/rəʊb/', ar: 'روب / عباية' }
            ]
          }
        ],
        remember: 'b بعد m أو قبل t ساكتة: comb = «كوم»، debt = «دِت»، doubt = «داوت».'
      },

      /* 10 */
      {
        n: 10,
        id: 'a-ll',
        title: 'a قبل ll بتطلع «أو»',
        sub: 'all مش «آل» — دي «أول»',
        sides: [
          {
            key: 'a', label: 'a + ll', head: 'all', pron: 'أو', ipa: '/ɔːl/',
            note: 'a قبل ll (أو قبل l + ساكن) بتطلع «أو» ممدودة.',
            words: [
              { w: 'all', pr: 'أول', ipa: '/ɔːl/', ar: 'كل' },
              { w: 'ball', pr: 'بول', ipa: '/bɔːl/', ar: 'كورة' },
              { w: 'call', pr: 'كول', ipa: '/kɔːl/', ar: 'يتصل / ينادي' },
              { w: 'tall', pr: 'تول', ipa: '/tɔːl/', ar: 'طويل' },
              { w: 'small', pr: 'سمول', ipa: '/smɔːl/', ar: 'صغير' }
            ]
          },
          {
            key: 'b', label: 'a عادي', head: 'cat', pron: 'آ / أَ', ipa: '/æ/',
            note: 'a لوحدها = «آ» قصيرة مفتوحة.',
            words: [
              { w: 'cat', pr: 'كات', ipa: '/kæt/', ar: 'قطة' },
              { w: 'map', pr: 'ماب', ipa: '/mæp/', ar: 'خريطة' },
              { w: 'hand', pr: 'هاند', ipa: '/hænd/', ar: 'إيد' },
              { w: 'bag', pr: 'باج', ipa: '/bæɡ/', ar: 'شنطة' },
              { w: 'happy', pr: 'هابي', ipa: '/ˈhæp.i/', ar: 'مبسوط' }
            ]
          }
        ],
        remember: 'a قبل ll بتطلع «أو»: all = «أول»، ball = «بول».'
      },

      /* 11 */
      {
        n: 11,
        id: 'ow',
        title: 'ow — «آو» ولا «أو»',
        sub: 'نفس الحرفين، والصوت بيتقلب',
        sides: [
          {
            key: 'a', label: 'ow = آو', head: 'cow', pron: 'آو', ipa: '/aʊ/',
            note: 'زي «آو» في «أوطة» — فمك بيفتح لتحت.',
            words: [
              { w: 'cow', pr: 'كاو', ipa: '/kaʊ/', ar: 'بقرة' },
              { w: 'now', pr: 'ناو', ipa: '/naʊ/', ar: 'دلوقتي' },
              { w: 'how', pr: 'هاو', ipa: '/haʊ/', ar: 'إزاي' },
              { w: 'town', pr: 'تاون', ipa: '/taʊn/', ar: 'مدينة صغيرة' },
              { w: 'brown', pr: 'براون', ipa: '/braʊn/', ar: 'بني' }
            ]
          },
          {
            key: 'b', label: 'ow = أو', head: 'snow', pron: 'أو', ipa: '/əʊ/',
            note: 'زي «أو» في «أوضة» — شفايفك بتستدير.',
            words: [
              { w: 'snow', pr: 'سنو', ipa: '/snəʊ/', ar: 'تلج' },
              { w: 'know', pr: 'نَو', ipa: '/nəʊ/', ar: 'يعرف' },
              { w: 'show', pr: 'شو', ipa: '/ʃəʊ/', ar: 'يعرض / برنامج' },
              { w: 'low', pr: 'لو', ipa: '/ləʊ/', ar: 'واطي' },
              { w: 'window', pr: 'ويندو', ipa: '/ˈwɪn.dəʊ/', ar: 'شباك' }
            ]
          }
        ],
        remember: 'cow = «كاو» بفم مفتوح، snow = «سنو» بشفايف مستديرة. مفيش قاعدة — الكلمة هي اللي بتحكم.'
      },

      /* 12 */
      {
        n: 12,
        id: 'silent-g',
        title: 'الـg الصامتة',
        sub: 'gn و gh — الـg بتتكتب ومش بتتنطق',
        sides: [
          {
            key: 'a', label: 'g ساكتة', head: 'sign', pron: 'ساين', ipa: '/saɪn/',
            note: 'g قبل n، أو جوّه gh، غالبًا ساكتة.',
            words: [
              { w: 'sign', pr: 'ساين', ipa: '/saɪn/', ar: 'علامة / يوقّع' },
              { w: 'night', pr: 'نايت', ipa: '/naɪt/', ar: 'ليل' },
              { w: 'light', pr: 'لايت', ipa: '/laɪt/', ar: 'نور / خفيف' },
              { w: 'foreign', pr: 'فورِن', ipa: '/ˈfɒr.ən/', ar: 'أجنبي' },
              { w: 'daughter', pr: 'دوتَر', ipa: '/ˈdɔː.tər/', ar: 'بنت (ابنة)' }
            ]
          },
          {
            key: 'b', label: 'g منطوقة', head: 'game', pron: 'ج', ipa: '/ɡ/',
            note: 'g لوحدها في أول الكلمة بتتنطق «ج» مصرية.',
            words: [
              { w: 'game', pr: 'جيم', ipa: '/ɡeɪm/', ar: 'لعبة' },
              { w: 'go', pr: 'جو', ipa: '/ɡəʊ/', ar: 'يذهب' },
              { w: 'big', pr: 'بيج', ipa: '/bɪɡ/', ar: 'كبير' },
              { w: 'green', pr: 'جرين', ipa: '/ɡriːn/', ar: 'أخضر' },
              { w: 'dog', pr: 'دوج', ipa: '/dɒɡ/', ar: 'كلب' }
            ]
          }
        ],
        remember: 'gn و gh غالبًا الـg ساكتة: sign = «ساين»، night = «نايت».'
      },

      /* 13 */
      {
        n: 13,
        id: 'silent-l',
        title: 'الـl الصامتة',
        sub: 'walk مش «وولك»',
        sides: [
          {
            key: 'a', label: 'l ساكتة', head: 'walk', pron: 'ووك', ipa: '/wɔːk/',
            note: 'l قبل k، أو قبل f/m في نفس المقطع، بتبقى ساكتة.',
            words: [
              { w: 'walk', pr: 'ووك', ipa: '/wɔːk/', ar: 'يمشي' },
              { w: 'talk', pr: 'توك', ipa: '/tɔːk/', ar: 'يتكلم' },
              { w: 'half', pr: 'هاف', ipa: '/hɑːf/', ar: 'نص' },
              { w: 'calm', pr: 'كام', ipa: '/kɑːm/', ar: 'هادي' },
              { w: 'salmon', pr: 'سامَن', ipa: '/ˈsæm.ən/', ar: 'سلمون' }
            ]
          },
          {
            key: 'b', label: 'l منطوقة', head: 'lamp', pron: 'ل', ipa: '/l/',
            note: 'l في أول الكلمة أو قبل متحرك بتتنطق عادي.',
            words: [
              { w: 'lamp', pr: 'لامب', ipa: '/læmp/', ar: 'لمبة' },
              { w: 'milk', pr: 'ميلك', ipa: '/mɪlk/', ar: 'لبن' },
              { w: 'blue', pr: 'بلو', ipa: '/bluː/', ar: 'أزرق' },
              { w: 'help', pr: 'هيلب', ipa: '/help/', ar: 'يساعد' },
              { w: 'school', pr: 'سكول', ipa: '/skuːl/', ar: 'مدرسة' }
            ]
          }
        ],
        remember: 'walk وtalk وhalf — الـl مش بتتنطق. milk وhelp — بتتنطق.'
      },

      /* 14 */
      {
        n: 14,
        id: 'mn',
        title: 'mn في آخر الكلمة',
        sub: 'autumn = «أوتُم» مش «أوتمن»',
        sides: [
          {
            key: 'a', label: 'mn في الآخر', head: 'autumn', pron: 'م', ipa: '/m/',
            note: 'آخر الكلمة mn = «م» بس، الـn ساكتة.',
            words: [
              { w: 'autumn', pr: 'أوتُم', ipa: '/ˈɔː.təm/', ar: 'الخريف' },
              { w: 'column', pr: 'كولُم', ipa: '/ˈkɒl.əm/', ar: 'عمود' },
              { w: 'hymn', pr: 'هِم', ipa: '/hɪm/', ar: 'ترنيمة' },
              { w: 'solemn', pr: 'سولِم', ipa: '/ˈsɒl.əm/', ar: 'مهيب / جاد' },
              { w: 'damn', pr: 'دام', ipa: '/dæm/', ar: 'يلعن (تعبير)' }
            ]
          },
          {
            key: 'b', label: 'n عادية', head: 'sun', pron: 'ن', ipa: '/n/',
            note: 'الـn لوحدها بتتنطق «ن» عادي.',
            words: [
              { w: 'sun', pr: 'صَن', ipa: '/sʌn/', ar: 'شمس' },
              { w: 'man', pr: 'مان', ipa: '/mæn/', ar: 'راجل' },
              { w: 'run', pr: 'رَن', ipa: '/rʌn/', ar: 'يجري' },
              { w: 'nine', pr: 'ناين', ipa: '/naɪn/', ar: 'تسعة' },
              { w: 'name', pr: 'نيم', ipa: '/neɪm/', ar: 'اسم' }
            ]
          }
        ],
        remember: 'mn في آخر الكلمة بتتنطق «م» بس: autumn = «أوتُم».'
      },

      /* 15 */
      {
        n: 15,
        id: 'ture',
        title: 'ture بتتنطق «تشر»',
        sub: 'picture مش «پيكتشور»',
        sides: [
          {
            key: 'a', label: 'ture', head: 'picture', pron: 'تشر', ipa: '/tʃər/',
            note: 'ture في آخر الكلمة = «تشر» خفيفة.',
            words: [
              { w: 'picture', pr: 'پيكتشر', ipa: '/ˈpɪk.tʃər/', ar: 'صورة' },
              { w: 'nature', pr: 'نيتشر', ipa: '/ˈneɪ.tʃər/', ar: 'طبيعة' },
              { w: 'future', pr: 'فيوتشر', ipa: '/ˈfjuː.tʃər/', ar: 'مستقبل' },
              { w: 'culture', pr: 'كالتشر', ipa: '/ˈkʌl.tʃər/', ar: 'ثقافة' },
              { w: 'mixture', pr: 'ميكستشر', ipa: '/ˈmɪks.tʃər/', ar: 'خليط' }
            ]
          },
          {
            key: 'b', label: 'sure', head: 'measure', pron: 'ژَر', ipa: '/ʒər/',
            note: 'sure بعد حرف متحرك = «ژَر» (زاي معطّشة).',
            words: [
              { w: 'measure', pr: 'ميجَر', ipa: '/ˈmeʒ.ər/', ar: 'يقيس / مقياس' },
              { w: 'pleasure', pr: 'بليجَر', ipa: '/ˈpleʒ.ər/', ar: 'متعة' },
              { w: 'treasure', pr: 'تريجَر', ipa: '/ˈtreʒ.ər/', ar: 'كنز' },
              { w: 'closure', pr: 'كلوجَر', ipa: '/ˈkləʊ.ʒər/', ar: 'إغلاق' },
              { w: 'leisure', pr: 'ليجَر', ipa: '/ˈleʒ.ər/', ar: 'وقت فراغ' }
            ]
          }
        ],
        remember: 'ture = «تشر»: picture = «پيكتشر». sure بعد متحرك = «ژَر»: measure = «ميجَر».'
      },

      /* 16 */
      {
        n: 16,
        id: 'ch-k',
        title: 'ch بتتنطق «ك»',
        sub: 'الكلمات اليونانية القديمة بتكسر القاعدة',
        sides: [
          {
            key: 'a', label: 'ch = ك', head: 'school', pron: 'ك', ipa: '/k/',
            note: 'كلمات أصلها يوناني: ch = «ك».',
            words: [
              { w: 'school', pr: 'سكول', ipa: '/skuːl/', ar: 'مدرسة' },
              { w: 'chaos', pr: 'كيوس', ipa: '/ˈkeɪ.ɒs/', ar: 'فوضى' },
              { w: 'character', pr: 'كارَكتَر', ipa: '/ˈkær.ək.tər/', ar: 'شخصية / حرف' },
              { w: 'chemistry', pr: 'كيميستري', ipa: '/ˈkem.ɪ.stri/', ar: 'كيمياء' },
              { w: 'stomach', pr: 'ستومَك', ipa: '/ˈstʌm.ək/', ar: 'معدة' }
            ]
          },
          {
            key: 'b', label: 'ch = تش', head: 'chair', pron: 'تش', ipa: '/tʃ/',
            note: 'القاعدة الأصلية: ch = «تش».',
            words: [
              { w: 'chair', pr: 'تشير', ipa: '/tʃeər/', ar: 'كرسي' },
              { w: 'cheese', pr: 'تشيز', ipa: '/tʃiːz/', ar: 'جبنة' },
              { w: 'child', pr: 'تشايلد', ipa: '/tʃaɪld/', ar: 'طفل' },
              { w: 'church', pr: 'تشيرتش', ipa: '/tʃɜːtʃ/', ar: 'كنيسة' },
              { w: 'much', pr: 'ماتش', ipa: '/mʌtʃ/', ar: 'كتير' }
            ]
          }
        ],
        remember: 'ch = «ك» في كلمات يونانية: school, chaos, chemistry, character. غير كده «تش».'
      },

      /* 17 */
      {
        n: 17,
        id: 'mb',
        title: 'mb — الـb ساكتة في الآخر بس',
        sub: 'comb «كوم» — لكن number «نَمبَر»',
        sides: [
          {
            key: 'a', label: 'mb في الآخر', head: 'comb', pron: 'م', ipa: '/m/',
            note: 'آخر الكلمة mb = «م» بس.',
            words: [
              { w: 'comb', pr: 'كوم', ipa: '/kəʊm/', ar: 'مشط' },
              { w: 'thumb', pr: 'ثَم', ipa: '/θʌm/', ar: 'إبهام' },
              { w: 'climb', pr: 'كلايم', ipa: '/klaɪm/', ar: 'يتسلق' },
              { w: 'lamb', pr: 'لام', ipa: '/læm/', ar: 'خروف' },
              { w: 'bomb', pr: 'بوم', ipa: '/bɒm/', ar: 'قنبلة' }
            ]
          },
          {
            key: 'b', label: 'mb في النص', head: 'number', pron: 'مب', ipa: '/mb/',
            note: 'لو الـb جوّه الكلمة، بتتنطق عادي.',
            words: [
              { w: 'number', pr: 'نَمبَر', ipa: '/ˈnʌm.bər/', ar: 'رقم' },
              { w: 'member', pr: 'ميمبَر', ipa: '/ˈmem.bər/', ar: 'عضو' },
              { w: 'remember', pr: 'ريميمبَر', ipa: '/rɪˈmem.bər/', ar: 'يتذكر' },
              { w: 'ambulance', pr: 'أمبيولانس', ipa: '/ˈæm.bjə.ləns/', ar: 'إسعاف' },
              { w: 'umbrella', pr: 'أمبريلا', ipa: '/ʌmˈbrel.ə/', ar: 'شمسية' }
            ]
          }
        ],
        remember: 'في آخر الكلمة الـb ساكتة (comb = «كوم»)، وفي النص بتتنطق (number = «نَمبَر»).'
      },

      /* 18 */
      {
        n: 18,
        id: 'silent-h',
        title: 'الـh الصامتة',
        sub: 'hour «آوَر» — مش «هاوَر»',
        sides: [
          {
            key: 'a', label: 'h ساكتة', head: 'hour', pron: 'آوَر', ipa: '/aʊər/',
            note: 'كلمات قليلة معروفة بس: hour, honest, honour, heir.',
            words: [
              { w: 'hour', pr: 'آوَر', ipa: '/ˈaʊ.ər/', ar: 'ساعة (وقت)' },
              { w: 'honest', pr: 'أونست', ipa: '/ˈɒn.ɪst/', ar: 'صادق' },
              { w: 'honour', pr: 'أونَر', ipa: '/ˈɒn.ər/', ar: 'شرف' },
              { w: 'heir', pr: 'إير', ipa: '/eər/', ar: 'وريث' },
              { w: 'vehicle', pr: 'ڤيكِل', ipa: '/ˈviː.ə.kəl/', ar: 'عربية / مركبة' }
            ]
          },
          {
            key: 'b', label: 'h منطوقة', head: 'house', pron: 'هاوس', ipa: '/haʊs/',
            note: 'القاعدة العامة: الـh بتتنطق.',
            words: [
              { w: 'house', pr: 'هاوس', ipa: '/haʊs/', ar: 'بيت' },
              { w: 'hand', pr: 'هاند', ipa: '/hænd/', ar: 'إيد' },
              { w: 'help', pr: 'هيلب', ipa: '/help/', ar: 'يساعد' },
              { w: 'happy', pr: 'هابي', ipa: '/ˈhæp.i/', ar: 'مبسوط' },
              { w: 'home', pr: 'هوم', ipa: '/həʊm/', ar: 'بيت / وطن' }
            ]
          }
        ],
        remember: 'hour وhonest وhonour — الـh ساكتة، وبياخدوا an: an hour.'
      },

      /* 19 */
      {
        n: 19,
        id: 'kn',
        title: 'kn بتتنطق «ن»',
        sub: 'know = «نَو» — الـk مش بتتنطق',
        sides: [
          {
            key: 'a', label: 'kn', head: 'know', pron: 'ن', ipa: '/n/',
            note: 'kn في أول الكلمة = «ن» بس.',
            words: [
              { w: 'know', pr: 'نَو', ipa: '/nəʊ/', ar: 'يعرف' },
              { w: 'knee', pr: 'نِي', ipa: '/niː/', ar: 'ركبة' },
              { w: 'knife', pr: 'نايف', ipa: '/naɪf/', ar: 'سكينة' },
              { w: 'knock', pr: 'نوك', ipa: '/nɒk/', ar: 'يخبط' },
              { w: 'knowledge', pr: 'نولِج', ipa: '/ˈnɒl.ɪdʒ/', ar: 'معرفة' }
            ]
          },
          {
            key: 'b', label: 'k', head: 'key', pron: 'ك', ipa: '/k/',
            note: 'k لوحدها = «ك».',
            words: [
              { w: 'key', pr: 'كِي', ipa: '/kiː/', ar: 'مفتاح' },
              { w: 'king', pr: 'كينج', ipa: '/kɪŋ/', ar: 'ملك' },
              { w: 'kitchen', pr: 'كيتشِن', ipa: '/ˈkɪtʃ.ən/', ar: 'مطبخ' },
              { w: 'kid', pr: 'كيد', ipa: '/kɪd/', ar: 'طفل' },
              { w: 'keep', pr: 'كيب', ipa: '/kiːp/', ar: 'يحفظ / يفضل' }
            ]
          }
        ],
        remember: 'kn في أول الكلمة = «ن»: know = «نَو»، knife = «نايف».'
      },

      /* 20 */
      {
        n: 20,
        id: 'wr',
        title: 'wr بتتنطق «ر»',
        sub: 'write = «رايت» — الـw مش بتتنطق',
        sides: [
          {
            key: 'a', label: 'wr', head: 'write', pron: 'ر', ipa: '/r/',
            note: 'wr في أول الكلمة = «ر» بس.',
            words: [
              { w: 'write', pr: 'رايت', ipa: '/raɪt/', ar: 'يكتب' },
              { w: 'wrong', pr: 'رونج', ipa: '/rɒŋ/', ar: 'غلط' },
              { w: 'wrist', pr: 'ريست', ipa: '/rɪst/', ar: 'معصم' },
              { w: 'wrap', pr: 'راب', ipa: '/ræp/', ar: 'يلف / يغلّف' },
              { w: 'wrestle', pr: 'رِسِل', ipa: '/ˈres.əl/', ar: 'يصارع' }
            ]
          },
          {
            key: 'b', label: 'w', head: 'wet', pron: 'و', ipa: '/w/',
            note: 'w لوحدها = «و».',
            words: [
              { w: 'wet', pr: 'وِت', ipa: '/wet/', ar: 'مبلول' },
              { w: 'work', pr: 'وورك', ipa: '/wɜːk/', ar: 'شغل / يشتغل' },
              { w: 'word', pr: 'وورد', ipa: '/wɜːd/', ar: 'كلمة' },
              { w: 'win', pr: 'وين', ipa: '/wɪn/', ar: 'يكسب' },
              { w: 'water', pr: 'ووتَر', ipa: '/ˈwɔː.tər/', ar: 'مياه' }
            ]
          }
        ],
        remember: 'wr في أول الكلمة = «ر»: write = «رايت»، wrong = «رونج».'
      },

      /* 21 */
      {
        n: 21,
        id: 'ea',
        title: 'ea — «إي» ولا «إِ»',
        sub: 'read «رِيد» — لكن bread «بْرِد»',
        sides: [
          {
            key: 'a', label: 'ea = إي', head: 'read', pron: 'إي', ipa: '/iː/',
            note: 'الأغلب في ea إنها «إي» ممدودة.',
            words: [
              { w: 'read', pr: 'رِيد', ipa: '/riːd/', ar: 'يقرأ' },
              { w: 'eat', pr: 'إيت', ipa: '/iːt/', ar: 'ياكل' },
              { w: 'meat', pr: 'مِيت', ipa: '/miːt/', ar: 'لحمة' },
              { w: 'tea', pr: 'تِي', ipa: '/tiː/', ar: 'شاي' },
              { w: 'beach', pr: 'بِيتش', ipa: '/biːtʃ/', ar: 'شاطئ' }
            ]
          },
          {
            key: 'b', label: 'ea = إِ', head: 'bread', pron: 'إِ', ipa: '/e/',
            note: 'مجموعة صغيرة معروفة بتبقى «إِ» قصيرة.',
            words: [
              { w: 'bread', pr: 'بْرِد', ipa: '/bred/', ar: 'عيش' },
              { w: 'head', pr: 'هِد', ipa: '/hed/', ar: 'راس' },
              { w: 'ready', pr: 'رِدي', ipa: '/ˈred.i/', ar: 'جاهز' },
              { w: 'weather', pr: 'وِثَر', ipa: '/ˈweð.ər/', ar: 'جو / طقس' },
              { w: 'health', pr: 'هِلث', ipa: '/helθ/', ar: 'صحة' }
            ]
          }
        ],
        remember: 'ea = «إي» غالبًا (read، tea)، بس bread وhead وready بتبقى «إِ» قصيرة.'
      },

      /* 22 */
      {
        n: 22,
        id: 'ed',
        title: 'ed في آخر الفعل',
        sub: '٣ أصوات — ومش «إد» غير في حالة واحدة',
        sides: [
          {
            key: 'a', label: 'ed = ت', head: 'worked', pron: 'ت', ipa: '/t/',
            note: 'بعد صوت ساكن مهموس (k, p, s, sh, ch, f) = «ت».',
            words: [
              { w: 'worked', pr: 'ووركت', ipa: '/wɜːkt/', ar: 'اشتغل' },
              { w: 'helped', pr: 'هيلبت', ipa: '/helpt/', ar: 'ساعد' },
              { w: 'watched', pr: 'واتشت', ipa: '/wɒtʃt/', ar: 'اتفرج' },
              { w: 'stopped', pr: 'ستوبت', ipa: '/stɒpt/', ar: 'وقف' },
              { w: 'washed', pr: 'واشت', ipa: '/wɒʃt/', ar: 'غسل' }
            ]
          },
          {
            key: 'b', label: 'ed = د', head: 'played', pron: 'د', ipa: '/d/',
            note: 'بعد صوت مجهور أو متحرك (l, n, y, vowel) = «د».',
            words: [
              { w: 'played', pr: 'بلَيْد', ipa: '/pleɪd/', ar: 'لعب' },
              { w: 'cleaned', pr: 'كليند', ipa: '/kliːnd/', ar: 'نضّف' },
              { w: 'opened', pr: 'أوبند', ipa: '/ˈəʊ.pənd/', ar: 'فتح' },
              { w: 'lived', pr: 'لِڤد', ipa: '/lɪvd/', ar: 'عاش' },
              { w: 'called', pr: 'كولد', ipa: '/kɔːld/', ar: 'اتصل / نادى' }
            ]
          },
          {
            key: 'c', label: 'ed = إد', head: 'wanted', pron: 'إد', ipa: '/ɪd/',
            note: 'الحالة الوحيدة اللي بتتنطق «إد»: بعد t أو d.',
            words: [
              { w: 'wanted', pr: 'وانتِد', ipa: '/ˈwɒn.tɪd/', ar: 'عايز' },
              { w: 'needed', pr: 'نيدِد', ipa: '/ˈniː.dɪd/', ar: 'محتاج' },
              { w: 'started', pr: 'ستارتِد', ipa: '/ˈstɑː.tɪd/', ar: 'بدأ' },
              { w: 'decided', pr: 'ديسايدِد', ipa: '/dɪˈsaɪ.dɪd/', ar: 'قرر' },
              { w: 'visited', pr: 'ڤيزيتِد', ipa: '/ˈvɪz.ɪ.tɪd/', ar: 'زار' }
            ]
          }
        ],
        remember: 'ed = «ت» بعد ساكن مهموس، «د» بعد متحرك أو صوت مجهور، و«إد» بعد t أو d بس.'
      }
    ]
  };
})();
