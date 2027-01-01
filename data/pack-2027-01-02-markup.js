/* ============================================================
   VoltHub — pack 2027-01-02 · لغات الترميز والتنسيق
   ------------------------------------------------------------
   محطة جديدة في آخر مجال «لغات البرمجة» (نفس شكل باقي المحطات:
   نفس الكارت، نفس العدّاد، نفس طريقة الفتح)، وجواها عيلة لغات
   الترميز والتنسيق: ماركداون · YAML · JSON · XML · TOML · LaTeX ·
   SVG · AsciiDoc.

   • المحطة بتتضاف في آخر المصفوفة، فمفيش فهرس مرحلة قديم بيتغيّر
     ولا امتحان قديم بيروح لمرحلة تانية، ولا تقدّم محفوظ بيتلخبط.
   • كل خطوة ليها id = langs:<رقم المحطة>:<رقم الخطوة> زي باقي المجال.
   • التمارين التفاعلية (lab) بتترسم من js/step-lab.js — نفس ملف
     واحد لكل اللغات، ومفيش كلاس أو فورمات جديد للكارت.
   • HTML وCSS مستثنيين بالقصد: متغطيين في مجال «البرمجة» وفي تاب
     الملخصات، والمحطة بتشاور عليهم بدل ما تكررهم.

   وكمان: خطوة «Blood» في محطة «لغات جديدة ومتخصصة» (لغة برمجة
   حقيقية، مش لغة ترميز) — الحقائق كلها من الموقع الرسمي والريبو
   بتاريخ ٢ يناير ٢٠٢٧.
   ============================================================ */
(function () {
  'use strict';
  var D = window.VOLTHUB_DATA;
  if (!D || !D.fields) return;
  var f = (D.fields || []).filter(function (x) { return x.id === 'langs'; })[0];
  if (!f || !f.phases) return;

  /* ---------- ١) محطة لغات الترميز والتنسيق ---------- */
  var TITLE = 'لغات الترميز والتنسيق';

  function already() {
    for (var i = 0; i < f.phases.length; i++) {
      if (f.phases[i] && f.phases[i].title === TITLE) return true;
    }
    return false;
  }

  if (!already()) {
    var S = function (title, desc, time, explain, links) {
      return { title: title, desc: desc, time: time, explain: explain, links: links || [] };
    };
    var L = function (name, url) { return { name: name, url: url }; };

    var STEPS = [
      /* ---------- ٠ ---------- */
      S('إيه معنى لغة ترميز؟ وإيه الفرق بينها وبين لغة برمجة',
        'لغة البرمجة بتوصّف خطوات تنفيذ: خزّن قيمة، لو الشرط صح اعمل كذا، كرر. لغة الترميز بتوصّف شكل النص أو بنيته: ده عنوان، ده عريض، الحقل ده قيمته كذا. ماركداون وXML وYAML كلهم من العيلة التانية: مفيش متغيرات ولا شروط ولا حلقات، ومفيش حاجة بتتنفّذ.',
        '١٠ دقايق',
        { lines: [
          'في Python بتكتب أوامر. البرنامج بيتنفّذ سطر ورا سطر، ولو فيه غلط بيوقف ويقولك السطر. النتيجة بتتحسب وقت التشغيل.',
          'في ماركداون بتكتب النص نفسه ومعاه علامات صغيرة: # قبل العنوان، - قبل عنصر القايمة. مفيش تنفيذ. فيه محوّل (parser) بيقرا العلامات ويطلّع HTML أو شكل جاهز، ولو العلامة غلط بتظهر كنص عادي ومش بتشتكي.',
          'العلامة العملية اللي تفرّق بينهم: دور على متغيرات وشروط وحلقات ودوال. لو مش موجودين، يبقى دي لغة ترميز. ولو كتبت if جوه ماركداون هيتعرض كنص، لأن مفيش حاجة بتقراه كمنطق.',
          'العيلة بتتقسم تلات حاجات: تنسيق نص (ماركداون · AsciiDoc · LaTeX)، بيانات (JSON · YAML · TOML · XML)، ورسم (SVG). كلهم ملفات نصية بتتقرا ببرنامج، مش برامج بتشتغل لوحدها.',
          'HTML وCSS أشهر مثالين على لغات الترميز والتنسيق، ومتغطيين عندنا في مجال «البرمجة» وفي تاب الملخصات. عشان كده مش موجودين في المحطة دي، ومش هنكررهم.'
        ],
        ex: { label: 'تمرين سريع', text: 'افتح أي README على GitHub وقول: كام عنوان فيه، وكام قايمة، وفيه كام بلوك كود؟ كل دي علامات ماركداون، ومفيش سطر برمجة واحد.', note: 'بلوك الكود اللي جوه README معروض للقراية، ومش بيتنفّذ.' } },
        [L('CommonMark — مواصفة ماركداون', 'https://spec.commonmark.org/'),
         L('GitHub Flavored Markdown', 'https://github.github.com/gfm/'),
         L('MDN — HTML', 'https://developer.mozilla.org/en-US/docs/Web/HTML')]),

      /* ---------- ١ ---------- */
      S('ماركداون: اللغة اللي بتكتب بيها الـREADME',
        'ماركداون هي اللغة اللي بتكتب بيها README وأي دوك وتعليق على GitHub. نص عادي بعلامات بسيطة، وبيترندر لوحده في GitHub وNotion وObsidian وVS Code. الجدول اللي تحت هو المرجع الكامل: كل علامة وجنبها معناها.',
        'مرجع · ساعة',
        { lines: [
          'القاعدة الأساسية: العلامة بتتكتب في أول السطر أو حوالي الكلمة، وبعد العلامة مسافة. #عنوان من غير مسافة مش عنوان، و-عنصر من غير مسافة مش عنصر قايمة.',
          'العناوين من # لـ ######. التشديد: **عريض** و*مايل* و~~مشطوب~~. الكود الإنلاين بين علامتين ` كده، وبلوك الكود بين تلات ```.',
          'الجدول محتاج سطر تاني تحته فيه شرطات |---|---|. من غيره هيتعرض كنص عادي، ودي أشهر غلطة بتتكرر.',
          'فين بتستخدمها كل يوم: README، أي دوك، وصف الـPR والـissues والتعليقات على GitHub، Notion وObsidian، رسايل الوظائف، وحتى رسايل الشات بقت بتقبل *عريض* و`كود`.'
        ],
        ex: { label: 'ملاحظة', text: 'نفس الملف بيترندر بشكل مختلف شوية من موقع لموقع (GitHub بيقبل checkbox وجداول، CommonMark الأساسي لأ). لو الملف مهم، اتأكد من شكله في المكان اللي هيتقرا فيه.', note: 'ماركداون مش مواصفة واحدة: فيه CommonMark وGFM.' } },
        [L('GitHub — إزاي تكتب README', 'https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes'),
         L('CommonMark — المواصفة', 'https://spec.commonmark.org/'),
         L('Markdown Guide', 'https://www.markdownguide.org/cheat-sheet/')]),

      /* ---------- ٢ ---------- */
      S('ماركداون: تمرين — صلّح README مكسور',
        'الملف ده اتكتب على السريع وبيتعرض غلط: العنوان مش عنوان، والقوايم مش قوايم، وبلوك الكود من غير لغة. صلّحه في المحرر، وشوف الناتج بيتغيّر قدامك، والفحص بيقولك إيه اللي لسه ناقص.',
        '١٥ دقيقة',
        { lines: [
          'الغلط الأول: # قبل العنوان من غير مسافة. ماركداون بيقرا #دليل كأنه نص عادي، فيفضل فقرة.',
          'التاني: -سرعة من غير مسافة بعد الشرطة. نفس الحكاية: نص عادي مش عنصر قايمة.',
          'التالت: بلوك الكود من غير اسم لغة بعد التلات ```. بيتعرض، بس من غير تلوين، ومحدش عارف هي أنهي لغة.',
          'الرابع: القايمة المرقمة بتتكتب 1. أو 1) مش 1-.'
        ],
        ex: { label: 'بعد ما تصلحه', text: 'قارن الناتج بالملف الأصلي: العنوان بقى كبير، والقايمة بقى ليها نقط، والكود بقى بلونه.', note: 'الفرق بين الملفين هو اللي هيفضل في دماغك.' } },
        [L('CommonMark — العناوين', 'https://spec.commonmark.org/0.31.2/#atx-headings'),
         L('CommonMark — القوايم', 'https://spec.commonmark.org/0.31.2/#lists')]),

      /* ---------- ٣ ---------- */
      S('ماركداون: تمرين — جدول مقارنة',
        'الجدول ده مش بيتعرض كجدول، لأنه ناقص سطر الفصل اللي تحت العنوان. ضيف السطر، وخلي الجدول يطلع بجدول حقيقي تلات أعمدة وأربع صفوف.',
        '١٠ دقايق',
        { lines: [
          'الجدول في ماركداون سطرين: سطر العناوين، وتحته سطر فصل فيه شرطات. من غير سطر الفصل، كل السطور بتتعرض كنص.',
          'سطر الفصل هو اللي بيحدد المحاذاة كمان: :--- شمال، :---: وسط، ---: يمين.',
          'عدد الأعمدة بيتحدد من سطر الفصل، والزيادة أو النقص في الصفوف بتتظبط عليه.'
        ],
        ex: { label: 'جرّب', text: 'غيّر محاذاة عمود واحد لـ :---: وشوف الفرق في الناتج.', note: 'المحاذاة بتتحدد من سطر الفصل مش من العناوين.' } },
        [L('GitHub — الجداول في ماركداون', 'https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/organizing-information-with-tables')]),

      /* ---------- ٤ ---------- */
      S('ماركداون: تمرين — ملف ملاحظات',
        'ملف ملاحظات اجتماع، واتكتب كله غلط: قايمة مهام من غير مسافة، اقتباس من غير >، شطب بعلامة واحدة، وكود إنلاين من غير باكتيك. صلّحه وخلي الناتج يبان صح.',
        '١٥ دقيقة',
        { lines: [
          'قايمة المهام بتتكتب - [ ] للمفتوح و - [x] للمخلص. المسافة بعد الشرطة وبعد القوسين مهمة.',
          'الاقتباس بيبدأ بـ > في أول السطر. لو شيلتها، الجملة بتبقى فقرة عادية وبتضيع.',
          'الشطب بعلامتين ~~ على كل جنب. بعلامة واحدة ~ بيتعرض كنص.',
          'الكود الإنلاين بين باكتيك ` كده، وده اللي بيميّز اسم ملف أو أمر جوه جملة عربية.'
        ],
        ex: { label: 'جرّب', text: 'شيل > من الاقتباس وشوف الفرق في الناتج قبل ما ترجّعها.', note: 'كل غلطة في ماركداون بتتعرض كنص، مش كخطأ.' } },
        [L('GitHub — قوايم المهام', 'https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/about-task-lists'),
         L('CommonMark — الاقتباس', 'https://spec.commonmark.org/0.31.2/#block-quotes')]),

      /* ---------- ٥ ---------- */
      S('أخطاء شائعة في ماركداون',
        'أغلب مشاكل ماركداون مش أخطاء لغة، هي علامة ناقصة أو مسافة زيادة. الأربعة اللي تحت بيمثلوا أغلب اللي بيتكرر في الدوكس الحقيقية.',
        '١٠ دقايق',
        { lines: [
          'المسافة بعد العلامة: #عنوان و-عنصر مش بيتقرّوا كعنوان وعنصر. المسافة جزء من الصيغة.',
          'سطر الفصل في الجدول: من غيره الجدول نص عادي. ودي أكتر غلطة بتتكرر في READMEs.',
          'بلوك كود من غير اسم اللغة: بيتعرض، بس من غير تلوين، والقارئ مش عارف اللغة. اسم اللغة بعد التلات باكتيك بيحل ده.',
          'الحاجات اللي شكلها صح ومش صح: سطر فاضي جوه الجدول بيقسّمه، وعلامة | جوه خلية لازم تتكتب \\|، والعنوان اللي فيه # في آخره بيتشال.'
        ],
        ex: { label: 'قاعدة عملية', text: 'قبل ما ترفع أي دوك: اعرضه في GitHub نفسه أو في VS Code (Ctrl+Shift+V) وشوفه بعينك. اللي بيتعرض غلط، صلّحه قبل الـcommit.', note: 'العرض المسبق أسرع من التصليح بعد الرفع.' } },
        [L('Markdown Guide — الأخطاء الشائعة', 'https://www.markdownguide.org/basic-syntax/'),
         L('CommonMark — مواصفة كاملة', 'https://spec.commonmark.org/0.31.2/')]),

      /* ---------- ٦ ---------- */
      S('YAML: إعدادات المشاريع',
        'YAML بيتكتب بمسافات بادئة بدل الأقواس، وده اللي بيخليه مقروء، وده نفسه اللي بيخليه يتكسر من تاب واحد. بيتستخدم في Docker Compose وGitHub Actions وKubernetes وإعدادات كتير.',
        '٢٠ دقيقة',
        { lines: [
          'القاعدة المقدسة: مسافات بس، مفيش تابات. تاب واحد في أول السطر بيكسر الملف كله، ورسالة الخطأ مش بتقولك إن السبب تاب.',
          'التداخل بالمسافات: كل مستوى بيزيد مسافتين. المفتاح اللي تحته مفتاحين لازم يكونوا أعمق منه، والأخوات على نفس العمود بالظبط.',
          'القايمة بشرطة: - عنصر. القايمة جوه مفتاح بتبقى أعمق من المفتاح. والقيمة بعد النقطتين محتاجة مسافة.',
          'فين بتشوفه في شغل حقيقي: docker-compose.yml (خدمات وبروتس)، .github/workflows (خطوات النشر)، وملفات Kubernetes.'
        ],
        ex: { label: 'تمرين', text: 'افتح أي docker-compose.yml من مشروع على GitHub، وحدد: كام خدمة، وكام مستوى تداخل؟', note: 'لو مش عارف تقرا المستويات، جرّب تحوّل الملف لـJSON وترجع.' } },
        [L('YAML — المواصفة الرسمية', 'https://yaml.org/spec/1.2.2/'),
         L('Docker — Compose file', 'https://docs.docker.com/compose/compose-file/'),
         L('GitHub Actions — بناء الملف', 'https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions')]),

      /* ---------- ٧ ---------- */
      S('JSON: لغة الـAPIs والبيانات',
        'JSON هو الشكل اللي البيانات بتتنقل بيه بين السيرفر والمتصفح، وبيتكتب في ملفات زي package.json. صيغته صارمة جدًا: مفيش تعليقات، مفيش فاصلة زيادة، والمفاتيح بين علامتين تنصيص.',
        '٢٠ دقيقة',
        { lines: [
          'المفاتيح والنصوص بين " ". علامة واحدة \' مش JSON صالح. الأرقام والـtrue/false/null من غير تنصيص.',
          'مفيش تعليقات خالص. لو محتاج تعليق في ملف إعدادات، JSON مش المكان، وده سبب وجود JSONC وYAML وTOML.',
          'الفاصلة بين العناصر، ومفيش فاصلة بعد آخر عنصر. الفاصلة الزيادة دي أكتر خطأ بيتكرر، ورسالة الخطأ بتقول السطر.',
          'الشكل: كائن { } أو مصفوفة [ ]. أي حاجة تانية مش JSON، حتى لو JSON5 أو JSONC بيقبلوها.'
        ],
        ex: { label: 'تمرين', text: 'خد أي response من API (من المتصفح: Network ثم Response) وحاول تلاقي فيه: كائن، مصفوفة، وnull.', note: 'الشكل ده هو اللي هتشوفه في كل شغل ويب تقريبًا.' } },
        [L('JSON — الموقع الرسمي', 'https://www.json.org/json-en.html'),
         L('MDN — JSON', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON'),
         L('RFC 8259 — مواصفة JSON', 'https://www.rfc-editor.org/rfc/rfc8259')]),

      /* ---------- ٨ ---------- */
      S('XML: الوسوم اللي جوه ملفات الأوفيس',
        'XML أقدم من JSON، ولسه شغال في أماكن كتير: ملفات Office نفسها (docx وxlsx أرشيف ZIP جواه XML)، وSVG، وواجهات أندرويد، وRSS، وأنظمة الشركات. الشكل: وسوم متداخلة، كل وسم ليه قفلة.',
        '٢٠ دقيقة',
        { lines: [
          'الشرط الأساسي اسمه well-formed: كل وسم مفتوح لازم يتقفل بنفس الاسم، والتداخل مظبوط، وفيه جذر واحد بس في الملف كله.',
          'الخصائص بين علامات تنصيص: <item id="1">. من غير تنصيص الملف مش صالح.',
          'XML مش بيوصف شكل، هو بيوصف بنية. اللي بيحدد الشكل هو XSL أو CSS أو البرنامج اللي بيقراه.',
          'لو بتكتب SVG، إنت بتكتب XML. ولو بتفتح docx بـ7-Zip هتلاقي جواه XML: نفس القواعد، نفس القفلات.'
        ],
        ex: { label: 'تمرين', text: 'غيّر امتداد أي ملف docx لـzip وافتحه: هتلاقي مجلد word جواه document.xml.', note: 'ده بيوضح إن الملفات اللي بتستخدمها كل يوم مبنية باللغة دي.' } },
        [L('W3C — XML', 'https://www.w3.org/XML/'),
         L('MDN — XML', 'https://developer.mozilla.org/en-US/docs/Web/XML/XML_introduction'),
         L('W3Schools — XML', 'https://www.w3schools.com/xml/')]),

      /* ---------- ٩ ---------- */
      S('TOML: إعدادات أبسط من YAML',
        'TOML بيقسم الملف لأقسام بين أقواس مربعة، وكل سطر مفتاح = قيمة. أبسط من YAML في التداخل، وبيتستخدم في Cargo.toml وpyproject.toml وملفات إعدادات كتير.',
        '١٥ دقيقة',
        { lines: [
          'القسم بين [ ]، وكل مفتاح بعده تابع له لحد القسم اللي بعده. التداخل بأقسام متداخلة زي [tool.ruff]، مش بمسافات.',
          'كل سطر مفتاح = قيمة. علامة = إلزامية، والنقطتين : مش TOML.',
          'القوايم بين [ ] ومفصولة بفواصل. النصوص بين " ". الأرقام والتواريخ ليهم شكل محدد.',
          'الاختيار بين TOML وYAML عملي: TOML أسهل في القراءة والكتابة لملفات صغيرة، وYAML أقوى في التداخل والقوايم الكبيرة.'
        ],
        ex: { label: 'تمرين', text: 'افتح pyproject.toml لأي مشروع Python وشوف: كام قسم فيه، وإيه الفرق بين [project] و[tool.*]؟', note: 'الأقسام هي اللي بتنظم الملف.' } },
        [L('TOML — الموقع الرسمي', 'https://toml.io/en/'),
         L('Cargo — ملف Cargo.toml', 'https://doc.rust-lang.org/cargo/reference/manifest.html'),
         L('Python — pyproject.toml', 'https://packaging.python.org/en/latest/guides/writing-pyproject-toml/')]),

      /* ---------- ١٠ ---------- */
      S('LaTeX: الورقة البحثية والمعادلات',
        'LaTeX لغة ترميز للمستندات، وهي المعيار في الأبحاث والجامعات والكتب العلمية. بتكتب النص ومعاه أوامر بتوصف الشكل، والكومبايلر بيطلّع PDF. مش لغة برمجة، لكن فيها أوامر وبيئات شكلها زي البرمجة.',
        'من أسبوعين لـ ٣',
        { lines: [
          'الملف بيبدأ بـ\\documentclass وبعده \\begin{document}، وبينتهي بـ\\end{document}. من غيرهم الكومبايلر بيرفض.',
          'العناوين \\section و\\subsection، والقوايم \\begin{itemize} و\\item، والمعادلات بين $...$ أو في بيئة equation.',
          'أهم فايدة: المعادلة بتتكتب مرة، والترقيم والمراجع والفهرس بيتظبطوا لوحدهم. الورقة الطويلة بتتظبط من غير ما تعيد التنسيق بإيدك.',
          'بتشتغل في المتصفح من غير تنزيل: Overleaf. وجوه المجال ده فيه خطوة كاملة لـLaTeX في «لغات جديدة ومتخصصة» لو عايز تتعمّق أكتر.'
        ],
        ex: { label: 'تمرين', text: 'اكتب مستند من قسم واحد ومعادلة، وكومبايله في Overleaf، وشوف الـPDF.', note: 'أول كومبايل ناجح بيوضح كل حاجة.' } },
        [L('Overleaf — تعلّم LaTeX', 'https://www.overleaf.com/learn'),
         L('LaTeX Project', 'https://www.latex-project.org/')]),

      /* ---------- ١١ ---------- */
      S('SVG: صورة مكتوبة بوسوم',
        'SVG صورة متجهة مكتوبة XML: أشكال ومعادلات مش بكسل. بتكبر لأي مقاس من غير ما تفقد جودة، وبتتعدل بالكود، وبتتلوّن بـCSS. الأيقونات واللوجوهات والرسوم البيانية على الويب كلها SVG.',
        '٢٠ دقيقة',
        { lines: [
          'الجذر <svg> ولازم يكون فيه xmlns وviewBox. من غير viewBox الصورة مش هتتكيف مع المقاس.',
          'الأشكال الأساسية: circle (مركز ونصف قطر)، rect (موضع وأبعاد)، path (مسار)، line، text. وكل شكل بيتلوّن بـfill وstroke.',
          'viewBox="0 0 100 100" معناه: إحداثياتي من 0 لـ100، والـwidth/height بيحددوا الحجم المعروض. عشان كده نفس الملف بيتكبر من غير ما يتبكسل.',
          'بتتعدل بنص: لو الأيقونة محتاجة لون تاني، بتغيّر fill وخلاص، من غير ما تفتح برنامج تصميم.'
        ],
        ex: { label: 'تمرين', text: 'خد أي أيقونة SVG من مشروع، غيّر الـfill فيها، وشوفها في المتصفح.', note: 'التعديل في النص أسرع من أي برنامج.' } },
        [L('MDN — SVG', 'https://developer.mozilla.org/en-US/docs/Web/SVG'),
         L('W3C — SVG', 'https://www.w3.org/TR/SVG2/')]),

      /* ---------- ١٢ ---------- */
      S('AsciiDoc: الدوك اللي بيتكتب للفريق',
        'AsciiDoc لغة ترميز للدوكس الطويلة: كتب، أدلة، توثيق منتج. أقوى من ماركداون في المستندات الكبيرة (شامل، مراجع، جداول، تضمين ملفات)، وبتتحول لـHTML وPDF.',
        '٢٠ دقيقة',
        { lines: [
          'العنوان = مرة واحدة، والأقسام == و===. علامة = في أول السطر هي اللي بتخلي السطر عنوان.',
          'التشديد *عريض* و_مايل_، والقوايم بـ* أو . للأرقام. بلوك الكود بيتكتب [source,اللغة] وبعده سطر ---- وتحته الكود.',
          'الجداول بين |===، وكل سطر صف والأعمدة مفصولة بـ|. ده بيشتغل مع جداول كبيرة أحسن من ماركداون.',
          'فين بتشوفه: توثيق منتجات ومشاريع مفتوحة (Asciidoctor وAntora)، وكتب فنية، وملفات .adoc في الريبو.'
        ],
        ex: { label: 'تمرين', text: 'حوّل README صغير من ماركداون لـAsciiDoc: بدّل # بـ=، وبلوك الكود بـ[source].', note: 'التحويل بيوضح الفرق بين اللغتين.' } },
        [L('AsciiDoc — المواصفة', 'https://docs.asciidoctor.org/asciidoc/latest/'),
         L('Asciidoctor — دليل سريع', 'https://docs.asciidoctor.org/asciidoctor/latest/')]),

      /* ---------- ١٣ ---------- */
      S('المرجع + اللي متغطي في مكان تاني',
        'المحطة دي بتغطي اللغات اللي مش متغطية في مكان تاني. HTML وCSS وLaTeX ليهم محطات كاملة جوه المجال ده، وده مكانهم بدل ما يتكرروا هنا. وفي آخر الخطوة مرجع فيديو كامل لماركداون.',
        '١٠ دقايق',
        { lines: [
          'HTML وCSS: مكانهم «قبل ما تختار لغة» جوه المجال ده، وفي تاب الملخصات. هما لغات ترميز وتنسيق بنفس المنطق، بس متغطيين بالكامل.',
          'LaTeX: خطوة كاملة في محطة «لغات جديدة ومتخصصة» (المسار والتوثيق والكورسات)، وOverleaf موجود في مجال الطالب كمان.',
          'XQuery وXPath: لغات استعلام على XML، موجودة في محطة «لغات الاستعلام و DSL».',
          'JSON وXML وYAML وTOML كصيغ ملفات: عندهم خطوة في «صيغ الملفات» جوه مجال Office والإنتاجية، ونسخة هنا للكتابة والتصحيح بالتمرين.'
        ],
        ex: { label: 'ملاحظة', text: 'المرجع تحت فيديو واحد كامل لماركداون من قناة الزيرو. اتفرج عليه بعد المحطة، والتمارين هنا هتخليك تفهمه أسرع.', note: 'الفيديو مرجع خارجي، مش جزء من المحتوى.' } },
        [L('HTML وCSS جوه مجال البرمجة', '#/f/programming/roadmap'),
         L('LaTeX في «لغات جديدة ومتخصصة»', '#/f/langs/roadmap'),
         L('صيغ الملفات في Office', '#/f/office/roadmap')])
    ];

    /* ------------------------------------------------------------
       التمارين التفاعلية: كل تمرين بيتبني على الناتج (HTML مترندَر أو
       بيانات متحلّلة)، مش على الصورة. الفحص بيدور على الناتج نفسه.
       ------------------------------------------------------------ */
    var one = function (x, sel) { return x.dom ? x.dom.querySelector(sel) : null; };
    var all = function (x, sel) { return x.dom ? Array.prototype.slice.call(x.dom.querySelectorAll(sel)) : []; };
    var txt = function (el) { return el ? String(el.textContent || '').trim() : ''; };
    var noErr = function (x) { return x.err === null; };

    var LABS = {
      readme: {
        id: 'mk-readme', kind: 'md', title: 'صلّح README مكسور',
        task: 'الملف ده بيتعرض غلط: العنوان مش عنوان، والقوايم مش قوايم، وبلوك الكود من غير لغة. صلّحه في المحرر وشوف الناتج.',
        start: [
          '#دليل المشروع',
          'مشروع صغير بيعمل حاجة مفيدة.',
          '',
          '## المميزات',
          '-سرعة',
          '-بساطة',
          '-كود مفتوح',
          '',
          '## التشغيل',
          '1-نزّل المشروع',
          '2-شغّل الأمر ده:',
          '',
          '```',
          'npm install',
          '```',
          '',
          'وبعدها ابدأ بـ npm start.'
        ].join('\n'),
        solution: [
          '# دليل المشروع',
          'مشروع صغير بيعمل حاجة مفيدة.',
          '',
          '## المميزات',
          '- سرعة',
          '- بساطة',
          '- كود مفتوح',
          '',
          '## التشغيل',
          '1. نزّل المشروع',
          '2. شغّل الأمر ده:',
          '',
          '```bash',
          'npm install',
          '```',
          '',
          'وبعدها ابدأ بـ `npm start`.'
        ].join('\n'),
        checks: [
          { t: 'العنوان اتقرا كعنوان h1 (مسافة بعد #)', hint: 'اكتب # وبعدها مسافة قبل كلام العنوان', f: function (x) { return !!one(x, 'h1') && txt(one(x, 'h1')).indexOf('دليل المشروع') !== -1; } },
          { t: 'المميزات بقت قايمة نقط من ٣ عناصر', hint: 'كل عنصر يبدأ بـ - وبعده مسافة', f: function (x) { return all(x, 'ul li').length === 3; } },
          { t: 'خطوات التشغيل بقت قايمة مرقمة من عنصرين', hint: 'الترقيم 1. أو 1) مش 1-', f: function (x) { return all(x, 'ol li').length === 2; } },
          { t: 'بلوك الكود بقى معروف اللغة', hint: 'اكتب اسم اللغة بعد التلات باكتيك: ```bash', f: function (x) { var c = one(x, 'pre code'); return !!c && /(^|\s)language-[a-z0-9+#-]+/i.test(c.className || ''); } }
        ]
      },

      table: {
        id: 'mk-table', kind: 'md', title: 'خلّي الجدول جدول',
        task: 'الجدول ده بيتعرض كنص، لأنه ناقص سطر الفصل اللي تحت العناوين. ضيفه وخلي الجدول يطلع بجدول حقيقي ٣ أعمدة و٤ صفوف.',
        start: [
          '## مقارنة صيغ البيانات',
          '',
          '| الصيغة | بتستخدم في إيه | مقروءة للبني آدم؟ |',
          '| JSON | APIs وملفات الإعدادات | لأ، بس منظمة |',
          '| YAML | إعدادات المشاريع | أيوه |',
          '| TOML | ملفات الحزم | أيوه |'
        ].join('\n'),
        solution: [
          '## مقارنة صيغ البيانات',
          '',
          '| الصيغة | بتستخدم في إيه | مقروءة للبني آدم؟ |',
          '| --- | --- | :---: |',
          '| JSON | APIs وملفات الإعدادات | لأ، بس منظمة |',
          '| YAML | إعدادات المشاريع | أيوه |',
          '| TOML | ملفات الحزم | أيوه |'
        ].join('\n'),
        checks: [
          { t: 'الناتج بقى جدول حقيقي (table)', hint: 'سطر تحته فيه شرطات |---|---|', f: function (x) { return !!one(x, 'table'); } },
          { t: 'الجدول ٣ أعمدة', f: function (x) { return all(x, 'thead th').length === 3; } },
          { t: 'فيه ٣ صفوف بيانات تحت العناوين', f: function (x) { return all(x, 'tbody tr').length === 3; } },
          { t: 'العمود التالت اتظبط في النص', hint: 'الـ :---: في سطر الفصل بتعمل توسيط', f: function (x) { var th = all(x, 'thead th')[2]; return !!th && /center/.test(th.getAttribute('style') || ''); } }
        ]
      },

      notes: {
        id: 'mk-notes', kind: 'md', title: 'ملف ملاحظات اجتماع',
        task: 'ملف ملاحظات اتكتب على السريع. صلّح قايمة المهام والاقتباس والشطب والكود الإنلاين، وخلي الناتج يبان صح.',
        start: [
          '# ملاحظات اجتماع ٢ يناير',
          '',
          '-[ ] نراجع الخطة',
          '-[x] نبعت الملخص',
          '',
          'القرار النهائي: نأجل الإطلاق أسبوع.',
          '',
          '~هنجرب الأول يوم ٥~ اتأجل لـ ١٢.',
          '',
          'الملف اسمه config.yaml وبيتقرا بمكتبة yaml.'
        ].join('\n'),
        solution: [
          '# ملاحظات اجتماع ٢ يناير',
          '',
          '- [ ] نراجع الخطة',
          '- [x] نبعت الملخص',
          '',
          '> القرار النهائي: نأجل الإطلاق أسبوع.',
          '',
          '~~هنجرب الأول يوم ٥~~ اتأجل لـ ١٢.',
          '',
          'الملف اسمه config.yaml وبيتقرا بمكتبة `yaml`.'
        ].join('\n'),
        checks: [
          { t: 'المهمتين بقوا عناصر قايمة فيها checkbox', hint: '- [ ] و - [x] وبعدهم مسافة', f: function (x) { var li = all(x, 'ul li'); return li.length === 2 && all(x, 'ul li input[type=checkbox]').length === 2; } },
          { t: 'المهمة التانية متعلّمة كمخلّصة', f: function (x) { var c = all(x, 'ul li input[type=checkbox]'); return c.length === 2 && c[1].checked === true && c[0].checked === false; } },
          { t: 'القرار بقى اقتباس', hint: '> في أول السطر', f: function (x) { var q = one(x, 'blockquote'); return !!q && txt(q).indexOf('نأجل الإطلاق') !== -1; } },
          { t: 'الجملة القديمة بقت مشطوبة', hint: '~~ على الجنبين', f: function (x) { var d = one(x, 'del'); return !!d && txt(d).indexOf('هنجرب الأول') !== -1; } },
          { t: 'اسم المكتبة بقى كود إنلاين', hint: 'بين علامتين ` ', f: function (x) { return all(x, 'code').some(function (c) { return txt(c) === 'yaml'; }); } }
        ]
      },

      yaml: {
        id: 'mk-yaml', kind: 'yaml', title: 'صلّح ملف YAML',
        task: 'ملف docker-compose مبني على تاب في أول سطر، ومسافات مش مظبوطة. صلّحه لحد ما يتحلّ ويطلع الخدمتين.',
        outLabel: 'الناتج (البيانات بعد التحليل)',
        start: [
          '# إعدادات النشر',
          'name: volt-hub',
          'services:',
          '\tweb:',
          '    image: nginx',
          '    ports:',
          '      - "80:80"',
          '  db:',
          '    image: postgres'
        ].join('\n'),
        solution: [
          '# إعدادات النشر',
          'name: volt-hub',
          'services:',
          '  web:',
          '    image: nginx',
          '    ports:',
          '      - "80:80"',
          '  db:',
          '    image: postgres'
        ].join('\n'),
        checks: [
          { t: 'الملف بقى YAML صالح', hint: 'مفيش تابات، والمسافات متساوية', f: noErr },
          { t: 'خدمة web موجودة وصورتها nginx', f: function (x) { return !!(x.data && x.data.services && x.data.services.web && x.data.services.web.image === 'nginx'); } },
          { t: 'خدمة db موجودة وصورتها postgres', f: function (x) { return !!(x.data && x.data.services && x.data.services.db && x.data.services.db.image === 'postgres'); } },
          { t: 'البورت 80:80 بقى قايمة جوه web', f: function (x) { var p = x.data && x.data.services && x.data.services.web && x.data.services.web.ports; return Array.isArray(p) && String(p[0]) === '80:80'; } }
        ]
      },

      json: {
        id: 'mk-json', kind: 'json', title: 'صلّح package.json',
        task: 'الملف ده مش JSON صالح: فيه تعليق وفاصلة زيادة في الآخر. صلّحه لحد ما يتحلّ ويطلع الإعدادات.',
        outLabel: 'الناتج (JSON منسّق)',
        start: [
          '{',
          '  // إعدادات المشروع',
          '  "name": "volthub",',
          '  "version": "1.0.0",',
          '  "scripts": {',
          '    "dev": "vite",',
          '    "build": "vite build",',
          '  }',
          '}'
        ].join('\n'),
        solution: [
          '{',
          '  "name": "volthub",',
          '  "version": "1.0.0",',
          '  "scripts": {',
          '    "dev": "vite",',
          '    "build": "vite build"',
          '  }',
          '}'
        ].join('\n'),
        checks: [
          { t: 'الملف بقى JSON صالح', hint: 'مفيش تعليقات ومفيش فاصلة بعد آخر عنصر', f: noErr },
          { t: 'الاسم volthub', f: function (x) { return !!(x.data && x.data.name === 'volthub'); } },
          { t: 'أمر البناء vite build', f: function (x) { return !!(x.data && x.data.scripts && x.data.scripts.build === 'vite build'); } },
          { t: 'مفيش مفاتيح زيادة اتشالت بالغلط', f: function (x) { return !!(x.data && Object.keys(x.data).length === 3); } }
        ]
      },

      xml: {
        id: 'mk-xml', kind: 'xml', title: 'صلّح ملف XML',
        task: 'ملف RSS ناقصه قفلات: وسم item مش مقفول، والوسم الأخير بيقفل feed بدل item. صلّحه لحد ما يتحلّ.',
        outLabel: 'الناتج (شجرة الوسوم)',
        start: [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<feed>',
          '  <item>',
          '    <title>أول خبر</title>',
          '    <link>https://example.com/1</link>',
          '  <item>',
          '    <title>تاني خبر</title>',
          '</feed>'
        ].join('\n'),
        solution: [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<feed>',
          '  <item>',
          '    <title>أول خبر</title>',
          '    <link>https://example.com/1</link>',
          '  </item>',
          '  <item>',
          '    <title>تاني خبر</title>',
          '  </item>',
          '</feed>'
        ].join('\n'),
        checks: [
          { t: 'الملف بقى XML صالح (كل وسم مقفول)', f: noErr },
          { t: 'الجذر feed', f: function (x) { return !!(x.data && x.data.documentElement && x.data.documentElement.tagName === 'feed'); } },
          { t: 'فيه خبريتين (٢ item)', f: function (x) { return !!(x.data && x.data.getElementsByTagName('item').length === 2); } },
          { t: 'كل خبر فيه عنوانه', f: function (x) { if (!x.data) return false; var its = x.data.getElementsByTagName('item'); return its.length === 2 && its[0].getElementsByTagName('title').length === 1 && its[1].getElementsByTagName('title').length === 1; } }
        ]
      },

      toml: {
        id: 'mk-toml', kind: 'toml', title: 'صلّح pyproject.toml',
        task: 'الملف فيه نقطتين بدل = في سطر الاسم، وقسم مش مقفول. صلّحه لحد ما يتحلّ ويطلع الاعتماديات.',
        outLabel: 'الناتج (الأقسام والمفاتيح)',
        start: [
          '[project]',
          'name: "volthub"',
          'version = "1.0.0"',
          '',
          '[dependencies',
          'react = "18.2.0"'
        ].join('\n'),
        solution: [
          '[project]',
          'name = "volthub"',
          'version = "1.0.0"',
          '',
          '[dependencies]',
          'react = "18.2.0"'
        ].join('\n'),
        checks: [
          { t: 'الملف بقى TOML صالح', hint: 'المفتاح = القيمة، والقسم بين [ ]', f: noErr },
          { t: 'اسم المشروع volthub', f: function (x) { return !!(x.data && x.data.project && x.data.project.name === 'volthub'); } },
          { t: 'الإصدار 1.0.0', f: function (x) { return !!(x.data && x.data.project && x.data.project.version === '1.0.0'); } },
          { t: 'قسم الاعتماديات فيه react', f: function (x) { return !!(x.data && x.data.dependencies && x.data.dependencies.react === '18.2.0'); } }
        ]
      },

      latex: {
        id: 'mk-latex', kind: 'latex', title: 'صلّح مستند LaTeX',
        task: 'مستند بحثي ناقصه قفلة المستند، والقسم مكتوب بحرف كبير فمش بيتقرا كقسم. صلّحه.',
        outLabel: 'الناتج (بنية المستند)',
        start: [
          '\\documentclass{article}',
          '\\begin{document}',
          'عنوان التقرير',
          'هنا المقدمة.',
          '\\Section{النتائج}',
          'المعادلة: $E = mc^2$'
        ].join('\n'),
        solution: [
          '\\documentclass{article}',
          '\\begin{document}',
          '\\section{المقدمة}',
          'هنا المقدمة.',
          '\\section{النتائج}',
          'المعادلة: $E = mc^2$',
          '\\end{document}'
        ].join('\n'),
        checks: [
          { t: 'المستند بيفتح بـ\\begin ويقفل بـ\\end', f: function (x) { return !!(x.data && x.data.hasBegin && x.data.hasEnd); } },
          { t: 'نوع المستند article', f: function (x) { return !!(x.data && x.data.docclass === 'article'); } },
          { t: 'قسم «النتائج» بيتقرا كقسم', hint: 'الأوامر بأحرف صغيرة: \\section', f: function (x) { return !!(x.data && x.data.sections.indexOf('النتائج') !== -1); } },
          { t: 'فيه معادلة واحدة على الأقل', f: function (x) { return !!(x.data && x.data.math >= 1); } }
        ]
      },

      svg: {
        id: 'mk-svg', kind: 'svg', title: 'صلّح أيقونة SVG',
        task: 'الأيقونة ناقصة xmlns، والدائرة مش مقفولة، واللون من غير تنصيص. صلّحها لحد ما تترسم في المعاينة.',
        outLabel: 'الناتج (الأيقونة + شجرة الوسوم)',
        start: [
          '<svg viewBox="0 0 100 100">',
          '  <circle cx="50" cy="50" r="40" fill=#22d3ee>',
          '  <rect x="10" y="10" width="20" height="20" fill="#7c4dff" />',
          '</svg>'
        ].join('\n'),
        solution: [
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="120" height="120">',
          '  <circle cx="50" cy="50" r="40" fill="#22d3ee" />',
          '  <rect x="10" y="10" width="20" height="20" fill="#7c4dff" />',
          '</svg>'
        ].join('\n'),
        checks: [
          { t: 'الملف بقى XML صالح', f: noErr },
          { t: 'الجذر svg', f: function (x) { return !!(x.data && x.data.documentElement && x.data.documentElement.tagName === 'svg'); } },
          { t: 'الـxmlns موجود (من غيره الصورة مش بتترسم)', f: function (x) { return !!(x.data && x.data.documentElement.getAttribute('xmlns')); } },
          { t: 'الدائرة موجودة بنصف قطر 40', f: function (x) { var c = x.data && x.data.getElementsByTagName('circle')[0]; return !!c && c.getAttribute('r') === '40'; } },
          { t: 'المستطيل موجود', f: function (x) { return !!(x.data && x.data.getElementsByTagName('rect').length === 1); } }
        ]
      },

      adoc: {
        id: 'mk-adoc', kind: 'adoc', title: 'حوّل الملف لـAsciiDoc',
        task: 'الملف ده مكتوب بعلامات ماركداون. حوّله لـAsciiDoc: العناوين بـ=، وبلوك الكود بـ[source]، والقايمة بـ*.',
        start: [
          '# دليل المشروع',
          '',
          '## التشغيل',
          '',
          '```',
          'npm install',
          '```',
          '',
          '- سريع',
          '- بسيط'
        ].join('\n'),
        solution: [
          '= دليل المشروع',
          '',
          '== التشغيل',
          '',
          '[source,bash]',
          '----',
          'npm install',
          '----',
          '',
          '* سريع',
          '* بسيط'
        ].join('\n'),
        checks: [
          { t: 'العنوان بقى h1 بـ =', f: function (x) { return !!one(x, 'h1') && txt(one(x, 'h1')).indexOf('دليل المشروع') !== -1; } },
          { t: 'قسم «التشغيل» بقى h2', f: function (x) { return !!one(x, 'h2') && txt(one(x, 'h2')).indexOf('التشغيل') !== -1; } },
          { t: 'بلوك الكود بقى [source] بلغته', hint: '[source,bash] وبعده ----', f: function (x) { var c = one(x, 'pre code'); return !!c && /language-bash/.test(c.className || ''); } },
          { t: 'المميزات بقت قايمة من عنصرين', f: function (x) { return all(x, 'ul li').length === 2; } }
        ]
      }
    };

    STEPS[2].lab = LABS.readme;
    STEPS[3].lab = LABS.table;
    STEPS[4].lab = LABS.notes;
    STEPS[6].lab = LABS.yaml;
    STEPS[7].lab = LABS.json;
    STEPS[8].lab = LABS.xml;
    STEPS[9].lab = LABS.toml;
    STEPS[10].lab = LABS.latex;
    STEPS[11].lab = LABS.svg;
    STEPS[12].lab = LABS.adoc;

    STEPS[13].course = { name: 'كورس ماركداون كامل — Elzero Web School', url: 'https://youtu.be/eaEVYYVpIYVA' };

    /* أمثلة المقارنة: نفس الفكرة، واحدة بتتنفّذ وواحدة بتتنسّق */
    STEPS[0].parts = [
      {
        title: 'Python: أوامر بتتنفّذ',
        dir: 'ltr',
        code: 'def grade(score):\n    if score >= 50:\n        return "ناجح"\n    return "راسب"\n\nprint(grade(70))',
        note: 'فيه شرط بيتقيّم وقت التشغيل، والنتيجة بتتحسب. لو غيّرت الرقم، الحكم بيتغيّر.'
      },
      {
        title: 'ماركداون: علامات بتتنسّق',
        dir: 'ltr',
        code: '# نتيجة الطالب\n\n- **الدرجة:** 70\n- **الحالة:** ناجح\n\n> ملاحظة: الدرجة من 100.',
        note: 'مفيش تنفيذ ولا شرط. العلامات دي بتتحوّل لعنوان وقايمة واقتباس، وخلاص.'
      }
    ];

    /* جدول ماركداون الكامل: كل علامة جنبها شكلها */
    STEPS[1].parts = [
      {
        title: 'العناوين والتشديد والكود الإنلاين',
        dir: 'ltr',
        code: '# عنوان 1\n## عنوان 2\n###### عنوان 6\n\n**عريض** و *مايل* و ~~مشطوب~~\n\nأمر في سطر: `npm install`',
        note: 'المسافة بعد العلامة إلزامية. #عنوان من غير مسافة مش عنوان.'
      },
      {
        title: 'القوايم (نقط · أرقام · مهام)',
        dir: 'ltr',
        code: '- عنصر\n- عنصر\n  - عنصر متداخل\n\n1. أول\n2. تاني\n\n- [ ] مهمة مفتوحة\n- [x] مهمة خلصت',
        note: 'المهمة (checkbox) بتشتغل على GitHub وNotion، مش في CommonMark الأساسي.'
      },
      {
        title: 'لينك · صورة',
        dir: 'ltr',
        code: '[نص اللينك](https://example.com)\n\n![وصف الصورة](image.png)',
        note: 'علامة التعجب قبل القوسين هي اللي بتحوّل اللينك لصورة.'
      },
      {
        title: 'بلوك كود',
        dir: 'ltr',
        code: '```bash\nnpm install\n```',
        note: 'اسم اللغة بعد التلات باكتيك هو اللي بيلوّن الكود، وممكن تسيبه فاضي.'
      },
      {
        title: 'جدول · اقتباس · خط فاصل',
        dir: 'ltr',
        code: '| العمود 1 | العمود 2 |\n| --- | --- |\n| قيمة | قيمة |\n\n> اقتباس\n\n---',
        note: 'سطر الشرطات تحت العناوين هو اللي بيعمل الجدول. من غيره كله بيتعرض كنص.'
      },
      {
        title: 'HTML جوه ماركداون',
        dir: 'ltr',
        code: '<details>\n<summary>اضغط للتفاصيل</summary>\n\nمحتوى مخفي جوه المستند.\n\n</details>',
        note: 'GitHub بيقبل HTML جوه ماركداون، بس ناس كتير بتقفله لأسباب أمنية، فمتعتمدش عليه في الدوكس المهمة.'
      }
    ];

    var phase = {
      title: TITLE,
      note: 'المحطة دي مش عن لغة برمجة. دي عيلة لغات بتوصّف شكل النص وبنيته: ماركداون للدوك، YAML وJSON وTOML للإعدادات والبيانات، XML للوسوم، LaTeX للمستندات العلمية، SVG للرسم، وAsciiDoc للتوثيق الطويل. مفيش فيهم تنفيذ ولا منطق، وكلهم بيتقرا ببرنامج بيطلّع شكل أو بيانات.',
      accent: '#22d3ee',
      tags: [],
      steps: STEPS
    };

    var pi = f.phases.length;
    phase.steps.forEach(function (s, si) {
      s.id = 'langs:' + pi + ':' + si;
      s.fieldId = 'langs';
      s.phaseTitle = phase.title;
      s.phaseIndex = pi;
      s.order = pi * 100 + si;
    });
    f.phases.push(phase);
    f.__markupStation2027 = pi;
  }

  /* ---------- ٢) Blood: خطوة في «لغات جديدة ومتخصصة» ---------- */
  var BLOOD_T = 'Blood — لغة جديدة (pre-alpha)';
  var bloodPhase = null, bpi = -1;
  for (var i = 0; i < f.phases.length; i++) {
    if (f.phases[i] && f.phases[i].title === 'لغات جديدة ومتخصصة') { bloodPhase = f.phases[i]; bpi = i; break; }
  }
  if (bloodPhase) {
    if (!bloodPhase.steps) bloodPhase.steps = [];
    var exists = bloodPhase.steps.some(function (s) { return s && s.title === BLOOD_T; });
    if (!exists) {
      var si2 = bloodPhase.steps.length;
      bloodPhase.steps.push({
        title: BLOOD_T,
        desc: 'لسه pre-alpha: الريبو بيقول إن اللغة هتتغيّر كتير ومفيش توافق مع الإصدارات القديمة قبل ١.٠، والموقع بيحذّر إن التشفير وTLS مش متدقّقين ومينفعش يتستخدموا في الإنتاج. الفكرة: لغة عامة بتترجم لكود أصلي ولـWebAssembly، بأمان ذاكرة من غير garbage collector، وخدمات مكتوبة في توقيع الدالة، وتحقق مبني جوّاها.',
        time: 'ساعة قراية',
        explain: {
          lines: [
            'اتكونت في ديسمبر ٢٠٢٦ على GitHub (anomalyco/blood) برخصة MIT، وموقعها blood-lang.org. أول سطر في التوثيق الرسمي: early pre-alpha، والتشفير وTLS غير مدقّقين، ومتستخدمهاش في الإنتاج.',
            'أمان الذاكرة: ملكية بتتحقق وقت البناء (ownership) من غير garbage collector ومن غير lifetime parameters زي Rust. الهدف إنك متدفعش تكلفة وقت التشغيل مقابل الأمان.',
            'الخدمات (effects): الدالة بتكتب في توقيعها الخدمات اللي بتستخدمها needs { std.sys.Fs } والأخطاء اللي ممكن تطلع fails { std.sys.IoError }. الفايدة إن الاختبار بيقدر يستبدل الخدمة بنسخة في الذاكرة بـprovide، من غير ما تلمس كود الدالة.',
            'التحقق المبني جوّاها: model checking بمكتبة verify (بيستكشف الحالات اللي الموديل ممكن يوصلها، ولو قاعدة اتكسرت بيوريك أقصر مسار ليها)، وproperty tests بتولّد مدخلات وبتصغّر أي فشل لأصغر مثال بيبوّظ.',
            'معاها مكتبات في نفس الريبو: واجهات رسومية أصلية (ui) وSQL وHTTP وقوالب بيانات. و@derive بيولّد كود JSON وCLI وHTTP وقت البناء بدل ما تكتبه.',
            'حالتها العملية: pre-alpha. مفيش شهادات ولا وظايف، واللغة نفسها بتتغيّر. خدها كاتجاه تفهمه (أمان + تحقق + سرعة) مش كحاجة تبدأ بيها شغلك دلوقتي.'
          ],
          ex: {
            label: 'ملاحظة',
            text: 'لو هتجرّبها: نزّلها من الموقع الرسمي في بيئة منفصلة، ومتحطش فيها أي حاجة حساسة، واقرا تحذير التشفير وTLS الأول.',
            note: 'pre-alpha معناها إن أي كود هيتكتب دلوقتي هيحتاج تعديل قريب.'
          }
        },
        parts: [
          {
            title: 'دالة بتقرا ملف: الخدمة والأخطاء مكتوبين في التوقيع',
            dir: 'ltr',
            code: 'fn page_size() -> u64 needs { std.sys.Fs } {\n    let text = std.sys.Fs.read_text("page_size.txt") ?? ""\n    std.num.parse_u64(text.trim()) ?? 25\n}',
            note: 'needs بتقول إن الدالة محتاجة نظام الملفات. والـ?? معناها: لو القيمة فاضية أو التحويل فشل، خد القيمة اللي بعدها.'
          },
          {
            title: 'اختبار بيستبدل نظام الملفات بنسخة في الذاكرة',
            dir: 'ltr',
            code: 'test "read the page size from a file" {\n    provide { std.sys.MemFs } {\n        std.sys.write_text("page_size.txt", "50\\n")?\n        assert page_size() == 50\n    }\n}',
            note: 'provide بيدّي الدالة نسخة ملفات وهمية جوه الاختبار، فمفيش ملفات حقيقية بتتلمس.'
          }
        ],
        links: [
          { name: 'الموقع الرسمي — blood-lang.org', url: 'https://blood-lang.org/' },
          { name: 'الريبو — anomalyco/blood (MIT)', url: 'https://github.com/anomalyco/blood' }
        ]
      });
      var last = bloodPhase.steps[bloodPhase.steps.length - 1];
      last.id = 'langs:' + bpi + ':' + si2;
      last.fieldId = 'langs';
      last.phaseTitle = bloodPhase.title;
      last.phaseIndex = bpi;
      last.order = bpi * 100 + si2;
    }
  }
})();
