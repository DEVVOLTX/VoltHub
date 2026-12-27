/* ============================================================
   VoltHub — ملخصات الإنجليزي: الأزمنة الاثنا عشر + المقارنات
   ------------------------------------------------------------
   ملف مستقل بيشتغل بعد data.js وبعد حزم المجالات.
   بيعمل: window.VOLTHUB_DATA.summaries.english = [ ... ]
   المصدر: شيتات «كورس الأزمنة مع غيث» اللي عمرو بعتها (٣١ صفحة)،
   واتكتبت من جديد كنص حقيقي جوه الموقع بنفس ترتيب الشيتات.
   مفيش أي إيموجي في المحتوى، ومفيش أي صور.
   ============================================================ */
(function () {
  'use strict';
  var D = window.VOLTHUB_DATA;
  if (!D) return;
  if (!D.summaries) D.summaries = {};
  if (D.summaries.english && D.summaries.english.length) return;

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

  function part(n, title, panels, take) {
    return { n: n, title: title, panels: panels, take: take };
  }

  /* ============================================================
     الملخص الأول: الأزمنة الاثنا عشر
     كل زمن: القاعدة · أمثلة مترجمة · الكلمات الدالة · النفي والسؤال
              · الأخطاء الشائعة · القاعدة الذهبية
     ============================================================ */
  var TENSES = [
    /* ---------- 1) المضارع البسيط ---------- */
    part(1, 'المضارع البسيط — Present Simple', [
      P(1, 'القاعدة', 'Rule', [
        p('بيوصف حاجة بتحصل بشكل متكرر (عادة أو روتين)، أو حقيقة ثابتة، أو موعد ثابت في جدول. مش شرط تكون بتحصل دلوقتي وقت الكلام.'),
        flow([{ cap: 'Subject', sub: 'I / you / we / they' }, { cap: 'verb', sub: 'base form' }, { cap: 'Object', sub: 'rest of sentence' }]),
        boxes([
          { h: 'I / You / We / They', v: 'play' },
          { h: 'He / She / It', v: 'plays' }
        ]),
        note('إضافة s مع he/she/it: الفعل بياخد s عادي (play → plays)، وبعد ch / sh / ss / x / o بنزود es (watch → watches، go → goes)، وبعد حرف ساكن + y بنحوّل الـ y لـ ies (study → studies)، لكن بعد حرف متحرك + y بتفضل s (play → plays).')
      ]),
      P(2, 'أمثلة مترجمة', 'Examples', [
        ul([
          '`The sun rises in the east.` — الشمس بتشرق من الشرق. (حقيقة)',
          '`Water boils at 100 degrees.` — الماء بيغلي عند ١٠٠ درجة. (حقيقة علمية)',
          '`I go to school every day.` — بروح المدرسة كل يوم. (روتين)',
          '`She plays football on Fridays.` — هي بتلعب كورة أيام الجمعة. (عادة)',
          '`The train leaves at 7.` — القطر بيقوم الساعة ٧. (جدول مواعيد)',
          '`I know the answer.` — أنا عارف الإجابة. (فعل حالة، مش بياخد ing)'
        ])
      ]),
      P(3, 'الكلمات الدالة', 'Signal words', [
        chips(['every day', 'every week', 'usually', 'always', 'often', 'sometimes', 'never', 'on Mondays', 'once a week', 'at 7']),
        note('لو لقيت واحدة من الكلمات دي في الجملة، فالاحتمال الأكبر إن الزمن مضارع بسيط — إلا لو فيه كلمة تانية بتغيّر المعنى زي now.')
      ]),
      P(4, 'النفي والسؤال', 'Negative & Question', [
        table([
          ['Subject + do/does not + base verb', 'النفي: don\'t مع I/you/we/they، و doesn\'t مع he/she/it'],
          ['Do/Does + subject + base verb ?', 'السؤال: do/does بتيجي الأول، والفعل بيرجع لأصله من غير s']
        ]),
        ul([
          '`She does not play football.` — هي مش بتلعب كورة.',
          '`I do not watch TV at night.` — أنا مش بتفرج على التلفزيون بالليل.',
          '`Do you play football?` — بتلعب كورة؟',
          '`Does she play football?` — هي بتلعب كورة؟',
          '`Yes, she does. / No, she does not.` — أيوه / لأ.'
        ])
      ]),
      P(5, 'الأخطاء الشائعة', 'Common mistakes', [
        ul([
          'غلط: `She play football.` — صح: `She plays football.` (he/she/it بياخد s في الإثبات)',
          'غلط: `He does not plays.` — صح: `He does not play.` (بعد does not الفعل بيرجع لأصله)',
          'غلط: `Do she play?` — صح: `Does she play?`',
          'غلط: `I am go to school.` — صح: `I go to school.` (المضارع البسيط مش محتاج am/is/are)',
          'غلط: `She studyes English.` — صح: `She studies English.` (ساكن + y → ies)'
        ])
      ]),
      P(6, 'القاعدة الذهبية', 'Golden rule', [
        bar('عادة أو حقيقة متكررة = مضارع بسيط. الـ s بتاعة he/she/it بتظهر في الإثبات بس، وبترجع الفعل لأصله في النفي والسؤال.')
      ])
    ], 'المضارع البسيط = اللي بيحصل كل يوم أو الحقيقة الثابتة. مش معناها إنه بيحصل دلوقتي.'),

    /* ---------- 2) المضارع المستمر ---------- */
    part(2, 'المضارع المستمر — Present Continuous', [
      P(1, 'القاعدة', 'Rule', [
        p('بيوصف حاجة بتحصل دلوقتي وقت الكلام، أو حاجة مؤقتة بتحصل في الفترة دي (مش عادة ثابتة)، أو حاجة اتقررت في المستقبل القريب.'),
        flow([{ cap: 'Subject', sub: 'I / he / they' }, { cap: 'am / is / are', sub: 'be' }, { cap: 'verb + ing', sub: 'playing' }]),
        boxes([
          { h: 'I', v: 'am playing' },
          { h: 'He / She / It', v: 'is playing' },
          { h: 'You / We / They', v: 'are playing' }
        ]),
        note('طريقة إضافة ing: الفعل بياخد ing عادي (play → playing)، والفعل اللي آخره e بنشيلها (make → making)، والفعل القصير اللي آخره ساكن قبله متحرك بنضاعف الساكن (run → running).')
      ]),
      P(2, 'أمثلة مترجمة', 'Examples', [
        ul([
          '`She is playing football at the moment.` — هي بتلعب كورة دلوقتي.',
          '`They are watching TV now.` — هما بيتفرجوا على التلفزيون دلوقتي.',
          '`I am working on a project this week.` — بشتغل على مشروع الأسبوع ده. (مؤقت)',
          '`He is living with his friend these days.` — هو ساكن مع صاحبه الأيام دي. (مؤقت مش دائم)',
          '`We are meeting the teacher tomorrow.` — هنقابل المدرس بكرة. (اتفقنا خلاص)'
        ])
      ]),
      P(3, 'الكلمات الدالة', 'Signal words', [
        chips(['now', 'right now', 'at the moment', 'currently', 'today', 'these days', 'this week', 'Look!', 'Listen!']),
        note('at the moment و now أقوى إشارة. لكن today لوحدها ممكن تيجي مع المضارع البسيط لو بتتكلم عن عادة، فبص على باقي الجملة.')
      ]),
      P(4, 'النفي والسؤال', 'Negative & Question', [
        table([
          ['Subject + am/is/are + not + verb-ing', 'النفي: not بتتحط بعد am/is/are مباشرة'],
          ['Am/Is/Are + subject + verb-ing ?', 'السؤال: am/is/are بتتقدّم على الفاعل']
        ]),
        ul([
          '`She is not playing now.` — هي مش بتلعب دلوقتي.',
          '`I am not working today.` — أنا مش بشتغل النهاردة.',
          '`Are you studying?` — بتذاكر؟',
          '`Is she playing?` — هي بتلعب؟',
          '`Yes, I am. / No, I am not.` — أيوه / لأ.'
        ])
      ]),
      P(5, 'الأخطاء الشائعة', 'Common mistakes', [
        ul([
          'غلط: `She playing football.` — صح: `She is playing football.` (مفيش جملة من غير am/is/are)',
          'غلط: `I am play football.` — صح: `I am playing football.` (لازم ing)',
          'غلط: `He is knowing the answer.` — صح: `He knows the answer.` (أفعال الحالة زي know / like / want مش بتاخد ing)',
          'غلط: `I am go to school every day.` — صح: `I go to school every day.` (العادة مش المستمر)',
          'غلط: `She is play tennis now.` — صح: `She is playing tennis now.`'
        ])
      ]),
      P(6, 'القاعدة الذهبية', 'Golden rule', [
        bar('دلوقتي أو مؤقت = مضارع مستمر، وكل مرة لازم am/is/are + الفعل + ing. أفعال الحالة (know / like / want / believe) مش بتاخد ing.')
      ])
    ], 'المضارع المستمر = لحظة الكلام أو فترة مؤقتة. لو الكلام عن عادة، ارجع للمضارع البسيط.'),

    /* ---------- 3) المضارع التام ---------- */
    part(3, 'المضارع التام — Present Perfect', [
      P(1, 'القاعدة', 'Rule', [
        p('بيربط الماضي بالحاضر: حاجة حصلت في وقت مش محدد قبل دلوقتي ونتيجتها لسه موجودة، أو خبرة في حياتك من غير ما تحدد امتى، أو حاجة بدأت في الماضي ولسه مستمرة.'),
        flow([{ cap: 'Subject', sub: 'I / she' }, { cap: 'have / has', sub: 'auxiliary' }, { cap: 'V3', sub: 'past participle' }]),
        boxes([
          { h: 'I / You / We / They', v: 'have + V3' },
          { h: 'He / She / It', v: 'has + V3' }
        ]),
        note('V3 هو التصريف الثالث: regular باخد ed (play → played)، وغير المنتظم بيتحفظ (go → gone، see → seen، eat → eaten).')
      ]),
      P(2, 'أمثلة مترجمة', 'Examples', [
        ul([
          '`I have lived here for 5 years.` — ساكن هنا من ٥ سنين. (بدأ في الماضي ولسه)',
          '`She has visited Paris.` — هي زارت باريس. (خبرة، من غير وقت محدد)',
          '`She has lost her keys.` — هي ضيّعت مفاتيحها. (النتيجة: مش لاقياها دلوقتي)',
          '`I have just finished my homework.` — لسه مخلّص الواجب. (حصل قريب)',
          '`They have played football.` — هما لعبوا كورة. (النتيجة موجودة)',
          '`I have studied English.` — أنا درست إنجليزي. (خبرة في حياتي)'
        ])
      ]),
      P(3, 'الكلمات الدالة', 'Signal words', [
        chips(['just', 'already', 'yet', 'ever', 'never', 'since', 'for', 'so far', 'recently', 'lately']),
        table([
          ['since 2020 / since Monday', 'since + نقطة بداية محددة'],
          ['for 5 years / for a long time', 'for + مدة زمنية'],
          ['Have you ever been to London?', 'ever في السؤال = في حياتك'],
          ['I have never seen a lion.', 'never = ولا مرة'],
          ['They have not finished yet.', 'yet في النفي والسؤال = لسه']
        ])
      ]),
      P(4, 'النفي والسؤال', 'Negative & Question', [
        table([
          ['Subject + have/has not + V3', 'النفي: not بعد have/has'],
          ['Have/Has + subject + V3 ?', 'السؤال: have/has بتتقدّم على الفاعل']
        ]),
        ul([
          '`She has not visited Paris.` — هي ما زارتش باريس.',
          '`I have not seen this film.` — أنا مشفتش الفيلم ده.',
          '`Have you ever visited Paris?` — زرت باريس قبل كده؟',
          '`Has she eaten?` — هي أكلت؟',
          '`Yes, she has. / No, she has not.` — أيوه / لأ.'
        ])
      ]),
      P(5, 'الأخطاء الشائعة', 'Common mistakes', [
        ul([
          'غلط: `I have visited Paris yesterday.` — صح: `I visited Paris yesterday.` (وقت محدد في الماضي = ماضي بسيط)',
          'غلط: `She have finished.` — صح: `She has finished.` (he/she/it بتاخد has)',
          'غلط: `I have went to school.` — صح: `I have gone to school.` (لازم V3 مش V2)',
          'غلط: `I have lived here since 5 years.` — صح: `I have lived here for 5 years.` (المدة بـ for)',
          'غلط: `Did you have finished?` — صح: `Have you finished?` (السؤال بـ have/has)'
        ])
      ]),
      P(6, 'القاعدة الذهبية', 'Golden rule', [
        bar('المضارع التام بيربط الماضي بالحاضر: مش مهم امتى حصل، المهم إنه حصل وله أثر دلوقتي. أول ما تحدد وقت في الماضي (yesterday / last year / in 2020) اخرج منه للماضي البسيط.')
      ])
    ], 'قاعدة سريعة: وقت محدد في الماضي = ماضي بسيط. من غير وقت محدد أو النتيجة لسه = مضارع تام.'),

    /* ---------- 4) المضارع التام المستمر ---------- */
    part(4, 'المضارع التام المستمر — Present Perfect Continuous', [
      P(1, 'القاعدة', 'Rule', [
        p('بيوصف حاجة بدأت في الماضي ولسه مستمرة دلوقتي، والتركيز على المدة اللي خدتها أو على استمرارها — مش على النتيجة.'),
        flow([{ cap: 'Subject', sub: 'I / she' }, { cap: 'have / has been', sub: 'auxiliary' }, { cap: 'verb + ing', sub: 'studying' }]),
        boxes([
          { h: 'I / You / We / They', v: 'have been + ing' },
          { h: 'He / She / It', v: 'has been + ing' }
        ]),
        note('السؤال الطبيعي اللي بيجاوبه الزمن ده: «قد إيه؟» أو «من امتى؟» — إجابته بـ for أو since.')
      ]),
      P(2, 'أمثلة مترجمة', 'Examples', [
        ul([
          '`I have been studying for 2 hours.` — بذاكر من ساعتين. (لسه بذاكر)',
          '`She has been playing since morning.` — بتلعب من الصبح. (لسه بتلعب)',
          '`They have been waiting since 5 pm.` — مستنيين من الساعة ٥. (لسه مستنيين)',
          '`I have been working since 7 am.` — بشتغل من الساعة ٧ الصبح.',
          '`He has been feeling tired lately.` — حاسس بتعب في الفترة الأخيرة.',
          '`They have been traveling all day.` — مسافرين طول اليوم.'
        ])
      ]),
      P(3, 'الكلمات الدالة', 'Signal words', [
        chips(['since', 'for', 'all day', 'all morning', 'lately', 'how long']),
        table([
          ['since 2020 / since morning', 'since + نقطة بداية'],
          ['for 3 hours / for a long time', 'for + مدة'],
          ['How long have you been waiting?', 'السؤال عن المدة']
        ])
      ]),
      P(4, 'النفي والسؤال', 'Negative & Question', [
        table([
          ['Subject + have/has not been + verb-ing', 'النفي: not بعد has/have وقبل been'],
          ['Have/Has + subject + been + verb-ing ?', 'السؤال: have/has في الأول']
        ]),
        ul([
          '`She has not been studying.` — هي مش بتذاكر (في الفترة دي).',
          '`I have not been playing.` — أنا مش بلعب.',
          '`Have you been playing?` — بتلعب؟ (من فترة؟)',
          '`Has she been studying?` — هي بتذاكر؟',
          '`Yes, she has. / No, she has not.` — أيوه / لأ.'
        ])
      ]),
      P(5, 'الأخطاء الشائعة', 'Common mistakes', [
        ul([
          'غلط: `I have been knowing him for years.` — صح: `I have known him for years.` (know فعل حالة، ممنوع معاه ing)',
          'غلط: `She has been study.` — صح: `She has been studying.` (لازم ing)',
          'غلط: `I am been studying.` — صح: `I have been studying.`',
          'غلط: `I have been studied for 2 hours.` — صح: `I have been studying for 2 hours.`',
          'غلط: `I have been waiting since 2 hours.` — صح: `I have been waiting for 2 hours.`'
        ])
      ]),
      P(6, 'القاعدة الذهبية', 'Golden rule', [
        bar('لسه مستمرة والتركيز على المدة = تام مستمر. since لنقطة البداية، for للمدة. وأفعال الحالة (know / like / believe) بتفضل في التام العادي مش المستمر.')
      ])
    ], 'لو السؤال «قد إيه؟» والجواب لسه شغال = تام مستمر. لو السؤال «عملت إيه؟» والنتيجة موجودة = تام عادي.'),

    /* ---------- 5) الماضي البسيط ---------- */
    part(5, 'الماضي البسيط — Past Simple', [
      P(1, 'القاعدة', 'Rule', [
        p('لحدث خلص في وقت محدد في الماضي. الفعل بياخد التصريف التاني (V2): المنتظم باخد ed، وغير المنتظم بيتحفظ.'),
        flow([{ cap: 'Subject', sub: 'I / she / they' }, { cap: 'V2', sub: 'played / went' }, { cap: 'Object', sub: 'rest' }]),
        boxes([
          { h: 'Regular', v: 'play → played\nwatch → watched\nstudy → studied' },
          { h: 'Irregular', v: 'go → went\neat → ate\nsee → saw\nbuy → bought\nhave → had' }
        ]),
        note('الفعل المنتظم اللي آخره e بياخد d بس (like → liked)، واللي آخره ساكن قبله متحرك بنضاعف الساكن (stop → stopped).')
      ]),
      P(2, 'أمثلة مترجمة', 'Examples', [
        ul([
          '`I went to school yesterday.` — رحت المدرسة امبارح.',
          '`She saw a bird in the garden.` — هي شافت عصفورة في الجنينة.',
          '`They bought a new car.` — هما اشتروا عربية جديدة.',
          '`He had a test yesterday.` — كان عنده امتحان امبارح.',
          '`I ate dinner at 8 pm.` — اتعشيت الساعة ٨ بالليل.',
          '`I visited Paris last year.` — زرت باريس السنة اللي فاتت.'
        ])
      ]),
      P(3, 'الكلمات الدالة', 'Signal words', [
        chips(['yesterday', 'last year', 'last week', 'two days ago', 'in 2020', 'then', 'when']),
        note('أي كلمة بتحدد وقت انتهى خلاص بتقفل الباب على المضارع التام وتفتحه للماضي البسيط.')
      ]),
      P(4, 'النفي والسؤال', 'Negative & Question', [
        table([
          ['Subject + did not + base verb', 'النفي: did not (didn\'t) والفعل بيرجع لأصله'],
          ['Did + subject + base verb ?', 'السؤال: did في الأول والفعل أصله']
        ]),
        ul([
          '`She did not play football.` — هي ما لعبتش كورة.',
          '`I did not watch TV yesterday.` — مشفتش تلفزيون امبارح.',
          '`Did you play football?` — لعبت كورة؟',
          '`Did she go to the market?` — هي راحت السوق؟',
          '`Yes, she did. / No, she did not.` — أيوه / لأ.'
        ])
      ]),
      P(5, 'الأخطاء الشائعة', 'Common mistakes', [
        ul([
          'غلط: `She did not went.` — صح: `She did not go.` (بعد did not الفعل أصله)',
          'غلط: `Did you went?` — صح: `Did you go?`',
          'غلط: `I was go to school.` — صح: `I went to school.`',
          'غلط: `I have seen him yesterday.` — صح: `I saw him yesterday.` (وقت محدد = ماضي بسيط)',
          'غلط: `She studyed English.` — صح: `She studied English.` (ساكن + y → ied)'
        ])
      ]),
      P(6, 'القاعدة الذهبية', 'Golden rule', [
        bar('خلص في وقت معروف = ماضي بسيط. و did/didn\'t بياخدوا الفعل في أصله دايمًا، مهما كان الفاعل.')
      ])
    ], 'الماضي البسيط بيرد على سؤال «امتى؟». لو الجواب وقت محدد انتهى، يبقى هو.'),

    /* ---------- 6) الماضي المستمر ---------- */
    part(6, 'الماضي المستمر — Past Continuous', [
      P(1, 'القاعدة', 'Rule', [
        p('لحدث كان شغال في لحظة معينة في الماضي، أو حدث طويل اتقطع بحدث تاني قصير. المشهد الطويل بالمستمر، والقطعة القصيرة بالماضي البسيط.'),
        flow([{ cap: 'Subject', sub: 'I / they' }, { cap: 'was / were', sub: 'past of be' }, { cap: 'verb + ing', sub: 'playing' }]),
        boxes([
          { h: 'I / He / She / It', v: 'was + ing' },
          { h: 'You / We / They', v: 'were + ing' }
        ]),
        note('القطع بينهم: while + الماضي المستمر (الحدث الطويل)، when + الماضي البسيط (الحدث القصير).')
      ]),
      P(2, 'أمثلة مترجمة', 'Examples', [
        ul([
          '`I was studying at 8 pm yesterday.` — كنت بذاكر الساعة ٨ امبارح بالليل.',
          '`She was playing football.` — كانت بتلعب كورة.',
          '`They were watching TV at that time.` — كانوا بيتفرجوا على التلفزيون في الوقت ده.',
          '`I was studying while they were playing.` — كنت بذاكر وهما بيلعبوا.',
          '`She was cooking when I arrived.` — كانت بتطبخ لما وصلت.',
          '`They were working all day.` — كانوا بيشتغلوا طول اليوم.'
        ])
      ]),
      P(3, 'الكلمات الدالة', 'Signal words', [
        chips(['at 8 pm yesterday', 'at that time', 'while', 'when', 'all day', 'this time yesterday']),
        table([
          ['While + past continuous + past simple', 'while بتفتح المشهد الطويل اللي كان شغال'],
          ['When + past simple + past continuous', 'when بتحدد اللحظة القصيرة اللي قطعت المشهد']
        ])
      ]),
      P(4, 'النفي والسؤال', 'Negative & Question', [
        table([
          ['Subject + was/were + not + verb-ing', 'النفي: not بعد was/were'],
          ['Was/Were + subject + verb-ing ?', 'السؤال: was/were بتتقدّم على الفاعل']
        ]),
        ul([
          '`She was not playing football.` — هي ما كانتش بتلعب كورة.',
          '`They were not studying.` — هما ما كانوش بيذاكروا.',
          '`Was she playing football?` — هي كانت بتلعب كورة؟',
          '`Were you studying?` — كنت بتذاكر؟',
          '`Yes, she was. / No, she was not.` — أيوه / لأ.'
        ])
      ]),
      P(5, 'الأخطاء الشائعة', 'Common mistakes', [
        ul([
          'غلط: `I was play football.` — صح: `I was playing football.` (لازم ing)',
          'غلط: `They was watching TV.` — صح: `They were watching TV.`',
          'غلط: `I was studied.` — صح: `I was studying.`',
          'غلط: `While I studied, my brother came.` — صح: `While I was studying, my brother came.`',
          'غلط: `When she was arrived, we were eating.` — صح: `When she arrived, we were eating.` (حدث قصير = ماضي بسيط)'
        ])
      ]),
      P(6, 'القاعدة الذهبية', 'Golden rule', [
        bar('while للمشهد الطويل، when للقطعة القصيرة. والحدث اللي بيقطع التاني بيبقى ماضي بسيط، مهما كان طويل في الحقيقة.')
      ])
    ], 'الماضي المستمر = خلفية المشهد. الماضي البسيط = الحدث اللي حصل في الخلفية دي.'),

    /* ---------- 7) الماضي التام ---------- */
    part(7, 'الماضي التام — Past Perfect', [
      P(1, 'القاعدة', 'Rule', [
        p('بيوصف حدث خلص قبل حدث تاني في الماضي. هو «الماضي اللي قبل الماضي»: الحدث الأول had + V3، والحدث التاني ماضي بسيط.'),
        flow([{ cap: 'Event 1', sub: 'had + V3' }, { cap: 'before / by the time', sub: 'link' }, { cap: 'Event 2', sub: 'past simple' }]),
        boxes([
          { h: 'كل الفواعل', v: 'had + V3' },
          { h: 'V3', v: 'play → played\ngo → gone\nsee → seen\neat → eaten' }
        ]),
        note('had ثابتة مع كل الفواعل: I had، she had، they had — مفيش has ولا have هنا.')
      ]),
      P(2, 'أمثلة مترجمة', 'Examples', [
        ul([
          '`I had studied before my brother came.` — كنت ذاكرت قبل ما أخويا يجي.',
          '`She had eaten before she went to school.` — هي كانت أكلت قبل ما تروح المدرسة.',
          '`They had played before it rained.` — كانوا لعبوا قبل ما تشتي.',
          '`We had left before the rain started.` — كنا مشينا قبل ما المطر يبدأ.',
          '`They had gone by the time we arrived.` — كانوا مشيوا وقت ما وصلنا.',
          '`He had just left when I came.` — كان لسه خارج لما جيت.'
        ])
      ]),
      P(3, 'الكلمات الدالة', 'Signal words', [
        chips(['before', 'after', 'by the time', 'when', 'already', 'just', 'never before']),
        note('أقوى إشارة: جملة فيها حدثين في الماضي + before أو by the time. الحدث الأقدم هو اللي بياخد had.')
      ]),
      P(4, 'النفي والسؤال', 'Negative & Question', [
        table([
          ['Subject + had not (hadn\'t) + V3', 'النفي: not بعد had'],
          ['Had + subject + V3 ?', 'السؤال: had في الأول']
        ]),
        ul([
          '`She had not done the exam.` — هي ما كانتش عملت الامتحان.',
          '`I had not seen him before.` — مكنتش شفته قبل كده.',
          '`Had you studied before he came?` — كنت ذاكرت قبل ما يجي؟',
          '`Had she eaten?` — هي كانت أكلت؟',
          '`Yes, she had. / No, she had not.` — أيوه / لأ.'
        ])
      ]),
      P(5, 'الأخطاء الشائعة', 'Common mistakes', [
        ul([
          'غلط: `I had went to school.` — صح: `I had gone to school.` (had + V3)',
          'غلط: `She had ate dinner.` — صح: `She had eaten dinner.`',
          'غلط: `I have studied before he came.` — صح: `I had studied before he came.` (الماضي التام مش المضارع التام)',
          'غلط: `Before I had arrived, he left.` — الأفضل: `Before I arrived, he had left.` (الأقدم بياخد had)',
          'غلط: `She had not went.` — صح: `She had not gone.`'
        ])
      ]),
      P(6, 'القاعدة الذهبية', 'Golden rule', [
        bar('حدثين في الماضي: الأقدم بياخد had + V3، والأحدث ماضي بسيط. لو الترتيب واضح من before أو after، الـ had بتفضل الاختيار الأدق.')
      ])
    ], 'الماضي التام مش «ماضي أكتر»: هو الحدث اللي كان خلص قبل الحدث التاني اللي بتحكيه.'),

    /* ---------- 8) الماضي التام المستمر ---------- */
    part(8, 'الماضي التام المستمر — Past Perfect Continuous', [
      P(1, 'القاعدة', 'Rule', [
        p('لحدث كان مستمر لفترة قبل حدث تاني في الماضي. التركيز على المدة نفسها، مش على النتيجة.'),
        flow([{ cap: 'Subject', sub: 'she / they' }, { cap: 'had been', sub: 'auxiliary' }, { cap: 'verb + ing', sub: 'playing' }]),
        boxes([
          { h: 'كل الفواعل', v: 'had been + ing' },
          { h: 'Examples', v: 'had been studying\nhad been waiting' }
        ]),
        note('had been ثابتة مع كل الفواعل، والفعل بعدها دايمًا ing.')
      ]),
      P(2, 'أمثلة مترجمة', 'Examples', [
        ul([
          '`She had been playing before it rained.` — كانت بتلعب قبل ما تشتي.',
          '`They had been waiting for a long time.` — كانوا مستنيين فترة طويلة.',
          '`He had been working all day before he felt tired.` — كان بيشتغل طول اليوم قبل ما يحس بالتعب.',
          '`I had been studying for 2 hours before he came.` — كنت بذاكر من ساعتين قبل ما يجي.',
          '`They had been waiting since morning.` — كانوا مستنيين من الصبح.'
        ])
      ]),
      P(3, 'الكلمات الدالة', 'Signal words', [
        chips(['for', 'since', 'all day', 'all week', 'all month', 'before']),
        table([
          ['for 2 hours', 'مدة قبل الحدث الماضي'],
          ['since morning', 'نقطة بداية قبل الحدث الماضي'],
          ['before he arrived', 'الحدث الماضي اللي بيقفل المدة']
        ])
      ]),
      P(4, 'النفي والسؤال', 'Negative & Question', [
        table([
          ['Subject + had not been + verb-ing', 'النفي: not بعد had'],
          ['Had + subject + been + verb-ing ?', 'السؤال: had في الأول']
        ]),
        ul([
          '`She had not been studying.` — هي ما كانتش بتذاكر.',
          '`Had you been studying?` — كنت بتذاكر؟',
          '`Had she been playing?` — هي كانت بتلعب؟',
          '`Yes, she had. / No, she had not.` — أيوه / لأ.'
        ])
      ]),
      P(5, 'الأخطاء الشائعة', 'Common mistakes', [
        ul([
          'غلط: `I had been study for 2 hours.` — صح: `I had been studying for 2 hours.`',
          'غلط: `She had studying.` — صح: `She had been studying.` (been لازمة)',
          'غلط: `I had been knowing him.` — صح: `I had known him.` (فعل حالة)',
          'غلط: `I had been waiting since 2 hours.` — صح: `I had been waiting for 2 hours.`'
        ])
      ]),
      P(6, 'القاعدة الذهبية', 'Golden rule', [
        bar('مدة مستمرة قبل حدث ماضي = had been + ing. لو السؤال «عمل إيه؟» مش «قد إيه؟»، يبقى الماضي التام العادي.')
      ])
    ], 'الفرق سطر واحد: الماضي التام بيقول الحدث خلص، والماضي التام المستمر بيقول كان شغال قد إيه قبل ما يخلص.'),

    /* ---------- 9) المستقبل البسيط ---------- */
    part(9, 'المستقبل البسيط — Future Simple', [
      P(1, 'القاعدة', 'Rule', [
        p('للتوقع (prediction)، أو الوعد (promise)، أو قرار لحظي بتاخده وقت الكلام (quick decision)، أو عرض مساعدة.'),
        flow([{ cap: 'Subject', sub: 'I / she' }, { cap: 'will', sub: 'auxiliary' }, { cap: 'base verb', sub: 'help' }]),
        boxes([
          { h: 'كل الفواعل', v: 'will + base verb' },
          { h: 'النفي', v: 'will not = won\'t' }
        ]),
        note('will ثابتة مع كل الفواعل، والفعل بعدها دايمًا في أصله من غير s ولا ing ولا to.')
      ]),
      P(2, 'أمثلة مترجمة', 'Examples', [
        ul([
          '`It will rain tomorrow.` — هتمطر بكرة. (توقع)',
          '`I will travel tomorrow.` — هسافر بكرة.',
          '`She will help you.` — هي هتساعدك. (وعد)',
          '`They will play football.` — هما هيلعبوا كورة.',
          '`I will call you.` — هكلمك. (قرار لحظي)',
          '`I am thirsty. I will get water.` — أنا عطشان، هجيب مياه. (قرار في اللحظة)'
        ])
      ]),
      P(3, 'الكلمات الدالة', 'Signal words', [
        chips(['tomorrow', 'next week', 'next year', 'soon', 'in the future', 'I think', 'probably', 'I promise']),
        table([
          ['I think / probably / maybe', 'توقع أو رأي'],
          ['I promise / I will help', 'وعد أو عرض مساعدة'],
          ['قرار لحظي وقت الكلام', 'will مش going to']
        ])
      ]),
      P(4, 'النفي والسؤال', 'Negative & Question', [
        table([
          ['Subject + will not (won\'t) + base verb', 'النفي: will not = won\'t'],
          ['Will + subject + base verb ?', 'السؤال: will في الأول']
        ]),
        ul([
          '`She will not come.` — هي مش هتيجي.',
          '`I won\'t travel tomorrow.` — مش هسافر بكرة.',
          '`Will you help me?` — هتساعدني؟',
          '`Will she come tomorrow?` — هي هتيجي بكرة؟',
          '`Yes, I will. / No, I won\'t.` — أيوه / لأ.'
        ])
      ]),
      P(5, 'الأخطاء الشائعة', 'Common mistakes', [
        ul([
          'غلط: `She will helps you.` — صح: `She will help you.` (بعد will الفعل أصله)',
          'غلط: `I will to go.` — صح: `I will go.` (مفيش to بعد will)',
          'غلط: `I will going to travel.` — صح: `I am going to travel.` (مش الاتنين مع بعض)',
          'غلط: `Will you going tomorrow?` — صح: `Are you going tomorrow?`',
          'غلط: `I will call you yesterday.` — صح: `I called you yesterday.` (will للمستقبل بس)'
        ])
      ]),
      P(6, 'القاعدة الذهبية', 'Golden rule', [
        bar('will للقرار اللحظي والوعد والتوقع. لو الخطة كانت متقررة قبل الكلام، going to أدق. والاتنين مش بيتجمعوا في جملة واحدة.')
      ])
    ], 'will = قرار في اللحظة أو وعد أو توقع. going to = خطة موجودة أو دليل واضح قدامك.'),

    /* ---------- 10) المستقبل المستمر ---------- */
    part(10, 'المستقبل المستمر — Future Continuous', [
      P(1, 'القاعدة', 'Rule', [
        p('لحدث هيكون شغال في لحظة معينة في المستقبل. مش بداية ولا نهاية، لحظة في النص والحدث مستمر فيها.'),
        flow([{ cap: 'Subject', sub: 'I / they' }, { cap: 'will be', sub: 'auxiliary' }, { cap: 'verb + ing', sub: 'studying' }]),
        boxes([
          { h: 'كل الفواعل', v: 'will be + ing' },
          { h: 'النفي', v: 'won\'t be + ing' }
        ]),
        note('be جزء من التكوين: will be، مش will + ing على طول.')
      ]),
      P(2, 'أمثلة مترجمة', 'Examples', [
        ul([
          '`I will be studying at 8 pm tomorrow.` — هكون بذاكر الساعة ٨ بكرة بالليل.',
          '`She will be playing football at this time tomorrow.` — هتكون بتلعب كورة بكرة في الوقت ده.',
          '`They will be traveling next week.` — هيكونوا مسافرين الأسبوع الجاي.',
          '`At 10 am tomorrow, I will be sitting in the exam.` — بكرة الساعة ١٠ هكون قاعد في الامتحان.'
        ])
      ]),
      P(3, 'الكلمات الدالة', 'Signal words', [
        chips(['at 8 pm tomorrow', 'this time tomorrow', 'this time next week', 'tomorrow at 10 am', 'next week at noon']),
        note('المفتاح: وقت محدد في المستقبل + الفعل شغال في اللحظة دي. لو مفيش وقت محدد، غالبًا will البسيط.')
      ]),
      P(4, 'النفي والسؤال', 'Negative & Question', [
        table([
          ['Subject + will not be (won\'t be) + verb-ing', 'النفي: not بعد will'],
          ['Will + subject + be + verb-ing ?', 'السؤال: will في الأول و be بعد الفاعل']
        ]),
        ul([
          '`She will not be playing football.` — هي مش هتكون بتلعب كورة.',
          '`I won\'t be studying now.` — مش هكون بذاكر دلوقتي.',
          '`Will you be studying tomorrow?` — هتكون بتذاكر بكرة؟',
          '`Will she be playing now?` — هي هتكون بتلعب دلوقتي؟',
          '`Yes, I will. / No, I won\'t.` — أيوه / لأ.'
        ])
      ]),
      P(5, 'الأخطاء الشائعة', 'Common mistakes', [
        ul([
          'غلط: `I will studying at 8 pm.` — صح: `I will be studying at 8 pm.` (be لازمة)',
          'غلط: `I will be study.` — صح: `I will be studying.`',
          'غلط: `She will be plays.` — صح: `She will be playing.`',
          'غلط: `I am will be studying.` — صح: `I will be studying.`',
          'غلط: `I will be study tomorrow at 8.` — صح: `I will be studying tomorrow at 8.`'
        ])
      ]),
      P(6, 'القاعدة الذهبية', 'Golden rule', [
        bar('مستقبل + لحظة محددة + الفعل شغال فيها = will be + ing. لو الكلام عن نية أو خطة مش عن لحظة، يبقى will البسيط أو going to.')
      ])
    ], 'المستقبل المستمر بيصوّر لك اللحظة: «الساعة ٨ بكرة هكون بعمل إيه؟»'),

    /* ---------- 11) المستقبل التام ---------- */
    part(11, 'المستقبل التام — Future Perfect', [
      P(1, 'القاعدة', 'Rule', [
        p('لحدث هيكون خلص قبل وقت محدد في المستقبل. مش مهم امتى هتبدأ، المهم إنك هتكون خلصته قبل اللحظة دي.'),
        flow([{ cap: 'Subject', sub: 'I / they' }, { cap: 'will have', sub: 'auxiliary' }, { cap: 'V3', sub: 'finished' }]),
        boxes([
          { h: 'كل الفواعل', v: 'will have + V3' },
          { h: 'V3', v: 'finish → finished\ngo → gone\neat → eaten' }
        ]),
        note('المفتاح كلمة by: by 8 pm، by tomorrow، by 2030، by the time you arrive.')
      ]),
      P(2, 'أمثلة مترجمة', 'Examples', [
        ul([
          '`I will have finished my homework by 8 pm.` — هكون خلصت الواجب قبل الساعة ٨ بالليل.',
          '`They will have traveled by tomorrow.` — هيكونوا سافروا قبل بكرة.',
          '`By 2030, I will have finished university.` — قبل ٢٠٣٠ هكون خلصت الجامعة.',
          '`She will have moved by next year.` — هتكون اتنقلت قبل السنة الجاية.',
          '`We will have eaten by the time you arrive.` — هتكون أكلنا وقت ما توصل.'
        ])
      ]),
      P(3, 'الكلمات الدالة', 'Signal words', [
        chips(['by 8 pm', 'by tomorrow', 'by 2030', 'by next year', 'by then', 'by the time', 'before']),
        note('by لوحدها هنا معناها «قبل أو عند» الوقت ده، مش «بواسطة».')
      ]),
      P(4, 'النفي والسؤال', 'Negative & Question', [
        table([
          ['Subject + will not have (won\'t have) + V3', 'النفي: not بعد will'],
          ['Will + subject + have + V3 ?', 'السؤال: will في الأول و have بعد الفاعل']
        ]),
        ul([
          '`She will not have finished by 8 pm.` — هتكون ما خلصتش قبل الساعة ٨.',
          '`I won\'t have eaten by then.` — مش هكون أكلت قبل كده.',
          '`Will you have finished by tomorrow?` — هتكون خلصت قبل بكرة؟',
          '`Will she have graduated?` — هتكون اتخرجت؟',
          '`Yes, I will. / No, I won\'t.` — أيوه / لأ.'
        ])
      ]),
      P(5, 'الأخطاء الشائعة', 'Common mistakes', [
        ul([
          'غلط: `I will have finish by 8 pm.` — صح: `I will have finished by 8 pm.` (لازم V3)',
          'غلط: `I will finished by 8 pm.` — صح: `I will have finished by 8 pm.` (have لازمة)',
          'غلط: `She will have went.` — صح: `She will have gone.`',
          'غلط: `I will finish by 8 pm.` — الأفضل: `I will have finished by 8 pm.` (لو بتأكد إنه هيبقى خلص)',
          'غلط: `I will have finished in 8 pm.` — صح: `I will have finished by 8 pm.`'
        ])
      ]),
      P(6, 'القاعدة الذهبية', 'Golden rule', [
        bar('by + وقت مستقبلي + الفعل خلص = will have + V3. لو مش مهتم بالوقت ولا بالنتيجة، يبقى المستقبل البسيط.')
      ])
    ], 'المستقبل التام بيرد على سؤال: «هتكون خلصت إيه قبل الوقت ده؟»'),

    /* ---------- 12) المستقبل التام المستمر ---------- */
    part(12, 'المستقبل التام المستمر — Future Perfect Continuous', [
      P(1, 'القاعدة', 'Rule', [
        p('لحدث هيكون مستمر لفترة معينة قبل وقت في المستقبل. نادر شوية، بس بيطلع لما تحب تقول إنك هتكون بتعمل الحاجة دي من مدة لحد اللحظة الفلانية.'),
        flow([{ cap: 'Subject', sub: 'I / they' }, { cap: 'will have been', sub: 'auxiliary' }, { cap: 'verb + ing', sub: 'studying' }]),
        boxes([
          { h: 'كل الفواعل', v: 'will have been + ing' },
          { h: 'النفي', v: 'won\'t have been + ing' }
        ]),
        note('التركيز هنا على المدة (for 5 years / for 3 hours) مش على النتيجة.')
      ]),
      P(2, 'أمثلة مترجمة', 'Examples', [
        ul([
          '`Next year, I will have been studying English for 5 years.` — السنة الجاية هيكون بقالي ٥ سنين بذاكر إنجليزي.',
          '`She will have been studying for 3 hours by 5 pm.` — هتكون بتذاكر من ٣ ساعات قبل الساعة ٥.',
          '`They will have been working since morning.` — هيكونوا بيشتغلوا من الصبح.',
          '`By 2030, I will have been living here for 10 years.` — قبل ٢٠٣٠ هيكون بقالي ١٠ سنين ساكن هنا.'
        ])
      ]),
      P(3, 'الكلمات الدالة', 'Signal words', [
        chips(['by 8 pm', 'by next year', 'for 5 years', 'since morning']),
        table([
          ['by + وقت مستقبلي', 'النهاية اللي بنحسب عندها'],
          ['for + مدة', 'المدة نفسها'],
          ['since + نقطة بداية', 'بداية المدة']
        ])
      ]),
      P(4, 'النفي والسؤال', 'Negative & Question', [
        table([
          ['Subject + will not have been (won\'t have been) + verb-ing', 'النفي: not بعد will'],
          ['Will + subject + have been + verb-ing ?', 'السؤال: will في الأول']
        ]),
        ul([
          '`She will not have been studying.` — مش هتكون بتذاكر.',
          '`Will you have been studying for 3 hours by 8 pm?` — هتكون بتذاكر من ٣ ساعات قبل الساعة ٨؟',
          '`Will she have been working?` — هتكون بتشتغل؟'
        ])
      ]),
      P(5, 'الأخطاء الشائعة', 'Common mistakes', [
        ul([
          'غلط: `I will have been study.` — صح: `I will have been studying.`',
          'غلط: `I will been studying.` — صح: `I will have been studying.` (have لازمة)',
          'غلط: `I will have been studied for 5 years.` — صح: `I will have been studying for 5 years.`',
          'غلط: `I will be studying for 5 years by 2030.` — الأفضل: `I will have been studying for 5 years by 2030.`'
        ])
      ]),
      P(6, 'القاعدة الذهبية', 'Golden rule', [
        bar('by + وقت مستقبلي + for مدة = will have been + ing. لو المهم إن الحاجة خلصت، استخدم will have + V3.')
      ])
    ], 'ده أدق زمن في الإنجليزي وأقلهم استخدامًا. لو مش متأكد، will have + V3 بتوصل المعنى في أغلب الحالات.')
  ];

  /* ============================================================
     الملخص الثاني: المقارنات بين الأزمنة المتشابهة
     ============================================================ */
  var COMPARE = [
    /* ---------- 1) المضارع التام × الماضي البسيط ---------- */
    part(1, 'المضارع التام × الماضي البسيط', [
      P(1, 'الفرق في سطر', 'The difference', [
        p('المضارع التام (have/has + V3): حصل في وقت غير محدد، أو نتيجته لسه موجودة، أو خبرة في حياتك. الماضي البسيط (V2): حصل في وقت محدد انتهى خلاص.'),
        table([
          ['I have visited Paris.', 'زرت باريس — مش محدد امتى، الخبرة هي المهمة'],
          ['I visited Paris last year.', 'زرت باريس السنة اللي فاتت — الوقت محدد'],
          ['She has just finished.', 'لسه مخلصة — النتيجة قريبة'],
          ['She finished yesterday.', 'خلصت امبارح — وقت انتهى'],
          ['Have you ever seen this film?', 'شفت الفيلم ده في حياتك؟'],
          ['Did you see it yesterday?', 'شفت الفيلم امبارح؟']
        ])
      ]),
      P(2, 'أمثلة متقابلة', 'Side by side', [
        ul([
          '`I have lived here for 5 years.` — ساكن هنا من ٥ سنين. (لسه ساكن)',
          '`I moved here in 2020.` — اتنقلت هنا سنة ٢٠٢٠. (وقت محدد)',
          '`She has cleaned the room.` — نضفت الأوضة. (الأوضة نضيفة دلوقتي)',
          '`She cleaned the room yesterday.` — نضفت الأوضة امبارح.',
          '`We have known him for years.` — عارفينه من سنين. (لسه)',
          '`We met him two years ago.` — قابلناه من سنتين.'
        ])
      ]),
      P(3, 'إزاي تختار في ثانية', 'How to choose', [
        table([
          ['just, ever, never, already, yet', 'مضارع تام'],
          ['yesterday, last year, in 2020, two days ago', 'ماضي بسيط'],
          ['for 5 years + لسه مستمر', 'مضارع تام'],
          ['in my life / من غير وقت', 'مضارع تام']
        ]),
        note('لو الجملة فيها وقت محدد في الماضي، التام ممنوع تمامًا — مش «أقل دقة»، غلط.')
      ]),
      P(4, 'الأخطاء الشائعة', 'Common mistakes', [
        ul([
          'غلط: `I have visited Paris yesterday.` — صح: `I visited Paris yesterday.`',
          'غلط: `I visited Paris since 2020.` — صح: `I have visited Paris since 2020.`',
          'غلط: `Did you ever been to London?` — صح: `Have you ever been to London?`',
          'غلط: `I have seen him last week.` — صح: `I saw him last week.`'
        ])
      ])
    ], 'القاعدة الذهبية: فيه وقت محدد؟ ماضي بسيط. مفيش وقت محدد أو النتيجة لسه؟ مضارع تام.'),

    /* ---------- 2) المضارع التام × المضارع التام المستمر ---------- */
    part(2, 'المضارع التام × المضارع التام المستمر', [
      P(1, 'الفرق في سطر', 'The difference', [
        p('التام (have/has + V3) بيركز على النتيجة أو إن الحاجة خلصت. التام المستمر (have/has been + ing) بيركز على المدة أو إن الحاجة لسه شغالة.'),
        table([
          ['I have cleaned the room.', 'نضفت الأوضة — النتيجة: نضيفة'],
          ['I have been cleaning the room for an hour.', 'بنضف من ساعة — المدة'],
          ['I have finished my homework.', 'خلصت الواجب'],
          ['I have been studying for 2 hours.', 'بذاكر من ساعتين ولسه'],
          ['She has visited Paris.', 'هي زارت باريس — خبرة'],
          ['She has been living in Paris since 2020.', 'ساكنة في باريس من ٢٠٢٠']
        ])
      ]),
      P(2, 'أمثلة متقابلة', 'Side by side', [
        ul([
          '`I have studied 3 lessons.` — درست ٣ دروس. (العدد/النتيجة)',
          '`I have been studying for 3 hours.` — بذاكر من ٣ ساعات. (المدة)',
          '`She has cleaned the room.` — نضفت الأوضة. (خلصت)',
          '`She has been cleaning all day.` — بتنضف طول اليوم. (لسه)',
          '`I have just eaten lunch.` — لسه متغدي.',
          '`They have been traveling lately.` — بيسافروا في الفترة الأخيرة.'
        ]),
        note('أفعال الحالة زي like / love / know / believe / understand ممنوعة من ing، فبتفضل التام العادي: I have known him since 2010.')
      ]),
      P(3, 'إزاي تختار في ثانية', 'How to choose', [
        table([
          ['كم حاجة عملت؟ كام مرة؟', 'مضارع تام'],
          ['قد إيه؟ من امتى؟', 'مضارع تام مستمر'],
          ['النتيجة قدامك دلوقتي', 'مضارع تام'],
          ['الفعل لسه شغال', 'مضارع تام مستمر'],
          ['فعل حالة (know / like)', 'مضارع تام دايمًا']
        ])
      ]),
      P(4, 'الأخطاء الشائعة', 'Common mistakes', [
        ul([
          'غلط: `I have been knowing him for years.` — صح: `I have known him for years.`',
          'غلط: `I have studied for 3 hours and I am still studying.` — الأفضل: `I have been studying for 3 hours.`',
          'غلط: `I have been finishing the homework.` — صح: `I have finished the homework.`',
          'غلط: `She has been cleaning the room.` (لو خلصت خلاص) — صح: `She has cleaned the room.`'
        ])
      ])
    ], 'القاعدة الذهبية: النتيجة أو الاكتمال = تام. المدة أو الاستمرار = تام مستمر.'),

    /* ---------- 3) الماضي البسيط × الماضي المستمر ---------- */
    part(3, 'الماضي البسيط × الماضي المستمر', [
      P(1, 'الفرق في سطر', 'The difference', [
        p('الماضي البسيط (V2) لحدث قصير خلص. الماضي المستمر (was/were + ing) لحدث كان شغال في الخلفية، أو مشهد طويل اتقطع بحدث قصير.'),
        table([
          ['I was cooking when the light went off.', 'كنت بطبيخ والنور قطع — مشهد + قطعة'],
          ['I finished homework and went to bed.', 'خلصت الواجب ونمت — أحداث ورا بعض'],
          ['While I was studying, my mother cooked.', 'كنت بذاكر وأمي طبخت — مشهد + حدث'],
          ['At 8 pm yesterday, I was sleeping.', 'الساعة ٨ امبارح كنت نايم — لحظة معينة'],
          ['They visited their teacher last week.', 'زاروا مدرسهم الأسبوع اللي فات — وقت محدد'],
          ['My friend called me yesterday.', 'صاحبي كلمني امبارح — حدث كامل']
        ])
      ]),
      P(2, 'أمثلة متقابلة', 'Side by side', [
        ul([
          '`She walked to school yesterday.` — راحت المدرسة مشي امبارح.',
          '`She was walking to school when it started to rain.` — كانت ماشية للمدرسة لما المطر بدأ.',
          '`I was playing football when my friend called.` — كنت بلعب كورة لما صاحبي كلمني.',
          '`I played football yesterday.` — لعبت كورة امبارح.',
          '`We were having dinner when he arrived.` — كنا بنتعشى لما وصل.'
        ])
      ]),
      P(3, 'إزاي تختار في ثانية', 'How to choose', [
        table([
          ['while + ماضي مستمر', 'المشهد الطويل اللي كان شغال'],
          ['when + ماضي بسيط', 'الحدث القصير اللي قطعه'],
          ['حدثين ورا بعض بـ and أو then', 'ماضي بسيط للاتنين'],
          ['وقت محدد زي at 8 pm yesterday', 'ماضي مستمر']
        ])
      ]),
      P(4, 'الأخطاء الشائعة', 'Common mistakes', [
        ul([
          'غلط: `I was play football.` — صح: `I was playing football.`',
          'غلط: `While I studied, my brother came.` — صح: `While I was studying, my brother came.`',
          'غلط: `When she was arrived, we were eating.` — صح: `When she arrived, we were eating.`',
          'غلط: `They was watching TV.` — صح: `They were watching TV.`'
        ])
      ])
    ], 'القاعدة الذهبية: الماضي المستمر هو الخلفية، والماضي البسيط هو الحدث اللي بيحصل فيها.'),

    /* ---------- 4) will × going to ---------- */
    part(4, 'will × going to', [
      P(1, 'الفرق في سطر', 'The difference', [
        p('will: قرار بتاخده وقت الكلام، أو وعد، أو توقع برأيك. going to: خطة كانت متقررة قبل الكلام، أو دليل واضح قدامك إن الحاجة هتحصل.'),
        table([
          ['I will help you.', 'قرار لحظي — سمعت إن الشنطة تقيلة'],
          ['I am going to travel tomorrow.', 'خطة متقررة قبل الكلام'],
          ['I think it will rain.', 'رأي أو توقع'],
          ['Look at the clouds! It is going to rain.', 'دليل قدام عينك'],
          ['I promise I will study.', 'وعد'],
          ['She is going to have a baby.', 'أمر واضح ومتوقع']
        ])
      ]),
      P(2, 'أمثلة متقابلة', 'Side by side', [
        ul([
          '`A: The bag is heavy. B: I will help you.` — الشنطة تقيلة. هساعدك. (قرار في اللحظة)',
          '`I am going to meet my friend tonight.` — هقابل صاحبي النهاردة بالليل. (متفق عليه)',
          '`I think he will pass the exam.` — أعتقد إنه هينجح. (رأي)',
          '`Look at that car! It is going to hit the wall.` — بص على العربية دي! هتخبط في الحيطة. (دليل)',
          '`Okay, I will call you later.` — تمام، هكلمك بعدين. (قرار لحظي)'
        ])
      ]),
      P(3, 'إزاي تختار في ثانية', 'How to choose', [
        table([
          ['I think / probably / I promise', 'will'],
          ['قرار اتاخد في نفس لحظة الكلام', 'will'],
          ['خطة أو ترتيب متقرر قبل الكلام', 'going to'],
          ['Look at… / دليل مادي قدامك', 'going to']
        ])
      ]),
      P(4, 'الأخطاء الشائعة', 'Common mistakes', [
        ul([
          'غلط: `I will going to travel.` — صح: `I am going to travel.`',
          'غلط: `I am going to help you now.` — الأفضل: `I will help you now.` (قرار لحظي)',
          'غلط: `Look at the clouds! It will rain.` — الأفضل: `It is going to rain.` (دليل قدامك)',
          'غلط: `I will to call you.` — صح: `I will call you.`'
        ])
      ])
    ], 'القاعدة الذهبية: قرار في اللحظة أو وعد أو رأي = will. خطة متقررة أو دليل واضح = going to.'),

    /* ---------- 5) المضارع البسيط × المضارع المستمر ---------- */
    part(5, 'المضارع البسيط × المضارع المستمر', [
      P(1, 'الفرق في سطر', 'The difference', [
        p('البسيط للعادة والحقيقة والدائم. المستمر للحظة الكلام أو الفترة المؤقتة.'),
        table([
          ['I play football every Friday.', 'عادة متكررة'],
          ['I am playing football now.', 'دلوقتي وقت الكلام'],
          ['She works in a bank.', 'شغل دائم'],
          ['She is working at home today.', 'مؤقت — النهاردة بس'],
          ['He lives in Sanaa.', 'سكن ثابت'],
          ['He is living with his friend these days.', 'مؤقت — الأيام دي']
        ])
      ]),
      P(2, 'أمثلة متقابلة', 'Side by side', [
        ul([
          '`I study every day.` — بذاكر كل يوم.',
          '`I am studying now.` — بذاكر دلوقتي.',
          '`Water boils at 100 degrees.` — الماء بيغلي عند ١٠٠ درجة. (حقيقة)',
          '`The water is boiling now.` — المية بتغلي دلوقتي.',
          '`They usually travel in summer.` — عادةً بيسافروا في الصيف.',
          '`They are traveling this week.` — مسافرين الأسبوع ده.'
        ])
      ]),
      P(3, 'إزاي تختار في ثانية', 'How to choose', [
        table([
          ['every day, usually, always, never', 'مضارع بسيط'],
          ['now, right now, at the moment, currently', 'مضارع مستمر'],
          ['حقيقة أو تعريف ثابت', 'مضارع بسيط'],
          ['فعل حالة (know / like / want)', 'مضارع بسيط دايمًا']
        ]),
        note('الكلمة الواحدة مش كفاية: today ممكن تكون مع البسيط لو بتتكلم عن عادة النهاردة، فاقرا الجملة كلها.')
      ]),
      P(4, 'الأخطاء الشائعة', 'Common mistakes', [
        ul([
          'غلط: `I am play football every day.` — صح: `I play football every day.`',
          'غلط: `She playing now.` — صح: `She is playing now.`',
          'غلط: `I am knowing the answer.` — صح: `I know the answer.`',
          'غلط: `He is live in Cairo.` — صح: `He lives in Cairo.`',
          'غلط: `She is work in a bank.` — صح: `She works in a bank.`'
        ])
      ])
    ], 'القاعدة الذهبية: عادة أو حقيقة = بسيط. دلوقتي أو مؤقت = مستمر. وأفعال الحالة مش بتاخد ing.'),

    /* ---------- 6) الماضي التام × الماضي التام المستمر ---------- */
    part(6, 'الماضي التام × الماضي التام المستمر', [
      P(1, 'الفرق في سطر', 'The difference', [
        p('الماضي التام (had + V3) لحدث خلص قبل حدث تاني في الماضي. الماضي التام المستمر (had been + ing) لحدث كان مستمر لفترة قبل حدث تاني في الماضي.'),
        table([
          ['She had finished her homework before dinner.', 'خلصت الواجب قبل العشاء — اكتمال'],
          ['She had been studying for two hours before he arrived.', 'كانت بتذاكر من ساعتين قبل ما يوصل — مدة'],
          ['I had left when he arrived.', 'كنت مشيت لما وصل'],
          ['They had been waiting since morning.', 'كانوا مستنيين من الصبح']
        ])
      ]),
      P(2, 'أمثلة متقابلة', 'Side by side', [
        ul([
          '`I had studied before he came.` — كنت ذاكرت قبل ما يجي.',
          '`I had been studying for 3 hours when he came.` — كنت بذاكر من ٣ ساعات لما جاء.',
          '`They had played before it rained.` — كانوا لعبوا قبل ما تشتي.',
          '`They had been playing for an hour before it rained.` — كانوا بيلعبوا من ساعة قبل ما تشتي.'
        ])
      ]),
      P(3, 'إزاي تختار في ثانية', 'How to choose', [
        table([
          ['السؤال «خلص؟»', 'ماضي تام'],
          ['السؤال «كان بيعمل إيه وقد إيه؟»', 'ماضي تام مستمر'],
          ['التركيز على النتيجة', 'ماضي تام'],
          ['التركيز على المدة', 'ماضي تام مستمر']
        ])
      ]),
      P(4, 'الأخطاء الشائعة', 'Common mistakes', [
        ul([
          'غلط: `I had been finishing the work before he came.` — صح: `I had finished the work before he came.`',
          'غلط: `She had studying for 2 hours.` — صح: `She had been studying for 2 hours.`',
          'غلط: `I had been known him for years.` — صح: `I had known him for years.`'
        ])
      ])
    ], 'القاعدة الذهبية: الاتنين بيحصلوا قبل حدث ماضي — التام بيقول خلص، والتام المستمر بيقول كان شغال قد إيه.'),

    /* ---------- 7) المستقبل البسيط × المستقبل المستمر ---------- */
    part(7, 'المستقبل البسيط × المستقبل المستمر', [
      P(1, 'الفرق في سطر', 'The difference', [
        p('المستقبل البسيط (will + base) بيقول إنك هتعمل الحاجة. المستقبل المستمر (will be + ing) بيقول إنك هتكون بتعملها في لحظة معينة.'),
        table([
          ['I will study tomorrow.', 'هذاكر بكرة — نية'],
          ['I will be studying at 8 pm tomorrow.', 'هكون بذاكر الساعة ٨ — لحظة محددة'],
          ['She will travel next week.', 'هتسافر الأسبوع الجاي'],
          ['She will be traveling at this time next week.', 'هتكون مسافرة في الوقت ده الأسبوع الجاي']
        ])
      ]),
      P(2, 'أمثلة متقابلة', 'Side by side', [
        ul([
          '`I will study tomorrow.` — هذاكر بكرة.',
          '`At 8 pm tomorrow, I will be studying.` — بكرة الساعة ٨ هكون بذاكر.',
          '`They will play football.` — هما هيلعبوا كورة.',
          '`At 5 pm, they will be playing football.` — الساعة ٥ هيكونوا بيلعبوا كورة.'
        ])
      ]),
      P(3, 'إزاي تختار في ثانية', 'How to choose', [
        table([
          ['مفيش وقت محدد، الكلام عن نية', 'مستقبل بسيط'],
          ['at 8 pm tomorrow / this time next week', 'مستقبل مستمر'],
          ['وعد أو توقع', 'مستقبل بسيط'],
          ['«هتكون بتعمل إيه في اللحظة دي؟»', 'مستقبل مستمر']
        ])
      ]),
      P(4, 'الأخطاء الشائعة', 'Common mistakes', [
        ul([
          'غلط: `At 8 pm tomorrow, I will study.` — الأفضل: `I will be studying.` (لو هتكون في نص المذاكرة)',
          'غلط: `I will be study at 8.` — صح: `I will be studying at 8.`',
          'غلط: `I will studying tomorrow.` — صح: `I will study tomorrow.`'
        ])
      ])
    ], 'القاعدة الذهبية: will + فعل = نية أو وعد. will be + ing = لحظة في المستقبل وأنت في نص الفعل.'),

    /* ---------- 8) since × for ---------- */
    part(8, 'since × for', [
      P(1, 'الفرق في سطر', 'The difference', [
        p('since + نقطة بداية محددة (السنة، اليوم، الساعة). for + مدة زمنية (عدد سنين أو ساعات). الاتنين بييجوا مع المضارع التام والتام المستمر.'),
        table([
          ['since 2020', 'من سنة ٢٠٢٠ — نقطة بداية'],
          ['since Monday / since morning', 'من يوم الاثنين / من الصبح'],
          ['for 5 years', 'لمدة ٥ سنين'],
          ['for 2 hours / for a long time', 'لمدة ساعتين / لمدة طويلة']
        ])
      ]),
      P(2, 'أمثلة مترجمة', 'Examples', [
        ul([
          '`I have lived here since 2020.` — ساكن هنا من ٢٠٢٠.',
          '`I have lived here for 5 years.` — ساكن هنا من ٥ سنين.',
          '`She has been playing since morning.` — بتلعب من الصبح.',
          '`She has been reading for 3 hours.` — بتقرا من ٣ ساعات.',
          '`We have known him for years.` — عارفينه من سنين.',
          '`They have been waiting since 5 pm.` — مستنيين من الساعة ٥.'
        ])
      ]),
      P(3, 'إزاي تختار في ثانية', 'How to choose', [
        table([
          ['السؤال «من امتى؟»', 'since'],
          ['السؤال «قد إيه؟»', 'for'],
          ['بعدها تاريخ أو يوم أو ساعة', 'since'],
          ['بعدها رقم + وحدة زمن', 'for']
        ])
      ]),
      P(4, 'الأخطاء الشائعة', 'Common mistakes', [
        ul([
          'غلط: `I have lived here since 5 years.` — صح: `I have lived here for 5 years.`',
          'غلط: `I have lived here for 2020.` — صح: `I have lived here since 2020.`',
          'غلط: `I have been waiting since 2 hours.` — صح: `I have been waiting for 2 hours.`',
          'غلط: `She has been playing for morning.` — صح: `She has been playing since morning.`'
        ])
      ])
    ], 'القاعدة الذهبية: since نقطة على الخط، for مسافة على الخط.')
  ];

  D.summaries.english = [
    {
      id: 'tenses',
      name: 'الأزمنة',
      sub: 'الاثنا عشر زمن كاملين: القاعدة والتكوين وأمثلة مترجمة والكلمات الدالة والنفي والسؤال والأخطاء الشائعة',
      parts: TENSES
    },
    {
      id: 'compare',
      name: 'المقارنات',
      sub: 'الأزمنة اللي بتتلخبط مع بعضها جنب بعض: الفرق في سطر، أمثلة متقابلة، وطريقة تختار في ثانية',
      parts: COMPARE
    }
  ];
})();
