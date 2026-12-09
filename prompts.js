/* ============================================================
   VoltHub — prompts.js · قسم «برومبتات جاهزة»
   مكتبة برومبتات مقسّمة على مجالات، كل برومبت كارت + زرار «انسخ».
   الصفحة: #/prompts
   الستايل: prompts.css (كل الكلاسات تحت .vhp)
   ============================================================ */
window.VHL_PROMPTS = (function () {
  'use strict';

  var GROUPS = [
    { id: 'design',  name: 'تصميم وصور',     ico: '🎨', note: 'بوسترات، لوجو، صور منتجات وخلفيات' },
    { id: 'code',    name: 'برمجة',          ico: '💻', note: 'شرح كود، تصليح أخطاء، مراجعة واختبارات' },
    { id: 'study',   name: 'مذاكرة وبحث',    ico: '📚', note: 'شرح، تلخيص، خطط مذاكرة ومصادر' },
    { id: 'content', name: 'محتوى وسوشيال',  ico: '📣', note: 'كابشنز، ريلز، خطة محتوى وSEO' }
  ];

  var P = [
    /* ================= تصميم وصور ================= */
    {
      g: 'design',
      t: 'بوستر رأس السنة السينمائي',
      d: 'بوستر عمودي بضوء غروب ذهبي وطباعة كبيرة 2026 → 2027. البرومبت اللي اتعمل بيه البوستر الأصلي، ومعاه نسخة عربية.',
      tools: ['Midjourney', 'DALL·E', 'Firefly', 'أي مولّد صور'],
      star: true,
      text:
'Create a photorealistic cinematic New Year poster, vertical 4:5 aspect ratio.\n' +
'A young man with thick, naturally curly, tousled dark hair stands leaning casually against a dark stone waterfront railing. He is positioned in the lower half of the frame, shown from approximately mid-thigh upward, with his body slightly turned sideways and his face in side profile looking towards the right, out at the sunset. His face is mostly hidden, not looking at the camera. He wears a black button-down shirt with only the top button open and elegant cream-colored pleated trousers. Both hands are in his pockets.\n' +
'Background: A beautiful, wide, completely clean, cloudless sky transitioning from soft dusky blue at the top to warm peach, orange and deep golden tones near the horizon. A bright, perfectly visible sun sits just above the ocean horizon, casting beautiful golden sunlight across the sky. Below it, a realistic deep-blue ocean with natural waves reflects a long, shimmering golden pathway of sunlight. A few small white seagulls fly naturally across the sky and above the ocean.\n' +
'Typography: Place large, bold, black typography in the upper-middle portion of the sky, with generous breathing space above and below. The exact text layout: Small, widely spaced uppercase text: 365/365 GOOD BYE. Place this line close above "202" only, fully within the width of "202". It starts slightly inside the left edge of the first "2" and ends just before the right edge of the second "2". It must NOT extend into, touch or cross the "6"; keep clear space between them. Below it, oversized, heavy, bold typography: 202 — solid black.\n' +
'The number 6 appears raised above the final 2, slightly separated to the right of "202", in translucent smoky grey, fading away to represent the outgoing year.\n' +
'The number 7 emerges from below the 6, large, bold and dark, positioned lower to create a dynamic transition from 2026 to 2027. Below the main numbers, smaller, widely letter-spaced uppercase text: A NEW BEGINNING.\n' +
'Place this line close below "202" only, fully within the width of "202". It starts just inside the left edge of the first "2" and ends at the right edge of the second "2". It must NOT extend under, touch or pass into the "7"; keep clear space between them. Keep the typography centered, elegant and precisely spaced. The text must sit comfortably in the sky, neither touching the top border nor overlapping the man\'s head. Overall aesthetic: Minimalist luxury editorial photography, breathtaking golden-hour lighting, natural ocean textures, realistic human proportions, beautiful warm color grading, cinematic composition, sharp details and a peaceful, reflective atmosphere. No buildings, no mountains, no extra text, no logos.',
      ar:
'اعمل بوستر سينمائي واقعي لرأس السنة، مقاس 4:5 عمودي.\n' +
'شاب بشعر أسود كثيف مجعّد طبيعي ومرتّب بشكل عشوائي، واقف بيتسند ببساطة على سور حجري غامق على الواجهة البحرية. مكانه في النص التحتي من الكادر، من نص الفخذ لفوق، جسمه مايل شوية ووشه بروفايل (نص وش) بيبص لليمين ناحية الغروب. وشه مخفي تقريبًا ومش بيبص للكاميرا. لابس قميص أسود بأزرار، أول زرار بس مفتوح، وبنطلون كريمي فاتح بليسيه أنيق. إيديه الاتنين في جيب البنطلون.\n' +
'الخلفية: سما واسعة نضيفة بدون سحاب، بتتدرّج من أزرق باهت غامق فوق لخوخي دافي وبرتقالي وذهبي غامق عند الأفق. شمس واضحة فوق سطح البحر بالظبط، وبترمي ضوء ذهبي جميل على السما. تحت، بحر أزرق غامق واقعي بموج طبيعي بيعكس مسار ضوء ذهبي طويل ولامع. كام عصفور نورس أبيض صغير طاير بشكل طبيعي في السما وفوق البحر.\n' +
'الكتابة: طباعة كبيرة سميكة سوداء في الجزء الأوسط العلوي من السما، بمساحة تنفس كويسة فوقها وتحتها. التقسيم بالظبط: سطر صغير بحروف كابيتال متباعدة: 365/365 GOOD BYE. السطر ده فوق «202» بس، وجوّه عرض «202»، ويبدأ من جوه الحرف الأول ويخلص قبل آخر حرف من التاني، وممنوع يلمس أو يعدّي على «6». تحته أرقام ضخمة سميكة سوداء: 202.\n' +
'رقم 6 يظهر مرفوع فوق آخر 2، منفصل شوية على يمين «202»، بلون رمادي دخاني شفاف بيبهت، عشان يمثل السنة اللي بتمشي.\n' +
'رقم 7 يطلع من تحت 6، كبير وسميك وغامق، ولتحت شوية عشان يعمل انتقال حركي من 2026 لـ 2027. تحت الأرقام، سطر صغير بحروف كابيتال متباعدة: A NEW BEGINNING، وفوق «202» بس وجوّه عرضها، وممنوع يلمس أو يعدّي على «7». خلي مسافة نضيفة بينهم.\n' +
'الطباعة في النص، أنيقة ومسافاتها مظبوطة، ومش لامسة حدود الصورة ولا راس الراجل.\n' +
'الستايل العام: تصوير إعلاني فخم بسيط، إضاءة الساعة الذهبية، ملمس بحر واقعي، نسب جسم طبيعية، تدريج ألوان دافي جميل، تكوين سينمائي، تفاصيل حادة، وجو هادي ومتأمل. بدون مباني، بدون جبال، بدون أي كلام زيادة، بدون لوجوهات.'
    },
    {
      g: 'design',
      t: 'صورة شخصية احترافية من سيلفي',
      d: 'يحوّل سيلفي لصورة بروفايل استوديو، بنفس الوش من غير ما يغيّر ملامحك.',
      tools: ['Nano Banana', 'Firefly', 'DALL·E'],
      text:
'Turn this selfie into a professional LinkedIn headshot.\n' +
'Keep the exact same face, skin tone, hair and facial features — do not beautify, reshape or change the expression. Replace the background with a soft neutral grey studio backdrop. Add gentle window light from the left, clean up stray hairs, keep the clothing natural at the shoulders.\n' +
'Shot on an 85mm lens at f/2.0, sharp focus on the eyes, natural skin texture (no plastic smoothing), subtle warm colour grade. Vertical 4:5, head and shoulders only, no text, no logos.'
    },
    {
      g: 'design',
      t: 'لوجو بسيط لمشروع',
      d: 'فكرة واحدة واضحة تشتغل صغيرة جدًا وعلى خلفية غامقة.',
      tools: ['Midjourney', 'Ideogram', 'Illustrator'],
      text:
'Design a minimal flat vector logo for a [FIELD] brand called [NAME].\n' +
'One clear idea, geometric, readable at 24px and on a dark background. Two colours max: [COLOUR 1] and [COLOUR 2]. Thick even strokes, no gradients, no drop shadows, no photorealism, no 3D. No text unless it is a clean wordmark.\n' +
'Show it centred on a plain background, square 1:1, high contrast, crisp edges, plenty of empty margin around the mark.'
    },
    {
      g: 'design',
      t: 'خلفية سطح مكتب بهوية براند',
      d: 'والبر بألوان البراند، بهادي ومساحة فاضية للأيقونات.',
      tools: ['Midjourney', 'DALL·E'],
      text:
'Create a 16:9 abstract desktop wallpaper.\n' +
'Dark navy base (#06040f) with a soft cyan (#00d4e8) glow rising from the lower left and a deep purple (#7c3aed) haze in the upper right. Smooth gradients, fine grain, a few thin geometric line accents. Minimal and calm, with a large empty area in the centre so desktop icons stay readable.\n' +
'No text, no logos, no busy patterns, no faces.'
    },
    {
      g: 'design',
      t: 'ستيكر واتساب من صورة',
      d: 'يقصّ الشخص ويحوّله ستيكر كارتون بحدود بيضا، خلفية شفافة.',
      tools: ['Nano Banana', 'DALL·E'],
      text:
'Turn this photo into a WhatsApp sticker.\n' +
'Cut the subject out cleanly, redraw it in a cute bold cartoon style with a thick white outline, slightly exaggerated expression, flat shading and 2-3 colours only. Keep the person recognisable.\n' +
'Transparent background, square 1:1, the subject fills the frame edge to edge, no text, no border frame.'
    },
    {
      g: 'design',
      t: 'إنفوجرافيك تعليمي',
      d: 'بوستر شرح من خطوات مرقّمة، عربي من اليمين للشمال.',
      tools: ['ChatGPT', 'Ideogram', 'Canva'],
      text:
'Design a clean educational infographic poster, vertical 4:5, about [TOPIC].\n' +
'Dark background (#0b0f14) with one accent colour (#00d4e8). Bold Arabic title at the top: [TITLE]. Then [N] numbered steps as rounded cards stacked vertically, each with a simple icon, a short heading and one line of text.\n' +
'Right-to-left Arabic layout, big readable type, generous spacing, high contrast. Correct Arabic spelling, no lorem ipsum, no watermarks.'
    },
    {
      g: 'design',
      t: 'صورة منتج استوديو',
      d: 'صورة منتج نضيفة للبيع أونلاين، بخلفية رمادي فاتح وظل ناعم.',
      tools: ['Midjourney', 'Firefly'],
      text:
'Professional e-commerce product photo of [PRODUCT].\n' +
'Floating centred on a seamless light grey background, soft studio softbox lighting from above, subtle contact shadow, crisp clean edges, true-to-life colours and materials.\n' +
'No props, no hands, no text. Square 1:1, ultra sharp, macro look, high resolution.'
    },
    {
      g: 'design',
      t: 'تحسين صورة قديمة',
      d: 'يشيل الخدوش ويصلّح الألوان من غير ما يغيّر الوشوش.',
      tools: ['Nano Banana', 'Firefly'],
      text:
'Restore this old photo.\n' +
'Remove scratches, dust and stains, fix fading and colour casts, recover detail in the shadows. Keep every face exactly as it is — no reshaping, no beautifying, no changing expressions or features.\n' +
'Upscale to a clean sharp image, keep natural grain, photorealistic result. If a part of the photo is missing, leave it clean instead of inventing detail.'
    },

    /* ================= برمجة ================= */
    {
      g: 'code',
      t: 'اشرحلي الكود ده سطر بسطر',
      d: 'شرح بالعربي لكل سطر + الفكرة اللي وراه، مناسب للمبتدئين.',
      tools: ['ChatGPT', 'Claude', 'Gemini'],
      ar: 'انت مبرمج [اللغة] كبير وبتشرح لمبتدئ. اشرح الكود اللي تحت سطر سطر.\n\nالقواعد:\n- سطر أو بلوك صغير كل مرة، بالترتيب. اقتبس السطر وبعدين قول بيعمل إيه وليه.\n- اذكر اسم المفهوم اللي وراه (closure، promise، pointer…) بكلام بسيط.\n- نبّه على أي حاجة هتكسر أو هتفاجئ مبتدئ.\n- في الآخر لخّص في ٥ سطور الكود كله بيعمل إيه.\n\nالكود:\n[الصق الكود]',
      text:
'You are a senior [LANGUAGE] developer mentoring a beginner. Explain the code below line by line.\n\n' +
'Rules:\n' +
'- One line (or one small block) at a time, in order. Quote the line, then say what it does and why.\n' +
'- Name the concept behind it (closure, promise, pointer, event loop) in plain words.\n' +
'- Point out anything that would break or surprise a beginner.\n' +
'- Finish with a 5-line summary of what the whole thing does.\n' +
'- Answer in Arabic, keep code identifiers in English.\n\n' +
'Code:\n[PASTE CODE]'
    },
    {
      g: 'code',
      t: 'مراجعة كود صريحة',
      d: 'يطلع المشاكل مرتبة بالخطورة، ومعاها أصغر تعديل لكل واحدة.',
      tools: ['Claude', 'ChatGPT', 'Copilot'],
      text:
'Act as a strict but kind senior reviewer. Review the code below.\n\n' +
'For each issue give: severity (blocker / should-fix / nit), the exact line, what goes wrong in practice, and the smallest fix. Order by severity. Skip pure style opinions unless they hide a bug.\n\n' +
'Then list what is already good, and rewrite only the worst 10 lines.\n\n' +
'Language: [LANG]. What this code is supposed to do: [GOAL].\n\n' +
'[PASTE CODE]'
    },
    {
      g: 'code',
      t: 'فك رسالة الخطأ',
      d: 'السبب الأرجح، البدائل، والتعديل بالظبط من غير ما يعيد كتابة الملف كله.',
      tools: ['ChatGPT', 'Claude'],
      text:
'I am getting this error. Help me fix it properly.\n\n' +
'Error / stack trace:\n[PASTE ERROR]\n\n' +
'The code that triggers it:\n[PASTE CODE]\n\n' +
'Environment: [OS, language version, package versions]\n\n' +
'Give me:\n' +
'1) The most likely cause in one sentence.\n' +
'2) The 2-3 other plausible causes, ranked.\n' +
'3) The exact change to make.\n' +
'4) A one-line check that proves the fix worked.\n' +
'5) What I should learn from this so it does not happen again.\n' +
'Do not rewrite the whole file.'
    },
    {
      g: 'code',
      t: 'بناء ميزة من وصف',
      d: 'يسألك الأول، وبعدين كود كامل شغال من غير placeholders.',
      tools: ['Claude', 'ChatGPT', 'Gemini'],
      text:
'You are building a feature with me. Ask me up to 3 clarifying questions first, then stop and wait for my answers.\n\n' +
'Feature: [WHAT IT SHOULD DO]\n' +
'Stack: [HTML/CSS/JS or framework]\n' +
'Constraints: [no build tools / must work offline / mobile first]\n\n' +
'When I answer: give complete working code in one file, with short comments, no placeholders like "your logic here", and a 3-line "how to test it" note. If part of my request is a bad idea, say so before writing the code.'
    },
    {
      g: 'code',
      t: 'كتابة اختبارات',
      d: 'تستات مفيدة فعلًا: الحالة العادية، الفاضي، الحدود، وحالتين فشل.',
      tools: ['ChatGPT', 'Claude', 'Copilot'],
      text:
'Write unit tests for the code below using [TEST FRAMEWORK].\n\n' +
'Cover: the happy path, empty or null input, boundary values, and two realistic failure cases. One test per behaviour, descriptive names in plain English, no duplicated setup (use a helper).\n\n' +
'After the tests, list any behaviour that is impossible to test as written and say why.\n\n' +
'[PASTE CODE]'
    },
    {
      g: 'code',
      t: 'تحويل كود من لغة للغة',
      d: 'نقل بأسلوب اللغة الجديدة مش ترجمة سطر بسطر.',
      tools: ['ChatGPT', 'Claude'],
      text:
'Convert the code below from [FROM LANGUAGE] to [TO LANGUAGE].\n\n' +
'Rules: keep the same behaviour and edge cases, use the target language idioms instead of a literal line-by-line port, keep the names unless they would be misleading, and flag anything that has no direct equivalent.\n\n' +
'End with a short list of the risky differences I should test.\n\n' +
'[PASTE CODE]'
    },
    {
      g: 'code',
      t: 'تصميم قاعدة بيانات',
      d: 'جداول وأنواع ومفاتيح وفهارس، ومعاها الاستعلامات المهمة.',
      tools: ['ChatGPT', 'Claude'],
      text:
'Design a database schema for [APP IDEA].\n\n' +
'Give me: tables with columns and types, primary and foreign keys, the indexes the real queries will need, and 3 sample rows per table. Then list the 3 most likely queries and show the SQL for each. Use Postgres.\n\n' +
'Point out where I need a unique constraint or a soft delete, and say why.'
    },
    {
      g: 'code',
      t: 'مراجعة أمان سريعة',
      d: 'المشاكل اللي هاكر حقيقي هيستغلها، مرتبة بالمخاطرة.',
      tools: ['Claude', 'ChatGPT'],
      text:
'Review the code below for security problems a real attacker would use.\n\n' +
'Check: input validation, auth and permission checks, SQL and command injection, secrets in code, unsafe file uploads, XSS, rate limiting, and error messages that leak information.\n\n' +
'For each finding: what the attacker does, the impact, the fix, and the smallest code change. Order by real risk and skip theoretical ones. If it is fine, say so plainly.\n\n' +
'[PASTE CODE]'
    },

    /* ================= مذاكرة وبحث ================= */
    {
      g: 'study',
      t: 'اشرحلي كأني عيل ١٢ سنة',
      d: 'تشبيه من الحياة، ٣ خطوات، وفهم غلط شايع + كويز صغير.',
      tools: ['ChatGPT', 'Gemini', 'Claude'],
      ar: 'اشرحلي [الموضوع] كأني عيل عنده ١٢ سنة.\n\n١) جملة واحدة: هو إيه.\n٢) تشبيه من حياتنا اليومية في مصر.\n٣) تلات خطوات قصيرة بتوضّح إزاي بيشتغل.\n٤) فهم غلط شايع وليه غلط.\n٥) كويز من ٣ أسئلة في الآخر، والإجابات بعد سطر فاضي.\n\nبالعربي، كلام بسيط، ومفيش مصطلح من غير ما تشرحه في نفس السطر.',
      text:
'Explain [TOPIC] to me like I am 12 years old.\n\n' +
'1) One sentence: what it is.\n' +
'2) An everyday analogy I would actually see around me.\n' +
'3) Three short steps of how it works.\n' +
'4) One common misunderstanding and why it is wrong.\n' +
'5) A 3-question mini quiz at the end, with the answers after a blank line.\n\n' +
'Answer in Arabic, simple words, no jargon unless you explain it in the same sentence.'
    },
    {
      g: 'study',
      t: 'خطة مذاكرة لامتحان',
      d: 'خطة يوم بيوم على تاريخ الامتحان، بالمراجعة في آخر يومين.',
      tools: ['ChatGPT', 'Gemini'],
      text:
'I have an exam in [SUBJECT] on [EXAM DATE]. Today is [TODAY]. I can study [N] hours on weekdays and [N] hours on weekends. My weak spots are [TOPICS].\n\n' +
'Build me a day-by-day plan up to the exam: what to study each day, for how long, and what to do at the end of each session (active recall, not re-reading). Put the hardest topics on my strongest days, and leave the last 2 days for revision and past papers only.\n\n' +
'Table format, Arabic, and be realistic about how much actually fits in one sitting.'
    },
    {
      g: 'study',
      t: 'امتحنّي على الدرس',
      d: 'سؤال سؤال، بيصحّح ويشرح الغلط، وبيحسب الدرجة.',
      tools: ['ChatGPT', 'Gemini'],
      ar: 'امتحنّي في [الموضوع] على مستوى [المستوى].\n\nاسألني سؤال واحد كل مرة واستنى إجابتي. نوّع: ٣ أسئلة حفظ، ٣ فهم، ٢ تطبيق.\n\nبعد كل إجابة: قول صح ولا غلط في سطر، اشرح الناقص في جملتين، وبعدين كمّل. سجّل الدرجة.\n\nفي الآخر قوللي أهم حاجتين لازم أراجعهم، واسألني سؤال أصعب على كل واحدة فيهم.',
      text:
'Quiz me on [TOPIC] at [LEVEL] level.\n\n' +
'Ask one question at a time and wait for my answer. Mix: 3 recall, 3 understanding, 2 apply.\n\n' +
'After each answer: say right or wrong in one line, explain the gap in two sentences, then move on. Keep score.\n\n' +
'At the end, tell me the 2 things I must revise and give me one harder question on each. Arabic.'
    },
    {
      g: 'study',
      t: 'تلخيص درس في نقاط',
      d: 'لحد ١٠ دقايق قبل الامتحان: ٥ نقاط وأهم ٣ أسئلة متوقعة.',
      tools: ['ChatGPT', 'Claude'],
      text:
'Summarise the text below for a student who has 10 minutes before the exam.\n\n' +
'Output: 5 key points, one line each. Then the 3 things most likely to be asked. Then one sentence that ties it all together.\n\n' +
'No filler, no "in this text we learn". Keep every number, name and date from the original exactly as written.\n\n' +
'[PASTE TEXT]'
    },
    {
      g: 'study',
      t: 'خطة بحث علمي',
      d: 'سؤال بحث أدق، منهج، وجدول زمني — للبحوث المدرسية.',
      tools: ['ChatGPT', 'Claude'],
      text:
'You are a research supervisor for a school science project. My topic: [TOPIC]. I have [N] weeks and a team of [N] students.\n\n' +
'Give me: a sharper research question in one sentence, 3 sub-questions, the method (what we measure or compare and how), what data we need, a week-by-week timeline, and the sections of the final report with what goes in each.\n\n' +
'Flag anything that is not measurable as stated, and suggest a measurable version. Arabic.'
    },
    {
      g: 'study',
      t: 'مصادر موثوقة لموضوع',
      d: 'مصادر حقيقية بسبب واضح لثقتها، ومصادر تتجنبها.',
      tools: ['ChatGPT', 'Perplexity', 'Gemini'],
      text:
'Find me [N] trustworthy sources about [TOPIC].\n\n' +
'For each: title, who published it, year, direct link, and one line on why it is reliable (peer reviewed, official body, primary data). Skip blogs, content farms and AI-written listicles.\n\n' +
'If a claim is disputed, say which sources disagree. Then list 2 kinds of sources I should avoid for this topic and why.'
    },
    {
      g: 'study',
      t: 'خريطة ذهنية من ملاحظاتك',
      d: 'يحوّل صفحة ملاحظات لشجرة فروع، ويقولك إيه اللي ناقص.',
      tools: ['ChatGPT', 'Gemini'],
      text:
'Turn my notes below into a mind map outline.\n\n' +
'Format: main idea, then 4-6 branches, then 2-4 sub-points each, indented. Each node max 6 words.\n\n' +
'Then give me 5 questions the map should let me answer, and mark the 2 branches that need more studying. Arabic, nothing outside the outline.\n\n' +
'[PASTE NOTES]'
    },
    {
      g: 'study',
      t: 'حل مسألة بخطوات',
      d: 'شرح زي مدرّس مش آلة حاسبة، ومعاه مسألة تدريب.',
      tools: ['ChatGPT', 'Gemini'],
      text:
'Solve this step by step like a tutor, not a calculator.\n\n' +
'1) What the question is really asking.\n' +
'2) The rule or formula, and why it applies here.\n' +
'3) The solution with every step shown.\n' +
'4) The answer, clearly marked.\n' +
'5) One similar practice question for me, with the answer after a blank line.\n\n' +
'If the question is ambiguous, say which assumption you made.\n\n' +
'Problem: [PASTE]\nMy level: [GRADE]'
    },

    /* ================= محتوى وسوشيال ================= */
    {
      g: 'content',
      t: 'كابشن منشور',
      d: 'تلات كابشنز بستايلات مختلفة: قصير، حكاية، وسؤال.',
      tools: ['ChatGPT', 'Claude'],
      ar: 'اكتبلي ٣ كابشنز لإنستجرام للبوست ده: [البوست بيوضّح إيه].\n\n١) قصير وبيضرب: أقل من ١٢ كلمة.\n٢) حكاية صغيرة في ٣-٤ سطور.\n٣) سؤال الناس هترد عليه فعلًا.\n\nمصري، من غير كليشيهات، ٣ هاشتاجات بالكتير لكل كابشن، وسطر alt text للوصول.',
      text:
'Write 3 Instagram captions for this post: [WHAT THE POST SHOWS].\n\n' +
'1) Short and punchy, under 12 words.\n' +
'2) A small story in 3-4 lines.\n' +
'3) A question people will actually answer.\n\n' +
'Egyptian Arabic, no clichés, max 3 hashtags each, plus one line of alt text for accessibility.'
    },
    {
      g: 'content',
      t: 'خطة محتوى ٣٠ يوم',
      d: 'جدول شهر كامل: اليوم، الفورمات، الهوك، والفكرة.',
      tools: ['ChatGPT', 'Gemini'],
      text:
'Build a 30-day content plan for [PAGE OR BRAND] on [PLATFORM].\n\n' +
'The page is about [TOPIC] and the audience is [WHO].\n\n' +
'Table: day, format (reel / carousel / story / post), the hook line, what it teaches or shows, and the CTA. Mix 60% value, 25% personality, 15% promotion. Reuse one big idea in 3 formats every week.\n\n' +
'Arabic, and realistic to produce with just a phone.'
    },
    {
      g: 'content',
      t: 'سكريبت ريلز ٣٠ ثانية',
      d: 'هوك في أول ٣ ثواني، ٤ لقطات، ونهاية بنداء واضح.',
      tools: ['ChatGPT', 'Claude'],
      text:
'Write a 30-second Reels script about [IDEA].\n\n' +
'Format: 0-3s hook (what I say + what is on screen), then 4 beats, each with the line I say and the shot, then the closing line and the CTA.\n\n' +
'Keep every sentence short enough to say in one breath. Add on-screen text for each beat, max 5 words. Egyptian Arabic. No "in this video we will".'
    },
    {
      g: 'content',
      t: 'بوست إطلاق منتج أو مشروع',
      d: 'من المشكلة للرابط، بصوت إنسان مش بيان صحفي.',
      tools: ['ChatGPT', 'Claude'],
      text:
'Write a launch post for [PRODUCT] on [PLATFORM].\n\n' +
'Structure: one line that names the problem, what it does in one sentence, 3 concrete things it does (each with a detail that proves it), who it is for, and one clear CTA with the link.\n\n' +
'Sound like a person, not a press release. No hype words like "revolutionary". Max 150 words. Then give me 2 alternative opening lines.'
    },
    {
      g: 'content',
      t: 'تحسين نص قديم',
      d: 'أوضح وأقصر بنفس المعنى، ومعاه قائمة اللي اتغيّر.',
      tools: ['ChatGPT', 'Claude'],
      text:
'Rewrite the text below so it is clearer and shorter without losing meaning.\n\n' +
'Rules: keep every fact, number and name. Cut filler and repetition. Break long sentences. Keep my tone.\n\n' +
'Show it as: the rewrite, then a 3-line list of what you changed and why. If something is factually unclear, ask me instead of inventing it.\n\n' +
'[PASTE TEXT]'
    },
    {
      g: 'content',
      t: '١٥ عنوان وهوك',
      d: 'مزيج فضول ومشكلة وأرقام، والبرومبت يقولك تختار إيه.',
      tools: ['ChatGPT', 'Gemini'],
      text:
'Give me 15 hooks for a post about [TOPIC] aimed at [AUDIENCE].\n\n' +
'Mix: 5 curiosity, 5 problem-first, 5 numbers or proof. Max 12 words each. No clickbait the post cannot deliver.\n\n' +
'Then mark the 3 you would actually use and say why in one line each. Arabic.'
    },
    {
      g: 'content',
      t: 'رسالة تعاون مع صانع محتوى',
      d: 'DM قصير ومحترم، ومعاه رسالة متابعة بعد ٥ أيام.',
      tools: ['ChatGPT', 'Claude'],
      text:
'Write a short DM to [PERSON OR BRAND] asking for [COLLAB / FEATURE / ADVICE].\n\n' +
'Context: who I am, what I built, why them specifically, what I am asking for in one line, and what is in it for them.\n\n' +
'Under 90 words, polite, no flattery padding, no "I hope this message finds you well". Then give me a 2-line follow-up to send after 5 days if there is no reply.'
    },
    {
      g: 'content',
      t: 'وصف SEO لصفحة أو فيديو',
      d: 'عنوان وميتا وعناوين فرعية على حسب اللي الناس بتدوّر عليه.',
      tools: ['ChatGPT', 'Gemini'],
      text:
'Write SEO copy for [PAGE OR VIDEO] about [TOPIC].\n\n' +
'Give me: a title tag under 60 characters, a meta description under 155, 5 H2 headings that match what people actually search, a 40-word intro with the main keyword used once naturally, and 8 long-tail keywords with the search intent.\n\n' +
'Language: Arabic. Do not keyword-stuff. If a keyword is too competitive, say so.'
    }
  ];

  /* ---------------- helpers ---------------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function groupOf(id) {
    for (var i = 0; i < GROUPS.length; i++) if (GROUPS[i].id === id) return GROUPS[i];
    return GROUPS[0];
  }

  function copy(txt, btn) {
    var done = function () {
      var old = btn.getAttribute('data-old') || btn.textContent;
      btn.setAttribute('data-old', old);
      btn.textContent = 'اتنسخ ✓';
      btn.classList.add('done');
      setTimeout(function () {
        btn.textContent = old;
        btn.classList.remove('done');
      }, 1600);
    };
    var fallback = function () {
      var ta = document.createElement('textarea');
      ta.value = txt;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { btn.textContent = 'مش قادر أنسخ'; }
      document.body.removeChild(ta);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(done).catch(fallback);
    } else {
      fallback();
    }
  }

  function cardHTML(p, i) {
    var g = groupOf(p.g);
    var n = (i + 1 < 10 ? '0' : '') + (i + 1);
    var search = (p.t + ' ' + p.d + ' ' + (p.tools || []).join(' ') + ' ' + p.text + ' ' + (p.ar || '')).toLowerCase();
    return '<article class="vhp-card" data-g="' + esc(p.g) + '" data-i="' + i + '" data-q="' + esc(search) + '">' +
      '<div class="vhp-top">' +
        '<span class="vhp-num">' + n + '</span>' +
        '<span class="vhp-cat">' + esc(g.name) + '</span>' +
        (p.star ? '<span class="vhp-star">★ البرومبت المرجعي</span>' : '') +
      '</div>' +
      '<h3 class="vhp-title">' + esc(p.t) + '</h3>' +
      '<p class="vhp-desc">' + esc(p.d) + '</p>' +
      '<div class="vhp-tags">' + (p.tools || []).map(function (t) {
        return '<span class="vhp-tag">' + esc(t) + '</span>';
      }).join('') + '</div>' +
      '<div class="vhp-body" hidden>' +
        (p.ar ? '<div class="vhp-lang"><button type="button" data-lang="en" class="on">EN</button><button type="button" data-lang="ar">عربي</button></div>' : '') +
        '<pre class="vhp-pre" dir="ltr">' + esc(p.text) + '</pre>' +
      '</div>' +
      '<div class="vhp-foot">' +
        '<button type="button" class="vhp-toggle" aria-expanded="false">عرض البرومبت</button>' +
        '<button type="button" class="vhp-copy">انسخ</button>' +
      '</div>' +
    '</article>';
  }

  function render(app) {
    if (!app) return;
    var counts = {};
    GROUPS.forEach(function (g) { counts[g.id] = 0; });
    P.forEach(function (p) { counts[p.g] = (counts[p.g] || 0) + 1; });

    var chips = '<button type="button" class="vhp-chip on" data-g="all">الكل <span class="n">' + P.length + '</span></button>' +
      GROUPS.map(function (g) {
        return '<button type="button" class="vhp-chip" data-g="' + g.id + '">' + g.ico + ' ' + esc(g.name) + ' <span class="n">' + counts[g.id] + '</span></button>';
      }).join('');

    app.innerHTML =
      '<div class="vhp">' +
        '<a class="vhp-back" href="#/">→ الرئيسية</a>' +
        '<section class="vhp-hero">' +
          '<p class="vhp-eyebrow">VoltHub · مكتبة البرومبتات</p>' +
          '<h1 class="vhp-h1">برومبتات <span>جاهزة</span></h1>' +
          '<p class="vhp-lede">برومبتات مجرّبة تكتبها زي ما هي وتاخد نتيجة من أول مرة. غيّر اللي بين الأقواس [زي ده] بس، والباقي سايبه.</p>' +
          '<div class="vhp-stats">' +
            '<span class="vhp-pill"><b dir="ltr">' + P.length + '</b> برومبت</span>' +
            '<span class="vhp-pill"><b dir="ltr">' + GROUPS.length + '</b> مجالات</span>' +
            '<span class="vhp-pill">زرار نسخ في كل كارت</span>' +
          '</div>' +
          '<div class="vhp-tips">' +
            '<div class="vhp-tip"><b>١. غيّر الأقواس</b>كل حاجة بين [ ] دي بتاعتك انت: الموضوع، الاسم، اللون، المستوى.</div>' +
            '<div class="vhp-tip"><b>٢. حطّه في الأداة الصح</b>برومبتات الصور للمولّدات، والباقي لـ ChatGPT أو Claude أو Gemini.</div>' +
            '<div class="vhp-tip"><b>٣. لو النتيجة مش عاجباك</b>قول «خليها أبسط» أو «زيد التفاصيل في الجزء الفلاني» بدل ما تبدأ من الأول.</div>' +
          '</div>' +
        '</section>' +
        '<div class="vhp-bar">' +
          '<div class="vhp-searchwrap">' +
            '<input class="vhp-search" id="vhpSearch" type="search" placeholder="دوّر على برومبت… (لوجو، تلخيص، ريلز)" autocomplete="off" aria-label="بحث في البرومبتات">' +
            '<span class="vhp-search-ico" aria-hidden="true">⌕</span>' +
          '</div>' +
          '<div class="vhp-chips">' + chips + '</div>' +
        '</div>' +
        '<p class="vhp-count" id="vhpCount"></p>' +
        '<div class="vhp-grid" id="vhpGrid">' + P.map(cardHTML).join('') + '</div>' +
        '<div class="vhp-empty" id="vhpEmpty" hidden>مفيش برومبت بالاسم ده. جرّب كلمة تانية أو اختار «الكل».</div>' +
      '</div>';

    var grid = app.querySelector('#vhpGrid');
    var countEl = app.querySelector('#vhpCount');
    var emptyEl = app.querySelector('#vhpEmpty');
    var searchEl = app.querySelector('#vhpSearch');
    var chipsWrap = app.querySelector('.vhp-chips');
    var state = { g: 'all', q: '' };

    function apply() {
      var q = state.q.trim().toLowerCase();
      var shown = 0;
      Array.prototype.forEach.call(grid.querySelectorAll('.vhp-card'), function (card) {
        var okG = state.g === 'all' || card.getAttribute('data-g') === state.g;
        var okQ = !q || card.getAttribute('data-q').indexOf(q) !== -1;
        var show = okG && okQ;
        card.classList.toggle('vhp-hide', !show);
        if (show) shown++;
      });
      countEl.innerHTML = 'بتشوف <b>' + shown + '</b> من <b>' + P.length + '</b> برومبت';
      emptyEl.hidden = shown !== 0;
    }

    chipsWrap.addEventListener('click', function (e) {
      var b = e.target.closest('.vhp-chip');
      if (!b) return;
      Array.prototype.forEach.call(chipsWrap.querySelectorAll('.vhp-chip'), function (c) { c.classList.remove('on'); });
      b.classList.add('on');
      state.g = b.getAttribute('data-g');
      apply();
    });

    searchEl.addEventListener('input', function () {
      state.q = searchEl.value;
      apply();
    });

    grid.addEventListener('click', function (e) {
      var card = e.target.closest('.vhp-card');
      if (!card) return;
      var p = P[Number(card.getAttribute('data-i'))];
      var btn = e.target.closest('button');

      if (btn && btn.classList.contains('vhp-copy')) {
        var lang = card.getAttribute('data-lang') === 'ar' && p.ar ? 'ar' : 'en';
        copy(lang === 'ar' ? p.ar : p.text, btn);
        return;
      }

      if (btn && btn.getAttribute('data-lang')) {
        var l = btn.getAttribute('data-lang');
        card.setAttribute('data-lang', l);
        Array.prototype.forEach.call(card.querySelectorAll('.vhp-lang button'), function (x) {
          x.classList.toggle('on', x === btn);
        });
        var pre = card.querySelector('.vhp-pre');
        pre.textContent = l === 'ar' ? p.ar : p.text;
        pre.setAttribute('dir', l === 'ar' ? 'rtl' : 'ltr');
        pre.classList.toggle('ar', l === 'ar');
        return;
      }

      if (btn && btn.classList.contains('vhp-toggle')) {
        var body = card.querySelector('.vhp-body');
        var open = body.hidden;
        body.hidden = !open;
        card.classList.toggle('open', open);
        btn.textContent = open ? 'إخفاء' : 'عرض البرومبت';
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        return;
      }

      // الضغط على الكارت نفسه يفتح/يقفل البرومبت
      if (!btn) {
        var t = card.querySelector('.vhp-toggle');
        if (t) t.click();
      }
    });

    document.title = 'برومبتات جاهزة — VoltHub ⚡';
    apply();
  }

  return { render: render, groups: GROUPS, prompts: P };
})();
