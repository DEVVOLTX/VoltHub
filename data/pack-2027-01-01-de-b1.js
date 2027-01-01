/* ============================================================
   VoltHub — حزمة ١ يناير ٢٠٢٧ · جرامر B1 للألماني + محطة الامتحان
   ------------------------------------------------------------
   الملف ده بيضيف خطوات على مجال «الألمانية» من غير ما يلمس data.js:
     • مرحلة «B1»      → ٩ خطوات (مجموعة قواعد لكل خطوة)
     • مرحلة «الامتحان» → ٣ خطوات (إيميل · تقديم وتخطيط · أقسام)

   المحتوى الكامل (٣١ موضوع جرامر + محطة الامتحان) في:
     data/summaries-german-b1.js  →  تاب «الملخصات» في المجال
   وكل خطوة هنا فيها لينك داخلي بيفتح المحطة كاملة.

   قواعد:
   - الخطوات بتتضاف بالعنوان (idempotent): لو الملف اتحمّل مرتين مفيش تكرار.
   - id الخطوة بالشكل german:gi<رقم المرحلة>:<رقم الخطوة> عشان مايتعارضش
     مع خطوات موجودة والتقدم المحفوظ ما يتلخبطش.
   - المحتوى ده مش منقول: القواعد حقائق، والشرح والأمثلة مكتوبة لـVoltHub.
   ============================================================ */
(function () {
  'use strict';

  var D = window.VOLTHUB_DATA;
  if (!D || !D.fields) return;

  function byId(id) {
    for (var i = 0; i < D.fields.length; i++) if (D.fields[i] && D.fields[i].id === id) return D.fields[i];
    return null;
  }

  function addSteps(fieldId, phaseTitle, steps) {
    var f = byId(fieldId);
    if (!f || !f.phases) return 0;
    var ph = null, idx = -1;
    for (var i = 0; i < f.phases.length; i++) {
      if (f.phases[i] && f.phases[i].title === phaseTitle) { ph = f.phases[i]; idx = i; break; }
    }
    if (!ph) return 0;
    ph.steps = ph.steps || [];
    var added = 0;
    steps.forEach(function (st, k) {
      if (ph.steps.some(function (s) { return s.title === st.title; })) return;
      st.id = fieldId + ':gi' + idx + ':' + k;
      st.fieldId = fieldId;
      st.phaseTitle = ph.title;
      st.phaseIndex = idx;
      st.order = idx * 100 + 90 + k;
      ph.steps.push(st);
      added++;
    });
    return added;
  }

  var OPEN = { name: 'افتح المحطة كاملة — شرح وجداول وأمثلة', url: '#/f/german/summary/b1-grammar' };
  var OPEN_EXAM = { name: 'افتح محطة الامتحان كاملة', url: '#/f/german/summary/b1-exam' };

  /* ============================================================
     ١) مرحلة B1 — تسع خطوات قواعد
     ============================================================ */
  addSteps('german', 'B1', [

    {
      title: 'قواعد B1: المبني للمجهول (Passiv)',
      desc: 'المجهول في الألماني مش صيغة واحدة: werden + Partizip II في المضارع، wurde في الماضي، ist … worden في المركب، ومع الأفعال الناقصة بيفضل werden مصدر في الآخر. المجموعة دي بتغطي الأربع صور كلهم.',
      time: 'أسبوعين',
      links: [OPEN],
      explain: { lines: [
        'الفكرة: الحدث أهم من اللي عمله. تبدأ بالمفعول، وتحط werden مصرف في المكان التاني، والـPartizip II في آخر الجملة.',
        'الماضي: wurde + Partizip II للكتابة، وist + Partizip II + worden للكلام. geworden ممنوعة في المجهول.',
        'مع الأفعال الناقصة: المودال بيتصرف في المكان ٢، وPartizip II وبعده werden مصدر في الآخر — Das Auto muss repariert werden.',
        'الشرط والأقدم: war + Partizip II + worden للأقدم، وwürde/wäre + Partizip II + werden للشرط.',
        'الفاعل القديم لو مهم: von + Dativ للشخص، وdurch + Akkusativ للوسيلة.'
      ] }
    },

    {
      title: 'قواعد B1: الأزمنة الماضية (Präteritum · Perfekt · Plusquamperfekt)',
      desc: 'متى تحكي بالماضي البسيط ومتى بالمركب، وإزاي تحدد الحدث الأقدم بـPlusquamperfekt مع nachdem. الخطوة دي بتفك الخلط بين التلاتة، ومعاها تصريف الأفعال الضعيفة والقوية والناقصة.',
      time: 'أسبوعين',
      links: [OPEN],
      explain: { lines: [
        'الكلام اليومي Perfekt، والكتابة والتقارير Präteritum. sein وhaben والمودال بيفضلوا ماضي بسيط حتى في الكلام.',
        'الضعيف: جذر + te + النهاية (machte). القوي بيغيّر الحرف (gehen → ging) وبيتحفظ مع الكلمة.',
        'الحدثين الماضيين: الأقدم بياخد Plusquamperfekt (hatte/war + Partizip II)، والرابط nachdem بيجبر الترتيب ده.',
        'الفعل المصرّف في آخر جملة nachdem، والجملة الرئيسية بعدها Präteritum أو Perfekt — مش Plusquamperfekt.',
        'غلط شائع: خلط صيغتين لنفس الفعل — Ich habe das Buch gelesen hatte ممنوعة.'
      ] }
    },

    {
      title: 'قواعد B1: الروابط المزدوجة (nicht nur … sondern auch وأخواتها)',
      desc: 'خمس روابط بتيجي على جزئين: زيادة، تساوي، اختيار، نفي، واستدراك. الفرق بينهم في المعنى، وأشهر غلطة إنك تستخدم aber مكان sondern أو oder مكان noch.',
      time: 'أسبوع',
      links: [OPEN],
      explain: { lines: [
        'nicht nur … sondern auch = زيادة ومفاجأة. sondern بتصحّح نفي، مش بتضيف — عشان كده ممنوع aber auch بعدها.',
        'sowohl … als auch = تساوي، ومفيش فاصلة قبل als auch. لو الفاعل اتنين، الفعل جمع.',
        'entweder … oder = واحد بس من الاتنين، وweder … noch = نفي الاتنين — ومن غير nicht أو kein معاهم.',
        'zwar … aber = اعتراف بحاجة مع تحفّظ عليها.',
        'الفعل بيفضل في المكان التاني في الجملة الرئيسية، والجزء التاني من الرابط بييجي بعده.'
      ] }
    },

    {
      title: 'قواعد B1: الجمل الجانبية — السبب والغرض والتناقض',
      desc: 'weil · da · denn · nämlich للسبب، وum … zu · damit للغرض، وobwohl · trotzdem · trotz للتناقض. كل مجموعة فيهم بتختلف في مكان الفعل، وده اللي بيتسأل في الامتحان.',
      time: 'أسبوعين',
      links: [OPEN],
      explain: { lines: [
        'weil وda وobwohl وdamit = جملة جانبية، الفعل في الآخر. denn = جملة رئيسية بترتيب عادي.',
        'nämlich ظرف جوه الجملة بعد الفعل، وممنوع تبدأ بيها. trotzdem ظرف في المكان الأول والفعل بعده.',
        'الغرض: فاعل واحد → um … zu، وفاعلين مختلفين → damit. الرسمي: zum/zur + اسم مصدر أو zwecks + Genitiv.',
        'التناقض بالاسم: trotz + Genitiv (Trotz des Regens)، وممنوع تجمع obwohl وtrotzdem في نفس الجملة.',
        'أشهر غلطة: weil ich bin krank — بعد weil الفعل في الآخر: weil ich krank bin.'
      ] }
    },

    {
      title: 'قواعد B1: ضمائر الوصل مع حروف الجر والإضافة',
      desc: 'ضمير الوصل بياخد جنسه من الاسم وحالته من شغله. ولما الفعل بيحتاج حرف جر، الحرف بييجي قبله: mit dem · für den · auf den. وللملكية dessen/deren.',
      time: 'أسبوعين',
      links: [OPEN],
      explain: { lines: [
        'الضمائر: der/die/das/die (فاعل) · den/die/das/die (مفعول) · dem/der/dem/denen (Dativ).',
        'مع حرف جر: الحرف الأول، والحالة من الحرف (mit/von/bei → Dativ) أو من الفعل (warten auf + Akkusativ).',
        'الجمع في Dativ دايماً denen — مش den.',
        'الملكية: dessen للمذكر والمحايد، deren للمؤنث والجمع، وبعدها اسم بدون أداة تعريف.',
        'الفعل المصرّف في آخر الجملة الجانبية، وفاصلة قبلها دايماً.'
      ] }
    },

    {
      title: 'قواعد B1: حالة الإضافة وحروف الجر المتقدمة',
      desc: 'الـGenitiv (des · der · eines) وحروف الجر اللي بتحكمها: wegen · während · trotz · statt · innerhalb. ومعاها المكانية (gegenüber · entlang · außerhalb) والزمانية (seit · vor · ab · für).',
      time: 'أسبوعين',
      links: [OPEN],
      explain: { lines: [
        'Genitiv: des + s/es للمذكر والمحايد، وder للمؤنث والجمع. أسماء العلم بتاخد s بس: Peters Auto.',
        'حروف جر بتحكم Genitiv: wegen · während · trotz · statt · innerhalb · außerhalb · aufgrund.',
        'المكانية: gegenüber + Dativ · entlang + Akkusativ (بعد الاسم) · um … herum (الاسم في النص) · außerhalb + Genitiv.',
        'الزمانية: seit = مستمر من الماضي، vor = انتهى، ab = مستقبل، für + Akkusativ = مدة محددة.',
        'أشهر غلط: wegen dem Wetter — في الامتحان wegen des Wetters.'
      ] }
    },

    {
      title: 'قواعد B1: الشرط والاحتمال (wenn · falls · Konjunktiv II)',
      desc: 'تلات أدوات للشرط بدرجات رسمية مختلفة، وصيغة Konjunktiv II اللي بتعبّر عن الندم والشرط غير الحقيقي، ودرجات التخمين من müssen (٩٥٪) لحد kaum (١٠٪).',
      time: 'أسبوعين',
      links: [OPEN],
      explain: { lines: [
        'wenn = شرط عام · falls = احتمال ضعيف · sofern = رسمي · es sei denn, dass = إلا إذا.',
        'الفعل المصرّف في آخر الجملة الشرطية، والجملة الرئيسية بتبدأ بالفعل لو الشرط في الأول.',
        'Konjunktiv II الماضي: hätte/wäre + Partizip II — للندم (Ich hätte lernen sollen) وللشرط غير الحقيقي في الماضي.',
        'الفرق بين الحاضر والماضي: Wenn ich Geld hätte, würde ich reisen / Wenn ich Geld gehabt hätte, wäre ich gereist.',
        'التخمين: müssen شبه تأكيد، dürfte على الأرجح، können ممكن، وvielleicht نص. وكمان Futur I: Er wird wohl zu Hause sein.'
      ] }
    },

    {
      title: 'قواعد B1: الصفات كأسماء والمقارنة',
      desc: 'der Deutsche · ein Deutscher · das Gute · etwas Neues — الصفة لما تبقى اسم. ومعاها المقارنة بـer/als والتفضيل am … sten والشواذ (gut · viel · gern · hoch · nah).',
      time: 'أسبوع',
      links: [OPEN],
      explain: { lines: [
        'الصفة تتحوّل لاسم بحرف كبير وبتاخد نهايات الصفة العادية: der Deutsche · die Deutschen.',
        'بعد etwas · nichts · viel · wenig · alles بتاخد es: etwas Neues · nichts Gutes.',
        'المقارنة: صفة + er + als. التفضيل: am + صفة + sten. التساوي: so … wie.',
        'الشواذ: gut → besser → am besten · viel → mehr → am meisten · gern → lieber → am liebsten · hoch → höher · nah → näher.',
        'أشهر غلط: größer wie — الصح größer als.'
      ] }
    },

    {
      title: 'قواعد B1: الأفعال والصفات مع حروف الجر',
      desc: 'مجموعة أفعال وصفات مش بتنفع تتحفظ لوحدها: sich vorbereiten auf · sich beschweren über · stolz auf · zufrieden mit. ومعاها السؤال بحرف الجر: Auf wen? / Worauf?',
      time: 'أسبوع',
      links: [OPEN],
      explain: { lines: [
        'الفعل + حرف الجر + الحالة وحدة واحدة: sich erinnern an + Akkusativ · träumen von + Dativ.',
        'sich beschweren bei + Dativ (الشخص) وüber + Akkusativ (الموضوع).',
        'الصفات: zufrieden mit + Dativ · stolz auf + Akkusativ · dankbar für + Akkusativ.',
        'السؤال: للأشخاص حرف الجر + wen/wem (Auf wen wartest du?) · للأشياء Wo(r) + الحرف (Worauf wartest du?).',
        'احفظ كل واحد بجملة قصيرة — الحرف لوحده بيتنسي.'
      ] }
    }
  ]);

  /* ============================================================
     ٢) مرحلة الامتحان — مهارات مش قواعد
     ============================================================ */
  addSteps('german', 'الامتحان', [

    {
      title: 'الإيميل الرسمي: اكتب واتصحّح',
      desc: 'تمرين كتابة حقيقي: بتاخد أربع نقاط وتكتب إيميل رسمي، والصفحة بتفحصه على الهيكل — التحية، جملة الافتتاح، عرض المشكلة، الطلب، الخاتمة، وروابط weil/obwohl/deshalb، وصيغ الأدب Sie/Ihnen/Ihr.',
      time: '٣ تمارين',
      links: [
        { name: 'افتح تمرين الإيميل الرسمي', url: 'pages/de-b1-email.html' },
        OPEN_EXAM
      ],
      explain: { lines: [
        'الإيميل الرسمي خمسة أجزاء بالترتيب: تحية · جملة افتتاح · عرض الموضوع · الطلب أو الحل · خاتمة وتوقيع.',
        'بعد التحية فاصلة، والسطر اللي بعدها بيبدأ بحرف صغير. وMit freundlichen Grüßen من غير فاصلة بعدها.',
        'غطِّ النقاط الأربعة اللي في السؤال — نسيان نقطة بيخسّرك درجة محتوى كاملة.',
        'استخدم weil · obwohl · deshalb · außerdem عشان تكسب درجة الروابط.',
        'التمرين بيديك النقاط الأربعة، وانت بتكتب، وبعدها بيقولك إيه اللي ناقص في الهيكل.'
      ] }
    },

    {
      title: 'التقديم والتخطيط المشترك (Sprechen)',
      desc: 'عبارات جاهزة لجزء الكلام: مقدمة وهيكل وخاتمة للعرض، واقتراح وموافقة واعتراض بأدب في التخطيط المشترك، ورد على أسئلة المصحح من غير سكوت.',
      time: 'أسبوع',
      links: [OPEN_EXAM],
      explain: { lines: [
        'ابدأ العرض بجملة محفوظة: Das Thema meiner Präsentation lautet …',
        'اذكر الهيكل بصوت عالي: Zuerst … Dann … Danach … Zum Schluss …',
        'التخطيط المشترك: Was hältst du davon, wenn wir …? / Wollen wir uns um 15 Uhr treffen?',
        'الاعتراض بأدب: Das ist vielleicht etwas teuer. — وبعدها اقترح بديل.',
        'لو مفهمتش سؤال: Könnten Sie die Frage bitte wiederholen? — السكوت هو اللي بيخسّرك، مش السؤال.'
      ] }
    },

    {
      title: 'أقسام الامتحان وأوقاته',
      desc: 'القراءة والاستماع والكتابة والكلام: كل قسم بوقته وأجزائه ونوع المهام اللي فيه، ومعاه خطة تدريب بالوقت ونموذج قراءة محلول.',
      time: 'شهر',
      links: [OPEN_EXAM],
      explain: { lines: [
        'أربعة أقسام: قراءة (٥ أجزاء) · استماع (٤ أجزاء) · كتابة (٣ مهام) · كلام (٣ أجزاء).',
        'القراءة أطول قسم، فدرّب نفسك تحدد المطلوب قبل ما تقرا النص كله.',
        'الكتابة فيها مهمة شخصية ومهمة رسمية — جهّز عبارات الاتنين.',
        'الكلام بيتعمل مع شريك، والتفاعل جزء من الدرجة مش اللغة بس.',
        'الأوقات والدرجات بتختلف شوية بين Goethe وtelc وبين النسخة الورقية والرقمية — التأكيد النهائي من الصفحة الرسمية قبل الامتحان بشهر.'
      ] }
    }
  ]);
})();
