/* ============================================================
   VoltHub — حزمة ٢٣ ديسمبر ٢٠٢٦ · السببية get / have something done
   ------------------------------------------------------------
   الملف ده بيشتغل لوحده بعد data.js وبيعمل حاجة واحدة بس:
   بيضيف موضوع جديد في تاب «جرامر» بتاع مجال الإنجليزي:

     «السببية: get / have something done» — مستوى B1

   الموضوع بيدخل في مكانه بين مواضيع B1 (بعد «روابط الجمل»)،
   وبيوّدي على الوحدة الكاملة pages/causatives (شرح + ١٣ زوج
   أمثلة + أخطاء + تدريب + امتحان ٦ أسئلة).

   ليه ملف منفصل ومش تعديل في data.js؟
   - data.js ملف ٤ ميجا بيتغيّر كل يوم تقريبًا؛ الحزمة دي بتضيف
     على نفس الشكل اللي باقي حزم المجالات بتستخدمه (fields-pack).
   - مفيش أي ترقيم بيتحرك: مواضيع الجرامر بتتعرض بالمستوى،
     ومفيش عليها أي نتيجة متخزنة بالفهرس.
   - لو الملف اتحمّل مرتين، الموضوع ما بيتكررش.
   ============================================================ */
(function () {
  'use strict';

  var D = window.VOLTHUB_DATA;
  if (!D) return;
  var tabs = D.langTabs && D.langTabs.english;
  var g = tabs && tabs.grammar;
  if (!g || !g.topics || !g.topics.length) return;

  var TITLE = 'السببية: get / have something done';

  /* ما يتكررش لو الملف اتحمّل أكتر من مرة */
  for (var i = 0; i < g.topics.length; i++) {
    if (g.topics[i] && g.topics[i].title === TITLE) return;
  }

  var TOPIC = {
    level: 'B1',
    title: TITLE,
    en: 'Causatives',
    ar: 'في العربي «دهنت البيت» و«خليت حد يدهن البيت» جملتين مختلفتين، وفي الإنجليزي صيغة واحدة بتفرّق بينهم: get / have + الحاجة + التصريف التالت. لو إنت اللي عملت الشغل: I painted my house. لو حد تاني عملها ليك: I got my house painted. التركيز في التانية على النتيجة، مش على اللي عملها.',
    ex: [
      ['I got my hair cut.', 'قصّيت شعري عند الحلاق.'],
      ['I got my car washed.', 'غسلت العربية، حد تاني غسلها ليّ.'],
      ['I had my phone stolen.', 'اتسرق مني الموبايل (حاجة وحشة حصلت لك، مش طلبتها).']
    ],
    tip: 'بعد get/have لازم تصريف تالت (V3) مش فعل أصلي. و«have got» معناها عندي، مش سببية.',
    url: 'pages/causatives',
    src: 'افتح الوحدة كاملة'
  };

  /* مكانه: آخر موضوع B1 (الترتيب في التاب بالمستوى، فمينفعش يتحط في الآخر) */
  var at = -1;
  for (var k = 0; k < g.topics.length; k++) {
    if (g.topics[k] && g.topics[k].level === 'B1') at = k;
  }
  if (at < 0) g.topics.push(TOPIC);
  else g.topics.splice(at + 1, 0, TOPIC);
})();
