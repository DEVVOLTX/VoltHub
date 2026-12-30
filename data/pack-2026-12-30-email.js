/* ============================================================
   VoltHub — حزمة ٣٠ ديسمبر ٢٠٢٦ · الإيميلات المهنية
   ------------------------------------------------------------
   الحزمة دي بتضيف خطوة واحدة في مجال «الإنجليزي» (مرحلة «قبل ما تبدأ»)
   بتوصل لصفحة pages/professional-emails — بنفس طريقة خطوات
   الفونكس والسلالم والمجموعات والتعبيرات.

   ليه ملف حزمة مش تعديل في data.js؟
   - نفس قاعدة باقي الحزم: data.js ملف ٤ ميجا بيتغيّر كل يوم،
     والحزمة بتضيف عليه من غير ما تلمسه.

   قواعد:
   - الخطوة بتاخد id بالبادئة pe عشان ما تتعارضش مع أي خطوة موجودة،
     والتقدم المحفوظ على جهاز الزائر ما يتلخبطش.
   - لو الملف اتحمّل مرتين، مفيش حاجة بتتكرر (بيتحقق بالعنوان).
   ============================================================ */
(function () {
  'use strict';

  var D = window.VOLTHUB_DATA;
  if (!D || !D.fields) return;

  function byId(id) {
    for (var i = 0; i < D.fields.length; i++) {
      if (D.fields[i] && D.fields[i].id === id) return D.fields[i];
    }
    return null;
  }

  function phaseByTitle(f, title) {
    if (!f || !f.phases) return -1;
    for (var i = 0; i < f.phases.length; i++) {
      if (f.phases[i] && f.phases[i].title === title) return i;
    }
    return -1;
  }

  var f = byId('english');
  if (!f) return;

  var pi = phaseByTitle(f, 'قبل ما تبدأ');
  if (pi < 0) return;

  var ph = f.phases[pi];
  if (!ph.steps) ph.steps = [];

  var TITLE = 'الإيميلات المهنية: ٣٠ جملة تفرق في أي إيميل';
  for (var k = 0; k < ph.steps.length; k++) {
    if (ph.steps[k] && ph.steps[k].title === TITLE) return;
  }

  var si = ph.steps.length;
  var st = {
    title: TITLE,
    desc: 'الشغل بيتقيس بالإيميلات: نفس الطلب بيكتب بطريقتين، واحدة بتخلي اللي قدامك يتعاون والتانية بتخليه يتعصب. ٣٠ جملة بتتكرر في أي إيميل — البداية، الطلبات، المتابعة، الاعتذار والمشاكل، الإرسال والمرفقات، الختام — كل واحدة بالصيغة السريعة اللي بتتكتب على طول وجانبها اللي بتتقال فعلًا في الشغل، وتحتها معناها بالعربي. وفي الآخر إيميل كامل متبني منهم سطر بسطر، بزرار نسخ تاخده وتغيّر الأسماء والتواريخ.',
    time: 'ساعة',
    links: [{ name: 'افتح الإيميلات المهنية ←', url: '#/professional-emails' }]
  };
  st.id = f.id + ':pe' + pi + ':' + si;
  st.fieldId = f.id;
  st.phaseTitle = ph.title;
  st.phaseIndex = pi;
  st.order = pi * 100 + si;
  ph.steps.push(st);
})();
