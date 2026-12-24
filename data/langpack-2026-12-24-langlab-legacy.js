/* ============================================================
   VoltHub — دمج محتوى تاب «كلمات وجمل» القديم في التابات الجديدة
   ------------------------------------------------------------
   التاب القديم (٧٢ كلمة في ٦ مجموعات + ٨ حزم جمل = ٦٤ جملة) كان
   في data.js. الملف ده بياخده من هناك وبيحوّله لنفس شكل الحزمة
   الجديدة، عشان يظهر جوه تابَي «كلمات» و«جمل» بدل ما يختفي.

   الكلمات اللي موجودة أصلًا في الحزمة الجديدة (١٦ كلمة) مابتتكررش:
   الحزمة الجديدة بتعرضها بكارت أغنى (IPA + ملاحظة + NATO).
   اللي بيتضاف: IPA + «الغلطة الشائعة» لكل كلمة قديمة (مكتوبين هنا).

   بيتحمّل بعد data.js وبعد langpack-2026-12-24-langlab.js.
   ============================================================ */
(function () {
  'use strict';
  var LAB = window.VOLTHUB_LANGLAB;
  var D = window.VOLTHUB_DATA;
  if (!LAB || !LAB.en || !D || !D.langTabs || !D.langTabs.english) return;
  var L = LAB.en;
  var V = D.langTabs.english.vocab;
  if (!V || !V.sets) return;

  var IPA = {
    /* أول ١٢ كلمة */
    'hello': '/həˈləʊ/', 'please': '/pliːz/', 'thanks': '/θæŋks/', 'sorry': '/ˈsɒr.i/',
    'name': '/neɪm/', 'from': '/frɒm/', 'live': '/lɪv/', 'work': '/wɜːk/',
    'study': '/ˈstʌd.i/', 'want': '/wɒnt/', 'need': '/niːd/', 'like': '/laɪk/',
    /* الأرقام والوقت */
    'one / first': '/wʌn/ · /fɜːst/', 'half': '/hɑːf/', 'quarter': '/ˈkwɔː.tə/',
    'hour': '/ˈaʊ.ə/', 'minute': '/ˈmɪn.ɪt/', 'today': '/təˈdeɪ/',
    'tomorrow': '/təˈmɒr.əʊ/', 'yesterday': '/ˈjes.tə.deɪ/', 'cheap': '/tʃiːp/',
    'expensive': '/ɪkˈspen.sɪv/', 'price': '/praɪs/', 'change': '/tʃeɪndʒ/',
    /* الحياة اليومية */
    'catch': '/kætʃ/', 'miss': '/mɪs/', 'repair': '/rɪˈpeə/', 'order': '/ˈɔː.də/', 'bill': '/bɪl/',
    /* الشغل والدراسة */
    'responsible for': '/rɪˈspɒn.sə.bəl fɔː/', 'research': '/rɪˈsɜːtʃ/',
    'present': '/prɪˈzent/ (فعل)', 'feedback': '/ˈfiːd.bæk/',
    /* الرأي والنقاش */
    'argue': '/ˈɑː.ɡjuː/', 'evidence': '/ˈev.ɪ.dəns/', 'significant': '/sɪɡˈnɪf.ɪ.kənt/',
    'tend to': '/tend tə/', 'on the other hand': '/ɒn ði ˈʌð.ə hænd/',
    'advantage': '/ədˈvɑːn.tɪdʒ/', 'drawback': '/ˈdrɔː.bæk/', 'assume': '/əˈsjuːm/',
    'convince': '/kənˈvɪns/', 'compare': '/kəmˈpeə/', 'conclusion': '/kənˈkluː.ʒən/',
    /* لغة أكاديمية */
    'mitigate': '/ˈmɪt.ɪ.ɡeɪt/', 'substantial': '/səbˈstæn.ʃəl/', 'constraint': '/kənˈstreɪnt/',
    'implement': '/ˈɪm.plɪ.ment/', 'facilitate': '/fəˈsɪl.ɪ.teɪt/', 'underlying': '/ˌʌn.dəˈlaɪ.ɪŋ/',
    'considerable': '/kənˈsɪd.ər.ə.bəl/', 'framework': '/ˈfreɪm.wɜːk/', 'allocate': '/ˈæl.ə.keɪt/',
    'derive': '/dɪˈraɪv/', 'coherent': '/kəʊˈhɪə.rənt/', 'implication': '/ˌɪm.plɪˈkeɪ.ʃən/'
  };

  var NOTES = {
    'hello': 'بتتقال في اللقاء مش في الوداع؛ الوداع bye أو goodbye.',
    'please': 'please بتخلي الطلب أأدب وهي في الآخر عادة: Could you help me, please?',
    'thanks': 'الـth بتطلع من بين الأسنان (ث) مش «ت». والأكمل: thank you.',
    'sorry': 'sorry للاعتذار؛ excuse me لما تقاطع حد أو تعدّي قدامه.',
    'name': 'بنقول My name is… مش «I am name». والسؤال: What is your name?',
    'from': "I'm from Egypt (بلدك) · I live in Cairo (اللي ساكن فيه).",
    'live': 'live فعل (أسكن) بحرف v · life اسم (حياة) بحرف f. النطق قريب والكتابة مختلفة.',
    'work': 'اسم وفعل: I work at a school · My work is hard.',
    'study': 'study = تذاكر مادة · learn = تتعلّم مهارة.',
    'want': 'want + حاجة (I want water) أو want to + فعل (I want to go). مفيش want + ing.',
    'need': 'need + حاجة (I need help) أو need to + فعل (I need to sleep).',
    'like': 'like + ing أو to: I like reading · I like to read.',
    'one / first': 'one رقم · first ترتيب: the first day مش «the one day».',
    'half': 'half past seven = سبعة ونص، والـl ساكتة: هاف.',
    'quarter': 'a quarter past six = ستة وربع. الكلمة دي كمان بمعنى «ربع» في أي حاجة.',
    'hour': 'الـh ساكتة خالص (آوَر)، وبنقول an hour مش a hour.',
    'minute': 'دقيقة = مِينِت (شدة على الأول). معنى «صغير جدًا» بيتنطق my-NOOT.',
    'today': 'today النهاردة · tonight الليلة. متخلطهمش.',
    'tomorrow': 'الشدة على الـm: تُومُورُو. ومفيش «in tomorrow» — tomorrow لوحدها كفاية.',
    'yesterday': 'yesterday لوحدها كفاية: I saw him yesterday. مش «in yesterday».',
    'cheap': 'cheap رخيص · بخيل = stingy. متقولش cheap عن شخص.',
    'expensive': 'السعر نفسه high أو low، مش expensive: «The price is expensive» غلط شائع.',
    'price': 'بنقول a high price أو a low price، مش «a big price».',
    'change': 'change = فكة أو باقي (Keep the change) وكمان فعل (I changed my plan).',
    'catch': 'catch الملحق: catch the bus / the train. الماضي caught (كوت).',
    'miss': 'miss = يفوّت (miss the bus) أو يشتاق (I miss you). نفس الكلمة بمعنيين.',
    'repair': 'repair أوسع من fix (repair a car) · في الكلام اليومي fix أسرع.',
    'order': 'order = تطلب أكل أو بضاعة: order a pizza. مفيش «ask a pizza».',
    'bill': 'bill للبيت والمطعم · invoice للشركات. و«The bill, please» هي اللي بتتقال.',
    'responsible for': 'responsible for + حاجة أو فعل بـing. مفيش responsible of.',
    'research': 'غير معدودة في الكلام العادي: do research. الجمع researches نادر.',
    'present': 'الفعل preSENT (شدة على آخر مقطع) · الاسم PREsent (هدية/حاضر).',
    'feedback': 'غير معدودة: some feedback أو a piece of feedback. مفيش feedbacks.',
    'argue': 'argue that = ترى/تقرر إن (في الكتابة) · argue with = تتخانق مع حد.',
    'evidence': 'غير معدودة: evidence، مفيش evidences. وبنقول strong evidence.',
    'significant': 'significant = مهم أو له أثر · مش معناها «كبير» بالضرورة.',
    'tend to': 'tend to + فعل أصلي: People tend to forget. مش tend to forgetting.',
    'on the other hand': 'بتفتح الناحية المقابلة وبعدها فاصلة، وبتيجي بعد ناحية أولى.',
    'advantage': 'advantage of + حاجة · take advantage of = تستغل.',
    'drawback': 'drawback = عيب في حاجة · disadvantage أقرب مرادف.',
    'assume': 'assume = تفترض من غير دليل · presume أقوى شوية.',
    'convince': 'convince + شخص + to/that: I convinced him to come. مفيش convince to me.',
    'compare': 'compare A with B (تفاصيل) · compare A to B (تشبيه).',
    'conclusion': 'in conclusion في آخر المقال · come to a conclusion = توصل لاستنتاج.',
    'mitigate': 'mitigate = تخفف الأثر السلبي، مش تمنع المشكلة نفسها.',
    'substantial': 'substantial = كبير وملموس (a substantial increase).',
    'constraint': 'constraint = قيد (وقت/فلوس) · الفعل constrain · الجمع constraints.',
    'implement': 'implement = تنفّذ خطة أو نظام (implement a plan).',
    'facilitate': 'facilitate = تسهّل عملية · مش «تساعد شخص» — help someone.',
    'underlying': 'underlying = كامن تحت السطح (underlying cause).',
    'considerable': 'considerable = كبير في المقدار · متخلطها بـconsiderate = مراعي لمشاعر الناس.',
    'framework': 'framework = إطار عمل أو هيكل · الجمع frameworks.',
    'allocate': 'allocate + حاجة + to: allocate time to a task.',
    'derive': 'derive from = مستمد من · derive = يستنتج. النطق دي-رايف بشدة على الـr.',
    'coherent': 'coherent = متماسك ومنطقي (a coherent argument) · عكسها incoherent.',
    'implication': 'implication = تبعة أو معنى ضمني · الجمع implications.'
  };

  /* المحتوى القديم كان فيه اسم عمرو — بنخليه عام لأي طالب */
  function fix(v) {
    return String(v == null ? '' : v)
      .replace(/Amr Taha/g, 'Youssef Adel')
      .replace(/Amr/g, 'Youssef')
      .replace(/عمرو طه/g, 'يوسف عادل')
      .replace(/عمرو/g, 'يوسف');
  }

  var have = {};
  L.words.forEach(function (w) { have[String(w.en).toLowerCase()] = 1; });

  var added = 0, skipped = 0;
  (V.sets || []).forEach(function (set, si) {
    var gid = 'legacy-' + (set.id || si);
    var rows = (set.words || []).filter(function (row) {
      if (have[String(row[0]).toLowerCase()]) { skipped += 1; return false; }
      return true;
    });
    if (!rows.length) return;
    L.wordGroups.push({ id: gid, title: fix(set.title), note: fix(set.note || ''), legacy: true });
    rows.forEach(function (row, j) {
      var en = row[0];
      L.words.push({
        id: gid + '-' + j,
        group: gid,
        en: en,
        ar: fix(row[1]),
        pos: row[4] || '',
        ipa: IPA[en] || '',
        say: row[5] || '',
        level: set.level || '',
        ex: { en: fix(row[2] || ''), ar: fix(row[3] || '') },
        note: fix(NOTES[en] || ''),
        legacy: true
      });
      added += 1;
    });
  });

  var sentAdded = 0;
  (V.phrases || []).forEach(function (ph, pi) {
    (ph.items || []).forEach(function (it, j) {
      L.sentences.push({
        id: 'lp-' + pi + '-' + j,
        en: fix(it[0]),
        ar: fix(it[1]),
        level: ph.level || '',
        topic: fix(ph.title || 'من التاب القديم'),
        why: fix(it[2] ? ('بتتقال ' + it[2]) : 'من التاب القديم.'),
        legacy: true
      });
      sentAdded += 1;
    });
  });

  L.legacy = { words: added, skipped: skipped, sentences: sentAdded };
})();
