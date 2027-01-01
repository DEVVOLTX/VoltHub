/* ============================================================
   VoltHub — ملخصات الألماني: جرامر B1 كامل + محطة الامتحان
   ------------------------------------------------------------
   ملف مستقل بيشتغل بعد data.js، وبيعمل حاجة واحدة:
   window.VOLTHUB_DATA.summaries.german = [ ... ]

   المصدر: ٢٤ ورقة ملخص جرامر B1 بعتهم عمرو (ملخص مدرّس).
   القواعد حقائق، لكن كل الشرح والأمثلة والجداول هنا مكتوبة من
   الأول لـVoltHub — مفيش جملة مثال منقولة، ومفيش اسم حد على
   المنصة ولا أي إشارة للمصدر.

   الشكل: summaries[fieldId] = [ { id, name, sub, parts:[
     { n, title, panels:[ P(n, t, en, blocks) ], take } ] } ]
   البلوكات المدعومة: p · lbl · note · ul · chips · table · bar
   · flow · boxes · code · chk

   ملاحظة: table هنا جدول عمودين (الشكل · المعنى)، والعمود الأول
   بيتعرض LTR عشان الألماني يبان صح.
   ============================================================ */
(function () {
  'use strict';
  var D = window.VOLTHUB_DATA;
  if (!D) return;
  if (!D.summaries) D.summaries = {};
  if (D.summaries.german && D.summaries.german.length) return;

  /* ---------- أدوات بناء المحتوى ---------- */
  function p(x) { return { t: 'p', x: x }; }
  function lbl(x) { return { t: 'lbl', x: x }; }
  function note(x) { return { t: 'note', x: x }; }
  function ul(a) { return { t: 'ul', items: a }; }
  function chips(a) { return { t: 'chips', items: a }; }
  function table(rows) { return { t: 'table', rows: rows }; }
  function bar(text) { return { t: 'bar', text: text }; }
  function flow(nodes) { return { t: 'flow', nodes: nodes }; }
  function boxes(items) { return { t: 'boxes', items: items }; }
  function P(n, t, en, blocks) { return { n: n, t: t, en: en, blocks: blocks }; }
  function part(n, title, panels, take) { return { n: n, title: title, panels: panels, take: take }; }

  /* ============================================================
     الملخص الأول: جرامر B1 — ٩ مجموعات
     ============================================================ */
  var GRAMMAR = [

    /* ---------- المجموعة ١: المبني للمجهول ---------- */
    part(1, 'المبني للمجهول — Passiv', [
      P(1, 'الفكرة كلها في سطر', 'Passiv', [
        p('عندك طريقتين تحكي بيهم نفس الحاجة: تبدأ بمين عملها (Aktiv)، أو تبدأ بالحاجة نفسها وتسيبه هو في الآخر أو تشيله خالص (Passiv). في B1 بتحتاج المجهول كل ما تكون النتيجة أهم من الفاعل: تقرير، خبر، إعلان، أو وصف عملية مش مهم مين اللي بيعملها.'),
        flow([{ cap: 'werden', sub: 'مصرف في المكان ٢' }, { cap: '…', sub: 'باقي الجملة' }, { cap: 'Partizip II', sub: 'في الآخر' }]),
        table([
          ['Das Haus wird gebaut.', 'البيت بيتبني (دلوقتي)'],
          ['Das Haus wurde gebaut.', 'البيت اتبنى (ماضي)'],
          ['Das Haus ist gebaut worden.', 'البيت اتبنى خلاص، والنتيجة موجودة'],
          ['Das Haus war gebaut worden.', 'البيت كان اتبنى قبل حاجة تانية']
        ]),
        lbl('اللي بيتغيّر لما تحوّل من نشط لمجهول'),
        ul([
          'المفعول بيه بيتقدّم أول الجملة وياخد مكان الفاعل.',
          'الفاعل القديم لو لسه مهم: von + Dativ لو شخص، وdurch + Akkusativ لو وسيلة أو سبب.',
          'werden هو المساعد، وهو الوحيد اللي بيتصرّف؛ الـPartizip II بيفضل ثابت في الآخر.',
          'لو الجملة فيها مفعولين، الشخص بيفضل في حالته Dativ: Ihm wurde das Buch geschenkt.'
        ]),
        note('الغلط اللي بيتكرر: ist gebaut geworden. في المجهول بنقول worden مش geworden — geworden بتاعة الـPerfekt العادي.')
      ], 'شوف الأول: مين أهم عندك، الحدث ولا اللي عمله؟'),

      P(2, 'المجهول في الماضي والمركب', 'Passiv: Präteritum & Perfekt', [
        p('المجهول في الماضي ليه صورتين، والفرق بينهم هو نفس الفرق بين Präteritum وPerfekt: الأولى للكتابة والتقارير، والتانية للكلام اليومي والرسايل.'),
        boxes([
          { h: 'Präteritum', v: 'wurde + Partizip II' },
          { h: 'Perfekt', v: 'ist + Partizip II + worden' }
        ]),
        table([
          ['wurde + P II', 'ماضي بسيط: Das Auto wurde repariert.'],
          ['ist + P II + worden', 'ماضي مركب: Das Auto ist repariert worden.'],
          ['wurden + P II', 'جمع: Die Briefe wurden gestern geschickt.'],
          ['sind + P II + worden', 'جمع مركب: Die Briefe sind gestern geschickt worden.']
        ]),
        lbl('أمثلة بالترجمة'),
        ul([
          'Die Schule wurde 2010 gebaut. — المدرسة اتبنت سنة ٢٠١٠.',
          'Die Briefe sind gestern geschickt worden. — الجوابات اتبعتت امبارح.',
          'Das Zimmer ist aufgeräumt worden. — الأوضة اترتّبت.',
          'Der Vertrag wurde von meinem Chef unterschrieben. — العقد اتمضى من مديري.'
        ]),
        lbl('قواعد بتحسم الاختيار'),
        ul([
          'Präteritum للمجهول بيظهر كتير في الصحافة والروايات والتقارير الرسمية.',
          'Perfekt هو الطبيعي في الكلام والرسايل اليومية.',
          'المساعد sein بيتصرّف (bin / bist / ist / sind / seid)، وworden ثابتة في الآخر.',
          'von + Dativ للشخص، durch + Akkusativ للوسيلة أو السبب (durch den Sturm).'
        ]),
        note('أخطاء بتخسّر الدرجة: "wurde repariert geworden" (زيادة geworden) و"ist repariert gewurden" (كلمة مش موجودة). الصح: wurde repariert · ist repariert worden.')
      ], 'ماضي بسيط للكتابة، ماضي مركب للكلام.'),

      P(3, 'المجهول مع الأفعال الناقصة', 'Passiv mit Modalverben', [
        p('ده أهم موضوع في المجموعة دي: تقول إن حاجة لازم تتعمل أو ينفع أو ممنوع، من غير ما تسمّي اللي هيعملها. السؤال ده بيكشف حاجة واحدة بس — هل تعرف تحط الفعلين في مكانهم الصح؟'),
        flow([{ cap: 'Modalverb', sub: 'مصرف في المكان ٢' }, { cap: '…', sub: 'باقي الجملة' }, { cap: 'Partizip II', sub: '' }, { cap: 'werden', sub: 'مصدر في الآخر' }]),
        table([
          ['muss … werden', 'لازم: Das Problem muss sofort gelöst werden.'],
          ['kann … werden', 'ينفع: Die Aufgabe kann leicht gelöst werden.'],
          ['darf nicht … werden', 'ممنوع: Hier darf nicht geraucht werden.'],
          ['soll … werden', 'مطلوب/وصية: Die Tabletten sollen vor dem Essen eingenommen werden.'],
          ['musste … werden', 'كان لازم (ماضي): Das Auto musste repariert werden.'],
          ['konnte nicht … werden', 'مكانش ينفع: Die Dokumente konnten nicht geschickt werden.']
        ]),
        lbl('القاعدة في سطرين'),
        ul([
          'الـModalverb بيتصرّف في المكان التاني، وwerden بيفضل مصدر في آخر الجملة — مش بتصرّفه.',
          'في الماضي بتصرّف المودال لوحده (musste، konnte، durfte، sollte) وwerden تفضل مصدر.',
          'darf nicht معناها ممنوع. لو عايز تقول "مش لازم" استخدم nicht müssen.',
          'soll = حد تاني طالبها أو تعليمات مكتوبة، مش إلزام شخصي زي muss.'
        ]),
        note('أخطاء: "Das Auto muss repariert wird" (الصح werden) و"Das Auto musste repariert geworden" (الصح werden).')
      ], 'مودال مصرف في المكان ٢ + Partizip II + werden مصدر في الآخر.'),

      P(4, 'المجهول في كل الأزمنة والشرط', 'Passiv: alle Zeiten', [
        p('المجهول بيمشي مع كل أزمنة الفعل، وكمان مع صيغة الشرط والاحتمال. الجدول ده هو اللي بتحتاجه في آخر الموضوع عشان تختار الصيغة الصح من غير تفكير.'),
        table([
          ['wird + Partizip II', 'المضارع — بيحصل دلوقتي أو حقيقة'],
          ['wurde + Partizip II', 'الماضي البسيط — تقارير وحكايات'],
          ['ist + Partizip II + worden', 'الماضي المركب — الكلام اليومي'],
          ['war + Partizip II + worden', 'الأقدم — قبل حدث ماضي'],
          ['würde + Partizip II + werden', 'شرط غير حقيقي في الحاضر'],
          ['wäre + Partizip II + worden', 'شرط غير حقيقي في الماضي']
        ]),
        lbl('أمثلة للصيغتين الأخيرتين'),
        ul([
          'Das Problem würde gelöst werden, wenn wir mehr Zeit hätten. — المشكلة كانت هتتحل لو كان عندنا وقت أكتر.',
          'Es wäre schön, wenn das Auto heute repariert würde. — كان هيبقى جميل لو العربية اتصلّحت النهاردة.',
          'Das Problem wäre gelöst worden, wenn wir gearbeitet hätten. — المشكلة كانت هتكون اتحلت لو كنا اشتغلنا.',
          'Das Museum war renoviert worden, als wir ankamen. — المتحف كان اتجدد قبل ما نوصل.'
        ]),
        note('الفرق اللي بيلخبط الناس: würde + … + werden للشرط في الحاضر، وwäre + … + worden للشرط في الماضي. لو لقيت hätte أو hätten في الجملة، يبقى الكلام عن الماضي.')
      ], 'ست صيغ، وكل واحدة ليها موضع واحد في الجدول.')
    ], 'المجهول = werden + Partizip II. اللي بيتغيّر هو زمن werden، ومعه worden في الأزمنة المركبة.'),

    /* ---------- المجموعة ٢: الأزمنة الماضية ---------- */
    part(2, 'الأزمنة الماضية — الماضي البسيط والأسبق', [
      P(1, 'أنهي ماضي تستخدم؟', 'Präteritum · Perfekt · Plusquamperfekt', [
        p('الألماني فيه تلات طرق تحكي عن الماضي، والاختيار بينهم مش مزاج — ده أسلوب: مكتوب ولا كلام، وحدث واحد ولا حدث قبل حدث.'),
        table([
          ['Perfekt', 'الكلام اليومي والرسايل: Ich habe gegessen.'],
          ['Präteritum', 'الكتابة: رواية، خبر، تقرير، وإيميل رسمي'],
          ['Präteritum (دائماً)', 'sein · haben · werden · Modalverben بتفضل ماضي بسيط حتى في الكلام'],
          ['Plusquamperfekt', 'الحدث الأقدم لما فيه حدثين ماضيين']
        ]),
        lbl('نفس الجملة بالتلات صور'),
        ul([
          'Ich habe das Buch gelesen. — قريت الكتاب (كلام).',
          'Ich las das Buch. — قريت الكتاب (كتابة).',
          'Nachdem ich das Buch gelesen hatte, ging ich schlafen. — بعد ما قريت الكتاب، نمت (القراية أقدم من النوم).'
        ]),
        note('الغلط: خلط الصيغتين في نفس الجملة — "Ich habe das Buch gelesen hatte" ممنوعة. اختار صيغة واحدة للفعل الواحد.')
      ], 'الكلام Perfekt، الكتابة Präteritum، والأقدم Plusquamperfekt.'),

      P(2, 'الماضي البسيط بالتفصيل', 'Das Präteritum im Detail', [
        p('الفعل في الماضي البسيط بيتقسم تلات أنواع: ضعيف بياخد te، وقوي بيغيّر الحرف المتحرك، وناقص/مساعد ليه شكله الخاص. لو عرفت النوع، عرفت تصرّفه.'),
        lbl('الضعيف: جذر + te + النهاية'),
        table([
          ['ich machte / arbeitete', 'أنا عملت'],
          ['du machtest / arbeitetest', 'أنت عملت'],
          ['er/sie/es machte / arbeitete', 'هو/هي عمل'],
          ['wir machten / arbeiteten', 'إحنا عملنا'],
          ['ihr machtet / arbeitetet', 'أنتم عملتم'],
          ['sie/Sie machten / arbeiteten', 'هم عملوا / حضرتك عملت']
        ]),
        lbl('القوي: بيغيّر الحرف (احفظه مع الكلمة)'),
        table([
          ['gehen → ging', 'راح'],
          ['fahren → fuhr', 'سافر / ساق'],
          ['sehen → sah', 'شاف'],
          ['kommen → kam', 'جه'],
          ['schreiben → schrieb', 'كتب'],
          ['lesen → las', 'قرا'],
          ['sprechen → sprach', 'اتكلم'],
          ['bleiben → blieb', 'فضل'],
          ['finden → fand', 'لقى'],
          ['geben → gab', 'أدّى'],
          ['trinken → trank', 'شرب'],
          ['essen → aß', 'أكل'],
          ['wissen → wusste', 'عرف']
        ]),
        lbl('المساعدة والناقصة'),
        table([
          ['sein → war', 'كان'],
          ['haben → hatte', 'كان عنده'],
          ['werden → wurde', 'بقى / أصبح'],
          ['müssen → musste', 'كان لازم'],
          ['können → konnte', 'كان يقدر'],
          ['dürfen → durfte', 'كان مسموح له'],
          ['wollen → wollte', 'كان عايز'],
          ['sollen → sollte', 'كان المفروض']
        ]),
        ul([
          'ich وer/sie/es ليهم نفس الشكل في الماضي الضعيف: ich machte، er machte — من غير نهاية.',
          'لو الجذر بينتهي بـ t أو d أو n/m بعد حرف ساكن، بتزود e قبل te: arbeitete، wartete، atmete.',
          'في الكلام اليومي، الماضي البسيط لـsein وhaben والمودال شائع جداً: Ich war müde · Ich hatte keine Zeit · Ich musste arbeiten.',
          'Der Zug kam pünktlich an. — القطر وصل في الميعاد (منفصل: an + kam).'
        ]),
        note('أخطاء: "ich habe ging" (الصح ich ging أو ich bin gegangen)، و"ich machte nicht" لو المقصود نفي حدث — الأفضل ich habe nicht gemacht في الكلام.')
      ], 'ضعيف = te، قوي = حرف متغير، والمساعد بيتحفظ.'),

      P(3, 'الماضي الأسبق و nachdem', 'Das Plusquamperfekt', [
        p('لما يكون عندك حدثين في الماضي، واحد حصل قبل التاني، الأقدم بياخد Plusquamperfekt. من غيرها الترتيب بيضيع والسامع مش عارف مين حصل الأول.'),
        flow([{ cap: 'Plusquamperfekt', sub: 'الحدث ١ (الأقدم)' }, { cap: 'Präteritum / Perfekt', sub: 'الحدث ٢ (الأحدث)' }, { cap: 'Gegenwart', sub: 'دلوقتي' }]),
        boxes([
          { h: 'مع الحركة والتغيّر', v: 'war + Partizip II' },
          { h: 'مع الباقي', v: 'hatte + Partizip II' }
        ]),
        table([
          ['ich war / du warst / er war', 'تصريف sein في الماضي'],
          ['wir waren / ihr wart / sie waren', 'الجمع'],
          ['ich hatte / du hattest / er hatte', 'تصريف haben في الماضي'],
          ['wir hatten / ihr hattet / sie hatten', 'الجمع']
        ]),
        lbl('أمثلة بالترجمة'),
        ul([
          'Nachdem er gegessen hatte, ging er spazieren. — بعد ما أكل، خرج يتمشى.',
          'Nachdem ich die Prüfung bestanden hatte, habe ich gefeiert. — بعد ما نجحت في الامتحان، احتفلت.',
          'Nachdem wir das Auto gekauft hatten, sind wir nach Berlin gefahren. — بعد ما اشترينا العربية، سافرنا برلين.',
          'Das Flugzeug war schon gestartet, als wir ankamen. — الطيارة كانت طلعت خلاص لما وصلنا.'
        ]),
        lbl('قواعد'),
        ul([
          'nachdem بيربط دايماً حدثين متتاليين، وجملته بتبقى Plusquamperfekt.',
          'الجملة الرئيسية بعد nachdem بتبقى Präteritum أو Perfekt — مش Plusquamperfekt.',
          'الفعل المصرّف في آخر جملة nachdem، والـPartizip II قبله.',
          'Plusquamperfekt مش بتتستخدم لوحدها من غير حدث تاني في الماضي.'
        ]),
        note('أخطاء: "Nachdem ich gegessen habe, ging ich" (الصح hatte)، و"Nachdem ich gegessen hatte, hatte ich geschlafen" (الرئيسية لازم Präteritum/Perfekt).')
      ], 'حدثين ماضيين؟ الأقدم ياخد hatte/war + Partizip II.')
    ], 'Perfekt للكلام، Präteritum للكتابة، Plusquamperfekt للأقدم من الاتنين.'),

    /* ---------- المجموعة ٣: الروابط المزدوجة ---------- */
    part(3, 'الروابط المزدوجة — Zweiteilige Konjunktionen', [
      P(1, 'خمسة روابط في نظرة واحدة', 'Überblick', [
        p('الروابط المزدوجة بتيجي جزئين وبتلزق حاجتين في جملة واحدة. الفرق بينها مش في الشكل بس، ده في المعنى: زيادة، تساوي، اختيار، نفي، ولا استدراك؟'),
        table([
          ['nicht nur … sondern auch', 'مش بس … كمان (زيادة)'],
          ['sowohl … als auch', 'و…و / الاتنين مع بعض (تساوي)'],
          ['entweder … oder', 'إما … أو (اختيار واحد)'],
          ['weder … noch', 'لا … ولا (نفي الاتنين)'],
          ['zwar … aber', 'صح إن … لكن (استدراك)']
        ]),
        lbl('قواعد مشتركة بينهم كلهم'),
        ul([
          'الفعل بيفضل في المكان التاني في الجملة الرئيسية، الجزء التاني من الرابط بييجي بعده.',
          'فاصلة قبل sondern وaber، ومفيش فاصلة قبل als auch وoder وnoch.',
          'لو الجزء التاني بدأ جملة كاملة، الفعل بييجي بعد الرابط مباشرة: …, aber er hat die Note bekommen.',
          'مع sowohl … als auch، لو الفاعل اتنين، الفعل بيبقى جمع: Sowohl mein Vater als auch meine Mutter kommen aus Syrien.'
        ]),
        note('أخطاء: "nicht nur … aber auch" (الصح sondern auch)، "weder … oder" (الصح noch)، و"entweder … nor" (خلط إنجليزي).')
      ], 'خمسة روابط، كل واحد ليه معنى واحد بس.'),

      P(2, 'الزيادة والتساوي', 'nicht nur … sondern auch · sowohl … als auch', [
        p('الاتنين بيجمعوا حاجتين، لكن nicht nur…sondern auch بتضيف معلومة جديدة ومفاجئة، وsowohl…als auch بتقول إن الاتنين متساويين في الأهمية.'),
        flow([{ cap: 'Subjekt', sub: '' }, { cap: 'Verb', sub: 'المكان ٢' }, { cap: 'nicht nur [أ]', sub: '' }, { cap: 'sondern auch [ب]', sub: '' }]),
        table([
          ['Er spricht nicht nur Deutsch, sondern auch Englisch.', 'هو مش بس بيتكلم ألماني، كمان إنجليزي.'],
          ['Ich trinke sowohl Tee als auch Kaffee.', 'بشرب الشاي والقهوة (الاتنين).'],
          ['Diese Stadt ist sowohl schön als auch ruhig.', 'المدينة دي جميلة وهادية في نفس الوقت.'],
          ['Sie ist nicht nur klug, sondern auch geduldig.', 'هي مش بس ذكية، كمان صبورة.']
        ]),
        lbl('اللي بيفرق في الدرجة'),
        ul([
          'sondern بتصحّح نفي أو تعارض، مش بتضيف — عشان كده ممنوع "aber auch" بعد nicht nur.',
          'sowohl … als auch مش معناها ترتيب أو تفضيل؛ الاتنين بنفس الدرجة.',
          'مفيش فاصلة قبل als auch؛ الفاصلة بتيجي قبل sondern auch.',
          'لو عايز تبدأ الجملة بـnicht nur، الفعل بيجي بعدها: Nicht nur er, sondern auch sie war da.'
        ]),
        note('الغلط: "Ich spreche nicht nur Deutsch, aber auch Englisch". الصح: sondern auch.')
      ], 'sondern auch بتضيف، als auch بتساوي.'),

      P(3, 'الاختيار والنفي والاستدراك', 'entweder … oder · weder … noch · zwar … aber', [
        p('التلاتة دول بيغطوا الحالات اللي بتتسأل في الامتحان كتير: اختيار واحد من اتنين، نفي الاتنين، والاعتراف بحاجة مع تحفّظ عليها.'),
        table([
          ['entweder … oder', 'إما … أو: واحد بس من الاتنين'],
          ['weder … noch', 'لا … ولا: نفي للاتنين مع بعض'],
          ['zwar … aber', 'صح إن … لكن: اعتراف + استدراك']
        ]),
        lbl('أمثلة بالترجمة'),
        ul([
          'Du kannst entweder heute oder morgen kommen. — ينفع تيجي إما النهاردة أو بكرة.',
          'Entweder wir fahren mit dem Zug, oder wir nehmen das Auto. — إما نسافر بالقطر، أو ناخد العربية.',
          'Ich spreche weder Französisch noch Spanisch. — لا بتكلم فرنساوي ولا إسباني.',
          'Er hat weder Zeit noch Geld. — معندوش وقت ولا فلوس.',
          'Die Wohnung ist zwar klein, aber sie ist gemütlich. — الشقة صح صغيرة، لكنها مريحة.'
        ]),
        lbl('قواعد مهمة'),
        ul([
          'weder … noch بينفوا لوحدهم — ممنوع تزود nicht أو kein معاهم.',
          'لو entweder بدأت الجملة، بتحتل المكان الأول، والفعل بييجي بعد الجزء الأول مباشرة.',
          'بعد noch الفعل بييجي مباشرة لو الجزء التاني جملة: …, noch raucht er.',
          'zwar بييجي في أول جملة أو بعد الفعل، وaber في أول الجملة التانية وبعدها الفعل.'
        ]),
        note('أخطاء: "Ich spreche weder Französisch noch nicht Spanisch" (زيادة nicht)، و"weder … oder" (الصح noch)، و"zwar … sondern" (الصح aber).')
      ], 'entweder/or = واحد، weder/noch = ولا واحد، zwar/aber = آه بس.')
    ], 'الروابط المزدوجة: الجزء التاني هو اللي بيحدد المعنى، والفعل بيفضل في مكانه.'),

    /* ---------- المجموعة ٤: الجمل الجانبية والمصدرية ---------- */
    part(4, 'الجمل الجانبية والمصدرية — سبب وغرض وتناقض', [
      P(1, 'الفروق اللي بتتلخبط', 'Nebensätze: Überblick', [
        p('المجموعة دي كلها بتجاوب على سؤال واحد: إزاي تلزق جملتين في جملة واحدة من غير ما تبوّظ ترتيب الفعل؟ الفرق الحقيقي بين الروابط مش في معناها بس، ده في مكان الفعل بعدها.'),
        table([
          ['weil', 'جملة جانبية — الفعل في الآخر'],
          ['da', 'زي weil بس رسمي، وبييجي غالبًا في أول الجملة'],
          ['denn', 'جملة رئيسية — ترتيب عادي، الفعل في المكان ٢'],
          ['nämlich', 'ظرف جوه الجملة، مش رابط — بييجي بعد الفعل'],
          ['obwohl', 'جملة جانبية — الفعل في الآخر'],
          ['trotzdem', 'ظرف في المكان ١ — الفعل بعده مباشرة'],
          ['trotz', 'حرف جر + Genitiv — بعده اسم، مش جملة'],
          ['um … zu', 'مصدر — نفس الفاعل في الجملتين'],
          ['damit', 'جملة جانبية — فاعل مختلف']
        ]),
        lbl('قاعدة واحدة تحل نص المشكلة'),
        ul([
          'كل رابط جملة جانبية (weil، da، obwohl، damit، dass، wenn) بيبعت الفعل المصرّف لآخر الجملة.',
          'كل رابط رئيسي (denn، aber، und، oder، sondern) بيسيب الترتيب زي ما هو.',
          'الظروف (trotzdem، deshalb، nämlich) مش روابط: trotzdem وdeshalb بياخدوا المكان الأول والفعل بعدهم، وnämlich بييجي بعد الفعل.',
          'حروف الجر (trotz، wegen، während) بعدها اسم في حالة معينة، مش جملة كاملة.'
        ]),
        note('أشهر غلطة في B1: "weil ich bin krank" — بعد weil الفعل في الآخر: weil ich krank bin.')
      ], 'الرابط بيحدد مكان الفعل. ده ٨٠٪ من الدرجة.'),

      P(2, 'السبب', 'Kausalität: weil · da · denn · nämlich', [
        p('عندك أربع طرق تقول "عشان". الاتنين الأولانيين جمل جانبية، والتالت جملة رئيسية، والرابع ظرف بيتحط جوه الجملة. وفي طرق اسمية أسرع للكتابة الرسمية.'),
        table([
          ['weil ich krank bin', 'جملة جانبية، الفعل في الآخر — الأكثر استخداماً'],
          ['Da ich krank bin, …', 'رسمي، وبيبدأ الجملة غالباً'],
          ['denn ich bin krank', 'جملة رئيسية بترتيب عادي'],
          ['Ich bin nämlich krank.', 'nämlich بعد الفعل، مش في أول الجملة'],
          ['wegen + Genitiv', 'بسبب: wegen des Wetters'],
          ['aufgrund + Genitiv', 'بناءً على / بسبب (رسمي جداً)'],
          ['dank + Dativ', 'بفضل (نتيجة إيجابية)'],
          ['aus / vor + Dativ', 'من / بدافع: aus Liebe · vor Freude']
        ]),
        lbl('أمثلة'),
        ul([
          'Ich bleibe zu Hause, weil ich krank bin. — هفضل في البيت عشان أنا مريض.',
          'Da es stark regnet, bleiben wir zu Hause. — بما إن المطر بيشتي بغزارة، هنفضل في البيت.',
          'Ich bleibe zu Hause, denn ich bin krank. — هفضل في البيت، إذ أنا مريض.',
          'Wegen des schlechten Wetters bleiben wir zu Hause. — بسبب الطقس السيئ هنفضل في البيت.',
          'Dank deiner Hilfe habe ich die Prüfung bestanden. — بفضل مساعدتك نجحت في الامتحان.',
          'Aus Angst konnte er nicht sprechen. — من الخوف مكانش يقدر يتكلم.'
        ]),
        lbl('فروق بتفرق في الدرجة'),
        ul([
          'da بيفترض إن السبب معلوم للسامع أصلاً؛ weil بيقدّم سبب جديد.',
          'nämlich ممنوع تبدأ بيها جملة، وممنوع بعدها الفعل مباشرة.',
          'wegen في الامتحان مع Genitiv: wegen des Regens. wegen + Dativ عامي، وبيتخصم عليه.',
          'dank غالباً لنتيجة إيجابية؛ بسبب سلبي استخدم wegen أو aufgrund.'
        ]),
        note('أخطاء: "weil ich bin krank" (الفعل في الآخر)، "wegen dem Wetter" (الصح wegen des Wetters)، و"nämlich ich bin krank" (الصح Ich bin nämlich krank).')
      ], 'weil/da/denn/nämlich = نفس المعنى، ومكان الفعل هو اللي بيفرق.'),

      P(3, 'الغرض والهدف', 'Finale Angaben: um … zu · damit', [
        p('عندك هدف عايز توصله. لو الفاعل في الجملتين واحد، استخدم um … zu. لو الفاعل مختلف، لازم damit + جملة جانبية. وفي الكتابة الرسمية فيه تراكيب اسمية أسرع.'),
        table([
          ['um … zu + Infinitiv', 'فاعل واحد: Ich lerne Deutsch, um in Deutschland zu studieren.'],
          ['damit + جملة جانبية', 'فاعلين مختلفين: Ich gebe ihm Geld, damit er ein Buch kauft.'],
          ['zum / zur + اسم مصدر', 'اسمي مختصر: Zum Deutschlernen braucht man Geduld.'],
          ['zwecks + Genitiv', 'رسمي جداً: zwecks Klärung der Fragen'],
          ['um … nicht zu', 'هدف سلبي: Er läuft schnell, um den Bus nicht zu verpassen.'],
          ['damit … nicht', 'نفي مع فاعلين: Ich schreibe es auf, damit ich es nicht vergesse.']
        ]),
        lbl('إزاي تحدد الفاعل في ثانية'),
        ul([
          'بص على مين بيعمل الفعل الأول ومين بيعمل التاني. نفس الشخص؟ um … zu.',
          'مختلفين؟ damit، والفعل المصرّف في آخر الجملة.',
          'um … zu بييجي في آخر الجملة الرئيسية، والـInfinitiv في آخره بـzu.',
          'لو الفعل منفصل، zu بتدخل بين البادئة والفعل: einzukaufen، anzurufen.',
          'في الكتابة الرسمية استخدم zum/zur أو zwecks بدل الجملة — بتقصّر النص وبتدى انطباع أكاديمي.'
        ]),
        note('أخطاء: "Ich lerne Deutsch, damit ich in Deutschland studiere" — صح بس أسلوب تقيل؛ الأفضل um … zu. والغلط الحقيقي: "um … zu" مع فاعلين مختلفين.')
      ], 'فاعل واحد = um … zu، فاعلين = damit، ورقي = zum/zwecks.'),

      P(4, 'الجملة المصدرية بـzu', 'Infinitiv mit zu', [
        p('الجملة المصدرية طريقة تقول فعلين بفاعل واحد من غير جملة جانبية كاملة. بتيجي بعد أفعال معينة، وبعد أسماء + haben، وبعد Es ist + صفة.'),
        flow([{ cap: 'Hauptsatz', sub: '' }, { cap: ', …', sub: '' }, { cap: 'zu + Infinitiv', sub: 'في نهاية الجملة' }]),
        table([
          ['versuchen', 'Ich versuche, pünktlich zu sein. — بحاول أكون في الميعاد'],
          ['anfangen / beginnen', 'Ich fange an, ein Buch zu lesen. — بدأت أقرا كتاب'],
          ['aufhören', 'Hör auf zu rauchen! — بطّل تدخين'],
          ['vergessen', 'Vergiss nicht, mich anzurufen! — متنساش تكلمني'],
          ['planen / vorhaben', 'Wir planen, ein Haus zu kaufen. — بنخطط نشتري بيت'],
          ['versprechen', 'Er verspricht, mir zu helfen. — وعدني إني أساعده'],
          ['hoffen / beschließen', 'Ich hoffe, dich bald zu sehen. — بتمنى أشوفك قريب']
        ]),
        lbl('بعد أسماء + haben'),
        table([
          ['Lust haben', 'Ich habe Lust, ins Kino zu gehen. — عندي مزاج أروح السينما'],
          ['Zeit haben', 'Hast du Zeit, mir zu helfen? — عندك وقت تساعدني؟'],
          ['Angst haben', 'Er hat Angst, Fehler zu machen. — خايف يغلط'],
          ['Es ist + صفة', 'Es ist wichtig, jeden Tag zu lernen. — مهم تتعلم كل يوم']
        ]),
        lbl('إمتى تمنع zu'),
        ul([
          'مع المودال: Ich kann Deutsch sprechen — ممنوع "zu sprechen".',
          'مع أفعال الإدراك الحسي (sehen، hören) وgehen: Ich höre ihn singen · Ich gehe schlafen.',
          'مع الفعل المنفصل، zu بتدخل جوه الفعل: einzukaufen · aufzustehen · anzurufen.',
          'لو الجملة المصدرية فيها مفعول، بتيجي قبل zu: Ich habe vor, heute Abend einzukaufen.',
          'الفاصلة قبل zu مش إلزامية لو الجملة قصيرة، لكنها مطلوبة في الامتحان مع الجمل الطويلة.'
        ]),
        note('أخطاء: "Ich kann zu sprechen" (ممنوع zu مع المودال)، و"zu einkaufen" بدل "einzukaufen" مع الفعل المنفصل.')
      ], 'zu + مصدر بعد فعل أو اسم أو Es ist + صفة، وممنوعة مع المودال.'),

      P(5, 'التناقض', 'Konzession: obwohl · trotzdem · trotz', [
        p('التناقض يعني: حاجة حصلت رغم إن فيه سبب يمنعها. عندك تلات أدوات: جملة جانبية، ظرف، وحرف جر — وكل واحدة ليها شكل جملة مختلف.'),
        table([
          ['obwohl', 'جملة جانبية، الفعل في الآخر: Obwohl es regnet, gehe ich spazieren.'],
          ['trotzdem', 'ظرف في المكان ١، الفعل بعده: Es regnet. Trotzdem gehe ich spazieren.'],
          ['trotz + Genitiv', 'اسم بس: Trotz des Regens gehe ich spazieren.']
        ]),
        lbl('أمثلة'),
        ul([
          'Er geht spazieren, obwohl es stark regnet. — بيتمشى رغم إن المطر بيشتي بغزارة.',
          'Obwohl ich sehr müde war, habe ich bis spät gearbeitet. — رغم إني كنت تعبان جداً، اشتغلت لوقت متأخر.',
          'Ich war sehr müde. Trotzdem habe ich bis spät gearbeitet. — كنت تعبان جداً. رغم كده اشتغلت لوقت متأخر.',
          'Trotz der Müdigkeit habe ich bis spät gearbeitet. — رغم التعب اشتغلت لوقت متأخر.',
          'Trotz des Staus kam er pünktlich. — رغم الزحمة وصل في الميعاد.'
        ]),
        lbl('قاعدة التحويل بين التلاتة'),
        ul([
          'obwohl + جملة ← trotzdem + جملة تانية (والفعل بعد trotzdem مباشرة).',
          'obwohl + جملة ← trotz + اسم مجرور في Genitiv (der/das → des + s، die → der، الجمع → der).',
          'ممنوع تجمع obwohl وtrotzdem في نفس الجملة — واحدة بس تكفي.',
          'trotzdem مش رابط جملة جانبية: بعدها الفعل في المكان التاني، مش الآخر.'
        ]),
        note('أخطاء: "Obwohl es regnet, trotzdem gehe ich" (تكرار)، و"Trotz dem Regen" (الصح Trotz des Regens)، و"trotzdem ich müde war" (الصح obwohl ich müde war).')
      ], 'obwohl جملة، trotzdem ظرف، trotz + Genitiv.')
    ], 'السبب والغرض والتناقض: نفس الفكرة، وتلات أشكال جملة مختلفة.'),

    /* ---------- المجموعة ٥: ضمائر الوصل ---------- */
    part(5, 'ضمائر الوصل — Relativsätze', [
      P(1, 'الضمائر في الحالات الأربعة', 'Relativpronomen', [
        p('ضمير الوصل بيوصف اسم قبله، وبياخد جنسه وعدده منه، وبياخد حالته من شغله جوه الجملة الجانبية. الفعل بييجي في الآخر دايماً.'),
        table([
          ['der / die / das / die', 'Nominativ: الفاعل — Der Mann, der hier wohnt, ist mein Onkel.'],
          ['den / die / das / die', 'Akkusativ: مفعول مباشر — Der Film, den ich sah, war gut.'],
          ['dem / der / dem / denen', 'Dativ: مفعول غير مباشر أو بعد حرف جر — Die Frau, der ich helfe, ist nett.'],
          ['dessen / deren', 'Genitiv: ملكية — Der Mann, dessen Sohn krank ist, …']
        ]),
        lbl('طريقة الحل في تلات خطوات'),
        ul([
          'حدد الاسم اللي بترجع عليه (جنسه وعدده).',
          'شوف الضمير بيعمل إيه جوه الجملة الجانبية: فاعل؟ مفعول؟ بعد حرف جر؟',
          'حط الفعل المصرّف في آخر الجملة الجانبية، وحط فاصلة قبلها.',
          'das بيستخدم كمان بعد كل حاجة عامة: alles، nichts، etwas، das Einzige.'
        ]),
        note('أخطاء: نسيان الفعل في الآخر، واستخدام der مع اسم مؤنث: "Die Frau, der hier wohnt" — الصح die.')
      ], 'الجنس من الاسم، والحالة من الشغل، والفعل في الآخر.'),

      P(2, 'ضمائر الوصل مع حروف الجر', 'Relativsätze mit Präpositionen', [
        p('لما الفعل في الجملة الجانبية محتاج حرف جر، الحرف بييجي قبل ضمير الوصل، والضمير بياخد حالته من الحرف: Dativ أو Akkusativ.'),
        flow([{ cap: 'Hauptsatz', sub: '' }, { cap: 'Präposition + Relativpronomen', sub: 'أول الجملة الجانبية' }, { cap: '…', sub: '' }, { cap: 'Verb', sub: 'في الآخر' }]),
        table([
          ['mit + Dativ', 'Der Mann, mit dem ich gesprochen habe, ist mein Kollege.'],
          ['von + Dativ', 'Die Frau, von der ich dir erzählt habe, wohnt hier.'],
          ['in + Dativ', 'Das Haus, in dem wir wohnen, ist alt.'],
          ['mit + Dativ (جمع)', 'Die Freunde, mit denen ich reise, sind nett.'],
          ['für + Akkusativ', 'Der Tisch, für den ich bezahlt habe, ist neu.'],
          ['auf + Akkusativ', 'Der Mann, auf den ich warte, kommt gleich.'],
          ['für + Akkusativ (مؤنث)', 'Die Musik, für die er sich interessiert, ist klassisch.']
        ]),
        lbl('خطوات الحل'),
        ul([
          'دوّر على حرف الجر اللي بياخده الفعل: warten auf، sprechen mit، sich interessieren für، wohnen in.',
          'حدد الحالة: الحرف من حروف Dativ دايماً (mit، von، bei، nach، aus) → dem/der/dem/denen. من حروف Akkusativ (für، ohne، gegen، um) → den/die/das/die.',
          'لو الحرف من حروف الحالتين (in، auf، an)، الحالة من الفعل: wohnen in + Dativ، warten auf + Akkusativ.',
          'الجمع في Dativ دايماً denen — مش den.'
        ]),
        note('أخطاء: "mit den" بدل "mit denen" في الجمع، و"Der Mann, mit dem ich gesprochen habe" صح لكن "mit der" لو الاسم مؤنث.')
      ], 'حرف الجر قبل الضمير، والحالة من الحرف أو من الفعل.'),

      P(3, 'ضمائر الوصل في الإضافة', 'Relativsätze im Genitiv', [
        p('لما الاسم اللي بعد ضمير الوصل بيخص اللي قبله (ابنه، عربيته، بيته)، بتستخدم dessen للمذكر والمحايد، وderen للمؤنث والجمع.'),
        table([
          ['dessen', 'مذكر: Der Mann, dessen Hund bellt, wohnt hier.'],
          ['dessen', 'محايد: Das Kind, dessen Fahrrad gestohlen wurde, weint.'],
          ['deren', 'مؤنث: Die Frau, deren Tasche rot ist, sucht sie.'],
          ['deren', 'جمع: Die Eltern, deren Kinder spielen, trinken Kaffee.']
        ]),
        lbl('القاعدة الذهبية'),
        ul([
          'بعد dessen/deren الاسم بييجي بدون أداة تعريف: dessen Auto، deren Sohn.',
          'الضمير بياخد جنس المالك (الاسم اللي قبله)، مش جنس الحاجة المملوكة.',
          'الفعل المصرّف بيروح لآخر الجملة الجانبية زي أي جملة وصل.',
          'في الكلام اليومي ممكن تستخدم dessen/deren قليل، لكن الامتحان بيعتمد عليها في القراءة والقواعد.'
        ]),
        note('أخطاء: "dessen sein Auto" (زيادة sein)، و"deren" مع اسم مذكر (الصح dessen).')
      ], 'dessen للمذكر والمحايد، deren للمؤنث والجمع، وبعدها اسم بدون أداة.')
    ], 'ضمير الوصل: جنس من الاسم، حالة من الشغل، وحرف الجر بيسبقه.'),

    /* ---------- المجموعة ٦: حالة الإضافة وحروف الجر ---------- */
    part(6, 'حالة الإضافة وحروف الجر المتقدمة', [
      P(1, 'حالة الإضافة (Genitiv)', 'Der Genitiv', [
        p('الـGenitiv حالة الملكية والإضافة: كتاب المدرس، سيارة والدي. بترد على سؤال Wessen? (بتاع مين؟)، وأدواتها بتتغيّر شكلها.'),
        table([
          ['des + s/es', 'مذكر: das Auto des Vaters / eines Mannes'],
          ['des + s/es', 'محايد: das Spielzeug des Kindes / eines Kindes'],
          ['der', 'مؤنث: die Tasche der Mutter / einer Frau'],
          ['der', 'جمع: die Bücher der Kinder / meiner Freunde'],
          ['keines / meines + s/es', 'النفي والملكية للمذكر والمحايد'],
          ['keiner / meiner', 'النفي والملكية للمؤنث والجمع']
        ]),
        lbl('إضافة s أو es'),
        ul([
          'المذكر والمحايد بياخدوا s في آخر الاسم: des Kindes، des Vaters، des Lehrers.',
          'لو الاسم بينتهي بـ s أو ss أو ß أو z أو x، بنزود es: des Busses، des Arztes.',
          'الاسم الطويل اللي بينتهي بمقطع مشدد بياخد es كمان: des Gebietes.',
          'أسماء العلم: s بس بدون أداة — Peters Auto، Marias Buch.',
          'المؤنث والجمع مابيتغيروش: der Frau، der Kinder.'
        ]),
        note('أخطاء: "das Auto von dem Vater" في الكتابة الرسمية (الصح des Vaters)، ونسيان الـs: "des Vater".')
      ], 'Genitiv = بتاع مين، والمذكر والمحايد بياخدوا s.'),

      P(2, 'حروف الجر اللي بتجر Genitiv', 'Präpositionen mit Genitiv', [
        p('مجموعة حروف جر بتحكم الـGenitiv على طول، وأشهرها اللي بتظهر في الامتحان: wegen، während، trotz، statt، innerhalb، außerhalb.'),
        table([
          ['wegen', 'بسبب: Wegen des schlechten Wetters bleiben wir zu Hause.'],
          ['während', 'خلال / أثناء: Während des Urlaubs habe ich viel gelesen.'],
          ['trotz', 'رغم: Trotz des Regens sind wir spazieren gegangen.'],
          ['statt / anstatt', 'بدل من: Statt des Kaffees trinke ich Tee.'],
          ['innerhalb', 'داخل / في خلال: innerhalb eines Jahres'],
          ['außerhalb', 'خارج: außerhalb der Stadt'],
          ['aufgrund', 'بناءً على: aufgrund des Streiks'],
          ['dank', 'بفضل: dank deiner Hilfe (Dativ شائع)']
        ]),
        lbl('ملاحظات'),
        ul([
          'während بتستخدم كمان كرابط زمني + جملة: Während ich koche, hört er Musik — وساعتها الفعل في الآخر.',
          'trotz + Genitiv، لكن trotzdem ظرف مش حرف جر — متخلطهمش.',
          'dank بياخد Genitiv رسمي وDativ شائع؛ في الامتحان الاتنين مقبولين.',
          'لو الاسم ملوش أداة (جمع أو اسم علم)، الـGenitiv مش بيبان — التركيز على الأداة.'
        ]),
        note('أخطاء: "während dem Urlaub" (الصح des Urlaubs)، و"trotz dem Regen" (الصح des Regens).')
      ], 'wegen · während · trotz · statt + Genitiv.'),

      P(3, 'حروف الجر المكانية المتقدمة', 'Lokale Präpositionen', [
        p('في B1 محتاج تحدد المكان بدقة: مقابل، من جوه لبره، على طول، حوالين، خارج، جوه، على الجانب التاني. كل واحدة ليها حالة وموضع للاسم.'),
        table([
          ['gegenüber + Dativ', 'مقابل: Das Café liegt dem Bahnhof gegenüber.'],
          ['aus … heraus', 'من جوه لبره: Er kam aus dem Haus heraus.'],
          ['von … an / ab + Dativ', 'من … وطالع: Von der Haltestelle an muss man laufen.'],
          ['entlang + Akkusativ', 'على طول: Geh den Fluss entlang!'],
          ['durch + Akkusativ', 'عبر / من خلال: Wir gehen durch den Park.'],
          ['um … herum + Akkusativ', 'حوالين: Wir fuhren um den See herum.'],
          ['außerhalb + Genitiv', 'خارج: außerhalb der Stadt'],
          ['innerhalb + Genitiv', 'جوه / في نطاق: innerhalb der Wohnung'],
          ['unweit + Genitiv', 'على مقربة من: unweit des Bahnhofs'],
          ['jenseits + Genitiv', 'على الجانب التاني: jenseits des Flusses']
        ]),
        lbl('موضع الاسم — بيفرق في الدرجة'),
        ul([
          'gegenüber: الاسم قبلها أو بعدها، والاتنين صح: dem Bahnhof gegenüber / gegenüber dem Bahnhof.',
          'entlang: الاسم قبلها دايماً، وهي بعد الاسم: den Fluss entlang.',
          'um … herum: الاسم في النص بين الجزئين: um den See herum.',
          'aus … heraus: الاسم في النص: aus dem Haus heraus.',
          'المكانية اللي بتاخد Genitiv (außerhalb، innerhalb، unweit، jenseits) شكلها واحد مع المذكر والمحايد: des + s.'
        ]),
        note('أخطاء: "entlang den Fluss" (الصح den Fluss entlang)، و"gegenüber dem Bahnhof" مع عكس الترتيب في نفس الجملة (اختر ترتيب واحد).')
      ], 'Dativ: gegenüber · Akkusativ: entlang · Genitiv: außerhalb.'),

      P(4, 'حروف الجر الزمانية المتقدمة', 'Temporale Präpositionen', [
        p('الزمن في B1 مش بس "في" و"على": محتاج تفرّق بين حاجة مستمرة من الماضي، وحاجة حصلت وانتهت، ومدة محددة، وبداية في المستقبل.'),
        table([
          ['innerhalb + Genitiv', 'في خلال: innerhalb einer Woche'],
          ['außerhalb + Genitiv', 'خارج أوقات: außerhalb der Arbeitszeit'],
          ['während + Genitiv', 'أثناء: während des Unterrichts'],
          ['nach + Dativ', 'بعد: nach dem Essen'],
          ['vor + Dativ', 'قبل / منذ (ماضي): vor zwei Jahren'],
          ['seit + Dativ', 'منذ (مستمر لحد دلوقتي): seit einem Monat'],
          ['ab + Dativ', 'ابتداءً من (مستقبل): ab nächster Woche'],
          ['bis + Akkusativ', 'لحد: bis nächsten Montag'],
          ['von … bis', 'من … لحد: von Montag bis Freitag'],
          ['für + Akkusativ', 'لمدة: für drei Wochen']
        ]),
        lbl('الفروق اللي بتتسأل'),
        ul([
          'seit + مضارع = حاجة بدأت ولسه مستمرة: Ich lerne seit einem Monat Deutsch.',
          'vor + ماضي = حاجة حصلت وخلصت: Ich habe ihn vor zwei Jahren kennengelernt.',
          'ab = بداية في المستقبل؛ seit = بداية في الماضي لسه مستمرة.',
          'für + مدة محددة ومخططة: Ich reise für drei Wochen.',
          'التكرار: jeden Montag · jede Woche · jedes Jahr — وmontags · abends · täglich · wöchentlich.'
        ]),
        note('أخطاء: "seit zwei Jahren" مع الماضي التام (الصح مع المضارع)، و"vor einem Monat" بمعنى مستمر (الصح seit einem Monat).')
      ], 'seit مستمر · vor انتهى · ab مستقبل · für مدة.')
    ], 'Genitiv + حروف الجر المكانية والزمانية: الحالة والموضع هما الدرجة.'),

    /* ---------- المجموعة ٧: الشرط والاحتمال ---------- */
    part(7, 'الشرط والاحتمال', [
      P(1, 'الجمل الشرطية المتقدمة', 'Konditionalsätze: wenn · falls · sofern', [
        p('في B1 عندك تلات أدوات للشرط، والفرق بينهم في درجة الاحتمال ومستوى الرسمية. القاعدة واحدة: الفعل المصرّف في آخر الجملة الشرطية.'),
        table([
          ['wenn', 'إذا / لو — شرط عام أو معتاد'],
          ['falls', 'في حال — احتمال ضعيف أو طارئ'],
          ['sofern', 'بشرط أن / طالما — رسمي أو قانوني'],
          ['es sei denn, dass', 'إلا إذا — الاستثناء الوحيد']
        ]),
        lbl('أمثلة'),
        ul([
          'Wenn das Wetter schön ist, gehen wir wandern. — لو الجو حلو هنطلع نتمشى.',
          'Wenn du Zeit hast, hilf mir bitte! — لو عندك وقت، ساعدني لو سمحت.',
          'Falls es morgen regnet, bleiben wir zu Hause. — في حال أمطرت بكرة، هنفضل في البيت.',
          'Sofern Sie Fragen haben, können Sie mich kontaktieren. — طالما عندكم أسئلة، تقدروا تتواصلوا معايا.',
          'Ich komme heute, es sei denn, dass ich Überstunden machen muss. — هاجي النهاردة، إلا إذا كان لازم أعمل ساعات إضافية.'
        ]),
        flow([{ cap: 'wenn / falls + Subjekt', sub: '' }, { cap: '…', sub: '' }, { cap: 'Verb', sub: 'في الآخر' }, { cap: 'Verb + Subjekt', sub: 'الجملة الرئيسية' }]),
        ul([
          'لو الجملة الشرطية في الأول، الجملة الرئيسية بتبدأ بالفعل: Wenn ich Zeit habe, komme ich.',
          'لو الشرط في التاني، مفيش تغيير في الترتيب: Ich komme, wenn ich Zeit habe.',
          'es sei denn بياخد جملة عادية بعده، وممكن تجيب dass اختياري.',
          'wenn كمان بتستخدم في الجمل الزمنية بمعنى "لما": Wenn ich nach Hause komme, esse ich.'
        ]),
        note('أخطاء: "Wenn ich habe Zeit" (الفعل في الآخر)، و"falls" في شرط مؤكد دايماً (استخدم wenn).')
      ], 'wenn عام · falls احتمال · sofern رسمي · es sei denn استثناء.'),

      P(2, 'Konjunktiv II في الماضي', 'Konjunktiv II der Vergangenheit', [
        p('الصيغة دي بتعبّر عن حاجة كان نفسك تعملها ومعملهاش، أو حاجة كانت هتحصل لو الظروف اتغيرت. في الحالتين أنت بتتكلم عن الماضي بشيء من الندم.'),
        flow([{ cap: 'hätte / wäre', sub: 'مصرف في المكان ٢' }, { cap: '…', sub: 'باقي الجملة' }, { cap: 'Partizip II', sub: 'في الآخر' }]),
        table([
          ['ich hätte / du hättest', 'مع الأفعال اللي بتاخد haben'],
          ['er hätte / wir hätten', ''],
          ['ihr hättet / sie hätten', ''],
          ['ich wäre / du wärst', 'مع الحركة والتغيّر (gehen، fahren، kommen)'],
          ['er wäre / wir wären', ''],
          ['ihr wärt / sie wären', '']
        ]),
        lbl('الاستخدامات'),
        ul([
          'الندم: Ich hätte gestern lernen sollen. — كان المفروض أدرس امبارح.',
          'الندم: Ich hätte das Auto nicht gekauft. — لو كنت أعلم مكانش اشتريت العربية.',
          'التمني: Wäre ich doch früher aufgestanden! — ياريتني كنت صحيت بدري!',
          'الشرط غير الحقيقي في الماضي: Wenn ich Zeit gehabt hätte, wäre ich gekommen. — لو كان عندي وقت كنت جيت.',
          'النتيجة المؤكدة: Wenn er gelernt hätte, hätte er die Prüfung bestanden. — لو كان درس، كان نجح.'
        ]),
        note('أخطاء: "Ich hätte gelernt" لوحدها بمعنى "كنت هدرس" — لازم فعل تاني (sollen/können) أو جملة شرط. والغلط الأشهر: خلط hätte وwäre مع الأفعال الغلط.')
      ], 'hätte/wäre + Partizip II = ندم أو شرط غير حقيقي في الماضي.'),

      P(3, 'الحاضر مقابل الماضي', 'Gegenwart vs. Vergangenheit', [
        p('نفس الفكرة، وزمنين مختلفين: شرط في الحاضر بيستخدم Konjunktiv II البسيط، وشرط في الماضي بيستخدم hätte/wäre + Partizip II. الفرق في السطر الأخير من الجملة.'),
        table([
          ['الحاضر', 'Wenn ich Geld hätte, würde ich reisen. — لو عندي فلوس كنت هسافر'],
          ['الماضي', 'Wenn ich Geld gehabt hätte, wäre ich gereist. — لو كان عندي فلوس كنت سافرت'],
          ['الحاضر', 'Wenn er Zeit hätte, würde er helfen.'],
          ['الماضي', 'Wenn er Zeit gehabt hätte, hätte er geholfen.']
        ]),
        lbl('إزاي تعرف إنك في الماضي'),
        ul([
          'شوف لو فيه gehabt أو Partizip II تاني في الجملة الشرطية — يبقى ماضي.',
          'في الماضي، الجملتين (الشرط والنتيجة) بياخدوا hätte/wäre + Partizip II.',
          'في الحاضر، الشرط بياخد hätte/wäre البسيط، والنتيجة würde + مصدر (أو صيغة Konjunktiv II زي käme، ginge).',
          'مع الأفعال الناقصة في الماضي: hätte … müssen / können / sollen + مصدر.'
        ]),
        note('أخطاء: "Wenn ich Geld hätte, wäre ich gereist" (خلط حاضر وماضي)، و"Wenn ich Geld gehabt hätte, würde ich reisen" (نفس الغلط بالعكس).')
      ], 'فيه gehabt أو Partizip II؟ يبقى ماضي.'),

      P(4, 'التخمين والاحتمال', 'Vermutung & Wahrscheinlichkeit', [
        p('في B1 بتحتاج تقول "غالبًا"، "أكيد"، "يمكن" — مش بس بـvielleicht، ده كمان بأفعال ناقصة ودرجات ثقة محددة.'),
        table([
          ['müssen (٩٥٪)', 'شبه تأكيد: Das muss der Postbote sein. — لابد ده ساعي البريد'],
          ['dürfte (٧٥٪)', 'على الأرجح: Es dürfte morgen regnen. — على الأرجح هتمطر بكرة'],
          ['können (٥٠٪)', 'ممكن: Sie kann im Büro sein. — ممكن تكون في المكتب'],
          ['sicher / bestimmt (١٠٠٪)', 'أكيد: Er kommt bestimmt.'],
          ['wahrscheinlich (٨٠٪)', 'من المحتمل جداً: Es wird wahrscheinlich regnen.'],
          ['vermutlich / wohl (٧٠٪)', 'على الأرجح: Er ist vermutlich krank.'],
          ['vielleicht (٥٠٪)', 'ربما: Vielleicht kommt er heute.'],
          ['kaum (١٠٪)', 'بالكاد: Er kommt kaum noch.'],
          ['unmöglich (٠٪)', 'مستحيل: Das ist unmöglich.']
        ]),
        lbl('صيغ كاملة تحفظها'),
        ul([
          'Futur I للتخمين: Er wird wohl zu Hause sein. — على الأرجح هو في البيت.',
          'Ich vermute, dass … — أخمّن إن …',
          'Ich nehme an, dass … — أفترض إن …',
          'Es ist möglich, dass … — من الممكن إن …',
          'Ich bin mir (fast) sicher, dass … — أنا متأكد (تقريبًا) إن …'
        ]),
        note('أخطاء: "Er muss zu Hause sein" لو المقصود "لازم" كواجب — للتخمين معنى تاني. و"dürfte" ممنوع تتصرف كـdarf في المضارع العادي.')
      ], 'مüssen تأكيد · dürfte ترجيح · können احتمال · vielleicht نص.'),

      P(5, 'الجمل الزمنية: تزامن وتعاقب', 'Temporal: während · solange · bevor · nachdem', [
        p('لما تربط حدثين في الزمن، لازم تحدد: حصلوا في نفس الوقت ولا واحد بعد التاني؟ وكل رابط ليه زمنه الخاص.'),
        table([
          ['während', 'في حين / بينما — حدثين مستمرين مع بعض'],
          ['solange', 'طالما / ما دام — شرط زمني مستمر'],
          ['bevor', 'قبل أن — الحدث الأول قبل التاني'],
          ['nachdem', 'بعد أن — مع Plusquamperfekt'],
          ['seitdem / seit', 'منذ أن — بداية مستمرة لحد دلوقتي']
        ]),
        lbl('أمثلة'),
        ul([
          'Während ich koche, hört mein Mann Musik. — بينما أطبخ، جوزي بيسمع موسيقى.',
          'Solange du Fieber hast, bleibst du im Bett. — طالما عندك سخونية، هتفضل في السرير.',
          'Bevor ich schlafen gehe, lese ich ein Buch. — قبل ما أنام، بقرا كتاب.',
          'Nachdem er die Hausaufgaben gemacht hatte, ging er spazieren. — بعد ما عمل الواجب، خرج يتمشى.',
          'Seitdem ich in Deutschland wohne, lerne ich Deutsch. — من سكنت في ألمانيا وأنا بتعلم ألماني.'
        ]),
        ul([
          'كل الروابط دي بتعمل جملة جانبية والفعل في الآخر.',
          'nachdem + Plusquamperfekt، والجملة الرئيسية Präteritum أو Perfekt.',
          'während + جملة، أو während + Genitiv + اسم: während des Unterrichts.',
          'seitdem + مضارع (أو Perfekt) لأن الحالة لسه مستمرة.'
        ]),
        note('أخطاء: "Nachdem ich gegessen habe, ging ich" (الصح hatte)، و"Während ich koche" مع الفعل في المكان التاني.')
      ], 'نفس الوقت: während · solange. تعاقب: bevor · nachdem · seitdem.')
    ], 'الشرط والاحتمال والزمن: كل رابط بيحدد زمن الفعل اللي بعده.'),

    /* ---------- المجموعة ٨: الصفات ---------- */
    part(8, 'الصفات كأسماء والمقارنة', [
      P(1, 'الصفات اللي بقت أسماء', 'Substantivierte Adjektive', [
        p('أي صفة في الألماني ينفع تتحوّل لاسم بتحريف أولها. الاسم الجديد بياخد نهايات الصفة العادية، وبيتكتب بحرف كبير.'),
        table([
          ['der Deutsche / die Deutschen', 'الألماني / الألمان'],
          ['ein Deutscher / eine Deutsche', 'ألماني / ألمانية (بدون أداة معرفة)'],
          ['der Bekannte / ein Bekannter', 'المعارف / واحد معرفة'],
          ['der Angestellte', 'الموظف'],
          ['der Verletzte', 'المصاب'],
          ['das Gute', 'الخير / الشيء الجيد'],
          ['das Neue', 'الجديد'],
          ['das Schöne', 'الجميل']
        ]),
        lbl('بعد الكلمات الكمية'),
        ul([
          'بعد etwas، nichts، viel، wenig، alles: الصفة بتاخد es — etwas Neues، nichts Gutes، viel Schönes.',
          'بعد الأداة المعرفة: النهاية العادية — das Gute، der Deutsche.',
          'بعد ein/eine: النهاية بتبان في المؤنث والجمع، وفي المذكر Nominativ بتبقى er: ein Deutscher.',
          'الأسماء دي بتتصرّف زي الصفة: die Deutschen، den Deutschen، dem Deutschen.'
        ]),
        note('أخطاء: "etwas neue" (الصح etwas Neues)، و"ein Deutscher" مكتوبة بحرف صغير (الصح كبير لأنها اسم).')
      ], 'الصفة بقت اسم: حرف كبير + نهايات الصفة.'),

      P(2, 'المقارنة والتفضيل', 'Komparativ & Superlativ', [
        p('للمقارنة بين اتنين بتزود er على الصفة + als، وللتفضيل على الكل بتستخدم am + الصفة + sten. وفيه شواذ لازم تحفظها زي ما هي.'),
        table([
          ['schnell → schneller → am schnellsten', 'سريع'],
          ['groß → größer → am größten', 'كبير'],
          ['klein → kleiner → am kleinsten', 'صغير'],
          ['gut → besser → am besten', 'جيد'],
          ['viel → mehr → am meisten', 'كثير'],
          ['gern → lieber → am liebsten', 'بحب (أكتر)'],
          ['hoch → höher → am höchsten', 'عالي'],
          ['nah → näher → am nächsten', 'قريب']
        ]),
        lbl('قواعد'),
        ul([
          'المقارنة: صفة + er + als — Hamburg ist größer als Bremen.',
          'التفضيل: am + صفة + sten — Er läuft am schnellsten.',
          'التساوي: so + صفة + wie — Er ist so groß wie sein Bruder.',
          'als للمقارنة (أكبر من)، wie للتساوي (زي) — متخلطهمش.',
          'الصفات القصيرة بحرف متحرك واحد (a/u/o) بتاخد Umlaut: groß → größer، alt → älter، jung → jünger.',
          'التفضيل كصفة قبل الاسم: der beste Tag، die schnellste Lösung.'
        ]),
        note('أخطاء: "größer wie" (الصح als)، و"mehr besser" (الصح besser)، و"am gutsten" (الصح am besten).')
      ], 'er + als للمقارنة، am … sten للتفضيل، so … wie للتساوي.')
    ], 'الصفات: أسماء بنهايات الصفة، ومقارنة بـer/als.'),

    /* ---------- المجموعة ٩: الأفعال والصفات مع حروف الجر ---------- */
    part(9, 'الأفعال والصفات مع حروف الجر', [
      P(1, 'أفعال لازم تتعلّم بحرفها', 'Verben mit Präpositionen', [
        p('مجموعة أفعال مش بتنفع تتحفظ لوحدها: كل واحد ليه حرف جر وحالة ثابتة. لو غيّرت الحرف، المعنى بيتغيّر أو الجملة تبقى غلط.'),
        table([
          ['sich vorbereiten auf + Akkusativ', 'Ich bereite mich auf die Prüfung vor. — بستعد للامتحان'],
          ['sich beschweren über + Akkusativ', 'Er beschwert sich beim Chef über die Arbeit. — بيشتكي من الشغل'],
          ['sich erinnern an + Akkusativ', 'Erinnerst du dich an unseren Urlaub? — فاكر إجازتنا؟'],
          ['sich gewöhnen an + Akkusativ', 'Ich habe mich an das Wetter gewöhnt. — اتعودت على الجو'],
          ['achten auf + Akkusativ', 'Achte bitte auf den Verkehr! — خلي بالك من المرور'],
          ['sich kümmern um + Akkusativ', 'Sie kümmert sich um die Kinder. — بتهتم بالأطفال'],
          ['sich unterhalten mit + Dativ / über + Akkusativ', 'Wir unterhalten uns mit dem Lehrer über den Test.'],
          ['träumen von + Dativ', 'Ich träume von einer Reise nach Wien. — بحلم بسفرة فيينا']
        ]),
        lbl('نصايح'),
        ul([
          'sich beschweren bei + Dativ (الشخص اللي بتشتكي له) وüber + Akkusativ (الحاجة اللي بتشتكي منها).',
          'كل الأفعال دي انعكاسية غالباً: sich vorbereiten، sich erinnern — الضمير بيتغيّر مع الفاعل.',
          'sich unterhalten مع شخص = mit + Dativ، عن موضوع = über + Akkusativ.',
          'احفظ الفعل مع حرفه وجملة واحدة قصيرة — الحرف لوحده مش بيتحفظ.'
        ]),
        note('أخطاء: "sich erinnern über" (الصح an)، و"sich vorbereiten für" (الصح auf)، ونسيان الضمير الانعكاسي.')
      ], 'الفعل + حرف الجر + الحالة = وحدة واحدة تتحفظ مع بعض.'),

      P(2, 'صفات وأسئلة بحروف الجر', 'Adjektive mit Präpositionen', [
        p('نفس الحكاية مع الصفات: stolz auf، zufrieden mit، dankbar für. ولما تسأل عن الحاجة اللي بعدها، السؤال بيتبني على حرف الجر نفسه.'),
        table([
          ['zufrieden mit + Dativ', 'Ich bin mit meiner Wohnung zufrieden. — راضي عن شقتي'],
          ['stolz auf + Akkusativ', 'Die Eltern sind stolz auf ihren Sohn. — فخورين بابنهم'],
          ['enttäuscht von + Dativ', 'Er ist von dem Service enttäuscht. — محبط من الخدمة'],
          ['neugierig auf + Akkusativ', 'Ich bin neugierig auf das Ergebnis. — متشوق للنتيجة'],
          ['dankbar für + Akkusativ', 'Ich bin dir dankbar für deine Hilfe. — شاكرلك مساعدتك'],
          ['wichtig für + Akkusativ', 'Sport ist wichtig für die Gesundheit. — الرياضة مهمة للصحة'],
          ['bekannt für + Akkusativ', 'Deutschland ist bekannt für Brot. — ألمانيا مشهورة بالعيش']
        ]),
        lbl('السؤال بحرف الجر'),
        table([
          ['Auf wen? / Auf was?', 'للأشخاص: Auf wen wartest du? — بتستنى مين؟'],
          ['Mit wem?', 'Mit wem sprichst du? — بتتكلم مع مين؟'],
          ['Worauf?', 'للأشياء: Worauf wartest du? — بتستنى إيه؟'],
          ['Wovon? / Worüber?', 'Wovon träumst du? — بتحلم بإيه؟']
        ]),
        ul([
          'للأشخاص: حرف الجر + wen (Akkusativ) أو wem (Dativ).',
          'للأشياء: Wo(r) + حرف الجر — worauf، wovon، worüber، womit.',
          'لو حرف الجر بيبدأ بحرف متحرك، بنزود r: wo + r + auf = worauf.',
          'نفس السؤال بيستخدم كرابط: Ich weiß nicht, worauf du wartest.'
        ]),
        note('أخطاء: "Auf wer wartest du?" (الصح Auf wen)، و"Wofür" بدل "Worauf" لو الفعل warten auf.')
      ], 'الصفة بحرفها، والسؤال بيتبني على نفس الحرف.')
    ], 'الأفعال والصفات مع حروف الجر: احفظهم كوحدة واحدة.')
  ];

  /* ============================================================
     الملخص التاني: محطة الامتحان — مهارات مش قواعد
     ============================================================ */
  var EXAM = [

    part(1, 'الرسائل والإيميلات والشكوى', [
      P(1, 'أنواع الرسائل في الامتحان', 'Briefe & E-Mails', [
        p('في امتحان B1 بيتطلب منك تكتب رسالة أو إيميل، وبيعطوك نقاط محددة لازم تغطيها كلها. الاختيار بين الرسمي والشخصي بيتحدد من الموقف: بتكتب لمؤسسة ولا لصاحبك؟'),
        table([
          ['رسمي (formell)', 'مؤسسة، شركة، كورس، دائرة حكومية — Sie · Ihnen · Ihr'],
          ['شبه رسمي', 'مدرّس أو مشرف تعرفه — غالباً Sie مع تحية أقل رسمية'],
          ['شخصي (informell)', 'صاحبك أو أهلك — du · dir · dein'],
          ['شكوى (Beschwerde)', 'رسمي دايماً، وبتعرض مشكلة وبتطلب حل']
        ]),
        lbl('المواقف اللي بتتكرر'),
        ul([
          'استفسار عن كورس أو وظيفة أو تدريب.',
          'اعتذار عن عدم الحضور أو عن تأخير.',
          'طلب موعد أو تغييره.',
          'شكوى من خدمة أو منتج لم يستوفِ الوعد.',
          'دعوة صاحب لزيارة أو مناسبة (شخصي).'
        ]),
        note('الغلط الأشهر: تخلط du وSie في نفس الرسالة. حدد المستوى من أول سطر وامشي عليه لآخر سطر.')
      ], 'رسمي ولا شخصي؟ القرار ده بيحدد كل كلمة في الرسالة.'),

      P(2, 'هيكل الإيميل الرسمي', 'Struktur einer formellen E-Mail', [
        p('الإيميل الرسمي خمسة أجزاء بالترتيب. لو غاب جزء، بتخسر درجة في معيار التنظيم حتى لو لغتك سليمة.'),
        table([
          ['١. التحية', 'Sehr geehrte Damen und Herren, / Sehr geehrte Frau Müller, / Sehr geehrter Herr Schneider,'],
          ['٢. جملة الافتتاح', 'ich schreibe Ihnen, weil … / ich wende mich an Sie bezüglich …'],
          ['٣. عرض الموضوع', 'المشكلة أو الطلب بتفاصيله: إيه حصل، إمتى، وإيه اللي متوقع'],
          ['٤. الطلب أو الحل', 'Ich bitte Sie um eine schnelle Lösung. / Könnten Sie mir bitte mitteilen, wann …?'],
          ['٥. الخاتمة والتوقيع', 'Über eine baldige Antwort würde ich mich sehr freuen. / Mit freundlichen Grüßen']
        ]),
        lbl('قواعد الشكل'),
        ul([
          'بعد التحية بفاصلة، والسطر اللي بعدها بيبدأ بحرف صغير: ich schreibe Ihnen …',
          'Mit freundlichen Grüßen بدون فاصلة بعدها، وبعدها اسمك في سطر جديد.',
          'الموضوع (Betreff) في سطر لوحده قبل التحية، ومفيهوش جملة كاملة.',
          'استخدم صيغ الأدب: könnte، würde، bitte — مش أوامر مباشرة.',
          'غطِّ النقاط المطلوبة بنفس ترتيبها في السؤال، عشان المصحح يلاقيها بسرعة.'
        ]),
        note('أخطاء: بداية الرسالة بـIch bin … من غير تحية، ونهاية بـTschüss في رسالة رسمية، ونسيان الاسم بعد التحية الختامية.')
      ], 'خمسة أجزاء بالترتيب: تحية · افتتاح · موضوع · طلب · خاتمة.'),

      P(3, 'نموذج شكوى كامل', 'Muster: Beschwerde', [
        p('السيناريو: اشتركت في كورس أونلاين مدفوع، والمنصة مش بتفتح والدعم مش بيرد. ده مثال كامل تقدر تتبني عليه أي شكوى — غيّر التفاصيل بس.'),
        { t: 'code', x: 'Betreff: Beschwerde über den Online-Kurs „Deutsch B1"\n\nSehr geehrte Damen und Herren,\n\nich schreibe Ihnen, weil ich mit dem Online-Kurs nicht zufrieden bin.\nIch habe den Kurs am 3. September bezahlt, aber die Lernvideos\nfunktionieren seit zwei Wochen nicht. Ich habe dreimal eine E-Mail\nan den Support geschrieben und keine Antwort bekommen.\n\nIch bitte Sie um eine schnelle Lösung. Falls das Problem nicht\nbehoben wird, möchte ich mein Geld zurück.\n\nÜber eine baldige Antwort würde ich mich sehr freuen.\n\nMit freundlichen Grüßen\nIhr Name' },
        lbl('الترجمة سطر بسطر'),
        ul([
          'الموضوع: شكوى بخصوص كورس الألماني B1 الأونلاين.',
          'تحية رسمية لجهة غير معروفة بالاسم.',
          'أنا بكتب لحضرتكم لأني مش راضي عن الكورس الأونلاين.',
          'دفعت تمن الكورس في ٣ سبتمبر، لكن فيديوهات التعلم مش شغالة من أسبوعين.',
          'كتبت تلات إيميلات للدعم ومجاش أي رد.',
          'أطلب حل سريع. ولو المشكلة ما اتحلتش، عايز فلوسي ترجع.',
          'هكون ممتن جداً لرد سريع.',
          'تحية طيبة، وبعدها الاسم.'
        ]),
        note('متنساش: التاريخ والمبلغ وعدد المحاولات أرقام حقيقية من السؤال — المصحح بيدوّر عليها. والنموذج ده مبني على سيناريو كورس، فلو السؤال عن حاجة تانية غيّر الأسماء والأرقام.')
      ], 'نموذج جاهز: غيّر التفاصيل، وسيب الهيكل.'),

      P(4, 'أخطاء بتخسّر درجات في الكتابة', 'Typische Fehler', [
        p('الدرجة في الكتابة مش على طول النص، ده على تلات حاجات: تغطية النقاط، الترتيب، وسلامة اللغة. الأخطاء دي بتخسّر في التلاتة.'),
        table([
          ['نسيان نقطة من السؤال', 'أخطر غلطة — بتخسّر درجة كاملة في المحتوى'],
          ['الخروج عن الموضوع', 'اكتب عن المطلوب بس، مش عن حياتك كلها'],
          ['مفيش روابط', 'استخدم weil · obwohl · deshalb · außerdem · trotzdem'],
          ['خلط du وSie', 'اختار مستوى واحد وامشي عليه'],
          ['جمل طويلة ملخبطة', 'جملة قصيرة سليمة أحسن من طويلة غلط'],
          ['مفيش تحية أو خاتمة', 'الشكل جزء من الدرجة'],
          ['إهمال حرف كبير للأسماء', 'كل الأسماء الألمانية بحرف كبير — غلطة سهلة بتتكرر']
        ]),
        lbl('خطة ٢٠ دقيقة للكتابة'),
        ul([
          '٥ دقايق: اقرا المطلوب وحدد النقاط الأربعة بالورقة.',
          '٢ دقايق: اكتب مخطط صغير لكل نقطة في سطر.',
          '١٠ دقايق: اكتب الرسالة كاملة بالهيكل الخمسة.',
          '٣ دقايق: راجع — النقاط كلها موجودة؟ التحية والخاتمة؟ الأفعال في مكانها؟'
        ]),
        note('المراجعة الأخيرة أهم من الكتابة نفسها: أغلب الأخطاء بتتشاف في القراءة التانية.')
      ], 'غطِّ النقاط، رتّب الشكل، وراجع في الآخر.')
    ], 'الإيميل الرسمي: خمسة أجزاء ونقاط محددة تغطيها كلها.'),

    part(2, 'التقديم والتخطيط المشترك', [
      P(1, 'عبارات التقديم', 'Redemittel: Präsentation', [
        p('في جزء الكلام بيعطوك موضوع تعرضه دقيقتين وتقول رأيك فيه. العبارات الجاهزة بتخليك تتكلم بطلاقة من غير ما تدوّر على كلمات.'),
        table([
          ['المقدمة', 'Das Thema meiner Präsentation lautet: …'],
          ['المقدمة', 'Ich möchte über … sprechen.'],
          ['الهيكل', 'Zuerst spreche ich über meine persönlichen Erfahrungen.'],
          ['الهيكل', 'Dann berichte ich über die Situation in meinem Heimatland.'],
          ['الهيكل', 'Danach nenne ich die Vor- und Nachteile.'],
          ['الهيكل', 'Zum Schluss sage ich meine eigene Meinung.'],
          ['الخاتمة', 'Das war meine Präsentation. Vielen Dank für Ihre Aufmerksamkeit!'],
          ['الخاتمة', 'Haben Sie noch Fragen?']
        ]),
        lbl('إزاي تستخدمها'),
        ul([
          'ابدأ بالجملة الأولى محفوظة — بتكسر التوتر وبتبدأ صح.',
          'اذكر الهيكل بصوت عالي: السامع بيعرف إنك منظم، والمصحح بيدّي درجة التنظيم.',
          'استخدم روابط الانتقال: zuerst · dann · danach · außerdem · zum Schluss.',
          'قول رأيك بصيغة واضحة: Meiner Meinung nach … / Ich finde, dass …',
          'متقراش من ورقة: العبارات المحفوظة بتخليك تبص للسامع.'
        ]),
        note('الغلط: تبدأ بـIch heiße … وتقعد تعرّف بنفسك دقيقتين. الموضوع هو اللي بيتقيّم، مش سيرتك.')
      ], 'مقدمة وهيكل وخاتمة — عبارات محفوظة بتشيل نص القلق.'),

      P(2, 'التخطيط المشترك', 'Etwas zusammen planen', [
        p('في الجزء الأول من الكلام بتخطط مع شريكك لحاجة: حفلة، رحلة، هدية، يوم معين. المطلوب إنك تقترح وتوافق وتعترض بأدب وتوصلوا لقرار.'),
        table([
          ['اقتراح', 'Was hältst du davon, wenn wir …? / Wollen wir …?'],
          ['سؤال عن الوقت', 'Hast du am Samstag Zeit? / Wann passt es dir?'],
          ['اقتراح موعد', 'Wollen wir uns um 15 Uhr treffen?'],
          ['تقسيم المهام', 'Ich könnte die Getränke besorgen. / Übernimmst du die Musik?'],
          ['موافقة', 'Das ist ein toller Vorschlag! / Einverstanden. / Gute Idee.'],
          ['اعتراض بأدب', 'Das ist vielleicht etwas teuer. / Ich bin mir nicht sicher, ob das klappt.'],
          ['قرار نهائي', 'Also machen wir es so: … / Dann bleibt es dabei.']
        ]),
        lbl('حوار قصير كنموذج'),
        ul([
          'A: Was hältst du davon, wenn wir am Samstag einen Ausflug machen?',
          'B: Gute Idee! Hast du am Vormittag Zeit?',
          'A: Ja, aber erst ab zehn. Wollen wir uns um zehn am Bahnhof treffen?',
          'B: Einverstanden. Ich könnte die Fahrkarten besorgen.',
          'A: Super, dann bleibt es dabei.'
        ]),
        note('الغلط: تسأل سؤال وتجاوب عليه انت لوحدك. لازم تسيب فرصة للشريك، وتسأله ويكون فيه تبادل حقيقي.')
      ], 'اقترح · وافق · اعترض بأدب · اتخذوا قرار.'),

      P(3, 'المناقشة والأسئلة', 'Diskussion & Fragen', [
        p('بعد التقديم بيسألك الشريك أو المصحح سؤال أو اتنين. المطلوب إنك ترد وتوضح وتدافع عن رأيك من غير ما تقف ساكت.'),
        table([
          ['لو مفهمتش السؤال', 'Könnten Sie die Frage bitte wiederholen?'],
          ['لكسب وقت', 'Das ist eine gute Frage. Also, ich denke …'],
          ['توضيح رأي', 'Ich meine damit, dass … / Was ich sagen wollte, ist …'],
          ['موافقة جزئية', 'Da haben Sie teilweise recht, aber …'],
          ['رفض مهذب', 'Das sehe ich anders, weil …'],
          ['مقارنة', 'Im Vergleich zu … ist es bei uns anders.']
        ]),
        lbl('مواضيع بتتكرر'),
        ul([
          'التعليم والدراسة في بلدك.',
          'الشغل والتوازن بينه وبين الحياة.',
          'التكنولوجيا والموبايل.',
          'السفر والثقافات التانية.',
          'الأسرة والصداقة.'
        ]),
        note('مش عيب تقول إنك مش فاهم — العيب إنك تسكت. السؤال المكرر بيدي انطباع إنك بتتفاعل.')
      ], 'اسأل · وضّح · دافع عن رأيك بهدوء.')
    ], 'الكلام: تقديم منظم، تخطيط مشترك، ورد على الأسئلة.'),

    part(3, 'أقسام الامتحان والتدريب', [
      P(1, 'الأربعة أقسام', 'Prüfungsteile', [
        p('امتحان B1 من Goethe أو telc بيتكوّن من أربعة أقسام. الأوقات والدرجات بتختلف شوية بين الجهتين وبين النسخة الورقية والرقمية، فالتأكيد النهائي دايماً من الصفحة الرسمية للجهة اللي هتمتحن عندها.'),
        table([
          ['١. القراءة (Lesen)', '٦٥ دقيقة · ٥ أجزاء: إعلانات، مقالات، آراء، عروض، طلبات ورسايل'],
          ['٢. الاستماع (Hören)', '٤٠ دقيقة · ٤ أجزاء: إعلانات الراديو، حوار، نقاش بين شخصين، آراء'],
          ['٣. الكتابة (Schreiben)', '٦٠ دقيقة · ٣ مهام: إيميل لصديق (~٨٠ كلمة)، رأي في منتدى، رسالة رسمية (~٤٠ كلمة)'],
          ['٤. الكلام (Sprechen)', '١٥ دقيقة · ٣ أجزاء: تخطيط مشترك، تقديم موضوع، مناقشة وأسئلة']
        ]),
        lbl('إزاي تقرأ الجدول'),
        ul([
          'القراءة أطول قسم — درّب نفسك تقرا بسرعة وتحدد المطلوب قبل ما تقرا النص كله.',
          'الكتابة قسمين مختلفين: واحد شخصي وواحد رسمي — جهّز عبارات الاتنين.',
          'الكلام بيتعمل مع شريك، فالتفاعل جزء من الدرجة مش اللغة بس.',
          'كل قسم بيتقيّم لوحده في Goethe، يعني تقدر تعيد قسم واحد لو رسبت فيه.'
        ]),
        note('الأرقام دي بتتغيّر من نسخة لنسخة. قبل الامتحان بشهر، افتح صفحة الجهة الرسمية واقرا تعليمات النسخة اللي انت مسجل فيها.')
      ], '٤ أقسام: قراءة واستماع وكتابة وكلام.'),

      P(2, 'نصايح ذهبية', 'Goldene Tipps', [
        p('الامتحان مش اختبار عبقرية، ده اختبار استعداد. الحاجات البسيطة دي بتفرق أكتر من أي قاعدة جديدة تتعلمها في آخر شهر.'),
        ul([
          'درّب على إدارة الوقت: كل جزء ليه وقته، ولو خدت وقت زيادة في القراءة هتخسر في الكتابة.',
          'في التحدث: متخافش من الأخطاء — الأهم الطلاقة والتواصل. اللي بيسكت خوفاً من الغلط بيخسر أكتر من اللي بيغلط ويتكلم.',
          'جرّب نموذج كامل بالوقت قبل الامتحان بشهر، وسجّل كل غلطة في ورقة.',
          'راجع الأخطاء المتكررة بس — مش كل الأخطاء. اللي بيتكرر ٥ مرات أهم من اللي حصل مرة.',
          'خد معاك ساعة، ومتنساش البطاقة، ووصل قبل الموعد بنص ساعة.',
          'في الاستماع: اقرا الأسئلة قبل ما يشتغل الصوت، وده بيوفر عليك نص الوقت.'
        ]),
        note('آخر أسبوع: مراجعة خفيفة ونوم كافي. السهر قبل الامتحان بيخسّرك في الاستماع أكتر من أي حاجة.')
      ], 'استعداد واستمرار، مش عبقرية.'),

      P(3, 'تدريب قراءة', 'Lesetraining', [
        p('نص قصير بمستوى B1 وأربعة أسئلة عليه. اقرا النص مرة واحدة بسرعة، وبعدين دوّر على إجابة كل سؤال في النص — مش من عندك.'),
        p('Mein Praktikum in Hamburg: Ich heiße Sara und mache seit drei Monaten ein Praktikum in einem kleinen Büro in Hamburg. Ich arbeite von neun bis siebzehn Uhr und habe eine Stunde Mittagspause. Am Anfang war alles schwierig: Die Kollegen sprachen sehr schnell, und ich verstand fast nichts. Nach zwei Wochen wurde es besser. Jetzt telefoniere ich selbst mit Kunden und schreibe kleine Berichte. Am meisten gefällt mir, dass ich jeden Tag etwas Neues lerne. Mein Chef hat gesagt, ich dürfe nach dem Praktikum weiterarbeiten, wenn ich die Prüfung bestehe. Deshalb lerne ich jeden Abend zwei Stunden Deutsch.'),
        table([
          ['Wie lange macht Sara schon das Praktikum?', 'seit drei Monaten'],
          ['Was war am Anfang schwierig?', 'Die Kollegen sprachen sehr schnell.'],
          ['Was macht Sara jetzt selbst?', 'Sie telefoniert mit Kunden und schreibt Berichte.'],
          ['Was muss Sara tun, wenn sie weiterarbeiten will?', 'Sie muss die Prüfung bestehen.']
        ]),
        lbl('اللي بيتدرّب عليه'),
        ul([
          'الأسئلة بتيجي بنفس ترتيب النص — استخدم الترتيب ده في البحث.',
          'لو السؤال فيه كلمة من النص، دوّر عليها بالظبط (seit drei Monaten).',
          'سؤال "إيه اللي كان صعب" إجابته في جملة فيها schwierig — الكلمات المفتاحية هي الدليل.',
          'متجاوبش من معرفتك العامة؛ الإجابة لازم تكون موجودة في النص.'
        ]),
        note('وقت التدريب: ٤ أسئلة في ٥ دقايق. لو خدت أكتر، المشكلة في القراءة البطيئة مش في الفهم.')
      ], 'دوّر على الكلمة المفتاحية، والإجابة من النص.'),

      P(4, 'تدريب كتابة وكلام', 'Schreiben & Sprechen üben', [
        p('مهمتين تدرب عليهم دلوقتي، وبعدهم نموذج إجابة قصير للمقارنة.'),
        lbl('مهمة كتابة (رسمية)'),
        ul([
          'أنت حجزت غرفة في فندق لمدة ثلاث ليالي، ووصلت ولقيت الغرفة مش زي الصور. اكتب إيميل رسمي: عرّف بنفسك، اوصف المشكلة، اطلب حل، وحدد موعد للرد.',
          'غطِّ أربع نقاط: التحية · المشكلة بالتفاصيل · الطلب · الخاتمة.',
          'اكتب ٤٠–٦٠ كلمة، ومتنساش Mit freundlichen Grüßen.'
        ]),
        lbl('مهمة كلام'),
        ul([
          'اعرض موضوع "التعلم أونلاين مقابل التعلم في الفصل" في دقيقتين: خبرتك، الوضع في بلدك، المزايا والعيوب، ورأيك.',
          'استخدم العبارات: Zuerst … / Dann … / Danach … / Zum Schluss …',
          'اسأل شريكك سؤال في الآخر: Was meinst du dazu?'
        ]),
        lbl('نموذج إجابة قصير للكتابة'),
        { t: 'code', x: 'Sehr geehrte Damen und Herren,\n\nich schreibe Ihnen, weil ich mit meinem Zimmer nicht zufrieden bin.\nIch habe für drei Nächte gebucht, aber das Zimmer ist sehr laut und\nhat kein Fenster zum Hof, obwohl auf Ihrer Webseite etwas anderes stand.\n\nIch bitte Sie um ein anderes Zimmer oder um eine Ermäßigung.\nKönnten Sie mir bitte bis morgen antworten?\n\nMit freundlichen Grüßen\nIhr Name' },
        note('لاحظ: كل نقطة من الأربعة في مكانها، والروابط weil وobwohl وKönnten موجودة. ده اللي بيدّي درجة التنظيم واللغة مع بعض.')
      ], 'اكتب بالمهمة، وبعدها قارن بالهيكل مش بالكلمات.')
    ], 'اعرف الأقسام، درّب بالوقت، وسجّل أخطاءك.')
  ];

  D.summaries.german = [
    {
      id: 'b1-grammar',
      name: 'جرامر B1',
      sub: 'حزمة القواعد كاملة: ٩ مجموعات و٣١ موضوع من المجهول وحروف الجر لصيغة الشرط',
      parts: GRAMMAR
    },
    {
      id: 'b1-exam',
      name: 'محطة الامتحان',
      sub: 'الإيميل الرسمي والشكوى، عبارات التقديم والتخطيط المشترك، أقسام الامتحان، وتدريب',
      parts: EXAM
    }
  ];
})();
