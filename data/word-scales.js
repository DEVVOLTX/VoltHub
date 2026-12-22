/* ============================================================
   VoltHub — بيانات سلالم الكلمات (١٢ سلم)
   ------------------------------------------------------------
   كل سلم = فكرة واحدة بدرجات من الأقل للأعلى:
     title  : اسم السلم بالعربي
     en     : اسم السلم بالإنجليزي (للعرض الصغير)
     icon   : مفتاح أيقونة SVG (في js/word-scales.js)
     low/high: طرفي السلم — بيفرقوا عشان تعرف اتجاه الدرجات
     steps[]: w = الكلمة، ar = المعنى، pr = النطق بالعربي،
              ipa = الرمز الصوتي، c = لون الدرجة (بيكوّن التدرّج)
   الكلمات والمعاني مكتوبة من عندنا. الستة الأولى على أفكار المرجع
   اللي بعته عمرو، والستة الأخيرة اختيارنا لمحتاج الثانوي والكلام
   اليومي (الصوت، الحجم، اليقين، الغضب، ظروف الشدة، السعر).
   ============================================================ */
(function () {
  'use strict';

  window.VH_SCALES = {
    version: '2026-12-22',
    credit: 'Design by A. Essam',
    scales: [
      /* 01 */
      {
        id: 'time',
        title: 'الوقت',
        en: 'Time of day',
        icon: 'sun',
        low: 'الفجر',
        high: 'الليل',
        steps: [
          { w: 'Dawn', ar: 'الفجر', pr: 'دون', ipa: '/dɔːn/', c: '#f7b267' },
          { w: 'Morning', ar: 'الصبح', pr: 'مورنِنج', ipa: '/ˈmɔː.nɪŋ/', c: '#7ec8e3' },
          { w: 'Noon', ar: 'الضهر', pr: 'نون', ipa: '/nuːn/', c: '#ffe066' },
          { w: 'Afternoon', ar: 'بعد الضهر', pr: 'آفتَرنون', ipa: '/ˌɑːf.təˈnuːn/', c: '#ffb703' },
          { w: 'Evening', ar: 'المسا', pr: 'إيڤنِنج', ipa: '/ˈiːv.nɪŋ/', c: '#ef6f6c' },
          { w: 'Dusk', ar: 'المغرب', pr: 'دَسك', ipa: '/dʌsk/', c: '#7b5ea7' },
          { w: 'Night', ar: 'الليل', pr: 'نايت', ipa: '/naɪt/', c: '#1b2a5b' }
        ]
      },

      /* 02 */
      {
        id: 'temperature',
        title: 'الحرارة',
        en: 'Temperature',
        icon: 'thermo',
        low: 'أبرد',
        high: 'أحر',
        steps: [
          { w: 'Freezing', ar: 'متجمّد', pr: 'فريزِنغ', ipa: '/ˈfriː.zɪŋ/', c: '#6ec6ff' },
          { w: 'Cold', ar: 'برد', pr: 'كولد', ipa: '/kəʊld/', c: '#4aa8e0' },
          { w: 'Cool', ar: 'ساقع شوية', pr: 'كول', ipa: '/kuːl/', c: '#7fd1c1' },
          { w: 'Mild', ar: 'معتدل', pr: 'مايلد', ipa: '/maɪld/', c: '#a8d5a2' },
          { w: 'Warm', ar: 'دافي', pr: 'وورم', ipa: '/wɔːm/', c: '#ffd166' },
          { w: 'Hot', ar: 'حر', pr: 'هوت', ipa: '/hɒt/', c: '#f4845f' },
          { w: 'Scorching', ar: 'حرّ لافح', pr: 'سكورتشِنغ', ipa: '/ˈskɔː.tʃɪŋ/', c: '#d62828' }
        ]
      },

      /* 03 */
      {
        id: 'weather',
        title: 'الجو',
        en: 'Weather',
        icon: 'cloud',
        low: 'صحو',
        high: 'عاصف',
        steps: [
          { w: 'Sunny', ar: 'مشمس', pr: 'سَني', ipa: '/ˈsʌn.i/', c: '#ffd166' },
          { w: 'Partly cloudy', ar: 'غيوم متفرقة', pr: 'پارتلي كلاودي', ipa: '/ˈpɑːt.li ˈklaʊ.di/', c: '#e9d8a6' },
          { w: 'Cloudy', ar: 'غايم', pr: 'كلاودي', ipa: '/ˈklaʊ.di/', c: '#b0bec5' },
          { w: 'Windy', ar: 'فيه رياح', pr: 'ويندي', ipa: '/ˈwɪn.di/', c: '#90caf9' },
          { w: 'Rainy', ar: 'ممطر', pr: 'ريني', ipa: '/ˈreɪ.ni/', c: '#64b5f6' },
          { w: 'Stormy', ar: 'عاصف', pr: 'ستورمي', ipa: '/ˈstɔː.mi/', c: '#546e7a' },
          { w: 'Snowy', ar: 'تلج', pr: 'سنوي', ipa: '/ˈsnəʊ.i/', c: '#dbeafe' }
        ]
      },

      /* 04 */
      {
        id: 'rain',
        title: 'المطر',
        en: 'Rain intensity',
        icon: 'rain',
        low: 'خفيف',
        high: 'غزير',
        steps: [
          { w: 'Drizzle', ar: 'رذاذ', pr: 'دريزِل', ipa: '/ˈdrɪz.əl/', c: '#b3e5fc' },
          { w: 'Light rain', ar: 'مطر خفيف', pr: 'لايت رين', ipa: '/laɪt reɪn/', c: '#81d4fa' },
          { w: 'Moderate rain', ar: 'مطر متوسط', pr: 'مودَرِت رين', ipa: '/ˈmɒd.ər.ət reɪn/', c: '#4fc3f7' },
          { w: 'Heavy rain', ar: 'مطر غزير', pr: 'هيڤي رين', ipa: '/ˈhev.i reɪn/', c: '#0288d1' },
          { w: 'Downpour', ar: 'وابل', pr: 'داونپور', ipa: '/ˈdaʊn.pɔːr/', c: '#01579b' },
          { w: 'Torrential rain', ar: 'مطر جارف', pr: 'تُورنشَل رين', ipa: '/təˈren.ʃəl reɪn/', c: '#0d2b45' }
        ]
      },

      /* 05 */
      {
        id: 'plant',
        title: 'نمو النبات',
        en: 'Plant growth',
        icon: 'sprout',
        low: 'بذرة',
        high: 'ثمرة',
        steps: [
          { w: 'Seed', ar: 'بذرة', pr: 'سيد', ipa: '/siːd/', c: '#8d6e63' },
          { w: 'Sprout', ar: 'برعم', pr: 'سپراوت', ipa: '/spraʊt/', c: '#a5d6a7' },
          { w: 'Seedling', ar: 'شتلة', pr: 'سيدلِنج', ipa: '/ˈsiːd.lɪŋ/', c: '#66bb6a' },
          { w: 'Young plant', ar: 'نبتة صغيرة', pr: 'يَنغ پلانت', ipa: '/jʌŋ plɑːnt/', c: '#43a047' },
          { w: 'Mature plant', ar: 'نبتة كاملة النمو', pr: 'مَتشور پلانت', ipa: '/məˈtʃʊər plɑːnt/', c: '#2e7d32' },
          { w: 'Flower', ar: 'زهرة', pr: 'فلاوَر', ipa: '/ˈflaʊ.ər/', c: '#f06292' },
          { w: 'Fruit', ar: 'ثمرة', pr: 'فروت', ipa: '/fruːt/', c: '#ef6c00' }
        ]
      },

      /* 06 */
      {
        id: 'age',
        title: 'مراحل العمر',
        en: 'Life stages',
        icon: 'person',
        low: 'مولود',
        high: 'كبير',
        steps: [
          { w: 'Newborn', ar: 'مولود', pr: 'نيوبورن', ipa: '/ˈnjuː.bɔːn/', c: '#f8bbd0' },
          { w: 'Infant', ar: 'رضيع', pr: 'إنفَنت', ipa: '/ˈɪn.fənt/', c: '#f48fb1' },
          { w: 'Toddler', ar: 'طفل بيبدأ يمشي', pr: 'تودلَر', ipa: '/ˈtɒd.lər/', c: '#ffcc80' },
          { w: 'Child', ar: 'طفل', pr: 'تشايلد', ipa: '/tʃaɪld/', c: '#81c784' },
          { w: 'Teenager', ar: 'مراهق', pr: 'تينإيجَر', ipa: '/ˈtiːn.eɪ.dʒər/', c: '#4fc3f7' },
          { w: 'Adult', ar: 'بالغ', pr: 'أدَلت', ipa: '/ˈæd.ʌlt/', c: '#5c6bc0' },
          { w: 'Senior', ar: 'كبير في السن', pr: 'سينيَر', ipa: '/ˈsiː.ni.ər/', c: '#8d6e63' }
        ]
      },

      /* 07 */
      {
        id: 'volume',
        title: 'الصوت',
        en: 'Volume',
        icon: 'speaker',
        low: 'هادي',
        high: 'عالي',
        steps: [
          { w: 'Whisper', ar: 'همس', pr: 'ويسپَر', ipa: '/ˈwɪs.pər/', c: '#b0bec5' },
          { w: 'Murmur', ar: 'كلام واطي', pr: 'مورمَر', ipa: '/ˈmɜː.mər/', c: '#90a4ae' },
          { w: 'Talk', ar: 'كلام عادي', pr: 'توك', ipa: '/tɔːk/', c: '#78909c' },
          { w: 'Call', ar: 'نداء', pr: 'كول', ipa: '/kɔːl/', c: '#ffb74d' },
          { w: 'Shout', ar: 'صياح', pr: 'شاوت', ipa: '/ʃaʊt/', c: '#ff7043' },
          { w: 'Scream', ar: 'صرخة', pr: 'سكريم', ipa: '/skriːm/', c: '#d32f2f' }
        ]
      },

      /* 08 */
      {
        id: 'size',
        title: 'الحجم',
        en: 'Size',
        icon: 'expand',
        low: 'صغير',
        high: 'ضخم',
        steps: [
          { w: 'Tiny', ar: 'صغير جدًا', pr: 'تايني', ipa: '/ˈtaɪ.ni/', c: '#b2ebf2' },
          { w: 'Small', ar: 'صغير', pr: 'سمول', ipa: '/smɔːl/', c: '#80deea' },
          { w: 'Medium', ar: 'متوسط', pr: 'ميديَم', ipa: '/ˈmiː.di.əm/', c: '#4dd0e1' },
          { w: 'Large', ar: 'كبير', pr: 'لارج', ipa: '/lɑːdʒ/', c: '#26a69a' },
          { w: 'Huge', ar: 'ضخم', pr: 'هيوج', ipa: '/hjuːdʒ/', c: '#00897b' },
          { w: 'Enormous', ar: 'عملاق', pr: 'إنورمَس', ipa: '/ɪˈnɔː.məs/', c: '#004d40' }
        ]
      },

      /* 09 */
      {
        id: 'certainty',
        title: 'اليقين',
        en: 'Certainty',
        icon: 'question',
        low: 'مستحيل',
        high: 'مؤكد',
        steps: [
          { w: 'Never', ar: 'أبدًا', pr: 'نيڤَر', ipa: '/ˈnev.ər/', c: '#b71c1c' },
          { w: 'Unlikely', ar: 'مش محتمل', pr: 'أنلايكلي', ipa: '/ʌnˈlaɪ.kli/', c: '#ef6c00' },
          { w: 'Maybe', ar: 'يمكن', pr: 'ميبي', ipa: '/ˈmeɪ.bi/', c: '#ffb74d' },
          { w: 'Possibly', ar: 'من المحتمل', pr: 'پوسبلي', ipa: '/ˈpɒs.ə.bli/', c: '#ffd54f' },
          { w: 'Probably', ar: 'غالبًا', pr: 'پراببلي', ipa: '/ˈprɒb.ə.bli/', c: '#66bb6a' },
          { w: 'Definitely', ar: 'أكيد', pr: 'ديفنِتلي', ipa: '/ˈdef.ɪ.nət.li/', c: '#2e7d32' }
        ]
      },

      /* 10 */
      {
        id: 'anger',
        title: 'الغضب',
        en: 'Anger',
        icon: 'flame',
        low: 'متضايق',
        high: 'غاضب جدًا',
        steps: [
          { w: 'Annoyed', ar: 'متضايق', pr: 'أنويد', ipa: '/əˈnɔɪd/', c: '#ffe082' },
          { w: 'Irritated', ar: 'متنرفز', pr: 'إريتيتِد', ipa: '/ˈɪr.ɪ.teɪ.tɪd/', c: '#ffcc80' },
          { w: 'Angry', ar: 'غضبان', pr: 'أنجري', ipa: '/ˈæŋ.ɡri/', c: '#ffa726' },
          { w: 'Furious', ar: 'غضبان جدًا', pr: 'فيوريَس', ipa: '/ˈfjʊə.ri.əs/', c: '#ef5350' },
          { w: 'Enraged', ar: 'هيجان غضب', pr: 'إنرِيجد', ipa: '/ɪnˈreɪdʒd/', c: '#b71c1c' }
        ]
      },

      /* 11 */
      {
        id: 'degree',
        title: 'ظروف الشدة',
        en: 'Degree adverbs',
        icon: 'gauge',
        low: 'قليل',
        high: 'بالكامل',
        steps: [
          { w: 'Slightly', ar: 'بشكل بسيط', pr: 'سلايتلي', ipa: '/ˈslaɪt.li/', c: '#b3e5fc' },
          { w: 'Fairly', ar: 'إلى حد ما', pr: 'فيرلي', ipa: '/ˈfeə.li/', c: '#81d4fa' },
          { w: 'Quite', ar: 'إلى حد كبير', pr: 'كوايت', ipa: '/kwaɪt/', c: '#4fc3f7' },
          { w: 'Very', ar: 'جدًا', pr: 'ڤيري', ipa: '/ˈver.i/', c: '#0288d1' },
          { w: 'Extremely', ar: 'للغاية', pr: 'إكستريملي', ipa: '/ɪkˈstriːm.li/', c: '#01579b' },
          { w: 'Absolutely', ar: 'تمامًا', pr: 'أبسولوتلي', ipa: '/ˈæb.sə.luːt.li/', c: '#0d2b45' }
        ]
      },

      /* 12 */
      {
        id: 'price',
        title: 'السعر',
        en: 'Price',
        icon: 'tag',
        low: 'مجاني',
        high: 'غالي جدًا',
        steps: [
          { w: 'Free', ar: 'مجاني', pr: 'فري', ipa: '/friː/', c: '#66bb6a' },
          { w: 'Cheap', ar: 'رخيص', pr: 'تشيب', ipa: '/tʃiːp/', c: '#9ccc65' },
          { w: 'Affordable', ar: 'في المتناول', pr: 'أفوردَبِل', ipa: '/əˈfɔː.də.bəl/', c: '#d4e157' },
          { w: 'Reasonable', ar: 'معقول', pr: 'ريزونَبِل', ipa: '/ˈriː.zən.ə.bəl/', c: '#ffd54f' },
          { w: 'Pricey', ar: 'غالي شوية', pr: 'پرایسي', ipa: '/ˈpraɪ.si/', c: '#ffb74d' },
          { w: 'Expensive', ar: 'غالي', pr: 'إكسپنسِڤ', ipa: '/ɪkˈspen.sɪv/', c: '#ff7043' },
          { w: 'Overpriced', ar: 'أغلى من قيمته', pr: 'أوڤرپرایست', ipa: '/ˌəʊ.vəˈpraɪst/', c: '#d32f2f' }
        ]
      }
    ]
  };
})();
